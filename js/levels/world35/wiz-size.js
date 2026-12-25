/* Pip & Bo - Level 35-1 Moonwick Academy: class 6 'size' (Shrink and Grow, spells Shrink / Grow). */
'use strict';

/* ===== 35-1 class 6: Shrink and Grow (WIZ_PHASES.size) ===========================================================
   One long walk to the right through the Great Storeroom. One wizard zaps the other tiny or giant. Pictures: art-size.js.

   THE TWO JOBS (room field `first` is the ZAPPER; the jobs stay the same the whole way)
   - ZAPPER (normal size, action word "zap"): UP arms GROW and DOWN arms SHRINK for WIZSIZE.arm s (an arrow over the
     wand; never two buttons at once), then the action zaps the partner if they are within WIZSIZE.range px. A plain
     action (nothing armed) turns them back to normal. A size lasts WIZSIZE.life s, shown by a ring that runs down
     around the partner, with a ticking bell for the last 3 s; then they pop back to normal (only once there is room:
     a giant never pops inside a wall, a tiny one keeps its size until it is out of the hole).
   - SIZER (action word by size): TINY (a third the size): fits through mouse holes, light enough for cobwebs and yarn,
     pulls small levers. GIANT (2.5x): slow, jumps low, shoves bookcases by walking into them, wades through the junk, and
     with the action pats the cat, grabs the dust bunny, or lifts the ZAPPER onto its head (and carries them).
   Tiptoe: holding DOWN walks slowly (the cat only wakes for footsteps).

   THE WALK (x from 0 to WIZSIZE.roomW; a flag at the start of every piece, ph.pc is the piece they are at)
     the Mouse Hall     mouse  a wall with a mouse hole: tiny pulls the lever behind it and the wall lifts
                        cat    the sleeping cat: anyone who walks (not tiptoes) in front of it makes it open an eye ("!",
                               WIZSIZE.cat.warn s), then it swats them back (the first swat is free, the next an Oops);
                               a second wall with a mouse hole behind it
                        pet    the second wall clanks, the cat wakes, jumps over and sits in the way: only a giant hand is
                               big enough to pat it (WIZSIZE.pats times the action). Then it purrs and trots along with them
     the Furniture      shove  a giant shoves the bookcase up to the high shelf (it makes a step)
       Maze             web    a low beam (no giants), then a cobweb bridge (tiny only: under anyone heavier it creaks for
                               WIZSIZE.creak s, then it tears: an Oops). A spider comes down on its thread in the middle now and then: it boings a tiny one
                               back. The lever beyond lowers a plank for the ZAPPER
                        flip   a ruler over a cotton reel: the ZAPPER stands on the low end, the GIANT steps on the high
                               end, and up goes the ZAPPER to the top shelf. The SIZER follows tiny, up a thread of yarn
     the Clock Attic    junk   a long junk pit: only a giant can wade it. The giant lifts the ZAPPER onto its head and
                               carries them over; the size runs out on the way, so the ZAPPER re-zaps from up there. The
                               clock's weights come down and up: walk under one while it is up, or it bonks them back
                        bunny  a giant dust bunny lives by the door. It charges at the two (dusty, the second hit an Oops);
                               the GIANT grabs it (action), and while it is held the ZAPPER shrinks it. Three times. The
                               smaller ones slip away from the giant twice, unless the ZAPPER stands in their way
                        door   out, at any size but giant
   GOLD HELP after WIZ.goldAfter Oops in one part: sizes last WIZSIZE.goldLife s (announced).
   Stats (st.stats.size): zaps, swats, sinks.   Names: wizSize* / WIZSIZE*. */
const WIZSIZE = {
  floor: 430, roomW: 6440, ceil: -200,
  range: 300, arm: 1.5, life: 12, goldLife: 20, bell: 3,
  box: { tiny: [8, 9], normal: [22, 26], giant: [55, 65] },
  tiny: { run: 150, jumpV: 500, climb: 120 }, giant: { run: 130, wade: 95, jumpV: 540 }, tiptoe: 55,
  book: { w: 60, h: 70, push: 80 }, high: 130, top: 170,
  cat: { warn: 0.9, swat: 420 }, pats: 3,
  spider: { every: 3.4, down: 1.2, move: 0.3 },       // s; it hangs at the web for `down` s of every `every` s
  weight: { every: 3.6, down: 0.55, move: 0.35, r: 24, up: 118, low: 14 },
  bun: { r: [16, 26, 40, 58], run: [0, 190, 180, 170], hold: 3.2, reach: 74, wait: 1.5, ready: 0.7 },
  junk: 40, creak: 0.7,                                // s the cobweb holds someone too heavy (time to jump back)
};
const WIZSIZE_PARTS = ['The Mouse Hall: tiny wizards fit through mouse holes. Tiptoe past the cat!', 'The Furniture Maze: shove the bookcase, then mind the beam and the cobweb.', 'The Clock Attic: only a giant can wade the junk. Ride on its head!'];

function wizSizeSetup(st, L) {
  const ph = st.ph;
  ph.zap = L.def.first || 0; ph.siz = 1 - ph.zap;
  ph.t = 0; ph.pc = 0; ph.size = 'normal'; ph.sizeT = 0; ph.armed = null; ph.armT = 0; ph.carry = false; ph.done = false;
  ph.swats = 0; ph.creak = 0; ph.gold = false; ph.bellT = 0; ph.zapT = 9; ph.popT = 9;
  wizSizeWorld(st);
  const s = wizStats(st); Object.assign(s, { zaps: s.zaps || 0, swats: s.swats || 0, sinks: s.sinks || 0 });
  Object.assign(st.hm, { x: 640, y: 170, s: 0.75, face: -1, pose: 'talk' });
  wizSay(st, 'Shrink and Grow! Up then zap to grow, down then zap to shrink.', 3);
}
function wizSizeWorld(st) {
  const ph = st.ph, K = WIZSIZE, F = K.floor, H1 = F - K.high, H2 = F - K.top;
  ph.pieces = []; ph.solids = [{ x0: -40, y0: -400, x1: 0, y1: 800, kind: 'edge' }, { x0: K.roomW, y0: -400, x1: K.roomW + 40, y1: 800, kind: 'edge' }];
  const S = ph.solids, box = (x0, y0, x1, y1, kind, o) => { const r = Object.assign({ x0, y0, x1, y1, kind }, o); S.push(r); return r; }, P = o => ph.pieces.push(o);
  // the Mouse Hall
  box(0, F, 4420, F + 300, 'floor');
  P({ kind: 'mouse', flag: 120, wall: box(420, K.ceil, 460, F - 12, 'mousewall'), lever: { x: 560, y: F, pulled: false } });
  P({ kind: 'cat', flag: 620, wall: box(1100, K.ceil, 1140, F - 12, 'mousewall'), lever: { x: 1220, y: F, pulled: false }, zone: { x0: 760, x1: 1100 } });
  ph.cat = { x: 930, y: F, eye: 0, who: -1, mode: 'sleep', t: 0, face: -1 };
  P({ kind: 'pet', flag: 1290, x: 1570, sit: box(1500, F - 170, 1650, F, 'cat', { off: true }), pats: 0, patT: 0 });
  // the Furniture Maze
  const book = box(2000, F - K.book.h, 2000 + K.book.w, F, 'book'); box(2300, H1, 2600, F, 'shelf'); box(2800, H1, 3060, F, 'shelf'); const gate = box(3036, H1 - 110, 3048, H1, 'gate');   // (opens with the plank: no way down without the ZAPPER)
  P({ kind: 'shove', flag: 1790, book, stop: 2300 });
  P({ kind: 'web', flag: 2340, beam: box(2460, K.ceil, 2500, H1 - 34, 'beam'), web: box(2600, H1, 2800, H1 + 6, 'web', { one: true, tinyOnly: true }), plank: box(2600, H1, 2800, H1 + 10, 'plank', { off: true }), gate, pit: { x0: 2600, x1: 2800 }, H: H1, lever: { x: 2900, y: H1, pulled: false }, spider: { x: 2700, y: 0, t: 0, down: 0 } });
  box(3500, H2, 3900, F, 'shelf'); box(3900, H2 + 57, 3980, F, 'step'); box(3980, H2 + 114, 4060, F, 'step');
  box(3500, H2 - 150, 3516, H2, 'bookend', { off: true });   // (stands up behind whoever is up: nobody drops off the top shelf again)
  P({ kind: 'flip', flag: 3170, low: 3270, high: 3400, to: { x: 3560, y: H2 }, yarn: 3486, H: H2, k: 0, fly: null });
  // the Clock Attic
  const pit = { x0: 4420, x1: 5480 }; box(pit.x0, F + K.junk, pit.x1, F + 300, 'junkbed', { giantOnly: true }); box(pit.x1, F, K.roomW, F + 300, 'floor');
  P({ kind: 'junk', flag: 4180, pit, weights: [4660, 4900, 5140, 5350].map((x, i) => ({ x, ph: i * 0.9, y: 0, hitT: 9 })) });
  P({ kind: 'bunny', flag: 5600, x0: 5520, x1: 6240, wall: box(6240, K.ceil, 6280, F, 'net'), behind: box(5490, K.ceil, 5506, F, 'net', { off: true, shuts: true }) });
  ph.bun = { x: 6110, y: F, vx: 0, vy: 0, size: 3, flee: 0, mode: 'nap', t: 0, face: -1, sq: 0, hits: 0 };
  P({ kind: 'door', flag: 6200, x: 6370, y: F });
  // the two wizards at the start
  const ps = G.players, z = ps[ph.zap], s = ps[ph.siz];
  Object.assign(z, { x: 70 - z.w / 2, y: F - z.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  Object.assign(s, { x: 130 - s.w / 2, y: F - s.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  st.cam = { x: 0, y: 0 };
  wizNews(st, WIZSIZE_PARTS[0]);
}
const wizSizePart = ph => (ph.pc < 3 ? 0 : ph.pc < 6 ? 1 : 2);
function wizSizeNext(st) {
  const ph = st.ph, was = wizSizePart(ph); ph.pc++; ph.swats = 0;
  if (wizSizePart(ph) !== was) wizNews(st, WIZSIZE_PARTS[wizSizePart(ph)]);
}
const wizSizeFlagY = (ph, pc) => (pc.kind === 'web' ? pc.H : WIZSIZE.floor);
const wizSizeCatPc = ph => { const q = wizSizePc(ph); return q && q.kind === 'cat' ? q : null; };
const wizSizePc = ph => ph.pieces[Math.min(ph.pc, ph.pieces.length - 1)];
const wizSizeLife = st => (st.ph.gold ? WIZSIZE.goldLife : WIZSIZE.life);
// a thing that goes down, waits and comes up again: 0 up .. 1 down, and how long it still stays up
function wizSizeDip(t, q, off = 0) {
  const u = (((t + off) % q.every) + q.every) % q.every, a = q.every - q.down - q.move * 2;
  return u < a ? { k: 0, left: a - u } : u < a + q.move ? { k: (u - a) / q.move, left: 0 } : u < a + q.move + q.down ? { k: 1, left: 0 } : { k: 1 - (u - a - q.move - q.down) / q.move, left: 0 };
}
// (whoever has stood before it for 8 s never finds the right moment: it stays up until they are past)
function wizSizeLazy(o, d, was, near, past, dt) {
  o.wait = past ? 0 : (o.wait || 0) + (near ? dt : 0);
  return o.wait > 8 ? { k: Math.max(0, (was || 0) - dt * 3), left: 9 } : d;
}
const wizSizeWeightY = k => { const q = WIZSIZE.weight; return WIZSIZE.floor - q.r - q.up + k * (q.up - q.low); };   // (its middle)
// the box a size would have, bottom-centred on the player
function wizSizeBox(p, size) {
  const [bw, bh] = WIZSIZE.box[size];
  return { x0: p.x + p.w / 2 - bw / 2, y0: p.y + p.h - bh, x1: p.x + p.w / 2 + bw / 2, y1: p.y + p.h };
}
const wizSizeSolid = (ph, r, size) => !r.off && !r.one && r.only == null && !(r.giantOnly && size !== 'giant');
// does that size fit here? (-> the x shift that makes it fit, or null)
function wizSizeFits(st, p, size) {
  const ph = st.ph;
  for (const d of [0, -8, 8, -16, 16, -24, 24, -32, 32, -40, 40]) {
    const b = wizSizeBox(p, size); b.x0 += d; b.x1 += d;
    if (!ph.solids.some(r => wizSizeSolid(ph, r, size) && b.x1 > r.x0 + 0.5 && b.x0 < r.x1 - 0.5 && b.y1 > r.y0 + 0.5 && b.y0 < r.y1 - 0.5)) return d;
  }
  return null;
}
// the size the SIZER needs right now
function wizSizeNeed(ph) {
  const pc = wizSizePc(ph), s = G.players[ph.siz], feet = s.y + s.h;
  if (!pc || ph.done) return 'normal';
  switch (pc.kind) {
    case 'mouse': case 'cat': return pc.lever.pulled ? 'normal' : 'tiny';
    case 'pet': case 'shove': case 'junk': return 'giant';
    case 'web': return feet > pc.H + 4 ? 'normal' : 'tiny';
    case 'flip': return wizSizeUp(ph) ? 'tiny' : 'giant';
    case 'bunny': return ph.bun.size > 0 ? 'giant' : 'normal';
  }
  return ph.size === 'giant' ? 'normal' : ph.size;
}
// is the ZAPPER on the top shelf already (or flying there)?
const wizSizeUp = ph => { const pc = wizSizePc(ph), z = G.players[ph.zap]; return pc.kind === 'flip' && (!!pc.fly || (z.y + z.h < pc.H + 6 && z.x + z.w / 2 > pc.yarn)); };
function wizSizePlan(st) {
  const ph = st.ph, K = WIZSIZE, F = K.floor, out = [null, null], ps = G.players, z = ps[ph.zap], s = ps[ph.siz];
  const pc = wizSizePc(ph), need = wizSizeNeed(ph), scx = s.x + s.w / 2, zcx = z.x + z.w / 2, b = ph.bun;
  const dist = Math.hypot(scx - zcx, (s.y + s.h / 2) - (z.y + z.h / 2));
  // the ZAPPER: arm and zap when the size is wrong (or about to run out mid-task); otherwise walk behind the SIZER
  let tap = null, why = 'follow', what = need;
  const late = ph.size === need && need !== 'normal' && ph.sizeT < 2.4;
  const held = pc.kind === 'bunny' && b.mode === 'held';
  if (held) { what = 'tiny'; tap = ph.armed === 'shrink' ? 'act' : 'down'; why = 'bunny'; }
  else if ((need !== ph.size || late) && dist < K.range - 20) {
    if (need === 'normal') { tap = ph.armed ? null : 'act'; why = ph.armed ? 'wait' : 'zap'; }
    else if (ph.armed !== (need === 'giant' ? 'grow' : 'shrink')) { tap = need === 'giant' ? 'up' : 'down'; why = 'arm'; }
    else { tap = 'act'; why = 'zap'; }
  } else if (need !== ph.size || late) why = 'closer';
  let zx = scx - 50, hold = null;
  if (pc.kind === 'mouse' || pc.kind === 'cat') { if (!pc.lever.pulled) zx = Math.min(zx, pc.wall.x0 - 30); else zx = Math.max(zx, pc.wall.x1 + 60); }
  const cp = wizSizeCatPc(ph);
  if (cp && zcx > cp.zone.x0 - 20 && zcx < cp.zone.x1 + 10) hold = 'down';
  if (pc.kind === 'pet') zx = Math.min(scx - 60, pc.sit.x0 - 110);
  if (pc.kind === 'shove') zx = Math.min(zx, pc.book.x0 - 30);
  if (pc.kind === 'web') zx = pc.plank.off ? why === 'closer' && scx < pc.flag - 40 ? pc.flag - 10 : Math.min(Math.max(zx, pc.web.x0 - 120), pc.web.x0 - 70) : Math.max(zx, pc.web.x1 + 30);   // (a tiny one who fell off the shelf: to its edge, near enough to zap them back)
  if (pc.kind === 'flip') zx = wizSizeUp(ph) ? pc.to.x + 40 : pc.low;
  if (pc.kind === 'junk') zx = ph.carry ? zcx : (ph.size === 'giant' ? Math.min(scx - 34, pc.pit.x0 - 20) : Math.min(zx, pc.pit.x0 - 40));
  const end = ph.solids.find(r => r.kind === 'bookend' && !r.off); if (end && zcx > end.x1) zx = Math.max(zx, end.x1 + z.w / 2 + 3);   // (not into the book end that has shut behind them)
  if (pc.kind === 'bunny') zx = clamp(b.size < 3 && b.mode !== 'run' && !held ? b.x + Math.sign(b.x - scx) * 100 : scx - 110, pc.x0 + 30, pc.x1 - 40);   // (a small one: from the other side)
  if (pc.kind === 'door') zx = pc.x - 20;
  if (pc.flag != null) zx = Math.max(zx, Math.min(zcx, pc.flag - 80, scx + (why === 'closer' ? K.range - 70 : 380)));   // (a partner who walks back is not followed past the start of this piece, unless they need a zap)
  out[ph.zap] = { why, tap, need: what, hold, x: zx };
  // the SIZER
  let S = { why: 'wait', x: scx, need };
  if (pc.kind === 'door') S = { why: 'door', x: pc.x - 50 };
  else if (pc.kind === 'bunny') {
    if (ph.size !== 'giant') S = { why: 'wait', x: pc.x0 + 90, need };
    else if (held) S = { why: 'hold', x: scx, need };
    else { const d = b.x - scx, near = Math.abs(d) < K.bun.reach + 6 && b.mode !== 'nap'; S = { why: 'grab', x: b.mode === 'nap' ? pc.x0 + 260 : near ? scx : b.x - Math.sign(d) * 40, need, tap: near ? 'act' : null }; }
  } else if (need !== ph.size) {
    // wait somewhere safe for the right size
    let wx = scx;
    if (pc.kind === 'mouse') wx = Math.min(scx, pc.wall.x0 - 30);
    else if (pc.kind === 'cat') wx = scx > pc.zone.x0 - 10 && scx < pc.lever.x - 20 ? scx : Math.min(scx, pc.zone.x0 - 30);
    else if (pc.kind === 'pet') wx = scx < pc.sit.x0 - 26 ? scx : pc.sit.x0 - 60;   // (where the giant pats her will do: no step to and fro each time the size changes)
    else if (pc.kind === 'shove') wx = scx < pc.book.x0 - 16 ? scx : pc.book.x0 - 40;
    else if (pc.kind === 'web' && need === 'tiny') wx = Math.min(Math.max(scx, pc.beam.x1 + 20), pc.pit.x0 - 20);
    else if (pc.kind === 'flip') wx = need === 'tiny' ? (Math.abs(scx - pc.yarn) < 30 && s.grounded ? scx : pc.yarn - 20) : clamp(scx, 3110, pc.low - 60);
    else if (pc.kind === 'junk') wx = Math.min(scx, pc.pit.x0 - 30);
    S = { why: 'wait', x: wx, need };
  } else if (pc.kind === 'mouse' || pc.kind === 'cat') {
    S = { why: 'lever', x: pc.lever.x, need, tiptoe: pc.kind === 'cat' && scx > pc.zone.x0 - 30 && scx < pc.zone.x1 + 10, tap: Math.abs(scx - pc.lever.x) < 30 ? 'act' : null };
  } else if (pc.kind === 'pet') { const ready = ph.cat.mode === 'sit'; S = { why: 'pat', x: pc.sit.x0 - 34, need, tap: ready && scx > pc.sit.x0 - 60 && pc.patT <= 0 ? 'act' : null }; }
  else if (pc.kind === 'shove') S = scx > pc.book.x0 ? { why: 'back', x: pc.book.x0 - 56, need }   // (a giant can jump over the bookcase, and from behind nobody can shove it: back over it)
    : { why: 'shove', x: pc.stop + 10, need };
  else if (pc.kind === 'web') {
    if (need === 'normal') { const bk = ph.solids.find(r => r.kind === 'book'); S = { why: 'climb', x: pc.pit.x0 - 40, step: bk, need }; }
    else {
      // over the cobweb while the spider is up
      const sp = pc.spider, before = scx < sp.x - 24, wait = before && scx > pc.pit.x0 - 40 && (sp.down > 0.05 || sp.left < 0.75);
      S = { why: wait ? 'spider' : 'lever', x: wait ? Math.min(scx, pc.pit.x0 + 30) : pc.lever.x, need, tap: Math.abs(scx - pc.lever.x) < 30 ? 'act' : null };
    }
  } else if (pc.kind === 'flip') {
    if (need === 'giant') { const there = Math.abs(zcx - pc.low) < 42 && z.grounded; S = { why: 'stomp', x: there ? pc.high + 10 : pc.high + 90, hop: there && pc.on && !pc.fly, need }; }   // (hop: it stood on the high end already when the partner came)
    else S = { why: 'yarn', x: s.y + s.h < pc.H + 4 ? pc.to.x : pc.yarn, up: Math.abs(scx - pc.yarn) < 18 && s.y + s.h > pc.H - 1, need };
  } else if (pc.kind === 'junk') {
    if (!ph.carry) S = { why: 'lift', x: zcx + 30, need, tap: Math.abs(scx - zcx) < 46 && s.grounded && z.grounded ? 'act' : null };
    else {
      // under each weight while it is up
      const w = pc.weights.find(q => q.x > scx - 50), gap = w ? w.x - scx : 999, wait = w && gap < 92 && gap > 54 && (w.k > 0.02 || w.left < 1.35);
      S = { why: wait ? 'weight' : 'wade', x: wait ? Math.min(scx, w.x - 64) : pc.pit.x1 + 70, need };
    }
  }
  out[ph.siz] = S;
  return out;
}
function wizSizeSet(st, size) {
  const ph = st.ph, p = G.players[ph.siz];
  if (size !== 'normal') ph.sizeT = wizSizeLife(st);
  if (size === ph.size) return true;
  const d = wizSizeFits(st, p, size);
  if (d == null) { wizPop(st, p.x + p.w / 2, p.y - 20, 'No room!', '#ffffff', 16); return false; }
  p.x += d; ph.was = ph.size; ph.size = size; ph.bellT = 0; ph.popT = 0;
  Sfx.play(size === 'giant' ? 'wizSizeGrow' : size === 'tiny' ? 'wizSizeShrink' : 'wizSizeNormal');
  if (size === 'normal') { ph.sizeT = 0; if (ph.carry) wizSizeDrop(st); }
  return true;
}
function wizSizeZap(st) {
  const ph = st.ph, K = WIZSIZE, ps = G.players, z = ps[ph.zap], s = ps[ph.siz];
  const d = Math.hypot((s.x + s.w / 2) - (z.x + z.w / 2), (s.y + s.h / 2) - (z.y + z.h / 2));
  const to = ph.carry || ph.armed === 'grow' ? 'giant' : ph.armed === 'shrink' ? 'tiny' : 'normal';   // (up on the giant's head every zap keeps them big: nobody shrinks what carries them)
  ph.armed = null; ph.armT = 0; ph.zapT = 0;
  if (to === 'tiny' && wizSizeZapBunny(st)) return;
  ph.zapTo = { x: s.x + s.w / 2, y: s.y + s.h / 2, bun: false };
  if (d > K.range) { wizPop(st, z.x + z.w / 2, z.y - 26, 'Too far!', '#ffffff', 14); return; }
  wizStats(st).zaps++;
  wizSparks(s.x + s.w / 2, s.y + s.h / 2, 'size', 10); wizSpellRing(s.x + s.w / 2, s.y + s.h / 2, 22, 'size', G.clock, 1);
  wizSizeSet(st, to);
}
// the ZAPPER comes down off the giant's head (where they are)
function wizSizeDrop(st) {
  const ph = st.ph, z = G.players[ph.zap];
  ph.carry = false; z.vy = -200; z.grounded = false;
}
function wizSizePop(st, p, word) {
  // (an Oops for p; both wizards go back to the piece's flag, the SIZER normal again)
  const ph = st.ph, pc = wizSizePc(ph), ps = G.players, y = wizSizeFlagY(ph, pc);
  ph.size = 'normal'; ph.sizeT = 0; ph.carry = false; ph.armed = null;
  for (const q of ps) {
    const to = { x: pc.flag + (q.id === ph.zap ? -30 : 0), y };
    if (q !== p || !wizOops(st, q, { word, kind: 'size', to })) Object.assign(q, { x: to.x - q.w / 2, y: to.y - q.h, vx: 0, vy: 0, grounded: true });
  }
  if (pc.fly) pc.fly = null;
  if (pc.kind === 'bunny' && ph.bun.size > 0) Object.assign(ph.bun, { x: pc.x1 - 130, y: WIZSIZE.floor, vx: 0, vy: 0, mode: 'look', t: 0, hits: 0 });
  st.cam.x = clamp(pc.flag - W / 2 + 80, 0, WIZSIZE.roomW - W);
  const n = wizMiss(st, 'r' + wizSizePart(ph));
  if (n >= WIZ.goldAfter && wizGoldOnce(st, 'size' + wizSizePart(ph), 'Gold wand! Sizes last ' + WIZSIZE.goldLife + ' s now.')) ph.gold = true;
}
// one player's move in its size (the SIZER's box is set only for the move)
function wizSizeMove(st, p, dt, size) {
  const ph = st.ph, K = WIZSIZE, [bw, bh] = K.box[size], w0 = p.w, h0 = p.h, dx = (w0 - bw) / 2, dy = h0 - bh;
  const sol = ph.solids.filter(r => !(r.tinyOnly && size !== 'tiny' && !(size === 'normal' && ph.creak < K.creak)) && !(r.giantOnly && size !== 'giant') && !(r.only != null && r.only !== p.id));
  p.x += dx; p.y += dy; p.w = bw; p.h = bh;
  try { wizBody(p, dt, sol, { ctl: (q, d) => wizSizeCtl(st, q, d, size) }); } finally { p.x -= dx; p.y -= dy; p.w = w0; p.h = h0; }
  // (the screen's edges: nobody walks out of view)
  const lo = st.cam.x - (w0 - bw) / 2, hi = st.cam.x + W - w0 + (w0 - bw) / 2;
  if (p.x < lo) { p.x = lo; p.vx = Math.max(0, p.vx); } else if (p.x > hi) { p.x = hi; p.vx = Math.min(0, p.vx); }
}
function wizSizeCtl(st, p, dt, size) {
  const ph = st.ph, K = WIZSIZE, i = p.input, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0);
  const zapper = p.id === ph.zap;
  if (size === 'normal' && !i.down) { control(p, dt); return; }
  const prm = size === 'tiny' ? K.tiny : size === 'giant' ? K.giant : { run: PHYS.maxRun, jumpV: PHYS.jumpV };
  let run = prm.run;
  if (size === 'giant' && p.y + p.h > K.floor + 4) run = K.giant.wade;
  if (i.down && size !== 'giant') run = K.tiptoe;
  if (ph.bun && ph.bun.mode === 'held' && !zapper) run = 0;   // (both arms full of bunny)
  if (dir) p.face = dir;
  p.vx = approach(p.vx, dir * run, (p.grounded ? PHYS.accG : PHYS.accA) * dt);
  p.coyote = p.grounded ? PHYS.coyote : p.coyote - dt;
  if (p.pendingJump) { p.jumpBuf = PHYS.buffer; p.pendingJump = false; } else p.jumpBuf -= dt;
  if (p.jumpBuf > 0 && p.coyote > 0 && !zapper) { p.vy = -prm.jumpV; p.jumpBuf = 0; p.coyote = 0; p.grounded = false; p.jumping = true; }
  else if (p.jumpBuf > 0 && p.coyote > 0) { p.vy = -PHYS.jumpV; p.jumpBuf = 0; p.coyote = 0; p.grounded = false; p.jumping = true; }
  if (p.jumping && !i.jump && !i.up && p.vy < 0) p.vy *= 0.6, p.jumping = false;
  p.vy = Math.min(PHYS.maxFall, p.vy + PHYS.g * dt);
}
function wizSizeStep(st, dt) {
  const ph = st.ph, K = WIZSIZE, F = K.floor, ps = G.players, z = ps[ph.zap], s = ps[ph.siz];
  ph.t += dt; ph.zapT += dt; ph.popT += dt;
  if (st.idle) { wizSizeCoast(st, dt); return; }
  const pc = wizSizePc(ph);
  // --- the ZAPPER: arm (up / down presses), zap ---
  const upNow = wizUp(z), dnNow = !!z.input.down;
  if (upNow && !ph.upWas) { ph.armed = 'grow'; ph.armT = K.arm; Sfx.play('wizSizeArm'); }
  if (dnNow && !ph.dnWas) { ph.armed = 'shrink'; ph.armT = K.arm; Sfx.play('wizSizeArm'); }
  ph.upWas = upNow; ph.dnWas = dnNow;
  if (ph.armT > 0 && (ph.armT -= dt) <= 0) ph.armed = null;
  const zapP = z.pendingAct; z.pendingAct = false;
  if (zapP) wizSizeZap(st);
  // --- the size's clock ---
  if (ph.size !== 'normal') {
    const was = ph.sizeT;
    ph.sizeT = Math.max(0, ph.sizeT - dt);
    if (ph.sizeT <= K.bell && Math.floor(ph.sizeT * 2) !== Math.floor(was * 2)) Sfx.play('wizSizeTick');
    if (ph.sizeT <= K.bell && was > K.bell) wizPop(st, s.x + s.w / 2, s.y - 30, 'Ding! ' + K.bell + ' s!', '#ffd23f', 14);
    if (ph.sizeT <= 0 && wizSizeFits(st, s, 'normal') === 0) wizSizeSet(st, 'normal');
  }
  // --- the SIZER's action: a lever (any size small enough to be there), a pat, a grab, lifting the ZAPPER (giant) ---
  const actP = s.pendingAct; s.pendingAct = false;
  const scx = s.x + s.w / 2, sfeet = s.y + s.h;
  if (actP) {
    const lv = pc.lever;
    if (lv && !lv.pulled && Math.abs(scx - lv.x) < 38 && Math.abs(sfeet - lv.y) < 30) {
      lv.pulled = true; lv.t = 0; Sfx.play('wizSizeLever'); wizPop(st, lv.x, lv.y - 40, 'Click!', '#ffd23f', 16); FX.sparks(lv.x, lv.y - 14, 6, '#ffe08a');
      if (pc.wall) { pc.wall.off = true; pc.wall.t = 0; Sfx.play('wizSizeGate'); Cam.kick(0, 3); FX.dust((pc.wall.x0 + pc.wall.x1) / 2, F, 0, 9); }
      if (pc.plank) { pc.plank.off = false; pc.plank.t = 0; pc.gate.off = true; }
      if (pc.kind === 'cat') { ph.cat.mode = 'wake'; ph.cat.t = 0; ph.cat.eye = 0; Sfx.play('wizSizeMeow'); }
      wizSizeNext(st);
    } else if (pc.kind === 'pet' && ph.size === 'giant' && ph.cat.mode === 'sit' && scx > pc.sit.x0 - 74) wizSizePat(st, pc);
    else if (pc.kind === 'bunny' && ph.size === 'giant' && wizSizeGrab(st)) { /* got it */ }
    else if (ph.size === 'giant' && pc.kind !== 'bunny' && !ph.carry && Math.abs(scx - (z.x + z.w / 2)) < 50 && z.grounded && s.grounded) { ph.carry = true; Sfx.play('wizSizeLift'); wizPop(st, scx, s.y - 50, 'Up you go!', '#ffffff', 16); }
    else if (ph.carry && s.grounded && sfeet <= F + 2) wizSizeDrop(st);
  }
  // --- moving ---
  // the bookcase: a giant walking into it shoves it (up to the high shelf)
  const bk = ph.solids.find(r => r.kind === 'book');
  if (bk) bk.move = 0;
  if (bk && ph.size === 'giant' && s.input.right) {
    const b = wizSizeBox(s, 'giant');
    if (Math.abs(b.x1 - bk.x0) < 3 && b.y1 > bk.y0 + 4 && bk.x1 < (pc.stop || 2300)) { const m = Math.min(K.book.push * dt, 2300 - bk.x1); bk.x0 += m; bk.x1 += m; bk.move = 1; if (Math.floor(ph.t * 4) !== Math.floor((ph.t - dt) * 4)) { Sfx.play('wizSizeShove'); FX.dust(bk.x0 + 4, F, -1, 4); } }
  }
  if (pc.kind === 'flip' && wizSizeYarn(st, pc, s, dt)) { /* it climbs the yarn */ } else wizSizeMove(st, s, dt, ph.size);
  if (pc.kind === 'flip') wizSizeFlip(st, pc, z, s, dt);
  if (ph.carry) {
    const b = wizSizeBox(s, ph.size);
    Object.assign(z, { x: (b.x0 + b.x1) / 2 - z.w / 2, y: b.y0 - z.h - 24, vx: s.vx, vy: 0, grounded: true, face: s.face });
    z.pendingJump = false;
  } else if (!(pc.fly)) wizSizeMove(st, z, dt, 'normal');
  if (pc.kind === 'shove' && bk && bk.x1 >= 2299) { wizPop(st, bk.x0 + 30, bk.y0 - 20, 'A step!', '#ffd23f', 16); Sfx.play('wizSizeLever'); Cam.kick(0, 3); FX.dust(bk.x1, F, 0, 8); wizSizeNext(st); }
  // a big step shakes the shelves
  if (ph.size === 'giant' && s.grounded && Math.abs(s.vx) > 40) { ph.stepT = (ph.stepT || 0) - dt; if (ph.stepT <= 0) { ph.stepT = 0.42; Sfx.play('wizSizeStomp'); Cam.kick(0, 1.6); if (sfeet <= F + 2) FX.dust(scx, sfeet, 0, 4); } }
  // --- what lives here ---
  wizSizeCatMove(st, dt);
  const cp = wizSizeCatPc(ph); if (cp) wizSizeCat(st, dt, cp);
  if (pc.kind === 'web') {
    wizSizeSpider(st, pc, s, dt);
    const heavy = pc.plank.off && ps.find(p => (p.id === ph.zap || ph.size === 'normal') && p.x + p.w > pc.pit.x0 + 6 && p.x < pc.pit.x1 - 6 && p.y + p.h > pc.H - 2 && p.y + p.h < pc.H + 12);
    if (heavy) { if (!ph.creak) { Sfx.play('wizSizeCreak'); wizPop(st, heavy.x + 11, heavy.y - 22, 'Creak! Too heavy!', '#ffffff', 15); wizWarn(st, heavy.id, K.creak); } ph.creak += dt; } else ph.creak = Math.max(0, ph.creak - dt * 2);
  }
  if (pc.kind === 'junk') wizSizeWeights(st, pc, s, dt);
  if (pc.kind === 'bunny' || (pc.kind === 'door' && !ph.bun.ride)) wizSizeBunny(st, ph.pieces.find(q => q.kind === 'bunny'), dt);
  for (const q of ph.pieces) { if (q.wall && q.wall.off) q.wall.t += dt; if (q.plank && !q.plank.off) q.plank.t += dt; if (q.lever && q.lever.pulled) q.lever.t += dt; if (q.patT > 0) q.patT -= dt; }
  const pn = wizSizePc(ph);
  if (pn.kind === 'flip' && !pn.fly && ps.every(p => p.y + p.h < pn.H + 4 && p.x + p.w / 2 > 3530)) { const be = ph.solids.find(q => q.kind === 'bookend'); be.off = false; be.only = null; wizSizeNext(st); Sfx.play('wizSizeLever'); wizPop(st, s.x + s.w / 2, s.y - 30, 'Top shelf!', '#ffd23f', 18); }
  // across the junk: the giant sets the ZAPPER down
  if (pc.kind === 'junk' && ph.carry && s.grounded && s.x + s.w / 2 > pc.pit.x1 + 30 && s.y + s.h <= F + 2) { wizSizeDrop(st); Sfx.play('wizSizeLever'); wizSizeNext(st); }
  else if (pc.kind === 'junk' && !ph.carry && ps.every(p => p.x + p.w / 2 > pc.pit.x1 + 10 && p.y + p.h <= F + 2)) wizSizeNext(st);
  // --- falls: the well under the cobweb, the junk ---
  for (const p of ps) {
    const cx = p.x + p.w / 2, feet = p.y + p.h, size = p.id === ph.siz ? ph.size : 'normal';
    if (pc.kind === 'web' && cx > pc.pit.x0 && cx < pc.pit.x1 && feet > pc.H + 60) { wizStats(st).sinks++; wizSizePop(st, p, size === 'normal' && p.id === ph.siz ? 'Rip! Too heavy for a cobweb.' : 'Oops!'); break; }
    const web = ph.pieces.find(q => q.kind === 'web'), pit = ph.pieces.find(q => q.kind === 'junk').pit;
    // (still falling when the plank came down over the well: back up on top of it)
    if (pc.kind !== 'web' && cx > web.pit.x0 && cx < web.pit.x1 && feet > web.H + 30) { Object.assign(p, { y: web.H - p.h - 2, vx: 0, vy: -160, grounded: false }); wizPop(st, cx, web.H - 60, 'Hup!', '#ffffff', 16); Sfx.play('wizSizeBoing'); continue; }
    if (cx > pit.x0 && cx < pit.x1 && feet > F + 6 && size !== 'giant' && !(ph.carry && p.id === ph.zap)) {
      if (p.id === ph.zap || !ph.carry) { wizStats(st).sinks++; wizSizePop(st, p, 'Lost in the junk!'); break; }
      if (ph.carry && size !== 'giant') { wizStats(st).sinks++; wizSizePop(st, p, 'Lost in the junk!'); break; }
    }
  }
  // --- the book end and the net shut the way behind them: whoever is on the wrong side all the same is wafted over ---
  for (const p of ps) {
    const cx = p.x + p.w / 2, shut = ph.solids.filter(r => !r.off && r.only == null && (r.kind === 'bookend' || r.shuts) && cx < r.x0).pop();
    if (!shut) { p.shutT = 0; continue; }
    if ((p.shutT = (p.shutT || 0) + dt) < 2) continue;
    p.shutT = 0; if (ph.carry) wizSizeDrop(st);
    Object.assign(p, { x: shut.x1 + 40 - p.w / 2, y: shut.y1 - p.h - 2, vx: 0, vy: -160, grounded: false });
    wizPop(st, shut.x1 + 40, shut.y1 - 70, 'Whoosh!', '#ffffff', 16); wizSparks(shut.x1 + 40, shut.y1 - 16, 'size', 10); Sfx.play('wizWhoosh');
  }
  // the door
  if (pc.kind === 'door' && ps.every(p => p.x + p.w / 2 > pc.x - 70)) {
    if (ph.size !== 'giant') { ph.done = true; ph.pc++; wizPhaseDone(st, { say: 'Tiny, giant, and just right. Shrink and Grow are yours!' }); }
    else wizHint(st, ph.zap, 'Too big for the door! Zap them back: ' + wizKey(ph.zap, 'act'), { cpu: 'Back to normal for the door!' });
  }
  wizSizeCam(st, dt);
  wizSizeHints(st);
}
/* --- the cat --- */
function wizSizeCat(st, dt, pc) {
  const ph = st.ph, K = WIZSIZE, c = ph.cat;
  if (c.mode !== 'sleep') return;
  let loud = -1;
  for (const p of G.players) {
    const cx = p.x + p.w / 2;
    if (cx > pc.zone.x0 && cx < pc.zone.x1 && Math.abs(p.vx) > K.tiptoe + 15) loud = p.id;
  }
  if (loud >= 0 && c.eye <= 0) { c.eye = K.cat.warn; c.who = loud; Sfx.play('wizSizeMeow'); wizWarn(st, loud, K.cat.warn); }
  if (c.eye > 0) {
    c.eye -= dt;
    if (loud < 0 && c.eye < K.cat.warn - 0.3) c.eye = 0;   // (still again: back to sleep)
    else if (c.eye <= 0 && loud >= 0) {
      const p = G.players[loud]; wizStats(st).swats++; Sfx.play('wizSizeSwat'); c.swatT = 0.35; c.swatX = p.x + p.w / 2;
      ph.swats++;
      if (ph.swats >= 2) { ph.swats = 0; wizSizePop(st, p, 'Swat! Oops!'); }
      else { knock(p, -K.cat.swat, -300, 0.4, 0); wizPop(st, p.x + p.w / 2, p.y - 20, 'Swat! Tiptoe (hold down)!', '#ffffff', 16); }
      c.eye = -1.2;
    }
  } else if (c.eye < 0) c.eye = Math.min(0, c.eye + dt);
}
// awake: over their heads, a sit in the way, and once patted it comes along (behind everything)
function wizSizeCatMove(st, dt) {
  const ph = st.ph, F = WIZSIZE.floor, c = ph.cat, pet = ph.pieces.find(q => q.kind === 'pet'); c.t += dt; if (c.swatT > 0) c.swatT -= dt;
  if (c.mode === 'wake' && c.t > 0.9) { c.mode = 'leap'; c.t = 0; Sfx.play('wizSizeLift'); }
  else if (c.mode === 'leap') {
    const u = Math.min(1, c.t / 0.9); c.x = 930 + (pet.x - 930) * u; c.y = F - Math.sin(u * Math.PI) * 210; c.face = 1;
    if (u >= 1) { c.mode = 'sit'; c.t = 0; c.y = F; c.face = -1; pet.sit.off = false; Sfx.play('wizSizeStomp'); Cam.kick(0, 5); FX.dust(c.x, F, 0, 14); for (const p of G.players) if (p.x + p.w > pet.sit.x0 - 10 && p.x < pet.sit.x1) p.x = pet.sit.x0 - 40; wizSay(st, 'Oh dear. It wants a pat. A big one!', 2.6); }
  } else if (c.mode === 'happy' && c.t > 1.6) { c.mode = 'follow'; c.t = 0; }
  else if (c.mode === 'follow') {
    const mid = (G.players[0].x + G.players[1].x) / 2 + 11, pc = wizSizePc(ph), b = ph.bun, to = pc.kind === 'bunny' ? 5570 : b.size === 0 && !b.ride ? b.x - 60 : pc.kind === 'door' || ph.done ? 6150 : mid - 170, d = to - c.x, v = clamp(d * 1.6, -230, 230);
    c.v = Math.abs(d) < 26 ? 0 : v; c.x += c.v * dt; if (c.v) c.face = c.v > 0 ? 1 : -1; else if (pc.kind === 'bunny') c.face = 1;
    if (b.size === 0 && !b.ride && b.mode !== 'pop' && Math.abs(c.x + 60 - b.x) < 60) { b.ride = true; Sfx.play('wizSizeHop'); }   // (the tiny bunny hops onto the cat's head)
  }
}
function wizSizePat(st, pc) {
  const ph = st.ph, c = ph.cat; if (pc.patT > 0) return;
  pc.pats++; pc.patT = 0.5; ph.pawT = 0.5; Sfx.play('wizSizePurr', pc.pats); wizPop(st, c.x - 60, WIZSIZE.floor - 190, ['Purr?', 'Purrr...', 'PURRRR!'][Math.min(2, pc.pats - 1)], '#ffd23f', 16 + pc.pats * 3);
  for (let i = 0; i < 4; i++) FX.glint(c.x - 50 + i * 26, WIZSIZE.floor - 150 - (i % 2) * 24, '#ff9ab4', 8);
  if (pc.pats >= WIZSIZE.pats) { pc.sit.off = true; c.mode = 'happy'; c.t = 0; wizSizeNext(st); wizSay(st, 'You made a friend. It is coming along!', 2.6); }
}
/* --- the spider over the cobweb --- */
function wizSizeSpider(st, pc, s, dt) {
  const ph = st.ph, q = pc.spider; if (pc.plank && !pc.plank.off) { q.down = Math.max(0, q.down - dt * 2); return; }
  const cx = s.x + s.w / 2, d = wizSizeLazy(q, wizSizeDip(ph.t, WIZSIZE.spider), q.down, ph.size === 'tiny' && cx > pc.pit.x0 - 60 && cx < q.x - 20, cx > q.x + 24, dt); q.down = d.k; q.left = d.left; q.boing = Math.max(0, (q.boing || 0) - dt);
  if (q.down > 0.6 && ph.size === 'tiny' && Math.abs(s.x + s.w / 2 - q.x) < 22 && s.y + s.h > pc.H - 30 && s.y + s.h < pc.H + 10 && !(s.stun > 0)) {
    q.boing = 0.5; Sfx.play('wizSizeBoing'); wizPop(st, q.x, pc.H - 60, 'Boing!', '#ffffff', 18); knock(s, -300, -340, 0.35, 0);
  }
}
/* --- the ruler and the yarn --- */
function wizSizeFlip(st, pc, z, s, dt) {
  const ph = st.ph, K = WIZSIZE, F = K.floor, zcx = z.x + z.w / 2, scx = s.x + s.w / 2;
  if (pc.fly) {
    const f = pc.fly; f.t += dt; const u = Math.min(1, f.t / 1.05); z.x = f.x + (pc.to.x - f.x) * u - z.w / 2; z.y = F + (pc.H - F) * u - Math.sin(u * Math.PI) * 150 - z.h; z.vx = 0; z.vy = u < 0.5 ? -200 : 200; z.grounded = false; z.face = 1;
    if (u >= 1) { const be = ph.solids.find(q => q.kind === 'bookend'); if (be.off) { be.off = false; be.t = 0; be.only = z.id; }
      pc.fly = null; z.y = pc.H - z.h; z.vy = 0; z.grounded = true; Sfx.play('wizSizeStomp'); FX.dust(pc.to.x, pc.H, 0, 8); wizPop(st, pc.to.x, pc.H - 50, 'Plop!', '#ffffff', 16); }
  }
  const on = ph.size === 'giant' && Math.abs(scx - pc.high) < 40 && s.grounded; pc.k += ((on ? 1 : 0) - pc.k) * Math.min(1, dt * (on ? 22 : 5));
  if (on && !pc.on) {
    if (Math.abs(zcx - pc.low) < 50 && z.grounded && z.y + z.h > F - 4 && !pc.fly) { pc.fly = { t: 0, x: zcx }; Sfx.play('wizSizeBoing'); Cam.kick(0, 6); FX.hit(pc.high, F - 6, { k: 0.8, col: '#ffe08a' }); wizPop(st, pc.low, F - 60, 'Boiiing!', '#ffd23f', 24); }
    else { Sfx.play('wizSizeStomp'); wizPop(st, pc.high, F - 90, 'Clack!', '#ffffff', 14); }
  }
  pc.on = on;
}
// up the yarn (tiny only): hold up or jump. -> true while it climbs
function wizSizeYarn(st, pc, s, dt) {
  const ph = st.ph, cx = s.x + s.w / 2, feet = s.y + s.h, up = wizUp(s) || s.input.jump; pc.slipT = Math.max(0, (pc.slipT || 0) - dt);
  if (Math.abs(cx - pc.yarn) > 22 || feet < pc.H - 0.2 || !up) return false;
  if (ph.size !== 'tiny') { if (pc.slipT <= 0 && !s.grounded) { pc.slipT = 1.6; wizPop(st, cx, s.y - 20, 'Too heavy for yarn!', '#ffffff', 14); } return false; }
  s.pendingJump = false; s.vx = 0; s.vy = 0; s.grounded = false; s.x = pc.yarn - s.w / 2; s.y = Math.max(pc.H - s.h, s.y - WIZSIZE.tiny.climb * dt); s.face = 1;
  if (Math.floor(ph.t * 6) !== Math.floor((ph.t - dt) * 6)) Sfx.play('wizSizeTick');
  if (s.y + s.h <= pc.H + 0.5) { s.y = pc.H - s.h; s.x = pc.yarn + 26 - s.w / 2; s.vy = 0; s.grounded = true; }
  return true;
}
/* --- the clock's weights --- */
function wizSizeWeights(st, pc, s, dt) {
  const ph = st.ph, K = WIZSIZE, F = K.floor, scx = s.x + s.w / 2;
  for (const w of pc.weights) {
    const was = w.k || 0, d = wizSizeLazy(w, wizSizeDip(ph.t, K.weight, w.ph), was, ph.carry && scx > w.x - 130 && scx < w.x - 30, scx > w.x + 60, dt); w.k = d.k; w.left = d.left; w.hitT += dt;
    if (w.k >= 1 && was < 1 && Math.abs(scx - w.x) < 700) { Sfx.play('wizSizeTock'); FX.dust(w.x, F + 20, 0, 5); }
    if (w.k > 0.35 && ph.carry && Math.abs(scx - w.x) < K.weight.r + 25 && w.hitT > 0.8) {
      w.hitT = 0; const d2 = scx < w.x ? -1 : 1; Sfx.play('wizSizeSwat'); Cam.kick(0, 7); FX.hit(w.x - 20 * d2 * -1, F - 60, { k: 1, col: '#ffe08a' }); wizPop(st, scx, s.y - 76, 'Bonk!', '#ffffff', 22); s.x += d2 * 46; s.vx = d2 * 160; ph.bonkT = 0.5; ph.sizeT = Math.max(1.5, ph.sizeT - 1);
    }
  }
  if (ph.bonkT > 0) ph.bonkT -= dt;
}
/* --- the dust bunny --- */
function wizSizeGrab(st) {
  const ph = st.ph, K = WIZSIZE.bun, b = ph.bun, s = G.players[ph.siz], scx = s.x + s.w / 2;
  if (b.size <= 0 || b.mode === 'nap' || b.mode === 'held' || b.mode === 'pop' || Math.abs(b.x - scx) > K.reach + K.r[b.size] * 0.3) return false;
  b.mode = 'held'; b.t = 0; b.hits = 0; b.side = b.x < scx ? -1 : 1; Sfx.play('wizSizeLift'); FX.dust(b.x, b.y - 20, 0, 10); wizPop(st, scx, s.y - 60, 'Gotcha!', '#ffd23f', 20); s.face = b.side; return true;
}
function wizSizeZapBunny(st) {
  const ph = st.ph, b = ph.bun, z = G.players[ph.zap]; if (!b || wizSizePc(ph).kind !== 'bunny' || b.size <= 0) return false;
  const d = Math.hypot(b.x - z.x - z.w / 2, b.y - 40 - z.y); if (b.mode !== 'held') { if (d < 150 && ph.size === 'giant' && b.mode !== 'nap') { ph.zapTo = { x: b.x, y: b.y - 40, bun: true }; wizPop(st, b.x, b.y - 100, 'Too quick! Grab it first!', '#ffffff', 15); b.x += b.x < z.x ? -30 : 30; return true; } return false; }
  if (d > WIZSIZE.range) { wizPop(st, z.x + z.w / 2, z.y - 26, 'Too far!', '#ffffff', 14); return true; }
  ph.zapTo = { x: b.x, y: b.y - 34, bun: true }; wizStats(st).zaps++; b.size--; b.flee = 2; b.mode = 'pop'; b.t = 0; b.sq = 1; Sfx.play('wizSizeShrink'); Cam.kick(0, 5); FX.smoke(b.x, b.y - 40, 9, '#d8cfe0', 26); FX.ring(b.x, b.y - 34, 70, '#8fe8d8'); wizSparks(b.x, b.y - 30, 'size', 14);
  wizPop(st, b.x, b.y - 90, ['Aww! Tiny!', 'Smaller!', 'Smaller!'][b.size], '#ffd23f', 22);
  if (b.size <= 0) { const q = wizSizePc(ph); q.wall.off = true; q.wall.t = 0; q.behind.off = true; Sfx.play('wizSizeGate'); wizSizeNext(st); }
  return true;
}
function wizSizeBunny(st, pc, dt) {
  const ph = st.ph, K = WIZSIZE.bun, F = WIZSIZE.floor, b = ph.bun, ps = G.players, z = ps[ph.zap], s = ps[ph.siz], r = K.r[b.size]; b.t += dt; b.sq = Math.max(0, b.sq - dt * 2.5);
  const hop = v => { b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y >= F) { b.y = F; if (v && b.mode === 'run') { b.vy = -v; b.sq = 0.5; Sfx.play('wizSizeHop'); if (r > 30) { FX.dust(b.x, F, 0, 4); Cam.kick(0, 1); } } else { b.vy = 0; b.vx = 0; } } b.x = clamp(b.x, pc.x0 + r, pc.x1 - r); };
  if (b.mode === 'nap') { if (ps.every(p => p.x + p.w / 2 > pc.x0 + 60) && b.t > 0.4) { b.mode = 'up'; b.t = 0; pc.behind.off = false; Sfx.play('wizSizeAchoo'); Cam.kick(0, 6); FX.smoke(b.x, F - 40, 12, '#cfc6d8', 34); wizSay(st, 'A dust bunny! The giant grabs it, the wand shrinks it.', 3); } else if (b.t > 0.4) b.t = 0.4; return; }
  if (b.mode === 'up') { if (b.t > 1.1) { b.mode = 'look'; b.t = 0; } return; }
  if (b.mode === 'held') {
    const side = b.side; b.x = clamp(s.x + s.w / 2 + side * (26 + r * 0.72), pc.x0 + r, pc.x1 - r); b.y = F - 6 - Math.abs(Math.sin(b.t * 16)) * 5; s.vx = 0; s.face = side;
    if (b.t > K.hold || ph.size !== 'giant') { b.mode = 'look'; b.t = 0; b.y = F; b.vx = 0; wizPop(st, b.x, F - 100, 'It wriggled free!', '#ffffff', 16); Sfx.play('wizSizeBoing'); b.x = clamp(b.x + side * 90, pc.x0 + r, pc.x1 - r); }
    return;
  }
  if (b.mode === 'pop') { if (b.t < 0.05) { const away = b.x < (pc.x0 + pc.x1) / 2 ? 1 : -1; b.vx = away * 260; b.vy = -420; b.face = away; } hop(0); if (b.t > 0.9) { b.mode = 'look'; b.t = 0; } return; }
  if (b.size === 0) { b.vx = 0; hop(0); return; }
  const near = ps.reduce((q, p) => (Math.abs(p.x - b.x) < Math.abs(q.x - b.x) ? p : q));
  // a smaller one slips away from the giant twice, then it is out of breath; the ZAPPER in its way stops it
  const scx = s.x + s.w / 2, zcx = z.x + z.w / 2;
  if (b.mode === 'flee') {
    hop(240); const ahead = (zcx - b.x) * b.face; if (ahead > 0 && ahead < 62 + r && z.y + z.h > F - 60) { b.mode = 'look'; b.t = 0; b.flee = 0; b.vx = 0; wizPop(st, b.x, F - r * 2 - 24, 'Eek!', '#ffffff', 16); }
    else if (b.t > 0.75 || b.x <= pc.x0 + r + 1 || b.x >= pc.x1 - r - 1) { b.mode = 'look'; b.t = 0; b.vx = 0; if (b.flee <= 0) { b.t = -1; wizPop(st, b.x, F - r * 2 - 24, 'Puff, puff...', '#ffffff', 15); } }
    return;
  }
  if (b.mode === 'look' && b.size < 3 && b.flee > 0 && ph.size === 'giant' && b.t > 0.15 && Math.abs(scx - b.x) < 122) { b.flee--; b.mode = 'flee'; b.t = 0; b.face = scx < b.x ? 1 : -1; if ((b.face > 0 && b.x > pc.x1 - r - 40) || (b.face < 0 && b.x < pc.x0 + r + 40)) b.face *= -1; b.vx = b.face * 250; b.vy = -260; Sfx.play('wizSizeHop'); return; }
  if (b.mode === 'look') { hop(0); b.face = near.x < b.x ? -1 : 1; if (b.t > K.wait + K.ready) { b.mode = 'run'; b.t = 0; b.vx = b.face * K.run[b.size]; b.vy = -300; } return; }
  // it charges, hop by hop
  hop(300);
  for (const p of ps) {
    const big = p.id === ph.siz && ph.size === 'giant', cx = p.x + p.w / 2, w = r * 0.8 + (big ? 24 : 9); if (Math.abs(cx - b.x) > w || (!big && p.y + p.h < b.y - r * 1.7) || p.stun > 0) continue;
    if (big) { b.vx = 0; b.mode = 'look'; b.t = -0.5; b.sq = 1; b.x = clamp(cx + (b.x < cx ? -1 : 1) * (w + 14), pc.x0 + r, pc.x1 - r); Sfx.play('wizSizeStomp'); Cam.kick(0, 3); wizPop(st, b.x, F - r * 2 - 20, 'Bump!', '#ffffff', 16); }
    else { b.hits++; const d = cx < b.x ? -1 : 1; Sfx.play('wizSizeAchoo'); FX.smoke(cx, p.y, 8, '#cfc6d8', 22); b.mode = 'look'; b.t = 0; b.vx = 0; if (b.hits >= 3) { b.hits = 0; wizSizePop(st, p, 'Achoo! All dusty!'); } else { knock(p, d * 330, -320, 0.45, 0); wizPop(st, cx, p.y - 24, 'Achoo!', '#ffffff', 18); } }
    return;
  }
  if (b.x <= pc.x0 + r + 1 || b.x >= pc.x1 - r - 1 || b.t > 2.6) { b.mode = 'look'; b.t = 0; b.vx = 0; }
}
function wizSizeHints(st) {
  const ph = st.ph, P = wizSizePlan(st), c = P[ph.zap], s = P[ph.siz], z = ph.zap, q = ph.siz;
  if (wizFree(st, z)) {
    if (c.why === 'arm') wizHint(st, z, (c.tap === 'up' ? wizKey(z, 'up') + ' then ' + wizKey(z, 'act') + ': GROW' : wizKey(z, 'down') + ' then ' + wizKey(z, 'act') + ': SHRINK'), { live: true, cpu: c.need === 'giant' ? 'Giant time!' : 'Tiny time!' });
    else if (c.why === 'zap' && c.need !== 'normal') wizHint(st, z, 'Now zap! ' + wizKey(z, 'act') + (c.need === 'giant' ? ': GROW' : ': SHRINK'), { live: true, cpu: c.need === 'giant' ? 'Giant time!' : 'Tiny time!', life: 1.2 });
    else if (c.why === 'bunny') wizHint(st, z, wizKey(z, 'down') + ' then ' + wizKey(z, 'act') + ': SHRINK the bunny!', { live: true, cpu: 'Shrink, bunny!', life: 1.2 });
    else if (c.why === 'zap' && c.need === 'normal') wizHint(st, z, 'Back to normal: ' + wizKey(z, 'act'), { live: true, cpu: 'Back to normal!', life: 1.4 });
    else if (wizSizePc(ph).kind === 'flip' && !wizSizeUp(ph) && ph.size === 'giant') wizHint(st, z, 'Stand on the low end of the ruler!', { live: true, cpu: 'I\'ll stand on the low end!', life: 1.6 });
  }
  if (wizFree(st, q)) {
    if (s.tiptoe) wizHint(st, q, 'Tiptoe past the cat: hold ' + wizKey(q, 'down'), { live: true, cpu: 'Shh... tiptoeing.' });
    else if (s.why === 'back') wizHint(st, q, 'Jump back over the bookcase, then shove it!', { live: true, cpu: 'Oops, wrong side!', life: 1.6 });
    else if (s.why === 'pat') wizHint(st, q, 'Pat the cat! ' + wizKey(q, 'act'), { live: true, cpu: 'Good kitty!', life: 1.2 });
    else if (s.why === 'spider') wizHint(st, q, 'Wait till the spider goes up!', { live: true, cpu: 'After you, spider.', life: 1.4 });
    else if (s.why === 'stomp' && s.x < WIZSIZE.roomW && Math.abs(s.x - wizSizePc(ph).high) < 20) wizHint(st, q, s.hop ? 'Hop on the high end: ' + wizKey(q, 'jump') : 'Step on the high end!', { live: true, cpu: 'Hold on tight!', life: 1.4 });
    else if (s.why === 'yarn') wizHint(st, q, 'Up the yarn: hold ' + wizKey(q, 'up'), { live: true, cpu: 'Climbing!', life: 1.4 });
    else if (s.why === 'weight') wizHint(st, q, 'Wait till the weight goes up!', { live: true, cpu: 'Mind the weight!', life: 1.2 });
    else if (s.why === 'grab' && s.tap) wizHint(st, q, 'Grab the bunny! ' + wizKey(q, 'act'), { live: true, cpu: 'Come here, you!', life: 1 });
    else if (s.tap === 'act' && s.why === 'lever') wizHint(st, q, 'Pull the lever! ' + wizKey(q, 'act'), { live: true, cpu: 'Pulling it!', life: 1.4 });
    else if (s.why === 'lift' && s.tap) wizHint(st, q, 'Lift your partner: ' + wizKey(q, 'act'), { live: true, cpu: 'Hop on!', life: 1.4 });
  }
}
function wizSizeCam(st, dt) {
  const ph = st.ph, ps = G.players, s = ps[ph.siz], z = ps[ph.zap];
  const want = clamp((s.x + z.x) / 2 - W / 2 + 80, 0, WIZSIZE.roomW - W);
  st.cam.x += (want - st.cam.x) * Math.min(1, (dt || 0) * 3); st.cam.y = 0;
  const c = st.hm;
  c.x += (st.cam.x + 760 - c.x) * Math.min(1, (dt || 0) * 2); c.y = 196 + Math.sin(ph.t * 0.9) * 8; c.face = -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizSizeCoast(st, dt) {
  const ph = st.ph;
  if (!ph.pieces) { wizCoast(dt); return; }
  for (const p of G.players) { p.vx = 0; p.vy = 0; p.pendingJump = false; p.pendingAct = false; }
  if (dt) { ph.zapT += dt; ph.popT += dt; wizSizeCatMove(st, dt); }
  wizSizeCam(st, dt || 0);
}

WIZ_PHASES.size = {
  setup(st, L) { wizSizeSetup(st, L); },
  step(st, dt) { wizSizeStep(st, dt); },
  coast(st, dt) { wizSizeCoast(st, dt); },
  plan(st) { return wizSizePlan(st); },
  hide(st) { const ph = st.ph; if (!ph.pieces) return false; return [0, 1].map(id => id === ph.siz && (ph.size !== 'normal' || ph.popT < 0.35)); },
  plainHero(st, p) { const ph = st.ph; return !!ph.pieces && p.id === ph.siz && ph.size !== 'normal'; },
  headLift(st, p) { const ph = st.ph; if (!ph.pieces || p.id !== ph.siz) return 0; return ph.size === 'giant' ? 40 : ph.size === 'tiny' ? -16 : 0; },
  labels(st) { const ph = st.ph, pc = ph.pieces ? wizSizePc(ph).kind : '', w = { normal: 'pull', tiny: 'pull', giant: pc === 'pet' ? 'pat' : pc === 'bunny' ? 'grab' : 'lift' }; return [0, 1].map(id => (id === ph.zap ? 'zap' : w[ph.size])); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.zap ? 'Zap!' : 'Size!')); },
  jobKeys(st) { return st.ph.zap === 1 ? ['sizer', 'zapper'] : ['zapper', 'sizer']; },
  legend(st) {
    const ph = st.ph, c = k => (k ? '<kbd>↑</kbd> grow, <kbd>↓</kbd> shrink, then zap' : '<kbd>W</kbd> grow, <kbd>S</kbd> shrink, then zap');
    return { pip: ph.zap === 0 ? c(0) : 'tiny or giant', bo: ph.zap === 1 ? c(1) : 'tiny or giant', pad: 'zapper: stick up / down arms the wand,' };
  },
  hudText(st) { const ph = st.ph; return ph.pieces ? 'Part ' + (wizSizePart(ph) + 1) + ' of 3' : ''; },
  progress(st) { const ph = st.ph; return { n: ph.pieces ? wizSizePart(ph) + (ph.done ? 1 : 0) : 0, of: 3 }; },
  backdrop(st) { return WZSIZE.backdrop(st); },
  drawBack(st) { WZSIZE.back(st); },
  draw(st) { WZSIZE.things(st); },
  drawTop(st) { WZSIZE.top(st); },
  statLine(st) { const s = st.stats.size; return s && s.zaps ? s.zaps + ' zaps' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizSizeArm = function () { this.tone(1000, 0.04, 'square', 0.02); };
Sfx.extra.wizSizeGrow = function () { this.tone(200, 0.4, 'sawtooth', 0.03, 90); };
Sfx.extra.wizSizeShrink = function () { this.tone(600, 0.3, 'sine', 0.04, 1800); };
Sfx.extra.wizSizeNormal = function () { this.tone(700, 0.12, 'sine', 0.03, 400); };
Sfx.extra.wizSizeTick = function () { this.tone(1500, 0.04, 'triangle', 0.025); };
Sfx.extra.wizSizeLever = function () { this.tone(300, 0.06, 'square', 0.03, 200); [523, 784].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.035, null, 0.06 + i * 0.07)); };
Sfx.extra.wizSizeShove = function () { this.tone(90, 0.12, 'sawtooth', 0.02, 70); };
Sfx.extra.wizSizeLift = function () { this.tone(300, 0.15, 'triangle', 0.035, 600); };
Sfx.extra.wizSizeMeow = function () { this.tone(700, 0.25, 'sine', 0.035, 500); };
Sfx.extra.wizSizeSwat = function () { this.tone(160, 0.12, 'square', 0.04, 90); };
Sfx.extra.wizSizeGate = function () { this.noise(0.35, { f: 500, to: 160, vol: 0.03 }); for (let i = 0; i < 5; i++) this.tone(220 + i * 24, 0.05, 'square', 0.018, 160, i * 0.07); };
Sfx.extra.wizSizeCreak = function () { for (let i = 0; i < 4; i++) this.tone(300 + i * 60, 0.09, 'sawtooth', 0.012, 240 + i * 80, i * 0.12); };
Sfx.extra.wizSizeStomp = function () { this.tone(74, 0.16, 'sine', 0.07, 42); };
Sfx.extra.wizSizeBoing = function () { this.tone(160, 0.45, 'triangle', 0.06, 720); this.tone(240, 0.35, 'sine', 0.03, 980, 0.04); };
Sfx.extra.wizSizePurr = function (n = 1) { for (let i = 0; i < 7 + n * 3; i++) this.tone(58 + (i % 2) * 9, 0.05, 'sawtooth', 0.028, 48, i * 0.055); };
Sfx.extra.wizSizeTock = function () { this.tone(420, 0.05, 'square', 0.022, 300); this.tone(110, 0.14, 'sine', 0.05, 60, 0.02); };
Sfx.extra.wizSizeHop = function () { this.tone(190, 0.1, 'sine', 0.035, 330); };
Sfx.extra.wizSizeAchoo = function () { this.noise(0.28, { f: 1800, to: 400, vol: 0.05 }); this.tone(520, 0.12, 'triangle', 0.03, 900); };

/* ---------- the room ---------- */
wizRoom('size', {
  jobs: {
    zapper: { title: 'Zapper', act: 'zap', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> get grow ready <kbd>S</kbd> get shrink ready',
      howTo: ['Press up or down, then zap your friend. Zap with nothing ready for normal size.'] },
    sizer: { title: 'Sizer', act: ['pull', 'lift', 'pat', 'grab'], legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>S</kbd> tiptoe',
      howTo: ['Tiny fits mouse holes and climbs yarn. Giant shoves, lifts, pats and grabs.'] },
  },
  act: { label: 'zap', labels: ['zap', 'pull'] },
  tip: 'The zapper presses up (grow) or down (shrink), then the action, to change the partner\'s size!',
  legend: { pip: '<kbd>W</kbd> grow, <kbd>S</kbd> shrink, then zap', bo: 'tiny or giant', pad: 'zapper: stick up / down arms the wand,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.24, min: 1, look: 40, pad: [130, 60], leash: false, y: 0.78 },
});
