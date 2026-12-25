/* Pip & Bo - Level 35-1 Moonwick Academy: class 10 'beast' (Beast Taming, spell Tame). */
'use strict';

/* ===== 35-1 class 10: Beast Taming (WIZ_PHASES.beast) ===========================================================
   The cloud paddock at dawn, scrolling right: Pip and Bo ride one stampeding THUNDERPUFF (a small storm cloud with six
   stubby legs, a wide happy mouth and a crackling tail; original to this game). Its little brothers and sisters have
   run off all over the clouds. Whoever they pass joins the herd and gallops along behind. The storm at the end is
   MOTHER, and she wants them all back: she throws the lightning of the third run until they are brought to her. The
   fastest class. The class draws Pip and Bo itself (hide() is true): they sit on its back.

   THE TWO JOBS (room field `first` is the RIDER, the other one the FEEDER, the whole way)
   - RIDER (front, action word "hup"): UP (wizUp) jumps (it floats a moment at the top: it's a cloud), DOWN ducks under
     branches and bridges, LEFT / RIGHT slow it down / speed it up inside a window. The action is "Hup!": a short
     charge (WIZBEAST.charge) that smashes hay walls and carries it over the long gaps (rest WIZBEAST.charge.rest s).
   - FEEDER (back, action word "feed"): HUNGER falls all the time. LEFT / RIGHT pick a snack in the bag (cloudberry,
     thunder bun, pepper pod) and the action tosses it. The thought bubble shows the snack it wants: the right one fills
     hunger, a wrong one is spat out, and a pepper pod nobody asked for makes it SNEEZE anyway (a bolt forward and a
     stumble). Before a storm gate or a flock of little puffs the bubble asks for pepper: the sneeze bolt breaks the
     gate / wakes the flock, which joins the herd. Empty hunger: it bolts off to graze ("Munch..."), an Oops, back to
     the last post. STATIC rises with each jump and charge; the FEEDER holds DOWN to pet the tail and discharge it. At
     full static the next jump is a wild double-height bound.
   THE COURSE: three runs (the Paddock, Windy Ridge, the Storm Front), hand-made: fences, gaps (long ones need the
   charge), branches / low bridges, hay walls, storm gates, flocks, spring mushrooms (a bounce, up to the little puffs on
   the high clouds), lightning that aims where the thunderpuff will be (a ring on the ground first), and a last huge leap
   home to Mother. A drink at a trough between the runs. A post every ~900 px is the safe spot.
   FAILS. A fence, branch, hay wall, gate or lightning hit, or a missed gap: it tumbles into a fluffy heap, an Oops,
   back to the last post. GOLD HELP after WIZ.goldAfter Oops in one run: a gold bridle (hunger falls at half speed,
   static doesn't rise, 20 s); after twice that, golden horseshoes: it hops fences and gaps by itself for the rest of
   the run (both announced).
   NEVER ALONE. Nobody riding runs into the first fence; nobody feeding goes hungry and every storm gate stays shut.
   Stats (st.stats.beast): jumps, snacks, sneezes, smashes, pups.   Names: wizBeast* / WIZBEAST* (Sfx.extra.wizBeast*). */
const WIZBEAST = {
  sx: 300, g: 440, len: 5400, gap: 900, start: 500,
  v: 270, vWin: 80, acc: 320,
  body: { w: 100, h: 84, duck: 46 },
  jump: { v: 700, g: 1800, float: 0.35, floatV: 150, wild: 1000 },
  charge: { v: 470, t: 0.8, rest: 2.2 },
  hunger: { fall: 3, feed: 35, low: 25, every: 0.35 },
  stat: { jump: 12, charge: 20, pet: 40, full: 100 },
  sneeze: { range: 560, stumble: 0.7, stumbleV: 140 },
  want: { pepper: 520, change: 7 },
  flock: { v: 90 },
  strike: { lead: 1.3, near: 700, r: 70, on: 0.3 },
  tumbleT: 1.1, graceT: 1.2, goldT: 20, drinkT: 1.3, post: 900,
  bounce: { v: 900, w: 40 }, pup: { r: 46, gap: 36, flock: 3 },
};
const WIZBEAST_SNACKS = [{ key: 'berry', name: 'cloudberry', col: '#7a6aff' }, { key: 'bun', name: 'thunder bun', col: '#e8c27a' }, { key: 'pepper', name: 'pepper pod', col: '#ff5a3a' }];
// [kind, offset into the run, ...]: fence | gap w | branch | hay | gate | flock | strike | bounce | pup height | leap w (the last huge gap)
const WIZBEAST_COURSE = [
  [['pup', 260, 0], ['fence', 600], ['pup', 820, 0], ['fence', 1050], ['gap', 1450, 150], ['pup', 1525, 150], ['branch', 1970], ['bounce', 2230], ['pup', 2330, 190], ['pup', 2400, 210], ['hay', 2700],
    ['gap', 3150, 160], ['gate', 3600], ['pup', 3780, 0], ['fence', 4000], ['branch', 4380], ['gap', 4750, 160], ['pup', 5040, 0], ['fence', 5250]],
  [['pup', 240, 0], ['gap', 500, 160], ['branch', 1010], ['flock', 1300], ['gap', 1750, 300], ['pup', 1900, 160], ['bounce', 2350], ['pup', 2450, 190], ['pup', 2520, 210], ['branch', 2970], ['gap', 3350, 160],
    ['pup', 3620, 0], ['hay', 3800], ['gate', 4300], ['pup', 4560, 0], ['gap', 4850, 300], ['bounce', 5330], ['pup', 5430, 200]],
  [['strike', 620], ['hay', 950], ['gate', 1400], ['pup', 1590, 0], ['fence', 1800], ['strike', 2150], ['branch', 2550], ['hay', 2950], ['flock', 3400],
    ['gap', 3800, 160], ['strike', 4560], ['fence', 4590], ['gate', 4900], ['leap', 5250, 320]],
];
const WIZBEAST_NEWS = ['The little ones ran off! Run past them and they follow you home.', 'Windy Ridge: long gaps need a "Hup!" charge. Pepper wakes a sleepy flock!', 'That storm is their mother! Change speed or jump: her lightning aims ahead.'];
const wizBeastBase = k => WIZBEAST.start + k * (WIZBEAST.len + WIZBEAST.gap);
const wizBeastTroughX = k => wizBeastBase(k) + WIZBEAST.len + WIZBEAST.gap / 2;   // the trough after run k (k 0, 1)
const wizBeastRunAt = x => (x >= wizBeastBase(2) - 300 ? 2 : x >= wizBeastBase(1) - 300 ? 1 : 0);

function wizBeastSetup(st, L) {
  const ph = st.ph, K = WIZBEAST;
  ph.rider = L.def.first || 0; ph.feeder = 1 - ph.rider;
  ph.items = []; ph.posts = [];
  WIZBEAST_COURSE.forEach((list, k) => {
    const b = wizBeastBase(k);
    for (const it of list) {
      const o = { kind: it[0], x: b + it[1], run: k };
      if (o.kind === 'pup') { o.up = it[2]; o.y = K.g - it[2]; o.v = ph.items.length % 4; }
      if (o.kind === 'gap' || o.kind === 'leap') { o.w = it[2]; o.x0 = o.x; o.x1 = o.x + o.w; o.x = o.x + o.w / 2; }
      ph.items.push(o);
    }
  });
  // the posts: every WIZBEAST.post px, nudged on to clear ground with nothing just ahead
  const clear = x => ph.items.every(o => (o.kind === 'gap' || o.kind === 'leap' ? x < o.x0 - 200 || x > o.x1 + 100 : o.kind === 'strike' || o.kind === 'pup' || o.kind === 'bounce' || x < o.x - 300 || x > o.x + 80));
  for (let k = 0; k < 3; k++) { const b = wizBeastBase(k); for (let x0 = b; x0 < b + K.len - 200; x0 += K.post) { let x = x0; while (!clear(x) && x < x0 + 600) x += 25; if (clear(x)) ph.posts.push({ x, run: k }); } }
  ph.end = wizBeastBase(2) + K.len + 200;
  ph.x = K.start - 200; ph.y = K.g; ph.vy = 0; ph.v = 0; ph.air = false; ph.duck = false; ph.wild = false;
  ph.run = 0; ph.mode = 'wait'; ph.modeT = 0; ph.t = 0;
  ph.hunger = 100; ph.static = 0; ph.sel = 0; ph.feedT = 0; ph.want = 'berry'; ph.wantT = 0; ph.spit = 0; ph.munch = 0;
  ph.chargeT = 0; ph.chargeRest = 0; ph.stumble = 0; ph.grace = 0; ph.tumble = 0; ph.gold = 0; ph.shoes = -1;
  ph.herd = []; ph.trail = []; ph.herdN = ph.items.reduce((a, o) => a + (o.kind === 'pup' ? 1 : o.kind === 'flock' ? K.pup.flock : 0), 0); ph.angry = 0;
  ph.bolt = 0; ph.mouth = 0; ph.safe = ph.x; ph.upWas = false; ph.lWas = false; ph.rWas = false;
  const s = wizStats(st); Object.assign(s, { jumps: s.jumps || 0, snacks: s.snacks || 0, sneezes: s.sneezes || 0, smashes: s.smashes || 0, pups: 0 });
  st.cam = { x: ph.x - K.sx, y: 0 };
  Object.assign(st.hm, { x: ph.x + 470, y: 206, s: 0.8, face: -1, pose: 'talk' });
  wizSay(st, 'Beast Taming! Front rides, back feeds. Bring all the little ones home!', 3);
  wizNews(st, WIZBEAST_NEWS[0]);
  wizBeastSeat(st);
}
// the riders sit on its back (p.x / p.y kept there for tags, hints and bubbles)
function wizBeastSeat(st) {
  const ph = st.ph, top = ph.y - (ph.duck ? WIZBEAST.body.duck : WIZBEAST.body.h) + 14;
  for (const p of G.players) { const sx = p.id === ph.rider ? 22 : -24; p.x = ph.x + sx - p.w / 2; p.y = top - p.h; p.vx = 0; p.vy = 0; p.grounded = true; p.alive = true; p.face = 1; }
}
// the ground under x: none over a gap
function wizBeastGap(ph, x) { for (const o of ph.items) if ((o.kind === 'gap' || o.kind === 'leap') && x > o.x0 + 20 && x < o.x1 - 20) return o; return null; }
// one jump's timing (seconds above height h, and the whole air time), worked out once per height
const WIZBEAST_AIR = {};
function wizBeastAir(h, vy0 = WIZBEAST.jump.v) {
  const key = h + ':' + vy0;
  if (WIZBEAST_AIR[key]) return WIZBEAST_AIR[key];
  const J = WIZBEAST.jump;
  let y = 0, vy = -vy0, t = 0, t1 = null, t2 = null;
  while (t < 3) { vy += J.g * (Math.abs(vy) < J.floatV ? J.float : 1) * DT; y += vy * DT; t += DT; if (-y > h && t1 == null) t1 = t; if (t1 != null && t2 == null && -y < h) t2 = t; if (y >= 0) break; }
  return (WIZBEAST_AIR[key] = { t1: t1 || 0, t2: t2 || t, T: t });
}
// a little puff joins the herd: it runs behind along the path the big one took (ph.trail)
function wizBeastJoin(st, x, y, v) {
  const ph = st.ph; ph.herd.push({ x, y, v, t: 0 }); wizStats(st).pups = ph.herd.length; Sfx.play('wizBeastPup', Math.min(12, ph.herd.length));
}
function wizBeastHerd(ph, dt) {
  const K = WIZBEAST, T = ph.trail, l = T[T.length - 1];
  if (l && (ph.x < l[0] - 60 || ph.x > l[0] + 200)) T.length = 0;   // (it was set back at a post: the herd gathers round it again)
  if (!T.length || ph.x > T[T.length - 1][0] + 6) { T.push([ph.x, ph.y]); if (T.length > 260) T.shift(); }
  ph.herd.forEach((q, i) => {
    const wx = ph.x - 96 - i * K.pup.gap; let k = T.length - 1; while (k > 0 && T[k][0] > wx) k--;
    const wy = T.length && T[0][0] < wx ? T[k][1] : wizBeastGap(ph, wx) ? q.y : K.g; q.t += dt;
    const far = Math.abs(wx - q.x) > 500; q.x = far ? wx - 200 : q.x + (wx - q.x) * Math.min(1, dt * 6); q.y = far ? K.g : q.y + (Math.min(wy, K.g) - q.y) * Math.min(1, dt * 16);
  });
}
// what is ahead (from the body's front), nearest first
function wizBeastAhead(ph, from, to) {
  return ph.items.filter(o => !o.gone && (o.kind === 'gap' || o.kind === 'leap' ? o.x1 : o.x + 60) > ph.x + from && (o.kind === 'gap' || o.kind === 'leap' ? o.x0 : o.x - 60) < ph.x + to).sort((a, b) => (a.x0 || a.x) - (b.x0 || b.x));
}
function wizBeastWantNow(ph) {
  const K = WIZBEAST;
  for (const o of ph.items) if ((o.kind === 'gate' || o.kind === 'flock') && !o.gone && o.x - ph.x > 60 && o.x - ph.x < K.want.pepper) return 'pepper';
  return ph.want === 'pepper' ? 'berry' : ph.want;
}
// the plan: what a sensible RIDER and FEEDER do now
function wizBeastPlan(st) {
  const ph = st.ph, K = WIZBEAST, B = K.body, out = [null, null];
  const R = { why: 'ride', jump: false, duck: false, charge: false, spd: 0 }, Fd = { why: 'feed', pick: 0, toss: false, pet: false };
  out[ph.rider] = R; out[ph.feeder] = Fd;
  if (ph.mode !== 'run') return out;
  const v = Math.max(ph.v, 120), half = B.w / 2;
  for (const o of wizBeastAhead(ph, -half - 20, 700)) {
    const d = o.x - ph.x;
    if (o.kind === 'fence') {
      const a = wizBeastAir(52), lo = v * a.t1 + half + 12, hi = v * a.t2 - half - 12;
      if (d <= hi - 6 && d > lo - 30) { R.jump = true; R.why = 'jump'; }   // (at the first good moment: whoever answers the sign a little late still gets over)
      break;
    }
    if (o.kind === 'gap' || o.kind === 'leap') {
      const d0 = o.x0 - ph.x, long = o.w > 200;
      if (long && d0 < 300 && d0 > -10 && ph.chargeRest <= 0 && ph.chargeT <= 0 && !ph.air) { R.charge = true; R.why = 'charge'; }
      const vv = ph.chargeT > 0 ? K.charge.v : v, T = wizBeastAir(0).T;
      if (d0 <= clamp(vv * T - o.w - 12, 30, vv * 0.42) && d0 > -30) { R.jump = true; R.why = 'jump'; }
      if (long && ph.chargeT <= 0 && ph.chargeRest > 0 && d0 > 0 && d0 < 600) R.spd = -1;   // (the charge isn't ready: slow down)
      break;
    }
    if (o.kind === 'branch') { if (d - 50 - half < Math.max(70, v * 0.5) && d + 50 > -half) { R.duck = true; R.why = 'duck'; } if (d > 120) continue; break; }
    if (o.kind === 'hay') { if (d - half < K.charge.v * 0.55 && ph.chargeRest <= 0 && ph.chargeT <= 0) { R.charge = true; R.why = 'charge'; } else if (ph.chargeT <= 0 && ph.chargeRest > 0 && d < 700) R.spd = -1; break; }
    if (o.kind === 'gate' || o.kind === 'flock') { if (d < 700) R.spd = -1; R.why = 'wait'; if (d > 260) continue; break; }
    if (o.kind === 'strike' && o.warn > 0) {
      const tx = o.tx, at = ph.x + v * o.warn;
      if (Math.abs(at - tx) < K.strike.r + half + 20 && o.warn < 0.75 && !ph.air) { R.jump = true; R.why = 'jump'; }
      continue;
    }
  }
  if (ph.air || ph.static >= K.stat.full) R.jump = R.jump && !ph.air && !wizBeastBranchNear(ph);
  // the FEEDER: the snack it wants, pepper only when asked; pet the tail when the static is high and nothing's needed
  const want = wizBeastWantNow(ph), wi = WIZBEAST_SNACKS.findIndex(s => s.key === want);
  const need = want === 'pepper' || ph.hunger < 70;
  if (need) {
    if (ph.sel !== wi) { Fd.pick = ((wi - ph.sel + 3) % 3) === 1 ? 1 : -1; Fd.why = 'pick'; }
    else if (ph.feedT <= 0) { Fd.toss = true; Fd.why = want === 'pepper' ? 'pepper' : 'toss'; }
  } else if (ph.static > 45) { Fd.pet = true; Fd.why = 'pet'; }
  return out;
}
function wizBeastBranchNear(ph) { return ph.items.some(o => o.kind === 'branch' && o.x - ph.x > -80 && o.x - ph.x < 260); }
function wizBeastTumble(st, word) {
  const ph = st.ph;
  if (ph.grace > 0 || ph.tumble > 0) return;
  if (!wizTeamOops(st, { word, x: ph.x, y: ph.y - 110, kind: 'beast' })) return;
  ph.tumble = WIZBEAST.tumbleT; ph.v = 0; ph.chargeT = 0; Sfx.play('wizBeastTumble');
  const n = wizMiss(st, 'b' + ph.run);
  wizReact(st, 'calm', ['Gently! It\'s only a baby.', 'Fluffy landing, at least.', 'Steady the beast, dears.'][n % 3], 2);
  if (n >= WIZ.goldAfter && wizGoldOnce(st, 'bridle' + ph.run, 'Gold bridle! For 20 s it stays fed longer and the static stays down.')) ph.gold = WIZBEAST.goldT;
  if (n >= WIZ.goldAfter * 2 && wizGoldOnce(st, 'shoes' + ph.run, 'Golden horseshoes! It hops the fences and gaps by itself for the rest of this run.')) ph.shoes = ph.run;
}
function wizBeastJump(st, wild) {
  const ph = st.ph, K = WIZBEAST;
  ph.air = true; ph.vy = -(wild ? K.jump.wild : K.jump.v); ph.wild = wild; wizStats(st).jumps++;
  if (wild) { ph.static = 10; wizPop(st, ph.x, ph.y - 120, 'Wild bound!', '#ffe14a', 20).vx = ph.v * 0.85; Sfx.play('wizBeastWild'); }
  else { if (ph.gold <= 0) ph.static = Math.min(K.stat.full, ph.static + K.stat.jump); Sfx.play('wizBeastJump'); }
}
function wizBeastSneeze(st, asked) {
  const ph = st.ph, K = WIZBEAST;
  wizStats(st).sneezes++; ph.bolt = 0.35; Sfx.play('wizBeastSneeze');
  wizPop(st, ph.x + 60, ph.y - 100, 'A-CHOO!', '#ffe14a', 22).vx = ph.v * 0.85;
  for (const o of ph.items) if ((o.kind === 'gate' || o.kind === 'flock') && !o.gone && o.x - ph.x > 0 && o.x - ph.x < K.sneeze.range) { o.gone = true; o.goneT = 0; wizSparks(o.x, K.g - 80, 'tame', 14); wizPop(st, o.x, K.g - 160, o.kind === 'gate' ? 'Gate down!' : 'Good morning!', '#ffffff', 18); if (o.kind === 'gate') FX.hit(o.x, K.g - 90, { k: 0.8, col: '#ffe14a', dir: 0 }); else for (let n = 0; n < K.pup.flock; n++) wizBeastJoin(st, o.x - 40 + n * 34, K.g, n); break; }
  if (!asked) { ph.stumble = K.sneeze.stumble; wizPop(st, ph.x, ph.y - 130, 'It didn\'t want pepper!', '#ff9a8a', 15).vx = ph.v * 0.85; }
}
function wizBeastFeed(st, p) {
  const ph = st.ph, K = WIZBEAST, s = WIZBEAST_SNACKS[ph.sel], want = wizBeastWantNow(ph);
  if (ph.feedT > 0) return;
  ph.feedT = K.hunger.every; ph.mouth = 0.45; ph.tossed = s.key;
  if (s.key === 'pepper') { wizBeastSneeze(st, want === 'pepper'); if (want === 'pepper') { ph.hunger = Math.min(100, ph.hunger + 10); } return; }
  if (s.key === want) {
    ph.hunger = Math.min(100, ph.hunger + K.hunger.feed); wizStats(st).snacks++; Sfx.play('wizBeastMunch');
    wizPop(st, ph.x + 40, ph.y - 100, 'Yum!', '#9fe07f', 16);
    ph.want = s.key === 'berry' ? 'bun' : 'berry'; if ((wizStats(st).snacks * 7) % 3 === 0) ph.want = s.key; ph.wantT = 0;
  } else { ph.spit = 0.6; Sfx.play('wizBeastSpit'); wizPop(st, ph.x + 40, ph.y - 100, 'Ptoo!', '#ffffff', 16); wizHint(st, p.id, 'It wants the ' + WIZBEAST_SNACKS.find(q => q.key === want).name + '!', { cpu: 'Wrong snack, sorry!' }); }
}
function wizBeastStep(st, dt) {
  const ph = st.ph, K = WIZBEAST, B = K.body, ps = G.players, rp = ps[ph.rider], fp = ps[ph.feeder];
  ph.t += dt; ph.modeT += dt;
  for (const p of ps) { p.vx = 0; p.vy = 0; }
  if (st.idle) { wizBeastCoast(st, dt); return; }
  wizBeastHerd(ph, dt); ph.angry = Math.max(0, ph.angry - dt * 0.8);
  for (const k of ['grace', 'gold', 'feedT', 'spit', 'mouth', 'bolt', 'stumble', 'chargeRest']) ph[k] = Math.max(0, ph[k] - dt);
  const hupP = rp.pendingAct, feedP = fp.pendingAct; rp.pendingAct = fp.pendingAct = false; rp.pendingJump = fp.pendingJump = false;
  for (const o of ph.items) if (o.gone && o.goneT != null) o.goneT += dt;
  if (ph.mode === 'drink') {
    if (ph.modeT >= K.drinkT) { ph.mode = 'wait'; ph.modeT = 0.5; wizNews(st, WIZBEAST_NEWS[ph.run]); }
    wizBeastSeat(st); wizBeastCam(st, dt); return;
  }
  if (ph.tumble > 0) {
    ph.tumble -= dt;
    if (ph.tumble <= 0) {
      const post = ph.posts.filter(q => q.x <= ph.x - 60).pop();
      ph.x = post ? post.x : wizBeastBase(ph.run); ph.y = K.g; ph.vy = 0; ph.air = false; ph.v = 0; ph.mode = 'wait'; ph.modeT = 0.4; ph.grace = K.graceT;
      ph.hunger = Math.max(ph.hunger, 70); ph.static = Math.min(ph.static, 40);
      for (const o of ph.items) if (o.x > ph.x && o.run === ph.run) { if (o.kind === 'strike') { o.warn = 0; o.done = false; o.hit = 0; } if ((o.kind === 'gate' || o.kind === 'flock' || o.kind === 'hay') && o.gone) { o.gone = false; o.goneT = null; } }
    }
    wizBeastSeat(st); wizBeastCam(st, dt); return;
  }
  if (ph.mode === 'wait') {
    ph.v = 0; ph.y = K.g;
    if (ph.modeT >= 1.2) { ph.mode = 'run'; ph.modeT = 0; Sfx.play('wizSpell_tame'); }
    wizBeastSeat(st); wizBeastCam(st, dt); return;
  }
  if (ph.mode === 'done') { wizBeastHome(st, dt); return; }
  // --- the RIDER ---
  const upNow = wizUp(rp), dn = !!rp.input.down && !upNow;
  const auto = ph.shoes === ph.run ? wizBeastPlan(st)[ph.rider] : null;
  // (a jump pressed just before it lands, or just after it has run over the edge, still counts)
  ph.upT = upNow && !ph.upWas ? 0.16 : Math.max(0, (ph.upT || 0) - dt);
  if ((ph.upT > 0 || (auto && auto.jump)) && (!ph.air || (ph.slip > 0 && ph.y < K.g + 34))) { ph.upT = 0; if (ph.air) ph.y = K.g; ph.slip = 0; wizBeastJump(st, ph.static >= K.stat.full && ph.gold <= 0); }
  ph.slip = Math.max(0, (ph.slip || 0) - dt);
  ph.upWas = upNow;
  ph.duck = (dn || !!(auto && auto.duck)) && !ph.air;
  if ((hupP || (auto && auto.charge)) && ph.chargeRest <= 0 && ph.chargeT <= 0) {
    ph.chargeT = K.charge.t; ph.chargeRest = K.charge.rest + K.charge.t; Sfx.play('wizBeastHup');
    wizPop(st, ph.x + 30, ph.y - 120, 'Hup!', '#ffd23f', 20);
    if (ph.gold <= 0) ph.static = Math.min(K.stat.full, ph.static + K.stat.charge);
  } else if (hupP && ph.chargeRest > 0) wizPop(st, ph.x + 30, ph.y - 120, 'Catching its breath...', '#ffffff', 13);
  // speed: inside a window around WIZBEAST.v, the charge, a stumble, hunger, a flock
  let want = K.v + K.vWin * ((rp.input.right ? 1 : 0) - (rp.input.left ? 1 : 0));
  if (ph.hunger < K.hunger.low) want = Math.min(want, 200);
  if (ph.stumble > 0) want = K.sneeze.stumbleV;
  if (ph.chargeT > 0) { ph.chargeT -= dt; ph.v = K.charge.v; }
  else if (!ph.air) ph.v = approach(ph.v, want, K.acc * dt);
  for (const o of ph.items) if (o.kind === 'flock' && !o.gone && Math.abs(o.x - ph.x) < 60 + B.w / 2) { ph.v = Math.min(ph.v, K.flock.v); if (!o.said) { o.said = true; wizPop(st, o.x, K.g - 90, 'Puff-puff!', '#ffffff', 15); } }
  // --- the FEEDER: the bag, the toss, petting ---
  const fl = !!fp.input.left, fr = !!fp.input.right;
  if (fl && !ph.lWas) { ph.sel = (ph.sel + 2) % 3; Sfx.play('wizBeastTick'); }
  if (fr && !ph.rWas) { ph.sel = (ph.sel + 1) % 3; Sfx.play('wizBeastTick'); }
  ph.lWas = fl; ph.rWas = fr;
  if (feedP) wizBeastFeed(st, fp);
  ph.petting = !!fp.input.down && !wizUp(fp);
  if (ph.petting) ph.static = Math.max(0, ph.static - K.stat.pet * dt);
  ph.hunger = Math.max(0, ph.hunger - K.hunger.fall * (ph.gold > 0 ? 0.5 : 1) * dt);
  ph.wantT += dt; if (ph.wantT > K.want.change) { ph.wantT = 0; ph.want = ph.want === 'berry' ? 'bun' : 'berry'; }
  if (ph.hunger <= 0) {
    ph.munch = 1.4; wizBeastTumble(st, 'Munch... it went grazing!');
    wizHint(st, ph.feeder, 'Feed it before it gets hungry! ' + wizKey(ph.feeder, 'act'), { cpu: 'Oops, I forgot to feed it!' });
    return;
  }
  // --- moving ---
  ph.x += ph.v * dt;
  if (ph.air) {
    const J = K.jump;
    ph.vy += J.g * (Math.abs(ph.vy) < J.floatV ? J.float : 1) * dt; ph.y += ph.vy * dt;
    if (ph.y >= K.g && ph.vy > 0 && !wizBeastGap(ph, ph.x)) { ph.y = K.g; ph.vy = 0; ph.air = false; ph.wild = false; ph.squash = 0.3; Sfx.play('wizBeastLand'); FX.dust(ph.x, K.g, 0, 7, ph.run === 2 ? 'rgba(150,176,200,0.7)' : 'rgba(255,250,244,0.85)'); }
  } else if (wizBeastGap(ph, ph.x)) { ph.air = true; ph.vy = 0; ph.slip = 0.18; }
  if (ph.y > K.g + 60) { wizBeastTumble(st, 'Whoops! Down the gap.'); return; }
  // --- bumps ---
  ph.squash = Math.max(0, (ph.squash || 0) - dt);
  const top = ph.y - (ph.duck ? B.duck : B.h), x0 = ph.x - B.w / 2, x1 = ph.x + B.w / 2;
  const hit = (a0, b0, a1, b1) => x1 > a0 && x0 < a1 && ph.y > b0 && top < b1;
  for (const o of ph.items) {
    if (o.gone || Math.abs(o.x - ph.x) > 800) continue;
    switch (o.kind) {
      case 'fence': if (hit(o.x - 8, K.g - 50, o.x + 8, K.g)) wizBeastTumble(st, 'Fence!'); break;
      case 'branch': if (hit(o.x - 50, -100, o.x + 50, K.g - 62)) wizBeastTumble(st, o.run === 1 ? 'Bridge! Duck!' : 'Branch! Duck!'); break;
      case 'hay': if (hit(o.x - 26, K.g - 190, o.x + 26, K.g)) { if (ph.chargeT > 0) { o.gone = true; o.goneT = 0; wizStats(st).smashes++; Sfx.play('wizBeastSmash'); wizPop(st, o.x, K.g - 200, 'Smash!', '#ffe08a', 22); FX.hit(o.x, K.g - 90, { k: 0.9, col: '#ffe08a', dir: 0 }); FX.shards(o.x, K.g - 90, 26, ['#e8c860', '#fff0b0', '#b88a3a'], 420); } else wizBeastTumble(st, 'Hay wall! Hup through it!'); } break;
      case 'pup': if (Math.abs(o.x - ph.x) < K.pup.r + B.w / 2 && Math.abs(o.y - 20 - (ph.y - 40)) < K.pup.r + 26) { o.gone = true; o.goneT = 0; wizBeastJoin(st, o.x, o.y, o.v); wizPop(st, o.x, o.y - 60, ph.herd.length === ph.herdN ? 'All of them!' : ['Puff!', 'Me too!', 'Wait for me!', 'Hop!'][o.v], '#ffffff', 16); FX.sparks(o.x, o.y - 20, 8, '#fff0b0'); } break;
      case 'bounce': if (!ph.air && Math.abs(o.x - ph.x) < K.bounce.w) { ph.air = true; ph.vy = -K.bounce.v; ph.wild = true; o.hitT = ph.t; Sfx.play('wizBeastWild'); wizPop(st, o.x, K.g - 90, 'Boing!', '#ffd0a0', 20); FX.ring(o.x, K.g - 30, 60, '#fff0d0', 5, 0.35); } break;
      case 'gate': if (hit(o.x - 14, -100, o.x + 14, K.g)) wizBeastTumble(st, 'Zap! The storm gate.'); break;
      case 'strike': {
        if (o.done) break;
        if (!o.warn && o.x - ph.x < K.strike.near) { o.warn = K.strike.lead; o.tx = ph.x + ph.v * K.strike.lead; ph.angry = 1.4; Sfx.play('wizBeastRumble'); }
        else if (o.warn > 0) { o.warn -= dt; if (o.warn <= 0) { o.warn = 0; o.done = true; o.hit = K.strike.on; Sfx.play('wizBeastBolt'); FX.hit(o.tx, K.g - 6, { k: 0.9, col: '#d8f0ff' }); Lumen.flash('#dcefff', 0.5); if (!ph.air && Math.abs(ph.x - o.tx) < K.strike.r + B.w / 2 - 10) wizBeastTumble(st, 'Crackle! Lightning!'); } }
        break;
      }
    }
    if (o.hit > 0) o.hit -= dt;
  }
  if (ph.tumble > 0) return;
  // posts (safe spots), the troughs, the end
  for (const q of ph.posts) if (!q.passed && ph.x >= q.x) { q.passed = true; ph.safe = q.x; if (q.x > wizBeastBase(q.run) + 10) Sfx.play('wizTick'); }
  if (ph.run < 2 && ph.x >= wizBeastTroughX(ph.run) - 40) {
    ph.x = wizBeastTroughX(ph.run) - 40; ph.v = 0; ph.air = false; ph.y = K.g; ph.run++; ph.mode = 'drink'; ph.modeT = 0; ph.hunger = 100; ph.static = 0; ph.chargeRest = 0; ph.chargeT = 0;
    Sfx.play('wizBeastDrink'); wizSay(st, ph.run === 1 ? 'Slurp! And up to the windy ridge.' : 'Drink up. Mother is not in a good mood.', 2.4);
  }
  if (ph.run === 2 && ph.x >= ph.end) { ph.mode = 'done'; ph.angry = 0; ph.feedT = 0; ph.bolt = 0; ph.chargeT = 0; ph.duck = false; }
  wizBeastSeat(st); wizBeastCam(st, dt); wizBeastHints(st);
}
function wizBeastHints(st) {
  const ph = st.ph;
  if (ph.mode !== 'run' || ph.grace > 0) return;
  const P = wizBeastPlan(st), R = P[ph.rider], Fd = P[ph.feeder];
  if (wizFree(st, ph.rider)) {
    if (R.why === 'jump') wizHint(st, ph.rider, 'Jump! ' + wizKey(ph.rider, 'up'), { live: true, cpu: 'Hup, over!', life: 1.2 });
    else if (R.why === 'duck') wizHint(st, ph.rider, 'Duck! ' + wizKey(ph.rider, 'down'), { live: true, cpu: 'Heads down!', life: 1.2 });
    else if (R.why === 'charge') wizHint(st, ph.rider, 'Charge! ' + wizKey(ph.rider, 'act'), { live: true, cpu: 'Hup! Hup!', life: 1.2 });
  }
  if (wizFree(st, ph.feeder)) {
    if (Fd.why === 'pepper') wizHint(st, ph.feeder, 'Pepper! A sneeze! ' + wizKey(ph.feeder, 'act'), { live: true, cpu: 'Pepper time!', life: 1.4 });
    else if (ph.hunger < 40 && Fd.why === 'toss') wizHint(st, ph.feeder, 'It\'s hungry! Toss the snack: ' + wizKey(ph.feeder, 'act'), { live: true, cpu: 'Snack time!', life: 1.4 });
    else if (Fd.why === 'pet' && ph.static > 80) wizHint(st, ph.feeder, 'Too much static! Pet the tail: hold ' + wizKey(ph.feeder, 'down'), { live: true, cpu: 'Petting the tail!', life: 1.4 });
  }
}
function wizBeastCam(st, dt) {
  const ph = st.ph, c = st.hm;
  st.cam.x = ph.x - WIZBEAST.sx; st.cam.y = 0;
  if (Cam.on) Cam.lead = { x: 820, y: 290 };   // (the picture looks ahead)
  const far = ph.run === 2;   // in the storm the professor keeps out of Mother's face
  c.x += (ph.x + (far ? 690 : 470) - c.x) * Math.min(1, (dt || 0) * 2); c.y += ((far ? 262 : 206) + Math.sin(ph.t * 0.9) * 12 - c.y) * Math.min(1, (dt || 0) * 4); c.face = -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
// home: they trot out under the gate, the little ones fly up to Mother, the storm turns into a fine day, and then the bell rings
function wizBeastHome(st, dt) {
  const ph = st.ph, K = WIZBEAST, was = ph.doneT || 0; ph.doneT = was + dt;
  ph.v = Math.max(0, ph.v - 300 * dt); if (ph.air) { ph.vy += K.jump.g * dt; ph.y = Math.min(K.g, ph.y + ph.vy * dt); ph.air = ph.y < K.g; } ph.x += ph.v * dt;
  for (let i = 0; i < ph.herd.length; i += 3) if (was < 0.5 + i * 0.06 && ph.doneT >= 0.5 + i * 0.06) Sfx.play('wizBeastPup', i);
  if (was < 1.1 && ph.doneT >= 1.1) { FX.word('My babies!', ph.x + 420, 214, C.gold, 26); Sfx.play('wizBeastPurr'); Cam.punch(0.04, 0.5); }
  if (was < 2.7 && ph.doneT >= 2.7) wizPhaseDone(st, { say: ph.herd.length === ph.herdN ? 'Every single one, home to Mother! Tame is yours.' : 'Home to Mother! Tame is yours, and it likes you.' });
  wizBeastSeat(st); wizBeastCam(st, dt);
}
function wizBeastCoast(st, dt) {
  const ph = st.ph;
  if (!ph.items) { wizCoast(dt); return; }
  if (ph.mode === 'done') { wizBeastHome(st, dt || 0); return; }
  wizBeastSeat(st); wizBeastCam(st, dt || 0);
}

// (the final exam borrows these two)
function wizBeastDrawPuff(x, y, s, face = 1, o = {}) { WZBEAST.puff(x, y, s, face, o); }
function wizBeastDrawSnack(key, x, y, s = 1, flash = false) { WZBEAST.snack(key, x, y, s, flash); }

WIZ_PHASES.beast = {
  bubbleHidden: true,
  setup(st, L) { wizBeastSetup(st, L); },
  step(st, dt) { wizBeastStep(st, dt); },
  coast(st, dt) { wizBeastCoast(st, dt); },
  hide: () => true,
  busy: () => true,
  headLift: () => 30,
  plan(st) { return wizBeastPlan(st); },
  labels(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.rider ? 'hup' : 'feed')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.rider ? 'Ride!' : 'Feed!')); },
  jobKeys(st) { return st.ph.rider === 1 ? ['feeder', 'rider'] : ['rider', 'feeder']; },
  legend(st) {
    const ph = st.ph, ride = k => (k ? '<kbd>↑</kbd> jump <kbd>↓</kbd> duck' : '<kbd>W</kbd> jump <kbd>S</kbd> duck'), feed = k => (k ? '<kbd>←</kbd><kbd>→</kbd> pick a snack' : '<kbd>A</kbd><kbd>D</kbd> pick a snack');
    return { pip: ph.rider === 0 ? ride(0) : feed(0), bo: ph.rider === 1 ? ride(1) : feed(1), pad: 'rider: up jumps, down ducks; feeder: left / right picks,' };
  },
  hudText(st) { const ph = st.ph; return 'Run ' + (ph.run + 1) + ' of 3'; },
  progress(st) { const ph = st.ph; return { n: ph.run + (ph.mode === 'done' ? 1 : 0), of: 3 }; },
  // the pictures: art-beast.js
  backdrop(st) { return WZBEAST.backdrop(st); },
  drawBack(st) { WZBEAST.back(st); },
  draw(st) { WZBEAST.things(st); },
  drawTop(st) { WZBEAST.ride(st); },
  hud(st) { WZBEAST.hud(st); },
  statLine(st) { const s = st.stats.beast; return s && s.pups ? s.pups + ' little puffs brought home' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizBeastJump = function () { this.tone(300, 0.15, 'sine', 0.035, 600); };
Sfx.extra.wizBeastPup = function (n = 1) { const f = 520 * Math.pow(1.06, n); this.tone(f, 0.07, 'triangle', 0.04, f * 1.3); this.tone(f * 1.5, 0.09, 'sine', 0.035, f * 1.8, 0.07); };
Sfx.extra.wizBeastWild = function () { this.tone(200, 0.3, 'sawtooth', 0.03, 900); this.tone(1400, 0.2, 'square', 0.012, 400, 0.05); };
Sfx.extra.wizBeastLand = function () { this.tone(120, 0.1, 'triangle', 0.04, 80); };
Sfx.extra.wizBeastHup = function () { this.tone(220, 0.08, 'square', 0.04, 330); this.tone(330, 0.1, 'square', 0.035, 440, 0.08); };
Sfx.extra.wizBeastSmash = function () { this.tone(160, 0.2, 'sawtooth', 0.045, 60); };
Sfx.extra.wizBeastTumble = function () { this.tone(400, 0.4, 'triangle', 0.04, 120); };
Sfx.extra.wizBeastTick = function () { this.tone(1000, 0.03, 'square', 0.015); };
Sfx.extra.wizBeastMunch = function () { [300, 260, 300].forEach((f, i) => this.tone(f, 0.05, 'square', 0.025, null, i * 0.07)); };
Sfx.extra.wizBeastSpit = function () { this.tone(500, 0.1, 'sawtooth', 0.025, 900); };
Sfx.extra.wizBeastSneeze = function () { this.tone(900, 0.1, 'sine', 0.03, 1200); this.tone(1600, 0.25, 'sawtooth', 0.03, 200, 0.12); };
Sfx.extra.wizBeastRumble = function () { this.tone(70, 0.6, 'sawtooth', 0.03, 50); };
Sfx.extra.wizBeastBolt = function () { this.tone(2000, 0.15, 'sawtooth', 0.04, 100); };
Sfx.extra.wizBeastDrink = function () { [500, 600, 500, 600].forEach((f, i) => this.tone(f, 0.06, 'sine', 0.025, null, i * 0.12)); };

/* ---------- the room ---------- */
wizRoom('beast', {
  jobs: {
    rider: { title: 'Rider', act: 'hup', legend: '<kbd>W</kbd> jump <kbd>S</kbd> duck <kbd>A</kbd><kbd>D</kbd> slow down, speed up',
      howTo: ['Hup charges through hay walls and over long gaps.'] },
    feeder: { title: 'Feeder', act: 'feed', legend: '<kbd>A</kbd><kbd>D</kbd> pick a snack <kbd>S</kbd> pet the tail',
      howTo: ['Feed the snack in its thought bubble. Pet the tail when the static is high.'] },
  },
  act: { label: 'hup', labels: ['hup', 'feed'] },
  tip: 'Front rides (up jumps, down ducks, "Hup!" charges), back feeds it the snack it asks for. Pepper makes it sneeze!',
  legend: { pip: '<kbd>W</kbd> jump <kbd>S</kbd> duck', bo: '<kbd>←</kbd><kbd>→</kbd> pick a snack', pad: 'rider: up jumps, down ducks; feeder: left / right picks,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.2, min: 1, look: 0, pad: [50, 0], leash: false, y: 0.5 },
});
