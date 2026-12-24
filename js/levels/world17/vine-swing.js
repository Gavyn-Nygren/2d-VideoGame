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
  falls: { name: 'The Great Falls', sub: 'The long way down. Winner takes the match!', look: 'falls', long: 2 },
};
// the time of day of a round: its backdrop, and the colours every picture is painted in (js/levels/world17/vine-swing-art.js)
const VINE_LOOKS = {
  day: { scene: 'w17canopy', trunk: '#7d6448', leaf: '#6a8a3c', liana: '#8a7440', bloom: '#b8482f', shelf: '#c9925a', rock: '#a39a84', lamp: '#f7d98a', haze: '#dfe4c4', water: { deep: '#2f5a54', mid: '#4f857a', lite: '#8fb8a4', line: '#eef4dc' }, light: { dayCol: '#fff8dc', sun: [700, 110], sunCol: '#fff2b8', rays: 0.5, mist: 0.1, mistCol: '#dff6d0', shadowTint: '#143a3a', vignette: 0.24 } },
  dusk: { scene: 'w17canopyDusk', trunk: '#75543f', leaf: '#a3853a', liana: '#96713a', bloom: '#b4502f', shelf: '#d29a5c', rock: '#a88c74', lamp: '#ffe09a', haze: '#ecbf8c', water: { deep: '#56404e', mid: '#96695c', lite: '#dba47a', line: '#ffe7b8' }, light: { dayCol: '#ffe6cc', sun: [660, 250], sunCol: '#ffc88a', rays: 0.55, mist: 0.14, mistCol: '#ffb98a', shadowTint: '#3a1a4a', vignette: 0.28 } },
  bloom: { scene: 'w17canopyBloom', trunk: '#775c50', leaf: '#b9737a', liana: '#7f7a44', bloom: '#d9a23e', shelf: '#d3a878', rock: '#a89c92', lamp: '#f7d790', haze: '#ecdbcb', flowers: ['#f0cfca', '#fbeae0', '#d9a24a'], water: { deep: '#41626c', mid: '#6f959a', lite: '#b6c6c0', line: '#fff6ea' }, light: { dayCol: '#fffaf4', sun: [250, 96], sunCol: '#fff2e0', rays: 0.42, mist: 0.1, mistCol: '#ffe0ea', shadowTint: '#3a2a5a', vignette: 0.2 } },
  mist: { scene: 'w17canopyMist', trunk: '#655f50', leaf: '#58805a', liana: '#77743f', bloom: '#c08a3c', shelf: '#b7a184', rock: '#8f958a', lamp: '#f2d590', haze: '#cdd8c6', water: { deep: '#2b504e', mid: '#4f7d78', lite: '#93b3a6', line: '#edf4e2' }, light: { dayCol: '#eaf6ee', sun: [480, 120], sunCol: '#f6ffe8', rays: 0.6, mist: 0.24, mistCol: '#e2f4ea', shadowTint: '#0f3338', vignette: 0.3 } },
  night: { scene: 'w17canopyNight', trunk: '#59565e', leaf: '#426f62', liana: '#6f7a52', bloom: '#a4574c', shelf: '#8f98a0', rock: '#6f7a84', lamp: '#ffd27a', haze: '#628088', water: { deep: '#1d3448', mid: '#33566a', lite: '#6b919c', line: '#d9ecec' }, light: { day: 0.62, dayCol: '#b8d0ff', sun: [690, 104], sunCol: '#d8e8ff', rays: 0.22, mist: 0.16, mistCol: '#4a86a0', shadowTint: '#060f30', vignette: 0.42, bloom: 0.36 } },
  falls: { scene: 'w17gorge', trunk: '#786048', leaf: '#5f8a40', liana: '#8a7440', bloom: '#c0502f', shelf: '#c9925a', rock: '#9a9886', lamp: '#f7d98a', haze: '#dbe6da', water: { deep: '#2c5a66', mid: '#4d8a94', lite: '#9cc6c2', line: '#f4f9ee' }, light: { dayCol: '#fdfcf0', sun: [250, 90], sunCol: '#fff6d0', rays: 0.45, mist: 0.16, mistCol: '#e4fbff', shadowTint: '#12384a', vignette: 0.22 } },
};
for (const k in VINE_LOOKS) VINE_LOOKS[k].id = k;

(() => {
  const LV = LEVELS.find(l => l.name === 'Vine Swing');
  Object.assign(LV, {
    kind: 'versus', mode: 'vine', drawn: true, loadScene: 'w17canopy', ownStep: true, big: true, match: { bestOf: 5 }, music: 'canopy',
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
// Tree by tree: each is one of the six in VINE_TREES (vine-swing-art.js), which says where its two vines hang, and the
// free water between two trees changes from round to round. long: so many more trees
function vineCourse(tw, R) {
  const V = [], B = [], N = [], M = [], main = [], trees = [{ id: 'start', x: 170, y: 300 }], n = 7 + (tw.long || 0), turn = [0, 1, 2].map(() => Math.floor(R() * 2)), storm = tw === VINE_TWISTS.storm;
  const add = (x, y, len, o = {}) => { V.push(Object.assign({ i: V.length, x, y, len, a: 0, w: 0, cut: 0, high: false, sd: V.length * 3 + 1 }, o)); return V[V.length - 1]; };
  // main vine number k: under some gaps something to bounce on, over some a short vine up high with bananas on the way
  const hang = (x, y, gap, k, hi) => {
    main.push(add(x, y, k ? 235 + R() * 55 : 270)); if (k && k % 2 === 0) B.push({ x: x - gap * 0.45, y: VINE.RY - (k % 4 ? 60 : 26), w: 58, kind: k % 4 ? 'shroom' : 'hippo', sq: 0, id: k });
    if (hi) { add(x + 40, y - 150, 190, { high: true }); for (let i = 0; i < 4; i++) N.push({ x: x - 150 + i * 42, y: y + 20 - i * 24, off: 0 }); } else if (k && k % 3 === 0) for (let i = 0; i < 5; i++) { const u = i / 4; N.push({ x: x - gap * 0.72 + u * gap * 0.46, y: y + 236 - Math.sin(u * 3.14) * 74, off: 0 }); }
  };
  let x = 460, y = 330; for (let j = 0; j < n; j++) {
    const kind = (2 * j) % 3 === 2 ? 1 : (2 * j + 1) % 3 === 2 && j ? 2 : 0, id = ['ab', 'cd', 'ef'][kind][turn[kind]++ % 2], q = VINE_TREES[id], [lx, ly] = q.l, [rx, ry] = q.r, gap = j ? 385 + R() * 75 + (storm ? 30 : 0) : 0; x += gap;
    const ty = j ? clamp(y + (R() - 0.5) * 170 - ly, 270 - Math.min(ly, ry), 420 - Math.max(ly, ry)) : y - ly, tx = x - lx; trees.push({ id, x: tx, y: ty, v: j % 3 });
    if (tw === VINE_TWISTS.monkey && j) { const a = main[main.length - 1]; M.push({ x: (a.x + x) / 2, y: (a.y + ty + ly) / 2 + 130, a, b: { x, y: ty + ly }, who: -1, t: 0, sd: j }); }
    hang(x, ty + ly, gap, 2 * j, kind === 1); x = tx + rx; y = ty + ry; hang(x, y, rx - lx, 2 * j + 1, kind === 2);
  }
  x += 450; const gold = add(x, 235, 400, { gold: true }), G1 = VINE_TREES.gold; main.push(gold); trees.push({ id: 'gold', x: x - G1.r[0], y: 235 - G1.r[1], v: 1 });
  const gx = x + 900 + (tw.long ? 90 : 0), goal = { x: gx, y: 800, drum: gx + 210 }; for (let i = 0; i < 5; i++) { const u = i / 4; N.push({ x: x + 330 + u * 330, y: 430 - Math.sin(u * 3.14) * 90, off: 0 }); }
  return { V, B, N, M, main, gold, goal, trees, end: gx + 760 };
}

/* ---------- the rules of a swing and of a flight (pure: the computer and the dotted arc use them too) ---------- */
const vineRest = v => v.len * 0.84;
function vineSwing(q, v, inp, dt, tw, wind) {
  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), E = 0.5 * q.w * q.w * q.r * q.r + VINE.g * q.r * (1 - Math.cos(q.a)), top = 1 - E / (VINE.g * q.r);
  let acc = -(VINE.g / q.r) * Math.sin(q.a) - (0.1 + clamp((q.amp || 0) - 1.9, 0, 1) * 2.5) * q.w; if (dir) acc += Math.abs(q.w) < 0.12 || Math.sign(q.w) === dir ? dir * VINE.pump * clamp((top + 0.75) / 0.6, 0, 1) : dir * 2.2; if (wind) acc += wind / q.r * 0.5 * Math.cos(q.a);
  q.w += acc * dt; q.a += q.w * dt; if (Math.abs(q.a) > 2.5) { q.a = Math.sign(q.a) * 2.5; q.w *= -0.2; }
  const rest = vineRest(v); if (tw && tw.stretch) { q.rv += ((VINE.g * Math.cos(q.a) + q.w * q.w * q.r) * 0.9 - (q.r - rest * 0.82) * 62 - q.rv * 1.6) * dt; const was = q.r; q.r = clamp(q.r + q.rv * dt, 90, rest * 1.75); q.w *= Math.pow(was / q.r, 1.4); } else q.r += clamp(rest - q.r, -190 * dt, 150 * dt);
  q.x = v.x + Math.sin(q.a) * q.r; q.y = v.y + Math.cos(q.a) * q.r; if (q.y < 160 && q.w * q.a > 0) q.w *= 1 - Math.min(1, dt * (160 - q.y) / 3); /* (up in the leaves it goes no higher) */ q.amp = Math.acos(clamp(top, -1, 1)); return q;
}
function vineOff(q, gold) { // the velocity of letting go
  const s = q.w * q.r * (VINE.whip + clamp((q.amp - 1.2) * 0.16, 0, 0.14)) * (gold ? 1.28 : 1), rv = (q.rv || 0) * 0.85; return { vx: Math.cos(q.a) * s + Math.sin(q.a) * rv, vy: -Math.sin(q.a) * s + Math.cos(q.a) * rv - 60 };
}
function vineFly(b, inp, dt, wind) {
  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), gl = inp.act && b.leaf > 0 && !inp.down; b.vx += dir * 330 * dt * (Math.sign(b.vx) === dir ? clamp((620 - Math.abs(b.vx)) / 200, 0, 1) : 1.3) + (wind || 0) * dt; b.vy += VINE.G * dt * (inp.down ? 1.9 : gl && b.vy > -60 ? 0.5 : 1);
  if (gl) { b.leaf -= dt; if (b.vy > 130) b.vy += (130 - b.vy) * Math.min(1, dt * 9); } if (b.y < 240 && b.vy < 0) b.vy *= 1 - Math.min(1, dt * (240 - b.y) / 22); /* (the leaves overhead slow a high flight down) */ b.x += b.vx * dt; b.y += b.vy * dt; b.gl = gl && b.vy > -60; return b;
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
function vineNew(k, C, front) { const v = C.V[0]; return { k, mode: 'swing', v, last: null, a: -0.42, w: 0, r: vineRest(v), rv: 0, amp: 0.42, x: 0, y: 0, vx: 0, vy: 0, leaf: 1, nana: 0, gold: false, load: 0, t: 0, idx: 0, best: 0, z: front, spin: 0, pop: 0, cd: 0, trail: [], sq: 0, from: 0, up: 0 }; }
const vineBits = st => [st.look.leaf, hexOf(qMix(st.look.leaf, '#f0dc8c', 0.42)), hexOf(qMix(st.look.leaf, '#1f3340', 0.3))]; // the colours of leaves that come loose
function vineGrab(st, q, v) {
  const s = Math.sin(v.a), c = Math.cos(v.a), jump = v.x > q.from + 560 && !q.toss; q.r = clamp((q.x - v.x) * s + (q.y - 6 - v.y) * c, 90, v.len); q.a = v.a; q.w = (q.vx * c - q.vy * s) / q.r * 0.8; { const m = v.gold ? 1.1 : Math.sqrt(2 * VINE.g * (1 - Math.cos(1.45)) / q.r); q.w = clamp(q.w, -m, m); } q.rv = clamp(q.vx * s + q.vy * c, -320, 320) * 0.5; q.v = v; q.mode = 'swing'; q.load = 0; q.t = 0; q.leaf = 1; q.toss = null; q.sq = 1; v.a = 0; v.w = 0;
  if (q.w < 0.8 && q.w > -0.8) q.w = 0.8; Sfx.play('vineGrab', vineP(q.k)); FX.leaves(q.x, q.y - 40, 5, vineBits(st)); if (jump && st.live) { st.stat.skips[q.k]++; Sfx.play('vineSkip', vineP(q.k)); FX.word('SKIP!', q.x, q.y - 60, '#ffd447', 28); FX.ring(q.x, q.y, 60, '#fff0a0', 5, 0.35); }
}
function vineLet(st, q, o = {}) {
  const v = q.v, g = q.gold, u = vineOff(q, g); q.from = q.x; q.vx = u.vx; q.vy = u.vy; q.mode = 'fly'; q.t = 0; q.last = v; q.v = null; q.skipT = 0.45; q.leaf = 1; v.a = q.a; v.w = q.w * 0.5; if (o.quiet) return;
  const sp = Math.hypot(q.vx, q.vy); st.stat.lets[q.k]++; Sfx.play('vineLet', vineP(q.k)); if (g) { q.gold = false; q.nana = 0; Sfx.play('vineCrack', 1); hitStop(0.04); fxShake(0.14); FX.word('GOLD WHIP!', q.x, q.y - 60, '#ffd447', 26); FX.ring(q.x, q.y, 90, '#ffd447', 7, 0.4); q.shine = 0.8; } else if (sp > 860) { Sfx.play('vineCrack', vineP(q.k)); FX.ring(q.x, q.y, 50, '#ffffff', 5, 0.3); FX.sparks(q.x, q.y, 7); } rumble(q.k, 0.2, 0.4, 90);
}
function vineSplash(st, x, k) { st.sp = st.sp.filter(q => st.t - q.t < 0.8); st.sp.push({ x, t: st.t, k }); for (let i = 0; i < 16 * k; i++) { const a = -1.57 + (Math.random() - 0.5) * 1.5, s = 140 + Math.random() * 300; fxAdd({ kind: 'drop', x: x + (Math.random() - 0.5) * 30, y: VINE.RY + 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.4, col: st.look.water.line, size: 2 + Math.random() * 2.4, grav: 1100 }); } }
function vineWet(st, q) { q.mode = 'wet'; q.t = 0; q.wx = q.x; st.stat.wet[q.k]++; Sfx.play('vineSplash'); vineSplash(st, q.x, 1.5); fxShake(0.1); }
// two on one vine, close together: 1 for the upper one, -1 for the lower one, 0 if they don't share. The upper one is
// drawn q.up px further up (it climbs there and slides back down)
function vineShare(st, q) { const o = st.q[1 - q.k]; if (q.mode !== 'swing' || o.mode !== 'swing' || o.v !== q.v || Math.hypot(o.x - q.x, o.y - q.y) > 72) return 0; return q.r < o.r || q.r === o.r && (q.k + st.n) % 2 ? 1 : -1; }
const VINE_UP = 62;
// the vine a little behind the leader
const vineBehind = (C, q) => C.main.filter(v => v.x < q.x - 330 && v.cut <= 0).pop() || C.V[0];
function vineTick(st, dt, live) {
  const C = st.C, tw = st.tw, ps = G.players; st.live = live; st.t += dt;
  // the wind: a gust every four seconds, mostly from behind
  let wind = 0; if (tw.wind) { const u = st.t % 4.4, n = Math.floor(st.t / 4.4), d = n % 3 === 2 ? -0.7 : 1; wind = u > 1.6 && u < 3.8 ? d * 330 * Math.sin((u - 1.6) / 2.2 * 3.14) : 0; if (u > 1.5 && u - dt <= 1.5 && live) Sfx.play('vineGust'); } st.wind = wind;
  for (const v of C.V) { if (v.cut > 0) { v.cut -= dt; if (v.cut <= 0) { v.a = 0; v.w = 0; v.grow = 0; } } v.grow = Math.min(1, (v.grow === undefined ? 1 : v.grow) + dt * 3); v.w += (-(VINE.g / v.len) * Math.sin(v.a - 0.035 * Math.sin(st.t * 1.1 + v.sd)) - v.w * 1.1 + wind / v.len * 0.3) * dt; v.a += v.w * dt; }
  for (const b of C.B) b.sq = Math.max(0, b.sq - dt * 2.6);
  for (const m of C.M) m.t += dt;
  for (const q of st.q) q.up += (Math.max(0, vineShare(st, q)) * VINE_UP - q.up) * Math.min(1, dt * 11);
  const lead = Math.max(...st.q.map(q => q.x));
  st.q.forEach((q, k) => {
    const p = ps[k], inp = live ? p.input : { left: false, right: false, down: false, act: false }, hop = live && p.pendingJump; p.pendingJump = false; p.pendingAct = false; q.t += dt; q.sq = Math.max(0, q.sq - dt * 4); q.shine = Math.max(0, (q.shine || 0) - dt); q.cd = Math.max(0, q.cd - dt);
    if (q.mode === 'swing') {
      const was = q.w; vineSwing(q, q.v, inp, dt, tw, wind); if (Math.sign(was) !== Math.sign(q.w) && Math.abs(q.a) > 0.6 && live) Sfx.play('vinePump', vineP(k)); q.vx = Math.cos(q.a) * q.w * q.r; q.vy = -Math.sin(q.a) * q.w * q.r;
      if (hop) { if (q.w > 0.25 || (q.w > -0.25 && q.a > 0.3)) vineLet(st, q); else { Sfx.play('vineNope', vineP(k)); q.nope = 0.9; } }
      else if (tw.snap && !q.v.gold && q.v.i && live) { const L0 = q.load; q.load += dt; if (L0 < tw.snap * 0.45 && q.load >= tw.snap * 0.45) Sfx.play('vineCreak'); if (q.load > tw.snap) { const v = q.v; for (const r of st.q) if (r.mode === 'swing' && r.v === v) { r.gold = false; vineLet(st, r, { quiet: 1 }); r.vx *= 0.75; r.vy = Math.min(r.vy, 0) * 0.5; } v.cut = 1.4; /* (with everybody on it) */ Sfx.play('vineSnap'); FX.word('SNAP!', v.x, v.y + 60, '#ff8a5c', 28); FX.shards(v.x, v.y + 14, 9, ['#8a5a34', '#c98a4e', '#e8c080'], 260); FX.leaves(v.x, v.y + 60, 10, vineBits(st)); } }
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
      q.y = VINE.RY + 26 - Math.sin(Math.min(1, q.t / 0.75) * 3.14) * -26; if (q.t > 0.72) { const past = q.x + 40, v = (C.V.find(v => !v.high && v.x > past && v.cut <= 0.8) || C.gold), T1 = clamp((v.x - q.x) / 420, 0.8, 1.25), tx = v.x, ty = v.y + v.len * 0.8; q.y = VINE.RY - 20; q.toss = { v: past > C.gold.x ? C.gold : v, T: T1 }; const V2 = q.toss.v, X = V2.x, Y = V2.y + V2.len * 0.8, T2 = past > C.gold.x ? 1.35 : T1; q.toss.T = T2; q.vx = (X - q.x) / T2; q.vy = (Y - q.y - 0.5 * VINE.G * T2 * T2) / T2; q.mode = 'fly'; q.t = 0; q.last = null; q.skipT = 0; q.from = q.x; Sfx.play('vineBoing', 0.8); vineSplash(st, q.x, 1.1); FX.word('Hup!', q.x, VINE.RY - 70, '#bff0ff', 22); }
    } else if (q.mode === 'monkey') { const m = q.m, u = Math.min(1, q.t / 0.5); m.f = u < 0.55 ? -Math.sin(u / 0.55 * 1.57) * 1.1 : -1.1 + 2.1 * Math.pow((u - 0.55) / 0.45, 2); const e = Math.min(1, q.t / 0.12); q.x += (m.x + Math.sin(m.f) * 144 - q.x) * e; q.y += (m.y - 88 + Math.cos(m.f) * 144 - q.y) * e; if (q.t > 0.5) { m.f = 0; m.who = -1; m.t = 0; q.mode = 'fly'; q.t = 0; q.vx = 760; q.vy = -520; q.from = q.x; q.last = null; q.skipT = 0; q.leaf = 1; Sfx.play('vineMonkey'); Sfx.play('vineCrack', 0.8); FX.word('Special delivery!', q.x, q.y - 60, '#ffd447', 22); FX.ring(q.x, q.y, 60, '#ffd447', 6, 0.35); } }
    else if (q.mode === 'taxi') { // the toucan heads for the race as it is now, not as it was when it took off
      const v = vineBehind(C, st.q[1 - k]), u = Math.min(1, q.t / 1.05), e = u * (1.6 - 0.6 * u * u), n = Math.min(1, dt * 6); q.tx1 += (v.x - 90 - q.tx1) * n; q.ty1 += (v.y + v.len * 0.66 - q.ty1) * n; q.x = q.tx0 + (q.tx1 - q.tx0) * e; q.y = q.ty0 + (q.ty1 - q.ty0) * e - Math.sin(u * 3.14) * 150;
      if (u >= 1 && Math.abs(v.x - 90 - q.tx1) < 50) { q.mode = 'fly'; q.t = 0; q.vx = 360; q.vy = -60; q.last = null; q.skipT = 0; q.from = q.x; }
    }
    else if (q.mode === 'land') { q.vx = q.vx > 260 ? q.vx * (1 - dt * 3) : 260; if (q.x < C.goal.drum - 44) q.x += q.vx * dt; else if (!q.drum) { q.drum = 1; st.drumT = 1; Sfx.play('vineDrum'); fxShake(0.35); FX.ring(C.goal.drum, C.goal.y - 50, 150, '#ffd447', 9, 0.6); for (let i = 0; i < 24; i++) fxAdd({ kind: 'leaf', x: C.goal.drum + (Math.random() - 0.5) * 500, y: C.goal.y - 330 - Math.random() * 80, vx: (Math.random() - 0.5) * 80, vy: 30, life: 2.4, col: ['#ffd447', '#7fd45a', '#ff8a6b'][i % 3], size: 7, grav: 60, vr: 3 }); } }
    // bananas: five make a gold whip
    if (q.mode === 'fly' || q.mode === 'swing') for (const n of C.N) if (!n.off && Math.hypot(n.x - q.x, n.y - q.y - 14) < 38) { n.off = 1; st.stat.nana[k]++; Sfx.play('vineNana', 1 + q.nana * 0.12); FX.glint && FX.glint(n.x, n.y); fxAdd({ kind: 'star', x: n.x, y: n.y, vx: 0, vy: -60, life: 0.4, col: '#ffd447', size: 9, grav: 0 }); if (!q.gold && ++q.nana >= 5) { q.gold = true; Sfx.play('vineSkip', 1.2); FX.word('Gold whip ready!', q.x, q.y - 64, '#ffd447', 22); } }
    if (q.mode === 'fly') st.fly[k] = Math.max(st.fly[k], q.x - q.from); q.best = Math.max(q.best, q.x); if (q.mode === 'fly' && Math.hypot(q.vx, q.vy) > 560) { q.trail.push([q.x, q.y + 16]); if (q.trail.length > 16) q.trail.shift(); } else if (q.trail.length) q.trail.splice(0, 2);
    // far behind: a toucan brings you up to the race
    if (live && lead - q.x > (q.mode === 'wet' ? 1350 : 1200) && q.mode !== 'taxi' && q.mode !== 'monkey') { if (q.mode === 'wet') vineSplash(st, q.x, 1); const v = vineBehind(C, st.q[1 - k]); if (q.mode === 'swing') { q.v.a = q.a; } q.v = null; q.toss = null; q.mode = 'taxi'; q.t = 0; q.tx0 = q.x; q.ty0 = q.y; q.tx1 = v.x - 90; q.ty1 = v.y + v.len * 0.66; Sfx.play('vineToucan'); st.stat.taxi[k]++; }
    q.nope = Math.max(0, (q.nope || 0) - dt); p.x = q.x - 11; p.y = q.y; p.vx = q.vx; p.vy = q.vy;
  });
  // two bodies, one sky (but who lets go of a shared vine doesn't bump into the one who stays on it)
  const [a, b] = st.q, d = Math.hypot(a.x - b.x, a.y - b.y), just = (q, o) => q.mode === 'fly' && q.t < 0.5 && q.last && (o.v === q.last || o.mode === 'fly' && o.last === q.last); if (live && a.mode === 'fly' && b.mode === 'fly' && d < 46 && !a.toss && !b.toss) { const s = a.y - a.up < b.y - b.up || a.y - a.up === b.y - b.up && a.z > b.z ? 1 : -1; a.y -= s * 80 * dt; b.y += s * 80 * dt; }
  if (live && d < 34 && !just(a, b) && !just(b, a) && !a.cd && !b.cd && (a.mode === 'fly' || b.mode === 'fly') && ['fly', 'swing'].includes(a.mode) && ['fly', 'swing'].includes(b.mode) && !a.toss && !b.toss) {
    const dv = Math.hypot(a.vx - b.vx, a.vy - b.vy); if (dv > 170) { a.cd = b.cd = 0.9; Sfx.play('vineBonk'); FX.hit((a.x + b.x) / 2, (a.y + b.y) / 2 + 14, { k: 0.7 }); FX.word('BONK!', (a.x + b.x) / 2, a.y - 50, '#ffffff', 24); st.stat.bonk[a.vx > b.vx ? 0 : 1]++; const A = [a.vx, a.vy], Bv = [b.vx, b.vy]; for (const [q, u] of [[a, Bv], [b, A]]) { if (q.mode === 'fly') { q.vx = u[0] * 0.8 + 60; q.vy = Math.min(u[1], 0) - 160; } else q.w = clamp(q.w + (u[0] - q.vx) / q.r * 0.8, -4, 5); } }
  }
  st.drumT = Math.max(0, (st.drumT || 0) - dt); vineCam(st);
}
function vineCam(st, snap) {
  // where both will be in a moment (the camera needs that moment to get there)
  const C = st.C, at = st.q.map(q => { const u = snap || !['fly', 'swing', 'taxi', 'land'].includes(q.mode) ? 0 : 0.18; return { x: q.x + (q.vx || 0) * u, y: Math.min(VINE.RY + 26, q.y + (q.mode === 'fly' ? q.vy * u : 0)) }; }), [a, b] = at;
  const near = st.won && !st.live ? 900 : 1e9, x1 = Math.max(a.x, b.x), x0 = Math.max(Math.min(a.x, b.x), x1 - near), last = x1 > C.gold.x - 260, X1 = Math.max(x1 + 390, last ? Math.min(C.goal.x + 250, x1 + 1150) : 0), X0 = x0 - 250, w = clamp(Math.max(X1 - X0, (Math.abs(a.y - b.y) + 260) / 0.5625), 1000, 1800), h = w * 0.5625, cy = clamp((a.y + b.y) / 2, 280, 860), y = clamp(Math.min(cy - h * 0.5, Math.max(0, Math.min(a.y, b.y) - 90)), 0, VINE.rows * T - h);
  Cam.show(clamp((X0 + X1) / 2 - w / 2, 60, VINE.cols * T - w), y, w, h, 0.4); if (snap) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); return; }
  // whatever the two do, neither of them leaves the picture. (Only the last leap, from the gold vine to the drum, can be wider than
  // the widest picture: then it stays with the one who leaps, so that nobody lands out of
  // sight, and closes in on the drum)
  const [p, q] = st.q, r = Math.max(p.x, q.x) + 110, l = Math.max(Math.min(p.x, q.x) - 60, r - Math.min(W / 0.5, near + 170)), t = Math.max(0, Math.min(p.y, q.y) - 105), d = Math.max(p.y + (p.mode === 'wet' ? 36 : 60), q.y + (q.mode === 'wet' ? 36 : 60)); Cam._z = Math.min(Cam._z, Math.max(0.5, Math.min(W / (r - l), H / (d - t)))); const vw = W / Cam._z / 2, vh = H / Cam._z / 2; Cam.cx = clamp(Cam.cx, Math.min(r - vw, l + vw), Math.max(r - vw, l + vw)); Cam.cy = d - vh > t + vh ? t + vh : clamp(Cam.cy, d - vh, t + vh); // (one up in the leaves, one in the river: rather the river's edge than a hero behind the score)
}

MODES.vine = {
  rand: Math.random,
  setup(st, L) {
    for (const row of L.grid) row.fill('.'); const mix = ['creaky', 'monkey', 'storm', 'bungee']; for (let i = 3; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; } st.order = ['plain', ...mix.slice(0, 3), 'falls'];
    const z = () => [0, 0]; st.stat = { skips: z(), nana: z(), wet: z(), boing: z(), lets: z(), mail: z(), taxi: z(), bonk: z() }; st.fly = [0, 0];
  },
  resetRound(n, info) {
    const st = G.mst; st.twist = this.testTwist || st.order[Math.min(n, 5) - 1]; st.tw = VINE_TWISTS[st.twist]; st.look = VINE_LOOKS[st.tw.look]; G.level.def.scenes = [st.look.scene, VINE_LOOKS[VINE_TWISTS[st.order[Math.min(n, 4)]].look].scene]; st.C = vineCourse(st.tw, () => this.rand()); st.q = [0, 1].map(k => vineNew(k, st.C, (n + k) % 2)); st.q[+!(n % 2)].up = VINE_UP; st.t = 0; st.won = 0; st.drumT = 0; st.wind = 0; st.n = n; st.sp = [];
    for (const q of st.q) { q.x = q.v.x + Math.sin(q.a) * q.r; q.y = q.v.y + Math.cos(q.a) * q.r; } for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); C.scene = st.look.scene; C.motes = st.tw.look === 'night' ? '' : 'pollen'; vineCam(st, true);
  },
  roundLines() { const w = G.mst.tw; return w ? [w.name, w.sub] : null; },
  go() { const st = G.mst; st.t0 = st.t; for (const q of st.q) q.w = 0.4; },
  step(dt) { vineTick(G.mst, dt, true); },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.q) return; for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; } if (m.phase === 'end' || m.phase === 'over') return vineTick(st, dt, false);
    st.t += dt; for (const v of st.C.V) v.a = 0.035 * Math.sin(st.t * 1.1 + v.sd); for (const q of st.q) { q.a = -0.42 + Math.sin(st.t * 1.6 + q.k) * 0.03; q.x = q.v.x + Math.sin(q.a) * q.r; q.y = q.v.y + Math.cos(q.a) * q.r; G.players[q.k].x = q.x - 11; G.players[q.k].y = q.y; } vineCam(st);
  },
  stats() {
    const st = G.mst, s = st.stat, m = v => Math.round(v / 30) + ' m'; const out = [{ label: 'Longest flight', values: st.fly.map(m) }, { label: 'Vines skipped', values: s.skips.slice() }, { label: 'Bananas', values: s.nana.slice() }, { label: 'Splashes', values: s.wet.slice() }]; const w = Math.abs(st.fly[0] - st.fly[1]) < 30 ? -1 : st.fly[0] > st.fly[1] ? 0 : 1; if (w >= 0) out.push('Longest flight of the match: ' + NAMES[w] + ', ' + m(st.fly[w]) + '!'); return out;
  },
  test: { VINE, swing: vineSwing, off: vineOff, fly: vineFly, touch: vineTouch, sim: vineSim, course: vineCourse },

  // ---------- pictures (js/levels/world17/vine-swing-art.js)
  backdrop() { if (artPlain()) return false; const st = G.mst; if (!st.look) return false; JK.treetops(() => JK.scene(st.look.scene, VINE.rows * T - 120)); return true; },
  draw() { if (Quill.scouting) vineScout(); Quill.bare(() => vineDraw(G.mst)); },
  drawTop() { const st = G.mst; if (st.look) JK.treetops(() => JK.near(st.look.scene, VINE.rows * T - 120)); },
  hud() { vineHud(G.mst); },
};

/* ---------- the race at a glance ---------- */
function vineHud(st) {
  if (!st.C || !st.q) return; const m = G.match, box = G.matchHudBox, big = hudBig(), y = (box ? box.y1 : 44) + (big ? 20 : 15), w = big ? 380 : 330, x0 = W / 2 - w / 2, C0 = st.C, a = C0.V[0].x, u = x => clamp((x - a) / (C0.goal.x + 40 - a), 0, 1);
  if (m.phase === 'live' || m.phase === 'end') { ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(x0 - 12, y - 7, w + 24, 14, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); for (const v of C0.main) { ctx.fillStyle = v.gold ? C.gold : 'rgba(255,255,255,0.6)'; circle(x0 + u(v.x) * w, y, v.gold ? 4 : 2.4); ctx.fill(); } text('⚑', x0 + w + 1, y - 3, 17, C.gold, 'center'); for (const q of st.q.slice().sort((p, q2) => p.x - q2.x)) { const x = x0 + u(q.x) * w; ctx.fillStyle = 'rgba(16,18,24,0.9)'; circle(x, y, 9.5); ctx.fill(); ctx.fillStyle = PCOL[q.k]; circle(x, y, 7.6); ctx.fill(); ctx.fillStyle = '#ffffff'; for (const d of [-2.6, 2.6]) { circle(x + d, y - 1, 2); ctx.fill(); } ctx.fillStyle = '#1c1420'; for (const d of [-2, 3.2]) { circle(x + d, y - 1, 1); ctx.fill(); } } }
  st.q.forEach((q, k) => { const X = k ? W - 118 : 18, Y = H - 30; if (m.phase !== 'live') return; ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(X - 6, Y - 13, 112, 26, 13); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(X + 12 + i * 20, Y); ctx.globalAlpha = q.gold || i < q.nana ? 1 : 0.25; const s = q.gold ? 1 + 0.12 * Math.sin(G.clock * 9 + i) : 0.9; ctx.scale(s, s); PICKUP_ART.banana(ctx, 0); ctx.restore(); } });
  // the first round teaches it
  if (m.phase === 'live' && st.t - (st.t0 || 0) > 0.8) st.q.forEach((q, k) => { const lets = st.stat.lets[k], idle = q.t > 4; if (q.mode !== 'swing' || (lets > 4 || st.n > 2) && !idle) return; const s = vineShare(st, q), at = s > 0 ? [q.x - Math.sin(q.a) * q.up, q.y - 14 - q.up] : s < 0 ? [q.x - 110, q.y + 62] : [q.x, q.y - 14]; // (two on one vine: over the upper one, beside the lower one)
    if (q.amp < 0.75 && (lets < 2 || idle)) HUD.prompt(k, q.w >= 0 ? 'right' : 'left', 'Swing', { at }); else if (q.w > 0.5 && q.a > 0.35) HUD.prompt(k, 'hop', 'Let go!', { at }); });
}
