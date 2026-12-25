/* Pip & Bo - Level previews for World 38 Operation Midnight (see js/previews/preview-core.js for how to write one).

   A card shows the level itself: its real rules and its own painters, with the computer playing both. PW38 says where each card
   starts and for how long it plays: `at` puts the pair there (MODES[mode].at), `skip` seconds go by unseen. A card is small,
   so it looks `near` times closer than the game, at the two of them. Two or three such
   pieces follow one another and then begin anew, so no two rounds are quite the same.
   Pictures come from a helper in the background and are kept apart from the game's, with the machinery of World 3's cards
   (js/previews/world3.js: pw3Show, pw3Hand, pw3Ask). While a card is drawn its round stands in for the one of the game (pw38Lend):
   nothing of it is heard, lit, felt in a controller, saved or left behind. */
'use strict';

const PW38 = {
  'Skyscraper Window Climb': { mode: 'spyclimb', near: 1.3, still: 2.4, play: [{ at: [2], skip: 0, len: 6 }, { at: [3], skip: 0, len: 5 }] },
  'Laser Vault Heist': { mode: 'spyvault', near: 1.55, still: 2.4, play: [{ at: [1, 0], skip: 0, len: 5 }, { at: [3, 0], skip: 0, len: 6 }] },
  'Air Vent Crawl': { mode: 'spyvents', near: 1.6, still: 2.4, play: [{ at: [0, -1], skip: 0, len: 5 }, { at: [2, 0], skip: 0, len: 5 }] },
  'Speedboat Getaway': { mode: 'spyboat', near: 1, still: 2.4, play: [{ at: [1], skip: 0, len: 6 }, { at: [5], skip: 0, len: 5 }] },
};
const pw38Loop = name => PW38[name].play.reduce((a, q) => a + q.len, 0);
const pw38Round = L => ({ k: -1, n: 0, cam: null, lens: null, cpu: { st: [{}, {}], last: [{}, {}], idle: [0, 0], bubbles: [null, null], quiet: [{}, {}], clock: 0, filter: null, skillOf: [null, null] },
  G: { level: L, lmode: MODES[L.def.mode], mst: {}, mode: 'play', manual: true, cpuOn: [true, true], players: [0, 1].map(k => Object.assign(makePlayer(k), { anim: heroState() })), particles: [], spawnPts: [], shake: 0, clock: 0, tickN: 0, introT: 0, time: 0, falls: 0, slow: 1, freeze: 0, room: 0, camX: 0, match: null } });
function pw38Card(name) {
  if (PW3[name]) return PW3[name]; const def = LEVELS.find(l => l.name === name), D = PW38[name]; let at = 0;
  // (steps, at: what pw3Show reads to put its quick dark wipe between two pieces)
  const shots = D.play.map(q => { const s = Object.assign({ at, steps: Math.round((q.len - PW3_REST) / DT) }, { go: q.at, skip: q.skip, len: q.len }); at += q.len; return s; });
  return PW3[name] = { name, world: def.world, shots, near: D.near, loop: at, play: pw38Round(parseLevel(roomDef(def, 0))), round: pw38Round, draw: pw38Draw, pics: new Map(), land: new Map(), used: 0, jobs: new Map(), wait: 0, hand: null, whole: false, done: false, off: 0, last: -1, seen: 0 };
}
const PW38_LENS = { z: 1, x: W / 2, y: H / 2, _p: 0, kx: 0, ky: 0, free: false, _was: null };
// fn runs with the round P of the card R in the place of the game's own
function pw38Lend(c, R, P, fn) {
  const M = PW3_HANDS, made = M.fed === PV.last ? 9 : 1, quiet = () => {}, own = [[G, P.G], [Cam, P.cam || {}], [CPU, P.cpu], [Lens, Object.assign({}, P.lens || PW38_LENS, { _pics: R.pics, _px: R.px || 0, _res: 1, _v: null, most: 3e7 })], [Quill, { opens: !!PV.paced, _until: PV.until, _made: made, _wait: 0 }], [Painters, { on: false, ask: key => pw3Ask(R, key) }], [Sfx, { muted: true, play: quiet }], [Loading, { unseen: true }],
    [Lumen, { _live: false, look: quiet, flash: quiet, lamp: quiet, mark: quiet, on: () => false }], [HUD, { chapter: quiet, say: quiet }]], was = own.map(([o, q]) => { const k0 = {}; for (const k of Object.keys(o === Lens ? q : o)) k0[k] = o[k]; return k0; }), had = own.map(([o]) => new Set(Object.keys(o))), g = ctx;
  own.forEach(([o, q]) => Object.assign(o, q)); ctx = c; R.wait = 0;
  try { return artSmall(R.land, W, fn); } finally {
    ctx = g; if (Quill._made > 1) M.fed = PV.last; R.wait += Quill._wait; R.px = Lens._px; for (const k in P.G) P.G[k] = G[k]; for (const k in P.cpu) P.cpu[k] = CPU[k]; P.cam = Object.assign({}, Cam); P.lens = {}; for (const k in PW38_LENS) P.lens[k] = Lens[k];
    own.forEach(([o], i) => { for (const k of Object.keys(o)) if (!had[i].has(k)) delete o[k]; Object.assign(o, was[i]); });
  }
}
function pw38Step() { G.tickN++; G.clock += DT; G.time += DT; cpuTick(DT); G.lmode.step(DT); G.shake = 0; G.mst.radio = null; }
// the round P at time t of the card's loop, drawn on c
function pw38Draw(c, w, h, R, P, t) {
  let k = R.shots.length - 1; while (k && t < R.shots[k].at) k--; const S = R.shots[k], n = Math.round(Math.min(S.len, t - S.at) / DT);
  pw38Lend(c, R, P, () => {
    if (P.k !== k || n < P.n) { // a piece begins
      P.k = k; P.n = 0; G.mst = {}; G.particles = []; G.time = 0; Cam.reset(); cpuRoom(); for (const p of G.players) { p.outfit = OUTFITS[outfitNameFor(G.level.def)] || null; p.alive = true; p.pendingJump = p.pendingAct = p.prevJump = p.prevAct = false; }
      G.lmode.setup(G.mst, G.level); G.lmode.at(G.mst, ...S.go); for (let i = S.skip / DT; i > 0; i--) pw38Step(); P.eye = null;
    }
    const from = P.n; while (P.n < n) { pw38Step(); P.n++; } if (P.n > from) { const dt = Math.min(0.1, (P.n - from) * DT); updateParticles(dt); for (const p of G.players) heroAnim(p); }
    const m = [0, 1].map(k => { const v = k ? H : W, e = v / R.near / 2, q = G.players; return clamp(k ? (q[0].y + q[1].y) / 2 + PH / 2 - 20 : (q[0].x + q[1].x) / 2 + PW / 2 + 30, e, v - e); }), e = P.eye || (P.eye = m); for (const k of [0, 1]) e[k] += (m[k] - e[k]) * Math.min(1, (P.n - from) * DT * 3);
    c.save(); c.scale(w / W * R.near, h / H * R.near); c.translate(W / R.near / 2 - e[0], H / R.near / 2 - e[1]); c.save(); G.lmode.backdrop(); c.restore(); G.lmode.draw(); G.lmode.drawTop(); drawParticles(); c.restore();
  });
  return t - S.at;
}
function pw38Show(v, name, t) { pw38Card(name); pw3Show(v, name, t, PW38[name].still); }

for (const [name, blurb] of [
  ['Skyscraper Window Climb', 'Up the glass tower on suction cups: one holds the rope, the other swings across the neon sign.'],
  ['Laser Vault Heist', 'One bends the lasers with a mirror, the other slides, sneaks and grabs. Then the vault looks back at you.'],
  ['Air Vent Crawl', 'Crawl down through the walls of the tower: one torch, one hacker, and a fire right behind you.'],
  ['Speedboat Getaway', 'Pip drives Count Zero\'s own speedboat, Bo fires fireworks at everyone who wants it back.'],
]) definePreview(name, { blurb, loop: pw38Loop(name), still: PW38[name].still, draw(v, t) { pw38Show(v, name, t); } });
