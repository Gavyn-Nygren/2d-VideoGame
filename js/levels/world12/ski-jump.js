/* Pip & Bo - 12-3 Ski Jump (rebuilt Dec 2026, team, fixed jobs): one long run down a mountain, from starlight to sunrise.
   Pip skis, takes off from the timber ramps and glides: left and right change the speed, down dives, jump (or the action) turns a somersault.
   Bo drives the fan cart below: hold the action and the fan blows straight up, lifting Pip out of a glide or right off
   the snow. The fan gets hot (2.6 s), blue ice cools it, and there are logs, bears and crevasses to hop.
   Rings and stars hang where neither could reach alone. In the ice canyon Pip's bells drop the bridges Bo needs.
   Lantern town, owl forest, ice canyon, an avalanche, then the big hill: both of them fly it, over the clouds.
   Nobody can get far from the other, so it needs two. Own step on js/levels/world11/games-kit.js with js/levels/world12/
   winter-kit.js. y grows downwards; heights in the lists are px above the snow. Brain: js/cpu/levels/world12/ski-jump.js */
'use strict';

const SJ = { fan: -20, lip: 29300, flat: 32500, end: 34200, far: 640, parts: [
  { x: 0, title: 'Lantern Town', sub: 'Bo blows, Pip flies' }, { x: 6800, title: 'Owl Forest', sub: 'Over the tree tops' }, { x: 13800, title: 'Ice Canyon', sub: 'Pip rings the bells, the bridges drop' },
  { x: 20800, title: 'Avalanche!', sub: 'Go, go, go' }, { x: 27900, title: 'The Big Hill', sub: 'Both of you. All the way down' } ],
  // the cable ways: [the cabin, its hut below, the masts, its hut above]
  ways: [[6500, 5420, [5690, 6240, 6790], 7190], [23100, 22180, [22640, 23250, 23880], 24340], [27200, 25960, [26390, 26900, 27520], 28060]],
  ramps: [[1000, 1850, 150], [4300, 5150, 170], [7300, 8150, 190], [10700, 11550, 180], [14100, 14950, 180], [17700, 18550, 200], [21100, 21950, 190], [24500, 25350, 190]] };
const sjPart = x => { let i = 0; while (i + 1 < SJ.parts.length && x >= SJ.parts[i + 1].x) i++; return i; };
const sjBase = x => 1000 + 0.07 * x + clamp((x - 500) / 800, 0, 1) * (30 * Math.sin(x / 530) + 15 * Math.sin(x / 211 + 1));
const SJ_Y0 = sjBase(28200), SJ_LIP = SJ_Y0 - 190;
// the snow under both of them. The last hill rises to its lip, then falls 1300 px in one long curve
const sjG = x => { if (x < 28200) return sjBase(x); if (x <= SJ.lip) { const u = (x - 28200) / (SJ.lip - 28200); return SJ_Y0 + 60 * Math.sin(u * 3.1416) * (1 - u) - 190 * u * u; } const u = clamp((x - SJ.lip) / (SJ.flat - SJ.lip), 0, 1); return SJ_LIP + 170 + 1330 * u * u * (3 - 2 * u); };
// the timber ramps are Pip's alone: Bo drives through underneath
const sjRamp = x => { for (const r of SJ.ramps) if (x >= r[0] && x <= r[1]) { const u = (x - r[0]) / (r[1] - r[0]); return [r, sjG(x) - r[2] * u * u * (1.25 - 0.25 * u)]; } return null; };
// the ground itself: where the big hill's timber ramp stands on it, it runs on underneath
const SJ_RISE = SJ.lip - 720, SJ_R0 = sjG(SJ_RISE), sjLand = x => (x > SJ_RISE && x <= SJ.lip ? SJ_R0 + (SJ_LIP + 170 - SJ_R0) * Math.pow((x - SJ_RISE) / 720, 1.4) : sjG(x));
// the bank in front of the run at the bottom of the hill, where the fans stand: it swells up out of the hill, so that it has no end wall
const sjFront = x => sjG(x) + 74 + 700 * Math.pow(clamp((SJ.flat - 330 - x) / 530, 0, 1), 2);
const sjPipG = x => { const r = sjRamp(x); return r ? r[1] : sjG(x); };
(() => {
  const LV = LEVELS.find(l => l.name === 'Ski Jump'); for (const k of ['rooms', 'jobSwap', 'jobOf', 'ownHUD', 'legend']) delete LV[k];
  Object.assign(LV, {
    big: true, noTiles: true, cam: { zoom: 0.95, min: 0.4, leash: false }, map: GAMES.field(40, 24), recordName: 'Ski Jump 2', act: { label: 'fan', labels: ['jump', 'fan'] },
    theme: { look: { day: 0.9, dayCol: '#dfe4ff', rays: 0.1, mist: 0.1, bloom: 0.36, vignette: 0.34, soft: 0 } },
    tip: 'Pip flies, Bo drives the fan cart underneath and blows Pip up through the rings!', howTo: ['Stay above each other. The fan only blows straight up.', 'A hot fan stops. Blue ice cools it.'],
    jobs: {
      skier: { title: 'Skier', act: 'jump', legend: '<kbd>A</kbd><kbd>D</kbd> slower, faster <kbd>W</kbd> jump, flip in the air <kbd>S</kbd> dive, stay down' },
      fans: { title: 'Fan cart', act: 'fan', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd> hop <kbd>F</kbd> hold to blow Pip up' },
    },
  });
})();
Object.assign(Sfx.extra, {
  sjFan() { this.noise(0.14, { f: 500, to: 1300, vol: 0.045 }); }, sjHot() { this.noise(0.5, { f: 3200, to: 900, vol: 0.09 }); this.tone(320, 0.3, 'square', 0.04, 110); }, sjRing(n) { const k = Math.pow(2, Math.min(14, n || 0) / 12); this.tone(660 * k, 0.1, 'triangle', 0.07); this.tone(990 * k, 0.24, 'triangle', 0.07, null, 0.07); },
  sjStar(n) { this.tone(880 * Math.pow(2, Math.min(12, n || 0) / 12), 0.09, 'triangle', 0.06); }, sjFlip() { this.noise(0.2, { f: 700, to: 2600, vol: 0.06 }); }, sjPoof() { this.noise(0.3, { f: 900, to: 180, vol: 0.13 }); this.tone(130, 0.16, 'sine', 0.09, 60); }, sjBell() { [1047, 1319, 2093].forEach((f, i) => this.tone(f, 0.8 - i * 0.2, 'sine', 0.06, null, i * 0.01)); },
  sjBridge() { this.noise(0.35, { f: 500, to: 120, vol: 0.13 }); this.tone(90, 0.25, 'square', 0.06, 60, 0.12); }, sjOwl() { this.tone(440, 0.16, 'sine', 0.05, 380); this.tone(400, 0.26, 'sine', 0.05, 340, 0.2); }, sjBear() { this.tone(150, 0.4, 'sawtooth', 0.05, 80); }, sjRumble() { this.noise(0.4, { f: 160, to: 60, vol: 0.13 }); }, sjBoing() { this.tone(260, 0.22, 'sine', 0.09, 620); },
});

const sjWay = q => SJ.ways.find(w => w[0] === q.x0);
const sjBuild = () => {
  const it = [], add = o => { it.push(o); return o; }, H = (x, h) => sjG(x) - h, ring = (x, h, r = 46) => add({ k: 'ring', x, y: H(x, h), r, id: 0 }), stars = (x, h0, h1, n, gap = 95, arc = 0) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0, X = x + i * gap; add({ k: 'star', x: X, y: H(X, h0 + (h1 - h0) * u + arc * 4 * u * (1 - u)) }); } };
  const ice = x => add({ k: 'ice', x, y: sjG(x) - 26 }), log = x => add({ k: 'log', x, w: 22, h: 24, art: it.length % 3 }), bear = x => add({ k: 'bear', x, w: 36, h: 34 }), gap = (x, w) => add({ k: 'gap', x, w: w / 2, h: 0 }), lan = (x, h) => add({ k: 'lan', x, y: H(x, h), y0: H(x, h), o: x % 7, p: 0 }), cab = (x, h, v = 60) => add({ k: 'cab', x, x0: x, y: H(x, h), y0: H(x, h), v }), tree = (x, h) => add({ k: 'tree', x, h }), owl = (x, h, a = 60) => add({ k: 'owl', x, x0: x, y: H(x, h), y0: H(x, h), a, o: x % 5 });
  const arch = (x, h, g = 190) => add({ k: 'arch', x, y: H(x, h), g: g / 2 }), vent = x => add({ k: 'vent', x, y: sjG(x) }), bridge = (x, bx, h) => { const b = add({ k: 'gap', x, w: 175, h: 0, bridge: 1, down: 0 }); add({ k: 'bell', x: bx, y: H(bx, h), of: b }); };
  // the town: gentle, with sky lanterns to bounce on and the cable cars
  stars(700, 40, 40, 3); ring(1950, 250, 54); stars(2150, 260, 300, 4, 95, 20); ice(2300); ring(2720, 300, 52); log(2500); lan(3000, 210); stars(3130, 290, 320, 3); lan(3420, 230); ring(3700, 330); ice(3500); log(3900); stars(3900, 260, 160, 4); ring(5250, 300); stars(5400, 330, 380, 3); log(5450); lan(5760, 250); ring(6000, 380); ice(5900); cab(6500, 300); stars(6250, 180, 160, 4); log(6350); ring(6700, 150);
  // the forest: fly over the tops, under the owls
  stars(6900, 140, 60, 4); ring(8250, 300); tree(8500, 190); stars(8420, 300, 270, 3); log(8300); bear(8900); ring(8850, 250); tree(9180, 230); ring(9200, 330); ice(9100); owl(9560, 330); stars(9430, 220, 190, 4); log(9500); tree(9950, 200); ring(9980, 290); stars(10130, 260, 140, 4); bear(10300); ice(10520); ring(11650, 310); owl(11950, 300, 80); tree(12050, 130); stars(11830, 210, 190, 4); log(11800); ring(12350, 370); tree(12380, 250); bear(12250); stars(12500, 380, 300, 4); owl(12980, 280, 70); owl(13060, 360, 70); ice(12800); log(13050); tree(13300, 160); ring(13320, 230); stars(13450, 200, 110, 4);
  // the canyon: arches to thread, bells to ring
  ring(15050, 300); bridge(15800, 15420, 205); stars(15150, 285, 235, 3); ice(15300); arch(16215, 270); stars(16130, 250, 290, 4); vent(16500); ring(16650, 420, 50); arch(16870, 330); stars(16790, 350, 290, 3); log(16760); bridge(17450, 17080, 230); stars(17500, 200, 120, 3); ring(18650, 330); arch(18900, 320, 180); ice(18800); bridge(19500, 19150, 330); stars(19000, 320, 330, 2); vent(19760); arch(20090, 390, 180); ring(20370, 390); stars(20460, 360, 250, 4); log(20440);
  // the avalanche: speed, low rings, cracks in the snow
  ring(22000, 280); stars(22120, 270, 240, 4); gap(22400, 120); ice(22700); ring(22650, 230); cab(23100, 240, 90); stars(22800, 330, 360, 3); log(22950); ring(23450, 340); gap(23500, 130); owl(23800, 300, 90); stars(23700, 220, 180, 4); log(24000); ring(24250, 170); ice(24200); ring(25400, 310); gap(25550, 130); stars(25520, 320, 300, 4); log(26090); ring(26400, 330); gap(26650, 140); stars(26550, 320, 230, 4); ice(26960); cab(27200, 170, 90); ring(27150, 290); log(27350); stars(27400, 220, 100, 4);
  // the big hill: a pair of rings each time, Pip's above and Bo's below
  stars(28350, 40, 40, 4, 110); for (let i = 0; i < 8; i++) { const x = 29650 + i * 330, y = SJ_LIP - 60 + 1180 * Math.pow(clamp((x - SJ.lip) / 3000, 0, 1), 1.55) + 46 * Math.sin(i * 1.4); add({ k: 'ring', x, y: y - 95, r: 50, id: 0, duo: i }); add({ k: 'ring', x: x + 20, y: y + 75, r: 50, id: 1, duo: i }); if (i < 7) for (let j = 1; j < 3; j++) { const X = x + j * 110, y2 = SJ_LIP - 60 + 1180 * Math.pow(clamp((X - SJ.lip) / 3000, 0, 1), 1.55) + 46 * Math.sin((i + j / 3) * 1.4); add({ k: 'star', x: X, y: y2 - 95 }); add({ k: 'star', x: X + 20, y: y2 + 75, id: 1 }); } }
  return it.sort((a, b) => a.x - b.x);
};

MODES.skijump = {
  medals: { bronze: 'Reach the bottom', goals: [{ key: 'pts', gold: 220, silver: 135, more: true, word: 'star' }] },
  medalValues() { return { pts: G.mst.pts }; },
  stats() { const st = G.mst; return [{ label: 'Stars', value: String(st.pts) }, { label: 'Rings', value: String(st.rings) }, { label: 'Flips', value: String(st.flips) }, { label: 'Longest glide', value: st.best.toFixed(1) + ' s' }, { label: 'Big hill', value: st.dist ? st.dist + ' m' : '–' }]; },
  setup(st) {
    GAMES.hide(); Object.assign(st, { T: 0, t: 0, part: -1, items: sjBuild(), pts: 0, rings: 0, flips: 0, best: 0, combo: 0, dist: 0, av: -1, end: 0, track: [[], []], blow: 0 });
    st.p = { x: 330, y: sjG(330), vx: 0, vy: 0, ph: 'ski', a: 0, flip: 0, spin: 0, air: 0, ball: 0, lean: 0, safe: 0 }; st.b = { x: 230, y: sjG(230), vx: 0, vy: 0, air: false, heat: 0, lock: 0, stun: 0, a: 0, safe: 0, fall: 0, wh: 0 }; this.cam(st, Infinity);
  },
  give(st, n, x, y, col = '#ffe08a') { st.pts = Math.max(0, st.pts + n); if (n > 0) FX.word('+' + n, x, y - 30, col, n > 2 ? 26 : 19); },
  lose(st, n, x, y) { n = Math.min(n, st.pts); st.pts -= n; st.combo = 0; for (let i = 0; i < n * 2; i++) FX.sparks(x, y - 20, 1, '#ffd76a', -1.57, 1.2, 300); },

  step(dt) {
    const st = G.mst, p = st.p, b = st.b; st.T += dt; const lead = Math.max(p.x, b.x), k = sjPart(lead); if (k !== st.part) { st.part = k; const q = SJ.parts[k]; HUD.chapter(q.title, q.sub); if (k === 3) { st.av = Math.min(p.x, b.x) - 560; Sfx.play('sjRumble'); fxShake(0.5); } if (k === 4) st.av = -1; }
    if (st.end) this.finish(st, dt); else { this.bo(st, b, G.players[1], dt); this.pip(st, p, G.players[0], dt); this.meet(st, dt); if (st.av > 0) this.avalanche(st, dt); if (p.home && b.home && !st.end) { st.end = 0.001; const m = Math.round((Math.max(p.x, b.x) - SJ.lip) / 21); st.dist = m; st.jx = Math.max(p.x, b.x) + 116; st.lead = p.x > b.x ? p : b; st.tail = p.x > b.x ? b : p; const n = Math.max(0, Math.round((m - 100) / 5)); FX.word(m + ' m!', (p.x + b.x) / 2, Math.min(p.y, b.y) - 130, '#ffe08a', 50); this.give(st, n, (p.x + b.x) / 2, p.y - 60); Sfx.play('sjRing', 12); Lumen.flash('#ffe9a8', 0.25); } }
    G.players.forEach((q, i) => { q.pendingJump = q.pendingAct = false; q.vx = q.vy = 0; q.grounded = true; const o = i ? b : p; GAMES.at(i, o.x, o.y); }); this.cam(st, 5);
  },

  // ----- Pip
  pip(st, p, pl, dt) {
    const i = pl.input, b = st.b, press = pl.pendingJump || pl.pendingAct, gy = sjPipG(p.x); p.safe = Math.max(0, p.safe - dt); if (p.home) return;
    if (p.ph === 'ball') { p.vy += 1100 * dt; p.vx += (Math.max(300, b.vx) - p.vx) * 1.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const g = sjPipG(p.x); if (p.y > g) { p.y = g; p.vy = Math.min(0, -p.vy * 0.3); } p.spin += p.vx * dt * 0.04; p.ball -= dt; if (p.ball <= 0) { p.ph = 'ski'; p.safe = 1; p.y = Math.min(p.y, sjPipG(p.x)); p.vy = -260; p.ph = 'fly'; p.air = 0; p.flip = 0; FX.smoke(p.x, p.y - 12, 16, 'rgba(255,255,255,0.95)', 13); FX.word('Pop!', p.x, p.y - 50, PCOL[0], 24); Sfx.play('sjPoof'); } this.leash(st, dt); return; }
    const lift = this.wind(st, p);
    if (p.ph === 'ski') {
      const r = sjRamp(p.x), sl = (sjPipG(p.x + 6) - sjPipG(p.x - 6)) / 12; p.vx += ((i.right ? 560 : i.left ? -420 : 0) + sl * 420) * dt; p.vx *= Math.exp(-dt * (i.right ? 1.15 : i.down ? 0.5 : 0.95)); if (r) p.vx = Math.max(p.vx, 150); p.vx = clamp(p.vx, 0, 430); const x0 = p.x; p.x += p.vx * dt; p.a = Math.atan(sl);
      if (r && p.x > r[0][1]) { const L = r[0], near = press || (p.wish > 0), v = Math.max(330, p.vx); p.x = L[1] + 1; p.y = sjG(L[1]) - L[2]; p.vx = v; const good = near; this.fly(st, p, good ? -430 : -250); if (good) { FX.word('Great jump!', p.x, p.y - 60, '#ffe08a', 28); this.give(st, 2, p.x, p.y - 20); FX.ring(p.x, p.y, 80, '#ffe08a', 6, 0.35); } Sfx.play('whoosh'); return; }
      if (st.part === 4 && x0 <= SJ.lip && p.x > SJ.lip) { this.launch(st, p, 0, press || p.wish > 0); return; }
      p.wish = press ? 0.3 : Math.max(0, (p.wish || 0) - dt); p.y = sjPipG(p.x); if (press && !r && !(st.part === 4 && SJ.lip - p.x < 500)) { this.fly(st, p, -330); Sfx.play('jump'); return; }
      if (p.vx > 120 && Math.random() < dt * 30) FX.smoke(p.x - 18, p.y, 1, 'rgba(255,255,255,0.8)', 5); if (lift > 420 && !i.down && !st.items.some(q => (q.k === 'tree' || q.k === 'arch') && Math.abs(q.x - p.x) < 62)) { /* (not up into a tree) */ this.fly(st, p, -150); FX.word('Up you go!', p.x, p.y - 54, PCOL[1], 20); } this.leash(st, dt); return;
    }
    if (st.part === 4 && !p.big && p.x > SJ.lip) { p.big = true; this.slow(st); }
    // in the air: a glide that sinks slowly, faster in a dive, and rises on the fan
    p.air += dt; st.best = Math.max(st.best, p.air); const want = 310 + (i.right ? 95 : 0) - (i.left ? 115 : 0); p.vx += (want - p.vx) * 2.6 * dt; p.vy += 640 * dt - lift * (i.down ? 0.3 : p.big ? 0.6 : 1) * dt; const sink = i.down ? 360 : 88; if (p.vy > sink) p.vy += (sink - p.vy) * Math.min(1, 7 * dt); p.vy = Math.max(p.vy, -340); p.lift = lift; p.x += p.vx * dt; p.y += p.vy * dt;
    if (press && !p.flip && !p.home) { p.flip = 0.52; p.vy = Math.min(p.vy, 0) - 60; Sfx.play('sjFlip'); } if (p.flip) { p.flip = Math.max(0, p.flip - dt); if (!p.flip) { st.flips++; this.give(st, 1, p.x, p.y - 30, '#8fe0ff'); FX.glint(p.x, p.y - 20); } }
    p.a += ((i.down ? 0.5 : clamp(p.vy / 700, -0.45, 0.35)) - p.a) * Math.min(1, dt * 8); const top = Math.min(sjG(p.x), sjG(b.x)) - (st.part === 4 ? 900 : 560); if (p.y < top) { p.y = top; p.vy = Math.max(p.vy, 0); }
    const g = sjPipG(p.x); if (p.y >= g) { const hard = p.vy > 300 || p.flip > 0; p.y = g; if (st.part === 4 && p.x > SJ.lip + 200) { this.home(st, p, 0); return; } if (p.flip > 0.1) { this.crash(st, p, 'Splat!'); return; } p.ph = 'ski'; FX.smoke(p.x, p.y, hard ? 14 : 8, 'rgba(255,255,255,0.9)', 10); Sfx.play('sjPoof', 0.5); if (p.air > 3) { FX.word(p.air > 9 ? 'What a flight!' : 'Nice glide!', p.x, p.y - 56, '#ffffff', 22); this.give(st, Math.min(6, Math.floor(p.air / 3)), p.x, p.y - 24); } p.flip = 0; p.vy = 0; }
    this.leash(st, dt);
  },
  fly(st, p, vy) { p.ph = 'fly'; p.vy = vy; p.air = 0; p.flip = 0; p.wish = 0; p.y -= 2; },
  crash(st, p, word) { if (p.safe > 0 || p.home || p.ph === 'ball') return; p.ph = 'ball'; p.ball = 1.15; p.flip = 0; p.vy = Math.max(-120, -p.vy * 0.3); p.vx *= 0.7; this.lose(st, 2, p.x, p.y); FX.hit(p.x, p.y - 12, { k: 1, col: '#ffffff' }); FX.smoke(p.x, p.y - 10, 18, 'rgba(255,255,255,0.95)', 13); FX.word(word, p.x, p.y - 60, '#ffffff', 30); Sfx.play('sjPoof'); Sfx.play('cuHit', 0.7); rumble(0, 0.5, 0.7, 220); },
  // how hard the air pushes up on Pip here
  wind(st, p) { const b = st.b; let f = 0; if (st.blow > 0 && !sjRamp(b.x)) { const h = b.y - p.y, dx = Math.abs(p.x - b.x - SJ.fan); if (h > -10 && h < 660 && dx < 66 + h * 0.17) f = 1620 * (1 - h / 690) * st.blow * clamp((66 + h * 0.17 - dx) / 26, 0, 1); } for (const q of st.items) if (q.k === 'vent' && Math.abs(q.x - p.x) < 80 && q.y - p.y < 560) f = Math.max(f, 1500 * (1 - (q.y - p.y) / 600)); return f; },
  // neither can leave the other behind
  leash(st, dt) { const p = st.p, b = st.b; if (st.part === 4 && (b.home || p.home)) return; if (p.x > b.x + SJ.far) { p.x = b.x + SJ.far; p.vx = Math.min(p.vx, Math.max(0, b.vx)); if (st.T % 2 < dt) HUD.say('Wait for Bo!', 1.4); } else if (b.x > p.x + SJ.far) { b.x = p.x + SJ.far; b.vx = Math.min(b.vx, Math.max(0, p.vx)); if (st.T % 2 < dt) HUD.say('Wait for Pip!', 1.4); } },

  // ----- Bo
  bo(st, b, pl, dt) {
    const i = pl.input, press = pl.pendingJump; if (b.big && b.fuel <= 0) b.lock = 1; b.safe = Math.max(0, b.safe - dt); b.lock = Math.max(0, b.lock - dt); b.wh += b.vx * dt * 0.06; if (b.home) { st.blow = 0; return; }
    if (b.fall > 0) { b.fall -= dt; st.blow = approach(st.blow, 0, dt * 5); if (b.fall <= 0) { b.x = b.gx; b.y = sjG(b.gx) - 10; b.vy = -420; b.vx = 330; b.air = true; b.safe = 1.2; FX.splash(b.x, b.y, 2, '#dff4ff'); FX.smoke(b.x, b.y, 18, 'rgba(255,255,255,0.95)', 14); FX.word('Phew!', b.x, b.y - 60, PCOL[1], 24); Sfx.play('sjBoing'); } return; }
    b.stun = Math.max(0, b.stun - dt); const on = i.act && b.lock <= 0 && b.stun <= 0; st.blow = approach(st.blow, on ? 1 : 0, dt * 7); if (on) { b.heat += dt / 2.6; if (st.T % 0.12 < dt) Sfx.play('sjFan'); if (b.heat >= 1 && !b.big) { b.heat = 1; b.lock = 1.25; FX.word('Too hot!', b.x, b.y - 74, '#ff8a6a', 24); FX.smoke(b.x - 12, b.y - 40, 14, 'rgba(110,100,120,0.8)', 12); Sfx.play('sjHot'); } } else b.heat = Math.max(0, b.heat - dt / (b.lock > 0 ? 1.4 : 1.8));
    if (b.big) { // the big hill: the fan holds the cart up too
      const want = 370 + (i.right ? 80 : 0) - (i.left ? 100 : 0); b.vx += (want - b.vx) * 2.4 * dt; b.vy += 640 * dt - (on ? 1250 : 0) * dt; const sink = i.down ? 420 : 300; if (b.vy > sink) b.vy += (sink - b.vy) * 6 * dt; b.vy = Math.max(b.vy, -300); b.x += b.vx * dt; b.y += b.vy * dt; b.a += (clamp(b.vy / 900, -0.4, 0.5) - b.a) * Math.min(1, dt * 6); b.fuel -= on ? dt : 0; b.heat = 1 - Math.max(0, b.fuel) / 3.6; if (b.y >= sjG(b.x)) { b.y = sjG(b.x); this.home(st, b, 1); } return;
    }
    const top = on ? 355 : 415, drive = b.stun > 0 ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0), sl = (sjG(b.x + 8) - sjG(b.x - 8)) / 16; if (drive > 0) b.vx = b.vx > top ? approach(b.vx, top, dt * 300) : b.vx + 640 * dt; else if (drive < 0) b.vx = Math.max(0, b.vx - 760 * dt); else b.vx = Math.max(0, b.vx - 190 * dt + sl * 260 * dt); const x0 = b.x; b.x += b.vx * dt;
    if (st.part === 4 && x0 <= SJ.lip && b.x > SJ.lip) { b.x = SJ.lip + 1; b.big = true; b.fuel = 3.6; b.vy = -330; b.vx = 420; FX.boom(b.x - 20, b.y, 0.4); FX.word('YEEEHAW!', b.x, b.y - 90, PCOL[1], 36); Sfx.play('whoosh'); this.slow(st); return; }
    const g = sjG(b.x); if (b.air) { b.vy += 1450 * dt; b.y += b.vy * dt; b.a += (clamp(b.vy / 1100, -0.35, 0.35) - b.a) * Math.min(1, dt * 9); if (b.y >= g) { b.y = g; b.air = false; b.vy = 0; b.sq = 0.2; FX.smoke(b.x, b.y, 8, 'rgba(255,255,255,0.9)', 10); Sfx.play('land'); } } else { b.y = g; b.a += (Math.atan(sl) - b.a) * Math.min(1, dt * 14); if (press && b.stun <= 0) { b.air = true; b.vy = -500; b.y -= 1; Sfx.play('jump'); FX.smoke(b.x - 20, b.y, 6, 'rgba(255,255,255,0.9)', 8); } if (b.vx > 90 && Math.random() < dt * 34) FX.smoke(b.x - 34, b.y - 2, 1, 'rgba(255,255,255,0.85)', 7); } b.sq = Math.max(0, (b.sq || 0) - dt);
  },
  bump(st, b, word, x, again) { // (only the first bump at the same log costs a star)
    if (b.safe > 0) return; b.stun = 0.5; b.safe = 1.1; b.vx *= 0.25; if (!again) this.lose(st, 1, b.x, b.y); FX.hit(b.x + 26, b.y - 14, { k: 0.8, col: PCOL[1], dir: 3.14 }); FX.word(word, b.x, b.y - 70, '#ffffff', 26); Sfx.play('cuHit'); rumble(1, 0.4, 0.6, 180); },

  // ----- what they meet
  meet(st, dt) {
    const p = st.p, b = st.b, air = p.ph === 'fly', near = Math.min(p.x, b.x) - 400, far = Math.max(p.x, b.x) + 1100, py = p.y - 15, take = (q, n, col) => { q.got = st.T; st.combo = st.T - (st.lastC || -9) < 1.7 ? st.combo + 1 : 0; st.lastC = st.T; Sfx.play('sjStar', st.combo); this.give(st, n, q.x, q.y, col); };
    for (const q of st.items) {
      if (q.x < near) continue; if (q.x > far) break; if (q.got) continue; const d = Math.hypot(p.x - q.x, py - q.y);
      if (q.k === 'star') { const o = q.id ? [b.x, b.y - 24, 46] : [p.x, py, 40]; if (Math.hypot(o[0] - q.x, o[1] - q.y) < o[2]) { take(q, 1); FX.glint(q.x, q.y); } }
      else if (q.k === 'ring') { const o = q.id ? b : p, y = o.y - (q.id ? 24 : 15); if (o.x >= q.x && (o.x0 || o.x) < q.x) { if (Math.abs(y - q.y) < q.r + 8) { q.got = st.T; q.by = 1; st.rings++; st.chain = (st.chain || 0) + 1; const n = 3 + Math.min(3, st.chain - 1); this.give(st, n, q.x, q.y - 30); FX.ring(q.x, q.y, 90, q.id ? PCOL[1] : '#ffd76a', 7, 0.4); FX.sparks(q.x, q.y, 14, '#ffe9a8'); Sfx.play('sjRing', st.chain); Cam.punch(0.02); if (st.chain === 5) FX.word('Five in a row!', q.x, q.y - 70, '#ffe08a', 30); } else { q.miss = 1; st.chain = 0; } } }
      else if (q.k === 'ice') { if (Math.abs(b.x - q.x) < 42 && b.y - q.y < 90) { q.got = st.T; b.heat = 0; b.lock = 0; this.give(st, 1, q.x, q.y, '#9fe8ff'); FX.shards(q.x, q.y, 12, ['#dff8ff', '#8fd8ff'], 240); FX.word('Cool!', q.x, q.y - 52, '#9fe8ff', 20); Sfx.play('cuIce'); } }
      else if (q.k === 'log' || q.k === 'bear') { if (Math.abs(b.x - q.x) < q.w + 26 && b.y > sjG(q.x) - q.h && b.safe <= 0 && !b.fall) { if (q.k === 'bear') { q.up = st.T; Sfx.play('sjBear'); } this.bump(st, b, q.k === 'bear' ? 'GRRR!' : 'Bonk!', q.x, q.hit); q.hit = st.T; } }
      else if (q.k === 'gap') { if (q.bridge && q.down > 0 && q.down < 1) { q.down = Math.min(1, q.down + dt * 3.4); if (q.down === 1) { Sfx.play('sjBridge'); FX.smoke(q.x + 150, sjG(q.x), 10, 'rgba(255,255,255,0.9)', 11); fxShake(0.15); } } if (!(q.down > 0.5) && !b.air && !b.fall && Math.abs(b.x - q.x) < q.w - 16) { b.fall = 1.05; b.gx = q.x + q.w + 40; b.vx = 0; this.lose(st, 2, b.x, b.y); FX.word('Aaah!', b.x, b.y - 60, PCOL[1], 28); FX.smoke(b.x, b.y, 12, 'rgba(255,255,255,0.9)', 12); Sfx.play('fall'); } }
      else if (q.k === 'bell') { if (d < 52 && air) { q.got = st.T; q.of.down = 0.01; this.give(st, 2, q.x, q.y); FX.ring(q.x, q.y, 120, '#ffe08a', 6, 0.5); FX.word('DING!', q.x, q.y - 50, '#ffe08a', 32); Sfx.play('sjBell'); } }
      else if (q.k === 'lan') { q.y = q.y0 + Math.sin(st.T * 1.1 + q.o) * 12 + q.p * 16; q.p *= Math.exp(-dt * 6); if (air && Math.abs(p.x - q.x) < 42 && p.vy > -40 && p.y > q.y - 40 && p.y < q.y + 14) { p.vy = -400; q.p = 1; if (!q.hit) this.give(st, 1, q.x, q.y - 30); q.hit = st.T; FX.word('Boing!', p.x, p.y - 50, '#ffc070', 22); Sfx.play('sjBoing'); FX.sparks(q.x, q.y - 30, 8, '#ffb45a'); } }
      else if (q.k === 'cab') { q.x = Math.max(sjWay(q)[1] + 210, q.x0 - Math.max(0, (st.T - (q.t0 = q.t0 || st.T))) * q.v); q.y = q.y0 - (q.x0 - q.x) * 0.07; if (p.ph !== 'ball' && Math.abs(p.x - q.x) < 46 && p.y > q.y - 2 && p.y - 28 < q.y + 66) this.crash(st, p, 'Clang!'); }
      else if (q.k === 'tree') { const g = sjG(q.x), top = g - q.h; if (air && p.y > top + 12 && Math.abs(p.x - q.x) < 6 + (p.y - top) * 0.2) { this.crash(st, p, 'Crash!'); q.hit = st.T; FX.smoke(q.x, p.y - 20, 12, 'rgba(255,255,255,0.95)', 12); } }
      else if (q.k === 'owl') { q.x = q.x0 - (q.t0 ? (st.T - q.t0) * 40 : 0); if (!q.t0 && q.x - p.x < 760) { q.t0 = st.T; Sfx.play('sjOwl'); } q.y = q.y0 + Math.sin(st.T * 1.7 + q.o) * q.a; if (d < 40) { this.crash(st, p, 'Hoot!'); q.hit = st.T; } }
      else if (q.k === 'arch') { if (Math.abs(p.x - q.x) < 30 && air && Math.abs(py - q.y) > q.g - 8) this.crash(st, p, 'Crunch!'); else if (p.x > q.x + 30 && !q.done) { q.done = 1; if (air && Math.abs(py - q.y) < q.g) { this.give(st, 2, q.x, q.y); Sfx.play('sjRing', 3); } } }
    }
    p.x0 = p.x; b.x0 = b.x;
  },
  avalanche(st, dt) {
    const p = st.p, b = st.b, m = Math.min(p.x, b.x), gap = m - st.av; st.av += clamp(gap * 0.75, 270, 412) * dt; if (st.T % 0.35 < dt) { Sfx.play('sjRumble'); fxShake(clamp(0.35 - gap / 2600, 0.06, 0.3)); } if (Math.random() < dt * 40) FX.smoke(st.av + Math.random() * 40, sjG(st.av) - Math.random() * 190, 2, 'rgba(240,246,255,0.95)', 20);
    const toss = (o, id) => { FX.word('Whoooa!', o.x, o.y - 70, PCOL[id], 30); FX.smoke(o.x, o.y - 10, 24, 'rgba(255,255,255,0.95)', 16); this.lose(st, 2, o.x, o.y); Sfx.play('sjPoof'); fxShake(0.5); o.vy = -560; o.vx = 520; st.av = o.x - 520; }; if (b.x < st.av + 30 && !b.fall && !b.air) { toss(b, 1); b.air = true; b.y -= 6; b.safe = 1; } if (p.x < st.av + 30 && p.y > sjG(p.x) - 170) { toss(p, 0); p.ph = 'fly'; p.y -= 6; p.safe = 1; p.air = 0; }
  },

  // ----- the big hill
  slow(st) { if (!G.manual && !st.slowed) { st.slowed = true; G.slow = 0.55; st.slowT = st.T; } Cam.punch(0.05); fxShake(0.4); },
  launch(st, p, id, good) { p.x = SJ.lip + 1; p.y = SJ_LIP; p.vx = Math.max(380, p.vx); this.fly(st, p, good ? -470 : -340); p.big = true; FX.word(good ? 'PERFECT!' : 'WHEEE!', p.x, p.y - 80, '#ffe08a', 40); if (good) this.give(st, 3, p.x, p.y - 30); Sfx.play('whoosh'); this.slow(st); },
  home(st, o, id) { o.home = true; o.t = st.T; o.vx = o.vy = 0; if (id === 0) o.ph = 'ski'; FX.boom(o.x, o.y, 0.35); FX.smoke(o.x, o.y - 6, 40, 'rgba(255,255,255,0.98)', 22); fxShake(0.7); Sfx.play('sjPoof'); Sfx.play('cuHit', 1.2); FX.word('POOF!', o.x, o.y - 80, '#ffffff', 36); G.slow = 1; },
  // both pop out of the snow, the one behind slides up to the other, then the three cards and the whole hill cheers
  finish(st, dt) {
    const L = st.lead, T = st.tail, e0 = st.end, at = q => e0 < q && st.end + dt >= q; st.end += dt; st.blow = 0; const e = st.end, gx = L.x - 112;
    if (at(0.55)) { st.out = true; for (const o of [L, T]) { FX.smoke(o.x, o.y - 14, 34, 'rgba(255,255,255,0.98)', 18); FX.ring(o.x, o.y - 20, 90, '#ffffff', 6, 0.35); } Sfx.play('sjPoof'); Sfx.play('sjBoing'); fxShake(0.3); }
    if (st.out && !st.met) { const v = clamp((gx - T.x) * 3.2, -760, 760); T.x += v * dt; T.y = sjG(T.x); T.run = v; if (Math.random() < dt * 70 && Math.abs(v) > 60) FX.smoke(T.x - 30, T.y - 4, 2, 'rgba(255,255,255,0.95)', 11); if (Math.abs(gx - T.x) < 16) { st.met = e; T.run = 0; FX.hit(L.x - 58, L.y - 58, { k: 0.8, col: '#ffe08a' }); FX.word('HIGH FIVE!', L.x - 58, L.y - 128, '#ffffff', 28); Sfx.play('cuHit', 1.3); Sfx.play('sjStar', 8); Cam.punch(0.05); } }
    if (!st.met) return; const m = e - st.met, m0 = m - dt; for (let i = 0; i < 3; i++) if (m0 < 0.55 + i * 0.4 && m >= 0.55 + i * 0.4) { Sfx.play('sjRing', i * 4); FX.sparks(st.jx + 55 + i * 108, L.y - 215, 10, '#ffe08a'); fxShake(0.12); }
    if (m0 < 1.75 && m >= 1.75) { FX.word('29.5!', (L.x + gx) / 2, L.y - 150, '#ffe08a', 58); Sfx.play('sjRing', 12); Lumen.flash('#ffe9a8', 0.3); Cam.punch(0.06); fxShake(0.35); }
    if (m > 1.7 && m % 0.26 < dt) { const x = L.x + 60 + (Math.random() - 0.5) * 560, y = L.y - 190 - Math.random() * 90, c = ['#ff7f48', '#639cff', '#ffd447', '#ff8fb0', '#6fe0a0'][(Math.random() * 5) | 0]; FX.ring(x, y, 46, c, 5, 0.45); FX.sparks(x, y, 22, c, 0, 6.3, 260); Lumen.lamp(x, y, 160, c, 0.8); confetti(x, y - 60); Sfx.play('sjPoof', 0.4); }
    if (m > 3.5) levelClear();
  },

  cam(st, k) {
    Cam.box = { x: 0, y: 0, w: SJ.end + 900, h: sjG(SJ.end) + 420 }; const p = st.p, b = st.b, big = st.part === 4 && (p.big || b.big); if (st.slowT && st.T - st.slowT > 0.75) { G.slow = 1; st.slowT = 0; }
    const g = big ? Math.max(p.y, b.y) + 60 : sjG((p.x + b.x) / 2), hi = Math.min(p.y - 40, g - 190), span = Math.max(g - hi + (big ? 330 : 235), Math.abs(p.x - b.x) + 480), run = st.av > 0 && !st.end, /* (from the avalanche: it has to be in the picture, close behind them) */ z = clamp(H / span, 0.56, run ? 0.76 : 0.98), lx = st.end ? 0 : clamp((p.vx + b.vx) / 2, 0, 420) * (run ? 0.12 : 0.62); const wide = st.end ? st.jx + 590 - Math.min(st.lead.x - 112, st.tail.x) : 0, ez = clamp(W / wide, 0.56, 1.2);
    GAMES.look(st.end ? st.jx + 460 - (wide - 20) / 2 : (p.x + b.x) / 2 + lx, st.end ? g - (H / ez) * 0.27 : (hi + g) / 2 + (big ? 20 : -16), st.end ? ez : z, st.end ? 3.4 : k);
  },
};

// ===== the look =====
// Drawn by hand: what stands and drives in ski-jump-art.js (SJD), the ground and the far country in winter-land.js. The hour goes
// from starlight over the town to the sunrise over the big hill, in the backdrops' own colours and in the light pass
const SJ_AIR = [
  { sky: [[0, '#18243c'], [0.36, '#2f4466'], [0.62, '#66788f'], [0.8, '#a89f97'], [1, '#d2b48e']], o: { stars: 190, moon: [190, 84, 21, '#fff6e0'], seed: 6 }, below: '#8295ac', look: { day: 0.84, dayCol: '#ccd8f0', rays: 0.06 } },
  { sky: [[0, '#111d2b'], [0.45, '#264657'], [0.75, '#5a828c'], [1, '#a3b7b0']], o: { stars: 150, moon: [716, 100, 44, '#eafcff'], seed: 7 }, below: '#5d7f8a', look: { day: 0.78, dayCol: '#c2dcea', rays: 0.05 } },
  { sky: [[0, '#0f1b31'], [0.45, '#254567'], [0.78, '#5f8ba6'], [1, '#a9c5c8']], o: { stars: 220, seed: 8 }, below: '#7ba0b4', look: { day: 0.86, dayCol: '#cfe4f4', rays: 0.05 } },
  { sky: [[0, '#343a50'], [0.4, '#625f74'], [0.72, '#a08a8c'], [1, '#d3ac92']], o: { stars: 26, seed: 9 }, below: '#8f8ea2', look: { day: 0.9, dayCol: '#ecdde2', rays: 0.05 } },
  { sky: [[0, '#6483a0'], [0.34, '#b4aaaa'], [0.6, '#eeb791'], [0.8, '#f7d096'], [1, '#fbe9c0']], o: { sun: [690, 205, 40, '#ffe0a0'], seed: 5 }, below: '#c9a3a0', look: { day: 1, dayCol: '#fff1e2', sun: [690, 150], sunCol: '#ffd9a0', rays: 0.2 } },
];
const SJ_CLOUD = [null, null, null, { id: 'sjc3', lite: '#d9bfae', mid: '#a5949c', dark: '#6a6478' }, { id: 'sjc4', lite: '#fff0d6', mid: '#f3cbb0', dark: '#bf9399' }];
const sjArt = (key, w, h, ox, oy, paint, k = 1.5) => artSprite('sj' + key, w, h, ox, oy, paint, k), sjPut = (sp, x, y, r = 0, sx = 1, sy = sx) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); };
const sjBank = x => sjLand(x) - 22 - 15 * (1 + Quill.n1(77, x * 0.0043)) - 6 * Quill.n1(78, x * 0.017);
// what stands on the bank behind the run in each part: [what, how often]
const SJ_BANK = [[['chalet', 4.4], ['pine', 4], ['lamp', 2.2], ['snowman', 1], ['folk', 3], ['bush', 1.4]], [['pine', 12], ['bush', 2.4], ['deer', 1], ['rock', 1.6]], [['berg', 5], ['crystal', 2.4], ['rock', 1.4], ['peng', 1.6]], [['pine', 6], ['rock', 4], ['bush', 2]], [['folk', 6], ['lamp', 1.6], ['pine', 3], ['snowman', 1], ['flag', 0.7]]];

Object.assign(MODES.skijump, {
  backdrop() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock; if (G.mode !== 'play' && !st.T && st.p) this.cam(st, Infinity); const x = Cam.cx, k = sjPart(x), n = SJ.parts[k + 1], f = n && SJ_AIR[k + 1] ? clamp((x - n.x) / 1000 + 1, 0, 1) : 0; WINTER.light(SJ_AIR[k].look, f && SJ_AIR[k + 1].look, f);
    ctx.save(); if (f <= 0) this.scene(k, t, 1); else { const q = WINTER.turn(f, 460); this.scene(k, t, 1, false, 1); ctx.globalAlpha = q.sky; this.scene(k + 1, t, q.sky, false, 1); ctx.globalAlpha = 1; this.scene(k, t, 1, false, 2, q.out); this.scene(k + 1, t, 1, false, 2, q.in); } ctx.restore(); return true;
  },
  // (what later parts need: once down the whole run, so nothing is left to paint during play)
  pictures() { this.ground(G.mst); WINTER.unseen(st => this.travel(st)); },
  travel(st) {
    for (let k = 0; k < 5; k++) this.scene(k, 0, 1, true); for (let x = 0; x < SJ.end; x += 800) { Cam.x = x; Cam.y = sjBase(x) - 340; G.clock = x / 800 * 0.4; this.paint(); }
    for (let k = 0; k < 3; k++) { this.steam(k); WINTER.puffs(k); } this.heap(0, 0); st.jx = SJ.flat + 200; st.end = 1; st.met = 0.1; for (const c of [0, 0.5]) { G.clock = c; Cam.x = SJ.flat - 100; this.paint(); }
  },
  // which: 1 only the sky, 2 only the land, dy px lower than it should be. Else both
  scene(k, t, a, all, which = 3, dy = 0) {
    const A = SJ_AIR[k], cy = sjBase(Cam.cx) - 150, own = ctx.globalAlpha, S = (key, o, paint) => GAMES.strip('sj' + key, Object.assign({ cy, w: 1500, h: 460, seed: 5 + k, below: A.below }, o, { y: o.y + dy }), paint); if (which & 1) { const sky = GAMES.pic('sjSky' + k, W, H, 1, c => WINTER.sky(c, W, H, A.sky, A.o)); if (!sky.wait) ctx.drawImage(sky, 0, 0, W, H); else if (a === 1) { ctx.fillStyle = A.sky[2][1]; ctx.fillRect(0, 0, W, H); }
    if (k === 2 || (k === 0 && a === 1)) WINTER.aurora(t, k ? 230 : 170, 210, { a: (k ? 0.75 : 0.3) * own, x: Cam.cx * 0.05 }); ctx.globalAlpha = own; if (SJ_CLOUD[k]) { GAMES.clouds(SJ_CLOUD[k], k === 3 ? 7 : 5, 40, 200, 0.06, k === 3 ? 520 : 400, 0.95 * own, t, { cy: Cam.cy, v: k === 3 ? 34 : 6, seed: 4 + k }); ctx.globalAlpha = own; } } if (!(which & 2)) return;
    if (k === 0) {
      S('M0', { par: 0.05, y: 30, vy: 0.05 }, (c, w, h) => WINTER.fells(c, w, h, { base: 352, amp: 240, n: 4, col: '#6b8098', lite: '#a7b3c0', dark: '#4f637c', haze: '#a3a4a8', snow: '#dfe3e4', seed: 11, air: 0.4 }));
      S('N0', { par: 0.11, y: 86, vy: 0.1, x: 400 }, (c, w, h) => WINTER.fells(c, w, h, { base: 340, amp: 170, n: 6, col: '#5f748d', lite: '#94a4b5', dark: '#46596f', haze: '#8f9cad', snow: '#cdd6dc', seed: 32, air: 0.3 }));
      S('T0', { par: 0.24, y: 74, vy: 0.18, h: 480 }, (c, w, h, R, p) => { const f = Brush.ridge(5, w, 316, 50, 3); WINTER.slope(c, w, h, f, { top: '#a7b6c6', bot: '#7a8ea7', rim: '#d9e0e3', line: '#4b5d78' }); WINTER.village(c, w, f, R, p, { snow: '#cfd9e0', church: 0.36, n: 26, trees: 80, d: 120 }); });
    }
    if (k === 1) {
      S('M1', { par: 0.05, y: 40, vy: 0.05 }, (c, w, h) => WINTER.fells(c, w, h, { base: 350, amp: 220, n: 5, col: '#4b6b7c', lite: '#7d9aa5', dark: '#34525f', haze: '#7c9aa0', snow: '#b9cbd0', seed: 12, air: 0.4 }));
      S('F1', { par: 0.17, y: 60, vy: 0.14, h: 520 }, (c, w, h, R, p) => { const f = Brush.ridge(10, w, 340, 40, 3); WINTER._air(0.34, () => WINTER.woods(c, w, x => f(x) + 26, R, p, { n: 110, s: [90, 170], leaf: ['#48686e', '#3f6068', '#527376'], snow: '#a7bec5', d: [-10, 24] })); WINTER.slope(c, w, h, x => f(x) + 40, { top: '#86a3ac', bot: '#628590', rim: '#b4c8cc', line: '#33525c' }); });
      S('F2', { par: 0.4, y: 96, vy: 0.3, h: 560 }, (c, w, h, R, p) => { const f = Brush.ridge(20, w, 366, 40, 3); WINTER.woods(c, w, x => f(x) + 22, R, p, { n: 56, s: [170, 290], leaf: ['#33525a', '#2c4a54', '#3b5b5e'], snow: '#bfd1d5', d: [-12, 26], seed: 40 }); WINTER.slope(c, w, h, x => f(x) + 40, { top: '#8eacb5', bot: '#5d7f8a', rim: '#c4d6d9', line: '#2c4a54', seed: 8 }); for (let i = 0; i < 9; i++) { const x = R(0, w), y = f(x) - R(30, 110); p(x, 14, X => WINTER.eyes(c, X, y, i)); } });
    }
    if (k === 2) {
      S('M2', { par: 0.05, y: 20, vy: 0.05 }, (c, w, h) => WINTER.fells(c, w, h, { base: 370, amp: 250, n: 5, col: '#5b86a2', lite: '#a3c4d0', dark: '#3d6684', haze: '#8db0be', snow: '#d5e6ea', seed: 13, air: 0.35 }));
      S('C1', { par: 0.2, y: 16, vy: 0.16, h: 560 }, (c, w, h, R, p) => { for (let i = 0; i < 12; i++) { const x = (i + R()) * w / 12, bw = R(120, 240), bh = R(190, 370); p(x, 150, X => WINTER._air(0.25, () => WINTER.berg(c, X, 470, bw, bh, i, { lite: '#c3dbe2', mid: '#86aec2', dark: '#5684a0' }))); } const f = Brush.ridge(12, w, 456, 12, 3); WINTER.slope(c, w, h, f, { top: '#a4c0cc', bot: '#7ba0b4', rim: '#d5e5e8', line: '#3f667f' }); });
      S('C2', { par: 0.44, y: 30, vy: 0.34, h: 600, x: 300 }, (c, w, h, R, p) => { for (let i = 0; i < 4; i++) { const x = (i + R(0.25, 0.75)) * w / 4, fw = R(90, 130), fh = R(260, 370); p(x, 200, X => WINTER.falls(c, X, 500, fw, fh, i)); } for (let i = 0; i < 11; i++) { const x = R(0, w), bw = R(90, 190), bh = R(90, 210); p(x, 110, X => WINTER.berg(c, X, 508, bw, bh, i + 20)); } const f = Brush.ridge(14, w, 494, 12, 3); WINTER.slope(c, w, h, f, { top: '#b7cfd8', bot: '#7ba0b4', rim: '#e4eeee', line: '#3f667f', seed: 7 }); });
    }
    if (k === 3) {
      S('M3', { par: 0.05, y: 10, vy: 0.05 }, (c, w, h) => WINTER.fells(c, w, h, { base: 390, amp: 300, n: 4, col: '#7d7c92', lite: '#b9aeb4', dark: '#5d5e78', haze: '#a99ea6', snow: '#e2d9d8', seed: 14, air: 0.35 }));
      S('N3', { par: 0.14, y: 60, vy: 0.12, h: 500 }, (c, w, h) => WINTER.fells(c, w, h, { base: 400, amp: 250, n: 5, col: '#6b6b82', lite: '#a69da8', dark: '#4c4e66', haze: '#8f8b9c', snow: '#cfc8cc', seed: 24, air: 0.22 }));
      S('F3', { par: 0.34, y: 90, vy: 0.26, h: 520 }, (c, w, h, R, p) => { const f = Brush.ridge(16, w, 350, 50, 3); WINTER.woods(c, w, x => f(x) + 14, R, p, { n: 60, s: [70, 160], leaf: ['#4b5668', '#434f60', '#566070'], snow: '#cbc9d2', d: [-6, 30], seed: 70 }); WINTER.slope(c, w, h, x => f(x) + 34, { top: '#b3b1c0', bot: '#8f8ea2', rim: '#dcd7dc', line: '#53546c', seed: 9 }); });
    }
    if (k === 4) {
      const dive = clamp((Cam.cy - SJ_LIP - 250) / 700, 0, 1), rise = Math.pow(1 - dive, 1.4) * 520;
      S('M4', { par: 0.04, y: 40, vy: 0.05 }, (c, w, h) => WINTER.fells(c, w, h, { base: 340, amp: 170, n: 5, col: '#b3989c', lite: '#e8c4a8', dark: '#8d7f92', haze: '#efc7a4', snow: '#fbe7cf', seed: 15, air: 0.5 }));
      S('S4', { par: 0.14, y: 130, vy: 0.34, h: 700, below: '#eec1a2' }, (c, w, h) => WINTER.sea(c, w, h, 210, { lite: '#fdeccf', mid: '#eec1a2', dark: '#b98c92' }, 3));
      if (dive > 0 || all) S('V4', { par: 0.3, y: 30 + rise, vy: 0, h: 460 }, (c, w, h, R, p) => { const f = Brush.ridge(8, w, 200, 80, 3); WINTER.slope(c, w, h, f, { top: '#e6cfc8', bot: '#c9a3a0', rim: '#fdf0dc', line: '#7d6272' }); WINTER.woods(c, w, f, R, p, { n: 120, s: [44, 96], leaf: ['#7c7a72', '#6e7470', '#87806f'], snow: '#f7e4d2', d: [4, 190], seed: 90, clear: x => Math.abs(x - w * 0.55) < 190 }); WINTER.village(c, w, f, R, p, { leaf: '#7c7a72', snow: '#f7e4d2', church: 0.55, n: 13, trees: 0, d: 130 }); });
    }
  },
  // what stays the same all along: the ground and the bank, made once
  ground(st) { return st.ground || (st.ground = { land: WINTER.land('sjL', { f: sjLand, ice: [[13900, 20700]], gaps: st.items.filter(q => q.k === 'gap'), depth: 480 }), bank: WINTER.bank('sjB', { f: sjBank, depth: 130, tone: 0.45 }), front: WINTER.bank('sjF', { f: sjFront, depth: 420, tone: 0.1, x0: SJ.flat - 860, fill: true }) }); },
  ways(st, x0, x1) { // the cable ways: huts, masts, the cable from one to the next
    for (const w of SJ.ways) {
      if (w[1] - 300 > x1 || w[3] + 300 < x0) continue; const q = st.items.find(o => o.k === 'cab' && o.x0 === w[0]), Y = x => q.y0 - 62 + (x - q.x0) * 0.07, wh = [w[1] + 44, w[3] - 40], P = [[wh[0], sjBank(w[1]) - 214], ...w[2].map(x => [x, Y(x)]), [wh[1], sjBank(w[3]) - 214]];
      for (const x of w[2]) { const h = sjBank(x) + 6 - Y(x); sjPut(sjArt('Mast', 110, 330, 55, 318, c => SJD.mast(c), 1.6), x, sjBank(x) + 6, 0, 0.9, h / 307); } for (let i = 1; i < P.length; i++) GAMES.cord(ctx, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 3, 2.4, '#4b515a');
      for (const i of [0, 1]) { const x = i ? w[3] : w[1]; sjPut(sjArt('Whl', 110, 270, 55, 250, c => SJD.wheel(c), 1.6), wh[i], sjBank(x) + 8); sjPut(sjArt('Stn', 290, 210, 125, 190, c => SJD.station(c)), x, sjBank(x) + 8); Lumen.lamp(x, sjBank(x) - 40, 140, '#ffc070', 0.5); }
    }
  },
  gap(q) { // the bridge over a crevasse: standing on its end until the bell rings, then down with a bang
    if (!q.bridge) return; const a = q.x - q.w, b = q.x + q.w, ya = sjG(a), yb = sjG(b), u = 1 - Math.pow(1 - q.down, 2), n = q.w * 2 + 34, an = -1.35 * (1 - u) + Math.atan2(yb - ya, q.w * 2) * u, k = n / 392, wx = a - 26, top = ya - 100;
    sjPut(sjArt('Win', 90, 130, 36, 116, c => SJD.winch(c)), wx, ya + 2); const ex = a - 14 + Math.cos(an) * n * 0.72, ey = ya - 1 + Math.sin(an) * n * 0.72; GAMES.cord(ctx, wx + 2, top, ex, ey, u > 0.95 ? 12 : 2, 2.6, '#6a4a38'); sjPut(sjArt('Bri', 410, 60, 6, 24, c => SJD.bridge(c)), a - 14, ya - 1, an, k, k);
  },
  hill(st, x0, x1) { // the big hill: the table at its lip, a row of twigs and a sign for every few metres, the judges at the bottom
    const L = SJ.lip, a = SJ_RISE, w = L - a, y0 = SJ_LIP - 130; if (a < x1 && L + 40 > x0) { sjPut(sjArt('Lip', w + 60, 420, 20, 0, c => { c = Quill.raw(c); c.translate(0, 0); SJD.ramp(c, w, u => sjLand(a + u * w) - y0, u => sjG(a + u * w) - y0, 8); }), a, y0); for (const i of [4, 6]) Lumen.lamp(a + w * i / 9, sjG(a + w * i / 9) - 44, 130, '#ffcf80', 0.5); }
    for (let i = 0; i < 9; i++) { const x = L + 1100 + i * 260; if (x < x0 - 80 || x > x1 + 80) continue; const m = Math.round((x - L) / 21), s = Slope.slope(sjG, x); sjPut(sjArt('Twg' + (i === 6 ? 1 : 0), 60, 40, 30, 14, c => { c = Quill.raw(c); for (let j = 0; j < 9; j++) QB.limb(c, [-24 + j * 5, 4 + (j % 3) * 2, -10 + j * 5, 12 + (j % 2) * 6], 2, 1, i === 6 ? '#8c4034' : '#3f5a4a', j); }), x, sjG(x), s); sjPut(sjArt('Sig' + m, 90, 90, 45, 74, c => SJD.sign(c, m + ' m', i === 6)), x + 26, sjBank(x + 26) + 3); }
  },
  // the judges' stand comes up from behind the bank where the two have landed, on posts as long as the hill needs them there
  stand(st, t) {
    if (!st.jx) return; const u = clamp(st.end / 0.55, 0, 1) - 1, up = 1 + 2.4 * u * u * u + 1.4 * u * u, X = st.jx + 175, Y0 = Math.min(sjBank(X) + 6, sjBank(X - 165) + 62), Y = Y0 + (1 - up) * 380;
    for (let i = 0; i < 3; i++) GAMES.judge(ctx, i, X - 108 + i * 108, Y - 96, 1.2, st.met && st.end - st.met > 0.55 + i * 0.4 ? { str: String([10, 9.5, 10][i]) } : null, G.clock);
    for (const d of [-150, 0, 150]) { const h = sjBank(X + d) + 16 - Y0 + 60; sjPut(sjArt('Leg', 60, 230, 30, 216, c => SJD.leg(c)), X + d, Y + h - 60, 0, 1, h / 200); } sjPut(sjArt('Box', 360, 170, 180, 154, c => { c = Quill.raw(c); c.translate(-165, -150); SJD.box(c); }), X, Y);
  },
  // in front of the run at the bottom of the hill: a fence with bunting and rows of fans who stand in the snow and look up
  front(st, x0, x1, t) {
    const A = SJ.flat - 400, D = 92, y = sjFront; if (x1 < A - 80) return; const party = st.end > 0, low = Cam.y + H / Cam.z; this.ground(st).front.draw();
    for (let i = Math.ceil(A / D); i * D < x1 + D; i++) { const x = i * D; if (x < x0 - D) continue; ctx.save(); ctx.transform(1, (y(x + D) - y(x)) / D, 0, 1, x, y(x)); blitSprite(sjArt('Fen' + (i & 1), 112, 90, 8, 58, c => { c = Quill.raw(c); for (const yy of [-34, -16]) QB.beam(c, 0, yy, D + 2, yy, 6.4, '#94694a', yy + i % 2); QB.beam(c, 0, -50, 0, 8, 10, '#80583e', 3 + (i & 1)); GPen.bunting(c, 0, -46, D, -46, 9, i & 1 ? ['#b0483a', '#cf9a3c', '#4f7f9e'] : ['#cf9a3c', '#4f7f9e', '#e8dcc0'], 5); c.translate(0, -50); WINTER.cap(c, -7, 7, 3, 5); c.translate(0, 56); WINTER.drift(c, 0, 0, 40, 9, 4); }), 0, 0); ctx.restore(); }
    for (let r = 0; r < 7; r++) { const g = 52 + r * 4, s = 1.25 + r * 0.12; for (let i = Math.floor((Math.max(x0, A) - 50) / g); i * g < x1 + 60; i++) { const h = hash(i, 61 + r), x = i * g + h % 17 + (r & 1) * 24; if (x < A + 40 || h % 9 === 0) continue; const Y = y(x) + 64 + r * 50 + (h >>> 5) % 9; if (Y - 80 > low) continue; const up = party || (h >>> 13) % 3 === 0, b = reduceMotion ? 0 : Math.abs(Math.sin(t * (party ? 8 : 4.4) + (h % 63) / 10)) * (party ? 13 : 5) * (up ? 1 : 0.3), c = (h >>> 9) % 6; if ((h >>> 16) % 10 < 4) WINTER.penguin(x, Y - b, s * 1.35, { col: c, pose: 'back' }); else WINTER.fan(x, Y - b, s * 0.95, { kind: (h >>> 18) % 6, up, back: true, col: c }); } }
  },
  prop(kind, x, y, v, h, t, st) {
    const party = st.end > 0 || sjPart(x) === 4, near = Math.abs(st.p.x - x) < 420 || party, hop = k => (reduceMotion || !near ? 0 : Math.abs(Math.sin(t * 6 + k)) * 6);
    if (kind === 'chalet') { const w = 168 + (v % 3) * 24; sjPut(sjArt('Cha' + v, 330, 290, 150, 268, c => WINTER.chalet(c, 0, 0, w, v + 2)), x, y + 8); Lumen.lamp(x, y - 50, 150, '#ffc070', 0.5); }
    else if (kind === 'pine') { const k = (110 + (h >>> 4) % 110) / 200; sjPut(sjArt('Pin' + v, 170, 230, 85, 210, c => WINTER.pine(c, 0, 0, 200, v)), x, y + 6, reduceMotion ? 0 : Math.sin(t * 1.1 + x) * 0.008, k); }
    else if (kind === 'lamp') { sjPut(sjArt('Lam', 60, 130, 30, 118, c => WINTER.lantern(c, 0, 0, 100)), x, y + 3); Lumen.lamp(x, y - 80, 150, '#ffcf80', 0.65); }
    else if (kind === 'snowman') sjPut(sjArt('Snm' + (v & 3), 80, 110, 40, 98, c => WINTER.snowman(c, 0, 0, 76, v & 3)), x, y + 4);
    else if (kind === 'bush') sjPut(sjArt('Bus' + v, 110, 70, 55, 58, c => WINTER.bush(c, 0, 0, 56, v)), x, y + 5);
    else if (kind === 'rock') sjPut(sjArt('Roc' + v, 130, 90, 65, 74, c => WINTER.rock(c, 0, 0, 64 + v * 6, v)), x, y + 6);
    else if (kind === 'berg') sjPut(sjArt('Ber' + v, 210, 250, 105, 226, c => WINTER.berg(c, 0, 0, 100 + v * 10, 120 + (v * 37) % 90, v + 3)), x, y + 8);
    else if (kind === 'crystal') { sjPut(sjArt('Cry' + (v & 1), 110, 110, 55, 94, c => WINTER.crystal(c, 0, 0, 78, v & 1 ? '#7fb2c6' : '#8fa6cc', v)), x, y + 6); Lumen.lamp(x, y - 30, 90, '#9fdcf0', 0.35); }
    else if (kind === 'deer') WINTER.fan(x, y + 3, 1.7, { kind: 4, face: st.p.x < x ? -1 : 1, col: v % 6 });
    else if (kind === 'flag') sjPut(sjArt('Flg' + (v & 3), 90, 150, 18, 136, c => { c = Quill.raw(c); QB.beam(c, 0, 6, 0, -124, 6, '#80583e', 3); const P = WINTER.path([[2, -122], [28, -128, 52, -118], [66, -114, 70, -120], [66, -96, 70, -84], [40, -78, 28, -88], [14, -92, 2, -86]]); Quill.form(c, P, WINTER.pal[v & 3], { ink: WINTER.ink, w: 1.6, seed: v + 3 }); GPen.star5(c, 34, -103, 9, '#efe3c6'); WINTER.drift(c, 0, 6, 34, 8, 4); }), x, y + 3);
    else if (kind === 'peng') for (let i = 0; i < 3; i++) WINTER.penguin(x + i * 27 - 27, y + 3 + (i & 1) * 3 - hop(i * 2 + x), 1.25, { col: (v + i) % 6, pose: near ? 'flap' : 'stand', face: st.p.x < x ? -1 : 1 });
    else for (let i = 0; i < 3; i++) WINTER.fan(x + i * 34 - 34, y + 3 + (i & 1) * 3 - hop(i * 2 + x), 1.05 + (v % 3) * 0.06, { kind: (v + i * 2) % 6, up: near && (h >>> i) & 1, col: (v + i) % 6, face: st.p.x < x ? -1 : 1 });
  },
  free(x, w = 60) { return !(x < 40 || (x > SJ_RISE - 60 && x < SJ.lip + 760) || SJ.ramps.some(r => x + w > r[0] + 260 && x - w < r[1] + 60) || SJ.ways.some(q => [q[1], ...q[2], q[3]].some((X, i) => Math.abs(x - X) < w + (i === 0 || i === q[2].length + 1 ? 120 : 30)))); },

  draw() { Quill.bare(() => this.paint()); },
  paint() {
    const st = G.mst, p = st.p, b = st.b, t = reduceMotion ? 0 : G.clock, z = Cam.z, x0 = Cam.x - 60, x1 = Cam.x + W / z + 60, on = (q, m) => q.x > x0 - m && q.x < x1 + m, g = this.ground(st); if (G.mode === 'play' && !Quill.scouting) for (const [o, tr, ok] of [[p, st.track[0], p.ph === 'ski'], [b, st.track[1], !b.air && !b.fall && !b.big]]) if (ok && !(tr[tr.length - 1] > o.x - 12)) { tr.push(o.x); if (tr.length > 90) tr.shift(); }
    // on the bank behind the run: what belongs to the place
    const D = 84; for (let i = Math.floor((x0 - 260) / D); i * D < x1 + 260; i++) { const h = hash(i, 91), x = i * D + h % 34, k = sjPart(Math.max(0, x)); const L = SJ_BANK[k]; let sum = 0; for (const q of L) sum += q[1]; let u = ((h >>> 6) % 1000) / 1000 * sum, kind = L[0][0]; for (const q of L) { if ((u -= q[1]) <= 0) { kind = q[0]; break; } } const big = kind === 'chalet' || kind === 'berg'; if (big && i % 3) kind = k === 2 ? 'crystal' : 'pine'; if (!this.free(x, big ? 130 : 46) || st.items.some(q => (q.k === 'gap' && Math.abs(q.x - x) < q.w + 60) || (q.k === 'arch' && Math.abs(q.x - x) < 300) || (q.k === 'bell' && Math.abs(q.x + 46 - x) < 50))) continue; /* (who stands where the judges come up ducks behind the bank) */ const duck = st.jx && x > st.jx - 50 && x < st.jx + 400 && !/pine|lamp|bush|rock|flag/.test(kind) ? clamp(st.end / 0.3, 0, 1) : 0; if (duck < 1) this.prop(kind, x, sjBank(x) + duck * duck * 130, (h >>> 16) % 7, h, t, st); }
    this.ways(st, x0, x1); for (const q of st.items) if (q.k === 'tree' && on(q, 200)) this.item(q, st, t, -1); this.stand(st, t); g.bank.draw(); for (const q of st.items) if (q.k === 'cab' && on(q, 200)) this.item(q, st, t, -1);
    for (const q of st.items) if (q.k === 'arch' && on(q, 320)) this.item(q, st, t, -1); g.land.draw(); this.marks(st, x0);
    for (const r of SJ.ramps) if (r[1] + 60 > x0 && r[0] - 20 < x1) this.ramp(r); if (x1 > SJ.lip - 1100) this.hill(st, x0, x1); Lumen.mark(); for (const q of st.items) if (q.k === 'gap' && on(q, 300)) this.gap(q);
    for (const q of st.items) if (q.k !== 'tree' && q.k !== 'cab' && q.k !== 'arch' && on(q, 90)) this.item(q, st, t, -1);
    if (st.blow > 0.02) this.beam(st, t); this.cart(st, b, t); this.pipDraw(st, p, t); for (const q of st.items) if (q.k === 'ring' && on(q, 60)) this.item(q, st, t, 1); if (st.av > 0) this.slide(st, t, x0); this.front(st, x0, x1, t);
    if (G.mode === 'play' && (b.heat > 0.04 || b.lock > 0) && !b.home && !b.fall) HUD.meter(b.x + SJ.fan, b.y - 70, 60, b.big ? 1 - b.heat : b.heat, b.lock > 0 && !b.big ? '#d0553a' : b.big ? '#7fb8d0' : b.heat > 0.65 ? '#d98a4a' : '#8fc4d4');
  },
  // two sets of tracks behind them
  marks(st, x0) { for (const [tr, d, w] of [[st.track[1], 0, 9], [st.track[0], 0, 2.2], [st.track[0], 5, 2.2]]) for (const [cl, dy] of [['rgba(64,92,124,0.42)', 4], ['rgba(255,253,244,0.5)', 5.6]]) { ctx.strokeStyle = cl; ctx.lineWidth = w * (dy > 5 ? 0.4 : 1); ctx.lineCap = 'butt'; if (w > 5) ctx.setLineDash([3, 4]); ctx.beginPath(); let last = -1e9; for (const x of tr) { if (x < x0 - 40 || (w < 5 && sjRamp(x))) continue; if (x - last > 30) ctx.moveTo(x, sjG(x) + dy + d); else ctx.lineTo(x, sjG(x) + dy + d); last = x; } ctx.stroke(); ctx.setLineDash([]); } ctx.lineCap = 'round'; },
  ramp(r) { const [a, b, h] = r, w = b - a, i = SJ.ramps.indexOf(r), base = u => sjG(a + u * w), top = u => base(u) - h * u * u * (1.25 - 0.25 * u), y0 = Math.min(top(1), top(0), top(0.8)) - 90; sjPut(sjArt('Rmp' + i, w + 60, 430, 20, 0, c => SJD.ramp(c, w, u => base(u) - y0, u => top(u) - y0, i + 3)), a, y0); for (let j = 4; j < 10; j += 2) { const u = j / Math.round(w / 82); if (u < 1) Lumen.lamp(a + u * w, top(u) - 48, 130, '#ffcf80', 0.6); } },
  item(q, st, t, half) {
    const x = q.x, g = sjG(x);
    if (q.k === 'ring') { // it hangs from paper balloons, tied to a peg in the snow. Over the big hill Bo's hangs under Pip's, and both stay
      const pop = q.got ? st.T - q.got : -1, duo = q.duo !== undefined, up = pop > 0 && !duo ? pop * pop * 300 : duo && st.end ? st.end * st.end * 260 : 0, /* (at the end their balloons take them away) */ a = pop > 0 && !duo ? clamp(1.5 - pop, 0, 1) : q.miss ? 0.55 : 1; if (a <= 0) return; const sway = Math.sin(t * 1.1 + x) * 0.03, y = q.y - up, col = q.miss ? '#8f8a86' : pop > 0 && duo ? '#e6d6a4' : q.id ? '#4f86b4' : '#d99a3c';
      if (half < 0) { ctx.save(); ctx.globalAlpha = a; if (pop < 0 || duo) { if ((!duo || q.id) && !st.end) GAMES.cord(ctx, x, y + q.r + 4, x + 16, sjBank(x + 16) + 8, 5, 1, '#6a5444'); if (duo && q.id) for (const d of [-9, 9]) GAMES.cord(ctx, x - 20 + d, y - 170 + q.r + 4, x + d * 0.6, y - q.r - 4, 1, 1, '#6a5444'); } if (!duo || !q.id) sjPut(sjArt('Lif' + q.id, 110, 130, 55, 120, c => SJD.lift(c, q.id)), x, y - q.r - 3, sway, q.r / 50); ctx.restore(); }
      GAMES.hoop(x, y, q.r * (pop > 0 ? 1 + (duo ? Math.max(0, 0.2 - pop) : Math.min(0.3, pop) * 0.5) : 1), col, half, t, { tall: true, a }); if (half < 0 && pop < 0 && !q.miss) Lumen.lamp(x, q.y, 110, q.id ? '#a9ccec' : '#ffdca0', 0.4); return;
    }
    if (q.k === 'arch') { const a = g - (q.y + q.g), b = g - (q.y - q.g), n = Math.ceil(b + 150); sjPut(sjArt('Gat' + q.x, 520, n + 30, 260, n, c => SJD.gate(c, a, b)), x, g + 2); Lumen.lamp(x, q.y, 120, '#a5dcee', 0.35); return; }
    if (q.k === 'star') { if (q.got || st.end > 0.4) return; const w = Math.cos(t * 2.4 + x * 0.02), y = q.y + Math.sin(t * 2.4 + x * 0.013) * 4; sjPut(sjArt('Str' + (q.id || 0), 40, 40, 20, 20, c => SJD.star(c, q.id), 2.4), x, y, Math.sin(t * 1.7 + x) * 0.12, 0.45 + 0.55 * Math.abs(w), 1); }
    else if (q.k === 'ice') { if (q.got) return; Lumen.lamp(x, g - 24, 100, '#9fe0f4', 0.55); sjPut(sjArt('Ice', 90, 90, 45, 74, c => WINTER.crystal(c, 0, 0, 60, '#6fb6d2', 3), 2), x, g + 5); }
    else if (q.k === 'log') sjPut(sjArt('Log' + (q.art & 1), 110, 70, 55, 58, c => SJD.logs(c, q.art & 1), 2), x, g + 4, Slope.slope(sjG, x) + (q.hit && st.T - q.hit < 0.4 ? Math.sin((st.T - q.hit) * 40) * 0.08 : 0));
    else if (q.k === 'bear') { const up = q.up && st.T - q.up < 1.6, br = Math.sin(t * 2 + x) * 0.015; sjPut(sjArt('Bea' + (up ? 1 : 0), 150, 130, 74, 118, c => SJD.bear(c, up), 2), x, g + 4, Slope.slope(sjG, x) * 0.7, 1 - br * 0.6, 1 + br); if (!q.up) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = Math.min(1, (1 - u) * 1.6, u * 6) * 0.9; text('z', x + 50 + u * 24 + Math.sin(u * 7) * 5, g - 38 - u * 44, 13 + u * 12, '#f4efe0', 'center'); ctx.globalAlpha = 1; } }
    else if (q.k === 'bell') { const sw = q.got ? Math.sin((st.T - q.got) * 14) * Math.exp(-(st.T - q.got) * 0.9) * 0.9 : Math.sin(t * 2 + x) * 0.06, h = Math.round(g - q.y + 34), w = q.of; GAMES.cord(ctx, x + 38, q.y - 26, w.x - w.w - 24, sjG(w.x - w.w) - 98, 24, 2, '#8a6a48'); sjPut(sjArt('Gib' + h, 150, h + 60, 40, h + 34, c => SJD.gibbet(c, h)), x, g + 3); sjPut(sjArt('Bel', 70, 74, 35, 34, c => SJD.bell(c), 2), x - 2 + Math.sin(sw) * -27, q.y - 27 + Math.cos(sw) * 27, sw); if (!q.got) { Lumen.lamp(x, q.y, 120, '#ffd694', 0.6); if (x - st.p.x < 900 && x > st.p.x) HUD.point(x, q.y - 60, { id: 0 }); } }
    else if (q.k === 'vent') { sjPut(sjArt('Spr', 150, 60, 75, 26, c => SJD.spring(c), 2), x, g + 1); for (let i = 0; i < 13; i++) { const u = (t * 0.5 + i / 13) % 1, s = 0.24 + u * 0.62; ctx.globalAlpha = (1 - u) * 0.42 * Math.min(1, u * 9); sjPut(this.steam(i % 3), x + Math.sin(i * 2.4 + t) * 22 * u, g - u * 520 - 10, i + u * 1.4, s); } ctx.globalAlpha = 1; }
    else if (q.k === 'lan') { ctx.save(); ctx.translate(x, q.y); ctx.rotate(Math.sin(t * 1.2 + q.o) * 0.05); ctx.scale(1 + q.p * 0.12, 1 - q.p * 0.16); blitSprite(sjArt('Lan' + (q.o & 3), 100, 96, 50, 42, c => SJD.sky(c, q.o), 2), 0, 0); ctx.restore(); Lumen.lamp(x, q.y, 170, '#ffbe78', 0.85); }
    else if (q.k === 'cab') { const i = (q.x0 / 100 | 0) & 3; ctx.save(); ctx.translate(x, q.y - 62); ctx.rotate(Math.sin(t * 1.4 + q.x0) * 0.045); ctx.translate(0, 62); blitSprite(sjArt('Cab' + i, 110, 146, 55, 76, c => SJD.cabin(c, i), 2), 0, 0); ctx.restore(); Lumen.lamp(x, q.y + 16, 110, '#ffd98a', 0.55); }
    else if (q.k === 'owl') { const up = Math.sin(t * 11 + q.o) > 0; sjPut(sjArt('Owl' + (up ? 1 : 0), 120, 84, 60, 44, c => SJD.owl(c, up), 2), x, q.y + (up ? 3 : -3), q.hit && st.T - q.hit < 0.8 ? (st.T - q.hit) * 9 : 0, 1.12); Lumen.lamp(x, q.y - 4, 60, '#ffe0a0', 0.3); }
    else if (q.k === 'tree') { const h = q.h + 26, i = (x / 10 | 0) % 3, k = q.hit && st.T - q.hit < 0.7 ? Math.sin((st.T - q.hit) * 26) * 0.09 * (0.7 - st.T + q.hit) : reduceMotion ? 0 : Math.sin(t * 1.1 + x) * 0.008; sjPut(sjArt('Fir' + i, 220, 330, 110, 304, c => WINTER.pine(c, 0, 0, 290, i + 9, { foot: false }), 1.6), x, g + 12, k, h / 290 * 1.05, h / 290); }
  },
  steam(k) { return sjArt('Stm' + k, 220, 200, 110, 100, c => WINTER.puff(c, 0, 0, 84, 40 + k * 7, { lite: '#f4f6f0', mid: '#e0e8e8', dark: '#c3d2d6', ink: '#9fb4bc' }), 1); },
  beam(st, t) { // the air above the fan: brushed streaks that rise and spread, thinner with height
    const b = st.b, x = b.x + SJ.fan, y = b.y - 46, k = st.blow; if (sjRamp(b.x)) return; const g = ctx.createLinearGradient(0, y, 0, y - 560); g.addColorStop(0, `rgba(226,238,240,${0.3 * k})`); g.addColorStop(1, 'rgba(226,238,240,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 36, y); ctx.lineTo(x - 150, y - 560); ctx.lineTo(x + 150, y - 560); ctx.lineTo(x + 36, y); ctx.fill(); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6) % 1, w = 34 + u * 108, a0 = 0.2 + t * 2.4 + i; for (const [d, cl, lw] of [[1.4, `rgba(64,92,116,${(1 - u) * 0.4 * k})`, 1], [0, `rgba(250,252,248,${(1 - u) * 0.8 * k})`, 3 * (1 - u) + 1]]) { ctx.strokeStyle = cl; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(x, y - u * 540 + d, w, w * 0.2, 0, a0, a0 + 3.4); ctx.stroke(); } }
    ctx.fillStyle = `rgba(252,253,248,${0.75 * k})`; ctx.beginPath(); for (let i = 0; i < 22; i++) { const h = hash(i, 7), u = (t * (1.3 + h % 7 / 10) + h % 97 / 97) % 1, s = ((h >>> 8) % 100) / 50 - 1, X = q => x + s * (32 + q * 112) + Math.sin(q * 9 + i) * 6, Y = q => y - q * 560, w = 1.8 * (1 - u); ctx.moveTo(X(u), Y(u)); ctx.quadraticCurveTo(X(u + 0.04) + w, Y(u + 0.04), X(u + 0.08), Y(u + 0.08)); ctx.quadraticCurveTo(X(u + 0.04) - w, Y(u + 0.04), X(u), Y(u)); } ctx.fill(); Lumen.lamp(x, y - 60, 170, '#d5ecf4', 0.3 * k);
  },
  cart(st, b, t) {
    if (b.fall > 0) { const u = 1.05 - b.fall; if (u < 0.45) { const q = u / 0.45; ctx.save(); ctx.globalAlpha = 1 - q * q; ctx.translate(b.x + q * 30, b.y + q * q * 190); ctx.rotate(0.5 + q * 1.5); this.cartBody(st, b, t); ctx.restore(); } return; }
    ctx.save(); ctx.translate(b.x, b.y + 1); const sq = Math.sin((b.sq || 0) / 0.2 * 3.14) * 0.14; ctx.rotate(b.a + (b.stun > 0 ? Math.sin(b.stun * 40) * 0.06 : 0)); ctx.scale(1 + sq, 1 - sq); if (b.safe > 0 && Math.sin(st.T * 40) > 0.4) ctx.globalAlpha = 0.55; if (b.home && !st.out) { ctx.rotate(-0.5); ctx.translate(0, 12); } else if (b.home) { ctx.rotate(-b.a + (st.met ? Math.sin(t * 7) * 0.05 : b.run ? -0.1 : 0)); ctx.translate(0, st.met ? -Math.abs(Math.sin(t * 7)) * 9 : 0); } this.cartBody(st, b, t); ctx.restore(); if (b.home && !st.out) this.heap(b.x, b.y);
  },
  cartBody(st, b, t) {
    const k = st.blow, hot = b.heat, shake = k > 0.3 && !reduceMotion ? Math.sin(t * 60) * 0.5 : 0; ctx.save(); ctx.translate(0, shake); blitSprite(sjArt('Cart', 150, 90, 68, 78, c => SJD.cart(c), 2.2), 0, 0); GAMES.hero(1, 28, -32, { s: 1.26, face: 1, pose: 'sit', shade: false, vx: 0, mood: b.stun > 0 ? 'sad' : b.big ? 'wow' : k > 0.5 ? 'fierce' : b.lock > 0 ? 'scared' : null, stun: b.stun > 0.2, hands: st.end ? [[-14, -30 + Math.sin(t * 9) * 3], [14, -30 - Math.sin(t * 9) * 3]] : [[14, -11], [17, -8]], gaze: k > 0.5 ? [-0.4, -1] : null });
    // the fan lying on its back: blades turn in the drum, the cage over them; hot, its middle glows
    ctx.translate(SJ.fan, -44); blitSprite(sjArt('Cag0', 96, 36, 48, 18, c => SJD.cage(c, 0), 2.2), 0, 0); if (!Quill.scouting) st.fanA = (st.fanA || 0) + (0.05 + k * 0.7) * (reduceMotion ? 0.2 : 1); if (hot > 0.35) { ctx.globalAlpha *= clamp((hot - 0.35) * 1.4, 0, 0.9); ctx.fillStyle = '#c8452a'; ctx.beginPath(); ctx.ellipse(0, 1, 33, 8.6, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.lineJoin = 'round'; for (let i = 0; i < 5; i++) { const a = st.fanA + i * 1.2566; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a - 0.1) * 24, Math.sin(a - 0.1) * 6, Math.cos(a) * 36, Math.sin(a) * 9.6); ctx.quadraticCurveTo(Math.cos(a + 0.36) * 38, Math.sin(a + 0.36) * 10, Math.cos(a + 0.62) * 34, Math.sin(a + 0.62) * 9.2); ctx.closePath(); ctx.fillStyle = k > 0.4 ? 'rgba(206,214,214,0.45)' : i & 1 ? '#aab3b8' : '#c3cac9'; ctx.fill(); if (k <= 0.4) { ctx.strokeStyle = '#241d22'; ctx.lineWidth = 1.1; ctx.stroke(); } } blitSprite(sjArt('Cag1', 96, 36, 48, 18, c => SJD.cage(c, 1), 2.2), 0, 0); ctx.restore();
  },
  heap(x, y) { sjPut(sjArt('Heap', 190, 100, 95, 60, c => SJD.heap(c)), x, y); },
  ski(x, y, l, a, col = '#b0483a') { sjPut(sjArt('Ski' + col, 110, 30, 46, 18, c => SJD.ski(c, col), 2), x, y, a, l / 90, 1); },
  pipDraw(st, p, t) {
    const S = 1.28, x = p.x, y = p.y; if (p.ph !== 'ball' && !p.home) { const g = sjPipG(x), d = g - y; if (d < 420) { ctx.fillStyle = `rgba(40,52,78,${0.34 * (1 - d / 430)})`; ctx.beginPath(); ctx.ellipse(x, g + 2, 26 * (1 - d / 700), 4.4, Math.atan((sjPipG(x + 5) - sjPipG(x - 5)) / 10), 0, 6.3); ctx.fill(); } }
    if (p.ph === 'ball') { ctx.save(); ctx.translate(x, y - 22); ctx.rotate(p.spin); GAMES.hero(0, 0, 24, { s: S, shade: false, mood: 'scared', stun: true, vx: 0, face: 1, hands: [[-19, -20], [19, -20]] }); blitSprite(sjArt('Sbl', 64, 64, 32, 32, c => SJD.snowball(c), 2), 0, 4); ctx.restore(); return; }
    if (p.home && st.out) { // on his feet: he skids over, then jumps for joy with his skis stuck in the snow behind him
      const hop = st.met ? Math.abs(Math.sin(t * 7 + 1)) * 16 : 0; if (st.met) { for (const [d, a] of [[-40, -0.16], [-30, 0.1]]) { ctx.save(); ctx.translate(x + d, y + 4); ctx.rotate(a); this.ski(0, -34, 74, -1.571); ctx.restore(); } sjPut(sjArt('Stuck', 60, 22, 30, 16, c => WINTER.drift(Quill.raw(c), 0, 3, 46, 10, 4), 2), x - 36, y + 4); } else { this.ski(x + 2, y, 84, 0, '#8c3a30'); this.ski(x - 3, y + 2, 84, 0); }
      GAMES.hero(0, x, y - hop, { s: S * 1.06, shade: false, mood: 'happy', face: st.lead === p ? -1 : 1, vx: 0, rot: p.run ? -0.2 : 0, hands: [[-15, -31 + Math.sin(t * 9) * 3], [15, -31 - Math.sin(t * 9) * 3]] }); return;
    }
    if (p.home) { ctx.save(); ctx.translate(x, y + 8); GAMES.hero(0, 0, 0, { s: S, shade: false, mood: 'happy', face: 1, hands: [[-14, -30 + Math.sin(t * 9) * 3], [14, -30 - Math.sin(t * 9) * 3]] }); ctx.restore(); this.heap(x, y); for (const [d, a] of [[-34, -0.5], [36, 0.45]]) { ctx.save(); ctx.translate(x + d, y); ctx.rotate(a); this.ski(0, -30, 60, 1.571); ctx.restore(); } return; }
    const fly = p.ph === 'fly', rot = p.a + (p.flip ? (1 - p.flip / 0.52) * 6.283 : 0), tuck = G.players[0].input.down; if (fly && Math.abs(p.vx) > 60) { ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { ctx.strokeStyle = 'rgba(250,250,244,0.42)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 34 - i * 10, y - 6 - i * 22); ctx.lineTo(x - 74 - i * 16 - (st.T * 300 + i * 40) % 30, y - 4 - i * 22 - p.vy * 0.05); ctx.stroke(); } }
    ctx.save(); ctx.translate(x, y - 17 * S); ctx.rotate(rot); ctx.translate(0, 17 * S); this.ski(3, 1, 84, fly ? -0.12 : 0, '#8c3a30');
    // the scarf streams behind
    const sc = []; for (let i = 0; i < 7; i++) sc.push([-5 - i * 7 * clamp(p.vx / 330, 0.25, 1.2), -23 + Math.sin(t * 13 - i) * i * 0.8 + (p.vx < 100 ? i * 3.6 : 0)]); for (const [w, cl] of [[8.4, '#2e2118'], [6, '#d3a23e']]) { ctx.strokeStyle = cl; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); sc.forEach(q => ctx.lineTo(q[0], q[1])); ctx.stroke(); } ctx.strokeStyle = '#efe0b8'; ctx.lineWidth = 5.6; ctx.lineCap = 'butt'; for (const i of [2, 4]) { ctx.beginPath(); ctx.moveTo(sc[i][0], sc[i][1]); ctx.lineTo(sc[i][0] - 2.4, sc[i][1] + 0.3); ctx.stroke(); }
    GAMES.hero(0, fly ? 6 : 0, 0, { s: S, shade: false, air: false, vx: 0, face: 1, rot: fly ? (tuck ? 0.62 : 0.42) : 0.12, pose: fly && !tuck ? '' : 'crouch', mood: fly ? (tuck ? 'fierce' : p.vy < -120 ? 'wow' : 'happy') : null, hands: fly ? (tuck ? [[-9, -9], [-3, -7]] : [[-16, -13 + Math.sin(t * 5) * 2], [8, -7]]) : [[13, -12], [16, -10]] }); this.ski(-2, 3, 84, fly ? 0.08 : 0); ctx.restore(); if (p.safe > 0 && Math.sin(st.T * 40) > 0) { ctx.globalAlpha = 0.4; ctx.drawImage(softPuff('#ffffff'), x - 30, y - 46, 60, 60); ctx.globalAlpha = 1; } Lumen.lamp(x, y - 20, 130, '#ffe6c8', 0.3);
  },
  slide(st, t, x0) { // the avalanche: one great mass of snow that rolls over itself, with firs and boulders in it
    const X = st.av; if (X < x0 - 260) return; const V = Cam.view(), h2 = x => 250 * Math.pow(clamp((X - x) / 420, 0, 1), 0.55) + 30, top = x => sjG(x) - h2(x), L = V.x - 60, low = V.y + V.h + 60;
    const g = ctx.createLinearGradient(0, V.y, 0, low); g.addColorStop(0, '#eef0ec'); g.addColorStop(0.55, '#d3dee4'); g.addColorStop(1, '#93a9bd'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L, low); for (let x = L; x < X - 30; x += 24) ctx.lineTo(x, top(x) + 34); ctx.lineTo(X - 30, sjG(X) + 20); ctx.lineTo(X - 90, low); ctx.closePath(); ctx.fill();
    const P = [0, 1, 2].map(k => WINTER.puffs(k)); for (let j = 5; j >= 0; j--) { const W2 = 120, sp = 150 - j * 18, off = t * sp % W2, n = Math.floor(t * sp / W2); for (let x = X - 60 - j * 6 + off - W2, i = 0; x > L - 100; x -= W2, i++) { const h = hash(i - n, j * 7 + 23), y = top(x) + 60 + j * 74 + Math.sin(t * 5 + h) * 8; if (y > low + 90) continue; sjPut(P[h % 3], x + h % 40, y, Math.sin(t * 2 + h) * 0.4, 0.95 + (h >>> 5) % 30 / 90); } }
    for (let i = 0; i < 5; i++) { const x = X - 46 - i * 96, y = top(x) + 6 - Math.abs(Math.sin(t * 4 + i * 2)) * 64; if (x < L) break; if (i & 1) sjPut(sjArt('Bou', 76, 76, 38, 62, c => QB.rock(c, 0, 14, 60, { mid: '#86929d', snow: WINTER.sn }, 3), 1.6), x, y, t * 4 + i, 0.9); else sjPut(sjArt('Pin' + (i & 3), 170, 230, 85, 210, c => WINTER.pine(c, 0, 0, 200, i & 3)), x, y + 30, Math.sin(t * 3 + i) * 1.1, 0.5); }
    for (let x = X - 14, i = 0; x > L; x -= 58, i++) { const h = hash(Math.round((X - x) / 10), 9), r = 0.6 + (h % 10) * 0.045; sjPut(P[i % 3], x + Math.sin(t * 9 + i * 2) * 8, Math.max(top(x), top(X - 40) - 60 * i) + 30 + Math.sin(t * 8 + i) * 11, Math.sin(t * 3.4 + i * 2) * 0.5, r); } for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1; sjPut(P[i % 3], X - 30 + u * 74, sjG(X + u * 60) - 14 - Math.sin(u * 3.14) * 58, t * 3 + i, 0.4 - u * 0.24); }
  },
  drawTop() { Quill.bare(() => this.near()); },
  near() { GAMES.front(); const t = reduceMotion ? 0 : G.clock, k = sjPart(Cam.cx); if (k !== 2) WINTER.snow(t, [90, 80, 0, 200, 40][k], k === 3 ? 0.9 : 0.75, k === 3 ? 420 : 60); },
  hud() {
    const st = G.mst, p = st.p, b = st.b; if (G.mode !== 'play') return; HUD.count(0, (c, x, y) => GAMES.star5(c, x, y, 11, '#dda63e'), st.pts); if (st.chain > 1) HUD.count(1, (c, x, y) => { c.strokeStyle = '#dda63e'; c.lineWidth = 3.4; circleOn(c, x, y, 7.6); c.stroke(); }, 'x' + st.chain);
    if (st.end) return; const at = { at: [p.x, p.y - 58] }, bt = { at: [b.x + 24, b.y - 92] }; if (st.T < 5 && p.vx < 60) HUD.prompt(0, 'right', 'Ski!', at); if (st.T < 5 && b.vx < 60) HUD.prompt(1, 'right', 'Drive!', bt); const r = sjRamp(p.x); if (r && p.ph === 'ski' && r[0][1] - p.x < 330 && r[0][1] < 12000) HUD.prompt(0, 'jump', 'At the edge!', at); if (st.part === 4 && !p.big && p.ph === 'ski' && SJ.lip - p.x < 420) HUD.prompt(0, 'jump', 'At the edge!', at);
    if (p.ph === 'fly' && p.x < 6500 && !r) { const n = st.items.find(q => q.k === 'ring' && !q.got && !q.miss && !q.id && q.x > p.x + 40); if (n && n.x - p.x < 760) { if (p.y > n.y + 60 && st.blow < 0.2) HUD.prompt(1, 'act', 'Blow Pip up!', bt); else if (p.y < n.y - 90) HUD.prompt(0, 'down', 'Dive!', at); } } if (b.x < 9500 && !b.air) { const o = st.items.find(q => (q.k === 'log' || q.k === 'bear') && q.x > b.x + 30 && q.x - b.x < 300); if (o) HUD.prompt(1, 'jump', 'Hop!', bt); } if (b.big && b.y > p.y + 80 && b.fuel > 2.4) HUD.prompt(1, 'act', 'Blow to fly!', bt);
  },
});
