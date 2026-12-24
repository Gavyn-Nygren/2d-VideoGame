/* Pip & Bo - Level 6-2 Tug of War (versus, best of 5). Rebuilt Dec 2026: five places, one a round, a crew behind each hero.

   A rope over a pit and a frog that jumps on a drum. Every pull press tugs the rope a little (mash); a press as the frog
   lands (BOOM) is a big heave, and Perfects in a row pull harder. The beat speeds up and its windows tighten through each
   round, and each round starts a bit faster. Every third Perfect in a row cracks a WHIP down the rope that sweeps the
   other one off their feet, unless they hold DOWN to dig their heels in as it arrives (heels in: hardly dragged, but no
   pulling, and only for a moment). Big drum: your next 3 BOOMs are yours. Jump = let go of the rope to grab a goodie;
   pull at your rope end = grab it again. Whoever's toes reach the pit loses the round and goes in, crew and all.
   Places (TUG.tw): fair (plain), orchard (goodies rain down), storm (the mud rises from the start), snow (pulls slide on),
   falls (the cliffs crumble, no goodies). Paintings: TUGart here, animals and scenes in js/levels/world6/backyard-kit.js. */
'use strict';

const TUG = {
  half: 156, body: 14, floorY: 17 * T, mid: 24 * T,     // hands at mid + ro -/+ half (y floorY - 12); body centre `body` px behind
  mud0: 62, spreadAt: 14, spreadV: 3.6, mudMax: 159,   // mud half-width; it spreads from spreadAt s (px/s per side) until it reaches both
                                                       //   players' toes (lim 0 at about 41 s): even two mashers can't stall a round
  // THE BEAT (Gavyn, Nov 2026: the rhythm is the real strength, and it speeds up and tightens as the round goes on)
  // drum period P0 -> P1 over Pramp s of round time; every round starts roundStep s faster (never past P1); first BOOM 0.8 s after GO.
  // The windows follow the tempo: at P0 they are the "0" values, at P1 the "1" values (linear in the period in between).
  P0: 0.85, P1: 0.50, Pramp: 34, roundStep: 0.04, firstBeat: 0.8,
  winE0: 0.25, winL0: 0.20, perfect0: 0.075, good0: 0.16,   // heave window [beat - winE, beat + winL]; grade half-widths (slow beat)
  winE1: 0.16, winL1: 0.13, perfect1: 0.045, good1: 0.10,   //   ... and at the fastest beat
  hP: 14, hG: 7.5, hW: 1,                             // heave px: Perfect, Good, Too early / Late (= a tug: mashing into the beat isn't punished)
  streakStep: 2, streakMax: 8,                        // Perfects in a row: each one after the first pulls streakStep px more (up to +streakMax)
  // MASH (orchestrator override: mashing is a real force): every press tugs `tug` px. Hand over hand: a press sooner than
  // tugCap after your last one pulls (dt / tugCap) ^ tugGamma of that, so 9 presses/s pull ~35 % more than 5/s (not 80 %).
  // mashMin: the mash ceiling: presses closer together than mashMin pull pro rata, so pull per second stops growing past
  // 1 / mashMin = 10 presses/s (a turbo button or two-finger drumming gains nothing over a fast thumb).
  // postTug: presses after your heave in the same window tug too.
  // DIG IN (the last stand, within digGap px of your mud): tugs pull x digTug with a linear share min(1, dt / digCap),
  // so the dug-in pull plateaus at tug x 2 / 0.25 = 8 px/s from 4 presses/s up: a kid's 4.5 presses/s pulls as hard
  // as an adult's 10 or a turbo button (outside a last stand a fast thumb still pulls more, up to the 10/s ceiling).
  // digBase: the multiplier zone is the base digGap for both players (Big boots' wider zone gives only the Good heaves),
  // so two equal mashers don't see-saw on the boots when the mud closes in. digMash false: a dug-in early/late press in
  // the window counts Good unless it is part of a fast mash (closer than digMashGap to your last press: > ~6 presses/s).
  // (digLinear false, digTugHelp > 0 and digBase false were measured too and rejected: turbo mashers / a Big-boots see-saw.)
  // (Nov 2026 rebalance: tug 3.5 -> 1.5, so a fast mash is ~11 px/s and a Perfect on every BOOM is ~30-60 px/s:
  // (Dec 2026: every pull about a third less, so rounds last 20-40 s.) all Perfects beats any amount of mashing, and mashing still helps between beats)
  // the nearer the win, the heavier the rope: a pull counts 1 - leadMul x (how far ahead you are, 0..1)
  leadMul: 0.55,
  tug: 1.0, tugCap: 0.2, tugGamma: 0.5, mashMin: 0.1, postTug: true,
  digTug: 2.0, digCap: 0.25, digLinear: true, digBase: true, digTugHelp: 0, digMash: true, digMashGap: 0.17,
  tau: 0.10, freeMul: 0.75,                            // rope speed decay (a pull of D px moves the rope ~D px); pulls on a rope nobody holds
  crateFirst: 5, crateEvery: 7, crateGap: 1.5,         // goodies: first at 5 s, then every 7 s (never sooner than 1.5 s after the last one is gone)
  crateY0: 17 * T - 330, crateVy: 120, crateR: 12, swayA: 28, swayW: 2.2, crateBias: 45, crateFloat: 3,
  spinMul: 1.6, spinT: 5, tickleT: 3.5, drumN: 3, drumMul: 2,   // Big drum: the next drumN BOOMs are yours (see heave / press)
  digGap: 40, digActive: 3, helpMax: 2, helpDig: 25,   // Dig in: gap < digGap + helpDig * help; auto-heave needs a press in the last digActive s
  grabR: 26, mudRun: 0.55, slipT: 0.2, comeback: 10, earlyGap: 2,
  // WHIP: every whipEvery Perfects in a row also send a wave down the rope: whipT s later it lifts the other one off their
  // feet (whipTrip s without a pull) and drags them whipD px, unless they dig their heels in (hold down) as it arrives.
  // DIG YOUR HEELS IN: hold down. Pulls on you count braceMul, a whip bounces off, but you can't pull. grit runs out in
  // gritT s and comes back in gritBack s.
  whipEvery: 3, whipT: 0.62, whipTrip: 0.8, whipD: 20, braceMul: 0.35, gritT: 2.2, gritBack: 5,
  // five places, one a round, each with a rule of its own (sudden death: the falls again)
  twists: ['fair', 'orchard', 'storm', 'snow', 'falls'],
  tw: {
    fair: {},
    orchard: { crateFirst: 3, crateEvery: 3.4 },                          // apples and goodies rain down
    storm: { mud0: 84, spreadAt: 6, spreadV: 2.6 },                        // the rain floods the mud from the start
    snow: { tau: 0.34, braceMul: 0.6, crateFirst: 7, crateEvery: 8 },      // on ice every pull slides on, and heels hold less
    falls: { mud0: 74, spreadAt: 7, step: 8.5, stepT: 3.1, crateFirst: 999 }, // the cliffs crumble in lumps; no goodies
    sudden: { mud0: 118, spreadAt: 5, step: 8.5, stepT: 2.4, crateFirst: 999 },
  },
};
const TUG_IN = { fair: ' into the mud!', orchard: ' into the duck pond!', storm: ' into the mud!', snow: ' into the ice hole!', falls: ' over the edge!' };
const TUG_TYPES = ['spinach', 'feather', 'drum'];
const TUG_CARDS = {
  fair: ['The Village Fair', 'Pull when the frog lands on the drum'], orchard: ['The Apple Orchard', 'Jump off the rope for goodies'], storm: ['The Storm Farm', 'The rain is filling the mud'],
  snow: ['The Frozen Lake', 'On ice every pull slides on'], falls: ['The Great Falls', 'The cliffs are crumbling'], sudden: ['The Great Falls', 'One good heave wins it'],
};
const tugPlace = st => (st.twist === 'sudden' ? 'falls' : st.twist);
// who pulls behind whom, nearest first
const TUG_CREW = [['bear', 'bunny', 'duck'], ['pig', 'cat', 'sheep']];
const tugLim = st => TUG.half + TUG.body - PW / 2 - st.mud;                       // |ro| at which the loser's toes touch the mud
const tugHand = (st, k) => TUG.mid + st.ro + (k === 0 ? -TUG.half : TUG.half);    // hand x
const tugBodyX = (st, k) => tugHand(st, k) + (k === 0 ? -TUG.body : TUG.body);    // body centre x while holding
const tugGap = (st, k) => tugLim(st) - (k === 0 ? st.ro : -st.ro);               // px left before k's toes are in the mud
const tugPer = (K, t) => K.P0 + (K.P1 - K.P0) * Math.min(1, t / K.Pramp);   // (K.P0 is this round's start: TUG.P0 - roundStep x round)
// the beat at time tb: its windows from how fast the drum is going (u 0 at TUG.P0, 1 at TUG.P1)
function tugWin(K, b) {
  const u = clamp((TUG.P0 - tugPer(K, b.next)) / (TUG.P0 - TUG.P1), 0, 1), L = (a, c) => a + (c - a) * u;
  b.wE = L(K.winE0, K.winE1); b.wL = L(K.winL0, K.winL1); b.wP = L(K.perfect0, K.perfect1); b.wG = L(K.good0, K.good1); b.u = u;
}
// the let-go hint with the player's real keys: push toward the middle and jump (the anti-slip guard ignores a plain jump mid-mash)
function tugLetGoKeys(k) {
  const how = actKey(k), dir = k === 0 ? '▶' : '◀';
  return (how === 'pad' ? dir + ' + ' + glyph('a') : how === 'touch' ? dir + ' + ▲' : k === 0 ? 'D + W' : '← + ↑') + ' to let go!';
}
// a floating text pop; slot: a pop with the same slot replaces the old one (one grade pop per player at a time)
function tugPop(st, x, y, str, col, size, life, slot) {
  if (slot) st.pops = st.pops.filter(q => q.slot !== slot);
  st.pops.push({ x, y, str, col, size, t: 0, life, slot, rise: 30 });
}

/* ---------- paintings ---------- */
const TUGart = {
  look: { fair: { sun: [170, 120] }, orchard: { sun: [700, 250], sunCol: '#ffd08a', lightTint: '#ffe2b0', shadowTint: '#4a2a4a' }, storm: { day: 0.82, sun: [480, 60], sunCol: '#b8c8e8', lightTint: '#dfe8f4', shadowTint: '#1c2648', rays: 0 }, snow: { sun: [250, 300], sunCol: '#ffd9c8', lightTint: '#fff0ee', shadowTint: '#3a4690' }, falls: { sun: [480, 268], sunCol: '#ffc48a', lightTint: '#ffe0b8', shadowTint: '#3a1f5a' } },
  cache: new Map(), _seats: {},
  // a big still picture of a place: 1440 wide, from y0 to y1 round the ground line, kept for the last two places
  pic(place, part, y0, y1) {
    const key = place + part + canvas.width; let q = this.cache.get(key); if (q) return q; for (const k of this.cache.keys()) if (this.cache.size > 4 && !k.startsWith(place)) this.cache.delete(k);
    q = Backdrop.pic(1440, y1 - y0, Math.min(Pictures.room > 1 ? 4.6 : 2.2, Math.max(1, canvas.width / W) * 1.5), c => { c.translate(720, -y0); this[part](c, place); }); this.cache.set(key, q); return q;
  },
  drum(c) { // its foot at 0, 0; the skin at y = -46
    const g = c.createLinearGradient(-44, 0, 44, 0); g.addColorStop(0, '#6e1f28'); g.addColorStop(0.35, '#c23c3c'); g.addColorStop(0.68, '#f2705a'); g.addColorStop(1, '#a83238'); c.fillStyle = '#3d1420'; c.beginPath(); c.moveTo(-43, -46); c.bezierCurveTo(-52, -20, -44, 2, -36, 5); c.quadraticCurveTo(0, 13, 36, 5); c.bezierCurveTo(44, 2, 52, -20, 43, -46); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-41, -45); c.bezierCurveTo(-49, -20, -42, 0, -35, 3); c.quadraticCurveTo(0, 10, 35, 3); c.bezierCurveTo(42, 0, 49, -20, 41, -45); c.fill();
    c.strokeStyle = '#fff0cf'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 8; i++) { const x = -42 + i * 10.5; c.lineTo(x, i % 2 ? 3 + Math.sin(i / 8 * 3.14) * 5 : -37 + Math.sin(i / 8 * 3.14) * 5); } c.stroke(); c.fillStyle = '#e8b04a'; c.beginPath(); c.ellipse(0, 3, 36, 7, 0, 0, 3.1416); c.lineTo(-36, -1); c.ellipse(0, -1, 36, 7, 0, 3.1416, 0, true); c.fill();
    c.fillStyle = '#6b3f16'; c.beginPath(); c.ellipse(0, -44, 46, 11.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#e8b04a'; c.beginPath(); c.ellipse(0, -45, 44.6, 10.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#fff4dc'; c.beginPath(); c.ellipse(0, -46, 40, 8.8, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(214,170,120,0.5)'; c.beginPath(); c.ellipse(-3, -45, 22, 4.6, 0, 0, 6.3); c.fill(); for (let i = 0; i < 9; i++) { const a = i / 9 * 3.1416; c.fillStyle = '#fff0b0'; circleOn(c, Math.cos(a) * 43, -43.4 + Math.sin(a) * 10.4, 1.6); c.fill(); }
  },
  umbrella(c, cols) { c.strokeStyle = '#4a3a44'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -68); c.stroke(); for (let i = 0; i < 6; i++) { const a = -32 + i * 10.7, b = a + 10.7; c.fillStyle = cols[i & 1]; c.beginPath(); c.moveTo(0, -74); c.quadraticCurveTo(a * 0.9, -70, a, -48); c.quadraticCurveTo((a + b) / 2, -53, b, -48); c.quadraticCurveTo(b * 0.9, -70, 0, -74); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(9, -66, 9, 3, 0.3, 0, 6.3); c.fill(); },
  seats(place) {
    if (this._seats[place]) return this._seats[place]; const R = Brush.rng(place.length * 7 + 3), K = Object.keys(YARD.KIND), out = []; let i = 0;
    for (const side of [0, 1]) for (let r = 2; r >= 0; r--) { const n = place === 'orchard' ? 7 - r : 8 - r; for (let j = 0; j < n; j++) { if (R() < 0.1) continue; const x = 136 + r * 9 + j * (place === 'orchard' ? 41 : 37) + R(-5, 5); out.push([side ? x : -x, (place === 'falls' ? -20 - r * 23 : place === 'orchard' ? -22 - r * 22 : -16 - r * 24) - 28, R.pick(K), side, i++]); } }
    return (this._seats[place] = out);
  },
  set(c, place) {
    const D = Brush, tent = (x, s, a, b) => D.tent(c, x, 4, s, { a, b }), lamp = (x, h) => { D.beam(c, x, 4, x, -h, 5, '#5b4236', x); c.fillStyle = '#3b2c3a'; rrOn(c, x - 9, -h - 20, 18, 22, 4); c.fill(); const g = c.createRadialGradient(x, -h - 9, 1, x, -h - 9, 9); g.addColorStop(0, '#fffbe0'); g.addColorStop(1, '#ffb347'); c.fillStyle = g; rrOn(c, x - 6.4, -h - 17, 12.8, 15, 3); c.fill(); c.fillStyle = '#3b2c3a'; c.beginPath(); c.moveTo(x - 12, -h - 19); c.lineTo(x, -h - 29); c.lineTo(x + 12, -h - 19); c.fill(); };
    if (place === 'fair') {
      for (const [x, s, a, b] of [[-640, 190, '#e2574c', '#fff3dc'], [640, 190, '#4f86d8', '#fff3dc']]) tent(x, s, a, b);
      for (const s of [-1, 1]) { // the stands, under a striped awning
        const x0 = s < 0 ? -452 : 116; for (const u of [6, 168, 330]) D.beam(c, x0 + u, 0, x0 + u, -168, 7, '#8a5630', u); c.fillStyle = 'rgba(40,18,34,0.24)'; c.fillRect(x0 + 4, -152, 328, 152); this.up(c, () => YARD.bleacher(c, x0, 336, 3)); for (let i = 0; i < 14; i++) { c.fillStyle = i & 1 ? '#fff3dc' : s < 0 ? '#f0703c' : '#4f86e8'; const a = x0 - 12 + i * 25.7; c.beginPath(); c.moveTo(a + 8, -186); c.lineTo(a + 32, -186); c.lineTo(a + 25.7, -150); c.quadraticCurveTo(a + 12.8, -138, a, -150); c.fill(); } c.fillStyle = 'rgba(40,18,34,0.22)'; c.fillRect(x0 - 12, -156, 360, 5); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x0 - 2, -186, 352, 4);
      }
      YARD.bunting(c, -116, -176, 0, -196, 14); YARD.bunting(c, 0, -196, 116, -176, 14); D.beam(c, -110, 0, -110, -186, 6, '#8a5630', 4); D.beam(c, 110, 0, 110, -186, 6, '#8a5630', 5);
      for (const [x, s] of [[-500, 34], [-470, 26], [500, 34]]) D.barrel(c, x, 4, s); D.crate(c, 476, 4, 30); for (const x of [-545, 545]) lamp(x, 110); D.bush(c, -560, 6, 46, { leaf: '#4a9d47', berry: '#ff8fb0' }, 2); D.bush(c, 566, 6, 46, { leaf: '#4a9d47' }, 5);
    } else if (place === 'orchard') {
      for (const [x, s, l, i] of [[-650, 300, '#d2532f', 1], [-478, 250, '#e2822f', 4], [478, 260, '#e5ad38', 6], [660, 300, '#c8492d', 3], [-150, 200, '#e5ad38', 8], [156, 210, '#d2652f', 9]]) D.tree(c, x, 6, s, { leaf: l, fruit: '#e23f3a' }, i, 'oak');
      for (const s of [-1, 1]) for (let r = 2; r >= 0; r--) for (let i = 0; i < 5 - (r > 1 ? 1 : 0); i++) { c.save(); c.translate(s * (166 + r * 8 + i * 62), -28 - 22 * (r + 1)); this.bale(c, i + r * 5); c.restore(); }
      D.fence(c, -720, -470, () => 4, 40, '#c99a66', 3); D.fence(c, 470, 720, () => 4, 40, '#c99a66', 4); for (const x of [-520, 516]) { D.crate(c, x, 4, 34); for (let i = 0; i < 6; i++) { c.fillStyle = '#8e2020'; circleOn(c, x - 13 + i * 5.2, -33 - (i % 2) * 4, 5); c.fill(); c.fillStyle = '#e8473c'; circleOn(c, x - 13.4 + i * 5.2, -33.6 - (i % 2) * 4, 4); c.fill(); } } D.barrel(c, -560, 4, 34); this.pumpkin(c, 560, 4, 30); this.pumpkin(c, 590, 4, 22); this.pumpkin(c, -590, 4, 26); D.reeds(c, -112, 8, 60, { leaf: '#a89a4a' }, 2); D.reeds(c, 114, 8, 56, { leaf: '#b8a04a' }, 3);
    } else if (place === 'storm') {
      D.boards(c, -700, -200, 210, 204, '#8a3430', 4, { up: true, row: 13 }); c.fillStyle = '#3e3140'; c.beginPath(); c.moveTo(-722, -194); c.lineTo(-670, -290); c.lineTo(-520, -290); c.lineTo(-468, -194); c.fill(); c.fillStyle = '#5b4a5e'; c.beginPath(); c.moveTo(-600, -196); c.lineTo(-576, -286); c.lineTo(-522, -286); c.lineTo(-474, -196); c.fill(); c.fillStyle = '#ffcf6e'; rrOn(c, -626, -164, 44, 40, 4); c.fill(); c.strokeStyle = '#e9dccb'; c.lineWidth = 6; c.strokeRect(-628, -166, 48, 44); c.strokeRect(-640, -100, 90, 104); c.beginPath(); c.moveTo(-640, -100); c.lineTo(-550, 4); c.moveTo(-550, -100); c.lineTo(-640, 4); c.stroke();
      D.tree(c, 640, 6, 280, { leaf: '#365a45' }, 3, 'dead'); for (const s of [-1, 1]) { const x0 = s < 0 ? -446 : 118; this.up(c, () => YARD.bleacher(c, x0, 328, 3, '#8f6a48', '#5f4534')); } D.fence(c, 460, 720, () => 4, 44, '#7d6a5a', 4);
      // a scarecrow
      D.beam(c, 520, 4, 520, -92, 6, '#6b4a36', 3); D.beam(c, 486, -66, 554, -66, 6, '#6b4a36', 4); c.fillStyle = '#6f4a78'; c.beginPath(); c.moveTo(496, -76); c.lineTo(544, -76); c.lineTo(550, -30); c.lineTo(490, -30); c.fill(); c.fillStyle = '#e8c884'; circleOn(c, 520, -92, 15); c.fill(); c.fillStyle = '#4a3340'; c.beginPath(); c.moveTo(496, -100); c.lineTo(512, -106); c.lineTo(518, -128); c.lineTo(532, -122); c.lineTo(530, -106); c.lineTo(546, -100); c.fill(); for (const x of [514, 526]) { circleOn(c, x, -93, 2.4); c.fill(); } c.strokeStyle = '#4a3340'; c.lineWidth = 1.6; c.beginPath(); c.arc(520, -90, 7, 0.3, 2.8); for (const k of [-4, 0, 4]) { c.moveTo(520 + k, -86); c.lineTo(520 + k, -80); } c.stroke(); c.strokeStyle = '#e8c060'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(486, -66); c.lineTo(472 + (i % 3) * 3, -74 + i * 3); c.moveTo(554, -66); c.lineTo(568 - (i % 3) * 3, -74 + i * 3); c.moveTo(498 + i * 5.4, -32); c.lineTo(496 + i * 6, -20 - (i % 2) * 4); c.stroke(); } c.fillStyle = '#c8783a'; c.fillRect(500, -60, 12, 11); c.fillStyle = '#4f8a5a'; c.fillRect(524, -48, 13, 11); c.fillStyle = 'rgba(20,10,40,0.3)'; c.fillRect(494, -36, 52, 6);
      for (const [x, s] of [[-470, 34], [470, 32]]) D.barrel(c, x, 4, s, { wood: '#6f5a4a' }); for (let i = 0; i < 10; i++) D.reeds(c, (i % 2 ? 1 : -1) * (86 + i * 5), 9, 50, { leaf: '#8a8648' }, i);
    } else if (place === 'snow') {
      for (const [x, s, i] of [[-690, 330, 2], [-560, 250, 5], [560, 270, 7], [690, 340, 9], [-104, 190, 11], [108, 200, 12]]) yardPine(c, x, 8, s, '#2f6a72', i);
      for (const s of [-1, 1]) { const x0 = s < 0 ? -446 : 118; this.up(c, () => { for (let r = 2; r >= 0; r--) { D.stones(c, x0 + r * 5, -16 - r * 24, 328 - r * 10, 26, '#bcd0f0', r + 3, { row: 13, moss: 0 }); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x0 + r * 5 - 4, -12 - r * 24); for (let x = 0; x <= 328 - r * 10; x += 12) c.quadraticCurveTo(x0 + r * 5 + x - 6, -10 - r * 24 + (x * 7 % 5), x0 + r * 5 + x, -13 - r * 24 + (x * 3 % 4)); c.lineTo(x0 + r * 5 + 332 - r * 10, -21 - r * 24); c.lineTo(x0 + r * 5 - 4, -21 - r * 24); c.fill(); } }); }
      for (const x of [-500, -300, 300, 500]) lamp(x, 104); this.snowman(c, -492, 4, '#ff7a3c'); this.snowman(c, 492, 4, '#4f86e8'); D.crate(c, 540, 4, 28);
    } else {
      // the cliffs' own steps, ferns and torches
      for (const s of [-1, 1]) for (let r = 3; r >= 0; r--) { const x0 = 112 + r * 4, w = 330 + r * 60, y = -48 - r * 23; c.save(); c.scale(s, 1); D.stones(c, x0, y, w, 25 - y - (r ? r * 23 : 0), r & 1 ? '#a5647a' : '#b8707c', r + 7, { row: 23, moss: 0.6, round: true }); c.fillStyle = 'rgba(255,196,140,0.55)'; c.fillRect(x0, y, w, 2.4); c.restore(); }
      for (const [x, s, i, k] of [[-660, 300, 3, 'palm'], [-560, 230, 5, 'oak'], [560, 240, 7, 'palm'], [670, 310, 9, 'oak'], [-470, 190, 11, 'palm'], [470, 180, 13, 'palm']]) D.tree(c, x, 6, s, { leaf: k === 'palm' ? '#5a8a4a' : '#6a7a42', trunk: '#6b4238' }, i, k);
      for (const x of [-500, -300, 300, 500]) { D.beam(c, x, 4, x, -96, 8, '#6b4238', x); c.fillStyle = '#4a2c30'; c.beginPath(); c.moveTo(x - 12, -102); c.lineTo(x + 12, -102); c.lineTo(x + 7, -86); c.lineTo(x - 7, -86); c.fill(); for (const [r, col] of [[13, '#ff7a2c'], [9, '#ffb53c'], [5, '#fff0b0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - r * 0.7, -100); c.quadraticCurveTo(x - r, -112, x, -102 - r * 2.2); c.quadraticCurveTo(x + r, -112, x + r * 0.7, -100); c.fill(); } } for (let i = 0; i < 14; i++) D.fern(c, (i % 2 ? 1 : -1) * (106 + (i >> 1) * 88), 8, 44, { leaf: '#5f8a4a' }, i);
    }
  },
  up(c, fn) { c.save(); c.translate(0, -28); fn(); c.restore(); },
  // the low wall between the stands and the rope: calm and dark, so the teams stand out against it
  wall(c, place) {
    const D = Brush; for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1); const x = 112, w = 352, col = s < 0 ? '#b8532c' : '#3a62b0'; c.fillStyle = 'rgba(20,10,30,0.35)'; c.fillRect(x, 0, w, 3);
      if (place === 'fair') { D.boards(c, x, -46, w, 48, col, 5, { up: true, row: 14 }); c.fillStyle = '#fff3dc'; c.fillRect(x, -48, w, 6); c.fillStyle = 'rgba(60,20,30,0.35)'; c.fillRect(x, -42, w, 2); for (let i = 0; i < 6; i++) { c.save(); c.translate(x + 34 + i * 57, -22); c.scale(1.05, 1.05); c.fillStyle = 'rgba(255,243,220,0.34)'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -1.57 + k * 0.6283, r = k % 2 ? 5 : 11; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore(); } }
      else if (place === 'orchard') { D.boards(c, x, -44, w, 46, '#7d5234', 8, { row: 11 }); for (let i = 0; i <= 6; i++) D.beam(c, x + 4 + i * 57, 2, x + 4 + i * 57, -48, 8, '#8f6240', i); c.fillStyle = s < 0 ? '#d2622f' : '#4a74c4'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + 10 + i * 57, -43); c.lineTo(x + 54 + i * 57, -43); c.lineTo(x + 48 + i * 57, -22); c.quadraticCurveTo(x + 32 + i * 57, -14, x + 16 + i * 57, -22); c.fill(); } }
      else if (place === 'storm') { for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const X = x + i * 30 + (r & 1) * 15, Y = -2 - r * 11; c.fillStyle = '#3d3428'; rrOn(c, X - 1, Y - 11, 32, 13, 6); c.fill(); c.fillStyle = ['#8a7a58', '#7a6b4c', '#96865f'][(i + r) % 3]; rrOn(c, X, Y - 10, 30, 11, 5.4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.18)'; rrOn(c, X + 4, Y - 9, 20, 2, 1); c.fill(); } c.fillStyle = 'rgba(18,22,40,0.22)'; c.fillRect(x, -48, w, 50); }
      else if (place === 'snow') { D.stones(c, x, -44, w, 46, '#7f98d0', 6, { row: 15, moss: 0 }); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 4, -40); for (let i = 0; i <= w; i += 14) c.quadraticCurveTo(x + i - 7, -34 - (i * 5 % 6), x + i, -41 + (i * 3 % 5)); c.lineTo(x + w + 4, -51); c.quadraticCurveTo(x + w / 2, -56, x - 4, -51); c.fill(); c.fillStyle = s < 0 ? '#e8703c' : '#4f86e8'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + 14 + i * 57, -30); c.lineTo(x + 46 + i * 57, -30); c.lineTo(x + 46 + i * 57, -8); c.lineTo(x + 30 + i * 57, -14); c.lineTo(x + 14 + i * 57, -8); c.fill(); } }
      else { D.stones(c, x, -46, w, 48, '#8a4f68', 9, { row: 16, moss: 0.6 }); c.fillStyle = 'rgba(255,196,140,0.5)'; c.fillRect(x, -46, w, 2); for (let i = 0; i < 9; i++) D.fern(c, x + 12 + i * 41, 6, 26, { leaf: '#5f7a4a' }, i); }
      c.restore();
    }
  },
  bale(c, s) { const R = Brush.rng(s + 5); c.fillStyle = '#8a5c20'; rrOn(c, -31, 0, 62, 25, 5); c.fill(); c.save(); rrOn(c, -30, 1, 60, 23, 5); c.clip(); c.fillStyle = '#e0b04c'; c.fillRect(-31, 0, 62, 25); for (let i = 0; i < 120; i++) { const x = R(-31, 31), y = R(0, 24), a = R(-0.3, 0.3); c.strokeStyle = R.pick(['rgba(255,236,160,0.8)', 'rgba(150,100,36,0.6)', 'rgba(196,140,50,0.8)']); c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke(); } c.fillStyle = 'rgba(80,40,20,0.35)'; c.fillRect(-31, 19, 62, 6); c.restore(); c.strokeStyle = '#a8483a'; c.lineWidth = 2; for (const x of [-14, 14]) { c.beginPath(); c.moveTo(x, 1); c.lineTo(x, 24); c.stroke(); } },
  pumpkin(c, x, y, s) { for (const [dx, w, col] of [[-0.3, 0.32, '#c8621e'], [0.3, 0.32, '#d8702a'], [-0.14, 0.32, '#e8842e'], [0.16, 0.32, '#f29a3c'], [0, 0.26, '#ffb050']]) { c.fillStyle = Brush.dark(col, 0.3); c.beginPath(); c.ellipse(x + dx * s, y - s * 0.4, w * s + 1.4, s * 0.42, 0, 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x + dx * s, y - s * 0.4, w * s, s * 0.4, 0, 0, 6.3); c.fill(); } c.fillStyle = '#5f7a34'; c.fillRect(x - 2, y - s * 0.95, 5, s * 0.2); },
  snowman(c, x, y, col) { for (const [r, yy] of [[22, -18], [16, -48], [12, -71]]) { const g = c.createRadialGradient(x + 5, y + yy - 6, 2, x, y + yy, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b4c6ec'); c.fillStyle = '#7f92c4'; circleOn(c, x, y + yy, r + 1.4); c.fill(); c.fillStyle = g; circleOn(c, x, y + yy, r); c.fill(); } c.fillStyle = col; rrOn(c, x - 14, y - 64, 28, 7, 3); c.fill(); c.fillRect(x + 4, y - 60, 7, 18); c.fillStyle = '#2a2436'; for (const d of [-4, 4]) { circleOn(c, x + d, y - 74, 1.8); c.fill(); } for (const d of [-52, -44, -22]) { circleOn(c, x, y + d, 2); c.fill(); } c.fillStyle = '#f08a2c'; c.beginPath(); c.moveTo(x, y - 71); c.lineTo(x + 13, y - 68.6); c.lineTo(x, y - 67.6); c.fill(); rrOn(c, x - 10, y - 97, 20, 15, 2); c.fillStyle = '#3b3446'; c.fill(); c.fillRect(x - 16, y - 84, 32, 4); c.fillStyle = col; c.fillRect(x - 10, y - 88, 20, 4); Brush.beam(c, x - 14, y - 52, x - 34, y - 68, 3, '#6b4a3c', 3); Brush.beam(c, x + 14, y - 52, x + 36, y - 62, 3, '#6b4a3c', 4); },
  // the ground, cut open: y = 0 is the grass
  ground(c, place) {
    const D = Brush, R = D.rng(place.length + 11), P = { fair: ['#8a5a38', '#5c3826', '#5fb04a', '#8ed65c', '#3f8f46'], orchard: ['#84532f', '#54331f', '#c08f36', '#e8c04e', '#8f6632'], storm: ['#5f4a3a', '#33291f', '#5f7a40', '#86a058', '#3d5538'], snow: ['#7f8fc0', '#4a5a94', '#dfe9fb', '#ffffff', '#b4c6ec'], falls: ['#a85c6c', '#5f3458', '#7f8a44', '#b8b85a', '#5a6a3c'] }[place];
    const g = c.createLinearGradient(0, 0, 0, 210); g.addColorStop(0, P[0]); g.addColorStop(1, P[1]); c.fillStyle = g; c.fillRect(-720, 0, 1440, 212);
    for (let r = 0; r < 9; r++) { const y = 26 + r * 22; c.fillStyle = r & 1 ? 'rgba(255,220,180,0.09)' : 'rgba(20,8,24,0.13)'; c.beginPath(); c.moveTo(-724, y); for (let x = -724; x <= 724; x += 34) c.lineTo(x, y + Math.sin(x * 0.012 + r * 2) * 5 + R(-2, 2)); c.lineTo(724, y + 13); for (let x = 724; x >= -724; x -= 34) c.lineTo(x, y + 13 + Math.sin(x * 0.014 + r) * 4); c.fill(); }
    for (let i = 0; i < 130; i++) { const x = R(-716, 716), y = R(28, 206), s = R(5, 17), col = D.mix(P[0], place === 'snow' ? '#d8e6ff' : '#d8c4b4', R(0.25, 0.6)); c.fillStyle = 'rgba(20,10,24,0.35)'; c.beginPath(); c.ellipse(x, y + 1.6, s, s * 0.68, R(-0.4, 0.4), 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s * 0.92, s * 0.6, R(-0.4, 0.4), 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.ellipse(x + s * 0.2, y - s * 0.24, s * 0.4, s * 0.16, 0, 0, 6.3); c.fill(); }
    if (place !== 'snow') for (let i = 0; i < 44; i++) { const x = R(-716, 716); c.strokeStyle = D.a(D.dark(P[1], 0.1), 0.7); c.lineWidth = R(1.2, 3); c.beginPath(); c.moveTo(x, 10); c.bezierCurveTo(x + R(-14, 14), 26, x + R(-22, 22), 40, x + R(-30, 30), R(48, 84)); c.stroke(); } else for (let i = 0; i < 40; i++) { let x = R(-716, 716), y = R(24, 160); c.strokeStyle = 'rgba(235,246,255,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) c.lineTo(x += R(-18, 18), y += R(6, 18)); c.stroke(); }
    // the turf, with a ragged lower edge and a lit rim
    for (const [d, col] of [[19, D.dark(P[4], 0.25)], [15, P[4]], [10, P[2]]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-724, -1); c.lineTo(724, -1); let x = 724; while (x > -724) { const w = R(9, 22), dy = d + R(-4, 5); c.quadraticCurveTo(x - w / 2, dy + 5, x - w, dy - 4); x -= w; } c.fill(); } c.fillStyle = P[3]; c.fillRect(-724, -1, 1448, 4); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-724, -1, 1448, 1.4);
    if (place === 'snow') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-724, 6); for (let x = -724; x <= 724; x += 24) c.quadraticCurveTo(x + 12, -9 - R(0, 5), x + 24, -1); c.lineTo(724, 6); c.fill(); return; }
    D.grass(c, -720, 720, () => 1, place === 'orchard' ? 7 : 9, [P[4], P[2], P[3]], 6); if (place === 'fair') D.flowers(c, -720, 720, () => 1, ['#fff6cf', '#ffd447', '#ff9fb8', '#ffffff'], 6, 34); if (place === 'orchard') for (let i = 0; i < 90; i++) { c.fillStyle = R.pick(['#d2532f', '#e2822f', '#e5ad38']); c.beginPath(); c.ellipse(R(-716, 716), R(-1, 5), 4.4, 1.8, R(-0.5, 0.5), 0, 6.3); c.fill(); } if (place === 'storm') for (let i = 0; i < 18; i++) { const x = R(-700, 700); c.fillStyle = 'rgba(160,180,205,0.55)'; c.beginPath(); c.ellipse(x, 2, R(14, 34), 2.2, 0, 0, 6.3); c.fill(); }
  },
  edge(c) { // a cliff's broken edge: the drop is at x < 0
    const R = Brush.rng(5); c.fillStyle = '#4a2a4c'; c.beginPath(); c.moveTo(14, -2); c.lineTo(-3, -1); let y = 6; while (y < 226) { c.lineTo(R(-7, 3), y); y += R(9, 20); } c.lineTo(20, 228); c.fill(); y = 2; let i = 0; while (y < 220) { const h = R(12, 24), w = R(-6, 1); c.fillStyle = ['#b86c78', '#9a5570', '#c98078'][i++ % 3]; c.beginPath(); c.moveTo(w, y + 2); c.lineTo(17, y); c.lineTo(19, y + h - 3); c.lineTo(w + 2, y + h - 2); c.fill(); c.fillStyle = 'rgba(255,206,160,0.5)'; c.fillRect(w + 1, y + 2, 15, 1.8); y += h; } c.fillStyle = '#7f8a44'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(16, -2); c.lineTo(16, 9); c.lineTo(9, 5); c.lineTo(5, 12); c.lineTo(0, 5); c.lineTo(-4, 9); c.fill(); c.fillStyle = '#b8b85a'; c.fillRect(-6, -2, 24, 3.4);
  },
  lump(c) { c.fillStyle = '#4a2a4c'; c.beginPath(); c.moveTo(-14, -12); c.lineTo(13, -14); c.lineTo(15, 6); c.lineTo(4, 20); c.lineTo(-11, 12); c.fill(); c.fillStyle = '#b86c78'; c.beginPath(); c.moveTo(-12, -9); c.lineTo(11, -11); c.lineTo(13, 5); c.lineTo(3, 17); c.lineTo(-9, 10); c.fill(); c.fillStyle = '#9a5570'; c.beginPath(); c.moveTo(-12, -9); c.lineTo(-2, -3); c.lineTo(3, 17); c.lineTo(-9, 10); c.fill(); c.fillStyle = '#b8b85a'; c.fillRect(-13, -14, 27, 5); },
  pillar(c) { const R = Brush.rng(8); let y = 0, w = 50; while (y < 220) { const h = R(16, 26); c.fillStyle = '#4a2a4c'; rrOn(c, -w - 1.5, y - 1, w * 2 + 3, h + 2, 5); c.fill(); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#7a4468'); g.addColorStop(0.6, '#c47a7c'); g.addColorStop(1, '#e09a84'); c.fillStyle = g; rrOn(c, -w, y, w * 2, h - 1, 5); c.fill(); c.fillStyle = 'rgba(255,214,170,0.45)'; c.fillRect(-w + 4, y + 1, w * 2 - 8, 2); y += h; w = 30 + R(-5, 5); } Brush.grass(c, -54, 54, () => 2, 7, ['#5a6a3c', '#7f8a44', '#b8b85a'], 3); },
};
KEPT.push(TUGart.cache);

MODES.tug = {
  rand: Math.random,
  K: TUG,
  testTwist: null, testHelp: null,
  setup(st) {
    st.stats = { perfect: [0, 0], whips: [0, 0], blocks: [0, 0], tugs: [0, 0], goodies: [0, 0], streak: [0, 0], heaves: [0, 0], close: null };
  },
  resetRound(n, info) {
    const st = G.mst;
    st.twist = this.testTwist || (info.suddenDeath ? 'sudden' : TUG.twists[(n - 1) % TUG.twists.length]); this.enter(st);
    G.level.def.scenes = null;   // (step() turns on the painting of the next place once the round is under way, so the start stays smooth)
    const K = st.K = Object.assign({}, TUG, TUG.tw[st.twist] || {});
    K.P0 = Math.max(TUG.P1 + 0.1, TUG.P0 - TUG.roundStep * (Math.min(n, 6) - 1));   // every round's beat starts a bit faster
    st.help = this.testHelp ? this.testHelp.slice() : [0, 1].map(k => clamp(info.wins[1 - k] - info.wins[k], 0, K.helpMax));
    st.t = 0; st.ro = 0; st.rv = 0; st.mud = K.mud0; st.spreading = false;
    st.beat = { next: K.firstBeat, id: 0, drum: -1, half: -1, hitT: 9 };
    tugWin(K, st.beat); st.faster = Math.floor(st.beat.u * 3);
    st.hitFx = [null, null]; st.denyPop = [-1, -1];                      // the beat track: the last graded press per player
    st.hold = [true, true]; st.used = [-1, -1]; st.last = [-9, -9]; st.anyPress = [-99, -99]; st.earlyT = [-99, -99];
    st.run = [0, 0]; st.spin = [0, 0]; st.tickle = [0, 0]; st.tickleBuzz = [0, 0]; st.drum = [0, 0];
    st.crate = null; st.crateNext = K.crateFirst; st.lastType = null;
    st.lumps = []; st.pops = []; st.leadT = [0, 0]; st.minGap = [999, 999]; st.lastBig = null;
    st.dugPop = [false, false]; st.dust = [0, 0]; st.splash = null; st.end = null; G.slow = 1; st.muddy = -1;
    st.whip = null; st.trip = [0, 0]; st.brace = [false, false]; st.grit = [1, 1]; st.spent = [false, false]; st.held = [0, 0];
    st.crew = [0, 1].map(k => TUG_CREW[k].map((kind, i) => ({ kind, i, k, mode: 'pull', t: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, mud: 0 })));
    st.slipAt = [-99, -99]; st.slipHint = [false, false]; st.reachAt = [-99, -99];   // the let-go hint and the out-of-reach feedback
    // cosmetic timers (never read by the rules)
    st.fx = { mitt: [9, 9], twang: 9, swing: 0, swingV: 0, feather: null, hee: [0, 0], cheer: [0, 0], pull: [0, 0], blink: 2, blinkT: 0, idleT: 0, reach: [9, 9] };
    for (const k of [0, 1]) this.snap(k);
  },
  snap(k) {
    const st = G.mst, p = G.players[k];
    p.x = tugBodyX(st, k) - p.w / 2; p.vx = 0; p.face = k === 0 ? 1 : -1;
  },
  // the other player has Big drum beats left (and holds the rope): this BOOM is theirs, k gets no heave on it
  denied(k) { const st = G.mst; return st.drum[1 - k] > 0 && st.hold[1 - k] && st.drum[k] <= 0; },
  digging(k) { const st = G.mst, K = st.K; return st.hold[k] && tugGap(st, k) < K.digGap + K.helpDig * st.help[k]; },
  // ---- before the players move: the beat, presses, let go / re-grab ----
  pre(dt) {
    const st = G.mst, K = st.K, b = st.beat;
    st.t += dt;
    this.age(dt);
    while (st.t > b.next + b.wL) {
      for (const k of [0, 1]) {
        if (st.used[k] === b.id) continue;
        // Dig in: a holder close to their mud who let this beat go by heaves Good by itself (if they pressed pull lately)
        if (st.tickle[k] <= 0 && st.trip[k] <= 0 && !st.brace[k] && !this.denied(k) && this.digging(k) && st.t - st.anyPress[k] < K.digActive) this.heave(k, 'G', false, true);
        else if (!this.denied(k) && !st.brace[k]) st.run[k] = 0;                           // a BOOM let go by ends the Perfect streak
      }
      for (const k of [0, 1]) if (st.drum[k] > 0 && st.hold[k]) st.drum[k]--;   // each BOOM held through uses one Big drum beat
      b.next += tugPer(K, b.next); b.id++; tugWin(K, b);
      const fz = Math.floor(b.u * 3);
      if (fz > st.faster) { st.faster = fz; tugPop(st, TUG.mid, 240, 'Faster!', C.gold, 18, 1.1, 'faster'); Sfx.play('tugFaster'); }
    }
    if (st.t >= b.next && b.drum !== b.id) { b.drum = b.id; b.hitT = 0; Sfx.play('tugDrum'); }
    const per = tugPer(K, b.next);
    if (st.t >= b.next - per / 2 && st.t < b.next - b.wE && b.half !== b.id) { b.half = b.id; Sfx.play('tugTock'); }
    this.whipStep(st, K, dt);
    for (const p of G.players) {
      const k = p.id;
      // heels in: hold down on the rope
      const want = st.hold[k] && p.input.down && st.tickle[k] <= 0 && st.trip[k] <= 0 && !st.spent[k], was = st.brace[k]; st.brace[k] = want && st.grit[k] > 0;
      st.grit[k] = clamp(st.grit[k] + (st.brace[k] ? -dt / K.gritT : dt / K.gritBack), 0, 1); if (st.grit[k] <= 0) st.spent[k] = true; else if (st.grit[k] > 0.4) st.spent[k] = false;
      if (st.brace[k] && !was) { Sfx.play('tugDig', k); FX.dust(p.x + p.w / 2, TUG.floorY, k ? 1 : -1, 5); }
      st.trip[k] = Math.max(0, st.trip[k] - dt);
      if (st.hold[k]) st.spin[k] = Math.max(0, st.spin[k] - dt);          // spinach only wears off while you hold the rope
      if (st.tickle[k] > 0) {
        st.tickle[k] = Math.max(0, st.tickle[k] - dt);
        st.tickleBuzz[k] -= dt;
        if (st.tickleBuzz[k] <= 0 && st.tickle[k] > 0.3) { st.tickleBuzz[k] = 0.6; rumble(k, 0, 0.4, 300); }
        if (!st.hold[k]) { p.pendingJump = false; p.jumpBuf = 0; p.input.left = p.input.right = p.input.jump = false; }   // giggling on the spot
      }
      if (st.hold[k] && p.pendingJump) {
        const toMid = k === 0 ? p.input.right : p.input.left;
        const slip = (st.t - st.anyPress[k] < K.slipT || p.input.act) && !toMid;     // a thumb rolling off pull onto jump
        if (st.tickle[k] > 0 || st.trip[k] > 0 || slip) {
          p.pendingJump = false; p.jumpBuf = 0;
          // the guard ate a 2nd jump within 1.5 s: they really want off, so say how (once per round, their real keys)
          if (slip && st.tickle[k] <= 0) {
            if (st.t - st.slipAt[k] < 1.5 && !st.slipHint[k]) { st.slipHint[k] = true; tugPop(st, p.x + p.w / 2, p.y - 42, tugLetGoKeys(k), C.paper, 14, 1.6, 'h' + k); }
            st.slipAt[k] = st.t;
          }
        }
        else { st.hold[k] = false; Sfx.play('tugLetGo', k); }               // jump = let go (the engine does the hop)
      }
      if (p.pendingAct) {
        p.pendingAct = false;                                              // consumed on every live tick (C1)
        if (st.tickle[k] > 0 || !p.alive || st.trip[k] > 0 || st.brace[k]) { /* giggling, off their feet or heels in: nothing */ }
        else if (st.hold[k]) this.press(k);
        else if (Math.abs(p.x + p.w / 2 - tugBodyX(st, k)) <= K.grabR && p.y + p.h >= TUG.floorY - 40) {
          st.hold[k] = true; Sfx.play('tugGrab', k); rumble(k, 0.1, 0.3, 50);
          puff(tugHand(st, k), TUG.floorY - 12, 4, 'rgba(255,255,255,0.85)');
        } else if (st.t - st.reachAt[k] >= 0.5) {                          // out of reach: the rope end pulses, an arrow points to it (C1)
          st.reachAt[k] = st.t; st.fx.reach[k] = 0; Sfx.play('tugReach', k);
        }
        st.anyPress[k] = st.t;
      }
      if (st.hold[k]) p.vx = 0;
      else if (st.twist !== 'falls' && st.twist !== 'sudden' && p.grounded && Math.abs(p.x + p.w / 2 - TUG.mid) < st.mud) p.vx = clamp(p.vx, -PHYS.maxRun * K.mudRun, PHYS.maxRun * K.mudRun);
    }
  },
  // a pull press while holding: the first press in a beat's window is the heave, every other press is a tug
  press(k) {
    const st = G.mst, K = st.K, b = st.beat, t = st.t;
    const since = t - st.last[k];
    // hand over hand: a press sooner than tugCap after the last one pulls less (tugGamma > 0) or not at all (tugGamma 0);
    // below mashMin it pulls pro rata (the mash ceiling: no gain past 10 presses/s)
    const shareOf = d => K.tugGamma > 0 ? Math.pow(Math.min(1, d / K.tugCap), K.tugGamma) : d >= K.tugCap ? 1 : 0;
    const share = since >= K.mashMin ? shareOf(since) : shareOf(K.mashMin) * Math.max(0, since) / K.mashMin;
    if (t >= b.next - b.wE && st.used[k] !== b.id && this.denied(k)) {
      // the other one's Big drum BOOM: no heave for k on it, the press is a plain tug (below)
      st.used[k] = b.id; st.hitFx[k] = { g: 'X', t: st.t, id: b.id };
      if (st.denyPop[k] !== b.id) { st.denyPop[k] = b.id; const p = G.players[k]; tugPop(st, p.x + p.w / 2, p.y - 12, 'Their drum!', '#ff9b9b', 14, 0.7, 'g' + k); }
    } else if (t >= b.next - b.wE && st.used[k] !== b.id) {
      st.used[k] = b.id; st.last[k] = t;
      const d = t - b.next, ad = Math.abs(d);
      let g = ad <= b.wP ? 'P' : ad <= b.wG ? 'G' : d < 0 ? 'E' : 'L', drum = false, dug = false;
      // dug in: a press in the window counts at least Good (not a press in the middle of a fast mash, unless digMash)
      if ((g === 'E' || g === 'L') && this.digging(k) && (K.digMash || since >= K.digMashGap)) { g = 'G'; dug = true; }
      if (st.drum[k] > 0) { g = 'P'; drum = true; }                      // Big drum: any press in the window is a double Perfect
      st.hitFx[k] = { g: drum ? 'D' : g, t: st.t, id: b.id, d };
      this.heave(k, g, drum, dug, (g === 'E' || g === 'L') && K.tugGamma > 0 ? share : 1);
      return;
    }
    if (t >= b.next - b.wE && !K.postTug) return;                        // (postTug off: the hands are busy until the window ends)
    if (share <= 0) return;
    st.last[k] = t;
    // dug in (base zone): x digTug on a linear share, so the pull plateaus at 4 presses/s (never less than a plain tug)
    const digMul = K.digTug + K.digTugHelp * st.help[k], dugT = K.digBase ? st.hold[k] && tugGap(st, k) < K.digGap : this.digging(k);
    const sh = dugT && K.digLinear ? Math.max(share, digMul * Math.min(1, Math.max(0, since) / K.digCap)) : dugT ? share * digMul : share;
    const D = K.tug * sh * (st.spin[k] > 0 ? K.spinMul : 1);
    this.pull(k, D);
    st.stats.tugs[k]++; st.fx.pull[k] = Math.max(st.fx.pull[k], 0.45);
    st.fx.mitt[k] = 0;
    Sfx.play('tugTug', k);
    rumble(k, 0, 0.15, 25);
    puff(tugHand(st, k), TUG.floorY - 12, 2, 'rgba(255,255,255,0.8)');
  },
  // a heave: g = 'P' Perfect, 'G' Good, 'E' Too early, 'L' Late; gold = a Good that Dig in gave (auto-heave or an early press)
  heave(k, g, drum, gold, share = 1) {
    const st = G.mst, K = st.K, p = G.players[k], o = G.players[1 - k];
    if (g === 'P') { st.stats.perfect[k]++; st.run[k]++; st.stats.streak[k] = Math.max(st.stats.streak[k], st.run[k]); } else if (!gold) st.run[k] = 0;
    const bonus = g === 'P' ? Math.min(K.streakMax, K.streakStep * (st.run[k] - 1)) : 0;   // Perfects in a row pull harder
    const D = (g === 'P' ? K.hP + bonus : g === 'G' ? K.hG : K.hW * share) * (st.spin[k] > 0 ? K.spinMul : 1) * (drum ? K.drumMul : 1);
    this.pull(k, D);
    st.stats.heaves[k]++; st.fx.pull[k] = g === 'P' ? 1 : g === 'G' ? 0.7 : 0.35;
    if (g === 'P' && st.run[k] % K.whipEvery === 0 && st.hold[1 - k] && !st.whip) this.whipGo(st, k);
    if (D >= 20) st.lastBig = { k, t: st.t, why: drum ? 'drum' : st.spin[k] > 0 ? 'spin' : 'heave' };
    const hx = tugHand(st, k), hy = TUG.floorY - 12, px = p.x + p.w / 2;
    st.fx.mitt[k] = 0; st.fx.twang = 0; st.fx.swingV += (k === 0 ? -1 : 1) * Math.min(6, D * 0.25);
    if (drum) {
      tugPop(st, px, p.y - 12, 'BIG DRUM!', '#ff6b6b', 20, 0.8, 'g' + k);
      Sfx.play('tugBigDrum', k); burst(px, p.y - 36, '#ff6b6b', 8);
      if (!reduceMotion) G.shake = Math.max(G.shake, 0.12);
    } else if (g === 'P') {
      tugPop(st, px, p.y - 12, st.run[k] > 1 ? 'Perfect x' + st.run[k] + '!' : 'Perfect!', PCOL[k], 18, 0.7, 'g' + k); Sfx.play('tugPerfect', k);
    } else if (g === 'G') {
      tugPop(st, px, p.y - 12, 'Good!', gold ? C.gold : '#ffffff', 14, 0.7, 'g' + k); Sfx.play('tugGood', k);
    } else if (st.t - st.earlyT[k] >= K.earlyGap) {                       // no scolding of mashers: at most one pop + buzz per 2 s
      st.earlyT[k] = st.t;
      tugPop(st, px, p.y - 12, g === 'E' ? 'Too early!' : 'Late!', '#c9c3df', 14, 0.7, 'g' + k); Sfx.play('tugEarly', k);
    } else Sfx.play('tugTug', k);
    if (g === 'P') { rumble(k, 0.25, 0.5, 70); burst(hx, hy, PCOL[k], 6); p.sx = 0.92; p.sy = 1.08; st.fx.cheer[k] = Math.max(st.fx.cheer[k], 0.45); }
    else if (g === 'G') rumble(k, 0.1, 0.35, 50);
    else rumble(k, 0, 0.15, 25);
    if (D >= 10) { rumble(o.id, 0.3, 0.2, 60); if (st.hold[o.id]) { o.sx = 1.1; o.sy = 0.92; } }
  },
  pull(k, D) { const st = G.mst; D *= 1 - st.K.leadMul * clamp((k ? st.ro : -st.ro) / Math.max(30, tugLim(st)), 0, 1); if (st.brace[1 - k]) { st.held[1 - k] += D * (1 - st.K.braceMul); D *= st.K.braceMul; } st.rv += (k === 0 ? -1 : 1) * D * (st.hold[1 - k] ? 1 : st.K.freeMul) / st.K.tau; },
  // a whip: the wave runs along the rope from one pair of hands to the other
  whipGo(st, k) { st.whip = { k, t: 0 }; st.stats.whips[k]++; tugPop(st, G.players[k].x + 11, G.players[k].y - 40, 'WHIP!', '#ffe08a', 24, 0.9, 'w' + k); Sfx.play('tugWhip', k); rumble(1 - k, 0.1, 0.3, 200); Cam.punch(0.03); },
  whipStep(st, K, dt) {
    const w = st.whip; if (!w) return; w.t += dt; if (w.t < K.whipT) return; st.whip = null; const o = 1 - w.k, q = G.players[o], x = q.x + 11, d = o ? 1 : -1; if (!st.hold[o]) return;
    if (st.brace[o]) { st.stats.blocks[o]++; st.grit[o] = Math.min(1, st.grit[o] + 0.35); tugPop(st, x, q.y - 26, 'Held!', PCOL[o], 22, 0.9, 'g' + o); Sfx.play('tugHeld', o); FX.hit(tugHand(st, o), TUG.floorY - 13, { k: 0.5, col: '#fff3c0' }); FX.dust(x, TUG.floorY, d, 10); return; }
    st.trip[o] = K.whipTrip; st.run[o] = 0; const was = st.hold[o]; st.rv += (w.k === 0 ? -1 : 1) * K.whipD / K.tau; st.lastBig = { k: w.k, t: st.t, why: 'whip' }; void was;
    tugPop(st, x, q.y - 26, 'Whoops!', '#ffffff', 20, 0.8, 'g' + o); Sfx.play('tugWhoosh', o); FX.hit(x, TUG.floorY - 8, { k: 0.8, col: '#ffe08a' }); FX.dust(x, TUG.floorY, 0, 12); hitStop(0.05); Cam.kick(w.k ? 10 : -10, 0); rumble(o, 0.6, 0.6, 220);
  },
  // ---- after the players moved: rope, mud, crates, the loss check ----
  step(dt) {
    if (!G.level.def.scenes && G.mst.t > 2) G.level.def.scenes = TUG.twists.map(q => 'tug' + q);
    const st = G.mst, K = st.K;
    st.ro += st.rv * dt; st.rv *= Math.exp(-dt / K.tau);
    if (st.t > K.spreadAt) {
      if (!st.spreading) { st.spreading = true; Sfx.play('tugSpread'); if (!K.step) for (const s of [-1, 1]) FX.word('Rising!', TUG.mid + s * (st.mud + 24), TUG.floorY - 36, '#ffe08a', 15); }
      if (K.step) { // the cliff edges break off lump by lump
        const m = Math.min(K.mudMax, K.mud0 + (1 + Math.floor((st.t - K.spreadAt) / K.stepT)) * K.step); if (m > st.mud) { for (const s of [-1, 1]) { const x = TUG.mid + s * (m - 4); FX.shards(x, TUG.floorY + 14, 16, ['#8a4d5e', '#c9776a', '#5f3450'], 200); FX.dust(x, TUG.floorY + 4, 0, 8, 'rgba(230,170,140,0.8)'); st.lumps.push({ x: TUG.mid + s * (m - K.step / 2), y: 0, v: 0, a: 0, r: s * 1.3, w: K.step + 6 }); } st.mud = m; Sfx.play('tugCrumble'); fxShake(0.16); }
      } else st.mud = Math.min(K.mudMax, K.mud0 + (st.t - K.spreadAt) * K.spreadV);
    }
    for (const p of G.players) {                                           // holders ride the rope; free players keep to their half
      const k = p.id;
      if (st.hold[k]) this.snap(k);
      else if (tugPlace(st) === 'falls') { const e = st.mud + 4; if (k === 0) p.x = clamp(p.x, TUG.mid - 420, TUG.mid - e - p.w); else p.x = clamp(p.x, TUG.mid + e, TUG.mid + 420); }
      else if (Math.abs(p.x + 11 - TUG.mid) > 420) p.x = clamp(p.x, TUG.mid - 431, TUG.mid + 409);
      else if (k === 0 && p.x + p.w > TUG.mid - 2) { p.x = TUG.mid - 2 - p.w; p.vx = Math.min(0, p.vx); }
      else if (k === 1 && p.x < TUG.mid + 2) { p.x = TUG.mid + 2; p.vx = Math.max(0, p.vx); }
    }
    this.crates(dt);
    if (st.ro < -2) st.leadT[0] += dt; else if (st.ro > 2) st.leadT[1] += dt;
    for (const k of [0, 1]) {
      if (tugLim(st) >= 30) st.minGap[k] = Math.min(st.minGap[k], tugGap(st, k));   // the squeeze (mud closing on both) is no comeback
      if (this.digging(k)) {
        const p = G.players[k];
        if (!st.dugPop[k]) {                                               // first Dig in of the round: a gold pop (C9)
          st.dugPop[k] = true;
          tugPop(st, p.x + p.w / 2, p.y - 42, 'Hold on!', C.gold, 18, 0.9, 'd' + k);
          Sfx.play('tugDig', k); rumble(k, 0.2, 0.4, 80);
        }
        st.dust[k] -= dt;
        if (st.dust[k] <= 0) { st.dust[k] = 0.15; puff(p.x + p.w / 2 + (k === 0 ? -8 : 8), TUG.floorY - 2, 2, C.gold); }
      }
    }
    const lim = tugLim(st);                                                // (when the mud has closed in, lim is 0: any lead decides)
    if (st.ro >= lim && st.ro > 0.25) this.end(0); else if (st.ro <= -lim && st.ro < -0.25) this.end(1);
  },
  crates(dt) {
    const st = G.mst, K = st.K, ps = G.players;
    let c = st.crate;
    if (!c && st.t >= st.crateNext) {
      const lead = clamp(st.ro / Math.max(1, tugLim(st)), -1, 1);          // > 0: Bo is ahead, so the crate leans to Pip's side
      const xc = TUG.mid - K.crateBias * lead, r = MODES.tug.rand(), ph = MODES.tug.rand() * Math.PI * 2;
      const type = K.only ? K.only : st.lastType ? TUG_TYPES.filter(x => x !== st.lastType)[Math.floor(r * 2)] : TUG_TYPES[Math.floor(r * 3)];
      c = st.crate = { xc, x: xc, y: K.crateY0, ph, t: 0, landed: false, lt: 0, type, born: st.t, sway: K.swayA, inMud: false };
      st.lastType = type;
      st.crateNext = st.t + K.crateEvery;
      Sfx.play('tugCrate');
    }
    if (!c) return;
    c.t += dt;
    if (!c.landed) {
      c.y += K.crateVy * dt;
      c.x = c.xc + c.sway * Math.sin(K.swayW * c.t + c.ph);
      if (c.y + K.crateR >= TUG.floorY) {
        c.y = TUG.floorY - K.crateR; c.landed = true; c.lt = 0; c.inMud = Math.abs(c.x - TUG.mid) < st.mud;
        if (c.inMud) { Sfx.play('tugPlop'); puff(c.x, TUG.floorY - 2, 6, 'rgba(122,79,42,0.9)'); } else Sfx.play('land');
      }
    } else {
      c.lt += dt;
      if (c.lt > K.crateFloat) {
        puff(c.x, c.y, 6, c.inMud ? 'rgba(122,79,42,0.85)' : 'rgba(255,255,255,0.85)');
        st.crate = null; st.crateNext = Math.max(st.crateNext, st.t + K.crateGap); return;
      }
    }
    const R = K.crateR, got = ps.filter(p => p.alive && rectHit(p, c.x - R, c.y - R, 2 * R, 2 * R));
    if (!got.length) return;
    let p = got[0];
    if (got.length === 2) { const g0 = tugGap(st, 0), g1 = tugGap(st, 1); p = g0 < g1 ? ps[0] : g1 < g0 ? ps[1] : ps[MODES.tug.rand() < 0.5 ? 0 : 1]; }
    this.collect(p, c);
    st.crate = null; st.crateNext = Math.max(st.crateNext, st.t + K.crateGap);
  },
  collect(p, c) {
    const st = G.mst, K = st.K, k = p.id, px = p.x + p.w / 2;
    st.stats.goodies[k]++;
    burst(c.x, c.y, '#ffffff', 10);
    Sfx.play('tugGet', k); rumble(k, 0.2, 0.5, 90);
    st.fx.cheer[k] = Math.max(st.fx.cheer[k], 0.8);
    if (c.type === 'spinach') { st.spin[k] = K.spinT; tugPop(st, px, p.y - 44, 'Spinach!', '#7be37b', 18, 1.0, 'i' + k); Sfx.play('tugSpinach', k); }
    else if (c.type === 'drum') { st.drum[k] = K.drumN; tugPop(st, px, p.y - 44, 'Big drum! Next 3 BOOMs are yours!', '#ff6b6b', 16, 1.4, 'i' + k); }
    else {
      const q = G.players[1 - k];
      st.tickle[q.id] = K.tickleT; st.tickleBuzz[q.id] = 0.6;
      st.fx.feather = { from: k, x0: c.x, y0: c.y, t: 0 };
      tugPop(st, q.x + q.w / 2, q.y - 44, 'Tickle!', '#ffffff', 18, 1.0, 'i' + q.id);
      Sfx.play('tugTickle', q.id); rumble(q.id, 0, 0.4, 300);
    }
  },
  // a round is decided: loser's toes are in the mud (or the bell)
  end(loser, reason) {
    const st = G.mst, w = 1 - loser, ln = NAMES[loser];
    let why = 'Pulled ' + ln + TUG_IN[tugPlace(st)];                          // later lines override earlier ones; they name the
    if (st.spin[w] > 0) why = 'Spinach power!';                           //   loser, so the results' list "R2 Bo ..." reads right
    if (!st.hold[loser]) why = ln + '’s rope got away!';
    if (st.tickle[loser] > 0) why = 'Tickled ' + ln + TUG_IN[tugPlace(st)];
    if (st.lastBig && st.lastBig.k === w && st.lastBig.why === 'drum' && st.t - st.lastBig.t < 0.5) why = 'A big drum heave!'; if (st.lastBig && st.lastBig.k === w && st.lastBig.why === 'whip' && st.t - st.lastBig.t < 0.8) why = 'Whipped ' + ln + ' off their feet!';
    if (st.minGap[w] <= st.K.comeback) why = 'What a comeback!';
    if (reason) why = reason;
    if (!matchRoundEnd(w, why)) return false;
    const gap = st.minGap[w];
    if (!st.stats.close || gap < st.stats.close.gap) st.stats.close = { k: w, gap: Math.max(1, Math.round(gap)) };   // (">= 1 px": "won 0 px" reads like a bug)
    this.endFx(loser);
    return true;
  },
  // cosmetic timers and pops, aged per tick (live and frozen), never per frame
  age(dt) {
    const st = G.mst, f = st.fx;
    st.pops = st.pops.filter(q => (q.t += dt) < q.life);
    st.beat.hitT += dt;
    for (const q of st.lumps) { q.v += 900 * dt; q.y += q.v * dt; q.a += q.r * dt; } st.lumps = st.lumps.filter(q => q.y < 240);
    f.pull[0] = Math.max(0, f.pull[0] - dt * 3.2); f.pull[1] = Math.max(0, f.pull[1] - dt * 3.2);
    f.twang += dt; f.mitt[0] += dt; f.mitt[1] += dt; f.reach[0] += dt; f.reach[1] += dt;
    f.swingV += (-f.swing * 60 - f.swingV * 5) * dt; f.swing += f.swingV * dt;   // the ribbon swings back
    f.cheer[0] = Math.max(0, f.cheer[0] - dt); f.cheer[1] = Math.max(0, f.cheer[1] - dt);
    f.idleT += dt; f.blinkT -= dt;
    if (f.blinkT <= -0.14) f.blinkT = 1.6 + ((f.idleT * 7.3) % 1.7);
    if (f.feather) f.feather.t += dt;
    for (const k of [0, 1]) {
      if (st.tickle[k] > 0 && G.match.phase === 'live') {
        f.hee[k] -= dt;
        if (f.hee[k] <= 0) {
          f.hee[k] = 0.28;
          const p = G.players[k];
          const hh = hash(Math.floor(st.t * 120), k + 3);                  // cosmetic: hashed, never the seeded rand
          st.pops.push({ x: p.x + p.w / 2 + ((hh % 1000) / 1000 - 0.5) * 22, y: p.y - 4, str: (hh >> 10) & 1 ? 'hee' : 'hi', col: '#ffffff', size: 11, t: 0, life: 0.5, rise: 22 });
        }
      }
    }
  },
  timeUp() {
    const st = G.mst, ro = st.ro;
    if (Math.abs(ro) < 2) { this.endFx(-1); return { winner: -1, reason: 'Dead even!' }; }
    const w = ro < 0 ? 0 : 1;
    this.end(1 - w, 'Pulled further at the bell!');                        // the yank and splash, then the framework's call is a no-op
    return { winner: w, reason: 'Pulled further at the bell!' };
  },
  tiebreak() {
    const l = G.mst.leadT;
    if (Math.abs(l[0] - l[1]) < 0.1) return -1;
    return { winner: l[0] > l[1] ? 0 : 1, reason: 'Led for longer!' };
  },
  stats() {
    const s = G.mst.stats, out = [{ label: 'Perfect heaves', values: s.perfect.slice() }, { label: 'Tugs', values: s.tugs.slice() }, { label: 'Whips', values: s.whips.slice() }];
    if (s.blocks[0] + s.blocks[1] > 0) out.push({ label: 'Whips held', values: s.blocks.slice() });
    if (s.goodies[0] + s.goodies[1] > 0) out.push({ label: 'Goodies', values: s.goodies.slice() });
    if (s.streak[0] + s.streak[1] > 0) out.push({ label: 'Best streak', values: s.streak.slice() });
    // one line: a sweep gets the easing tip (a parent who only heaves on the BOOM lets a kid win), else the closest call
    const wn = G.match ? G.match.wins : [0, 0], sweep = Math.min(wn[0], wn[1]) === 0 && Math.max(wn[0], wn[1]) >= 3;
    const sw = wn[0] > wn[1] ? 0 : 1, solo = typeof cpuSolo === 'function' && cpuSolo();
    // (1-player mode: no easing tip for the computer; a person who swept it gets a cheer instead)
    if (sweep && solo) out.push(cpuOn(sw) ? 'Too tough? Try the computer on Easy!' : 'Clean sweep, ' + NAMES[sw] + '!');
    else if (sweep) out.push(NAMES[sw] + ', go easy: just mash, skip the BOOMs!');
    else if (s.close && s.close.gap <= 60) out.push('Closest call: ' + NAMES[s.close.k] + ' won ' + s.close.gap + ' px from the edge');
    return out;
  },

  // ---------- places
  enter(st) {
    const place = tugPlace(st), g = G.level.grid; C.sceneKey = ''; st.place = place;
    for (let y = 17; y < g.length; y++) for (let x = 0; x < g[0].length; x++) g[y][x] = '%';   // (the pit of the round before is closed again)
    if (!st.floor) st.floor = Movers.add({ kind: 'pit', x: 0, y: 0, w: 10, h: 10, off: true }); st.floor.off = true;
    G.players.forEach(p => { p.onMover = null; p.hands = null; p.tilt = 0; p.mood = null; });
    Lumen.look(TUGart.look[place]); if (G.introT > 0 || place !== st.shown) Sfx.play('room'); st.shown = place;
  },
  // the loser and their whole team go in: the floor of the pit opens
  openPit(st) {
    const F = TUG.floorY, g = G.level.grid, x0 = Math.ceil((TUG.mid - st.mud - 8) / T), x1 = Math.floor((TUG.mid + st.mud + 8) / T), deep = st.place === 'falls'; for (let y = 17; y < (deep ? 22 : 18); y++) for (let x = x0; x < x1; x++) g[y][x] = '.';
    st.floor.off = false; Movers.to(st.floor, x0 * T, deep ? 22 * T - 6 : F + 15); st.floor.w = (x1 - x0) * T;
  },
  endFx(loser) {
    const st = G.mst; st.end = { loser, t: 0 }; st.whip = null; st.brace = [false, false]; st.hold = [false, false];
    if (st.crate) { puff(st.crate.x, st.crate.y, 6, 'rgba(255,255,255,0.85)'); st.crate = null; } st.fx.feather = null;
    if (loser < 0) { for (const p of G.players) knock(p, (p.id === 0 ? -1 : 1) * 90, -160, 0, 0.3); return; }
    const p = G.players[loser], dir = loser === 0 ? 1 : -1, reach = Math.abs(TUG.mid - (p.x + 11)); this.openPit(st);
    knock(p, dir * clamp(reach * 1.5, 150, 330), -430, 1.2, 0.9); knock(G.players[1 - loser], -dir * 90, -160, 0, 0.3); FX.word(loser ? 'Waaah!' : 'Aaaah!', p.x + 11, p.y - 30, PCOL[loser], 22);
    st.crew[loser].forEach((q, i) => { q.mode = 'wait'; q.t = 0.22 + i * 0.2; }); st.crew[1 - loser].forEach(q => { q.mode = 'win'; q.t = 0; });
    st.splash = { k: loser, done: false }; st.fx.cheer[1 - loser] = 2.8; st.fx.cheer[loser] = 0; Sfx.play('tugWhoosh', loser); G.slow = 0.55; st.pops = []; const deep = st.place === 'falls'; Cam.show(TUG.mid - 320 - dir * 30, TUG.floorY - (deep ? 170 : 250), 640, 360, 2.3);
  },
  // one more body in the mud, the pond, the hole or the river
  splashAt(st, x, big) {
    const y = st.floor.y - 4, cols = { fair: '#7a5230', storm: '#5f4630', orchard: '#9fd4e8', snow: '#cfeeff', falls: '#ffe6d6' }[st.place]; FX.splash(x, y, big ? 2 : 1.2, cols); FX.ring(x, y, big ? 70 : 44, cols, 5); if (big) { FX.splash(x, y, 1.6, '#ffffff'); FX.word('SPLASH!', x, y - 50, '#fff1c9', 30); fxShake(0.35); Cam.kick(0, 10); }
    Sfx.play(st.place === 'fair' || st.place === 'storm' ? 'tugSplash' : 'tugWet');
  },
  idle(dt) {
    const st = G.mst; if (!st.beat) return; this.age(dt);
    const m = G.match; if (m && (m.phase === 'ready' || m.phase === 'count')) st.beat.hitT = 9;   // the drum is silent before GO
    if (st.splash && !st.splash.done) {
      const p = G.players[st.splash.k]; if (p.alive && p.grounded) {
        st.splash.done = true; G.slow = 1; if (p.onMover === st.floor) { st.muddy = p.id; this.splashAt(st, p.x + 11, true); rumble(p.id, 1, 0.8, 450); p.vx = 0; } else rumble(p.id, 0.5, 0.4, 200);
      }
    }
    if (st.end) { st.end.t += dt; if (st.end.t > 1.3) G.slow = 1; const w = G.players[1 - st.end.loser]; if (w && st.end.t > 0.8 && w.grounded && st.end.loser >= 0 && Math.floor(st.end.t * 2) !== Math.floor((st.end.t - dt) * 2)) { w.vy = -260; w.grounded = false; } }
    for (const team of st.crew) for (const q of team) {
      q.t -= dt; if (q.mode === 'wait' && q.t <= 0) { const d = q.k ? -1 : 1; q.x = this.crewX(st, q); q.y = TUG.floorY; q.mode = 'fly'; const to = TUG.mid + (q.i - 1) * 34 - d * 12, T0 = 0.72; q.vx = (to - q.x) / T0; q.vy = -520; q.a = 0; Sfx.play('tugWhoosh', q.k); }
      if (q.mode === 'fly') { q.vy += 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += (q.k ? -1 : 1) * 7 * dt; if (q.y > st.floor.y && q.vy > 0) { q.mode = 'in'; q.t = 0; q.y = st.floor.y; q.mud = 0.75; q.a = 0; this.splashAt(st, q.x, false); } }
      if (q.mode === 'win' || q.mode === 'in') q.t += 2 * dt;
    }
  },
  crewX(st, q) { const d = q.k ? 1 : -1; return tugBodyX(st, q.k) + d * (46 + q.i * 45); },
  // the rope's line: what it does at x
  ropeY(st, x) {
    const a = tugHand(st, 0), b = tugHand(st, 1), hy = TUG.floorY - 13, u = clamp((x - a) / (b - a), 0, 1); let y = hy + Math.sin(u * 3.1416) * ((st.hold[0] && st.hold[1] ? 5 : 12) - (st.fx.twang < 0.1 ? 3 : 0)) + (st.fx.twang < 0.35 ? Math.sin(u * 9.42) * Math.sin(st.fx.twang * 60) * 4 * (1 - st.fx.twang / 0.35) : 0);
    if (st.whip) { const w = st.whip, v = w.t / st.K.whipT, px = w.k ? b + (a - b) * v : a + (b - a) * v; y -= Math.exp(-Math.pow((x - px) / 24, 2)) * 40 * Math.min(1, w.t * 8); }
    return y;
  },

  // ---------------------------------------------------------------- drawing ----
  backdrop() { const st = G.mst; Backdrop.draw('tug' + ((st && st.place) || 'fair')); return true; },
  draw() {
    const st = G.mst; if (!st.beat) return; const F = TUG.floorY, m = st.mud, place = st.place, X = TUG.mid, V = Cam.view(), deep = place === 'falls';
    const pic = (part, h0, h1) => TUGart.pic(place, part, h0, h1);
    let p = pic('set', -400, 30); ctx.drawImage(p, X - 720, F - 400, 1440, 430);
    this.crowd(st, V); p = pic('wall', -60, 20); ctx.drawImage(p, X - 720, F - 60, 1440, 80); Lumen.mark();
    if (deep) { // the drop: a curtain of water behind the gap, the river far below
      const t = reduceMotion ? 0 : G.clock, w = m + 14; ctx.save(); ctx.beginPath(); ctx.rect(X - w, F - 6, 2 * w, 250); ctx.clip(); const g = ctx.createLinearGradient(0, F, 0, F + 200); g.addColorStop(0, '#7c4a78'); g.addColorStop(1, '#3f2f66'); ctx.fillStyle = g; ctx.fillRect(X - w, F - 6, 2 * w, 260);
      ctx.fillStyle = '#ffd9c4'; ctx.fillRect(X - w * 0.62, F - 4, w * 1.24, 170); for (let i = 0; i < 46; i++) { const h = hash(i, 5), xx = X - w * 0.62 + (h % 1000) / 1000 * w * 1.24, l = 26 + h % 40; ctx.fillStyle = ['rgba(255,255,255,0.8)', 'rgba(255,190,170,0.6)', 'rgba(160,110,170,0.35)'][i % 3]; ctx.fillRect(xx, F - 40 + ((t * (190 + h % 90) + h % 233) % 233), 2 + i % 3, l); }
      ctx.restore();
    }
    p = pic('ground', -40, 210);
    // the ground, open where the pit is
    if (deep) { for (const s of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.rect(s < 0 ? X - 720 : X + m, F - 60, 720 - m, 300); ctx.clip(); ctx.drawImage(p, X - 720, F - 40, 1440, 250); ctx.restore(); ctx.save(); ctx.translate(X + s * m, F); ctx.scale(-s, 1); blitSprite(artSprite('tugedge', 40, 240, 12, 10, TUGart.edge, 1.6), 0, 0); ctx.restore(); }
      for (const q of st.lumps) { ctx.save(); ctx.translate(q.x, F + 12 + q.y); ctx.rotate(q.a); blitSprite(artSprite('tuglump', 34, 40, 17, 16, TUGart.lump, 1.6), 0, 0); ctx.restore(); }
    } else { ctx.drawImage(p, X - 720, F - 40, 1440, 250); }
    this.pit(st, false);
    this.drummer(st);
    // the posts that say how far the pit has come
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(X + s * (m + 2), F); blitSprite(artSprite('tugpost' + s, 40, 56, 20, 50, c => { Brush.beam(c, 0, 4, 0, -40, 6, '#c98b4e', 3); c.fillStyle = '#ffd34a'; circleOn(c, 0, -42, 4.4); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; circleOn(c, 1.2, -43.4, 1.4); c.fill(); }, 1.6), 0, 0); const wv = Math.sin(G.clock * 5 + s) * 2, col = s < 0 ? PCOL[0] : PCOL[1]; ctx.fillStyle = s < 0 ? PDARK[0] : PDARK[1]; ctx.beginPath(); ctx.moveTo(s * 2, -39); ctx.quadraticCurveTo(s * 13, -36 + wv, s * 24, -31 + wv); ctx.lineTo(s * 2, -23); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(s * 2, -38); ctx.quadraticCurveTo(s * 13, -35 + wv, s * 21, -31 + wv); ctx.lineTo(s * 2, -25); ctx.fill(); ctx.restore(); }
    // the teams, then the rope over their paws
    for (const team of st.crew) for (const q of team.slice().reverse()) this.pal(st, q);
    this.rope(st);
    const c = st.crate; if (c && !c.landed) { const f = clamp((c.y - st.K.crateY0) / (F - st.K.crateY0), 0, 1); ctx.fillStyle = `rgba(20,14,34,${0.1 + 0.2 * f})`; ctx.beginPath(); ctx.ellipse(c.x, F - 1, 6 + 10 * f, 2 + f, 0, 0, 6.3); ctx.fill(); }
    this.poses(st);
  },
  // how the two heroes stand: leaning back on the rope, heels in, swept off their feet
  poses(st) {
    for (const p of G.players) {
      const k = p.id, d = k ? 1 : -1, f = st.fx; p.hands = null; p.tilt = 0; p.mood = null; p.sx = Math.max(1.24, p.sx); p.sy = Math.max(1.24, p.sy); if (!p.alive) continue;
      if (st.hold[k] && G.match.phase !== 'end') {
        const e = f.pull[k], br = st.brace[k], tr = st.trip[k] > 0, y = -13 + (br ? 3 : 0); p.face = -d; p.tilt = tr ? d * -0.85 : d * (br ? 0.52 : 0.2 + 0.32 * e); const cs = Math.cos(-p.tilt), sn = Math.sin(-p.tilt), H2 = (x, yy) => [x * cs - yy * sn, x * sn + yy * cs + 3];
        p.hands = [H2(-d * (17 + 3 * (1 - e)), y - 1), H2(-d * (24 - 4 * e), y)]; if (d > 0) p.hands.reverse(); p.mood = tr ? 'wow' : e > 0.4 || br || this.digging(k) ? 'fierce' : 'happy'; p.gaze = null;
      } else if (st.muddy === k) p.mood = 'sad'; else if (st.end && st.end.loser === k) p.mood = 'scared'; else if (st.end && st.end.loser === 1 - k) p.mood = 'happy';
    }
  },
  pal(st, q) {
    const F = TUG.floorY, d = q.k ? 1 : -1, e = Math.max(0, st.fx.pull[q.k] - q.i * 0.06), hold = q.mode === 'pull' || q.mode === 'wait', x = hold ? this.crewX(st, q) : q.mode === 'win' ? (q.wx = q.wx || this.crewX(st, q)) : q.x, sc = 0.84 + (q.kind === 'bear' ? 0.1 : q.kind === 'duck' ? -0.08 : 0), scarf = q.k ? '#4f86e8' : '#ff7a3c', w = st.whip && (st.whip.k !== q.k) ? 1 : 0;
    const brace = st.brace[q.k], tr = st.trip[q.k] > 0, hop = q.mode === 'win' ? Math.abs(Math.sin(q.t * 4 + q.i)) * 13 : tr ? 9 * Math.sin(Math.min(1, st.trip[q.k] / 0.8) * 3.14) : 0, y = (hold || q.mode === 'win' ? F : q.y) - hop; if (q.mode !== 'fly' && q.mode !== 'in') { ctx.fillStyle = 'rgba(20,14,34,0.24)'; ctx.beginPath(); ctx.ellipse(x, F, 15 * sc, 3.6, 0, 0, 6.3); ctx.fill(); }
    ctx.save(); ctx.translate(x, y); ctx.scale(-d * sc, sc); if (q.mode === 'fly') { ctx.translate(0, -15); ctx.rotate(-d * q.a * -1); ctx.translate(0, 15); }
    const wob = Math.sin(G.clock * 7 + q.i * 2) * 0.03, lean = hold ? (tr ? 0.5 : -(brace ? 0.5 : 0.16 + 0.3 * e) + wob) : 0, ry = (this.ropeY(st, x) - y) / sc, cs = Math.cos(-lean), sn = Math.sin(-lean), H2 = (a, b) => [a * cs - b * sn, a * sn + b * cs];
    YARD.critter(ctx, q.kind, { scarf, lean, mood: q.mode === 'fly' ? 'scared' : q.mode === 'in' ? 'dizzy' : q.mode === 'win' ? 'joy' : tr ? 'scared' : e > 0.25 || brace ? 'strain' : w ? 'scared' : 'happy', mud: st.place === 'fair' || st.place === 'storm' ? q.mud : 0, arms: hold ? [H2(13 - e * 3, ry), H2(20 - e * 4, ry)] : q.mode === 'win' || q.mode === 'fly' ? [[-19, -33 + Math.sin(G.clock * 14) * 3], [21, -33]] : [[-17, -10], [17, -9]] });
    ctx.restore();
  },
  crowd(st, V) {
    const F = TUG.floorY, live = G.match && G.match.phase === 'live', hit = st.beat.hitT, bob = live && hit < 0.22 ? Math.sin(hit / 0.22 * 3.14) * 5 : 0, lead = clamp(-st.ro / 90, -1, 1);
    for (const [x, y, kind, side, i] of TUGart.seats(st.place)) {
      if (TUG.mid + x < V.x - 40 || TUG.mid + x > V.x + V.w + 40) continue; const ch = st.fx.cheer[side], joy = ch > 0 || (live && (side ? -lead : lead) > 0.45), sad = live && (side ? -lead : lead) < -0.55, hop = ch > 0 ? Math.abs(Math.sin(ch * 8 + i)) * 12 : bob * (i % 2 ? 1 : 0.5) + (joy ? Math.abs(Math.sin(G.clock * 7 + i)) * 4 : 0);
      ctx.save(); ctx.translate(TUG.mid + x, F + y - hop); ctx.scale(0.72, 0.72); blitSprite(YARD.fan(kind, side, joy ? 'joy' : sad ? 'scared' : 'happy'), 0, 0); if (st.place === 'storm' && i % 3 === 0) blitSprite(artSprite('tugumb' + side + (i % 2), 70, 80, 35, 78, c => TUGart.umbrella(c, side ? ['#4f86e8', '#8fb6ff'] : ['#ff7a3c', '#ffc08a']), 1.6), 6, -10); ctx.restore();
    }
  },
  // the frog lands on the drum on every BOOM
  drummer(st) {
    const F = TUG.floorY, X = TUG.mid, b = st.beat, live = G.match && G.match.phase === 'live', hit = b.hitT, per = tugPer(st.K, b.next), sq = live && hit < 0.16 ? 1 - hit / 0.16 : 0, deep = st.place === 'falls', by = F - 8;
    if (deep) { ctx.save(); ctx.translate(X, by + 16); blitSprite(artSprite('tugpillar', 130, 230, 65, 4, TUGart.pillar, 1.6), 0, 0); ctx.restore(); } else { ctx.save(); ctx.translate(X, F + 12); blitSprite(artSprite('tugriser', 130, 40, 65, 24, c => { for (const x of [-46, -16, 16, 46]) Brush.beam(c, x, 14, x, -14, 7, '#7d5230', x + 60); Brush.boards(c, -58, -20, 116, 9, '#c98b4e', 6, { row: 9 }); c.fillStyle = 'rgba(255,240,205,0.6)'; c.fillRect(-58, -20, 116, 1.5); }, 1.6), 0, 0); ctx.restore(); }
    ctx.save(); ctx.translate(X, by); ctx.scale(1 + sq * 0.05, 1 - sq * 0.09); blitSprite(artSprite('tugdrum', 110, 70, 55, 60, TUGart.drum, 1.8), 0, 0); ctx.restore();
    let hop = 0, near = 9; if (live) { const to = b.next - st.t, u = clamp(1 - to / per, 0, 1); hop = to > 0 ? 4 * 52 * u * (1 - u) : 0; near = to; } else hop = Math.abs(Math.sin(G.clock * 3)) * 5;
    const s = live ? (hop > 6 ? 1.06 : 1 - sq * 0.28) : 1; ctx.save(); ctx.translate(X - 2, by - 46 + sq * 3 - hop); ctx.scale(1.12 * (2 - s), 1.12 * s); YARD.critter(ctx, 'frog', { mood: sq > 0 || st.fx.cheer[0] + st.fx.cheer[1] > 0 ? 'joy' : 'happy', arms: hop > 14 ? [[-20, -28], [22, -29]] : [[-17, -10], [18, -10]], scarf: '#ffd34a' }); ctx.restore();
    if (live && hit < 0.3) { const a = 1 - hit / 0.3; ctx.strokeStyle = `rgba(255,240,200,${0.75 * a})`; ctx.lineWidth = 4 * a + 0.5; ctx.beginPath(); ctx.ellipse(X, by - 44, 40 + hit * 190, 9 + hit * 44, 0, 0, 6.3); ctx.stroke(); ctx.globalAlpha = a; bigText('BOOM', X, by - 14, 22, '#fff1c9'); ctx.globalAlpha = 1; } void near;
  },
  pit(st, front) {
    const F = TUG.floorY, m = st.mud, X = TUG.mid, t = reduceMotion ? 0 : G.clock, place = st.place;
    if (place === 'falls') { if (!front) return; const y = F + 144; const w = m + 10; ctx.save(); ctx.beginPath(); ctx.rect(X - w, y - 30, w * 2, 120); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + 70); g.addColorStop(0, '#ff9f86'); g.addColorStop(0.3, '#9a5f9a'); g.addColorStop(1, '#3a2c66'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - w, y + 80); for (let x = X - w; x <= X + w; x += 6) ctx.lineTo(x, y + Math.sin(x * 0.07 + t * 4) * 2.4); ctx.lineTo(X + w, y + 80); ctx.fill(); ctx.fillStyle = 'rgba(255,245,235,0.6)'; for (let i = 0; i < 12; i++) { circle(X - w + (i + 0.5) / 12 * 2 * w + Math.sin(t * 2 + i) * 6, y + 2 + Math.sin(t * 3 + i * 2) * 2, 10 + i % 3 * 4); ctx.fill(); } ctx.restore(); return; }
    const L = { fair: ['#a8713e', '#6b4322', '#3d2210', 'rgba(255,226,180,0.5)'], storm: ['#8a6a48', '#54402c', '#2a1e16', 'rgba(214,226,240,0.5)'], orchard: ['#8fd3e2', '#3f93ad', '#1f5570', 'rgba(255,240,200,0.8)'], snow: ['#5fb4dc', '#2a6fa8', '#133c6e', 'rgba(240,252,255,0.85)'] }[place], rx = m + 6, dep = 40, top = F + (front ? 3 : -1), wave = place === 'snow' ? 0.8 : place === 'orchard' ? 1.6 : 0.9;
    const surf = x => top + Math.sin(x * 0.09 + t * 1.8) * wave, path = () => { ctx.beginPath(); ctx.moveTo(X - rx, top); for (let x = X - rx + 6; x < X + rx - 3; x += 7) ctx.lineTo(x, surf(x)); ctx.lineTo(X + rx, top); ctx.bezierCurveTo(X + rx - 5, top + dep * 0.9, X + rx * 0.7, top + dep, X + rx * 0.45, top + dep); ctx.lineTo(X - rx * 0.45, top + dep); ctx.bezierCurveTo(X - rx * 0.7, top + dep, X - rx + 5, top + dep * 0.9, X - rx, top); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, top, 0, top + dep); g.addColorStop(0, L[0]); g.addColorStop(0.35, L[1]); g.addColorStop(1, L[2]);
    if (!front) { ctx.fillStyle = 'rgba(20,12,24,0.35)'; ctx.save(); ctx.translate(0, 3); path(); ctx.fill(); ctx.restore(); ctx.fillStyle = g; path(); ctx.fill(); return; }
    ctx.save(); path(); ctx.clip(); ctx.globalAlpha = 0.93; ctx.fillStyle = g; ctx.fillRect(X - rx, top - 4, rx * 2, dep + 8); ctx.globalAlpha = 1; ctx.fillStyle = L[3]; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = X - rx + u * 2 * rx + Math.sin(t * 0.7 + i * 2) * 8; ctx.beginPath(); ctx.ellipse(x, top + 4 + (i % 3) * 3.4, 7 + i % 4 * 5, 1.3, 0, 0, 6.3); ctx.fill(); }
    if (place === 'fair' || place === 'storm') for (let i = 0; i < 7; i++) { const cyc = t / 1.1 + i * 0.37, n = Math.floor(cyc), fr = cyc - n, hh = hash(n, i * 31 + 7), bx = X + ((hh % 1000) / 500 - 1) * (m - 12); ctx.fillStyle = L[1]; circle(bx, top + 2 - fr * 1.5, 1.5 + 4 * fr); ctx.fill(); ctx.strokeStyle = L[3]; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(bx, top + 2 - fr * 1.5, 1.2 + 3.6 * fr, 3.6, 5.4); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = L[3]; ctx.lineWidth = 1.8; ctx.beginPath(); for (let x = X - rx + 4; x < X + rx - 3; x += 7) ctx.lineTo(x, surf(x)); ctx.stroke();
    if (place === 'orchard') for (const [u, s, ph] of [[-0.62, 1, 0], [0.55, -1, 2], [0.78, -1, 3]]) { ctx.save(); ctx.translate(X + u * m + Math.sin(t * 0.5 + ph) * 8, top + 4 + Math.sin(t * 2 + ph)); ctx.scale(s * 0.5, 0.5); YARD.critter(ctx, 'duck', {}); ctx.restore(); }
    if (place === 'snow') for (let i = 0; i < 5; i++) { const x = X + ((i + 0.5) / 5 * 2 - 1) * m * 0.88 + Math.sin(t * 0.6 + i) * 5; if (Math.abs(x - X) < 50) continue; ctx.save(); ctx.translate(x, top + 1 + Math.sin(t * 1.6 + i) * 1.4); ctx.rotate(Math.sin(t + i) * 0.06); ctx.fillStyle = '#9fd0ee'; ctx.fillRect(-13, 0, 26, 9); ctx.fillStyle = '#f4fbff'; ctx.fillRect(-14, -3, 28, 5); ctx.restore(); }
  },
  rope(st) {
    const F = TUG.floorY, f = st.fx, a = tugHand(st, 0), b = tugHand(st, 1), pts = [], tail = [[], []]; for (let i = 0; i <= 44; i++) { const x = a + (b - a) * i / 44; pts.push([x, st.hold[0] || st.hold[1] || !st.end ? this.ropeY(st, x) : F - 3 + Math.sin(i * 0.9) * 1.6]); }
    const loose = st.end && st.end.loser >= 0;
    for (const k of [0, 1]) { const d = k ? 1 : -1, x0 = k ? b : a, crew = st.crew[k][0].mode === 'pull' || (st.crew[k][0].mode === 'win'); if (loose && st.end.loser === k) { for (let i = 0; i < 14; i++) tail[k].push([x0 + d * i * 13, F - 3]); continue; } const n = 16; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + d * u * 168; tail[k].push([x, crew && !(loose) ? F - 13 + (st.brace[k] ? 2 : 0) + Math.max(0, u - 0.86) * 70 : F - 3 + Math.sin(i) * 1.5]); } }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const all = [tail[0].slice().reverse(), pts, tail[1]], run = () => { ctx.beginPath(); let first = true; for (const l of all) for (const q of l) { if (first) ctx.moveTo(q[0], Math.min(q[1], F - 3)); else ctx.lineTo(q[0], Math.min(q[1], F - 3)); first = false; } };
    ctx.strokeStyle = 'rgba(20,14,34,0.2)'; ctx.lineWidth = 4; ctx.save(); ctx.translate(0, 9); run(); ctx.stroke(); ctx.restore(); ctx.strokeStyle = '#4c2f20'; ctx.lineWidth = 8; run(); ctx.stroke(); ctx.strokeStyle = '#d8a865'; ctx.lineWidth = 5.4; run(); ctx.stroke(); ctx.strokeStyle = 'rgba(110,66,34,0.65)'; ctx.lineWidth = 5; ctx.setLineDash([1.6, 5]); ctx.lineDashOffset = st.ro; run(); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,240,200,0.7)'; ctx.lineWidth = 1.2; ctx.save(); ctx.translate(0, -1.7); run(); ctx.stroke(); ctx.restore();
    for (const k of [0, 1]) if (!st.hold[k] && !st.end) { const x = (k ? b + 7 : a - 7); ctx.strokeStyle = '#4c2f20'; ctx.lineWidth = 6; circle(x, F - 13, 7); ctx.stroke(); ctx.strokeStyle = '#d8a865'; ctx.lineWidth = 3.4; circle(x, F - 13, 7); ctx.stroke(); }
    // the ribbon in the middle
    const rx = TUG.mid + st.ro, ry = st.end ? F - 6 : this.ropeY(st, rx); ctx.save(); ctx.translate(rx, ry); ctx.rotate(clamp(f.swing, -0.9, 0.9)); ctx.scale(1.35, 1.35); blitSprite(artSprite('tugbow', 40, 44, 20, 14, c => { for (const s of [-1, 1]) { c.fillStyle = '#8c1f1a'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 5, 11, s * 8, 21); c.lineTo(s * 3.4, 18); c.lineTo(0, 22); c.fill(); c.fillStyle = '#e8443a'; c.beginPath(); c.moveTo(0, 1); c.quadraticCurveTo(s * 4, 11, s * 6.6, 18.6); c.lineTo(s * 3.2, 16); c.lineTo(s * 0.6, 19); c.fill(); c.fillStyle = '#8c1f1a'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 6, -11, s * 16, -10, s * 14, 0); c.bezierCurveTo(s * 15, 9, s * 6, 8, 0, 0); c.fill(); c.fillStyle = '#ff6a58'; c.beginPath(); c.moveTo(s * 1, 0); c.bezierCurveTo(s * 6, -8.6, s * 14, -8, s * 12.4, 0); c.bezierCurveTo(s * 13, 7, s * 6, 6, s * 1, 0); c.fill(); c.fillStyle = '#c4332b'; c.beginPath(); c.ellipse(s * 8, 0, 3, 2, 0, 0, 6.3); c.fill(); } c.fillStyle = '#8c1f1a'; circleOn(c, 0, 0, 4.6); c.fill(); c.fillStyle = '#ff8a74'; circleOn(c, 0, -0.4, 3.2); c.fill(); }, 1.8), 0, 0); ctx.restore();
  },
  drawTop() {
    const st = G.mst; if (!st.beat) return; const K = st.K, b = st.beat, F = TUG.floorY, live = G.match.phase === 'live', big = hudBig(), rs = big ? 1.4 : 1, ms = big ? 1.3 : 1;
    this.pit(st, true);
    for (const p of G.players) {
      const k = p.id, px = p.x + p.w / 2; if (!p.alive) continue; const ra = st.fx.reach[k];
      if (!st.hold[k] && live) { const lx = tugHand(st, k) + (k ? 7 : -7); HUD.point(lx, F - 34, { col: PCOL[k], id: k }); if (Math.abs(lx - px) < 34) HUD.prompt(k, 'act', 'Grab on'); if (ra < 0.4) { ctx.strokeStyle = PCOL[k]; ctx.globalAlpha = 1 - ra / 0.4; ctx.lineWidth = 3 * ms; circle(lx, F - 13, 8 + 16 * (ra / 0.4)); ctx.stroke(); ctx.globalAlpha = 1; } }
      const dug = this.digging(k); if (st.tickle[k] > 0) this.drawGiggle(p); if (st.muddy === k && st.floor.y < F + 40) this.drawMuddy(p, st.place);
      if (st.hold[k]) {
        const hx = tugHand(st, k), hy = F - 13;
        if (live && st.tickle[k] <= 0 && st.trip[k] <= 0 && !st.brace[k]) { // the ring that closes on the hands on the BOOM
          const dtb = b.next - st.t; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = big ? 2.5 : 1.8; circle(hx, hy, 10 * rs); ctx.stroke();
          if (dtb < 0.6 && dtb > -b.wL && st.used[k] !== b.id && !this.denied(k)) { ctx.strokeStyle = 'rgba(20,14,34,0.35)'; ctx.lineWidth = big ? 8 : 6; circle(hx, hy, (10 + 27 * clamp(dtb / 0.6, 0, 1)) * rs); ctx.stroke(); ctx.strokeStyle = st.drum[k] > 0 ? '#ff6b6b' : dug ? C.gold : dtb <= b.wE ? PCOL[k] : 'rgba(255,255,255,0.85)'; ctx.lineWidth = big ? 5 : 3.6; circle(hx, hy, (10 + 27 * clamp(dtb / 0.6, 0, 1)) * rs); ctx.stroke(); }
          if (b.hitT < 0.12) { ctx.strokeStyle = `rgba(255,255,255,${1 - b.hitT / 0.12})`; ctx.lineWidth = 4; circle(hx, hy, 10 * rs); ctx.stroke(); }
        }
        if (st.brace[k]) { const d = k ? 1 : -1; if (!reduceMotion && Math.random() < 0.35) FX.dust(px - d * 6, F, -d, 1); for (const s of [0, 1]) { ctx.fillStyle = 'rgba(60,34,24,0.8)'; ctx.beginPath(); ctx.ellipse(px - d * (9 + s * 8), F - 1, 6, 2.6, 0, 0, 6.3); ctx.fill(); } }
        if (st.brace[k] || st.grit[k] < 0.98) HUD.meter(px, p.y - 16, 34, st.grit[k], st.spent[k] ? '#c9c3df' : PCOL[k]);
        // a whip is coming: heels in!
        if (st.whip && st.whip.k !== k && !st.brace[k]) HUD.prompt(k, 'down', 'Dig in!'); else if (live && G.match.round === 1 && !st.hello && st.stats.perfect[k] < 2 && st.t < 9 && st.fx.pull[k] < 0.1) HUD.prompt(k, 'act', 'on the BOOM');
        if (st.run[k] > 0 && live && !st.whip) for (let i = 0; i < K.whipEvery; i++) { const on = i < st.run[k] % K.whipEvery || (st.run[k] % K.whipEvery === 0 && st.run[k] > 0), x = px + (i - 1) * 11, y = p.y - 27; ctx.fillStyle = 'rgba(20,14,34,0.6)'; circle(x, y, 5.2); ctx.fill(); ctx.fillStyle = on ? '#ffd34a' : 'rgba(255,255,255,0.25)'; circle(x, y, 3.6); ctx.fill(); }
      }
      if (st.spin[k] > 0) { ctx.strokeStyle = 'rgba(123,227,123,0.85)'; ctx.lineWidth = 2.4; circle(px, p.y + p.h / 2, 23 + Math.sin(G.clock * 12) * 2); ctx.stroke(); Lumen.lamp(px, p.y + 10, 70, '#8cff8c', 0.5); HUD.meter(px, p.y - 40, 30, st.spin[k] / K.spinT, '#7be37b'); }
      if (st.drum[k] > 0) for (let i = 0; i < st.drum[k]; i++) { ctx.save(); ctx.translate(px + (i - (st.drum[k] - 1) / 2) * 16, p.y - 46); ctx.scale(0.17, 0.17); blitSprite(artSprite('tugdrum', 110, 70, 55, 60, TUGart.drum, 1.8), 0, 0); ctx.restore(); }
    }
    const fe = st.fx.feather; if (fe && live) { const q = G.players[1 - fe.from]; if (st.tickle[q.id] > 0 && q.alive) { const tx = q.x + q.w / 2 + (q.id === 0 ? 12 : -12), ty = q.y + q.h * 0.62, a = clamp(fe.t / 0.3, 0, 1); this.drawFeather(fe.x0 + (tx - fe.x0) * a, fe.y0 + (ty - fe.y0) * a - Math.sin(a * Math.PI) * 40, a < 1 ? 0.3 : Math.sin(G.clock * 22) * 0.6, 1.3); } }
    if (st.crate) this.drawCrate(st, st.crate);
    this.weather(st);
    const ps = big ? 1.25 : 1; for (const q of st.pops) { const a = 1 - q.t / q.life, s = 1 + 0.5 * Math.max(0, 1 - q.t / 0.14); ctx.globalAlpha = clamp(a * 3, 0, 1); bigText(q.str, q.x, q.y - q.rise * (q.t / q.life), q.size * ps * s, q.col); } ctx.globalAlpha = 1;
  },
  weather(st) {
    const V = Cam.view(), t = reduceMotion ? 3 : G.clock, wrap = (v, w) => ((v % w) + w) % w; ctx.save();
    if (st.place === 'storm') { ctx.strokeStyle = 'rgba(205,222,245,0.5)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < 110; i++) { const h = hash(i, 9), sp = 620 + h % 260, x = V.x + wrap(h % 1400 - t * 150 - V.x * 0.2, V.w + 60) - 30, y = V.y + wrap((h >> 4) % 900 + t * sp, V.h + 40) - 20; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 20); } ctx.stroke(); ctx.strokeStyle = 'rgba(225,235,250,0.6)'; for (let i = 0; i < 16; i++) { const u = wrap(t * 2.6 + i * 0.37, 1), h = hash(Math.floor(t * 2.6 + i * 0.37), i), x = V.x + h % Math.ceil(V.w); ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.ellipse(x, TUG.floorY + 1, 2 + u * 7, 0.8 + u * 1.6, 0, 0, 6.3); ctx.stroke(); } }
    else if (st.place === 'snow') { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 80; i++) { const h = hash(i, 11), sp = 26 + h % 40, x = V.x + wrap(h % 1400 + Math.sin(t * 0.8 + i) * 22 - t * 14, V.w + 20) - 10, y = V.y + wrap((h >> 4) % 900 + t * sp, V.h + 20) - 10; ctx.globalAlpha = 0.45 + (h % 5) * 0.1; circle(x, y, 1.1 + (h % 4) * 0.6); ctx.fill(); } }
    else if (st.place === 'orchard') { const cols = ['#e2822f', '#d2532f', '#e5ad38']; for (let i = 0; i < 26; i++) { const h = hash(i, 13), sp = 34 + h % 34, x = V.x + wrap(h % 1400 + Math.sin(t * 0.9 + i) * 36 - t * 22, V.w + 30) - 15, y = V.y + wrap((h >> 4) % 900 + t * sp, V.h + 30) - 15; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 2.2 + i))); ctx.fillStyle = cols[i % 3]; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, -5, 5.5, 0); ctx.quadraticCurveTo(0, 5, -5, 0); ctx.fill(); ctx.restore(); } }
    else if (st.place === 'falls') { ctx.fillStyle = 'rgba(255,236,222,0.13)'; for (let i = 0; i < 9; i++) { const u = wrap(t * 0.12 + i / 9, 1), x = TUG.mid + (i - 4) * 38 + Math.sin(t * 0.5 + i) * 20; circle(x, TUG.floorY + 130 - u * 210, 30 + u * 40); ctx.fill(); } }
    ctx.restore(); if (st.place === 'snow' || st.place === 'falls') for (const x of [-500, -300, 300, 500]) Lumen.lamp(TUG.mid + x, TUG.floorY - 112, 130, '#ffb765', 0.8);
  },
  drawFeather(x, y, rot, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#6b6488'; ctx.beginPath(); ctx.moveTo(-10.4, 5); ctx.quadraticCurveTo(-5, -9.4, 10.4, -6); ctx.quadraticCurveTo(3, 5.4, -10.4, 5); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-9, 4); ctx.quadraticCurveTo(-4, -8, 9, -5); ctx.quadraticCurveTo(2, 4, -9, 4); ctx.fill(); ctx.fillStyle = '#ffd1e0'; ctx.beginPath(); ctx.moveTo(-7, 3.4); ctx.quadraticCurveTo(0, 1, 8, -4.6); ctx.quadraticCurveTo(2, 3.6, -7, 3.4); ctx.fill(); ctx.strokeStyle = '#a79fc4'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-12, 6.4); ctx.quadraticCurveTo(-2, -1, 8, -4); ctx.stroke(); ctx.restore();
  },
  drawCrate(st, c) {
    const F = TUG.floorY; let bob = 0, alpha = c.landed ? 1 : clamp(c.t / 0.35, 0, 1); if (c.landed && c.inMud) bob = Math.sin(c.lt * 6) * 1.5 + Math.min(8, c.lt * 3); if (c.landed && c.lt > st.K.crateFloat - 1) alpha = Math.sin(c.lt * 24) > 0 ? 1 : 0.35;
    const x = c.x, y = c.y + bob, key = 'tugbox' + c.type; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y + 12);
    if (!c.landed) { ctx.save(); ctx.rotate(Math.cos(st.K.swayW * c.t + c.ph) * 0.12); blitSprite(artSprite('tugchute', 80, 90, 40, 84, k => { k.strokeStyle = '#f4ead8'; k.lineWidth = 1.3; for (const s of [-1, -0.4, 0.4, 1]) { k.beginPath(); k.moveTo(s * 11, -26); k.lineTo(s * 27, -52); k.stroke(); } const cols = ['#e2574c', '#fff3dc', '#4f9be8', '#fff3dc', '#ffd34a']; for (let i = 0; i < 5; i++) { k.fillStyle = cols[i]; const a = -30 + i * 12, b2 = a + 12; k.beginPath(); k.moveTo(a, -52); k.quadraticCurveTo(a * 0.96, -78, 0, -80); k.quadraticCurveTo(b2 * 0.96, -78, b2, -52); k.quadraticCurveTo((a + b2) / 2, -57, a, -52); k.fill(); } const g = k.createLinearGradient(-30, 0, 30, 0); g.addColorStop(0, 'rgba(40,20,60,0.35)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.4)'); k.fillStyle = g; k.beginPath(); k.moveTo(-30, -52); k.quadraticCurveTo(-28, -78, 0, -80); k.quadraticCurveTo(28, -78, 30, -52); k.fill(); }, 1.6), 0, 0); ctx.restore(); }
    if (c.landed && c.inMud) { ctx.beginPath(); ctx.rect(-24, -50, 48, F + 3 - (y + 12) + 50); ctx.clip(); }
    blitSprite(artSprite(key, 40, 40, 20, 34, k => { Brush.crate(k, 0, 0, 29); k.fillStyle = 'rgba(40,20,10,0.35)'; circleOn(k, 0.6, -13.8, 11); k.fill(); k.fillStyle = { spinach: '#d8f7c8', feather: '#ffe3ee', drum: '#ffe9c0' }[c.type]; circleOn(k, 0, -14.5, 10.4); k.fill(); k.save(); k.translate(0, -14.5); if (c.type === 'spinach') { k.fillStyle = '#1f6e2a'; rrOn(k, -5.6, -4, 11.2, 11, 2.4); k.fill(); k.fillStyle = '#3fae4a'; rrOn(k, -4.6, -3, 9.2, 9, 1.8); k.fill(); k.fillStyle = '#d8f7c8'; k.fillRect(-4.6, 0, 9.2, 3); k.fillStyle = '#5fd36a'; for (const s of [-1, 1]) { k.beginPath(); k.ellipse(s * 3, -6, 4.4, 2.2, s * -0.6, 0, 6.3); k.fill(); } } else if (c.type === 'drum') { k.scale(0.2, 0.2); k.translate(0, 26); TUGart.drum(k); } else { k.rotate(-0.3); k.fillStyle = '#8f7fb0'; k.beginPath(); k.moveTo(-8, 5); k.quadraticCurveTo(-4, -8, 8.6, -5.4); k.quadraticCurveTo(2, 4.6, -8, 5); k.fill(); k.fillStyle = '#ffffff'; k.beginPath(); k.moveTo(-7, 4); k.quadraticCurveTo(-3, -7, 7.4, -4.6); k.quadraticCurveTo(1.6, 3.6, -7, 4); k.fill(); } k.restore(); }, 1.8), 0, 0);
    ctx.restore(); ctx.globalAlpha = 1; if (!c.landed) Lumen.lamp(x, y, 60, '#fff0b0', 0.35);
  },
  // a tickled player giggles: happy closed eyes and an open mouth (drawn over the engine's face)
  drawGiggle(p) {
    const h = p.h * p.sy, j = reduceMotion ? 0 : Math.sin(G.clock * 70), look = p.face * 2.5, ey = -h * 0.6 - 4; ctx.save(); ctx.translate(p.x + p.w / 2 + j, p.y + p.h); ctx.rotate(p.tilt || 0); ctx.fillStyle = PCOL[p.id]; for (const ex of [-5, 5]) { ctx.beginPath(); ctx.ellipse(ex + look, ey, 5, 5.8, 0, 0, 6.3); ctx.fill(); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (const ex of [-5, 5]) { ctx.beginPath(); ctx.arc(ex + look, ey + 1.5, 3, 3.6, 5.8); ctx.stroke(); } ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(look * 0.6, ey + 8, 3.6, 3, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.ellipse(look * 0.6, ey + 9.4, 2.2, 1.3, 0, 0, 6.3); ctx.fill(); ctx.restore();
  },
  // the loser after the splash: soaked or muddy to the chest
  drawMuddy(p, place) {
    const w = p.w * p.sx, h = p.h * p.sy, mud = place === 'fair' || place === 'storm'; ctx.save(); ctx.translate(p.x + p.w / 2, p.y + p.h - 4); if (mud) { ctx.save(); heroBodyPath(w + 1, h + 1); ctx.clip(); ctx.fillStyle = 'rgba(96,60,30,0.9)'; ctx.beginPath(); ctx.moveTo(-w, 4); for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(-w * 0.6 + w * 1.2 * (i - 0.5) / 8, -h * 0.62 + (i % 2 ? 6 : -3), -w * 0.6 + w * 1.2 * i / 8, -h * 0.62 + (i % 2 ? 3 : 0)); ctx.lineTo(w, 4); ctx.fill(); ctx.restore(); ctx.fillStyle = 'rgba(96,60,30,0.9)'; ctx.beginPath(); ctx.ellipse(-3, -h - 2, 9, 4, -0.2, 0, 6.3); ctx.fill(); circle(6, -h * 0.8, 2); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(190,232,255,0.9)'; for (let i = 0; i < 5; i++) { const u = (G.clock * 1.3 + i * 0.21) % 1; circle(-9 + i * 4.6, -h + u * h, 1.7 * (1 - u * 0.5)); ctx.fill(); } } ctx.restore();
  },

  // ---------------------------------------------------------------- HUD ----
  hud() { const st = G.mst, m = G.match; if (st.beat && m && m.phase === 'live') this.track(st, true); },
  roundLines() { return TUG_CARDS[G.mst.twist] || null; },
  // the beat: your notes slide in from your side and meet the drum on the BOOM
  track(st, live) {
    const K = st.K, b = st.beat, t = st.t, s = hudBig() ? 1.35 : 1, cx = W / 2, y = 108 * s, LT = 1.75, half = 176 * s, v = half / LT, dr = 17 * s, pulse = live && b.hitT < 0.16 ? 1 - b.hitT / 0.16 : 0;
    ctx.fillStyle = 'rgba(18,16,26,0.7)'; rr(cx - half - 14 * s, y - 15 * s, 2 * half + 28 * s, 30 * s, 15 * s); ctx.fill(); for (const k of [0, 1]) { const g = ctx.createLinearGradient(cx, 0, cx + (k ? 1 : -1) * half, 0); g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0.04)'); ctx.fillStyle = g; rr(k ? cx : cx - half, y - 2 * s, half, 4 * s, 2 * s); ctx.fill(); }
    ctx.save(); ctx.translate(cx, y); ctx.scale(1 + pulse * 0.22, 1 + pulse * 0.22); ctx.fillStyle = '#4c1f22'; circle(0, 0, dr + 3 * s); ctx.fill(); ctx.fillStyle = '#d24b4b'; circle(0, 0, dr + 1 * s); ctx.fill(); ctx.fillStyle = pulse > 0.2 ? '#ffffff' : '#ffe9c4'; circle(0, 0, dr - 3 * s); ctx.fill(); ctx.scale(0.5 * s, 0.5 * s); ctx.translate(-2, 17); YARD.critter(ctx, 'frog', { mood: pulse > 0 ? 'joy' : 'happy' }); ctx.restore();
    if (!live) return; let tb = b.next, id = b.id;
    for (let j = 0; j < 8 && tb - t < LT; j++) {
      const off = (tb - t) * v; for (const k of [0, 1]) {
        if (j === 0 && st.used[k] === id) continue; const x = cx + (k === 0 ? -1 : 1) * off, held = st.hold[k] && st.tickle[k] <= 0 && !st.brace[k], mine = st.drum[k] > 0 && st.hold[k] && j < st.drum[k], theirs = st.drum[1 - k] > 0 && st.hold[1 - k] && j < st.drum[1 - k] && !mine, fade = off < 0 ? clamp(1 + off / (b.wL * v), 0, 1) : 1;
        ctx.globalAlpha = (held ? 1 : 0.35) * fade * clamp((LT - (tb - t)) * 6, 0, 1); ctx.fillStyle = 'rgba(18,16,26,0.8)'; circle(x, y, (mine ? 13 : 10.6) * s); ctx.fill(); ctx.fillStyle = theirs ? '#8a8698' : mine ? '#ffd34a' : PCOL[k]; circle(x, y, (mine ? 11.4 : 9) * s); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; circle(x - 2.6 * s, y - 3 * s, 2.8 * s); ctx.fill();
        if (theirs) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 4 * s); ctx.lineTo(x + 4 * s, y + 4 * s); ctx.moveTo(x + 4 * s, y - 4 * s); ctx.lineTo(x - 4 * s, y + 4 * s); ctx.stroke(); } ctx.globalAlpha = 1;
      } tb += tugPer(K, tb); id++;
    }
    const GR = { P: C.gold, D: '#ff6b6b', G: '#ffffff', E: '#c9c3df', L: '#c9c3df', X: '#c9c3df' }; for (const k of [0, 1]) { const h = st.hitFx[k]; if (!h || t - h.t > 0.45) continue; const a = 1 - (t - h.t) / 0.45; ctx.globalAlpha = a; ctx.strokeStyle = GR[h.g] || '#fff'; ctx.lineWidth = 3.4 * s; circle(cx + (k === 0 ? -1 : 1) * (dr + 14 * s), y, (9 + 14 * (1 - a)) * s); ctx.stroke(); ctx.globalAlpha = 1; }
  },
};
// Tug of War sounds (prefix tug; pitch 1 Pip / 0.84 Bo for player sounds)
Sfx.extra.tugDrum = function () { this.tone(110, 0.14, 'sine', 0.045, 55); this.tone(220, 0.05, 'triangle', 0.025, 140); };   // every BOOM: the metronome (lead exception: 0.045)
Sfx.extra.tugFaster = function () { [523, 659, 784].forEach((f, i) => this.tone(f, 0.06, 'triangle', 0.035, null, i * 0.06)); };   // the beat steps up
Sfx.extra.tugTock = function () { this.tone(760, 0.03, 'square', 0.015); };                                              // half-way between beats
Sfx.extra.tugPerfect = function (p) { this.tone(880 * p, 0.08, 'triangle', 0.06); this.tone(1320 * p, 0.1, 'triangle', 0.05, null, 0.04); };
Sfx.extra.tugGood = function (p) { this.tone(660 * p, 0.08, 'triangle', 0.05); };
Sfx.extra.tugEarly = function (p) { this.tone(220 * p, 0.09, 'sawtooth', 0.03, 150 * p); };                                 // "Too early!" / "Late!" (at most 1 per 2 s per player)
Sfx.extra.tugTug = function (p) { this.tone(330 * p, 0.035, 'square', 0.02, 260 * p); };                                  // every tug (repeating: quiet)
Sfx.extra.tugLetGo = function (p) { this.tone(500 * p, 0.08, 'triangle', 0.04, 300 * p); };
Sfx.extra.tugGrab = function (p) { this.tone(300 * p, 0.06, 'triangle', 0.05, 520 * p); };
Sfx.extra.tugReach = function (p) { this.tone(300 * p, 0.06, 'triangle', 0.03, 520 * p); };                               // pull out of reach of the rope end (a soft grab)
Sfx.extra.tugCrate = function () { this.tone(1200, 0.12, 'sine', 0.035, 700); this.tone(900, 0.1, 'sine', 0.03, 600, 0.08); };
Sfx.extra.tugPlop = function () { this.tone(180, 0.12, 'sine', 0.05, 90); };
Sfx.extra.tugGet = function (p) { [660, 880, 1100].forEach((f, i) => this.tone(f * p, 0.07, 'triangle', 0.05, null, i * 0.05)); };
Sfx.extra.tugSpinach = function (p) { this.tone(260 * p, 0.25, 'square', 0.04, 520 * p); };
Sfx.extra.tugTickle = function (p) { for (let i = 0; i < 6; i++) this.tone((i % 2 ? 900 : 1200) * p, 0.05, 'triangle', 0.035, null, i * 0.07); };   // pitch of the TICKLED player
Sfx.extra.tugBigDrum = function (p) { this.tone(90, 0.2, 'sine', 0.08, 45); this.tone(700 * p, 0.08, 'square', 0.04, 350 * p); };
Sfx.extra.tugDig = function (p) { this.tone(392 * p, 0.08, 'triangle', 0.05); this.tone(523 * p, 0.12, 'triangle', 0.05, null, 0.07); };
Sfx.extra.tugSpread = function () { this.tone(140, 0.4, 'sawtooth', 0.03, 90); };
Sfx.extra.tugWhoosh = function () { this.tone(900, 0.25, 'sawtooth', 0.025, 200); };
Sfx.extra.tugSplash = function () { this.tone(220, 0.3, 'sawtooth', 0.06, 60); this.tone(120, 0.35, 'triangle', 0.08, 50, 0.03); };

(() => {
  const F = 17, rows = []; for (let y = 0; y < 24; y++) rows.push((y < F ? '.' : '%').repeat(48));
  const put = (x, y, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); }; put(18, F - 1, '1'); put(29, F - 1, '2');
  Object.assign(LEVELS.find(l => l.name === 'Tug of War'), {
    map: rows, big: true, ownArt: '%', signs: [], recordName: 'Tug of War 2', match: { bestOf: 5, roundTime: 45 },
    cam: { zoom: 1.5, min: 1.1, look: 0, pad: [116, 60], y: 0.7, leash: false },
    legend: { pip: '<kbd>S</kbd> dig in <kbd>W</kbd> let go', bo: '<kbd>↓</kbd> dig in <kbd>↑</kbd> let go', pad: 'down digs in, <span data-glyph="a"></span> lets go,' },
    tip: 'Pull as the frog lands on the drum. Three Perfects in a row crack the whip!',
    howTo: ['Hold down to dig your heels in when a whip comes.', 'Jump to let go and catch a crate. Pull at your rope end to grab it again.'],
  });
})();
Sfx.extra.tugWhip = function (p) { this.tone(300 * p, 0.3, 'sawtooth', 0.04, 1500 * p); this.noise(0.12, { f: 3200, to: 900, vol: 0.07 }); };
Sfx.extra.tugHeld = function (p) { this.tone(150 * p, 0.16, 'square', 0.05, 90 * p); this.tone(620 * p, 0.12, 'triangle', 0.06, 930 * p, 0.05); };
Sfx.extra.tugCrumble = function () { this.noise(0.4, { f: 420, to: 90, vol: 0.14 }); };
Sfx.extra.tugWet = function () { this.noise(0.4, { f: 1800, to: 300, vol: 0.14 }); this.tone(240, 0.25, 'sine', 0.06, 70); };
