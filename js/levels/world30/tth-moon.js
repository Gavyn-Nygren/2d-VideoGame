/* Pip & Bo - Level 30-1 The Time Thief: era 'moon' (Moon Landing, 1969). */
'use strict';

/* ===== 30-1 era 8: Moon Landing, 1969 (TTH_PHASES.moon) — Gavyn's pick =====
   "Land the moon lander before he takes the flag. One works the thrusters, the other watches the fuel."
   20 July 1969. Pip and Bo ride the lunar lander Eagle down from orbit to the Moon; the screen scrolls DOWN. The Time
   Thief has pinched the Moon flag and races them down in his jet machine to plant HIS clock flag first. Both sit in
   the lander's two windows (hide() is true: the era draws them with tthDrawHero; p.x / p.y stay on their seats).
   The course is built fresh every start (tthMoonBuild, all randomness through tthRand): 3 stretches, about 8300 px
   from orbit to the ground. A computer pair takes about 2:15, a good pair of people 2-3 minutes.

   THE TWO JOBS (one each for the whole era; room field `first` says who flies)
   - The PILOT flies. Left / right fire the side jets (free), up (the jump button; the action button does the same,
     so touch players steer with one thumb and burn with the other) burns the main engine to slow the fall. The
     engine only burns from the small READY tank (TTHMOON.ready.cap = 3.2 s of burn). Empty = it sputters and the
     lander just falls. Low gravity (g 70 px/s2, engine 190): floaty; sideways speed fades slowly (drag 0.9 / s).
   - The ENGINEER "watches the fuel". The action PUMPS: one stroke moves 1 s of fuel from the two side pods into the
     ready tank (a stroke takes 0.3 s, so a steady rhythm of about one press every 2-3 s keeps the engine fed; mashing
     gains nothing). Pumping while the ready tube is in its red top (less than 0.45 s of room) SPILLS 0.6 s of fuel.
     The pods are not enough: the Thief fumbles spare FUEL CELLS (one about every 4.6 s, 3 s of fuel each) that float
     a little beside the lander's way down (100-185 px off the line to the next gap). Left / right swing the grabber
     arm on the roof; when a cell is at the claw (it lights up, "GRAB!") the action grabs it instead of pumping. The
     arm only reaches about 120 px, so the engineer needs the pilot to fly close and slow, and the pilot needs the
     engineer's fuel to slow at all.
   - A cell goes into the pod on the arm's side (left grab = left pod; each pod holds 6 s). The pump always draws
     from the heavier pod. A lopsided lander (a difference of more than half a cell) TILTS, and a tilted engine pushes
     it sideways; more than 1.3 cells of difference is too lopsided to land ("Lopsided!"). New cells mostly appear on
     the lighter pod's side.
   - Nothing needs more than about 2 presses a second, never two directions at once.

   THE THREE STRETCHES
   1 High orbit      7 rows of drifting rocks and old satellites with one wide gap each (the first two rows are half
                     rows, to learn to burn). The Thief nudges a rock into a gap now and then (see below).
   2 Crater canyon   crater walls with 7 narrow passes between wide chambers (the shelves above a pass are safe to
                     rest on). Dust GEYSERS blow across 3 of the passes: the vent glows and puffs for 1 s (the
                     telegraph), blows for 1.1 s, then rests 3 s. Hover above (that costs fuel: teamwork) and drop
                     through while it rests. A blast tosses the lander back up: "Whoosh!".
   3 Boulder field   6 rows of bigger boulders, narrower gaps, more nudges, then the LANDING PAD on the ground: touch
                     down on the pad at 75 px/s or slower, not sliding (60 px/s) and level. Too fast, off the pad or
                     lopsided = a floaty bounce back up ("Too fast!", "Missed the pad!", "Lopsided!") to try again.
   Between the stretches a HOVER BEACON (the checkpoint and the breather): fly through its ring slowly (under
   60 px/s for 0.8 s; the ring fills). The lander docks for 1.9 s and the pods are topped up to half. Falling past the ring to the red line under it = "Too fast!" and a pop-back to 240 px above it.

   SOFT FAILS (nobody is hurt; all are team bumps, tthBump)
   - Hitting a rock, a satellite or a wall faster than 105 px/s: "Bonk!", a bounce (95 px/s) off it. Slower touches
     are free: the lander may slide along walls and rest on top of things (it sticks there until the pilot steers).
   - A geyser blast, a missed beacon, a bad landing: see above. After any bump the lander is safe for 1.4 s.
   - Running dry is not a fail by itself, the lander just falls; see the gold cell below.
   - Thrills: free fall goes up to 215 px/s (speed streaks from 125); skimming a rock at more than 95 px/s without
     touching it pops a "Close!"; bonks, blasts and the touchdown shake the screen (not with reduced motion).

   THE THIEF is on screen all the way, a little ahead and below (pinned near the bottom of the screen, so he is
   "always just ahead"; the race bar on the right shows the same: rubber-banded, a good landing always wins). He
   holds the Moon flag in his claw and carries his own clock flag. His mischief, always telegraphed:
   - fuel cells: he "drops" them (a help, thrown in an arc from his machine to a free spot ahead of the lander);
   - a nudge (stretches 1 and 3): he points, a rock beside the next gap blinks red with a "!" and an arrow for
     0.9 s, then slides 60 / 50 px into the gap over 1.2 s (the gap stays at least 200 px wide; the lander is 84).
   On the final approach he waits by the pad wrestling his flag pole into the rock. When Pip and Bo touch down, the
   thump makes his machine bounce in the low gravity: he drops the Moon flag (it floats down beside the pad) and his
   clock flag drifts off into space. Pip and Bo hop out (moon hops: gravity 380 instead of 2000) and PLANT the flag
   together: both stand at the flag and hold the action for 1.3 s. Then tthPhaseDone.

   GOLD HELP (always announced with tthHelp, never hidden)
   - 3 spills: "Gold safety valve" (the pump just clunks when the ready tube is full; nothing spills any more).
   - 4 fuel cells floated past while the tanks were low (under 5 s in all): "Gold magnet claw" (reach 72 px, not 40).
   - Both tanks empty for 2.2 s: the Thief tosses a GOLD fuel cell that floats along right beside the arm until it
     is grabbed (3 s into each pod). It still needs the engineer's arm and button, so nobody is carried.
   - 4 bonks (rocks / walls) in one stretch: "Gold bumpers" (bumps only count above 150 px/s and bounce less).
   - 80 s in one stretch: "Gold guide beam" (it draws the lander to the next gap, ring or pad; the engine brakes but
     hardly climbs; off a rock it hops by itself). The rings and the pad still need both players.
   - 3 geyser blasts: "Sleepy geysers" (they rest 5 s).
   - 2 missed beacons: "Gold beam" (zone 150 x 110, 115 px/s). 4 misses: the "Gold tractor beam": the pop-back is
     only 150 px up, the beam lets the lander sink slowly to the ring and holds it there, and the ring fills while
     the engine BURNS (so it still takes the pilot's button and the engineer's fuel).
   - 2 bad landings: a wider gold pad (300 px), 100 px/s is slow enough, a lower bounce; 4: "Gold landing legs": 125 px/s,
     sliding and lopsided are forgiven and the bounce is small (95 px/s), so the next touch on the pad settles.

   FAIRNESS
   - An idle partner stalls everything: without the engineer the ready tank is empty in a second (it starts at
     0.9 s), without the pilot nothing slows or steers the lander. Both beacons need a slow lander, which needs the
     engine: free fall from the pop-back is always too fast (for the gold beam too), the tractor beam only fills
     while the engine burns, and the flag needs both players' buttons (tools/w30/moon-alone.js checks lazy partners
     who keep pressing the wrong things). While nobody plays (st.idle) an autopilot holds the lander still.
   - Every hazard shows at least 0.9 s before it can hit; rocks and walls are in view about 3 s ahead (the lander
     sits high on the screen, TTHMOON.camY). Gaps are at least 2.4 lander-widths wide; successive gaps are at most
     250 px apart sideways. Fuel cells never appear inside rocks, walls, a beacon's zone or near the ground.
   - Supply follows time, not distance (a cell every 4.6 s of flying against about 1.7 s of burn needed), so a slow
     pair is not starved. Free fall is capped at 215 px/s.
   - Facts in the news line / taunts: 20 July 1969; the lander was called Eagle and landed with about 25 s of fuel
     left (the time pill counts this lander's fuel in seconds, and the landing news compares); the Moon's gravity is
     one sixth of Earth's; twelve people have walked on the Moon.
   Tuning (bots, tools/w30/moon-all.js): computer pair 2:12-2:19 with no bumps and no gold help; a clumsy partner
   2:25-2:50; a young kid (0.5 s late) 2:50-4:15 with gold help; an idle partner never ends it. Drawing costs about
   3.8 ms a frame in headless software Chromium (tools/w30/moon-perf.js).
   Stats (tthStats(st), plain JSON): t [stretch times], cells, missed, pumps, spills, tries (landing bounces),
   fuel (s left at touchdown), close (near misses), gold [help keys]. Every top-level name starts with tthMoon / TTHMOON, sounds with
   Sfx.extra.tthMoon. All state lives in st.ph (fresh every start). Brain: js/cpu/levels/world30/tth-moon.js.
   Tests: tools/w30/moon-all.js (the bot matrix), moon-keys.js (real keyboard, controllers, touch), moon-alone.js,
   moon-trace.js (a flight log), moon-foot.js, moon-perf.js (draw time), moon-dbg.js. */
const TTHMOON = {
  // the lander (px, s): gravity, main engine, side jets, sideways drag (per s, only while not steering), speed caps
  g: 70, thrust: 190, side: 240, drag: 0.9, maxVx: 180, maxFall: 215, maxRise: 140,
  r: 42, foot: 46, camY: 205, xMin: 62, xMax: W - 62, startY: 205,
  bumpV: 105, bounceV: 95, softBumpV: 150, softBounceV: 55, goldBumps: 4, close: 95, streakV: 125,
  seat: [{ x: -19, y: -9 }, { x: 19, y: -9 }], seatS: 0.82,
  guide: { t: 80, pull: 110, maxRise: 26, hop: 95 },   // gold help after t s in one stretch (they take 35 to 50 s)
  // fuel, in seconds of burn
  ready: { cap: 3.2, start: 0.9, stroke: 1, strokeT: 0.3, full: 0.45, spill: 0.6, goldSpills: 3 },
  pod: { cap: 6, start: 3, beacon: 3, cell: 3, dead: 0.5, tilt: 0.11 },
  cell: { fuel: 3, every: 4.6, first: 2.4, max: 3, flyT: 0.75, goldMiss: 4, missFuel: 5, dryT: 2.2, off: [100, 185] },
  arm: { len: 84, reach: 40, goldReach: 72, swing: 2.7, max: 1.95, pivotY: -52 },
  // the course: per stretch the number of rows / passes, the px between them, gap width first -> last, sideways shift
  stretch: [
    { name: 'High orbit', rows: 7, gap: 290, w: [320, 285], shift: [120, 250], lead: 440, nudgeEvery: 3 },
    { name: 'Crater canyon', rows: 7, gap: 300, w: [250, 220], shift: [110, 230], lead: 280, geysers: [2, 4, 6] },
    { name: 'Boulder field', rows: 6, gap: 285, w: [280, 250], shift: [120, 250], lead: 470, nudgeEvery: 2 },
  ],
  beacon: { after: 400, zoneX: 100, zoneY: 70, v: 60, goldX: 150, goldY: 110, goldV: 115, holdT: 0.8, dockT: 1.9, gate: 185, back: 240, gold: 2,
    beam: 4, beamBack: 150, beamV: 42, beamUp: 26 },   // (the gold tractor beam after 4 misses)
  gey: { rest: 3, sleepy: 5, warn: 1, blow: 1.1, firstRest: 1.2, h: 44, range: 520, gold: 3, upV: 125, sideV: 120 },
  nudge: { warn: 0.9, move: 1.2, dx: [60, 0, 50], first: 7, every: [9, 0, 6.5] },
  land: { after: 560, v: 75, vx: 60, lean: 1.3, padW: 190, goldW: 300, goldV: 100, gold2V: 125, bounce: 170, hop: 120, goldBounce: 125, gold2Bounce: 95, gold: 2, gold2: 4 },
  groundH: 64,
  walk: { g: 380, run: 140, acc: 700, jump: 330, plantR: 58, plantT: 1.3 },
  thief: { s: 0.62, sy: 498 },
  bot: { cruise: 104, pass: 88, cell: 52 },   // the brain's speeds (px/s): open sky, through a gap, beside a fuel cell
};
const TTHMOON_LINES = [
  'Race you down! MY flag goes up first!',
  'Only one sixth of Earth\'s gravity... wheee!',
  'The real lander was called Eagle. Mine is called FASTER!',
  'Eagle landed with 25 seconds of fuel left. And you?',
  'Tick, tock! The Moon is getting closer!',
  'Twelve people walked on the Moon. I\'ll be number 13!',
];
const tthMoonSolo = id => typeof cpuSolo === 'function' && cpuSolo() && cpuOn(id);
const tthMoonLerp = (a, b, k) => a + (b - a) * k;
const tthMoonPods = ph => ph.F.pod[0] + ph.F.pod[1];
const tthMoonFuel = ph => ph.F.ready + ph.F.pod[0] + ph.F.pod[1];
// how lopsided, in fuel cells: + = the right pod is heavier
const tthMoonLean = ph => (ph.F.pod[1] - ph.F.pod[0]) / TTHMOON.pod.cell;
const tthMoonRiding = ph => ph.mode === 'fly' || ph.mode === 'dock' || ph.mode === 'down';
// a hint or a line at most once every `gap` s
function tthMoonOnce(ph, key, gap) {
  if (ph.t - (ph.said[key] == null ? -999 : ph.said[key]) < gap) return false;
  ph.said[key] = ph.t; return true;
}

/* ---------- the course ---------- */
function tthMoonNextGap(gx, sh, lo, hi) {
  for (let n = 0; n < 16; n++) {
    const x = gx + (tthRand() < 0.5 ? -1 : 1) * (sh[0] + tthRand() * (sh[1] - sh[0]));
    if (x >= lo && x <= hi) return x;
  }
  return clamp(W - gx, lo, hi);
}
// a lumpy rock: 10 radius factors, made once
function tthMoonRock(k, s, x, y, r, amp) {
  const sh = [];
  for (let i = 0; i < 10; i++) sh.push(0.86 + tthRand() * 0.2);
  return { k, s, x, hx: x, y, r, amp, sp: 0.5 + tthRand() * 0.6, ph: tthRand() * 6.28, rot: tthRand() * 6.28, vr: (tthRand() - 0.5) * 0.5, sh, flash: 0 };
}
// one row of rocks (and old satellites in stretch 1) with a gap gw wide at gx
function tthMoonRow(ph, s, i, y, gx, gw) {
  const big = s === 2, gate = { s, i, y, x: gx, w: gw, top: y, bot: y, gey: null, nudged: false, rim: [null, null] };
  for (const d of [-1, 1]) {
    if (s === 0 && i < 2 && d === (i ? 1 : -1) * (gx < W / 2 ? 1 : -1)) continue;   // the first two rows: one side only
    let edge = gx + d * gw / 2, first = true;
    while (d < 0 ? edge > 10 : edge < W - 10) {
      let o;
      if (s === 0 && !first && tthRand() < 0.42) {
        const cx = edge + d * (84 + tthRand() * 14);
        o = { k: 'sat', s, x: cx, hx: cx, y: y + tthRand() * 50 - 25, r: 19, pan: 76, amp: 0, sp: 0.4, ph: tthRand() * 6.28, flash: 0, look: Math.floor(tthRand() * 2) };
        edge = cx + d * (84 + 14 + tthRand() * 30);
      } else {
        const r = big ? 34 + tthRand() * 22 : 26 + tthRand() * 17, amp = first ? 0 : 6 + tthRand() * 8;
        const cx = edge + d * (r + amp + (first ? 0 : tthRand() * 24));
        o = tthMoonRock(big ? 'boulder' : 'rock', s, cx, y + (first ? tthRand() * 24 - 12 : tthRand() * 70 - 35), r, amp);
        if (first) gate.rim[d < 0 ? 0 : 1] = o;
        edge = cx + d * (r + amp + 12 + tthRand() * 34);
      }
      ph.obs.push(o);
      gate.top = Math.min(gate.top, o.y - o.r - 4); gate.bot = Math.max(gate.bot, o.y + o.r + 4);
      first = false;
    }
  }
  ph.gates.push(gate);
}
function tthMoonBuild(ph) {
  const K = TTHMOON, S = K.stretch, R = tthRand;
  ph.obs = []; ph.gates = []; ph.beacons = []; ph.wall = [[], []];
  let y = K.startY + S[0].lead, gx = W / 2;
  const width = (s, i) => tthMoonLerp(S[s].w[0], S[s].w[1], i / Math.max(1, S[s].rows - 1));
  // 1: high orbit
  for (let i = 0; i < S[0].rows; i++, y += S[0].gap) { gx = tthMoonNextGap(gx, S[0].shift, 230, W - 230); tthMoonRow(ph, 0, i, y, gx, width(0, i)); }
  y += K.beacon.after - S[0].gap;
  ph.beacons.push({ i: 0, x: W / 2, y, got: false, p: 0, misses: 0, gold: false, beam: false });
  // 2: the crater canyon: two wall lines (x as a function of y) with narrow passes
  const mouth = y + 300, wl = ph.wall[0], wr = ph.wall[1];
  let cl = 60 + R() * 50, cr = W - 60 - R() * 50;
  wl.push(-70, mouth, cl, mouth + 130); wr.push(W + 70, mouth, cr, mouth + 130);
  y = mouth + 130 + S[1].lead; gx = W / 2;
  for (let i = 0; i < S[1].rows; i++, y += S[1].gap) {
    gx = tthMoonNextGap(gx, S[1].shift, 260, W - 260);
    const w = width(1, i), gate = { s: 1, i, y, x: gx, w, top: y - 95, bot: y + 62, gey: null, nudged: true, rim: [null, null] };
    wl.push(cl + R() * 26, y - 95, gx - w / 2, y - 30, gx - w / 2, y + 35);
    wr.push(cr - R() * 26, y - 95, gx + w / 2, y - 30, gx + w / 2, y + 35);
    cl = 55 + R() * 60; cr = W - 55 - R() * 60;
    wl.push(cl, y + 88); wr.push(cr, y + 88);
    if (S[1].geysers.includes(i)) gate.gey = { dir: R() < 0.5 ? -1 : 1, state: 'off', t: 0, n: 0 };
    ph.gates.push(gate);
  }
  y -= S[1].gap;
  wl.push(cl - 10, y + 190, -70, y + 330); wr.push(cr + 10, y + 190, W + 70, y + 330);
  y += 330 + 200;
  ph.beacons.push({ i: 1, x: W / 2, y, got: false, p: 0, misses: 0, gold: false, beam: false });
  // 3: the boulder field, then the ground and the pad
  y += S[2].lead; gx = W / 2;
  for (let i = 0; i < S[2].rows; i++, y += S[2].gap) { gx = tthMoonNextGap(gx, S[2].shift, 220, W - 220); tthMoonRow(ph, 2, i, y, gx, width(2, i)); }
  ph.ground = y - S[2].gap + K.land.after;
  const px = clamp(gx + (R() < 0.5 ? -1 : 1) * (60 + R() * 110), 330, W - 330), side = px < W / 2 ? 1 : -1;
  ph.pad = { x: px, w: K.land.padW, side };
  ph.thiefX = clamp(px + side * 310, 110, W - 110); ph.flagX = px + side * 165;
  // two big boulders sit on the ground on the far side of the pad
  ph.obs.push(tthMoonRock('boulder', 2, px - side * (K.land.padW / 2 + 120), ph.ground - 14, 62, 0));
  ph.obs.push(tthMoonRock('boulder', 2, px - side * (K.land.padW / 2 + 250), ph.ground - 4, 40, 0));
  ph.camMax = ph.ground + K.groundH - H;
  // ground decoration (craters, pebbles), made once
  ph.deco = [];
  for (let i = 0; i < 16; i++) ph.deco.push({ x: R() * W, y: 14 + R() * (K.groundH - 22), w: 10 + R() * 28, k: R() < 0.6 ? 0 : 1 });
}
// a canyon wall's x at height y (side 0 left, 1 right); off the screen outside the canyon
function tthMoonWallAt(ph, side, y) {
  const a = ph.wall[side], out = side ? W + 70 : -70;
  if (!a.length || y <= a[1] || y >= a[a.length - 1]) return out;
  for (let i = 0; i + 3 < a.length; i += 2) if (y <= a[i + 3]) { const dy = a[i + 3] - a[i + 1]; return dy > 0 ? a[i] + (a[i + 2] - a[i]) * (y - a[i + 1]) / dy : a[i + 2]; }
  return out;
}
// the first gap or pass the lander has not cleared yet (null after the last one of the course)
function tthMoonNextGate(ph) {
  const y = ph.L.y - TTHMOON.r;
  for (const g of ph.gates) if (y < g.bot) return g;
  return null;
}

/* ---------- setup ---------- */
function tthMoonSetup(st, Lv) {
  const K = TTHMOON, ph = st.ph, c = st.thief;
  ph.t = 0; ph.mode = 'fly'; ph.stretch = 0; ph.said = {};
  ph.pilot = Lv.def.first === 1 ? 1 : 0;
  ph.L = { x: W / 2, y: K.startY, vx: 0, vy: 36, tilt: 0, bank: 0, burn: 0, jet: 0, sput: 0, rest: false, dizzy: 0, top: K.startY - 40 };
  ph.F = { ready: K.ready.start, pod: [K.pod.start, K.pod.start], strokeT: 0, spillT: 0 };
  ph.arm = { a: 0.7, grabT: 0 }; ph.pv = { x: 0, y: 0 }; ph.claw = { x: 0, y: 0 }; ph.reachCell = null;
  ph.cells = []; ph.cellT = K.cell.first; ph.cellN = 0; ph.missN = 0; ph.magnet = false; ph.valve = false; ph.spillN = 0;
  ph.soft = false; ph.guide = false; ph.guideT = 0; ph.bumpN = 0; ph.geyN = 0; ph.sleepy = false; ph.dryT = 0; ph.dryN = 0;
  ph.nudgeT = K.nudge.first; ph.nudge = null; ph.sayT = 9; ph.sayN = 1; ph.intro = 0;
  ph.dock = null; ph.down = null; ph.land = { tries: 0, gold: 0 }; ph.sT0 = 0;
  ph.flag = { state: 'held', x: 0, y: 0, x0: 0, y0: 0, u: 0, rot: 0, plant: 0, hold: [false, false] }; ph.cflag = null; ph.pt = 0;
  ph.thiefSide = 1; ph.tv = 0; ph.hopT = [0.2, 0.7];
  tthMoonBuild(ph);
  st.cam = { x: 0, y: clamp(ph.L.y - K.camY, 0, ph.camMax) };
  Object.assign(c, { x: W - 150, y: st.cam.y + K.thief.sy, s: K.thief.s, face: -1, pose: 'idle', mood: 'smug', baseMood: 'smug', jet: true, item: st.era.loot, claw: 0.3, hidden: false, alpha: 1, flame: 1 });
  Object.assign(tthStats(st), { t: [], cells: 0, missed: 0, pumps: 0, spills: 0, tries: 0, fuel: 0, close: 0, gold: [] });
  tthMoonArm(ph);
  tthMoonSeats(st, true);
}
// the arm's pivot (on the roof) and its claw, in world coords
function tthMoonArm(ph) {
  const K = TTHMOON, L = ph.L, A = ph.arm, ct = Math.cos(L.tilt), sn = Math.sin(L.tilt);
  ph.pv.x = L.x - K.arm.pivotY * sn; ph.pv.y = L.y + K.arm.pivotY * ct;
  ph.claw.x = ph.pv.x + Math.sin(A.a) * K.arm.len; ph.claw.y = ph.pv.y - Math.cos(A.a) * K.arm.len;
}
// Pip and Bo sit in the two windows: keep p.x / p.y on their seats (tags, hints and bubbles sit over them)
function tthMoonSeats(st, screen) {
  const K = TTHMOON, ph = st.ph, L = ph.L, ct = Math.cos(L.tilt), sn = Math.sin(L.tilt);
  for (const p of G.players) {
    const s = K.seat[p.id], x = L.x + s.x * ct - s.y * sn, y = L.y + s.x * sn + s.y * ct;
    p.x = x - p.w / 2 - (screen ? st.cam.x : 0); p.y = y - p.h - (screen ? st.cam.y : 0);
    p.vx = 0; p.vy = 0; p.alive = true; p.grounded = true; p.stun = 0; p.knockT = 0; p.sx = 1; p.sy = 1; p.face = p.id ? -1 : 1;
  }
}
function tthMoonGold(st, key, text, o) {
  const s = tthStats(st);
  if (!s.gold.includes(key)) s.gold.push(key);
  tthHelp(st, text, o);
}

/* ---------- flying: the pilot's physics ---------- */
// the lander touched something: push it out along the normal (nx, ny); a hard hit is a bump with a bounce
function tthMoonHit(st, nx, ny, pen, kind) {
  const K = TTHMOON, ph = st.ph, L = ph.L;
  L.x += nx * pen; L.y += ny * pen;
  const vn = L.vx * nx + L.vy * ny;
  if (vn >= 0) return;
  L.vx -= vn * nx; L.vy -= vn * ny;
  if (-vn > (ph.soft ? K.softBumpV : K.bumpV)) {
    const b = ph.soft ? K.softBounceV : K.bounceV;
    L.vx = L.vx * 0.6 + nx * b; L.vy = L.vy * 0.6 + ny * b;
    if (tthBump(st, { word: 'Bonk!', x: L.x - nx * K.r, y: L.y - ny * K.r - 16, kind })) {
      L.dizzy = 0.8; Sfx.play('tthMoonBonk');
      if (!reduceMotion) G.shake = Math.max(G.shake, 0.24);
      FX.hit(L.x - nx * K.r, L.y - ny * K.r, { k: 1.2 }); FX.shards(L.x - nx * K.r, L.y - ny * K.r, 10, ['#c9c2b3', '#8d8880', '#ece4d0'], 260);
      if (++ph.bumpN === K.goldBumps && !ph.soft) { ph.soft = true; tthMoonGold(st, 'bumpers', 'Gold bumpers! Slow bumps don\'t count now.'); }
      else if (ph.bumpN % 3 === 1 && tthMoonOnce(ph, 'haha', 9)) tthReact(st, 'happy', ph.bumpN > 1 ? 'Bonk! Ha ha ha!' : 'Mind the rocks! Hee hee!', 1.6);
      if (tthMoonOnce(ph, 'slow', 14)) tthHint(st, ph.pilot, 'Slow down: ' + tthKey(ph.pilot, 'jump') + ' burns!', { cpu: 'Oops! Slowing down.' });
    }
  } else if (ny < -0.5) L.rest = true;
}
function tthMoonCollide(st) {
  const K = TTHMOON, ph = st.ph, L = ph.L, r = K.r;
  for (const o of ph.obs) {
    const dy = L.y - o.y;
    if (dy > 140 || dy < -140) continue;
    const dx = L.x - o.x, d = Math.hypot(dx, dy), min = r + o.r;
    if (d < min && d > 0.01) tthMoonHit(st, dx / d, dy / d, min - d, o.k);
    else if (d < min + 9 && L.vy > K.close && st.teamSafe <= 0 && tthMoonOnce(ph, 'close', 5)) {   // a fast near miss
      tthPop(st, L.x, L.y - 70, 'Close!', '#f2cf6a', 20); Sfx.play('tthMoonClose'); tthStats(st).close = (tthStats(st).close || 0) + 1;
    }
    if (o.k === 'sat') {   // its solar panels: a thick line
      const cx = clamp(L.x, o.x - o.pan, o.x + o.pan), ex = L.x - cx, ey = L.y - o.y, e = Math.hypot(ex, ey);
      if (e < r + 8 && e > 0.01) tthMoonHit(st, ex / e, ey / e, r + 8 - e, 'sat');
    }
  }
  for (let side = 0; side < 2; side++) {
    const a = ph.wall[side];
    if (!a.length || L.y < a[1] - r || L.y > a[a.length - 1] + r) continue;
    for (let i = 0; i + 3 < a.length; i += 2) {
      const x0 = a[i], y0 = a[i + 1], x1 = a[i + 2], y1 = a[i + 3];
      if (y1 < L.y - r - 2 || y0 > L.y + r + 2) continue;
      const ex = x1 - x0, ey = y1 - y0, l2 = ex * ex + ey * ey, u = l2 ? clamp(((L.x - x0) * ex + (L.y - y0) * ey) / l2, 0, 1) : 0;
      const dx = L.x - (x0 + ex * u), dy = L.y - (y0 + ey * u), d = Math.hypot(dx, dy);
      if (d < r && d > 0.01) tthMoonHit(st, dx / d, dy / d, r - d, 'wall');
    }
    // never inside the rock itself
    const wx = tthMoonWallAt(ph, side, L.y);
    if (side ? L.x > wx - 8 : L.x < wx + 8) { L.x = wx + (side ? -r : r); L.vx = 0; }
  }
}
// gold help for a pair that has been in one stretch for very long: a guide beam draws the lander over to the next gap
// (the ring, the pad), the engine brakes but hardly climbs any more, and off a rock it hops by itself
function tthMoonGuide(st, dt) {
  const K = TTHMOON, ph = st.ph, L = ph.L, g = tthMoonNextGate(ph), b = ph.beacons[ph.stretch];
  const tx = g && g.s === ph.stretch ? g.x : b && !b.got ? b.x : ph.stretch === 2 ? ph.pad.x : L.x, d = tx - L.x;
  if (Math.abs(d) > 18) L.vx = clamp(L.vx + Math.sign(d) * K.guide.pull * dt, -K.maxVx, K.maxVx);
  ph.guideT = L.rest ? ph.guideT + dt : 0;
  if (ph.guideT > 0.7 && Math.abs(d) > 30) { ph.guideT = 0; L.rest = false; L.vy = -K.guide.hop; L.vx = Math.sign(d) * 80; Sfx.play('tthMoonJet'); }
}
function tthMoonFly(st, dt) {
  const K = TTHMOON, ph = st.ph, L = ph.L, F = ph.F, idle = !!st.idle;
  const pilot = G.players[ph.pilot], eng = G.players[1 - ph.pilot];
  const lf = !idle && pilot.input.left, rt = !idle && pilot.input.right, up = !idle && (tthUp(pilot) || pilot.input.act);
  pilot.pendingAct = false; pilot.pendingJump = false; eng.pendingJump = false;
  // the main engine burns from the ready tank
  let burn = false;
  if (up && F.ready > 0) { burn = true; F.ready = Math.max(0, F.ready - dt); L.sput = 0; }
  else if (up) {
    if ((L.sput -= dt) <= 0) {
      L.sput = 0.28; Sfx.play('tthMoonSputter'); puff(L.x, L.y + K.foot, 2, 'rgba(120,114,110,0.8)');
      if (tthMoonOnce(ph, 'pump', 5)) {
        if (tthMoonPods(ph) > 0.05) tthHint(st, eng.id, 'Pump! Tap ' + tthKey(eng.id, 'act'), { cpu: 'Pumping!' });
        else tthHint(st, eng.id, 'Empty! Grab a fuel cell', { cpu: 'We need a fuel cell!' });
      }
    }
  }
  if (burn && (G.tickN % 12) === 0) Sfx.play('tthMoonBurn');
  if (burn && (G.tickN % 5) === 0) puff(L.x + (tthRand() - 0.5) * 10, L.y + K.foot + 14, 1, 'rgba(238,154,62,0.8)');
  L.burn = approach(L.burn, burn ? 1 : 0, dt * 9);
  if ((lf || rt) && L.jet === 0) Sfx.play('tthMoonJet');
  L.jet = lf ? -1 : rt ? 1 : 0;
  // a lopsided lander tilts, and a tilted engine pushes sideways
  const lean = tthMoonLean(ph), tiltT = Math.sign(lean) * Math.max(0, Math.abs(lean) - K.pod.dead) * K.pod.tilt;
  L.tilt += (tiltT - L.tilt) * Math.min(1, 2.5 * dt);
  L.bank += (L.jet * 0.05 - L.bank) * Math.min(1, 8 * dt);
  if (Math.abs(lean) >= 1.5 && tthMoonOnce(ph, 'lean', 16)) tthHint(st, eng.id, 'Lopsided! Grab on the ' + (lean > 0 ? 'left' : 'right') + ' next', { cpu: 'We lean! Fuel on the ' + (lean > 0 ? 'left' : 'right') + ', please.' });
  if (idle) { L.vx *= Math.exp(-3 * dt); L.vy -= L.vy * Math.min(1, 3 * dt); }   // nobody plays: the autopilot holds still
  else {
    L.vx += ((rt ? 1 : 0) - (lf ? 1 : 0)) * K.side * dt + (burn ? K.thrust * Math.sin(L.tilt) * dt : 0);
    if (!lf && !rt) L.vx *= Math.exp(-K.drag * dt);
    L.vx = clamp(L.vx, -K.maxVx, K.maxVx);
    L.vy = clamp(L.vy + (K.g - (burn ? K.thrust * Math.cos(L.tilt) : 0)) * dt, ph.guide ? -K.guide.maxRise : -K.maxRise, K.maxFall);
    if (ph.guide) tthMoonGuide(st, dt);
  }
  L.x += L.vx * dt; L.y += L.vy * dt;
  if (L.x < K.xMin) { L.x = K.xMin; L.vx = Math.max(0, L.vx); }
  if (L.x > K.xMax) { L.x = K.xMax; L.vx = Math.min(0, L.vx); }
  if (L.y < L.top) { L.y = L.top; L.vy = Math.max(0, L.vy); }
  L.rest = false;
  tthMoonCollide(st);
  if (L.rest && !lf && !rt && !burn) { L.vx = 0; L.vy = Math.min(0, L.vy); }   // resting on top of something: it stays put
  if (L.dizzy > 0) L.dizzy -= dt;
  if (!ph.guide && !idle && ph.t - ph.sT0 > K.guide.t) { ph.guide = true; tthMoonGold(st, 'guide', 'Gold guide beam! It draws the lander to the next gap.', { id: ph.pilot, hint: 'Let her sink. ' + tthKey(ph.pilot, 'jump') + ' only slows her down' }); }
  tthMoonArm(ph);
  tthMoonEngineer(st, dt, eng, idle);
  tthMoonCells(st, dt);
  tthMoonHazards(st, dt);
  if (ph.mode === 'fly') tthMoonBeacon(st, dt);
  if (ph.mode === 'fly') tthMoonLanding(st);
  tthMoonTalk(st, dt);
}

/* ---------- flying: the engineer (the pump, the arm, the fuel cells) ---------- */
function tthMoonCanStow(ph, c) { return c.gold || tthMoonPods(ph) <= 2 * TTHMOON.pod.cap - 0.6; }
function tthMoonEngineer(st, dt, eng, idle) {
  const K = TTHMOON, ph = st.ph, F = ph.F, A = ph.arm, L = ph.L;
  if (!idle) {
    A.a = clamp(A.a + ((eng.input.right ? 1 : 0) - (eng.input.left ? 1 : 0)) * K.arm.swing * dt, -K.arm.max, K.arm.max);
    tthMoonArm(ph);
  }
  if (A.grabT > 0) A.grabT -= dt;
  if (F.strokeT > 0) F.strokeT -= dt;
  if (F.spillT > 0) F.spillT -= dt;
  // the fuel cell at the claw, if any
  const reach = ph.magnet ? K.arm.goldReach : K.arm.reach;
  let best = null, bd = reach;
  for (const c of ph.cells) { if (c.u < 1 || c.got) continue; const d = Math.hypot(c.x - ph.claw.x, c.y - ph.claw.y); if (d < bd) { bd = d; best = c; } }
  ph.reachCell = best;
  if (best && tthMoonCanStow(ph, best) && tthMoonOnce(ph, 'grab', 9)) tthHint(st, eng.id, 'Grab it: ' + tthKey(eng.id, 'act') + '!', { cpu: 'Got one!', life: 1.6 });
  if (!eng.pendingAct) return;
  eng.pendingAct = false;
  if (idle) return;
  const s = tthStats(st);
  if (best && tthMoonCanStow(ph, best)) {   // grab: into the pod on the arm's side
    best.got = true; A.grabT = 0.4; s.cells++;
    if (best.gold) { F.pod[0] = Math.min(K.pod.cap, F.pod[0] + K.cell.fuel); F.pod[1] = Math.min(K.pod.cap, F.pod[1] + K.cell.fuel); }
    else { let k = A.a < 0 ? 0 : 1; if (F.pod[k] > K.pod.cap - 0.6) k = 1 - k; F.pod[k] = Math.min(K.pod.cap, F.pod[k] + K.cell.fuel); }
    tthPop(st, best.x, best.y - 16, '+' + (best.gold ? 2 * K.cell.fuel : K.cell.fuel) + ' s', best.gold ? '#f2cf6a' : '#d8e0a0', 20);
    burst(best.x, best.y, best.gold ? '#e2ae48' : '#a9b46a', 8); FX.ring(best.x, best.y, 70, best.gold ? '#e2ae48' : '#c8cf86', 5, 0.35); Sfx.play('tthMoonGrab', eng.id); rumble(eng.id, 0.3, 0.4, 100);
    ph.dryT = 0;
    return;
  }
  if (best && tthMoonOnce(ph, 'full', 5)) tthPop(st, best.x, best.y - 16, 'Tanks full!', '#f6ecd2', 18);
  if (F.strokeT > 0) return;   // one stroke at a time: mashing gains nothing
  F.strokeT = K.ready.strokeT; s.pumps++;
  const pods = tthMoonPods(ph), room = K.ready.cap - F.ready;
  if (pods <= 0.01) { Sfx.play('tthMoonClunk'); if (tthMoonOnce(ph, 'empty', 6)) tthHint(st, eng.id, 'Tanks empty! Grab a fuel cell', { cpu: 'We need a fuel cell!' }); return; }
  const take = amt => { for (let n = 0; n < 2 && amt > 0.001; n++) { const k = F.pod[1] > F.pod[0] ? 1 : 0, a = Math.min(amt, F.pod[k]); F.pod[k] -= a; amt -= a; } };
  if (room < K.ready.full) {
    if (ph.valve) { Sfx.play('tthMoonClunk'); return; }
    take(K.ready.spill); s.spills++; F.spillT = 0.5; Sfx.play('tthMoonSpill');
    tthPop(st, L.x, L.y - 80, 'Spill!', '#f0b060', 20);
    for (const d of [-1, 1]) puff(L.x + d * 52, L.y + 26, 3, 'rgba(163,173,88,0.9)');
    if (++ph.spillN >= K.ready.goldSpills) { ph.valve = true; tthMoonGold(st, 'valve', 'Gold safety valve! No more spills.'); }
    else if (tthMoonOnce(ph, 'spill', 8)) tthHint(st, eng.id, 'Full! Pump when the tube is low', { cpu: 'Oops, spilled a bit!' });
    return;
  }
  const amt = Math.min(K.ready.stroke, pods, room);
  take(amt); F.ready += amt; Sfx.play('tthMoonPump', eng.id);
}
// where the lander's way down runs at height y: straight lines from the lander through the gaps still ahead
function tthMoonPathX(ph, y) {
  const L = ph.L;
  let x0 = L.x, y0 = L.y;
  for (const g of ph.gates) {
    if (g.y <= L.y) continue;
    if (y <= g.y) return x0 + (g.x - x0) * clamp((y - y0) / Math.max(1, g.y - y0), 0, 1);
    x0 = g.x; y0 = g.y;
  }
  return x0;
}
// where a new fuel cell may float: ahead of the lander, a little beside its way down (so a small detour brings the arm
// to it), clear of rocks, walls, beacons and the ground
function tthMoonCellSpot(st) {
  const K = TTHMOON, ph = st.ph, L = ph.L, R = tthRand;
  let y = st.cam.y + H - 50 - R() * 70;
  for (const g of ph.gates) if (y > g.top - 40 && y < g.bot + 40) { y = g.bot + 46; break; }
  for (const b of ph.beacons) if (!b.got && y > b.y - 300 && y < b.y + K.beacon.gate + 30) return null;
  if (y > ph.ground - 330) return null;
  const wl = tthMoonWallAt(ph, 0, y), wr = tthMoonWallAt(ph, 1, y), lo = Math.max(72, wl + 56), hi = Math.min(W - 72, wr - 56);
  if (hi - lo < 200) return null;
  // mostly on the side of the lighter pod, so a grab levels the lander
  const lean = tthMoonLean(ph);
  let side = R() < 0.5 ? -1 : 1;
  if (Math.abs(lean) > 0.4 && R() < 0.75) side = lean > 0 ? -1 : 1;
  const px = tthMoonPathX(ph, y), off = K.cell.off[0] + R() * (K.cell.off[1] - K.cell.off[0]);
  let x = px + side * off;
  if (x < lo || x > hi) x = px - side * off;
  x = clamp(x, lo, hi);
  if (Math.abs(x - px) < 70 || Math.abs(x - L.x) < 60) return null;
  for (const o of ph.obs) if (Math.abs(o.y - y) < o.r + 40 && Math.abs(o.hx - x) < (o.pan || o.r) + 44) return null;
  return { x, y };
}
function tthMoonCells(st, dt) {
  const K = TTHMOON, ph = st.ph, L = ph.L, c = st.thief, s = tthStats(st);
  // the Thief fumbles a spare cell now and then (not in calm moments)
  if (!tthCalm(st) && (ph.cellT -= dt) <= 0) {
    const live = ph.cells.filter(q => !q.got && !q.gold).length, spot = live < K.cell.max ? tthMoonCellSpot(st) : null;
    if (!spot) ph.cellT = 0.5;
    else {
      const from = tthThiefPts(c).claw;
      ph.cells.push({ x: spot.x, y: spot.y, tx: spot.x, ty: spot.y, x0: from.x, y0: from.y, u: 0, t: tthRand() * 6, gold: false, got: false, gotT: 0 });
      ph.cellT = K.cell.every * (0.85 + tthRand() * 0.3); ph.cellN++;
      Sfx.play('tthMoonToss');
      if (ph.cellN === 1) {
        tthReact(st, 'shocked', 'Oops! My spare fuel cells!', 2.2);
        tthNews(st, 'Fuel cells! Fly close and catch them with the arm.', false, 4.5);
        tthHint(st, 1 - ph.pilot, 'Aim the arm: ' + tthKey(1 - ph.pilot, 'move') + '. Grab: ' + tthKey(1 - ph.pilot, 'act'), { cpu: 'I\'ll catch it. Fly close!', life: 4.5 });
      } else if (ph.cellN % 4 === 0 && tthMoonOnce(ph, 'butter', 12)) tthSay(st, 'Butterfingers! That one was mine!', 1.8);
    }
  }
  // out of fuel for a while: a gold cell floats over, right beside the arm
  if (tthMoonDry(ph)) ph.dryT += dt; else ph.dryT = 0;
  if (ph.dryT > K.cell.dryT && !tthCalm(st) && !ph.cells.some(q => q.gold && !q.got)) {
    const from = tthThiefPts(c).claw;
    ph.cells.push({ x: from.x, y: from.y, tx: 0, ty: 0, x0: from.x, y0: from.y, u: 0, t: 0, gold: true, got: false, gotT: 0, side: L.x < W / 2 ? 1 : -1 });
    Sfx.play('tthMoonToss');
    if (ph.dryN++ === 0) { tthMoonGold(st, 'cell', 'Out of fuel! Grab the gold fuel cell by the arm.'); tthSay(st, 'Have one of mine. I want a RACE, not a wreck!', 2.6); }
    else tthNews(st, 'Out of fuel! Grab the gold fuel cell.', true, 3);
    tthHint(st, 1 - ph.pilot, 'Swing the arm to the gold cell: ' + tthKey(1 - ph.pilot, 'move'), { cpu: 'Gold fuel! I\'ll grab it.', gold: true, life: 4 });
  }
  let n = 0;
  for (const q of ph.cells) {
    q.t += dt;
    if (q.got) { q.gotT += dt; if (q.gotT < 0.25) ph.cells[n++] = q; continue; }
    if (q.gold) {   // it keeps beside the lander (where the arm reaches it sideways and up)
      const wl = tthMoonWallAt(ph, 0, L.y), wr = tthMoonWallAt(ph, 1, L.y);
      if (q.side > 0 && L.x + 96 > Math.min(W - 30, wr - 30)) q.side = -1; else if (q.side < 0 && L.x - 96 < Math.max(30, wl + 30)) q.side = 1;
      q.tx = L.x + q.side * 80; q.ty = L.y - 84;
    }
    if (q.u < 1) {   // tossed over in an arc
      q.u = Math.min(1, q.u + dt / K.cell.flyT);
      const e = q.u * q.u * (3 - 2 * q.u);
      q.x = q.x0 + (q.tx - q.x0) * e; q.y = q.y0 + (q.ty - q.y0) * e - Math.sin(q.u * Math.PI) * 60;
    } else if (q.gold) { q.x += (q.tx - q.x) * Math.min(1, 7 * dt); q.y += (q.ty - q.y) * Math.min(1, 7 * dt); }
    else if (q.y < st.cam.y - 40) {   // it floated off the top: missed
      s.missed++;
      if (tthMoonFuel(ph) < K.cell.missFuel) {   // (it only matters when the tanks are low)
        if (++ph.missN === K.cell.goldMiss && !ph.magnet) { ph.magnet = true; tthMoonGold(st, 'magnet', 'Gold magnet claw! The arm grabs from farther away.'); }
        else if (tthMoonFuel(ph) < 4 && tthMoonOnce(ph, 'near', 10)) tthHint(st, ph.pilot, 'Fly close to the fuel cells!', { cpu: 'I\'ll fly closer to the fuel.' });
      }
      continue;
    }
    ph.cells[n++] = q;
  }
  ph.cells.length = n;
}
const tthMoonDry = ph => ph.F.ready < 0.2 && tthMoonPods(ph) < 0.3;

/* ---------- flying: geysers, the Thief's nudges, wobbling rocks ---------- */
function tthMoonHazards(st, dt) {
  const K = TTHMOON, ph = st.ph, L = ph.L, calm = tthCalm(st), t = ph.t;
  // rocks bob about their place (the rim rocks of a gap keep still unless nudged)
  for (const o of ph.obs) {
    if (o.amp) o.x = o.hx + Math.sin(t * o.sp + o.ph) * o.amp;
    if (o.vr) o.rot += o.vr * dt;
    if (o.flash > 0) o.flash -= dt;
  }
  // dust geysers across some canyon passes: rest, warn (the telegraph), blow
  for (const g of ph.gates) {
    const q = g.gey;
    if (!q) continue;
    const near = L.y > g.y - K.gey.range && L.y < g.y + 160;
    if (q.state === 'off') { if (near && !calm) { q.state = 'rest'; q.t = K.gey.firstRest; } continue; }
    if (!near && q.state === 'rest') { q.state = 'off'; continue; }
    if (calm && q.state === 'rest') continue;
    q.t -= dt;
    if (q.state === 'rest' && q.t <= 0) { q.state = 'warn'; q.t = K.gey.warn; Sfx.play('tthMoonRumble'); if (q.n++ === 0 && tthMoonOnce(ph, 'gey', 30)) { tthNews(st, 'A dust geyser! Hover, then drop through while it rests.', false, 4); tthHint(st, ph.pilot, 'Wait above: hold ' + tthKey(ph.pilot, 'jump'), { cpu: 'I\'ll wait for the dust.' }); } }
    else if (q.state === 'warn' && q.t <= 0) { q.state = 'blow'; q.t = K.gey.blow; Sfx.play('tthMoonWhoosh'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.12); }
    else if (q.state === 'blow' && q.t <= 0) { q.state = 'rest'; q.t = ph.sleepy ? K.gey.sleepy : K.gey.rest; }
    if (q.state === 'blow' && Math.abs(L.y - g.y) < K.r + K.gey.h / 2 - 8 && Math.abs(L.x - g.x) < g.w / 2 + 10 && st.teamSafe <= 0) {
      L.vy = -K.gey.upV; L.vx = q.dir * K.gey.sideV; L.dizzy = 0.8;
      if (tthBump(st, { word: 'Whoosh!', x: L.x, y: L.y - 60, kind: 'geyser', safe: 2 })) {
        if (!reduceMotion) G.shake = Math.max(G.shake, 0.3);
        if (++ph.geyN === K.gey.gold && !ph.sleepy) { ph.sleepy = true; tthMoonGold(st, 'geyser', 'Sleepy geysers! They rest longer now.'); }
        else tthHint(st, ph.pilot, 'Wait for the dust to stop!', { cpu: 'Whoa! I\'ll wait next time.' });
      }
    }
  }
  // the Thief nudges a rock into the next gap: he points, it blinks "!" (0.9 s), then it slides
  const S = K.stretch[ph.stretch];
  if (ph.nudge) {
    const n = ph.nudge, o = n.o;
    n.t += dt;
    if (n.t < K.nudge.warn) o.flash = 0.2;
    else {
      if (!n.go) { n.go = true; Sfx.play('tthMoonNudge'); st.thief.pose = 'laugh'; }
      const u = Math.min(1, (n.t - K.nudge.warn) / K.nudge.move), e = u * u * (3 - 2 * u), x = n.x0 + n.dx * e;
      n.g.x += (x - o.hx) / 2; n.g.w -= Math.abs(x - o.hx); o.hx = o.x = x;
      if (u >= 1) { ph.nudge = null; st.thief.pose = 'idle'; }
    }
  } else if (S.nudgeEvery && !calm && (ph.nudgeT -= dt) <= 0) {
    ph.nudgeT = 0.6;
    for (const g of ph.gates) {
      if (g.s !== ph.stretch || g.nudged || g.i % S.nudgeEvery !== S.nudgeEvery - 1) continue;
      const sy = g.y - st.cam.y;
      if (sy < 380 || sy > H - 20) continue;
      const side = tthRand() < 0.5 ? 0 : 1, o = g.rim[side] || g.rim[1 - side];
      if (!o) continue;
      g.nudged = true;
      ph.nudge = { g, o, t: 0, x0: o.hx, dx: (o.hx < g.x ? 1 : -1) * K.nudge.dx[ph.stretch], go: false };
      ph.nudgeT = K.nudge.every[ph.stretch];
      st.thief.pose = 'point'; Sfx.play('tthMoonWarn');
      tthSay(st, ['Oops! Did I bump that rock?', 'Mind the gap! Hee hee!', 'A little push... whoops!'][Math.floor(tthRand() * 3)], 1.9);
      break;
    }
  }
}

/* ---------- the hover beacons (checkpoints) and the landing ---------- */
function tthMoonBeacon(st, dt) {
  const K = TTHMOON, ph = st.ph, L = ph.L, b = ph.beacons[ph.stretch], B = K.beacon;
  if (!b || b.got) return;
  const zx = b.gold ? B.goldX : B.zoneX, zy = b.gold ? B.goldY : B.zoneY, vmax = b.gold ? B.goldV : B.v;
  // the gold tractor beam (after 4 misses) holds the lander over the ring: now the ring fills while the engine burns
  if (b.beam && Math.abs(L.x - b.x) < zx + 30 && L.y > b.y - B.beamBack - 40 && L.y < b.y + B.gate) {
    L.vy = clamp(L.vy, -B.beamUp, Math.min(B.beamV, Math.max(0, b.y - 8 - L.y) * 3));   // (it sinks to the ring and floats there)
    if (L.y > b.y - 8) L.y += (b.y - 8 - L.y) * Math.min(1, 1.5 * dt);
    L.vx *= Math.exp(-2.5 * dt); L.x += (b.x - L.x) * Math.min(1, 0.8 * dt);
  }
  const inZone = Math.abs(L.x - b.x) < zx && Math.abs(L.y - b.y) < zy, sp = Math.hypot(L.vx, L.vy);
  if (L.y > b.y - 330 && tthMoonOnce(ph, 'beacon' + b.i, 999)) {
    tthNews(st, 'A hover beacon! Fly through the ring slowly.', false, 3.6);
    tthHint(st, ph.pilot, 'Slow down in the ring: ' + tthKey(ph.pilot, 'jump'), { cpu: 'I\'ll hover in the ring.' });
  }
  if (inZone && sp < vmax && !st.idle && (!b.beam || L.burn > 0.5)) { if (b.p === 0) Sfx.play('tthTick'); b.p += dt / B.holdT; }
  else if (b.beam && inZone) { if (tthMoonOnce(ph, 'beam', 3.5)) tthHint(st, ph.pilot, 'Hold ' + tthKey(ph.pilot, 'jump') + ' in the gold beam!', { cpu: 'Burning in the beam!', gold: true }); if (ph.F.ready <= 0 && tthMoonOnce(ph, 'beamPump', 3.5)) tthHint(st, 1 - ph.pilot, 'Pump! The engine needs fuel', { cpu: 'Pumping!' }); }
  else b.p = Math.max(0, b.p - dt * 1.6);
  if (b.p >= 1) { tthMoonDockStart(st, b); return; }
  if (L.y > b.y + B.gate) {   // fell past it: back above the ring
    b.misses++;
    if (b.misses >= B.beam) b.beam = true;
    L.y = b.y - (b.beam ? B.beamBack : B.back); L.x = b.x; L.vx = 0; L.vy = 0; b.p = 0; L.dizzy = 0.8;
    tthBump(st, { word: 'Too fast!', x: L.x, y: L.y - 70, kind: 'beacon' });
    Sfx.play('tthMoonBounce');
    if (b.misses === B.beam) tthMoonGold(st, 'beam', 'Gold tractor beam! Hold burn in the beam to dock.', { id: ph.pilot, hint: tthMoonSolo(ph.pilot) ? null : 'Hold ' + tthKey(ph.pilot, 'jump') + ' in the gold beam!' });
    else if (b.misses === B.gold && !b.gold) { b.gold = true; tthMoonGold(st, 'beacon', 'Gold beam! The beacon catches you more easily.', { id: ph.pilot, hint: tthMoonSolo(ph.pilot) ? null : 'Burn with ' + tthKey(ph.pilot, 'jump') + ' before the ring!' }); }
    else tthHint(st, ph.pilot, 'Burn before the ring: hold ' + tthKey(ph.pilot, 'jump'), { cpu: 'Too fast! I\'ll burn sooner.' });
    if (tthMoonFuel(ph) < 1.5) tthHint(st, 1 - ph.pilot, 'Pump! The engine needs fuel', { cpu: 'I need fuel cells!' });
  }
}
function tthMoonDockStart(st, b) {
  const K = TTHMOON, ph = st.ph, F = ph.F, s = tthStats(st);
  b.got = true; ph.mode = 'dock'; ph.dock = { b, t: 0, x0: ph.L.x, y0: ph.L.y, said: false };
  s.t[ph.stretch] = Math.round((ph.t - ph.sT0) * 10) / 10; ph.sT0 = ph.t;
  F.pod[0] = Math.max(F.pod[0], K.pod.beacon); F.pod[1] = Math.max(F.pod[1], K.pod.beacon);
  ph.L.vx = 0; ph.L.vy = 0; ph.nudge = null;
  tthNews(st, 'Beacon ' + (b.i + 1) + ' of 2: checkpoint! The tanks are topped up.', false, 3);
  tthReact(st, 'shocked', b.i ? 'Still there?! The Moon is MINE!' : 'Docking? I\'m not waiting! ...Much.', 2.2);
  Sfx.play('tthMoonDock'); confetti(b.x - 60, b.y); confetti(b.x + 60, b.y); FX.ring(b.x, b.y, 200, '#d8d2c2', 6, 0.5);
}
function tthMoonDockStep(st, dt) {
  const K = TTHMOON, ph = st.ph, L = ph.L, d = ph.dock, b = d.b;
  d.t += dt;
  for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; }
  const e = Math.min(1, d.t / 0.6), k = e * e * (3 - 2 * e);
  L.x = d.x0 + (b.x - d.x0) * k; L.y = d.y0 + (b.y - d.y0) * k + Math.sin(d.t * 3) * 2 * k;
  L.burn = approach(L.burn, 0.25, dt * 4); L.jet = 0; L.tilt *= 1 - Math.min(1, 3 * dt); L.bank = 0;
  ph.F.strokeT = 0; tthMoonArm(ph);
  if (!d.said && d.t >= 0.8) {
    d.said = true;
    tthNext(st);
  }
  if (d.t >= K.beacon.dockT) {
    ph.mode = 'fly'; ph.dock = null; ph.stretch++; L.top = b.y - 70; L.vy = 24;
    ph.bumpN = 0; ph.cellT = 1.6; ph.nudgeT = 5;
    tthNews(st, ph.stretch === 1 ? 'The crater canyon: narrow passes ahead!' : 'A meteor struck here, and the Thief stopped the clock on it: the boulders hang in the air!', false, 5);
    tthSay(st, ph.stretch === 1 ? 'Into the canyon! Mind the dust!' : 'I can see the landing spot. MY spot!', 2.2);
  }
}
function tthMoonLanding(st) {
  const K = TTHMOON, ph = st.ph, L = ph.L, D = K.land, pad = ph.pad, s = tthStats(st);
  if (ph.stretch === 2 && L.y > ph.ground - 520 && tthMoonOnce(ph, 'pad', 999)) {
    tthNews(st, 'Land between the orange flags, slowly and level!', false, 4);
    tthHint(st, ph.pilot, 'Land softly between the flags: ' + tthKey(ph.pilot, 'jump') + ' burns', { cpu: 'Landing... gently!' });
    st.thief.pose = 'grab'; tthSay(st, 'My flag... goes... in... first! Nnngh!', 2.6);
  }
  if (L.y + K.foot < ph.ground) return;
  L.y = ph.ground - K.foot;
  const g = ph.land.gold, vmax = g >= 2 ? D.gold2V : g ? D.goldV : D.v, lean = tthMoonLean(ph);
  const onPad = Math.abs(L.x - pad.x) <= pad.w / 2 - 26, fast = L.vy > vmax || (g < 2 && Math.abs(L.vx) > D.vx * (g ? 1.5 : 1)), lop = Math.abs(lean) > D.lean && g < 2;
  if (onPad && !fast && !lop) { tthMoonTouchdown(st); return; }
  const word = fast ? 'Too fast!' : !onPad ? 'Outside the flags!' : 'Lopsided!';
  L.vy = -(g >= 2 ? D.gold2Bounce : g ? Math.min(D.goldBounce, D.hop) : fast || lop ? D.bounce : D.hop); L.vx *= 0.5; L.dizzy = 0.8;
  puff(L.x - 40, ph.ground, 6, 'rgba(196,188,172,0.85)'); puff(L.x + 40, ph.ground, 6, 'rgba(196,188,172,0.85)');
  Sfx.play('tthMoonBounce');
  if (!tthBump(st, { word, x: L.x, y: L.y - 70, kind: 'landing', safe: 1 })) return;
  ph.land.tries++; s.tries = ph.land.tries;
  if (ph.land.tries === D.gold) { ph.land.gold = 1; pad.w = D.goldW; tthMoonGold(st, 'pad', 'A wider landing place! A little faster is fine now.'); }
  else if (ph.land.tries === D.gold2) { ph.land.gold = 2; tthMoonGold(st, 'pad2', 'Gold landing legs! They take a much harder bump.'); }
  if (fast) tthHint(st, ph.pilot, 'Slower! Burn just before the ground: ' + tthKey(ph.pilot, 'jump'), { cpu: 'Too fast! Once more, slower.' });
  else if (!onPad) tthHint(st, ph.pilot, 'Steer between the flags: ' + tthKey(ph.pilot, 'move'), { cpu: 'Missed! Back between the flags.' });
  else tthHint(st, 1 - ph.pilot, 'Lopsided! Pump from the heavy tank', { cpu: 'Levelling the tanks!' });
  if (tthMoonOnce(ph, 'ha2', 6)) tthReact(st, 'happy', 'Boing! Ha ha! Too slow!', 1.6);
}
// the Eagle has landed: the thump bounces the Thief, he drops the Moon flag, Pip and Bo hop out
function tthMoonTouchdown(st) {
  const ph = st.ph, L = ph.L, s = tthStats(st), c = st.thief;
  ph.mode = 'down'; ph.down = { t: 0, trip: false, vy: 0 };
  L.vx = 0; L.vy = 0; L.burn = 0; L.jet = 0; ph.cells.length = 0; ph.nudge = null;
  s.fuel = Math.round(tthMoonFuel(ph) * 10) / 10; s.t[2] = Math.round((ph.t - ph.sT0) * 10) / 10;
  for (const d of [-1, 1]) FX.dust(L.x + d * 30, ph.ground, d, 14);
  FX.ring(L.x, ph.ground - 6, 170, '#e8dfc8', 6, 0.5); FX.hit(L.x, ph.ground - 4, { k: 1.4, col: '#ffe8c0' });
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.3);
  Sfx.play('tthMoonLand'); for (const p of G.players) rumble(p.id, 0.5, 0.6, 220);
  const f = Math.round(s.fuel);
  tthNews(st, 'The Eagle has landed, with ' + f + ' s of fuel left! (The real one: about 25 s.)', true, 5);
  c.pose = 'shock'; c.mood = 'shocked'; c.moodT = 2;
}
function tthMoonAfter(st, dt) {
  const ph = st.ph, d = ph.down, c = st.thief, f = ph.flag;
  d.t += dt;
  if (!d.trip && d.t > 0.4) {
    d.trip = true; d.vy = -150;
    const at = tthThiefPts(c).claw;
    c.item = null; c.pose = 'dizzy'; c.claw = 0.2;
    Object.assign(f, { state: 'fly', x: at.x, y: at.y, x0: at.x, y0: at.y, u: 0 });
    const top = tthThiefP(c, -46, -92);
    ph.cflag = { x: top.x, y: top.y, vx: -c.face * 26, vy: -46, rot: 0 };
    tthSay(st, 'Whoa-oa-oa! Silly low gravity!', 2.6); Sfx.play('tthMoonBoing');
  }
  if (d.trip && !st.cut) {   // his machine bounces, slower and lower each time (the core moves him in the cutscene)
    d.vy += 150 * dt; c.y += d.vy * dt;
    if (c.y > ph.ground - 6) { c.y = ph.ground - 6; if (d.vy > 30) { d.vy = -d.vy * 0.6; Sfx.play('tthMoonBoing'); puff(c.x, ph.ground, 4, 'rgba(206,198,182,0.9)'); } else d.vy = 0; }
    if (d.t > 3.4 && c.pose === 'dizzy' && !st.cut) c.pose = 'sulk';
  }
  if (f.state === 'fly') {
    f.u = Math.min(1, f.u + dt / 1.5);
    const e = f.u;
    f.x = f.x0 + (ph.flagX - f.x0) * e; f.y = f.y0 + (ph.ground - 16 - f.y0) * e * e - Math.sin(e * Math.PI) * 70; f.rot = e * 7.85;
    if (f.u >= 1) { f.state = 'down'; f.x = ph.flagX; f.y = ph.ground - 8; Sfx.play('land'); puff(f.x, ph.ground, 4, 'rgba(206,198,182,0.9)'); }
  }
  const q = ph.cflag;
  if (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * 1.6; if (q.y < st.cam.y - 60) ph.cflag = null; }
}
function tthMoonDownStep(st, dt) {
  const ph = st.ph, L = ph.L;
  for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; }
  tthMoonAfter(st, dt);
  tthMoonSeats(st);
  if (ph.down.t < 1.7) return;
  // out they hop
  ph.mode = 'foot';
  for (const p of G.players) { p.vy = -250; p.vx = (p.id ? 1 : -1) * 55 + ph.pad.side * 35; p.grounded = false; p.sy = 1.2; p.sx = 0.85; }
  Sfx.play('tthMoonHop');
  tthNews(st, 'One small step... Plant the flag together!', false, 4);
  tthShowBadges(st);
  for (const k of [0, 1]) tthHint(st, k, 'Go to the flag, then hold ' + tthKey(k, 'act'), { cpu: 'To the flag!', life: 4 });
}

/* ---------- on foot: moon hops and the flag ---------- */
function tthMoonWalk(ph, p, dt, inp) {
  const K = TTHMOON.walk, dir = inp ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0;
  p.vx = approach(p.vx, dir * K.run, (p.grounded ? K.acc : K.acc * 0.45) * dt);
  if (dir) p.face = dir;
  if (inp && p.grounded && tthUp(p)) { p.vy = -K.jump; p.grounded = false; p.sx = 0.82; p.sy = 1.22; Sfx.play('tthMoonHop', p.id); }
  p.pendingJump = false;
  p.vy += K.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  if (p.y + p.h >= ph.ground) {
    if (!p.grounded && p.vy > 140) { p.sx = 1.22; p.sy = 0.8; puff(p.x + p.w / 2, ph.ground, 4, 'rgba(206,198,182,0.9)'); Sfx.play('land'); }
    p.y = ph.ground - p.h; p.vy = 0; p.grounded = true;
  } else p.grounded = false;
  p.x = clamp(p.x, 30, W - 30 - p.w);
  p.sx += (1 - p.sx) * Math.min(1, 9 * dt); p.sy += (1 - p.sy) * Math.min(1, 9 * dt);
  p.tileGround = p.grounded; p.onPartner = false; p.alive = true;
}
function tthMoonFootStep(st, dt) {
  const K = TTHMOON.walk, ph = st.ph, f = ph.flag, ps = G.players, idle = !!st.idle;
  tthMoonAfter(st, dt);
  for (const p of ps) tthMoonWalk(ph, p, dt, idle ? null : p.input);
  if (ph.mode === 'planted') {   // a happy moment, then the Thief sulks off
    for (const p of ps) { p.pendingAct = false; if (p.grounded && (ph.hopT[p.id] -= dt) <= 0) { ph.hopT[p.id] = 0.5; p.vy = -K.jump * 0.8; p.grounded = false; p.sx = 0.82; p.sy = 1.22; } }
    if ((G.tickN % 10) === 0) confetti(f.x + (tthRand() - 0.5) * 220, ph.ground - 150 - tthRand() * 60);
    if ((ph.pt += dt) >= 1.2) {
      const c = st.thief;
      c.pose = 'sulk';
      tthPhaseDone(st, { say: 'Bah! One giant SULK for me. Keep your flag!', portal: { x: clamp(c.x - ph.pad.side * 20, 110, W - 110), y: ph.ground - 250 } });
    }
    return;
  }
  if (f.state !== 'down') { for (const p of ps) p.pendingAct = false; return; }
  let both = true;
  for (const p of ps) {
    const near = Math.abs(p.x + p.w / 2 - f.x) < K.plantR;
    f.hold[p.id] = near && p.input.act && !idle;
    if (!f.hold[p.id]) both = false;
    p.pendingAct = false;
  }
  if (both) { if (f.plant === 0) Sfx.play('tthTick'); f.plant += dt / K.plantT; }
  else {
    f.plant = Math.max(0, f.plant - dt * 0.9);
    for (const p of ps) {
      const o = ps[1 - p.id];
      if (f.hold[p.id] && !f.hold[o.id] && tthMoonOnce(ph, 'come' + o.id, 4)) tthHint(st, o.id, Math.abs(o.x + o.w / 2 - f.x) < K.plantR ? 'Hold ' + tthKey(o.id, 'act') + ' too!' : 'Come to the flag and hold ' + tthKey(o.id, 'act'), { cpu: 'Coming!' });
      else if (!f.hold[p.id] && Math.abs(p.x + p.w / 2 - f.x) < K.plantR && tthMoonOnce(ph, 'hold' + p.id, 5)) tthHint(st, p.id, 'Hold ' + tthKey(p.id, 'act') + ' together!', { cpu: 'Plant it with me!' });
    }
  }
  if (f.plant >= 1) {
    ph.mode = 'planted'; f.state = 'up'; ph.pt = 0; st.hints = [null, null];
    Sfx.play('tthMoonPlant'); Sfx.play('tthCheer');
    if (!reduceMotion) G.shake = Math.max(G.shake, 0.15);
    for (let k = 0; k < 14; k++) confetti(f.x + (tthRand() - 0.5) * 80, ph.ground - 60);
    tthPop(st, ph.L.x, ph.ground - 150, 'Planted!', '#f2cf6a', 28);
    tthReact(st, 'sad', 'Nooo! That was MY spot!', 1.4);
    for (const p of ps) rumble(p.id, 0.4, 0.6, 200);
  }
}

/* ---------- talk, the Thief, the camera, coasting ---------- */
function tthMoonTalk(st, dt) {
  const ph = st.ph, K = TTHMOON;
  if (ph.intro === 0 && ph.t > 0.3) {
    ph.intro = 1;
    tthNews(st, '20 July 1969: land the Eagle before the Thief plants HIS flag!', false, 5);
    tthSay(st, TTHMOON_LINES[0], 2.6);
  } else if (ph.intro === 1 && ph.t > 1.4) {
    ph.intro = 2;
    tthHint(st, ph.pilot, tthKey(ph.pilot, 'jump') + ' burns to slow down, ' + tthKey(ph.pilot, 'move') + ' steers', { cpu: 'I fly! You pump the fuel.', life: 4.5 });
    tthHint(st, 1 - ph.pilot, 'Pump fuel: tap ' + tthKey(1 - ph.pilot, 'act') + ' when the tube is low', { cpu: 'I pump the fuel! You fly.', life: 4.5 });
  } else if (ph.intro === 2 && ph.stretch === 1 && tthMoonOnce(ph, 'sixth', 999)) ph.sayT = Math.min(ph.sayT, 6);
  if (tthCalm(st) || st.say || ph.nudge) return;
  if ((ph.sayT -= dt) <= 0) {
    ph.sayT = 11 + tthRand() * 4;
    tthSay(st, TTHMOON_LINES[ph.sayN++ % TTHMOON_LINES.length], 2.8);
    if (ph.sayN === 2 && tthMoonOnce(ph, 'g6', 999)) tthNews(st, 'The Moon\'s gravity is one sixth of Earth\'s: everything falls slowly.', false, 4.5);
  }
}
// he keeps a little ahead (below), pinned near the bottom of the screen; at the end he waits beside the pad
function tthMoonThief(st, dt) {
  const K = TTHMOON, ph = st.ph, c = st.thief, L = ph.L;
  if (ph.mode !== 'fly' && ph.mode !== 'dock') { c.face = L.x >= c.x ? 1 : -1; return; }
  const yT = Math.min(st.cam.y + K.thief.sy, ph.ground - 6), end = st.cam.y > ph.camMax - 330;
  let xT;
  if (end) xT = ph.thiefX;
  else {
    const wl = tthMoonWallAt(ph, 0, yT - 40), wr = tthMoonWallAt(ph, 1, yT - 40);
    if (wl > 0 || wr < W) xT = (Math.max(0, wl) + Math.min(W, wr)) / 2;
    else { if (L.x > W / 2 + 120) ph.thiefSide = -1; else if (L.x < W / 2 - 120) ph.thiefSide = 1; xT = ph.thiefSide > 0 ? W - 150 : 150; }
  }
  const vx = clamp(L.x - 421, 0, W - 842);   // he stays inside the picture
  xT = clamp(xT, vx + 100, vx + 742);
  c.x += (xT - c.x) * Math.min(1, 1.5 * dt); c.y += (yT - c.y) * Math.min(1, 7 * dt);
  c.face = L.x >= c.x ? 1 : -1; c.claw = 0.3; c.flame = end ? 0.6 : 1;
}
function tthMoonCam(st, dt, snap) {
  const K = TTHMOON, ph = st.ph, want = clamp(ph.L.y - K.camY, 0, ph.camMax);
  st.cam.x = 0;
  st.cam.y = snap ? want : st.cam.y + (want - st.cam.y) * Math.min(1, 7 * dt);
}
function tthMoonStep(st, dt) {
  const ph = st.ph;
  ph.t += dt;
  if (ph.mode === 'fly') tthMoonFly(st, dt);
  else if (ph.mode === 'dock') tthMoonDockStep(st, dt);
  else if (ph.mode === 'down') tthMoonDownStep(st, dt);
  else tthMoonFootStep(st, dt);
  tthMoonThief(st, dt);
  tthMoonCam(st, dt);
  if (ph.mode === 'fly' || ph.mode === 'dock') tthMoonSeats(st);
}
// the era card and the portal cutscene: the lander hangs still; on foot they land and keep hopping
function tthMoonCoast(st, dt) {
  const ph = st.ph, L = ph.L;
  for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; }
  if (tthMoonRiding(ph)) {
    L.burn = approach(L.burn, ph.mode === 'down' ? 0 : 0.3, dt * 4); L.jet = 0;
    tthMoonArm(ph); tthMoonThief(st, dt); tthMoonCam(st, dt); tthMoonSeats(st);
    return;
  }
  if (ph.down) tthMoonAfter(st, dt);
  for (const p of G.players) {
    tthMoonWalk(ph, p, dt, null);
    if (p.grounded && (ph.hopT[p.id] -= dt) <= 0) { ph.hopT[p.id] = 0.6; p.vy = -TTHMOON.walk.jump * 0.75; p.grounded = false; p.sx = 0.82; p.sy = 1.22; }
    p.face = st.thief.x > p.x ? 1 : -1;
  }
}

/* the pictures of this era are in art-moon.js */

/* ---------- the phase ---------- */
// the top-bar legend while flying: the pilot's keys and the engineer's
function tthMoonLegend(pilot) {
  const fly = k => (k ? '<kbd>←</kbd><kbd>→</kbd> side jets <kbd>↑</kbd> burn' : '<kbd>A</kbd><kbd>D</kbd> side jets <kbd>W</kbd> burn');
  const fuel = k => (k ? '<kbd>←</kbd><kbd>→</kbd> aim the arm' : '<kbd>A</kbd><kbd>D</kbd> aim the arm');
  return { pip: pilot === 0 ? fly(0) : fuel(0), bo: pilot === 1 ? fly(1) : fuel(1), padJump: 'burn (pilot)', padDown: 'left / right: side jets or the arm' };
}
TTH_PHASES.moon = {
  setup(st, Lv) { tthMoonSetup(st, Lv); },
  step(st, dt) { tthMoonStep(st, dt); },
  coast(st, dt) { tthMoonCoast(st, dt); },
  hide(st) { return tthMoonRiding(st.ph); },
  busy: () => true,
  labels(st) { const ph = st.ph; return tthMoonRiding(ph) ? (ph.pilot === 0 ? ['burn', 'pump'] : ['pump', 'burn']) : ['plant', 'plant']; },
  jobKeys(st) { const ph = st.ph; return !tthMoonRiding(ph) ? ['flag', 'flag'] : ph.pilot === 1 ? ['engineer', 'pilot'] : ['pilot', 'engineer']; },
  roles(st) { const ph = st.ph; return tthMoonRiding(ph) ? (ph.pilot === 0 ? ['Fly!', 'Fuel!'] : ['Fuel!', 'Fly!']) : ['Plant!', 'Plant!']; },
  legend(st) {
    const ph = st.ph;
    if (!tthMoonRiding(ph)) return { pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> moon hop', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> moon hop', padJump: 'moon hop', padDown: 'both hold the action at the flag' };
    return tthMoonLegend(ph.pilot);
  },
  hudText(st) { const ph = st.ph; return tthMoonRiding(ph) ? 'Fuel ' + Math.round(tthMoonFuel(ph)) + ' s' : 'Plant the flag!'; },
  progress(st) { const ph = st.ph; return { n: Math.min(3, ph.stretch + (ph.mode === 'fly' || ph.mode === 'dock' ? 0 : 1)), of: 3 }; },
  headLift(st) { return tthMoonRiding(st.ph) ? 34 : 0; },
  backdrop(st) { return tthMoonBackdrop(st); },
  drawBack(st) { tthMoonDrawBack(st); },
  draw(st) { tthMoonDraw(st); },
  drawTop(st) { tthMoonDrawTop(st); },
  hud(st) { tthMoonHud(st); },
};

/* ---------- sounds ---------- */
Sfx.extra.tthMoonBurn = function () { this.tone(70 + Math.random() * 20, 0.12, 'sawtooth', 0.022, 55); };
Sfx.extra.tthMoonJet = function () { this.tone(1700, 0.07, 'sawtooth', 0.01, 900); };
Sfx.extra.tthMoonSputter = function () { this.tone(110, 0.06, 'square', 0.03, 60); this.tone(90, 0.05, 'square', 0.025, 50, 0.09); };
Sfx.extra.tthMoonPump = function (p) { this.tone(260 * p, 0.07, 'triangle', 0.045, 420 * p); this.tone(520 * p, 0.05, 'sine', 0.025, 640 * p, 0.06); };
Sfx.extra.tthMoonClunk = function () { this.tone(150, 0.05, 'square', 0.035, 110); };
Sfx.extra.tthMoonSpill = function () { this.tone(700, 0.2, 'sawtooth', 0.02, 240); this.tone(420, 0.12, 'triangle', 0.03, 200, 0.05); };
Sfx.extra.tthMoonGrab = function (p) { [660, 880, 1320].forEach((f, i) => this.tone(f * p, 0.07, 'triangle', 0.045, null, i * 0.05)); };
Sfx.extra.tthMoonToss = function () { this.tone(500, 0.18, 'sine', 0.025, 900); };
Sfx.extra.tthMoonBonk = function () { this.tone(130, 0.16, 'square', 0.05, 60); this.tone(90, 0.25, 'triangle', 0.05, 45, 0.03); };
Sfx.extra.tthMoonClose = function () { this.tone(900, 0.07, 'triangle', 0.03, 1500); this.tone(1500, 0.09, 'sine', 0.025, 2100, 0.06); };
Sfx.extra.tthMoonBounce = function () { this.tone(180, 0.25, 'sine', 0.06, 420); };
Sfx.extra.tthMoonBoing = function () { this.tone(220, 0.3, 'sine', 0.045, 520); this.tone(330, 0.2, 'triangle', 0.02, 660, 0.05); };
Sfx.extra.tthMoonRumble = function () { for (let k = 0; k < 5; k++) this.tone(60 + Math.random() * 30, 0.16, 'sawtooth', 0.03, 45, k * 0.18); };
Sfx.extra.tthMoonWhoosh = function () { this.tone(300, 0.9, 'sawtooth', 0.03, 90); this.tone(1200, 0.7, 'sawtooth', 0.012, 300, 0.05); };
Sfx.extra.tthMoonWarn = function () { [880, 660, 880].forEach((f, i) => this.tone(f, 0.08, 'square', 0.03, null, i * 0.11)); };
Sfx.extra.tthMoonNudge = function () { this.tone(160, 0.5, 'triangle', 0.04, 110); };
Sfx.extra.tthMoonDock = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.05, null, i * 0.08)); };
Sfx.extra.tthMoonLand = function () { this.tone(90, 0.4, 'triangle', 0.07, 45); [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.045, null, 0.2 + i * 0.09)); };
Sfx.extra.tthMoonHop = function (p) { this.tone(240 * p, 0.22, 'sine', 0.04, 520 * p); };
Sfx.extra.tthMoonPlant = function () { this.tone(200, 0.12, 'square', 0.05, 120); [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.05, null, 0.1 + i * 0.08)); };

/* ---------- the room (this file fills in its own room of the level def) ---------- */
const TTHMOON_ROOM = tthRoom('moon', {
  jobs: {
    pilot: { title: 'Pilot', act: 'burn', legend: '<kbd>A</kbd><kbd>D</kbd> side jets <kbd>W</kbd> burn',
      howTo: ['Burn to slow the fall. Fly close to fuel cells. Land softly between the flags.'] },
    engineer: { title: 'Engineer', act: 'pump', legend: '<kbd>A</kbd><kbd>D</kbd> swing the arm',
      howTo: ['Pump about every 2 s to feed the engine.', 'At a glowing fuel cell, the button grabs it.'] },
    flag: { title: 'Flag crew', act: 'plant', legend: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> moon hop',
      howTo: ['Both hold plant at the flag.'] },
  },
  tip: 'Pilot: steer and burn to slow the fall. Engineer: pump fuel and grab fuel cells. Land softly between the flags!',
  map: TTH_EMPTY_MAP, noTiles: true, cam: { zoom: 1.14, min: 1, look: 0, pad: [0, 0], leash: false, y: 0.31 },
});
// (the card and the legend before the first tick: who flies first comes from the room's `first`)
if (TTHMOON_ROOM) {
  const tthMoonFirst = TTHMOON_ROOM.first === 1 ? 1 : 0;
  TTHMOON_ROOM.act = { label: 'burn', labels: tthMoonFirst ? ['pump', 'burn'] : ['burn', 'pump'] };
  TTHMOON_ROOM.legend = tthMoonLegend(tthMoonFirst);
}
