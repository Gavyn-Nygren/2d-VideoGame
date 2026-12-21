/* Pip & Bo - 11-1 Synchro Diving (rebuilt Dec 2026): five dives, each from somewhere higher, always falling side by side.
   1 The Twin Boards   sunset at the pool: bounce on the beat, one short dive
   2 The Night Tower   a tower far above the floodlit stadium: rings, balloons, gulls
   3 The Blimp         out over the city through clouds and fireworks, into the harbour
   4 Dolphin Express   the harbour by moonlight: each rides a dolphin, dives deep and leaps through hoops
   5 Moon Cliffs       down a gorge past ledges and bats; a whale comes up underneath and blows both up to the moon
   Falling: left and right steer, jump flips, down dives head first. Their own ring counts for each; both rings of a pair,
   a flip line or a gold heart ring taken together feed the streak. Nobody can jump off a board alone.
   The mode runs its own step (ownStep) with js/levels/world11/games-kit.js. Brain: js/cpu/levels/world11/synchro-diving.js */
'use strict';

const DV = {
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
    big: true, cam: { zoom: 1.3, min: 0.6, leash: false }, map: GAMES.field(340, 320), recordName: 'Synchro Diving 2', noTime: true,
    theme: { look: { rays: 0.14, vignette: 0.3 } },
    tip: 'Fall side by side! Fly through your own colour, and flip together on the lines of light.',
    howTo: ['Rings: orange for Pip, blue for Bo. Gold hearts need both.', 'Flip as you cross a line of light. Dive down just above the water.'],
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
  say(st, pts, words, x, y, col, size) { st.pts += pts; st.gotDive += pts; if (words) FX.word(words, x, y, col || C.gold, size || 22); },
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
      const gap = o.wet ? 0 : clamp((o.y - h.y) / 220, -0.16, 0.2), want = D.v * (1 + h.tuck * 0.55 + (h.tuck ? 0 : gap));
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
      if (q.k === 'rocket') { const d = q.y - Math.max(st.h[0].y, st.h[1].y); if (q.st === 0 && d < 900) { q.st = 0.001; Sfx.play('dvRocket'); } if (q.st > 0 && !q.boom) { q.st += dt; if (d < 240) { q.boom = true; q.bt = 0; } } if (q.boom && !q.over) { q.bt += dt; if (q.bt > 0.3 && !q.pop) { q.pop = true; Sfx.play('dvBoom'); FX.ring(q.x, q.y, 110, '#ffd98a', 7, 0.4); FX.sparks(q.x, q.y, 34, ['#ffd76a', '#ff8fa0', '#8fd8ff'][Math.floor(q.x) % 3], null, 0, 420); FX.flash(q.x, q.y, 100, '#fff2c4', 0.22); } if (q.bt > 0.6) q.over = true; } }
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
    if (D.ride) { const up = Math.min(a.y, b.y); const far = Math.abs(a.x - b.x); x = (a.x + b.x) / 2 + 175; y = clamp((a.y + b.y) / 2 + 20, 800, 1070); z = clamp(1.28 - Math.max(0, 760 - up) / 900 - Math.max(0, far - 160) / 900, 0.86, 1.3); }
    else {
      const wet = a.wet && b.wet, mid = (a.y + b.y) / 2, dy = Math.abs(a.y - b.y); x = 600 + ((a.x + b.x) / 2 - 600) * 0.45; z = clamp(Math.min(1.34, 720 / (Math.abs(a.x - b.x) + 330), 400 / (dy + 210)), 0.8, 1.34);
      y = st.ph === 'board' ? DV.top + (st.beat ? 0 : 30) : st.ph === 'score' ? st.water - 60 : wet ? clamp(mid + 20, st.water + 40, st.water + 400) : Math.min(mid + 105 / z, st.water + 40); if (st.ph === 'score') { x = 600; z = 1.25; } if (st.whale && !st.whale.up) { const w = st.whale; z = w.hold ? 0.78 : 0.86; y = w.hold ? w.y + 130 : mid + clamp(w.t * 140, 60, 210); } if (st.whale && st.whale.up && a.vy < 0) y -= 170;
    }
    if (k === Infinity) st.cam = { x, y }; GAMES.look(x, y, z, k === Infinity ? k : st.ph === 'fall' ? 9 : 5);
  },
};

/* ---------- paintings ---------- */
const DVart = {
  // one storey of a diving tower, 150 x 200, its middle at 0
  tower(c) {
    for (const s of [-1, 1]) Brush.beam(c, s * 62, 0, s * 62, 200, 15, '#c9d3e6', 3 + s); for (let k = 0; k < 2; k++) { Brush.beam(c, -60, 100 * k + 4, 60, 100 * k + 96, 6, '#8f9cbc', 5 + k); Brush.beam(c, 60, 100 * k + 4, -60, 100 * k + 96, 6, '#8f9cbc', 7 + k); Brush.beam(c, -66, 100 * k, 66, 100 * k, 10, '#aab6d0', k + 9); }
    c.strokeStyle = '#e8edf8'; c.lineWidth = 3.4; for (const x of [-15, 15]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 200); c.stroke(); } c.lineWidth = 2.6; for (let y = 7; y < 200; y += 14) { c.beginPath(); c.moveTo(-15, y); c.lineTo(15, y); c.stroke(); }
    for (const s of [-1, 1]) { c.fillStyle = '#ffd76a'; circleOn(c, s * 62, 50, 4); c.fill(); c.fillStyle = '#fff8dc'; circleOn(c, s * 62, 49, 2); c.fill(); }
  },
  banner(c, col, i) { c.fillStyle = Brush.dark(col, 0.35); c.fillRect(-42, -3, 84, 6); c.fillStyle = col; c.beginPath(); c.moveTo(-36, 0); c.lineTo(36, 0); c.lineTo(36, 116); c.lineTo(0, 98); c.lineTo(-36, 116); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(-36, 0, 12, 112); c.fillStyle = 'rgba(20,16,50,0.14)'; c.fillRect(18, 0, 18, 110); GAMES.star5(c, 0, 40, 22, '#fff6d8'); GAMES.star5(c, 0, 40, 13, Brush.lite(col, 0.25)); },
  board(c, spring) { // the walking side is y = 0, it sticks out to the right 140 px from its tower
    if (spring) { c.fillStyle = '#5a6788'; rrOn(c, 6, 6, 34, 20, 4); c.fill(); c.fillStyle = '#98a6c8'; circleOn(c, 34, 12, 8); c.fill(); c.fillStyle = '#3f7fe0'; rrOn(c, -10, -1, 158, 8, 4); c.fill(); c.fillStyle = '#8fc0ff'; c.fillRect(-6, -1, 150, 2.4); c.fillStyle = 'rgba(255,255,255,0.4)'; for (let i = 0; i < 16; i++) c.fillRect(40 + i * 6.4, 1.8, 2, 2); }
    else { Brush.boards(c, -10, 0, 156, 14, '#dfe6f2', 4, { row: 14, nails: 0 }); c.fillStyle = '#e2574c'; c.fillRect(118, 0, 28, 14); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-10, 0, 156, 2.4); Brush.beam(c, 0, 52, 84, 16, 9, '#8f9cbc', 2); }
    c.strokeStyle = '#e8edf8'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -34); c.lineTo(62, -34); c.quadraticCurveTo(72, -34, 72, -24); c.lineTo(72, 0); c.moveTo(-6, -18); c.lineTo(71, -18); c.stroke();
  },
  gull(c, t, bat) {
    const f = Math.sin(t * (bat ? 17 : 8)), wy = f * 13; c.lineJoin = 'round';
    if (bat) { c.fillStyle = '#4a3868'; c.strokeStyle = '#241a3c'; c.lineWidth = 1.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 6, -3); c.quadraticCurveTo(s * 18, -16 - wy, s * 33, -5 - wy); c.quadraticCurveTo(s * 27, 0 - wy * 0.6, s * 25, 6 - wy * 0.5); c.quadraticCurveTo(s * 18, 2, s * 14, 8); c.quadraticCurveTo(s * 9, 3, s * 5, 6); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#6b5490'; circleOn(c, 0, 0, 10); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 3, -8); c.lineTo(s * 8, -17); c.lineTo(s * 9, -5); c.fill(); c.fillStyle = '#ffe27a'; circleOn(c, s * 4, -1.5, 3); c.fill(); c.fillStyle = '#1a1230'; circleOn(c, s * 4, -1, 1.4); c.fill(); c.fillStyle = '#6b5490'; } c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-3, 4); c.lineTo(-1, 4); c.lineTo(-2, 7.5); c.moveTo(3, 4); c.lineTo(1, 4); c.lineTo(2, 7.5); c.fill(); return; }
    c.strokeStyle = '#5d6a86'; c.lineWidth = 1.5; c.fillStyle = '#c9d2e4'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -2); c.quadraticCurveTo(s * 17, -15 - wy, s * 36, -4 - wy); c.quadraticCurveTo(s * 20, -2 - wy * 0.4, s * 6, 7); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#434b63'; c.beginPath(); c.moveTo(s * 28, -7 - wy); c.lineTo(s * 36, -4 - wy); c.lineTo(s * 26, -2.5 - wy * 0.7); c.fill(); c.fillStyle = '#c9d2e4'; }
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 2, 10, 12, 0, 0, 6.3); c.fill(); c.stroke(); circleOn(c, 0, -10, 8); c.fill(); c.stroke(); c.fillStyle = '#ffb03a'; c.beginPath(); c.moveTo(-3.4, -8); c.lineTo(3.4, -8); c.lineTo(0, -1.5); c.fill(); c.fillStyle = '#20182c'; circleOn(c, -3.4, -11, 1.7); c.fill(); circleOn(c, 3.4, -11, 1.7); c.fill(); c.strokeStyle = '#20182c'; c.beginPath(); c.moveTo(-6, -15); c.lineTo(-1.6, -13.4); c.moveTo(6, -15); c.lineTo(1.6, -13.4); c.stroke();
  },
  balloons(c) { c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.2; const B = [[-17, 2, '#ff6b8a'], [17, 0, '#ffd447'], [0, -18, '#7fd0ff'], [-1, 9, '#a5e07a']]; for (const [x, y] of B) { c.beginPath(); c.moveTo(x, y + 14); c.quadraticCurveTo(x * 0.4, 36, 0, 54); c.stroke(); } for (const [x, y, col] of B) { const g = c.createRadialGradient(x + 5, y - 7, 2, x, y, 18); g.addColorStop(0, Brush.lite(col, 0.6)); g.addColorStop(0.5, col); g.addColorStop(1, Brush.dark(col, 0.3)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 14.5, 17, 0, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(x + 5, y - 8, 2.4, 4, 0.5, 0, 6.3); c.fill(); } c.fillStyle = '#c98b4e'; rrOn(c, -7, 52, 14, 10, 3); c.fill(); },
  ledge(c, w) { // sticks out to the right from x = 0, its top at 0
    const R = Brush.rng(w * 7 + 3), pt = [[-40, 4], [w * 0.4, 0], [w - 14, 1], [w, 9], [w - 10, 22], [w * 0.72, 34], [w * 0.45, 58], [w * 0.2, 84], [-40, 120]]; c.beginPath(); pt.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); const g = c.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, '#7c88b4'); g.addColorStop(0.5, '#4c5588'); g.addColorStop(1, '#262b55'); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 0; i < w / 9; i++) { const x = R(-20, w), y = R(12, 80); c.fillStyle = R() < 0.5 ? 'rgba(170,185,235,0.22)' : 'rgba(16,14,50,0.28)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R(14, 34), y + R(-5, 5)); c.lineTo(x + R(4, 20), y + R(8, 18)); c.closePath(); c.fill(); } c.restore();
    c.strokeStyle = '#1b1c44'; c.lineWidth = 2; c.beginPath(); pt.forEach(p => c.lineTo(p[0], p[1])); c.stroke(); Brush.grass(c, -30, w - 4, () => 4, 12, ['#3f8f7a', '#5fbf8f', '#8fe0a8'], w); c.fillStyle = '#4fa886'; for (let x = -30; x < w - 4; x += 9) { c.beginPath(); c.ellipse(x, 5, 9, 5.6, 0, 0, 6.3); c.fill(); }
    for (let i = 0; i < 4; i++) { const x = R(10, w - 30); c.strokeStyle = '#3f8f7a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 20); c.quadraticCurveTo(x + R(-8, 8), 50, x + R(-6, 6), R(58, 96)); c.stroke(); } Brush.flowers(c, 0, w - 16, () => 1, ['#ffd1f0', '#fff6cf', '#a8e8ff'], w, 26);
  },
  // a wall of the gorge, 260 x 900, its edge on the right at about x = 236
  cliff(c, w, h, R, p, near) {
    const e = y => 226 + Math.sin(y / h * 6.283 * 2) * 14 + Math.sin(y / h * 6.283 * 5 + 1) * 8, A = near ? ['#6a75a6', '#39406f', '#1d2049'] : ['#5a6a9c', '#46558a', '#38467a'];
    c.beginPath(); c.moveTo(0, 0); for (let y = 0; y <= h; y += 12) c.lineTo(e(y), y); c.lineTo(0, h); c.closePath(); const g = c.createLinearGradient(0, 0, 240, 0); g.addColorStop(0, A[2]); g.addColorStop(0.7, A[1]); g.addColorStop(1, A[0]); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 90; i++) { const x = R(0, 230), y = R(0, h), q = R(16, 52), a = R(0.1, 0.26), lit = R() < 0.5 && x > 90; p(y, 60, Y => { c.fillStyle = lit ? 'rgba(170,190,245,' + a + ')' : 'rgba(12,12,44,' + a + ')'; c.beginPath(); c.moveTo(x, Y); c.lineTo(x + q, Y + R(-9, 9) * 0); c.lineTo(x + q * 0.8, Y + q * 0.7); c.lineTo(x + q * 0.1, Y + q * 0.9); c.closePath(); c.fill(); }); }
    for (let i = 0; i < 16; i++) { const y = i * h / 16; c.strokeStyle = 'rgba(12,12,44,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y + 12); c.quadraticCurveTo(120, y - 6, 240, y + 10); c.stroke(); c.strokeStyle = 'rgba(170,190,245,0.2)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, y + 15); c.quadraticCurveTo(120, y - 3, 240, y + 13); c.stroke(); } c.restore();
    if (near) for (let i = 0; i < 13; i++) { const y = (i + R(0.1, 0.9)) * h / 13, s = R(24, 50), k = R.int(0, 2), sd = i * 7; p(y, 90, Y => { const x = e(((Y % h) + h) % h) - 8; if (k === 0) Brush.fern(c, x, Y, s, { leaf: '#3c9080' }, sd); else if (k === 1) Brush.bush(c, x - 8, Y, s * 0.8, { leaf: '#2f7a78', berry: '#ff9fd8' }, sd); else for (let j = 0; j < 5; j++) { c.strokeStyle = ['#2f7a6a', '#4fa886'][j & 1]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 6 + j * 3, Y - 20); c.quadraticCurveTo(x + j * 5 - 4, Y + s * 0.6, x - 5 + j * 4, Y + s + j * 9); c.stroke(); } }); }
  },
  whale(c) { // upright, its nose at 0, 0
    const g = c.createLinearGradient(-190, 0, 190, 0); g.addColorStop(0, '#24407c'); g.addColorStop(0.5, '#4f7fc4'); g.addColorStop(1, '#2d4f92'); c.lineJoin = 'round';
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.fillStyle = '#2b4a8a'; c.strokeStyle = '#142a5c'; c.lineWidth = 4; c.beginPath(); c.moveTo(150, 330); c.bezierCurveTo(260, 330, 330, 420, 320, 540); c.bezierCurveTo(270, 500, 200, 490, 150, 470); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    const body = () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(120, 0, 196, 110, 196, 300); c.bezierCurveTo(196, 520, 150, 700, 110, 760); c.lineTo(-110, 760); c.bezierCurveTo(-150, 700, -196, 520, -196, 300); c.bezierCurveTo(-196, 110, -120, 0, 0, 0); c.closePath(); };
    body(); c.fillStyle = g; c.fill(); c.save(); body(); c.clip(); c.fillStyle = '#dfeaf6'; c.beginPath(); c.moveTo(-108, 100); c.quadraticCurveTo(0, 60, 108, 100); c.bezierCurveTo(150, 260, 130, 560, 90, 780); c.lineTo(-90, 780); c.bezierCurveTo(-130, 560, -150, 260, -108, 100); c.fill(); c.strokeStyle = 'rgba(80,110,160,0.45)'; c.lineWidth = 5; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 23, 118 + Math.abs(i) * 3); c.quadraticCurveTo(i * 28, 420, i * 18, 780); c.stroke(); }
    c.strokeStyle = '#16305f'; c.lineWidth = 6; c.beginPath(); c.moveTo(-172, 170); c.quadraticCurveTo(-110, 96, 0, 88); c.quadraticCurveTo(110, 96, 172, 170); c.stroke(); const R = Brush.rng(5); for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(190,220,255,' + R(0.1, 0.35) + ')'; circleOn(c, R(-180, 180), R(6, 90), R(2, 6)); c.fill(); } c.restore(); body(); c.strokeStyle = '#142a5c'; c.lineWidth = 5; c.stroke();
    for (const s of [-1, 1]) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(s * 146, 190, 17, 20, 0, 0, 6.3); c.fill(); c.strokeStyle = '#142a5c'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#16203e'; circleOn(c, s * 145, 186, 10); c.fill(); c.fillStyle = '#fff'; circleOn(c, s * 145 + 4, 181, 3.6); c.fill(); c.fillStyle = 'rgba(255,150,190,0.45)'; c.beginPath(); c.ellipse(s * 132, 226, 17, 9, 0, 0, 6.3); c.fill(); }
  },
  dolphin(c, pink) { // Pip's is a pink one, Bo's a blue one
    const P = pink ? ['#7a2a55', '#ee7fa6', '#ffb3c8', '#fff2f4', '#d9638f'] : ['#22407a', '#4f7fd0', '#7fb0ea', '#eaf6ff', '#4470bd'];
    c.lineJoin = 'round'; c.strokeStyle = P[0]; c.lineWidth = 2.4; const g = c.createLinearGradient(0, -22, 0, 20); g.addColorStop(0, P[1]); g.addColorStop(0.55, P[2]); g.addColorStop(1, P[3]);
    c.fillStyle = P[4]; c.beginPath(); c.moveTo(-58, 0); c.quadraticCurveTo(-78, -4, -90, -20); c.quadraticCurveTo(-92, -4, -80, 2); c.quadraticCurveTo(-92, 8, -88, 22); c.quadraticCurveTo(-74, 8, -56, 8); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-14, -18); c.quadraticCurveTo(-22, -36, -36, -40); c.quadraticCurveTo(-32, -26, -34, -14); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = g; c.beginPath(); c.moveTo(-64, 2); c.bezierCurveTo(-40, -22, 6, -28, 40, -14); c.quadraticCurveTo(50, -9, 54, -4); c.lineTo(72, -1); c.quadraticCurveTo(76, 3, 70, 6); c.lineTo(50, 9); c.bezierCurveTo(24, 22, -30, 18, -64, 4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = P[4]; c.beginPath(); c.moveTo(16, 10); c.quadraticCurveTo(10, 28, -8, 32); c.quadraticCurveTo(-4, 18, 0, 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#16203e'; circleOn(c, 40, -5, 3.2); c.fill(); c.fillStyle = '#fff'; circleOn(c, 41, -6.2, 1.2); c.fill(); c.strokeStyle = P[0]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(70, 3); c.quadraticCurveTo(58, 7, 48, 3); c.stroke();
  },
  // under water: 1200 x 640
  under(c, w, h, kind) {
    const P = { pool: ['#3fc4e8', '#1f86c4', '#165a9a'], harbour: ['#2a78a8', '#15507e', '#0c2c54'], lagoon: ['#2fc0b8', '#157a94', '#123c6c'] }[kind], g = c.createLinearGradient(0, 0, 0, h); P.forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; c.fillRect(0, 0, w, h); const R = Brush.rng(kind.length * 13);
    for (let i = 0; i < 12; i++) { const x = R(-60, w), k = R(24, 70); c.fillStyle = 'rgba(235,255,255,' + R(0.03, 0.09) + ')'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + k, 0); c.lineTo(x + k * 1.7 - 130, h); c.lineTo(x - 150, h); c.closePath(); c.fill(); }
    if (kind === 'pool') {
      c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1.4; for (let x = 0; x <= w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 560); c.stroke(); } for (let y = 0; y < 570; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = 'rgba(10,40,96,0.55)'; for (const x of [300, 600, 900]) { c.fillRect(x - 12, 40, 24, 470); c.fillRect(x - 46, 440, 92, 24); }
      c.fillStyle = '#bfe6f4'; c.fillRect(0, 560, w, 80); for (let x = 0; x < w; x += 40) for (let y = 0; y < 2; y++) { c.fillStyle = (x / 40 + y) & 1 ? 'rgba(60,140,200,0.5)' : 'rgba(255,255,255,0.35)'; c.fillRect(x, 560 + y * 34, 39, 33); }
      for (const x of [90, 1110]) { c.fillStyle = '#e8fbff'; circleOn(c, x, 210, 26); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, x, 210, 17); c.fill(); c.strokeStyle = '#8fb8d0'; c.lineWidth = 5; circleOn(c, x, 210, 27); c.stroke(); } GAMES.star5(c, 600, 250, 74, 'rgba(255,255,255,0.14)');
      for (const [x, r] of [[210, 26], [1000, 22]]) { c.fillStyle = '#ffcf3f'; c.beginPath(); c.ellipse(x, 552, r, r * 0.6, 0, 0, 6.3); c.fill(); circleOn(c, x + r * 0.6, 552 - r * 0.7, r * 0.45); c.fill(); c.fillStyle = '#ff8a3a'; c.beginPath(); c.ellipse(x + r * 1.05, 552 - r * 0.64, r * 0.22, r * 0.12, 0, 0, 6.3); c.fill(); c.fillStyle = '#20182c'; circleOn(c, x + r * 0.68, 552 - r * 0.82, 2); c.fill(); }
    } else {
      const f = Brush.ridge(kind === 'lagoon' ? 8 : 4, w, 560, 34, 4), sand = kind === 'lagoon' ? '#7fc6b0' : '#6f8fa0'; for (let i = 0; i < 9; i++) Brush.rock(c, R(0, w), f(R(0, w)) - 14, R(46, 120), { mid: kind === 'lagoon' ? '#3f8a94' : '#3f6484', moss: kind === 'lagoon' ? '#6fe0b0' : '#3f9a80' }, i + 3);
      Brush.hill(c, w, h, f, { top: sand, bot: Brush.dark(sand, 0.35), rim: Brush.lite(sand, 0.4), tex: 'sand', seed: 4 });
      for (let i = 0; i < 26; i++) { const x = R(0, w), y = f(x) + 8, k = R(60, 190); if (Math.abs(x - 600) < 130) continue; c.strokeStyle = R.pick(kind === 'lagoon' ? ['#4fe0b8', '#2fb8a8', '#8ff0c8'] : ['#2f8a6a', '#3fa87a', '#226a5c']); c.lineWidth = R(3, 7); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - 22, y - k * 0.4, x + 24, y - k * 0.7, x + R(-14, 14), y - k); c.stroke(); }
      for (let i = 0; i < 16; i++) { const x = R(0, w), y = f(x) + 12, col = R.pick(['#ff8fa8', '#ffb35c', '#c58fff', '#ffe07a']); if (Math.abs(x - 600) < 110) continue; for (let k = 0; k < 6; k++) { const a = -1.57 + (k - 2.5) * 0.3, l = R(18, 42); c.strokeStyle = Brush.dark(col, 0.12); c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); c.fillStyle = Brush.lite(col, 0.3); circleOn(c, x + Math.cos(a) * l, y + Math.sin(a) * l, 5); c.fill(); } }
      if (kind === 'harbour') { c.save(); c.translate(230, 566); c.rotate(-0.12); Brush.boards(c, -120, -76, 240, 80, '#6b5a52', 8, { row: 14 }); Brush.beam(c, -20, -70, 6, -190, 10, '#5d4a42', 3); Brush.beam(c, -46, -150, 60, -168, 7, '#5d4a42', 4); c.fillStyle = '#14283c'; for (const x of [-70, -10, 50]) { circleOn(c, x, -38, 13); c.fill(); } c.restore(); c.strokeStyle = '#4b5a70'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(960, 430); c.lineTo(980, 560); c.moveTo(930, 520); c.quadraticCurveTo(964, 586, 1026, 512); c.moveTo(930, 454); c.lineTo(994, 446); c.stroke(); circleOn(c, 958, 416, 14); c.lineWidth = 7; c.stroke(); }
      else for (const [x, k] of [[190, 1], [330, 0.7], [890, 0.8], [1030, 1.1]]) { for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * 0.34, l = (60 + (i * 37 % 40)) * k; c.save(); c.translate(x, f(x) + 12); c.rotate(a + 1.57); const q = c.createLinearGradient(-10, 0, 10, 0); q.addColorStop(0, '#8fd8ff'); q.addColorStop(0.5, '#eafcff'); q.addColorStop(1, '#5fb0f0'); c.fillStyle = q; c.beginPath(); c.moveTo(-9 * k, 0); c.lineTo(-9 * k, -l * 0.8); c.lineTo(0, -l); c.lineTo(9 * k, -l * 0.8); c.lineTo(9 * k, 0); c.closePath(); c.fill(); c.restore(); } }
    }
  },
  shell(c, top) { c.lineJoin = 'round'; const g = c.createLinearGradient(0, -60, 0, 0); g.addColorStop(0, '#ffc8e0'); g.addColorStop(1, '#d97fb4'); c.fillStyle = g; c.strokeStyle = '#7d3a6a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-62, 0); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6, b = a + Math.PI / 12, r = 66; if (i < 6) c.quadraticCurveTo(Math.cos(b) * (r + 14), Math.sin(b) * (top ? 66 : 34), Math.cos(a + Math.PI / 6) * r, Math.sin(a + Math.PI / 6) * (top ? 54 : 24)); } c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(125,58,106,0.5)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { const a = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 8, -2); c.lineTo(Math.cos(a) * 60, Math.sin(a) * (top ? 50 : 22)); c.stroke(); } },
  blimp(c) { // the bag's middle at 0, 0, 1000 wide
    const bag = () => { c.beginPath(); c.ellipse(0, 0, 500, 150, 0, 0, 6.3); }; for (const s of [-1, 1]) { c.fillStyle = '#c4483f'; c.beginPath(); c.moveTo(-400, s * 60); c.lineTo(-545, s * 168); c.lineTo(-560, s * 60); c.lineTo(-470, 0); c.closePath(); c.fill(); }
    bag(); c.fillStyle = '#e8ecf6'; c.fill(); c.save(); bag(); c.clip(); c.fillStyle = '#e2574c'; c.fillRect(-510, -22, 1020, 52); c.fillStyle = '#ffc53d'; c.fillRect(-510, 30, 1020, 10); const g = c.createLinearGradient(0, -150, 0, 150); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(20,24,80,0.6)'); c.fillStyle = g; c.fillRect(-510, -160, 1020, 320); c.strokeStyle = 'rgba(60,70,120,0.25)'; c.lineWidth = 3; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(i * 40, 0, Math.abs(500 - Math.abs(i) * 60), 150, 0, i < 0 ? 1.57 : -1.57, i < 0 ? 4.71 : 1.57); c.stroke(); } c.restore();
    c.fillStyle = '#fff6e2'; c.font = '46px "Lilita One", "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUMMER GAMES', 0, 5); c.strokeStyle = '#8f9cbc'; c.lineWidth = 4; for (const x of [-190, -80, 80, 190]) { c.beginPath(); c.moveTo(x, 140); c.lineTo(x * 0.9, 210); c.stroke(); }
    Brush.boards(c, -240, 204, 480, 92, '#7d5a48', 5, { row: 18 }); c.fillStyle = '#4a3340'; c.fillRect(-246, 198, 492, 9); c.fillStyle = '#ffd98a'; for (let i = 0; i < 9; i++) { rrOn(c, -222 + i * 50, 222, 34, 30, 6); c.fill(); } c.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 9; i++) c.fillRect(-218 + i * 50, 226, 26, 5);
  },
};

/* ---------- drawing ---------- */
const DV_LOOKS = [
  { day: 1, dayCol: '#ffe9dc', sun: [700, 250], sunCol: '#ffb36a', rays: 0.3, mist: 0, shadowTint: '#4a2050' },
  { day: 0.86, dayCol: '#ccd6ff', sun: [250, 90], sunCol: '#cfe0ff', rays: 0.08, mist: 0, shadowTint: '#141a48' },
  { day: 0.86, dayCol: '#ccd2ff', sun: [730, 80], sunCol: '#dfe6ff', rays: 0.06, mist: 0, shadowTint: '#1a1448' },
  { day: 0.9, dayCol: '#cfe4ff', sun: [700, 90], sunCol: '#e6f0ff', rays: 0.12, mist: 0, shadowTint: '#0e2450' },
  { day: 0.88, dayCol: '#d2dcff', sun: [560, 130], sunCol: '#f2ecff', rays: 0.16, mist: 0.1, mistCol: '#8fa8e8', shadowTint: '#141642' },
];
Object.assign(MODES.dive, {
  // where something hangs on the screen when it slides par times as fast as the divers do
  far(x, y, par) { const z = Cam.z; return [W / 2 + (x - Cam.x - W / z / 2) * z * par, H / 2 + (y - Cam.y - H / z / 2) * z * par, z]; },
  puffs(st, n, y0, y1, par, w0, a, pal, seed) { // clouds between two heights
    const span = (y1 - y0) / n; for (let i = 0; i < n; i++) { const h = hash(i, seed), y = y0 + (i + (h % 97) / 97) * span, x = 600 + ((h >>> 7) % 1000 - 500) / 500 * 760 / par * 0.9, w = w0 * (0.7 + ((h >>> 17) % 100) / 140), [X, Y, z] = this.far(x + (reduceMotion ? 0 : st.T * 7 * par), y, par), s = w * z * par, k = (h >>> 3) % 3; if (Y < -s * 0.4 || Y > H + s * 0.4 || X < -s || X > W + s) continue; const cv = GAMES.pic('dvPuff' + pal.id + k, 420, 220, 0.8, c => Brush.cloud(c, 210, 140, 360, pal, 11 + k * 5)); ctx.globalAlpha = a; ctx.drawImage(cv, X - s * 0.58, Y - s * 0.32, s * 1.17, s * 0.61); ctx.globalAlpha = 1; }
  },
  backdrop() {
    const st = G.mst, k = st.k; if (G.mode !== 'play' && st.T === 0) this.cam(st, Infinity); if (st.look !== k) { st.look = k; Lumen.look(DV_LOOKS[k]); } const t = reduceMotion ? 0 : st.T, base = st.water - 60;
    if (k === 0) {
      GAMES.sky('dv0', [[0, '#3a3f8f'], [0.28, '#8a5aa8'], [0.52, '#f0808a'], [0.74, '#ffb873'], [1, '#ffe2a0']], { sun: [700, 268, 40, '#ffcf7a'], streaks: 14, seed: 5 });
      this.puffs(st, 9, st.water - 3300, st.water - 300, 0.16, 1500, 0.95, { id: 'a', lite: '#ffd9b8', mid: '#f39a9a', dark: '#a8629c' }, 3);
      GAMES.strip('dvCity0', { par: 0.1, w: 1500, h: 360, y: 40, vy: 0.13, cy: base, seed: 11 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#b0688e', min: 70, max: 190, k: 0.3, haze: '#ffb08a', n: 27 }); GAMES.city(c, w, h, R, p, { col: '#7d4a80', min: 40, max: 120, k: 0.32, haze: '#f08a86', n: 24 }); });
      this.stadium(st, base, 0.1, t);
    } else if (k === 1 || k === 2) {
      const T = clamp((st.h[0].y - DV.top) / st.D.drop, 0, 1); GAMES.sky('dvNight' + k, k === 1 ? [[0, '#0d1340'], [0.45, '#253078'], [0.8, '#5a4c9c'], [1, '#c07a9c']] : [[0, '#0a0f34'], [0.5, '#1c2f70'], [0.85, '#34609c'], [1, '#7fa8c8']], { moon: k === 1 ? [250, 104, 34, '#e8ecff'] : [730, 92, 30, '#f4eedc'], stars: 210, seed: 9 + k, streaks: 7 });
      if (k === 2) { for (let i = 0; i < 3; i++) GAMES.beam(170 + i * 310, H + 60, Math.sin(t * 0.35 + i * 2.1) * 0.42, 720, 150, '#a8c4ff', 0.16); GAMES.fireworks(st.T, 4, [90, 60, 780, 220]); }
      this.puffs(st, k === 1 ? 10 : 16, DV.top - 900, st.water - 900, 0.22, 1300, 0.8, { id: 'n', lite: '#8f96d8', mid: '#5560ac', dark: '#2c3478' }, 5 + k);
      GAMES.strip('dvCityF' + k, { par: 0.07, w: 1500, h: 380, y: 60, vy: k === 1 ? 0.07 : 0.045, cy: base, seed: 21 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#3f4a90', min: 80, max: 230, k: 0.26, haze: '#8a6cae', n: 30 }); });
      GAMES.strip('dvCityN' + k, { par: 0.16, w: 1700, h: 420, y: 70, vy: k === 1 ? 0.13 : 0.09, cy: base, seed: 31 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#28306c', min: 70, max: 270, k: 0.22, haze: '#4c4a90', n: 26 }); });
      if (k === 1) this.stadium(st, base, 0.34, t); else this.harbour(st, base, t);
      this.puffs(st, k === 1 ? 8 : 15, DV.top - 500, st.water - 1100, 0.55, 640, 0.5, { id: 'n', lite: '#8f96d8', mid: '#5560ac', dark: '#2c3478' }, 15 + k);
    } else if (k === 3) this.moonSea(st, t);
    else this.gorge(st, t);
    return true;
  },
  stadium(st, base, dim, t) {
    const y0 = -210, h = 560, w = 1500, q = GAMES.spot(0.5, 0.5, base), z = Cam.z, s = 1 + (z - 1) * 0.35, Y = H / 2 + (y0 + q.y - H / 2) * s; if (Y < H) {
      const X = W / 2 + (q.x - w / 2) * s; const key = 'dvStand' + (dim > 0.2 ? 'n' : 'd');
      ctx.save(); ctx.translate(X, Y); ctx.scale(s, s);
      GAMES.crowd(key, 0, 0, w, h, t, st.cheer, (c, up) => {
        c.fillStyle = dim > 0.2 ? '#28305e' : '#6a5486'; c.fillRect(0, 60, w, h); Brush.boards(c, 0, 48, w, 16, dim > 0.2 ? '#4a5590' : '#b8788e', 3, { row: 16 }); for (let i = 0; i < 9; i++) GAMES.bunting(c, i * w / 9, 48, (i + 1) * w / 9, 48, 14, ['#ff7f48', '#ffd447', '#639cff', '#f4f1ea', '#5fb56b'], 9);
        GAMES.stand(c, 0, 70, w, { rows: 14, rh: 30, s: 1.15, dim, step: dim > 0.2 ? '#4f5c98' : '#8a6a9a', up, seed: 5 }); c.fillStyle = dim > 0.2 ? '#1c2450' : '#4a3a70'; c.fillRect(0, 490, w, 70); for (let i = 0; i < 12; i++) { const x = i * 125; c.fillStyle = ['#ff7f48', '#ffd447', '#4f86d8', '#5fb56b'][i & 3]; rrOn(c, x + 6, 496, 113, 34, 5); c.fill(); for (let j = 0; j < 3; j++) GAMES.star5(c, x + 34 + j * 28, 513, 8, 'rgba(255,255,255,0.8)'); } c.fillStyle = dim > 0.2 ? '#7f9ccc' : '#f0c8a8'; c.fillRect(0, 534, w, 26); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(0, 534, w, 3);
      }); ctx.restore();
      for (const fx of [0.17, 0.4, 0.62, 0.84]) { const x = X + fx * w * s, y = Y + 50 * s, cv = GAMES.pic('dvFlood', 90, 230, 1, c => GAMES.flood(c, 45, 228, 180)); ctx.drawImage(cv, x - 45 * s, y - 226 * s, 90 * s, 230 * s); if (dim > 0.2) { const g = softPuff('#fff6d0'), r = 62 * s; ctx.globalAlpha = 0.42; ctx.drawImage(g, x - r, y - 196 * s - r, r * 2, r * 2); ctx.globalAlpha = 1; GAMES.beam(x, y - 194 * s, Math.PI + (0.5 - fx) * 1.1, 520, 330, '#fff2cc', 0.11); } }
    }
  },
  harbour(st, base, t) {
    // the bay under the city: water with the lights standing in it, piers, boats
    const q = GAMES.spot(0.3, 0.34, base), Y = 300 + q.y; if (Y > H + 40) return; const g = ctx.createLinearGradient(0, Y, 0, Y + 330); g.addColorStop(0, '#5a86b8'); g.addColorStop(0.3, '#2c5590'); g.addColorStop(1, '#14305e'); ctx.fillStyle = g; ctx.fillRect(0, Y, W, H);
    for (let i = 0; i < 46; i++) { const h = hash(i, 5), x = (h % 1000) / 1000 * W, l = 26 + (h >>> 10) % 70, y = Y + 5 + ((h >>> 5) % 100) * 0.7 + Math.sin(t * 1.4 + i) * 2; ctx.fillStyle = ['rgba(255,217,138,0.5)', 'rgba(255,184,106,0.42)', 'rgba(191,228,255,0.45)'][i % 3]; ctx.fillRect(x + Math.sin(t * 2 + i) * 3, y, 3, l * 0.5); ctx.fillRect(x - 5 + Math.sin(t * 2.4 + i) * 4, y + l * 0.55, 13, 2); }
    GAMES.strip('dvBoats', { par: 0.3, w: 1400, h: 150, y: 232, vy: 0.34, cy: base, seed: 8 }, (c, w, h, R, p) => { for (let i = 0; i < 8; i++) { const x = (i + R(0.2, 0.8)) * w / 8, s = R(0.7, 1.15), sd = R.int(1, 900), kind = i % 3; p(x, 90, X => this.boat(c, X, 122, s, kind, sd)); } });
  },
  boat(c, x, y, s, kind, seed) {
    const R = Brush.rng(seed), col = R.pick(['#c9524a', '#3f7fc0', '#e8b04a', '#4f9f78', '#e8ecf6']); c.save(); c.translate(x, y); c.scale(s, s);
    if (kind === 0) { c.strokeStyle = '#6b4a36'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, -100); c.stroke(); for (const [d, a] of [[-1, 1], [1, 0.8]]) { c.fillStyle = a === 1 ? '#f4ecd8' : '#d8c8b8'; c.beginPath(); c.moveTo(d * 4, -98); c.quadraticCurveTo(d * 40 * a, -50, d * 44 * a, -16); c.lineTo(d * 4, -16); c.fill(); } }
    else if (kind === 1) { c.fillStyle = '#e8ecf6'; rrOn(c, -34, -36, 52, 26, 4); c.fill(); c.fillStyle = '#ffd98a'; for (let i = 0; i < 3; i++) { rrOn(c, -29 + i * 16, -31, 11, 11, 3); c.fill(); } c.fillStyle = col; c.fillRect(20, -46, 11, 32); c.fillStyle = '#2a2f4c'; c.fillRect(20, -46, 11, 6); }
    else { c.fillStyle = '#8a5a35'; for (let i = 0; i < 4; i++) c.fillRect(-26 + i * 15, -22, 10, 14); c.strokeStyle = '#4a3a4a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-36, -8); c.lineTo(-20, -58); c.lineTo(30, -12); c.stroke(); c.fillStyle = '#ffd98a'; circleOn(c, -20, -58, 4); c.fill(); }
    const g = c.createLinearGradient(0, -14, 0, 12); g.addColorStop(0, col); g.addColorStop(1, Brush.dark(col, 0.5)); c.fillStyle = g; c.beginPath(); c.moveTo(-58, -14); c.lineTo(62, -16); c.quadraticCurveTo(54, 8, 40, 11); c.lineTo(-44, 11); c.quadraticCurveTo(-56, 2, -58, -14); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-55, -10, 110, 2.6); c.fillStyle = 'rgba(210,235,255,0.55)'; c.fillRect(-60, 10, 118, 2.5); c.restore();
  },
  moonSea(st, t) {
    GAMES.sky('dvMoon', [[0, '#101a50'], [0.4, '#2a4690'], [0.7, '#5f8cc0'], [0.86, '#b8c8d8']], { moon: [700, 96, 44, '#f8f2dc'], stars: 170, seed: 14, streaks: 10 });
    const S = 900, sy = Cam.sy(S), f = p => { const q = GAMES.spot(p, p, 900); return q.y; };
    GAMES.strip('dvHillsM', { par: 0.05, w: 1600, h: 260, y: 118 + f(0.05) * 0, vy: 0.2, cy: 900, seed: 3 }, (c, w, h) => { Brush.range(c, w, h, { base: 170, amp: 70, n: 4, col: '#3f5c9c', lite: '#6f90c8', dark: '#2a3f7c', seed: 6 }); });
    GAMES.strip('dvCityM', { par: 0.12, w: 1700, h: 240, y: 118, vy: 0.32, cy: 900, seed: 41 }, (c, w, h, R, p) => { GAMES.city(c, w, h, R, p, { col: '#2f3f80', min: 40, max: 150, k: 0.26, haze: '#6a86bc', n: 30 }); });
    const br = GAMES.strip('dvBridge', { par: 0.24, w: 2100, h: 300, y: 82, vy: 0.5, cy: 900, seed: 4 }, (c, w, h) => {
      c.fillStyle = '#26346c'; c.fillRect(0, 214, w, 13); c.fillStyle = '#5a74b4'; c.fillRect(0, 213, w, 3); for (let x = 0; x < w; x += 26) { c.fillStyle = '#1c2858'; c.fillRect(x, 226, 4, 10); } c.fillStyle = '#1c2858'; c.fillRect(0, 235, w, 4);
      for (const x of [350, 1050, 1750]) { for (const d of [-16, 16]) Brush.beam(c, x + d, 300, x + d * 0.7, 12, 13, '#3a4c90', x); for (let j = 0; j < 5; j++) Brush.beam(c, x - 14, 40 + j * 44, x + 14, 40 + j * 44, 6, '#4a60a8', j); c.strokeStyle = '#8fa8e0'; c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x, 16); c.quadraticCurveTo(x + d * 140, 180, x + d * 350, 190); c.stroke(); } c.lineWidth = 1.5; for (let j = -8; j <= 8; j++) { const u = Math.abs(j) / 8.6, y = (1 - u) * (1 - u) * 16 + 2 * u * (1 - u) * 180 + u * u * 190; c.beginPath(); c.moveTo(x + j * 40, y); c.lineTo(x + j * 40, 214); c.stroke(); } c.fillStyle = '#ff6a5a'; circleOn(c, x, 8, 4); c.fill(); }
      for (let x = 20; x < w; x += 58) { c.fillStyle = 'rgba(255,217,138,0.35)'; circleOn(c, x, 203, 7); c.fill(); c.fillStyle = '#fff2c4'; circleOn(c, x, 203, 2.6); c.fill(); }
    });
    // the sea out to the skyline
    const Y = Math.min(sy, H / 2 + (322 + (GAMES.spot(0.2, 0.5, 900)).y - H / 2) * Cam.z ** 0.3); const g = ctx.createLinearGradient(0, Y, 0, Math.max(Y + 10, sy)); g.addColorStop(0, '#9ab8d8'); g.addColorStop(0.25, '#4f7cb4'); g.addColorStop(1, '#234a88'); ctx.fillStyle = g; ctx.fillRect(0, Y, W, H - Y);
    for (let i = 0; i < 60; i++) { const h = hash(i, 9), u = (i % 12) / 12, y = Y + 4 + u * u * Math.max(4, sy - Y - 8), w = 20 + u * 70, x = 700 + ((h % 200) - 100) * (0.35 + u * 1.2) + Math.sin(t * 1.7 + i) * 8; ctx.fillStyle = `rgba(255,246,214,${0.5 - u * 0.24})`; ctx.fillRect(x - w / 2, y, w, 1.6 + u * 1.8); }
    GAMES.strip('dvBoatsM', { par: 0.45, w: 2300, h: 150, y: 214, vy: 0.75, cy: 900, seed: 18 }, (c, w, h, R, p) => { for (let i = 0; i < 9; i++) { const x = (i + R(0.2, 0.8)) * w / 9, s = R(0.6, 0.95), sd = R.int(1, 900), kd = i % 3; p(x, 90, X => this.boat(c, X, 122, s, kd, sd)); } });
    // below: two banks of kelp, sliding at their own pace
    const D = H - sy; if (D > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, sy, W, D); ctx.clip(); const u = ctx.createLinearGradient(0, sy, 0, sy + 470); u.addColorStop(0, '#5fb4dc'); u.addColorStop(0.35, '#2f86bc'); u.addColorStop(1, '#154a86'); ctx.fillStyle = u; ctx.fillRect(0, sy, W, D);
      GAMES.strip('dvDeep0', { par: 0.35, w: 1500, h: 400, y: 236, vy: 1.0, cy: 960, blur: 3, seed: 24 }, (c, w, h, R, p) => { const F = Brush.ridge(5, w, 260, 80, 4); Brush.hill(c, w, h, F, { top: '#4a94bc', bot: '#1f5a8c', rim: '#8fd0e8', tex: 'sand', seed: 2 }); for (let i = 0; i < 40; i++) { const x = R(0, w), l = R(60, 170), q = R(-20, 20); p(x, 40, X => { c.strokeStyle = '#3fa0b0'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, F(x) + 8); c.bezierCurveTo(X - q, F(x) - l * 0.4, X + q, F(x) - l * 0.7, X, F(x) - l); c.stroke(); }); } });
      GAMES.strip('dvDeep1', { par: 0.7, w: 2400, h: 640, y: 44, vy: 1.0, cy: 960, seed: 25 }, (c, w, h, R, p) => { c.save(); c.scale(2, 1); c.restore(); for (let i = 0; i < 2; i++) { const cv = document.createElement('canvas'), m = c.getTransform().a; cv.width = 1200 * m; cv.height = 640 * m; const d = cv.getContext('2d'); d.scale(m, m); DVart.under(d, 1200, 640, 'harbour'); d.globalCompositeOperation = 'destination-in'; const f = d.createLinearGradient(0, 330, 0, 480); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); d.fillStyle = f; d.fillRect(0, 0, 1200, 640); c.save(); if (i) { c.translate(2400, 0); c.scale(-1, 1); } c.drawImage(cv, 0, 0, 1200, 640); c.restore(); } });
      ctx.restore();
    }
  },
  gorge(st, t) {
    GAMES.sky('dvGorge', [[0, '#161a54'], [0.4, '#3a3f96'], [0.72, '#7a64b8'], [1, '#c890c0']], { stars: 220, seed: 17, streaks: 6 });
    // the giant moon stands still however far they fall; it swells when the whale throws them at it
    st.moonBig = st.moonBig || 0; const up = st.encore && st.whale && st.whale.up && st.h[0].vy < 500 && st.water - st.h[0].y > 900 ? 1 : 0; st.moonBig += (up - st.moonBig) * 0.03; const r = 108 + st.moonBig * 74, mx = 480 - (Cam.cx - 600) * 0.05, my = 178 + st.moonBig * 60, cv = GAMES.pic('dvBigMoon', 720, 720, 1, c => Brush.sky(c, 720, 720, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']], { moon: [360, 360, 120, '#f6ecd4'], streaks: 0 })); ctx.drawImage(cv, mx - 3 * r, my - 3 * r, r * 6, r * 6); st.moonAt = [mx, my, r];
    this.puffs(st, 12, DV.top - 700, st.water - 300, 0.2, 1500, 0.55, { id: 'g', lite: '#c0b4f0', mid: '#7a78c8', dark: '#454a98' }, 23);
    // the walls behind, and the falls between them
    for (const s of [0, 1]) for (const [p, X, w, a] of [[0.3, 236, 300, 'far'], [0.52, 70, 330, 'mid']]) { ctx.save(); if (s) { ctx.translate(W, 0); ctx.scale(-1, 1); } const z = Cam.z, sc = 1 + (z - 1) * p, h = 900, off = (((-(Cam.cy) * p + (s ? 330 : 0) + (a === 'mid' ? 200 : 0)) % h) + h) % h, H2 = h * sc, cx = X - w - (Cam.cx - 600) * p * (s ? -1 : 1) + (a === 'mid' ? 60 : 0); for (let y = off * sc - H2; y < H; y += H2) ctx.drawImage(GAMES.pic('dvWall' + a, 260, 900, 1, c => { DVart.cliff(c, 260, 900, Brush.rng(a === 'mid' ? 51 : 61), (yy, hf, fn) => Brush.wrap(900, yy, hf, fn), false); c.globalCompositeOperation = 'source-atop'; c.fillStyle = a === 'mid' ? 'rgba(70,80,160,0.3)' : 'rgba(120,110,196,0.55)'; c.fillRect(0, 0, 260, 900); }), cx, y, w * sc, H2 + 1); if (a === 'mid') this.fall2(cx + w * sc * 0.72, 26, t, s); ctx.restore(); }
    this.puffs(st, 8, DV.top + 500, st.water - 500, 0.6, 560, 0.35, { id: 'g', lite: '#c0b4f0', mid: '#7a78c8', dark: '#454a98' }, 33);
  },
  // a waterfall down the whole screen at x
  fall2(x, w, t, sd) { const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(160,200,255,0.1)'); g.addColorStop(0.5, 'rgba(214,236,255,0.62)'); g.addColorStop(1, 'rgba(160,200,255,0.1)'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, 0, w, H); ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 16; i++) { const h = hash(i, 40 + sd), y = ((h % 700) + t * (300 + h % 160) - Cam.cy * 0.5) % 700; ctx.fillRect(x - w / 2 + (h >>> 9) % w, ((y + 700) % 700) - 80, 2, 46 + (h >>> 4) % 50); } },

  // one picture repeated down a wall in the level's own space
  wall(key, x, w, h, y0, y1, flip, paint) { const cv = GAMES.pic(key, w, h, 1.2, c => { const R = Brush.rng(9); paint(c, w, h, R, (y, half, fn) => Brush.wrap(h, y, half, fn)); }), a = Math.max(y0, Cam.y), b = Math.min(y1, Cam.y + H / Cam.z); for (let y = y0 + Math.floor((a - y0) / h) * h; y < b; y += h) { const cut = Math.min(h, y1 - y); if (cut <= 0) break; ctx.save(); if (flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); } else ctx.translate(x, y); ctx.drawImage(cv, 0, 0, cv.width, cv.height * cut / h, 0, 0, w, cut + 0.6); ctx.restore(); } },
  see(y, m = 160) { return y > Cam.y - m && y < Cam.y + H / Cam.z + m; },
  draw() {
    const st = G.mst, t = reduceMotion ? 0 : st.T; if (st.D.ride) { this.drawRide(st, t); return; }
    const k = st.k, y1 = st.water + 24;
    // what stands at both sides
    if (k <= 1) for (const s of [0, 1]) {
      this.wall('dvTower', s ? 960 : 90, 150, 200, DV.top + 13, y1, s, c => { c.translate(75, 0); DVart.tower(c); }); const n = Math.ceil(st.D.drop / 480);
      for (let i = 0; i < n; i++) { const y = DV.top + 170 + i * 480; if (this.see(y)) { const x = s ? 1035 : 165, col = ['#ff7f48', '#ffd447', '#4f86d8', '#5fb56b'][(i + s) & 3]; GAMES.put(GAMES.art('dvBan' + (i + s & 3), 100, 130, (c, w, h) => { c.translate(50, 6); DVart.banner(c, col, i); }), x - 50, y, 100, 130); } if (k === 1 && this.see(y - 220)) Lumen.lamp(s ? 1035 : 165, y - 220, 190, '#ffd98a', 0.4); }
    } else if (k === 2) for (const s of [0, 1]) this.scraper(st, s, y1, t);
    else for (const s of [0, 1]) { const X = s ? DV.R + 26 : DV.L - 286; this.wall('dvCliff', X, 260, 900, DV.top - 34, st.water + 70, s, (c, w, h, R, p) => DVart.cliff(c, w, h, R, p, true)); }
    this.boards(st, t);
    if (k === 4) { const z = Cam.z, m = st.moonAt; if (m) Lumen.lamp(Cam.x + m[0] / z, Cam.y + m[1] / z, m[2] * 2.1 / z, '#fff0d0', 0.34); }
    if (k === 4 && this.see(DV.top)) for (const s of [0, 1]) { const x = s ? 1000 : 200; GAMES.put(GAMES.art('dvPine', 170, 190, c => { Brush.tree(c, 62, 184, 170, { leaf: '#2f6f78' }, 4, 'pine'); Brush.bush(c, 126, 186, 40, { leaf: '#3f8f7a', berry: '#ffd1f0' }, 6); }), s ? x - 10 : x - 150, DV.top - 214, 170, 190); }
    if (st.water - Cam.y < H / Cam.z + 260) this.jury(st, t);
    for (const q of st.items) if (this.see(q.y, 260)) this.item(st, q, t, -1);
    if (st.whale) this.drawWhale(st, t);
    // the ribbons they pull
    st.h.forEach(h => this.ribbon(st, h));
    st.h.forEach(h => this.diver(st, h, t));
    if (st.h.some(h => h.flip) || st.ph === 'fall') this.rush(st, t);
  },
  ribbon(st, h) { const a = h.tail, n = a.length; if (n < 3) return; const gold = st.streak > 2, col = gold ? '#ffd447' : PCOL[h.id]; ctx.lineCap = 'round'; for (const [w, c, al] of [[13, col, 0.25], [6, col, 0.8], [2, '#ffffff', 0.7]]) { ctx.strokeStyle = c; for (let i = 1; i < n; i++) { const u = i / n; ctx.globalAlpha = al * u * u; ctx.lineWidth = w * (0.25 + 0.75 * u); ctx.beginPath(); ctx.moveTo(a[i - 1][0], a[i - 1][1]); ctx.lineTo(a[i][0], a[i][1]); ctx.stroke(); } } ctx.globalAlpha = 1; if (gold) Lumen.lamp(h.x, h.y - 13, 120, '#ffd98a', 0.5); else if (h.wet || st.k) Lumen.lamp(h.x, h.y - 13, 130, h.wet ? '#dff6ff' : '#fff2dc', h.wet ? 0.7 : 0.34); },
  diver(st, h, t) {
    const o = st.h[1 - h.id], g = [clamp((o.x - h.x) / 120, -1, 1), clamp((o.y - h.y) / 120, -1, 1)], b = { gaze: g, vx: 0, vy: h.vy, face: h.face };
    if (h.wet) { if (st.ph === 'score') GAMES.hero(h.id, h.x, h.y + 8, Object.assign(b, { pose: 'swim', mood: 'happy', air: true, vy: 0, hands: [[-15, -34 + Math.sin(t * 9) * 3], [15, -34 - Math.sin(t * 9) * 3]] })); else GAMES.hero(h.id, h.x, h.y, Object.assign(b, { pose: 'swim', air: true, vx: 90, vy: 0, rot: h.rot, face: h.vx < 0 ? -1 : 1 })); return; }
    if (st.ph === 'board') { const wait = !st.beat; GAMES.hero(h.id, h.x, h.y + (h.dip || 0) * 8, Object.assign(b, { air: h.y < DV.top - 6, vy: 0, mood: h.ready ? 'happy' : null, sy: 1 - (h.dip || 0) * 0.16, sx: 1 + (h.dip || 0) * 0.1, hands: wait && !h.ready ? null : [[-13, -24 - Math.sin(t * 8) * 2], [13, -24 + Math.sin(t * 8) * 2]] })); return; }
    if (h.bonk > 0) { GAMES.hero(h.id, h.x, h.y, Object.assign(b, { air: true, rot: h.rot, stun: true, mood: 'scared' })); return; }
    if (st.whale && st.whale.hold && !st.whale.up) { GAMES.hero(h.id, h.x, h.y, Object.assign(b, { vy: 0, mood: st.whale.hold > 0.7 ? 'scared' : 'wow', shade: false, hands: st.whale.hold > 0.7 ? [[-14, -26 + Math.sin(t * 30)], [14, -26 - Math.sin(t * 30)]] : null })); return; }
    const f = h.flip, k = h.tuck, w = Math.sin(t * 13 + h.id) * 2.4; let hands = [[-16 - Math.abs(h.vx) * 0.004, -20 + w], [16, -20 - w]];
    if (f) hands = [[-8, -7], [8, -7]]; else if (k > 0.3) hands = [[-4, -38], [4, -38]]; else if (Math.abs(o.x - h.x) < 60 && Math.abs(o.y - h.y) < 30) { const d = o.x > h.x ? 1 : -1; hands[d > 0 ? 1 : 0] = [(o.x - h.x) / 2, -16]; }
    GAMES.hero(h.id, h.x, h.y, Object.assign(b, { air: true, rot: h.rot, hands, sx: f ? 1.06 : 1 - k * 0.06, sy: f ? 0.88 : 1 + k * 0.1, mood: st.streak > 2 ? 'happy' : k > 0.5 ? 'fierce' : st.moon > 0 ? 'wow' : null }));
  },
  // the air rushing past
  rush(st, t) { const v = Math.max(st.h[0].vy, st.h[1].vy), a = clamp((v - 230) / 420, 0, 0.5); if (a <= 0 || reduceMotion) return; const y0 = Cam.y, vh = H / Cam.z; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const h = hash(i, 71), x = Cam.x + (h % 1000) / 1000 * W / Cam.z, sp = vh + 300, y = ((((h >>> 8) % 900) - y0 * (1.4 + (h % 5) * 0.12)) % sp + sp) % sp; ctx.globalAlpha = a * (0.3 + (h >>> 20) % 50 / 90); ctx.fillRect(x, y0 + y - 150, 1.5, 46 + v * 0.13); } ctx.globalAlpha = 1; },
  boards(st, t) {
    if (!this.see(DV.top, 420)) return; const k = st.k, b = st.h;
    if (k === 2) { const y = DV.top - 204 - Math.sin(t * 0.8) * 0, cv = GAMES.pic('dvBlimp', 1140, 480, 1, c => { c.translate(575, 170); DVart.blimp(c); }); ctx.drawImage(cv, 25, y - 170, 1140, 480); for (const s of [0, 1]) { ctx.save(); ctx.translate(s ? 840 : 360, DV.top); ctx.scale(s ? -1 : 1, 1); ctx.fillStyle = '#4a3340'; ctx.fillRect(-30, 0, 90, 9); ctx.fillStyle = '#ffb15c'; ctx.fillRect(-30, 0, 90, 2.5); ctx.strokeStyle = '#c9a88a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-28, 9); ctx.lineTo(40, -90); ctx.moveTo(56, 9); ctx.lineTo(60, -90); ctx.stroke(); ctx.restore(); } for (let i = 0; i < 9; i += 2) Lumen.lamp(395 + i * 50, DV.top - 170, 120, '#ffd98a', 0.5); return; }
    if (k === 4) { for (const s of [0, 1]) { ctx.save(); ctx.translate(s ? DV.R + 40 : DV.L - 40, DV.top); ctx.scale(s ? -1 : 1, 1); GAMES.put(GAMES.art('dvLedge230', 300, 150, c => { c.translate(44, 16); DVart.ledge(c, 200); }), -44, -16, 300, 150); ctx.restore(); } return; }
    for (const s of [0, 1]) { const h = b[s], dip = st.ph === 'board' ? h.dip || 0 : Math.sin(st.t * 30) * Math.exp(-st.t * 4) * 0.8; ctx.save(); ctx.translate(s ? 960 : 240, DV.top); ctx.scale(s ? -1 : 1, 1); if (k === 0) ctx.transform(1, dip * 0.05, 0, 1, 0, 0); GAMES.put(GAMES.art('dvBoard' + k, 200, 110, c => { c.translate(20, 42); DVart.board(c, k === 0); }), -20, -42, 200, 110); ctx.restore(); }
  },
  // two skyscrapers on the way down to the harbour
  scraper(st, s, y1, t) {
    const Y = st.water - (s ? 2500 : 3100), x = s ? 976 : -76, w = 300; if (Cam.y + H / Cam.z < Y - 140) return;
    this.wall('dvScraper' + s, x, w, 480, Y, y1, false, (c, w, h, R) => { const g = c.createLinearGradient(0, 0, w, 0), a = s ? ['#5a5a9c', '#343a78', '#262c62'] : ['#1f2a5a', '#30407c', '#5a72b0']; a.forEach((q, i) => g.addColorStop(i / 2, q)); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 40) { c.fillStyle = 'rgba(10,14,44,0.4)'; c.fillRect(0, y + 34, w, 6); c.fillStyle = 'rgba(190,210,255,0.2)'; c.fillRect(0, y + 33, w, 1.5); for (let i = 0; i < 7; i++) { const X = 14 + i * 40, on = R() < 0.27, q = R(); c.fillStyle = on ? R.pick(['#ffd98a', '#ffc56a', '#ffe9b8', '#bfe4ff']) : '#1a2350'; rrOn(c, X, y + 6, 30, 23, 2); c.fill(); if (on) { c.fillStyle = 'rgba(60,30,40,0.55)'; if (q < 0.25) { circleOn(c, X + 10 + q * 40, y + 17, 4); c.fill(); c.fillRect(X + 5 + q * 40, y + 21, 10, 8); } else if (q < 0.5) c.fillRect(X, y + 6, 10, 23); else if (q < 0.7) { for (let j = 0; j < 4; j++) c.fillRect(X, y + 8 + j * 4, 30, 1.5); } } else { c.fillStyle = 'rgba(150,180,240,0.16)'; c.beginPath(); c.moveTo(X + 4, y + 29); c.lineTo(X + 14, y + 6); c.lineTo(X + 22, y + 6); c.lineTo(X + 12, y + 29); c.fill(); } } } c.fillStyle = s ? 'rgba(20,20,60,0.4)' : 'rgba(180,205,255,0.25)'; c.fillRect(s ? 0 : w - 4, 0, 4, h); });
    if (this.see(Y, 200)) { GAMES.put(GAMES.art('dvRoof' + s, 330, 150, c => { c.translate(15, 148); c.fillStyle = '#4a5594'; c.fillRect(-8, -14, 316, 16); c.fillStyle = '#7f90cc'; c.fillRect(-8, -14, 316, 3); Brush.beam(c, 60, -14, 66, -66, 6, '#6b4a36', 1); Brush.beam(c, 118, -14, 112, -66, 6, '#6b4a36', 2); Brush.boards(c, 54, -112, 70, 48, '#9a6844', 3, { up: true, row: 10 }); c.fillStyle = '#c9524a'; c.beginPath(); c.moveTo(48, -112); c.lineTo(89, -140); c.lineTo(130, -112); c.fill(); c.fillStyle = '#3a447c'; rrOn(c, 170, -46, 80, 32, 3); c.fill(); c.fillStyle = '#ffd98a'; rrOn(c, 184, -40, 18, 26, 2); c.fill(); c.strokeStyle = '#8fa0d8'; c.lineWidth = 3; c.beginPath(); c.moveTo(274, -14); c.lineTo(274, -110); c.stroke(); c.fillStyle = '#ff6a5a'; circleOn(c, 274, -112, 5); c.fill(); for (let i = 0; i < 5; i++) GAMES.fan(c, 140 + i * 9 + i * i * 3, -15, 1.1, Brush.rng(i + 5 + s * 9), true, 0.1); }), x - 15, Y - 148, 330, 150); Lumen.lamp(x + 180, Y - 30, 130, '#ffd98a', 0.6); }
    // a sign of light on the wall, now and then
    for (let i = 0; i < 4; i++) { const y = Y + 330 + i * 700; if (!this.see(y) || y > st.water - 200) continue; const X = s ? x - 26 : x + w - 8, col = ['#ff8fa0', '#7fd8ff', '#ffd447', '#a5f0b4'][(i + s * 2) & 3]; ctx.fillStyle = '#1a2048'; rr(X, y - 74, 34, 150, 8); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); for (let j = 0; j < 4; j++) GAMES.star5(ctx, X + 17, y - 54 + j * 36, 10, Math.floor(t * 4 + j) % 4 ? col : '#ffffff'); Lumen.lamp(X + 17, y, 150, col, 0.5); }
  },
  item(st, q, t, half) {
    const T = st.T;
    if (q.k === 'pair') for (const i of [0, 1]) { const v = q.t[i], ok = v > 0, age = ok ? T - v : 0; if (ok && age > 0.5) continue; const s = ok ? 1 + age * 1.6 : 1 + Math.sin(t * 4 + i) * 0.02; GAMES.hoop(q.xs[i], q.y, (q.r + 6) * s, v === -9 ? '#8a90a8' : PCOL[i], half, t + i, { a: ok ? 1 - age * 2 : v === -9 ? 0.4 : 1 }); if (half < 0 && v === null) { Lumen.lamp(q.xs[i], q.y, 120, PCOL[i], 0.35); const y = q.y - 70 + Math.sin(t * 5) * 4; ctx.fillStyle = PCOL[i]; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(q.xs[i] - 11, y); ctx.lineTo(q.xs[i], y + 9); ctx.lineTo(q.xs[i] + 11, y); ctx.lineTo(q.xs[i], y + 17); ctx.fill(); ctx.globalAlpha = 1; } }
    else if (q.k === 'heart') { const v = Math.max(q.t[0] || 0, q.t[1] || 0), age = q.done ? T - v : 0; if (age > 0.6) return; const lost = !q.done && q.t[0] !== null && q.t[1] !== null; GAMES.hoop(q.x, q.y, (q.r + 10) * (1 + age), lost ? '#8a90a8' : '#ffcb3d', half, t, { a: lost ? 0.4 : 1 - age * 1.6 }); if (half < 0 && !lost) { Lumen.lamp(q.x, q.y, 190, '#ffd98a', 0.6); if (!q.done) { const s = 1 + Math.sin(t * 5) * 0.08; GAMES.put(GAMES.art('dvHeart', 60, 56, c => { c.translate(30, 28); const H2 = () => { c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-30, -2, -20, -24, 0, -9); c.bezierCurveTo(20, -24, 30, -2, 0, 20); c.closePath(); }; H2(); const g = c.createLinearGradient(0, -20, 0, 20); g.addColorStop(0, '#ffb0c4'); g.addColorStop(1, '#f0506e'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a1f3f'; c.lineWidth = 2.6; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(9, -9, 3, 5, 0.6, 0, 6.3); c.fill(); }), q.x - 30 * s, q.y - 80 - 28 * s, 60 * s, 56 * s); } } }
    else if (q.k === 'flip') { if (half > 0) return; const a = q.done ? Math.max(0, 1 - (T - Math.max(...q.ok)) * 2) : q.ok[0] === -9 && q.ok[1] === -9 ? 0.25 : 1; if (a <= 0) return; ctx.globalAlpha = a; const x0 = DV.L + 6, w = DV.R - DV.L - 12, g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, 'rgba(190,255,214,0)'); g.addColorStop(0.12, '#bfffd8'); g.addColorStop(0.88, '#bfffd8'); g.addColorStop(1, 'rgba(190,255,214,0)'); ctx.fillStyle = g; const p = 0.75 + 0.25 * Math.sin(t * 9); ctx.globalAlpha = a * 0.16 * p; ctx.fillRect(x0, q.y - 26, w, 52); ctx.globalAlpha = a * 0.4; ctx.fillRect(x0, q.y - 6, w, 12); ctx.globalAlpha = a; ctx.fillRect(x0, q.y - 1.8, w, 3.6); for (let i = 0; i < 7; i++) { const x = x0 + 66 + i * (w - 132) / 6; ctx.save(); ctx.translate(x, q.y - 16); ctx.rotate(t * 3.2 + i); ctx.strokeStyle = '#eafff2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 9, 0.6, 5.4); ctx.stroke(); ctx.fillStyle = '#eafff2'; ctx.beginPath(); ctx.moveTo(12.5, -4); ctx.lineTo(9, 4.5); ctx.lineTo(3.4, -3.4); ctx.fill(); ctx.restore(); } ctx.globalAlpha = 1; for (const x of [420, 600, 780]) Lumen.lamp(x, q.y, 150, '#a8ffd0', 0.35 * a); }
    else if (q.k === 'star' || q.k === 'pearl') { if (half > 0 || q.by) return; if (q.k === 'pearl') { ctx.drawImage(softPuff('#dff6ff'), q.x - 20, q.y - 20, 40, 40); ctx.fillStyle = '#f4f0ff'; circle(q.x, q.y + Math.sin(t * 2 + q.x) * 3, 8.5); ctx.fill(); ctx.fillStyle = 'rgba(190,170,230,0.6)'; circle(q.x - 2, q.y + 2 + Math.sin(t * 2 + q.x) * 3, 5.5); ctx.fill(); ctx.fillStyle = '#fff'; circle(q.x + 3, q.y - 3 + Math.sin(t * 2 + q.x) * 3, 2.4); ctx.fill(); } else { const s = Math.cos(t * 3 + q.x * 0.02 + q.y * 0.01); GAMES.put(GAMES.art('dvStar', 40, 40, c => { GAMES.star5(c, 20, 21, 17, '#a86a10'); GAMES.star5(c, 20, 20, 15.5, '#ffcb3d'); GAMES.star5(c, 21.5, 18.5, 9, '#fff0b0'); }), q.x - 20 * Math.max(0.25, Math.abs(s)), q.y - 20 + Math.sin(t * 3 + q.y) * 2, 40 * Math.max(0.25, Math.abs(s)), 40); } }
    else if (half > 0) return;
    else if (q.k === 'gull' || q.k === 'bats') { const f = Math.floor(t * 14 + q.x0) % 8, bat = q.k === 'bats', cv = GAMES.art('dv' + q.k + f, 90, 70, c => { c.translate(45, 36); DVart.gull(c, f / 8 * 6.283 / (bat ? 17 : 8), bat); }), one = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.rotate(clamp(Math.cos(T * q.w + q.y) * q.w * 0.12, -0.3, 0.3)); ctx.scale(s, s); GAMES.put(cv, -45, -36, 90, 70); ctx.restore(); }; one(q.x, q.y, 1.15); if (bat) { one(q.x - 34, q.y - 24 + Math.sin(t * 5) * 5, 0.7); one(q.x + 36, q.y - 16 - Math.sin(t * 5) * 5, 0.66); } }
    else if (q.k === 'balloon') { if (!q.by) GAMES.put(GAMES.art('dvBalloons', 80, 110, c => { c.translate(40, 42); DVart.balloons(c); }), q.x - 48, q.y - 46 + Math.sin(t * 2 + q.x) * 4, 96, 132); }
    else if (q.k === 'rocket') this.rocket(st, q, t);
    else if (q.k === 'ledge') { const x = q.s < 0 ? DV.L - 40 : DV.R + 40; ctx.save(); ctx.translate(x, q.y); ctx.scale(q.s < 0 ? 1 : -1, 1); GAMES.put(GAMES.art('dvLedge' + q.w, q.w + 100, 150, c => { c.translate(44, 16); DVart.ledge(c, q.w); }), -44, -16, q.w + 100, 150); ctx.restore(); if (hash(q.w, 3) & 1) { const lx = x - q.s * (q.w - 50); GAMES.put(GAMES.art('dvLantern', 40, 60, c => { Brush.lamp ? Brush.lamp(c, 20, 58, 52, {}, 2) : 0; }), lx - 20, q.y - 58, 40, 60); Lumen.lamp(lx, q.y - 44, 170, '#ffd08a', 0.8); } }
  },
  rocket(st, q, t) {
    if (!q.st || q.over) return; if (!q.boom) { const u = Math.min(1, q.st / 0.9), e = 1 - Math.pow(1 - u, 2), Y = q.y + (1 - e) * 620, p = 0.5 + 0.5 * Math.sin(t * 16); ctx.strokeStyle = `rgba(255,210,150,${0.3 + p * 0.3})`; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.arc(q.x, q.y, 62, t * 2, t * 2 + 6.28); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = 'rgba(255,190,120,0.16)'; circle(q.x, q.y, 62); ctx.fill(); ctx.strokeStyle = 'rgba(255,214,150,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q.x, Y + 20); ctx.lineTo(q.x + Math.sin(t * 9) * 3, Y + 120); ctx.stroke(); ctx.fillStyle = '#e2574c'; rr(q.x - 5, Y - 14, 10, 30, 4); ctx.fill(); ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.moveTo(q.x - 7, Y - 12); ctx.lineTo(q.x, Y - 26); ctx.lineTo(q.x + 7, Y - 12); ctx.fill(); Lumen.lamp(q.x, Y + 20, 130, '#ffb46a', 0.8); if (Math.random() < 0.5) FX.sparks(q.x, Y + 20, 1, '#ffd98a', 1.57, 0.4, 160); return; }
    const v = q.bt / 0.6, col = ['#ffd76a', '#ff8fa0', '#8fd8ff'][Math.floor(q.x) % 3]; if (!q.pop) { ctx.fillStyle = '#fff6d8'; circle(q.x, q.y, 5 + Math.sin(q.bt * 60) * 4); ctx.fill(); ctx.strokeStyle = 'rgba(255,230,180,0.9)'; ctx.lineWidth = 3; circle(q.x, q.y, 62); ctx.stroke(); return; }
    const e = (v - 0.5) * 2; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = i * 0.2417, r = (24 + (i % 3) * 16) + e * 46; ctx.strokeStyle = rgbaOf(i % 3 ? col : '#ffffff', 1 - e * 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); ctx.lineTo(q.x + Math.cos(a) * (r - 16), q.y + Math.sin(a) * (r - 16)); ctx.stroke(); } Lumen.lamp(q.x, q.y, 260, col, 1.6 * (1 - e));
  },
  // the three judges on their own raft
  jury(st, t) {
    const y = st.water - 34 + Math.sin(t * 1.5) * 2, on = st.ph === 'score'; const cv = GAMES.pic('dvRaft' + (st.k < 2 ? 0 : 1), 420, 120, 1.2, c => { c.translate(210, 84); Brush.boards(c, -190, 0, 380, 14, '#c98b52', 4, { row: 14 }); for (let i = 0; i < 6; i++) Brush.barrel(c, -160 + i * 64, 36, 26, {}, i + 2); c.fillStyle = '#c4483f'; rrOn(c, -150, -30, 300, 32, 4); c.fill(); c.fillStyle = '#ffd98a'; c.fillRect(-154, -34, 308, 6); for (let i = 0; i < 9; i++) GAMES.star5(c, -128 + i * 32, -12, 8, '#ffd98a'); });
    for (let i = 0; i < 3; i++) { const card = on && st.cards && st.t > 0.35 * (i + 1) ? { str: st.cards[i], col: ['#ff7f48', '#ffc53d', '#639cff'][i] } : null; GAMES.judge(ctx, i, 510 + i * 90, y - 26, 0.95, card, t); } ctx.drawImage(cv, 390, y - 84, 420, 120); for (const x of [420, 780]) Lumen.lamp(x, y - 50, 150, '#ffd98a', 0.4);
  },
  drawWhale(st, t) { const w = st.whale; if (!w || w.gone) return; const cv = GAMES.pic('dvWhale', 680, 800, 1.2, c => { c.translate(340, 12); DVart.whale(c); }); ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(Math.sin(t * 2) * 0.02); const q = w.hold && !w.up ? 1 + Math.min(1, w.hold) * 0.05 : 1; ctx.scale(q, 1); ctx.drawImage(cv, -340, -12, 680, 800); ctx.restore(); if (w.up && w.ut < 1.6) { const a = 1 - w.ut / 1.6, hh = Math.min(1600, w.ut * 2400); ctx.save(); const g = ctx.createLinearGradient(0, w.y, 0, w.y - hh); g.addColorStop(0, `rgba(214,240,255,${0.85 * a})`); g.addColorStop(1, 'rgba(214,240,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w.x - 26, w.y + 8); ctx.quadraticCurveTo(w.x - 40, w.y - hh * 0.6, w.x - 120, w.y - hh); ctx.lineTo(w.x + 120, w.y - hh); ctx.quadraticCurveTo(w.x + 40, w.y - hh * 0.6, w.x + 26, w.y + 8); ctx.fill(); ctx.restore(); if (Math.random() < 0.6) FX.splash(w.x, w.y, 0.8, '#d6f0ff'); } },

  // the sea in front: what is under it, its skin, the shell
  sea(st, t, kind) {
    const S = st.water, X0 = Cam.x, X1 = Cam.x + W / Cam.z, b = Cam.y + H / Cam.z; if (S > b + 20) return; const COL = { pool: ['#8ff0ff', '#3fc4e8'], harbour: ['#8fd0f0', '#2a78a8'], lagoon: ['#8ffff0', '#2fc0b8'] }[kind];
    ctx.save(); ctx.globalAlpha = 0.94; ctx.drawImage(GAMES.pic('dvUnder' + kind, 1200, 640, 1.3, c => DVart.under(c, 1200, 640, kind)), -150, S, 1500, 700); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(210,250,255,0.2)'; ctx.lineWidth = 2.6; for (let j = 0; j < 5; j++) { ctx.beginPath(); for (let x = X0; x <= X1 + 14; x += 14) { const y = S + 34 + j * 66 + Math.sin(x * 0.021 + t * 1.3 + j * 1.7) * 11 + Math.sin(x * 0.047 - t * 1.9 + j) * 6; x === X0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); } ctx.restore();
    Lumen.warp(X0, S + 10, X1 - X0, Math.max(0, b - S), 1.2, 'water');
    st.wave = Math.max(0, (st.wave || 0) - 0.012); const f = x => S + Math.sin(x * 0.03 + t * 2.2) * 2.4 + Math.sin(x * 0.071 - t * 3) * 1.4 + Math.sin((x - 600) * 0.05 - t * 11) * 9 * (st.wave || 0) * Math.exp(-Math.abs(x - 600) / 260);
    ctx.beginPath(); ctx.moveTo(X0, S + 20); for (let x = X0; x <= X1 + 10; x += 10) ctx.lineTo(x, f(x)); ctx.lineTo(X1 + 10, S + 20); ctx.closePath(); ctx.fillStyle = COL[1]; ctx.fill(); ctx.beginPath(); for (let x = X0; x <= X1 + 10; x += 10) x === X0 ? ctx.moveTo(x, f(x)) : ctx.lineTo(x, f(x)); ctx.strokeStyle = COL[0]; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();
    // fish, and bubbles off the bottom
    for (let i = 0; i < 9; i++) { const h = hash(i, 91), d = h & 1 ? 1 : -1, x = 600 + d * ((((h % 1500) + t * (40 + h % 50)) % 1500) - 750), y = S + 120 + (h >>> 8) % 340 + Math.sin(t * 2 + i) * 8, col = ['#ffb35c', '#ff8fa8', '#8fe0ff', '#ffe07a'][i & 3]; ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6.4, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-18, -6 + Math.sin(t * 12 + i) * 2); ctx.lineTo(-18, 6 + Math.sin(t * 12 + i) * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-1, -5.4, 2.6, 10.8); ctx.fillStyle = '#20182c'; circle(6, -1.4, 1.4); ctx.fill(); ctx.restore(); }
    const c = st.clam; if (c) { const lid = GAMES.art('dvLid', 160, 90, q => { q.translate(80, 84); DVart.shell(q, true); }), low = GAMES.art('dvLow', 160, 60, q => { q.translate(80, 6); q.scale(1, -1); DVart.shell(q, false); }), o = c.open; GAMES.put(low, c.x - 80, c.y + 4, 160, 60); if (o > 0) { Lumen.lamp(c.x, c.y - 10, 260, '#fff0c4', 1.3 * o); ctx.drawImage(softPuff('#fff6d8'), c.x - 80, c.y - 90, 160, 160); ctx.fillStyle = '#fbf4ff'; circle(c.x, c.y - 6 - o * 12, 20); ctx.fill(); ctx.fillStyle = 'rgba(200,170,230,0.5)'; circle(c.x - 4, c.y - 1 - o * 12, 13); ctx.fill(); ctx.fillStyle = '#fff'; circle(c.x + 7, c.y - 14 - o * 12, 5); ctx.fill(); } ctx.save(); ctx.translate(c.x, c.y + 6 - o * 34); ctx.scale(1, 1 - o * 0.45); GAMES.put(lid, -80, -84, 160, 90); ctx.restore(); if (!o && st.h.some(h => h.wet > 0.6)) { const p = 0.5 + 0.5 * Math.sin(t * 6); ctx.strokeStyle = `rgba(255,240,196,${0.3 + p * 0.4})`; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.arc(c.x, c.y - 10, 82, t, t + 6.28); ctx.stroke(); ctx.setLineDash([]); st.h.forEach((h, i) => { if (c.t[i] < 0.1) { ctx.fillStyle = PCOL[i]; circle(c.x - 16 + i * 32, c.y - 106, 9); ctx.fill(); } }); } }
  },
  drawTop() {
    const st = G.mst, t = reduceMotion ? 0 : st.T; if (st.D.ride) { this.rideTop(st, t); this.curtain(st); return; }
    for (const q of st.items) if ((q.k === 'pair' || q.k === 'heart') && this.see(q.y, 120)) this.item(st, q, t, 1);
    this.sea(st, t, st.D.sea); const wet = st.h.filter(h => h.wet); if (wet.length) { for (const q of st.items) if (q.k === 'pearl' && !q.by) this.item(st, q, t, -1); for (const h of wet) { this.ribbon(st, h); this.diver(st, h, t); } }
    // near clouds, out of focus
    if (st.k === 1 || st.k === 2) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const z = canvas.width / W; ctx.scale(z, z); this.puffs(st, st.k === 1 ? 5 : 10, DV.top + 300, st.water - 1300, 1.5, 460, 0.17, { id: 'w', lite: '#e8ecff', mid: '#c0c8f0', dark: '#8f9ad8' }, 44); ctx.restore(); }
    this.curtain(st);
  },
  // from one dive to the next: a wave of water runs up over the picture
  curtain(st) {
    if (!(st.wipe > 0)) return; const u = 1 - st.wipe; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const z = canvas.width / W; ctx.scale(z, z); const top = u < 0.5 ? H + 60 - (H + 130) * Math.pow(u / 0.5, 0.8) : -70, bot = u < 0.5 ? H + 80 : H + 80 - (H + 190) * Math.pow((u - 0.5) / 0.5, 1.3), T = st.T * 9; ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= W; x += 24) ctx.lineTo(x, top + Math.sin(x * 0.02 + T) * 16 + Math.sin(x * 0.05 - T * 0.7) * 8); for (let x = W; x >= 0; x -= 24) ctx.lineTo(x, bot + Math.sin(x * 0.018 - T) * 18 + Math.sin(x * 0.047 + T * 0.6) * 9); ctx.closePath(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fd0f0'); g.addColorStop(1, '#1f7ac0'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 7; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.4)'; for (let i = 0; i < 40; i++) { const h = hash(i, 23), y = ((h >>> 6) % 700) - ((st.T * (160 + h % 200)) % 700); circle(h % W, (y + 700) % 700 - 60, 3 + (h >>> 3) % 9); ctx.fill(); } ctx.restore(); ctx.restore();
  },

  // ---------- the dolphins' part
  drawRide(st, t) {
    const S = 900; for (const q of st.items) { if (q.x < Cam.x - 140 || q.x > Cam.x + W / Cam.z + 140) continue; this.rideItem(st, q, t, -1); }
    st.h.forEach(h => this.ribbon(st, h)); for (const h of [...st.h].sort((a, b) => b.id - a.id)) { ctx.save(); ctx.translate(h.x, h.y - 8); ctx.rotate((h.a || 0) + h.rot); const f = Math.floor((t * 9 + h.id * 3) % 6), cv = GAMES.art('dvDol' + h.id + f, 200, 110, c => { c.translate(104, 58); c.transform(1, Math.sin(f / 6 * 6.283) * 0.07, 0, 1, 0, 0); DVart.dolphin(c, h.id === 0); }); GAMES.put(cv, -104, -46, 200, 110); ctx.restore(); const a = (h.a || 0) + h.rot, ox = Math.sin(a) * 16, oy = -Math.cos(a) * 16; GAMES.hero(h.id, h.x - 8 + ox, h.y - 2 + oy, { pose: 'sit', rot: a * 0.7, air: true, vx: 160, vy: 0, face: 1, stun: h.bonk > 0, mood: h.bonk ? 'scared' : h.y < S ? 'happy' : null, hands: h.y < S && !h.bonk ? [[-10, -34], [12, -36]] : [[10, -12], [13, -11]] }); }
  },
  rideItem(st, q, t, half) {
    const T = st.T;
    if (q.k === 'hoop') { for (const i of q.both ? [0] : [0, 1]) { const v = q.both ? (q.done ? Math.max(...q.t) : null) : q.t[i], ok = v > 0, age = ok ? T - v : 0; if (age > 0.5) continue; const lost = q.both ? !q.done && q.t[0] !== null && q.t[1] !== null : v === -9; GAMES.hoop(q.xs[i], q.ys[i], (q.r + 8) * (1 + age), lost ? '#8a90a8' : q.both ? '#ffcb3d' : PCOL[i], half, t, { tall: true, a: lost ? 0.4 : 1 - age * 2 }); if (half < 0) Lumen.lamp(q.xs[i], q.ys[i], 170, q.both ? '#ffd98a' : PCOL[i], 0.5); } }
    else if (half > 0) return; else if (q.k === 'star') this.item(st, q, t, -1);
    else if (q.k === 'buoy') { const b = Math.sin(t * 2 + q.x) * 4; ctx.save(); ctx.translate(q.x, q.y + b); ctx.rotate(Math.sin(t * 1.6 + q.x) * 0.12); GAMES.put(GAMES.art('dvBuoy', 90, 130, c => { c.translate(45, 92); c.strokeStyle = '#4a3a4a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -20); c.lineTo(-5, -62); c.lineTo(5, -62); c.lineTo(14, -20); c.moveTo(-11, -36); c.lineTo(11, -36); c.stroke(); c.fillStyle = '#ffe9a8'; circleOn(c, 0, -70, 8); c.fill(); c.strokeStyle = '#8a3a2a'; c.lineWidth = 3; c.stroke(); const g = c.createLinearGradient(-28, 0, 28, 0); g.addColorStop(0, '#a8332c'); g.addColorStop(0.6, '#e2574c'); g.addColorStop(1, '#ff9a80'); c.fillStyle = g; c.beginPath(); c.moveTo(-18, -22); c.lineTo(18, -22); c.lineTo(30, 6); c.quadraticCurveTo(0, 34, -30, 6); c.closePath(); c.fill(); c.strokeStyle = '#6a1f24'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#fff4e4'; c.beginPath(); c.moveTo(-23, -10); c.lineTo(23, -10); c.lineTo(27, -1); c.lineTo(-27, -1); c.fill(); }), -45, -92, 90, 130); ctx.restore(); Lumen.lamp(q.x, q.y - 70, 170, '#ffd98a', Math.sin(t * 4 + q.x) > 0 ? 0.9 : 0.3); }
    else if (q.k === 'jelly') { const w = Math.sin(t * 3 + q.x0); ctx.save(); ctx.translate(q.x, q.y); ctx.drawImage(softPuff('#d9a0ff'), -56, -56, 112, 112); ctx.strokeStyle = 'rgba(240,190,255,0.85)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 9, 4); ctx.quadraticCurveTo(i * 9 + Math.sin(t * 4 + i) * 9, 26, i * 8 + Math.sin(t * 4 + i + 1) * 8, 48 - Math.abs(i) * 5); ctx.stroke(); } ctx.scale(1 + w * 0.07, 1 - w * 0.09); const g = ctx.createRadialGradient(8, -14, 3, 0, -4, 32); g.addColorStop(0, '#ffeaff'); g.addColorStop(0.5, '#e0a0f8'); g.addColorStop(1, '#9a5fd8'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-28, 6); ctx.bezierCurveTo(-30, -36, 30, -36, 28, 6); for (let i = 3; i >= -3; i--) ctx.quadraticCurveTo(i * 8 + 4, 14, i * 8, 6); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#3a1a58'; circle(-8, -8, 2.6); ctx.fill(); circle(8, -8, 2.6); ctx.fill(); ctx.restore(); Lumen.lamp(q.x, q.y, 150, '#d9a0ff', 0.7); }
  },
  rideTop(st, t) {
    const S = 900, X0 = Cam.x, X1 = Cam.x + W / Cam.z, b = Cam.y + H / Cam.z; for (const q of st.items) if (q.k === 'hoop' && q.x > X0 - 140 && q.x < X1 + 140) this.rideItem(st, q, t, 1);
    const g = ctx.createLinearGradient(0, S, 0, S + 420); g.addColorStop(0, 'rgba(140,214,248,0.26)'); g.addColorStop(1, 'rgba(14,50,110,0.3)'); ctx.fillStyle = g; ctx.fillRect(X0, S, X1 - X0, b - S); const f = x => S + Math.sin(x * 0.018 + t * 2) * 4 + Math.sin(x * 0.043 - t * 2.8) * 2.4;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(190,230,255,0.05)'; for (let i = 0; i < 7; i++) { const w = 60 + i * 9, x = X0 + ((i * 170 - Cam.x * 0.4) % 1190 + 1190) % 1190 - 100; ctx.beginPath(); ctx.moveTo(x, S); ctx.lineTo(x + w, S); ctx.lineTo(x + w - 110, b); ctx.lineTo(x - 190, b); ctx.fill(); } ctx.restore();
    ctx.beginPath(); for (let x = X0; x <= X1 + 12; x += 12) x === X0 ? ctx.moveTo(x, f(x)) : ctx.lineTo(x, f(x)); ctx.strokeStyle = 'rgba(143,216,248,0.95)'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.stroke(); Lumen.warp(X0, S + 8, X1 - X0, Math.max(0, b - S), 1.1, 'water');
    for (let i = 0; i < 26; i++) { const h = hash(i, 63), n = i % 3, vx = 34 + n * 16, x = X0 + ((((h % 1700) + n * 400 - t * vx - Cam.x * (0.9 + n * 0.05)) % 1700) + 1700) % 1700 - 200, y = S + 90 + n * 96 + (h >>> 9) % 60 + Math.sin(t * 2 + i) * 6, q = 0.7 + (h >>> 4) % 40 / 80; ctx.save(); ctx.translate(x, y); ctx.scale(-q, q); ctx.fillStyle = ['#ffc56a', '#ff9ab0', '#a8ecff'][n]; ctx.beginPath(); ctx.ellipse(0, 0, 11, 5.6, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-17, -6 + Math.sin(t * 13 + i) * 2); ctx.lineTo(-17, 6 + Math.sin(t * 13 + i) * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-1, -4.8, 2.4, 9.6); ctx.fillStyle = '#20182c'; circle(6, -1.2, 1.3); ctx.fill(); ctx.restore(); }
    // foam where a dolphin runs along the top
    for (const h of st.h) if (Math.abs(h.y - S) < 26 && !h.bonk && Math.random() < 0.5) FX.splash(h.x + 50, S, 0.25, '#e6f8ff'); if (Math.random() < 0.3) for (const h of st.h) if (h.y > S + 20) FX.bubbles(h.x - 60, h.y - 8, 1);
  },
  hud() {
    const st = G.mst; if (G.mode !== 'play') return; HUD.count(0, (c, x, y) => GAMES.star5(c, x, y, 11, '#ffcb3d'), Math.round(st.pts)); if (st.streak > 1) HUD.count(1, (c, x, y) => { c.fillStyle = '#ff7fa0'; c.beginPath(); c.moveTo(x, y + 9); c.bezierCurveTo(x - 14, y - 1, x - 9, y - 11, x, y - 4); c.bezierCurveTo(x + 9, y - 11, x + 14, y - 1, x, y + 9); c.fill(); }, st.streak);
    const D = st.D;
    st.h.forEach((h, i) => {
      if (D.ride) { if (st.t > 0.6 && st.t < 6.5) HUD.prompt(i, h.y > 900 ? ['jump', 'down'] : ['down'], h.y > 900 ? 'Swim' : 'Dive'); return; }
      if (st.ph === 'board') { if (!st.beat) { if (!h.ready) HUD.prompt(i, 'jump', 'Ready'); } else { const b = 0.74, n = Math.round(st.bt / b), on = Math.abs(st.bt - n * b) < 0.2 && n >= (D.spring ? 1 : 3) && n <= 3; if (on) HUD.prompt(i, 'jump', n === 3 ? 'Jump!' : 'Bounce!'); } return; }
      if (st.ph !== 'fall') return;
      if (h.wet) { const c = st.clam; if (h.wet > 0.5 && !h.out && c) { if (!c.open && h.wet < 4.5) HUD.prompt(i, 'down', 'Shell'); else HUD.prompt(i, 'jump', 'Up'); } return; }
      if (st.water - h.y < 420 && h.vy > 0 && h.tuck < 0.5 && !(st.whale && !st.whale.up)) HUD.prompt(i, 'down', 'Head first!'); else for (const q of st.items) if (q.k === 'flip' && q.ok[i] === null && q.y - h.y < 150 && q.y - h.y > -60) { HUD.prompt(i, 'jump', 'Flip!'); break; }
    });
    // how far down they are: a little ladder at the left
    if (!D.ride && st.ph === 'fall') { const y0 = 150, y1 = 430, x = 26, S = st.water; ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(x - 5, y0 - 8, 10, y1 - y0 + 16, 5); ctx.fill(); ctx.fillStyle = '#5fd0f0'; rr(x - 9, y1 - 2, 18, 9, 4); ctx.fill(); st.h.forEach((h, i) => { const u = clamp((h.y - DV.top) / (S - DV.top), 0, 1); ctx.fillStyle = PCOL[i]; ctx.strokeStyle = '#14161c'; ctx.lineWidth = 2; circle(x + (i ? 6 : -6), y0 + (y1 - y0) * u, 6.5); ctx.fill(); ctx.stroke(); }); }
  },
});
