/* Pip & Bo - Level 30-1 The Time Thief: era 'race' (Portal Race Home, versus). */
'use strict';

/* ===== 30-1 era 10: Portal Race Home (TTH_PHASES.race, versus inside the team boss level) =====
   History is safe and the Time Thief is a friend now, so the way home is a RACE through the time tunnel. Pip and Bo
   run on foot, side by side in a split screen like 20-1's lava surf race: Pip's lane on top, Bo's below, each with its
   own camera; the other racer shows as a faded ghost in your lane, and the bar between the lanes shows both faces, the
   lap marks and the home portal. Best of 3 races: first to 2 wins is the Race champ. A race is 3 LAPS, and every lap
   is a different time period with its own look and its own trick; between laps you run through a portal ring (a
   flash, the look changes; through it at speed = "Time boost!").
     run    hold ▶: you build speed, and a clean run builds a little more ("flow"). You keep your speed in the air, in
            a slide and for a moment (grace) after letting go, so a touch player can lift the thumb off ▶ to tap ▲ or
            ▼: nothing ever needs two directions at once. ◀ brakes.
     hop    ▲ (the jump button; tthUp): one fixed arc. On the Moon, and from an updraft, it is a big floaty jump.
     slide  ▼ on the ground: a low slide (0.9 s at most; it never ends under a lintel). ▼ pressed in the air drops you
            fast (▼ held from before the hop does not, so on the ice you can keep it down and just tap ▲).
            On ice the slide is the fast way to go; in a wind gust ▼ is a duck that keeps you moving.
     dash   the action: a time-sparkle burst of speed, then a cooldown (the little bar under your feet).
   The laps (TTHRACE_LAPS), with a true fact in the news line when the first racer runs in:
     dino     Dinosaur jungle     hop logs; meteor shadows (a meteor lands there: hop the hot rock)
     henge    Stonehenge          slide under the lintels
     olympics Olympia             hurdles in a rhythm, like a sprint
     troy     Walls of Troy       jump the gaps in the wall top
     vikings  Viking ice          slippery; long slides under ice arches (sliding is fastest)
     moon     The Moon            low gravity: huge floaty jumps over craters
     davinci  Florence rooftops   jump in an updraft to float over the wide alleys
     wright   Kitty Hawk dunes    headwind gusts: duck (hold ▼) through them
     tunnel   The Time Tunnel     the last lap of race 3: gears, pendulums and rifts, a bit of everything
   The races (TTHRACE_RACES; hand-made, the same track for both lanes): 1 Ancient Dash (dino, henge, olympics),
   2 Heroes' Run (troy, vikings, moon), 3 Sky Sprint (davinci, wright, tunnel). A dead heat replays the same race.
   Soft fails only (race slowdowns: they are NOT team bumps and never count for the medal): running into a thing =
   "Bonk!" (a stumble: slower for a moment, the thing tips over, your flow is gone); a gap = "Whoops!" (you pop back
   out on the far side, slow); standing up in a gust = "Whoa!" (pushed back to a crawl while it lasts).
   Fairness: both lanes get the same things at the same spots; everything is seen at least 1.5 s ahead (a meteor's
   shadow is there from the start, the meteor itself lands 0.8 s after it starts falling); ties within 0.002 s are a
   dead heat (replayed; the 2nd tie in a row goes to fewer stumbles, else more time boosts, else the Thief's lucky
   watch, announced); a safety bell ends a race nobody finishes (furthest wins).
   Gold help (announced, never hidden): whoever trails in races gets GOLD SHOES (a quicker dash, softer stumbles,
   longer time boosts: on the race card, in the news and as a chip in the lane); and a racer far behind at a portal
   ring gets a longer "Gold boost!" there.
   Calm: the race (and its countdown) freezes while nobody plays for TTH.idleAfter s (the Thief waits), so an idle
   person never lets the computer win alone. If the people were away at GO (nobody left the start), the race starts
   again when they are back (a false start).
   The Thief is the starter and the commentator: he stands at his little desk between the lanes for the whole era
   (st.thief, on foot, happy), counts down, calls the lead changes and cheers. After the deciding race he hands the
   Golden Hourglass to the champ (a short scene), then tthPhaseDone starts the core's ending.
   Results: the line "Race champ: Bo (2-1)". Stats: st.stats.race { wins, champ, races, stumbles, boosts, best }.
   The engine players are hidden for the whole era (hide): the lanes draw the runners, the crowning draws Pip and Bo
   big (crownS) on and beside the winner's step; the engine players mirror those screen spots (hints, bubbles).
   Length (bot runs, tools/w30/play.js and race-balance.js): a race is cardT 5.5 s (the race card, then 3-2-1) + about
   43 s of running for a Normal pair (Hard 41, Easy 52; the three laps are 17,500-17,700 px at 300-345 px/s) + endT
   3.4 s; the crowning is crownT 6 s. So the era takes about 1:50 when it goes 2-0 and about 2:45 when it goes 2-1.
   Drawing: about 4 ms a frame in headless software Chromium (tools/w30/race-perf.js, race-prof.js --stub=...).
   The brain (js/cpu/levels/world30/tth-race.js) is the OPPONENT and reads TTHRACE and these helpers.
   Names: tthRace* / TTHRACE*; sounds Sfx.extra.tthRace*. */

const TTHRACE = {
  laneY: [78, 320], laneH: 212, gy: 172, riderX: 190, RS: 1.3,     // lanes (screen), the ground line in a lane, the runner's spot, sprite scale
  run: 300, flow: 45, flowT: 4,                                    // top speed (px/s), the extra a clean run builds over flowT s
  acc: 380, over: 160, fric: 520, brake: 1000, grace: 0.35,        // speeding up, easing back to top speed, coasting, ◀, how long you keep running after ▶ is let go
  g: 2000, jumpV: 520, buf: 0.13, coyote: 0.08, dive: 2.6,         // the hop (0.52 s, 68 px high), press buffer, late-jump grace, ▼ in the air
  float: { v: 390, g: 700 },                                       // the Moon / an updraft: 1.1 s in the air, 109 px high
  hb: 8, standH: 34, lowH: 19, duckC: 26, edge: 6,                 // half a runner's width, heights standing / sliding, the room under a lintel, a gap's forgiving rim
  slideMin: 150, slideFric: 120, slideMax: 0.9,
  ice: { acc: 210, fric: 90, brake: 260, gain: 70, add: 45 },      // slippery: slow to speed up or stop; a slide gains speed
  wind: { stand: 0.45, duck: 0.85, brake: 700 },                   // a gust: your top speed (x run) standing / ducking
  dash: { add: 160, t: 0.6, cd: 3.6, acc: 1500 },
  boost: { add: 130, t: 1.0, min: 0.8 },                           // "Time boost!" through a ring at 80% of top speed or more
  st: { mul: 0.4, min: 110, t: 0.45, k: 0.55 },                    // a stumble: speed kept, the least, how long, top speed meanwhile
  fall: { t: 0.5, depth: 30, v: 130, pop: 330 },                   // a gap: s out of the race, how deep counts, speed after
  met: { trig: 620, fall: 0.8, w: 34, h: 24 },                     // a meteor starts falling when you are this near, lands 0.8 s later
  catchUp: { d: 380, t: 2.0 },                                     // this far behind at a ring: a gold boost of t s
  help: { cd: 0.7, st: 0.62, boost: 1.3 },                         // gold shoes: dash cooldown x, speed kept in a stumble, time boosts x
  finPortal: 230,                                                  // the home portal stands this far behind the finish line
  win: 2, cardT: 5.5, endT: 3.4, crownT: 6, crownS: 1.7, tieEps: 0.002, limitK: 1.9,
};
// The laps. obs: ['h', x] a low thing to hop; ['d', x, w] a lintel to slide under; ['g', x0, w] a gap; ['u', x0, w] an
// updraft; ['w', x0, w] a wind gust; ['m', x] a meteor shadow (x from the lap's start; h, d, m: the middle of the thing).
const TTHRACE_LAPS = {
  dino: { name: 'Dinosaur jungle', when: '66 million years ago', len: 5800, hop: 'log', gap: 'hole', deco: 'grass',
    hint: 'Hop the logs. A shadow means a meteor!', fact: 'Dinosaurs ruled the Earth for over 150 million years!',
    sky: ['#2f9c98', '#ffd08a'], ground: ['#6fbf5a', '#7a5a3a', '#4f9a45'],
    obs: [['h', 700], ['h', 1150], ['m', 1600], ['h', 2000], ['h', 2350], ['m', 2800], ['h', 3150], ['m', 3500], ['h', 3830], ['h', 4200], ['m', 4580], ['h', 4940], ['m', 5320]] },
  henge: { name: 'Stonehenge', when: '2500 BC', len: 5800, hop: 'stone', duck: 'lintel', gap: 'hole', deco: 'grass',
    hint: 'Slide under the great stones.', fact: 'The biggest stones of Stonehenge weigh as much as 4 elephants!',
    sky: ['#f29a8a', '#fff0c9'], ground: ['#8fd17a', '#5f8f4f', '#6fb35f'],
    obs: [['d', 620, 110], ['d', 1060, 110], ['h', 1460], ['d', 1860, 130], ['d', 2300, 110], ['h', 2660], ['d', 3060, 120], ['d', 3460, 110], ['d', 3850, 120],
      ['h', 4250], ['d', 4640, 140], ['d', 5020, 110], ['h', 5400]] },
  olympics: { name: 'Olympia', when: '776 BC', len: 5900, hop: 'hurdle', gap: 'hole', deco: 'track',
    hint: 'Hurdles! Find the rhythm, then sprint.', fact: 'The first Olympic Games had just one event: a sprint!',
    sky: ['#3fa3f5', '#d6f0ff'], ground: ['#f0d9a0', '#d9b877', '#c9a55f'],
    obs: [['h', 620], ['h', 910], ['h', 1200], ['h', 1490], ['h', 2020], ['h', 2310], ['h', 2600], ['h', 2890], ['h', 3330], ['h', 3600], ['h', 3870],
      ['h', 4380], ['h', 4660], ['h', 4940], ['h', 5220], ['h', 5500]] },
  troy: { name: 'Walls of Troy', when: '1200 BC', len: 5800, hop: 'merlon', gap: 'hole', deco: 'blocks',
    hint: 'Run the wall top: jump the gaps.', fact: 'Troy was a real city. You can still visit its walls!',
    sky: ['#5a3d7a', '#ffb37a'], ground: ['#e6d2a8', '#b89f73', '#9a8258'],
    obs: [['g', 650, 80], ['h', 1070], ['g', 1450, 90], ['g', 1820, 80], ['h', 2260], ['g', 2600, 90], ['h', 3010], ['g', 3350, 90], ['g', 3720, 80], ['h', 4150],
      ['g', 4520, 100], ['g', 4900, 90], ['h', 5330]] },
  vikings: { name: 'Viking ice', when: '1000 AD', len: 5900, hop: 'ice', duck: 'arch', gap: 'hole', deco: 'ice', ice: true,
    hint: 'Slippery ice: a long slide is the fast way.', fact: 'Vikings sailed to America 500 years before Columbus!',
    sky: ['#0f2a4a', '#3f8fa8'], ground: ['#eaf8ff', '#7fbfe0', '#a8dcf5'],
    obs: [['d', 700, 220], ['h', 1220], ['d', 1700, 280], ['h', 2280], ['h', 2640], ['d', 3120, 320], ['h', 3640], ['d', 4000, 200], ['h', 4480], ['d', 4860, 300], ['h', 5420]] },
  moon: { name: 'The Moon', when: '1969', len: 6000, hop: 'rock', gap: 'bowl', deco: 'moon', float: true,
    hint: 'Low gravity: huge floaty jumps over the craters.', fact: 'On the Moon you weigh six times less!',
    sky: ['#05060f', '#1a1c33'], ground: ['#c9ccd9', '#8a8da0', '#a3a6b8'],
    obs: [['g', 700, 230], ['h', 1380], ['g', 1950, 250], ['h', 2640], ['h', 3140], ['g', 3700, 240], ['h', 4380], ['g', 4900, 260], ['h', 5560]] },
  davinci: { name: 'Florence rooftops', when: 'the 1490s', len: 5900, hop: 'pot', gap: 'alley', deco: 'tiles',
    hint: 'Jump in an updraft to float over the wide alleys.', fact: 'Leonardo drew flying machines 400 years before planes!',
    sky: ['#ffbf7a', '#ffe9c4'], ground: ['#d9744a', '#e8cfa6', '#b5583a'],
    obs: [['h', 650], ['u', 1010, 90], ['g', 1100, 190], ['g', 1720, 80], ['h', 2110], ['u', 2450, 90], ['g', 2540, 190], ['h', 3160], ['u', 3500, 90], ['g', 3590, 190],
      ['g', 4200, 90], ['h', 4560], ['u', 4860, 90], ['g', 4950, 200], ['h', 5480]] },
  wright: { name: 'Kitty Hawk dunes', when: '1903', len: 5800, hop: 'fence', gap: 'hole', deco: 'sand',
    hint: 'Headwind gusts: duck through them.', fact: 'The very first plane flight lasted just 12 seconds!',
    sky: ['#7fc8f0', '#fff3d0'], ground: ['#f2dfae', '#e0c688', '#d4b872'],
    obs: [['h', 620], ['w', 960, 280], ['h', 1660], ['w', 2010, 300], ['h', 2720], ['h', 3020], ['w', 3360, 300], ['h', 3960], ['w', 4300, 320], ['h', 4980], ['h', 5360]] },
  tunnel: { name: 'The Time Tunnel', when: '', len: 6000, hop: 'gear', duck: 'pend', gap: 'rift', deco: 'brass',
    hint: 'A bit of everything. The gold portal is HOME!', fact: 'Last lap! Home is through the gold portal!',
    sky: ['#1c1446', '#6b4fb8'], ground: ['#f6d37a', '#3a2f7a', '#d9a441'],
    obs: [['h', 650], ['d', 1010, 100], ['g', 1400, 80], ['h', 1810], ['h', 2110], ['d', 2510, 120], ['g', 2900, 90], ['h', 3310], ['d', 3660, 100], ['g', 4000, 80],
      ['h', 4400], ['d', 4760, 120], ['g', 5120, 90], ['h', 5560]] },
};
const TTHRACE_RACES = [
  { name: 'Ancient Dash', laps: ['dino', 'henge', 'olympics'], say: 'No more stealing. Let\'s RACE home!' },
  { name: 'Heroes\' Run', laps: ['troy', 'vikings', 'moon'], say: 'Race 2! From Troy to the Moon!' },
  { name: 'Sky Sprint', laps: ['davinci', 'wright', 'tunnel'], say: 'The decider! Up on the rooftops!' },
];
const TTHRACE_HOPS = { log: [30, 24], stone: [30, 24], hurdle: [14, 28], merlon: [26, 24], ice: [28, 24], pot: [24, 26], fence: [18, 26], rock: [30, 24], gear: [28, 26] };
const TTHRACE_ICON = { tunnel: 'race' };   // (the strip icon that stands for a lap on the race card: the era's own thing)
const tthRaceCpu = k => typeof cpuSolo === 'function' && cpuSolo() && cpuOn(k);
// looks-only randomness (dust, sparks, which giggle the Thief says): never tthRand, so the race never depends on the drawing
let tthRaceVS = 20261109;
const tthRaceVR = () => { tthRaceVS = (Math.imul(tthRaceVS, 1664525) + 1013904223) >>> 0; return tthRaceVS / 4294967296; };

/* ---------- the track: three laps end to end ---------- */
function tthRaceTrack(i) {
  const D = TTHRACE_RACES[i], K = TTHRACE, T = { i, name: D.name, say: D.say, laps: [], obs: [], len: 0 };
  let x = 0;
  D.laps.forEach((key, n) => {
    const th = TTHRACE_LAPS[key], lap = { i: n, key, th, x0: x, x1: x + th.len, gaps: [] };
    for (const [kind, a, b] of th.obs) {
      const o = { kind, lap: n, th, hit: [false, false], t0: [null, null] };
      if (kind === 'h') { const [w, h] = TTHRACE_HOPS[th.hop]; Object.assign(o, { x: x + a, w, h, look: th.hop }); }
      else if (kind === 'm') Object.assign(o, { x: x + a, w: K.met.w, h: K.met.h, look: 'met' });
      else if (kind === 'd') Object.assign(o, { x: x + a, w: b, look: th.duck });
      else Object.assign(o, { x: x + a + b / 2, w: b, look: kind === 'g' ? th.gap : kind });
      o.x0 = o.x - o.w / 2; o.x1 = o.x + o.w / 2;
      if (kind === 'g') lap.gaps.push(o);
      T.obs.push(o);
    }
    T.laps.push(lap); x += th.len;
  });
  T.obs.sort((a, b) => a.x0 - b.x0);
  T.len = x;
  return T;
}
// the things near a runner: the next few from r.oi (the first one not yet well behind)
function tthRaceNear(T, r, fn) {
  for (let i = r.oi; i < T.obs.length && i < r.oi + 4; i++) { const o = T.obs[i]; if (o.x0 > r.x + 900) break; if (fn(o, i) === false) break; }
}
// the gap under x (inside its forgiving rim), or null
function tthRaceGapAt(T, r, x) {
  let g = null;
  tthRaceNear(T, r, o => { if (o.kind === 'g' && x > o.x0 + TTHRACE.edge && x < o.x1 - TTHRACE.edge) g = o; });
  return g;
}
// a meteor's rock is there once it has landed in this runner's lane
const tthRaceRockOn = (ph, o, k) => o.kind !== 'm' || (o.t0[k] != null && ph.t >= o.t0[k] + TTHRACE.met.fall);
// what a runner's hop is right now: floaty on the Moon and from an updraft
function tthRaceJumpOf(T, r) {
  const K = TTHRACE;
  let up = null;
  tthRaceNear(T, r, o => { if (o.kind === 'u' && r.x >= o.x0 - 4 && r.x <= o.x1 + 4) up = o; });
  const flo = !!(T.laps[r.lap].th.float || up);
  return { flo, up, v: flo ? K.float.v : K.jumpV, g: flo ? K.float.g : K.g, air: 2 * (flo ? K.float.v / K.float.g : K.jumpV / K.g) };
}

/* ---------- a runner ---------- */
function tthRaceRunner(k) {
  return { k, x: 0, y: 0, v: 0, vy: 0, air: false, airT: 0, jumped: false, g: TTHRACE.g, flo: false, buf: 0, upWas: false, runT: 9, low: false, lowT: 0, lowArm: true,
    stun: 0, clean: 0, dash: 0, dashCd: 0, boost: 0, gold: 0, fallT: 0, fallGap: null, lastGap: null, fin: null, goneT: 0, lap: 0, oi: 0, land: 0, step: 0,
    stumbles: 0, boosts: 0, miss: {}, wind: false, flash: 0, place: 0, dustT: 0, whoa: 0, lead: 0, dive: true };
}
function tthRacePop(ph, k, s, col = '#f6ecd2', size = 20, life = 0.9) {
  ph.pops = ph.pops.filter(q => q.k !== k || q.t > 0.3);
  ph.pops.push({ k, s, col, size, t: 0, life });
}
// what a foot throws up: snow, moon dust, or plain dust
const tthRaceDust = (r, T) => { const th = T.laps[r.lap].th; return th.ice ? 'snow' : th.deco === 'moon' ? 'moon' : 'dust'; };
function tthRacePart(ph, k, x, y, vx, vy, life, col, size, grav = 900, kind = 'dot') {
  if (ph.parts.length > 260) ph.parts.shift();
  ph.parts.push({ k, x, y, vx, vy, life, max: life, col, size, grav, kind });
}
// a first-time hint over a runner, in that player's own keys (never for the computer's runner)
function tthRaceHint(st, k, key, text, life = 2.8) {
  const ph = st.ph;
  if (ph.hinted[k][key] || tthRaceCpu(k)) return;
  ph.hinted[k][key] = true;
  tthHint(st, k, text, { life });
}
// the Thief's commentary: short, and never two lines on top of each other
function tthRaceSay(st, text, life = 2, force = false) {
  const ph = st.ph;
  if (!force && ph.sayCd > 0) return false;
  ph.sayCd = life + 1.6;
  tthSay(st, text, life);
  return true;
}
function tthRaceStumble(st, r, o, word) {
  const K = TTHRACE, ph = st.ph, k = r.k, gy = K.gy;
  r.v = Math.max(K.st.min, r.v * (ph.help[k] ? K.help.st : K.st.mul)); r.stun = K.st.t; r.clean = 0; r.dash = 0; r.boost = 0; r.gold = 0; r.low = false;
  r.stumbles++; ph.stat.stumbles[k]++;
  r.miss[o.kind] = (r.miss[o.kind] || 0) + 1;
  tthRacePop(ph, k, word || 'Bonk!', '#f6ecd2', 22);
  for (let n = 0; n < 8; n++) tthRacePart(ph, k, o.x, gy - 12, -40 + tthRaceVR() * 240, -120 - tthRaceVR() * 200, 0.7, n % 2 ? '#e2cfa6' : '#8a5f3a', 1.6 + tthRaceVR() * 1.8, 1100, 'chip');
  for (let n = 0; n < 8; n++) { const a = n / 8 * Math.PI * 2; tthRacePart(ph, k, r.x + 14, gy - 18, Math.cos(a) * 150, Math.sin(a) * 150, 0.28, '#f6e2a4', 3.4, 0, 'spark'); }
  Sfx.play('tthRaceBonk', k); rumble(k, 0.5, 0.3, 140);
  // the same kind twice: say how, in their own keys
  if (r.miss[o.kind] === 2) {
    const tip = o.kind === 'd' ? 'Slide a little sooner: ' + tthKey(k, 'down') : 'Hop a little sooner: ' + tthKey(k, 'jump');
    tthRaceHint(st, k, 'again' + o.kind, tip, 3);
  }
  if (tthRaceVR() < 0.35) { if (tthRaceSay(st, ['Oof! Mind your step!', 'Whoops-a-daisy!', 'Hee hee! Bonk!'][Math.floor(tthRaceVR() * 3)], 1.6)) { st.thief.pose = 'laugh'; ph.poseT = 1.2; } }
}
function tthRaceFall(st, r, g) {
  const K = TTHRACE, ph = st.ph, k = r.k;
  r.fallT = K.fall.t; r.fallGap = g; r.clean = 0; r.dash = 0; r.boost = 0; r.gold = 0; r.low = false; r.stun = 0;
  r.stumbles++; ph.stat.stumbles[k]++;
  r.miss.g = (r.miss.g || 0) + 1;
  tthRacePop(ph, k, 'Whoops!', '#f6ecd2', 22);
  Sfx.play('tthRaceFall', k); rumble(k, 0.4, 0.3, 160);
  if (r.miss.g === 2) tthRaceHint(st, k, 'againg', g.w > 150 ? (g.look === 'bowl' ? 'Jump at the crater\'s rim: ' + tthKey(k, 'jump') : 'Jump in the updraft: ' + tthKey(k, 'jump')) : 'Jump at the edge: ' + tthKey(k, 'jump'), 3);
}
function tthRaceJump(st, r) {
  const ph = st.ph, J = tthRaceJumpOf(ph.T, r);
  r.buf = 0; r.air = true; r.airT = 0; r.jumped = true; r.low = false; r.flo = J.flo; r.vy = J.v; r.g = J.g;
  r.dive = !G.players[r.k].input.down;   // (▼ held through the hop, as on the ice, is no dive: let go and press it in the air)
  if (J.up) {
    tthRacePop(ph, r.k, 'Whoosh!', '#f4e2b0', 22);
    for (let n = 0; n < 8; n++) tthRacePart(ph, r.k, r.x - 16 + tthRaceVR() * 32, TTHRACE.gy - 6, -30 + tthRaceVR() * 60, -220 - tthRaceVR() * 160, 0.6, 'steam', 2.5, -200);
    Sfx.play('tthRaceWhoosh', r.k);
  } else Sfx.play(J.flo ? 'tthRaceFloat' : 'tthRaceHop', r.k);
}
// through a portal ring into the next lap
function tthRaceRing(st, r) {
  const K = TTHRACE, ph = st.ph, k = r.k, o = ph.R[1 - k], th = ph.T.laps[r.lap].th, hp = ph.help[k];
  r.flash = 0.4;
  const behind = o.x - r.x;
  if (behind > K.catchUp.d) {
    // far behind: a gold boost (announced)
    r.boost = K.catchUp.t; r.gold = K.catchUp.t; r.boosts++;
    tthRacePop(ph, k, 'Gold boost!', '#f2cf6a', 24, 1.1);
    if (!ph.goldSaid[k]) { ph.goldSaid[k] = true; tthHelp(st, 'Gold boost for ' + NAMES[k] + ': far behind at a portal, a longer time boost!', { life: 4 }); }
    Sfx.play('tthRaceBoost', k);
  } else if (r.v >= K.boost.min * K.run && r.stun <= 0) {
    r.boost = K.boost.t * (hp ? K.help.boost : 1); r.boosts++; ph.stat.boosts[k]++;
    tthRacePop(ph, k, 'Time boost!', '#cfe4e0', 24, 1.1);
    Sfx.play('tthRaceBoost', k);
    tthRaceHint(st, k, 'boost', 'Fast through a ring: Time boost!', 2.2);
  } else { tthRacePop(ph, k, th.name + '!', '#f2cf6a', 20, 1.1); Sfx.play('tthRaceRing', k); }
  for (let n = 0; n < 12; n++) tthRacePart(ph, k, r.x, K.gy - 20 - tthRaceVR() * 110, 60 + tthRaceVR() * 260, -80 + tthRaceVR() * 160, 0.6, n % 3 ? '#f2dfa4' : '#cfe4e0', 3, 0, 'spark');
  // the first one in: the lap's name and a true fact in the news
  if (!ph.lapSaid[r.lap]) {
    ph.lapSaid[r.lap] = true;
    tthNews(st, (th.when ? th.when[0].toUpperCase() + th.when.slice(1) + '. ' : '') + th.fact, false, 4.6);   // (the lap's pill names the place)
    if (r.lap === ph.T.laps.length - 1) tthRaceSay(st, 'Last lap! Sprint!', 1.8);
  }
  tthRaceLapHint(st, r);
}
function tthRaceLapHint(st, r) {
  const th = st.ph.T.laps[r.lap].th, k = r.k;
  if (th.float) tthRaceHint(st, k, 'float', 'Low gravity: big floaty jumps!', 3);
  if (th.ice) tthRaceHint(st, k, 'ice', 'Ice! Hold ' + tthKey(k, 'down') + ' to slide fast', 3);
}
// one runner's tick (a live race, or the stragglers' run-in after someone has won)
function tthRaceRun(st, r, p, dt) {
  const K = TTHRACE, ph = st.ph, T = ph.T, inp = p.input, k = r.k, hp = ph.help[k];
  const up = tthUp(p);
  if (p.pendingJump || (up && !r.upWas)) r.buf = K.buf; else r.buf = Math.max(0, r.buf - dt);
  p.pendingJump = false; r.upWas = up;
  const act = !!p.pendingAct; p.pendingAct = false;
  r.stun = Math.max(0, r.stun - dt); r.dash = Math.max(0, r.dash - dt); r.dashCd = Math.max(0, r.dashCd - dt); r.boost = Math.max(0, r.boost - dt);
  r.gold = Math.max(0, r.gold - dt); r.land = Math.max(0, r.land - dt); r.flash = Math.max(0, r.flash - dt); r.whoa = Math.max(0, r.whoa - dt);
  if (r.fin != null) { tthRaceRunIn(st, r, dt); return; }
  // down a gap: out for a moment, then popped back up on the far side
  if (r.fallT > 0) {
    r.fallT -= dt; r.y -= 260 * dt; r.buf = 0;
    if (r.fallT <= 0) {
      const g = r.fallGap;
      r.x = g.x1 + 10; r.y = 0; r.v = K.fall.v; r.vy = K.fall.pop; r.g = K.g; r.air = true; r.airT = 0.2; r.jumped = true; r.flo = false; r.stun = 0.15; r.fallGap = null;
      for (let n = 0; n < 6; n++) tthRacePart(ph, k, r.x, K.gy, -80 + tthRaceVR() * 160, -160 - tthRaceVR() * 120, 0.5, tthRaceDust(r, T), 3, 900);
    }
    return;
  }
  while (r.oi < T.obs.length && r.x > T.obs[r.oi].x1 + 60) r.oi++;
  const th = T.laps[r.lap].th, ice = !!th.ice;
  // what is right here: a gust, a lintel overhead
  let wind = null, ceil = false;
  tthRaceNear(T, r, o => {
    if (o.x0 > r.x + 60) return false;
    if (o.kind === 'w' && r.x >= o.x0 && r.x <= o.x1) wind = o;
    else if (o.kind === 'd' && Math.abs(r.x - o.x) < o.w / 2 + K.hb + 4) ceil = true;
  });
  r.wind = !!wind;
  // the dash
  if (act && r.dashCd <= 0 && r.stun <= 0) {
    r.dash = K.dash.t; r.dashCd = K.dash.cd * (hp ? K.help.cd : 1);
    tthRacePop(ph, k, 'Dash!', '#cfe4e0', 20, 0.7);
    for (let n = 0; n < 10; n++) tthRacePart(ph, k, r.x - 10, K.gy - r.y - 6 - tthRaceVR() * 30, -160 - tthRaceVR() * 200, -60 + tthRaceVR() * 120, 0.5, n % 2 ? '#cfe4e0' : '#f2dfa4', 3, 0, 'spark');
    Sfx.play('tthRaceDash', k);
  }
  const fast = r.dash > 0 || r.boost > 0;
  let top = K.run + K.flow * Math.min(1, r.clean / K.flowT) + Math.max(r.dash > 0 ? K.dash.add : 0, r.boost > 0 ? K.boost.add : 0);
  if (inp.right || inp.down) r.runT = 0; else r.runT += dt;
  const run = !inp.left && (inp.right || inp.down || r.runT < K.grace);   // (▼ never stops you: no slide yet = you run on)
  if (!r.air) {
    // the slide (a duck in a gust): low while ▼ is held, 0.9 s at most, but never standing up under a lintel
    if (r.low) {
      r.lowT += dt;
      if (!ceil && !(wind && inp.down) && (!inp.down || (r.lowT > K.slideMax && !ice))) { r.low = false; r.lowArm = !inp.down; }
    } else if (inp.down && r.lowArm && r.stun <= 0 && (r.v > 60 || wind)) { r.low = true; r.lowT = 0; Sfx.play('tthRaceSlide', k); }
    if (!inp.down) r.lowArm = true;
    let vt, a;
    if (r.low) {
      if (wind) { vt = K.run * K.wind.duck + (fast ? 60 : 0); a = r.v < vt ? K.acc : K.slideFric; }
      else if (ice) { vt = top + K.ice.add; a = r.v < vt ? (fast ? K.dash.acc : K.ice.gain) : 40; }
      else { vt = fast ? top : K.slideMin; a = r.v < vt ? K.dash.acc : K.slideFric; }
    } else if (wind) {
      vt = run ? K.run * K.wind.stand + (fast ? 80 : 0) : 0; a = r.v > vt ? K.wind.brake : K.acc;
      if (r.v > vt + 30 && r.whoa <= 0) { r.whoa = 1.4; tthRacePop(ph, k, 'Whoa!', '#f6ecd2', 20); r.clean = 0; Sfx.play('tthRaceGust', k); r.miss.w = (r.miss.w || 0) + 1; if (r.miss.w === 2) tthRaceHint(st, k, 'againw', 'Hold ' + tthKey(k, 'down') + ' all the way through the wind', 3); }
    } else if (r.stun > 0) { vt = run ? top * K.st.k : 0; a = r.v < vt ? K.acc * 0.5 : K.fric; }
    else if (run) { vt = top; a = r.v < vt ? (fast ? K.dash.acc : ice ? K.ice.acc : K.acc) : K.over; }
    else { vt = 0; a = inp.left ? (ice ? K.ice.brake : K.brake) : (ice ? K.ice.fric : K.fric); }
    r.v = approach(r.v, vt, a * dt);
    if (r.buf > 0 && r.stun <= 0 && !ceil) tthRaceJump(st, r);
    else {
      r.x += r.v * dt; r.step += r.v * dt * 0.07;
      const g = tthRaceGapAt(T, r, r.x);
      if (g) { r.air = true; r.airT = 0; r.jumped = false; r.flo = false; r.g = K.g; r.vy = 0; r.low = false; r.lastGap = g; }
      else if ((r.dustT -= dt) <= 0 && r.v > 150) {
        r.dustT = r.low ? 0.03 : 0.09;
        tthRacePart(ph, k, r.x - 12, K.gy - 2, -r.v * 0.2 - tthRaceVR() * 40, -30 - tthRaceVR() * 60, 0.35, tthRaceDust(r, T), 2 + tthRaceVR() * 2, 300);
      }
    }
  } else {
    r.airT += dt;
    if (r.buf > 0 && !r.jumped && r.airT < K.coyote && r.stun <= 0) { r.y = Math.max(r.y, 0); tthRaceJump(st, r); }   // a moment late off an edge still counts
    if (!inp.down) r.dive = true;
    r.vy -= r.g * (inp.down && r.jumped && r.dive ? K.dive : 1) * dt; r.y += r.vy * dt;
    if (wind) { const vt = K.run * K.wind.stand; if (r.v > vt) r.v = Math.max(vt, r.v - K.wind.brake * dt); }
    else if (fast && r.v < top) r.v = Math.min(top, r.v + K.dash.acc * 0.6 * dt);
    else if (run && r.v < top) r.v = Math.min(top, r.v + K.acc * 0.3 * dt);
    r.x += r.v * dt;
    if (r.y <= 0) {
      const g = tthRaceGapAt(T, r, r.x);
      if (g) { r.lastGap = g; if (r.y < -K.fall.depth) tthRaceFall(st, r, g); }
      else if (r.y < -12 && r.lastGap && r.x < r.lastGap.x1 + 20) tthRaceFall(st, r, r.lastGap);   // into the far wall
      else {
        if (r.airT > 0.2) { Sfx.play('tthRaceLand', k); for (let n = 0; n < 5; n++) tthRacePart(ph, k, r.x - 12 + tthRaceVR() * 24, K.gy - 1, -60 + tthRaceVR() * 120, -50 - tthRaceVR() * 70, 0.4, tthRaceDust(r, T), 2.5, 400); }
        r.y = 0; r.vy = 0; r.air = false; r.flo = false; r.land = 0.18; r.lowArm = true;
      }
    }
  }
  // a clean run builds flow
  if (r.v > K.run * 0.8 && r.stun <= 0) r.clean += dt; else if (r.v < K.run * 0.5) r.clean = Math.max(0, r.clean - dt * 2);
  if (r.fallT > 0) return;
  // the things in the way
  tthRaceNear(T, r, o => {
    if (o.x0 > r.x + K.met.trig + 40) return false;
    if (o.kind === 'm' && o.t0[k] == null && r.x > o.x - K.met.trig) { o.t0[k] = ph.t; Sfx.play('tthRaceMeteor', k); }
    if (o.hit[k] || Math.abs(r.x - o.x) >= o.w / 2 + K.hb) return;
    if ((o.kind === 'h' || o.kind === 'm') && tthRaceRockOn(ph, o, k) && r.y < o.h - 4) {
      o.hit[k] = true; tthRaceStumble(st, r, o);
      if (!r.air) { r.air = true; r.airT = 0.2; r.jumped = true; r.flo = false; r.g = K.g; r.vy = 210; }
    } else if (o.kind === 'd' && r.y + (r.low ? K.lowH : K.standH) > K.duckC + 3) {
      o.hit[k] = true; tthRaceStumble(st, r, o);
      if (r.air) r.vy = Math.min(r.vy, 0);
    }
  });
  // meteors landing in this lane: a thump
  tthRaceNear(T, r, o => { if (o.kind === 'm' && o.t0[k] != null && !o['boom' + k] && ph.t >= o.t0[k] + K.met.fall) { o['boom' + k] = true; tthRaceBoom(st, k, o); } });
  // the portal rings
  while (r.lap < T.laps.length - 1 && r.x >= T.laps[r.lap + 1].x0) { r.lap++; tthRaceRing(st, r); }
  tthRaceHints(st, r);
}
function tthRaceBoom(st, k, o) {
  const ph = st.ph, K = TTHRACE;
  for (let n = 0; n < 12; n++) tthRacePart(ph, k, o.x, K.gy - 6, -200 + tthRaceVR() * 400, -120 - tthRaceVR() * 260, 0.7, n % 3 ? '#6b4a3a' : '#e08a3a', 1.8 + tthRaceVR() * 2.2, 1100, 'chip');
  for (let n = 0; n < 7; n++) tthRacePart(ph, k, o.x + (n - 3) * 7, K.gy - 8, (n - 3) * 46, -70 - tthRaceVR() * 90, 0.6, n % 2 ? 'soot' : 'dust', 5 + tthRaceVR() * 3, 160);
  Sfx.play('tthRaceBoom', k); rumble(k, 0.5, 0.5, 160);
  ph.quake[k] = 0.25;
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.1);
}
// after the line: jog on into the home portal
function tthRaceRunIn(st, r, dt) {
  const K = TTHRACE, T = st.ph.T, px = T.len + K.finPortal;
  if (r.air) { r.vy -= r.g * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; r.air = false; r.land = 0.18; } }
  r.low = false; r.stun = 0;
  r.v = approach(r.v, 300, 500 * dt);
  if (r.x < px - 6) { r.x = Math.min(px - 6, r.x + r.v * dt); r.step += r.v * dt * 0.07; }
  else { if (r.goneT === 0) Sfx.play('tthRaceIn', r.k); r.goneT += dt; }
}
// first-time hints as each kind of thing comes into view
function tthRaceHints(st, r) {
  const ph = st.ph, k = r.k, H = ph.hinted[k];
  if (tthRaceCpu(k)) return;
  tthRaceNear(ph.T, r, o => {
    const d = o.x0 - r.x;
    if (d < 0 || d > 520) return;
    const key = o.kind === 'h' && o.look === 'hurdle' ? 'hurdle' : o.kind === 'g' && o.w > 150 ? 'G' + o.look : o.kind;
    if (H[key]) return;
    const J = tthKey(k, 'jump'), D = tthKey(k, 'down');
    const text = { h: 'Hop over it: ' + J, hurdle: 'Hurdles! Hop, hop, hop: ' + J, m: 'A meteor! Hop the hot rock: ' + J, d: 'Slide under it: ' + D, g: 'Jump the gap: ' + J,
      Gbowl: 'A crater! Jump at the rim: ' + J, u: 'Jump in the updraft: ' + J, w: 'Wind! Hold ' + D + ' to duck' }[key];
    if (text) tthRaceHint(st, k, key, text, 2.6);
    return false;
  });
  if (!H.dash && ph.t > 5 && r.dashCd <= 0 && r.stun <= 0 && !st.hints[k]) tthRaceHint(st, k, 'dash', 'Time dash: ' + tthKey(k, 'act'), 2.6);
}

/* ---------- the race flow: card (3-2-1) -> live -> fin -> next card | crown ---------- */
function tthRaceNewRace(st, mode) {
  const K = TTHRACE, ph = st.ph;
  const ti = mode ? ph.ti : Math.min(ph.raceN - 1, TTHRACE_RACES.length - 1);
  ph.ti = ti; ph.T = tthRaceTrack(ti);
  ph.state = 'card'; ph.cardT = mode === 'again' ? K.cardT - 3.2 : 0; ph.t = 0; ph.end = null; ph.endT = 0; ph.go = 0;
  ph.R = [tthRaceRunner(0), tthRaceRunner(1)];
  ph.help = [0, 1].map(k => (ph.wins[1 - k] > ph.wins[k] ? 1 : 0));
  ph.replay = mode === 'tie';
  ph.cam = [0, 1].map(() => ({ x: -K.riderX, lead: 0 }));
  ph.parts = []; ph.pops = []; ph.quake = [0, 0];
  ph.stat = { stumbles: [0, 0], boosts: [0, 0] };
  ph.limit = ph.T.len / K.run * K.limitK + 12;
  ph.lapSaid = [false, false, false]; ph.goldSaid = [false, false]; ph.leader = -1; ph.leadT = 0; ph.wasIdle = false; ph.falseStart = false;
  if (ph.help.some(Boolean) && mode !== 'again') {
    const h = ph.help[0] ? 0 : 1;
    tthHelp(st, 'Gold shoes for ' + NAMES[h] + ': a quicker dash and softer stumbles!', { id: h, hint: 'Gold shoes!', life: 4.5 });
  }
  Sfx.play('tthRaceCard');
}
function tthRaceCams(st, dt) {
  const K = TTHRACE, ph = st.ph;
  for (const k of [0, 1]) {
    const r = ph.R[k], c = ph.cam[k];
    c.lead = approach(c.lead, clamp((r.v - K.run - 30) * 0.2, 0, 40), 50 * dt);   // going fast: a little more road ahead
    c.x = Math.min(r.x, ph.T.len + 70) - (K.riderX - c.lead);
  }
}
function tthRaceFx(st, dt) {
  const ph = st.ph;
  for (let i = ph.parts.length - 1; i >= 0; i--) {
    const q = ph.parts[i];
    q.life -= dt;
    if (q.life <= 0) { ph.parts.splice(i, 1); continue; }
    q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt;
  }
  for (let i = ph.pops.length - 1; i >= 0; i--) { ph.pops[i].t += dt; if (ph.pops[i].t > ph.pops[i].life) ph.pops.splice(i, 1); }
  ph.quake[0] = Math.max(0, ph.quake[0] - dt); ph.quake[1] = Math.max(0, ph.quake[1] - dt);
  ph.sayCd = Math.max(0, ph.sayCd - dt);
  if (ph.poseT > 0 && (ph.poseT -= dt) <= 0 && ph.state !== 'crown') st.thief.pose = 'idle';
}
// the engine players mirror each runner's screen spot (hint bubbles, the computer's bubbles)
function tthRaceMirror(st) {
  const K = TTHRACE, ph = st.ph;
  if (!ph.R) return;
  if (ph.state === 'crown') { tthRaceCrownPlace(st); return; }
  for (const p of G.players) {
    const r = ph.R[p.id], c = ph.cam[p.id];
    p.w = PW; p.h = PH;
    p.x = r.x - c.x - PW / 2 + st.cam.x; p.y = K.laneY[p.id] + K.gy - Math.max(0, r.y) - PH * K.RS + st.cam.y;
    p.vx = 0; p.vy = 0; p.alive = true; p.face = 1; p.grounded = !r.air; p.stun = 0; p.knockT = 0; p.sx = 1; p.sy = 1;
  }
}
function tthRaceFinish(st, crossed) {
  const ph = st.ph, [a, b] = ph.R;
  ph.state = 'fin'; ph.endT = 0;
  Sfx.play('tthRaceFinish');
  if (crossed.length === 2 && Math.abs(a.fin - b.fin) < TTHRACE.tieEps) { tthRaceTie(st, 'Dead heat!'); return; }
  const w = crossed.length === 2 ? (a.fin < b.fin ? 0 : 1) : crossed[0].k, L = ph.R[1 - w], R = ph.R[w];
  const lt = L.fin != null ? L.fin : ph.t + (ph.T.len - L.x) / Math.max(150, L.v);
  const m = Math.max(0.01, lt - R.fin);
  tthRaceResult(st, w, m < 0.1 ? 'by ' + m.toFixed(2) + ' s! Photo finish!' : 'by ' + m.toFixed(1) + ' s' + (m < 1 ? '!' : ''), m);
}
// A tie (a dead heat, or neck and neck at the bell): replay the race. A 2nd tie in a row is settled: fewer stumbles,
// else more time boosts, else the Thief's lucky watch (announced), so a tie can never replay for ever.
function tthRaceTie(st, word) {
  const ph = st.ph, [a, b] = ph.R;
  ph.ties++;
  if (ph.ties >= 2) {
    if (a.stumbles !== b.stumbles) { tthRaceResult(st, a.stumbles < b.stumbles ? 0 : 1, 'Fewer stumbles wins the tie!'); return; }
    if (a.boosts !== b.boosts) { tthRaceResult(st, a.boosts > b.boosts ? 0 : 1, 'More time boosts wins the tie!'); return; }
    const w = tthRand() < 0.5 ? 0 : 1;
    tthRaceSay(st, 'A tie again?! My lucky watch says... ' + NAMES[w] + '!', 2.6, true);
    tthRaceResult(st, w, 'The Thief\'s lucky watch!', null, true);
    return;
  }
  ph.end = { w: -1, reason: word };
  tthNews(st, word + ' Race again!', false, 2.6);
  tthRaceSay(st, word === 'Dead heat!' ? 'Exactly the same?! Wow!' : 'So close! Again!', 2, true);
}
function tthRaceResult(st, w, reason, margin, quiet) {
  const ph = st.ph, s = tthStats(st), R = ph.R[w];
  ph.ties = 0;
  ph.wins[w]++;
  ph.end = { w, reason };
  s.wins = ph.wins.slice();
  s.races = s.races || [];
  s.races.push({ track: ph.T.name, w, t: R.fin != null ? Math.round(R.fin * 10) / 10 : null, m: margin != null ? Math.round(margin * 100) / 100 : null });
  for (const key of ['stumbles', 'boosts']) { s[key] = s[key] || [0, 0]; for (const k of [0, 1]) s[key][k] += ph.stat[key][k]; }
  s.best = s.best || [null, null];
  for (const q of ph.R) if (q.fin != null && (s.best[q.k] == null || q.fin < s.best[q.k])) s.best[q.k] = Math.round(q.fin * 10) / 10;
  const champ = ph.wins[w] >= TTHRACE.win;
  tthNews(st, NAMES[w] + ' wins race ' + ph.raceN + ' ' + reason + (champ ? '' : '   ' + NAMES[0] + ' ' + ph.wins[0] + ' - ' + ph.wins[1] + ' ' + NAMES[1]), false, 2.8);
  if (!quiet) tthRaceSay(st, margin != null && margin < 0.5 ? 'What a finish! ' + NAMES[w] + ' by a nose!' : NAMES[w] + ' wins! What a race!', 2.2, true);
  st.thief.pose = 'cheer'; ph.poseT = 2.6;
  Sfx.play('tthRaceWin', w); for (let n = 0; n < 5; n++) confetti(260 + n * 130, TTHRACE.laneY[w] + 40);
  if (champ) s.champ = w;
}
function tthRaceAfter(st) {
  const ph = st.ph;
  if (ph.end && ph.end.w < 0) { tthRaceNewRace(st, 'tie'); return; }
  ph.raceN++;
  if (ph.wins[0] >= TTHRACE.win || ph.wins[1] >= TTHRACE.win) { tthRaceCrownStart(st); return; }
  tthRaceNewRace(st, '');
}
function tthRaceBell(st) {
  const ph = st.ph, [a, b] = ph.R, d = a.x - b.x;
  ph.state = 'fin'; ph.endT = 0;
  Sfx.play('tthRaceFinish');
  if (Math.abs(d) < 6) { tthRaceTie(st, 'Neck and neck!'); return; }
  tthRaceResult(st, d > 0 ? 0 : 1, '(the furthest when the bell rang)!');
}
// the Thief calls a new leader (not at every little wobble)
function tthRaceLead(st, dt) {
  const ph = st.ph, [a, b] = ph.R, d = a.x - b.x;
  if (ph.t < 4 || a.fin != null || b.fin != null) return;
  const now = d > 50 ? 0 : d < -50 ? 1 : ph.leader;
  if (now === ph.leader) { ph.leadT = 0; return; }
  if ((ph.leadT += dt) < 0.4) return;
  const first = ph.leader < 0;
  ph.leader = now; ph.leadT = 0;
  if (!first) tthRaceSay(st, NAMES[now] + ' takes the lead!', 1.6);
}

/* ---------- the crowning: the Thief hands over the Golden Hourglass ---------- */
function tthRaceCrownStart(st) {
  const ph = st.ph, c = st.thief, w = ph.end.w;
  ph.state = 'crown'; ph.crT = 0; ph.champ = w; ph.crownSaid = 0;
  Object.assign(c, { hidden: false, alpha: 1, x: W + 60, y: 456, s: 0.95, face: -1, pose: 'run', mood: 'happy', baseMood: 'happy', jet: false, item: null, sayAt: null, look: null });
  st.hints = [null, null]; st.news = null; st.say = null;
  tthCelebrate(st, TTHRACE.crownT + 1);
  tthRaceCrownPlace(st);
  Sfx.play('tthRaceCrown');
}
function tthRaceCrownPlace(st) {
  const ph = st.ph, w = ph.champ, t = ph.crT;
  for (const p of G.players) {
    p.w = PW; p.h = PH; p.alive = true; p.vx = 0; p.stun = 0; p.knockT = 0;
    const champ = p.id === w;
    const fx = champ ? W / 2 - 40 : W / 2 - 200, fy = champ ? 396 : 456;
    const hop = champ ? (t > 2.2 ? Math.abs(Math.sin((t - 2.2) * 6)) * 18 : 0) : Math.abs(Math.sin(t * 5 + 1)) * 12;
    p.x = fx - PW / 2 + st.cam.x; p.y = fy - PH - hop + st.cam.y; p.vy = hop > 1 ? -100 : 0;
    p.face = 1; p.grounded = hop < 1; p.sx = 1; p.sy = 1;
  }
}
function tthRaceCrownStep(st, dt) {
  const ph = st.ph, c = st.thief, K = TTHRACE, w = ph.champ;
  ph.crT += dt;
  const t = ph.crT, tx = W / 2 + 110;
  // he trots in beside the podium, holds up the hourglass, hands it over, then cheers
  if (t < 1.1) { const u = t / 1.1, e = 1 - (1 - u) * (1 - u); c.x = W + 60 - (W + 60 - tx) * e; c.pose = 'run'; }
  else { c.x = tx; c.pose = t < 2.3 ? 'grab' : 'cheer'; }
  c.y = 456; c.face = -1;
  { const P = tthThiefPts(c).head; c.sayAt = { x: P.x - st.cam.x, y: 262 + P.r * 0.6, r: P.r }; }   // (his bubble sits above the champ and the hourglass, not on them)
  if (ph.crownSaid === 0 && t > 0.3) { ph.crownSaid = 1; tthSay(st, 'Race champ: ' + NAMES[w] + '! My Golden Hourglass is yours!', 2.6); }
  if (ph.crownSaid === 1 && t > 2.2) { ph.crownSaid = 2; Sfx.play('tthCheer'); for (let n = 0; n < 8; n++) confetti(st.cam.x + W / 2 - 40 + (n - 3.5) * 28, st.cam.y + 300); }
  if (t > 2.2 && (G.tickN % 10) === 0) confetti(st.cam.x + 120 + tthRaceVR() * (W - 240), st.cam.y + 60 + tthRaceVR() * 60);
  tthRaceCrownPlace(st);
  if (t >= K.crownT) {
    const s = tthStats(st); s.champ = w; s.wins = ph.wins.slice();
    tthPhaseDone(st, { say: NAMES[w] + ' wins the race home!' });
  }
}
// where the hourglass is: from his hands to over the champ's head (screen)
function tthRaceCrownAt(st) {
  const ph = st.ph, t = ph.crT, p = G.players[ph.champ], hx = p.x + p.w / 2, hy = p.y + PH - PH * TTHRACE.crownS - 22;
  const P = tthThiefPts(st.thief), from = { x: P.head.x - 44, y: P.head.y + 26 };
  if (t < 1.7) return from;
  const u = clamp((t - 1.7) / 0.6, 0, 1), e = u * u * (3 - 2 * u);
  return { x: from.x + (hx - from.x) * e, y: from.y + (hy - from.y) * e - Math.sin(e * Math.PI) * 60 };
}

/* ---------- the phase ---------- */
TTH_PHASES.race = {
  bubbleHidden: true,   // (the lanes draw the runners: the computer's bubbles still show, over its runner)
  setup(st) {
    const ph = st.ph, c = st.thief, K = TTHRACE;
    // the Thief at his commentator's desk, between the lanes at the right
    Object.assign(c, { hidden: false, alpha: 1, jet: false, item: null, mood: 'happy', baseMood: 'happy', pose: 'wave', s: 0.42, face: -1, x: W - 80, y: K.laneY[1], sayAt: null, look: null });
    ph.wins = [0, 0]; ph.raceN = 1; ph.ties = 0; ph.ti = 0; ph.sayCd = 0; ph.poseT = 0;
    ph.hinted = [{}, {}];
    st.cam = { x: 0, y: 0 };
    tthRaceNewRace(st, '');
    tthRaceCams(st, 0);
    c.sayAt = tthRaceSayAt(st);
    tthRaceMirror(st);
  },
  wait(st, dt) { st.idleT = 0; tthRaceFx(st, dt); tthRaceMirror(st); },   // (reading the era card is not being away)
  coast(st, dt) { tthRaceFx(st, dt); tthRaceMirror(st); },
  step(st, dt) {
    const ph = st.ph, K = TTHRACE;
    st.cam.x = 0; st.cam.y = 0;
    if (ph.state === 'crown') { st.idle = false; st.idleT = 0; tthRaceCrownStep(st, dt); return; }   // (a little scene: no idle nagging over it)
    st.thief.sayAt = tthRaceSayAt(st);
    if (st.idle) {
      // the Thief waits: nothing moves. Away at GO (no person left the start): a false start, run again when they are back
      if (!ph.wasIdle) { ph.wasIdle = true; ph.falseStart = ph.state === 'live' && tthHumanIds().every(k => ph.R[k].x < 150); }
      for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
      tthRaceMirror(st); return;
    }
    if (ph.wasIdle) {
      ph.wasIdle = false;
      if (ph.falseStart) { for (const h of ph.hinted) delete h.go; tthRaceNewRace(st, 'again'); tthRaceCams(st, 0); tthRaceSay(st, 'There you are! Ready... set...', 2, true); }
    }
    if (ph.state === 'card') {
      for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
      const was = ph.cardT;
      if (G.introT <= 0) ph.cardT += dt;   // (race 1: the race card waits for the era card to go)
      if (was < 0.15 && ph.cardT >= 0.15) { ph.cardSay = ph.replay ? 'A tie?! Run it again!' : ph.T.say; Sfx.play('tthTalk'); st.thief.pose = 'wave'; ph.poseT = 2.2; }
      for (const n of [1, 2, 3]) if (was < K.cardT - n && ph.cardT >= K.cardT - n) { Sfx.play('tthRaceBeep'); if (n === 3) { st.thief.pose = 'point'; ph.poseT = 3.8; tthRaceSay(st, 'Ready... set...', 2.4, true); } }
      if (ph.cardT >= K.cardT) {
        ph.state = 'live'; ph.go = 1; Sfx.play('tthRaceGo');
        const th = ph.T.laps[0].th;
        ph.lapSaid[0] = true; tthNews(st, (th.when ? th.when[0].toUpperCase() + th.when.slice(1) + '. ' : '') + th.fact, false, 4.6);   // (the lap's pill names the place)
        tthRaceSay(st, 'GO! Run, run, run!', 1.4, true);
        for (const k of [0, 1]) { tthRaceHint(st, k, 'go', 'Hold ' + tthKey(k, 'right') + ' to run!', 3); tthRaceLapHint(st, ph.R[k]); }
      }
    } else if (ph.state === 'live' || ph.state === 'fin') {
      const live = ph.state === 'live', crossed = [];
      ph.t += dt; ph.go = Math.max(0, ph.go - dt);
      if (!live) ph.endT += dt;
      for (const r of ph.R) {
        const x0 = r.x, was = r.fin;
        tthRaceRun(st, r, G.players[r.k], dt);
        if (was == null && r.x >= ph.T.len) {
          r.fin = ph.t - dt + clamp(r.x > x0 ? (ph.T.len - x0) / (r.x - x0) : 1, 0, 1) * dt; crossed.push(r);
          for (let n = 0; n < 14; n++) tthRacePart(ph, r.k, ph.T.len, K.gy - 10 - tthRaceVR() * 90, -120 + tthRaceVR() * 300, -200 + tthRaceVR() * 200, 0.8, n % 2 ? '#e6bd5c' : '#f6ecd2', 3, 300, 'spark');
        }
      }
      if (live) {
        if (crossed.length) tthRaceFinish(st, crossed);
        else if (ph.t >= ph.limit) tthRaceBell(st);
        else tthRaceLead(st, dt);
      } else if (ph.endT >= K.endT) tthRaceAfter(st);
    }
    tthRaceFx(st, dt);
    if (ph.state !== 'crown') tthRaceCams(st, dt);
    tthRaceMirror(st);
  },
  hide: () => true,       // (the lanes draw the runners; the crowning draws Pip and Bo big, see tthRaceDrawCrown)
  busy: () => true,       // (no team bumps here: race stumbles are the race's own)
  labels: () => ['dash', 'dash'],
  legend: () => ({ jump: 'hop', down: 'slide', padJump: 'hop', padDown: 'down slides' }),
  roles: () => null,
  hudText(st) { const ph = st.ph; return ph.state === 'crown' ? 'Champ!' : 'Race ' + ph.raceN + (ph.replay ? ' again' : ''); },
  progress(st) { const ph = st.ph; return { n: ph.wins[0] + ph.wins[1], of: 3 }; },
  headLift: () => 0,
  backdrop(st) { return tthRaceBackdrop(st); },
  drawBack(st) { tthRaceDrawBack(st); },
  draw(st) { if (st.ph.R && st.ph.state !== 'crown') tthRaceDrawDesk(st); },
  drawTop(st) { if (st.ph.state === 'crown') tthRaceDrawCrown(st); },
  hud(st) { tthRaceHud(st); },
  statLine(st) {
    const s = st.stats.race;
    if (!s || s.champ == null || s.champ < 0) return '';
    return 'Race champ: ' + NAMES[s.champ] + (s.wins ? ' (' + Math.max(s.wins[0], s.wins[1]) + '-' + Math.min(s.wins[0], s.wins[1]) + ')' : '');
  },
};

/* the pictures of this era are in art-race.js */
// where the Thief's speech bubble points: just over his booth (what he says about the next race stands on the race card)
function tthRaceSayAt(st) {
  const ph = st.ph, K = TTHRACE, c = st.thief;
  if (ph.state === 'crown') return null;
  return { x: c.x - 10, y: K.laneY[1] - 48, r: 7 };
}
function tthRaceCardBox() { const big = tthBig(), w = big ? 700 : 560, h = big ? 290 : 224; return { x0: W / 2 - w / 2, y0: big ? 134 : 150, w, h, big }; }

/* ---------- sounds ---------- */
Sfx.extra.tthRaceHop = function (p) { this.tone(320 * p, 0.09, 'triangle', 0.035, 600 * p); };
Sfx.extra.tthRaceFloat = function (p) { this.tone(260 * p, 0.3, 'sine', 0.035, 520 * p); };
Sfx.extra.tthRaceWhoosh = function (p) { this.tone(300 * p, 0.35, 'sawtooth', 0.016, 1100 * p); this.tone(700, 0.25, 'sine', 0.03, 1300, 0.04); };
Sfx.extra.tthRaceLand = function (p) { this.tone(150 * p, 0.07, 'triangle', 0.04, 90); };
Sfx.extra.tthRaceSlide = function (p) { this.tone(520 * p, 0.2, 'sawtooth', 0.012, 240 * p); };
Sfx.extra.tthRaceDash = function (p) { this.tone(500 * p, 0.2, 'sawtooth', 0.02, 1500 * p); this.tone(1760, 0.14, 'triangle', 0.03, 2300, 0.04); };
Sfx.extra.tthRaceBoost = function (p) { [784, 1047, 1319, 1568].forEach((f, i) => this.tone(f * p, 0.09, 'triangle', 0.04, null, i * 0.045)); };
Sfx.extra.tthRaceRing = function (p) { this.tone(660 * p, 0.2, 'sine', 0.04, 990 * p); };
Sfx.extra.tthRaceBonk = function (p) { this.tone(190 * p, 0.12, 'square', 0.045, 90 * p); this.tone(900, 0.06, 'triangle', 0.025, 600, 0.02); };
Sfx.extra.tthRaceFall = function (p) { this.tone(520 * p, 0.3, 'triangle', 0.04, 140 * p); };
Sfx.extra.tthRaceGust = function (p) { this.tone(240 * p, 0.4, 'sawtooth', 0.014, 520 * p); };
Sfx.extra.tthRaceMeteor = function () { this.tone(1500, 0.75, 'sawtooth', 0.014, 240); };
Sfx.extra.tthRaceBoom = function () { this.tone(110, 0.3, 'square', 0.05, 45); this.tone(70, 0.4, 'triangle', 0.05, 40, 0.03); };
Sfx.extra.tthRaceIn = function (p) { this.tone(500 * p, 0.3, 'sine', 0.04, 1500 * p); };
Sfx.extra.tthRaceBeep = function () { this.tone(660, 0.12, 'square', 0.04); };
Sfx.extra.tthRaceGo = function () { this.tone(990, 0.28, 'square', 0.045); this.tone(1320, 0.3, 'triangle', 0.04, null, 0.02); this.tone(196, 0.6, 'sine', 0.05, 180); };
Sfx.extra.tthRaceCard = function () { [392, 523, 659].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.045, null, i * 0.08)); };
Sfx.extra.tthRaceFinish = function () { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.1, 'square', 0.035, null, i * 0.06)); };
Sfx.extra.tthRaceWin = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.055, null, i * 0.08)); };
Sfx.extra.tthRaceCrown = function () { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.045, null, i * 0.1)); this.tone(1568, 0.5, 'sine', 0.045, null, 0.62); };

/* ---------- the room ---------- */
tthRoom('race', {
  jobs: {
    racer: { title: 'Racer', act: 'dash', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> hop <kbd>S</kbd> slide',
      howTo: ['Dash for a burst of speed. First to 2 wins!'] },
  },
  first: 0,
  act: { label: 'dash', labels: ['dash', 'dash'] },
  legend: { jump: 'hop', down: 'slide', padJump: 'hop', padDown: 'down slides' },
  tip: 'Race home through time! Hold right to run, hop and slide past things, dash for a burst. First to 2 wins!',
  map: TTH_EMPTY_MAP, noTiles: true,
});
