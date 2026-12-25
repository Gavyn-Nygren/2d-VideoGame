/* Pip & Bo - 11-1 Synchro Diving (rebuilt Dec 2026): five dives, each from somewhere higher, always falling side by side.
   1 The Twin Boards   sunset at the pool: bounce on the beat, one short dive
   2 The Night Tower   a tower far above the floodlit stadium: rings, balloons, gulls
   3 The Blimp         out over the city through clouds and fireworks, into the harbour
   4 Dolphin Express   the harbour by moonlight: each rides a dolphin, dives deep and leaps through hoops
   5 Moon Cliffs       down a gorge past ledges and bats; a whale comes up underneath and blows both up to the moon
   Falling: left and right steer, jump flips, down dives head first. Their own ring counts for each; both rings of a pair,
   a flip line or a gold heart ring taken together feed the streak. Nobody can jump off a board alone.
   The mode runs its own step (ownStep) with js/levels/world11/games-kit.js. Its drawing: synchro-diving-view.js and
   synchro-diving-art.js. Brain: js/cpu/levels/world11/synchro-diving.js */
'use strict';

const DV = { along: 0.5,
  W: 1200, L: 250, R: 950, top: 420,                // the shaft both fall down, and where the boards are
  dives: [
    { title: 'The Twin Boards', sub: 'Bounce on the beat', drop: 1250, v: 300, spring: true, sea: 'pool' },
    { title: 'The Night Tower', sub: 'Your own colour, side by side', drop: 3700, v: 345, sea: 'pool' },
    { title: 'The Blimp', sub: 'Mind the fireworks', drop: 6300, v: 395, sea: 'harbour' },
    { title: 'Dolphin Express', sub: 'Dive deep, leap high', ride: 9200, v: 370 },
    { title: 'Moon Cliffs', sub: 'The last and longest dive', drop: 7600, v: 425, sea: 'lagoon' },
  ],
  sync: 0.34,                                       // seconds apart that still count as together
};
(() => {
  const LV = LEVELS.find(l => l.name === 'Synchro Diving');
  for (const k of ['dives', 'medals', 'signs']) delete LV[k];
  Object.assign(LV, {
    drawn: true, big: true, cam: { zoom: 1.3, min: 0.6, leash: false }, map: GAMES.field(340, 320), noTiles: true, loadScene: 'summergames', recordName: 'Synchro Diving 2', noTime: true,
    theme: { look: { rays: 0.14, vignette: 0.3 } },
    tip: 'Fall side by side! Fly through your own colour, and flip together through the paper tapes.',
    howTo: ['Rings: orange for Pip, blue for Bo. Gold hearts need both.', 'Flip as you reach a paper tape. Dive down just above the water.'],
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer <kbd>W</kbd> jump off, flip <kbd>S</kbd> dive head first', bo: '<kbd>←</kbd><kbd>→</kbd> steer <kbd>↑</kbd> jump off, flip <kbd>↓</kbd> dive head first' },
  });
})();

Object.assign(Sfx.extra, {
  dvBoard(p) { this.tone(120 * (p || 1), 0.3, 'sine', 0.09, 240 * (p || 1)); this.tone(90, 0.22, 'triangle', 0.06, 60); },
  dvFlip() { this.noise(0.24, { f: 600, to: 2200, vol: 0.05 }); },
  dvRing(p) { const k = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, p || 0)] / 12); this.tone(660 * k, 0.12, 'triangle', 0.06); this.tone(990 * k, 0.2, 'sine', 0.05, null, 0.05); },
  dvSync(p) { const k = Math.pow(2, Math.min(8, p || 0) / 12); for (const [f, d] of [[523, 0], [659, 0.05], [784, 0.1], [1047, 0.16]]) this.tone(f * k, 0.26, 'triangle', 0.05, null, d); },
  dvBonk() { this.tone(210, 0.2, 'square', 0.05, 90); this.noise(0.12, { f: 900, to: 300, vol: 0.08 }); },
  dvSplash(k) { this.noise(0.7, { f: 1500, to: 260, vol: 0.13 * (k || 1) }); this.tone(90, 0.3, 'sine', 0.1 * (k || 1), 45); },
  dvRip() { this.noise(0.28, { f: 4200, to: 900, vol: 0.09 }); this.tone(1200, 0.12, 'sine', 0.03, 500); },
  dvCard(p) { this.tone(440 * (p || 1), 0.08, 'square', 0.03); this.noise(0.05, { f: 2500, vol: 0.05 }); },
  dvDolphin() { this.tone(1700, 0.1, 'sine', 0.03, 2600); this.tone(2400, 0.1, 'sine', 0.025, 1500, 0.1); },
  dvWhale() { this.tone(130, 1.5, 'sine', 0.13, 260); this.tone(196, 1.3, 'triangle', 0.05, 110, 0.35); this.noise(1.4, { f: 320, to: 1200, vol: 0.09 }); },
  dvRocket() { this.noise(0.5, { f: 900, to: 2600, vol: 0.035 }); },
  dvBoom() { this.noise(0.5, { f: 700, to: 90, vol: 0.11 }); this.tone(70, 0.35, 'sine', 0.11, 36); },
});

/* ---------- what hangs in the air: y counts from the board down ---------- */
const DV_COURSE = [
  c => { c.stars(-150, 390, -150, 810, 2, 0); c.pair(330, 480, 720); c.flip(620); c.heart(860, 600); },
  c => {
    c.pair(420, 470, 730); c.stars(560, 470, 760, 640, 4); c.pair(860, 700, 500); c.gull(1130, 600, 300, 1.1); c.flip(1320); c.balloon(1540, 390); c.balloon(1600, 800); c.pair(1760, 540, 660);
    c.stars(1880, 540, 2080, 360, 4); c.stars(1880, 660, 2080, 840, 4); c.pair(2180, 340, 860); c.gull(2420, 460, 190, 1.5); c.gull(2520, 760, 190, -1.4); c.heart(2720, 600); c.flip(2990); c.flip(3200); c.stars(3300, 440, 3420, 440, 2); c.stars(3300, 760, 3420, 760, 2);
  },
  c => {
    c.pair(480, 400, 800); c.stars(600, 420, 820, 660, 5); c.stars(600, 780, 820, 540, 5); c.pair(920, 700, 500); c.rocket(1250, 600); c.flip(1500); c.rocket(1760, 430); c.rocket(1840, 770); c.heart(2080, 600);
    c.stars(2200, 600, 2420, 380, 5); c.stars(2200, 620, 2420, 840, 5); c.pair(2520, 360, 860); c.gull(2790, 600, 330, 1.7); c.flip(3000); c.flip(3190); c.rocket(3460, 700); c.rocket(3520, 480); c.pair(3760, 820, 380); c.stars(3860, 800, 4100, 640, 5); c.stars(3860, 400, 4100, 560, 5);
    c.heart(4260, 600); c.balloon(4480, 330); c.balloon(4530, 600); c.balloon(4480, 870); c.pair(4760, 470, 730); c.rocket(4990, 600); c.rocket(5060, 350); c.rocket(5060, 850); c.flip(5310); c.pair(5540, 640, 560); c.flip(5760); c.flip(5930);
  },
  null,
  c => {
    c.pair(480, 480, 720); c.ledge(760, -1, 210); c.stars(640, 700, 820, 700, 4); c.pair(1010, 780, 520); c.ledge(1250, 1, 250); c.stars(1180, 420, 1360, 420, 4); c.flip(1540); c.bats(1760, 600, 260, 1.5); c.heart(1980, 440); c.ledge(2230, -1, 330); c.stars(2130, 760, 2330, 800, 5); c.pair(2520, 640, 820);
    c.ledge(2780, 1, 350); c.stars(2680, 440, 2880, 400, 5); c.pair(3040, 360, 520); c.flip(3260); c.flip(3440); c.bats(3650, 460, 170, 1.9); c.bats(3730, 740, 170, -1.8); c.heart(3960, 600); c.ledge(4200, -1, 260); c.ledge(4240, 1, 220); c.stars(4120, 590, 4340, 610, 5); c.pair(4500, 520, 700); c.flip(4760);
    c.ledge(5000, 1, 300); c.pair(5220, 400, 560); c.ledge(5460, -1, 300); c.heart(5700, 720); c.flip(5960);
  },
];
// after the whale: up by the moon and all the way down again
const DV_ENCORE = c => { c.stars(-720, 480, -1750, 380, 8); c.stars(-720, 720, -1750, 820, 8); c.heart(-2050, 600); c.pair(-1560, 440, 760); c.flip(-1290); c.flip(-1100); c.flip(-910); c.pair(-690, 700, 500); c.heart(-440, 600); };

const dvBuild = (st, fn, y0) => {
  const it = st.items, add = o => it.push(Object.assign({ t: [null, null], done: false }, o));
  fn({
    pair: (y, a, b) => add({ k: 'pair', y: y0 + y, xs: [a, b], r: 46 }), heart: (y, x) => add({ k: 'heart', y: y0 + y, x, r: 84 }), flip: y => add({ k: 'flip', y: y0 + y, ok: [null, null] }),
    stars: (y, x, y1, x1, n, up) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; add({ k: 'star', y: y0 + y + (y1 - y) * u, x: x + (x1 - x) * u, r: 24 }); } },
    gull: (y, x, a, w) => add({ k: 'gull', y: y0 + y, x0: x, x, a, w, r: 21 }), bats: (y, x, a, w) => add({ k: 'bats', y: y0 + y, x0: x, x, a, w, r: 25 }), balloon: (y, x) => add({ k: 'balloon', y: y0 + y, x, r: 30 }),
    rocket: (y, x) => add({ k: 'rocket', y: y0 + y, x, r: 40, st: 0 }), ledge: (y, s, w) => add({ k: 'ledge', y: y0 + y, s, w }),
  });
  it.sort((a, b) => a.y - b.y);
};

MODES.dive = {
  medals: { bronze: 'Take all five dives', goals: [{ key: 'points', gold: 1900, silver: 1200, more: true, word: 'point' }] },
  medalValues() { return { points: Math.round(G.mst.pts) }; },
  stats() { const st = G.mst; return [{ label: 'Points', value: String(Math.round(st.pts)) }, { label: 'Together', value: String(st.tog) }, { label: 'Best streak', value: String(st.best) }, { label: 'Clean entries', values: st.clean.map(String) }]; },

  setup(st) {
    GAMES.hide();
    Object.assign(st, { k: -1, pts: 0, tog: 0, streak: 0, best: 0, clean: [0, 0], bonks: 0, cheer: 0, items: [], wipe: 0, T: 0, gotDive: 0, maxDive: 1, h: [0, 1].map(id => ({ id, x: 0, y: 0, vx: 0, vy: 0, rot: 0, flip: 0, bonk: 0, tail: [], ready: false, wet: 0, tuck: 0, face: id ? -1 : 1 })) });
    this.begin(st, 0);
  },
  begin(st, k) {
    const D = DV.dives[k]; Object.assign(st, { k, D, items: [], ph: D.ride ? 'ride' : 'board', t: 0, beat: 0, beats: [0, 0], water: D.ride ? 900 : DV.top + D.drop, gotDive: 0, whale: null, cards: null, name: true, encore: false, cam: null, moon: 0, moonBig: 0, hit3: {} });
    st.maxDive = 1; st.clam = D.ride ? null : { x: 600, y: st.water + 500, open: 0, t: [9, 9] };
    st.h.forEach((h, id) => { Object.assign(h, { x: id ? 818 : 382, y: DV.top, vx: 0, vy: 0, rot: 0, flip: 0, bonk: 0, tail: [], ready: false, wet: 0, tuck: 0, face: id ? -1 : 1, out: false, hop: 0, sit: 0 }); if (D.ride) Object.assign(h, { x: 300 - id * 90, y: 980 + id * 40, vx: D.v, a: 0 }); });
    if (D.ride) this.buildRide(st); else dvBuild(st, DV_COURSE[k], DV.top);
    if (!D.ride) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; st.items.push({ k: 'pearl', x: 600 + Math.cos(a) * 190, y: st.water + 330 + Math.sin(a) * 120, r: 22, t: [null, null] }); }
    st.maxDive = this.worth(st); this.cam(st, Infinity);
  },
  worth(st) { let n = 0; for (const q of st.items) n += { pair: 40, heart: 40, flip: 30, star: 3, pearl: 3, hoop: 30 }[q.k] || 0; return n + (st.D.ride ? 0 : 60); },
  // (a word falls along with the two for a moment, or it would be out of the picture before anybody has read it)
  say(st, pts, words, x, y, col, size) {
    st.pts += pts; st.gotDive += pts; if (!words) return; FX.word(words, x, y, col || C.gold, size || 22);
    const q = G.particles[G.particles.length - 1], v = st.ph === 'fall' ? Math.min(...st.h.map(h => (h.wet ? 0 : h.vy))) : 0; if (q && q.kind === 'word' && v > 200) q.vy += v * DV.along;
  },
  together(st, x, y, base) { st.tog++; st.streak++; st.best = Math.max(st.best, st.streak); st.cheer = 1; const b = Math.min(5, st.streak) * 2; this.say(st, base + b, st.streak > 2 ? 'Together x' + st.streak : 'Together!', x, y - 30, '#ffe08a', 26); FX.ring(x, y, 120, '#ffe9a8', 8, 0.45); FX.sparks(x, y, 16, '#ffd76a', null, 0, 380); Cam.punch(0.03); Sfx.play('dvSync', st.streak); },
  bonk(st, h, dir) { if (h.bonk > 0) return; h.bonk = 0.85; h.flip = 0; h.vx = dir * 330; h.vy *= 0.25; st.streak = 0; st.bonks++; FX.hit(h.x, h.y - 13, { k: 0.8, col: PCOL[h.id] }); FX.word('Bonk!', h.x, h.y - 44, '#ffffff', 22); Sfx.play('dvBonk'); rumble(h.id, 0.3, 0.6, 160); },

  // ---------- the rules
  step(dt) {
    const st = G.mst; st.t += dt; st.T += dt; st.cheer = Math.max(0, st.cheer - dt * 0.7);
    if (st.name) { st.name = false; HUD.chapter(st.D.title, st.D.sub); }
    if (st.wipe > 0) { const was = st.wipe; st.wipe -= dt; if (was > 0.5 && st.wipe <= 0.5) { G.slow = 1; if (st.k + 1 >= DV.dives.length) { levelClear(); return; } this.begin(st, st.k + 1); } }
    this[st.ph](st, dt); if (G.mode !== 'play') return;
    st.h.forEach(h => { if (st.t % 0.034 < dt) { h.tail.push([h.x, h.y - 13]); if (h.tail.length > 26) h.tail.shift(); } h.face = Math.abs(h.vx) > 30 ? Math.sign(h.vx) : h.face; const p = G.players[h.id]; p.vx = p.vy = 0; p.face = h.face; GAMES.at(h.id, h.x, h.y); });
    for (const p of G.players) { p.pendingJump = false; p.grounded = true; }
    this.cam(st, 6);
  },
  board(st, dt) {
    const D = st.D, ps = G.players, B = 0.74;
    if (st.beat === 0) { ps.forEach((p, i) => { const h = st.h[i]; if (p.pendingJump && !h.ready) { h.ready = true; h.hop = 1; Sfx.play('click'); } h.hop = Math.max(0, h.hop - dt * 3); }); if (st.h.every(h => h.ready)) { st.beat = 1; st.bt = 0; st.on = [false, false]; } st.h.forEach(h => { h.y = DV.top - Math.sin(h.hop * 3.14) * 14; }); return; }
    // the count: a springboard bounces three times (each press on the beat goes higher), a platform counts three and goes
    st.bt += dt; const n = Math.floor(st.bt / B), u = st.bt / B - n;
    ps.forEach((p, i) => { if (p.pendingJump) { const near = Math.round(st.bt / B), off = Math.abs(st.bt - near * B); if (near >= 1 && near <= 3 && off < 0.17 && !st.hit3[near + '' + i] && (D.spring || near === 3)) { st.hit3[near + '' + i] = true; st.beats[i]++; FX.word(off < 0.08 ? 'Perfect!' : 'Good!', st.h[i].x, st.h[i].y - 40, PCOL[i], 18); } } });
    if (n !== st.bn) { st.bn = n; Sfx.play(n >= 3 ? 'go' : 'beep'); if (D.spring && n > 0) Sfx.play('dvBoard', 1 + n * 0.12); }
    st.h.forEach((h, i) => { const amp = D.spring ? 18 + 26 * st.beats[i] : 0; h.y = DV.top - (D.spring ? Math.sin(u * Math.PI) * amp : 0); h.dip = D.spring ? Math.max(0, 1 - u * 5) + Math.max(0, u * 5 - 4.2) : n >= 2 ? u : 0; h.rot = 0; });
    // off they go: late pressers still make it, a moment after the beat
    if (st.bt > 3 * B + 0.16) { const both = st.beats.every(b => b >= (D.spring ? 3 : 1)); st.h.forEach((h, i) => { h.vy = -330 - (D.spring ? 60 * st.beats[i] : st.beats[i] ? 70 : -60); h.vx = (i ? -1 : 1) * 110; h.tail = []; if (!st.beats[i]) FX.word('Whoa!', h.x, h.y - 36, '#fff', 20); }); if (both) this.together(st, 600, DV.top - 40, 20); st.ph = 'fall'; st.t = 0; Sfx.play('whoosh'); st.beats = [0, 0]; }
  },
  fall(st, dt) {
    if (st.whale && st.whale.hold && !st.whale.up) return this.whaleStep(st, dt);
    const D = st.D, ps = G.players, W0 = st.water;
    st.h.forEach((h, i) => {
      const p = ps[i], o = st.h[1 - i], inp = p.input; if (h.wet) return this.dive(st, h, p, dt);
      h.bonk = Math.max(0, h.bonk - dt); h.tuck = approach(h.tuck, inp.down && !h.bonk && !h.flip ? 1 : 0, dt * 7);
      if (h.bonk <= 0) {
        h.vx += ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 2000 * dt; if (p.pendingJump && !h.flip && h.vy > 60) { h.flip = 0.001; h.fdir = h.vx < 0 ? -1 : 1; Sfx.play('dvFlip'); this.flipAt(st, h); }
      }
      h.vx *= Math.exp(-dt * (h.bonk ? 1.6 : 5.4)); if (h.flip) { h.flip += dt / 0.5; if (h.flip >= 1) h.flip = 0; }
      // both fall at the same pace; whoever got behind catches up by itself, only more slowly than with a dive
      const dy = o.wet ? 0 : o.y - h.y, gap = clamp(dy / 220, -0.2, 0.2) + clamp((dy - 230) / 500, 0, 0.45), want = D.v * (1 + h.tuck * 0.55 + (h.tuck ? 0 : gap));
      h.vy += (h.vy < 0 ? 820 : clamp((want - h.vy) * 7, -1600, 900)) * dt; h.x = clamp(h.x + h.vx * dt, DV.L, DV.R); h.y += h.vy * dt;
      h.rot = h.bonk ? h.rot + dt * 13 : h.flip ? h.fdir * 6.283 * (1 - Math.pow(1 - h.flip, 1.7)) : clamp(h.vx * 0.0011, -0.4, 0.4) * (1 - h.tuck) + 3.1416 * h.tuck;
      if (h.y > W0) this.enter(st, h, i);
    });
    this.hits(st, dt);
    if (st.k === 4) this.whaleStep(st, dt);
    if (st.moon > 0) { st.moon -= dt; G.slow = st.moon > 0 && !G.manual ? 0.5 : 1; }
    if (st.h.every(h => h.wet)) { if (!st.under) { st.under = st.t; } if (st.h.every(h => h.out) || st.t - st.under > 11) { st.under = 0; this.judge(st); } }
  },
  enter(st, h, i) {
    const o = st.h[1 - i], good = h.tuck > 0.75 && !h.bonk; h.wet = 0.001; h.y = st.water; h.inAt = st.T; h.clean = good; FX.splash(h.x, st.water, good ? 0.9 : 3, '#c9f2ff'); st.wave = 1; h.vy = good ? 560 : 260; h.flip = 0; h.rot = good ? 3.1416 : 0;
    if (good) { st.clean[i]++; this.say(st, 15, 'Clean!', h.x, st.water - 40, '#c9f2ff', 24); Sfx.play('dvRip'); } else { FX.word('SPLAT!', h.x, st.water - 46, '#ffffff', 28); Sfx.play('dvSplash', 1); fxShake(0.3); } rumble(i, 0.4, 0.6, 180);
    if (good && o.wet && o.clean && Math.abs(o.inAt - h.inAt) < DV.sync) this.together(st, 600, st.water - 80, 30);
  },
  // under water: swim any way you like; both on the shell open it
  dive(st, h, p, dt) {
    const i = p.input; h.wet += dt; h.vx += ((i.right ? 1 : 0) - (i.left ? 1 : 0)) * 900 * dt; h.vy += ((i.down ? 1 : 0) - (i.up || i.jump ? 1.25 : 0)) * 900 * dt - (h.wet > 1.1 ? 130 : 0) * dt; const k = Math.exp(-dt * 2.6); h.vx *= k; h.vy *= k;
    h.x = clamp(h.x + h.vx * dt, 180, 1020); h.y = clamp(h.y + h.vy * dt, st.water + (h.wet < 0.5 ? 0 : 14), st.water + 560); const sp = Math.hypot(h.vx, h.vy), a = sp > 50 ? Math.atan2(h.vx, -h.vy) : 0, d = Math.atan2(Math.sin(a - h.rot), Math.cos(a - h.rot)); h.rot += d * Math.min(1, dt * 6);
    if (Math.random() < dt * 9) FX.bubbles(h.x, h.y - 14, 1); h.out = h.wet > 2.6 && h.y < st.water + 18; if (h.out) { h.rot *= 0.8; }
  },
  flipAt(st, h) { // a flip on a line of light
    for (const q of st.items) if (q.k === 'flip' && q.ok[h.id] === null && Math.abs(h.y - q.y) < 105) {
      const off = Math.abs(h.y + h.vy * 0.06 - q.y), good = off < 62; q.ok[h.id] = good ? st.T : -9; if (!good) { FX.word('Early!', h.x, h.y - 40, '#fff', 17); return; }
      this.say(st, 5, off < 28 ? 'Perfect!' : 'Nice!', h.x, h.y - 40, PCOL[h.id], 19); FX.sparks(h.x, q.y, 12, PCOL[h.id], -1.57, 1.5, 300); const o = q.ok[1 - h.id]; if (o > 0 && st.T - o < DV.sync) { q.done = true; this.together(st, (st.h[0].x + st.h[1].x) / 2, q.y, 20); } return;
    }
  },
  hits(st, dt) {
    const t = st.T;
    for (const q of st.items) {
      if (q.k === 'gull' || q.k === 'bats') q.x = q.x0 + Math.sin(t * q.w + q.y) * q.a;
      if (q.k === 'rocket') { const d = q.y - Math.max(st.h[0].y, st.h[1].y); if (q.st === 0 && d < 900) { q.st = 0.001; Sfx.play('dvRocket'); } if (q.st > 0 && !q.boom) { q.st += dt; if (d < 240) { q.boom = true; q.bt = 0; } } if (q.boom && !q.over) { q.bt += dt; if (q.bt > 0.3 && !q.pop) { q.pop = true; Sfx.play('dvBoom'); FX.ring(q.x, q.y, 110, '#ffd98a', 7, 0.4); FX.sparks(q.x, q.y, 34, ['#ffd76a', '#ff8fa0', '#8fd8ff'][Math.floor(q.x) % 3], null, 0, 420); FX.flash(q.x, q.y, 60, '#ffdca0', 0.16); } if (q.bt > 0.6) q.over = true; } }
      for (const h of st.h) {
        if ((h.wet && q.k !== 'pearl') || (h.vy < 0 && q.k !== 'star' && !h.wet)) continue; const i = h.id, hy = h.y - 13;
        if (q.k === 'pair') { if (q.t[i] === null && hy > q.y) { const hit = Math.abs(h.x - q.xs[i]) < q.r + 9 && hy < q.y + 60; q.t[i] = hit ? t : -9; if (hit) { this.say(st, 10, '+10', h.x, q.y - 26, PCOL[i], 18); FX.ring(q.xs[i], q.y, 80, PCOL[i], 5, 0.35); Sfx.play('dvRing', st.streak); rumble(i, 0.1, 0.2, 60); const o = q.t[1 - i]; if (o > 0 && t - o < DV.sync) this.together(st, (q.xs[0] + q.xs[1]) / 2, q.y, 20); } else st.streak = 0; } }
        else if (q.k === 'heart') { if (q.t[i] === null && hy > q.y) { const hit = Math.abs(h.x - q.x) < q.r && hy < q.y + 60, o = q.t[1 - i]; q.t[i] = hit ? t : -9; if (hit && o > 0 && t - o < DV.sync + 0.1) { q.done = true; this.together(st, q.x, q.y, 40); Lumen.flash('#ffd98a', 0.22); } else if (hit && o === null) Sfx.play('dvRing', 0); else if (o !== null) { st.streak = 0; if (o > 0 || hit) FX.word('Both!', q.x, q.y - 20, '#fff', 20); } } }
        else if (q.k === 'flip') { if (hy > q.y + 75 && q.ok[i] === null) { q.ok[i] = -9; st.streak = 0; } }
        else if (q.k === 'star' || q.k === 'pearl') { if (!q.by && Math.hypot(h.x - q.x, hy - q.y) < q.r + 14) { q.by = 1; st.pts += 3; st.gotDive += 3; FX.glint(q.x, q.y); FX.sparks(q.x, q.y, 6, '#ffe08a', null, 0, 190); Pickups._c = Math.min(8, (Pickups._c || 0) + 1); Sfx.play('coin'); } }
        else if (q.k === 'gull' || q.k === 'bats') { if (Math.hypot(h.x - q.x, hy - q.y) < q.r + 12) { this.bonk(st, h, h.x < q.x ? -1 : 1); q.fl = 1; } }
        else if (q.k === 'balloon') { if (!q.by && Math.hypot(h.x - q.x, hy - q.y) < q.r + 14) { q.by = 1; h.vy = -170; this.say(st, 3, 'Pop!', q.x, q.y - 20, '#fff', 20); FX.shards(q.x, q.y, 14, ['#ff6b8a', '#ffd447', '#7fd0ff'], 260); Sfx.play('pop'); } }
        else if (q.k === 'rocket') { if (q.pop && !q.over && Math.hypot(h.x - q.x, hy - q.y) < 62) this.bonk(st, h, h.x < q.x ? -1 : 1); }
        else if (q.k === 'ledge') { const e = q.s < 0 ? DV.L - 40 + q.w : DV.R + 40 - q.w; if (hy > q.y - 16 && hy < q.y + 34 && (q.s < 0 ? h.x < e + 8 : h.x > e - 8)) { this.bonk(st, h, -q.s); h.vy = -190; FX.shards(h.x, q.y, 8, ['#7f8aa8', '#5b6688'], 220); } }
      }
    }
    // the shell on the bottom opens for two
    const c = st.clam; if (c && !c.open) { st.h.forEach((h, i) => { c.t[i] = h.wet && Math.hypot(h.x - c.x, h.y - c.y) < 74 ? 0 : c.t[i] + dt; }); if (c.t[0] < 0.25 && c.t[1] < 0.25) { c.open = 0.01; this.together(st, c.x, c.y - 30, 40); FX.bubbles(c.x, c.y, 16); } } else if (c && c.open) c.open = Math.min(1, c.open + dt * 3);
  },
  judge(st) {
    const q = clamp(st.gotDive / st.maxDive, 0, 1.15), base = 5.5 + q * 4.6, cl = st.h.map(h => (h.clean ? 0.4 : -0.5)); st.cards = [base + cl[0], base + (st.streak > 2 ? 0.5 : 0), base + cl[1]].map(v => clamp(Math.round(v * 2) / 2, 4, 10).toFixed(1)); st.ph = 'score'; st.t = 0; st.cheer = 1;
  },
  score(st, dt) {
    st.h.forEach((h, i) => { h.x += ((i ? 690 : 510) - h.x) * Math.min(1, dt * 3); h.y = st.water + 14 + Math.sin(st.t * 3 + i) * 2.5; h.vx = h.vy = 0; h.rot = 0; h.wet += dt; });
    const n = Math.floor(st.t / 0.35); if (n !== st.cn && n >= 1 && n <= 3) { st.cn = n; Sfx.play('dvCard', 1 + n * 0.12); } st.cheer = Math.max(st.cheer, 0.7);
    if (st.k === 4) { if (st.t % 0.3 < dt) confetti(500 + (st.t * 1370 % 200), st.water - 260); }
    if (st.t > (st.k === 4 ? 4 : 2.5) && !(st.wipe > 0)) { st.wipe = 1; st.cn = 0; Sfx.play('whoosh'); }
  },

  // ---------- the whale: it comes up under both of them and blows them back up to the moon
  whaleStep(st, dt) {
    const low = Math.max(st.h[0].y, st.h[1].y), w = st.whale, top = st.water - 620;
    if (!w) { if (low > st.water - 1600) { st.whale = { x: 600, y: st.water + 620, t: 0, up: false, hold: 0, ut: 0 }; Sfx.play('dvWhale'); HUD.say('Something huge is coming up…', 1.6); } return; }
    w.t += dt;
    if (w.up) { if (!w.apex && st.h[0].vy > -120) { w.apex = true; st.moon = 1; } w.ut += dt; w.y += (st.water + 700 - w.y) * Math.min(1, dt * 1.1); if (w.y > st.water + 560) w.gone = true; return; }
    w.y += (top - w.y) * Math.min(1, dt * 1.8); if (w.y < st.water + 60 && !w.splash) { w.splash = true; for (const s of [-170, -60, 60, 170]) FX.splash(600 + s, st.water, 4, '#c9f2ff'); Sfx.play('dvSplash', 1.4); fxShake(0.6); }
    if (!w.hold && st.h.some(h => h.y > w.y - 8)) { w.hold = 0.001; Cam.punch(0.05); fxShake(0.4); Sfx.play('dvBonk'); FX.word('Boing!', 600, w.y - 70, '#ffffff', 28); }
    if (!w.hold) return;
    // both land on its nose, it draws a deep breath ... and blows
    w.hold += dt; st.h.forEach((h, i) => { h.x += (576 + i * 48 - h.x) * Math.min(1, dt * 7); h.y += (w.y + 2 - Math.abs(Math.sin(w.hold * 8)) * 16 * Math.max(0, 1 - w.hold) - h.y) * Math.min(1, dt * 16); h.vx = h.vy = 0; h.rot *= 0.8; h.tuck = h.bonk = h.flip = 0; });
    if (w.hold > 1.15) { w.up = true; st.encore = true; Sfx.play('dvWhale'); Sfx.play('dvSplash', 1.5); Lumen.flash('#c9f2ff', 0.4); fxShake(0.8); Cam.punch(0.08); HUD.chapter('Up to the moon!', ''); st.h.forEach(h => { h.vy = -1980; }); st.items = st.items.filter(q => q.k === 'pearl'); dvBuild(st, DV_ENCORE, st.water); }
  },

  // ---------- the dolphins
  buildRide(st) {
    const S = 900, it = st.items, hoop = (x, y, x2, y2) => it.push({ k: 'hoop', x, xs: [x, x2 === undefined ? x : x2], ys: [y, y2 === undefined ? y : y2], y, both: x2 === undefined, r: x2 === undefined ? 84 : 62, t: [null, null] }), st5 = (n, x0, y0, x1, y1, up = 0) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); it.push({ k: 'star', x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u - Math.sin(u * 3.1416) * up, r: 24, t: [null, null] }); } }, buoy = x => it.push({ k: 'buoy', x, y: S, r: 26 }), jelly = (x, y) => it.push({ k: 'jelly', x, x0: x, y, y0: y, r: 26 });
    st5(5, 900, S + 90, 1250, S + 90, -90); hoop(1500, S - 120, 1500, S + 170); st5(5, 1750, S + 130, 2100, S + 130, 260); hoop(2350, S - 150); jelly(2650, S + 210); buoy(2850); st5(6, 2950, S + 60, 3400, S + 60, 270); hoop(3600, S + 230, 3600, S - 110); jelly(3900, S + 90); jelly(4060, S + 250); hoop(4350, S - 175); buoy(4640); buoy(4900); st5(5, 4980, S + 240, 5300, S + 240, 60); hoop(5560, S - 130, 5560, S + 210);
    jelly(5830, S + 130); jelly(5990, S + 280); st5(6, 6100, S + 60, 6560, S + 60, 290); hoop(6800, S - 190); buoy(7080); jelly(7250, S + 200); st5(5, 7350, S + 120, 7650, S + 120, 250); hoop(7900, S + 220, 7900, S - 130); hoop(8350, S - 200); st5(7, 8500, S + 60, 9000, S + 60, 330); it.sort((a, b) => a.x - b.x);
  },
  ride(st, dt) {
    const S = 900, D = st.D; if (st.t < 0.9) { st.h.forEach((h, i) => { h.x += D.v * dt; }); }
    st.h.forEach((h, i) => {
      const p = G.players[i], q = p.input, o = st.h[1 - i], inW = h.y > S; h.bonk = Math.max(0, h.bonk - dt); h.wet = inW ? h.wet + dt : 0;
      if (st.t >= 0.9) {
        const go = h.bonk ? 0 : 1; if (inW) { h.vy += ((q.down ? 1 : 0) - (q.jump || q.up ? 1 : 0)) * 1750 * go * dt; h.vy -= (h.y - S < 60 && !q.down ? -60 : 40) * dt; h.vy *= Math.exp(-dt * 1.7); } else h.vy += 1050 * dt;
        h.y += h.vy * dt; if (h.y > S + 330) { h.y = S + 330; h.vy = Math.min(0, h.vy); } const now = h.y > S; if (now !== inW) { FX.splash(h.x, S, clamp(Math.abs(h.vy) / 330, 0.5, 2), '#c9f2ff'); st.wave = 1; Sfx.play(now ? 'splash' : 'dvDolphin'); if (!now && h.vy < -430) { h.vy *= 1.06; st.cheer = 1; } }
        const gap = o.x - h.x + (i ? -90 : 90), v = D.v * (h.bonk ? 0.5 : 1 + clamp(gap / 420, -0.14, 0.42)); h.vx += (v - h.vx) * Math.min(1, dt * 4); h.x += h.vx * dt;
      }
      h.a = Math.atan2(h.vy, h.vx) * 0.8; h.rot = h.bonk ? Math.sin(h.bonk * 22) * 0.4 : 0; h.face = 1; const cx = h.x + 10, cy = h.y - 10;
      for (const g of st.items) {
        if (g.k === 'jelly') g.y = g.y0 + Math.sin(st.T * 1.2 + g.x0) * 34;
        if (g.x > cx + 120) break; if (g.x < cx - 200) continue;
        if (g.k === 'star') { if (!g.by && Math.hypot(cx - g.x, cy - g.y) < g.r + 18) { g.by = 1; st.pts += 3; st.gotDive += 3; FX.glint(g.x, g.y); FX.sparks(g.x, g.y, 6, '#ffe08a', null, 0, 190); Sfx.play('coin'); } }
        else if (g.k === 'hoop') { if (g.t[i] === null && cx > g.xs[i]) { const hit = Math.abs(cy - g.ys[i]) < g.r + 8; g.t[i] = hit ? st.T : -9; if (hit) { this.say(st, 10, '+10', cx, cy - 26, PCOL[i], 18); FX.ring(g.xs[i], g.ys[i], 100, g.both ? '#ffd76a' : PCOL[i], 5, 0.35); Sfx.play('dvRing', st.streak); const b = g.t[1 - i]; if (b > 0 && st.T - b < 0.6) { g.done = true; this.together(st, cx, (g.ys[0] + g.ys[1]) / 2, 20); } } else st.streak = 0; } }
        else if ((g.k === 'buoy' || g.k === 'jelly') && Math.hypot(cx - g.x, cy - g.y) < g.r + 15 && !h.bonk) { this.bonk(st, h, 0); h.vx = 60; h.vy = g.k === 'buoy' ? -260 : (cy < g.y ? -200 : 200); g.fl = 1; if (g.k === 'jelly') FX.word('Bzzt!', g.x, g.y - 30, '#d9a8ff', 20); }
      }
    });
    if (Math.max(st.h[0].x, st.h[1].x) > D.ride && !(st.wipe > 0)) { st.wipe = 1; st.cheer = 1; FX.word('What a ride!', st.h[0].x, 700, '#ffe08a', 30); Sfx.play('whoosh'); }
  },

  cam(st, k) {
    const a = st.h[0], b = st.h[1], D = st.D; let x, y, z;
    if (D.ride) { const up = Math.min(a.y, b.y) - 112, low = Math.max(a.y, b.y, 900) + 96, far = Math.abs(a.x - b.x); x = (a.x + b.x) / 2 + 175; y = clamp((a.y + b.y) / 2 + 20, 800, 1070); z = clamp(1.28 - Math.max(0, 648 - up) / 900 - Math.max(0, far - 160) / 900, 0.86, 1.3); const h = H / 2 / z; if (up < y - h || low > y + h) { z = clamp(H / (low - up), 0.6, z); y = clamp(y, low - H / 2 / z, up + H / 2 / z); } }
    else {
      const wet = a.wet && b.wet, mid = (a.y + b.y) / 2, dy = Math.abs(a.y - b.y), ship = st.k === 2 && st.ph === 'board'; x = 600 + ((a.x + b.x) / 2 - 600) * 0.45; z = clamp(Math.min(1.34, 720 / (Math.abs(a.x - b.x) + 330), 400 / (dy + 210)), 0.62, 1.34);
      y = st.ph === 'board' ? DV.top + (st.beat ? 0 : 30) : st.ph === 'score' ? st.water - 60 : wet ? clamp(mid + 20, st.water + 40, st.water + 400) : Math.min(mid + 105 / z, st.water + 40); if (st.ph === 'score') { x = 600; z = 1.25; } if (ship) { z = 0.8; y = DV.top - 150; } if (st.whale && !st.whale.up) { const w = st.whale; z = w.hold ? 0.78 : 0.86; y = w.hold ? w.y + 130 : mid + clamp(w.t * 140, 60, 210); } if (st.whale && st.whale.up && a.vy < 0 && !a.wet) y -= 170;
    }
    if (k === Infinity) st.cam = { x, y }; GAMES.look(x, y, z, k === Infinity ? k : st.ph === 'fall' || D.ride ? 9 : 5);
  },
};
