/* Pip & Bo - Level 30-1 The Time Thief: era 'olympics' (The First Olympics, 776 BC). */
'use strict';

/* ===== 30-1 era 4: The First Olympics, 776 BC (TTH_PHASES.olympics) — Gavyn's pick =====
   "A chariot chase through the stadium. One drives the horses, the other grabs the stolen gold wreath."
   The Time Thief flies ahead over the track at Olympia with the champion's wreath swinging on his claw. Pip and Bo
   ride ONE chariot behind two horses (the era draws them itself: hide() is true) and chase him for 3 laps. The view
   scrolls right; the track has 3 lanes. Each lap is one stretch: catch up, tease, snatch, then the lap line.
   Everybody keeps one job for the whole race; room field `first` says who drives.

   THE TWO JOBS
     DRIVER   ▲ / ▼ (up = the jump button, tthUp) change lanes, one lane per press (held: repeats every 0.32 s).
              ▶ held = gallop. The action button ("gallop") is a spur: one press gallops for 1.2 s, so a touch player
              can tap it and keep a thumb free for the lanes. ◀ held = rein in (brake down to a trot).
              With nothing pressed the horses slowly ease to a stop (75 px/s²), so an idle driver stalls everything,
              but letting go for a lane change costs nothing you can feel. Never two directions at once.
     GRABBER  the action button ("grab"): HOLD it to swing the long hook out (0.2 s), LET GO to snatch. The snatch
              takes an olive branch whose pole is passing the hook (a window of about 0.4 s at a gallop, 0.3 s in a
              boost; the branch glows while it can be taken) if the
              chariot is in that branch's lane. A quick tap does nothing (the hook must be out); a snatch at nothing
              rests the arm for 0.55 s, so mashing loses to timing.
   They need each other all the time: only the driver can put the chariot in the branch's lane and keep it out of the
   junk, only the grabber can take the branch. Each olive branch is one leaf on the "Catch up!" gauge and a speed
   burst ("Olive boost!"). When the gauge is full the Thief comes down to tease.

   THE TEASE (the end of every lap)  He hovers just ahead and dangles the wreath on a rope: it swings like a pendulum
   and passes the hook ring at the near end of every swing. The grabber lets go as it swings in (the ring turns gold:
   "NOW!"); the driver must stay under him: keep galloping (below 380 px/s he drifts ahead, out of reach) and, from
   lap 2, follow him when he weaves to another lane (a pointing arrow 0.8 s before he moves).
   Lap 1 and 2: the snatch tears off one of the wreath's two ribbons ("RRRIP!"); he yanks the wreath away and jets off,
   dropping clock gears on the track (a shadow and "!" on the landing spot 1.1 s before each lands). Then the lap line.
   Lap 3: the snatch takes the whole wreath. The horses pull up, the crowd goes wild, tthPhaseDone.

   THE THREE LAPS (TTHOLY.laps; each adds something)
     1  amphorae (one or two lanes), mud, two turning posts. 10 branches. A plain swing.
     2  + fallen hurdles (two lanes wide), rolling discuses, the Thief's old socks on some poles; 11 branches; he
        weaves in the tease. (Fleeing, he drops 4 gears after lap 1 and 6 after lap 2.)
     3  + rival chariots that weave; more socks; faster horses; 12 branches; a faster swing and more weaving.
   HAZARDS (all soft: nobody is hurt)
     amphora / hurdle / gear / discus   "Crash!": tthBump (the team's bump), the thing shatters, the chariot wobbles
              and drops to 40% speed. A discus rolls toward you along its lane ("!" at the edge 0.8 s before it shows).
     mud      no bump: the horses plod (210 px/s) while they are in it.
     rival    another chariot, slower than a gallop, that changes lane now and then: its driver points and chevrons
              blink on that side for 0.75 s first. Touching it is a "Bump!" (it gets shoved ahead). It never weaves
              into a chariot that is already beside it.
     turning post   a marked "rein in" zone (440 px of chevrons), then the post's line. Cross the line faster than
              330 px/s: "Skid!" (a bump, a spin, down to 100 px/s). At the right speed: "Clean turn!".
     sock     looks like a branch pole, but holds the Thief's smelly sock. Grabbing it: "Yuck!" (tthBonk for the
              grabber, the arm rests 1 s). Just don't grab it.
     Everything is telegraphed at least 0.6 s: static things scroll in from the right edge (0.9 s away even in a
     boost), and a one-way row (two amphorae side by side, or a hurdle: it may take two lane changes) blinks "!" at
     the edge of its blocked lanes 0.55 s before it scrolls in.
     In a calm moment (card, cutscene, idle) nothing moves or drops; with nobody playing the horses stop.
     A lane change that clears a thing by less than 130 px (about 0.3 s) is a "Close one!" (the crowd cheers).
   GOLD HELP (announced with tthHelp; per lap)
     3 branches missed in the right lane   a golden hook: just HOLD the button, it grabs by itself (never a sock);
                                           it flies out at once, so even a quick tap at the right moment grabs
     3 branches missed in the wrong lane   a long golden hook: it reaches the next lane too
     3 crashes in a lap                    a clearer track (45% of the junk beats stay empty)
     2 skids by the same driver            the horses slow for turns by themselves
     3 whiffs at the wreath (or 16 s)      a slower swing and a bigger ring; 6 whiffs (or 30 s): the golden hook
                                           (6 taps too quick to swing the hook out count as 3 whiffs: for mashers)
     60 s in one lap's chase               the crowd throws a branch every 8 s while the chariot is moving
   The era can never be cleared alone: an idle driver stops the chariot; an idle grabber never takes the wreath.
   HISTORY (the news line and his taunts): the first Olympics in 776 BC had one event, a foot race of about 192 m;
   chariot races joined in 680 BC; winners got a wreath of olive leaves, not gold.
   Stats (st.stats.olympics): laps [s], branches, missed, crashes, skids, whiffs, socks, mud, close (close calls).
   Names: tthOly* / TTHOLY*; sounds Sfx.extra.tthOly*. All state lives in st.ph (fresh every start); gameplay
   randomness only through tthRand(). The brain (js/cpu/levels/world30/tth-olympics.js) reads TTHOLY and st.ph. */
const TTHOLY = {
  chX: 236,                              // the chariot's spot on screen (the car's centre)
  laneY: [356, 420, 484], laneH: 64,     // the wheel line of each lane
  trackTop: 318,
  front: 124, back: 34, floor: 26,       // the rig ahead of / behind the car's centre; the car's floor over the ground
  laps: [
    { need: 10, vMax: 440, gap: 500, branchEvery: 3, postFirst: 10, postEvery: 16, sock: 0, swing: 2.0, weave: 0, junk: 4,
      haz: { a1: 5, a2: 2, mud: 3 }, fact: '776 BC: the first Olympics had ONE event, a 192 m foot race!' },
    { need: 11, vMax: 470, gap: 480, branchEvery: 3, postFirst: 8, postEvery: 15, sock: 0.16, swing: 1.75, weave: 3.4, junk: 6,
      haz: { a1: 3, a2: 2, hu: 2, mud: 2, disc: 4 }, fact: 'Chariot races joined the Olympics in 680 BC: 96 years later!' },
    { need: 12, vMax: 500, gap: 460, branchEvery: 3, postFirst: 7, postEvery: 13, sock: 0.22, swing: 1.55, weave: 2.6, junk: 0,
      haz: { a1: 3, a2: 2, hu: 2, mud: 1, disc: 3, rival: 4 }, fact: 'Olympic winners got a wreath of olive leaves, not gold.' },
  ],
  acc: 420, brake: 640, decay: 75, vRein: 150, vBoost: 690, boostT: 1.3, spurT: 1.2,
  laneT: 0.16, laneRepeat: 0.32,
  crashK: 0.4, crashMin: 120, wobT: 0.75, mudV: 210, mudLen: 190, closeD: 130,
  skidV: 330, zone: 440, skidT: 1.0, skidTo: 100,
  hookDx: 104, hookUp: 96, handDx: -12, handUp: 42,             // the hook's tip at full reach; the grabber's hand
  reachUp: 0.2, reachDown: 0.14, minReach: 0.6, winBack: 56, winFront: 60, winLead: 0.13, swipeT: 0.16, cool: 0.3, whiffCool: 0.55, sockStun: 1.0,
  tease: { rope: 70, amp: 1.2, R: 30, goldR: 46, goldSlow: 1.45, keepV: 380, lagMax: 300, tell: 0.8, move: 0.4, s: 0.62 },
  disc: { v: 170, warn: 0.8 }, rowWarn: 0.55,
  rival: { v: 215, tell: 0.75, move: 0.35, every: [1.5, 2.3], shove: 0.8 },
  gear: { fall: 1.1, every: 0.75 },
  gold: { hook: 3, lane: 3, crash: 3, skid: 2, whiff: 3, whiff2: 6, taps: 6, teaseT: 16, teaseT2: 30, teaseT3: 45, chaseT: 60, chaseEvery: 8, clearK: 0.45 },
  wonT: 2.1,
};
const TTHOLY_TAUNTS = ['Too slow, slowpokes!', 'My horse has a JET! Ha ha!', 'Chariots, 96 years early. You\'re welcome!', 'One foot race? Boring! I added chariots!',
  'Giddy-up! Ha ha ha!', 'Mind the pottery!'];
const tthOlyLaneY = ly => TTHOLY.laneY[0] + ly * TTHOLY.laneH;
const tthOlyLapK = ph => TTHOLY.laps[Math.min(ph.lap, TTHOLY.laps.length - 1)];
// the action button in a hint: on touch it is named by its word ("the grab button")
const tthOlyAct = (st, id) => (tthDev(id) === 'touch' ? 'the ' + (id === st.ph.driver ? 'gallop' : 'grab') + ' button' : tthKey(id, 'act'));
// the hook's tip at full reach (world): where a branch is taken and where the wreath must swing to
const tthOlyTip = ph => ({ x: ph.x + TTHOLY.hookDx, y: tthOlyLaneY(ph.ly) - TTHOLY.hookUp });
// a hint, at most once every `again` s per key
function tthOlyTipOnce(st, id, key, text, again = 8, o = {}) {
  const ph = st.ph, k = id + key;
  if (ph.tipT[k] != null && st.phT - ph.tipT[k] < again) return;
  ph.tipT[k] = st.phT;
  tthHint(st, id, text, o);
}

/* ---------- the track: beats of junk and olive branches, made as the chariot comes near ---------- */
function tthOlyNewGen(x, LK) { return { on: true, x, n: 0, sinceB: 1, post: LK.postFirst, skip: 0, free: -1, one: false, lastB: -1, rivalCD: 3 }; }
function tthOlyBeat(st) {
  const ph = st.ph, g = ph.gen, LK = tthOlyLapK(ph), K = TTHOLY, R = tthRand, x = g.x;
  const add = o => { ph.obs.push(o); return o; };
  const wasOne = g.one, wasFree = g.free;
  g.n++; g.one = false; g.free = -1; g.rivalCD--;
  let gap = LK.gap + R() * 60;
  // a turning post: the "rein in" zone, then its line; the next beat is a branch (slow and easy)
  if (g.n >= g.post && g.skip <= 0) {
    g.post = g.n + LK.postEvery;
    add({ kind: 'post', x: x + K.zone, lane: -1 });
    g.x = x + K.zone + 330; g.sinceB = LK.branchEvery;
    return;
  }
  // an olive branch every few beats (after a one-way row: in a lane next to its free lane; not the same lane twice mostly)
  if (++g.sinceB >= LK.branchEvery) {
    g.sinceB = 0;
    let lanes = [0, 1, 2].filter(l => !wasOne || Math.abs(l - wasFree) <= 1);
    if (lanes.length > 1 && R() < 0.7) lanes = lanes.filter(l => l !== g.lastB);
    const lane = lanes[Math.floor(R() * lanes.length)];
    add({ kind: 'branch', x, lane, sock: false });
    g.lastB = lane; g.x = x + gap;
    return;
  }
  g.x = x + gap;
  if (g.skip > 0) { g.skip--; return; }                      // room for a rival chariot
  if (ph.gold.clear && R() < K.gold.clearK) return;          // gold help: a clearer track
  // one of the Thief's old socks on a branch pole
  if (LK.sock && R() < LK.sock) { add({ kind: 'branch', x, lane: Math.floor(R() * 3), sock: true }); return; }
  let tot = 0, kind = 'a1';
  for (const k in LK.haz) tot += LK.haz[k];
  let r = R() * tot;
  for (const k in LK.haz) { if ((r -= LK.haz[k]) < 0) { kind = k; break; } }
  if (kind === 'rival' && (g.rivalCD > 0 || g.post - g.n < 4)) kind = 'a1';
  if ((kind === 'a2' || kind === 'hu') && wasOne) kind = 'a1';   // never two one-way rows in a row
  const any = () => Math.floor(R() * 3), mine = k => (R() < k ? ph.lane : any());
  switch (kind) {
    case 'a1': add({ kind: 'amph', x, lane: mine(0.5), r: 17 }); break;
    case 'a2': { const free = any(); for (let l = 0; l < 3; l++) if (l !== free) add({ kind: 'amph', x: x + (R() - 0.5) * 50, lane: l, r: 17, warn: true }); g.one = true; g.free = free; g.x += 70; break; }
    case 'hu': { const top = R() < 0.5 ? 0 : 1; add({ kind: 'hurdle', x, lane: top, r: 18, warn: true }); g.one = true; g.free = top ? 0 : 2; g.x += 70; break; }
    case 'mud': { const lane = any(); add({ kind: 'mud', x, lane, len: K.mudLen }); if (R() < 0.5) add({ kind: 'amph', x: x + 95, lane: (lane + 1 + Math.floor(R() * 2)) % 3, r: 17 }); break; }
    case 'disc': add({ kind: 'disc', x: x + 120, lane: mine(0.6), r: 15, roll: false, rot: 0 }); break;
    case 'rival': { const lane = any(); add({ kind: 'rival', x, lane, ly: lane, v: K.rival.v, gal: R() * 6, wheel: 0, tell: 0, dir: 0, next: 1.2 + R(), shove: 0, wob: 0 }); g.skip = 2; g.rivalCD = 8; break; }
  }
}

/* ---------- the driver: lanes and pace ---------- */
function tthOlyDrive(st, dt) {
  const ph = st.ph, K = TTHOLY, p = G.players[ph.driver], inp = p.input, LK = tthOlyLapK(ph);
  const frozen = ph.mode === 'won' || ph.mode === 'done';
  // lanes: one per press, a held button repeats
  const up = !frozen && tthUp(p), dn = !frozen && !!inp.down && !up;
  let d = 0;
  if (up && !ph.prevUp) { d = -1; ph.repT = 0; } else if (dn && !ph.prevDn) { d = 1; ph.repT = 0; }
  else if (up || dn) { if ((ph.repT += dt) >= K.laneRepeat) { ph.repT = 0; d = up ? -1 : 1; } }
  ph.prevUp = up; ph.prevDn = dn; p.pendingJump = false;
  if (d && ph.spin <= 0) {
    const to = clamp(ph.lane + d, 0, 2);
    if (to !== ph.lane) { ph.laneFrom = ph.lane; ph.lane = to; ph.laneX = ph.x; ph.lean = d; Sfx.play('tthOlyLane'); }
    else ph.edge = 0.25;
  }
  ph.ly = approach(ph.ly, ph.lane, dt / K.laneT);
  if (ph.ly === ph.lane) ph.lean = 0;
  // pace
  if (p.pendingAct) { p.pendingAct = false; if (!frozen) { ph.spurT = K.spurT; if (ph.v < 200) Sfx.play('tthOlyYah', p.id); } }
  ph.spurT = Math.max(0, ph.spurT - dt); ph.boostT = Math.max(0, ph.boostT - dt);
  const rein = !frozen && !!inp.left, go = !frozen && !rein && (inp.right || inp.act || ph.spurT > 0);
  const top = LK.vMax;
  let v = ph.v;
  if (frozen) v = approach(v, 0, 400 * dt);
  else if (st.idle) v = approach(v, 0, 260 * dt);
  else if (ph.spin > 0) v = approach(v, K.skidTo, 900 * dt);
  else if (rein) v = v > K.vRein ? approach(v, K.vRein, K.brake * dt) : approach(v, 0, K.decay * dt);
  else if (ph.boostT > 0) v = approach(v, K.vBoost, 1300 * dt);
  else if (go) v = approach(v, top, (v > top ? 320 : K.acc) * dt);
  else v = approach(v, 0, (v > top ? 320 : K.decay) * dt);
  if (ph.inMud) v = Math.min(v, approach(ph.v, K.mudV, 1600 * dt));
  // gold help: the horses slow for a turn by themselves
  if (ph.gold.turn[ph.driver] && ph.postD < K.zone + 60 && v > K.skidV - 30) v = Math.min(v, approach(ph.v, K.skidV - 30, K.brake * dt));
  if (go && ph.v < 40 && v >= 40 && !frozen) { Sfx.play('tthOlyNeigh'); ph.rear = 0.4; }
  ph.v = v; ph.x += v * dt;
  for (const q of st.pops) q.x += v * dt;                  // pop words ride along with the chariot
  ph.gal += dt * (v > 20 ? 5 + v / 34 : 0); ph.wheel += v * dt / 15;
  ph.wob = Math.max(0, ph.wob - dt); ph.spin = Math.max(0, ph.spin - dt); ph.edge = Math.max(0, ph.edge - dt); ph.rear = Math.max(0, ph.rear - dt);
  // hooves and dust
  if (v > 60 && (ph.hoofT -= dt * v / 420) <= 0) { ph.hoofT = 0.2; Sfx.play('tthOlyHoof'); }
  if (v > 140 && (ph.dustT -= dt) <= 0) {
    ph.dustT = ph.boostT > 0 ? 0.03 : 0.06;
    const y = tthOlyLaneY(ph.ly);
    G.particles.push({ x: ph.x - 10 + Math.random() * 90, y: y - 2 - Math.random() * 6, vx: -v * (0.5 + Math.random() * 0.4), vy: -20 - Math.random() * 50, life: 0.45, max: 0.45,
      col: ph.inMud ? '#5b3a2a' : '#b98f5e', size: 1.2 + Math.random() * (ph.inMud ? 2.6 : 1.4), grav: 60, kind: 'dot' });
  }
}

/* ---------- the grabber: hold to reach out, let go to snatch ---------- */
function tthOlyGrab(st, dt) {
  const ph = st.ph, K = TTHOLY, g = G.players[1 - ph.driver];
  g.pendingAct = false; g.pendingJump = false;
  ph.cool = Math.max(0, ph.cool - dt); ph.stunT = Math.max(0, ph.stunT - dt); ph.swipe = Math.max(0, ph.swipe - dt);
  const can = ph.cool <= 0 && ph.stunT <= 0 && (ph.mode === 'chase' || ph.mode === 'tease' || ph.mode === 'flee' || ph.mode === 'toLine' || ph.mode === 'start');
  if (g.input.act && can) {
    if (!ph.held) { ph.held = true; Sfx.play('tthOlyReach', g.id); }
    ph.reach = Math.min(1, ph.reach + dt / (ph.gold.hook ? K.reachUp * 0.25 : K.reachUp));
    // gold help: the golden hook flies out at once (a quick tap counts too) and grabs by itself while it is out
    if (ph.gold.hook && ph.reach >= K.minReach) tthOlySnatch(st, true);
  } else {
    if (ph.held) {
      ph.held = false;
      if (can && ph.reach >= K.minReach) tthOlySnatch(st, false);
      else if (can && !ph.gold.hook && ph.mode !== 'start') {
        // a tap too quick for the hook to swing out: say so; a masher at the wreath gets the gold help sooner
        tthOlyTipOnce(st, g.id, 'hold', 'HOLD ' + tthOlyAct(st, g.id) + ' a moment, then let go!', 6);
        if (++ph.miss.tap % K.gold.taps === 0 && ph.mode === 'tease' && ph.tease && ph.tease.live) { ph.miss.whiff += K.gold.whiff; tthOlyTeaseGold(st); }
      }
    }
    ph.reach = Math.max(0, ph.reach - dt / K.reachDown);
  }
}
// the branch (or sock) the hook could take right now
function tthOlyInReach(st, noSock) {
  const ph = st.ph, K = TTHOLY, hookX = ph.x + K.hookDx, tol = ph.gold.long ? 1.2 : 0.55;
  let best = null;
  for (const o of ph.obs) {
    if (o.kind !== 'branch' || o.got || o.passed || (noSock && o.sock) || Math.abs(ph.ly - o.lane) >= tol) continue;
    const d = o.x - hookX;
    if (d > -K.winBack && d < K.winFront + ph.v * K.winLead && (!best || Math.abs(d) < Math.abs(best.x - hookX))) best = o;
  }
  return best;
}
// the dangling wreath (world) and whether the hook can take it
function tthOlyWreathAt(st) {
  const ph = st.ph, t = ph.tease, c = st.thief, K = TTHOLY.tease;
  if (!t) return null;
  const pv = tthThiefPts(c).claw, th = -K.amp * Math.cos(t.phi), L = K.rope * t.out;
  return { px: pv.x, py: pv.y, x: pv.x + Math.sin(th) * L, y: pv.y + Math.cos(th) * L, th };
}
function tthOlyWreathNear(st) {
  const ph = st.ph, t = ph.tease;
  if (!t || !t.live) return false;
  const w = tthOlyWreathAt(st), tip = tthOlyTip(ph), R = ph.gold.swing ? TTHOLY.tease.goldR : TTHOLY.tease.R;
  return Math.hypot(w.x - tip.x, w.y - tip.y) < R;
}
function tthOlySnatch(st, auto) {
  const ph = st.ph, K = TTHOLY, g = G.players[1 - ph.driver], s = tthStats(st), tip = tthOlyTip(ph);
  const o = tthOlyInReach(st, auto);
  if (o) {
    o.got = true; o.gotT = 0; ph.swipe = K.swipeT; ph.cool = K.cool; ph.held = false; ph.reach = Math.min(ph.reach, 0.5);
    if (o.sock) {
      s.socks++; ph.stunT = K.sockStun; ph.v *= 0.8;
      tthBonk(st, g, { still: true, word: 'Yuck! A sock!', kind: 'sock', at: { x: tip.x, y: tip.y - 20 } });
      Sfx.play('tthOlyYuck'); tthReact(st, 'happy', 'Ha! My smelly old sock!', 1.8); st.thief.pose = 'laugh'; ph.poseT = 1.6;
      return true;
    }
    ph.got++; s.branches++; ph.boostT = K.boostT; ph.cheerT = 1.2; ph.leafT = 0.5;
    tthPop(st, tip.x + 120, tip.y - 20, ph.got >= ph.need ? 'Caught up!' : s.branches === 1 ? 'Olive boost!' : 'Boost!', '#bff29a', 22);
    FX.leaves(tip.x, tip.y, 14); FX.ring(tip.x, tip.y, 52, '#e8dca4', 3, 0.3); FX.hit(tip.x, tip.y, { k: 0.7, col: '#e8dca4' });
    Sfx.play('tthOlyGrab', g.id); rumble(g.id, 0.3, 0.5, 120);
    return true;
  }
  if (tthOlyWreathNear(st)) { tthOlyTakeWreath(st); return true; }
  if (auto) return false;
  // a snatch at nothing: the arm rests a moment
  ph.swipe = K.swipeT; ph.cool = K.whiffCool; ph.reach = Math.min(ph.reach, 0.5); Sfx.play('tthOlySwish');
  if (ph.tease && ph.tease.live && ph.mode === 'tease') {
    ph.miss.whiff++; s.whiffs++;
    tthPop(st, tip.x, tip.y - 24, 'Whiff!', '#ffffff', 20);
    if (ph.miss.whiff === 1) tthReact(st, 'happy', 'Missed! Ha ha!', 1.4);
    tthOlyTeaseGold(st);
  }
  return false;
}
function tthOlyTeaseGold(st) {
  const ph = st.ph, K = TTHOLY.gold, g = 1 - ph.driver, t = ph.tease;
  if (!ph.gold.swing && (ph.miss.whiff >= K.whiff || t.T >= K.teaseT)) {
    ph.gold.swing = 1;
    tthHelp(st, 'Gold help: a slower swing and a bigger ring!', { id: g, hint: 'Let go when the ring turns gold!' });
  } else if (ph.gold.swing && !ph.gold.hook && (ph.miss.whiff >= K.whiff2 || t.T >= K.teaseT2)) {
    ph.gold.hook = true;
    tthHelp(st, 'Gold help: a golden hook! Just HOLD the button.', { id: g, hint: 'Just hold ' + tthOlyAct(st, g) + '!' });
  }
}
// the snatch at the wreath: a ribbon (laps 1 and 2), then the whole wreath
function tthOlyTakeWreath(st) {
  const ph = st.ph, K = TTHOLY, g = G.players[1 - ph.driver], s = tthStats(st), c = st.thief, tip = tthOlyTip(ph), last = ph.lap >= K.laps.length - 1;
  ph.swipe = K.swipeT; ph.cool = 0.6; ph.held = false; ph.cheerT = 2.5;
  rumble(0, 0.7, 0.7, 260); rumble(1, 0.7, 0.7, 260);
  if (!reduceMotion) G.shake = Math.max(G.shake, last ? 0.5 : 0.3);
  for (let k = 0; k < (last ? 40 : 16); k++) confetti(tip.x + (Math.random() - 0.5) * 80, tip.y);
  s.laps.push(Math.round((st.phT - ph.lapT0) * 10) / 10);
  st.hints[0] = null; st.hints[1] = null;
  if (!last) {
    ph.ribbons++; ph.mode = 'flee'; ph.modeT = 0; ph.flee = { n: tthOlyLapK(ph).junk, dropT: 1.0, endT: 0 }; ph.tease.live = false; ph.tease.yank = 0.01;
    tthPop(st, tip.x + 50, tip.y - 30, 'RRRIP! A ribbon!', '#ff8fc7', 28);
    tthNews(st, 'A ribbon! He yanked the wreath away. After him!', false, 3);
    tthReact(st, 'shocked', ph.ribbons === 1 ? 'Hey! My ribbon! Hands off!' : 'Not AGAIN! Eat my junk!', 2); c.pose = 'shock'; ph.poseT = 1.2;
    Sfx.play('tthOlyRip', g.id); Sfx.play('tthOlyCheer');
    tthCelebrate(st, 0.8);
    return;
  }
  ph.mode = 'won'; ph.modeT = 0; ph.wreathOn = true; ph.tease.live = false; ph.tease = null; ph.reach = 1;
  tthPop(st, tip.x + 40, tip.y - 34, 'THE WREATH!', C.gold, 34);
  tthReact(st, 'shocked', 'NOOO! My shiny wreath!', 2.2); c.pose = 'shock'; c.item = null;
  Sfx.play('tthOlyWin'); Sfx.play('tthOlyCheer');
  tthCelebrate(st, K.wonT + 0.3);
}

/* ---------- soft fails ---------- */
function tthOlyShards(x, y, col, n, v) {
  FX.hit(x, y - 20, { k: 1.2, col: '#ffe0a0' }); FX.dust(x, y - 2, 0, 8); FX.shards(x, y - 20, n, [col, '#f2c890', '#2a2233'], 300);
}
function tthOlyCrash(st, o, word) {
  const ph = st.ph, K = TTHOLY, s = tthStats(st), y = tthOlyLaneY(o.kind === 'rival' ? o.ly : o.lane);
  if (o.kind !== 'rival') { o.dead = true; tthOlyShards(o.x, y, o.kind === 'gear' ? '#d9a441' : o.kind === 'disc' ? '#c98a3a' : o.kind === 'hurdle' ? '#f4f0e6' : '#d9773a', 12, ph.v); }
  Sfx.play('tthOlyCrash');
  if (!tthBump(st, { word, x: Math.min(o.x, ph.x + K.front), y: y - 60, kind: o.kind })) { ph.v *= 0.85; return false; }
  ph.v = Math.max(K.crashMin, ph.v * K.crashK); ph.wob = K.wobT; ph.boostT = 0; ph.spurT = 0;
  ph.miss.crash++; s.crashes++;
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.3);
  if (ph.miss.crash >= K.gold.crash && !ph.gold.clear) { ph.gold.clear = true; tthHelp(st, 'Gold help: a clearer track for this lap!'); }
  return true;
}

/* ---------- everything on the track ---------- */
function tthOlyWorld(st, dt) {
  const ph = st.ph, K = TTHOLY, s = tthStats(st), g = ph.gen, calm = tthCalm(st);
  while (g.on && g.x < st.cam.x + W + 240) tthOlyBeat(st);
  const front = ph.x + K.front, back = ph.x - K.back, hookX = ph.x + K.hookDx;
  const inLane = l => Math.abs(ph.ly - l) < 0.55;
  ph.inMud = false; ph.postD = Infinity;
  for (const o of ph.obs) {
    if (o.dead) { o.deadT = (o.deadT || 0) + dt; continue; }
    // a close call: the chariot left this thing's lane with less than K.closeD px to spare
    if (o.r && !o.by && o.kind !== 'rival' && o.x + o.r < back) {
      o.by = true;
      const was = o.lane === ph.laneFrom || (o.kind === 'hurdle' && o.lane + 1 === ph.laneFrom);
      if (was && ph.lane !== ph.laneFrom && !(o.fall > 0) && o.x - o.r - (ph.laneX + K.front) < K.closeD && st.phT - ph.closeAt > 2.5 && !calm) {
        ph.closeAt = st.phT; s.close++; ph.cheerT = Math.max(ph.cheerT, 0.7);
        tthPop(st, ph.x + 50, tthOlyLaneY(ph.ly) - 84, 'Close one!', '#ffe08a', 20); Sfx.play('tthOlyWhoa');
        if (!reduceMotion) G.shake = Math.max(G.shake, 0.08);
      }
    }
    switch (o.kind) {
      case 'amph': case 'hurdle':
        if (front > o.x - o.r && back < o.x + o.r && (inLane(o.lane) || (o.kind === 'hurdle' && inLane(o.lane + 1)))) tthOlyCrash(st, o, 'Crash!');
        break;
      case 'gear':
        if (o.fall > 0) {
          if (!calm) o.fall -= dt;
          if (o.fall <= 0) { Sfx.play('tthOlyGear'); FX.boom(o.x, tthOlyLaneY(o.lane) - 6, 0.5); if (!reduceMotion) G.shake = Math.max(G.shake, 0.08); }
        } else if (front > o.x - o.r && back < o.x + o.r && inLane(o.lane)) tthOlyCrash(st, o, 'Clonk!');
        break;
      case 'disc':
        if (!o.roll && o.x < st.cam.x + W - 6) { o.roll = true; Sfx.play('tthOlyDisc'); }
        if (o.roll && !calm) { o.x -= K.disc.v * dt; o.rot -= dt * 9; }
        if (front > o.x - o.r && back < o.x + o.r && inLane(o.lane)) tthOlyCrash(st, o, 'Clang!');
        break;
      case 'mud':
        if (front > o.x && back < o.x + o.len && inLane(o.lane)) {
          ph.inMud = true;
          if (!o.hit) { o.hit = true; s.mud++; tthPop(st, front - 30, tthOlyLaneY(o.lane) - 70, 'Splat! Mud!', '#c79a6a', 20); Sfx.play('tthOlySplat'); FX.splash(front - 20, tthOlyLaneY(o.lane), 1.4, '#8a5a34'); }
        }
        break;
      case 'rival': tthOlyRival(st, o, dt, calm); break;
      case 'post':
        if (!o.done) {
          ph.postD = Math.min(ph.postD, o.x - front);
          if (front >= o.x) {
            o.done = true;
            if (ph.v > K.skidV) {
              Sfx.play('tthOlySkid');
              if (tthBump(st, { word: 'Skid!', x: ph.x + 40, y: tthOlyLaneY(ph.ly) - 70, kind: 'skid' })) {
                FX.dust(ph.x + 10, tthOlyLaneY(ph.ly), 0, 16); ph.spin = K.skidT; ph.boostT = 0; ph.spurT = 0; s.skids++;
                if (!reduceMotion) G.shake = Math.max(G.shake, 0.35);
                if (++ph.skids[ph.driver] >= K.gold.skid && !ph.gold.turn[ph.driver]) { ph.gold.turn[ph.driver] = true; tthHelp(st, 'Gold help: the horses slow down for turns by themselves.'); }
              }
            } else { tthPop(st, ph.x + 40, tthOlyLaneY(ph.ly) - 76, 'Clean turn!', '#bff29a', 20); ph.cheerT = Math.max(ph.cheerT, 0.8); Sfx.play('tthDing'); }
          }
        }
        break;
      case 'line':
        if (!o.done && front >= o.x) { o.done = true; tthOlyLapLine(st); }
        break;
      case 'branch':
        if (o.got) { o.gotT += dt; break; }
        if (!o.passed && o.x < hookX - K.winBack - 4) {
          o.passed = true;
          if (!o.sock && ph.mode === 'chase') {
            s.missed++;
            const mine = Math.abs(ph.ly - o.lane) < (ph.gold.long ? 1.2 : 0.55), grab = 1 - ph.driver;
            if (mine) {
              tthPop(st, hookX - 40, tthOlyLaneY(ph.ly) - K.hookUp - 20, 'Missed!', '#ffffff', 18);
              if (++ph.miss.hook >= K.gold.hook && !ph.gold.hook) {
                ph.gold.hook = true;
                tthHelp(st, 'Gold help: a golden hook! Just HOLD the button.', { id: grab, hint: 'Just hold ' + tthOlyAct(st, grab) + '!' });
              } else if (!ph.gold.hook) tthOlyTipOnce(st, grab, 'late', 'Hold ' + tthOlyAct(st, grab) + ' early, let go AT the branch!', 7);
            } else if (++ph.miss.lane >= K.gold.lane && !ph.gold.long) {
              ph.gold.long = true;
              tthHelp(st, 'Gold help: a long golden hook! It reaches the next lane too.');
            } else if (!ph.gold.long) tthOlyTipOnce(st, ph.driver, 'lane', 'Steer under the olive branches! ' + tthKey(ph.driver, 'up') + ' / ' + tthKey(ph.driver, 'down'), 7, { cpu: null });
          }
        }
        break;
    }
  }
  if ((ph.cullT -= dt) <= 0) { ph.cullT = 0.5; const lo = st.cam.x - 320; ph.obs = ph.obs.filter(o => o.x + (o.len || 0) > lo && !(o.dead && o.deadT > 0.5)); }
}
// a rival chariot: slower than a gallop, weaves with a 0.75 s tell, never into a chariot already beside it
function tthOlyRival(st, o, dt, calm) {
  const ph = st.ph, K = TTHOLY, RK = K.rival;
  const overlap = o.x - K.back < ph.x + K.front + 6 && o.x + K.front > ph.x - K.back - 6;
  if (!calm) {
    o.shove = Math.max(0, o.shove - dt); o.wob = Math.max(0, o.wob - dt);
    const v = o.shove > 0 ? 470 : o.v;
    o.x += v * dt; o.gal += dt * (5 + v / 34); o.wheel += v * dt / 15;
    const seen = o.x < st.cam.x + W - 40 && o.x > st.cam.x + 40;
    if (o.tell > 0) {
      if ((o.tell -= dt) <= 0) {
        const to = o.lane + o.dir;
        if (overlap && Math.abs(ph.ly - to) < 0.9) o.next = 0.5; else o.lane = to;
        o.dir = 0;
      }
    } else if (seen && o.ly === o.lane && (o.next -= dt) <= 0) {
      o.next = RK.every[0] + tthRand() * (RK.every[1] - RK.every[0]);
      const dir = o.lane === 0 ? 1 : o.lane === 2 ? -1 : tthRand() < 0.5 ? -1 : 1;
      if (!(overlap && Math.abs(ph.ly - (o.lane + dir)) < 0.9)) { o.dir = dir; o.tell = RK.tell; }
    }
    o.ly = approach(o.ly, o.lane, dt / RK.move);
  }
  if (overlap && Math.abs(ph.ly - o.ly) < 0.62) {
    const side = Math.abs(ph.x - o.x) < 110;
    if (tthOlyCrash(st, o, 'Bump!')) { ph.v = Math.min(ph.v, o.v - 50); o.wob = 0.6; }
    o.shove = Math.max(o.shove, RK.shove);
    if (side && ph.lane !== ph.laneFrom && Math.abs(o.ly - ph.laneFrom) > 0.5) ph.lane = ph.laneFrom;   // bounced back to its own lane
  }
}

/* ---------- the lap line ---------- */
function tthOlyLapLine(st) {
  const ph = st.ph, K = TTHOLY;
  ph.lap++;
  const LK = tthOlyLapK(ph);
  ph.got = 0; ph.need = LK.need; ph.mode = 'chase'; ph.modeT = 0; ph.chaseT = 0; ph.freeT = 0; ph.lapT0 = st.phT;
  ph.miss = { hook: 0, lane: 0, crash: 0, whiff: 0, tap: 0 };
  ph.gold.hook = false; ph.gold.long = false; ph.gold.clear = false; ph.gold.swing = 0; ph.gold.crowd = false;
  ph.gen = tthOlyNewGen(ph.x + 1150, LK);
  ph.held = false; ph.reach = 0; ph.cool = 0.4; ph.spurT = 0; ph.prevUp = true; ph.prevDn = true; ph.tease = null; ph.tipT = {};
  tthNext(st);
  tthNews(st, ph.lap === 1 ? 'Lap 2 of 3: faster! Mind the hurdles!' : 'Last lap! Here come the other chariots!', false, 2.8);
  ph.newsQ = { text: LK.fact, at: st.phT + 3 };
  ph.cheerT = 1.5; Sfx.play('tthOlyHorn');
  ph.tauntT = 5; ph.hintT = 0;
}

/* ---------- the flow: chase, tease, flee, lap line, the win; the Thief ---------- */
function tthOlyFlow(st, dt) {
  const ph = st.ph, K = TTHOLY, c = st.thief, LK = tthOlyLapK(ph), s = tthStats(st);
  ph.modeT += dt;
  ph.cheerT = Math.max(0, ph.cheerT - dt); ph.poseT = Math.max(0, ph.poseT - dt); ph.leafT = Math.max(0, ph.leafT - dt);
  if (ph.newsQ && st.phT >= ph.newsQ.at && ph.mode === 'chase') { tthNews(st, ph.newsQ.text, false, 5); ph.newsQ = null; }   // the lap's history fact, a little later
  if (ph.mode === 'start' && ph.v > 30) { ph.mode = 'chase'; ph.modeT = 0; ph.gen = tthOlyNewGen(ph.x + 1000, LK); ph.lapT0 = st.phT; Sfx.play('tthOlyHorn'); ph.cheerT = 1.5; }
  if (ph.mode === 'chase') {
    if (!st.idle) ph.chaseT += dt;
    // gold help for a long lap: the crowd throws a branch now and then (only to a chariot that is moving)
    if (ph.chaseT > K.gold.chaseT && ph.v > 100 && !st.idle && ph.got < ph.need && (ph.freeT += dt) >= K.gold.chaseEvery) {
      ph.freeT = 0; ph.got++; ph.leafT = 0.5; ph.cheerT = 1;
      if (!ph.gold.crowd) { ph.gold.crowd = true; tthHelp(st, 'Gold help: the crowd throws you olive branches!'); }
      else { tthPop(st, ph.x + 40, tthOlyLaneY(ph.ly) - 120, 'From the crowd!', C.gold, 20); Sfx.play('tthDing'); }
    }
    if (ph.got >= ph.need) {
      ph.mode = 'tease'; ph.modeT = 0; ph.gen.on = false; ph.miss.whiff = 0; ph.miss.tap = 0;
      ph.tease = { phi: Math.PI, out: 0, live: false, lane: ph.lane, ly: ph.lane, lag: 0, wT: 2.6, tell: 0, dir: 0, T: 0, yank: 0, hintT: 0 };
      c.item = null;
      tthSay(st, ['Want it? Come and get it!', 'Look! Shiny! Can\'t reach!', 'Last lap! You\'ll NEVER get it!'][Math.min(ph.lap, 2)], 2.4);
      tthNews(st, 'You caught up! Stay under him and snatch the wreath!', false, 3.4);
      Sfx.play('tthOlyTease');
    } else if (!tthCalm(st) && (ph.tauntT -= dt) <= 0 && !st.say) {
      ph.tauntT = 9 + tthRand() * 4;
      tthSay(st, TTHOLY_TAUNTS[ph.tauntN++ % TTHOLY_TAUNTS.length], 2.2); c.pose = 'laugh'; ph.poseT = 1.5;
    }
  }
  if (ph.mode === 'tease') {
    const t = ph.tease, TK = K.tease;
    if (!st.idle) t.T += dt;
    t.out = Math.min(1, t.out + dt / 0.8);
    const period = LK.swing * (ph.gold.swing ? TK.goldSlow : 1);
    t.phi = (t.phi + dt * 2 * Math.PI / period) % (2 * Math.PI);
    // he drifts ahead of a slow chariot, and comes back to a fast one
    // (gold help for somebody who drives in fits and starts: his jets tire, and he hangs over the horses however slow they are)
    if (t.live && !t.tired && t.T >= K.gold.teaseT3) { t.tired = true; t.tell = 0; tthHelp(st, 'Gold help: his jets are tired! Now he can\'t get away.'); }
    if (t.tired) { t.lag = approach(t.lag, 0, 160 * dt); if (Math.abs(t.ly - t.lane) < 0.01) t.lane = ph.lane; }
    else t.lag = clamp(t.lag + (TK.keepV - ph.v) * dt * (ph.v < TK.keepV ? 0.9 : 1.6), 0, TK.lagMax);
    // from lap 2: he weaves to another lane (an arrow first)
    if (LK.weave && t.live && !t.tired && !tthCalm(st)) {
      if (t.tell > 0) { if ((t.tell -= dt) <= 0) { t.lane += t.dir; t.dir = 0; Sfx.play('tthOlyLane'); } }
      else if (t.ly === t.lane && (t.wT -= dt) <= 0) {
        t.wT = LK.weave + tthRand() * 1.2;
        t.dir = t.lane === 0 ? 1 : t.lane === 2 ? -1 : tthRand() < 0.5 ? -1 : 1; t.tell = TK.tell;
        Sfx.play('tthTick');
      }
    }
    t.ly = approach(t.ly, t.lane, dt / TK.move);
    if (t.live && !ph.gold.hook && (t.T >= K.gold.teaseT && !ph.gold.swing || t.T >= K.gold.teaseT2)) tthOlyTeaseGold(st);
  }
  if (ph.mode === 'flee') {
    const f = ph.flee;
    if (ph.tease) { ph.tease.yank += dt; if (ph.tease.yank > 0.5) { ph.tease = null; c.item = st.era.loot; } }
    if (!tthCalm(st) && ph.v > 60) {
      if (f.n > 0 && (f.dropT -= dt) <= 0) {
        f.dropT = K.gear.every; f.n--;
        const x = ph.x + K.front + Math.max(ph.v, 260) * K.gear.fall + 50;
        const near = ph.obs.filter(o => o.kind === 'gear' && Math.abs(o.x - x) < 330).map(o => o.lane);
        let lane = tthRand() < 0.6 ? ph.lane : Math.floor(tthRand() * 3);
        if (new Set(near.concat(lane)).size >= 3) lane = near[0];   // always one lane left open
        ph.obs.push({ kind: 'gear', x, lane, r: 16, fall: K.gear.fall, rot: tthRand() * 6 });
        Sfx.play('tthOlyDrop'); c.pose = 'laugh'; ph.poseT = 0.5;
      }
      if (f.n <= 0 && (f.endT += dt) > 1.3) {
        ph.mode = 'toLine'; ph.modeT = 0; ph.flee = null;
        ph.obs.push({ kind: 'line', x: st.cam.x + W + 420, lane: -1, n: ph.lap + 2 });
      }
    }
  }
  if (ph.mode === 'won') {
    if (ph.modeT >= K.wonT && ph.v < 8) {
      ph.mode = 'done';
      tthPhaseDone(st, { say: 'Bah! Real winners got OLIVE leaves anyway!', portal: { x: st.cam.x + 800, y: 196 } });
      ph.wreathOn = false;
      return;
    }
    if ((G.tickN % 7) === 0) confetti(st.cam.x + 80 + Math.random() * (W - 160), 200 + Math.random() * 60);
  }
  tthOlyThief(st, dt);
}
// where the Thief flies (world coords): ahead while they chase, low over the horses when he teases
function tthOlyThief(st, dt) {
  const ph = st.ph, K = TTHOLY, c = st.thief, t = ph.tease, k = 1 - Math.exp(-dt * 4.5);
  let tx, ty, s = 0.66, claw = 0.3, face = 1, flame = 1;
  const near = clamp(ph.got / Math.max(1, ph.need), 0, 1);
  if (ph.mode === 'tease' && t) {
    const TK = K.tease, tip = tthOlyTip({ x: ph.x, ly: t.ly });
    s = TK.s; claw = 1; face = -1; flame = t.tired ? 0.15 + 0.35 * (Math.sin(ph.t * 23) > 0.2 ? 1 : 0) : 0.6;
    tx = tip.x + Math.sin(TK.amp) * TK.rope + 16 * s + t.lag;
    ty = tip.y - Math.cos(TK.amp) * TK.rope - 52 * s;
    if (!t.live && Math.abs(c.x - tx) < 14 && Math.abs(c.y - ty) < 10 && t.out >= 1) t.live = true;
  } else if (ph.mode === 'flee') { tx = st.cam.x + 850; ty = 176; flame = 1.5; s = 0.62; }
  else if (ph.mode === 'won' || ph.mode === 'done') { tx = st.cam.x + 700; ty = 226; face = -1; flame = 0.5; }
  else { tx = st.cam.x + 850 - near * 150; ty = 232 + Math.sin(ph.t * 1.3) * 9; s = 0.62 + near * 0.06; if (st.say) face = -1; }
  c.x += ph.v * dt; c.x += (tx - c.x) * k; c.y += (ty - c.y) * k;
  c.s += (s - c.s) * k; c.claw += (claw - c.claw) * k; c.face = face; c.flame = flame; c.jet = true;
  if (ph.mode !== 'tease' && ph.mode !== 'won' && !ph.tease && !st.cut) c.item = st.era.loot;
  if (ph.poseT <= 0) c.pose = ph.mode === 'tease' ? (t && t.tell > 0 ? 'point' : 'laugh') : ph.mode === 'won' ? 'shock' : st.say ? 'point' : 'idle';
}

/* ---------- camera, seats, hints ---------- */
function tthOlySeat(ph, id) {
  return { dx: id === ph.driver ? 6 : -17, hop: 0 };
}
function tthOlyPlace(st, dt = DT) {
  const ph = st.ph, K = TTHOLY;
  const back = clamp((ph.v - 320) / 370, 0, 1) * 46;       // a fast chariot sits a little further back: more view ahead
  ph.camBack += (back - ph.camBack) * (1 - Math.exp(-dt * 3));
  st.cam.x = ph.x - K.chX + ph.camBack; st.cam.y = 0;
  if (Cam.on) Cam.lead = { x: 830, y: 520 };                // the picture keeps the track ahead in view
  const y = tthOlyLaneY(ph.ly);
  for (const p of G.players) {
    const seat = tthOlySeat(ph, p.id);
    p.x = ph.x + seat.dx - p.w / 2; p.y = y - K.floor - p.h - 3 - seat.hop;
    if (G.introT > 0 && p.id !== ph.driver) p.y -= 22;      // the era card: the two name tags stack instead of overlapping
    p.vx = 0; p.vy = 0; p.grounded = true; p.face = 1; p.alive = true; p.stun = 0; p.sx = 1; p.sy = 1;
    if ((p.blinkT = (p.blinkT || 0) - dt) <= 0) { p.blinkT = 2 + Math.random() * 2.5; p.blink = 0.12; } else p.blink = Math.max(0, (p.blink || 0) - dt);
  }
}
function tthOlyHints(st, dt) {
  const ph = st.ph, K = TTHOLY, d = ph.driver, g = 1 - d;
  if (tthCalm(st)) return;
  const R = tthKey(d, 'right'), U = tthKey(d, 'up'), Dn = tthKey(d, 'down');
  ph.stallT = ph.v < 60 && ph.mode !== 'won' && ph.mode !== 'done' ? ph.stallT + dt : 0;
  if (ph.mode === 'start') {
    tthOlyTipOnce(st, d, 'go', tthDev(d) === 'touch' ? 'Gallop: hold ' + R + ' or the gallop button!' : 'Hold ' + R + ' to gallop!', 5, { cpu: 'I\'ll drive!', life: 3.4 });
    tthOlyTipOnce(st, g, 'grab', 'Hold ' + tthOlyAct(st, g) + ', then let go to grab!', 5, { cpu: 'I\'ll grab!', life: 3.4 });
    return;
  }
  if (ph.stallT > 2.2) tthOlyTipOnce(st, d, 'go', 'Hold ' + R + ' to gallop!', 5);
  if (ph.mode === 'chase') {
    if (ph.modeT > 1.2) tthOlyTipOnce(st, d, 'lanes', U + ' / ' + Dn + ': change lanes', 999, { cpu: 'I\'ll drive!' });
    if (ph.modeT > 1.2) tthOlyTipOnce(st, g, 'how', 'Hold ' + tthOlyAct(st, g) + ', let go at a branch!', 999, { cpu: 'I\'ll grab!', life: 4 });
    // the turning post is coming and the chariot is too fast
    if (ph.postD < 760 && ph.postD > 60 && ph.v > K.skidV && !ph.gold.turn[d]) tthOlyTipOnce(st, d, 'turn', 'Turn! Hold ' + tthKey(d, 'left') + ' to rein in!', 4, { cpu: 'Whoa! Slow for the turn!', life: 2.2 });
    // a branch comes to the hook and the grabber has not caught on yet: the key, just in time
    if (!ph.gold.hook && (!ph.got || ph.miss.hook > 0) && !G.players[g].input.act && ph.modeT > 5) {
      const d1 = ph.obs.reduce((m, o) => (o.kind === 'branch' && !o.sock && !o.got && !o.passed && o.lane === ph.lane && o.x > ph.x + K.hookDx ? Math.min(m, o.x - ph.x - K.hookDx) : m), 9999), v = Math.max(ph.v, 100);
      if (d1 < v * 1.5 && d1 > v * 0.5) tthOlyTipOnce(st, g, 'soon', 'A branch! Hold ' + tthOlyAct(st, g) + ', let go as it passes', 5, { life: 1.8, cpu: null });
    }
    // the first socks
    const sock = ph.obs.find(o => o.kind === 'branch' && o.sock && !o.passed && !o.got && o.x - ph.x < 620 && o.x > ph.x);
    if (sock) tthOlyTipOnce(st, g, 'sock', 'A smelly sock! Don\'t grab it!', 30, { life: 2.2 });
  }
  if (ph.mode === 'tease' && ph.tease) {
    const t = ph.tease;
    if (t.live) tthOlyTipOnce(st, g, 'wreath', ph.gold.hook ? 'Just hold ' + tthOlyAct(st, g) + '!' : 'Hold ' + tthOlyAct(st, g) + ', let go at NOW!', 9, { life: 3.6, cpu: 'I\'ll snatch it!' });
    if (t.lag > 70 && !t.tired) tthOlyTipOnce(st, d, 'keep', 'Faster! Hold ' + R + '!', 5, { cpu: null });
    else if (Math.abs(t.lane - ph.lane) >= 1 && t.tell <= 0 && (t.hintT += dt) > 1) tthOlyTipOnce(st, d, 'follow', 'Follow him! ' + (t.lane < ph.lane ? U : Dn), 4, { cpu: null });
    else if (t.live) { tthOlyTipOnce(st, d, 'under', 'Gallop: stay under him!', 12, { cpu: 'I\'ll stay under him!' }); }
    if (Math.abs(t.lane - ph.lane) < 1) t.hintT = 0;
  }
  if (ph.mode === 'flee' && ph.flee && ph.flee.n > 0) tthOlyTipOnce(st, d, 'junk', 'Junk is falling! Dodge the shadows!', 30, { cpu: null, life: 2.4 });
}

/* the pictures of this era are in art-olympics.js */

/* ---------- the phase ---------- */
TTH_PHASES.olympics = {
  bubbleHidden: true,
  setup(st, L) {
    const ph = st.ph, K = TTHOLY, c = st.thief, LK = K.laps[0];
    Object.assign(ph, {
      t: 0, mode: 'start', modeT: 0, lap: 0, lapT0: 0, driver: L.def.first ? 1 : 0,
      x: K.chX, v: 0, lane: 1, ly: 1, laneFrom: 1, laneX: -9999, closeAt: -9, lean: 0, gal: 0, wheel: 0, camBack: 0,
      boostT: 0, spurT: 0, wob: 0, spin: 0, edge: 0, rear: 0, inMud: false, postD: Infinity, hoofT: 0, dustT: 0,
      prevUp: true, prevDn: true, repT: 0,
      reach: 0, held: false, swipe: 0, cool: 0, stunT: 0,
      obs: [], gen: tthOlyNewGen(0, LK), cullT: 0,
      got: 0, need: LK.need, ribbons: 0, wreathOn: false,
      miss: { hook: 0, lane: 0, crash: 0, whiff: 0, tap: 0 }, skids: [0, 0],
      gold: { hook: false, long: false, clear: false, turn: [false, false], swing: 0, crowd: false },
      chaseT: 0, freeT: 0, tease: null, flee: null, tauntT: 7, tauntN: 0, poseT: 0, cheerT: 0, leafT: 0,
      stallT: 0, quietT: 0, tipT: {}, said: false, newsQ: null,
    });
    ph.gen.on = false;
    st.cam = { x: 0, y: 0 };
    Object.assign(c, { x: 830, y: 232, s: 0.62, face: -1, pose: 'laugh', jet: true, item: st.era.loot, claw: 0.3, flame: 1 });
    Object.assign(tthStats(st), { laps: [], branches: 0, missed: 0, crashes: 0, skids: 0, whiffs: 0, socks: 0, mud: 0, close: 0 });
    // the start line under the horses' noses
    ph.obs.push({ kind: 'line', x: K.chX + K.front + 26, lane: -1, n: 1, done: true });
    tthOlyPlace(st);
  },
  step(st, dt) {
    const ph = st.ph;
    ph.t += dt;
    if (!ph.said) {
      ph.said = true;
      tthSay(st, 'Ha! I brought the chariots EARLY!', 3);
      tthNews(st, TTHOLY.laps[0].fact, false, 6);
    }
    ph.quietT = G.players[1 - ph.driver].input.act ? 0 : ph.quietT + dt;
    tthOlyDrive(st, dt);
    tthOlyGrab(st, dt);
    tthOlyWorld(st, dt);
    tthOlyFlow(st, dt);
    if (st.ph !== ph) return;
    tthOlyPlace(st, dt);
    tthOlyHints(st, dt);
  },
  // cards and the portal cutscene: the horses pull up, nothing else moves
  coast(st, dt) {
    const ph = st.ph, K = TTHOLY;
    ph.t += dt;
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    ph.v = approach(ph.v, 0, 400 * dt); ph.x += ph.v * dt; for (const q of st.pops) q.x += ph.v * dt; ph.gal += dt * (ph.v > 20 ? 5 + ph.v / 34 : 0); ph.wheel += ph.v * dt / 15;
    ph.ly = approach(ph.ly, ph.lane, dt / K.laneT);
    ph.wob = Math.max(0, ph.wob - dt); ph.spin = Math.max(0, ph.spin - dt); ph.swipe = Math.max(0, ph.swipe - dt); ph.cheerT = Math.max(0, ph.cheerT - dt);
    if (!ph.wreathOn && ph.mode !== 'done') ph.reach = Math.max(0, ph.reach - dt / K.reachDown);
    ph.prevUp = true; ph.prevDn = true; ph.held = false;
    if (st.cut) { ph.cheerT = 1; if ((G.tickN % 10) === 0 && st.cut.t < 2.6) confetti(st.cam.x + 80 + Math.random() * (W - 160), 210 + Math.random() * 50); }
    else tthOlyThief(st, dt);
    tthOlyPlace(st, dt);
  },
  backdrop(st) { return tthOlyBackdrop(st); },
  drawBack(st) { tthOlyDrawBack(st); },
  draw(st) { tthOlyDraw(st); },
  drawTop(st) { tthOlyDrawTop(st); },
  hide: () => true,
  hud(st) { tthOlyHud(st); },
  hudText: st => (st.ph.mode === 'won' || st.ph.mode === 'done' ? 'Lap 3/3' : 'Lap ' + Math.min(3, st.ph.lap + 1) + '/3'),
  progress: st => ({ n: st.ph.mode === 'won' || st.ph.mode === 'done' ? 3 : st.ph.lap, of: 3 }),
  // a grabber who watches the track roll by and waits for the next branch is not away (half a minute at most)
  present(st, p) { const ph = st.ph; return p.id !== ph.driver && ph.v > 100 && ph.quietT < 30; },
  labels: st => (st.ph.driver === 0 ? ['gallop', 'grab'] : ['grab', 'gallop']),
  jobKeys: st => (st.ph.driver === 1 ? ['grabber', 'driver'] : ['driver', 'grabber']),
  legend(st) {
    const d = st.ph.driver, drive = (r, l, u, dn) => `<kbd>${r}</kbd> gallop <kbd>${l}</kbd> rein in <kbd>${u}</kbd><kbd>${dn}</kbd> lanes`, grab = 'hold, then let go:';
    return { pip: d === 0 ? drive('D', 'A', 'W', 'S') : grab, bo: d === 1 ? drive('→', '←', '↑', '↓') : grab,
      pad: 'driver: stick ▶ gallop, ◀ rein in, up / down lanes; grabber: hold, then let go:' };
  },
  roles: st => (st.ph.mode === 'done' ? null : st.ph.driver === 0 ? ['Drive!', 'Grab!'] : ['Grab!', 'Drive!']),
  // hints and badges: over the heads; over the hook's ring too on phones (big bubbles) and in the tease
  headLift: st => (tthBig() || st.ph.mode === 'tease' ? 62 : 28),
};
tthRoom('olympics', {
  jobs: {
    driver: { title: 'Driver', act: 'gallop', legend: '<kbd>D</kbd> gallop <kbd>A</kbd> rein in <kbd>W</kbd><kbd>S</kbd> change lanes',
      howTo: ['Steer into the lane of the glowing branch.'] },
    grabber: { title: 'Grabber', act: 'grab', legend: '<kbd>F</kbd> hold, let go to grab',
      howTo: ['Hold to swing the hook out. Let go as a glowing branch passes.'] },
  },
  tip: 'One drives: hold right to gallop, up and down change lanes. One grabs: hold the button, let go to snatch!',
  act: { label: 'grab', labels: ['grab', 'gallop'] },
  legend: { pip: 'hold, then let go:', bo: '<kbd>→</kbd> gallop <kbd>←</kbd> rein in <kbd>↑</kbd><kbd>↓</kbd> lanes', pad: 'driver: stick ▶ gallop, ◀ rein in, up / down lanes; grabber: hold, then let go:' },
  map: TTH_EMPTY_MAP, noTiles: true, cam: { zoom: 1.14, min: 1, look: 0, pad: [50, 0], leash: false, y: 0.2 },
});

/* ---------- sounds ---------- */
Sfx.extra.tthOlyHoof = function () { this.tone(170, 0.035, 'triangle', 0.03, 90); this.tone(150, 0.035, 'triangle', 0.025, 80, 0.07); };
Sfx.extra.tthOlyWhoa = function () { this.tone(500, 0.12, 'triangle', 0.035, 1000); this.tone(1000, 0.1, 'triangle', 0.025, 800, 0.1); };
Sfx.extra.tthOlyLane = function () { this.tone(300, 0.08, 'sawtooth', 0.016, 520); };
Sfx.extra.tthOlyYah = function (p) { this.tone(520 * p, 0.08, 'square', 0.03, 780 * p); };
Sfx.extra.tthOlyNeigh = function () { for (let k = 0; k < 5; k++) this.tone(900 - k * 90 + (k % 2) * 120, 0.07, 'sawtooth', 0.022, 700 - k * 80, k * 0.06); };
Sfx.extra.tthOlyReach = function (p) { this.tone(260 * p, 0.1, 'triangle', 0.03, 520 * p); };
Sfx.extra.tthOlySwish = function () { this.tone(700, 0.12, 'sawtooth', 0.014, 200); };
Sfx.extra.tthOlyGrab = function (p) { [660, 880, 1175, 1568].forEach((f, i) => this.tone(f * p, 0.09, 'triangle', 0.05, null, i * 0.045)); this.tone(200, 0.3, 'sawtooth', 0.02, 700, 0.05); };
Sfx.extra.tthOlyYuck = function () { this.tone(220, 0.3, 'sawtooth', 0.04, 90); this.tone(180, 0.3, 'square', 0.02, 70, 0.08); };
Sfx.extra.tthOlyCrash = function () { [1900, 1400, 2300, 1100, 1700].forEach((f, i) => this.tone(f, 0.05, 'square', 0.03, f * 0.6, i * 0.03)); this.tone(120, 0.25, 'triangle', 0.09, 50); };
Sfx.extra.tthOlySkid = function () { this.tone(900, 0.5, 'sawtooth', 0.03, 240); this.tone(140, 0.4, 'triangle', 0.06, 60, 0.05); };
Sfx.extra.tthOlySplat = function () { this.tone(260, 0.2, 'sine', 0.07, 70); this.tone(500, 0.12, 'sawtooth', 0.02, 120, 0.03); };
Sfx.extra.tthOlyDisc = function () { this.tone(1300, 0.3, 'triangle', 0.03, 900); };
Sfx.extra.tthOlyDrop = function () { this.tone(1200, 0.5, 'sine', 0.03, 300); };
Sfx.extra.tthOlyGear = function () { this.tone(150, 0.14, 'triangle', 0.08, 70); this.tone(1700, 0.06, 'square', 0.02, 1200, 0.02); };
Sfx.extra.tthOlyRip = function (p) { this.tone(1500 * p, 0.22, 'sawtooth', 0.04, 300); [784, 1047].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, 0.18 + i * 0.08)); };
Sfx.extra.tthOlyCheer = function () { [392, 494, 587, 784].forEach((f, i) => this.tone(f + Math.random() * 20, 0.5, 'sawtooth', 0.012, f * 1.12, i * 0.04)); };
Sfx.extra.tthOlyHorn = function () { [392, 392, 523, 659].forEach((f, i) => this.tone(f, i === 3 ? 0.3 : 0.11, 'sawtooth', 0.03, null, i * 0.12)); };
Sfx.extra.tthOlyTease = function () { [880, 784, 880, 784, 660].forEach((f, i) => this.tone(f, 0.09, 'square', 0.025, null, i * 0.09)); };
Sfx.extra.tthOlyWin = function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.06, null, i * 0.1)); };
