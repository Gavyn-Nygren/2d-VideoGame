/* Pip & Bo - World 37 Medieval Tournament: shared helpers for the four tournament levels (loads before them). */
'use strict';

/* The only global here is TOURNEY. The King's Grand Tournament: striped pavilions, pennants in the wind, a tilt yard with
   packed stands, a market town outside the walls and a rival baron's castle on the hill. Pip and Bo are squires who end up
   doing everything the knights should have done. Not a toddler world (Gavyn): the carriage really is out of control, lances
   splinter, the castle rains fire arrows and boulders. Nobody gets hurt on screen: a failure is a tumble into hay, a dunk, a
   dented helmet with stars, or a restart of the stretch. World 7 Castle Quest is a storybook castle inside, with cannons;
   there are no cannons in this world.
   Everything is drawn by hand: the pen and the shared pictures are in tourney-pen.js (TPen), tourney-art.js (TOURNEY.art)
   and ride-art.js (TOURNEY.ride), each level's own land and things in realm-* (37-1), joust-* (37-2), siege-* (37-3) and
   lists-art.js (37-4). The outfits are at the bottom of each level file (defineOutfit).
   The players-and-keys, effects and HUD helpers are World 31's SHRUNK kit (same names, same arguments: its header is the
   manual for those), so this file loads after js/levels/world31/shrunk-kit.js.
   Nothing here touches the rules of a level and nothing keeps state between levels (state lives in G.mst).
   Usual start of a level file:   (() => { const K = TOURNEY; ... TOURNEY.defs.<mode> = {...}; })();

   K.goldHelp(st, text, life)          the gold-help banner (plays tourneyHelp, counts st.stats.helps).
   Sounds (Sfx.play('tourneyFanfare')): tourneyFanfare, tourneyGallop(speed 1..3), tourneyCrack (a lance), tourneyClang
     (a shield), tourneyRoar (the crowd), tourneyGasp, tourneyRattle (a cart), tourneyWhinny, tourneyCreak (a catapult),
     tourneyThump, tourneyThunk (an arrow), tourneyHelp (played by K.goldHelp), tourneyPop (a collectable),
     tourneyCheer, tourneyBoing (into the hay). Levels add their own as Sfx.extra.<mode>Name. */
const TOURNEY = (() => {
  const S = SHRUNK, K = { defs: {} };
  for (const k of ['FONT', 'lerp', 'smooth', 'hash', 'mmss', 'stubMap', 'BREAK', 'quiet', 'key', 'track', 'both', 'idle', 'actLabels',
    'hide', 'unhide', 'place', 'fx', 'pop', 'part', 'spark', 'confetti', 'dust', 'poof', 'hint', 'hintOnce', 'msg', 'tickFx', 'star',
    'drawParts', 'drawPops', 'chip', 'panel', 'meter', 'medal', 'helpLine', 'drawMsg', 'prompter', 'hero']) K[k] = S[k];
  K.goldHelp = (st, text, life) => {
    st.msg = { text, col: C.gold, t: 0, life: life || 4.4, gold: true };
    if (st.stats) st.stats.helps = (st.stats.helps || 0) + 1;
    Sfx.play('tourneyHelp');
  };

  // For a level's pictures() (js/painters.js): the painters in the background only see how a level starts, so this goes through the
  // rest of it without anything being painted. tell(see) calls see({ what is different in G.mst then }) for each moment; look() draws
  // it, the ones furthest on (where: what counts, st.x or st.tx) last: the painters work the list off from the start.
  // Afterwards everything is as it was: without painters it is the page itself that runs this.
  K.scout = (st, look, tell, where = null) => {
    const was = Object.assign({}, st), lens = Object.assign({}, Lens), bits = G.particles, play = Sfx.play; G.particles = []; Sfx.play = () => {};
    const back = () => { for (const k in st) if (!(k in was)) delete st[k]; Object.assign(st, was); };
    const one = (o, z = 1) => { back(); Object.assign(st, o); Lens.free = true; Lens.cut(z, 480, 270); ctx.save(); try { look(); } finally { ctx.restore(); } }, all = [];
    try { tell(where ? (o, z) => { all.push([o, z]); } : one); all.sort((a, b) => (a[0][where] || 0) - (b[0][where] || 0)); for (const q of all) one(...q); } finally { back(); G.particles = bits; Sfx.play = play; for (const k of ['z', 'x', 'y', '_p', 'kx', 'ky', 'free', '_was', '_v']) Lens[k] = lens[k]; }
  };
  // every pose of the four bandits and of a horse, at each step of its legs
  K.poses = (Q, kinds, poses, horses = []) => {
    for (const kind of kinds) for (const pose of poses) for (const mood of ['', 'scared', 'dizzy']) for (const held of [0, 1]) Q.rogue(0, 0, { kind, pose, mood, held, t: 0.3, seed: 0 });
    for (const h of horses) for (const pose of ['gallop', 'stand', 'jump', 'rear']) for (const mood of ['', 'wild']) for (let i = 0; i < 16; i++) Q.horse(0, 0, Object.assign({ pose, mood, ph: i / 16 * 6.2832, air: pose === 'jump' ? (i & 3) / 3 : 0, t: 0 }, h));
  };

  /* ---------- sounds ---------- */
  Sfx.extra.tourneyFanfare = function () { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { this.tone(f, 0.16, 'sawtooth', 0.022, null, i * 0.11); this.tone(f / 2, 0.16, 'triangle', 0.03, null, i * 0.11); }); };
  Sfx.extra.tourneyGallop = function (sp) { sp = sp || 1; [0, 0.06 / sp, 0.13 / sp].forEach((d, k) => this.tone(110 + k * 14, 0.05, 'square', 0.022, 70, d)); };
  Sfx.extra.tourneyCrack = function () { this.tone(1400, 0.06, 'square', 0.04, 300); this.tone(220, 0.12, 'sawtooth', 0.04, 70, 0.01); this.tone(3000, 0.08, 'square', 0.008, 900, 0.02); };
  Sfx.extra.tourneyClang = function () { this.tone(1100, 0.12, 'square', 0.025, 820); this.tone(560, 0.3, 'triangle', 0.03, 520, 0.02); };
  Sfx.extra.tourneyRoar = function () { this.tone(300, 0.7, 'sawtooth', 0.012, 380); this.tone(520, 0.6, 'square', 0.005, 600, 0.05); this.tone(200, 0.8, 'triangle', 0.02, 260, 0.1); };
  Sfx.extra.tourneyGasp = function () { this.tone(700, 0.35, 'sawtooth', 0.008, 300); this.tone(500, 0.3, 'triangle', 0.015, 260, 0.03); };
  Sfx.extra.tourneyRattle = function () { for (let k = 0; k < 5; k++) this.tone(180 + (k % 2) * 60, 0.03, 'square', 0.015, 120, k * 0.04); };
  Sfx.extra.tourneyWhinny = function () { this.tone(900, 0.4, 'sawtooth', 0.02, 1400); this.tone(1300, 0.3, 'square', 0.008, 700, 0.15); };
  Sfx.extra.tourneyCreak = function () { this.tone(140, 0.45, 'sawtooth', 0.02, 220); };
  Sfx.extra.tourneyThump = function () { this.tone(80, 0.3, 'sine', 0.1, 40); this.tone(200, 0.12, 'square', 0.02, 70); };
  Sfx.extra.tourneyThunk = function () { this.tone(500, 0.04, 'square', 0.03, 220); this.tone(160, 0.07, 'triangle', 0.04, 100, 0.01); };
  Sfx.extra.tourneyHelp = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, i * 0.07)); };
  Sfx.extra.tourneyPop = function (p) { p = p || 1; this.tone(880 * p, 0.05, 'triangle', 0.035, 1320 * p); this.tone(1320 * p, 0.08, 'sine', 0.025, null, 0.04); };
  Sfx.extra.tourneyCheer = function () { [392, 494, 587, 784, 587, 784, 988].forEach((f, i) => this.tone(f, 0.13, 'square', 0.03, null, i * 0.08)); };
  Sfx.extra.tourneyBoing = function () { this.tone(200, 0.25, 'sine', 0.06, 520); this.tone(140, 0.15, 'triangle', 0.03, 90, 0.12); };
  return K;
})();
