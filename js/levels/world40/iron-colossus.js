/* Pip & Bo - Level 40-1 The Iron Colossus (World 40 Colossus March, the boss of worlds 31-40): the core. */
'use strict';

/* ===== 40-1 The Iron Colossus (mode 'colossus', team) =================================================================
   Gavyn picked this boss on 2026-11-14 ("a hyper stylized kind of hand drawn look ... very high quality and multiple
   rounds of redrawing"). A mountain on the edge of Pyramid Sands stands up: the IRON COLOSSUS, a walking iron giant
   with a boiler belly, a chimney crown, one lantern eye and a wind-up key in its back, marching in a straight line toward
   Sunny Meadow. Pip and Bo chase its feet, ride its heel chain, climb its swinging leg, trick its fists into breaking
   its own chest locks, go inside and pull out its three power cores, and get out while it comes undone. Its pilot is
   TICK, a wind-up tin toy no taller than Pip's foot, who shouts through a brass megaphone from Part 3 on and ends as a
   friend (he rides on a hero's head in Part 7 and referees the Thumb War). The whole world is a picture book in ink and
   watercolour, drawn anew with the pen of js/quill.js in December 2026 (ink-kit.js: IW; GAME_NOTES "World 40" has the art rules).
   Built like 30-1 and 35-1: ONE level, 8 rooms ("parts"), a CHECKPOINT at the start of every part (in the browser too),
   safe spots inside each part. Nobody is ever hurt: every fail is a soft, counted "Clang!" and a pop-back.

   PARTS, in order (phase key: title, paper, scroll):
     chase   Under the Feet     sand   right (the feet land ahead and behind; the heel chain)
     leg     The Swinging Leg   sand   up (the leg tilts in every swing; Tumbleweed Gulch below)
     fists   The Fists          dusk   a wide arena (the lantern eye, three chest locks; Superhero City)
     boiler  The Boiler         dark   right (valves and steam jets; core 1, the ember)
     heart   The Gear Heart     dark   up (a signal booth and moving platforms; core 2, the gear heart)
     brain   The Lantern Head   dark   a round room (earthing rods and lightning; core 3, the bulb; Tick's chair)
     fall    Coming Apart       dawn   right and down (the eraser edge; Sunny Meadow)
     thumbs  Thumb War          dawn   versus, best of 3 (the two giant hands; Tick referees)

   FILES. This file is the CORE: the level entry (IRON_DEF; world.js adds World 40), MODES.colossus, the IRON_PHASES
   registry, Tick (state and poses), the shared two-hero helpers (the steam lift), soft fails
   (Clangs), gold help, rivets, sound words and impact frames, news / hint / megaphone lines, per-role act labels, the idle
   wait (the giant winds down), part changes (a page turn), checkpoints, the ending, stats and the test hook. Each part's
   rules live in iron-<part>.js: IRON_PHASES.<part> = { ... }. How the picture is put together:
   iron-stage.js (IS). The pictures: ink-kit.js (IW, the washes and the pen), ink-iron.js (IR, plates, pipes, gauges),
   ink-land.js (IL, skies and land), ink-common.js (IC, words, pages, lifts, cores, Tick), ink-giant.js (GT, the Colossus) and
   one file a part (chase ICH, leg ILG, fists IFS, boiler IBO, heart IHE, brain ILA in ink-lamp.js, the meadow IM, fall IFA,
   thumbs and the ending ITH). Outfits: iron-outfits.js. Brains: js/cpu/levels/world40/. Every top-level name starts with
   iron / IRON (a part file uses iron<Part> / IRON<PART>) or is one of the kits above; every Sfx.extra sound with 'iron'.

   =================================================== PHASE CONTRACT ===================================================
   State: st.ph (the part's own state, fresh each part), st.phase, st.phaseNo (0..7), st.phT, st.part (IRON_PARTS
   entry), st.tick (Tick), st.cam { x, y } (world -> screen: screen = world - cam), st.cores (0..3), st.rivets (got
   per part), st.idle, st.cut, st.celebT, st.stats ({ clangs: [pip, bo], team, kinds, help, phaseT, <phase>: {} }),
   st.safe, st.warn, st.words (sound words), st.impact.
   The tick runs in WORLD coords (players are shifted by the camera and back); draw hooks draw in world coords too.
   HOOKS of IRON_PHASES.<phase> (all optional but setup / step):
     setup(st, L)        the part starts (or restarts): build st.ph, place the players, set st.cam.
     step(st, dt)        one tick of play (world coords).   wait(st, dt) / coast(st, dt) while a card is up.
     plan(st) -> [pip, bo]  what each player should be doing now: { x, y, hold, tap, why, say }. The hint bubbles,
                         the HUD and the brain all read it, so the computer and the prompts never disagree.
     sky(st) back(st) draw(st) top(st)   the picture, from the back to the front; hero(st, p) how a hero is drawn this frame;
                         eye(st) what the camera must show; asks(st) the button each hero needs now. All in iron-stage.js.
     labels(st) roles(st) legend(st) progress(st) present(st, p) busy(st, p) headLift(st, p)
     onClang(st, p, kind) onRespawn(st, p) stat(st) statLine(st) music(st) -> { song, amb }  paper (the HUD's paper kind)
     leave(st)           the part is over.
   ROOM FIELDS (ironRoom(phase, fields) fills them in): tip, act { label, labels }, legend, first (who takes the first
   job), outfit.

   HELPERS (inside the tick unless noted)
     Flow        ironPhaseDone(st, { say, core })  the part is won (core: true pulls the next power core: its socket
                 fills). The page turns and the next part starts after IRON.leaveT s; the last part plays the ending.
     Talk        ironSay(st, text, life)  Tick through the megaphone (parts 3+) or a caption (parts 1-2: o.caption).
                 ironNews(st, text, gold)  ironWarn(st, id, s)  ironPop(st, x, y, text)
     Words       ironWord(st, text, x, y, size, o)  a hand-lettered sound word on the page (world coords; o.grow, o.life,
                 o.rot, o.col, o.fill, o.screen).   ironImpact(st, word)  one white-on-black impact frame (at most one a
                 second, none under reduced motion).
     Jobs        ironNext(st)  ironActLabels(st)
     Clangs      ironClang(st, p, o) a soft fail: "Clang!", counted, pop-back to o.to { x, y } (feet) or a knock.
                 o: { kind, word, to, still, flat (squashed like paper first), safe }.   ironTeamClang(st, o).
     Gold help   ironMiss(st, part) -> the Clangs in that stretch so far (+1).  ironGoldOnce(st, key, text, o).
     Bodies      ironBody(p, dt, solids, o)  a hero on a list of rects ({ x0, y0, x1, y1, one, dx, dy, off, slope }).
                 Partners: o.partner true makes each hero's head a one-way step (a plain step: no boost).
     Steam lift  ironLiftMake(o)  ironLiftStep(st, lifts, dt)  ironLiftOn(L, p)  ironLiftAt(L, p)
                 (Gavyn, 2026-11-15: it replaced the crouch Boost and the Hand up) an iron piston plate at the foot of
                 a wall, a valve lever at the foot (out of reach of the plate) and one on the wall's top. While someone
                 holds the action at either valve the plate rises to the top; let go and it sinks. One rides while the
                 other holds the low valve; then the one on top holds the high valve to bring the partner up.
                 ironCoast(st, dt, solids)  ironHumanIds()
     Rivets      ironRivetsSetup(st, list) (list of [x, y]); ironRivetsStep(st) (the stage draws them).
     Tick        st.tick = { x, y, s, face, pose, mood, hidden, ride (a hero id: on that hero's head) }.
                 Poses: idle shout stamp point sulk gasp wave ride referee sit run hang cheer. (drawn by IC.tick)
     Random      ironRand() (all gameplay randomness; tests seed it). No Math.random in gameplay.
   STATS. Results card: Time, Record (framework), Clangs [Pip, Bo]; then "Gold rivets: N of 60. Thumb champ: ..." and the
   story line. Medal (js/medals.js): play time without idle waits and without Part 8, and team Clangs.
   CHECKPOINTS (store key 'iron:cp'; World 30's 'tth:cp' and World 35's 'wiz:cp' are never touched).
   TEST HOOK. window.__pipbo.MODES.colossus.test: jump(k, { seed, intro }), st(), ph(), phase(), calm(), done(o),
   ending(), clang(id, o), seed(n), index(), cp(on), cpGet(), cpClear().
     node tools/w40/people.js [--part=leg] [--styles=good,slow,...] [--seeds=1,2]   beside a simulated person, faults listed
     node tools/w40/shot.js <part> <seconds> out.png    node tools/w40/look.js out.jpg 400 300 2 'IW.put(...)' (one picture)
   ====================================================================================================================== */

const IRON = {
  introHold: 0.6,              // a part's step waits while G.introT is above this (the part card)
  idleAfter: 18, awayAfter: 45, // s in which nobody did a thing, or in which no person did beside a busy computer: the giant's key runs down
  celebT: 1.6, leaveT: 3.6,    // calm after a big moment; then the page turns
  arriveT: 2.0, pageT: 1.0, pageGo: 0.45,   // the new part's page: how long it is there, how long it lies still, when play begins under it
  hintLife: 3, newsLife: 3.2, sayLife: 2.8,
  clang: { vx: 230, vy: 300, stun: 0.6, slide: 0.3, safe: 1.5, popV: 300, flatT: 0.45 },
  goldAfter: 3,                // Clangs inside one stretch of a part before its gold helper
  lift: { w: 60, gap: 34, valveR: 22, up: 190, down: 150 },   // the steam lift: plate width, valve distance, speeds
  // the medal: play time (s; idle waits and Part 8 not counted) and team Clangs. Set from bot runs (see GAME_NOTES).
  medal: { gold: { t: 720, clangs: 12 }, silver: { t: 1080, clangs: 30 } },   // bots: pair 528 s / 0 Clangs, noisy 742 s / ~32
  endT: 8.6,
  cpKey: 'iron:cp', cpV: 1, cpEvery: 2, cpNoteLife: 6, askOverMs: 700,
  impactGap: 1.0,
};
const IRON_ORDER = ['chase', 'leg', 'fists', 'boiler', 'heart', 'brain', 'fall', 'thumbs'];
// per part: title, paper (the page it is drawn on), the card's tip, Tick's line, rivets, the outfit
const IRON_PARTS = {
  chase:  { title: 'Under the Feet',    paper: 'sand', rivets: 10, outfit: 'ironchase', caption: true,
    tip: 'Run after a giant. Its feet land ahead of you and behind you. Then grab the chain on its heel!',
    line: 'It is walking toward Sunny Meadow. Catch it!' },
  leg:    { title: 'The Swinging Leg',  paper: 'sand', rivets: 10, outfit: 'ironrig', caption: true,
    tip: 'Climb a leg that keeps walking. Run the ramps while it swings, be on a ledge when it stomps.',
    line: 'Climb while it swings. Hold tight when it stomps.' },
  fists:  { title: 'The Fists',         paper: 'dusk', rivets: 8, outfit: 'ironrig',
    tip: 'One stands on the lock and taunts: the fist punches where the spotlight is. Jump clear, then the other runs up the arm to pull the pin!',
    line: 'MY FIST SQUASHES WHOEVER MY EYE IS ON! ...Just not on my LOCKS, please.' },
  boiler: { title: 'The Boiler',        paper: 'dark', rivets: 8, outfit: 'ironcrew', core: true,
    tip: 'One holds a valve to shut the steam, the other dashes through. Watch the pressure dial!',
    line: 'NOT THE BOILER. I JUST CLEANED THE BOILER.' },
  heart:  { title: 'The Gear Heart',    paper: 'dark', rivets: 8, outfit: 'ironcrew', core: true,
    tip: 'One works the signal lever, the other rides the platforms. The heart ticks once a second.',
    line: 'THAT IS MY HEART YOU ARE STANDING IN!' },
  brain:  { title: 'The Lantern Head',  paper: 'dark', rivets: 6, outfit: 'ironcrew', core: true,
    tip: 'Hold an earthing rod to switch off the lightning near it, while your partner dashes to the next.',
    line: 'Fine. Come up here and say that to my face. ...Further down. Down here.' },
  fall:   { title: 'Coming Apart',      paper: 'dawn', rivets: 10, outfit: 'ironcrew',
    tip: 'Get out while the drawing is rubbed out behind you. Faint lines will not hold you for long!',
    line: 'It is all coming apart! ...Could one of you carry me?' },
  thumbs: { title: 'Thumb War',         paper: 'dawn', rivets: 0, outfit: 'ironcrew', versus: true,
    tip: 'Two giant thumbs, one each. Slam, tuck and juke: pin your partner for a count of three!',
    line: 'Two good hands left. It would be a shame to waste them.' },
};
const IRON_RIVETS = IRON_ORDER.reduce((n, k) => n + IRON_PARTS[k].rivets, 0);   // 60
const IRON_PHASES = {};
const IRON_NONE = { setup() {} };
const ironRand = () => MODES.colossus.rand();
const ironPh = st => (st && IRON_PHASES[st.phase]) || IRON_NONE;
function ironCall(ph, name, ...args) { const f = ph && ph[name]; return typeof f === 'function' ? f.apply(ph, args) : undefined; }
const ironBusy = (st, p) => !!ironCall(ironPh(st), 'busy', st, p);
const ironCalm = st => G.mode !== 'play' || G.introT > 0 || !!st.cut || st.celebT > 0 || !!st.idle;
const ironStats = st => st.stats[st.phase] || (st.stats[st.phase] = {});
function ironSeeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ironLevelIndex = () => LEVELS.findIndex(l => l.mode === 'colossus');

/* --- the level entry (World 40 and its one level are added by world.js) --- */
const IRON_EMPTY_MAP = [...Array(18).fill('.'.repeat(32))].map((r, i) => (i === 15 ? '..1.2' + '.'.repeat(27) : r));
const IRON_DEF = { name: 'The Iron Colossus', world: 39, kind: 'team', mode: 'colossus', recordName: 'The Iron Colossus 2', drawn: true, loadScene: 'ironmarch', big: true, noTiles: true, ownHUD: true, noFalls: true, flowRooms: true, roomWord: 'Part', jobParts: true,
  cam: { zoom: 1.35, min: 0.8, leash: false, look: 0 },
  tip: 'Chase it, climb it, trick it, then pull out its three cores. You will need each other the whole way.',
  act: { label: 'action' },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>S</kbd> crouch',
    bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump <kbd>↓</kbd> crouch' },
  howTo: ['A wall too high? One stands on the steam lift, the other holds the action at its lever.', 'Up top, hold the action at the top lever to lift your partner.',
    'When its shadow grows, get out from under it.', 'The game saves at the start of every part.'],
  map: IRON_EMPTY_MAP,
  rooms: IRON_ORDER.map((phase, k) => ({ phase, title: IRON_PARTS[phase].title, ownStep: true, first: k % 2, outfit: IRON_PARTS[phase].outfit,
    act: { label: 'action' }, map: IRON_EMPTY_MAP, tip: IRON_PARTS[phase].tip })),
};
// part files call this at load time to fill in their own room: Object.assign(room, fields). Returns the room.
function ironRoom(phase, fields) {
  const room = IRON_DEF.rooms.find(r => r.phase === phase);
  if (!room) { console.warn('The Iron Colossus: no room with phase ' + phase); return null; }
  return Object.assign(room, fields || {});
}

/* --- talk, news, hints, words --- */
// Tick through his megaphone (from Part 3), or a hand-lettered caption (Parts 1 and 2)
function ironSay(st, text, life = IRON.sayLife, o = {}) {
  const cap = o.caption != null ? o.caption : !!st.part.caption;
  st.say = { text, t: 0, life, caption: cap };
  if (!cap) { Sfx.play('ironMegaphone'); if (st.tick && !st.tick.hidden && st.tick.pose !== 'ride') st.tick.shoutT = Math.min(1.4, life); }
}
function ironNews(st, text, gold = false, life = IRON.newsLife) { st.news = { text, gold, t: 0, life }; HUD.say(text, life); }
// room for a new word: the same word again takes the place of the old one, and where another word can still be read the new
// one goes above it, or below it when that would be outside the picture
function ironWordRoom(st, text, x, y, size) {
  const V = Cam.view(), plus = text === '+1';
  if (!plus) st.words = st.words.filter(q => q.screen || q.key || q.text !== text || Math.hypot(q.x - x, q.y - y) > 110);
  // the picture keeps a word whole at its sides (IS.word), so two far out at one side come to lie on each other
  const half = (s, n) => Math.min(V.w / 2 - 12, n * s * 0.42), inX = (v, h) => v > V.x - 80 && v < V.x + V.w + 80 ? clamp(v, V.x + h + 12, V.x + V.w - h - 12) : v;
  const hw = half(size, text.length), cx = inX(x, hw), top = Cam.roll ? -Infinity : V.y + 46 + size;
  const over = () => st.words.find(q => {
    if (q.screen || q.key || q.life - q.t < 0.2 || plus && q.text === '+1') return false;
    const s = q.size * (1 + q.grow), h = half(s, q.text.length);
    return Math.abs(q.y - q.rise * q.t / q.life - y) < (s + size) * 0.55 && Math.abs(inX(q.x, h) - cx) < h + hw;
  });
  let dir = -1;
  for (let i = 0, q; i < 4 && (q = over()); i++) {
    const at = q.y - q.rise * q.t / q.life, gap = (q.size * (1 + q.grow) + size) * 0.58;
    if (dir < 0 && at - gap < top) dir = 1;
    y = at + dir * gap;
  }
  return y;
}
function ironPop(st, x, y, text, o = {}) {
  const size = o.size || 18; y = ironWordRoom(st, text, x, y, size);
  st.words.push({ text, x, y, size, t: 0, life: o.life || 1.1, rot: o.rot || -0.06, rise: 30, fill: ironInkOf(text, o.fill), grow: 0, pop: true });
}
// a hand-lettered sound word on the page: THOOM, KLANG, SKREEE... (world coords unless o.screen)
function ironWord(st, text, x, y, size, o = {}) {
  const grow = o.grow == null ? 0.35 : o.grow; if (!o.key && !o.screen) y = ironWordRoom(st, text, x, y, size * (1 + grow));
  const w = { text, x, y, size, t: 0, life: o.life || 0.9, rot: o.rot != null ? o.rot : (ironRand() - 0.5) * 0.24, rise: o.rise || 0,
    fill: ironInkOf(text, o.fill), grow, screen: !!o.screen, key: o.key, pop: !o.key };
  if (o.key) st.words = st.words.filter(q => q.key !== o.key);
  st.words.push(w);
  return w;
}
// one white-on-black impact frame for the biggest hits (at most one a second; none under reduced motion)
function ironImpact(st, word) {
  if (reduceMotion || G.time - (st.impactAt == null ? -9 : st.impactAt) < IRON.impactGap) return;
  st.impactAt = G.time; st.impact = { t: 0, word: word || '' };
}
function ironWarn(st, id, s = 0.8) { st.warn[id] = Math.max(st.warn[id], s); }
function ironNext(st) { Sfx.play('ironNextStep'); ironActLabels(st); }
function ironCelebrate(st, s = IRON.celebT) { st.celebT = Math.max(st.celebT, s); }
function ironMiss(st, part) { st.miss[part] = (st.miss[part] || 0) + 1; return st.miss[part]; }
const ironMissN = (st, part) => st.miss[part] || 0;
function ironGoldOnce(st, key, text, o = {}) {
  if (st.goldGot[key]) return false;
  st.goldGot[key] = true; ironHelp(st, text, o); return true;
}
const ironHasGold = (st, key) => !!st.goldGot[key];
function ironHelp(st, text, o = {}) {
  ironNews(st, text, true, o.life || 4); Sfx.play('ironGoldHelp'); st.stats.help.push(text);
}
function ironHumanIds() {
  const ids = [0, 1].filter(k => !(typeof cpuOn === 'function' && cpuOn(k)));
  return ids.length ? ids : [0, 1];
}
function ironDev(id) { try { return actKey(id); } catch (e) { return 'kb'; } }
function ironKey(id, what) {
  const d = ironDev(id);
  if (d === 'pad') return { act: glyph('act'), jump: glyph('a'), up: 'up', down: 'down', left: '◀', right: '▶', move: '◀ ▶' }[what] || '';
  if (d === 'touch') return { act: 'the round button', jump: '▲', up: '▲', down: '▼', left: '◀', right: '▶', move: '◀ ▶' }[what] || '';
  return btnLabel(id, what);   // (their own keys: Settings can change them)
}

/* --- soft fails: the Clang --- */
function ironClang(st, p, o = {}) {
  if (!p || st.safe[p.id] > 0 || st.cut || ironBusy(st, p)) return false;
  if (!o.still && !p.alive) return false;
  const B = IRON.clang, kind = o.kind || 'clang', word = o.word || 'CLANG!';
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  ironWord(st, word, o.at ? o.at.x : cx, o.at ? o.at.y : p.y - 16, 20, { life: 1.1, rise: 26, grow: 0.25, fill: 'cream' });
  st.stars.push({ x: cx, y: cy, t: 0 });
  if (o.still) { /* the part moves its own riders */ }
  else if (o.to) {
    // squashed flat like paper for a moment, then popped back to a safe spot
    if (o.flat !== false) st.flat[p.id] = { t: 0, x: cx, y: p.y + p.h, to: o.to };
    p.x = o.to.x - p.w / 2; p.y = o.to.y - p.h;
    p.vx = 0; p.vy = -B.popV; p.grounded = false; p.jumping = false; p.offT = 0.05; p.carryVx = 0;
    p.stun = Math.max(p.stun, B.stun * 0.7); p.knockT = 0; p.sx = 0.7; p.sy = 1.3;
  } else {
    const fx = o.fromX != null ? o.fromX : cx - p.face;
    knock(p, (cx >= fx ? 1 : -1) * B.vx, -B.vy, B.stun, B.slide);
  }
  st.safe[p.id] = o.safe != null ? o.safe : B.safe;
  IRON_OUTFIT.crooked[p.id] = 3;
  st.stats.clangs[p.id]++; st.stats.kinds[kind] = (st.stats.kinds[kind] || 0) + 1;
  st.cpT = 0;
  Sfx.play('ironClang', p.id); rumble(p.id, 0.6, 0.4, 160);
  ironCall(ironPh(st), 'onClang', st, p, kind);
  return true;
}
function ironTeamClang(st, o = {}) {
  if (st.cut || st.teamSafe > 0) return false;
  st.teamSafe = o.safe != null ? o.safe : IRON.clang.safe;
  const kind = o.kind || 'clang';
  st.stats.team++; st.stats.kinds[kind] = (st.stats.kinds[kind] || 0) + 1;
  st.cpT = 0;
  const x = o.x != null ? o.x : st.cam.x + W / 2, y = o.y != null ? o.y : st.cam.y + 200;
  ironWord(st, o.word || 'CLANG!', x, y, 24, { life: 1.2, rise: 20, fill: 'cream' });
  Sfx.play('ironClang', 0); rumble(0, 0.6, 0.4, 160); rumble(1, 0.6, 0.4, 160);
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.18);
  return true;
}
const ironClangN = st => st.stats.clangs[0] + st.stats.clangs[1] + st.stats.team;

/* --- bodies: a hero on a list of rectangles (world coords) --- */

// solids: [{ x0, y0, x1, y1, one (one-way top), dx, dy (moved this tick: riders go with it), off, src }].
// o.still: no input; o.ctl(p, dt) runs instead of control(); o.partner: heroes stand on each other's heads.
// a stage wider than the picture, x0 .. x1: the picture goes toward the middle of the two. It never pushes a hero (that could
// push them into a wall): too far apart, whoever walks on is held at its edge, and it only moves as far as both stay in it
function ironKeepBoth(st, x0, x1, rate) {
  const ps = G.players.filter(p => p.alive), c = st.cam, m = 6;
  if (!ps.length) return;
  const span = () => [Math.max(...ps.map(p => p.x + p.w)) + m - W, Math.min(...ps.map(p => p.x)) - m];
  let [lo, hi] = span();
  if (lo > hi) { for (const p of ps) p.x = clamp(p.x, c.x + m, c.x + W - m - p.w); [lo, hi] = span(); }
  const want = clamp(ps.reduce((a, p) => a + p.x + p.w / 2, 0) / ps.length - W / 2, x0, x1 - W);
  c.x = clamp(clamp(c.x + (want - c.x) * Math.min(1, rate), lo, Math.max(lo, hi)), x0, x1 - W);
}
function ironBody(p, dt, solids, o = {}) {
  if (!p.alive) return null;
  const real = p.input;
  if (o.still) { p.input = NO_INPUT; p.pendingJump = false; }
  const was = p.grounded, g0 = p.ground;
  try { if (o.ctl) o.ctl(p, dt); else control(p, dt); } finally { p.input = real; }
  if (was && g0 && !g0.off) { const m = g0.src || g0; p.x += m.dx || 0; p.y += m.dy || 0; }
  const xOld = p.x;
  p.x += p.vx * dt;
  for (const r of solids) {
    if (r.one || r.off || r.head || r.slope || p.y + p.h <= r.y0 + 4 || p.y >= r.y1 - 0.5) continue;
    if (p.x + p.w > r.x0 && p.x < r.x1) {
      if (p.x + p.w / 2 < (r.x0 + r.x1) / 2) { p.x = r.x0 - p.w; p.vx = Math.min(0, p.vx); } else { p.x = r.x1; p.vx = Math.max(0, p.vx); }
    }
  }
  const feet0 = p.y + p.h, top0 = p.y;
  p.y += p.vy * dt;
  let ground = null;
  const list = o.partner ? solids.concat(ironHeads(p)) : solids;
  for (const r of list) {
    if (r.off || p.x + p.w <= r.x0 + 0.5 || p.x >= r.x1 - 0.5) continue;
    if (r.slope) {
      // a one-way slope (a ramp, a tilted plate): its top is ya at x0 .. yb at x1, under the hero's middle
      const cx = clamp(p.x + p.w / 2, r.x0, r.x1), sy = r.ya + (r.yb - r.ya) * (cx - r.x0) / (r.x1 - r.x0);
      const tol = 3 + Math.abs(r.yb - r.ya) / (r.x1 - r.x0) * Math.abs(p.vx * dt) + Math.max(0, r.dy || 0) + (was && g0 === r ? 8 : 0);
      // r.catch: a ramp rising into the feet of someone still going up (jumping onto it toward its high end) catches them
      const sy0 = r.catch ? r.ya + (r.yb - r.ya) * (clamp(xOld + p.w / 2, r.x0, r.x1) - r.x0) / (r.x1 - r.x0) : 0;
      if ((p.vy >= 0 || r.catch && feet0 <= sy0 + 0.5) && p.y + p.h >= sy && feet0 <= sy + tol && !(p.dropT > 0)) { p.y = sy - p.h; p.vy = 0; ground = r; }
      continue;
    }
    if (p.vy >= 0 && p.y + p.h >= r.y0 && feet0 <= r.y0 + 2 + Math.max(0, r.dy || 0) && !(r.one && p.dropT > 0 && !r.head)) { p.y = r.y0 - p.h; p.vy = 0; ground = r; }
    else if (!r.one && !r.head && p.vy < 0 && p.y < r.y1 && top0 >= r.y1 - 2) { p.y = r.y1; p.vy = 0; p.jumping = false; }
    else if (!r.one && !r.head && p.y + p.h > r.y0 + 0.5 && p.y < r.y1 - 0.5 && p.x + p.w > r.x0 + 0.5 && p.x < r.x1 - 0.5) {
      const up = p.y + p.h - r.y0, dn = r.y1 - p.y;
      if (up < dn) { p.y = r.y0 - p.h; p.vy = Math.min(0, p.vy); ground = r; } else { p.y = r.y1; p.vy = Math.max(0, p.vy); }
    }
  }
  // nobody is ever pushed down into the floor
  for (const r of solids) if (r.kind === 'floor' && p.y + p.h > r.y0 + 0.5 && p.x + p.w > r.x0 + 0.5 && p.x < r.x1 - 0.5) { p.y = r.y0 - p.h; p.vy = Math.min(0, p.vy); ground = r; }
  if (!ground && was && p.vy >= 0) for (const r of list) {
    if (r.off || p.x + p.w <= r.x0 + 0.5 || p.x >= r.x1 - 0.5 || (r.one || r.slope) && p.dropT > 0 && !r.head) continue;
    const ty = r.slope ? r.ya + (r.yb - r.ya) * (clamp(p.x + p.w / 2, r.x0, r.x1) - r.x0) / (r.x1 - r.x0) : r.y0;
    if (Math.abs(p.y + p.h - ty) < (r.slope ? 7 : 3)) { p.y = ty - p.h; ground = r; p.vy = 0; break; }
  }
  p.ground = ground; p.grounded = !!ground; p.tileGround = !!(ground && !ground.head); p.onPartner = !!(ground && ground.head); p.onOneWay = !!(ground && ground.one);
  if (p.grounded && !was && p.lastVy > 260) { p.sx = 1.25; p.sy = 0.78; Sfx.play('land'); }
  p.lastVy = p.grounded ? 0 : p.vy;
  // crouching (drawn lower)
  p.crouch = !!(p.grounded && !p.onPartner && p.input.down && p.stun <= 0);
  return ground;
}
// the partner's head as a one-way step
function ironHeads(p) {
  const o = G.players[1 - p.id];
  if (!o || !o.alive || o.ground && o.ground.head) return [];
  const top = o.y + (o.crouch ? o.h * 0.3 : 0);
  return [{ x0: o.x + 2, x1: o.x + o.w - 2, y0: top, y1: top + 6, one: true, head: true, dx: o.vx * DT, dy: 0, src: { dx: o.lastDx || 0, dy: o.lastDy || 0 } }];
}
// call once a tick after both bodies moved: remembers how far each moved (riders on heads go with them, but not when a
// Clang sets the lower one down somewhere else: that once threw the rider through the wall of the head, for good).
// ph.room: [left, right], the insides of a part's two walls: nobody ever stands behind them
function ironTrack(st) {
  const R = st.ph.room; if (R) for (const p of G.players) if (p.x < R[0] - 1 || p.x + p.w > R[1] + 1) { p.x = clamp(p.x, R[0], R[1] - p.w); p.vx = 0; }
  for (const p of G.players) { const q = st.trk[p.id], dx = q ? p.x - q.x : 0, dy = q ? p.y - q.y : 0, far = Math.abs(dx) > 14 || Math.abs(dy) > 14; p.lastDx = far ? 0 : dx; p.lastDy = far ? 0 : dy; st.trk[p.id] = { x: p.x, y: p.y }; }
}
// THE STEAM LIFT. o: { x0 (the plate's left edge), base (the floor's y at the foot), top (the wall top's y), low (the
// low valve's x), high (the high valve's x) }. Its plate is a one-way solid (L.solid): put it in the part's solids.
function ironLiftMake(o) {
  const K = IRON.lift, L = Object.assign({ h: 0, held: -1, was: -1, pull: [0, 0], ups: 0 }, o);
  L.x1 = L.x0 + K.w;
  L.solid = { x0: L.x0, x1: L.x1, y0: L.base, y1: L.base + 12, one: true, kind: 'lift', lift: L, dx: 0, dy: 0, ox0: L.x0 };
  return L;
}
const ironLiftFull = L => L.base - L.top;
// p stands on the plate
const ironLiftOn = (L, p) => !!(p.alive && p.grounded && p.ground === L.solid);
// which valve p stands at: 'low', 'high' or null
function ironLiftAt(L, p) {
  if (!p.alive || !p.grounded || ironLiftOn(L, p) || p.onPartner) return null;
  const cx = p.x + p.w / 2, f = p.y + p.h, R = IRON.lift.valveR;
  if (Math.abs(cx - L.low) < R && Math.abs(f - L.base) < 4) return 'low';
  if (Math.abs(cx - L.high) < R && Math.abs(f - L.top) < 4) return 'high';
  return null;
}
// call before the bodies move: the plate rises while a valve is held, sinks when none is
function ironLiftStep(st, lifts, dt) {
  const K = IRON.lift;
  for (const L of lifts) {
    if (L.solid.off) continue;
    const by = G.players.find(p => p.input.act && ironLiftAt(L, p));
    L.held = by ? by.id : -1;
    for (const k of [0, 1]) L.pull[k] = Math.max(0, L.pull[k] - dt * 4);
    if (by) L.pull[ironLiftAt(L, by) === 'low' ? 0 : 1] = 1;
    if (L.held >= 0 && L.was < 0) Sfx.play('ironLiftHiss');
    const h0 = L.h, full = ironLiftFull(L);
    L.h = clamp(L.h + (L.held >= 0 ? K.up : -K.down) * dt, 0, full);
    if (L.h >= full && h0 < full) { Sfx.play('ironLiftClunk'); for (const p of G.players) if (ironLiftOn(L, p)) { L.ups++; st.stats.lifts = (st.stats.lifts || 0) + 1; } }
    L.solid.dy = -(L.h - h0); L.solid.y0 = L.base - L.h; L.solid.y1 = L.solid.y0 + 12;
    L.was = L.held;
  }
}
// players stand and land with no input (cards, cutscenes); on solids if given
function ironCoast(st, dt, solids) {
  for (const p of G.players) {
    p.pendingJump = false; p.pendingAct = false;
    if (solids) { ironBody(p, dt, solids, { still: true }); continue; }
    const real = p.input;
    p.input = NO_INPUT;
    try { control(p, dt); if (p.alive) { moveX(p, p.vx * dt); moveY(p, p.vy * dt); postStep(p); } } finally { p.input = real; }
  }
}
/* --- gold rivets (60 over Parts 1-7): list of [x, y] world coords --- */
function ironRivetsSetup(st, list) {
  st.ph.rivets = list.map(([x, y], i) => ({ i, x, y, got: false, t: 0 }));
}
function ironRivetsStep(st, dt = DT) {
  const R = st.ph.rivets;
  if (!R) return;
  for (const r of R) {
    if (r.got) { r.t += dt; continue; }
    for (const p of G.players) {
      if (!p.alive) continue;
      if (Math.abs(p.x + p.w / 2 - r.x) < 18 && Math.abs(p.y + p.h / 2 - r.y) < 22) {
        r.got = true; r.t = 0; st.rivets[st.phaseNo] = (st.rivets[st.phaseNo] || 0) + 1;
        st.rivStreak = (st.rivStreakT > 0 ? st.rivStreak : 0) + 1; st.rivStreakT = 2;
        Sfx.play('ironRivetTing', Math.min(6, st.rivStreak)); ironPop(st, r.x, r.y - 10, '+1', { size: 13 });
        break;
      }
    }
  }
}
/* --- Tick: state --- */
function ironNewTick() {
  return { x: 760, y: 220, s: 1, face: -1, pose: 'idle', mood: 'cross', t: 0, hidden: true, alpha: 1, shoutT: 0, blink: 0, blinkT: 2, ride: -1, key: 0 };
}
function ironTickStep(st, dt) {
  const c = st.tick;
  c.t += dt; c.key += dt * (st.idle ? 0.2 : 3);
  if (c.shoutT > 0) c.shoutT = Math.max(0, c.shoutT - dt);
  c.blink -= dt; c.blinkT -= dt;
  if (c.blinkT <= 0) { c.blink = 0.13; c.blinkT = 1.8 + ((c.t * 7.3) % 2.4); }
  if (c.ride >= 0) {
    const p = G.players[c.ride];
    c.x = p.x + p.w / 2; c.y = p.y - (c.ride === 0 ? 6 : 2); c.face = p.face || 1; c.pose = 'ride';
  }
}

/* --- the idle wait: the giant winds down when nobody does anything (not while a person only waits for a busy computer) --- */
function ironIdleTick(st, dt) {
  const ph = ironPh(st);
  const any = ironHumanIds().some(k => { const i = G.players[k].input; return i.left || i.right || i.jump || i.down || i.up || i.act || !!ironCall(ph, 'present', st, G.players[k]); });
  if (any) {
    if (st.idle) { st.idle = false; Sfx.play('ironKeyWind'); ironNews(st, 'The Colossus winds back up!'); }
    st.idleT = st.restT = 0; return;
  }
  st.idleT += dt; st.restT += dt; for (const p of G.players) if (cpuOn(p.id)) { const l = CPU.last[p.id]; if (l.left || l.right || l.jump || l.act || l.down || l.up) st.restT = 0; }
  if (!st.idle && (st.restT >= IRON.idleAfter || st.idleT >= IRON.awayAfter) && !st.cut && G.introT <= 0) { st.idle = true; Sfx.play('ironKeyUnwind'); }
}

/* --- per-role action words on the touch buttons, the top-bar legend and the cards --- */
let ironLabelEls = null;
function ironActLabels(st) {
  const def = G.level && G.level.def;
  if (!def || !def.act) return;
  let want = ironCall(ironPh(st), 'labels', st);
  if (!want) want = def.act.labels || [def.act.label, def.act.label];
  const key = want[0] + '|' + want[1];
  if (st.labKey === key) return;
  st.labKey = key;
  def.act = Object.assign({}, def.act, { labels: [want[0], want[1]] });
  try {
    const lg = ironCall(ironPh(st), 'legend', st);
    if (lg && G.mode === 'play') setLegend(lg);
    if (!ironLabelEls || !ironLabelEls.every(o => document.contains(o.el))) ironLabelEls = Array.from(document.querySelectorAll('[data-actlabel]')).map(el => {
      const box = el.closest('[data-p]') || el.closest('[data-legp]') || el.closest('.kb-only') || el.closest('.pad-only');
      const id = box && box.dataset.p !== undefined ? +box.dataset.p : box && box.dataset.legp !== undefined ? +box.dataset.legp : -1;
      return { el, id };
    });
    for (const o of ironLabelEls) {
      const w = o.id < 0 ? (want[0] === want[1] ? want[0] : want[0] + '/' + want[1]) : want[o.id];
      if (o.el.textContent !== w) o.el.textContent = w;
    }
    if (typeof fitActLabels === 'function') fitActLabels();
  } catch (e) { /* no page (tests) */ }
}

/* --- checkpoints: the start of every part after the first, kept in the browser --- */
const ironCpOn = () => !!MODES.colossus.cpOn || (!G.manual && G.mode === 'play');
const ironPlain = o => !!o && typeof o === 'object' && !Array.isArray(o);
const ironNum0 = n => typeof n === 'number' && isFinite(n) && n >= 0;
function ironCpOk(cp) {
  if (!ironPlain(cp) || cp.v !== IRON.cpV || !Number.isInteger(cp.era) || cp.era < 1 || cp.era >= IRON_ORDER.length) return false;
  if (!ironNum0(cp.time) || cp.time > 1e6 || !Array.isArray(cp.rivets) || cp.rivets.length !== IRON_ORDER.length || !cp.rivets.every(ironNum0)) return false;
  if (!Number.isInteger(cp.cores) || cp.cores < 0 || cp.cores > 3) return false;
  const s = cp.stats;
  if (!ironPlain(s) || !Array.isArray(s.clangs) || s.clangs.length !== 2 || !s.clangs.every(ironNum0) || !ironNum0(s.team)) return false;
  if (!ironPlain(s.kinds) || !Array.isArray(s.help) || !Array.isArray(s.phaseT) || (s.idleT !== undefined && !ironNum0(s.idleT))) return false;
  return IRON_ORDER.every(k => s[k] === undefined || ironPlain(s[k]));
}
function ironCpGet() {
  const cp = store.get(IRON.cpKey);
  if (ironCpOk(cp)) return cp;
  if (cp != null) ironCpClear();
  return null;
}
function ironCpWrite(st, era, time) {
  st.cp = null;
  if (!ironCpOn() || era < 1 || era >= IRON_ORDER.length) return;
  let stats; try { stats = JSON.parse(JSON.stringify(st.stats)); } catch (e) { return; }
  st.cp = { v: IRON.cpV, era, time: Math.round(Math.max(0, time) * 10) / 10, stats, rivets: st.rivets.slice(), cores: st.cores, vsTime: st.vsTime || 0 };
  st.cpT = IRON.cpEvery;
  store.set(IRON.cpKey, st.cp);
}
function ironCpSave(st) { ironCpWrite(st, st.phaseNo, G.time); }
function ironCpLive(st) {
  if (!st.cp || st.cp.era !== st.phaseNo || st.cut) return;
  st.cp.live = { time: Math.round(Math.max(0, G.time) * 10) / 10, clangs: st.stats.clangs.slice(), team: st.stats.team };
  st.cpT = IRON.cpEvery;
  store.set(IRON.cpKey, st.cp);
}
function ironCpClear() { store.set(IRON.cpKey, null); if (G.mst) G.mst.cp = null; }

/* --- the mode: parts, the page turn, the ending --- */
function ironInit(st) {
  st.stats = { clangs: [0, 0], team: 0, kinds: {}, help: [], phaseT: [], idleT: 0 };
  for (const k of IRON_ORDER) st.stats[k] = {};
  st.rivets = IRON_ORDER.map(() => 0); st.cores = 0; st.vsTime = 0;
  st.ended = false; st.resumed = 0; st.cp = null; st.cpT = 0; st.cpNote = null; st.askOver = 0;
}
function ironStartPhase(st, L) {
  const def = L.def;
  const prev = IRON_PHASES[st.phase];
  if (prev && st.phase !== def.phase) ironCall(prev, 'leave', st);
  st.phase = def.phase; st.phaseNo = def.roomIndex || 0; st.part = IRON_PARTS[st.phase] || IRON_PARTS.chase;
  st.ph = {}; st.phT = 0; st.cam = { x: 0, y: 0 }; st.miss = {}; st.goldGot = {}; st.trk = [null, null];
  st.cut = null; st.celebT = 0; st.say = null; st.news = null; st.words = []; st.stars = []; st.flat = [null, null];
  st.safe = [0, 0]; st.teamSafe = 0; st.warn = [0, 0]; st.idleT = st.restT = 0; st.idle = false; st.labKey = '';
  st.impact = null; st.impactAt = -9; st.rivStreak = 0; st.rivStreakT = 0; st.lineSaid = false;
  st.arriveT = st.phaseNo > 0 ? IRON.arriveT : 0; IS.x = 480; IS.y = 270;
  st.tick = ironNewTick();
  st.rivets[st.phaseNo] = 0;   // (a restarted part collects its rivets again)
  if (!st.stats[st.phase]) st.stats[st.phase] = {};
  setOutfit(st.part.outfit);
  // soot builds up through the inside parts; hats sit straight and dust and bolts come off on a new part
  IRON_OUTFIT.soot = { boiler: 0.25, heart: 0.5, brain: 0.75, fall: 1, thumbs: 1 }[st.phase] || 0;
  IRON_OUTFIT.crooked = [0, 0]; IRON_OUTFIT.dusty = [0, 0]; IRON_OUTFIT.bolt = [0, 0]; IRON_OUTFIT.snap = false;
  if (G.mode === 'play') setLegend(def.legend || IRON_DEF.legend);
  if (!IRON_PHASES[def.phase]) console.warn('The Iron Colossus: no IRON_PHASES.' + def.phase);
  ironCpSave(st);
  for (const p of G.players) { p.crouch = false; p.ground = null; }
  ironCall(ironPh(st), 'setup', st, L);
  ironActLabels(st);
  st.cpNote = null;
  if (st.resumed === 1) { st.resumed = 2; st.cpNote = { text: 'Checkpoint: Part ' + (st.phaseNo + 1) + '. Pause to start over from Part 1.', t: 0, life: IRON.cpNoteLife }; }
}
function ironCoastPhase(st, dt) { const ph = ironPh(st); if (ph.coast) ironCall(ph, 'coast', st, dt); else ironCoast(st, dt, st.ph.solids); }
function ironTick(st, dt) {
  const ph = ironPh(st);
  if (G.introT <= 0) st.phT += dt;
  ironIdleTick(st, dt);
  for (const k of ['crooked', 'dusty']) for (let i = 0; i < 2; i++) IRON_OUTFIT[k][i] = Math.max(0, IRON_OUTFIT[k][i] - dt);
  if (st.celebT > 0) st.celebT = Math.max(0, st.celebT - dt);
  if (st.arriveT > 0) st.arriveT = Math.max(0, st.arriveT - dt);
  if (st.say && (st.say.t += dt) >= st.say.life) st.say = null;
  if (st.news && (st.news.t += dt) >= st.news.life) st.news = null;
  if (st.cpNote && G.introT <= 0 && st.arriveT <= 0 && !st.cut) { ironNews(st, st.cpNote.text, true, st.cpNote.life); st.cpNote = null; }
  for (let k = 0; k < 2; k++) {
    st.safe[k] = Math.max(0, st.safe[k] - dt); st.warn[k] = Math.max(0, st.warn[k] - dt);
    const f = st.flat[k]; if (f && (f.t += dt) > IRON.clang.flatT) st.flat[k] = null;
  }
  st.teamSafe = Math.max(0, st.teamSafe - dt);
  st.rivStreakT = Math.max(0, st.rivStreakT - dt);
  for (const q of st.words) q.t += dt;
  if (st.words.length && st.words.some(q => q.t > q.life)) st.words = st.words.filter(q => q.t <= q.life);
  for (const q of st.stars) q.t += dt;
  if (st.stars.length && st.stars[0].t > 0.6) st.stars = st.stars.filter(q => q.t <= 0.6);
  if (st.impact && (st.impact.t += dt) > 0.09) st.impact = null;
  ironTickStep(st, dt);
  if (st.cut) { ironCutStep(st, dt); if (G.mst === st && st.cut && st.cut.kind === 'leave') ironCoastPhase(st, dt); return; }
  if (G.introT > IRON.introHold || st.arriveT > IRON.pageGo) {
    for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; }
    if (ph.wait) ironCall(ph, 'wait', st, dt); else ironCoastPhase(st, dt);
    ironActLabels(st);
    return;
  }
  if (!st.lineSaid && G.introT <= 0 && st.arriveT <= 0) { st.lineSaid = true; ironSay(st, st.part.line, 3.6); }
  ironCall(ph, 'step', st, dt);
  ironTrack(st);
  ironActLabels(st);
}
function ironStep(st, dt) {
  if (!st.tick) return;
  // (the shot: once the level is won the shared camera takes over for a second, and must not close in and cut the big words)
  if (st.cut && st.cut.kind === 'end') { ironEndStep(st, dt); if (G.mst === st) { IS.look(st, dt); Cam.shot = { x: 0, y: 0, w: W, h: H, t: 9 }; } return; }
  ironTick(st, dt);
  // the next part (after the tick: a new part places the heroes itself)
  if (st.cut && st.cut.go && G.mst === st) { ironNextRoom(); return; }
  IS.look(st, dt);
}
// (the pages say what the new part is called: no title sweeps over them, and the picture is there at once)
function ironNextRoom() { nextRoom(); HUD.title = null; IS.look(G.mst, 0, true); }
// The part is won. o.say: a line; o.core: a power core comes out (its socket fills).
function ironPhaseDone(st, o = {}) {
  if (st.cut) return false;
  st.stats.phaseT[st.phaseNo] = Math.round(st.phT * 10) / 10;
  if (o.core) { st.cores = Math.min(3, st.cores + 1); ironNews(st, 'Power core ' + st.cores + ' of 3 out!', true, 3.4); Sfx.play('ironPartClear'); }
  const def = G.level.def;
  if (def.roomIndex >= def.roomCount - 1) return ironEnding(st, o);
  ironCpWrite(st, st.phaseNo + 1, G.time + IRON.leaveT);
  st.cut = { kind: 'leave', t: 0, said: false, say: o.say || null };
  if (!o.core) Sfx.play('ironPartClear');
  return true;
}
function ironCutStep(st, dt) {
  const c = st.cut;
  if (c.kind !== 'leave') return;
  c.t += dt;
  if (!c.said) { c.said = true; if (c.say) ironSay(st, c.say, 2.4); }
  if (c.t > IRON.leaveT - 1.15 && !c.flap) { c.flap = true; Sfx.play('ironPaperFlap'); }
  if (c.t >= IRON.leaveT) c.go = true;   // (ironStep turns the page, once the heroes are back in the picture's own measure)
}
// The ending (after the Thumb War): the winner's hand lifts both heroes and Tick up over Sunny Meadow at sunrise.
// The thumbs part draws it (IRON_END.draw) when it is loaded; the core keeps the clock and the lines.
const IRON_END = {};
function ironEnding(st, o = {}) {
  if (st.cut && st.cut.kind === 'end') return false;
  st.cut = { kind: 'end', t: 0, step: 0, line: o.say || null, flecks: [] };
  st.cam = { x: 0, y: 0 }; st.news = null; st.warn = [0, 0];
  Sfx.play('ironCrowning');
  return true;
}
function ironEndStep(st, dt) {
  const c = st.cut;
  c.t += dt;
  ironTickStep(st, dt);
  if (st.say && (st.say.t += dt) >= st.say.life) st.say = null;
  for (const q of st.words) q.t += dt;
  for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; p.vx = 0; p.vy = 0; }
  const at = (n, time) => c.step === n && c.t >= time && ++c.step;
  if (at(0, 0.3)) ironSay(st, c.line || 'Well. That is the last of my giant.', 2.6, { caption: false });
  if (at(1, 3.0)) ironSay(st, 'Smaller steps from now on. Promise.', 2.6, { caption: false });
  if (at(2, 5.6)) { Sfx.play('ironKeyWind'); }
  if (c.t > 2.2 && (G.tickN % 5) === 0) c.flecks.push({ x: 60 + ironRand() * (W - 120), y: -10, vx: (ironRand() - 0.5) * 40, vy: 60 + ironRand() * 60, r: ironRand() * 6, col: ironRand() < 0.5 ? (ironRand() < 0.5 ? PCOL[0] : PCOL[1]) : '#f2b632', t: 0 });
  for (const f of c.flecks) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 3; }
  if (c.flecks.length > 80) c.flecks = c.flecks.filter(f => f.y < H + 20);
  if (at(3, IRON.endT)) { st.ended = true; ironCpClear(); levelClear(); }
}

MODES.colossus = {
  rand: Math.random,
  cpOn: false,
  medals: { bronze: 'Stop the Colossus', goals: [
    { key: 'time', gold: IRON.medal.gold.t, silver: IRON.medal.silver.t },
    { key: 'clangs', gold: IRON.medal.gold.clangs, silver: IRON.medal.silver.clangs, word: 'Clang', text: n => n + ' or fewer Clangs', gap: (v, n) => Math.max(1, Math.ceil(v - n)) + ' fewer Clangs' },
  ] },
  // play time without idle waits and without Part 8 (G.time stops during it), and team Clangs
  medalValues() { const st = G.mst; return st && st.stats ? { time: Math.max(0, G.time), clangs: ironClangN(st) } : {}; },
  music() { const st = G.mst; if (!st || !st.tick) return null; const m = ironCall(ironPh(st), 'music', st); return m || null; },
  setup(st, L) {
    ironInit(st);
    const cp = ironCpOn() ? ironCpGet() : null;
    if (!cp) { ironStartPhase(st, L); return; }
    Object.assign(st.stats, cp.stats);
    for (let k = 0; k < st.rivets.length; k++) st.rivets[k] = cp.rivets[k] || 0;
    st.cores = cp.cores; st.vsTime = cp.vsTime || 0;
    st.resumed = 1;
    G.time = cp.time;
    const lv = ironPlain(cp.live) ? cp.live : {};
    if (ironNum0(lv.time)) G.time = Math.max(G.time, lv.time);
    if (Array.isArray(lv.clangs)) for (let k = 0; k < 2; k++) if (ironNum0(lv.clangs[k])) st.stats.clangs[k] = Math.max(st.stats.clangs[k], lv.clangs[k]);
    if (ironNum0(lv.team)) st.stats.team = Math.max(st.stats.team, lv.team);
    G.room = cp.era - 1;
    ironNextRoom();
  },
  room(k, L) { ironStartPhase(G.mst, L); },
  step(dt) {
    const st = G.mst;
    ironStep(st, dt);
    // the clock stops while the giant winds down for an away person, and in the Thumb War (not part of the medal)
    if (st.tick && !st.cut && G.mode === 'play') {
      if (st.idle) { G.time = Math.max(0, G.time - dt); st.stats.idleT += dt; }
      else if (st.part && st.part.versus) { G.time = Math.max(0, G.time - dt); st.vsTime += dt; }
    }
    st.askOver = 0;
    if (st.cp && (st.cpT -= dt) <= 0) ironCpLive(st);
  },
  onKill(p) { const st = G.mst; if (st.tick && !(st.cut && st.cut.kind === 'end')) ironCall(ironPh(st), 'onKill', st, p); },
  onRespawn(p) { const st = G.mst; if (st.tick && !(st.cut && st.cut.kind === 'end')) ironCall(ironPh(st), 'onRespawn', st, p); },
  opening(st) { HUD.title = null; IS.look(st, 0, true); },
  backdrop() { const st = G.mst; return st.tick ? Quill.bare(() => IS.backdrop(st)) : false; },
  back() { const st = G.mst; if (st.tick) Quill.bare(() => IS.back(st)); },
  draw() { const st = G.mst; if (st.tick) Quill.bare(() => IS.draw(st)); },
  drawTop() { const st = G.mst; if (st.tick) Quill.bare(() => IS.top(st)); },
  printPage() { const st = G.mst; if (st.tick) Quill.bare(() => IS.print(st)); },
  hud() { const st = G.mst; if (st.tick) IS.hud(st); },
  pictures() { const st = G.mst; if (st.tick) Quill.bare(() => IS.pictures(st)); },
  softOf(q, u) { Quill.bare(() => IC.soft(q, u)); },
  stats() { return ironStatsOut(G.mst); },
  pauseExtra() {
    const st = G.mst;
    if (!st || !st.tick || !(st.phaseNo > 0)) return null;
    ironCpLive(st);
    return { replay: 'Restart this part', more: [{ label: st.askOver ? 'Really start over? Press again' : 'Start over from Part 1', arg: 'startover' }] };
  },
  pauseAct(arg) {
    if (arg !== 'startover') return;
    const st = G.mst, now = Date.now();
    if (!st.askOver) { st.askOver = now; if (typeof showPauseCard === 'function') showPauseCard(); return; }
    if (now - st.askOver < IRON.askOverMs) return;
    ironCpClear(); loadLevel(G.levelIndex);
  },
};

// The results card: Time and Record (framework), Clangs, then the rivets, the Thumb War and the story line.
function ironStatsOut(st) {
  const n = ironClangN(st), got = st.rivets.reduce((a, b) => a + b, 0);
  const out = [{ label: 'Clangs', values: [st.stats.clangs[0], st.stats.clangs[1]] }];
  const bits = ['Gold rivets: ' + got + ' of ' + IRON_RIVETS];
  for (const ph of IRON_ORDER.slice().reverse()) {
    const P = IRON_PHASES[ph];
    if (!P) continue;
    const tile = ironCall(P, 'stat', st), line = ironCall(P, 'statLine', st);
    if (tile && tile.label) bits.push(tile.label + ': ' + (tile.values ? tile.values.join(' - ') : tile.value));
    if (line) bits.push(line);
  }
  out.push(bits.map(l => l + '.').join(' '));
  out.push((n === 0 ? 'Not one Clang! ' : '') + 'The Colossus stopped one step from home. Tick is taking smaller steps now.');
  return out;
}

const ironHeadLift = (st, p) => (IS.end(st) ? 0 : ironCall(ironPh(st), 'headLift', st, p) || (st.tick.ride === p.id ? 18 : 0));

/* --- sounds (the shared kit sounds; parts add their own) --- */
// a Clang: a comic gong, soft
Sfx.extra.ironClang = function (p) { this.tone(392 * p, 0.5, 'triangle', 0.05, 380 * p); this.tone(588 * p, 0.35, 'sine', 0.025, 560 * p, 0.01); this.noise(0.12, { f: 2400, q: 2, vol: 0.02 }); };
Sfx.extra.ironPopBack = function () { this.tone(300, 0.12, 'sine', 0.04, 700); };
Sfx.extra.ironRivetTing = function (p, n) { const f = 1320 * Math.pow(1.06, (n || 1) - 1); this.tone(f, 0.08, 'triangle', 0.045); this.tone(f * 1.5, 0.14, 'sine', 0.025, null, 0.05); };
Sfx.extra.ironGoldHelp = function () { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.05, null, i * 0.06)); };
Sfx.extra.ironNextStep = function () { [523, 784, 659, 988].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.045, null, i * 0.07)); this.noise(0.12, { f: 3000, q: 1, vol: 0.012, delay: 0.1 }); };
// Tick's tune on bells (a part cleared)
Sfx.extra.ironPartClear = function () { [659, 784, 880, 784, 1047].forEach((f, i) => { this.tone(f, 0.22, 'sine', 0.045, null, i * 0.11); this.tone(f * 2, 0.12, 'triangle', 0.015, null, i * 0.11); }); };
// the megaphone: a brassy squawk and a gabble
Sfx.extra.ironMegaphone = function () { this.tone(520, 0.08, 'sawtooth', 0.02, 760); for (let k = 0; k < 4; k++) this.tone(620 + Math.random() * 300, 0.05, 'square', 0.012, null, 0.1 + k * 0.06); };
// paper: a scratch of pencil, a rub of eraser, a page flap
Sfx.extra.ironPencilScratch = function () { this.noise(0.18, { type: 'highpass', f: 3800, vol: 0.02, a: 0.03 }); this.noise(0.1, { type: 'highpass', f: 5200, vol: 0.015, delay: 0.12 }); };
Sfx.extra.ironEraserRub = function () { for (let k = 0; k < 3; k++) this.noise(0.12, { f: 900, q: 0.6, vol: 0.025, delay: k * 0.1 }); };
Sfx.extra.ironPaperFlap = function () { this.noise(0.25, { f: 1400, to: 500, q: 0.7, vol: 0.035, a: 0.02 }); this.tone(140, 0.12, 'sine', 0.03, 90, 0.18); };
Sfx.extra.ironKeyWind = function () { for (let k = 0; k < 5; k++) this.tone(1500 + k * 60, 0.03, 'square', 0.02, null, k * 0.07); };
Sfx.extra.ironKeyUnwind = function () { for (let k = 0; k < 6; k++) this.tone(1700 - k * 110, 0.035, 'square', 0.018, null, k * 0.1 + k * k * 0.01); };
Sfx.extra.ironStompTell = function () { this.tone(60, 1.1, 'sawtooth', 0.025, 110); this.noise(1.0, { type: 'lowpass', f: 300, to: 700, vol: 0.03, a: 0.6 }); };
Sfx.extra.ironStomp = function () { this.tone(70, 0.5, 'sine', 0.12, 32); this.noise(0.5, { type: 'lowpass', f: 400, to: 90, vol: 0.09, a: 0.004 }); for (let k = 0; k < 4; k++) this.tone(900 + k * 230, 0.05, 'square', 0.012, null, 0.06 + k * 0.05); };
Sfx.extra.ironLiftHiss = function () { this.noise(0.5, { type: 'highpass', f: 2400, vol: 0.03, a: 0.05 }); this.tone(110, 0.3, 'sawtooth', 0.015, 150); };
Sfx.extra.ironLiftClunk = function () { this.tone(140, 0.1, 'square', 0.035, 90); this.noise(0.06, { f: 1600, vol: 0.025 }); };
Sfx.extra.ironCrowning = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.05, null, i * 0.09)); };

/* ===== TEST HOOK (bots: window.__pipbo.MODES.colossus.test) ===== */
MODES.colossus.test = {
  IRON, IRON_PHASES, IRON_ORDER, IRON_PARTS,
  index: ironLevelIndex,
  seed(n) { MODES.colossus.rand = n == null ? Math.random : ironSeeded(n); },
  jump(k = 0, o = {}) {
    const i = ironLevelIndex();
    if (typeof k === 'string') k = Math.max(0, IRON_ORDER.indexOf(k));
    if (o.seed != null) this.seed(o.seed);
    const was = MODES.colossus.cpOn, man = G.manual;
    MODES.colossus.cpOn = false; G.manual = true;
    try { loadLevel(i); if (k > 0) { G.room = k - 1; ironNextRoom(); } } finally { MODES.colossus.cpOn = was; G.manual = man; }
    if (!o.intro) { G.introT = 0; G.mst.arriveT = 0; }
    return G.mst;
  },
  st: () => G.mst, ph: () => G.mst.ph, phase: () => G.mst.phase, calm: () => ironCalm(G.mst),
  done: o => ironPhaseDone(G.mst, o), ending: () => ironEnding(G.mst),
  clang: (id, o) => ironClang(G.mst, G.players[id], o), bump: o => ironTeamClang(G.mst, o),
  cp(on) { MODES.colossus.cpOn = !!on; }, cpGet: ironCpGet, cpClear: ironCpClear,
};
