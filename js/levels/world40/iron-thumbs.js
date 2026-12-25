/* Pip & Bo - Level 40-1 The Iron Colossus: Part 8 'thumbs' (Thumb War). */
'use strict';

/* ===== 40-1 Part 8: Thumb War (IRON_PHASES.thumbs) =================================================================
   Versus, best of 3, inside the team level (the level clock is stopped; knocks are not Clangs). The Colossus's two
   giant hands lie clasped in Sunny Meadow, still wound up. Pip sits in the left wrist cab, Bo in the right; each
   drives a thumb the size of a bus. Tick referees from a daisy with a tiny flag. One screen, no camera.
   A THUMB (ph.th[id]) is in one state:
     up      the rest pose: action -> rear, ▲ (jump) -> juke, ▼ held -> tuck; ◀ ▶ lean in or back (range)
     rear    the wind-up (0.25 s, "hup"): ▼ cancels it into a tuck (a feint); then strike
     strike  0.12 s, then it lands (ironThumbHit): on a juking or tucked thumb, or out of reach: a WHIFF (the slammer
             lies flat 0.7 s); on a flat or cramped thumb, or one with an empty bar: a PIN; on an upright thumb: a
             KNOCK (one bolt off the bar of 5; two with the gold thimble); two strikes at once: CLONK, both bounce
     flat    after a whiff (or thrown off by an escape): open to a pin
     back    bouncing back after a knock or a clonk (0.35 s)
     tuck    hidden behind the knuckles: safe, but after 1.2 s (tuck time builds up, drains when up) it CRAMPS
     cramp   0.6 s stuck up and shaking: open to a pin
     juke    a quick lean back (0.2 s, then 0.6 s before the next): a slam aimed at it whiffs
     pinned / pinning   during a pin count
   THE PIN: Tick counts ONE! TWO! THREE! (1.8 s; each escape in the round makes the next 0.3 s shorter, never under
   0.9 s). The flag bounces between the words: three action taps each on a bounce (inside tapWin) escape (the pinner is
   thrown off, flat 0.5 s); a tap off the beat starts the three over. THREE! takes the round.
   A ROUND is capped at 40 s: the fuller bar wins; equal bars go to a SLAM-OFF (the next knock or pin wins; after 20 s
   of slam-off whoever slammed more often this round takes it; the same again, and the round is played again). The loser of a round wears the gold thimble for the first 10 s of the next.
   First to 2 rounds is the Thumb champ: the part (and the level) ends with the ending (IRON_END, below).
   =================================================================================================================== */

const IRONTHUMB = {
  pivot: [404, 556], pivY: 334, len: 150,
  rear: 0.25, strike: 0.12, whiff: 0.7, back: 0.35, tuckMax: 1.2, cramp: 0.6, juke: 0.2, jukeCd: 0.6, popFlat: 0.5,
  stam: 5, lean: 16, leanV: 80, dist: 110, reach: 118,
  count: 1.8, countMin: 0.9, escStep: 0.3, tapWin: 0.17,
  cap: 40, slamOff: 20, thimble: 10, ready: 1.6, between: 2.8, wins: 2,
  cab: [[150, 438], [810, 438]], tick: [480, 503],
};

function ironThumbSetup(st) {
  const ph = st.ph, K = IRONTHUMB;
  st.cam = { x: 0, y: 0 };
  ph.t = 0; ph.wins = [0, 0]; ph.round = 1; ph.thimble = -1; ph.words = [];
  ironThumbRound(st, true);
  G.players.forEach((p, k) => Object.assign(p, { x: K.cab[k][0] - p.w / 2, y: K.cab[k][1] - p.h, vx: 0, vy: 0, face: k ? -1 : 1, grounded: true, alive: true }));
  const T = st.tick; T.ride = -1; T.hidden = false; T.x = K.tick[0]; T.y = K.tick[1]; T.pose = 'referee'; T.face = 1;
}
function ironThumbRound(st, first) {
  const ph = st.ph, K = IRONTHUMB;
  ph.th = [0, 1].map(id => ({ id, s: 'up', t: 0, lean: 0, tuckT: 0, jukeCd: 0, stam: K.stam, ang: 0, sink: 0, knocks: 0, slams: 0, restT: 0, lost: [] }));
  ph.mode = 'ready'; ph.mt = 0; ph.rt = 0; ph.slamOff = false; ph.sT = 0; ph.pin = null; ph.escN = 0; ph.winner = -1;
  if (!first) ironNews(st, 'Round ' + ph.round + '!' + (ph.thimble >= 0 ? ' ' + NAMES[ph.thimble] + ' wears the gold thimble: knocks count double for 10 s.' : ''), ph.thimble >= 0, 3.4);
}
// where a thumb's pivot is now (it leans in or back a little)
const ironThumbPivot = (ph, id) => IRONTHUMB.pivot[id] + (id ? -1 : 1) * ph.th[id].lean * 0.8;
// the gap the slam must cross (smaller when either leans in)
const ironThumbGap = ph => IRONTHUMB.dist - ph.th[0].lean - ph.th[1].lean;
// (a new word takes the place of the last one there: ONE! never lies on top of PIN!)
function ironThumbSay(st, text, x, y, size = 30, fill) { st.words = st.words.filter(q => Math.hypot(q.x - x, q.y - y) > 60); ironWord(st, text, x, y, size, { life: 1.1, rise: 16, fill }); }

function ironThumbStep(st, dt) {
  const ph = st.ph, K = IRONTHUMB, ps = G.players;
  ph.t += dt;
  const T = st.tick; T.x = K.tick[0]; T.y = K.tick[1];
  for (const p of ps) { p.x = K.cab[p.id][0] - p.w / 2; p.y = K.cab[p.id][1] - p.h; p.vx = 0; p.vy = 0; p.grounded = true; }
  if (st.idle) { for (const p of ps) { p.pendingAct = false; p.pendingJump = false; } return; }
  if (ph.mode === 'ready') {
    ph.mt += dt;
    T.pose = ph.mt < K.ready - 0.4 ? 'referee' : 'cheer';
    if (ph.mt >= K.ready) { ph.mode = 'fight'; ironThumbSay(st, 'WAR!', 480, 200, 40, 'red'); Sfx.play('ironthumbGo'); }
    for (const p of ps) { p.pendingAct = false; p.pendingJump = false; }
    ironThumbAnim(st, dt);
    return;
  }
  if (ph.mode === 'over') {
    ph.mt += dt;
    for (const p of ps) { p.pendingAct = false; p.pendingJump = false; }
    T.pose = 'point'; T.face = ph.winner ? 1 : -1;
    ironThumbAnim(st, dt);
    if (ph.mt >= K.between) {
      if (ph.wins[ph.winner] >= K.wins) {
        const s = ironStats(st); s.wins = ph.wins.slice(); s.champ = ph.winner;
        ironPhaseDone(st, { say: NAMES[ph.winner] + ' is the Thumb champ! ' + ph.wins[ph.winner] + ' to ' + ph.wins[1 - ph.winner] + '.' });
        ph.mode = 'done';
      } else { ph.round++; ironThumbRound(st, false); }
    }
    return;
  }
  if (ph.mode !== 'fight') { ironThumbAnim(st, dt); return; }
  ph.rt += dt;
  if (ph.pin) ironThumbPin(st, dt);
  else {
    T.pose = 'referee'; T.face = 1;
    for (const p of ps) ironThumbControl(st, p, dt);
  }
  for (const p of ps) { p.pendingAct = false; p.pendingJump = false; }
  // the clock: at 40 s the fuller bar wins; equal bars go to a slam-off
  if (!ph.pin && ph.mode === 'fight') {
    if (!ph.slamOff && ph.rt >= K.cap) {
      const a = ph.th[0].stam, b = ph.th[1].stam;
      if (a !== b) { ironThumbSay(st, 'TIME!', 480, 180, 34); ironThumbRoundWon(st, a > b ? 0 : 1, 'on time'); }
      else { ph.slamOff = true; ph.sT = 0; ironNews(st, 'SLAM-OFF! The next knock wins the round.', true, 3); ironThumbSay(st, 'SLAM-OFF!', 480, 180, 34, 'red'); Sfx.play('ironthumbGo'); }
    } else if (ph.slamOff && (ph.sT += dt) >= K.slamOff) {
      const a = ph.th[0].slams, b = ph.th[1].slams;
      if (a !== b) { ironThumbSay(st, 'TIME!', 480, 180, 34); ironThumbRoundWon(st, a > b ? 0 : 1, 'for trying harder'); }
      else { ironNews(st, 'Nobody landed one! Round ' + ph.round + ' again.', false, 3); ironThumbRound(st, false); }
    }
  }
  ironThumbAnim(st, dt);
}
// one thumb's controls and timers (not during a pin)
function ironThumbControl(st, p, dt) {
  const ph = st.ph, K = IRONTHUMB, h = ph.th[p.id], i = p.input, toward = p.id ? i.left : i.right, away = p.id ? i.right : i.left;
  h.t += dt; h.restT += dt; h.jukeCd = Math.max(0, h.jukeCd - dt);
  if (h.s !== 'tuck') h.tuckT = Math.max(0, h.tuckT - dt);
  if (h.s === 'up' || h.s === 'rear' || h.s === 'tuck') h.lean = clamp(h.lean + ((toward ? 1 : 0) - (away ? 1 : 0)) * K.leanV * dt, -K.lean, K.lean);
  const act = p.pendingAct, juke = p.pendingJump || (i.up && !h.upWas);
  h.upWas = !!i.up;
  const go = (s) => { h.s = s; h.t = 0; };
  switch (h.s) {
    case 'up':
      if (act) { go('rear'); h.slams++; h.restT = 0; Sfx.play('ironthumbRear'); }
      else if (juke && h.jukeCd <= 0) { go('juke'); Sfx.play('ironthumbJuke'); }
      else if (i.down) { go('tuck'); Sfx.play('ironthumbTuck'); }
      break;
    case 'rear':
      if (i.down) { go('tuck'); Sfx.play('ironthumbTuck'); }
      else if (h.t >= K.rear) { go('strike'); Sfx.play('ironthumbSwing'); }
      break;
    case 'strike': if (h.t >= K.strike) ironThumbHit(st, p.id); break;
    case 'flat': if (h.t >= (h.flatT || K.whiff)) go('up'); break;
    case 'back': if (h.t >= K.back) go('up'); break;
    case 'tuck':
      h.tuckT += dt;
      if (h.tuckT >= K.tuckMax) { go('cramp'); h.tuckT = 0; Sfx.play('ironthumbCramp'); ironThumbSay(st, 'CRAMP!', ironThumbPivot(ph, p.id), K.pivY - 170, 16, 'red'); }
      else if (!i.down) go('up');
      break;
    case 'cramp': if (h.t >= K.cramp) go('up'); break;
    case 'juke': if (h.t >= K.juke) { go('up'); h.jukeCd = K.jukeCd; } break;
  }
}
// a slam lands
function ironThumbHit(st, a) {
  const ph = st.ph, K = IRONTHUMB, A = ph.th[a], b = 1 - a, B = ph.th[b], bx = ironThumbPivot(ph, b);
  const go = (h, s, flatT) => { h.s = s; h.t = 0; h.flatT = flatT; };
  if (B.s === 'strike') { go(A, 'back'); go(B, 'back'); ironThumbSay(st, 'CLONK!', 480, K.pivY - 150, 26); Sfx.play('ironthumbClonk'); return; }
  if (B.s === 'juke' || B.s === 'tuck' || ironThumbGap(ph) > K.reach) {
    go(A, 'flat', K.whiff); ironThumbSay(st, 'WHIFF!', bx, K.pivY - 182, 26); Sfx.play('ironthumbWhiff');
    if (B.s === 'juke') ironStats(st).jukes = (ironStats(st).jukes || 0) + 1;
    return;
  }
  if (B.s === 'flat' || B.s === 'cramp' || B.stam <= 0) { ironThumbPinStart(st, a); return; }
  const dmg = ph.thimble === a && ph.rt < K.thimble ? 2 : 1;
  const had = B.stam; B.stam = Math.max(0, B.stam - dmg); A.knocks++; for (let i = B.stam; i < had; i++) B.lost[i] = ph.t; // (the bolts that jump off their board)
  go(A, 'back'); go(B, 'back');
  ironThumbSay(st, dmg > 1 ? 'DOUBLE KNOCK!' : 'KNOCK!', bx, K.pivY - 160, 22);
  Sfx.play('ironthumbKnock');
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.12);
  if (ph.slamOff) ironThumbRoundWon(st, a, 'slam-off');
  else if (B.stam <= 0) ironNews(st, NAMES[b] + '\'s bar is empty: the next knock is a pin!', false, 2.4);
}
function ironThumbPinStart(st, a) {
  const ph = st.ph, K = IRONTHUMB, b = 1 - a, T = Math.max(K.countMin, K.count - ph.escN * K.escStep);
  ph.pin = { a, b, t: 0, T, n: 0, good: 0, hit: [false, false, false], beats: [0.5, 1.5, 2.5].map(k => k * T / 3) };
  ph.th[a].s = 'pinning'; ph.th[b].s = 'pinned'; ph.th[a].t = ph.th[b].t = 0;
  Sfx.play('ironthumbSlam'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.3);
  st.words = st.words.filter(q => q.key || q.y > 260); ironThumbSay(st, 'PIN!', 480, 128, 44, 'red');   // (KNOCK! of the same moment makes room)
}
// the count: ONE! TWO! THREE!, the flag bouncing between; three taps on the bounces escape
function ironThumbPin(st, dt) {
  const ph = st.ph, K = IRONTHUMB, P = ph.pin, pb = G.players[P.b], T = st.tick;
  P.t += dt; T.pose = 'referee'; T.face = P.a ? 1 : -1; T.y = K.tick[1] - Math.max(0, 1 - P.beats.reduce((m, bt) => Math.min(m, Math.abs(P.t - bt)), 9) / 0.14) * 7; // (his flag bounces on the beat)
  if (pb.pendingAct) {
    const i = P.beats.findIndex((bt, k) => !P.hit[k] && Math.abs(P.t - bt) <= K.tapWin);
    if (i >= 0) { P.hit[i] = true; P.good++; Sfx.play('ironthumbWriggle', 1 + P.good * 0.15); }
    else { P.good = 0; P.hit = [false, false, false]; P.miss = 0.3; Sfx.play('ironthumbWriggle', 0.7); }
  }
  pb.pendingAct = false;
  if (P.miss > 0) P.miss -= dt;
  if (P.good >= 3) {
    // escape: the pinner is thrown off
    const A = ph.th[P.a], B = ph.th[P.b];
    B.s = 'back'; B.t = 0; B.stam = Math.max(B.stam, 1);
    A.s = 'flat'; A.t = 0; A.flatT = K.popFlat;
    ph.escN++; ph.pin = null;
    ironThumbSay(st, 'POP!', ironThumbPivot(ph, P.b), K.pivY - 150, 28, P.b ? 'blue' : 'orange');
    Sfx.play('ironthumbEscape');
    ironStats(st).escapes = (ironStats(st).escapes || 0) + 1;
    return;
  }
  const words = ['ONE!', 'TWO!', 'THREE!'];
  while (P.n < 3 && P.t >= (P.n + 1) * P.T / 3) {
    ironThumbSay(st, words[P.n], K.tick[0], 128, 44 + P.n * 8, P.n === 2 ? 'red' : null);
    Sfx.play('ironthumbCount', P.n);
    P.n++;
  }
  if (P.n >= 3) { ph.pin = null; ironThumbRoundWon(st, P.a, 'pin'); }
}
function ironThumbRoundWon(st, w, how) {
  const ph = st.ph;
  if (ph.mode !== 'fight') return;
  ph.mode = 'over'; ph.mt = 0; ph.winner = w; ph.wins[w]++; IRON_OUTFIT.bolt[w] = ph.wins[w]; ph.thimble = 1 - w; ph.pin = null;
  for (const h of ph.th) if (h.s !== 'pinned' && h.s !== 'pinning') { h.s = 'up'; h.t = 0; }
  const champ = ph.wins[w] >= IRONTHUMB.wins;
  ironNews(st, champ ? NAMES[w] + ' wins the Thumb War!' : NAMES[w] + ' takes round ' + ph.round + '! (' + ph.wins[0] + ' - ' + ph.wins[1] + ')', true, 2.6);
  Sfx.play(champ ? 'ironthumbChamp' : 'ironthumbRound');
  ironCelebrate(st, 0.6);
  (ironStats(st).how || (ironStats(st).how = [])).push(how);
}
// the thumbs' angles (radians; 0 upright, + toward the opponent) and sink (px, a tuck), eased toward each state's pose
function ironThumbAnim(st, dt) {
  const ph = st.ph;
  for (const h of ph.th) {
    let a = 0, sink = 0, k = 14;
    switch (h.s) {
      case 'rear': a = -0.42 * Math.min(1, h.t / 0.12) + Math.sin(ph.t * 60) * 0.02; k = 22; break;
      case 'strike': a = 1.2; k = 40; break;
      case 'flat': a = h.flatT === IRONTHUMB.popFlat ? -1.1 : 1.42; k = 18; break;
      case 'back': a = h.t < 0.12 ? -0.25 : 0; k = 16; break;
      case 'tuck': sink = 118; k = 18; break;
      case 'cramp': a = Math.sin(ph.t * 40) * 0.07; break;
      case 'juke': a = -0.62; k = 34; break;
      case 'pinning': a = 1.26 + Math.sin(ph.t * 18) * 0.015; k = 30; break;
      case 'pinned': a = -1.18 + Math.sin(ph.t * 24) * 0.04 * (ph.pin && ph.pin.miss > 0 ? 3 : 1); k = 30; break;
    }
    h.ang += (a - h.ang) * Math.min(1, dt * k);
    h.sink += (sink - h.sink) * Math.min(1, dt * 16);
  }
}

// the button prompts of the moment: what a thumb is open to, and what it had better do
function ironThumbAsks(st) {
  const ph = st.ph, K = IRONTHUMB; if (ph.mode !== 'fight') return null;
  return [0, 1].map(id => {
    const h = ph.th[id], o = ph.th[1 - id], P = ph.pin;
    if (P) return P.b === id ? ['act', 'Tap as each ring closes!'] : null;
    if (h.s !== 'up') return h.s === 'tuck' && h.tuckT > K.tuckMax - 0.5 ? ['down', 'Let go, or it cramps!'] : null;
    if (o.s === 'rear') return ['jump', 'Juke!'];
    if (o.s === 'flat' || o.s === 'cramp' || o.stam <= 0) return ironThumbGap(ph) <= K.reach ? ['act', 'Pin it!'] : [id ? 'left' : 'right', 'Lean in!'];
    return ph.round === 1 && ph.rt < 7 || h.restT > 3.5 ? ironThumbGap(ph) <= K.reach ? ['act', 'Slam'] : [id ? 'left' : 'right', 'Lean in!'] : null;
  });
}
function ironThumbHero(st, p) {
  const ph = st.ph, h = ph.th[p.id], d = p.id ? -1 : 1, won = ph.mode === 'over' || ph.mode === 'done', a = h.ang;
  if (won) return ph.winner === p.id ? { pose: 'cheer', mood: 'happy', face: d } : { mood: 'sad', face: d, tilt: d * 0.1 };
  return { hands: [[d * (13 + a * 5), -20], [d * (17 + a * 5), -15]], face: d, tilt: d * a * 0.12, mood: h.s === 'pinned' || h.s === 'cramp' ? 'scared' : h.s === 'rear' || h.s === 'strike' || h.s === 'pinning' ? 'fierce' : undefined, gaze: [d, -0.6] };
}
// the ending: the winner's hand lifts both heroes and Tick up over Sunny Meadow at sunrise; old friends hop and wave in the
// grass, and the great key turns while Tick winds his own (the core lets the confetti fall)
Object.assign(IRON_END, {
  sky: st => ITH.endSky(st), back: st => ITH.endBack(st), draw: st => ITH.endDraw(st), hero: (st, p) => ITH.endHero(st, p), top: st => ITH.endTop(st),
});

IRON_PHASES.thumbs = {
  setup(st) { ironThumbSetup(st); },
  wait(st, dt) { ironThumbAnim(st, dt); for (const p of G.players) { p.x = IRONTHUMB.cab[p.id][0] - p.w / 2; p.y = IRONTHUMB.cab[p.id][1] - p.h; } },
  step(st, dt) { ironThumbStep(st, dt); },
  busy() { return true; },
  plan() { return [{ why: 'thumb' }, { why: 'thumb' }]; },
  pictures() { for (const col of PCOL) for (const k of [0, 1]) ITH.scrap(k, col); ITH.scrap(2, '#f2b632'); },
  labels() { return ['slam', 'slam']; },
  asks(st) { return ironThumbAsks(st); },
  hero(st, p) { return ironThumbHero(st, p); },
  // the whole match on one picture, a little closer while somebody is pinned
  eye(st) { return st.ph.pin ? { x: 480, y: 292, z: 1.1, rate: 3 } : { x: 480, y: 270, z: 1, rate: 3 }; },
  sky() { IM.sky({ lift: 22 }); },
  back(st) { ITH.back(st); },
  draw(st) { ITH.draw(st); },
  top(st) { ITH.front(st); },
  music(st) { const ph = st.ph; return { song: ph && ph.mode === 'fight' && (ph.slamOff || ph.rt > IRONTHUMB.cap - 10) ? 'ironthumbFast' : 'ironthumb', amb: 'ironMeadow' }; },
  stat() { return null; },
  statLine(st) { const s = st.stats.thumbs; return s && s.champ != null && s.champ >= 0 ? 'Thumb champ: ' + NAMES[s.champ] + ' (' + s.wins[s.champ] + '-' + s.wins[1 - s.champ] + ')' : ''; },
};
ironRoom('thumbs', {
  jobs: {
    thumb: { title: 'Thumb', act: 'slam', legend: '<kbd>A</kbd><kbd>D</kbd> lean in, lean back <kbd>W</kbd> juke <kbd>S</kbd> tuck (hold)',
      howTo: ['Slam a thumb that is flat or cramped to pin it.', 'Pinned? Tap the button on each bounce of the flag.'] },
  },
  act: { label: 'slam', labels: ['slam', 'slam'] },
  tip: IRON_PARTS.thumbs.tip,
});

/* --- sounds --- */
Sfx.extra.ironthumbGo = function () { [523, 659, 784].forEach((f, i) => this.tone(f, 0.12, 'square', 0.03, null, i * 0.06)); this.noise(0.15, { f: 2400, vol: 0.02, delay: 0.18 }); };
Sfx.extra.ironthumbRear = function () { this.tone(330, 0.14, 'triangle', 0.035, 220); this.tone(180, 0.1, 'square', 0.012, 150, 0.04); };
Sfx.extra.ironthumbSwing = function () { this.noise(0.14, { f: 900, to: 2600, q: 0.8, vol: 0.03 }); };
Sfx.extra.ironthumbKnock = function () { this.tone(150, 0.22, 'sine', 0.09, 70); this.tone(620, 0.18, 'triangle', 0.03, 480); this.noise(0.12, { type: 'lowpass', f: 900, vol: 0.05 }); };
Sfx.extra.ironthumbSlam = function () { this.tone(90, 0.4, 'sine', 0.12, 40); this.noise(0.35, { type: 'lowpass', f: 600, to: 120, vol: 0.08 }); this.tone(420, 0.3, 'triangle', 0.03, 300, 0.04); };
Sfx.extra.ironthumbWhiff = function () { this.noise(0.2, { f: 1800, to: 500, q: 0.7, vol: 0.03 }); this.tone(110, 0.25, 'sine', 0.06, 60, 0.12); };
Sfx.extra.ironthumbClonk = function () { this.tone(300, 0.2, 'square', 0.03, 260); this.tone(450, 0.25, 'triangle', 0.035, 400); };
Sfx.extra.ironthumbTuck = function () { this.tone(260, 0.08, 'triangle', 0.025, 160); };
Sfx.extra.ironthumbCramp = function () { for (let k = 0; k < 4; k++) this.tone(700 - k * 60, 0.05, 'square', 0.015, null, k * 0.05); };
Sfx.extra.ironthumbJuke = function () { this.noise(0.1, { f: 3000, to: 1200, q: 1, vol: 0.025 }); };
Sfx.extra.ironthumbCount = function (n) { const f = [440, 554, 659][n || 0]; this.tone(f, 0.22, 'square', 0.035, null); this.tone(f * 2, 0.12, 'triangle', 0.015, null, 0.02); };
Sfx.extra.ironthumbWriggle = function (p) { this.tone(500 * (p || 1), 0.06, 'triangle', 0.03, 650 * (p || 1)); };
Sfx.extra.ironthumbEscape = function () { this.tone(300, 0.15, 'sine', 0.05, 900); this.noise(0.08, { f: 2600, vol: 0.02, delay: 0.05 }); };
Sfx.extra.ironthumbRound = function () { [659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.045, null, i * 0.1)); };
Sfx.extra.ironthumbChamp = function () { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.05, null, i * 0.09)); };
