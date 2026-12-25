/* Pip & Bo - Level 35-1 Moonwick Academy: class 1 'broom' (Broom Flying, spell Zoom). */
'use strict';

/* ===== 35-1 class 1: Broom Flying (WIZ_PHASES.broom) ==========================================================
   Both ride one long, wobbly school broom over the academy grounds, scrolling right. The gentlest class: it teaches
   that two jobs make one machine. The class draws Pip and Bo itself (hide() is true): they sit on the broom.

   THE TWO JOBS (room field `first` is the STEERER; each keeps the job for the whole class)
   - STEERER (front, action word "swat"): hold UP (the jump button, wizUp) to climb, DOWN to dive, nothing held levels
     out. The broom has a little lag and bobs. The action swats with the hat: it knocks away one weather vane or one
     flapping laundry sheet within WIZBROOM.swat.r px ahead (then rests WIZBROOM.swat.rest s).
   - KICKER (back, action word "kick"): each press is one kick that pushes the broom forward and keeps it lively for
     0.9 s. A steady 2 kicks a second flies best. Mashing (WIZBROOM.hotN kicks inside 1 s) makes the bristles smoke:
     "Bristles hot!", no kicks for 1.2 s. With no kicks the broom slows, droops and sets down softly on the grass, a
     roof or the moat; a kick lifts it off again.

   THE COURSE: hand-made, no randomness, three stretches of about 35-40 s, each with its own ground:
     1 The Lawns      hedges to climb over, washing lines to dive under, lantern rings
     2 The Rooftops   chimneys puffing smoke on a rhythm, weather vanes that spin up and lunge ("!" first), a laundry
                      sheet, two bell towers to thread
     3 The Moat Edge  wind gusts with visible streaks, the waterfall pouring off the island's edge to skim under, old
                      bridge pillars
   Rings of floating lanterns mark the way: flying through one gives a speed puff, and every ring passed is the safe
   spot (a mid-class checkpoint about every 5 s). Two landing platforms lie between the stretches (the broom lands by
   itself, a breather, and the kicker's first kick takes off again).

   FAILS. Hitting anything is a "Bonk!": a counted Oops (team), the broom spins once and reappears at the last lantern
   ring (at a height that clears what comes next), with WIZBROOM.graceT s of grace. GOLD HELP after WIZ.goldAfter Oops in one stretch: a gold bristle, the
   broom auto-levels gently toward the next ring for 20 s when the steerer holds nothing (announced, never hidden).
   And nobody stays stuck on one thing: WIZBROOM.towAfter bonks from the same lantern ring and Thimblewick tows the
   broom on to the next ring (a gold tow, announced).

   NEVER ALONE. No kicks means no flight; no steering flies level into the first hedge.
   Stats (st.stats.broom): rings, puffs, swats, hot.   Names: wizBroom* / WIZBROOM* (Sfx.extra.wizBroom*). */
const WIZBROOM = {
  sx: 300,                          // the broom's place on screen (x of its middle)
  grounds: [470, 410, 480],         // each stretch's ground (lawn, roof ridge, moat water)
  padTop: 400, padW: 520,           // the landing platforms
  len: 6800, gap: 800, start: 500,  // a stretch's length, the platform stretch after it, where stretch 1 starts
  ceil: 84,
  box: { x0: -58, x1: 48, top: 46, bot: 8 },   // the broom and riders' hit box around (x, y) (y is the stick)
  kick: { dv: 55, slow: 1.9, live: 0.9, vMax: 265, dragLive: 0.55, dragDead: 120, droop: 70, lift: 130 },
  hotN: 5, hotT: 1.2,
  steer: { up: -155, down: 175, k: 5, droopV: 95, bob: 3 },
  swat: { r: 130, rest: 0.5 },
  ring: { r: 48, puff: 45 },
  graceT: 1.5, spinT: 0.9, goldT: 20,
  towAfter: 4, towPast: 150,        // bonks from one lantern ring before the gold tow (to the next ring; towPast px when there is none)
  smoke: { period: 2.8, on: 1.0, warn: 0.8, h: 110 },
  vane: { near: 430, warn: 1.0, lunge: 1.4, rest: 1.6, r: 66 },
  gust: { acc: 430 },
};
// the course: [kind, offset into the stretch, ...params]
//   ring y | hedge w h | line w bottom | chimney w h phase | vane | sheet y | tower w gapY gapH | gust w dir | fall w bottom
const WIZBROOM_COURSE = [
  [['ring', 300, 330], ['hedge', 700, 60, 90], ['ring', 1000, 300], ['line', 1400, 180, 250], ['hedge', 1800, 60, 120], ['ring', 2100, 290],
    ['line', 2500, 200, 240], ['hedge', 2850, 80, 140], ['ring', 3150, 300], ['hedge', 3500, 60, 100], ['line', 3820, 180, 262], ['ring', 4150, 330],
    ['hedge', 4550, 70, 130], ['line', 4900, 200, 250], ['ring', 5250, 340], ['hedge', 5650, 60, 130], ['hedge', 5950, 60, 95], ['ring', 6300, 310]],
  [['ring', 300, 250], ['chimney', 700, 44, 80, 0], ['ring', 1050, 210], ['vane', 1400], ['chimney', 1800, 44, 100, 1.2], ['tower', 2200, 90, 180, 135],
    ['ring', 2600, 240], ['vane', 3000], ['chimney', 3350, 44, 70, 0.6], ['chimney', 3650, 44, 110, 2.0], ['ring', 4000, 200], ['tower', 4400, 90, 150, 130],
    ['vane', 4800], ['ring', 5200, 250], ['chimney', 5550, 44, 90, 1.5], ['sheet', 5900, 260], ['ring', 6300, 240]],
  [['ring', 300, 300], ['gust', 600, 320, -1], ['hedge', 1050, 70, 120], ['ring', 1350, 320], ['gust', 1650, 320, 1], ['fall', 2050, 140, 330],
    ['ring', 2400, 410], ['hedge', 2750, 70, 150], ['gust', 3100, 320, -1], ['fall', 3500, 140, 340], ['ring', 3850, 410], ['gust', 4150, 300, 1],
    ['hedge', 4500, 70, 110], ['ring', 4850, 370], ['fall', 5200, 140, 350], ['gust', 5500, 320, -1], ['ring', 5850, 300], ['hedge', 6200, 70, 140]],
];
const WIZBROOM_NEWS = ['The Lawns: climb over hedges, dive under the washing!', 'The Rooftops: mind the chimney smoke and the weather vanes!', 'The Moat Edge: wind gusts and the waterfall!'];
const wizBroomBase = k => WIZBROOM.start + k * (WIZBROOM.len + WIZBROOM.gap);
const wizBroomPadX = k => (k === 0 ? 260 : wizBroomBase(k - 1) + WIZBROOM.len + WIZBROOM.gap / 2);   // the middle of platform k
function wizBroomGround(ph, x) {
  for (let k = 0; k <= 3; k++) { const px = wizBroomPadX(k); if (Math.abs(x - px) < WIZBROOM.padW / 2) return WIZBROOM.padTop; }
  for (let k = 2; k >= 0; k--) if (x >= wizBroomBase(k) - WIZBROOM.gap / 2) return WIZBROOM.grounds[k];
  return WIZBROOM.grounds[0];
}
const wizBroomStretchAt = x => (x >= wizBroomBase(2) - 200 ? 2 : x >= wizBroomBase(1) - 200 ? 1 : 0);

function wizBroomSetup(st, L) {
  const ph = st.ph, def = L.def;
  ph.steer = def.first || 0; ph.kick = 1 - ph.steer;
  ph.items = [];
  WIZBROOM_COURSE.forEach((list, k) => {
    const g = WIZBROOM.grounds[k], b = wizBroomBase(k);
    for (const it of list) {
      const [kind, off] = it, o = { kind, x: b + off, stretch: k, g };
      if (kind === 'ring') o.y = it[2];
      else if (kind === 'hedge') { o.w = it[2]; o.h = it[3]; }
      else if (kind === 'line') { o.w = it[2]; o.bot = it[3]; }
      else if (kind === 'chimney') { o.w = it[2]; o.h = it[3]; o.ph = it[4]; }
      else if (kind === 'vane') { o.y = g - 92; o.t = 0; o.state = 'rest'; }
      else if (kind === 'sheet') { o.y0 = it[2]; o.y = it[2]; }
      else if (kind === 'tower') { o.w = it[2]; o.gy = it[3]; o.gh = it[4]; }
      else if (kind === 'gust') { o.w = it[2]; o.dir = it[3]; }
      else if (kind === 'fall') { o.w = it[2]; o.bot = it[3]; }
      ph.items.push(o);
    }
  });
  ph.x = wizBroomPadX(0); ph.y = WIZBROOM.padTop - 10; ph.v = 0; ph.vy = 0; ph.live = 0; ph.grounded = true;
  ph.stretch = 0; ph.mode = 'wait';   // wait (on a platform, for the first kick) | fly | land | rest | done
  ph.kicks = []; ph.hot = 0; ph.sinceKick = 9; ph.swatT = 0; ph.swing = 0; ph.spin = 0; ph.grace = 0; ph.kickAnim = 0;
  ph.safe = { x: ph.x, y: 300 }; ph.lastRing = null; ph.gold = 0; ph.modeT = 0; ph.swapK = 0; ph.bonkRing = null; ph.bonkN = 0; ph.tow = 0; ph.hitX = 0;
  ph.t = 0;
  const s = wizStats(st); Object.assign(s, { rings: s.rings || 0, puffs: s.puffs || 0, swats: s.swats || 0, hot: s.hot || 0 });
  st.cam = { x: ph.x - WIZBROOM.sx, y: 0 };
  Object.assign(st.hm, { x: ph.x + 460, y: 170, s: 0.85, face: -1, pose: 'talk' });
  wizSay(st, 'Broom Flying! Front steers, back kicks. Off you go!', 3);
  wizNews(st, WIZBROOM_NEWS[0]);
  wizBroomSeat(st);
}
// the riders sit on the broom: front (steerer) and back (kicker); keep p.x / p.y there for tags, hints and bubbles
function wizBroomSeat(st) {
  const ph = st.ph;
  for (const p of G.players) {
    const sx = p.id === ph.steer ? 24 : -26, sy = 0;
    p.x = ph.x + sx - p.w / 2; p.y = ph.y - 2 + sy - p.h; p.vx = 0; p.vy = 0; p.grounded = true; p.alive = true; p.face = 1;
  }
}
// what is in the broom's way (for the plan, the hints and the brain): the next few things ahead
function wizBroomAhead(ph, from, to) { return ph.items.filter(o => o.x + (o.w || 0) / 2 > ph.x + from && o.x - (o.w || 0) / 2 < ph.x + to && !o.gone); }
// the y to aim for right now (what a sensible steerer would do), and whether to swat
function wizBroomTarget(ph) {
  const K = WIZBROOM, B = K.box, g = wizBroomGround(ph, ph.x + 200);
  let y = 300, lo = K.ceil + B.top, hi = g - 40;
  const next = ph.items.find(o => o.kind === 'ring' && o.x > ph.x + 10);
  if (next && next.x - ph.x < 900) y = next.y;
  let swat = false;
  // nearest first: each thing ahead narrows the band of safe heights, until one would leave no band at all (that one
  // waits until the nearer ones are passed)
  const ahead = wizBroomAhead(ph, -70, 400).sort((a, b) => (a.x - (a.w || 0) / 2) - (b.x - (b.w || 0) / 2));
  for (const o of ahead) {
    let l = lo, h = hi;
    switch (o.kind) {
      case 'hedge': h = Math.min(h, o.g - o.h - B.bot - 18); break;
      case 'line': case 'fall': l = Math.max(l, o.bot + B.top + 18); break;
      case 'tower': { const m = o.gy + B.top + (o.gh - B.top - B.bot) / 2; l = Math.max(l, m - 10); h = Math.min(h, m + 10); break; }
      case 'chimney': h = Math.min(h, o.g - o.h - K.smoke.h - B.bot - 16); break;
      case 'vane': if (o.gone) break; if (o.x - ph.x < K.swat.r + 30 && o.x - ph.x > 20) swat = true; else if (o.x - ph.x < 300) h = Math.min(h, o.y - K.vane.r - B.bot - 10); break;
      case 'sheet': if (o.gone) break; if (o.x - ph.x < K.swat.r + 20 && o.x - ph.x > 10) swat = true; break;
    }
    if (l > h) break;
    lo = l; hi = h;
  }
  y = clamp(y, lo, hi);
  return { y: clamp(y, K.ceil + B.top, g - 30), swat };
}
function wizBroomPlan(st) {
  const ph = st.ph, out = [null, null];
  const t = wizBroomTarget(ph);
  const dy = ph.y - t.y;
  out[ph.steer] = { y: t.y, hold: ph.mode !== 'fly' ? null : dy > 14 ? 'up' : dy < -14 ? 'down' : null, tap: t.swat && ph.swatT <= 0 ? 'act' : null, why: t.swat ? 'swat' : dy > 14 ? 'climb' : dy < -14 ? 'dive' : 'level' };
  out[ph.kick] = { tap: ph.hot > 0 ? null : 'act', every: 0.5, why: ph.mode === 'wait' ? 'take off' : ph.hot > 0 ? 'cool' : 'kick' };
  return out;
}
function wizBroomKick(st, p) {
  const ph = st.ph, K = WIZBROOM.kick;
  if (ph.hot > 0) { wizPop(st, ph.x - 60, ph.y - 50, 'Hot!', '#ff9a3c', 16); return; }
  const now = ph.t;
  ph.kicks.push(now); ph.kicks = ph.kicks.filter(k => now - k < 1);
  if (ph.kicks.length >= WIZBROOM.hotN) {
    ph.hot = WIZBROOM.hotT; ph.kicks = []; wizStats(st).hot++;
    wizPop(st, ph.x - 70, ph.y - 40, 'Bristles hot!', '#ff9a3c', 20); Sfx.play('wizBroomHot');
    wizHint(st, p.id, 'Too fast! A steady beat: ' + wizKey(p.id, 'act'), { cpu: 'Oops, too fast!' });
    return;
  }
  // (a slower beat kicks harder: one kick a second flies nearly as fast as two)
  ph.v = Math.min(K.vMax, ph.v + K.dv * (ph.wind ? 1.5 : 1) * clamp(ph.sinceKick / 0.5, 1, K.slow)); ph.live = K.live; ph.sinceKick = 0; ph.kickAnim = 0.25;
  if (ph.grounded) { ph.grounded = false; ph.vy = -K.lift; }
  Sfx.play('wizBroomKick', p.id);
}
function wizBroomBonk(st, word) {
  const ph = st.ph;
  if (ph.grace > 0 || ph.spin > 0) return;
  if (!wizTeamOops(st, { word: word || 'Bonk!', x: ph.x, y: ph.y - 40, kind: 'broom' })) return;
  ph.spin = WIZBROOM.spinT; Sfx.play('wizBroomBonk');
  // the same spot again and again (counted per lantern ring): after WIZBROOM.towAfter bonks from one ring, a gold tow
  ph.hitX = ph.x;
  if (ph.bonkRing === ph.safe.x) ph.bonkN++; else { ph.bonkRing = ph.safe.x; ph.bonkN = 1; }
  const n = wizMiss(st, 's' + ph.stretch);
  wizReact(st, 'calm', ['Mind the scenery, dears.', 'That hedge was there first.', 'Brooms bend. Hedges don\'t.'][n % 3], 2);
  if (n >= WIZ.goldAfter && wizGoldOnce(st, 'bristle' + ph.stretch, 'Gold bristle! The broom levels out toward the rings by itself for 20 s.')) ph.gold = WIZBROOM.goldT;
  if (n >= WIZ.goldAfter * 2 && wizGoldOnce(st, 'slim' + ph.stretch, 'Golden broom! It squeezes past things more easily for the rest of this stretch.')) { ph.slim = ph.stretch + 1; ph.gold = WIZBROOM.goldT; }
  else if (n > WIZ.goldAfter * 2 && n % 3 === 0) ph.gold = WIZBROOM.goldT;   // (the bristle again, announced the first time)
}
function wizBroomStep(st, dt) {
  const ph = st.ph, K = WIZBROOM, ps = G.players, steer = ps[ph.steer], kick = ps[ph.kick];
  ph.t += dt; ph.modeT += dt;
  for (const p of ps) { p.vx = 0; p.vy = 0; }
  if (st.idle) { wizBroomCoast(st, dt); return; }
  ph.hot = Math.max(0, ph.hot - dt); ph.swatT = Math.max(0, ph.swatT - dt); ph.grace = Math.max(0, ph.grace - dt); ph.gold = Math.max(0, ph.gold - dt);
  ph.sinceKick += dt; ph.kickAnim = Math.max(0, ph.kickAnim - dt); ph.swing = Math.max(0, ph.swing - dt);
  // presses
  const kickP = kick.pendingAct; kick.pendingAct = false; kick.pendingJump = false;
  const swatP = steer.pendingAct; steer.pendingAct = false; steer.pendingJump = false;
  if (ph.mode === 'rest') {
    if (ph.modeT >= 0.9) {
      ph.mode = 'wait'; ph.modeT = 0;
      wizNews(st, WIZBROOM_NEWS[ph.stretch]);
      wizHint(st, ph.kick, 'Kick to take off! ' + wizKey(ph.kick, 'act'), { cpu: 'Hold on, here we go!' });
    }
    wizBroomSeat(st); wizBroomCam(st, dt); return;
  }
  if (ph.spin > 0) {
    ph.spin -= dt;
    if (ph.spin <= 0) {
      ph.x = ph.safe.x; ph.y = ph.safe.y; ph.v = 150; ph.vy = 0; ph.live = 0.6; ph.grace = K.graceT; ph.grounded = false;
      // back at a height that clears what comes next (a ring can hang low before a tall hedge: no bonk straight away again)
      ph.y = wizBroomTarget(ph).y;
      // stuck on one thing: Thimblewick tows the broom past it (announced gold help, as often as it is needed)
      if (ph.bonkN >= K.towAfter) { const nr = ph.items.find(o => o.kind === 'ring' && o.x > ph.hitX); ph.tow = nr ? nr.x + 10 : ph.hitX + K.towPast; ph.bonkN = 0; wizHelp(st, 'A gold tow! Thimblewick pulls the broom on to the next lanterns.'); }
      for (const o of ph.items) if (o.kind === 'vane' && o.x > ph.x) { o.state = o.state === 'gone' ? 'gone' : 'rest'; o.t = 0; }
    }
    wizBroomSeat(st); wizBroomCam(st, dt); return;
  }
  if (kickP && (ph.mode === 'fly' || ph.mode === 'wait')) {
    if (ph.mode === 'wait') { ph.mode = 'fly'; ph.modeT = 0; Sfx.play('wizSpell_zoom'); if (ph.stretch === 0 && ph.t < 4) wizSay(st, 'Zoom! That\'s the spell. Well, the idea.', 2.4); }
    wizBroomKick(st, kick);
  }
  if (swatP && ph.swatT <= 0 && ph.mode === 'fly') {
    ph.swatT = K.swat.rest; ph.swing = 0.3; Sfx.play('wizBroomSwat');
    for (const o of ph.items) {
      if ((o.kind !== 'vane' && o.kind !== 'sheet') || o.gone) continue;
      const dx = o.x - ph.x;
      if (dx > -20 && dx < K.swat.r + 30 && Math.abs((o.y || 0) - (ph.y - 20)) < 140) { o.gone = true; o.goneT = 0; wizStats(st).swats++; wizPop(st, o.x, o.y - 20, 'Swat!', '#ffffff', 20); Sfx.play('wizBroomBonk'); break; }
    }
  }
  wizNudge(st, ph.kick, ph.mode === 'wait', 2.5, 'Kick to take off! ' + wizKey(ph.kick, 'act'), { cpu: 'Hold on, here we go!' });
  if (ph.mode === 'wait') { ph.y = wizBroomGround(ph, ph.x) - 10; wizBroomSeat(st); wizBroomCam(st, dt); return; }
  // landing at a platform: the broom glides in by itself
  const nextPad = wizBroomPadX(ph.stretch + 1);
  if (ph.mode === 'fly' && ph.x > nextPad - 360) { ph.mode = 'land'; ph.modeT = 0; }
  if (ph.mode === 'land') {
    const ty = K.padTop - 10, k = clamp((nextPad - ph.x) / 360, 0, 1);
    ph.v = Math.max(40, Math.min(ph.v, 60 + 200 * k)); ph.y += (ty - ph.y) * Math.min(1, dt * 3);
    ph.x = Math.min(nextPad, ph.x + ph.v * dt);
    if (ph.x >= nextPad - 1) {
      ph.y = ty; ph.v = 0; ph.grounded = true; Sfx.play('wizBroomLand');
      if (ph.stretch >= 2) { ph.mode = 'done'; wizStats(st).flown = true; wizPhaseDone(st, { say: 'Lovely landing. Zoom is yours!' }); }
      else {
        ph.stretch++; ph.mode = 'rest'; ph.modeT = 0; ph.flyT = 0; ph.wind = false;
        FX.dust(ph.x - st.cam.x, K.padTop, 0, 8); ph.safe = { x: ph.x, y: 300 }; ph.hot = 0; ph.kicks = [];
      }
    }
    wizBroomSeat(st); wizBroomCam(st, dt); return;
  }
  // a gold tow: nothing can bonk the broom until the next lantern ring (the next safe spot)
  if (ph.tow) { if (ph.x < ph.tow) ph.grace = Math.max(ph.grace, 0.3); else ph.tow = 0; }
  // flying: speed from kicks
  const KK = K.kick;
  // (over a minute in one stretch: a tailwind, every kick carries further and the broom slows down later)
  ph.flyT = (ph.flyT || 0) + dt; ph.wind = ph.flyT > 70; if (ph.wind) wizGoldOnce(st, 'wind' + ph.stretch, 'A tailwind! Every kick carries you further now.');
  if (ph.live > 0) { ph.live -= dt; ph.v -= ph.v * KK.dragLive * dt; } else ph.v = Math.max(0, ph.v - KK.dragDead * (ph.wind ? 0.5 : 1) * dt);
  // steering: up climbs, down dives, nothing levels out (or, with the gold bristle, eases toward the next ring)
  const up = wizUp(steer), down = !!steer.input.down && !up;
  let want = up ? K.steer.up : down ? K.steer.down : 0;
  if (!up && !down && ph.gold > 0) { const t = wizBroomTarget(ph); want = clamp((t.y - ph.y) * 1.6, -110, 110); }
  const drooping = ph.live <= 0 && ph.v < KK.droop;
  if (drooping) want = Math.max(want, K.steer.droopV);
  ph.vy += (want - ph.vy) * Math.min(1, K.steer.k * dt);
  // wind gusts
  for (const o of ph.items) if (o.kind === 'gust' && Math.abs(o.x - ph.x) < o.w / 2) ph.vy += o.dir * K.gust.acc * dt;
  ph.x += ph.v * dt;
  ph.y += ph.vy * dt;
  const g = wizBroomGround(ph, ph.x);
  if (ph.y < K.ceil + K.box.top) { ph.y = K.ceil + K.box.top; ph.vy = Math.max(0, ph.vy); }
  if (ph.y > g - 10) {
    ph.y = g - 10; ph.vy = 0;
    if (!ph.grounded) { ph.grounded = true; Sfx.play('wizBroomLand'); if (g === K.grounds[2]) wizPop(st, ph.x, g - 20, 'Splosh!', '#bfe0ff', 16); }
    ph.v = Math.max(0, ph.v - 260 * dt);
    if (ph.v < 20 && ph.sinceKick > 1.2) wizHint(st, ph.kick, 'Kick to fly again! ' + wizKey(ph.kick, 'act'), { cpu: 'Up we go!', life: 1.5 });
  } else if (ph.grounded && ph.vy < 0) ph.grounded = false;
  // hazards, rings, the safe spot
  wizBroomHazards(st, dt);
  wizBroomSeat(st);
  wizBroomCam(st, dt);
  wizBroomHints(st);
}
function wizBroomHazards(st, dt) {
  const ph = st.ph, K = WIZBROOM, B = K.box, sl = ph.slim === ph.stretch + 1 ? 14 : 0;
  const bx0 = ph.x + B.x0 + sl, bx1 = ph.x + B.x1 - sl, by0 = ph.y - B.top + sl, by1 = ph.y + B.bot - sl * 0.4;
  const hitR = (x0, y0, x1, y1) => bx1 > x0 && bx0 < x1 && by1 > y0 && by0 < y1;
  for (const o of ph.items) {
    if (Math.abs(o.x - ph.x) > 900) continue;
    switch (o.kind) {
      case 'ring': {
        if (!o.passed && ph.x >= o.x) {
          o.passed = true; ph.safe = { x: o.x, y: o.y }; ph.lastRing = o; wizStats(st).rings++;
          if (Math.abs(ph.y - 18 - o.y) < K.ring.r) { ph.v = Math.min(K.kick.vMax, ph.v + K.ring.puff); wizStats(st).puffs++; Sfx.play('wizBroomRing'); wizSparks(o.x, o.y, 'zoom', 10); }
          else Sfx.play('wizTick');
        }
        break;
      }
      case 'hedge': if (hitR(o.x - o.w / 2, o.g - o.h, o.x + o.w / 2, o.g + 40)) wizBroomBonk(st, o.stretch === 2 ? 'Bonk!' : 'Prickly!'); break;
      case 'line': if (hitR(o.x - o.w / 2, 0, o.x + o.w / 2, o.bot)) wizBroomBonk(st, 'Tangled!'); break;
      case 'fall': if (hitR(o.x - o.w / 2, 0, o.x + o.w / 2, o.bot)) wizBroomBonk(st, 'Splash!'); break;
      case 'tower': if (hitR(o.x - o.w / 2, 0, o.x + o.w / 2, o.gy) || hitR(o.x - o.w / 2, o.gy + o.gh, o.x + o.w / 2, H)) wizBroomBonk(st, 'Dong!'); break;
      case 'chimney': {
        if (hitR(o.x - o.w / 2, o.g - o.h, o.x + o.w / 2, o.g + 40)) { wizBroomBonk(st, 'Bonk!'); break; }
        const c = ((ph.t + o.ph) % K.smoke.period);
        o.puff = c < K.smoke.on ? 1 : 0; o.warnK = c > K.smoke.period - K.smoke.warn ? 1 : 0;
        if (o.puff && hitR(o.x - o.w / 2 - 6, o.g - o.h - K.smoke.h, o.x + o.w / 2 + 6, o.g - o.h)) wizBroomBonk(st, 'Cough!');
        break;
      }
      case 'vane': {
        if (o.gone) break;
        const dx = o.x - ph.x;
        o.t += dt;
        if (o.state === 'rest' && dx < K.vane.near && dx > -60) { o.state = 'warn'; o.t = 0; wizWarn(st, st.ph.steer, K.vane.warn); Sfx.play('wizBroomWarn'); }
        else if (o.state === 'warn' && o.t >= K.vane.warn) { o.state = 'lunge'; o.t = 0; }
        else if (o.state === 'lunge' && o.t >= K.vane.lunge) { o.state = 'back'; o.t = 0; }
        else if (o.state === 'back' && o.t >= K.vane.rest) { o.state = dx > -60 ? 'warn' : 'rest'; o.t = 0; }
        if (o.state === 'lunge') { const lx = o.x - 40, ly = o.y; if (Math.hypot(clamp(lx, bx0, bx1) - lx, clamp(ly, by0, by1) - ly) < K.vane.r * 0.7) wizBroomBonk(st, 'Clang!'); }
        break;
      }
      case 'sheet': {
        if (o.gone) { o.goneT += dt; o.y -= 120 * dt; break; }
        o.y = o.y0 + Math.sin(ph.t * 2.4) * 34;
        if (hitR(o.x - 28, o.y - 22, o.x + 28, o.y + 26)) wizBroomBonk(st, 'Flap!');
        break;
      }
    }
  }
}
function wizBroomHints(st) {
  const ph = st.ph, K = WIZBROOM;
  if (ph.mode !== 'fly' || ph.grace > 0) return;
  const P = wizBroomPlan(st), s = P[ph.steer];
  if (wizFree(st, ph.steer)) {
    for (const o of wizBroomAhead(ph, 120, 330)) {
      if (o.kind === 'hedge' && ph.y + K.box.bot > o.g - o.h - 10) { wizHint(st, ph.steer, 'Climb! ' + wizKey(ph.steer, 'up'), { live: true, cpu: 'Up and over!' }); break; }
      if ((o.kind === 'line' || o.kind === 'fall') && ph.y - K.box.top < o.bot + 10) { wizHint(st, ph.steer, 'Dive! ' + wizKey(ph.steer, 'down'), { live: true, cpu: 'Ducking under!' }); break; }
      if ((o.kind === 'vane' || o.kind === 'sheet') && s.tap) { wizHint(st, ph.steer, 'Swat it! ' + wizKey(ph.steer, 'act'), { live: true, cpu: 'Swat!' }); break; }
    }
  }
  if (wizFree(st, ph.kick) && ph.live <= 0 && ph.v < K.kick.droop + 40 && !ph.grounded) wizHint(st, ph.kick, 'Kick! ' + wizKey(ph.kick, 'act'), { live: true, cpu: 'Kicking!', life: 1.6 });
}
function wizBroomCam(st, dt) {
  const ph = st.ph;
  st.cam.x = ph.x - WIZBROOM.sx; st.cam.y = 0;
  if (Cam.on) Cam.lead = { x: 800, y: 290 };   // (the picture looks ahead)
  const c = st.hm;
  c.x += (ph.x + 470 - c.x) * Math.min(1, dt * 2); c.y = 206 + Math.sin(ph.t * 0.9) * 12;
  c.face = -1;
  if (ph.mode === 'fly' && c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizBroomCoast(st, dt) {
  const ph = st.ph;
  if (!ph.items) return;
  ph.y += Math.sin((ph.t || 0) * 2) * 6 * dt;
  wizBroomSeat(st); wizBroomCam(st, dt || 0);
}

WIZ_PHASES.broom = {
  bubbleHidden: true,
  setup(st, L) { wizBroomSetup(st, L); },
  step(st, dt) { wizBroomStep(st, dt); },
  coast(st, dt) { wizBroomCoast(st, dt); },
  hide: () => true,
  busy: () => true,
  headLift: () => 22,
  plan(st) { return wizBroomPlan(st); },
  labels(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.steer ? 'swat' : 'kick')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.steer ? 'Steer!' : 'Kick!')); },
  jobKeys(st) { return st.ph.steer === 1 ? ['kicker', 'steerer'] : ['steerer', 'kicker']; },
  legend(st) {
    const ph = st.ph;
    const steer = k => (k ? '<kbd>↑</kbd> climb <kbd>↓</kbd> dive' : '<kbd>W</kbd> climb <kbd>S</kbd> dive');
    return { pip: ph.steer === 0 ? steer(0) : 'kick on a steady beat', bo: ph.steer === 1 ? steer(1) : 'kick on a steady beat', pad: 'steerer: stick up climbs, down dives,' };
  },
  hudText(st) { const ph = st.ph; return 'Stretch ' + (ph.stretch + 1) + ' of 3'; },
  where: st => WIZBROOM_NEWS[Math.min(2, st.ph.stretch || 0)].split(':')[0],   // (the strip says where they are flying now)
  progress(st) { const ph = st.ph; return { n: ph.stretch + (ph.mode === 'done' ? 1 : 0), of: 3 }; },
  // the pictures: art-broom.js
  backdrop(st) { return WZBROOM.backdrop(st); },
  draw(st) { WZBROOM.things(st); },
  drawTop(st) { WZBROOM.ride(st); },
  hud(st) { WZBROOM.hud(st); },
  statLine(st) { const s = st.stats.broom; return s && s.puffs >= 30 ? 'Through ' + s.puffs + ' lantern rings' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizBroomKick = function (p) { this.tone(180 * p, 0.06, 'triangle', 0.04, 260 * p); this.tone(700, 0.08, 'sawtooth', 0.01, 1100, 0.02); };
Sfx.extra.wizBroomHot = function () { this.tone(1600, 0.5, 'sawtooth', 0.018, 600); this.tone(240, 0.25, 'square', 0.03, 140); };
Sfx.extra.wizBroomSwat = function () { this.tone(600, 0.12, 'sawtooth', 0.02, 1400); };
Sfx.extra.wizBroomBonk = function () { this.tone(220, 0.12, 'square', 0.05, 110); this.tone(900, 0.1, 'triangle', 0.03, 400, 0.04); };
Sfx.extra.wizBroomRing = function () { [880, 1175, 1568].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.035, null, i * 0.05)); };
Sfx.extra.wizBroomLand = function () { this.tone(140, 0.12, 'triangle', 0.05, 80); };
Sfx.extra.wizBroomWarn = function () { [700, 900].forEach((f, i) => this.tone(f, 0.08, 'square', 0.028, null, i * 0.12)); };

/* ---------- the room ---------- */
wizRoom('broom', {
  jobs: {
    steerer: { title: 'Steerer', act: 'swat', legend: '<kbd>W</kbd> climb <kbd>S</kbd> dive',
      howTo: ['Swat knocks away a weather vane or a flapping sheet.'] },
    kicker: { title: 'Kicker', act: 'kick', legend: '',
      howTo: ['Kick on a steady beat, about 2 a second. Mashing makes the bristles smoke.'] },
  },
  act: { label: 'kick', labels: ['swat', 'kick'] },
  tip: 'Front steers (up climbs, down dives), back kicks on a steady beat. Fly through the lantern rings!',
  legend: { pip: '<kbd>W</kbd> climb <kbd>S</kbd> dive', bo: 'kick on a steady beat', pad: 'steerer: stick up climbs, down dives,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.14, min: 1, look: 0, pad: [50, 0], leash: false, y: 0.5 },
});
