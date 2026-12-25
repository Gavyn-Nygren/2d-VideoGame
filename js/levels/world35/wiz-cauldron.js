/* Pip & Bo - Level 35-1 Moonwick Academy: class 3 'cauldron' (Runaway Cauldron, spell Brew). */
'use strict';

/* ===== 35-1 class 3: Runaway Cauldron (WIZ_PHASES.cauldron) ======================================================
   Potions class. The big iron cauldron breaks its chain and runs away down the cellars, one long ride downhill. It must
   not boil over, and the recipe has to be finished on the way. The pictures are in art-cauldron.js (WZCAULDRON).

   THE TWO JOBS (room field `first` is the stirrer; nobody changes jobs)
   - STIRRER (sits on the rim with a big ladle, action word "stir"): bubbles swell in the pot; pressing the action while
     one fills its gold ring is a good stir and lowers the foam. A bubble nobody stirred raises it; at full the cauldron
     boils over ("FOOMP!"): a geyser under it, an Oops for the team, and the foam washes both of them back to the last
     flag. Later places have quick double and triple bubbles. UP / DOWN throws the switch at a fork: the top or the bottom
     rail (a sign shows which one is clean). LEFT pulls the brake: half speed for WIZCAUL.brake.t s, then it has to cool.
   - RUNNER (on foot ahead of the cauldron, action word "toss"): picks the next ingredient up by touching it (carried over
     the head) and tosses it in from WIZCAUL.toss px or less: the toss always lands. The later ones wait their turn. A
     look-alike has eyes and little feet; in the pot it is a "Blorp!": the foam jumps and it runs home. Every right
     ingredient calms the cauldron. A wanted ingredient that it rolls past hops on ahead by itself, so nothing is ever
     lost. A runner who gets caught rides on the rim for 2 s (no Oops) and is dropped off in front again.

   THE RIDE: three places of about 30 s with 8 ingredients each, a shut door after each. A finished potion blows the door
   open and the cauldron goes straight on; an unfinished one waits there on the buffers.
     1 The Pantry        flour sacks to bounce on, a cheese rack that falls over (its wheels roll after the runner)
     2 The Wine Cellar   barrels and crates, look-alikes, a great cask that bursts: a stream that carries both of them
     3 The Boiler Deep   steam vents, a gap, green fire balls from Old Grumble, the boiler whose mouth is the last door
     4 The Great Drop    (the peak) straight through Grumble: the runner jumps on the rim with a bag of star salt and the
                         cauldron races down a roller coaster of pipes with three broken places. To fly over one it takes
                         both: a good stir on the way there (the potion glows) and salt thrown in on the gold rail. Too
                         little and it plops into the goo below, which throws it back to the run-up. The last leap goes out
                         through a round window into the potions classroom, on to its stove.

   FAILS. A boil-over and a leap that falls short (team Oopses). GOLD HELP after WIZ.goldAfter boil-overs in one place: a
   gold ladle, twice the time to stir for 20 s; after two short leaps at one gap a slower run-up and a longer gold rail.
   NEVER ALONE. No stirring boils it over before the next flag, every time, and never gets over a gap; no runner, no recipe
   and no salt.
   Stats (st.stats.cauldron): stirs (good), blorps, scoops, brakes, foomps, leaps.   Names: wizCaul* / WIZCAUL*. */
const WIZCAUL = {
  y0: 420,                     // the floor at the top
  start: 560,                  // the first place starts here
  len: 4100, hall: 640,        // how long a place is, and the flat hall after it with the door in it
  door: 400,                   // the door, this far into the hall
  drop: 520,                   // how far a place goes down
  n: 8,                        // ingredients in a recipe
  base: [118, 128, 138],       // the cauldron's speed per place (px/s), plus its runaway extra:
  runUp: 2.2, runMax: 70, calm: 20, acc: 150,
  brake: { t: 2.6, cool: 4, k: 0.45 },
  // when the bubbles are ripe: the seconds between them, over and over (place 4 is the Great Drop)
  beats: [[1.25], [1.2, 1.2, 0.62], [1.05, 1.05, 0.58, 0.58], [0.8]],
  good: 0.12, miss: 0.135, splash: 0.05, blorp: 0.25, bad: 0.3,   // foam (good and miss: per second of bubble)
  geyser: 0.8, foamBack: 0.2, back: 950,                         // a boil-over: s of geyser, px/s of the way back
  toss: 310,
  scoop: { t: 2, cool: 1.2 },
  rim: 92,                     // the rim over the rail
  hiRail: 92,                  // the fork's upper rail over the floor
  lowShelf: 70, highShelf: 150, crate: 50, sack: 30, bounce: 830,
  vent: { period: 3.2, warn: 0.9, on: 1.0, h: 170 },
  goldT: 20,
  // where things are, from the start of a place. items: f floor, l low shelf, h high shelf (reached from a crate, or a flour
  // sack: 's'), w on the water; fakes: shelves with a look-alike of item i; bits: things the cauldron smashes on its way
  places: [
    { items: [['f', 330], ['l', 740], ['hs', 1190], ['f', 1700], ['f', 2110], ['l', 2560], ['hs', 3010], ['f', 3460]], fakes: [],
      crates: [950, 2790], barrels: [], vents: [], fork: { at: 2260, good: 'hi' }, cheese: 1240, bits: [180, 1420, 3700] },
    { items: [['l', 340], ['hc', 800], ['f', 1270], ['hc', 1700], ['w', 2440], ['w', 2880], ['l', 3330], ['hc', 3730]], fakes: [[1, 940], [3, 1840], [6, 3470]],
      crates: [], barrels: [560, 1080, 1460, 1980, 3560], vents: [], fork: { at: 1020, good: 'lo' }, flood: [2130, 3180], bits: [120, 2020, 3950] },
    { items: [['l', 340], ['f', 760], ['hc', 1190], ['f', 1960], ['l', 2380], ['hc', 2820], ['f', 3260], ['l', 3680]], fakes: [[2, 1330], [4, 2520], [7, 3820]],
      crates: [], barrels: [], vents: [560, 980, 3060, 3480], fork: { at: 2240, good: 'hi' }, gap: 1590, fire: [1750, 3050], bits: [150, 1450, 3950] },
  ],
  forkLen: 800, gapW: 120, gapDepth: 70, flags: 4,
  cheese: { n: 5, v: 360, r: 21 }, raft: { v: 250, every: 1.5 }, fire: { v: 190, every: 1.7, r: 15 }, push: 85,
  // the Great Drop, from the last door. track: [x, height below the door, how it gets there: s smooth, k a kicker, l a landing]
  track: [[0, 0], [240, 0, 's'], [720, 250, 's'], [950, 250, 's'], [1130, 186, 'k'], [1330, 236], [1720, 470, 'l'], [1980, 470, 's'], [2190, 384, 'k'], [2490, 470], [2920, 780, 'l'], [3240, 780, 's'], [3480, 640, 'k'], [4500, 760], [5600, 760, 's']],
  jumps: [{ at: 1130, to: 1330, t: 0.8, h: 95 }, { at: 2190, to: 2490, t: 1.05, h: 130 }, { at: 3480, to: 4500, t: 2.5, h: 330 }],
  window: 3930, stove: 4660, dropV: 350, zone: 240, runUpBack: 780,
};
// what each place cooks with
const WIZCAUL_TYPES = [['pepper', 'root', 'egg', 'honey'], ['grape', 'fog', 'shell', 'petal'], ['mush', 'ember', 'cog', 'crystal']];
const WIZCAUL_NAMES = { pepper: 'moon pepper', root: 'snoring root', egg: 'spotted egg', honey: 'jar of honey', grape: 'giant grape', fog: 'jar of fog', shell: 'humming shell', petal: 'sneezing petal',
  mush: 'glow mushroom', ember: 'jar of embers', cog: 'singing cog', crystal: 'cave crystal' };
const WIZCAUL_PLACES = ['The Pantry', 'The Wine Cellar', 'The Boiler Deep', 'The Great Drop'];
const wizCaulA = k => WIZCAUL.start + k * (WIZCAUL.len + WIZCAUL.hall);   // where place k starts
const wizCaulDoorX = k => wizCaulA(k) + WIZCAUL.len + WIZCAUL.door;       // its door
const wizCaulD0 = () => wizCaulDoorX(2);                                  // the Great Drop starts at the last door
// the floor: down each place in gentle waves, flat in the halls
function wizCaulFloor(x) {
  const K = WIZCAUL;
  if (x < K.start) return K.y0;
  for (let k = 0; k < 3; k++) {
    const a = wizCaulA(k), top = K.y0 + k * K.drop, u = (x - a) / K.len;
    if (u < 1) return top + K.drop * (u - Math.sin(u * Math.PI * 2) * 0.07) + 20 * Math.sin(u * Math.PI * 6) * Math.sin(u * Math.PI);
    if (x < a + K.len + K.hall || k === 2) return top + K.drop;
  }
  return K.y0 + 3 * K.drop;
}
// the rails of the Great Drop (over a broken place: a straight line from edge to edge)
function wizCaulTrack(x) {
  const K = WIZCAUL, d = x - wizCaulD0(), y = K.y0 + 3 * K.drop, P = K.track;
  if (d <= 0) return y;
  for (let i = 1; i < P.length; i++) if (d < P[i][0]) {
    const [x0, y0] = P[i - 1], [x1, y1, how] = P[i], u = (d - x0) / (x1 - x0), v = how === 's' ? u * u * (3 - 2 * u) : how === 'k' ? u * u : how === 'l' ? 1 - (1 - u) * (1 - u) : u;
    return y + y0 + (y1 - y0) * v;
  }
  return y + P[P.length - 1][1];
}
const wizCaulGround = x => (x > wizCaulD0() ? wizCaulTrack(x) : wizCaulFloor(x));
const wizCaulGapX = () => wizCaulA(2) + WIZCAUL.places[2].gap;
const wizCaulInGap = (x, m = 30) => { const g = wizCaulGapX(); return x > g - m && x < g + WIZCAUL.gapW + m; };
// the fork: how far up the upper rail is at x (0..1), for a fork object
function wizCaulHiK(f, x) {
  if (!f) return 0;
  const r = 170, d = x - f.x;
  if (d < 0 || d > f.len) return 0;
  const u = Math.min(1, d / r, (f.len - d) / r); return u * u * (3 - 2 * u);
}

function wizCaulSetup(st, L) {
  const ph = st.ph, K = WIZCAUL;
  ph.stir = L.def.first || 0; ph.run = 1 - ph.stir;
  ph.slope = 0; ph.got = 0; ph.t = 0; ph.mode = 'ready'; ph.modeT = 0;
  ph.cx = 300; ph.v = 0; ph.extra = 0; ph.bt = 0; ph.next = 0; ph.lastGood = -1; ph.foam = 0.1; ph.streak = 0;
  ph.brakeT = 0; ph.brakeCool = 0; ph.gold = 0; ph.silly = 0; ph.sillyC = 0; ph.carry = null; ph.scoop = 0; ph.scoopCool = 0;
  ph.lean = null; ph.fork = null; ph.tossFx = []; ph.stirAnim = 0; ph.geyser = 0; ph.drip = 0; ph.camY = 0; ph.wash = false; ph.tilt = 0; ph.tiltV = 0; ph.bump = 0;
  ph.wheels = []; ph.balls = []; ph.rafts = []; ph.flood = 0; ph.cheese = 0; ph.fireT = 0; ph.raftT = 0;
  ph.jump = 0; ph.charge = 0; ph.salted = false; ph.saltT = 0; ph.fly = null; ph.short = 0; ph.hopOn = 0; ph.trail = []; ph.landT = 0;
  // the course: ingredients, shelves, crates, sacks, barrels, vents, forks, flags, doors
  ph.items = []; ph.solids = []; ph.vents = []; ph.forks = []; ph.flags = []; ph.recipes = []; ph.doors = []; ph.bits = [];
  const S = ph.solids, box = (x, w, h, kind, o) => { const f = wizCaulFloor(x); S.push(Object.assign({ x0: x - w / 2, y0: f - h, x1: x + w / 2, y1: f + 4, kind }, o)); };
  const shelf = (x, w, h) => { const f = wizCaulFloor(x) - h; S.push({ x0: x - w / 2, y0: f, x1: x + w / 2, y1: f + 10, one: true, kind: 'shelf', high: h > 100 }); return f; };
  for (let k = 0; k < 3; k++) {
    const a = wizCaulA(k), P = K.places[k], types = WIZCAUL_TYPES[k];
    // the recipe: never the same thing twice in a row
    const rec = P.items.map((_, i) => types[(i + (i >> 2) + (i % 4 === 3 ? 0 : k)) % 4]);
    for (let i = 1; i < rec.length; i++) if (rec[i] === rec[i - 1]) rec[i] = types[(types.indexOf(rec[i]) + 1) % 4];
    ph.recipes.push(rec);
    P.items.forEach(([lv, dx], i) => {
      const x = a + dx, f = wizCaulFloor(x), it = { slope: k, idx: i, type: rec[i], good: true, lv: lv[0], hx: x, hy: f, used: false, hop: 0 };
      if (lv === 'l') it.hy = shelf(x, 70, K.lowShelf);
      if (lv[0] === 'h') { it.hy = shelf(x, 88, K.highShelf); it.step = x - 78; it.sack = lv === 'hs'; if (it.sack) box(it.step, 56, K.sack, 'sack', { sq: 0 }); else box(it.step, 50, K.crate, 'crate'); }
      it.x = it.hx; it.y = it.hy; ph.items.push(it);
    });
    for (const [i, dx] of P.fakes) { const x = a + dx, y = shelf(x, 64, K.lowShelf); ph.items.push({ slope: k, idx: -1, type: rec[i], good: false, lv: 'l', hx: x, hy: y, x, y, used: false, hop: 0 }); }
    for (const dx of P.crates) box(a + dx, 50, K.crate, 'crate');
    for (const dx of P.barrels) box(a + dx, 44, 42, 'barrel');
    P.vents.forEach((dx, i) => ph.vents.push({ x: a + dx, ph: i * 0.8, state: 'off' }));
    for (const dx of P.bits) ph.bits.push({ x: a + dx, k, hit: 0 });
    ph.forks.push({ slope: k, x: a + P.fork.at, len: K.forkLen, good: P.fork.good, bad: P.fork.good === 'hi' ? 'lo' : 'hi', sign: a + P.fork.at - 330, drip: a + P.fork.at + K.forkLen / 2, rail: null });
    for (let i = 0; i < K.flags; i++) ph.flags.push({ x: a + 10 + i * K.len / K.flags, lit: false });
    ph.doors.push({ x: wizCaulDoorX(k), open: 0 });
  }
  S.sort((a, b) => a.x0 - b.x0);
  ph.flag = { x: 300 };
  const rn = G.players[ph.run];
  Object.assign(rn, { x: 480 - rn.w / 2, y: K.y0 - rn.h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  wizCaulSeat(st);
  st.cam = { x: ph.cx - 300, y: wizCaulFloor(ph.cx + 200) - 430 }; ph.camY = st.cam.y;
  const s = wizStats(st); for (const k of ['stirs', 'blorps', 'scoops', 'brakes', 'foomps', 'leaps']) s[k] = s[k] || 0;
  Object.assign(st.hm, { x: ph.cx + 500, y: st.cam.y + 180, s: 0.66, face: -1, pose: 'talk' });
  wizSay(st, 'Potions! Oh dear. The cauldron\'s loose. Stir it and fill it!', 3);
}
const wizCaulY = ph => (ph.fly ? ph.fly.y : wizCaulGround(ph.cx) - (ph.fork && ph.fork.rail === 'hi' ? wizCaulHiK(ph.fork, ph.cx) * WIZCAUL.hiRail : 0));   // the wheels
const wizCaulRim = ph => wizCaulY(ph) - WIZCAUL.rim;
const wizCaulWant = ph => ph.items.find(it => it.slope === ph.slope && it.good && it.idx === ph.got && !it.used) || null;
const wizCaulRides = ph => ph.scoop > 0 || ph.mode === 'drop' || ph.mode === 'done';   // the runner is on the rim
// the stirrer sits on the rim (and the runner on the other side of it): keep p.x / p.y there for tags and bubbles
function wizCaulSeat(st) {
  const ph = st.ph, ps = G.players, r = wizCaulRim(ph), s = ps[ph.stir], q = ps[ph.run];
  Object.assign(s, { x: ph.cx - 30 - s.w / 2, y: r - s.h + 4, vx: 0, vy: 0, grounded: true, alive: true, face: 1 });
  if (wizCaulRides(ph)) { const u = ph.hopOn > 0 ? ph.hopOn / 0.5 : 0; Object.assign(q, { x: ph.cx + 30 - q.w / 2 + (ph.hopX || 0) * u, y: r - q.h + 4 + (ph.hopY || 0) * u - Math.sin(u * Math.PI) * 70, vx: 0, vy: 0, grounded: true, alive: true, face: 1 }); }
  else if (ph.wash) Object.assign(q, { x: ph.cx + 104 - q.w / 2, y: wizCaulFloor(ph.cx + 104) - q.h - 34, vx: 0, vy: 0, grounded: true, alive: true, face: 1 });
}

/* --- the bubbles: bubble k is ripe at wizCaulMarkT(ph, k) s of rolling (its own time to grow: wizCaulIv). A stir counts from
   a little before that to a little after --- */
const wizCaulPat = ph => WIZCAUL.beats[ph.mode === 'drop' ? 3 : ph.slope];
const wizCaulIv = (ph, k) => { const P = wizCaulPat(ph); return P[(k + P.length - 1) % P.length]; };
function wizCaulMarkT(ph, k) { const P = wizCaulPat(ph), n = P.length; let t = 0.95; for (let i = 0; i < n; i++) t += P[i] * (Math.floor(k / n) + (i < k % n ? 1 : 0)); return t; }
// (with help, a gold ladle or a third go at a gap, nearly any press while a bubble is there will do)
const wizCaulHelped = ph => ph.gold > 0 || (ph.mode === 'drop' && ph.short >= 2);
const wizCaulEarly = (ph, k) => Math.min(wizCaulHelped(ph) ? 0.25 : 0.17, wizCaulIv(ph, k) * 0.3);
const wizCaulLateT = (ph, k) => (wizCaulHelped(ph) ? Math.min(0.68, wizCaulIv(ph, k) * 0.65) : Math.min(0.32, wizCaulIv(ph, k) * 0.42));
function wizCaulNearK(ph) { let k = Math.max(0, ph.next - 1); while (wizCaulMarkT(ph, k) + wizCaulMarkT(ph, k + 1) < ph.bt * 2) k++; return k; }
const wizCaulStirred = ph => ph.lastGood >= wizCaulNearK(ph);
// the bubble a stir now would count for (or -1)
function wizCaulStirK(ph) {
  const k = wizCaulNearK(ph);
  for (const j of [k, k - 1]) { if (j < ph.next || j <= ph.lastGood) continue; const d = ph.bt - wizCaulMarkT(ph, j); if (d >= -wizCaulEarly(ph, j) && d <= wizCaulLateT(ph, j)) return j; }
  return -1;
}
// the Great Drop: the gap ahead, and how long its gold rail is
const wizCaulJump = ph => WIZCAUL.jumps[ph.jump] || null;
const wizCaulZone = ph => WIZCAUL.zone * (ph.short >= 2 ? 1.6 : 1);
const wizCaulInZone = ph => { const j = wizCaulJump(ph), d = ph.cx - wizCaulD0(); return !!j && !ph.fly && d > j.at - wizCaulZone(ph) && d <= j.at; };

function wizCaulPlan(st) {
  const ph = st.ph, out = [null, null], K = WIZCAUL, rolling = ph.mode === 'roll' || ph.mode === 'park' || (ph.mode === 'drop' && !ph.fly);
  // the stirrer: stir the ripe bubble; throw the switch before a fork; brake if the runner is about to be left behind
  const k = wizCaulNearK(ph), stirNow = rolling && !wizCaulStirred(ph) && Math.abs(ph.bt - wizCaulMarkT(ph, k)) < wizCaulEarly(ph, k) * 0.6;
  let hold = null, why = 'stir';
  const f = ph.forks[ph.slope], w = wizCaulWant(ph), rn = G.players[ph.run];
  if (ph.mode === 'roll' && f && ph.cx > f.x - 420 && ph.cx < f.x - 10 && ph.lean !== f.good) { hold = f.good === 'hi' ? 'up' : 'down'; why = 'switch'; }
  if (!hold && ph.mode === 'roll' && w && !ph.carry && ph.brakeT <= 0 && ph.brakeCool <= 0 && w.x < ph.cx + 260 && Math.abs(w.x - (rn.x + rn.w / 2)) > 140) { hold = 'left'; why = 'brake'; }
  out[ph.stir] = { tap: stirNow ? 'act' : null, hold, why, x: ph.cx, y: wizCaulRim(ph) };
  // the runner: fetch the wanted ingredient, toss it in; salt on the gold rail
  if (ph.mode === 'drop') out[ph.run] = { why: 'salt', tap: wizCaulInZone(ph) && !ph.salted && ph.saltT <= 0 ? 'act' : null };
  else if (ph.scoop > 0 || ph.wash || ph.mode === 'done') out[ph.run] = { why: 'wait' };
  else if (ph.carry) {
    const d = Math.hypot(rn.x + rn.w / 2 - ph.cx, rn.y + rn.h / 2 - (wizCaulRim(ph) - 10));
    out[ph.run] = { why: 'toss', x: ph.cx + 190, y: wizCaulFloor(ph.cx + 190), tap: d < K.toss - 30 ? 'act' : null, near: d < K.toss };
  } else if (w) out[ph.run] = { why: 'fetch', x: w.x, y: w.y, item: w, step: w.lv === 'h' ? w.step : null, sack: !!w.sack };
  else out[ph.run] = { why: 'wait', x: ph.cx + 220 };
  return out;
}

/* --- the stirrer --- */
function wizCaulGood(st, k) {
  const ph = st.ph, r = wizCaulRim(ph);
  ph.lastGood = k; ph.stirAnim = 0.4; wizStats(st).stirs++; ph.streak++;
  Sfx.play('wizCaulStir', Math.min(7, ph.streak));
  if (ph.mode === 'drop') { ph.charge = Math.min(3, ph.charge + 1); if (ph.charge === 1) wizPop(st, ph.cx, r - 46, 'It glows!', '#fff2a8', 17); wizSparks(ph.cx, r - 6, 'brew', 8); return; }
  ph.foam = Math.max(0, ph.foam - WIZCAUL.good * Math.max(0.8, wizCaulIv(ph, k)));
  if (ph.streak % 6 === 0) { ph.foam = Math.max(0, ph.foam - 0.1); wizPop(st, ph.cx, r - 46, ['Silky!', 'Velvety!', 'Perfect swirl!'][(ph.streak / 6 - 1) % 3], '#fff2a8', 18); wizSparks(ph.cx, r - 8, 'brew', 12); }
}
function wizCaulFoomp(st) {
  const ph = st.ph;
  if (!wizTeamOops(st, { word: 'FOOMP!', x: ph.cx, y: wizCaulRim(ph) - 60, kind: 'boil' })) { ph.foam = 0.9; return; }
  wizStats(st).foomps++;
  ph.mode = 'boil'; ph.modeT = 0; ph.geyser = WIZCAUL.geyser; ph.v = 0; ph.streak = 0; Sfx.play('wizCaulFoomp'); hitStop(0.06); if (Cam.on) Cam.kick(0, 14);
  const n = wizMiss(st, 's' + ph.slope);
  wizReact(st, 'calm', ['Well. That was a potion. Not the right one.', 'Stir when the bubble fills the gold ring, dears.', 'Foam is not a flavour.'][n % 3], 2.4);
  if (n >= WIZ.goldAfter && wizGoldOnce(st, 'ladle' + ph.slope, 'Gold ladle! Much more time to stir for 20 s.')) ph.gold = WIZCAUL.goldT;
  else if (n > WIZ.goldAfter) { ph.gold = WIZCAUL.goldT; wizNews(st, 'Gold ladle again for 20 s.', true); }
}
function wizCaulStir(st, dt, pressed) {
  const ph = st.ph, K = WIZCAUL, drop = ph.mode === 'drop' || ph.mode === 'park';   // (no foam in the Great Drop, nor while it waits at a door)
  ph.bt += dt;
  // a bubble nobody stirred raises the foam (less and less for somebody whose pot boiled over again and again on this slope)
  const mild = Math.max(0.35, 1 - 0.2 * wizMissN(st, 's' + ph.slope));
  while (ph.bt > wizCaulMarkT(ph, ph.next) + wizCaulLateT(ph, ph.next)) {
    if (ph.lastGood < ph.next) { ph.streak = 0; if (!drop) { ph.foam = Math.min(1, ph.foam + K.miss * mild * wizCaulIv(ph, ph.next)); if (ph.foam > 0.6) wizWarn(st, ph.stir, 0.6); } Sfx.play('wizCaulBloop'); }
    ph.next++;
  }
  if (!pressed) return;
  // (four short leaps: from then on the beat does not matter, every stir makes it glow)
  const k = ph.mode === 'drop' && ph.short >= 4 ? ph.next : wizCaulStirK(ph);
  if (k >= 0) { wizCaulGood(st, k); return; }
  if (!drop) ph.foam = Math.min(1, ph.foam + K.splash * mild);
  ph.streak = 0; ph.stirAnim = 0.25; wizPop(st, ph.cx, wizCaulRim(ph) - 40, 'Splish!', '#d8ecff', 14); Sfx.play('wizCaulSplish');
}

/* --- the runner's ingredients --- */
function wizCaulDropCarry(st) {
  const ph = st.ph, it = ph.carry;
  if (!it) return;
  ph.carry = null; it.carried = false; it.x = it.hx; it.y = it.hy; it.hop = 0.5;
}
function wizCaulToss(st, p) {
  const ph = st.ph, it = ph.carry;
  ph.carry = null; it.carried = false; it.used = true;
  ph.tossFx.push({ it, x0: p.x + p.w / 2, y0: p.y - 16, t: 0, life: 0.5 }); p.throwT = 0.25;
  Sfx.play('wizCaulToss');
}
// an ingredient lands in the pot
function wizCaulLand(st, it) {
  const ph = st.ph, K = WIZCAUL, r = wizCaulRim(ph), want = ph.recipes[ph.slope][ph.got];
  ph.bump = 1;
  if (it.good && it.slope === ph.slope && it.idx === ph.got && it.type === want) {
    ph.got++; ph.extra = Math.max(0, ph.extra - K.calm);
    wizSparks(ph.cx, r - 10, 'brew', 12); FX.splash(ph.cx, r - 6, 0.6, WZCAULDRON.brew(ph).lite); Sfx.play('wizCaulGood');
    wizPop(st, ph.cx, r - 46, ph.got >= K.n ? 'Recipe done!' : 'Plop!', '#fff2a8', ph.got >= K.n ? 24 : 18);
    if (ph.got >= K.n) { ph.foam = Math.min(ph.foam, 0.3); Sfx.play('wizGold'); wizSay(st, ['Done! Hold on, it kicks!', 'Lovely colour. Mind the door!', 'It\'s ready! Straight down Old Grumble\'s throat!'][ph.slope], 2.4); }
  } else {
    it.used = false; it.x = it.hx; it.y = it.hy; it.hop = 0.6;
    ph.foam = Math.min(1, ph.foam + K.blorp); ph.silly = 2.5; ph.sillyC = (ph.sillyC + 1) % 3; wizStats(st).blorps++;
    wizPop(st, ph.cx, r - 40, 'Blorp!', '#ff9ad8', 22); Sfx.play('wizCaulBlorp');
    wizHint(st, ph.run, 'That one had feet! Get the real ' + WIZCAUL_NAMES[want] + '.', { cpu: 'Oops, that one had feet!' });
  }
}
// something rolls into the runner: a tumble, no Oops, and they keep what they carry
function wizCaulTumble(st, rn, vx, word, snd = 'wizBonk') {
  if (st.safe[rn.id] > 0 || !rn.alive) return false;
  knock(rn, vx, -270, 0.42, 0.3); st.safe[rn.id] = 0.9; wizPop(st, rn.x + rn.w / 2, rn.y - 20, word, '#ffffff', 17); Sfx.play(snd, rn.id); rumble(rn.id, 0.5, 0.3, 140); burst(rn.x + rn.w / 2, rn.y + 8, '#ffffff', 7);
  return true;
}

/* --- what lives in each place --- */
function wizCaulPlaces(st, dt) {
  const ph = st.ph, K = WIZCAUL, k = ph.slope, P = K.places[k], a = wizCaulA(k), rn = G.players[ph.run], on = !wizCaulRides(ph) && !ph.wash, rx = rn.x + rn.w / 2, feet = rn.y + rn.h, d = ph.cx - a;
  // the cauldron smashes what stands in its way
  for (const b of ph.bits) if (!b.hit && ph.cx + 40 > b.x) { b.hit = G.clock; ph.bump = 1; ph.tiltV += 1.6; WZCAULDRON.smash(b.k, b.x, wizCaulFloor(b.x)); Sfx.play('wizCaulSmash'); fxShake(0.1); }
  // the Pantry: the cheese rack goes over as the cauldron comes near, and its wheels roll on down after the runner
  if (P.cheese != null && d > P.cheese && ph.cheese === 0) { ph.cheese = 0.001; Sfx.play('wizCaulRack'); wizNews(st, 'Cheese!'); wizWarn(st, ph.run, 1.2); }
  if (ph.cheese > 0) {
    const was = ph.cheese, rack = wizCaulA(0) + K.places[0].cheese + 330; ph.cheese += dt;
    for (let i = 0; i < K.cheese.n; i++) { const t0 = 0.5 + i * 0.62; if (was < t0 && ph.cheese >= t0) ph.wheels.push({ x: rack, y: wizCaulFloor(rack) - 150 + i * 14, vy: -120, v: 120, r: K.cheese.r, a: 0, k: i }); }
  }
  for (const w of ph.wheels) {
    const g = wizCaulFloor(w.x) - w.r; w.v += (K.cheese.v - w.v) * Math.min(1, dt * 3); w.x += w.v * dt; w.a += w.v * dt / w.r; w.vy += 1500 * dt; w.y += w.vy * dt;
    if (w.y > g) { w.y = g; if (w.vy > 160) Sfx.play('wizCaulThud'); w.vy = w.vy > 160 ? -w.vy * 0.42 : 0; }
    for (const r of ph.solids) if ((r.kind === 'crate' || r.kind === 'sack') && w.x + w.r + 26 > r.x0 && w.x < r.x1 && w.y > r.y0 - w.r) { w.vy = Math.min(w.vy, -430); break; }
    if (on && Math.abs(w.x - rx) < w.r + rn.w / 2 - 5 && Math.abs(w.y - (feet - rn.h / 2)) < w.r + rn.h / 2 - 6 && wizCaulTumble(st, rn, 230, 'Cheesed!')) w.vy = -300;
  }
  ph.wheels = ph.wheels.filter(w => w.x < st.cam.x + W + 80);
  // the Wine Cellar: the great cask bursts when the cauldron passes, and the stream takes everything along
  if (P.flood) {
    if (d > P.flood[0] - 40 && !ph.flood) { ph.flood = 0.01; Sfx.play('wizCaulFlood'); wizNews(st, 'The great cask!'); fxShake(0.35); if (Cam.on) Cam.kick(12, 4); hitStop(0.05); }
    if (ph.flood) ph.flood = Math.min(1, ph.flood + dt * 1.2);
    if (ph.flood > 0.2 && d < P.flood[1] && (ph.raftT -= dt) <= 0) { ph.raftT = K.raft.every; ph.rafts.push({ x: a + P.flood[0] + 10, v: 120, dx: 0, dy: 0, n: ph.rafts.length }); }
    for (const q of ph.rafts) { const x0 = q.x, y0 = wizCaulFloor(x0); q.v += (K.raft.v - q.v) * Math.min(1, dt * 2); q.x += q.v * dt; q.dx = q.x - x0; q.dy = wizCaulFloor(q.x) - y0; if (q.x > a + P.flood[1]) { q.off = true; FX.splash(q.x, wizCaulFloor(q.x) - 14, 0.8, '#e8708a'); } }
    ph.rafts = ph.rafts.filter(q => !q.off);
    if (on && ph.flood > 0.3 && rn.grounded && rn.ground && rn.ground.kind === 'floor' && rx > a + P.flood[0] && rx < a + P.flood[1]) rn.x += K.push * dt;
  }
  // the Boiler Deep: vents that blow on a rhythm, and Old Grumble spits balls of green fire up the hill
  for (const v of ph.vents) {
    const c = (ph.t + v.ph) % K.vent.period, was = v.state;
    v.state = c < K.vent.on ? 'on' : c > K.vent.period - K.vent.warn ? 'warn' : 'off';
    if (Math.abs(v.x - ph.cx) > 1200) continue;
    if (v.state === 'warn' && was === 'off' && Math.abs(v.x - rn.x) < 500) Sfx.play('wizCaulHiss');
    if (on && v.state === 'on' && Math.abs(rx - v.x) < 22 + rn.w / 2 && feet > wizCaulFloor(v.x) - K.vent.h) wizCaulTumble(st, rn, -240, 'Pfffsh!', 'wizCaulHiss');
  }
  if (P.fire && d > P.fire[0] && d < P.fire[1] && ph.mode === 'roll' && (ph.fireT -= dt) <= 0) { ph.fireT = K.fire.every; ph.balls.push({ x: Math.min(ph.cx + 860, wizCaulDoorX(2) - 60), t: 0 }); Sfx.play('wizCaulSpit'); }
  for (const b of ph.balls) {
    b.t += dt; b.x -= K.fire.v * dt; b.y = wizCaulFloor(b.x) - K.fire.r - Math.abs(Math.sin(b.t * 4.4)) * 16;
    if (on && Math.abs(b.x - rx) < K.fire.r + rn.w / 2 - 5 && Math.abs(b.y - (feet - rn.h / 2)) < K.fire.r + rn.h / 2 - 5 && wizCaulTumble(st, rn, -210, 'Hot hot hot!')) b.out = true;
    if (b.x < ph.cx + 46) { b.out = true; Sfx.play('wizCaulHiss'); FX.smoke(b.x, b.y, 5, 'rgba(220,255,235,0.8)', 9); }
    if (b.x < a + 1500) b.out = true;
  }
  ph.balls = ph.balls.filter(b => !b.out);
}

/* --- the doors --- */
function wizCaulBurst(st) {
  const ph = st.ph, k = ph.slope, D = ph.doors[k];
  D.open = G.clock || 0.01; Sfx.play('wizCaulBurst'); hitStop(0.08); fxShake(0.45); if (Cam.on) { Cam.kick(16, 4); Cam.punch(0.06); }
  WZCAULDRON.burst(k, D.x, wizCaulFloor(D.x)); Lumen.flash('#fff2c8', 0.35);
  rumble(0, 0.8, 0.5, 220); rumble(1, 0.8, 0.5, 220);
  wizCaulDropCarry(st); ph.bt = 0; ph.next = 0; ph.lastGood = -1; ph.lean = null; ph.fork = null; ph.wheels = []; ph.balls = []; ph.rafts = [];
  if (k < 2) { ph.slope++; ph.got = 0; ph.foam = Math.min(ph.foam, 0.15); ph.extra = 0; ph.flag = { x: D.x + 60 }; wizNews(st, WIZCAUL_PLACES[ph.slope]); return; }
  // down Old Grumble's throat: the runner jumps on, and off they go
  const rn = G.players[ph.run], on = ph.scoop > 0;
  ph.hopX = on ? 0 : rn.x + rn.w / 2 - ph.cx - 30; ph.hopY = on ? 0 : rn.y + rn.h - 4 - wizCaulRim(ph); ph.hopOn = 0.5; ph.scoop = 0;
  ph.mode = 'drop'; ph.modeT = 0; ph.foam = 0.15; ph.v = Math.max(ph.v, 200); ph.jump = 0; ph.charge = 0; ph.salted = false; ph.short = 0;
  st.hm.hidden = true; wizNews(st, WIZCAUL_PLACES[3]); wizHint(st, ph.run, 'Star salt on the gold rail!', { cpu: 'I\'ve got the star salt!', life: 2.4 });
}

/* --- the Great Drop --- */
function wizCaulFlyTo(ph, x1, y1, t, h, kind) { ph.fly = { x0: ph.cx, y0: wizCaulY(ph), y: wizCaulY(ph), x1, y1, t: 0, T: t, h, kind }; }
function wizCaulDropStep(st, dt, stirP, saltP) {
  const ph = st.ph, K = WIZCAUL, d0 = wizCaulD0(), j = wizCaulJump(ph);
  ph.hopOn = Math.max(0, ph.hopOn - dt); ph.saltT = Math.max(0, ph.saltT - dt);
  if (ph.fly) {
    const f = ph.fly; f.t += dt; const u = Math.min(1, f.t / f.T); ph.cx = f.x0 + (f.x1 - f.x0) * u; f.y = f.y0 + (f.y1 - f.y0) * u - 4 * f.h * u * (1 - u);
    if (f.kind === 'out' && !f.glass && ph.cx > d0 + K.window) { f.glass = true; ph.glass = G.clock || 0.01; Sfx.play('wizCaulBurst'); hitStop(0.09); fxShake(0.4); if (Cam.on) Cam.punch(0.08); WZCAULDRON.glass(d0 + K.window, f.y - 40); Lumen.flash('#e8f4ff', 0.4); }
    if (u < 1) return;
    ph.fly = null;
    if (f.kind === 'short') { FX.splash(ph.cx, f.y1, 2, '#7ef0a0'); Sfx.play('wizCaulBoing'); const bx = d0 + Math.max(250, j.at - K.runUpBack); ph.cx = f.x1; ph.fly = { x0: f.x1, y0: f.y1, y: f.y1, x1: bx, y1: wizCaulTrack(bx), t: 0, T: 0.95, h: 230, kind: 'boing' }; return; }
    FX.dust(ph.cx, f.y1, 0, 10); fxShake(0.25); if (Cam.on) Cam.kick(0, 12); ph.bump = 1; ph.tiltV += 2; Sfx.play('wizCaulClunk'); rumble(0, 0.6, 0.4, 160); rumble(1, 0.6, 0.4, 160);
    ph.charge = 0; ph.salted = false; ph.bt = 0; ph.next = 0; ph.lastGood = -1;
    if (f.kind === 'boing') { ph.v = K.dropV * 0.8; return; }
    ph.jump++; ph.short = 0; wizStats(st).leaps++;
    if (f.kind === 'out') { ph.v = 260; ph.last = true; Object.assign(st.hm, { x: d0 + K.stove + 250, y: wizCaulTrack(d0 + K.stove) - 40, s: 0.8, face: -1, pose: 'cheer', hidden: false }); }
    return;
  }
  if (ph.last) {   // rolling on to the stove
    const end = d0 + K.stove; ph.v = Math.max(40, Math.min(260, (end - ph.cx) * 2.4)); ph.cx = Math.min(end, ph.cx + ph.v * dt);
    if (ph.cx >= end - 0.5) { ph.mode = 'done'; ph.modeT = 0; ph.v = 0; ph.doneAt = G.clock || 0.01; Sfx.play('wizCaulClunk'); Sfx.play('wizCaulFoomp'); wizCelebrate(st, 1.5); wizStats(st).brewed = true; for (const q of [0, 1]) wizSparks(ph.cx + q * 40 - 20, wizCaulRim(ph) - 30, 'brew', 16); wizPhaseDone(st, { say: 'A perfect potion. Brew is yours!' }); }
    return;
  }
  wizCaulStir(st, dt, stirP);
  const slow = ph.short >= 2 ? 0.78 : 1, slope = (wizCaulTrack(ph.cx + 12) - wizCaulTrack(ph.cx - 12)) / 24;
  ph.v += (K.dropV * slow * (1 + slope * 0.28) - ph.v) * Math.min(1, dt * 2.2); ph.cx += ph.v * dt;
  // salt: on the gold rail it is what makes the potion jump
  if (saltP && !ph.salted && ph.saltT <= 0) {
    const r = wizCaulRim(ph); ph.saltT = 0.5; G.players[ph.run].throwT = 0.3; FX.sparks(ph.cx + 6, r - 24, 8, '#fff2a8', 1.6, 0.8, 160); Sfx.play('wizCaulSalt');
    if (wizCaulInZone(ph)) { ph.salted = true; wizPop(st, ph.cx + 30, r - 60, 'Salt!', '#fff2a8', 18); } else wizPop(st, ph.cx + 30, r - 56, 'Too soon!', '#ffffff', 15);
  }
  if (j && ph.cx >= d0 + j.at) {
    ph.cx = d0 + j.at;
    if (ph.salted && ph.charge > 0) {
      wizCaulFlyTo(ph, d0 + j.to, wizCaulTrack(d0 + j.to), j.t, j.h, ph.jump === 2 ? 'out' : 'leap'); Sfx.play('wizCaulLeap'); hitStop(0.06); if (Cam.on) Cam.kick(-6, -14); FX.boom(ph.cx - 30, wizCaulRim(ph) + 70, 0.7); FX.ring(ph.cx, wizCaulRim(ph), 90, '#c8ffc0', 6, 0.4); rumble(0, 0.8, 0.5, 220); rumble(1, 0.8, 0.5, 220);
      wizPop(st, ph.cx + 40, wizCaulRim(ph) - 60, ['Whee!', 'WHOOOA!', 'HOLD ON!'][ph.jump], '#fff2a8', 26);
    } else {
      ph.short++; wizTeamOops(st, { word: ph.salted ? 'No glow!' : 'No salt!', x: ph.cx + 40, y: wizCaulRim(ph) - 40, kind: 'short' });
      wizCaulFlyTo(ph, d0 + (j.at + Math.min(j.to, j.at + 340)) / 2, wizCaulTrack(d0 + j.at) + 200, 0.62, 34, 'short');
      if (ph.short === 2) wizHelp(st, 'A slower run-up and a longer gold rail!');
      else if (ph.short === 4) wizHelp(st, 'The potion is warm now: every stir makes it glow!');
      else if (ph.salted) wizHint(st, ph.stir, 'Stir on the way there! ' + wizKey(ph.stir, 'act'), { cpu: 'I\'ll stir sooner!', life: 1.3 }); else wizHint(st, ph.run, 'Salt on the gold rail! ' + wizKey(ph.run, 'act'), { cpu: 'Salt, right!', life: 1.6 });
    }
  }
}

function wizCaulStep(st, dt) {
  const ph = st.ph, K = WIZCAUL, ps = G.players, sp = ps[ph.stir], rn = ps[ph.run];
  ph.t += dt; ph.modeT += dt;
  if (st.idle) { wizCaulCoast(st, dt); return; }
  ph.gold = Math.max(0, ph.gold - dt); ph.silly = Math.max(0, ph.silly - dt); ph.stirAnim = Math.max(0, ph.stirAnim - dt); ph.bump = Math.max(0, ph.bump - dt * 3);
  ph.scoopCool = Math.max(0, ph.scoopCool - dt); ph.drip = Math.max(0, ph.drip - dt);
  for (const it of ph.items) if (it.hop > 0) it.hop = Math.max(0, it.hop - dt);
  for (const r of ph.solids) if (r.sq > 0) r.sq = Math.max(0, r.sq - dt * 3);
  const stirP = sp.pendingAct, x0 = ph.cx, v0 = ph.v; sp.pendingAct = false; sp.pendingJump = false;
  if (ph.mode === 'drop') { const p = rn.pendingAct; rn.pendingAct = rn.pendingJump = false; wizCaulDropStep(st, dt, stirP, p); }
  else if (ph.mode !== 'done') wizCaulRoll(st, dt, sp, stirP);
  // the pot swings on its hooks
  const lean = ph.fly ? clamp((ph.fly.y1 - ph.fly.y0) / 900, -0.2, 0.2) - 0.12 * Math.cos(Math.min(1, ph.fly.t / ph.fly.T) * Math.PI) : clamp((ph.v - v0) / dt / 900, -0.22, 0.22);
  ph.tiltV += (-lean - ph.tilt) * 60 * dt - ph.tiltV * 3.2 * dt; ph.tilt = clamp(ph.tilt + ph.tiltV * dt, -0.3, 0.3); ph.roll = (ph.roll || 0) + (ph.cx - x0) / 17;
  if (ph.mode !== 'drop' && ph.mode !== 'done') { wizCaulPlaces(st, dt); wizCaulRunner(st, dt, rn); }
  for (const fx of ph.tossFx) { fx.t += dt; if (fx.t >= fx.life && !fx.done) { fx.done = true; if (ph.mode === 'roll' || ph.mode === 'park' || ph.mode === 'ready') wizCaulLand(st, fx.it); else Object.assign(fx.it, { used: false, x: fx.it.hx, y: fx.it.hy, hop: 0.5 }); } }
  ph.tossFx = ph.tossFx.filter(fx => !fx.done);
  if (ph.carry) { ph.carry.x = rn.x + rn.w / 2; ph.carry.y = rn.y - 4; }
  wizCaulSeat(st); wizCaulCam(st, dt); wizCaulHints(st);
}
// the cauldron on the rails of the three places
function wizCaulRoll(st, dt, sp, stirP) {
  const ph = st.ph, K = WIZCAUL, rn = G.players[ph.run], D = ph.doors[ph.slope], done = ph.got >= K.n, end = D.x - 330, f = ph.forks[ph.slope];
  if (ph.mode === 'ready' && ph.modeT > 1.5) { ph.mode = 'roll'; ph.modeT = 0; if (ph.cx < 310) { ph.loose = true; Sfx.play('wizCaulChain'); fxShake(0.2); FX.sparks(ph.cx - 50, wizCaulY(ph) - 40, 12, '#ffd76a'); wizNews(st, WIZCAUL_PLACES[0]); } }
  if (ph.mode === 'park') wizCaulStir(st, dt, stirP);
  if (ph.mode === 'roll') {
    wizCaulStir(st, dt, stirP);
    if (sp.input.left && ph.brakeT <= 0 && ph.brakeCool <= 0) { ph.brakeT = K.brake.t; ph.braking = true; wizStats(st).brakes++; Sfx.play('wizCaulBrake'); }
    // the switch before a fork
    if (f && !f.rail && ph.cx < f.x && ph.cx > f.x - 650) { const l = sp.input.jump || sp.input.up ? 'hi' : sp.input.down ? 'lo' : null; if (l && l !== ph.lean) { ph.lean = l; Sfx.play('wizCaulSwitch'); } }
    if (f && !f.rail && ph.cx >= f.x) { f.rail = ph.lean || f.bad; ph.fork = f; Sfx.play(f.rail === f.good ? 'wizTick' : 'wizCaulCreak'); }
    if (f && f.rail && !f.dripped && ph.cx >= f.drip) {
      f.dripped = true;
      if (f.rail !== f.good) { ph.foam = Math.min(1, ph.foam + K.bad); ph.silly = 2.5; ph.drip = 1.2; wizPop(st, ph.cx, wizCaulRim(ph) - 46, ['Hiccup syrup!', 'Vinegar! Blergh!', 'Too hot!'][ph.slope], '#ff9ad8', 20); Sfx.play('wizCaulBlorp'); wizStats(st).syrup = (wizStats(st).syrup || 0) + 1; }
      else { wizPop(st, ph.cx, wizCaulRim(ph) - 46, 'Clean!', '#ffffff', 16); wizSparks(ph.cx, wizCaulRim(ph) - 10, 'brew', 6); }
    }
    if (ph.foam >= 1) { wizCaulFoomp(st); return; }
  }
  if (ph.brakeT > 0) { ph.brakeT -= dt; if (ph.brakeT <= 0) { ph.brakeT = 0; ph.braking = false; ph.brakeCool = K.brake.cool; } } else ph.brakeCool = Math.max(0, ph.brakeCool - dt);
  if (ph.mode === 'roll') {
    ph.extra = Math.min(K.runMax, ph.extra + K.runUp * dt);
    const slope = (wizCaulFloor(ph.cx + 10) - wizCaulFloor(ph.cx - 10)) / 20, wet = ph.flood > 0.3 && ph.slope === 1 && ph.cx > wizCaulA(1) + K.places[1].flood[0] && ph.cx < wizCaulA(1) + K.places[1].flood[1];
    let want = (K.base[ph.slope] + ph.extra) * (0.82 + slope * 1.5) * (wet ? 1.3 : 1) * (ph.braking ? K.brake.k : 1);
    if (done) want = Math.max(want, 300);          // the finished potion kicks: a sprint to the door
    else if (!done && ph.cx > end - 220) want = Math.min(want, 40 + (end - ph.cx) * 0.6);
    ph.v += clamp(want - ph.v, -K.acc * 2 * dt, K.acc * (done ? 2 : 1) * dt);
    ph.cx = done ? ph.cx + ph.v * dt : Math.min(end, ph.cx + ph.v * dt);
    for (const fl of ph.flags) if (!fl.lit && ph.cx >= fl.x) { fl.lit = true; ph.flag = fl; Sfx.play('wizTick'); }
    if (done && ph.cx > D.x - 60) { wizCaulBurst(st); return; }
    if (!done && ph.cx >= end - 0.5) { ph.mode = 'park'; ph.modeT = 0; ph.v = 0; ph.bump = 1; ph.tiltV += 1.5; Sfx.play('wizCaulClunk'); wizSay(st, 'The door only opens for a finished potion, dears.', 2.4); }
  } else if (ph.mode === 'boil') {
    ph.geyser = Math.max(0, ph.geyser - dt);
    if (ph.modeT >= K.geyser) {   // the foam washes the cauldron and the runner back to the last flag
      if (!ph.wash) { ph.wash = true; ph.scoop = 0; wizCaulDropCarry(st); Sfx.play('wizCaulFlood'); }
      ph.cx = Math.max(ph.flag.x + 1, ph.cx - K.back * dt); ph.foam = Math.max(K.foamBack, ph.foam - dt * 1.4);
      if (ph.cx <= ph.flag.x + 1.5) {
        ph.wash = false; ph.v = 0; ph.foam = K.foamBack; ph.extra = 0; ph.mode = 'ready'; ph.modeT = 1.1; ph.brakeT = 0; ph.braking = false; ph.brakeCool = 0; ph.bt = 0; ph.next = 0; ph.lastGood = -1;
        if (f && ph.cx < f.x) { f.rail = null; f.dripped = false; ph.fork = null; ph.lean = null; }
        const rx = ph.cx + 170 + (wizCaulInGap(ph.cx + 170) ? 160 : 0); Object.assign(rn, { x: rx - rn.w / 2, y: wizCaulFloor(rx) - rn.h - 30, vx: 60, vy: -220, grounded: false, alive: true });
      }
    }
  } else if (ph.mode === 'park' && done && ph.modeT > 0.35) { ph.mode = 'roll'; ph.modeT = 0; }
}
function wizCaulRunner(st, dt, rn) {
  const ph = st.ph, K = WIZCAUL;
  if (ph.wash) { rn.pendingAct = rn.pendingJump = false; return; }
  if (ph.scoop > 0) {
    ph.scoop -= dt; rn.pendingAct = false; rn.pendingJump = false;
    const rx = ph.cx + 150, D = ph.doors[ph.slope];
    if (ph.scoop <= 0 && !D.open && (rx > D.x - 60 || ph.got >= K.n)) ph.scoop = 0.1;   // (the last sprint: they ride through the door together)
    if (ph.scoop <= 0) { Object.assign(rn, { x: rx - rn.w / 2, y: wizCaulRim(ph) - rn.h, vx: 200, vy: -320, grounded: false }); ph.scoopCool = K.scoop.cool; Sfx.play('wizCaulHop'); }
    return;
  }
  const g = wizBody(rn, dt, wizCaulSolids(st, rn)), cx = rn.x + rn.w / 2;
  if (g && g.kind === 'sack') { const r = g; r.sq = 1; rn.vy = -K.bounce; rn.grounded = false; rn.ground = null; rn.jumping = false; rn.sx = 0.76; rn.sy = 1.28; FX.smoke(cx, r.y0, 7, 'rgba(255,248,230,0.85)', 10); Sfx.play('wizCaulFlour'); }
  if (rn.y > wizCaulFloor(cx) + 300) Object.assign(rn, { x: ph.cx + 160, y: wizCaulFloor(ph.cx + 160) - rn.h - 2, vx: 0, vy: 0 });   // (never: a safety net)
  // pick up by touching (only the next ingredient, or a look-alike of it: later ones wait their turn)
  if (!ph.carry) for (const it of ph.items) {
    if (it.used || it.carried || it.hop > 0 || it.slope !== ph.slope || (it.good ? it.idx !== ph.got : it.type !== ph.recipes[ph.slope][ph.got])) continue;
    if (rn.x + rn.w > it.x - 15 && rn.x < it.x + 15 && rn.y + rn.h > it.y - 30 && rn.y < it.y) {
      ph.carry = it; it.carried = true; Sfx.play('wizCaulPick'); FX.glint(it.x, it.y - 18);
      if (!it.good) wizHint(st, ph.run, 'Hmm. Has this one got feet?', { cpu: 'Hm, feet?' });
      break;
    }
  }
  const tossP = rn.pendingAct; rn.pendingAct = false;
  if (tossP && ph.carry) {
    const d = Math.hypot(cx - ph.cx, rn.y + rn.h / 2 - (wizCaulRim(ph) - 10));
    if (d < K.toss && ph.mode !== 'boil') wizCaulToss(st, rn); else wizPop(st, cx, rn.y - 30, d < K.toss ? 'Wait!' : 'Too far!', '#ffffff', 14);
  }
  // caught by the cauldron: up on the rim for a moment
  const hiK = ph.fork && ph.fork.rail === 'hi' ? wizCaulHiK(ph.fork, ph.cx) : 0;
  if (ph.mode === 'roll' && ph.scoopCool <= 0 && hiK < 0.5 && rn.x + rn.w > ph.cx - 44 && rn.x < ph.cx + 52 && rn.y + rn.h > wizCaulRim(ph) + 30 && rn.y + rn.h < wizCaulY(ph) + 40) {
    ph.scoop = K.scoop.t; wizStats(st).scoops++; wizCaulDropCarry(st); ph.bump = 1;
    wizPop(st, ph.cx, wizCaulRim(ph) - 92, 'Scooped!', '#ffffff', 18); Sfx.play('wizCaulScoop');
    wizHint(st, ph.run, 'Stay ahead of the cauldron!', { cpu: 'Whoa! Running ahead!' });
  }
  // the wanted ingredient never gets left behind
  const w = wizCaulWant(ph), D = ph.doors[ph.slope].x;
  if (w && !w.carried && !w.hop && (ph.mode === 'roll' || ph.mode === 'park') && w.x < ph.cx + 70) {
    let nx = Math.min(ph.cx + (ph.mode === 'park' ? 210 : 520), D - 110);
    for (let n = 0; n < 6 && nx < D - 150 && (wizCaulInGap(nx) || wizCaulBlocked(ph, nx)); n++) nx += 45;
    w.x = nx; w.y = wizCaulFloor(nx); w.hop = 0.6; w.lv = 'f'; w.step = null; w.sack = false;
    wizPop(st, nx, w.y - 46, 'Wait for me!', '#ffffff', 14); Sfx.play('wizCaulHop');
  }
}
// something stands where an ingredient would land
function wizCaulBlocked(ph, x) { return ph.solids.some(r => !r.one && x > r.x0 - 18 && x < r.x1 + 18) || ph.vents.some(v => Math.abs(v.x - x) < 40); }
// what a body can stand on or bump into near it: the floor (the bit under its feet), the fixed things, the barrels in the stream,
// the shut door and the edges of the picture
function wizCaulSolids(st, p) {
  const ph = st.ph, K = WIZCAUL, out = [], x = p.x, cx = p.x + p.w / 2, gx = wizCaulGapX(), y = wizCaulFloor(cx), near = cx > gx - 200 && cx < gx + K.gapW + 200;
  if (near && cx > gx && cx < gx + K.gapW) {
    out.push({ x0: gx - 60, y0: wizCaulFloor(gx), x1: gx, y1: y + 400, kind: 'bank' }, { x0: gx + K.gapW, y0: wizCaulFloor(gx + K.gapW), x1: gx + K.gapW + 60, y1: y + 400, kind: 'bank' });
    out.push({ x0: gx, y0: wizCaulFloor(gx) + K.gapDepth, x1: gx + K.gapW, y1: y + 400, kind: 'pit' });
  } else out.push({ x0: near && cx > gx ? gx + K.gapW : x - 80, y0: y, x1: near && cx < gx ? gx : x + 100, y1: y + 400, kind: 'floor' });
  for (const r of ph.solids) { if (r.x0 > x + 160) break; if (r.x1 > x - 160) out.push(r); }
  for (const q of ph.rafts) { const f = wizCaulFloor(q.x); out.push({ x0: q.x - 25, y0: f - 44, x1: q.x + 25, y1: f + 4, kind: 'raft', src: q, dx: q.dx, dy: q.dy }); }
  for (const d of ph.doors) if (!d.open) out.push({ x0: d.x - 24, y0: -5000, x1: d.x + 300, y1: 9000, kind: 'door' });
  // (very wide: whoever is left behind is pushed back into the picture, never out on its far side)
  out.push({ x0: st.cam.x - 9e4, y0: -5000, x1: st.cam.x + 150, y1: 9000, kind: 'edge' }, { x0: st.cam.x + 928, y0: -5000, x1: st.cam.x + 9e4, y1: 9000, kind: 'edge' });
  return out;
}
function wizCaulHints(st) {
  const ph = st.ph, K = WIZCAUL, rn = G.players[ph.run], near = Math.hypot(rn.x + rn.w / 2 - ph.cx, rn.y + rn.h / 2 - wizCaulRim(ph)) < K.toss - 20;
  // the first bubbles, and again whenever three went by without a stir: the key, just before the bubble fills its ring
  // (a run-up of the Great Drop has three bubbles at most: there it is said at every one until the potion glows, and once the beat doesn't matter any more, all the way)
  const leap = ph.mode === 'drop' && !ph.fly && !ph.last && !(ph.charge > 0);
  if (leap && ph.short >= 4) wizHint(st, ph.stir, 'Stir now! ' + wizKey(ph.stir, 'act'), { live: true, cpu: 'I\'ll stir!', life: 1.8 });
  else if ((ph.mode === 'roll' || leap) && !st.hints[ph.stir] && ph.next - ph.lastGood > (leap ? 0 : ph.streak || ph.lastGood > 0 ? 3 : 1)) { const l = wizCaulMarkT(ph, ph.next) - ph.bt; if (l > 0.35 && l < 0.6) wizHint(st, ph.stir, 'Stir when the bubble fills the ring: ' + wizKey(ph.stir, 'act'), { cpu: 'I\'ll stir!', life: 1.8 }); }
  wizNudge(st, ph.run, ph.carry && near, 3, 'Toss it in! ' + wizKey(ph.run, 'act'), { cpu: 'Tossing!', life: 1.4 });
  if (ph.mode === 'drop' && !ph.salted && ph.saltT <= 0 && wizCaulInZone(ph)) wizHint(st, ph.run, 'Salt! ' + wizKey(ph.run, 'act'), { cpu: 'Salt!', life: 0.7 });
  if (ph.mode !== 'roll') return;
  if (wizFree(st, ph.stir)) {
    const f = ph.forks[ph.slope];
    if (f && !f.rail && ph.cx > f.x - 420 && ph.cx < f.x - 40 && ph.lean !== f.good) wizHint(st, ph.stir, (f.good === 'hi' ? 'Top' : 'Bottom') + ' rail! ' + wizKey(ph.stir, f.good === 'hi' ? 'up' : 'down'), { live: true, cpu: (f.good === 'hi' ? 'Top' : 'Bottom') + ' rail!', life: 1.6 });
  }
  if (!wizFree(st, ph.run)) return;
  if (!ph.carry && ph.got === 0 && ph.slope === 0 && ph.t < 8) wizHint(st, ph.run, 'Grab the ' + WIZCAUL_NAMES[ph.recipes[0][0]] + '!', { live: true, cpu: 'Fetching!' });
  else if (ph.carry && ph.got < 3 && near) wizHint(st, ph.run, 'Toss it in! ' + wizKey(ph.run, 'act'), { live: true, cpu: 'Tossing!', life: 1.4 });
}
function wizCaulCam(st, dt) {
  const ph = st.ph, K = WIZCAUL, drop = ph.mode === 'drop' || ph.mode === 'done', d0 = wizCaulD0(), k = Math.min(1, (dt || 0) * (drop ? 4 : 3));
  st.cam.x = Math.max(0, ph.cx - 300);
  const want = drop ? (ph.fly ? ph.fly.y + 40 : wizCaulTrack(Math.min(ph.cx + 160, d0 + K.stove))) - 400 : wizCaulFloor(ph.cx + 220) - 430 - (ph.fork && ph.fork.rail === 'hi' ? wizCaulHiK(ph.fork, ph.cx) * 64 : 0);
  ph.camY += (want - ph.camY) * k; st.cam.y = Math.round(ph.camY);
  // the picture: close up on the ride, wider for the Great Drop, widest on the last leap
  const far = ph.fly && ph.fly.kind === 'out' ? 960 : drop && !ph.last && ph.mode !== 'done' ? 890 : 800;
  if (Cam.on) { const w = ph.camW = (ph.camW || 800) + (far - (ph.camW || 800)) * Math.min(1, (dt || 0) * 2.5); Cam.shot = { x: clamp(540 - w / 2, 0, 960 - w), y: clamp(280 - w * 0.28125, 0, 540 - w * 0.5625), w, h: w * 0.5625, t: 0.3 }; }
  const c = st.hm;
  if (drop) return;
  c.x += (ph.cx + 520 - c.x) * Math.min(1, (dt || 0) * 2); c.y = st.cam.y + 178 + Math.sin(ph.t * 0.9) * 10; c.face = -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizCaulCoast(st, dt) {
  const ph = st.ph;
  if (!ph.items) return;
  for (const p of G.players) { p.vx = 0; p.vy = 0; p.pendingJump = false; p.pendingAct = false; }
  wizCaulSeat(st); wizCaulCam(st, dt || 0);
}

WIZ_PHASES.cauldron = {
  setup(st, L) { wizCaulSetup(st, L); },
  step(st, dt) { wizCaulStep(st, dt); },
  coast(st, dt) { wizCaulCoast(st, dt); },
  plan(st) { return wizCaulPlan(st); },
  hide(st) { const ph = st.ph; if (!ph.items) return false; return [0, 1].map(id => id === ph.stir || wizCaulRides(ph) || ph.wash); },
  busy(st, p) { return p.id === st.ph.stir || wizCaulRides(st.ph); },
  headLift: () => 8,
  labels(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.stir ? 'stir' : 'toss')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.stir ? 'Stir!' : 'Fetch!')); },
  jobKeys(st) { return st.ph.stir === 1 ? ['runner', 'stirrer'] : ['stirrer', 'runner']; },
  legend(st) {
    const ph = st.ph, s = k => (k ? '<kbd>/</kbd> stir, <kbd>↑</kbd><kbd>↓</kbd> rail, <kbd>←</kbd> brake' : '<kbd>F</kbd> stir, <kbd>W</kbd><kbd>S</kbd> rail, <kbd>A</kbd> brake');
    return { pip: ph.stir === 0 ? s(0) : 'touch, then <kbd>F</kbd> toss', bo: ph.stir === 1 ? s(1) : 'touch, then <kbd>/</kbd> toss', pad: 'stirrer: stick up or down picks the rail, left brakes,' };
  },
  hudText(st) { const ph = st.ph; return ph.mode === 'drop' || ph.mode === 'done' ? WIZCAUL_PLACES[3] + '   Leap ' + Math.min(3, ph.jump + 1) + ' of 3' : WIZCAUL_PLACES[ph.slope] + '   Recipe ' + ph.got + '/' + WIZCAUL.n; },
  progress(st) { const ph = st.ph; return { n: ph.mode === 'done' ? 4 : ph.mode === 'drop' ? 3 : ph.slope, of: 4 }; },
  backdrop(st) { return st.ph.items ? WZCAULDRON.backdrop(st) : false; },
  drawBack(st) { if (st.ph.items) WZCAULDRON.back(st); },
  draw(st) { if (st.ph.items) WZCAULDRON.things(st); },
  drawTop(st) { if (st.ph.items) WZCAULDRON.top(st); },
  hud(st) { if (st.ph.items) WZCAULDRON.hud(st); },
  statLine(st) { const s = st.stats.cauldron; return s && s.stirs >= 60 ? s.stirs + ' smooth stirs' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizCaulStir = function (pitch, n) { const f = 440 * Math.pow(2, [0, 0, 2, 4, 7, 9, 12, 14][n || 0] / 12); this.tone(f, 0.09, 'sine', 0.045, f * 1.25); this.tone(f * 2, 0.07, 'triangle', 0.02, null, 0.04); };
Sfx.extra.wizCaulSplish = function () { this.tone(900, 0.06, 'sawtooth', 0.012, 500); };
Sfx.extra.wizCaulBloop = function () { this.tone(160, 0.12, 'sine', 0.05, 260); };
Sfx.extra.wizCaulFoomp = function () { this.tone(90, 0.5, 'sawtooth', 0.05, 300); this.tone(400, 0.4, 'sine', 0.03, 1200, 0.1); };
Sfx.extra.wizCaulToss = function () { this.tone(700, 0.1, 'triangle', 0.025, 1100); };
Sfx.extra.wizCaulGood = function () { [523, 784].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.04, null, i * 0.06)); this.tone(200, 0.1, 'sine', 0.04, 120); };
Sfx.extra.wizCaulBlorp = function () { this.tone(300, 0.2, 'square', 0.03, 90); this.tone(1200, 0.08, 'sine', 0.02, 400, 0.1); };
Sfx.extra.wizCaulBrake = function () { this.tone(2200, 0.4, 'sawtooth', 0.012, 900); };
Sfx.extra.wizCaulScoop = function () { this.tone(300, 0.12, 'triangle', 0.04, 700); };
Sfx.extra.wizCaulHop = function () { this.tone(600, 0.07, 'square', 0.02, 900); };
Sfx.extra.wizCaulPick = function () { this.tone(880, 0.06, 'triangle', 0.03); this.tone(1320, 0.07, 'triangle', 0.02, null, 0.05); };
Sfx.extra.wizCaulHiss = function () { this.tone(3000, 0.35, 'sawtooth', 0.008, 2400); };
Sfx.extra.wizCaulCreak = function () { this.tone(140, 0.3, 'sawtooth', 0.025, 90); };
Sfx.extra.wizCaulClunk = function () { this.tone(110, 0.15, 'square', 0.05, 70); this.tone(420, 0.2, 'triangle', 0.02, 380, 0.02); };
Sfx.extra.wizCaulChain = function () { [1800, 1400, 2100].forEach((f, i) => this.tone(f, 0.05, 'square', 0.014, f * 0.7, i * 0.05)); this.tone(120, 0.4, 'sawtooth', 0.03, 60, 0.12); };
Sfx.extra.wizCaulSmash = function () { this.tone(180, 0.12, 'square', 0.035, 60); [900, 1300, 700].forEach((f, i) => this.tone(f, 0.05, 'triangle', 0.018, f * 0.6, 0.02 + i * 0.04)); };
Sfx.extra.wizCaulRack = function () { this.tone(200, 0.5, 'sawtooth', 0.025, 80); [0.3, 0.42, 0.55].forEach(t => this.tone(130, 0.1, 'square', 0.03, 70, t)); };
Sfx.extra.wizCaulThud = function () { this.tone(120, 0.08, 'sine', 0.04, 70); };
Sfx.extra.wizCaulFlour = function () { this.tone(220, 0.16, 'sine', 0.045, 620); this.tone(2600, 0.1, 'sawtooth', 0.005, 1400); };
Sfx.extra.wizCaulFlood = function () { this.tone(70, 0.9, 'sawtooth', 0.045, 160); this.tone(900, 0.8, 'sawtooth', 0.008, 300, 0.05); };
Sfx.extra.wizCaulSpit = function () { this.tone(150, 0.16, 'sawtooth', 0.02, 420); this.tone(90, 0.2, 'sine', 0.04, 60, 0.06); };
Sfx.extra.wizCaulSwitch = function () { this.tone(520, 0.05, 'square', 0.025, 300); this.tone(780, 0.06, 'triangle', 0.025, null, 0.06); };
Sfx.extra.wizCaulBurst = function () { this.tone(80, 0.6, 'sawtooth', 0.06, 40); this.tone(300, 0.2, 'square', 0.035, 80); [1200, 1600, 900].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.02, f * 0.5, 0.04 + i * 0.05)); };
Sfx.extra.wizCaulSalt = function () { [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.06, 'triangle', 0.022, null, i * 0.035)); };
Sfx.extra.wizCaulLeap = function () { this.tone(110, 0.5, 'sawtooth', 0.045, 520); [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.035, null, 0.05 + i * 0.07)); };
Sfx.extra.wizCaulBoing = function () { this.tone(120, 0.35, 'sine', 0.06, 560); this.tone(240, 0.3, 'triangle', 0.02, 900, 0.03); };

/* ---------- the room ---------- */
wizRoom('cauldron', {
  jobs: {
    stirrer: { title: 'Stirrer', act: 'stir', legend: '<kbd>W</kbd><kbd>S</kbd> pick a rail <kbd>A</kbd> brake',
      howTo: ['Stir when the bubble fills its gold ring.'] },
    runner: { title: 'Runner', act: 'toss', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
      howTo: ['Touch the glowing ingredient, then toss it in.'] },
  },
  act: { label: 'stir', labels: ['stir', 'toss'] },
  tip: 'One stirs the bubbles and picks the clean rail; one runs ahead and tosses in the recipe. Then hold on tight!',
  legend: { pip: '<kbd>F</kbd> stir, <kbd>W</kbd><kbd>S</kbd> rail, <kbd>A</kbd> brake', bo: 'touch, then <kbd>/</kbd> toss', pad: 'stirrer: stick up or down picks the rail, left brakes,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.2, min: 1, look: 0, pad: [120, 60], leash: false },
});
