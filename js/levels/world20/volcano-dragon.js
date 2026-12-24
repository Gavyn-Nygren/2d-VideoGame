/* Pip & Bo - Level 20-1 Volcano Dragon (the boss of World 20, rebuilt Dec 2026). Rules, story and sounds.

   One long adventure, no swaps. Pip carries the great shield (hold the action: whoever stands behind it is safe from fire,
   and nothing that falls gets through), Bo carries the hammer (action). Cinder the dragon lands on Big Cake Day, takes the
   cake and flies home. Up the mountain after him:
     home    the village                        slope   his fire, and boulders he rolls down (Bo hits them back at him)
     bridge  a rope bridge that burns behind    lift    Bo hammers it up the cliff while Pip turns the shield to the fire
     tub     he sits on a pillar in his lava bath: knock its wedge out. Three pillars, three ways he fights back
     golf    Pip curls up behind the shield and Bo hits him: through the fire rings, over the dragon, into the great gong
     den     it was his birthday and nobody came. The gong has woken the mountain: get the rocks off his tail
     surf    home on the lava, three legs, a race between the two    party   one cake, one wish
   Nobody can lose: fire, rocks and lava cost a bonk and about a second.

   js/levels/world20/: vd-course.js the way, vd-parts.js what happens where, vd-draw.js the picture; the painters, all with
   the pen (js/quill.js): cinder-art.js and cinder.js the dragon, vd-land.js and vd-kit.js rock and ground, vd-lava.js the
   lava, vd-views.js the backdrops, vd-village.js the village and its people, vd-props.js everything else. `plan(st)` is what a good crew does now (prompts and the computer). testPart = 'tub' (or any
   part above) starts there: tests and pictures only. */
'use strict';

const VD = { run: 268, jump: 700, g: 2000, h: 34, hw: 13, reach: 74, swing: 0.36, blow: 0.15, dome: 84, parts: ['home', 'slope', 'bridge', 'lift', 'tub', 'golf', 'den', 'surf', 'party'] };

(() => {
  const LV = LEVELS.find(l => l.name === 'Volcano Dragon');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'jobParts', 'legend', 'tip', 'roomWord', 'howTo', 'switches', 'signs']) delete LV[k];
  Object.assign(LV, {
    mode: 'dragon', drawn: true, loadScene: 'vdvalley', theme: { skyTop: '#6993ab', skyBot: '#eccfa2', hillNear: '#6f7a4a', hillFar: '#9db09a' }, outfit: 'dragonknights', ownStep: true, ownHUD: true, noFalls: true, noTiles: true, big: true, recordName: 'Volcano Dragon 2', cam: { zoom: 1.12, min: 0.55, leash: false }, act: { label: 'shield', labels: ['shield', 'hammer'] },
    get map() { const r = '.'.repeat(1290), L = Array(288).fill(r); L[150] = '..12' + '.'.repeat(1286); return L; },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>F</kbd> hold up the shield', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>/</kbd> swing the hammer' },
    howTo: ['Stay behind the shield when he breathes in.', 'Bo hits things: rocks, wedges, barrels, even Pip.', 'At the end you race each other home.'],
    tip: 'He took the cake! Pip blocks, Bo hits. Get it back.',
  });
  WORLDS[LV.world].kits = ['backdrops/world1-drawn.js'];   // the background painters (js/painters.js) need its pens
})();

Object.assign(Sfx.extra, {
  vdThud() { this.tone(58, 0.4, 'triangle', 0.2, 30); this.noise(0.3, { f: 260, to: 70, vol: 0.18 }); },
  vdFlap() { this.noise(0.2, { f: 320, to: 120, vol: 0.05 }); },
  vdRoar() { this.tone(150, 0.7, 'sawtooth', 0.05, 74); this.tone(98, 0.8, 'square', 0.03, 52, 0.04); this.noise(0.7, { f: 700, to: 200, vol: 0.09 }); },
  vdInhale(d = 1) { this.noise(d, { f: 240, to: 1500, vol: 0.05 }); this.tone(90, d, 'triangle', 0.04, 190); },
  vdFire(d = 1) { this.noise(d, { f: 1300, to: 420, vol: 0.13 }); this.noise(d, { f: 180, to: 110, vol: 0.12 }); },
  vdBlock() { this.tone(520, 0.12, 'square', 0.03, 440); this.tone(1040, 0.3, 'triangle', 0.05, 980); this.noise(0.12, { f: 3000, to: 1200, vol: 0.06 }); },
  vdPerfect() { for (const [i, f] of [784, 1175, 1568].entries()) this.tone(f, 0.24, 'triangle', 0.05, null, i * 0.05); },
  vdSwing() { this.noise(0.13, { f: 500, to: 1700, vol: 0.05 }); },
  vdHit() { this.tone(170, 0.16, 'triangle', 0.13, 62); this.noise(0.12, { f: 1300, to: 260, vol: 0.12 }); this.tone(880, 0.06, 'square', 0.018, 600); },
  vdSmash() { this.noise(0.3, { f: 1100, to: 140, vol: 0.16 }); this.tone(105, 0.22, 'triangle', 0.13, 48); },
  vdHot() { this.noise(0.45, { f: 3600, to: 1400, vol: 0.09 }); this.tone(330, 0.34, 'square', 0.028, 900); },
  vdBonk() { this.tone(190, 0.2, 'triangle', 0.12, 88); this.tone(700, 0.08, 'square', 0.02, 380); },
  vdCandle(k = 0) { const f = 659 * Math.pow(2, [0, 2, 4, 7, 9, 12][k % 6] / 12); this.tone(f, 0.1, 'triangle', 0.045); this.tone(f * 1.5, 0.2, 'sine', 0.03, null, 0.05); },
  vdCrack() { this.noise(0.24, { f: 2400, to: 260, vol: 0.13 }); this.tone(82, 0.3, 'triangle', 0.1, 42); },
  vdSplash() { this.noise(1.1, { f: 900, to: 130, vol: 0.2 }); this.tone(64, 0.7, 'triangle', 0.18, 32); this.noise(1.6, { f: 4200, to: 2200, vol: 0.05, at: 0.2 }); },
  vdSneeze() { this.tone(260, 0.14, 'sawtooth', 0.05, 640); this.noise(0.6, { f: 2600, to: 300, vol: 0.18, at: 0.12 }); this.tone(120, 0.5, 'sawtooth', 0.06, 60, 0.12); },
  vdGong() { for (const [f, v, d] of [[98, 0.16, 4], [147, 0.1, 3.6], [196.5, 0.07, 3.2], [277, 0.05, 2.6], [415, 0.03, 2], [623, 0.018, 1.4]]) { this.tone(f, d, 'sine', v); this.tone(f * 1.007, d, 'triangle', v * 0.4); } this.noise(0.2, { f: 2400, to: 600, vol: 0.1 }); },
  vdRing() { this.noise(0.4, { f: 700, to: 2600, vol: 0.09 }); this.tone(440, 0.3, 'triangle', 0.05, 1200); },
  vdRumble() { this.noise(1.5, { f: 140, to: 60, vol: 0.18 }); this.tone(44, 1.4, 'triangle', 0.1, 32); },
  vdChain() { for (let i = 0; i < 7; i++) this.tone(900 + (i % 3) * 160, 0.03, 'square', 0.014, 600, i * 0.05); },
  vdErupt() { this.noise(2.4, { f: 300, to: 60, vol: 0.24 }); this.tone(52, 2, 'sawtooth', 0.08, 28); },
  vdHop() { this.tone(260, 0.13, 'triangle', 0.045, 470); },
  vdLand() { this.noise(0.14, { f: 900, to: 240, vol: 0.08 }); },
  vdSob() { this.tone(330, 0.3, 'triangle', 0.05, 250); this.tone(262, 0.4, 'triangle', 0.045, 196, 0.34); },
  vdPuff() { this.noise(0.5, { f: 900, to: 300, vol: 0.06 }); },
  vdParty() { for (const [i, f] of [523, 659, 784, 1047, 1319].entries()) this.tone(f, 0.5, 'triangle', 0.05, null, i * 0.09); },
  vdBoom() { this.tone(110, 0.4, 'triangle', 0.12, 44); this.noise(0.5, { f: 1500, to: 300, vol: 0.09 }); },
});

MODES.dragon = {
  medals: { bronze: 'Bring the cake home', goals: [{ key: 'time', gold: 290, silver: 470 }, { key: 'bonks', gold: 14, silver: 34, word: 'bonk', words: 'bonks' }, { key: 'candles', gold: 0.5, more: true, pct: true, word: 'the candles' }] },
  medalValues: () => ({ bonks: G.mst.bonks, candles: G.mst.got / VDW().max }),

  setup(st) {
    VDV.scenes();
    const Q = VDW(), X = VDX, at = { home: 170, slope: 1500, bridge: 3420, lift: 4600, tub: 5480, golf: 7480, den: 10560, surf: 11700, party: X.cake - 300 }, part = this.testPart || 'home', x = at[part];
    Object.assign(st, {
      t: 0, part, pt: 0, bonks: 0, got: 0, cs: Q.candles.map(() => 0), chain: 0, chT: 0, br: null, rocks: [], balls: [], burns: [], drops: [], bits: [], pops: [], slowT: 0, seen: {}, blocks: 0, perfect: 0, win: [0, 0], look: '', wave: 0, quake: 0, hush: 0, plats: [], lim: [40, 1e9], say: null,
      h: [0, 1].map(k => this.hero0(k, x + (k ? 0 : 56))), c: Cinder.make({ x: x + 1500, y: Q.f(x) - 900, s: 1.22, face: -1, eye: 'angry' }), goal: null,
      cake: { at: 'cart', x: X.cart, y: Q.f(X.cart) - 58 }, home: { s: 0 }, ret: 0, bridge: { on: false, front: X.bridge[0], cut: 0 }, lift: { y: Q.f(X.lift + 20) - 2, want: 0, v: 0, on: false, ev: 0, still: 0 },
      tub: { k: 0, hp: [4, 5, 3], pil: [0, 0, 0], s: 'sit', t: 0, n: 0, barrel: null, bT: 0, foam: 0 }, tee: { k: 0, on: false, a: 0.6, p: 0, up: 1, ch: false, hitT: 0, bridge: 0, lift: 0, gong: 0, shots: 0, bat: 0 }, den: { hp: 9, open: 0, t: 0, s: '', drop: 0 }, race: { leg: 0, go: 0, lift: [0, 0] }, end: { t: 0, blown: 0 },
    });
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); for (const [a, b, y] of Q.lavas) Pools.add({ x: a - 14, y, w: b - a + 28, h: 420, kind: 'lava' }); Pools.add({ x: X.lip + 2, y: Q.home + 14, w: X.pond[1] - X.lip, h: 232, kind: 'water' });
    this.layout(st); this.jumpTo(st, part); this.camera(st, 0, true); this.mirror(st);
  },
  hero0(k, x) { const y = VDW().f(x); return { k, x, y, vx: 0, vy: 0, face: 1, on: true, plat: null, coy: 0, buf: 0, sh: 0, shT: 9, sw: 0, hit: false, stun: 0, safeT: 0, mood: '', moodT: 0, mode: 'walk', t: 0, safe: [x, y], soot: 0, rot: 0, sq: 0, cheer: 0, slow: 1, trick: 0, spill: 0, boost: 0, tuck: 0, air: false, airT: 0 }; },
  // start at a later part (tests and pictures)
  jumpTo(st, part) {
    const i = VD.parts.indexOf(part); if (i > 0) { st.cake.at = 'den'; st.home.s = 9; } if (i > 2) { st.bridge.on = true; st.bridge.front = 1e6; st.lim[0] = VDX.bridge[1] + 20; } if (i > 3) { st.lift.y = VDX.liftTop; st.lim[0] = VDX.cliff + 20; } if (i > 4) { st.tub.k = 3; st.tub.pil = [1, 1, 1]; st.lim[0] = VDX.bank + 20; } if (i > 5) { st.tee.k = 3; st.tee.gong = 9; st.tee.bridge = 1; st.tee.lift = 1; st.den.open = 1; st.lim[0] = VDX.door - 20; } this.layout(st);
    st.part = ''; this.enter(st, part);
  },

  // the button to press now, over a hero's head: [who, what, word]. The computer reads the same things in its brain
  tips(st) {
    const X = VDX, L = [], [p, b] = st.h, c = st.c, front = Math.max(p.x, b.x), E = st.tee; if (st.hush) return L;
    if (st.br && st.br.s === 'aim' && p.mode === 'walk' && (st.blocks < 6 || p.sh < 0.5)) { const m = Cinder.mouth(c), d = m.x - p.x, roof = this.steep(m, p); if (d * p.face < -64 && !roof) L.push([0, d < 0 ? 'left' : 'right', 'Turn!']); else if (p.sh < 0.5) L.push([0, 'act', 'Shield!']); if (Math.abs(b.x - p.x) > 80 || !roof && (b.x - p.x) * Math.sign(d) > 16) L.push([1, b.x < p.x ? 'right' : 'left', roof ? 'Get close!' : 'Get behind!']); }
    if (st.part === 'slope' && st.ret < 2) { const r = st.rocks.find(q => !q.back && q.x > b.x && q.x - b.x < 220); if (r) L.push([1, 'act', 'Hit it!']); }
    if (st.part === 'lift' && st.lift.both && !st.lift.done && st.lift.still > 0.6) L.push([1, 'act', 'Hammer!']);
    if (st.part === 'tub') { const U = st.tub; if (U.s === 'sit' && U.k < 2 && Math.abs(b.x - VD_PIL[U.k] + VD_WEDGE) < 90 && U.hp[U.k] > 2) L.push([1, 'act', 'Hit the wedge!']); if (U.s === 'suck' && U.barrel && U.barrel.s === 'sit') L.push([1, 'act', 'Pepper!']); if (U.s === 'ah') { if (p.sh < 0.5) L.push([0, 'act', 'Shield!']); if (Math.abs(b.x - p.x) > 74) L.push([1, b.x < p.x ? 'right' : 'left', 'Get close!']); } }
    if (st.part === 'golf' && E.k < 3) { const t = VDW().tees[E.k]; if (p.mode === 'walk' && p.on) { if (Math.abs(p.x - t.x) < 44) L.push([0, 'act', 'Curl up']); else if (E.k === 0 && !E.bridge && Math.abs(p.x - X.chain) < 50) L.push([0, 'act', 'Pull']); else if (E.k === 1 && !E.lift && Math.abs(p.x - X.winch) < 50 && p.y < 1900) L.push([0, 'act', 'Pull']); } if (b.mode === 'putt' && b.sw <= 0) { L.push([1, E.ch ? 'act' : ['up', 'down'], E.ch ? 'Let go!' : 'Aim']); if (!E.ch) L.push([1, 'act', 'Hold to hit']); } }
    if (st.part === 'den' && st.den.s === 'trap') { if (Math.abs(b.x - X.tail) < 110) L.push([1, 'act', 'Smash!']); const d = b.x - p.x; if (Math.abs(d) > 70) L.push([0, d > 0 ? 'right' : 'left', 'Cover Bo!']); else if (p.sh < 0.5) L.push([0, 'act', 'Shield!']); }
    if (st.part === 'lift' && st.lift.now === 'S' && st.balls.length) { const d = b.x - p.x; if (Math.abs(d) > 70) { L.push([0, d > 0 ? 'right' : 'left', 'Cover Bo!']); if (p.sh > 0.5) L.push([1, d > 0 ? 'left' : 'right', 'Get close!']); } else if (p.sh < 0.5) L.push([0, 'act', 'Shield!']); }
    if (st.part === 'surf') for (const h of st.h) { if (h.mode !== 'surf') continue; const n = VDW().items.find(i => (i.k === 'rock' && i.x > h.x + 10 && i.x < h.x + h.vx * 0.66) || (i.k === 'spike' && i.x > h.x - 30 && i.x < h.x + h.vx * 0.8)); /* (stay down till it is behind you) */ if (n && !h.air) L.push([h.k, n.k === 'rock' ? 'jump' : 'down', n.k === 'rock' ? 'Hop!' : 'Duck!']); else if (h.air && h.airT > 0.06 && !h.tricked && h.trick <= 0 && st.race.leg === 0 && this.airLeft(h) > 0.78) L.push([h.k, 'act', 'Trick!']); } void front; return L;
  },

  // how long a surfer still flies (the word 'Trick!' only comes up while there is time for one)
  airLeft(h) { let y = h.y, v = h.vy, x = h.x, t = 0; while (t < 1.6) { t += 1 / 30; v += 45; y += v / 30; x += h.vx / 30; if (v > 0 && y >= VDW().f(x) && !VDW().ramps.some(r => x > r[0] && x < r[1])) break; } return t; },

  /* ----- small things ----- */
  go(st, part) { if (st.part !== part) this.enter(st, part); },
  other: h => G.mst.h[1 - h.k],
  mood(h, m, s = 1) { h.mood = m; h.moodT = s; },
  moods(st, m, s = 1) { for (const h of st.h) this.mood(h, m, s); },
  word(w, x, y, col = '#ffffff', size = 26, vx = 0) { // all of it in the picture, below the clock. vx: it keeps up with somebody who rides
    const V = Cam.view(), r = Math.min(V.w / 2 - 10, w.length * size * 0.34 + 14); if (y > V.y - 200 && x > V.x - 300 && x < V.x + V.w + 300) { x = clamp(x, V.x + r, V.x + V.w - r); y = Math.max(y, V.y + 74 / Cam.z + size); } FX.word(w, x, y, col, size); const q = vx && G.particles[G.particles.length - 1]; if (q && q.kind === 'word') { q.vx = vx; q.drag = 0; } },
  shake: s => fxShake(s),
  mid: st => (st.h[0].x + st.h[1].x) / 2,
  slow(st, k, s) { G.slow = k; st.slowT = s; },
  // where a hero can stand: the land, or something laid over it. The highest one between y0 and y1 (up onto a fallen pillar from a bit deeper)
  ground(st, x, y0, y1, h) { let y = VDW().f(x), pl = null; if (y < y0 - 0.5) y = Infinity; for (const p of st.plats) { if (p.off || x < p.x0 || x > p.x1) continue; const q = p.f ? p.f(x) : p.y; if (q >= y0 - (p.k === 'pillar' ? 36 : 0.5) && q <= y) { y = q; pl = p; } } void h; return y <= y1 ? { y, pl } : null; },
  layout(st) {
    const Q = VDW(), X = VDX, B = st.bridge, L = st.lift, T0 = st.tub, E = st.tee, P = st.plats = []; const [a, b] = X.bridge;
    if (B.front < b) P.push({ k: 'bridge', x0: B.lit ? Math.max(a - 14, B.front) : a - 14, x1: b + 8, f: x => 3888 + Math.sin(clamp((x - a) / (b - a), 0, 1) * Math.PI) * 44 });
    P.push({ k: 'lift', x0: X.lift, x1: X.lift + X.liftW, y: L.y });
    [[5946, 6292], [6562, 6912], [7098, 7446]].forEach(([p, q], i) => { if (T0.pil[i] >= 1) P.push({ k: 'pillar', i, x0: p, x1: q, y: 2642, f: i === 2 ? x => 2656 + (2556 - 2656) * clamp((x - p) / (q - p), 0, 1) : null }); });
    if (E.bridge >= 1) P.push({ k: 'draw', x0: 7710, x1: 8566, f: x => 2550 - 110 * clamp((x - 7716) / 844, 0, 1) }); P.push({ k: 'winch', x0: 8884, x1: 8968, y: E.liftY === undefined ? Q.f(8900) - 1 : E.liftY });
  },

  /* ----- getting hurt (a bonk, never worse) ----- */
  bonk(st, h, word, o = {}) {
    if (h.safeT > 0 || h.mode === 'hot' || st.part === 'party') return false; h.safeT = o.safe || 1.5; st.bonks++; h.stun = o.stun === undefined ? 0.75 : o.stun; h.sh = 0; h.sw = 0; this.word(word, h.x, h.y - 62, o.col || '#ffb04a', 28); this.mood(h, 'ouch', 1); rumble(h.k, 0.7, 0.6, 160); fxShake(0.14); if (o.soot) h.soot = 2.4;
    if (h.mode === 'walk') { h.vx = o.vx || 0; h.vy = o.vy || -260; h.on = false; h.plat = null; } if (h.mode === 'tee') { h.mode = 'walk'; st.tee.on = false; } Sfx.play(o.snd || 'vdBonk'); FX.smoke(h.x, h.y - 20, 6, 'rgba(60,50,60,0.6)', 8); return true;
  },
  hot(st, h, y) { // into the lava, and out of it again like a rocket
    if (h.mode === 'hot') return; const s = h.safe; st.bonks++; Object.assign(h, { mode: 'hot', t: 0, x0: h.x, y0: y - 6, x1: s[0], y1: s[1], sh: 0, stun: 0, on: false, plat: null, soot: 2 }); h.arc = Math.max(180, y - s[1] + 120); this.word('HOT FOOT!', h.x, y - 70, '#ffb04a', 30); this.mood(h, 'scared', 1.4); Sfx.play('vdHot'); this.splat(h.x, y, 1.3); this.pop('puff', h.x, y - 14, 0.5, 'smoke'); this.lavaWave(h.x, 380); rumble(h.k, 0.8, 0.5, 200); fxShake(0.12);
  },
  lavaWave(x, k) { Pools.wave(x, k); },

  /* ----- one hero on foot ----- */
  walk(st, h, dt, I) {
    const Q = VDW(), up = h.k === 0 && h.sh > 0.3, free = h.stun <= 0 && !st.hush, mv = free ? (I.right ? 1 : 0) - (I.left ? 1 : 0) : 0, o = this.other(h); if (mv) h.face = mv;
    let max = VD.run * (up ? 0.42 : 1) * (h.on && !h.plat && mv ? clamp(1 + Q.slope(h.x) * mv * 0.55, 0.7, 1.12) : 1); const far = (h.x - o.x) * mv - (st.part === 'golf' ? 720 : 0); if (far > 760 && o.mode !== 'ball') max *= clamp(1 - (far - 760) / 160, 0, 1); // (nobody runs out of the picture; over the gorge it is wider)
    h.vx = approach(h.vx, mv * max, (h.on ? (mv ? 2300 : 2100) : 1500) * dt); h.vx += (h.push || 0) * dt; h.push = 0; h.coy = h.on ? 0.09 : h.coy - dt; h.buf -= dt;
    if (h.buf > 0 && h.coy > 0 && free) { h.vy = -VD.jump * (up ? 0.6 : 1); h.on = false; h.plat = null; h.coy = 0; h.buf = 0; h.cut = true; h.sq = -0.16; Sfx.play('jump'); FX.dust(h.x, h.y, 0, 3); }
    // sideways: steep rock is a wall
    let x = h.x + (h.vx + (h.wind || 0)) * dt; h.wind = 0; x = clamp(x, st.lim[0], Math.min(st.lim[1], h.x > VDX.door || st.den.open >= 1 ? 1e9 : VDX.door - 30)); const d = Math.sign(x - h.x); if (d) { const y = Q.f(x + d * VD.hw), onP = h.plat && x + d * VD.hw < h.plat.x1 && x + d * VD.hw > h.plat.x0; if (y < h.y - (h.on ? 24 : 12) && !onP) { x = h.x; h.vx = 0; } } h.x = x;
    if (h.on) {
      const g = this.ground(st, h.x, h.y - 26, h.y + 14 + Math.abs(h.vx) * dt * 2, h); if (g) { h.y = g.y; h.plat = g.pl; h.vy = 0; } else { h.on = false; h.plat = null; }
    } else {
      if (h.vy < -160 && h.cut && !I.jump && !I.up) h.vy *= Math.exp(-dt * 12); h.vy = Math.min(h.vy + VD.g * dt, 1000); const y0 = h.y; h.y += h.vy * dt;
      if (h.vy >= 0) { const g = this.ground(st, h.x, y0, h.y, h) || (Q.f(h.x) < h.y && Q.f(h.x) > h.y - 60 ? { y: Q.f(h.x), pl: null } : null); if (g) { const v = h.vy; h.y = g.y; h.on = true; h.plat = g.pl; h.vy = 0; h.cut = false; if (v > 330) { h.sq = Math.min(0.28, v / 2600); FX.dust(h.x, h.y, 0, v > 700 ? 6 : 3); Sfx.play('land'); } } }
    }
    const L = Q.lavas.find(q => h.x > q[0] && h.x < q[1]); if (L && h.y > L[2] - 6) { this.hot(st, h, L[2]); return; }
    // firm ground to come back to
    if (h.on && !h.plat && Math.abs(Q.slope(h.x)) < 0.7 && !Q.lavas.some(q => h.x > q[0] - 44 && h.x < q[1] + 44)) h.safe = [h.x, h.y];
  },
  // the shield and the hammer
  arms(st, h, dt, I, tap) {
    h.shT += dt; const free = h.stun <= 0 && !st.hush && h.mode === 'walk';
    if (h.k === 0) { const was = h.sh; h.sh = approach(h.sh, free && I.act && !st.tee.near ? 1 : 0, dt * 11); if (was < 0.5 && h.sh >= 0.5) { h.shT = 0; Sfx.play('vdHop'); } return; }
    if (h.sw > 0) { h.sw = Math.max(0, h.sw - dt); if (!h.hit && h.sw < VD.swing - VD.blow) { h.hit = true; this.blow(st, h); } }
    if (tap && free && h.sw <= 0 && !st.tee.on) { h.sw = VD.swing; h.hit = false; Sfx.play('vdSwing'); }
  },
  blow(st, h) {
    const x = h.x + h.face * 40, y = h.y - 22; if (this.struck(st, h, x, y)) { Cam.punch(0.02); return; }
    const g = VDW().f(x); if (Math.abs(g - h.y) < 40 || h.plat) { FX.dust(x, Math.min(g, h.y), 0, 4); fxShake(0.05); Sfx.play('vdLand'); }
  },
  step(dt) {
    const st = G.mst; st.t += dt; st.pt += dt; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; } st.chT -= dt; st.quake = Math.max(0, st.quake - dt);
    if (st.quake > 0 && st.t > (st.qk || 0)) { st.qk = st.t + 0.5; fxShake(0.1 + 0.1 * Math.min(1, st.quake)); }
    st.tee.near = false; this.before(st, dt);
    for (const h of st.h) {
      const p = G.players[h.k], I = p.input, tap = p.pendingAct; if (p.pendingJump) h.buf = 0.12; p.pendingAct = p.pendingJump = false; if (!h.k) st.act0 = tap; if (st.hush) { h.buf = 0; }
      h.stun = Math.max(0, h.stun - dt); h.safeT -= dt; h.moodT -= dt; if (h.moodT <= 0) h.mood = ''; h.sq *= Math.exp(-dt * 9); h.soot = Math.max(0, h.soot - dt);
      if (h.mode !== 'walk') this[h.mode + 'Step'](st, h, dt, I, tap); else { this.arms(st, h, dt, I, tap); this.walk(st, h, dt, I); }
    }
    this.breath(st, dt); this.flying(st, dt); this[st.part](st, dt); this.dragon(st, dt); this.layout(st); this.candles(st); Pools.step();
    this.camera(st, dt, false); this.mirror(st);
  },
  hotStep(st, h, dt) { h.t += dt; const T0 = 0.95, u = Math.min(1, h.t / T0), e = u; h.x = h.x0 + (h.x1 - h.x0) * e; h.y = h.y0 + (h.y1 - h.y0) * e - h.arc * 4 * u * (1 - u) * 0.62; h.rot = u * 6.283 * (h.x1 < h.x0 ? -1 : 1); if (Math.random() < dt * 60) FX.smoke(h.x, h.y - 6, 1, 'rgba(70,60,66,0.6)', 7); if (u >= 1) { Object.assign(h, { mode: 'walk', vx: 0, vy: 0, on: true, rot: 0, y: h.y1, sq: 0.25, safeT: 1.3, stun: 0.1 }); FX.dust(h.x, h.y, 0, 6); Sfx.play('land'); } },
  candles(st) {
    const Q = VDW(); for (let i = 0; i < Q.candles.length; i++) { if (st.cs[i]) continue; const [x, y] = Q.candles[i]; for (const h of st.h) if (Math.abs(h.x - x) < 32 && Math.abs(h.y - 18 - y) < (h.mode === 'surf' ? 42 : 34)) { st.cs[i] = 1; st.got++; st.chain = st.chT > 0 ? st.chain + 1 : 0; st.chT = 1.2; Sfx.play('vdCandle', st.chain); FX.glint(x, y, '#fff0a0', 13); FX.sparks(x, y - 6, 5, '#ffd76a', null, 0.7, 130); break; } }
  },
  // the picture: where it looks and how close, part by part
  eye(st) {
    const Q = VDW(), X = VDX, [p, b] = st.h, c = st.c, m = this.mid(st), a = Math.min(p.x, b.x), z0 = Math.max(p.x, b.x), y = (p.y + b.y) / 2, fit = (l, r, z, k = 0.56) => clamp(W / (r - l), k, z), gap = z0 - a, S = this.part; void S;
    if (st.part === 'home') { if (st.home.s < 4) return { x: 560, y: Q.f(560) - 150, z: 1.02 }; return { x: m + 220, y: y - 120, z: 0.96 }; }
    if (st.part === 'slope' && st.sl.s === 1) { const u = clamp((z0 - 2300) / 640, 0, 1); return { x: m + 210 - 30 * u, y: (y - 150) * (1 - u) + (y + 3480) / 2 * u, z: 0.88 - 0.16 * u }; }
    if (st.part === 'slope') return st.sl.s ? { x: m + 210, y: y - 150, z: 0.86 } : { x: m + 200, y: y - 205, z: 0.82 };
    if (st.part === 'bridge') return { x: m + (st.bridge.on && st.bridge.t < 0.9 ? -40 : 170), y: Math.min(y, 3930) - 90, z: fit(a - 330, z0 + 560, 0.92) };
    if (st.part === 'lift') { const L = st.lift, L1 = L.now === 'L' ? -130 : L.now === 'R' ? 60 : -30; return { x: (L.y > 3850 ? (m + X.lift) / 2 : X.lift + 96) + L1, y: L.done ? y - 70 : L.y - 130, z: L.now ? 0.94 : 1.02 }; }
    if (st.part === 'tub') { const U = st.tub, k = U.k, px = VD_PIL[k], u = clamp((z0 - 5480) / 200, 0, 1); return { x: U.s === 'gone' ? m + 160 : (m * 0.5 + px * 0.5) + 30 * u, y: U.s === 'gone' ? y - 130 : 2372 + 90 * (1 - u), z: U.s === 'gone' ? 0.9 : fit(Math.min(a, px) - 330, Math.max(z0, px) + 330, 0.76, 0.64) }; }
    if (st.part === 'golf') { const E = st.tee, t = Q.tees[E.k]; if (p.mode === 'ball') return { x: (p.x * 2 + b.x) / 3 + 90, y: Math.min(p.y, y, 2680) + 20, z: fit(b.x - 160, p.x + 380, 0.86, 0.6), r: 5 }; if (E.gong && E.gong < 2.6) return { x: X.gong[0] - 150, y: 1640, z: 0.86 }; if (E.on || E.tee) { const w = [900, 640, 1240][E.k], h = [130, 330, 190][E.k]; return { x: t.x + w * 0.42, y: Q.f(t.x) - h, z: [0.8, 0.72, 0.68][E.k] }; } const up = E.k === 1 && Math.abs(p.y - b.y) > 300; return { x: m + (up ? 40 : gap > 700 ? 60 : 170), y: y - 110, z: up ? clamp(H / (Math.abs(p.y - b.y) + 330), 0.5, 0.86) : fit(a - 260, z0 + 420, 0.92) }; }
    if (st.part === 'den') { const D = st.den; if (D.s === 'look') return { x: 11010, y: 1690, z: 1.12 }; if (D.s === 'shake') return { x: 11240, y: 1690, z: 0.94 }; if (D.s === 'trap') return { x: (m + 11330) / 2, y: 1690, z: fit(a - 200, 11760, 0.94) }; if (D.s === 'free') return { x: 11330, y: 1690, z: 0.92 }; return { x: m + 210, y: y - 130, z: 0.98 }; }
    if (st.part === 'surf') { const w = st.race.leg >= 2, v = Math.max(p.vx, b.vx), air = p.x > X.lip || b.x > X.lip; return { x: m + (w ? 90 : 230), y: (air ? y + 60 : y * 0.6 + Q.f(m) * 0.4) - 50, z: air ? 0.62 : fit(a - (w ? 420 : 190), z0 + 560, 0.86 - clamp((v - 500) / 3000, 0, 0.06), 0.52), r: 6, vx: (p.vx + b.vx) / 2 }; }
    const near = clamp((m - 36060) / 300, 0, 1); return { x: Math.min(m + 200, X.cake + 20), y: Q.f(X.cake) - 170, z: 0.8 + 0.2 * near }; void c; void gap;
  },
  camera(st, dt, snap) {
    const e = this.eye(st), r = e.r || 3.4, z = e.z; if (snap) { Cam.cx = e.x; Cam.cy = e.y; Cam._z = z; } else { const k = Math.min(1, dt * r); Cam.cx += (e.x - Cam.cx) * k + (e.vx || 0) * dt * 0.86; Cam.cy += (e.y - Cam.cy) * Math.min(1, dt * (r + 1)); Cam._z += (z - Cam._z) * Math.min(1, dt * 2); }
    Cam._p *= Math.exp(-dt * 9); Cam.kx *= Math.exp(-dt * 13); Cam.ky *= Math.exp(-dt * 13); Cam.box = { x: -200, y: 200, w: 38200, h: 9200 }; Cam.place();
  },
  mirror(st) { for (const p of G.players) { const h = st.h[p.id]; p.x = h.x - p.w / 2; p.y = h.y - p.h - 6; p.vx = h.vx; } },

  /* ----- his fire: he breathes in (aim), then blows (blow). o: { aim, blow, x, y (a fixed spot) , wide } ----- */
  breathe(st, o = {}) { const c = st.c, m = this.target(st, o); st.br = Object.assign({ s: 'aim', t: 0, aim: 1.15, blow: 1, x: m.x, y: m.y, len: 0, hit: [0, 0], wide: 0, block: 0, safe: false }, o); Sfx.play('vdInhale', st.br.aim); void c; },
  steep: (m, h) => Math.abs(m.x - h.x) < 0.8 * (h.y - m.y), // from high above the shield is a roof for both, whichever way Pip looks
  target(st, o) { if (o.x !== undefined) return { x: o.x, y: o.y }; const L = st.h.filter(h => h.mode === 'walk' || h.mode === 'tee'), a = L.length ? L : st.h; return { x: a.reduce((s, h) => s + h.x, 0) / a.length, y: a.reduce((s, h) => s + h.y, 0) / a.length - 18 }; },
  breath(st, dt) {
    const b = st.br, c = st.c; c.puff = 0; if (!b) { c.glow = 0; if (c.jaw > 0.9) c.jaw = 0; return; } b.t += dt; const m = Cinder.mouth(c), q = this.target(st, b), pip = st.h[0], lift = st.part === 'lift';
    if (b.s === 'aim') {
      const u = b.t / b.aim; c.glow = Math.min(1, u * 1.2); c.puff = u > 0.35 ? Math.min(1, (u - 0.35) * 2.4) : 0; c.jaw = u < 0.35 ? 0.5 : 0; c.eye = 'angry'; if (b.aim - b.t > 0.22 || lift) { b.x += (q.x - b.x) * Math.min(1, dt * 7); b.y += (q.y - b.y) * Math.min(1, dt * (lift ? 14 : 7)); }
      if (Math.random() < dt * 30) { const a = Math.random() * 6.28, r = 60 + Math.random() * 60; fxAdd({ kind: 'spark', x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, life: 0.3, col: '#ffb04a', size: 2, grav: 0 }); }
      if (b.t >= b.aim) { b.s = 'blow'; b.t = 0; Sfx.play('vdFire', b.blow); fxShake(0.16); c.jaw = 1; b.len = 0; }
      return;
    }
    const u = b.t / b.blow; c.jaw = 1; c.glow = 1; b.x += clamp(q.x - b.x, -70 * dt, 70 * dt); b.y += clamp(q.y - b.y, (lift ? -260 : -70) * dt, 70 * dt);
    const dx = b.x - m.x, dy = b.y - m.y, D = Math.hypot(dx, dy) || 1, nx = dx / D, ny = dy / D, full = D + 150; b.len = Math.min(full, b.len + 1500 * dt); b.a = Math.atan2(ny, nx); b.m = m; b.block = 0;
    const part = h => { const ex = h.x - m.x, ey = h.y - 18 - m.y; return { al: ex * nx + ey * ny, la: Math.abs(ex * ny - ey * nx) }; }, wide = al => 24 + al * 0.11 + b.wide;
    // the shield: it must be up, and towards him (from high above any way will do)
    const pp = part(pip), roof = this.steep(m, pip), up = pip.sh > 0.6 && pip.mode === 'walk' && ((m.x - pip.x) * pip.face > -64 || roof);
    if (up && pp.al > 0 && pp.la < wide(pp.al) + 60 && b.len > pp.al - 34) { b.block = pp.al - 30; b.len = Math.max(20, b.block); if (!b.safe) { b.safe = true; st.blocks++; Sfx.play('vdBlock'); fxShake(0.1); rumble(0, 0.4, 0.4, 200); if (pip.shT < 0.34) { st.perfect++; this.word('PERFECT!', pip.x, pip.y - 74, '#ffe27a', 28); Sfx.play('vdPerfect'); this.mood(pip, 'joy', 1); } } pip.vx -= pip.face * 90 * dt; if (Math.random() < dt * 50) FX.sparks(pip.x + pip.face * 28, pip.y - 24, 1, '#ffd76a', Math.atan2(-ny, -nx), 1.1, 260); }
    for (const h of st.h) { const q2 = part(h); if (q2.al < 0 || q2.al > b.len + 24 || q2.la > wide(q2.al) + 10 || (h.mode !== 'walk' && h.mode !== 'tee')) continue; if (b.block && (q2.al > b.block - 12 || roof && Math.abs(h.x - pip.x) < VD.dome + 8)) continue; if (h === pip && up) continue; if (this.bonk(st, h, 'TOASTY!', { vx: Math.sign(nx || 1) * 260, vy: -300, soot: 1, snd: 'vdHot' })) { b.hit[h.k] = 1; if (this.toasted) this.toasted(st, h); } }
    // it sets the ground alight
    const ex = m.x + nx * b.len, ey = m.y + ny * b.len; if (!b.block && b.len > D - 20 && Math.random() < dt * 26) { const x = ex + _fxR(-60, 40), y = VDW().f(x); if (Math.abs(y - ey) < 120) st.burns.push({ x, y, t: 0, k: _fxR(0.7, 1.3), T: _fxR(2, 4) }); }
    if (u >= 1) { st.br = null; c.jaw = 0; c.glow = 0; }
  },

  /* ----- things that fly or roll: boulders, fireballs, falling rocks, splinters ----- */
  flying(st, dt) {
    const Q = VDW(), pip = st.h[0];
    for (const r of st.rocks) {
      if (r.back) { r.back += dt / r.T; const u = Math.min(1, r.back), c = Cinder.head(st.c); r.x = r.x0 + (c.x - r.x0) * u; r.y = r.y0 + (c.y - r.y0) * u - Math.sin(u * Math.PI) * r.h; r.rot -= dt * 14; if (u >= 1) { r.dead = true; this.noseBonk(st, r); } continue; }
      r.vy += 1500 * dt; r.x += r.vx * dt; r.y += r.vy * dt; const y = Q.f(r.x) - r.r * 0.86; if (r.y > y) { const v = r.vy; r.y = y; const s = Q.slope(r.x), n = Math.abs(v); r.vx = approach(r.vx, -r.v, 700 * dt); r.vy = Math.min(0, Math.sin(s) * r.vx) - (n > 300 ? n * 0.3 : 0); if (n > 260) { FX.dust(r.x, y + r.r, 0, 5); fxShake(0.06); } } r.rot += r.vx * dt / r.r; if (r.x < 1500) r.fade = (r.fade || 0) + dt * 2; if (r.fade > 1) r.dead = true;
      for (const h of st.h) if (!r.dead && Math.abs(h.x - r.x) < r.r + 14 && Math.abs(h.y - 18 - r.y) < r.r + 14) { if (h === pip && h.sh > 0.6 && (r.x - h.x) * h.face > -10) { r.dead = true; this.rubble(st, r, 1); h.vx = -h.face * 220; Sfx.play('vdBlock'); st.blocks++; } else if (h.k === 1 && h.sw > 0 && !h.hit && (r.x - h.x) * h.face > -10) continue; else if (this.bonk(st, h, 'BONK!', { vx: -300, vy: -330 })) { r.vy = -260; if (h.k && st.sl) st.sl.miss = (st.sl.miss || 0) + 1; } }
    }
    st.rocks = st.rocks.filter(r => !r.dead);
    // from above: fireballs and rocks out of the roof, with a mark where they come down
    for (const b of st.balls) {
      b.t += dt; if (b.t < 0) continue; if (b.T) { const u = b.t / b.T; b.x = b.x0 + (b.x1 - b.x0) * u; b.y = b.y0 + (b.y1 - b.y0) * u - b.h * 4 * u * (1 - u); if (b.k === 'fire' && Math.random() < dt * 40) FX.sparks(b.x, b.y, 1, '#ffb04a', null, 1, 60); } else { b.vy += 1500 * dt; b.y += b.vy * dt; } b.rot = (b.rot || 0) + dt * 5;
      const over = pip.mode === 'walk' && pip.sh > 0.6 && Math.abs(b.x - pip.x) < VD.dome && b.y > pip.y - 78 && b.y < pip.y, land = b.y >= b.y1 - 4 && (!b.T || b.t >= b.T);
      if (over) { b.dead = true; st.blocks++; Sfx.play('vdBlock'); this.smack(b.x, b.y, 0.5, '#ffd76a'); if (b.k === 'rock') this.rubble(st, b, 0.6); else FX.sparks(b.x, b.y, 10, '#ffb04a', -1.57, 1.2, 280); continue; }
      const hit = r => { for (const h of st.h) if (Math.abs(h.x - b.x) < r && Math.abs(h.y - 18 - b.y) < r + 12) this.bonk(st, h, b.k === 'rock' ? 'BONK!' : 'TOASTY!', { vx: Math.sign(h.x - b.x || 1) * 220, vy: -280, soot: b.k !== 'rock', stun: 0.6 }); };
      if (b.k === 'rock' && b.y > b.y1 - 60) hit(30); if (land) { b.dead = true; if (b.k === 'rock') { this.rubble(st, b, 0.8); fxShake(0.08); } else { this.bang(b.x, b.y1 - 6, 0.6); st.burns.push({ x: b.x, y: b.y1, t: 0, k: 1.1, T: 1.6 }); hit(54); } }
    }
    st.balls = st.balls.filter(b => !b.dead); for (const f of st.burns) f.t += dt; st.burns = st.burns.filter(f => f.t < f.T); if (st.burns.length > 60) st.burns.splice(0, st.burns.length - 60);
    for (const d of st.bits) { d.t += dt; d.vy += 1300 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt; } st.bits = st.bits.filter(d => d.t < d.T); for (const q of st.pops) q.t += dt; st.pops = st.pops.filter(q => q.t < this.POP[q.kind]);
  },
  rubble(st, r, k = 1) { FX.shards(r.x, r.y, Math.round(12 * k), ['#8a5a4a', '#6a3f42', '#b87a5a'], 300); FX.dust(r.x, r.y + 14, 0, Math.round(6 * k)); FX.smoke(r.x, r.y, 5, 'rgba(190,150,130,0.6)', 11 * k); Sfx.play('vdSmash'); fxShake(0.1 * k); },
  // what one sees when something is hit (smack), goes up in flames (bang), lands in lava (splat) or steams (puff): drawn by pops() in vd-draw.js
  POP: { hit: 0.32, bang: 1, splat: 0.6, puff: 1.1 },
  pop(kind, x, y, k = 1, col = '#ffd76a') { const P = G.mst.pops; P.push({ kind, x, y, k, col, t: 0, s: Math.floor(Math.random() * 997) }); if (P.length > 24) P.shift(); },
  smack(x, y, k = 1, col = '#ffe0a0') { this.pop('hit', x, y, k, col); FX.sparks(x, y, Math.round(5 + 7 * k), col, null, 0.75, 260 + 150 * k); fxShake(0.07 + 0.11 * k); hitStop(0.028 + 0.034 * k); Cam.punch(0.02 + 0.03 * k); },
  bang(x, y, k = 1) { this.pop('bang', x, y, k); FX.sparks(x, y, Math.round(22 * k), '#ffcf5a', null, 0, 520 * Math.sqrt(k)); Lumen.flash('#ffe2a8', 0.3 * k); fxShake(0.26 + 0.14 * k); hitStop(0.07); Cam.punch(0.08 * k); },
  splat(x, y, k = 1, wet) { this.pop('splat', x, y, k, wet && 'water'); for (let i = 0; i < 14 * k; i++) { const a = -1.571 + _fxR(-0.75, 0.75), s = _fxR(120, 360) * Math.sqrt(k); fxAdd({ kind: 'drop', x: x + _fxR(-9, 9) * k, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: _fxR(0.4, 0.8), col: (wet ? ['#eef2ee', '#b9d2da', '#8fb0bd'] : ['#ffd05e', '#fb9330', '#dd5a22'])[i % 3], size: _fxR(1.8, 4.2), grav: 1100 }); } },
  bit(st, k, x, y, o = {}) { st.bits.push(Object.assign({ k, x, y, vx: _fxR(-120, 120), vy: _fxR(-260, -60), rot: _fxR(0, 6), vr: _fxR(-6, 6), t: 0, T: 2 }, o)); },
};
