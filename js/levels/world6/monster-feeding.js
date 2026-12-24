/* Pip & Bo - 6-1 Monster Feeding (rebuilt Dec 2026): a kitchen on wheels rolls from monster to monster, and each one is hungrier.
   Whoever stands on the wagon cooks: hold the action, let go, and the food flies (never far enough, so somebody has to fetch it).
   Whoever stands on the ground has a tray: catch the food, stack it high, carry it to the mouth and toss the lot in.
   1 The garden gate   Munch eats anything. Crows sit down on the food: run at them
   2 The lily pond     Slurp is picky (three crates), swims about, and the lily pads sink under your feet
   3 The cold pass     Cinder's fire has gone out. Hot stew brings it back, with hiccups: fire on the road, fire on the wagon
   4 The mountain      Grum is the mountain. A burger and a cake, layer by layer onto a catapult; both jump on the plate. Then the
                       food is gone, and he is STILL hungry ...
   Between the stops the wagon rides, with cookies to jump for. The looks are in monster-art.js, the scenes in monster-scenes.js. */
'use strict';

const FEED = {
  g: 900, ang: 52 * Math.PI / 180, charge: 0.9, reload: 0.4, r: 11, cap: 5, reach: 175, deck: 92, w: 264,
  grump: { start: 22, bite: 15, bad: 6, after: 40 },
  spoon: 8040, plate: 8300, arm: 130, face: [8670, 520],
};
// a stop: where the wagon stands (its left edge), the road there, how far left and right the heroes can go, how far a throw lands past the wagon
const FEED_STOPS = [
  { mon: 'munch', x: 150, y: 720, x0: 40, x1: 1100, range: [110, 300], need: 9, rise: 2.7, foods: ['apple', 'cake', 'fish', 'pie'] },
  { mon: 'slurp', x: 2430, y: 750, x0: 2400, x1: 3700, range: [100, 300], need: 9, rise: 2.6, bins: ['apple', 'cake', 'fish'], spots: [3140, 3400, 3640] },
  { mon: 'cinder', x: 5160, y: 510, x0: 5130, x1: 6060, range: [110, 300], need: 10, rise: 2.8, foods: ['stew'] },
  { mon: 'grum', x: 7440, y: 660, x0: 7400, x1: 8390, range: [70, 250], need: 3, rise: 1.7, foods: [] },
];
const FEED_DISHES = [{ name: 'burger', up: ['bun', 'patty', 'cheese', 'tomato', 'lid'] }, { name: 'cake', up: ['sponge', 'cream', 'sponge2', 'berries', 'candle'] }];
const FEED_PADS = [[2822, 92], [2945, 104], [3070, 84], [3195, 84], [3318, 92], [3445, 84], [3570, 92]];   // middle, width
// the bumps of the three rides: x of the wagon's middle, how high it hops, how long the hop is. They throw the heroes up
const FEED_BUMPS = [[1240, 34, 190], [1640, 40, 210], [2060, 40, 210], [2900, 46, 200], [3150, 46, 200], [3400, 46, 200], [4080, 34, 200], [4640, 34, 200], [6480, 34, 220], [6765, 96, 420]];

const feedMix = (a, b, u) => a + (b - a) * u, feedSS = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, feedCx = p => p.x + p.w / 2, feedFt = p => p.y + p.h;
// the road's height, from the garden to the mountain
function feedRoad(x) {
  // (gentle: the wagon's deck stays level, and its wheels have only so much spring)
  const part = (a, b, y0, y1, amp, n) => { const u = (x - a) / (b - a), s = Math.sin(Math.PI * clamp(u, 0, 1)); return y0 + (y1 - y0) * (feedSS(u) * 0.4 + u * 0.6) + amp * Math.sin(u * n * Math.PI * 2) * s * s; };
  if (x < 1140) return 720; if (x < 2400) return part(1140, 2400, 720, 750, 21, 2); if (x < 2730) return 750;
  if (x < 3720) return 742 - 26 * Math.abs(Math.sin((x - 2730) / 990 * Math.PI * 4));                         // along a monster's back
  if (x < 5100) return part(3720, 5100, 750, 510, 5, 2); if (x < 6270) return 510; if (x < 7380) return part(6270, 7380, 510, 660, 8, 2); return 660;
}
const feedLift = x => { for (const [b, h, l] of FEED_BUMPS) { const u = (x - b) / l + 0.5; if (u > 0 && u < 1) return h * 4 * u * (1 - u); } return 0; };
const FEED_LAND = Land.make(306, 36, m => {
  m.ground(0, 37, 24); m.put(8, 20, '1'); m.put(20, 23, '2');           // the garden
  m.ground(80, 90, 25); m.ground(91, 123, 31); m.ground(124, 126, 25);                              // the shore, the bed of the pond
  m.ground(170, 208, 17); m.ground(246, 305, 22);                       // the pass, the field before the mountain
});

{
  Object.assign(LEVELS.find(l => l.name === 'Monster Feeding'), FEED_LAND, {
    drawn: true, loadScene: 'feedgarden', mode: 'monster', big: true, respawn: 'safe', recordName: 'Monster Feeding 2', switches: {}, signs: [], noFalls: true, passPartners: true, outfit: 'chefs', tagLift: 18,
    cam: { zoom: 1.15, min: 0.66, look: 40, pad: [200, 90], y: 0.74 }, act: { label: 'throw / feed' },
    theme: { scene: 'feedgarden', motes: '', life: '', terrain: { base: 'meadow', top: 'none', under: '' }, look: { rays: 0.3, bloom: 0.4 } },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump', pad: 'stick: move, <span data-glyph="jump"></span> jump, <span data-glyph="a"></span> action:' },
    tip: 'One cooks on the wagon, one runs with the tray. Fill the monsters up before they get grumpy!',
    howTo: ['On the wagon: hold the button and let go to throw.', 'On the ground: catch, stack it high, then toss it all into the mouth.'],
  });
}

Object.assign(Sfx.extra, {
  feedGrab() { this.tone(420, 0.07, 'triangle', 0.05, 640); }, feedThrow(k) { this.noise(0.2, { f: 700, to: 2400, vol: 0.09 }); this.tone(260 + 160 * k, 0.2, 'sine', 0.07, 560 + 300 * k); }, feedCatch(n) { this.tone(520 * Math.pow(1.122, n), 0.11, 'triangle', 0.09, 700 * Math.pow(1.122, n)); this.noise(0.05, { f: 1800, to: 900, vol: 0.07 }); },
  feedSplat() { this.noise(0.16, { f: 900, to: 180, vol: 0.13 }); this.tone(170, 0.12, 'sine', 0.08, 70); }, feedToss() { this.noise(0.1, { f: 1400, to: 2600, vol: 0.06 }); }, feedBite(n) { const f = 190 * Math.pow(1.12, n); this.tone(f, 0.09, 'square', 0.06, f * 0.5); this.noise(0.07, { f: 1500, to: 400, vol: 0.12 }); this.tone(f * 3, 0.14, 'sine', 0.05, f * 4, 0.06); },
  feedBleh() { this.tone(230, 0.3, 'sawtooth', 0.05, 90); this.noise(0.2, { f: 600, to: 250, vol: 0.08 }); }, feedFeast() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'square', 0.035, null, i * 0.06)); }, feedGrowl(k) { this.tone(95 * k, 0.6, 'sawtooth', 0.07, 60 * k); this.noise(0.6, { f: 220, to: 110, vol: 0.12 }); },
  feedRoar(k) { this.tone(150 * k, 0.9, 'sawtooth', 0.12, 48 * k); this.tone(210 * k, 0.8, 'square', 0.05, 70 * k, 0.04); this.noise(0.9, { f: 900, to: 140, vol: 0.2 }); }, feedBurp(k) { this.tone(120 * k, 0.75, 'sawtooth', 0.14, 58 * k); this.tone(87 * k, 0.85, 'square', 0.07, 44 * k, 0.05); this.noise(0.7, { f: 420, to: 130, vol: 0.12 }); },
  feedCaw() { this.tone(760, 0.12, 'sawtooth', 0.04, 520); this.tone(700, 0.14, 'sawtooth', 0.04, 460, 0.16); }, feedHic() { this.tone(300, 0.08, 'square', 0.06, 760); this.tone(900, 0.05, 'sine', 0.05, 400, 0.08); }, feedFire() { this.noise(0.4, { f: 500, to: 1700, vol: 0.1 }); }, feedHiss() { this.noise(0.4, { f: 5200, to: 2400, vol: 0.1 }); },
  feedToot() { [392, 494].forEach(f => { this.tone(f, 0.34, 'square', 0.035); this.tone(f, 0.5, 'square', 0.035, null, 0.42); }); this.noise(0.3, { f: 2600, vol: 0.04 }); }, feedChuff(k) { this.noise(0.1, { f: 460 * k, to: 190, vol: 0.07 }); }, feedBump() { this.tone(110, 0.14, 'triangle', 0.13, 52); this.noise(0.1, { f: 900, to: 200, vol: 0.1 }); }, feedCookie(n) { this.tone(880 * Math.pow(1.06, n % 9), 0.09, 'triangle', 0.06, 1320); this.tone(1760, 0.12, 'sine', 0.03, null, 0.05); },
  feedSplash() { this.noise(0.4, { f: 1600, to: 300, vol: 0.14 }); }, feedCreak() { this.tone(180, 0.3, 'sawtooth', 0.03, 120); }, feedTwang() { this.tone(70, 0.5, 'triangle', 0.2, 240); this.tone(140, 0.3, 'sawtooth', 0.08, 520); this.noise(0.3, { f: 700, to: 2600, vol: 0.14 }); }, feedRock() { this.noise(0.34, { f: 500, to: 90, vol: 0.22 }); this.tone(70, 0.24, 'triangle', 0.15, 36); }, feedWind() { this.noise(2.1, { f: 420, to: 760, vol: 0.12 }); },
  feedEmpty() { [330, 294, 247].forEach((f, i) => this.tone(f, 0.24, 'square', 0.04, f * 0.95, i * 0.2)); }, feedStack(n) { this.tone(300 + n * 70, 0.12, 'triangle', 0.09, 420 + n * 90); this.noise(0.06, { f: 700, to: 300, vol: 0.09 }); }, feedMatch() { this.noise(0.7, { f: 700, to: 2600, vol: 0.13 }); this.tone(110, 0.8, 'sawtooth', 0.06, 420); },
});

/* ---------- throwing ---------- */
// the speed that brings a food from (x, y) down to the tray's height d px past the front of the wagon (k: 0..1 how long the button was held)
function feedAim(st, p, k) {
  const S = FEED_STOPS[st.stop], tx = st.wag.m.x + FEED.w + S.range[0] + (S.range[1] - S.range[0]) * k, x = feedCx(p) + 8, y = p.y - 8, h = S.y - 46 - y, d = tx - x, c = Math.cos(FEED.ang), n = Math.tan(FEED.ang);
  const v = Math.sqrt(FEED.g * d * d / (2 * c * c * Math.max(20, d * n + h))); return { x, y, vx: v * c, vy: -v * Math.sin(FEED.ang), tx };
}
// what a flying food would land on at x: a lily pad, the ground, or the water
function feedFloor(st, x) {
  if (st.stop === 1 && x > 2732 && x < 3720) { const q = st.pads.find(q => x > q.m.x - 4 && x < q.m.x + q.m.w + 4); return q ? { y: q.m.y } : { y: 772, wet: true }; }
  if (st.stop === 0 && x > 720 && x < 780) return { y: 660 }; return { y: FEED_STOPS[st.stop].y };
}
function feedFly(st, f, dt) { f.px = f.x; f.py = f.y; f.vx += st.wind * 150 * dt; f.vy += FEED.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot = (f.rot || 0) + f.vx * dt * 0.02; }
// the path a throw would take: dots for the picture, and where it comes down (at tray height)
function feedPath(st, a) { const f = Object.assign({}, a), pts = []; let hit = null; for (let i = 0; i < 90; i++) { feedFly(st, f, 1 / 45); pts.push([f.x, f.y]); const q = feedFloor(st, f.x); if (!hit && f.vy > 0 && f.y > q.y - 46) hit = { x: f.x, t: (i + 1) / 45 }; if (f.y > q.y - 8) break; } return { pts, x: (hit || f).x, t: hit ? hit.t : 2 }; }

MODES.monster = {
  medals: { bronze: 'Fill up the mountain', goals: [{ key: 'time', gold: 300, silver: 480 }, { key: 'cookies', gold: 40, silver: 22, more: true, word: 'cookie' }, { key: 'tantrums', gold: 1, silver: 4, word: 'tantrum' }] },
  medalValues() { return { cookies: Pickups.got, tantrums: G.mst.n.tan }; },
  stats() { const n = G.mst.n; return [['Cookies', String(Pickups.got)], ['Tantrums', String(n.tan)], ['Tallest stack', String(n.stack)], ['Food on the floor', String(n.splat)]]; },
  testStop: 0, test: { FEED, STOPS: FEED_STOPS },

  setup(st) {
    const k0 = this.testStop, S = FEED_STOPS[k0];
    Object.assign(st, { stop: k0, phase: 'feed', t: 0, clock: 0, wind: 0, foods: [], spots: [], crows: [], fires: [], balls: [], rocks: [], puffs: [], friends: [], n: { tan: 0, stack: 0, splat: 0, throws: 0 }, fin: null,
      wag: { m: Movers.add({ kind: 'wag', x: S.x, y: S.y - FEED.deck, w: FEED.w, h: 12 }), v: 0, spin: 0, sq: 0, bump: 0 },
      hero: [0, 1].map(k => ({ k, place: k ? 'field' : 'deck', hand: null, reload: 0.5 + k * 0.2, hold: false, charge: 0, tray: [], lean: 0, lv: 0, toss: 0, tossT: 0, pop: 0, was: false })),
      pads: FEED_PADS.map(([x, w], i) => ({ i, x, w, d: 0, m: Movers.add({ kind: 'pad', x: x - w / 2, y: 752, w, h: 12 }) })),
      mon: FEED_STOPS.map((q, i) => ({ i, kind: q.mon, x: [1040, 3140, 6090, FEED.face[0]][i], up: i === 1 ? 0 : 1, eaten: 0, need: q.need, grump: FEED.grump.start, open: 0, chew: 0, tan: 0, combo: 0, last: -9, happy: 0, want: null, full: false, bites: 0, hic: 5, spot: 0, dive: 0, seed: i * 7 })),
    });
    for (const f of FEED_STOPS.slice(0, k0)) { const m = st.mon[FEED_STOPS.indexOf(f)]; m.full = true; m.eaten = m.need; st.friends.push(m.kind); }
    Movers.add({ kind: 'box', x: 716, y: 660, w: 68, h: 12 }); st.spoon = Movers.add({ kind: 'spoon', x: FEED.spoon - 62, y: 648, w: 124, h: 12 }); st.plate = Movers.add({ kind: 'plate', x: FEED.plate - 44, y: 576, w: 88, h: 12 }); st.pond = Pools.add({ x: 2730, y: 768, w: 990, h: 170, kind: 'water' });
    const L = (n, x0, y0, x1, y1, up) => Pickups.line(feedThief(x0), n, x0, y0, x1, y1, up || 0);
    // cookies: on the way of the tray, and over the road of the three rides (h: how high over the deck)
    L(3, 700, 630, 800, 630, 22); for (const x of [2822, 3070, 3318, 3570]) Pickups.add(feedThief(x), x, 690); L(3, 5690, 440, 5770, 440, 18); L(3, 7860, 560, 7940, 560, 20);
    const over = (x, h) => Pickups.add(feedThief(x), x, feedRoad(x) - FEED.deck - feedLift(x) - h); for (const x of [860, 1420, 1840, 3560, 3860, 4300, 4420, 4860, 6240, 7050]) for (let i = 0; i < 3; i++) over(x + i * 46, 78 + (i === 1 ? 16 : 0));
    for (const [x, h] of FEED_BUMPS) if (h < 60) over(x + 96, 158); for (let i = 0; i < 5; i++) over(6640 + i * 60, 70 + Math.sin(i / 4 * Math.PI) * 34);
    G.players.forEach((p, k) => { p.x = k ? S.x + 450 : S.x + 120; p.y = (k ? S.y : S.y - FEED.deck) - PH; p.vx = p.vy = 0; p.face = 1; if (k && k0 === 1) { p.x = 2822 - 11; p.y = 752 - PH; } G.spawnPts[k] = { x: p.x, y: p.y }; });
    if (k0) this.enter(st); else HUD.chapter('The Garden Gate', 'Munch is in the way, and hungry');
  },
  // the food a cook gets next
  next(st, p) {
    const S = FEED_STOPS[st.stop], w = st.wag.m; if (S.bins) { const i = clamp(Math.round((feedCx(p) - w.x - 98) / 62), 0, 2); return S.bins[i]; }
    if (st.fin) { const up = FEED_DISHES[st.fin.dish] && st.fin.state === 'dish' ? FEED_DISHES[st.fin.dish].up : []; const has = t => st.fin.pile.includes(t) || st.foods.some(f => f.type === t && !f.spat) || st.hero.some(h => h.tray.includes(t) || h.k !== p.id && h.hand === t); return up.find(t => !has(t)) || null; }
    return S.foods[Math.floor(hash(st.n.throws, 5 + p.id) % S.foods.length)];
  },
  blocked(st) { return st.fires.length > 0 || st.crows.some(c => c.s === 'sit'); },

  /* ---------- every step, before the heroes move ---------- */
  pre(dt) {
    const st = G.mst, w = st.wag, m = w.m, ps = G.players; w.sq = Math.max(0, w.sq - dt * 3); w.bump = Math.max(0, w.bump - dt);
    if (st.phase === 'ride') {
      const to = FEED_STOPS[st.stop + 1], d = to.x - m.x, top = st.stop === 2 ? 350 : 265; w.v = d < 2 ? 200 : Math.min(approach(w.v, top, dt * 170), Math.max(26, Math.sqrt(2 * 200 * d))); const x = Math.min(to.x, m.x + w.v * dt), c = x + FEED.w / 2, was = w.lift || 0; w.lift = feedLift(c); Movers.to(m, x, feedRoad(c) - FEED.deck - w.lift); w.spin += w.v * dt / 32;
      if (w.lift > 0 && was <= 0) { w.hop = 1; w.bump = 0.4; feedFx('bump', { x: c, y: feedRoad(c) }); for (const p of ps) if (p.alive && p.onMover === m) { p.vy = -640; p.onMover = null; p.grounded = false; p.offT = 0.12; } } if (w.lift <= 0 && was > 0) { w.sq = 1; feedFx('land', { x: c, y: feedRoad(c) }); }
      // a hop goes along with the wagon, and nobody is left behind
      for (const p of ps) if (p.alive) { if (p.onMover !== m) p.x += w.v * dt; p.x = clamp(p.x, x + 4, x + FEED.w - p.w - 4); if (p.onMover !== m && feedFt(p) > m.y + 4 && p.vy >= 0) { p.y = m.y - p.h - 1; p.vy = 0; } }
      if (x >= to.x - 0.5) { st.stop++; st.phase = 'feed'; st.t = 0; w.v = 0; this.enter(st); }
    } else if (st.phase !== 'fly') w.v = 0;
    // lily pads sink slowly under a hero (about 6 s until the water closes over them) and come up again
    if (st.stop === 1) for (const q of st.pads) { const on = q.m.on[0] || q.m.on[1]; q.d = clamp(q.d + (on ? 5 : -40) * dt, 0, 36); Movers.to(q.m, q.m.x, 752 + q.d + Math.sin(st.clock * 1.6 + q.i) * 1.6 + (q.wave || 0)); q.wave = approach(q.wave || 0, 0, dt * 40); if (on && !q.was) { q.d += 2; Pools.wave(q.x, 60); } q.was = on; }
    if (st.fin) this.finPre(st, dt);
    // the heroes stay at their stop
    if (st.phase !== 'ride' && st.phase !== 'fly') { const S = FEED_STOPS[st.stop], x1 = st.phase === 'feed' ? S.x1 : S.x1 + 40; for (const p of ps) { if (p.x < S.x0) { p.x = S.x0; if (p.vx < 0) p.vx = 0; } if (p.x + p.w > x1 && !(st.fin && st.fin.free)) { p.x = x1 - p.w; if (p.vx > 0) p.vx = 0; } } }
  },
  // the wagon has come to a new stop
  enter(st) {
    const i = st.stop, S = FEED_STOPS[i]; st.foods.length = 0; st.phase = 'feed'; st.t = 0; for (const h of st.hero) { h.hand = null; h.reload = 0.5; h.charge = 0; h.hold = false; } G.players.forEach((p, k) => { G.safe[k] = { x: S.x + 90 + k * 60, y: S.y - FEED.deck - PH }; G.spawnPts[k] = { x: S.x + 90 + k * 60, y: S.y - FEED.deck - PH }; });
    if (i === 1) { HUD.chapter('The Lily Pond', 'Slurp is picky: watch the bubble'); this.pop(st, st.mon[1], 0); Cam.show(2560, 256, 1200, 675, 2); }
    if (i === 2) { HUD.chapter('The Cold Pass', 'Cinder needs something hot'); Cam.show(5380, 150, 960, 540, 1.8); }
    if (i === 3) { st.fin = { state: 'wake', t: 0, dish: 0, pile: [], fly: null, blow: 6, stomp: 4, wake: 0 }; Cam.show(8090, 170, 1000, 562, 3.4); }
  },
  // Slurp comes up somewhere, hungry for something
  pop(st, m, spot) {
    const S = FEED_STOPS[1]; m.spot = spot; m.x = S.spots[spot]; m.dive = 0; m.up = 0; m.got = 0; const held = [].concat(...st.hero.map(h => h.tray)); m.want = held.length ? held[held.length - 1] : S.bins.filter(t => t !== m.want)[hash(m.bites, 3) % 2] || 'apple'; feedFx('rise', m);
  },

  /* ---------- after the heroes moved ---------- */
  step(dt) {
    const st = G.mst, ps = G.players, S = FEED_STOPS[st.stop], w = st.wag.m; st.t += dt; st.clock += dt; for (const q of Pickups.step()) feedFx('cookie', q);
    Pools.step({ onIn: (p, q) => { Pools.splash(feedCx(p), q, 1.3); Sfx.play('feedSplash'); this.spill(st, st.hero[p.id], 99); kill(p); } });
    const mon = st.mon[st.stop], cook = st.phase === 'feed' && (!st.fin || st.fin.state === 'dish');
    ps.forEach((p, k) => {
      const h = st.hero[k]; h.pop = Math.max(0, h.pop - dt * 5); h.reload -= dt; const act = p.alive && G.mode === 'play' && p.input.act; p.pendingAct = false; const down = act && !h.was; h.was = act;
      if (p.alive) { if (p.onMover === w) { if (h.place !== 'deck') { h.place = 'deck'; h.tray.length = 0; h.toss = 0; h.reload = Math.max(h.reload, 0.2); } } else if (p.grounded && h.place !== 'field' && st.phase !== 'ride') { h.place = 'field'; h.hand = null; h.hold = false; h.charge = 0; } }
      // the stack on the tray leans against every start and stop
      h.lv += (-(p.vx - (h.vx || 0)) * 0.05 - h.lean * 90 - h.lv * 7) * dt; if (Math.abs(p.vx - (h.vx || 0)) > 0.1) h.lv -= clamp(p.vx - (h.vx || 0), -40, 40) * 0.024; h.vx = p.vx; h.lean = clamp(h.lean + h.lv * dt, -0.5, 0.5);
      if (!p.alive || p.stun > 0) { h.hold = false; h.charge = 0; h.toss = 0; }
      else if (h.place === 'deck' && cook) {
        const stop = this.blocked(st), kind = S.bins && !h.hold && h.hand ? this.next(st, p) : null; if (kind && kind !== h.hand) { h.hand = kind; h.pop = 1; Sfx.play('feedGrab'); }
        if (stop && !h.hold) h.hand = null; if (!h.hand && h.reload <= 0 && !stop) { h.hand = this.next(st, p); if (h.hand) { h.pop = 1; } }
        if (h.hand && act && (h.hold || down)) { h.hold = true; h.charge = Math.min(1, h.charge + dt / FEED.charge); } else if (h.hold && !act) this.throw(st, p, h); else { h.hold = false; h.charge = 0; }
        h.aim = h.hold ? feedPath(st, feedAim(st, p, h.charge)) : null;
      } else if (h.place === 'field') { h.aim = null; this.serve(st, p, h, down, dt); } else { h.hold = false; h.charge = 0; h.aim = null; }
      this.look(st, p, h);
    });
    this.foodStep(st, dt); if (st.phase === 'feed') this.monStep(st, mon, dt); else mon.open = approach(mon.open, 0, dt * 4); for (const m of st.mon) { m.chew = Math.max(0, m.chew - dt); m.happy = Math.max(0, m.happy - dt); if (m.tan > 0) m.tan = Math.max(0, m.tan - dt); }
    if (st.stop === 0) this.crowStep(st, dt); if (st.stop === 2) this.fireStep(st, dt); this.rockStep(st, dt);
    if (st.phase === 'full') this.fullStep(st, mon, dt);
    if (st.phase === 'board') { const on = ps.map(p => p.alive && p.onMover === w); st.boardT = on[0] && on[1] ? (st.boardT || 0) + dt : 0; if (st.boardT > 0.35) { st.phase = 'ride'; st.t = 0; st.boardT = 0; for (const h of st.hero) { h.hand = null; h.tray.length = 0; } Sfx.play('feedToot'); } }
    if (st.fin) this.finStep(st, dt); this.camera(st);
  },
  camera(st) {
    const w = st.wag.m, S = FEED_STOPS[st.stop]; Cam.lead = null;
    if (st.phase === 'ride') { const W2 = 860, h = W2 * 0.5625; Cam.show(w.x - 220 + Math.min(70, st.t * 40), w.y - h * 0.62, W2, h, 0.3); return; }
    if (st.phase === 'feed' && !st.fin) Cam.lead = { x: st.stop === 1 ? Math.min(3300, st.mon[1].x + 70) : S.x1 + 60, y: S.y - 150 };
    if (st.fin && ['dish', 'empty', 'push', 'aboard'].includes(st.fin.state)) Cam.lead = { x: 8640, y: S.y - 230 };
  },
  // hands, faces and trays
  look(st, p, h) {
    const f = st.fin, dir = p.face || 1; p.hands = null; p.pose = ''; p.mood = p.stun > 0 ? 'wow' : null; if (f && f.state === 'end') { p.pose = 'cheer'; p.mood = 'happy'; return; } if (st.phase === 'full') { p.mood = 'happy'; }
    if (h.place === 'field' && p.alive && !(f && ['push', 'aboard', 'fly', 'belly'].includes(f.state)) && !(p.stun > 0)) p.hands = [[-9, -34], [9, -34]];
    else if (h.hold) { const c = h.charge; p.hands = [[-6 - c * 8, -28 - c * 6], [2 - c * 10, -34 - c * 4]]; p.face = 1; p.mood = 'fierce'; } else if (h.hand && h.place === 'deck') p.hands = [[dir * 5, -31], [dir * 13, -30]];
    if (p.pushing) { p.pose = 'push'; p.mood = 'fierce'; }
  },
  throw(st, p, h) { const a = feedAim(st, p, h.charge); st.foods.push(Object.assign(a, { px: a.x, py: a.y, type: h.hand, by: p.id, t: 0, rot: 0 })); h.hand = null; h.hold = false; h.reload = FEED.reload; st.n.throws++; p.sx = 1.16; p.sy = 0.86; feedFx('throw', { x: a.x, y: a.y, k: h.charge }); h.charge = 0; },

  /* ---------- the tray ---------- */
  rim(p, h) { return p.y - 15 - h.tray.length * 13; },
  // what the tray is carried to: the mouth, or the spoon of the catapult
  goal(st) { const m = st.mon[st.stop]; if (st.fin) return st.fin.state === 'dish' && st.fin.pile.length < 5 ? { x: st.spoon.x + 62, y: st.spoon.y - 10 - st.fin.pile.length * 17, reach: 100, touch: 66, spoon: true } : null; if (st.phase !== 'feed' || m.full || m.tan > 0 || m.up < 0.8 || m.dive > 0) return null; const q = feedMouth(m, st); return { x: q.x, y: q.y, reach: FEED.reach, touch: 78 }; },
  serve(st, p, h, down, dt) {
    const g = this.goal(st), d = g ? Math.abs(feedCx(p) - g.x) : 1e9; h.near = !!g && d < g.reach; if (h.tray.length && h.near && (down || d < g.touch)) h.toss = 1; if (!h.tray.length || !g || d > g.reach + 60) h.toss = 0;
    h.tossT -= dt; if (h.toss && h.tossT <= 0) { h.tossT = 0.11; const type = h.tray.pop(), x = feedCx(p), y = this.rim(p, h) - 6; st.foods.push({ type, x, y, x0: x, y0: y, u: 0, toss: g.spoon ? 'spoon' : 'mouth', dur: 0.3 + d * 0.0006, by: p.id, rot: 0, t: 0 }); if (p.vx * (g.x - x) >= 0) p.face = Math.sign(g.x - x) || 1; Sfx.play('feedToss'); }
  },
  spill(st, h, n) { const p = G.players[h.k]; let k = 0; while (h.tray.length && k++ < n) { const type = h.tray.pop(), a = -Math.PI / 2 + ((k % 2 ? 1 : -1) * (0.3 + k * 0.16)); st.foods.push({ type, x: feedCx(p), y: this.rim(p, h), px: feedCx(p), py: p.y - 40, vx: Math.cos(a) * 240, vy: Math.sin(a) * 330, lost: true, t: 0, rot: 0 }); } h.toss = 0; },

  /* ---------- food in the air ---------- */
  foodStep(st, dt) {
    for (const f of st.foods) {
      f.t += dt;
      if (f.toss) { // a toss flies straight to where it is going
        f.u += dt / f.dur; const g = f.toss === 'spoon' ? { x: st.spoon.x + 62, y: st.spoon.y - 14 - st.fin.pile.length * 17 } : feedMouth(st.mon[st.stop], st), u = Math.min(1, f.u); f.x = f.x0 + (g.x - f.x0) * u; f.y = f.y0 + (g.y - f.y0) * u - Math.sin(u * Math.PI) * 46; f.rot += dt * 9;
        if (f.u >= 1) { f.dead = true; if (f.toss === 'spoon') this.stack(st, f); else this.bite(st, st.mon[st.stop], f); } continue;
      }
      feedFly(st, f, dt); if (f.lost && f.t < 0.5 || f.spat) { if (f.y > feedFloor(st, f.x).y - 8 || f.t > 1.4) { f.dead = true; feedFx('splat', f); } continue; }
      for (const h of st.hero) { // into a tray?
        const p = G.players[h.k]; if (f.dead || !p.alive || p.stun > 0 || h.place !== 'field') continue; const y = this.rim(p, h), x = feedCx(p), dx = x - f.x, half = 27; if (f.vy > 0 && f.y < y && f.y > y - 46 && Math.abs(dx) < 44) f.x += Math.sign(dx) * Math.min(Math.abs(dx), 230 * dt);
        if (f.vy > p.vy && f.py <= y + 3 && f.y >= y - 3 && Math.abs(x - f.x) < half) { if (h.tray.length >= FEED.cap) { if (!f.full) { f.full = true; feedFx('full', p); } f.vy = -240; f.vx = f.x < x ? -90 : 130; continue; } h.tray.push(f.type); f.dead = true; h.lv += clamp((f.x - x) * 0.05, -1.4, 1.4); st.n.stack = Math.max(st.n.stack, h.tray.length); p.sx = 1.12; p.sy = 0.88; feedFx('catch', { x, y, n: h.tray.length, type: f.type }); }
      }
      if (f.dead) continue; const q = feedFloor(st, f.x); if (f.vy > 0 && f.y > q.y - FEED.r) { if (q.wet) { f.dead = true; st.n.splat++; Pools.wave(f.x, 90); feedFx('plop', f); } else if (!f.b && !f.lost) { f.b = 1; f.y = q.y - FEED.r; f.vy *= -0.42; f.vx *= 0.5; Sfx.play('feedBump'); } else { f.dead = true; st.n.splat++; st.spots.push({ x: f.x, y: q.y, type: f.type, t: 0, pad: st.stop === 1 }); if (st.spots.length > 14) st.spots.shift(); feedFx('splat', f); } }
    }
    st.foods = st.foods.filter(f => !f.dead); for (const q of st.spots) q.t += dt; st.spots = st.spots.filter(q => q.t < 5);
  },

  /* ---------- the monsters ---------- */
  bite(st, m, f) {
    const good = !m.want || f.type === m.want, G0 = FEED.grump; m.bites++; m.chew = 0.45; if (!good) { m.grump = Math.min(99, m.grump + G0.bad); m.combo = 0; m.yuck = 0.8; const q = feedMouth(m, st), p = G.players[f.by]; st.foods.push({ type: f.type, x: q.x, y: q.y, px: q.x, py: q.y, vx: (feedCx(p) - q.x) * 1.4, vy: -330, spat: true, t: 0, rot: 0 }); feedFx('bleh', m); return; }
    m.combo = st.clock - m.last < 0.9 ? m.combo + 1 : 1; m.last = st.clock; m.eaten++; m.got = (m.got || 0) + 1; m.grump = Math.max(0, m.grump - G0.bite); feedFx('bite', { m, n: m.combo, type: f.type });
    if (m.combo === 5 && m.eaten < m.need) { m.eaten++; m.happy = 1.2; m.grump = Math.max(0, m.grump - 30); feedFx('feast', m); }
    if (m.eaten >= m.need) { m.eaten = m.need; m.full = true; m.want = null; st.phase = 'full'; st.t = 0; st.fires.length = 0; st.balls.length = 0; feedFx('full2', m); }
  },
  monStep(st, m, dt) {
    const S = FEED_STOPS[st.stop], ps = G.players, g = this.goal(st); m.yuck = Math.max(0, (m.yuck || 0) - dt);
    const near = Math.min(...ps.map((p, k) => (p.alive && st.hero[k].tray.length && !st.fin ? Math.abs(feedCx(p) - feedMouth(m, st).x) : 1e4))); m.open = approach(m.open, m.chew > 0 ? 0.4 + 0.6 * Math.abs(Math.sin(st.clock * 18)) : m.tan > 0 ? 1 : near < 260 && g || st.foods.some(f => f.toss === 'mouth') ? 0.95 : 0, dt * 9);
    if (m.kind === 'slurp') { // up, down, and up again somewhere else
      if (m.dive > 0) { m.dive -= dt; m.up = approach(m.up, 0, dt * 2.6); if (m.dive <= 0) this.pop(st, m, [1, 2, 0, 2, 1, 0][(m.pops = (m.pops || 0) + 1) - 1] ?? (m.spot + 1) % 3); } else { m.up = approach(m.up, 1, dt * 2.2); if (m.got >= 3 && m.chew <= 0 && !st.foods.some(f => f.toss) && !st.hero.some(h => h.toss)) { m.dive = 1.1; feedFx('dive', m); } }
    }
    if (m.tan > 0) { if (m.tan < 1.1 && !m.hit) { m.hit = true; feedFx('stamp', m); ps.forEach((p, k) => { if (!p.alive) return; p.vy = -430; p.onMover = null; p.grounded = false; p.offT = 0.1; this.spill(st, st.hero[k], 99); }); for (const q of st.pads) q.wave = 16; if (st.fin) this.drop(st, 3); } if (m.tan < 0.05) m.grump = FEED.grump.after; return; }
    const play = !st.fin || st.fin.state === 'dish'; if (m.full || !play) return; if (st.t > 2) m.grump += S.rise * dt * (st.hero.some(h => h.toss) ? 0 : 1); if (m.grump > 72 && !m.warn) { m.warn = 1; feedFx('growl', m); } if (m.grump < 50) m.warn = 0;
    if (m.grump >= 100) { m.tan = 1.7; m.hit = false; m.grump = 100; m.warn = 0; st.n.tan++; m.fits = (m.fits || 0) + 1; if (m.fits > 2 && !st.fin) m.need = Math.max(5, m.eaten + 1, m.need - 1); feedFx('tantrum', m); }   // (a hard time at one monster: from the third tantrum on it wants one bite less)
    if (m.kind === 'cinder' && st.t > 3) { m.hic -= dt; if (m.hic < 0.8 && !m.swell) { m.swell = 1; Sfx.play('feedGrowl', 1.7); } if (m.hic <= 0) { m.swell = 0; m.hic = 5.6 - m.eaten * 0.22; const q = feedMouth(m, st); st.balls.push({ x: q.x - 20, y: q.y, vx: -(150 + m.eaten * 6), vy: -60, t: 0 }); m.open = 1; feedFx('hic', m); } }
  },
  // a full monster does something about the thing in the way
  fullStep(st, m, dt) {
    const at = (t, fn) => { if (st.t >= t && st.t - dt < t) fn(); }; m.happy = 1; at(1.05, () => { feedFx('burp', m); m.burp = 1; st.gate = st.gate || {}; st.gate[st.stop] = st.clock; }); if (st.t > 1.05 && st.t < 2) m.open = 1;
    if (st.stop === 1) m.up = st.t < 1.8 ? 1 : approach(m.up, 0, dt * 1.2); at(1.9, () => { for (const c of st.crows) c.s = 'off'; });
    if (st.t > 2.5) { st.phase = 'board'; st.t = 0; st.friends.push(m.kind); }
  },

  /* ---------- crows, sparks, rocks ---------- */
  crowStep(st, dt) {
    const w = st.wag.m, m = st.mon[0]; if (st.phase === 'feed' && m.eaten >= 3 && !st.crows.length) { st.crowT = (st.crowT === undefined ? 0.4 : st.crowT) - dt; if (st.crowT <= 0) { st.crowT = 8; st.crows.push({ s: 'in', x: w.x - 330, y: w.y - 260, to: w.x + 60 + (hash(st.n.throws, 8) % 3) * 70, t: 0 }); Sfx.play('feedCaw'); } }
    for (const c of st.crows) {
      c.t += dt; if (c.s === 'in') { const u = Math.min(1, c.t / 1.3), e = feedSS(u); c.x = w.x - 330 + (c.to - w.x + 330) * e; c.y = w.y - 260 + 242 * e * e; if (u >= 1) { c.s = 'sit'; c.t = 0; } }
      else if (c.s === 'sit') { c.y = w.y - 18; for (const p of G.players) if (p.alive && Math.abs(feedCx(p) - c.x) < 36 && Math.abs(feedFt(p) - w.y) < 60) { c.s = 'off'; c.t = 0; c.d = feedCx(p) < c.x ? 1 : -1; feedFx('crow', c); } } else { c.x += (c.d || 1) * 300 * dt; c.y -= 260 * dt; }
    }
    st.crows = st.crows.filter(c => c.s !== 'off' || c.t < 2.4);
  },
  fireStep(st, dt) {
    const w = st.wag.m, m = st.mon[2]; for (const b of st.balls) {
      b.t += dt; const f = feedFloor(st, b.x); b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > f.y - 13) { b.y = f.y - 13; b.vy = -170; b.hop = (b.hop || 0) + 1; }
      for (const p of G.players) if (p.alive && !(p.stun > 0) && !b.dead && st.hero[p.id].place === 'field' && Math.abs(feedCx(p) - b.x) < 21 && feedFt(p) > b.y - 11 && p.y < b.y + 11) { b.dead = true; p.stun = 0.6; p.vy = -360; p.vx = -120; p.sx = 0.8; p.sy = 1.25; this.spill(st, st.hero[p.id], Math.min(2, st.hero[p.id].tray.length - 1)); feedFx('singe', p); }
      if (b.x < w.x + FEED.w + 6 && !b.dead) { b.dead = true; for (const f of [{ x: w.x + FEED.w - 40, t: 0 }, { x: w.x + 60 + hash(st.n.throws, 11) % 90, t: -0.35 }].slice(0, m.eaten < 5 ? 1 : 2)) if (st.fires.length < 3 && !st.fires.some(q => Math.abs(q.x - f.x) < 44)) st.fires.push(f); feedFx('alight', { x: w.x + FEED.w - 20, y: w.y }); }
    }
    st.balls = st.balls.filter(b => !b.dead); for (const f of st.fires) f.t += dt;
    // jump on a fire to put it out; whoever walks into one hops
    for (const p of G.players) if (p.alive && !(p.stun > 0)) for (const f of st.fires) if (!f.dead && f.t > 0.2 && Math.abs(feedCx(p) - f.x) < 32 && Math.abs(feedFt(p) - w.y) < 10) { const h = st.hero[p.id]; if ((h.fall || 0) > 60 && p.vy >= -5) { f.dead = true; feedFx('out', f); } else if (!(p.hot > st.clock)) { p.hot = st.clock + 0.35; p.vy = -470; p.vx *= 0.2; p.onMover = null; p.grounded = false; p.offT = 0.06; feedFx('hot', p); } }
    for (const p of G.players) st.hero[p.id].fall = p.grounded ? 0 : p.vy; st.fires = st.fires.filter(f => !f.dead);
  },
  drop(st, n) { const p = G.players.find((p, k) => st.hero[k].place === 'field') || G.players[1]; for (let i = 0; i < n; i++) st.rocks.push({ x: clamp(feedCx(p) + (i - (n - 1) / 2) * 120 + (hash(st.n.throws + i, 9) % 50 - 25), 7760, 8400), y: 60 - i * 60, vy: 0, t: -i * 0.16, r: 15 + hash(i, st.n.throws) % 7 }); },
  rockStep(st, dt) {
    for (const r of st.rocks) { r.t += dt; if (r.t < 0.7) continue; r.vy += 1300 * dt; r.y += r.vy * dt; if (r.y > 660 - r.r) { r.dead = true; feedFx('rock', r); } else for (const p of G.players) if (!r.dead && p.alive && !(p.stun > 0) && Math.abs(feedCx(p) - r.x) < r.r + 9 && r.y + r.r > p.y && r.y < feedFt(p)) { r.dead = true; p.stun = 0.75; p.vy = -200; p.sx = 1.5; p.sy = 0.5; this.spill(st, st.hero[p.id], 2); feedFx('rock', r); } }
    st.rocks = st.rocks.filter(r => !r.dead);
  },

  /* ---------- the mountain ---------- */
  stack(st, f) { const q = st.fin; if (q.pile.includes(f.type) || q.pile.length >= 5) { feedFx('splat', { x: f.x, y: f.y, type: f.type }); return; } q.pile.push(f.type); q.sq = 1; feedFx('stack', { x: st.spoon.x + 62, y: st.spoon.y - q.pile.length * 17, n: q.pile.length }); if (q.pile.length === 5) { q.t = 0; q.ready = true; feedFx('ready', { x: st.spoon.x + 62, y: st.spoon.y - 100 }); } },
  finPre(st, dt) {
    const q = st.fin, ps = G.players, w = st.wag.m; q.t += dt; const both = ps.map(p => p.alive && p.onMover === st.plate), n = (both[0] ? 1 : 0) + (both[1] ? 1 : 0);
    const want = q.state === 'fly1' || q.state === 'fly' ? 1 : q.state === 'dish' && q.ready ? (n === 2 ? 1 : n ? 0.4 : 0) : q.state === 'aboard' ? 0.02 : n ? 0.12 : 0; q.tip = approach(q.tip || 0, want, dt * (want > 0.9 ? 9 : 2.4)); Movers.to(st.plate, st.plate.x, 576 + q.tip * 72); if (!q.gone) Movers.to(st.spoon, st.spoon.x, 648 - q.tip * 72 * (q.ready || q.state !== 'dish' ? 1 : 0.3));
    if (q.state === 'dish' && q.ready && n === 2 && q.tip > 0.96) { q.state = 'fly1'; q.t = 0; q.ready = false; q.from = { x: st.spoon.x + 62, y: st.spoon.y }; feedFx('launch', st.spoon); ps.forEach((p, k) => { p.vy = -480; p.onMover = null; p.grounded = false; p.offT = 0.1; }); }
    if (q.state === 'push') { // the whole wagon, with their own hands
      let k = 0, wall = w.x; const go = w.x < FEED.spoon - FEED.w / 2 - 1; ps.slice().sort((a, b) => b.x - a.x).forEach(p => { p.pushing = false; if (!p.alive || p.onMover === w || feedFt(p) < 600) return; const r = p.x + p.w; if (r > w.x - 1 && r < w.x + 40) { p.x = w.x - p.w - 1; if (p.vx > 0) p.vx = 0; } if (go && r > wall - 7 && r < wall + 6 && p.input.right) { k++; p.pushing = true; p.pushAt = wall; wall = p.x; } });
      const v = k === 2 ? 125 : k ? 42 : 0; q.v = approach(q.v || 0, v, dt * 200); if (q.v > 0 && go) { Movers.to(w, w.x + q.v * dt, w.y); st.wag.spin += q.v * dt / 32; for (const p of ps) if (p.pushing) p.x += q.v * dt; q.cr = (q.cr || 0) - dt; if (q.cr <= 0) { q.cr = 0.5; Sfx.play('feedCreak'); } }
      if (!go) { q.state = 'aboard'; q.t = 0; ps.forEach(p => { p.pushing = false; }); st.spoon.off = true; feedFx('aboard', w); }
    }
    if (q.state === 'fly') { const u = Math.min(1, q.t / 1.55), a = q.from; Movers.to(w, a.x + (FEED.face[0] - 60 - FEED.w / 2 - a.x) * u, a.y + (560 - a.y) * u - Math.sin(u * Math.PI) * 330); st.wag.rot = u * 0.5; for (const p of ps) { p.x = clamp(p.x, w.x + 50, w.x + FEED.w - 70); if (feedFt(p) > w.y || p.onMover !== w) { p.y = w.y - p.h; p.vy = 0; } } }
  },
  finStep(st, dt) {
    const q = st.fin, m = st.mon[3], ps = G.players, w = st.wag.m, at = t => q.t >= t && q.t - dt < t; q.sq = Math.max(0, (q.sq || 0) - dt * 4); q.wake = approach(q.wake, q.state === 'wake' && q.t < 0.9 ? 0 : 1, dt * 0.9);
    if (q.state === 'wake') { if (at(0.9)) feedFx('wake', m); if (at(1.9)) { m.tan = 0.01; feedFx('roar', m); m.open = 1; } if (q.t > 1.9 && q.t < 2.9) m.open = 1; if (q.t > 3.3) { q.state = 'dish'; q.t = 0; HUD.chapter('Grum the Mountain', 'He wants a burger. A big one'); } return; }
    if (q.state === 'dish') {
      if (q.dish === 0) { q.stomp -= dt; if (q.stomp <= 0 && !q.ready && m.tan <= 0) { q.stomp = 5.2; this.drop(st, 2); feedFx('thud', m); } }
      else { q.blow -= dt; const on = q.blow < 0 && q.blow > -2.1; if (q.blow < 0.9 && !q.puff) { q.puff = 1; Sfx.play('feedGrowl', 0.8); } st.wind = approach(st.wind, on ? -1 : 0, dt * 3); m.blow = q.blow < 0.9 ? (on ? 2 : 1) : 0; if (on && !q.blew) { q.blew = 1; Sfx.play('feedWind'); } if (on) { m.open = 0.45; for (const p of ps) if (p.alive && st.hero[p.id].place === 'field' && !p.onMover) moveX(p, -52 * dt, true); } if (q.blow < -2.1) { q.blow = 6.5; q.puff = q.blew = 0; } }
      if (q.ready && q.t > 1) m.open = approach(m.open, 0.9, dt * 6); return;
    }
    st.wind = approach(st.wind, 0, dt * 3); m.blow = 0;
    if (q.state === 'fly1') { const u = Math.min(1, q.t / 1.5), f = q.from; q.fly = { x: f.x + (FEED.face[0] - 30 - f.x) * u, y: f.y + (560 - f.y) * u - Math.sin(u * Math.PI) * 330, rot: u * 6.28, u }; if (q.ate) q.fly = null; m.open = q.t < 1.5 ? 1 : m.open; Cam.show(feedMix(7900, 8180, feedSS(u)), 180, 1000, 562, 0.4); if (q.t >= 1.5 && !q.ate) { q.ate = 1; q.fly = null; m.chew = 1.5; m.happy = 2.4; m.eaten++; m.grump = 15; q.pile = []; feedFx('gulp', m); } if (q.t > 3.1) { q.ate = 0; q.t = 0; q.dish++; if (q.dish < 2) { q.state = 'dish'; q.blow = 4; HUD.chapter('MORE!', 'Now a cake. Mind his breath'); } else { q.state = 'empty'; feedFx('empty', m); HUD.chapter('No food left!', 'And he is STILL hungry'); } } return; }
    if (q.state === 'empty') { if (at(1)) { m.open = 1; feedFx('roar', { low: 1 }); /* (beside his mouth: the title stands over his brow) */ } if (q.t > 1 && q.t < 1.9) m.open = 1; if (at(1.6)) st.cheer = st.clock; if (q.t > 2.8) { q.state = 'push'; q.t = 0; HUD.chapter('Then the whole wagon!', 'Push it onto the catapult'); } return; }
    if (q.state === 'aboard') { m.open = 0.9; const on = ps.map(p => p.alive && p.onMover === w); q.on = on[0] && on[1] ? (q.on || 0) + dt : 0; if (q.on > 0.3 && !q.leap) { q.leap = 0.001; feedFx('leap', w); } if (q.leap) { q.leap += dt; if (q.leap > 0.75) { q.state = 'fly'; q.t = 0; q.gone = 1; q.from = { x: w.x, y: w.y }; st.phase = 'fly'; feedFx('launch', st.spoon); feedFx('munchland', { x: FEED.plate, y: 660 }); } } return; }
    if (q.state === 'fly') { m.open = 1; Cam.show(clamp(w.x - 330, 7900, 8240), 190, 960, 540, 0.4); if (q.t > 1.55) { q.state = 'belly'; q.t = 0; m.chew = 1; feedFx('gulp', m); ps.forEach(p => { p.hide = true; }); w.off = true; } return; }
    if (q.state === 'belly') { ps.forEach((p, k) => { p.hide = true; p.x = 8720 + k * 30; p.y = 500; p.vy = 0; p.vx = 0; }); if (at(0.7)) { q.dawn = 1; Pickups.list = Pickups.list.filter(c => c.x < 7300); /* (what is left over would hang before Munch's face) */ } if (at(1.3) || at(2.1)) Sfx.play('feedGrowl', 0.7); if (q.t > 2.9) { q.state = 'burp'; q.t = 0; q.free = 1; } return; }
    if (q.state === 'burp') { Cam.show(7820, 170, 1060, 596, 0.4); m.happy = 9; if (at(0.75)) { m.eaten = 3; feedFx('burp', m); m.burp = 1; q.out = { x: FEED.face[0] - 60, y: 560, t: 0 }; ps.forEach((p, k) => { p.hide = false; p.stun = 0; p.x = FEED.face[0] - 40 - k * 40; p.y = 530; p.vx = -640 + k * 90; p.vy = -780; p.grounded = false; p.offT = 0.2; }); } if (q.t > 0.75) { m.open = q.t < 1.7 ? 1 : 0.35; ps.forEach((p, k) => { if (!p.grounded) p.vx = -560 + k * 90; }); } if (q.t > 1.6 && ps.every(p => p.grounded) || q.t > 4.5) { q.state = 'end'; q.t = 0; feedFx('win', ps[0]); } }
    if (q.state === 'end') { Cam.show(7820 - q.t * 14, 170, 1060, 596, 0.4); m.happy = 9; m.open = 0.35; if (q.t > 2.3) levelClear(); }
  },

  onKill(p) { const st = G.mst, h = st.hero[p.id]; h.tray.length = 0; h.hold = false; h.hand = null; if (st.phase === 'ride') { const w = st.wag.m; G.safe[p.id] = null; G.spawnPts[p.id] = { x: w.x + 60 + p.id * 60, y: w.y - 60 }; } else if (st.stop === 1) { G.safe[p.id] = null; G.spawnPts[p.id] = { x: 2700, y: 750 - PH }; } },
  backdrop() { return FEEDA.backdrop(G.mst); }, back() { FEEDA.back(G.mst); }, draw() { FEEDA.draw(G.mst); }, drawTop() { FEEDA.top(G.mst); }, hud() { FEEDA.hud(G.mst); },
};
// where a monster's mouth is
function feedMouth(m, st) { if (m.kind === 'munch') return { x: m.x - 50, y: 648 }; if (m.kind === 'slurp') return { x: m.x - 26, y: 640 + (1 - m.up) * 170 }; if (m.kind === 'cinder') return { x: m.x - 62, y: 432 }; return { x: FEED.face[0], y: FEED.face[1] + 60 }; }
/* ===== end of the rules ===== */
