/* Pip & Bo - 17-4 Vine Swing (rebuilt Dec 2026): a race through the treetops, from vine to vine. Best of 5.
   Pump with the swing, let go on the way up, fly, and the next vine you touch is yours. Your speed comes with you, so
   a good chain gets faster and faster. The last vine is the big gold one: one huge swing over the gorge, and the first
   to land on the far side hits the drum.
   Rounds: a plain Morning Swing, then Creaky Vines (they snap), Monkey Mail (monkeys throw you on), Firefly Storm (gusts
   in the dark) and Bungee Vines in any order; a fifth round is always The Great Falls.
   Fall in the river and Coco throws you back up. Far behind, a toucan brings you closer: it is a race to the end.
   One map with the moving camera (Cam.show), own rules for the two swingers (ownStep). Painters and backdrops:
   js/levels/world17/jungle-kit.js. Every global is prefixed vine / VINE. */
'use strict';

const VINE = { g: 1500, G: 1150, RY: 960, pump: 2.5, whip: 1.05, S: 1.35, cols: 400, rows: 38 };
const VINE_TWISTS = {
  plain: { name: 'Morning Swing', sub: 'Let go on the way up, catch the next vine', look: 'day' },
  creaky: { name: 'Creaky Vines', sub: 'They snap! Don’t hang about', look: 'dusk', snap: 3.1 },
  monkey: { name: 'Monkey Mail', sub: 'Fly into a monkey and it throws you on', look: 'bloom' },
  storm: { name: 'Firefly Storm', sub: 'Fly with the gusts', look: 'night', wind: true },
  bungee: { name: 'Bungee Vines', sub: 'Stretchy! Bounce up high', look: 'mist', stretch: true },
  falls: { name: 'The Great Falls', sub: 'The long way down. Winner takes the match!', look: 'falls', long: 3 },
};
const VINE_LOOKS = {
  day: { scene: 'w17canopy', trunk: '#80603f', leaf: ['#2c8443', '#3c9f47', '#5bbb4a'], rim: 'rgba(238,255,150,0.5)', vine: ['#2f6a34', '#6fc04c', '#a6e06a'], water: ['#7fe0d0', '#2f9fae', '#12586e'], light: { dayCol: '#fff8dc', sun: [700, 110], sunCol: '#fff2b8', rays: 0.5, mist: 0.1, mistCol: '#dff6d0', shadowTint: '#143a3a', vignette: 0.24 } },
  dusk: { scene: 'w17canopyDusk', trunk: '#7a4a48', leaf: ['#7a4a3a', '#a0673a', '#c98a3c'], rim: 'rgba(255,226,140,0.55)', vine: ['#6a3f2c', '#b98a40', '#f0c468'], water: ['#ffc98a', '#c9688a', '#5a2f6e'], light: { dayCol: '#ffe6cc', sun: [660, 250], sunCol: '#ffc88a', rays: 0.55, mist: 0.14, mistCol: '#ffb98a', shadowTint: '#3a1a4a', vignette: 0.28 } },
  bloom: { scene: 'w17canopyBloom', trunk: '#8a5f58', leaf: ['#d8648f', '#ee8fb0', '#fbc3d4'], rim: 'rgba(255,250,240,0.6)', vine: ['#3f7f4a', '#8fcf6a', '#d4f0a0'], water: ['#a8e4f4', '#4fa4d8', '#2a5a9a'], light: { dayCol: '#fffaf4', sun: [250, 96], sunCol: '#fff2e0', rays: 0.42, mist: 0.1, mistCol: '#ffe0ea', shadowTint: '#3a2a5a', vignette: 0.2 } },
  mist: { scene: 'w17canopyMist', trunk: '#5a6a58', leaf: ['#1f5f50', '#2f7f62', '#58a97a'], rim: 'rgba(240,255,236,0.45)', vine: ['#23564a', '#58a070', '#b4e8a8'], water: ['#b4dcd4', '#4f9aa0', '#1f5560'], light: { dayCol: '#eaf6ee', sun: [480, 120], sunCol: '#f6ffe8', rays: 0.6, mist: 0.24, mistCol: '#e2f4ea', shadowTint: '#0f3338', vignette: 0.3 } },
  night: { scene: 'w17canopyNight', trunk: '#364258', leaf: ['#163f46', '#1f5a56', '#2a7566'], rim: 'rgba(160,226,255,0.36)', vine: ['#15404a', '#2f8a7a', '#8fe6b8'], water: ['#5fb0c0', '#245a80', '#0c1f48'], light: { day: 0.62, dayCol: '#b8d0ff', sun: [690, 104], sunCol: '#d8e8ff', rays: 0.22, mist: 0.16, mistCol: '#4a86a0', shadowTint: '#060f30', vignette: 0.42, bloom: 0.36 } },
  falls: { scene: 'w17gorge', trunk: '#7a6048', leaf: ['#2a8048', '#3a9c4c', '#66bf54'], rim: 'rgba(240,255,170,0.5)', vine: ['#2f6a34', '#6fc04c', '#b4ea72'], water: ['#bff2f8', '#3fa8cc', '#14608e'], light: { dayCol: '#fdfcf0', sun: [250, 90], sunCol: '#fff6d0', rays: 0.45, mist: 0.16, mistCol: '#e4fbff', shadowTint: '#12384a', vignette: 0.22 } },
};

(() => {
  const LV = LEVELS.find(l => l.name === 'Vine Swing');
  Object.assign(LV, {
    kind: 'versus', mode: 'vine', drawn: true, ownStep: true, big: true, match: { bestOf: 5 }, music: 'canopy',
    cam: { zoom: 1, min: 0.6, look: 0, pad: [100, 100] }, act: { label: 'glide' },
    theme: { scene: 'w17canopy', stoneLook: 'none', life: '', motes: 'pollen' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> swing <kbd>W</kbd> let go <kbd>S</kbd> dive', bo: '<kbd>←</kbd><kbd>→</kbd> swing <kbd>↑</kbd> let go <kbd>↓</kbd> dive', pad: 'stick ◀ ▶ swing, <span data-glyph="a"></span> let go, down dives,' },
    tip: 'Swing from vine to vine! Let go on the way up. The first over the gorge to the drum wins.',
    switches: {}, signs: [], map: Array.from({ length: VINE.rows }, (_, y) => (y === 12 ? '..........1..2'.padEnd(VINE.cols, '.') : '.'.repeat(VINE.cols))),
  });
})();

Object.assign(Sfx.extra, {
  vinePump(p) { this.tone(240 * p, 0.12, 'sine', 0.03, 360 * p); },
  vineLet(p) { this.tone(420 * p, 0.2, 'triangle', 0.05, 980 * p); this.noise(0.2, { f: 800, to: 2600, vol: 0.05 }); },
  vineCrack(p) { this.tone(2400 * p, 0.05, 'square', 0.03, 600 * p); this.noise(0.12, { f: 3000, to: 900, vol: 0.09 }); },
  vineGrab(p) { this.tone(300 * p, 0.09, 'triangle', 0.06, 190 * p); this.noise(0.1, { f: 1400, to: 500, vol: 0.05 }); },
  vineNope(p) { this.tone(260 * p, 0.08, 'triangle', 0.03, 200 * p); },
  vineGlide(p) { this.tone(500 * p, 0.3, 'sine', 0.035, 300 * p); },
  vineSkip(p) { [784, 988, 1318].forEach((f, i) => this.tone(f * p, 0.1, 'triangle', 0.045, null, i * 0.05)); },
  vineNana(p) { this.tone(880 * p, 0.07, 'triangle', 0.045, 1320 * p); },
  vineSplash() { this.noise(0.4, { f: 1200, to: 260, vol: 0.13 }); this.tone(300, 0.2, 'sine', 0.05, 90); },
  vineBoing(p) { this.tone(170 * p, 0.3, 'sine', 0.09, 640 * p); },
  vineCreak() { this.tone(180, 0.18, 'sawtooth', 0.018, 120); this.tone(240, 0.1, 'sawtooth', 0.014, 170, 0.12); },
  vineSnap() { this.noise(0.14, { f: 3200, to: 500, vol: 0.14 }); this.tone(500, 0.12, 'square', 0.05, 120); },
  vineMonkey() { [700, 900, 760, 1040].forEach((f, i) => this.tone(f, 0.06, 'square', 0.022, f * 1.2, i * 0.06)); },
  vineToucan() { [660, 880, 660].forEach((f, i) => this.tone(f, 0.07, 'square', 0.025, null, i * 0.07)); },
  vineBonk() { this.tone(300, 0.1, 'square', 0.05, 130); this.noise(0.08, { f: 900, to: 300, vol: 0.08 }); },
  vineDrum() { this.tone(82, 0.7, 'sine', 0.2, 44); this.noise(0.25, { f: 420, to: 90, vol: 0.16 }); this.tone(164, 0.3, 'triangle', 0.06, 70); },
  vineGust() { this.noise(1.6, { f: 300, to: 1100, vol: 0.09 }); },
});

SONGS.canopy = {
  bpm: 140, vol: 0.17, root: 52, scale: 'mixolydian', form: ['A', 'A2', 'B', 'A', 'C', 'B'],
  inst: { lead: 'flute', bass: 'bass', arp: 'marimba', comp: 'pizz' }, oct: { lead: 1 },
  bass: '0 . 0 4 . 0 2 4', comp: '. x . x x . x .', arp: '0 2 4 2 3 2 4 2',
  drums: { D: 'x..x..x.x..x..x.', e: '..x..xx...x..xx.', z: 'x.xxx.xxx.xxx.xx' },
  sec: {
    A: { ch: [0, 6, 3, 0], lead: ['0 2 4 7 - 4 2 4', '6 4 3 1 - 3 4 6', '7 - 5 3 5 7 9 -', '7 4 2 4 0 - - .'] },
    A2: { ch: [0, 3, 6, 4], lead: ['7 9 11 - 9 7 4 7', '10 - 9 7 5 - 7 9', '8 6 8 10 - 8 6 4', '4 6 8 - 11 - - .'] },
    B: { ch: [3, 4, 0, 6], lead: ['10 - 10 9 7 5 3 -', '11 - 11 9 8 6 4 -', '7 9 7 4 2 4 7 -', '6 8 6 3 1 - - .'], drums: { k: 'x...x...x...x...', D: 'x..x..x.x..x..x.', e: '..x..xx...x..xxx', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [5, 3, 0, 4], lead: ['. 5 - 9 - 7 5 .', '. 3 - 7 - 5 3 .', '4 - 7 - 9 - 11 -', '8 - 11 - 13 - - .'], drums: { t: 'x.....x.x.....x.', e: '..x...x...x...x.' } },
  },
};

/* ---------- the course ---------- */
function vineCourse(tw, R) {
  const V = [], B = [], N = [], M = [], n = 13 + (tw.long || 0); let x = 460, y = 330;
  const add = (x, y, len, o = {}) => { V.push(Object.assign({ i: V.length, x, y, len, a: 0, w: 0, cut: 0, high: false, sd: V.length * 3 + 1 }, o)); return V[V.length - 1]; };
  add(x, y, 270); const main = [V[0]];
  for (let k = 1; k <= n; k++) {
    const gap = 385 + R() * 75 + (tw === VINE_TWISTS.storm ? 20 : 0); x += gap; y = clamp(y + (R() - 0.5) * 170, 270, 420); main.push(add(x, y, 235 + R() * 55));
    // under some gaps: something to bounce on; over some: a short vine up high, with bananas on the way
    if (k % 2 === 0) B.push({ x: x - gap * 0.45, y: VINE.RY - 26, w: 58, kind: (k >> 1) & 1 ? 'hippo' : 'shroom', sq: 0, id: k });
    if (k % 3 === 2 && k < n) { add(x + 40, y - 150, 190, { high: true }); for (let i = 0; i < 4; i++) N.push({ x: x - 150 + i * 42, y: y + 20 - i * 24, off: 0 }); }
    else if (k % 3 === 0) for (let i = 0; i < 5; i++) { const u = i / 4; N.push({ x: x - gap * 0.72 + u * gap * 0.46, y: y + 236 - Math.sin(u * 3.14) * 74, off: 0 }); }
    if (tw === VINE_TWISTS.monkey && k % 2 === 1 && k < n) M.push({ x: x + gap * 0.5, y: y + 130, who: -1, t: 0, sd: k });
  }
  x += 450; const gold = add(x, 235, 400, { gold: true }); main.push(gold);
  const gx = x + 900 + (tw.long ? 90 : 0), goal = { x: gx, y: 800, drum: gx + 210 }; for (let i = 0; i < 5; i++) { const u = i / 4; N.push({ x: x + 330 + u * 330, y: 430 - Math.sin(u * 3.14) * 90, off: 0 }); }
  const trees = []; for (let i = 0; i < main.length - 1; i++) if (i % 2 === 0) trees.push({ x: (main[i].x + main[i + 1].x) / 2, l: main[i], r: main[i + 1], v: (i >> 1) % 3 }); if (main.length % 2) trees.push({ x: gold.x - 150, l: null, r: gold, v: 1 });
  return { V, B, N, M, main, gold, goal, trees, end: gx + 760 };
}

/* ---------- the rules of a swing and of a flight (pure: the computer and the dotted arc use them too) ---------- */
const vineRest = v => v.len * 0.84;
function vineSwing(q, v, inp, dt, tw, wind) {
  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), E = 0.5 * q.w * q.w * q.r * q.r + VINE.g * q.r * (1 - Math.cos(q.a)), top = 1 - E / (VINE.g * q.r);
  let acc = -(VINE.g / q.r) * Math.sin(q.a) - (0.1 + clamp((q.amp || 0) - 1.9, 0, 1) * 2.5) * q.w; if (dir) acc += Math.abs(q.w) < 0.12 || Math.sign(q.w) === dir ? dir * VINE.pump * clamp((top + 0.75) / 0.6, 0, 1) : dir * 2.2; if (wind) acc += wind / q.r * 0.5 * Math.cos(q.a);
  q.w += acc * dt; q.a += q.w * dt; if (Math.abs(q.a) > 2.5) { q.a = Math.sign(q.a) * 2.5; q.w *= -0.2; }
  const rest = vineRest(v); if (tw && tw.stretch) { q.rv += ((VINE.g * Math.cos(q.a) + q.w * q.w * q.r) * 0.9 - (q.r - rest * 0.82) * 62 - q.rv * 1.6) * dt; const was = q.r; q.r = clamp(q.r + q.rv * dt, 90, rest * 1.75); q.w *= Math.pow(was / q.r, 1.4); } else q.r += clamp(rest - q.r, -190 * dt, 150 * dt);
  q.x = v.x + Math.sin(q.a) * q.r; q.y = v.y + Math.cos(q.a) * q.r; q.amp = Math.acos(clamp(top, -1, 1)); return q;
}
function vineOff(q, gold) { // the velocity of letting go
  const s = q.w * q.r * (VINE.whip + clamp((q.amp - 1.2) * 0.16, 0, 0.14)) * (gold ? 1.28 : 1), rv = (q.rv || 0) * 0.85; return { vx: Math.cos(q.a) * s + Math.sin(q.a) * rv, vy: -Math.sin(q.a) * s + Math.cos(q.a) * rv - 60 };
}
function vineFly(b, inp, dt, wind) {
  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), gl = inp.act && b.leaf > 0 && !inp.down; b.vx += dir * 330 * dt * (Math.sign(b.vx) === dir ? clamp((620 - Math.abs(b.vx)) / 200, 0, 1) : 1.3) + (wind || 0) * dt; b.vy += VINE.G * dt * (inp.down ? 1.9 : gl && b.vy > -60 ? 0.5 : 1);
  if (gl) { b.leaf -= dt; if (b.vy > 130) b.vy += (130 - b.vy) * Math.min(1, dt * 9); } b.x += b.vx * dt; b.y += b.vy * dt; b.gl = gl && b.vy > -60; return b;
}
// the vine this body touches now, or null (not the one it just left)
function vineTouch(C, b, skip, reach = 24) {
  for (const v of C.V) { if (v.cut > 0 || v === skip || Math.abs(b.x - v.x) > v.len + 40) continue; const s = Math.sin(v.a), c = Math.cos(v.a), dx = b.x - v.x, dy = b.y - 6 - v.y, along = dx * s + dy * c, off = dx * c - dy * s; if (along > 60 && along < v.len + 22 && Math.abs(off) < reach) return v; } return null;
}
// fly on from b with these keys held: what comes first?
function vineSim(C, b0, skip, hold, wind, max = 2.4, dots) {
  const b = Object.assign({}, b0), dt = 1 / 60; let n = 0; for (let t = 0; t < max; t += dt) {
    const inp = typeof hold === 'function' ? hold(b, t) : hold; vineFly(b, inp, dt, wind); if (dots && n++ % 4 === 0) dots.push([b.x, b.y]); if (t > 0.45) skip = b.skip2 || null;
    const v = inp.down ? null : vineTouch(C, b, skip, 24 + Math.abs(b.vx) * dt * 0.5); if (v) return { what: 'vine', v, t, x: b.x, y: b.y, vx: b.vx, vy: b.vy }; for (const m of C.M) if (m.who < 0 && Math.hypot(b.x - m.x, b.y - m.y) < 46) return { what: 'monkey', m, t, x: b.x };
    if (b.x > C.goal.x && b.y + 34 > C.goal.y) return { what: b.y + 34 < C.goal.y + 60 ? 'goal' : 'wall', t, x: b.x }; if (b.vy > 0) for (const q of C.B) if (Math.abs(b.x - q.x) < q.w && b.y + 34 > q.y) return { what: 'boing', q, t, x: b.x }; if (b.y > VINE.RY) return { what: 'wet', t, x: b.x };
  } return { what: 'air', t: max, x: b.x };
}

/* ---------- playing ---------- */
const vineP = k => (k ? 1.12 : 1);
function vineNew(k, C, front) { const v = C.V[0]; return { k, mode: 'swing', v, last: null, a: -0.42, w: 0, r: vineRest(v), rv: 0, amp: 0.42, x: 0, y: 0, vx: 0, vy: 0, leaf: 1, nana: 0, gold: false, load: 0, t: 0, idx: 0, best: 0, z: front, spin: 0, pop: 0, cd: 0, trail: [], sq: 0, from: 0 }; }
function vineGrab(st, q, v) {
  const s = Math.sin(v.a), c = Math.cos(v.a), jump = v.x > q.from + 560 && !q.toss; q.r = clamp((q.x - v.x) * s + (q.y - 6 - v.y) * c, 90, v.len); q.a = v.a; q.w = (q.vx * c - q.vy * s) / q.r * 0.8; { const m = v.gold ? 1.1 : Math.sqrt(2 * VINE.g * (1 - Math.cos(1.45)) / q.r); q.w = clamp(q.w, -m, m); } q.rv = clamp(q.vx * s + q.vy * c, -320, 320) * 0.5; q.v = v; q.mode = 'swing'; q.load = 0; q.t = 0; q.leaf = 1; q.toss = null; q.sq = 1; v.a = 0; v.w = 0;
  if (q.w < 0.8 && q.w > -0.8) q.w = 0.8; Sfx.play('vineGrab', vineP(q.k)); FX.leaves && FX.leaves(q.x, q.y - 40, 5); if (jump && st.live) { st.stat.skips[q.k]++; Sfx.play('vineSkip', vineP(q.k)); FX.word('SKIP!', q.x, q.y - 60, '#ffd447', 28); FX.ring(q.x, q.y, 60, '#fff0a0', 5, 0.35); }
}
function vineLet(st, q, o = {}) {
  const v = q.v, g = q.gold, u = vineOff(q, g); q.from = q.x; q.vx = u.vx; q.vy = u.vy; q.mode = 'fly'; q.t = 0; q.last = v; q.v = null; q.skipT = 0.45; q.leaf = 1; v.a = q.a; v.w = q.w * 0.5; if (o.quiet) return;
  const sp = Math.hypot(q.vx, q.vy); st.stat.lets[q.k]++; Sfx.play('vineLet', vineP(q.k)); if (g) { q.gold = false; q.nana = 0; Sfx.play('vineCrack', 1); hitStop(0.04); fxShake(0.14); FX.word('GOLD WHIP!', q.x, q.y - 60, '#ffd447', 26); FX.ring(q.x, q.y, 90, '#ffd447', 7, 0.4); q.shine = 0.8; } else if (sp > 860) { Sfx.play('vineCrack', vineP(q.k)); FX.ring(q.x, q.y, 50, '#ffffff', 5, 0.3); FX.sparks(q.x, q.y, 7); } rumble(q.k, 0.2, 0.4, 90);
}
function vineWet(st, q) { q.mode = 'wet'; q.t = 0; q.wx = q.x; st.stat.wet[q.k]++; Sfx.play('vineSplash'); FX.splash(q.x, VINE.RY, 2); FX.ring(q.x, VINE.RY + 4, 70, '#ffffff', 5, 0.5); fxShake(0.1); }
function vineTick(st, dt, live) {
  const C = st.C, tw = st.tw, ps = G.players; st.live = live; st.t += dt;
  // the wind: a gust every four seconds, mostly from behind
  let wind = 0; if (tw.wind) { const u = st.t % 4.4, n = Math.floor(st.t / 4.4), d = n % 3 === 2 ? -0.7 : 1; wind = u > 1.6 && u < 3.8 ? d * 330 * Math.sin((u - 1.6) / 2.2 * 3.14) : 0; if (u > 1.5 && u - dt <= 1.5 && live) Sfx.play('vineGust'); } st.wind = wind;
  for (const v of C.V) { if (v.cut > 0) { v.cut -= dt; if (v.cut <= 0) { v.a = 0; v.w = 0; v.grow = 0; } } v.grow = Math.min(1, (v.grow === undefined ? 1 : v.grow) + dt * 3); v.w += (-(VINE.g / v.len) * Math.sin(v.a - 0.035 * Math.sin(st.t * 1.1 + v.sd)) - v.w * 1.1 + wind / v.len * 0.3) * dt; v.a += v.w * dt; }
  for (const b of C.B) b.sq = Math.max(0, b.sq - dt * 2.6);
  for (const m of C.M) m.t += dt;
  const lead = Math.max(...st.q.map(q => q.x));
  st.q.forEach((q, k) => {
    const p = ps[k], inp = live ? p.input : { left: false, right: false, down: false, act: false }, hop = live && p.pendingJump; p.pendingJump = false; p.pendingAct = false; q.t += dt; q.sq = Math.max(0, q.sq - dt * 4); q.shine = Math.max(0, (q.shine || 0) - dt); q.cd = Math.max(0, q.cd - dt);
    if (q.mode === 'swing') {
      const was = q.w; vineSwing(q, q.v, inp, dt, tw, wind); if (Math.sign(was) !== Math.sign(q.w) && Math.abs(q.a) > 0.6 && live) Sfx.play('vinePump', vineP(k)); q.vx = Math.cos(q.a) * q.w * q.r; q.vy = -Math.sin(q.a) * q.w * q.r;
      if (hop) { if (q.w > 0.25 || (q.w > -0.25 && q.a > 0.3)) vineLet(st, q); else { Sfx.play('vineNope', vineP(k)); q.nope = 0.9; } }
      else if (tw.snap && !q.v.gold && q.v.i && live) { const L0 = q.load; q.load += dt; if (L0 < tw.snap * 0.45 && q.load >= tw.snap * 0.45) Sfx.play('vineCreak'); if (q.load > tw.snap) { const v = q.v; q.gold = false; vineLet(st, q, { quiet: 1 }); v.cut = 1.4; q.vx *= 0.75; q.vy = Math.min(q.vy, 0) * 0.5; Sfx.play('vineSnap'); FX.word('SNAP!', v.x, v.y + 60, '#ff8a5c', 28); FX.shards(v.x, v.y + 14, 9, ['#8a5a34', '#c98a4e', '#e8c080'], 260); FX.leaves && FX.leaves(v.x, v.y + 60, 10); } }
    } else if (q.mode === 'fly') {
      if (!q.toss) vineFly(q, inp, dt, wind); else { q.vy += VINE.G * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.gl = false; }
      if (inp.act && q.gl && !q.glSnd) { q.glSnd = 1; Sfx.play('vineGlide', vineP(k)); } if (!q.gl) q.glSnd = 0; q.skipT -= dt; q.spin += dt * (Math.hypot(q.vx, q.vy) > 700 ? 11 : 0); if (Math.hypot(q.vx, q.vy) <= 700) q.spin = 0;
      const v = inp.down && !q.toss ? null : vineTouch(C, q, q.toss && q.t < q.toss.T * 0.6 ? C.V.find(v => v !== q.toss.v && 0) || null : q.skipT > 0 ? q.last : null, 24 + Math.abs(q.vx) * dt * 0.5);
      if (q.toss && q.t > q.toss.T + 0.06 && q.toss.v.cut <= 0) { q.x = q.toss.v.x + Math.sin(q.toss.v.a) * q.toss.v.len * 0.8; q.y = q.toss.v.y + q.toss.v.len * 0.8; vineGrab(st, q, q.toss.v); } else if (v && !(q.toss && q.t < 0.3)) vineGrab(st, q, v);
      else { const m = C.M.find(m => m.who < 0 && m.t > 0.4 && Math.hypot(q.x - m.x, q.y - m.y) < 46); if (m) { m.who = k; m.t = 0; q.mode = 'monkey'; q.t = 0; q.m = m; q.toss = null; Sfx.play('vineMonkey'); st.stat.mail[k]++; } }
      if (q.mode === 'fly') {
        const g = C.goal; if (q.x > g.x && q.y + 34 > g.y) { if (q.y + 34 < g.y + 70 || q.x - q.vx * dt * 3 > g.x) { q.mode = 'land'; q.t = 0; q.y = g.y - 34; q.spin = 0; FX.dust(q.x, g.y, 1, 16); FX.ring(q.x, g.y, 90, '#fff0a0', 7, 0.4); fxShake(0.3); Cam.punch(0.05); Sfx.play('vineDrum'); st.fly[k] = Math.max(st.fly[k], q.x - q.from); if (live && !st.won) { st.won = 1; const o = st.q[1 - k], d = Math.round((q.x - o.x) / 50); matchRoundEnd(k, d > 40 ? 'Miles ahead!' : d < 9 ? 'By a whisker!' : 'First over the gorge!'); } } else { q.x = g.x - 12; q.vx = -120; Sfx.play('vineBonk'); FX.hit(q.x, q.y, { k: 0.5 }); } }
        else if (q.vy > 0) { const b = C.B.find(b => Math.abs(q.x - b.x) < b.w && q.y + 34 > b.y && q.y < b.y + 20); if (b) { b.sq = 1; q.vy = -1010; q.vx = Math.max(q.vx, 250); q.from = q.x; q.leaf = 1; q.toss = null; q.t = 0; Sfx.play('vineBoing', vineP(k)); FX.ring(b.x, b.y, 70, '#fff6d0', 6, 0.35); st.stat.boing[k]++; } else if (q.y > VINE.RY) vineWet(st, q); }
      }
    } else if (q.mode === 'wet') {
      // Coco the capybara comes up under you and throws you to the next vine
      q.y = VINE.RY + 26 - Math.sin(Math.min(1, q.t / 0.75) * 3.14) * -26; if (q.t > 0.72) { const past = q.x + 40, v = (C.V.find(v => !v.high && v.x > past && v.cut <= 0.8) || C.gold), T1 = clamp((v.x - q.x) / 420, 0.8, 1.25), tx = v.x, ty = v.y + v.len * 0.8; q.y = VINE.RY - 20; q.toss = { v: past > C.gold.x ? C.gold : v, T: T1 }; const V2 = q.toss.v, X = V2.x, Y = V2.y + V2.len * 0.8, T2 = past > C.gold.x ? 1.35 : T1; q.toss.T = T2; q.vx = (X - q.x) / T2; q.vy = (Y - q.y - 0.5 * VINE.G * T2 * T2) / T2; q.mode = 'fly'; q.t = 0; q.last = null; q.skipT = 0; q.from = q.x; Sfx.play('vineBoing', 0.8); FX.splash(q.x, VINE.RY, 1.6); FX.word('Hup!', q.x, VINE.RY - 70, '#bff0ff', 22); }
    } else if (q.mode === 'monkey') { const m = q.m; q.spin += dt * 16; q.x = m.x; q.y = m.y + 26; if (q.t > 0.42) { m.who = -1; m.t = 0; q.mode = 'fly'; q.t = 0; q.vx = 760; q.vy = -520; q.from = q.x; q.last = null; q.skipT = 0; q.leaf = 1; Sfx.play('vineMonkey'); Sfx.play('vineCrack', 0.8); FX.word('Special delivery!', q.x, q.y - 60, '#ffd447', 22); FX.ring(q.x, q.y, 60, '#ffd447', 6, 0.35); } }
    else if (q.mode === 'taxi') { const u = Math.min(1, q.t / 1.15), e = u * u * (3 - 2 * u); q.x = q.tx0 + (q.tx1 - q.tx0) * e; q.y = q.ty0 + (q.ty1 - q.ty0) * e - Math.sin(u * 3.14) * 150; if (u >= 1) { q.mode = 'fly'; q.t = 0; q.vx = 360; q.vy = -60; q.last = null; q.skipT = 0; q.from = q.x; } }
    else if (q.mode === 'land') { q.vx = q.vx > 260 ? q.vx * (1 - dt * 3) : 260; if (q.x < C.goal.drum - 44) q.x += q.vx * dt; else if (!q.drum) { q.drum = 1; st.drumT = 1; Sfx.play('vineDrum'); fxShake(0.35); FX.ring(C.goal.drum, C.goal.y - 50, 150, '#ffd447', 9, 0.6); for (let i = 0; i < 24; i++) fxAdd({ kind: 'leaf', x: C.goal.drum + (Math.random() - 0.5) * 500, y: C.goal.y - 330 - Math.random() * 80, vx: (Math.random() - 0.5) * 80, vy: 30, life: 2.4, col: ['#ffd447', '#7fd45a', '#ff8a6b'][i % 3], size: 7, grav: 60, vr: 3 }); } }
    // bananas: five make a gold whip
    if (q.mode === 'fly' || q.mode === 'swing') for (const n of C.N) if (!n.off && Math.hypot(n.x - q.x, n.y - q.y - 14) < 38) { n.off = 1; st.stat.nana[k]++; Sfx.play('vineNana', 1 + q.nana * 0.12); FX.glint && FX.glint(n.x, n.y); fxAdd({ kind: 'star', x: n.x, y: n.y, vx: 0, vy: -60, life: 0.4, col: '#ffd447', size: 9, grav: 0 }); if (!q.gold && ++q.nana >= 5) { q.gold = true; Sfx.play('vineSkip', 1.2); FX.word('Gold whip ready!', q.x, q.y - 64, '#ffd447', 22); } }
    if (q.mode === 'fly') st.fly[k] = Math.max(st.fly[k], q.x - q.from); q.best = Math.max(q.best, q.x); if (q.mode === 'fly' && Math.hypot(q.vx, q.vy) > 560 && Math.random() < dt * 55) fxAdd({ kind: 'soft', x: q.x, y: q.y + 16, vx: 0, vy: 0, life: 0.32, col: q.shine > 0 ? '#ffd447' : k ? '#8fbcff' : '#ffb27a', size: 13, grow: -20, grav: 0 });
    // far behind: a toucan brings you up to the race
    if (live && lead - q.x > 1360 && q.mode !== 'taxi' && q.mode !== 'wet' && q.mode !== 'monkey') { const ahead = st.q[1 - k], v = [...C.main].reverse().find(v => v.x < ahead.x - 330) || C.V[0]; if (q.mode === 'swing') { q.v.a = q.a; } q.v = null; q.toss = null; q.mode = 'taxi'; q.t = 0; q.tx0 = q.x; q.ty0 = q.y; q.tx1 = v.x - 90; q.ty1 = v.y + v.len * 0.66; Sfx.play('vineToucan'); st.stat.taxi[k]++; }
    q.nope = Math.max(0, (q.nope || 0) - dt); p.x = q.x - 11; p.y = q.y; p.vx = q.vx; p.vy = q.vy;
  });
  // two bodies, one sky
  const [a, b] = st.q, d = Math.hypot(a.x - b.x, a.y - b.y); if (live && d < 34 && !a.cd && !b.cd && (a.mode === 'fly' || b.mode === 'fly') && ['fly', 'swing'].includes(a.mode) && ['fly', 'swing'].includes(b.mode) && !a.toss && !b.toss) {
    const dv = Math.hypot(a.vx - b.vx, a.vy - b.vy); if (dv > 170) { a.cd = b.cd = 0.9; Sfx.play('vineBonk'); FX.hit((a.x + b.x) / 2, (a.y + b.y) / 2 + 14, { k: 0.7 }); FX.word('BONK!', (a.x + b.x) / 2, a.y - 50, '#ffffff', 24); st.stat.bonk[a.vx > b.vx ? 0 : 1]++; const A = [a.vx, a.vy], Bv = [b.vx, b.vy]; for (const [q, u] of [[a, Bv], [b, A]]) { if (q.mode === 'fly') { q.vx = u[0] * 0.8 + 60; q.vy = Math.min(u[1], 0) - 160; } else q.w = clamp(q.w + (u[0] - q.vx) / q.r * 0.8, -4, 5); } }
  }
  st.drumT = Math.max(0, (st.drumT || 0) - dt); vineCam(st);
}
function vineCam(st, snap) {
  const [a, b] = st.q, C = st.C, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), last = x1 > C.gold.x - 260, X1 = Math.max(x1 + 390, last ? Math.min(C.goal.x + 250, x1 + 1150) : 0), X0 = x0 - 250, w = clamp(X1 - X0, 1000, 1800), h = w * 0.5625, cy = clamp((a.y + b.y) / 2, 340, 860), y = clamp(cy - h * 0.5, 40, VINE.rows * T - h);
  Cam.show(clamp((X0 + X1) / 2 - w / 2, 60, VINE.cols * T - w), y, w, h, 0.4); if (snap) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); }
}

MODES.vine = {
  rand: Math.random,
  setup(st, L) {
    for (const row of L.grid) row.fill('.'); const mix = ['creaky', 'monkey', 'storm', 'bungee']; for (let i = 3; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; } st.order = ['plain', ...mix.slice(0, 3), 'falls'];
    const z = () => [0, 0]; st.stat = { skips: z(), nana: z(), wet: z(), boing: z(), lets: z(), mail: z(), taxi: z(), bonk: z() }; st.fly = [0, 0];
  },
  resetRound(n, info) {
    const st = G.mst; st.twist = this.testTwist || st.order[Math.min(n, 5) - 1]; st.tw = VINE_TWISTS[st.twist]; st.look = VINE_LOOKS[st.tw.look]; G.level.def.scenes = [st.look.scene, VINE_LOOKS[VINE_TWISTS[st.order[Math.min(n, 4)]].look].scene]; st.C = vineCourse(st.tw, () => this.rand()); st.q = [0, 1].map(k => vineNew(k, st.C, (n + k) % 2)); st.t = 0; st.won = 0; st.drumT = 0; st.wind = 0; st.n = n;
    for (const q of st.q) { q.x = q.v.x + Math.sin(q.a) * q.r; q.y = q.v.y + Math.cos(q.a) * q.r; } for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); C.scene = st.look.scene; C.motes = st.tw.look === 'night' ? '' : 'pollen'; vineCam(st, true); this.dress(st);
  },
  roundLines() { const w = G.mst.tw; return w ? [w.name, w.sub] : null; },
  go() { const st = G.mst; for (const q of st.q) q.w = 0.4; },
  step(dt) { vineTick(G.mst, dt, true); },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.q) return; for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; } if (m.phase === 'end' || m.phase === 'over') return vineTick(st, dt, false);
    st.t += dt; for (const v of st.C.V) v.a = 0.035 * Math.sin(st.t * 1.1 + v.sd); for (const q of st.q) { q.a = -0.42 + Math.sin(st.t * 1.6 + q.k) * 0.03; q.x = q.v.x + Math.sin(q.a) * q.r; q.y = q.v.y + Math.cos(q.a) * q.r; G.players[q.k].x = q.x - 11; G.players[q.k].y = q.y; } vineCam(st);
  },
  stats() {
    const st = G.mst, s = st.stat, m = v => Math.round(v / 30) + ' m'; const out = [{ label: 'Longest flight', values: st.fly.map(m) }, { label: 'Vines skipped', values: s.skips.slice() }, { label: 'Bananas', values: s.nana.slice() }, { label: 'Splashes', values: s.wet.slice() }]; const w = Math.abs(st.fly[0] - st.fly[1]) < 30 ? -1 : st.fly[0] > st.fly[1] ? 0 : 1; if (w >= 0) out.push('Longest flight of the match: ' + NAMES[w] + ', ' + m(st.fly[w]) + '!'); return out;
  },
  test: { VINE, swing: vineSwing, off: vineOff, fly: vineFly, touch: vineTouch, sim: vineSim, course: vineCourse },

  // ---------- pictures
  dress(st) {
    const C0 = st.C, K = st.look, key = st.tw.look; Props.reset ? Props.reset() : Props.list && (Props.list.length = 0);
    st.leafy = []; const R = Brush.rng(st.n * 7 + 3); for (let x = -100; x < C0.gold.x + 420; x += 300) st.leafy.push({ x: x + R(-30, 30), y: 60 + R(-30, 30), v: Math.floor(R() * 3), s: R() < 0.5 ? -1 : 1 });
  },
  sp(name, w, h, ox, oy, f) { return artSprite('v17' + G.mst.tw.look + name, w, h, ox, oy, f, 1.01); },
  backdrop() { if (artPlain()) return false; const st = G.mst; if (!st.look) return false; JK.treetops(() => JK.scene(st.look.scene, VINE.rows * T - 120)); return true; },
  draw() { vineDraw(this, G.mst); },
  drawTop() { const st = G.mst; if (st.look) JK.treetops(() => JK.near(st.look.scene, VINE.rows * T - 120)); },
  hud() { vineHud(G.mst); },
};

/* ---------- drawing ---------- */
const VART = {
  trunk(P, v) { return c => {
    // 0, 0 = the middle of the trunk at y 0; it goes down to 1140
    const R = Brush.rng(v * 9 + 2), s = 62, tr = P.trunk, H = 1150, g = c.createLinearGradient(-s, 0, s, 0); g.addColorStop(0, Brush.dark(tr, 0.52)); g.addColorStop(0.6, tr); g.addColorStop(0.86, Brush.lite(tr, 0.3)); g.addColorStop(1, Brush.dark(tr, 0.1)); const W0 = y => s * (0.74 + 0.5 * Math.pow(y / H, 3)) + Math.sin(y * 0.02 + v) * 4; c.fillStyle = g; c.beginPath(); c.moveTo(-W0(0), -10); for (let y = 0; y <= H; y += 25) c.lineTo(-W0(y), y); for (let y = H; y >= 0; y -= 25) c.lineTo(W0(y), y); c.fill(); c.save(); c.clip();
    for (let i = 0; i < 90; i++) { const x = R(-s, s), y = R(0, H); c.strokeStyle = i & 1 ? Brush.a(Brush.dark(tr, 0.6), 0.4) : Brush.a(Brush.lite(tr, 0.4), 0.3); c.lineWidth = R(1.4, 4); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + R(-9, 9), y + 26, x + R(-9, 9), y + 50, x + R(-5, 5), y + R(60, 110)); c.stroke(); } for (let i = 0; i < 3; i++) { const x = R(-24, 24), y = 250 + i * 270 + R(-30, 30); c.fillStyle = Brush.dark(tr, 0.6); c.beginPath(); c.ellipse(x, y, 15, 21, 0, 0, 6.3); c.fill(); c.strokeStyle = Brush.lite(tr, 0.2); c.lineWidth = 4; c.stroke(); if (i === v % 3) { c.fillStyle = '#fff6c0'; for (const d of [-5, 5]) { circleOn(c, x + d, y - 2, 3.6); c.fill(); } c.fillStyle = '#1c1420'; for (const d of [-5, 5]) { circleOn(c, x + d, y - 2, 1.7); c.fill(); } } } for (let i = 0; i < 46; i++) { const x = -s + R(-4, 34) * R(0.3, 1), y = R(40, H), q = R(7, 17); c.fillStyle = Brush.a(Brush.dark(P.leaf[1], 0.3), 0.8); Brush.clump(c, x + 1, y + 3, q, 9); c.fill(); c.fillStyle = Brush.a(P.leaf[1 + (i & 1)], 0.85); Brush.clump(c, x, y, q * 0.9, 9); c.fill(); c.fillStyle = P.rim; Brush.clump(c, x + q * 0.25, y - q * 0.3, q * 0.34, 7); c.fill(); } c.restore();
    for (let i = 0; i < 5; i++) { const y = 330 + i * 130 + R(-20, 20), d = i & 1 ? 1 : -1, q = R(20, 32), e = d * W0(y); c.fillStyle = '#ffeccd'; c.beginPath(); c.ellipse(e, y, q, q * 0.3, 0, 0, 3.15); c.fill(); c.fillStyle = i % 2 ? '#ff8a5c' : '#e8c060'; c.beginPath(); c.ellipse(e, y, q, q * 0.6, 0, 3.1, 6.32); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(e, y - q * 0.3, q * 0.5, q * 0.14, 0, 0, 6.3); c.fill(); }
    JK.vine(c, -s * 0.5, 60, s * 0.5, 620, 0, v, P.vine[1]); JK.vine(c, s * 0.6, 300, -s * 0.6, 980, 0, v + 3, P.vine[1]);
  }; },
  // the tuft a vine hangs from, 0, 0 = where it hangs
  knot(P) { return c => { for (const [x, y, r] of [[-30, -16, 26], [26, -18, 28], [0, -30, 30], [-8, -6, 18], [16, -4, 15]]) { c.fillStyle = P.leaf[0]; Brush.clump(c, x, y + 3, r, 10); c.fill(); c.fillStyle = P.leaf[1]; Brush.clump(c, x, y, r * 0.88, 10); c.fill(); c.fillStyle = P.rim; Brush.clump(c, x + r * 0.2, y - r * 0.3, r * 0.4, 8); c.fill(); } }; },
  crown(P, v) { return c => { const R = Brush.rng(v * 5 + 1); for (let q = 0; q < 3; q++) for (let i = 0; i < 26; i++) { const x = R(-210, 210), y = R(-170, 40) + q * 26 - Math.pow(Math.abs(x) / 210, 2) * 70, r = R(34, 60) * (1 - q * 0.12); c.fillStyle = Brush.dark(P.leaf[q], 0.25); Brush.clump(c, x, y + 7, r, 11); c.fill(); c.fillStyle = P.leaf[q]; Brush.clump(c, x, y, r * 0.94, 11); c.fill(); if (i % 2 === 0) { c.fillStyle = P.rim; Brush.clump(c, x + r * 0.24, y - r * 0.24, r * 0.34, 8); c.fill(); } } for (let i = 0; i < 9; i++) { const x = R(-190, 190); for (let k = 0; k < 4; k++) Brush.leaf(c, x + k * 7 - 10, 50 + R(-20, 12), R(26, 46), 1.57 + (k - 1.5) * 0.35, P.leaf[k % 3]); } for (let i = 0; i < 4; i++) { const x = R(-170, 170), y = R(-20, 60); for (let k = 0; k < 5; k++) { c.fillStyle = '#ff7f9c'; c.beginPath(); c.ellipse(x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 6, 4, k * 1.257, 0, 6.3); c.fill(); } c.fillStyle = '#ffe27a'; circleOn(c, x, y, 4); c.fill(); } }; },
  shroom(c) { c.fillStyle = '#f7e6c8'; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-12, 40, -24, 74); c.lineTo(24, 74); c.quadraticCurveTo(12, 40, 17, 0); c.fill(); c.fillStyle = 'rgba(160,110,90,0.35)'; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-12, 40, -24, 74); c.lineTo(-8, 74); c.quadraticCurveTo(-2, 40, -4, 0); c.fill(); c.fillStyle = '#7a1f33'; c.beginPath(); c.ellipse(0, 3, 64, 13, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffe9cf'; c.beginPath(); c.ellipse(0, 3, 56, 9, 0, 0, 6.3); c.fill(); const g = c.createRadialGradient(16, -34, 4, 0, -8, 70); g.addColorStop(0, '#ff9a7a'); g.addColorStop(0.5, '#ee4b4b'); g.addColorStop(1, '#a82846'); c.fillStyle = g; c.beginPath(); c.moveTo(-64, 2); c.quadraticCurveTo(-58, -46, 0, -48); c.quadraticCurveTo(58, -46, 64, 2); c.quadraticCurveTo(0, 14, -64, 2); c.fill(); c.fillStyle = '#fff6e4'; for (const [x, y, r] of [[-34, -16, 9], [0, -30, 11], [32, -14, 8], [-12, -6, 6], [14, -4, 5], [50, -4, 5], [-52, -3, 5]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, 0, 6.3); c.fill(); } },
  hippo(c) { const B = '#8f8fb4', D = '#5c5a86', L2 = '#b9b8d6'; c.fillStyle = D; c.beginPath(); c.ellipse(-14, 20, 62, 34, 0, 0, 6.3); c.fill(); const g = c.createLinearGradient(0, -20, 0, 50); g.addColorStop(0, L2); g.addColorStop(1, B); c.fillStyle = g; c.beginPath(); c.ellipse(-14, 18, 58, 31, 0, 0, 6.3); c.fill(); c.fillStyle = '#f3cfd0'; c.beginPath(); c.ellipse(-16, 4, 34, 13, 0, 0, 6.3); c.fill(); c.fillStyle = D; c.beginPath(); c.ellipse(52, 14, 31, 25, 0, 0, 6.3); c.fill(); c.fillStyle = B; c.beginPath(); c.ellipse(52, 13, 28, 22, 0, 0, 6.3); c.fill(); c.fillStyle = L2; c.beginPath(); c.ellipse(64, 18, 21, 16, 0, 0, 6.3); c.fill(); c.fillStyle = D; for (const x of [58, 71]) { circleOn(c, x, 10, 2.8); c.fill(); } for (const x of [34, 50]) { c.fillStyle = B; circleOn(c, x, -9, 7); c.fill(); c.strokeStyle = '#2a2340'; c.lineWidth = 2; c.beginPath(); c.arc(x + 1, -9, 4, 3.3, 6.1); c.stroke(); } c.strokeStyle = '#4a4470'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(50, 27); c.quadraticCurveTo(64, 33, 78, 25); c.stroke(); c.fillStyle = '#ff9fb4'; c.beginPath(); c.ellipse(38, 16, 6, 4, 0, 0, 6.3); c.fill(); },
  coco(c) { const B = '#a87a4e', D = '#6e4a30'; c.fillStyle = D; c.beginPath(); c.ellipse(-8, 14, 36, 24, 0, 0, 6.3); c.fill(); c.fillStyle = B; c.beginPath(); c.ellipse(-8, 13, 33, 21, 0, 0, 6.3); c.fill(); c.fillStyle = D; rrOn(c, 10, -20, 42, 30, 12); c.fill(); c.fillStyle = '#b98a5c'; rrOn(c, 12, -18, 38, 26, 10); c.fill(); c.fillStyle = D; rrOn(c, 40, -14, 11, 15, 5); c.fill(); for (const x of [15, 26]) { circleOn(c, x, -21, 5); c.fill(); } c.fillStyle = '#1c1420'; circleOn(c, 28, -9, 2.8); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, 29, -10, 1); c.fill(); c.fillStyle = '#ff7f6a'; rrOn(c, 2, 4, 26, 7, 3); c.fill(); },
  goal(P) { return c => {
    // the far side: 0, 0 = the edge of the cliff; a drum, flags, a stand of monkeys
    const R = Brush.rng(5); c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(790, 0); c.lineTo(790, 360); c.lineTo(-46, 360); c.lineTo(-22, 230); c.lineTo(-34, 150); c.lineTo(-8, 80); c.closePath(); const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, '#a08a64'); g.addColorStop(1, '#4a4a4c'); c.fillStyle = g; c.fill(); c.clip(); for (let i = 0; i < 46; i++) Brush.rock(c, R(-30, 780), R(50, 380), R(26, 60), { mid: '#8f8064', moss: '#6fae5c' }, i); c.fillStyle = 'rgba(20,30,40,0.3)'; c.fillRect(-50, 200, 860, 200); c.restore();
    c.fillStyle = Brush.dark(P.leaf[1], 0.2); c.beginPath(); c.moveTo(-14, 4); for (let x = -14; x <= 790; x += 14) c.quadraticCurveTo(x + 7, 34 + (x * 7) % 13, x + 14, 14); c.lineTo(790, -4); c.lineTo(-10, -4); c.fill(); c.fillStyle = P.leaf[2]; rrOn(c, -14, -6, 810, 16, 8); c.fill(); Brush.grass(c, -8, 790, () => -2, 13, P.leaf, 5); Brush.flowers(c, 10, 780, x => 3 + x % 9, ['#ff7f6a', '#ffd447', '#ff9fd0', '#ffffff'], 6, 30);
    // the drum
    c.save(); c.translate(230, -4); c.fillStyle = '#4a2a1c'; c.beginPath(); c.moveTo(-50, -92); c.lineTo(50, -92); c.lineTo(38, 2); c.lineTo(-38, 2); c.fill(); const d = c.createLinearGradient(-46, 0, 46, 0); d.addColorStop(0, '#8a4a28'); d.addColorStop(0.6, '#e0904a'); d.addColorStop(1, '#a85c30'); c.fillStyle = d; c.beginPath(); c.moveTo(-46, -88); c.lineTo(46, -88); c.lineTo(35, -2); c.lineTo(-35, -2); c.fill(); c.strokeStyle = '#fff0c8'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(-44 + i * 11, i & 1 ? -14 : -80); c.stroke(); c.fillStyle = '#7a3a22'; c.beginPath(); c.ellipse(0, -90, 52, 14, 0, 0, 6.3); c.fill(); c.fillStyle = '#fff0d0'; c.beginPath(); c.ellipse(0, -92, 46, 11, 0, 0, 6.3); c.fill(); c.restore();
    // posts with leaves and a banner; a wooden stand
    for (const x of [70, 420]) { Brush.beam(c, x, 0, x, -250, 13, '#7a5636', 2); } c.fillStyle = '#ffcf4a'; c.beginPath(); c.moveTo(70, -238); c.quadraticCurveTo(245, -206, 420, -238); c.lineTo(420, -188); c.quadraticCurveTo(245, -156, 70, -188); c.fill(); c.fillStyle = '#e8563f'; for (let i = 0; i < 9; i++) { const x = 90 + i * 39, y = -214 + Math.sin(i / 8 * 3.14) * 28; c.beginPath(); c.moveTo(x - 12, y - 14); c.lineTo(x + 12, y - 14); c.lineTo(x, y + 14); c.fill(); } for (const [y, x0] of [[-44, 500], [-88, 540], [-132, 580]]) { Brush.boards(c, x0, y, 760 - x0, 44, '#a8743f', y | 0, { row: 15 }); c.fillStyle = 'rgba(255,240,200,0.4)'; c.fillRect(x0, y, 760 - x0, 3); }
    for (const x of [30, 450, 770]) Brush.tree(c, x, 4, 250, { leaf: P.leaf[1], trunk: '#6a5038' }, x, 'palm');
  }; },
  start(P) { return c => { // the treehouse they start from; 0, 0 = the trunk's middle at the platform
    Brush.boards(c, -170, 0, 300, 20, '#b5803f', 3, { row: 20 }); for (const x of [-150, 110]) { c.strokeStyle = '#6a4a2c'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, 18); c.lineTo(x * 0.2, 110); c.stroke(); } Brush.boards(c, -120, -104, 170, 104, '#a8743f', 6, { row: 17 }); c.fillStyle = '#3a2230'; rrOn(c, -30, -70, 44, 70, 20); c.fill(); c.fillStyle = '#ffe08a'; rrOn(c, -100, -74, 40, 36, 8); c.fill(); c.strokeStyle = '#6a4a2c'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(-80, -74); c.lineTo(-80, -38); c.stroke(); for (let q = 0; q < 3; q++) for (let i = 0; i < 12; i++) Brush.leaf(c, -150 + i * 20 + q * 5, -112 - q * 24 + Math.abs(i - 5.5) * -2, 54, 1.9 + (i - 6) * 0.06, P.leaf[q]); }; },
};
function vineRope(v, P, gx, gy, tail, wob) {
  // from the knot to the hand, then a loose tail
  const mx = (v.x + gx) / 2 - wob, my = (v.y + gy) / 2 + Math.abs(wob) * 0.2, path = () => { ctx.beginPath(); ctx.moveTo(v.x, v.y - 6); ctx.quadraticCurveTo(mx, my, gx, gy); if (tail) ctx.quadraticCurveTo(tail[0], tail[1], tail[2], tail[3]); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const w = v.gold ? 1.5 : 1;
  path(); ctx.strokeStyle = v.gold ? '#7a4a12' : P.vine[0]; ctx.lineWidth = 8.6 * w; ctx.stroke(); ctx.strokeStyle = v.gold ? '#ffc53d' : P.vine[1]; ctx.lineWidth = 5.4 * w; ctx.stroke(); ctx.strokeStyle = v.gold ? '#fff3b0' : P.vine[2]; ctx.lineWidth = 1.8 * w; ctx.setLineDash([9, 8]); ctx.stroke(); ctx.setLineDash([]);
  const L = Math.hypot(gx - v.x, gy - v.y), n = Math.floor(L / 30); for (let i = 1; i < n; i++) { const u = i / n, a = 1 - u, x = a * a * v.x + 2 * a * u * mx + u * u * gx, y = a * a * (v.y - 6) + 2 * a * u * my + u * u * gy, d = i & 1 ? 1 : -1; ctx.fillStyle = v.gold ? (i & 1 ? '#ffe27a' : '#e8a020') : P.leaf[1 + (i & 1)]; ctx.beginPath(); ctx.ellipse(x + d * 8, y + 2, 8, 4, d * 0.6, 0, 6.3); ctx.fill(); }
}
function vineDraw(M, st) {
  const K = st.look, C0 = st.C, t = G.clock, V = Cam.view(), see = (x, r) => x > V.x - r && x < V.x + V.w + r; if (!C0) return; JK.light(st, K.light);
  // the river, far down
  const ry = VINE.RY + 14, wg = ctx.createLinearGradient(0, ry - 8, 0, VINE.rows * T); wg.addColorStop(0, K.water[0]); wg.addColorStop(0.16, K.water[1]); wg.addColorStop(1, K.water[2]); ctx.fillStyle = wg; ctx.fillRect(V.x - 10, ry - 6, V.w + 20, VINE.rows * T - ry + 40); ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = Math.floor(V.x / 46); i < (V.x + V.w) / 46; i++) { const h = hash(i, 5), y = ry + 4 + (h % 70), l = 14 + (h >> 7) % 40; ctx.globalAlpha = 0.25 + 0.3 * Math.sin(t * 1.4 + i); rr(i * 46 + (t * (18 + y * 0.02) % 46), y, l, 2.4, 1.2); ctx.fill(); } ctx.globalAlpha = 1;
  // trees, boughs, crowns
  for (const q of C0.trees) {
    if (!see(q.x, 520)) continue; const tr = K.trunk; for (const v of [q.l, q.r]) if (v) { const y0 = v.y + 90, x0 = q.x + Math.sign(v.x - q.x) * 30, bx = v.x + Math.sign(v.x - q.x) * 44; for (const [w, c, o] of [[46, Brush.dark(tr, 0.5), 3], [38, tr, 0], [12, Brush.lite(tr, 0.22), -10]]) { ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0 + o); ctx.quadraticCurveTo((x0 + v.x) / 2, v.y + 20 + o, v.x, v.y - 12 + o * 0.6); ctx.lineWidth = w; ctx.stroke(); ctx.lineWidth = w * 0.6; ctx.beginPath(); ctx.moveTo(v.x, v.y - 12 + o * 0.6); ctx.lineTo(bx, v.y - 20 + o * 0.5); ctx.stroke(); } }
    blitSprite(M.sp('trunk' + q.v, 200, 1170, 100, 10, VART.trunk(K, q.v)), q.x, 0);
  }
  if (see(300, 400)) blitSprite(M.sp('start', 420, 340, 220, 210, VART.start(K)), 250, 690);
  for (const q of st.leafy) if (see(q.x, 290)) { ctx.save(); ctx.translate(q.x, q.y + Math.sin(t * 0.8 + q.x) * 3); ctx.scale(q.s, 1); blitSprite(M.sp('crown' + q.v, 540, 420, 270, 280, VART.crown(K, q.v)), 0, 0); ctx.restore(); }
  // high vines hang off their own little boughs
  for (const v of C0.V) if (see(v.x, 460)) { if (v.high) { ctx.strokeStyle = Brush.dark(K.trunk, 0.3); ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(v.x - 90, v.y - 60); ctx.quadraticCurveTo(v.x - 30, v.y - 20, v.x + 46, v.y - 14); ctx.stroke(); ctx.strokeStyle = K.trunk; ctx.lineWidth = 14; ctx.stroke(); } }
  // the far side
  const g = C0.goal; if (see(g.x + 380, 520)) { blitSprite(M.sp('goal', 880, 680, 60, 310, VART.goal(K)), g.x, g.y); for (let i = 0; i < 9; i++) { const r = i % 3, x = g.x + 540 + r * 40 + Math.floor(i / 3) * 62, y = g.y - 44 - r * 44 - (st.won ? Math.abs(Math.sin(t * 7 + i)) * 16 : 0); JK.monkey(x, y, 1.15, t + i, { flip: 1 }); } if (st.drumT > 0) { ctx.fillStyle = `rgba(255,240,170,${st.drumT * 0.7})`; ctx.beginPath(); ctx.ellipse(g.drum + 20, g.y - 96, 46 + (1 - st.drumT) * 80, 12 + (1 - st.drumT) * 24, 0, 0, 6.3); ctx.fill(); } Lumen.lamp(g.drum + 20, g.y - 120, 210, '#ffe08a', 0.4); }
  // bounce pads
  for (const b of C0.B) if (see(b.x, 90)) { const s = Math.sin(b.sq * 9) * b.sq * 0.3; ctx.save(); ctx.translate(b.x, b.y + 50 + (b.kind === 'hippo' ? Math.sin(t * 1.4 + b.id) * 2 : 0)); ctx.scale(1 + s * 0.6, 1 - s); if (b.kind === 'shroom') blitSprite(M.sp('shroom', 140, 140, 70, 56, VART.shroom), 0, -44); else blitSprite(M.sp('hippo', 190, 90, 92, 30, VART.hippo), 0, -46); ctx.restore(); ctx.fillStyle = K.water[1]; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.ellipse(b.x, ry + 16, 82, 9, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(b.x, ry + 12, 76 + Math.sin(t * 2) * 4, 7, 0, 0.2, 2.9); ctx.stroke(); }
  // free vines (one that broke is a stump, then grows back)
  for (const v of C0.V) { if (!see(v.x, 440)) continue; const rid = st.q.filter(q => q.v === v), P = st.tw.look === 'night' ? Object.assign({}, K) : K; if (v.cut > 0) { vineRope(v, P, v.x + 3, v.y + 34, null, 0); } else if (!rid.length) { const L = v.len * v.grow, gx = v.x + Math.sin(v.a) * L * 0.72, gy = v.y + Math.cos(v.a) * L * 0.72, ex = v.x + Math.sin(v.a - v.w * 0.05) * L, ey = v.y + Math.cos(v.a - v.w * 0.05) * L; vineRope(v, P, gx, gy, [(gx + ex) / 2 + v.w * 4, (gy + ey) / 2, ex, ey], v.w * 7); ctx.fillStyle = v.gold ? '#ffe27a' : K.leaf[2]; for (const d of [-0.7, 0, 0.7]) { ctx.beginPath(); ctx.ellipse(ex + d * 9, ey + 5, 4.4, 10, -d * 0.7, 0, 6.3); ctx.fill(); } } if (st.tw.look === 'night') { Lumen.lamp(v.x, v.y + v.len * 0.6, 120, '#c8ff9a', 0.5); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = t * (1 + i * 0.2) + i * 1.3 + v.sd; ctx.fillStyle = `rgba(220,255,140,${0.5 + 0.4 * Math.sin(t * 3 + i)})`; circle(v.x + Math.sin(v.a) * v.len * 0.6 + Math.cos(a) * 22, v.y + v.len * (0.35 + i * 0.13) + Math.sin(a * 1.3) * 12, 2.2); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; } if (v.gold) Lumen.lamp(v.x, v.y + 260, 200, '#ffd873', 0.6); }
  for (const n of C0.N) if (!n.off && see(n.x, 30)) { ctx.save(); ctx.translate(n.x, n.y + Math.sin(t * 3 + n.x) * 3); ctx.rotate(Math.sin(t * 2 + n.x) * 0.2); ctx.scale(1.35, 1.35); PICKUP_ART.banana ? PICKUP_ART.banana(ctx, t) : 0; ctx.restore(); }
  // monkeys hanging by their tails
  for (const m of C0.M) if (see(m.x, 90)) { const s = Math.sin(t * 1.7 + m.sd) * 0.14; ctx.save(); ctx.translate(m.x, m.y - 210); ctx.rotate(m.who >= 0 ? 0 : s); ctx.strokeStyle = K.vine[0]; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 150); ctx.stroke(); ctx.strokeStyle = K.vine[1]; ctx.lineWidth = 4; ctx.stroke(); ctx.translate(0, 168); ctx.rotate(m.who >= 0 ? m.t * 15 : 3.14); JK.monkey(0, 14, 2, t + m.sd, {}); ctx.restore(); if (m.who < 0) { ctx.strokeStyle = `rgba(255,226,120,${0.5 + 0.3 * Math.sin(t * 4)})`; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.lineDashOffset = -t * 20; circle(m.x, m.y, 46); ctx.stroke(); ctx.setLineDash([]); } }
  // the riders, the one in front last
  for (const q of st.q.slice().sort((a, b) => a.z - b.z)) vineRider(st, q, K, t);
  // gusts
  if (st.wind) { const d = Math.sign(st.wind), a = Math.min(1, Math.abs(st.wind) / 260); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const h = hash(i, 17), x = V.x + (((h % 2000) + t * d * 1500) % (V.w + 400) + V.w + 400) % (V.w + 400) - 200, y = V.y + (h >> 9) % Math.round(V.h); ctx.strokeStyle = `rgba(230,246,255,${0.4 * a})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - d * 60, y - 10, x - d * 130, y + 6); ctx.stroke(); if (i % 3 === 0) { ctx.fillStyle = K.leaf[2]; ctx.beginPath(); ctx.ellipse(x, y + 20, 7, 3.4, t * 6 + i, 0, 6.3); ctx.fill(); } } }
}
function vineRider(st, q, K, t) {
  const p = G.players[q.k], S = VINE.S, v = q.v, live = G.match.phase === 'live', you = !(cpuSolo() && cpuOn(q.k)); let rot = 0, pose = null, x = q.x, y = q.y, mood = null;
  const o = st.q[1 - q.k]; if (q.mode === 'swing' && o.mode === 'swing' && o.v === v && Math.abs(o.x - q.x) < 40 && (q.r < o.r || q.r === o.r && (q.k + st.n) % 2)) { x -= Math.sin(q.a) * 62; y -= Math.cos(q.a) * 62; }
  if (q.mode === 'swing') {
    const crack = st.tw.snap && !v.gold && v.i ? q.load / st.tw.snap : 0, j = crack > 0.45 ? Math.sin(t * 60) * 2 * crack : 0, lag = -q.w * 0.09, tl = Math.max(26, v.len - q.r + 20); vineRope(v, K, x + j, y, [x + Math.sin(q.a + lag) * tl * 0.5, y + Math.cos(q.a + lag) * tl * 0.5, x + Math.sin(q.a + lag * 2.4) * tl, y + Math.cos(q.a + lag * 2.4) * tl], q.w * 8); if (crack > 0.3) { ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = i * 1.7; ctx.beginPath(); ctx.moveTo(v.x, v.y + 12); ctx.lineTo(v.x + Math.cos(a) * 14 * crack, v.y + 12 + Math.sin(a) * 12 * crack); ctx.stroke(); } HUD.meter(x, y - 26, 46, 1 - crack, crack > 0.7 ? '#ff5f5f' : '#ffb347'); }
    rot = -q.a + q.w * 0.05; pose = 'hang'; mood = q.w > 2.6 ? 'happy' : crack > 0.6 ? 'scared' : null;
    // where letting go now would take them
    if (live && you && q.w > 0.3) { const dots = [], u = vineOff(q, q.gold), r = vineSim(st.C, { x: q.x, y: q.y, vx: u.vx, vy: u.vy, leaf: 0 }, v, {}, st.wind, 1.5, dots), good = r.what === 'vine' && r.v.x > v.x || r.what === 'goal' || r.what === 'monkey'; ctx.fillStyle = good ? '#ffe27a' : 'rgba(255,255,255,0.75)'; dots.forEach((d, i) => { if (i && i % 1 === 0) { ctx.globalAlpha = (good ? 0.95 : 0.45) * (1 - i / dots.length * 0.6); circle(d[0], d[1] + 12, good ? 4 : 3); ctx.fill(); } }); ctx.globalAlpha = 1; if (good && r.what === 'vine') { ctx.strokeStyle = `rgba(255,226,122,${0.6 + 0.3 * Math.sin(t * 12)})`; ctx.lineWidth = 3; circle(r.x, r.y, 16); ctx.stroke(); } }
    if (q.nope > 0) { ctx.save(); text('On the way up!', x, y - 34, 16, '#fff6e2', 'center'); ctx.restore(); }
  } else if (q.mode === 'fly') { rot = q.spin ? q.spin * Math.sign(q.vx) : clamp(q.vx / 1200, -0.5, 0.5) + clamp(q.vy / 1800, -0.3, 0.4); mood = Math.hypot(q.vx, q.vy) > 700 ? 'happy' : q.vy > 420 ? 'scared' : null; pose = q.gl ? 'hang' : q.vy < 0 ? 'cheer' : null; }
  else if (q.mode === 'monkey') { rot = q.spin; mood = 'wow'; } else if (q.mode === 'wet') mood = 'wow'; else if (q.mode === 'taxi') { pose = 'hang'; mood = 'happy'; } else { mood = 'happy'; pose = q.drum ? 'cheer' : null; }
  if (q.shine > 0 || q.gold) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y + 20, 4, x, y + 20, 46); g.addColorStop(0, 'rgba(255,214,90,0.55)'); g.addColorStop(1, 'rgba(255,214,90,0)'); ctx.fillStyle = g; circle(x, y + 20, 46); ctx.fill(); ctx.restore(); }
  if (q.mode === 'taxi') { ctx.save(); ctx.translate(x, y - 34); JK.parrot(0, 0, t, '#22242c', '#ffb12a', 3); ctx.restore(); }
  if (q.mode === 'wet' || q.toss && q.t < 0.25) blitSprite(artSprite('v17coco', 110, 80, 50, 34, VART.coco, 1.01), q.wx, VINE.RY + 22 - Math.min(1, q.t * 3) * 16);
  if (q.gl) { ctx.save(); ctx.translate(x, y - 6); ctx.rotate(clamp(q.vx / 1500, -0.3, 0.3)); ctx.fillStyle = K.leaf[0]; ctx.beginPath(); ctx.moveTo(-46, 6); ctx.quadraticCurveTo(0, -38, 46, 6); ctx.quadraticCurveTo(0, -10, -46, 6); ctx.fill(); ctx.fillStyle = K.leaf[2]; ctx.beginPath(); ctx.moveTo(-42, 3); ctx.quadraticCurveTo(0, -34, 42, 3); ctx.quadraticCurveTo(0, -16, -42, 3); ctx.fill(); ctx.strokeStyle = K.rim; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, 2); ctx.quadraticCurveTo(0, -22, 40, 2); ctx.stroke(); ctx.restore(); }
  if (st.tw.look === 'night') Lumen.lamp(x, y + 24, 170, '#ffe6b0', 0.8);
  // the body hangs under its hands
  const b = Object.assign({}, p, { alive: true, x: -11, y: -26, vx: q.mode === 'land' && !q.drum ? 200 : q.vx * 0.2, vy: q.vy * 0.3, face: q.vx < -60 && q.mode !== 'swing' ? -1 : 1, pose, mood, grounded: q.mode === 'land', tileGround: false, stun: 0, sx: 1 - q.sq * 0.14, sy: 1 + q.sq * 0.18 }); ctx.save(); if (q.mode === 'wet') { ctx.beginPath(); ctx.rect(x - 60, y - 200, 120, VINE.RY + 12 - y + 200); ctx.clip(); } ctx.translate(x, y + (q.spin ? 18 : 0)); ctx.rotate(rot); ctx.translate(0, q.spin ? 18 : 40); ctx.scale(S, S); drawPlayer(b); ctx.restore();
}
function vineHud(st) {
  if (!st.C || !st.q) return; const m = G.match, box = G.matchHudBox, big = hudBig(), y = (box ? box.y1 : 44) + (big ? 20 : 15), w = big ? 380 : 330, x0 = W / 2 - w / 2, C0 = st.C, a = C0.V[0].x, u = x => clamp((x - a) / (C0.goal.x + 40 - a), 0, 1);
  if (m.phase === 'live' || m.phase === 'end') { ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(x0 - 12, y - 7, w + 24, 14, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); for (const v of C0.main) { ctx.fillStyle = v.gold ? C.gold : 'rgba(255,255,255,0.6)'; circle(x0 + u(v.x) * w, y, v.gold ? 4 : 2.4); ctx.fill(); } text('⚑', x0 + w + 1, y - 3, 17, C.gold, 'center'); for (const q of st.q.slice().sort((p, q2) => p.x - q2.x)) { const x = x0 + u(q.x) * w; ctx.fillStyle = 'rgba(16,18,24,0.9)'; circle(x, y, 9.5); ctx.fill(); ctx.fillStyle = PCOL[q.k]; circle(x, y, 7.6); ctx.fill(); ctx.fillStyle = '#ffffff'; for (const d of [-2.6, 2.6]) { circle(x + d, y - 1, 2); ctx.fill(); } ctx.fillStyle = '#1c1420'; for (const d of [-2, 3.2]) { circle(x + d, y - 1, 1); ctx.fill(); } } }
  st.q.forEach((q, k) => { const X = k ? W - 118 : 18, Y = H - 30; if (m.phase !== 'live') return; ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(X - 6, Y - 13, 112, 26, 13); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(X + 12 + i * 20, Y); ctx.globalAlpha = q.gold || i < q.nana ? 1 : 0.25; const s = q.gold ? 1 + 0.12 * Math.sin(G.clock * 9 + i) : 0.9; ctx.scale(s, s); PICKUP_ART.banana(ctx, 0); ctx.restore(); } });
  // the first round teaches it
  if (m.phase === 'live' && st.n <= 2) st.q.forEach((q, k) => { const lets = st.stat.lets[k]; if (lets > 4 || q.mode !== 'swing') return; const at = [q.x, q.y - 14]; if (q.amp < 0.75 && lets < 2) HUD.prompt(k, q.w >= 0 ? 'right' : 'left', 'Swing', { at }); else if (q.w > 0.5 && q.a > 0.35) HUD.prompt(k, 'hop', 'Let go!', { at }); });
}
