/* Pip & Bo - 12-1 Curling (rebuilt Dec 2026, team): one giant stone, one frozen river, all the way down the mountain.
   Both skate freely round the stone. A broom held on the ice in front of it (action) makes it slide faster and pulls it
   to where you sweep: straight ahead keeps it straight, off to a side curls it that way. Arms get tired, so take turns.
   Penguins on the ice hop aboard as it slides past; snowmen are pins with a penguin inside. Rocks, icicles and holes
   shake some off. Village, snowy woods, the works where curling stones are made (clockwork ones run loose), thin ice that
   breaks up behind, a crystal cave, then both jump on for the frozen falls and one huge leap over the valley to the feast
   on the other side, where it has to stop in the rings.
   The start needs both to push. Own step on js/levels/world11/games-kit.js. The river runs to the right: x along it, y
   across it (seen at a slant, so distances across count 1.55 times). Brain: js/cpu/levels/world12/curling.js */
'use strict';

const CU = { Y: 1050, R: 46, sq: 1.55, end: 23100, parts: [
  { x: 0, title: 'The Push-Off', sub: 'Both grab the stone and run' }, { x: 1000, title: '', sub: '' }, { x: 4300, title: 'Snowy Woods', sub: 'Sweep the snow away' }, { x: 8700, title: 'The Stone Works', sub: 'Clockwork stones on the loose. Shove them!' },
  { x: 11900, title: 'Thin Ice', sub: 'It breaks behind you. Sweep!' }, { x: 15300, title: 'Crystal Cave', sub: 'Mind the shadows' }, { x: 18600, title: 'The Frozen Falls', sub: 'Hop on and lean together' }, { x: 21400, title: 'The Big House', sub: 'Stop it on the button' } ] };
const cuPart = x => { let i = 0; while (i + 1 < CU.parts.length && x >= CU.parts[i + 1].x) i++; return i; };
const cuMid = x => { const f = clamp((x - 700) / 1500, 0, 1) * clamp((21300 - x) / 900, 0, 1); return CU.Y + f * (86 * Math.sin(x / 1250) + 44 * Math.sin(x / 560 + 1)); };
const cuHalf = x => { const mix = (a, b, x0, w) => a + (b - a) * clamp((x - x0) / w, 0, 1); let h = 138 + 18 * Math.sin(x / 820); h = mix(h, 118, 15100, 500); h = mix(h, 150, 18400, 500); return mix(h, 205, 21100, 700); };
const cuDist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * CU.sq);
(() => {
  const LV = LEVELS.find(l => l.name === 'Curling'); for (const k of ['rooms', 'jobs', 'jobOf', 'jobSwap']) delete LV[k];
  Object.assign(LV, {
    big: true, noTiles: true, cam: { zoom: 1.2, min: 0.6, leash: false }, map: GAMES.field(840, 70), recordName: 'Curling 2', ownHUD: false, act: { label: 'sweep' },
    theme: { look: { day: 0.92, dayCol: '#dfe2ff', rays: 0.12, mist: 0.12, bloom: 0.36, vignette: 0.34 } },
    tip: 'Sweep the ice in front of the giant stone. It speeds up and turns to where you sweep!', howTo: ['Penguins hop aboard. Bring as many as you can to the rings.', 'Sweeping tires your arms: take turns, or steer together.'],
    legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> skate <kbd>F</kbd> hold to sweep', bo: '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> skate <kbd>/</kbd> hold to sweep' },
  });
})();
Object.assign(Sfx.extra, {
  cuSweep() { this.noise(0.09, { f: 2400, to: 3800, vol: 0.028 }); }, cuPeng(p) { const k = Math.pow(2, Math.min(12, p || 0) / 12); this.tone(700 * k, 0.07, 'square', 0.03, 980 * k); this.tone(1050 * k, 0.12, 'triangle', 0.05, null, 0.06); },
  cuHit(k) { this.tone(150, 0.16, 'square', 0.07 * (k || 1), 70); this.noise(0.18, { f: 900, to: 200, vol: 0.13 * (k || 1) }); }, cuPin() { this.tone(520, 0.08, 'triangle', 0.07, 300); this.noise(0.14, { f: 2600, to: 700, vol: 0.1 }); },
  cuSplash() { this.noise(0.8, { f: 1300, to: 200, vol: 0.15 }); this.tone(80, 0.35, 'sine', 0.1, 40); }, cuCrack() { this.noise(0.12, { f: 5200, to: 900, vol: 0.1 }); this.tone(1400, 0.05, 'square', 0.02, 300); this.noise(0.2, { f: 700, to: 120, vol: 0.08 }); },
  cuStrike() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.05, null, i * 0.06)); }, cuRobot() { this.tone(180, 0.09, 'square', 0.04, 240); this.tone(140, 0.12, 'square', 0.04, 110, 0.1); }, cuIce() { this.tone(2100, 0.22, 'sine', 0.04, 900); this.noise(0.25, { f: 4800, to: 1500, vol: 0.09 }); },
});

const cuBuild = () => {
  const it = [], R = Brush.rng(77), at = (x, u) => cuMid(x) + u * (cuHalf(x) - 34), add = o => it.push(o), pen = (x, u) => add({ k: 'pen', x, y: at(x, u), col: R.int(0, 5) }), rock = (x, u, s = 1) => add({ k: 'rock', x, y: at(x, u), r: 30 * s, art: R.int(0, 2) }), hole = (x, u, r) => add({ k: 'hole', x, y: at(x, u), r }), ice = (x, u) => add({ k: 'ice', x, y: at(x, u), t: -1 }), bot = (x, u) => add({ k: 'bot', x, y: at(x, u), vx: 0, vy: 0, dz: 0 }), star = (x, u) => add({ k: 'star', x, y: at(x, u) }), ball = (x, o) => add({ k: 'ball', x, y: at(x, -1), o });
  const pins = (x, u, rows) => { const id = x; for (let r = 0; r < rows; r++) for (let i = 0; i <= r; i++) { const px = x + r * 46; add({ k: 'pin', x: px, y: at(x, u) + (i - r / 2) * 36, set: id, n: rows * (rows + 1) / 2, hat: R.int(0, 3) }); } };
  const snow = (x, u, rx, ry) => { const c = [], X = 9, Y = 5; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = (i + 0.5) / X * 2 - 1, b = (j + 0.5) / Y * 2 - 1; if (a * a + b * b < 1.08) c.push({ x: x + a * rx + (j & 1 ? 20 : -8) + R(-9, 9), y: at(x, u) + b * ry + R(-7, 7), s: R(0.8, 1.2), k: 1 }); } add({ k: 'snow', x: x - rx - 30, x1: x + rx + 30, y: at(x, u), c }); };
  const trail = (x, us, gap = 150) => us.forEach((u, i) => pen(x + i * gap, u));
  // the village
  trail(1500, [0, 0.35, 0.6]); rock(2020, 0.1); trail(2250, [-0.6, -0.5, -0.1]); pins(2850, 0.25, 3); rock(3200, -0.65); star(3280, 0.7); trail(3400, [-0.1, -0.5, -0.6]); rock(3950, 0.35, 1.2); pen(4000, -0.5);
  // the woods
  snow(4700, 0, 190, 90); pen(4980, 0.4); snow(5250, -0.45, 150, 70); trail(5150, [0.6, 0.55]); rock(5560, 0.5); pen(5620, -0.3); snow(5900, 0.1, 230, 96); trail(5850, [0.1, -0.2]); rock(6250, -0.6, 1.15); pins(6450, 0.1, 4); star(6600, -0.75); snow(6950, 0.3, 160, 80); pen(7150, -0.35);
  // the slope above the woods lets its snowballs go
  ball(7450, 0.2); pen(7500, -0.5); ball(7750, 1.4); trail(7700, [0.3, 0.5]); ball(8050, 2.3); rock(8120, -0.6); pen(8180, 0.1); ball(8330, 0.7); ball(8420, 2.0); star(8450, 0.6); pins(8560, -0.1, 3);
  // the robots
  bot(9150, 0.3); trail(9100, [-0.4, -0.55]); bot(9550, -0.2); bot(9700, 0.5); pen(9850, 0); pins(10100, -0.2, 3); bot(10450, 0.1); trail(10500, [0.65, 0.6]); bot(10750, -0.5); bot(10820, 0.2); pen(11000, -0.1); rock(11200, 0.6); bot(11350, -0.1); pins(11550, 0.1, 4);
  // thin ice
  hole(12400, 0.55, 58); pen(12400, -0.45); hole(12780, -0.45, 62); trail(12750, [0.45, 0.5]); hole(13200, 0.1, 60); pen(13250, -0.72); hole(13580, 0.6, 58); hole(13650, -0.62, 50); pen(13640, 0); hole(14050, -0.15, 66); trail(14020, [0.68, 0.6]); hole(14450, 0.5, 60); pen(14520, -0.4); hole(14820, -0.5, 60); pen(14880, 0.4);
  // the cave
  ice(15750, -0.2); trail(15650, [0.5, 0.3]); ice(16000, 0.4); rock(16250, -0.55); ice(16300, 0.1); pen(16380, 0.6); ice(16550, -0.4); ice(16660, 0.4); trail(16700, [0, -0.3]); rock(17020, 0.45, 1.1); ice(17100, -0.3); pins(17300, -0.05, 4);
  rock(16950, -0.4); ice(17100, 0.4); trail(17150, [0.1, 0.4, 0.55]); ice(17350, -0.1); ice(17480, -0.55); rock(17750, 0.2, 1.1); trail(17700, [-0.5, -0.6]); ice(17950, 0.1); star(17900, 0.7);
  // the falls
  trail(19150, [0.3, 0.55], 170); rock(19550, -0.3, 1.2); trail(19600, [0.5, 0.1, -0.4], 180); rock(20100, 0.35, 1.2); trail(20180, [-0.6, -0.3], 170); rock(20480, -0.65); rock(20580, 0.6, 1.1); trail(20600, [0, 0], 170);
  return it.sort((a, b) => a.x - b.x);
};
// a snowball that comes down its slide on the far bank and rolls across the river, again and again: where it is at time T (null
// between two of them, when the next one is rolled together up there)
const cuBall = (q, T) => { const c = 3.3, u = ((T + q.o) % c + c) % c, n = Math.floor((T + q.o) / c); if (u > 2.1 || (q.pop && Math.floor((q.pop + q.o) / c) === n)) return null; const m = cuMid(q.x), h = cuHalf(q.x); return { y: m - h - 88 + u / 2.1 * (h * 2 + 118), u: u / 2.1 }; };
const CU_JUMP = 20950, CU_LAND = 21850, CU_HOUSE = 22720;

MODES.curling = {
  medals: { bronze: 'Reach the rings', goals: [{ key: 'peng', gold: 80, silver: 56, more: true, word: 'penguin' }] },
  medalValues() { return { peng: G.mst.n }; },
  stats() { const st = G.mst; return [{ label: 'Penguins home', value: String(st.n) }, { label: 'Strikes', value: String(st.strikes) }, { label: 'Stop', value: st.stop || '–' }, { label: 'Swept', values: st.h.map(h => Math.round(h.sw) + ' s') }]; },
  setup(st) {
    GAMES.hide(); Object.assign(st, { T: 0, t: 0, ph: 'push', part: -1, items: cuBuild(), n: 0, strikes: 0, set: {}, stop: '', trail: [], decal: [], fly: [], crack: -1, safe: 700, hold: 0, end: 0, party: 0, pushK: 0 });
    st.s = { x: 520, y: cuMid(520), vx: 0, vy: 0, z: 0, vz: 0, rot: 0, wob: 0, gone: 0 }; st.h = [0, 1].map(id => ({ id, x: 440, y: st.s.y + (id ? 34 : -34), vx: 0, vy: 0, face: 1, sweep: 0, arm: 1, tired: 0, down: 0, z: 0, ph: 0, sw: 0, on: false, lean: 0 })); this.cam(st, Infinity);
  },
  bonkStone(st, lose, word, x, y) { const s = st.s; s.wob = 0.6; let n = Math.min(st.n, lose); for (let i = 0; i < n; i++) this.off(st); FX.hit(x, y - 10, { k: 0.9, col: '#ffffff' }); FX.word(word, x, y - 74, '#ffffff', 26); Sfx.play('cuHit'); fxShake(0.35); rumble(0, 0.3, 0.6, 180); rumble(1, 0.3, 0.6, 180); },
  // a penguin is shaken off: it slides ahead on its belly and can be picked up again
  off(st) { if (st.n <= 0) return; st.n--; const s = st.s; st.items.push({ k: 'pen', x: s.x, y: s.y, vx: 210 + Math.random() * 200, vy: (Math.random() - 0.5) * 240, slide: 1.1, cool: 0.8, col: (Math.random() * 6) | 0 }); },
  aboard(st, x, y, col) { st.fly.push({ x, y, t: 0, i: st.n, col }); st.n++; st.run = st.T - (st.lastP || 0) < 1.6 ? (st.run || 0) + 1 : 0; st.lastP = st.T; Sfx.play('cuPeng', st.run); FX.word('+1', x, y - 34, '#ffe08a', 20); },

  step(dt) {
    const st = G.mst, s = st.s; st.T += dt; st.t += dt; const k = s.air ? 6 : cuPart(s.x); if (k !== st.part) { st.part = k; const q = CU.parts[k]; if (q.title) HUD.chapter(q.title, q.sub); if (k >= 2) st.safe = CU.parts[k].x + 60; if (k === 4) { st.crack = s.x - 620; Sfx.play('cuCrack'); } if (k === 5) st.crack = -1; }
    this[st.ph](st, dt); if (G.mode !== 'play') return;
    for (const q of st.items) if (q.slide > 0) { q.slide -= dt; q.cool -= dt; q.x += q.vx * dt; q.y = clamp(q.y + q.vy * dt, cuMid(q.x) - cuHalf(q.x) + 20, cuMid(q.x) + cuHalf(q.x) - 20); q.vx *= Math.exp(-dt * 0.8); q.vy *= Math.exp(-dt * 2); } else if (q.cool > 0) q.cool -= dt;
    const l = st.trail[st.trail.length - 1]; if (!s.gone && (!l || s.x - l[0] > 13)) { st.trail.push([s.x, s.y, s.z]); if (st.trail.length > 60) st.trail.shift(); } for (const f of st.fly) f.t += dt; st.fly = st.fly.filter(f => f.t < 0.5); for (const d of st.decal) d.t += dt; st.decal = st.decal.filter(d => d.t < 5); s.wob = Math.max(0, s.wob - dt);
    st.h.forEach((h, i) => { const p = G.players[i]; p.pendingJump = p.pendingAct = false; p.vx = p.vy = 0; p.grounded = true; p.face = h.face; GAMES.at(i, h.x, h.y - h.z); }); this.cam(st, 4.5);
  },
  // both behind the stone, both holding: it only moves with four hands on it
  push(st, dt) {
    const s = st.s, on = st.h.map((h, i) => G.players[i].input.act || G.players[i].input.right); st.pushing = on; const both = on[0] && on[1]; st.pushK = approach(st.pushK, both ? 1 : 0, dt * (both ? 0.55 : 1.5)); s.vx = approach(s.vx, both ? 330 * st.pushK + 30 : 0, dt * (both ? 200 : 260)); s.x += s.vx * dt; s.y = cuMid(s.x); s.rot += s.vx * dt * 0.001;
    st.h.forEach((h, i) => { h.x = s.x - 70; h.y = s.y + (i ? 30 : -30); h.vx = s.vx; h.ph += s.vx * dt * 0.04; h.push = on[i]; }); if (on[0] !== on[1] && st.T % 0.5 < dt) FX.word('Heave!', st.h[on[0] ? 0 : 1].x, s.y - 60, PCOL[on[0] ? 0 : 1], 18);
    if (s.x > 1000) { st.ph = 'slide'; s.vx = 330; st.h.forEach((h, i) => { h.push = false; h.vx = 380; }); FX.word('Let go!', s.x, s.y - 90, '#ffe08a', 30); Sfx.play('whoosh'); FX.ring(s.x, s.y, 110, '#ffffff', 6, 0.4); }
  },

  slide(st, dt) {
    const s = st.s, k = st.part, last = k === 7; let pull = 0, sweep = 0;
    st.h.forEach((h, i) => {
      this.skate(st, h, G.players[i], dt); if (!h.sweep) return; const dx = h.x + 26 - s.x, dy = h.y - s.y; if (dx > 10 && dx < 230 && Math.abs(dy) < 120) { sweep++; pull += clamp(dy / 44, -1, 1); }
    }); st.sweep = sweep;
    const base = last ? 0 : 112, drag = last ? 0.36 : 0.5; s.vx += ((base - s.vx) * drag + sweep * (last ? 80 : 58)) * dt; s.vy += pull * 330 * dt; s.vy *= Math.exp(-dt * 1.5); s.vy = clamp(s.vy, -210, 210); if (last && s.vx < 14) s.vx = Math.max(0, s.vx - 22 * dt);
    s.x += s.vx * dt; s.y += s.vy * dt; s.rot += (s.vx * 0.0016 + s.vy * 0.004) * dt; if (sweep && st.T % 0.04 < dt) st.decal.push({ x: s.x, y: s.y, t: 0 });
    // the snowy banks
    const m = cuMid(s.x), hw = cuHalf(s.x) - 32; if (Math.abs(s.y - m) > hw) { const d = Math.sign(s.y - m); if (s.vy * d > 40) { s.wob = 0.3; FX.smoke(s.x, s.y + d * 26, 10, 'rgba(255,255,255,0.85)', 11); Sfx.play('cuHit', 0.5); s.vx *= 0.86; } s.y = m + d * hw; s.vy = -d * Math.max(50, Math.abs(s.vy) * 0.55); }
    this.things(st, dt); this.chase(st, dt);
    if (k === 6 && s.x > 18860) { st.ph = 'ride'; st.t = 0; HUD.say('Hold on! Lean up and down together', 2.4); Sfx.play('whoosh'); st.h.forEach(h => { h.sweep = 0; h.from = [h.x, h.y]; h.hop = 0; }); return; }
    if (last) this.finish(st, dt);
  },
  skate(st, h, p, dt) {
    const s = st.s, i = p.input; h.down = Math.max(0, h.down - dt); h.z = Math.max(0, h.z); if (h.on) { h.on -= dt; h.x = s.x; h.y = s.y + 1; h.z = 44 + Math.abs(Math.sin(h.on * 9)) * 10; h.vx = s.vx; if (h.on <= 0) { h.on = false; h.z = 0; h.x = s.x + 70; h.vx = s.vx + 170; h.vy = h.id ? 180 : -180; } return; }
    const want = i.act && !h.down && h.tired <= 0; h.sweep = want ? 1 : 0; h.tired = Math.max(0, h.tired - dt); h.arm = clamp(h.arm + (want ? -dt / 3.6 : dt / 1.5), 0, 1); if (h.arm <= 0 && h.tired <= 0) { h.tired = 1.1; FX.word('Phew!', h.x, h.y - 54, '#ffffff', 18); } if (want) { h.sw += dt; h.ph += dt * 26; if (Math.random() < dt * 22) { FX.smoke(h.x + 30, h.y + 3, 1, 'rgba(235,248,255,0.75)', 6); if (st.T % 0.1 < dt) Sfx.play('cuSweep'); } }
    const ax = h.down ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0), ay = h.down ? 0 : (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0), top = want ? 0.86 : 1; h.vx += (ax * 1150 * top - (h.vx - s.vx * 0.8 * (ax ? 0.6 : 1)) * 2.7) * dt; h.vy += (ay * 900 * top - h.vy * 3.6) * dt; h.x += h.vx * dt; h.y += h.vy * dt; if (ax || Math.abs(h.vx) > 90) h.face = want ? 1 : ax || 1; if (!want) h.ph += Math.hypot(h.vx, h.vy) * dt * 0.03;
    const x0 = s.x - 300, x1 = s.x + 520; if (h.x < x0) { h.x = x0; h.vx = Math.max(h.vx, s.vx); } if (h.x > x1) { h.x = x1; h.vx = Math.min(h.vx, s.vx); } const m = cuMid(h.x), hw = cuHalf(h.x) - 12; if (Math.abs(h.y - m) > hw) { h.y = m + Math.sign(h.y - m) * hw; h.vy *= -0.3; }
    // the stone catches somebody: up they go, a short ride on top. From behind, a shove helps it along
    if (!s.gone && s.z < 4) { const dx = h.x - s.x, dy = (h.y - s.y) * CU.sq, d = Math.hypot(dx, dy); if (d < CU.R + 14) { h.slow = dx > 16 && s.vx > h.vx + 26 ? (h.slow || 0) + dt : 0; if (h.slow && (ax || ay || want) && h.slow < 1.1) { /* whoever keeps going gets shoved along in front of it */ h.vx += (s.vx + 40 - h.vx) * Math.min(1, dt * 12); h.x += (CU.R + 14 - d) * 0.5; } else if (h.slow) { h.slow = 0; h.on = 0.8; h.sweep = 0; FX.word('Whoa!', h.x, h.y - 60, PCOL[h.id], 22); Sfx.play('cuPeng', 5); } else { const n = Math.max(1, d), push = CU.R + 14 - d; h.x += dx / n * push; h.y += dy / n * push / CU.sq; if (dx < 0 && ax > 0) { s.vx += 130 * dt; h.push = true; } } } else { h.push = false; h.slow = 0; } }
  },
  things(st, dt) {
    const s = st.s, near = (q, r) => cuDist(s.x, s.y, q.x, q.y) < r;
    for (let n = 0; n < st.items.length; n++) {
      const q = st.items[n]; if (q.dead || q.x < s.x - 700) continue; if (q.x > s.x + 900 && !q.slide) continue;
      if (q.k === 'pen') { if (!(q.cool > 0) && near(q, CU.R + 36)) { q.dead = true; this.aboard(st, q.x, q.y, q.col); } }
      else if (q.k === 'pin') { if (near(q, CU.R + 16)) this.pin(st, q, s.vx, s.vy); }
      else if (q.k === 'rock') { if (near(q, CU.R + q.r * 0.8) && !(q.cd > st.T)) { q.cd = st.T + 0.7; const d = s.y < q.y ? -1 : 1; s.vx *= 0.45; s.vy = d * 230; s.y += d * 6; this.bonkStone(st, 2, 'Bonk!', q.x, q.y); } }
      else if (q.k === 'hole') { if (cuDist(s.x, s.y, q.x, q.y) < q.r * 0.92 && !s.gone) { this.sink(st, q.x, q.y); return; } }
      else if (q.k === 'bot') this.robot(st, q, dt);
      else if (q.k === 'ice') { if (q.t < 0 && q.x - s.x < 430) q.t = 0; if (q.t >= 0 && q.t < 9) { const was = q.t; q.t += dt; if (was < 1.25 && q.t >= 1.25) { Sfx.play('cuIce'); FX.shards(q.x, q.y - 8, 16, ['#dff6ff', '#8fd8ff', '#ffffff'], 300); FX.ring(q.x, q.y, 80, '#dff6ff', 5, 0.35); if (near(q, CU.R + 30)) { s.vx *= 0.6; this.bonkStone(st, 2, 'Crash!', q.x, q.y); } for (const h of st.h) if (!h.on && cuDist(h.x, h.y, q.x, q.y) < 46) this.floor(st, h); } } }
      else if (q.k === 'ball') { const b = cuBall(q, st.T); if (!b) { q.cd = 0; if (q.on && !(q.pop > st.T - 2.2)) FX.smoke(q.x, cuMid(q.x) + cuHalf(q.x) + 16, 14, 'rgba(255,255,255,0.9)', 13); q.on = false; continue; } q.on = true; if (!(q.cd > 0) && cuDist(s.x, s.y, q.x, b.y) < CU.R + 30) { q.cd = 1; s.vy = 200; s.vx *= 0.7; this.bonkStone(st, 2, 'Whump!', q.x, b.y); FX.smoke(q.x, b.y - 10, 22, 'rgba(255,255,255,0.95)', 15); q.pop = st.T; } for (const h of st.h) if (!h.on && !h.down && !(q.cd > 0) && cuDist(h.x, h.y, q.x, b.y) < 40) { this.floor(st, h); h.vy = 190; } }
      else if (q.k === 'star') { for (const h of st.h) if (!q.dead && cuDist(h.x, h.y, q.x, q.y) < 40) { q.dead = true; h.arm = 1; h.tired = 0; FX.glint(q.x, q.y - 16); FX.word('Fresh arms!', q.x, q.y - 40, PCOL[h.id], 20); Sfx.play('coin'); } }
      else if (q.k === 'snow') {
        for (const c of q.c) if (c.k) { for (const h of st.h) if (h.sweep && cuDist(h.x + 32, h.y, c.x, c.y) < 56) { c.k = 0; FX.smoke(c.x, c.y - 6, 3, 'rgba(255,255,255,0.9)', 9); } if (c.k && cuDist(s.x + 20, s.y, c.x, c.y) < CU.R) { c.k = 0; s.vx *= 0.93; FX.smoke(c.x, c.y - 8, 2, 'rgba(255,255,255,0.9)', 11); if (st.T % 0.1 < dt) Sfx.play('cuSweep'); } }
      }
      for (const h of st.h) if (!h.on && !h.down) { if ((q.k === 'rock' || (q.k === 'pin' && !q.dead)) && cuDist(h.x, h.y, q.x, q.y) < (q.r || 16) + 10) { const a = Math.atan2(h.y - q.y, h.x - q.x); if (q.k === 'pin' && Math.hypot(h.vx - 0, h.vy) > 230) this.pin(st, q, h.vx, h.vy); else { h.vx = Math.cos(a) * 190; h.vy = Math.sin(a) * 160; } } else if (q.k === 'hole' && cuDist(h.x, h.y, q.x, q.y) < q.r * 0.8) { FX.splash(h.x, h.y, 2, '#c9f2ff'); FX.word('Brrr!', h.x, h.y - 50, '#bfeaff', 24); Sfx.play('splash'); h.x = q.x + q.r + 40; h.vx = s.vx + 100; h.down = 0.7; } }
    }
    if (st.items.length > 260) st.items = st.items.filter(q => !q.dead && q.x > s.x - 900);
  },
  pin(st, q, vx, vy) {
    q.dead = true; const a = st.set[q.set] = (st.set[q.set] || 0) + 1; FX.shards(q.x, q.y - 18, 12, ['#ffffff', '#dfeaff', '#ff8a3a'], 280); FX.smoke(q.x, q.y - 14, 6, 'rgba(255,255,255,0.95)', 12); Sfx.play('cuPin'); st.fly.push({ hat: q.hat, x: q.x, y: q.y - 34, t: 0, vx: vx * 0.7, vy: vy }); st.items.push({ k: 'pen', x: q.x, y: q.y, vx: Math.max(60, vx * 0.75), vy: vy * 0.5 + (Math.random() - 0.5) * 160, slide: 0.5, cool: 0.18, col: q.hat });
    if (a === q.n) { st.strikes++; FX.word('STRIKE!', q.x, q.y - 90, '#ffe08a', 40); FX.ring(q.x, q.y, 170, '#ffe9a8', 9, 0.5); Sfx.play('cuStrike'); Lumen.flash('#ffe9a8', 0.2); Cam.punch(0.05); st.party = 1; for (let i = 0; i < 24; i++) confetti(q.x, q.y - 40); }
  },
  floor(st, h) { h.down = 0.8; h.sweep = 0; h.vx *= 0.4; FX.word('Ouch!', h.x, h.y - 50, '#fff', 20); FX.hit(h.x, h.y - 12, { k: 0.6, col: PCOL[h.id] }); Sfx.play('cuHit', 0.6); rumble(h.id, 0.4, 0.6, 180); },
  robot(st, q, dt) {
    const s = st.s; q.dz = Math.max(0, q.dz - dt); q.hit = Math.max(0, (q.hit || 0) - dt); if (q.x - s.x > 560 || q.x < s.x - 200) return; if (!q.up) { q.up = true; Sfx.play('cuRobot'); }
    if (!q.dz) { const ty = s.y + s.vy * 0.3, ax = s.x + 150 - q.x; q.vx += (s.vx * 0.55 + clamp(ax, -120, 60) - q.vx) * 1.6 * dt; q.vy += (clamp((ty - q.y) * 2.4, -120, 120) - q.vy) * 3 * dt; } else { q.vx *= Math.exp(-dt * 1.2); q.vy *= Math.exp(-dt * 1.2); }
    q.x += q.vx * dt; q.y += q.vy * dt; const m = cuMid(q.x), hw = cuHalf(q.x) - 22; if (Math.abs(q.y - m) > hw) { const d = Math.sign(q.y - m); q.y = m + d * hw; if (q.dz > 0 && Math.abs(q.vy) > 90) { q.dead = true; FX.boom(q.x, q.y - 12, 0.5); FX.shards(q.x, q.y - 14, 14, ['#c8d0e4', '#e2574c', '#ffd447'], 300); FX.word('Scrap!', q.x, q.y - 50, '#ffe08a', 24); Sfx.play('cuStrike'); st.items.push({ k: 'pen', x: q.x, y: q.y, vx: 120, vy: -d * 100, slide: 0.6, cool: 0.2, col: 3 }); return; } q.vy *= -0.5; }
    if (!q.hit && cuDist(s.x, s.y, q.x, q.y) < CU.R + 27) { q.hit = 0.6; const d = s.y < q.y ? -1 : 1; if (s.vx > 235 || q.dz > 0) { q.dz = 1.6; q.vx = s.vx * 1.15; q.vy = -d * 250; s.vx *= 0.92; FX.hit(q.x, q.y - 12, { k: 0.8, col: '#ffd76a' }); FX.word('Clonk!', q.x, q.y - 54, '#ffe08a', 24); Sfx.play('cuPin'); } else { s.vx *= 0.62; s.vy = d * 170; q.vx = 170; q.vy = -d * 60; this.bonkStone(st, 1, 'Grr!', q.x, q.y); Sfx.play('cuRobot'); } }
    for (const h of st.h) if (!h.on && !h.down && !q.hit && cuDist(h.x, h.y, q.x, q.y) < 44) { q.hit = 0.5; q.dz = 1.8; const a = Math.atan2((q.y - h.y) * 1.2, q.x - h.x), v = Math.max(250, Math.hypot(h.vx, h.vy)); q.vx = Math.cos(a) * v * 0.8 + s.vx * 0.4; q.vy = Math.sin(a) * v * 1.1; h.vx -= Math.cos(a) * 130; h.vy -= Math.sin(a) * 110; FX.hit(q.x, q.y - 12, { k: 0.6, col: PCOL[h.id] }); FX.word('Shove!', q.x, q.y - 50, PCOL[h.id], 20); Sfx.play('cuHit', 0.7); rumble(h.id, 0.3, 0.4, 120); }
  },
  sink(st, x, y) { const s = st.s; s.gone = 1.25; s.gx = x; s.gy = y; s.vx = s.vy = 0; FX.splash(x, y, 5, '#c9f2ff'); FX.ring(x, y, 130, '#c9f2ff', 7, 0.5); FX.word('SPLOOSH!', x, y - 70, '#ffffff', 36); Sfx.play('cuSplash'); fxShake(0.6); let n = Math.min(3, st.n); for (let i = 0; i < n; i++) this.off(st); st.ph = 'under'; },
  // a walrus heaves it out again, a little further on
  under(st, dt) { const s = st.s; s.gone -= dt; st.h.forEach((h, i) => this.skate(st, h, G.players[i], dt)); if (s.gone <= 0) { s.gone = 0; let X = s.gx + 130; for (const q of st.items) if (q.k === 'hole' && Math.abs(q.x - X) < q.r + 60) X = Math.max(X, q.x + q.r + 60); s.x = X; s.y = cuMid(X); s.vx = 210; s.vy = 0; s.z = 1; s.vz = 260; st.ph = 'slide'; FX.splash(s.gx, s.gy, 4, '#c9f2ff'); Sfx.play('cuSplash'); st.crack = st.crack > 0 ? X - 640 : -1; for (const h of st.h) if (h.x < X - 200) h.x = X - 120; } },
  chase(st, dt) {
    const s = st.s; if (s.z > 0 || s.vz) { s.vz -= 900 * dt; s.z = Math.max(0, s.z + s.vz * dt); if (s.z <= 0) { s.vz = 0; s.wob = 0.4; FX.smoke(s.x, s.y + 10, 12, 'rgba(255,255,255,0.9)', 12); Sfx.play('cuHit', 0.8); fxShake(0.2); } }
    if (st.crack < 0) return; const gap = s.x - st.crack; st.crack += clamp(gap * 0.5, 150, 262) * dt; if (st.T % 0.22 < dt) { Sfx.play('cuCrack'); FX.shards(st.crack, cuMid(st.crack) + (Math.random() - 0.5) * 180, 5, ['#eaf8ff', '#a8dcff'], 220); fxShake(0.08); }
    for (const h of st.h) if (h.x < st.crack + 6 && !h.on) { h.x = st.crack + 14; h.vx = 420; if (!h.down) { FX.splash(h.x, h.y, 1, '#c9f2ff'); h.z = 0; } } for (const q of st.items) if (q.k === 'pen' && !q.dead && !(q.slide > 0) && q.x < st.crack - 4 && q.x > st.crack - 120) { q.dead = true; FX.splash(q.x, q.y, 1, '#c9f2ff'); }   // (it dives: ice breaking is no trouble to a penguin)
    if (gap < 20) { this.sink(st, s.x, s.y); }
  },

  // down the frozen falls: both on top, both lean
  ride(st, dt) {
    const s = st.s; let lean = 0; st.h.forEach((h, i) => { const q = G.players[i].input; h.hop = Math.min(1, (h.hop || 0) + dt * 2.6); h.want = (q.down ? 1 : 0) - (q.up || q.jump ? 1 : 0); h.lean += (h.want - h.lean) * Math.min(1, dt * 9); lean += h.lean; h.sweep = 0; h.arm = 1; const px = s.x + (i ? 20 : -20), py = s.y; if (h.hop < 1) { h.x = h.from[0] + s.vx * 0 + (px - h.from[0]) * h.hop; h.y = h.from[1] + (py - h.from[1]) * h.hop; h.z = 48 * h.hop + Math.sin(h.hop * 3.14) * 60; } else { h.x = px; h.y = py; h.z = 48 + s.z; } h.on = false; });
    if (!s.air) {
      s.vx = Math.min(560, s.vx + 190 * dt); s.vy += lean * 470 * dt; s.vy *= Math.exp(-dt * 1.7); const m = cuMid(s.x), hw = cuHalf(s.x) - 30; if (Math.abs(s.y - m) > hw) { const d = Math.sign(s.y - m); s.y = m + d * hw; if (s.vy * d > 60) { FX.smoke(s.x, s.y + d * 20, 14, 'rgba(255,255,255,0.9)', 13); Sfx.play('cuHit', 0.5); fxShake(0.2); s.wob = 0.3; } s.vy *= -0.55; } if (Math.random() < dt * 40) FX.smoke(s.x - 40, s.y + 8, 1, 'rgba(240,250,255,0.8)', 10); this.things(st, dt);
      if (s.x > CU_JUMP) { s.air = true; s.t0 = st.T; s.y0 = s.y; s.x0 = s.x; Sfx.play('whoosh'); FX.word('WHEEEE!', s.x, s.y - 130, '#ffe08a', 44); Cam.punch(0.06); st.party = 1; if (!G.manual) G.slow = 0.62; }
    } else {
      s.vx = 500; const u = (s.x - s.x0) / (CU_LAND - s.x0); s.z = Math.max(0, 4 * 330 * u * (1 - u)); s.y += (cuMid(CU_LAND) - s.y) * Math.min(1, dt * 1.4); s.rot += dt * 2.2; if (u > 0.6) G.slow = 1; if (st.T % 0.05 < dt) FX.sparks(s.x - 40, s.y - s.z, 2, ['#8fffd8', '#ffd76a', '#ff9ae0'][(Math.random() * 3) | 0], 3.14, 0.6, 200);
      if (u >= 1) { G.slow = 1; s.air = false; s.z = 0; s.vx = 200; s.vy = 0; st.ph = 'slide'; FX.boom(s.x, s.y, 0.4); FX.smoke(s.x, s.y, 26, 'rgba(255,255,255,0.95)', 18); fxShake(0.8); Sfx.play('cuHit', 1.3); s.wob = 0.8; st.h.forEach((h, i) => { h.z = 0; h.hop = 0; h.x = s.x + 60; h.y = s.y + (i ? 60 : -60); h.vx = 420; h.vy = i ? 140 : -140; }); return; }
    }
    s.x += s.vx * dt; if (!s.air) s.y += s.vy * dt;
  },
  // the last draw: let it stop in the rings
  finish(st, dt) {
    const s = st.s; if (st.end) return; if (s.x > CU_HOUSE + 330) s.vx *= Math.exp(-dt * 3); if (s.vx > 5) return; s.vx = s.vy = 0; const d = cuDist(s.x, s.y, CU_HOUSE, CU.Y), r = d < 34 ? 0 : d < 92 ? 1 : d < 160 ? 2 : d < 232 ? 3 : 4, w = ['ON THE BUTTON!', 'In the red!', 'In the white!', 'In the blue!', 'Just outside!'][r], b = [8, 5, 3, 2, 0][r]; st.stop = ['On the button', 'Red ring', 'White ring', 'Blue ring', 'Outside'][r]; st.end = 0.001; st.ph = 'party'; st.t = 0; FX.word(w, s.x, s.y - 120, '#ffe08a', 44); Sfx.play('cuStrike'); if (r < 4) { Lumen.flash('#ffe9a8', 0.3); FX.ring(s.x, s.y, 220, '#ffe9a8', 10, 0.6); } for (let i = 0; i < b; i++) { const a = i * 0.785 + 0.4; st.items.push({ k: 'pen', x: s.x + Math.cos(a) * 230, y: s.y + Math.sin(a) * 104, vx: -Math.cos(a) * 260, vy: -Math.sin(a) * 150, slide: 1.4, cool: 0.45 + i * 0.1, col: i % 6 }); }
  },
  party(st, dt) { const s = st.s; this.things(st, dt); st.end += dt; st.party = 1; st.side = st.side || (st.h[0].x < st.h[1].x ? [-1, 1] : [1, -1]); st.h.forEach((h, i) => { /* one on each side of the stone, round the front of it if need be */ const d = st.side[i], x = s.x + d * 110, over = (h.x - s.x) * d < 70; h.sweep = 0; h.x += clamp((x - h.x) * 3, -260, 260) * dt; h.y += clamp((s.y + (over ? 92 : 26) - h.y) * (over ? 7 : 3), -300, 300) * dt; h.vx = h.vy = 0; h.face = -d; h.ph += dt * 6; }); if (st.end % 0.25 < dt) confetti(s.x - 200 + Math.random() * 400, s.y - 240); if (st.end > 3.6) levelClear(); },

  cam(st, k) { const s = st.s, ride = st.ph === 'ride', last = st.part === 7; let z = ride ? (s.air ? 0.82 : 0.94) : last ? 0.88 : 1.06, x = s.x + (ride ? 240 : st.ph === 'push' ? 170 : last ? 130 : 205), y = cuMid(s.x + 120) - (ride && s.air ? 70 + s.z * 0.5 : 88); if (s.gone) x = s.gx + 205; if (last) y = CU.Y - 106; if (st.ph === 'party') { x = s.x; y = s.y - 96; z = 1.1; } GAMES.look(x, y, z, k); },
};

// ===== the look =====
// Drawn by hand: the river and its banks in curling-land.js (CUL), what stands and slides there in curling-art.js (CUD), the far
// country in winter-land.js. The hour goes from a golden afternoon in the village to the night of the feast
const CU_AIR = [
  { sky: [[0, '#56708f'], [0.1, '#a79fa4'], [0.2, '#e6b48e'], [0.32, '#f3d3a0'], [1, '#f0dcb8']], o: { sun: [742, 112, 24, '#ffe0a0'], seed: 5 }, below: '#bcaeb4', look: { day: 1, dayCol: '#fff0de', sun: [700, 90], sunCol: '#ffd9a0', rays: 0.14 } },
  { sky: [[0, '#40567a'], [0.1, '#8f8a9c'], [0.21, '#d59c84'], [0.33, '#efc494'], [1, '#e8cfae']], o: { sun: [742, 112, 24, '#ffd08a'], stars: 14, seed: 5 }, below: '#a9a0ac', look: { day: 0.96, dayCol: '#ffe9da', sun: [700, 120], sunCol: '#ffc890', rays: 0.12 } },
  { sky: [[0, '#16263a'], [0.14, '#2f5068'], [0.3, '#6d93a0'], [1, '#a3b7b0']], o: { stars: 90, moon: [196, 62, 25, '#f2f4ea'], seed: 7 }, below: '#5d7f8a', look: { day: 0.82, dayCol: '#c8dcec', rays: 0.05 } },
  { sky: [[0, '#2c2c40'], [0.12, '#6b5560'], [0.24, '#b77c62'], [0.36, '#e0a878'], [1, '#d8b08c']], o: { stars: 20, seed: 9 }, below: '#8b7f86', look: { day: 0.9, dayCol: '#f6e0d2', rays: 0.05 } },
  { sky: [[0, '#0f1c30'], [0.16, '#25506a'], [0.32, '#6fa3ac'], [1, '#a9c5c8']], o: { stars: 190, moon: [180, 58, 25, '#f2f4ea'], seed: 8 }, below: '#6f98a8', look: { day: 0.84, dayCol: '#cfe6f0', rays: 0.05 } },
  { sky: null, below: '#1d2b4a', look: { day: 0.76, dayCol: '#c6d8f2', rays: 0 } },
  { sky: [[0, '#101c34'], [0.16, '#2b5274'], [0.32, '#7ba2b4'], [1, '#a9c5c8']], o: { stars: 170, moon: [742, 56, 27, '#f2f4ea'], seed: 6 }, below: '#7d9db2', look: { day: 0.88, dayCol: '#d6e6f6', rays: 0.05 } },
  { sky: [[0, '#141a34'], [0.16, '#333f64'], [0.32, '#8a86a0'], [1, '#b7a9ac']], o: { stars: 170, seed: 4 }, below: '#8c93aa', look: { day: 0.9, dayCol: '#e2e2f4', rays: 0.05 } },
];
const cuArt = (key, w, h, ox, oy, paint, k = 1.4) => artSprite('cu' + key, w, h, ox, oy, paint, k), cuPut = (sp, x, y, r = 0, sx = 1, sy = sx) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); };
// the cliffs the cave lies between, and where (and over how many px) one far country takes the place of the one before
const CU_CAVE = [CU.parts[5].x - 60, CU.parts[6].x + 40], CU_TURN = CU.parts.map((q, i) => (i === 7 ? [21900, 1100] : [q.x, 600]));
// the far edge of the far bank
const cuBack = x => cuMid(x) - cuHalf(x) - 58 - 9 * Math.sin(x / 170) - 6 * Math.sin(x / 67 + 1);
// what stands on the banks, laid out once from the start to the end so that nothing stands in anything else: a thin row of firs at
// the back, houses and tools before them, people and lanterns by the ice, and those who watch from the near bank
const CU_BANK = [
  [['chalet', 4], ['stall', 2.4], ['sledge', 1], ['fence', 1.4], ['pine', 2]], [['chalet', 4], ['stall', 1.6], ['sledge', 1.2], ['fence', 1.4], ['pine', 2.4]], [['pine', 11], ['deer', 1.5], ['logs', 1.2], ['rock', 1.6], ['bush', 1.4]], [['works', 2], ['crane', 1.7], ['row', 1.8], ['rough', 2], ['crates', 1.6], ['pine', 1]],
  [['hut', 3], ['boat', 1.8], ['blocks', 2], ['ices', 1.2], ['pine', 2.4]], [['crystal', 4], ['stala', 6], ['rock', 2]], [['falls', 2], ['pine', 6], ['rock', 2]], [['pine', 5], ['fence', 1.4], ['chalet', 1.2]],
];
const CU_WIDE = { chalet: 74, stall: 52, sledge: 48, ices: 48, fence: 76, pine: 26, deer: 34, logs: 40, rock: 36, bush: 28, works: 118, crane: 40, row: 60, rough: 58, crates: 46, hut: 56, boat: 82, blocks: 74, crystal: 38, stala: 30, falls: 128 };
const cuThings = () => {
  if (cuThings.list) return cuThings.list; const R = Brush.rng(21), L = [], up = x => cuMid(x) - cuHalf(x), lo = x => cuMid(x) + cuHalf(x), stand = [CU_HOUSE - 930, CU_HOUSE + 930], gap = (x, w) => (w > 40 && CU_CAVE.some(c => Math.abs(x - c) < 150 + w)) || (x + w > CU_JUMP - 50 && x - w < CU_LAND - 150) || (x + w > stand[0] && x - w < stand[1]), balls = cuBuild().filter(q => q.k === 'ball').map(q => q.x), chute = (x, w) => balls.some(b => Math.abs(b - x) < w + 46), add = (kind, x, y, o) => L.push(Object.assign({ kind, x, y, v: R.int(0, 6), r: R() }, o)), end = CU.end + 1500;
  for (let x = -300; x < end; x += R(34, 110)) { const k = cuPart(Math.max(0, x)); if (k === 5 || gap(x, 30) || (k !== 2 && k !== 6 && R() < 0.4)) continue; add('pine', x, up(x) - 53, { s: R(0.42, 0.72) }); }
  let x = -300, was = ''; while (x < end) { const W2 = CU_BANK[cuPart(Math.max(0, x))]; let sum = 0; for (const q of W2) sum += q[1]; let u = R(0, sum), kind = W2[0][0]; for (const q of W2) if ((u -= q[1]) <= 0) { kind = q[0]; break; } if (kind === was && !['pine', 'stala', 'crystal', 'chalet', 'hut'].includes(kind)) kind = 'pine'; if (cuPart(Math.max(0, x)) === 5 && kind === 'pine') kind = 'stala'; const w = CU_WIDE[kind]; x += w; if (gap(x, w + (kind === 'crane' ? 70 : 0)) || chute(x, w)) { x += 30; continue; } add(kind, x, up(x) - (kind === 'pine' ? R(34, 46) : kind === 'deer' || kind === 'bush' ? R(26, 40) : 37), { s: kind === 'pine' ? R(0.62, 1.1) : 1, flip: R() < 0.5 }); was = kind; x += w + (kind === 'crane' ? 84 : R(2, 34)); }
  for (x = -240; x < end; x += R(90, 250)) { const k = cuPart(Math.max(0, x)); if (chute(x, 40) || (x > CU_JUMP - 90 && x < CU_LAND - 120)) continue; if (k === 5) { if (R() < 0.6) add('folk', x, up(x) - 19, { n: R.int(1, 2), p: true }); continue; } if (R() < (k === 2 || k === 6 ? 0.16 : 0.3)) add('lamp', x, up(x) - 19); else if (k !== 2 && k !== 6 || R() < 0.5) add('folk', x, up(x) - 18, { n: k === 2 || k === 6 ? R.int(1, 2) : R.int(2, 4), p: k === 4 && R() < 0.7 }); }
  for (x = -260; x < end; x += R(60, 190)) { if (x > CU_JUMP - 60 && x < CU_LAND - 130) continue; const k = cuPart(Math.max(0, x)), y = lo(x) + R(20, 34), u = R(); if (k === 5) add(u < 0.55 ? 'crystal' : 'stala', x, y + 12, { near: true, s: u < 0.55 ? 0.62 : 0.42 }); else if (u < 0.52) add('back', x, y + 4, { near: true, n: R.int(1, 3) }); else if (u < 0.78) add('bush', x, y + 2, { near: true, s: 0.8 }); else add('rock', x, y + 4, { near: true, s: 0.8 }); }
  return (cuThings.list = L.sort((a, b) => a.x - b.x));
};

Object.assign(MODES.curling, {
  // The countries far away take turns (WINTER.turn). The cave is a place of its own, between two cliffs that stand on the bank
  backdrop() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock; if (G.mode !== 'play' && !st.T) this.cam(st, Infinity); ctx.save(); this.tilt(true);
    const at = this.caveAt(true), x = Cam.cx, l = clamp(at[0], 0, W), r = clamp(at[1], 0, W), cut = (a, b, fn) => { if (b <= a) return; ctx.save(); ctx.beginPath(); ctx.rect(a <= 0 ? -W : a, -H, (b >= W ? 2 * W : b) - (a <= 0 ? -W : a), 3 * H); ctx.clip(); fn(); ctx.restore(); };
    if (r <= l) this.country(x, t); else { cut(0, l, () => this.country(Math.min(x, CU_CAVE[0]), t)); cut(r, W, () => this.country(Math.max(x, CU_CAVE[1]), t)); cut(l, r, () => this.scene(5, t, 1)); WINTER.light(CU_AIR[l > 0 ? 4 : 6].look, CU_AIR[5].look, (r - l) / W); } ctx.restore(); return true;
  },
  // where the cave begins and ends on the screen (far: in the leaning picture of what is far away)
  caveAt(far) { const st = G.mst, X = Cam.sx(st.s.x), k = far ? this.wide(st) : 1; return CU_CAVE.map(x => X + (Cam.sx(x) - X) / k); },
  country(x, t) {
    let k = 0; while (k < 7 && x >= CU_TURN[k + 1][0]) k++; if (k === 5) k = 6; const n = k === 4 ? null : CU_TURN[k + 1], f = n ? clamp((x - n[0]) / n[1] + 1, 0, 1) : 0; WINTER.light(CU_AIR[k].look, n && CU_AIR[k + 1].look, f);
    if (f <= 0) { this.scene(k, t, 1); return; } const q = WINTER.turn(f, 190); this.scene(k, t, 1, 1); ctx.globalAlpha = q.sky; this.scene(k + 1, t, q.sky, 1); ctx.globalAlpha = 1; if (k === 0) { this.scene(1, t, 1, 2); return; } // (the village stays, only its evening comes)
    this.scene(k, t, 1, 2, q.out); this.scene(k + 1, t, 1, 2, q.in);
  },
  // (what later parts need: once down the whole river, so nothing is left to paint during play)
  pictures() { this.ground(G.mst); WINTER.unseen(st => this.travel(st)); },
  travel(st) {
    for (let k = 0; k < 8; k++) this.scene(k, 0, 1); for (let x = 0; x < CU.end; x += 800) { Cam.x = x; Cam.y = cuMid(x) - 300; G.clock = x / 800 * 0.4; this.draw(); }
    st.crack = CU.parts[4].x + 900; Cam.x = CU.parts[4].x; Cam.y = cuMid(Cam.x) - 300; this.draw(); GAMES.pic('cuWater', 360, 470, 1, (c, w, h) => CUD.water(c, w, h)); GAMES.pic('cuValley', 860, 700, 1, (c, w, h) => CUD.valley(c, w, h));
  },
  // on the falls the whole picture leans downhill, about the stone
  tilt(screen) { const st = G.mst, a = st.ph === 'ride' ? 0.085 * Math.min(1, st.t) * (st.s.air ? clamp(1 - (st.T - st.s.t0) * 1.4, -0.25, 1) : 1) : 0; if (!Quill.scouting) st.tl = (st.tl || 0) + (a - (st.tl || 0)) * (screen ? 0.08 : 0); if (Math.abs(st.tl) < 0.0002) return; const X = screen ? Cam.sx(st.s.x) : st.s.x, Y = screen ? Cam.sy(st.s.y - st.s.z) : st.s.y - st.s.z; ctx.translate(X, Y); ctx.rotate(st.tl); if (screen) ctx.scale(this.wide(st), this.wide(st)); ctx.translate(-X, -Y); },
  // (how much bigger the distance is painted, so that its corners stay covered when it leans: grows with the lean, without a jump)
  wide(st) { return 1 + 0.12 * Math.min(1, Math.abs(st.tl || 0) / 0.03); },
  // which: 1 only the sky, 2 only the land, dy px lower than it should be. Else both
  scene(k, t, a, which = 3, dy = 0) {
    const A = CU_AIR[k], cy = CU.Y - 90, own = ctx.globalAlpha, S = (key, o, paint) => GAMES.strip('cu' + key, Object.assign({ cy, w: 1500, h: 380, seed: 5 + k, below: A.below }, o, { y: o.y + dy }), paint);
    if (which & 1) { if (A.sky) { const sky = GAMES.pic('cuSky' + k, W, H, 1, c => WINTER.sky(c, W, H, A.sky, A.o)); if (!sky.wait) ctx.drawImage(sky, 0, 0, W, H); else if (a === 1) { ctx.fillStyle = A.sky[2][1]; ctx.fillRect(0, 0, W, H); } } else if (a === 1) { ctx.fillStyle = '#16213c'; ctx.fillRect(0, 0, W, H); }
    if (k === 4 || k === 6) WINTER.aurora(t, 124, 130, { a: 0.62 * own, x: Cam.cx * 0.05 }); ctx.globalAlpha = own; if (k === 7) { GAMES.fireworks(G.mst.party ? t * 1.2 : t * 0.7, G.mst.ph === 'party' ? 5 : 2, [80, 16, W - 160, 60]); ctx.globalAlpha = own; } } if (!(which & 2)) return;
    const fells = [['#a08c98', '#e6c0a4', '#7d7488', '#e4b48e', '#f7dfc4'], null, ['#4b6b7c', '#7d9aa5', '#34525f', '#7c9aa0', '#b9cbd0'], ['#7a5f64', '#c08c74', '#574650', '#c08a6c', '#d9b8a2'], ['#4c7488', '#8fb2ba', '#335a6e', '#7fa6b0', '#c4dade'], null, ['#4f7490', '#93b4c4', '#365872', '#7fa2b4', '#cfe0e6'], ['#5e6684', '#9a9cb4', '#444c6c', '#8a86a0', '#d2d2de']][k === 1 ? 0 : k];
    if (fells) S('M' + (k === 1 ? 0 : k), { par: 0.05, y: -120, vy: 0.08, x: k * 210 }, (c, w, h) => WINTER.fells(c, w, h, { base: 292, amp: k === 4 ? 140 : 190, n: 5, col: fells[0], lite: fells[1], dark: fells[2], haze: fells[3], snow: fells[4], seed: 21 + k, air: 0.4 }));
    if (k < 2) S('T0', { par: 0.16, y: -128, vy: 0.17 }, (c, w, h, R, p) => { const f = Brush.ridge(5, w, 232, 34, 3); WINTER.slope(c, w, h, f, { top: '#d8c6c0', bot: '#bcaeb4', rim: '#f6e6d2', line: '#6d6478' }); WINTER.village(c, w, f, R, p, { leaf: '#6d7468', snow: '#ecdfd4', church: 0.42, n: 24, trees: 74, d: 96, tall: 128 }); });
    if (k === 2) { S('F2', { par: 0.16, y: -130, vy: 0.17 }, (c, w, h, R, p) => { const f = Brush.ridge(10, w, 268, 26, 3); WINTER._air(0.32, () => WINTER.woods(c, w, x => f(x) + 26, R, p, { n: 110, s: [80, 150], leaf: ['#48686e', '#3f6068', '#527376'], snow: '#a7bec5', d: [-10, 20] })); WINTER.slope(c, w, h, x => f(x) + 38, { top: '#86a3ac', bot: '#628590', rim: '#b4c8cc', line: '#33525c' }); }); S('F3', { par: 0.4, y: -110, vy: 0.42 }, (c, w, h, R, p) => { const f = Brush.ridge(20, w, 274, 20, 3); WINTER.woods(c, w, x => f(x) + 18, R, p, { n: 54, s: [120, 210], leaf: ['#33525a', '#2c4a54', '#3b5b5e'], snow: '#bfd1d5', d: [-10, 22], seed: 40 }); WINTER.slope(c, w, h, x => f(x) + 34, { top: '#8eacb5', bot: '#5d7f8a', rim: '#c4d6d9', line: '#2c4a54', seed: 8 }); for (let i = 0; i < 7; i++) { const x = R(0, w), y = f(x) - R(20, 70); p(x, 14, X => WINTER.eyes(c, X, y, i)); } }); }
    if (k === 3) S('Q3', { par: 0.2, y: -140, vy: 0.2, h: 420 }, (c, w, h, R, p) => CUD.quarry(c, w, h, R, p));
    if (k === 4) S('L4', { par: 0.18, y: -118, vy: 0.18 }, (c, w, h, R, p) => { const f = Brush.ridge(12, w, 236, 18, 3); WINTER._air(0.3, () => { WINTER.slope(c, w, h, x => f(x) - 12, { top: '#8db0ba', bot: '#7da4b0', rim: '#c4dade', line: '#3f667a' }); WINTER.woods(c, w, x => f(x) - 8, R, p, { n: 90, s: [34, 70], leaf: ['#48707a', '#547c82'], snow: '#b4ccd2', d: [0, 14], seed: 11 }); WINTER.village(c, w, f, R, p, { leaf: '#48707a', snow: '#b4ccd2', church: 0.7, n: 9, trees: 20, d: 24, tall: 74 }); }); c.fillStyle = '#7fabb6'; c.fillRect(0, 268, w, h); Quill.dabs(c, [0, 266, w, h - 266], ['#a9cbd0', '#5f909e', '#c4dde0'], 120, { size: [60, 200], a: 0.3, turn: 0.03, seed: 5 }); for (let i = 0; i < 6; i++) { const x = R(0, w), y = 280 + R(0, 24), q = i; p(x, 40, X => { c.save(); c.translate(X, y); c.scale(0.4, 0.4); CUD.hut(c, q); c.restore(); }); } });
    if (k === 5) { S('C5', { par: 0.16, y: -70, vy: 0.17, h: 420 }, (c, w, h, R, p) => CUD.cavern(c, w, h, R, p, 0)); S('D5', { par: 0.42, y: -60, vy: 0.42, h: 420, x: 300 }, (c, w, h, R, p) => CUD.cavern(c, w, h, R, p, 1)); }
    if (k === 6) S('W6', { par: 0.24, y: -150, vy: 0.24, h: 440 }, (c, w, h, R, p) => { const f = Brush.ridge(9, w, 190, 60, 4); WINTER._air(0.25, () => { for (let i = 0; i < 7; i++) { const x = (i + R(0.3, 0.7)) * w / 7, fw = R(80, 130), q = i, fh = 340 - f(x); p(x, 120, X => WINTER.falls(c, X, 350, fw, fh, q)); } WINTER.woods(c, w, x => 330 + 12 * Math.sin(x / 90), R, p, { n: 40, s: [90, 170], leaf: ['#3a5c70', '#335468', '#44687a'], snow: '#b9cfda', d: [-6, 20], seed: 60 }); }); WINTER.slope(c, w, h, () => 346, { top: '#a3bccb', bot: '#7d9db2', rim: '#d5e3e9', line: '#3f5f7a', seed: 9 }); });
    if (k === 7) S('V7', { par: 0.18, y: -126, vy: 0.18 }, (c, w, h, R, p) => { const f = Brush.ridge(8, w, 214, 46, 3); WINTER.slope(c, w, h, f, { top: '#a3aac0', bot: '#8088a2', rim: '#d6d8e2', line: '#474e6c' }); WINTER.village(c, w, f, R, p, { leaf: '#46586a', snow: '#c6ccd8', church: 0.6, n: 26, trees: 70, d: 110, tall: 130 }); });
  },

  // the river and its banks between x0 and x1, and what is painted or broken in the ice
  ground(st) { return st.ground || (st.ground = [CUL.make(-900, CU_JUMP + 26), CUL.make(CU_LAND - 210, CU.end + 1600)]); },
  land(st, x0, x1) {
    const Gr = this.ground(st), up = x => cuMid(x) - cuHalf(x), t = reduceMotion ? 0 : G.clock, gap = x1 > CU_JUMP - 60 && x0 < CU_LAND, view = { x: x0, y: Cam.y - 60, w: x1 - x0, h: H / Cam.z + 120 }; if (gap) this.valley(st, x0, x1); for (const g of Gr) g.ice.draw(view);
    if (x0 < 1120) { cuPut(cuArt('Hog', 40, 330, 20, 10, c => CUD.lines(c, 0)), 1006, up(1006)); for (let x = 190; x < 960; x += 130) cuPut(cuArt('Dash', 90, 20, 10, 10, c => CUD.lines(c, 1)), x, cuMid(x)); cuPut(cuArt('Hack', 60, 90, 30, 45, c => CUD.lines(c, 2)), 404, cuMid(404)); }
    if (x1 > CU_HOUSE - 300 && x0 < CU_HOUSE + 300) { ctx.globalAlpha = 0.9; cuPut(cuArt('Rings', 480, 312, 240, 156, c => CUD.rings(c)), CU_HOUSE, CU.Y); ctx.globalAlpha = 1; }
    if (st.trail.length > 1) { ctx.lineCap = 'butt'; for (const [w, col, d] of [[50, 'rgba(255,255,250,0.13)', 4], [38, 'rgba(255,255,250,0.13)', 5]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (const q of st.trail) if (q[0] > x0 - 100 && q[2] < 6) ctx.lineTo(q[0], q[1] + d); ctx.stroke(); } for (const d of [-21, 27]) { ctx.strokeStyle = 'rgba(48,84,106,0.3)'; ctx.lineWidth = 1.1; ctx.beginPath(); for (const q of st.trail) if (q[0] > x0 - 100 && q[2] < 6) ctx.lineTo(q[0], q[1] + d); ctx.stroke(); } ctx.lineCap = 'round'; }
    for (const q of st.decal) { ctx.globalAlpha = 0.4 * (1 - q.t / 5); cuPut(cuArt('Swp', 90, 50, 45, 25, c => CUD.swept(c)), q.x + 40, q.y); } ctx.globalAlpha = 1;
    for (const q of st.items) { if (q.dead || q.x < x0 - 260 || q.x > x1 + 260) continue; if (q.k === 'snow') { const w = q.x1 - q.x, m = (q.x + q.x1) / 2, n = q.c.filter(c => c.k).length / q.c.length; ctx.globalAlpha = 0.35 + 0.65 * n; cuPut(cuArt('Pow', 540, 250, 270, 125, c => CUD.powder(c, 500, 220)), m, q.y, 0, w / 500, 0.9); ctx.globalAlpha = 1; } else if (q.k === 'hole') { const k = q.r / 60, i = (q.x / 10 | 0) & 3; cuPut(cuArt('Hol' + i, 230, 170, 115, 80, c => CUD.hole(c, i), 1.6), q.x, q.y, 0, k * 0.97); ctx.lineWidth = 1.2; for (let j = 0; j < 2; j++) { const u = (t * 0.3 + j / 2 + q.x * 0.01) % 1; ctx.strokeStyle = `rgba(186,224,228,${0.45 * (1 - u)})`; ctx.beginPath(); ctx.ellipse(q.x + 6, q.y + 8 * k, q.r * 0.66 * u + 4, q.r * 0.38 * u + 2, 0, 0.4, 5.6); ctx.stroke(); } } else if (q.k === 'ball') cuPut(cuArt('Grv', 70, 340, 35, 20, c => CUD.groove(c)), q.x, up(q.x) + 2, 0, 1, cuHalf(q.x) * 2 / 300); }
    if (st.crack > 0) this.broken(st, x0, x1); for (const g of Gr) { g.far.draw(view); g.near.draw(view); }
    if (gap) { const a = CU_JUMP + 26, b = CU_LAND - 210; for (const [x, f] of [[a, 0], [b, 1]]) cuPut(cuArt('Brk' + f, 130, 600, f ? 90 : 40, 20, c => CUD.brink(c, 540, f), 1.2), x, cuBack(x) + 4); }
  },
  // the leap: the valley far below with the lake in it, sliding slowly by
  valley(st, x0, x1) { const a = CU_JUMP + 10, b = CU_LAND - 190, sp = GAMES.pic('cuValley', 860, 700, 1, (c, w, h) => CUD.valley(c, w, h)), y0 = cuBack(a) - 74, dx = (Cam.cx - (a + b) / 2) * 0.2, y1 = Cam.y + H / Cam.z + 80; ctx.fillStyle = '#2f465f'; ctx.fillRect(a, y0 + 110, b - a, y1 - y0); if (sp.wait) return; const k = sp.width / 860, X = (a + b) / 2 - 430 + dx, l = Math.max(a, X), r = Math.min(b, X + 860); ctx.drawImage(sp, (l - X) * k, 0, (r - l) * k, sp.height, l, y0, r - l, 700); },
  broken(st, x0, x1) { // everything the crack has reached: black water and rocking floes
    const X = st.crack, a = Math.max(x0 - 30, CU.parts[4].x - 340), t = reduceMotion ? 0 : G.clock; if (X < a) return; const w = GAMES.pic('cuWater', 360, 470, 1, (c, W2, H2) => CUD.water(c, W2, H2)), end = X - 28; ctx.save(); ctx.beginPath(); for (let x = a; x < end + 20; x += 20) ctx.lineTo(Math.min(x, end), cuMid(x) - cuHalf(x) - 8); for (let x = end; x > a - 20; x -= 20) ctx.lineTo(Math.max(x, a), cuMid(x) + cuHalf(x) + 8); ctx.closePath(); ctx.fillStyle = '#173e54'; ctx.fill(); ctx.clip(); if (!w.wait) for (let x = Math.floor(a / 360) * 360; x < end; x += 360) ctx.drawImage(w, x, cuMid(X) - 235, 360, 470); ctx.restore();
    for (let i = Math.floor(a / 62); i * 62 < X - 20; i++) for (let j = 0; j < 4; j++) { const h = hash(i * 5 + j, 13), x = i * 62 + h % 34, y = cuMid(x) - cuHalf(x) + (j + 0.3 + (h >>> 9) % 40 / 100) * cuHalf(x) / 2, r = 15 + (h >>> 5) % 15; if (x > X - 26) continue; cuPut(cuArt('Flo' + (h & 3), 90, 70, 45, 30, c => CUD.floe(c, h & 3), 1.6), x, y + Math.sin(t * 1.7 + h) * 3, Math.sin(t * 1.1 + h) * 0.1, r / 27 * (h & 64 ? -1 : 1), r / 27); }
    cuPut(cuArt('Crk', 180, 480, 50, 20, c => CUD.crack(c, 440)), X, cuMid(X) - 225);
  },

  // everything on the banks between x0 and x1, as things to be drawn back to front: [y, draw]
  bank(st, x0, x1, out) {
    const t = reduceMotion ? 0 : G.clock; CU_CAVE.forEach((x, i) => { if (x > x0 - 260 && x < x1 + 260) out.push([-1e4, () => { const o = i ? 1 : -1, sl = (cuBack(x + o * 190) - cuBack(x - o * 50)) / o / 240; ctx.save(); ctx.transform(1, sl, 0, 1, x, cuBack(x - o * 50) + o * 50 * sl + 13); if (i) ctx.scale(-1, 1); blitSprite(cuArt('Clf' + i, 520, 400, 260, 370, c => CUD.cliff(c, i), 1.6), 0, 0); ctx.restore(); }]); }); for (const q of cuThings()) { if (q.x < x0 - 170) continue; if (q.x > x1 + 170) break; out.push([q.y, () => this.prop(q, st, t)]); }
    for (const q of st.items) if (q.k === 'ball' && q.x > x0 - 90 && q.x < x1 + 90) out.push([cuMid(q.x) - cuHalf(q.x) - 14, () => this.chute(q, st, t)], [cuMid(q.x) + cuHalf(q.x) + 24, () => cuPut(this.clod(q.o * 10 | 0), q.x, cuMid(q.x) + cuHalf(q.x) + 26, 0, 1.5)]);
    if (x1 > CU_HOUSE - 960) for (let i = -3; i < 3; i++) { const x = CU_HOUSE + i * 300; if (x + 310 > x0 && x < x1) out.push([cuBack(x) + 20, () => this.stand(st, x, i, t)]); }
  },
  // one bay of the stand and its five rows of people, who get up one row after the other as the stone comes in
  stand(st, x, i, t) {
    const y = cuMid(x) - cuHalf(x) - 34, wild = st.ph === 'party'; cuPut(cuArt('Std', 320, 200, 10, 182, c => CUD.stand(c)), x, y); for (let r = 4; r >= 0; r--) { const w = Math.sin(t * (wild ? 7 : 2.2) - (x + r * 40) * 0.008), up = wild ? w > -0.5 : w > 0.75, v = (i * 5 + r * 2 + 30) % 6; cuPut(cuArt('Ppl' + v + (up ? 1 : 0), 320, 80, 10, 66, c => CUD.people(c, v, up)), x, y - r * 25 - 13 - (up ? Math.max(0, w) * 6 : 0)); }
    cuPut(cuArt('Rof', 330, 220, 15, 200, c => CUD.standRoof(c)), x, y); Lumen.lamp(x + 75, y - 120, 130, '#ffcf90', 0.55); Lumen.lamp(x + 225, y - 120, 130, '#ffcf90', 0.55);
  },
  clod(i) { return cuArt('Clo' + (i & 3), 80, 50, 40, 32, c => CUD.clod(c, i & 3), 1.7); },
  // a slide of logs that ends at the ice. A fox rolls a snowball together up there and lets it go
  chute(q, st, t) {
    const x = q.x, y = cuMid(x) - cuHalf(x) - 9, c0 = 3.3, u = ((st.T + q.o) % c0 + c0) % c0, w = clamp((u - 2.1) / 1.2, 0, 1), on = u > 2.1, let0 = u < 0.45; WINTER.fan(x, y - 82, 1, { kind: q.x % 3 ? 0 : 5, up: let0 && !reduceMotion ? 1 : 0, col: (x | 0) % 6 }); cuPut(cuArt('Cht', 130, 130, 65, 106, c => CUD.chute(c)), x, y);
    if (on) cuPut(cuArt('Bal' + ((w * 16 | 0) & 7), 76, 76, 38, 38, c => CUD.ball(c, (w * 16 | 0) & 7), 1.7), x, y - 82 - 26 * (0.35 + 0.65 * w), 0, 0.25 + 0.62 * w);
  },
  prop(q, st, t) {
    const { kind, x, y, v } = q, s = q.s || 1, f = q.flip ? -1 : 1, dark = cuPart(Math.max(0, x)) === 5;
    if (kind === 'pine') cuPut(cuArt('Pin' + v, 150, 190, 75, 172, c => WINTER.pine(c, 0, 0, 160, v)), x, y, reduceMotion ? 0 : Math.sin(t * 1.1 + x) * 0.01, s);
    else if (kind === 'chalet') { const w = 122 + (v % 3) * 12; cuPut(cuArt('Cha' + v, 230, 210, 110, 192, c => WINTER.chalet(c, 0, 0, w, v)), x, y); Lumen.lamp(x, y - 34, 120, '#ffc070', 0.5); for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4 + v * 0.1) % 1; ctx.globalAlpha = (1 - u) * 0.3 * Math.min(1, u * 6); cuPut(this.smoke(i % 3), x + w * 0.25 + u * 34, y - w * 0.84 - u * 60, u * 2 + i, 0.07 + u * 0.16); } ctx.globalAlpha = 1; }
    else if (kind === 'stall') { cuPut(cuArt('Sta' + (v & 3), 130, 130, 65, 116, c => CUD.stall(c, v)), x, y); Lumen.lamp(x, y - 48, 110, '#ffcf80', 0.6); }
    else if (kind === 'sledge' || kind === 'ices') cuPut(cuArt('Slg' + kind, 120, 90, 56, 74, c => CUD.sledge(c, kind === 'ices' ? 1 : 0)), x, y + 6, 0, f, 1);
    else if (kind === 'fence') { const sl = (cuMid(x + 60) - cuHalf(x + 60) - cuMid(x - 60) + cuHalf(x - 60)) / 120; cuPut(cuArt('Fnc', 170, 70, 80, 50, c => { c = Quill.raw(c); c.translate(-70, 0); CUD.fence(c, 140); }), x, y + 4, Math.atan(sl)); }
    else if (kind === 'deer') cuPut(cuArt('Dee' + (v & 1), 110, 130, 50, 116, c => CUD.deer(c, v & 1)), x, y, 0, f, 1);
    else if (kind === 'logs') cuPut(cuArt('Log' + (v & 1), 110, 70, 55, 58, c => SJD.logs(c, v & 1)), x, y);
    else if (kind === 'rock') cuPut(cuArt('Roc' + (v & 3) + dark, 130, 90, 65, 74, c => (dark ? QB.rock(Quill.raw(c), 0, 0, 66, { mid: '#5b7090', snow: '#8ea6bf' }, v & 3) : WINTER.rock(c, 0, 0, 62 + (v & 3) * 5, v & 3))), x, y + 4, 0, s);
    else if (kind === 'bush') cuPut(cuArt('Bus' + (v & 3), 110, 70, 55, 58, c => WINTER.bush(c, 0, 0, 52, v & 3)), x, y + 3, 0, s);
    else if (kind === 'works') { cuPut(cuArt('Wor' + (v & 1), 270, 220, 135, 204, c => CUD.works(c, v & 1)), x, y); Lumen.lamp(x, y - 26, 170, '#ff9a4a', 0.9); for (let i = 0; i < 7; i++) { const u = (t * 0.16 + i / 7 + v * 0.1) % 1; ctx.globalAlpha = (1 - u) * 0.5 * Math.min(1, u * 8); cuPut(this.smoke(i % 3), x + 78 + u * 90, y - 194 - u * 90, u * 1.6 + i, 0.12 + u * 0.42); } ctx.globalAlpha = 1; }
    else if (kind === 'crane') cuPut(cuArt('Cra', 210, 220, 66, 200, c => CUD.crane(c)), x, y);
    else if (kind === 'row' || kind === 'rough') cuPut(cuArt('Row' + kind, 150, 90, 72, 72, c => CUD.row(c, kind === 'rough' ? 1 : 0)), x, y + 4);
    else if (kind === 'crates') cuPut(cuArt('Crt' + (v & 1), 110, 90, 55, 76, c => CUD.crates(c, v & 1)), x, y + 4);
    else if (kind === 'hut') { cuPut(cuArt('Hut' + (v & 3), 150, 140, 75, 122, c => CUD.hut(c, v & 3)), x, y + 3); Lumen.lamp(x + 10, y - 34, 110, '#ffc070', 0.55); for (let i = 0; i < 3; i++) { const u = (t * 0.25 + i / 3 + v * 0.1) % 1; ctx.globalAlpha = (1 - u) * 0.3 * Math.min(1, u * 6); cuPut(this.smoke(i), x + 24 + u * 30, y - 106 - u * 50, u * 2 + i, 0.06 + u * 0.14); } ctx.globalAlpha = 1; }
    else if (kind === 'boat') cuPut(cuArt('Boa' + (v % 3), 180, 70, 100, 50, c => CUD.boat(c, v % 3)), x + 12, y + 4);
    else if (kind === 'blocks') cuPut(cuArt('Blk' + (v & 1), 160, 100, 66, 80, c => CUD.blocks(c, v & 1)), x, y + 4);
    else if (kind === 'crystal') { const col = ['#7fb2c6', '#8fa6cc', '#9fc4b8', '#b49ac0'][v & 3]; cuPut(cuArt('Cry' + (v & 3), 130, 120, 65, 104, c => WINTER.crystal(c, 0, 0, 84, col, v)), x, y + 4, 0, s); Lumen.lamp(x, y - 34 * s, 120 * s + 20, ['#8fd8f0', '#a5b8f0', '#9ff0d4', '#e0b0ec'][v & 3], 0.8); }
    else if (kind === 'stala') cuPut(cuArt('Stl' + v, 90, 150, 45, 138, c => CUD.stala(c, v)), x, y + 4, 0, s * f, s);
    else if (kind === 'falls') cuPut(cuArt('Fal' + (v & 3), 380, 226, 190, 206, c => WINTER.falls(c, 0, 0, 96 + (v & 3) * 8, 150 + (v & 3) * 10, v)), x, y + 2);
    else if (kind === 'lamp') { cuPut(cuArt('Lam', 50, 116, 25, 104, c => WINTER.lantern(c, 0, 0, 88)), x, y); Lumen.lamp(x, y - 74, 180, '#ffcf80', 0.8); }
    else if (kind === 'back') for (let i = 0; i < q.n; i++) { const X = x + i * 30, b = reduceMotion ? 0 : Math.max(0, Math.sin(t * 5 + i * 2 + x)) * (st.party ? 7 : 2); if ((v + i) % 5 < 3) WINTER.penguin(X, y + (i & 1) * 3 - b, 1.35, { col: (v + i) % 6, pose: 'back' }); else WINTER.fan(X, y + 4 + (i & 1) * 3 - b, 1, { kind: (v + i * 2) % 6, back: true, up: st.party && (v + i) & 1, col: (v + i) % 6 }); }
    else { // people of the village and penguins, on their feet as the stone comes by
      const near = Math.abs(x - st.s.x) < 330 || st.party; for (let i = 0; i < q.n; i++) { const X = x + i * 31, hop = near && !reduceMotion ? Math.abs(Math.sin(t * 6 + i * 2 + x)) * 6 : 0, Y = y + (i & 1) * 4 - hop, face = st.s.x < X ? -1 : 1; if (q.p || (v + i * 3) % 7 < 3) WINTER.penguin(X, Y, 1.25, { col: (v + i) % 6, pose: near ? 'flap' : 'stand', face }); else WINTER.fan(X, Y, 0.92 + ((v + i) % 3) * 0.05, { kind: (v + i * 2) % 6, up: near && (v + i) & 1, col: (v + i) % 6, face }); }
    }
  },
  smoke(k) { return cuArt('Smk' + k, 220, 200, 110, 100, c => WINTER.puff(c, 0, 0, 84, 40 + k * 7, { lite: '#eceae2', mid: '#d3d3d2', dark: '#a9adb4', ink: '#8c939c' }), 1); },

  draw() { Quill.bare(() => this.paint()); },
  paint() {
    const st = G.mst, s = st.s, t = reduceMotion ? 0 : G.clock, z = Cam.z; ctx.save(); this.tilt(); const x0 = Cam.x - 60 - Math.abs(st.tl || 0) * 400, x1 = Cam.x + W / z + 60 + Math.abs(st.tl || 0) * 400; this.land(st, x0, x1); Lumen.mark(); const L = [];
    if (G.mode === 'play' && (st.ph === 'slide' || (st.ph === 'ride' && !s.air))) this.path(st); this.bank(st, x0, x1, L);
    for (const q of st.items) { if (q.dead || q.x > x1 + 60 || (q.x1 || q.x) < x0 - 60 || q.k === 'hole') continue; if (q.k === 'snow') { q.c.forEach((c, i) => { if (c.k) L.push([c.y - 14, () => cuPut(this.clod(i * 5 >> 1), c.x + hash(i, 5) % 17 - 8, c.y - 2 + hash(i, 9) % 23 - 11, 0, c.s * (i & 1 ? 1 : -1), c.s)]); }); continue; } L.push([q.k === 'ice' && q.t < 1.25 ? q.y + 200 : q.k === 'ball' ? (cuBall(q, st.T) || { y: q.y - 30 }).y : q.y, () => this.item(q, st, t)]); }
    if (!s.gone) L.push([st.ph === 'ride' ? s.y : s.y + 14, () => this.stone(st, t)]); this.train(st, t, L); st.h.forEach(h => L.push([h.on !== false || st.ph === 'ride' ? s.y + 15 : h.y, () => this.hero(st, h, t)]));
    L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1](); for (const f of st.fly) if (f.hat !== undefined) cuPut(cuArt('Hat' + f.hat, 40, 34, 20, 22, c => CUD.hat(c, f.hat), 2), f.x + f.vx * f.t, f.y + (f.vy || 0) * f.t * 0.4 - 260 * f.t + 620 * f.t * f.t, f.t * 11);
    // a walrus has had enough of it and heaves the stone out again
    if (s.gone) { const u = 1.25 - s.gone, k = clamp((u - 0.5) / 0.7, 0, 1); if (k > 0) { const rise = 120 * k * (2 - k); ctx.save(); ctx.beginPath(); ctx.rect(s.gx - 200, s.gy - 300, 400, 312); ctx.clip(); cuPut(cuArt('Wal', 160, 140, 80, 118, c => CUD.walrus(c), 1.7), s.gx, s.gy + 116 - rise, Math.sin(u * 9) * 0.03); ctx.restore(); ctx.strokeStyle = 'rgba(226,240,240,0.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(s.gx, s.gy + 10, 62 + 6 * Math.sin(u * 12), 15, 0, 0, 6.3); ctx.stroke(); } }
    ctx.restore();
  },
  // where it is heading, as arrows scratched into the ice: red when something is in the way
  path(st) {
    const s = st.s; let x = s.x, y = s.y, vx = s.vx, vy = s.vy, bad = false; const last = st.part === 7, D = 1 / 40, ride = st.ph === 'ride', near = st.items.filter(q => !q.dead && (q.k === 'rock' || q.k === 'hole') && q.x > s.x && q.x < s.x + 800); let n = 0;
    for (let i = 1; i < (ride ? 48 : 76); i++) { const k = ride ? 1 : 0; if (ride && x > CU_JUMP - 40) break; if (!ride) vx += ((last ? 0 : 112) - vx) * (last ? 0.36 : 0.5) * D; vy *= Math.exp(-D * (ride ? 1.7 : 1.5)); x += vx * D; y += vy * D; const m = cuMid(x), hw = cuHalf(x) - 32; if (Math.abs(y - m) > hw) { y = m + Math.sign(y - m) * hw; vy *= -0.55; } for (const q of near) if (cuDist(x, y, q.x, q.y) < (q.k === 'hole' ? q.r * 0.95 : CU.R + q.r * 0.8)) bad = true; if (i % 9 === 4 && x - s.x > 54 + k) { n++; const a = Math.atan2(vy, Math.max(60, vx)), p = 0.8 + 0.2 * Math.sin(G.clock * 7 - n * 1.1); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62); ctx.rotate(a * 0.8); ctx.globalAlpha = clamp((0.86 - n * 0.06) * p, 0, 1); blitSprite(cuArt('Arw' + (bad ? 1 : 0), 40, 40, 20, 20, c => CUD.arrow(c, bad), 2), 0, 0); ctx.restore(); } if (bad && i % 9 === 4) break; } ctx.globalAlpha = 1;
  },
  shade(x, y, a, b, al) { ctx.fillStyle = `rgba(28,44,66,${al})`; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 6.3); ctx.fill(); },
  stone(st, t) {
    const s = st.s, x = s.x, y = s.y - s.z, wob = s.wob > 0 ? Math.sin(s.wob * 34) * s.wob * 0.12 : 0, sh = 1 - Math.min(0.4, s.z / 900); if (!s.air) this.shade(x - 4, s.y + 10, 52 * sh, 31 * sh, 0.34); const n = Math.min(15, st.n - st.fly.filter(f => f.hat === undefined).length), list = [];
    for (let i = 0; i < n; i++) { const inner = i >= 9, a = (inner ? (i - 9) * 1.047 : i * 0.698) + s.rot * 0.25, q = inner ? 0.42 : 0.82; list.push([Math.sin(a), Math.cos(a) * 46 * q, Math.sin(a) * 28 * q, i]); } list.sort((a, b) => a[0] - b[0]);
    const pens = front => { if (st.ph === 'ride' && front) return; for (const [d, px, py, i] of list) if ((d >= 0) === front || st.ph === 'ride') WINTER.penguin(x + px - clamp(s.vy, -200, 200) * 0.02, y - 21 + py - Math.abs(Math.sin(t * 5 + i * 1.7)) * (st.party ? 6 : 2), 0.95, { col: i % 6, pose: st.ph === 'ride' || st.party || s.wob > 0 ? 'flap' : i % 3 ? 'stand' : 'flap', face: i % 2 ? 1 : -1, rot: wob * 2 }); };
    cuPut(cuArt('Stone', 130, 110, 65, 66, c => CUD.stone(c), 2), x, y, wob); Lumen.lamp(x, y - 30, 150, '#ffe6c0', 0.35); pens(false);
    if (st.ph !== 'ride') { const N = 24, i = ((Math.round(s.rot / Math.PI * N) % N) + N) % N; cuPut(cuArt('Hnd' + i, 90, 70, 45, 54, c => CUD.handle(c, i * Math.PI / N), 2), x, y, wob); }
    pens(true); for (const f of st.fly) if (f.hat === undefined) { const u = f.t / 0.5; WINTER.penguin(f.x + (x - f.x) * u, f.y + (y - 24 - f.y) * u - Math.sin(u * 3.14) * 46, 1, { col: f.col, pose: 'flap', rot: u * 6.28 * (f.col & 1 ? 1 : -1) }); }
  },
  // whoever finds no room on top slides along behind, two by two
  train(st, t, L) { const s = st.s, extra = st.n - 15; if (extra <= 0 || s.gone) return; for (let i = 0; i < Math.min(30, extra); i++) { const d = 62 + (i >> 1) * 21; let x = s.x - d, y = cuMid(x), z = 0; for (let k = st.trail.length - 1; k > 0; k--) if (st.trail[k][0] <= x) { const a = st.trail[k], b = st.trail[k + 1] || [s.x, s.y, s.z]; const u = (x - a[0]) / Math.max(1, b[0] - a[0]); y = a[1] + (b[1] - a[1]) * u; z = a[2] + (b[2] - a[2]) * u; break; } const yy = y + (i & 1 ? 10 : -8) + Math.sin(t * 3 + i) * 1.5; if (x < Cam.x - 40) continue; L.push([yy + 4, () => WINTER.penguin(x + (i & 1) * 6, yy + 4 - z, 1, { col: (i * 5 + 1) % 6, pose: 'slide', rot: Math.sin(t * 6 + i) * 0.05 })]); } },
  item(q, st, t) {
    const s = st.s, dark = cuPart(q.x) === 5;
    if (q.k === 'pen') { const near = Math.abs(q.x - s.x) < 260; if (q.slide > 0) WINTER.penguin(q.x, q.y + 6, 1.15, { col: q.col, pose: 'slide', rot: Math.atan2(q.vy, Math.abs(q.vx)) * 0.4, face: q.vx < 0 ? -1 : 1 }); else { this.shade(q.x, q.y + 6, 13, 5, 0.26); const hop = Math.abs(Math.sin(t * (near ? 8 : 4) + q.x)) * (near ? 9 : 4); ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 5 + q.x); cuPut(cuArt('Mrk', 60, 40, 30, 20, c => CUD.ringMark(c), 2), q.x, q.y + 6); ctx.globalAlpha = 1; WINTER.penguin(q.x, q.y + 6 - hop, 1.25, { col: q.col, pose: hop > 3 ? 'flap' : 'stand', face: s.x < q.x ? -1 : 1 }); } }
    else if (q.k === 'pin') { const w = Math.abs(q.x - s.x) < 220 ? Math.sin(t * 22 + q.x) * 0.05 : 0; this.shade(q.x - 3, q.y + 8, 17, 6, 0.26); cuPut(cuArt('Pin_' + q.hat, 60, 80, 30, 70, c => WINTER.snowman(c, 0, 0, 52, q.hat), 2), q.x, q.y + 8, w); }
    else if (q.k === 'rock') { this.shade(q.x - 6, q.y + 5, q.r * 1.3, q.r * 0.5, 0.3); cuPut(cuArt('Rk' + q.art + dark, 130, 100, 65, 78, c => (dark ? QB.rock(Quill.raw(c), 0, 0, 76, { mid: '#5b7090', snow: '#a9c0cf' }, q.art + 4) : WINTER.rock(c, 0, 0, 76, q.art + 4)), 1.7), q.x, q.y + 14 * q.r / 30, 0, q.r / 30); }
    else if (q.k === 'bot') { const d = q.dz > 0, b = d ? Math.sin(t * 20 + q.x) * 0.22 : Math.sin(t * 9 + q.x) * 0.03, k = d ? 0 : (t * 7 + q.x | 0) & 3; this.shade(q.x - 2, q.y + 6, 33, 15, 0.32); cuPut(cuArt('Bot' + k, 80, 90, 40, 74, c => CUD.bot(c, k), 2), q.x, q.y + 12, b); if (d) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.09; cuPut(cuArt('Dzy', 24, 24, 12, 12, c => SJD.star(c, 0), 2), q.x + Math.cos(a) * 24, q.y - 44 + Math.sin(a) * 7, a, 0.6); } else Lumen.lamp(q.x, q.y - 14, 70, '#ffb45a', 0.55); }
    else if (q.k === 'ice') {
      if (q.t < 0) return; const sp = cuArt('Ici', 70, 170, 35, 10, c => CUD.icicle(c), 1.6); if (q.t < 1.25) { const u = q.t / 1.25, r = 20 + 34 * u; this.shade(q.x, q.y, r, r / CU.sq, 0.2 + u * 0.35); ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 9)); cuPut(cuArt('Tgt', 140, 100, 70, 50, c => CUD.target(c), 1.6), q.x, q.y); ctx.globalAlpha = 1; const f = clamp((q.t - 0.85) / 0.4, 0, 1); cuPut(sp, q.x + (f ? 0 : Math.sin(t * 40) * 1.6), q.y - 140 - (1 - f * f) * 330); }
      else if (q.t < 2.6) { ctx.globalAlpha = Math.min(1, (2.6 - q.t) * 2); cuPut(cuArt('Shd', 120, 80, 60, 40, c => CUD.shards(c), 1.6), q.x, q.y); ctx.save(); ctx.beginPath(); ctx.rect(q.x - 40, q.y - 160, 80, 166); ctx.clip(); cuPut(sp, q.x, q.y - 104); ctx.restore(); ctx.globalAlpha = 1; }
    }
    else if (q.k === 'ball') { const b = cuBall(q, st.T); if (!b) return; const m = cuMid(q.x) - cuHalf(q.x), hop = b.y > m ? Math.abs(Math.sin(b.u * 14)) * 6 : 0, i = (b.u * 18 | 0) & 7; if (b.y > m) this.shade(q.x, b.y + 5, 30, 12, 0.3); cuPut(cuArt('Bal' + i, 76, 76, 38, 38, c => CUD.ball(c, i), 1.7), q.x, b.y - 22 - hop, 0, 0.87 + 0.13 * clamp((b.y - m) / 90, 0, 1)); }
    else if (q.k === 'star') { cuPut(cuArt('Coc', 70, 70, 35, 58, c => CUD.cocoa(c), 2), q.x, q.y + 8, 0, 1.1); for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1; ctx.globalAlpha = (1 - u) * 0.5 * Math.min(1, u * 6); cuPut(this.smoke(i % 3), q.x + 19 + Math.sin(t * 2 + i * 2) * 4 * u, q.y - 32 - u * 34, u * 2 + i, 0.05 + u * 0.09); } ctx.globalAlpha = 1; Lumen.lamp(q.x, q.y - 14, 90, '#ffc070', 0.6); }
  },
  hero(st, h, t) {
    const S = 1.3, id = h.id, ride = st.ph === 'ride', x = h.x, y = h.y - h.z, live = G.mode === 'play', won = st.ph === 'party'; if (st.s.gone && h.on !== false) return; if (!h.z) this.shade(x - 2, h.y + 2, 17, 7, 0.28);
    const up = Math.abs(h.vx) + Math.abs(h.vy), o = { s: S, face: h.face, vx: live && !ride ? h.vx * 0.5 : 0, shade: false, rot: ride ? clamp(h.lean, -1, 1) * 0.16 : clamp(h.vx * 0.0003, -0.12, 0.12), mood: h.down ? 'sad' : h.on !== false || (ride && st.s.air) ? 'wow' : won ? 'happy' : h.tired > 0 ? 'sleepy' : h.sweep ? 'fierce' : null, stun: h.down > 0.4 };
    if (st.ph === 'push') { o.pose = 'push'; o.mood = h.push ? 'fierce' : null; o.vx = h.push ? 120 + st.s.vx * 0.4 : 0; GAMES.hero(id, x, h.y, o); this.broom(x - 10, h.y - 10, x - 32, h.y - 48, id); return; }
    if (ride || h.on !== false) { o.air = false; o.vx = 0; o.hands = ride ? (id ? [[-15, -26 + Math.sin(t * 13) * 2], [13, -30 + Math.sin(t * 11) * 3]] : [[-13, -30 + Math.sin(t * 12) * 3], [15, -26 + Math.sin(t * 10) * 2]]) : [[-14, -30], [14, -30]]; o.face = 1; GAMES.hero(id, x, y, o); return; }
    if (won) { o.pose = 'cheer'; GAMES.hero(id, x, y - Math.abs(Math.sin(t * 6 + id)) * 12, o); return; }
    if (h.sweep) { const k = Math.sin(h.ph) * 8, hx = x + 36 + k, hy = h.y + 4 - k * 0.25; o.hands = [[7, -9], [14, -15]]; o.gaze = [0.8, 0.5]; o.rot = 0.13; GAMES.hero(id, x, y, o); this.broom(hx, hy, x + 4, h.y - 34, id, true); } else { this.broom(x - h.face * 8, h.y - 6, x - h.face * 26, h.y - 50, id); GAMES.hero(id, x, y, o); }
    if (up > 60 && live && !Quill.scouting && Math.random() < 0.16) FX.smoke(x - Math.sign(h.vx) * 9, h.y + 2, 1, 'rgba(255,255,255,0.7)', 4); if (live && (h.arm < 0.98 || h.tired > 0)) HUD.meter(x, h.y - 70, 36, h.arm, h.tired > 0 ? '#d0553a' : PCOL[id]);
  },
  // its head at (x0, y0), the stick towards (x1, y1). On the ice (on) the head lies flat
  broom(x0, y0, x1, y1, id, on) { cuPut(cuArt('Brm' + id, 40, 70, 20, 58, c => CUD.broom(c, id ? '#3f6d94' : '#b0533a', 50), 2), x0, y0, (Math.atan2(y1 - y0, x1 - x0) + 1.571) * (on ? 0.82 : 1)); },

  drawTop() {
    GAMES.front(); const t = reduceMotion ? 0 : G.clock, k = cuPart(Math.max(0, Cam.cx)); const [l, r] = this.caveAt(), a = l < W && r > 0 ? (l > 0 ? [-9, l] : r < W ? [r, W + 9] : null) : [-9, W + 9]; if (a) { ctx.save(); ctx.beginPath(); ctx.rect(a[0], -9, a[1] - a[0], H + 18); ctx.clip(); WINTER.snow(t, k === 2 ? 130 : k === 6 ? 150 : 80, 0.8, k === 6 ? 330 : 36); ctx.restore(); } // (none in the cave)
    // the cave's roof hangs into the picture, from its mouth to where the sky opens again
    Quill.bare(() => { const [X0, X1] = this.caveAt(); if (X0 > W + 120 || X1 < -120) return; const sp = GAMES.pic('cuRoof', 960, 150, 1, (c, w, h) => CUD.roof(c, w, h)), o = ((-Cam.cx * 1.25) % 960 + 960) % 960, l = Math.max(0, X0), r = Math.min(W, X1); if (!sp.wait) for (let x = o - 960; x < W; x += 960) { const p = Math.max(l, x), q = Math.min(r, x + 960), f = sp.width / 960; if (q > p) ctx.drawImage(sp, (p - x) * f, 0, (q - p) * f, sp.height, p, -34, q - p, 150); } for (const x of [X0, X1]) if (x > -160 && x < W + 160) cuPut(cuArt('Mou', 260, 210, 130, 60, c => CUD.mouth(c), 1.2), x, 0); });
  },
  hud() {
    const st = G.mst, s = st.s; if (G.mode !== 'play') return; HUD.count(0, (c, x, y) => { ctx.save(); ctx.translate(x, y + 10); ctx.scale(0.74, 0.74); WINTER.penguin(0, 0, 1, { col: 1, pose: 'flap' }); ctx.restore(); }, st.n); if (st.strikes) HUD.count(1, (c, x, y) => Quill.bare(() => cuPut(cuArt('Pin_0', 60, 80, 30, 70, d => WINTER.snowman(d, 0, 0, 52, 0), 2), x, y + 12, 0, 0.46)), st.strikes);
    st.h.forEach((h, i) => { const at = { at: [h.x, h.y - 66] }; if (st.ph === 'push') { if (!st.pushing || !st.pushing[i]) HUD.prompt(i, 'act', 'Hold: push!', at); } else if (st.ph === 'slide' && h.on === false && !h.down) { if (h.sw < 1.2 && s.x < 4000) { const dx = h.x + 26 - s.x, good = dx > 10 && dx < 200 && Math.abs(h.y - s.y) < 90; if (good) HUD.prompt(i, 'act', 'Hold: sweep!', at); else HUD.prompt(i, 'right', 'Get in front!', at); } } else if (st.ph === 'ride' && st.t < 3.4) HUD.prompt(i, ['jump', 'down'], 'Lean!', { at: [h.x + (i ? 46 : -46), h.y - h.z - 60] }); });
  },
});
