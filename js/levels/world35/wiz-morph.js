/* Pip & Bo - Level 35-1 Moonwick Academy: class 5 'morph' (Shape Shifting, spell Morph). */
'use strict';

/* ===== 35-1 class 5: Shape Shifting (WIZ_PHASES.morph) ===========================================================
   One long night walk to the right through the school's moonlit garden. One wizard turns the other into the right animal
   for each obstacle. The wrong animal is the joke. Pictures: art-morph.js.

   THE TWO JOBS (room field `first` is the CASTER; the jobs stay the same the whole way)
   - CASTER (walks along the top of the garden wall, action word "morph"): UP / DOWN turn the wand's dial between three
     shapes: FROG, FISH, BAT. The action casts it on the partner (within WIZMORPH.range px). A shape lasts until the
     next cast or the next plain pad.
   - SHIFTER (in the garden, action word by shape): plain: run, jump, ring the garden bells. FROG: a tiny walk, but a
     jump goes very high and far (steer it in the air). FISH: flops helplessly on land, but swims freely in water and
     leaps out at the bank; a fountain's jet carries it up. BAT: can't walk; each action (or jump) is a flap, it glides
     between flaps and fits through small holes in walls, but flies low (WIZMORPH.bat.ceil over where it took off) and
     never over water. Beside a hole it clings to the wall and crawls in. A frog that just misses a toadstool holds on to
     its edge. Reaching the plain pad turns them plain again and opens the gate; at the end of a garden the gate
     only opens when the SHIFTER rings the bell. So the SHIFTER can't change shape alone and the CASTER can't pass alone.

   THE WALK (WIZMORPH_WALK, 12 obstacles in five parts):
     the Topiary Walk     hedge     a hedge wall too tall to jump: FROG
                          moat      water too wide to jump, a sunk statue and a low bridge to swim round: FISH
                          belfry    two walls, each with a small hole, the second one higher up, with a perch: BAT
     the Fountain Court   fountain  a pool with a grumpy pike in it (it chases the fish and spits it out: "Ptoo!") and a
                                    jet up to a high terrace: FISH
                          bog       a bog with three toadstools to hop over: FROG (nobody swims in mud, not even a fish)
                          tower     a stone block to leap onto, then a high hole in the wall beyond: FROG, then BAT
     the Moon Pool        leap      three animals in one leap: FROG up a warm draught, BAT through the high hole, FISH into the
                                    pool. A slow pair can rest on the ledge behind the hole
     the Hedge Bear       four quick obstacles with no pads (hedge, pond, hole, hedge) while a topiary bear lumbers after the
                          SHIFTER; if it catches up, it licks them ("Slurp!") back to the start of the obstacle
     the Thorns           a wall no animal can pass. The dial goes wild and finds a new shape, the CASTER casts it:
                          a DRAGON. The SHIFTER flies it, the CASTER rides it and breathes its fire (action; up / down
                          aims): bramble curtains only open where their red knot burns, lanterns to light, snapdragons to
                          dodge or to make sneeze, and at the end the Great Lantern (three breaths)
   Wrong shape, soft and funny: a sinking wizard ("Glub!") or frog pops back to the obstacle's start; WIZMORPH.wrongN
   wrong tries at one obstacle are an Oops. GOLD HELP after WIZ.goldAfter Oops in one part: the right shape blinks gold on
   the CASTER's dial (announced). Fireflies float along the best way through; the ones the SHIFTER touches come along.
   Stats (st.stats.morph): casts, wrong, ropes (gates opened), flies, lanterns.   Names: wizMorph* / WIZMORPH*.
   (The exam's Morph gate uses wizMorphCast / Set / Body / DrawAnimal on a small state of its own.) */
const WIZMORPH = {
  floor: 430, walk: 170, under: 186, start: 300,   // the garden floor; the wall's top and underside
  range: 420,
  shapes: ['frog', 'fish', 'bat'],
  box: { plain: [22, 26], frog: [22, 18], fish: [26, 14], bat: [16, 14] },
  frog: { walk: 80, jumpV: 930, air: 240, airAcc: 900, glide: 260, toes: 34, float: 1.4 },
  fish: { swim: 200, acc: 900, flop: 70, flopV: 260, flopT: 0.5, leap: 560, dash: 420, air: 190, jet: 330, pop: 540 },
  bat: { g: 900, flap: 260, fly: 130, acc: 700, fall: 135, ceil: 110, damp: 130, cling: [44, 64], crawl: 105 },
  pool: 100, ring: 58, mud: 70, bank: 130,
  pike: { wake: 0.7, v: 168, r: 24 },
  draught: { over: 130, reach: 100, g: 0.28, fall: 130 },     // the warm air before the leap's hole
  bear: { v: 96, slow: 64, fast: 240, near: 170, far: 440, r: 62, back: 310, wake: 1.3, wait: 1.5 },
  thorn: { look: 0.9, spin: 1.7 },
  wrongN: 3,
};
// the flight: x from the thorns
const WIZDRAGON = {
  v: 212, lean: 90, climb: 250, acc: 1000, top: 104, low: 366, rise: 1.9, boost: 0.35,
  fire: { v: 640, life: 0.72, every: 0.24, r: 15, aim: 0.62, turn: 4 },
  knot: 36, gap: 84, nose: 122,
  curtains: [[980, 260], [2020, 130], [2960, 320]],
  lanterns: [[420, 190], [640, 300], [1270, 120], [1480, 210], [1700, 320], [2280, 250], [2460, 150], [2660, 260], [3240, 210], [3420, 120]],
  snaps: [820, 1590, 2370, 3330], snap: { wait: 0.55, up: 0.2, hold: 0.45, down: 0.5, rest: 1.1, r: 30, h: 200 },
  great: [3980, 200], fin: 3,
};
const WIZMORPH_WALK = [
  { kind: 'hedge', part: 0, w: 430 }, { kind: 'moat', part: 0, w: 620 }, { kind: 'belfry', part: 0, w: 640, bell: true },
  { kind: 'fountain', part: 1, w: 540 }, { kind: 'bog', part: 1, w: 800 }, { kind: 'tower', part: 1, w: 480, bell: true },
  { kind: 'leap', part: 2, w: 800, bell: true },
  { kind: 'hedge', part: 3, w: 400, run: true }, { kind: 'pond', part: 3, w: 370, run: true }, { kind: 'hole', part: 3, w: 320, run: true }, { kind: 'hedge', part: 3, w: 400, run: true },
  { kind: 'thorns', part: 4, w: 560 },
];
const WIZMORPH_NEWS = ['The Topiary Walk: one animal for every obstacle!', 'The Fountain Court: up the jet, over the bog. Some need TWO animals!', 'The Moon Pool: frog, bat and fish, all in ONE leap!', 'The hedge bear is awake! Run, and change on the run!', 'Thorns as high as a house!'];
const WIZMORPH_JOKE = { frog: ['Ribbit?', 'A frog. Hmm.', 'Croak.'], fish: ['Flop. Flop.', 'A fish. On grass.', 'Glub?'], bat: ['Squeak?', 'Flap flap... bonk.', 'A bat. Well.'] };
const WIZMORPH_C = { grass: '#5fae6a', grassDk: '#3f7f4a', hedge: '#3f8a4a', hedgeDk: '#2a5e33', water: 'rgba(80,150,220,0.55)', waterTop: '#9fd4ff', stone: '#8e88b0', stoneDk: '#5e5878', wood: '#9a6a3e', woodDk: '#62401f', rope: '#e8d8b0' };
const wizMorphWatery = o => o.kind === 'moat' || o.kind === 'fountain' || o.kind === 'pond';

/* ---------- the garden ---------- */
function wizMorphSetup(st, L) {
  const ph = st.ph, K = WIZMORPH, F = K.floor;
  ph.cast = L.def.first || 0; ph.shift = 1 - ph.cast;
  Object.assign(ph, { t: 0, ob: 0, dial: 0, shape: 'plain', float: 0, flopT: 0, dashT: 0, sink: 0, morphT: 0, castT: 9, turnT: 9, gold: false, done: false, padT: 9, draft: false, batTop: null });
  ph.wrong = []; ph.obs = []; ph.shSolids = []; ph.caSolids = []; ph.pools = []; ph.bogs = []; ph.jets = []; ph.flies = []; ph.trail = []; ph.fl = null; ph.thorn = null;
  const S = ph.shSolids, C2 = ph.caSolids, cuts = [], box = (x0, y0, x1, y1, kind, o) => { const r = Object.assign({ x0, y0, x1, y1, kind }, o); S.push(r); return r; };
  // a wall from the walkway down with a hole only a bat fits through (y0..y1: the hole)
  const holed = (x, y0, y1, w = 34) => { box(x, K.under, x + w, y0, 'belfry'); box(x, y1, x + w, F, 'belfry'); box(x, y0, x + w, y1, 'plug', { bat: true }); return { x: x + w / 2, x0: x, x1: x + w, y0, y1, y: (y0 + y1) / 2, bot: y1 - 6 }; };
  const water = (x0, x1) => { const p = { x0, x1 }; ph.pools.push(p); cuts.push(p); box(x0, F + K.pool, x1, F + K.pool + 40, 'poolbed'); return p; };
  const fly = (...L2) => { for (const [x, y] of L2) ph.flies.push({ x, y, got: false }); };
  let sx = K.start;
  WIZMORPH_WALK.forEach((d, k) => {
    const o = Object.assign({ k, sx, x1: sx + d.w, done: false, holes: [] }, d), pad = (x, y = F) => { o.pad = { x0: sx + x - 30, x1: sx + x + 30, y }; };
    switch (d.kind) {
      case 'hedge': o.hedge = box(sx + 190, F - K.bank, sx + 232, F, 'hedge', { seed: k }); o.exit = sx + 240; pad(330); fly([sx + 120, F - 70], [sx + 150, F - 150], [sx + 210, F - 190], [sx + 270, F - 150], [sx + 300, F - 70]); break;
      case 'moat': o.pool = water(sx + 70, sx + 450); box(sx + 196, F + 54, sx + 238, F + K.pool, 'sunk'); box(sx + 320, F - 26, sx + 352, F + 48, 'weir'); o.exit = sx + 450; pad(530);
        fly([sx + 110, F + 60], [sx + 160, F + 40], [sx + 217, F + 28], [sx + 275, F + 54], [sx + 336, F + 76], [sx + 400, F + 60]); break;
      case 'belfry': o.holes = [holed(sx + 180, F - 76, F - 20), holed(sx + 380, F - 114, F - 66)]; box(sx + 326, F - 64, sx + 380, F - 52, 'sill', { one: true }); o.exit = sx + 420; pad(500); fly([sx + 130, F - 48], [sx + 197, F - 50], [sx + 255, F - 70], [sx + 320, F - 88], [sx + 397, F - 87], [sx + 450, F - 60]); break;
      case 'hole': o.holes = [holed(sx + 150, F - 76, F - 20)]; o.exit = sx + 196; fly([sx + 110, F - 48], [sx + 167, F - 50], [sx + 220, F - 60]); break;
      case 'pond': o.pool = water(sx + 60, sx + 260); o.exit = sx + 260; fly([sx + 100, F + 40], [sx + 160, F + 60], [sx + 220, F + 36]); break;
      case 'fountain': o.pool = water(sx + 60, sx + 350); box(sx + 350, F - K.bank, o.x1, F, 'bank'); o.jet = { x0: sx + 300, x1: sx + 350, y0: F - 152 }; ph.jets.push(o.jet);
        o.pike = { x: sx + 96, y: F + 84, x0: sx + 84, x1: sx + 292, home: sx + 96, t: 0, mode: 'nap', face: 1 }; o.exit = sx + 356; pad(440, F - K.bank);
        fly([sx + 120, F + 34], [sx + 190, F + 56], [sx + 260, F + 40], [sx + 325, F - 30], [sx + 325, F - 100], [sx + 350, F - 196]); break;
      case 'bog': o.bog = { x0: sx + 60, x1: sx + 660 }; ph.bogs.push(o.bog); cuts.push(o.bog); box(o.bog.x0, F + K.mud, o.bog.x1, F + K.mud + 60, 'mudbed');
        o.stools = [[178, 10, 46], [350, 46, 44], [516, 16, 46]].map(([x, h, r]) => box(sx + x - r, F - h, sx + x + r, F - h + 14, 'stool', { one: true, bob: 9, mid: sx + x })); o.exit = sx + 664; pad(726);
        fly([sx + 100, F - 130], [sx + 178, F - 50], [sx + 264, F - 210], [sx + 350, F - 86], [sx + 434, F - 210], [sx + 516, F - 56], [sx + 600, F - 180]); break;
      case 'tower': o.block = box(sx + 110, F - K.bank, sx + 262, F, 'block'); o.holes = [holed(sx + 262, F - 180, F - 144, 32)]; o.ring = { x: sx + 190, y: F - 150 }; o.exit = sx + 298; pad(372);
        fly([sx + 90, F - 110], [sx + 130, F - 190], [sx + 230, F - 164], [sx + 278, F - 162], [sx + 330, F - 120]); break;
      case 'leap': { const h = holed(sx + 250, F - 188, F - 146, 30); o.holes = [h]; o.ledge = box(h.x1, F - 146, h.x1 + 56, F, 'ledge'); o.pool = water(h.x1 + 56, sx + 590); o.exit = sx + 590; pad(660);
        o.ring = { x: h.x0 - 44, y: F - 172 }; o.ring2 = { x: h.x1 + 110, y: F - 78 };
        fly([sx + 150, F - 90], [sx + 180, F - 160], [sx + 215, F - 200], [sx + 265, F - 166], [sx + 340, F - 160], [sx + 400, F - 60], [sx + 440, F + 50], [sx + 510, F + 60], [sx + 580, F - 40]); break; }
      case 'thorns': o.wall = box(sx + 330, -200, sx + 420, F, 'thorns'); o.exit = 1e9; break;
    }
    if (!d.run && d.kind !== 'thorns') {
      o.rope = d.bell ? o.pad.x1 + 34 : null;
      // the gate on the wall, and the garden's own gate, so nobody wanders into the next obstacle too early
      o.gate = { x0: o.x1 - 14, y0: 40, x1: o.x1 + 2, y1: K.walk, kind: 'gate', ob: k }; C2.push(o.gate);
      o.fence = box(o.x1 - 6, K.under, o.x1 + 2, F, 'fence', { ob: k });
    }
    ph.obs.push(o); ph.wrong.push(0); sx = o.x1;
  });
  const th = ph.obs[11]; ph.end = sx; ph.x0 = th.wall.x1;   // (the flight starts here)
  // the garden wall (the CASTER's way; the SHIFTER's ceiling) ends in a round turret at the thorns
  const wx = th.sx + 300; ph.wallEnd = wx;
  C2.push({ x0: -40, y0: -400, x1: 0, y1: 800, kind: 'wall' }, { x0: 0, y0: K.walk, x1: wx, y1: K.under, kind: 'walk' }, { x0: wx - 8, y0: -400, x1: wx + 40, y1: 800, kind: 'wall' });
  box(-40, -400, 0, 800, 'wall'); box(0, K.walk, wx, K.under, 'walk');
  cuts.sort((a, b) => a.x0 - b.x0);
  let fx = 0;
  for (const c of cuts) { box(fx, F, c.x0, F + 300, 'floor'); fx = c.x1; }
  box(fx, F, ph.end + 5000, F + 300, 'floor');
  ph.bear = { x: ph.obs[7].sx - 60, mode: 'nap', t: 0, licks: 0, step: 0 };
  const ps = G.players, ca = ps[ph.cast], sh = ps[ph.shift];
  Object.assign(ca, { x: 140 - ca.w / 2, y: K.walk - ca.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  Object.assign(sh, { x: 180 - sh.w / 2, y: F - sh.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  st.cam = { x: 0, y: 0 };
  const s = wizStats(st); for (const k of ['casts', 'wrong', 'ropes', 'flies', 'lanterns']) s[k] = s[k] || 0;
  Object.assign(st.hm, { x: 760, y: 110, s: 0.75, face: -1, pose: 'talk' });
  wizSay(st, 'Shape Shifting! Turn your partner into the right animal.', 3);
  wizNews(st, WIZMORPH_NEWS[0]);
}
const wizMorphOb = ph => ph.obs[Math.min(ph.ob, 11)];
// the obstacle the SHIFTER is at. On the run from the bear nothing shuts behind it: whoever turns round stands on the wrong side again
function wizMorphAt(ph) { const p = G.players[ph.shift], cx = p.x + p.w / 2; return ph.obs.find((q, k) => k < ph.ob && q.run && cx > q.sx - 30 && cx < q.exit + 10) || wizMorphOb(ph); }
// the water at a spot: a pool or a fountain's jet
function wizMorphInPool(ph, x, y) { return ph.pools.find(pl => x > pl.x0 && x < pl.x1 && y > WIZMORPH.floor - 4) || null; }
function wizMorphInJet(ph, x, y) { return (ph.jets && ph.jets.find(j => x > j.x0 - 4 && x < j.x1 + 4 && y > j.y0 && y <= WIZMORPH.floor + 6)) || null; }
// the hole beside which a bat with its feet at y pushes against the wall (in direction d)
function wizMorphCling(ph, x, y, d) {
  const o = ph.obs && wizMorphAt(ph), K = WIZMORPH.bat, half = WIZMORPH.box.bat[0] / 2 + 3; if (!o || !o.holes) return null;
  return o.holes.find(h => Math.abs(x + d * half - (d > 0 ? h.x0 : h.x1)) < 5 && y > h.y0 - K.cling[0] && y < h.y1 + K.cling[1]) || null;
}
const wizMorphHole = (o, x) => o.holes.find(h => x < h.x1 + 8) || null;
// the shape the SHIFTER needs right now
function wizMorphNeed(ph) {
  const o = wizMorphAt(ph), p = G.players[ph.shift], cx = p.x + p.w / 2, feet = p.y + p.h, F = WIZMORPH.floor;
  if (!o || o.done && !o.run || ph.fl || o.kind === 'thorns') return 'plain';
  if (cx > o.exit + 10 && !(o.kind === 'tower' && feet < F - 60 && ph.shape === 'bat')) return ph.shape === 'bat' && feet < F - 30 && o.pad && cx < o.pad.x0 ? 'bat' : 'plain';
  switch (o.kind) {
    case 'hedge': case 'bog': return 'frog';
    case 'moat': case 'pond': case 'fountain': return 'fish';
    case 'belfry': case 'hole': return 'bat';
    case 'tower': return (feet <= F - 126 && cx > o.block.x0 && cx < o.block.x1 + 30) || (ph.shape === 'bat' && cx > o.block.x0) ? 'bat' : 'frog';
    case 'leap': {
      const h = o.holes[0], high = feet < F - WIZMORPH.draught.over && cx > h.x0 - WIZMORPH.draught.reach;
      if (cx > h.x1 + 6) return 'fish';
      return cx > h.x0 - 4 || (high && (ph.shape === 'bat' || !p.grounded)) ? 'bat' : 'frog';
    }
  }
  return 'plain';
}
// the shape after this one (the CASTER can turn the dial early)
function wizMorphNext(ph) {
  const o = wizMorphAt(ph), need = wizMorphNeed(ph), n = ph.obs[ph.obs.indexOf(o) + 1];
  if ((o.kind === 'tower' || o.kind === 'leap') && need === 'frog') return 'bat';
  if (o.kind === 'leap' && need === 'bat') return 'fish';
  if (!n || (need !== 'plain' && !o.run)) return null;
  return { hedge: 'frog', bog: 'frog', tower: 'frog', leap: 'frog', moat: 'fish', pond: 'fish', fountain: 'fish', belfry: 'bat', hole: 'bat' }[n.kind] || null;
}

// where the SHIFTER waits for its shape, short of the obstacle (the CASTER needn't cast before that)
function wizMorphStage(o) { return o.sx + ({ hedge: 110, moat: 46, belfry: 110, hole: 60, pond: 36, fountain: 36, bog: 36, tower: 40, leap: 130 }[o.kind] || 40); }

/* ---------- what each player should do now (for the hints and the computer) ---------- */
function wizMorphPlan(st) {
  const ph = st.ph, K = WIZMORPH, out = [null, null], ps = G.players, ca = ps[ph.cast], sh = ps[ph.shift];
  if (ph.fl) return wizDragonPlan(st);
  const o = wizMorphAt(ph), need = wizMorphNeed(ph), scx = sh.x + sh.w / 2, ccx = ca.x + ca.w / 2;
  const dist = Math.hypot(scx - ccx, sh.y - ca.y), turn = want => { const d = (K.shapes.indexOf(want) - ph.dial + 3) % 3; return d === 1 ? 'up' : d === 2 ? 'down' : null; };
  // the CASTER: dial to the needed shape, cast when it differs (in range); walk along above the SHIFTER
  let tap = null, why = 'follow';
  if (o.kind === 'thorns') { if (ph.thorn && ph.thorn.mode === 'ready' && dist < K.range - 20) { tap = 'act'; why = 'dragon'; } }
  else if (need !== 'plain' && need !== ph.shape) {
    tap = turn(need);
    if (tap) why = 'dial'; else if (dist > K.range - 20) why = 'closer';
    else if (ph.shape !== 'fish' && scx < wizMorphStage(o) - 14) why = 'soon'; else if (ph.morphT <= 0) { tap = 'act'; why = 'cast'; }
  } else { const next = wizMorphNext(ph); if (next && (tap = turn(next))) why = 'ready'; }
  out[ph.cast] = { why, tap, need, x: o.kind === 'thorns' ? o.sx + 200 : Math.min(scx - 10, o.gate && !o.done ? o.gate.x0 - 16 : ph.wallEnd - 20) };
  // the SHIFTER: through the obstacle in the right shape, then to the pad (and the bell)
  if (o.kind === 'thorns') out[ph.shift] = { why: 'thorns', x: o.sx + 250, ob: o };
  else if (need !== ph.shape && need !== 'plain') out[ph.shift] = { why: 'wait', need, x: scx, ob: o };
  else if (scx < o.exit + 10) out[ph.shift] = { why: 'through', need, x: o.exit + 30, ob: o };
  else if (o.run) out[ph.shift] = { why: 'walk', x: o.x1 + 30, ob: o };
  else out[ph.shift] = { why: 'rope', x: ph.shape === 'plain' && o.rope ? o.rope - 8 : (o.pad.x0 + o.pad.x1) / 2, ob: o, tap: o.rope && Math.abs(scx - o.rope) < WIZMORPH.ring - 8 && ph.shape === 'plain' && sh.grounded ? 'act' : null };
  return out;
}

/* ---------- the spell ---------- */
// a puff made of many small clouds round a spot
function wizMorphPoof(x, y, n, col, r) { for (let i = 0; i < n; i++) { const a = i * 2.4, d = r * Math.sqrt((i + 0.5) / n); FX.smoke(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 1, col, 6 + r * 0.06); } }
function wizMorphCast(st) {
  const ph = st.ph, K = WIZMORPH, ps = G.players, ca = ps[ph.cast], sh = ps[ph.shift];
  const d = Math.hypot(sh.x - ca.x, sh.y - ca.y);
  if (d > K.range) { wizPop(st, ca.x + ca.w / 2, ca.y - 30, 'Too far!', '#ffffff', 14); return; }
  const shape = K.shapes[ph.dial], x = sh.x + sh.w / 2, y = sh.y + sh.h / 2, o = ph.obs && wizMorphOb(ph);
  if (o && shape !== ph.shape && o.kind !== 'thorns' && !o.done && x > o.sx - 40) { const need = wizMorphNeed(ph); if (need !== 'plain' && need !== shape && wizMorphNext(ph) !== shape) { const J = WIZMORPH_JOKE[shape]; wizPop(st, x, y - 40, J[wizStats(st).casts % J.length], '#ffffff', 15); } }
  wizMorphSet(st, shape);
  wizStats(st).casts++; ph.morphT = 0.25; ph.castT = 0; Sfx.play('wizSpell_morph'); Sfx.play('wizMorphPoof');
  FX.ring(x, y, 34, '#ff8fd0'); wizMorphPoof(x, y, 12, '#ffd6ee', 24); FX.sparks(x, y, 10, '#ff8fd0'); FX.glint(x, y - 6, '#fff0fa', 20);
}
function wizMorphSet(st, shape) {
  const ph = st.ph, sh = G.players[ph.shift];
  if (shape === ph.shape) return;
  const inPool = wizMorphInPool(ph, sh.x + sh.w / 2, sh.y + sh.h);
  ph.shape = shape; ph.sink = 0; ph.turnT = 0; ph.float = shape === 'frog' && inPool ? WIZMORPH.frog.float : 0;
  // a bat turned in the air counts from the ground under it, and keeps the height it has
  const cx = sh.x + sh.w / 2, feet = sh.y + sh.h, under = (ph.shSolids || []).filter(q => !q.off && q.kind !== 'plug' && cx > q.x0 && cx < q.x1 && q.y0 >= feet - 4).map(q => q.y0);
  ph.batY = under.length ? Math.min(...under) : null; ph.batTop = shape === 'bat' && !sh.grounded ? feet : null;
  if (shape === 'plain') { ph.float = 0; Sfx.play('wizMorphPlain'); }
  wizMorphRoom(ph, sh);
}
// a larger animal than before: out of whatever its box now reaches into, the shortest way (a frog made of a bat right under the
// wall used to be pushed along it, over the next garden's gate)
function wizMorphRoom(ph, p) {
  const [bw, bh] = WIZMORPH.box[ph.shape];
  for (let n = 0; n < 3; n++) {
    const x0 = p.x + (p.w - bw) / 2, x1 = x0 + bw, y1 = p.y + p.h, y0 = y1 - bh;
    const r = (ph.shSolids || []).find(q => !q.off && !q.one && !(q.bat && ph.shape === 'bat') && x1 > q.x0 + 0.01 && x0 < q.x1 - 0.01 && y1 > q.y0 + 4 && y0 < q.y1 - 0.01); if (!r) return;
    const L = x1 - r.x0, R = r.x1 - x0, up = y1 - r.y0, dn = r.y1 - y0, m = Math.min(L, R, up, dn);
    if (m === dn) { p.y += dn; p.vy = Math.max(0, p.vy); } else if (m === up) { p.y -= up; p.vy = Math.min(0, p.vy); } else { p.x += m === L ? -L : R; p.vx = 0; }
  }
}
function wizMorphWrong(st, word) {
  const ph = st.ph, o = wizMorphOb(ph), sh = G.players[ph.shift], back = o.safe || { x: o.sx + 24, y: WIZMORPH.floor };
  ph.wrong[ph.ob]++; wizStats(st).wrong++; FX.glint(sh.x + sh.w / 2, sh.y, '#ffffff', 16);
  if (ph.wrong[ph.ob] >= WIZMORPH.wrongN) {
    ph.wrong[ph.ob] = 0;
    wizOops(st, sh, { word: word + ' Oops!', kind: 'shape', to: back });
    const n = wizMiss(st, 'g' + o.part);
    wizReact(st, 'calm', ['Well. That was an animal. Not the right one.', 'Frogs don\'t swim that way, dear.', 'Try reading the obstacle first.'][n % 3], 2.4);
    if (n >= WIZ.goldAfter && wizGoldOnce(st, 'dial' + o.part, 'Gold dial! The right shape blinks gold on the caster\'s wand.')) ph.gold = true;
  } else {
    wizPop(st, sh.x + sh.w / 2, sh.y - 20, word, '#bfe0ff', 18);
    Object.assign(sh, { x: back.x - sh.w / 2, y: back.y - sh.h - 2, vx: 0, vy: -200, grounded: false });
  }
  FX.ring(back.x, back.y - 14, 26, '#bfe0ff');
  st.cam.x = Math.min(st.cam.x, back.x - 160);   // (the camera follows the pop back)
  ph.sink = 0; ph.float = 0; ph.batTop = null; Sfx.play('wizMorphGlub');
}

/* ---------- the SHIFTER's body ---------- */
// (in its shape's box, set only for the move, so the player keeps its normal size)
function wizMorphBody(st, p, dt) {
  const ph = st.ph, K = WIZMORPH, [bw, bh] = K.box[ph.shape];
  const w0 = p.w, h0 = p.h, dx = (w0 - bw) / 2, dy = h0 - bh;
  p.x += dx; p.y += dy; p.w = bw; p.h = bh;
  const sol = ph.shSolids.filter(r => !(r.bat && ph.shape === 'bat'));
  try { wizBody(p, dt, sol, { ctl: (q, d) => wizMorphCtl(st, q, d) }); } finally { p.x -= dx; p.y -= dy; p.w = w0; p.h = h0; }
  wizMorphClamp(st, p);
}
// the screen's edges: nobody walks out of view
function wizMorphClamp(st, p) {
  if (p.x < st.cam.x) { p.x = st.cam.x; p.vx = Math.max(0, p.vx); } else if (p.x > st.cam.x + W - p.w) { p.x = st.cam.x + W - p.w; p.vx = Math.min(0, p.vx); }
}
function wizMorphCtl(st, p, dt) {
  const ph = st.ph, K = WIZMORPH, F = K.floor, i = p.input, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0), up = wizUp(p);
  const cx = p.x + p.w / 2, water = wizMorphInPool(ph, cx, p.y + p.h - 2), jet = wizMorphInJet(ph, cx, p.y + p.h - 2);
  const jumpP = p.pendingJump; p.pendingJump = false;
  if (dir) p.face = dir;
  const toward = (v, want, acc) => v + clamp(want - v, -acc * dt, acc * dt);
  switch (ph.shape) {
    case 'plain': p.pendingJump = jumpP; control(p, dt); break;
    case 'frog': {
      const fr = K.frog;
      if (water && ph.float > 0) {
        // (turned into a frog in the water: floating, about to leap out)
        p.vy = 0; p.y = Math.min(p.y, F - p.h + 4); p.vx = toward(p.vx, dir * 60, 900);
        if (jumpP || up) { p.vy = -fr.jumpV; p.vx = (dir || p.face) * fr.air; ph.float = 0; Sfx.play('wizMorphBoing'); }
        break;
      }
      if (p.grounded) {
        p.vx = toward(p.vx, dir * fr.walk, 1600);
        if (jumpP) { p.vy = -fr.jumpV; p.vx = (dir || 0) * fr.air; p.grounded = false; Sfx.play('wizMorphBoing'); FX.dust(cx, p.y + p.h, 0, 5, '#a8d890'); }
      } else { p.vx = toward(p.vx, dir * fr.air, dir ? fr.airAcc : fr.glide); }   // (a leap carries on by itself)
      // the warm draught under the leap's hole holds a falling frog up for a moment
      if (ph.draft && p.vy > -140) p.vy = Math.min(K.draught.fall, p.vy + PHYS.g * K.draught.g * dt);
      else p.vy = Math.min(PHYS.maxFall, p.vy + PHYS.g * dt);
      break;
    }
    case 'fish': {
      const fi = K.fish;
      ph.dashT = Math.max(0, ph.dashT - dt);
      if (jet && !(water && i.down)) {
        // up the fountain, and out at the top
        p.vx = toward(p.vx, dir * fi.swim * 0.6, fi.acc); p.vy = toward(p.vy, i.down ? 60 : -fi.jet, 2600);
        if (!ph.jetIn) { ph.jetIn = true; Sfx.play('wizMorphWhoosh'); }
        if (p.y + p.h < jet.y0 + 14 && p.vy < 0) { p.vy = -fi.pop; Sfx.play('wizMorphSplash'); FX.splash(cx, jet.y0, 1); }
      } else if (water) {
        ph.jetIn = false;
        const vy = (up ? -1 : 0) + (i.down ? 1 : 0);
        p.vx = ph.dashT > 0 ? p.face * fi.dash : toward(p.vx, dir * fi.swim, fi.acc);
        p.vy = toward(p.vy, vy * fi.swim, fi.acc);
        // at the surface: a leap out
        if (up && p.y + p.h < F + 14) { p.vy = -fi.leap; Sfx.play('wizMorphSplash'); FX.splash(cx, F, 1); }
        if (p.y < F - p.h - 2 && p.vy < 0 && !up) p.vy = 40;
      } else {
        // on land: flop flop
        ph.jetIn = false; ph.flopT = Math.max(0, ph.flopT - dt);
        if (p.grounded) { p.vx = toward(p.vx, 0, 900); if (dir && ph.flopT <= 0) { p.vy = -fi.flopV; p.vx = dir * fi.flop; ph.flopT = fi.flopT; Sfx.play('wizMorphFlop'); } }
        else if (ph.flopT <= 0 && ph.obs) p.vx = toward(p.vx, dir * fi.air, 500);   // (not in the exam's moat)
        p.vy = Math.min(PHYS.maxFall, p.vy + PHYS.g * dt);
      }
      break;
    }
    case 'bat': {
      const bt = K.bat;
      // (a bat flies low: no higher than WIZMORPH.bat.ceil over the ground it took off from, or where it was turned)
      if (p.grounded && p.ground) { ph.batY = p.ground.y0; ph.batTop = null; }
      const top = Math.min((ph.batY != null ? ph.batY : F) - bt.ceil, ph.batTop != null ? ph.batTop : 1e9);
      if (jumpP) { if (p.y + p.h > top + 10) { p.vy = -bt.flap; Sfx.play('wizMorphFlap'); } else if (!(ph.highT > 0)) { ph.highT = 1.2; wizPop(st, cx, p.y - 14, 'Too high for a bat!', '#d8c8ff', 13); } }
      if (p.y + p.h < top && p.vy < 0) p.vy = 0;
      p.vx = p.grounded && !jumpP ? toward(p.vx, 0, 1200) : toward(p.vx, dir * bt.fly, bt.acc);
      p.vy = Math.min(ph.draft ? 42 : bt.fall, p.vy + bt.g * (ph.draft ? 0.5 : 1) * dt);   // (a bat hangs on the warm draught)
      // pushed against the wall beside a hole it clings on and crawls to the opening
      const h = dir && !p.grounded && wizMorphCling(ph, cx, p.y + p.h, dir); ph.cling = !!h;
      if (h) { const y = (h.y0 + h.y1 + p.h) / 2 - p.y - p.h; p.vy = clamp(y * 9, -bt.crawl, bt.crawl); }
      break;
    }
  }
}

/* ---------- the step ---------- */
function wizMorphStep(st, dt) {
  const ph = st.ph, K = WIZMORPH, F = K.floor, ps = G.players, ca = ps[ph.cast], sh = ps[ph.shift];
  ph.t += dt;
  if (st.idle) { wizMorphCoast(st, dt); return; }
  for (const k of ['castT', 'turnT', 'padT']) ph[k] += dt;
  if (ph.fl) { wizDragonStep(st, dt); return; }
  ph.morphT = Math.max(0, ph.morphT - dt); ph.float = Math.max(0, ph.float - dt); ph.highT = Math.max(0, (ph.highT || 0) - dt);
  // --- the CASTER: the dial (up / down presses), the cast, walking the wall ---
  const wild = ph.thorn && ph.thorn.mode !== 'look', upNow = wizUp(ca), dnNow = !!ca.input.down;
  if (!wild && upNow && !ph.upWas) { ph.dial = (ph.dial + 1) % 3; ph.dialT = ph.t; Sfx.play('wizMorphDial'); }
  if (!wild && dnNow && !ph.dnWas) { ph.dial = (ph.dial + 2) % 3; ph.dialT = ph.t; Sfx.play('wizMorphDial'); }
  ph.upWas = upNow; ph.dnWas = dnNow;
  const castP = ca.pendingAct; ca.pendingAct = false; ca.pendingJump = false;
  if (castP && !wild) wizMorphCast(st);
  if (castP && wild && ph.thorn.mode === 'ready') { if (Math.hypot(sh.x - ca.x, sh.y - ca.y) > K.range) wizPop(st, ca.x + ca.w / 2, ca.y - 30, 'Too far!', '#ffffff', 14); else { wizDragonStart(st); return; } }
  wizBody(ca, dt, ph.caSolids, { ctl: (p, d) => { const real = p.input; p.input = Object.assign({}, real, { jump: false, up: false, down: false }); p.pendingJump = false; try { control(p, d); } finally { p.input = real; } } });
  wizMorphClamp(st, ca);
  // --- the SHIFTER ---
  const o = wizMorphOb(ph);
  if (ph.shape === 'fish' && sh.pendingAct) { ph.dashT = 0.25; Sfx.play('wizMorphSplash'); }
  if (ph.shape === 'bat' && sh.pendingAct) sh.pendingJump = true;   // (a flap)
  const ropeP = sh.pendingAct && ph.shape === 'plain'; sh.pendingAct = false;
  ph.draft = o.kind === 'leap' && sh.y + sh.h < F - K.draught.over && sh.x + sh.w / 2 > o.holes[0].x0 - K.draught.reach && sh.x + sh.w / 2 < o.holes[0].x0;
  const wasWet = !!wizMorphInPool(ph, sh.x + sh.w / 2, sh.y + sh.h - 2);
  wizMorphBody(st, sh, dt);
  const cx = sh.x + sh.w / 2, feet = sh.y + sh.h;
  if (!!wizMorphInPool(ph, cx, feet - 2) !== wasWet) FX.splash(cx, F + 2, wasWet ? 0.7 : 1.1);
  // a frog that only just misses a toadstool holds on to its edge with sticky toes
  if (ph.shape === 'frog' && !sh.grounded && sh.vy > 0 && o.stools) for (const s of o.stools) { const gap = s.x0 - cx > 0 ? s.x0 - cx : cx - s.x1; if (gap > 0 && gap < K.frog.toes && feet > s.y0 && feet < s.y0 + 22) { sh.x += (s.x0 - cx > 0 ? 1 : -1) * (gap + 6); sh.y = s.y0 - sh.h; sh.vy = 0; sh.vx = 0; sh.grounded = true; sh.ground = s; FX.dust(sh.x + sh.w / 2, s.y0, 0, 4, '#ffd8c0'); break; } }
  if (sh.ground && sh.ground.kind === 'stool') { if (ph.stool !== sh.ground) { ph.stool = sh.ground; sh.ground.bob = 0; Sfx.play('wizMorphBoing'); } } else ph.stool = null;
  for (const q of ph.obs) if (q.stools) for (const s of q.stools) s.bob += dt;
  // the water: a fish swims; anyone else sinks ("Glub!"), unless a frog just turned in it is about to leap
  const bog = ph.bogs.find(b => cx > b.x0 && cx < b.x1), damp = pl => cx > pl.x0 && cx < pl.x1 && feet > F - K.bat.damp;
  const pool = wizMorphInPool(ph, cx, feet - 2) || (bog && feet > F + 6 ? bog : null) || (ph.shape === 'bat' && (ph.pools.find(damp) || ph.bogs.find(damp)));
  if (pool && (pool === bog || (ph.shape !== 'fish' && !(ph.shape === 'frog' && ph.float > 0)))) {
    ph.sink += dt;
    if (ph.sink > 0.15 && !ph.splashed) { ph.splashed = true; Sfx.play('wizMorphSplash'); }
    if (ph.sink > (ph.shape === 'bat' ? 0.9 : 0.7)) { ph.splashed = false; wizMorphWrong(st, ph.shape === 'bat' ? 'Splash! Bats can\'t fly over water.' : pool === bog ? (ph.shape === 'fish' ? 'Blub! Mud is not water.' : 'Glub! Sticky!') : ph.shape === 'frog' ? 'Glub! Frogs sink.' : 'Glub!'); return; }
  } else { ph.sink = 0; ph.splashed = false; }
  if (feet > F + K.pool + 30) wizMorphWrong(st, 'Glub!');
  wizMorphPike(st, o, dt); wizMorphBear(st, dt); wizMorphFlies(st, cx, sh.y + sh.h / 2);
  // --- getting on: the plain pad, the bell, or just running on ---
  if (o.kind === 'leap' && !o.safe && sh.grounded && sh.ground === o.ledge) o.safe = { x: (o.ledge.x0 + o.ledge.x1) / 2, y: o.ledge.y0 };
  if (ph.stool) o.safe = { x: ph.stool.mid, y: ph.stool.y0 };
  if (o.kind === 'thorns') wizMorphThorns(st, o, dt);
  else if (o.run) { if (cx > o.exit + 20 && feet <= F + 2) { o.done = true; wizMorphOn(st); } }
  else if (!o.done) {
    if (sh.grounded && cx > o.pad.x0 && cx < o.pad.x1 && Math.abs(feet - o.pad.y) < 4) {
      if (ph.shape !== 'plain') { wizMorphSet(st, 'plain'); wizPop(st, cx, sh.y - 24, 'Plain again!', '#ffffff', 14); ph.padT = 0; FX.ring(cx, o.pad.y - 6, 40, '#cfe8ff'); FX.smoke(cx, feet - 12, 6, '#dff0ff', 16); }
      if (!o.bell) { wizMorphOpen(st, o, 'Gate open!'); return; }
    }
    if (ropeP && o.rope && Math.abs(cx - o.rope) < WIZMORPH.ring && Math.abs(feet - o.pad.y) < 40) { o.ringT = ph.t; Sfx.play('wizMorphBell'); Cam.kick(0, 3); wizMorphOpen(st, o, 'Ding dong!'); }
  }
  // a garden gate falls shut behind the SHIFTER: nobody has to come back through three obstacles in the wrong shape
  { const cx = sh.x + sh.w / 2, q = ph.obs.find(o => o.done && o.fence && o.fence.off && cx > o.fence.x1 + 40); if (q) { q.fence.off = false; q.shutT = ph.t; if (cx < q.fence.x1 + 500) Sfx.play('wizMorphRope'); }
    // (somebody on the wrong side of a gate that is done with: it opens again)
    const b = ph.obs.find(o => o.done && o.fence && !o.fence.off && cx < o.fence.x0 && cx > o.sx); if (b) { b.fence.off = true; b.openT = ph.t; }
    // (back in an obstacle that is done with, say down in the mud, where the shape for it is gone: after 3 s a breeze sets them down behind it)
    const w = ph.obs.find(o => o.done && o.pad && cx > o.sx - 20 && cx < o.exit - 14); ph.backT = w ? (ph.backT || 0) + dt : 0;
    if (ph.backT > 3) {
      const x = (w.pad.x0 + w.pad.x1) / 2; FX.glint(cx, sh.y, '#ffffff', 16); Object.assign(sh, { x: x - sh.w / 2, y: w.pad.y - sh.h - 2, vx: 0, vy: -200, grounded: false, ground: null });
      ph.backT = ph.sink = ph.float = 0; ph.batTop = null; ph.splashed = false; FX.ring(x, w.pad.y - 14, 26, '#bfe0ff'); wizPop(st, x, w.pad.y - 60, 'This way!', '#bfe0ff', 18); Sfx.play('wizWhoosh');
    } }
  wizMorphCam(st, dt);
  wizMorphHints(st);
}
function wizMorphOpen(st, o, word) {
  const ph = st.ph;
  o.done = true; o.openT = ph.t; o.gate.off = true; o.fence.off = true; wizStats(st).ropes++; Sfx.play('wizMorphRope');
  wizPop(st, (o.pad.x0 + o.pad.x1) / 2, o.pad.y - 76, word, '#ffd23f', 16); FX.dust(o.x1, WIZMORPH.floor, 0, 6); wizMorphOn(st);
}
function wizMorphOn(st) {
  const ph = st.ph, was = wizMorphOb(ph).part; ph.ob++; const o = wizMorphOb(ph);
  if (o.part !== was) { wizNews(st, WIZMORPH_NEWS[o.part]); ph.partT = 0; if (o.part === 2) wizSay(st, 'Three animals, one leap. I have only seen it done once.', 3); }
}
// the pike under the fountain: it wakes when a fish swims by
function wizMorphPike(st, o, dt) {
  const k = o.pike, K = WIZMORPH.pike, ph = st.ph, sh = G.players[ph.shift], x = sh.x + sh.w / 2, y = sh.y + sh.h - 7; if (!k) return;
  k.t += dt; const wet = ph.shape === 'fish' && y > WIZMORPH.floor && x > o.pool.x0 && x < o.pool.x1;
  if (k.mode === 'nap') { if (wet) { k.mode = 'wake'; k.t = 0; Sfx.play('wizMorphPike'); wizPop(st, k.x, WIZMORPH.floor + 50, '!', '#ffffff', 26); } return; }
  if (k.mode === 'wake') { if (k.t > K.wake) k.mode = 'hunt'; return; }
  const tx = wet ? clamp(x, k.x0, k.x1) : k.home, ty = wet ? clamp(y, WIZMORPH.floor + 24, WIZMORPH.floor + 84) : WIZMORPH.floor + 84, d = Math.hypot(tx - k.x, ty - k.y), v = Math.min(d, (wet ? K.v : 90) * dt);
  if (d > 1) { k.x += (tx - k.x) / d * v; k.y += (ty - k.y) / d * v; if (Math.abs(tx - k.x) > 6) k.face = tx > k.x ? 1 : -1; } else if (!wet) { k.mode = 'nap'; k.face = 1; }
  if (wet && Math.hypot(x - k.x - k.face * 20, y - k.y) < K.r) { k.mode = 'hunt'; k.bite = ph.t; Sfx.play('wizMorphChomp'); FX.splash(x, WIZMORPH.floor, 1.6); Cam.kick(0, 5); wizMorphWrong(st, 'Chomp! Ptoo!'); }
}
// the topiary bear: it wakes behind the SHIFTER and lumbers after them, never far, never quite there
function wizMorphBear(st, dt) {
  const ph = st.ph, b = ph.bear, K = WIZMORPH.bear, sh = G.players[ph.shift], x = sh.x + sh.w / 2, o = wizMorphOb(ph); b.t += dt; b.vx = 0;
  if (b.mode === 'nap') { if (o.part >= 3 && x > b.x + 90) { b.mode = 'wake'; b.t = 0; Sfx.play('wizMorphRoar'); Cam.kick(0, 8); wizWarn(st, sh.id, 1.2); FX.dust(b.x, WIZMORPH.floor, 0, 14, '#7ab070'); } return; }
  if (b.mode === 'wake') { if (b.t > K.wake) { b.mode = 'run'; b.t = 0; } return; }
  if (b.mode === 'lick') { if (b.t > K.wait + Math.min(6, b.licks * 1.2)) { b.mode = 'run'; b.t = 0; } return; }
  const d = x - b.x, stop = o.kind === 'thorns' ? o.sx + 40 : 1e9; if (b.x >= stop) { b.x = stop; if (b.mode !== 'growl') { b.mode = 'growl'; b.t = 0; } return; }
  b.vx = d > K.far ? K.fast : d < K.near ? K.slow : K.v; b.x += b.vx * dt; b.step += b.vx * dt / 34;
  if (Math.floor(b.step) !== b.was) { b.was = Math.floor(b.step); Sfx.play('wizMorphStomp'); if (d < 380) Cam.kick(0, 1.6); FX.dust(b.x + 30, WIZMORPH.floor, 0, 3, '#7ab070'); }
  if (o.part === 3 && d < K.r && d > -60) { b.mode = 'lick'; b.t = 0; b.licks++; Sfx.play('wizMorphSlurp'); FX.splash(x, sh.y, 1); wizMorphWrong(st, 'Slurp!'); b.x = Math.min(b.x, o.sx + 24 - K.back); }
}
function wizMorphFlies(st, x, y) {
  const ph = st.ph; ph.trail.unshift([x, y]); if (ph.trail.length > 130) ph.trail.pop();
  for (const f of ph.flies) if (!f.got && Math.abs(f.x - x) < 30 && Math.abs(f.y - y) < 30) { f.got = true; f.t = ph.t; f.n = wizStats(st).flies++; Sfx.play('wizMorphFly', f.n); FX.glint(f.x, f.y, '#fff2a0', 14); }
}
// the thorns: nothing fits. The dial goes wild, and stops at a shape nobody has seen
function wizMorphThorns(st, o, dt) {
  const ph = st.ph, K = WIZMORPH.thorn, ps = G.players, sh = ps[ph.shift], q = ph.thorn || (ph.thorn = { mode: 'look', t: 0 });
  if (ph.shape !== 'plain' && sh.grounded && sh.x > o.sx + 60) { wizMorphSet(st, 'plain'); FX.smoke(sh.x + 11, sh.y + 14, 6, '#dff0ff', 16); }
  if (!(ps[ph.cast].x > o.sx - 60 && sh.x > o.sx + 120 && ph.shape === 'plain') && q.mode === 'look') return;
  if (!q.said) { q.said = true; wizSay(st, 'Too high for a frog. Too dry for a fish. No hole for a bat. Hmm!', 3.4); }
  q.t += dt;
  if (q.mode === 'look' && q.t > K.look) { q.mode = 'spin'; q.t = 0; Sfx.play('wizMorphWild'); }
  if (q.mode === 'spin') { const n = Math.floor(q.t * 12); if (n !== q.n) { q.n = n; ph.dial = (ph.dial + 1) % 3; Sfx.play('wizMorphDial'); } if (q.t > K.spin) { q.mode = 'ready'; q.t = 0; Sfx.play('wizGold'); wizNews(st, 'The wand has found a new shape! Cast it!', true, 4); } }
}

/* ---------- the dragon ---------- */
function wizDragonStart(st) {
  const ph = st.ph, D = WIZDRAGON, sh = G.players[ph.shift], ca = G.players[ph.cast], X = ph.x0;
  ph.castT = 0; ph.shape = 'plain'; wizStats(st).casts++; st.hints = [null, null]; st.news = null;
  ph.fl = {
    mode: 'rise', t: 0, x: sh.x + 11, y: sh.y - 10, x0: sh.x + 11, y0: sh.y - 10, vx: 0, vy: 0, ride: false, cx: ca.x + 11, cy: ca.y + 13, aim: 0, cool: 0, inv: 0, boost: 0, fireT: 9, shots: [],
    curtains: D.curtains.map(([x, y]) => ({ x: X + x, y, burnt: 0, lit: false })), lanterns: D.lanterns.map(([x, y]) => ({ x: X + x, y, lit: false, t: 0 })),
    snaps: D.snaps.map((x, i) => ({ x: X + x, y: WIZMORPH.floor - 40, mode: 'wait', t: 0, i })), great: { x: X + D.great[0], y: D.great[1], hits: 0, t: 9 },
  };
  ph.bear.mode = 'scared'; ph.bear.t = 0;
  Sfx.play('wizMorphDragon'); Cam.kick(0, 12); wizSay(st, 'A DRAGON! Oh, well done. Mind my roses!', 3.2);
  FX.ring(sh.x + 11, sh.y, 90, '#ff8fd0'); wizMorphPoof(sh.x + 11, sh.y, 34, '#ffd6ee', 74); FX.sparks(sh.x + 11, sh.y, 26, '#ffd23f'); FX.word('ROAR!', sh.x + 40, sh.y - 90, '#ffb04a', 40);
}
// where the fire comes from
const wizDragonMouth = fl => { const a = fl.aim * WIZDRAGON.fire.aim; return { x: fl.x + 44 + Math.cos(a) * 32, y: fl.y - 24 + Math.sin(a) * 32, a }; };
function wizDragonStep(st, dt) {
  const ph = st.ph, fl = ph.fl, D = WIZDRAGON, ps = G.players, sh = ps[ph.shift], ca = ps[ph.cast], i = sh.input;
  fl.t += dt; fl.fireT += dt; fl.cool -= dt; fl.inv = Math.max(0, fl.inv - dt); fl.boost = Math.max(0, fl.boost - dt); fl.great.t += dt;
  ph.bear.t += dt; if (ph.bear.mode === 'scared') ph.bear.x -= 260 * dt;
  const act = ca.pendingAct, flap = sh.pendingAct || sh.pendingJump; for (const p of ps) { p.pendingAct = false; p.pendingJump = false; }
  if (fl.mode === 'rise') {
    // up out of the garden, past the wall (the CASTER hops on) and over the thorns
    const k = clamp(fl.t / D.rise, 0, 1), e = k * k * (3 - 2 * k), x1 = ph.x0 + 90, y1 = 190;
    fl.x = fl.x0 + (x1 - fl.x0) * e; fl.y = fl.y0 + (y1 - fl.y0) * Math.min(1, e * 1.4) - Math.sin(Math.min(1, k * 1.1) * Math.PI) * 130;
    if (!fl.ride && k > 0.32) { fl.ride = true; fl.rideT = fl.t; Sfx.play('wizMorphBoing'); }
    if (k >= 1) { fl.mode = 'fly'; fl.t = 0; fl.vx = D.v; wizNews(st, 'Fly! Burn the red knots to open the brambles, and light the lanterns!', false, 5); }
  } else if (fl.mode === 'fly') {
    const dx = (i.right ? 1 : 0) - (i.left ? 1 : 0), dy = (i.down ? 1 : 0) - (wizUp(sh) || i.up ? 1 : 0), to = (v, w, a) => v + clamp(w - v, -a * dt, a * dt);
    if (flap && fl.boost <= 0) { fl.boost = D.boost; fl.flapT = fl.t; Sfx.play('wizMorphWing'); if (!dy) fl.vy -= 120; }
    fl.vx = to(fl.vx, D.v + dx * D.lean + (fl.boost > 0 ? 120 : 0), D.acc); fl.vy = to(fl.vy, dy * D.climb * (fl.boost > 0 ? 1.5 : 1), D.acc * 1.3);
    fl.x += fl.vx * dt; fl.y += fl.vy * dt;
    if (fl.y < D.top) { fl.y = D.top; fl.vy = Math.max(0, fl.vy); } if (fl.y > D.low) { fl.y = D.low; fl.vy = Math.min(0, fl.vy); }
    // the brambles: through the burnt hole or not at all
    for (const c of fl.curtains) {
      if (c.lit) c.burnt = Math.min(1, c.burnt + dt * 2.4);
      if (fl.x > c.x + 70 || fl.x < c.x - D.nose) { c.nose = false; continue; }
      if (c.burnt > 0.5 && (c.nose || Math.abs(fl.y - c.y) < D.gap - 22)) { c.nose = true;   // (the nose is in: the hole leads the rest of the dragon)
        fl.y = clamp(fl.y, c.y - D.gap + 24, c.y + D.gap - 24); continue; }
      fl.x = c.x - D.nose; if (fl.vx > 60) { fl.vx = -150; if (!(c.ouch > fl.t - 1.6)) { c.ouch = fl.t; Sfx.play('wizMorphPrick'); Cam.kick(-3, 0); wizPop(st, c.x - 40, fl.y - 60, c.burnt > 0.5 ? 'Through the hole!' : 'Prickly!', '#ffffff', 17); } }
    }
    wizDragonSnaps(st, dt);
    if (fl.x > fl.great.x - 230) { fl.x = fl.great.x - 230; fl.vx = Math.min(fl.vx, 0); }
  } else {
    // round and round the lit lantern
    const a = fl.t * 1.5 + Math.PI, r = 150; fl.x += (fl.great.x + Math.cos(a) * r - fl.x) * Math.min(1, dt * 3); const y0 = fl.y; fl.y += (clamp(fl.great.y - 10 + Math.sin(a) * 90, D.top, D.low) - fl.y) * Math.min(1, dt * 3); fl.vy = (fl.y - y0) / Math.max(dt, 0.001); fl.back = Math.sin(a) > 0;
    if (Math.floor(fl.t * 5) !== fl.pop) { fl.pop = Math.floor(fl.t * 5); const q = fl.pop * 97 % 700; FX.sparks(fl.great.x - 350 + q, 90 + (fl.pop * 53) % 180, 14, ['#ffd23f', '#ff8fd0', '#8fe0ff', '#b8f08a'][fl.pop % 4]); Sfx.play('wizMorphFly', fl.pop * 3); }
    if (fl.t > D.fin && !ph.done) { ph.done = true; wizPhaseDone(st, { say: 'Frog, fish, bat AND dragon. Morph is yours!' }); }
  }
  // the CASTER's fire
  const ay = (ca.input.down ? 1 : 0) - (wizUp(ca) || ca.input.up ? 1 : 0); fl.aim += clamp(ay - fl.aim, -D.fire.turn * dt, D.fire.turn * dt);
  if (act && fl.mode === 'fly' && fl.cool <= 0) { const m = wizDragonMouth(fl); fl.cool = D.fire.every; fl.fireT = 0; fl.shots.push({ x: m.x, y: m.y, vx: Math.cos(m.a) * D.fire.v + fl.vx * 0.6, vy: Math.sin(m.a) * D.fire.v, t: 0 }); Sfx.play('wizMorphFire'); }
  for (const s of fl.shots) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.t > D.fire.life || s.y > WIZMORPH.floor + 10) s.off = true; else wizDragonHit(st, s); }
  fl.shots = fl.shots.filter(s => !s.off);
  // both players ride along (for the camera, the bubbles and the computer)
  const cs = fl.ride ? [fl.x - 26, fl.y - 38] : [fl.cx, fl.cy];
  Object.assign(sh, { x: fl.x - sh.w / 2, y: fl.y - sh.h / 2, vx: 0, vy: 0, grounded: true, face: 1 }); Object.assign(ca, { x: cs[0] - ca.w / 2, y: cs[1] - ca.h / 2, vx: 0, vy: 0, grounded: true, face: 1 });
  wizMorphFlies(st, fl.x - 60, fl.y);
  wizMorphCam(st, dt); wizMorphHints(st);
}
function wizDragonHit(st, s) {
  const ph = st.ph, fl = ph.fl, D = WIZDRAGON, near = (q, r) => Math.hypot(s.x - q.x, s.y - q.y) < r + D.fire.r;
  for (const l of fl.lanterns) if (!l.lit && near(l, 26)) { l.lit = true; l.t = fl.t; s.off = true; wizStats(st).lanterns++; Sfx.play('wizMorphLamp', wizStats(st).lanterns); FX.ring(l.x, l.y, 46, '#ffd98a'); FX.sparks(l.x, l.y, 12, '#ffd23f'); return; }
  for (const c of fl.curtains) {
    if (!c.lit && near(c, D.knot)) { c.lit = true; s.off = true; Sfx.play('wizMorphBurn'); Cam.kick(0, 6); FX.ring(c.x, c.y, 100, '#ffb04a'); FX.sparks(c.x, c.y, 26, '#ff9a3c'); wizMorphPoof(c.x, c.y, 14, '#8a7a72', 40); wizPop(st, c.x - 40, c.y - 70, 'Whoosh!', '#ffd23f', 24); return; }
    if (s.x > c.x - 22 && s.x < c.x + 40 && !(c.burnt > 0.5 && Math.abs(s.y - c.y) < D.gap)) { s.off = true; FX.smoke(s.x, s.y, 3, '#8a7a6a', 14); return; }
  }
  for (const n of fl.snaps) if (n.mode !== 'off' && n.y < WIZMORPH.floor - 60 && near(n, 34)) { n.mode = 'off'; n.t = 0; s.off = true; Sfx.play('wizMorphSneeze'); FX.sparks(n.x, n.y, 18, '#ff8a9a'); wizPop(st, n.x, n.y - 50, 'Achoo!', '#ffffff', 20); return; }
  const g = fl.great; if (near(g, 60) && g.hits < 3) {
    g.hits++; g.t = 0; s.off = true; Sfx.play('wizMorphLamp', g.hits * 4); FX.ring(g.x, g.y, 80, '#ffd98a'); FX.sparks(g.x, g.y, 20, '#ffd23f'); Cam.kick(0, 4);
    if (g.hits === 3) { fl.mode = 'fin'; fl.t = 0; Sfx.play('wizMorphFinale'); Cam.punch(0.06); FX.ring(g.x, g.y, 220, '#fff0b0'); wizCelebrate(st, 2.4); wizNews(st, 'The Great Lantern is lit! The whole garden wakes up!', true, 4); }
  }
}
// snapdragons: they shiver, then snap up at whatever flies over
function wizDragonSnaps(st, dt) {
  const ph = st.ph, fl = ph.fl, D = WIZDRAGON, K = D.snap, F = WIZMORPH.floor;
  for (const n of fl.snaps) {
    n.t += dt; const d = n.x - fl.x, lowY = F - 40, highY = F - K.h;
    if (n.mode === 'wait') { if (d < 330 && d > -60) { n.mode = 'shake'; n.t = 0; Sfx.play('wizMorphRustle'); } }
    else if (n.mode === 'shake') { if (n.t > K.wait) { n.mode = 'up'; n.t = 0; Sfx.play('wizMorphChomp'); } }
    else if (n.mode === 'up') { const k = Math.min(1, n.t / K.up); n.y = lowY + (highY - lowY) * k; if (n.t > K.up + K.hold) { n.mode = 'down'; n.t = 0; } }
    else if (n.mode === 'down') { n.y = highY + (lowY - highY) * Math.min(1, n.t / K.down); if (n.t > K.down + K.rest) { n.mode = 'wait'; n.t = 0; } }
    else n.y += (lowY - n.y) * Math.min(1, dt * 3);
    if (n.mode === 'up' && fl.inv <= 0 && Math.hypot(n.x - fl.x, n.y - fl.y) < K.r + 30) {
      fl.inv = 1.5; fl.vy = -300; fl.vx = -80; ph.bumps = (ph.bumps || 0) + 1; Sfx.play('wizMorphPrick'); Cam.kick(0, 7); FX.hit(fl.x, fl.y + 10, { k: 1, col: '#ff8a9a' });
      if (ph.bumps % 3 === 0) { wizOops(st, G.players[ph.shift], { word: 'Snap! Oops!', kind: 'shape', still: true }); } else wizPop(st, fl.x, fl.y - 60, 'Snap!', '#ffffff', 22);
    }
  }
}
function wizDragonPlan(st) {
  const ph = st.ph, fl = ph.fl, D = WIZDRAGON, out = [null, null]; if (fl.mode !== 'fly') { out[ph.cast] = { why: 'ride' }; out[ph.shift] = { why: 'ride' }; return out; }
  const m = wizDragonMouth(fl), wall = fl.curtains.find(c => fl.x < c.x + 40), T = [];
  for (const c of fl.curtains) if (!c.lit) { T.push({ k: 'knot', q: c, r: D.knot }); break; }   // (nothing behind the first shut curtain counts)
  const lim = T.length ? T[0].q.x : 1e9;
  for (const l of fl.lanterns) if (!l.lit && l.x < lim) T.push({ k: 'lantern', q: l, r: 26 });
  for (const n of fl.snaps) if (n.mode === 'up' && n.x < lim) T.push({ k: 'snap', q: n, r: 30 });
  if (fl.great.x < lim) T.push({ k: 'great', q: fl.great, r: 56 });
  // the CASTER: the nearest thing ahead the fire can reach
  let best = null;
  for (const a of T) { const dx = a.q.x - m.x, dy = a.q.y - m.y, d = Math.hypot(dx, dy); if (dx < 20 || dx > D.fire.v * D.fire.life * 0.95) continue; const ang = Math.atan2(dy, dx * 1.2); if (Math.abs(ang) > D.fire.aim + 0.05) continue; if (!best || d < best.d) best = { a, d, ang }; }
  const want = best ? clamp(best.ang / D.fire.aim, -1, 1) : 0;
  out[ph.cast] = { why: best ? 'fire' : 'ride', k: best && best.a.k, aim: want, tap: best && Math.abs(best.ang - fl.aim * D.fire.aim) < Math.max(0.07, best.a.r / best.d) ? 'act' : null };
  // the SHIFTER: level with the next hole or knot, on the way past the lanterns, over the snapdragons
  let y = 210, why = 'fly'; const near = fl.lanterns.find(l => !l.lit && l.x - fl.x > 70 && l.x - fl.x < 420 && l.x < lim);
  if (near) { y = near.y + 20; why = 'lantern'; }
  if (wall && wall.x - fl.x < 460) { y = wall.lit ? wall.y : wall.y + 18; why = wall.lit ? 'hole' : 'knot'; }
  else if (fl.x > fl.great.x - 420) { y = fl.great.y + 20; why = 'great'; }
  const sn = fl.snaps.find(n => n.mode !== 'off' && n.x - fl.x < 300 && n.x - fl.x > -70); if (sn && why !== 'hole' && why !== 'knot') { y = Math.min(y, 128); why = 'snap'; }
  out[ph.shift] = { why, y: clamp(y, D.top, D.low), x: 0 };
  return out;
}

/* ---------- hints, camera ---------- */
function wizMorphHints(st) {
  const ph = st.ph, P = wizMorphPlan(st), c = P[ph.cast], s = P[ph.shift], a = ph.cast, b = ph.shift;
  if (ph.fl) {
    if (ph.fl.mode !== 'fly') return;
    if (wizFree(st, a) && c.why === 'fire' && (c.k === 'knot' || c.k === 'great' || wizStats(st).lanterns < 2)) { if (c.tap || Math.abs(c.aim) < 0.4) wizHint(st, a, 'Breathe fire! ' + wizKey(a, 'act'), { live: true, cpu: 'Fire!', life: 1.2 }); else wizHint(st, a, 'Aim ' + (c.aim < 0 ? 'higher! ' + wizKey(a, 'up') : 'lower! ' + wizKey(a, 'down')), { live: true, cpu: 'Aim...', life: 0.8 }); }
    if (wizFree(st, b) && ph.fl.t < 3) wizHint(st, b, 'You are the dragon! Fly up and down', { cpu: 'Hold on tight!', life: 2 });
    else if (wizFree(st, b) && s.why === 'hole' && Math.abs(ph.fl.y - s.y) > 60) wizHint(st, b, 'Fly through the burnt hole!', { live: true, cpu: 'Through the hole!', life: 1.2 });
    else if (wizFree(st, b) && s.why === 'snap' && ph.fl.y > 200) wizHint(st, b, 'Snapdragon! Fly high!', { live: true, cpu: 'Up we go!', life: 1.2 });
    return;
  }
  if (wizFree(st, a)) {
    if (c.why === 'dial') wizHint(st, a, 'Turn the dial to ' + c.need.toUpperCase() + ': ' + wizKey(a, 'up') + ' / ' + wizKey(a, 'down'), { live: true, cpu: c.need[0].toUpperCase() + c.need.slice(1) + ', coming up!' });
    else if (c.why === 'cast') wizHint(st, a, 'Cast it! ' + wizKey(a, 'act'), { live: true, cpu: 'Morph!', life: 1.2 });
    else if (c.why === 'dragon') wizHint(st, a, 'Cast it! ' + wizKey(a, 'act'), { live: true, cpu: 'Here goes nothing!', life: 1.4 });
  }
  if (!wizFree(st, b)) return;
  const o = s.ob;
  if (s.tap === 'act') wizHint(st, b, 'Ring the bell! ' + wizKey(b, 'act'), { live: true, cpu: 'Ding dong!', life: 1.4 });
  else if (o && o.kind === 'leap' && ph.shape === 'frog' && s.why === 'through') wizHint(st, b, 'Leap at the high hole!', { live: true, cpu: 'Get the bat ready!', life: 1.6 });
  else if (o && o.pike && o.pike.mode === 'hunt' && ph.shape === 'fish' && s.why === 'through') wizHint(st, b, 'Into the fountain, quick!', { live: true, cpu: 'It\'s behind me!', life: 1.4 });
}
function wizMorphCam(st, dt) {
  const ph = st.ph, ps = G.players, sh = ps[ph.shift], ca = ps[ph.cast], fl = ph.fl;
  const want = fl ? (fl.mode === 'fin' ? fl.great.x - W / 2 : fl.x - 330) : clamp(sh.x * 0.7 + ca.x * 0.3 - W / 2 + 120, 0, ph.end + 100 - W);
  st.cam.x += (want - st.cam.x) * Math.min(1, (dt || 0) * (fl && fl.mode === 'fly' ? 5 : 3)); st.cam.y = 0; ph.goldNeed = ph.gold && !fl ? wizMorphNeed(ph) : null;
  const c = st.hm;
  c.x += (st.cam.x + (fl ? 130 : 820) - c.x) * Math.min(1, (dt || 0) * (fl ? 5 : 2)); c.y = (fl ? 150 : 100) + Math.sin(ph.t * 0.9) * 8; c.face = fl ? 1 : -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizMorphCoast(st, dt) {
  const ph = st.ph;
  if (!ph.obs) { wizCoast(dt); return; }
  for (const p of G.players) { p.vx = 0; p.vy = 0; p.pendingJump = false; p.pendingAct = false; }
  if (ph.fl && dt) { ph.fl.t += dt; ph.fl.great.t += dt; ph.fl.fireT += dt; }
  wizMorphCam(st, dt || 0);
}
// (the animals themselves are in art-morph.js; the exam draws them too)
function wizMorphDrawAnimal(shape, x, y, f, col, t, floating) { WZMORPH.animal(shape, x, y, f, col, t, { floating }); }

WIZ_PHASES.morph = {
  setup(st, L) { wizMorphSetup(st, L); },
  step(st, dt) { wizMorphStep(st, dt); },
  coast(st, dt) { wizMorphCoast(st, dt); },
  plan(st) { return wizMorphPlan(st); },
  hide(st) { const ph = st.ph; if (!ph.obs) return false; if (ph.fl) return [true, true]; return [0, 1].map(id => id === ph.shift && ph.shape !== 'plain'); },
  plainHero(st, p) { const ph = st.ph; return !!ph.obs && p.id === ph.shift && ph.shape !== 'plain'; },
  headLift(st, p) { const ph = st.ph; if (!ph.obs) return 0; if (ph.fl) return p.id === ph.cast ? 26 : -90; return p.id === ph.shift && ph.shape !== 'plain' ? -8 : 0; },
  labels(st) { const ph = st.ph, w = { plain: 'ring', frog: 'hop', fish: 'dash', bat: 'flap' }; return [0, 1].map(id => (id === ph.cast ? (ph.fl ? 'fire' : 'morph') : ph.fl ? 'flap' : w[ph.shape] || 'ring')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.cast ? 'Cast!' : 'Shift!')); },
  jobKeys(st) { return st.ph.cast === 1 ? ['shifter', 'caster'] : ['caster', 'shifter']; },
  legend(st) {
    const ph = st.ph, c = k => (k ? '<kbd>↑</kbd><kbd>↓</kbd> turn the dial' : '<kbd>W</kbd><kbd>S</kbd> turn the dial');
    return { pip: ph.cast === 0 ? c(0) : 'be the right animal', bo: ph.cast === 1 ? c(1) : 'be the right animal', pad: 'caster: stick up / down turns the dial,' };
  },
  hudText(st) { const ph = st.ph; return ph.fl ? 'Lanterns ' + (wizStats(st).lanterns || 0) + ' of ' + WIZDRAGON.lanterns.length : 'Obstacle ' + Math.min(12, ph.ob + 1) + ' of 12'; },
  progress(st) { const ph = st.ph; return { n: ph.done ? 12 : ph.ob, of: 12 }; },
  backdrop(st) { return WZMORPH.backdrop(st); },
  drawBack(st) { WZMORPH.back(st); },
  draw(st) { WZMORPH.things(st); },
  drawTop(st) { WZMORPH.top(st); },
  hud(st) { WZMORPH.hud(st); },
  statLine(st) { const s = st.stats.morph; return s && s.casts ? s.casts + ' morphs cast, ' + (s.flies || 0) + ' fireflies' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizMorphDial = function () { this.tone(900, 0.04, 'square', 0.02); this.tone(1350, 0.03, 'sine', 0.015, null, 0.02); };
Sfx.extra.wizMorphPlain = function () { this.tone(700, 0.12, 'sine', 0.03, 400); };
Sfx.extra.wizMorphGlub = function () { [300, 240, 180].forEach((f, i) => this.tone(f, 0.08, 'sine', 0.04, f * 0.7, i * 0.09)); };
Sfx.extra.wizMorphBoing = function () { this.tone(220, 0.18, 'triangle', 0.04, 660); };
Sfx.extra.wizMorphSplash = function () { this.noise(0.2, { f: 1800, to: 500, vol: 0.035 }); this.tone(620, 0.1, 'sine', 0.015, 260); };
Sfx.extra.wizMorphFlop = function () { this.tone(320, 0.05, 'square', 0.02, 200); };
Sfx.extra.wizMorphFlap = function () { this.noise(0.07, { f: 900, to: 400, vol: 0.03 }); this.tone(500, 0.04, 'triangle', 0.015, 300); };
Sfx.extra.wizMorphRope = function () { this.tone(200, 0.1, 'square', 0.03, 140); [523, 659].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.035, null, 0.08 + i * 0.07)); };
Sfx.extra.wizMorphPoof = function () { this.tone(400, 0.25, 'sine', 0.04, 1000); this.noise(0.18, { f: 2400, to: 900, vol: 0.02 }); };
Sfx.extra.wizMorphBell = function () { for (const [f, d] of [[392, 0], [784, 0], [1180, 0], [330, 0.42], [660, 0.42], [990, 0.42]]) this.tone(f, 0.9, 'sine', 0.035, f * 0.995, d); };
Sfx.extra.wizMorphWhoosh = function () { this.noise(0.5, { f: 500, to: 2600, vol: 0.04 }); this.tone(300, 0.4, 'sine', 0.02, 900); };
Sfx.extra.wizMorphPike = function () { this.tone(110, 0.3, 'sawtooth', 0.03, 180); this.tone(82, 0.35, 'sine', 0.05, 120, 0.05); };
Sfx.extra.wizMorphChomp = function () { this.tone(180, 0.07, 'square', 0.05, 70); this.noise(0.08, { f: 1200, to: 300, vol: 0.05, delay: 0.04 }); };
Sfx.extra.wizMorphRoar = function () { this.noise(0.8, { f: 300, to: 110, vol: 0.06 }); this.tone(96, 0.8, 'sawtooth', 0.05, 58); this.tone(143, 0.6, 'sawtooth', 0.025, 80, 0.05); };
Sfx.extra.wizMorphStomp = function () { this.tone(66, 0.14, 'sine', 0.06, 40); this.noise(0.1, { f: 900, to: 300, vol: 0.014 }); };
Sfx.extra.wizMorphSlurp = function () { this.tone(180, 0.35, 'sawtooth', 0.025, 900); this.noise(0.3, { f: 700, to: 2400, vol: 0.03 }); };
Sfx.extra.wizMorphFly = function (n = 0) { const f = 784 * Math.pow(2, [0, 2, 4, 7, 9][n % 5] / 12 + Math.floor(n % 15 / 5) * 0.5); this.tone(f, 0.12, 'sine', 0.03); this.tone(f * 2, 0.08, 'triangle', 0.012, null, 0.03); };
Sfx.extra.wizMorphWild = function () { for (let i = 0; i < 14; i++) this.tone(420 + i * 60, 0.07, 'triangle', 0.025, 520 + i * 70, i * 0.11); };
Sfx.extra.wizMorphDragon = function () { this.noise(1.1, { f: 240, to: 900, vol: 0.07 }); this.tone(70, 1.1, 'sawtooth', 0.06, 150); this.tone(105, 0.9, 'sawtooth', 0.035, 230, 0.08); [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.035, null, 0.5 + i * 0.09)); };
Sfx.extra.wizMorphWing = function () { this.noise(0.24, { f: 500, to: 160, vol: 0.05 }); };
Sfx.extra.wizMorphFire = function () { this.noise(0.3, { f: 1500, to: 300, vol: 0.05 }); this.tone(190, 0.2, 'sawtooth', 0.02, 90); };
Sfx.extra.wizMorphLamp = function (n = 0) { const f = 523 * Math.pow(2, [0, 4, 7, 9, 12][n % 5] / 12); [1, 1.5, 2].forEach((k, i) => this.tone(f * k, 0.28, 'triangle', 0.03, null, i * 0.05)); };
Sfx.extra.wizMorphBurn = function () { this.noise(0.8, { f: 700, to: 200, vol: 0.06 }); for (let i = 0; i < 6; i++) this.tone(900 - i * 90, 0.04, 'square', 0.012, 300, 0.05 + i * 0.07); };
Sfx.extra.wizMorphPrick = function () { this.tone(340, 0.08, 'square', 0.035, 160); };
Sfx.extra.wizMorphRustle = function () { for (let i = 0; i < 4; i++) this.noise(0.06, { f: 3200, to: 1600, vol: 0.02, delay: i * 0.1 }); };
Sfx.extra.wizMorphSneeze = function () { this.tone(500, 0.12, 'triangle', 0.03, 800); this.noise(0.25, { f: 2000, to: 500, vol: 0.045, delay: 0.1 }); };
Sfx.extra.wizMorphFinale = function () { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { this.tone(f, 0.6, 'triangle', 0.035, null, i * 0.1); this.tone(f / 2, 0.6, 'sine', 0.03, null, i * 0.1); }); };

/* ---------- the room ---------- */
wizRoom('morph', {
  jobs: {
    caster: { title: 'Caster', act: ['morph', 'fire'], legend: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd><kbd>S</kbd> turn the dial',
      howTo: ['Frog for hedges, fish for water, bat for holes.'] },
    shifter: { title: 'Shifter', act: ['ring', 'hop', 'dash', 'flap'], legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump',
      howTo: ['A fish swims with all four arrows. A bat flaps.', 'Ring the bell at the end of a garden.'] },
  },
  act: { label: 'morph', labels: ['morph', 'ring'] },
  tip: 'The caster turns the dial (up / down) and casts the right animal: frog for hedges, fish for water, bat for holes!',
  legend: { pip: '<kbd>W</kbd><kbd>S</kbd> turn the dial', bo: 'be the right animal', pad: 'caster: stick up / down turns the dial,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.12, min: 1, look: 30, pad: [130, 60], leash: false, y: 0.6 },
});
