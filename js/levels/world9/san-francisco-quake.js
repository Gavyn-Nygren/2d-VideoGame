/* Pip & Bo - 9-2 San Francisco 1906 Quake (rebuilt Dec 2026, team): five in the morning on Nob Hill, and the ground wakes up.
     1 Nob Hill       a quiet street; then it breaks into slabs that tip under your feet, and falls away behind the pair
     2 The Plank      a crack too wide to jump: hold the rope (action) and the plank stays up while the other one crosses
     3 Hotel Grand    six floors that sway: everything on wheels rolls about. Push the wardrobe out together, hold the
                      second plank for each other, up to the roof
     4 Timber!        the hotel tips over with both of them on it: run against the turn, from the roof onto its side. It
                      falls right across the valley and is the bridge to the next hill
     5 The Blanket    a runaway cable car. The pair stands on its roof with a blanket between them and catches whoever
                      jumps; too far apart and it slips out of their hands
     6 The Ferry      off the end of the rails, onto the boat
   Nobody gets hurt: who misses the blanket lands in the hay cart that follows. Medals: rescued (people and pets), falls.
   Own step on js/levels/world11/games-kit.js. All ground is made of segments (left end, right end) that may move and turn;
   a hero stands at a place s on one (h.g, h.s) and goes wherever it goes. The hotel is a frame: its floors are kept in its
   own coordinates (0, 0 the left foot, y up is negative) and sfqAt turns them into the level's. */
'use strict';

const SFQ = {
  S: 1.2, G: 1900, run: 240, jump: 640, gap: [3200, 3524], y: 900,
  hotel: { x: 3660, w: 580, h: 112, n: 6 }, plank2: [300, 490], hill: 4912, blanket: 118, car: 300, v: 318, end: 14000,
  parts: [['Nob Hill', '5:12 in the morning'], ['Hold the plank!', 'One holds, the other crosses'], ['Hotel Grand', 'Up, quick, it sways'], ['TIMBER!', 'Stay on top'], ['Runaway cable car', 'Keep the blanket between you'], ['The last ferry', '']],
  // who jumps, when the car is at x: [x, how far along the roof (-1..1), kind]
  drops: [[5800, 0], [6200, -0.5], [6580, 0.5], [6960, 0.1], [7320, -0.7], [7700, 0.6], [8040, 0], [8360, -0.4], [8700, 0.75], [9100, 0.2], [9340, -0.2], [9800, -0.75], [10140, -0.1], [10460, 0.65], [10780, 0.1], [11060, -0.55], [11320, -0.8], [11660, 0.3], [11960, 0.8], [12260, 0.2], [12520, -0.35], [12780, 0]],
};
SFQ.roof = -SFQ.hotel.h * SFQ.hotel.n; SFQ.foot = [SFQ.hotel.x + SFQ.hotel.w, SFQ.y];
// the first hill, down to the crack; the second one, in blocks: a crossing, a steep piece, a crossing
const sfqHill = x => { const u = clamp((x - 420) / 2560, 0, 1); return 610 + (SFQ.y - 610) * u * u * (3 - 2 * u); };
const sfqHill2 = x => { const n = clamp((x - 5320) / 900, 0, 9), i = Math.floor(n), u = clamp((n - i) / 0.62, 0, 1); return SFQ.y - SFQ.hotel.w + (i + u * u * (3 - 2 * u)) * 118 + Math.sin(n * 12.566) * 4; };
(() => {
  const LV = LEVELS.find(l => l.name === 'San Francisco 1906 Quake'); for (const k of ['rooms', 'legend', 'ownHUD', 'roomWord', 'switches']) delete LV[k];
  Object.assign(LV, {
    big: true, noTiles: true, ownStep: true, switches: {}, signs: [], cam: { zoom: 1, min: 0.5, leash: false }, map: GAMES.field(440, 60), recordName: 'San Francisco 1906 Quake 2', act: { label: 'hold the rope' },
    theme: { look: { day: 0.98, dayCol: '#ffe9dc', rays: 0.12, bloom: 0.36, vignette: 0.26, soft: 0.1, deep: 0, mist: 0, haze: 0 } },
    tip: 'The ground is waking up. Hold on to each other’s planks, and catch everyone you can!',
    howTo: ['A crack too wide? One holds the rope, the other crosses.', 'On the cable car you carry a blanket between you. Stay close.'],
  });
})();
Object.assign(Sfx.extra, {
  sfqQuake() { this.noise(2.2, { f: 190, to: 60, vol: 0.3 }); this.tone(48, 2, 'sawtooth', 0.1, 32); }, sfqCrack() { this.noise(0.22, { f: 1700, to: 260, vol: 0.16 }); this.tone(120, 0.14, 'square', 0.05, 50); }, sfqSlam() { this.noise(1.1, { f: 900, to: 60, vol: 0.34 }); this.tone(70, 0.9, 'sawtooth', 0.14, 26); }, sfqCreak() { this.tone(170, 0.4, 'sawtooth', 0.03, 120); this.tone(260, 0.3, 'triangle', 0.03, 190); },
  sfqBell() { for (const d of [0, 0.16]) { this.tone(1180, 0.5, 'triangle', 0.07, 1150, d); this.tone(2360, 0.3, 'sine', 0.035, 2300, d); } }, sfqCatch(n) { const k = Math.pow(2, Math.min(12, n || 0) / 12); this.tone(300 * k, 0.16, 'triangle', 0.1, 620 * k); this.noise(0.08, { f: 700, to: 1500, vol: 0.05 }); }, sfqMiss() { this.tone(330, 0.3, 'triangle', 0.06, 180); this.noise(0.18, { f: 900, to: 400, vol: 0.06 }); }, sfqMew() { this.tone(760, 0.26, 'triangle', 0.07, 980); this.tone(980, 0.2, 'triangle', 0.05, 640, 0.18); },
  sfqPiano() { [262, 311, 370, 440].forEach((f, i) => this.tone(f * (0.97 + Math.random() * 0.06), 0.5, 'triangle', 0.045, f, i * 0.03)); }, sfqHorn() { this.tone(131, 1.3, 'sawtooth', 0.07, 131); this.tone(196, 1.3, 'triangle', 0.08, 196); }, sfqHeave() { this.noise(0.24, { f: 320, to: 180, vol: 0.09 }); }, sfqRail() { this.noise(0.05, { f: 2400, to: 900, vol: 0.03 }); },
});

MODES.quake = {
  medals: { bronze: 'Both on the ferry', goals: [{ key: 'saved', gold: 22, silver: 14, more: true, word: 'rescue' }, { key: 'falls', gold: 3, silver: 7, word: 'fall' }] },
  medalValues() { return { saved: G.mst.saved }; }, stats() { return [['Rescued', G.mst.saved + ' of ' + G.mst.total]]; },
  setup(st) {
    GAMES.hide(); const H = SFQ.hotel, F = [], seg = (x0, y0, x1, y1, o) => Object.assign({ x0, y0, x1, y1, a: Math.atan2(y1 - y0, x1 - x0), vx: 0, vy: 0, w: 0 }, o);
    Object.assign(st, { T: 0, part: -1, quake: 0, tear: -900, shake: 0, sway: 0, amp: 0, fall: 0, down: 0, saved: 0, falls: 0, pets: [], drops: [], sat: [], blanket: 0, sag: 0, end: 0, look: null, rubble: [] });
    // the street, in slabs
    st.slabs = []; for (let x = -200, i = 0; x < SFQ.gap[0] - 10; i++) { const c0 = i > 4 && i % 3 === 1 && x < SFQ.gap[0] - 520 ? 84 : 0, w = (i < 3 ? 260 : [190, 220, 180, 205][i % 4]) + c0 * 1.3, x1 = SFQ.gap[0] - x - w < 120 ? SFQ.gap[0] : x + w, crack = x1 < SFQ.gap[0] ? c0 : 0; st.slabs.push(Object.assign(seg(x, 0, x1 - crack, 0, { kind: 'slab', i }), { cx: (x + x1 - crack) / 2, hw: (x1 - crack - x) / 2, dy: 0, da: 0, wv: 0, ty: 0, ta: 0, ph: 'firm', t: 0, vy2: 0 })); x = x1; }
    st.ledge = seg(SFQ.gap[1], SFQ.y, H.x, SFQ.y, { kind: 'slab', ph: 'firm' });
    // the hotel: floors, stairs, the roof, its left side (that is up when it lies down)
    st.floors = []; st.stairs = []; for (let k = 0; k <= H.n; k++) { const left = k % 2 === 1, y = -k * H.h; st.floors.push(k === 0 || k === H.n ? { k, x0: 0, x1: H.w, y } : { k, x0: left ? 0 : 230, x1: left ? 350 : H.w, y }); if (k < H.n) st.stairs.push(left ? { k, a: 40, b: 230 } : { k, a: 540, b: 350 }); }
    st.fseg = []; for (const f of st.floors) if (f.k === 2) { for (const [a, b] of [[f.x0, SFQ.plank2[0]], [SFQ.plank2[1], f.x1]]) st.fseg.push({ kind: 'floor', k: 2, L: [a, f.y, b, f.y] }); } else st.fseg.push({ kind: f.k === H.n ? 'roof' : 'floor', k: f.k, L: [f.x0, f.y, f.x1, f.y] });
    for (const s of st.stairs) { const up = s.b > s.a, y0 = -s.k * H.h, y1 = y0 - H.h; st.fseg.push({ kind: 'stair', k: s.k, up, L: up ? [s.a, y0, s.b, y1] : [s.b, y1, s.a, y0] }); } st.side = { kind: 'side', L: [0, 0, 0, SFQ.roof], off: true }; for (const f of [...st.fseg, st.side]) Object.assign(f, { x0: 0, y0: 0, x1: 1, y1: 0, a: 0, vx: 0, vy: 0, w: 0 });
    st.planks = [{ x0: SFQ.gap[0], x1: SFQ.gap[1], y: SFQ.y, ropes: [SFQ.gap[0] - 50, SFQ.gap[1] + 46], up: 0, wob: 0, wv: 0, hold: -1 }, { hotel: true, near: [44, 72], x0: SFQ.plank2[0], x1: SFQ.plank2[1], y: -2 * H.h, ropes: [262, 514], up: 0, wob: 0, wv: 0, hold: -1 }]; for (const q of st.planks) q.seg = Object.assign(seg(q.x0, q.y, q.x1, q.y), { kind: 'plank', q });
    // what rolls about: [floor, x, half its width, height, kind]
    st.stuff = [[0, 300, 40, 44, 'piano'], [3, 150, 34, 34, 'tub'], [3, 270, 24, 40, 'cart'], [4, 430, 40, 44, 'piano'], [5, 200, 44, 30, 'bed']].map(([k, x, hw, h, kind], i) => ({ k, x, hw, h, kind, v: 0, i, t: 0 })); st.robe = { x: 176, v: 0, gone: 0, y: 0, vy: 0, push: 0 };
    st.car = { x: SFQ.hill + 306, v: 0, go: 0, ph: 0, a: 0, seg: seg(0, 0, 1, 0, { kind: 'car' }), jump: 0, vy: 0, y: 0 }; st.hill = seg(SFQ.hill, sfqHill2(SFQ.hill), SFQ.hill + 404, sfqHill2(SFQ.hill), { kind: 'hill' });
    // cats, dogs and parrots, each on something: trunks on the pavement, the stairs, the ball of the banister, the bath, the piano, the bed
    const pet = (k, on, o) => st.pets.push(Object.assign({ k, on, i: st.pets.length, up: 0, by: -1, t: 0, hop: 1 }, o)); for (const [x, k] of [[1010, 'cat'], [1790, 'dog'], [2660, 'cat']]) { const n = st.slabs.findIndex(q => x < q.x1), w = st.slabs[n].hw * 2, s = n % 3 ? w * 0.5 : w * (n & 1 ? 0.28 : 0.8); st.slabs[n].trunk = s; pet(k, 'slab', { n, s, up: 45 }); }
    pet('cat', 'room', { f: 0, x: 470, up: 41 }); pet('parrot', 'room', { f: 1, x: 36, up: 52 }); pet('dog', 'stuff', { n: 1, up: 22 }); pet('cat', 'stuff', { n: 3, dx: 6, up: 48 }); pet('parrot', 'stuff', { n: 4, dx: -43, up: 59 }); pet('cat', 'room', { f: 6, x: 446 });
    st.drops = SFQ.drops.map(([x, u], i) => ({ x, u, i, t: -1, k: ['lady', 'cook', 'cop', 'kid', 'goat', 'granny', 'cat', 'baker'][(i * 3 + (i >> 2)) % 8], done: 0, bx: x + u * 128 + SFQ.v * 1.35 * 0.96 + 26, by: sfqHill2(x) - 330 - (i % 3) * 26 })); st.total = st.pets.length + st.drops.length;
    st.h = [0, 1].map(i => ({ id: i, x: 150 - i * 60, y: 610, vx: 0, vy: 0, g: null, s: 0, run: 0, face: 1, co: 0, buf: 0, out: 0, stun: 0, hold: 0, push: 0, ph: 0, spin: 0, dropT: 0, safe: null, hot: 0 })); this.place(st, 0); for (const h of st.h) { h.g = st.slabs[1]; h.s = h.x - h.g.x0; } this.cam(st, Infinity);
  },

  // ----- the ground
  // a place in the hotel (its own coordinates) in the level's
  at(st, x, y) { const H = SFQ.hotel; if (st.fall > 0) { const c = Math.cos(st.ang), s = Math.sin(st.ang), X = x - H.w; return [SFQ.foot[0] + X * c - y * s, SFQ.foot[1] + X * s + y * c]; } const c = Math.cos(st.sway), s = Math.sin(st.sway), X = x - H.w / 2; return [H.x + H.w / 2 + X * c - y * s, SFQ.y + X * s + y * c]; },
  local(st, x, y) { const H = SFQ.hotel, a = -st.sway, X = x - H.x - H.w / 2, Y = y - SFQ.y; return [X * Math.cos(a) - Y * Math.sin(a) + H.w / 2, X * Math.sin(a) + Y * Math.cos(a)]; },
  set(q, x0, y0, x1, y1, dt) { if (dt) { q.vx = ((x0 + x1) - (q.x0 + q.x1)) / 2 / dt; q.vy = ((y0 + y1) - (q.y0 + q.y1)) / 2 / dt; } q.x0 = x0; q.y0 = y0; q.x1 = x1; q.y1 = y1; q.a = Math.atan2(y1 - y0, x1 - x0); },
  place(st, dt) {
    const load = q => st.h.reduce((a, h) => a + (h.g === q && !h.out ? h.s / Math.max(1, q.x1 - q.x0) - 0.5 : 0), 0), any = q => st.h.some(h => h.g === q && !h.out);
    for (const q of st.slabs) { if (dt) { const broke = q.ph !== 'firm'; const ta = broke ? q.ta + load(q) * 0.22 : 0; q.wv += ((ta - q.da) * 60 - q.wv * 5) * dt; q.da += q.wv * dt; q.dy += ((broke ? q.ty + (any(q) ? 5 : 0) : 0) - q.dy) * Math.min(1, dt * 7); if (q.ph === 'sink') { q.t += dt; q.vy2 += (q.t < 0.55 ? 40 : 700) * dt; q.ty += q.vy2 * dt; q.dy = q.ty; q.ta += (q.i & 1 ? 0.25 : -0.3) * dt; } } const a = Math.atan2(sfqHill(q.cx + 40) - sfqHill(q.cx - 40), 80) + q.da, y = sfqHill(q.cx) + q.dy + (st.shake > 0 && q.ph !== 'firm' ? Math.sin(st.T * 40 + q.i) * st.shake * 2 : 0); this.set(q, q.cx - q.hw * Math.cos(a), y - q.hw * Math.sin(a), q.cx + q.hw * Math.cos(a), y + q.hw * Math.sin(a), dt); }
    st.ang = st.fall > 0 ? st.turn : 0; for (const f of [...st.fseg, st.side]) { const p = this.at(st, f.L[0], f.L[1]), r = this.at(st, f.L[2], f.L[3]); this.set(f, p[0], p[1], r[0], r[1], dt); }
    for (const q of st.planks) { const n = st.h.find(h => h.g === q.seg && !h.out), u = n ? n.s / (q.x1 - q.x0) : 0; if (dt) { q.up += ((q.hold >= 0 ? 1 : 0) - q.up) * Math.min(1, dt * (q.hold >= 0 ? 7 : 5)); q.wv += ((n ? Math.sin(Math.min(1, u) * Math.PI) * 0.11 + 0.012 : 0) - q.wob) * 90 * dt - q.wv * 3 * dt + (n && Math.abs(n.run) > 60 ? Math.sin(st.T * 17) * 1.6 * dt : 0); q.wob += q.wv * dt; } const a = (1 - q.up) * 1.25 + q.wob + Math.sin(st.T * 3) * 0.012, l = q.x1 - q.x0, x1 = q.x0 + Math.cos(a) * l, y1 = q.y + Math.sin(a) * l; if (q.hotel) { const p = this.at(st, q.x0, q.y), r = this.at(st, x1, y1); this.set(q.seg, p[0], p[1], r[0], r[1], dt); } else this.set(q.seg, q.x0, q.y, x1, y1, dt); q.seg.off = q.up < 0.55; }
    const c = st.car, X = c.x, a = Math.atan2(sfqHill2(X + 90) - sfqHill2(X - 90), 180); c.a += (a - c.a) * (dt ? Math.min(1, dt * 10) : 1); c.y = (sfqHill2(X - 80) + sfqHill2(X + 80)) / 2 + (c.fly || 0); const l = SFQ.car / 2, ca = Math.cos(c.a), sa = Math.sin(c.a), tx = X + sa * 82, ty = c.y - ca * 82; this.set(c.seg, tx - ca * l, ty - sa * l, tx + ca * l, ty + sa * l, dt);
  },
  // everything there is to stand on now
  ground(st) { const L = []; for (const q of st.slabs) if (q.ph !== 'sink' || q.t < 0.7) L.push(q); L.push(st.ledge, st.hill, st.car.seg); for (const q of st.planks) if (!q.seg.off && !(q.hotel && st.fall)) L.push(q.seg); if (st.fall) L.push(st.side, st.fseg.find(f => f.kind === 'roof')); else L.push(...st.fseg); return L; },
};

Object.assign(MODES.quake, {
  hero(st, h, dt, L) {
    const p = G.players[h.id], n = p.input; if (h.out > 0) { h.out -= dt; p.pendingJump = false; if (h.out <= 0 && !(st.fall && st.ang < 1.56)) this.again(st, h); else if (h.out <= 0) h.out = 0.1; return; }
    h.stun = Math.max(0, h.stun - dt); h.hot = Math.max(0, h.hot - dt); h.dropT -= dt; h.push = 0; if (p.pendingJump) { h.buf = 0.13; p.pendingJump = false; } else h.buf -= dt;
    const mv = h.stun > 0 || h.hold ? 0 : (n.right ? 1 : 0) - (n.left ? 1 : 0); if (mv) h.face = mv; h.co = h.g ? 0.09 : h.co - dt;
    if (h.g) {
      const g = h.g, len = Math.hypot(g.x1 - g.x0, g.y1 - g.y0), loose = g.kind === 'roof' || g.kind === 'side' || g.kind === 'floor', want = h.hold ? 0 : mv * SFQ.run + Math.sin(g.a) * (loose ? (st.fall ? 290 : 420) : mv || Math.abs(g.a) > 0.5 ? 90 : 0); h.run += clamp(want - h.run, -SFQ.run * 7 * dt, SFQ.run * 7 * dt); const s0 = h.s; h.s += h.run * dt; h.ph += Math.abs(h.run) * dt;
      if (g.kind === 'floor' && !st.fall) this.floorMove(st, h, g, s0, mv, n); if (h.g === g && (h.s < 0 || h.s > len)) this.edge(st, h, g, len, L);
      if (h.g) { const q = h.g, l = Math.max(1, Math.hypot(q.x1 - q.x0, q.y1 - q.y0)), u = h.s / l; h.x = q.x0 + (q.x1 - q.x0) * u; h.y = q.y0 + (q.y1 - q.y0) * u; h.vx = h.run * Math.cos(q.a) + q.vx; h.vy = h.run * Math.sin(q.a) + q.vy; if (q.off || q.ph === 'sink' && q.t > 0.7) h.g = null; else if (q.kind !== 'plank' && q.ph !== 'sink' && h.s > 16 && h.s < l - 16) h.safe = [q, h.s]; if (n.down && h.dropT <= 0 && (q.kind === 'floor' || q.kind === 'stair' || q.kind === 'roof' && !st.fall) && q.k > 0) { h.g = null; h.dropT = 0.25; } }
    }
    if (st.down > 0.6 && h.g && (h.g.kind === 'slab' || h.g.kind === 'plank')) return this.lost(st, h, 'Wait for me!'); // (rolled off the hotel, back on to the near side: no way over from there)
    if (h.buf > 0 && h.co > 0 && h.stun <= 0 && !h.hold) { h.buf = 0; h.co = 0; if (h.g) h.vy = Math.min(h.vy, h.g.vy); h.vy = Math.min(0, h.vy * 0.5) - SFQ.jump; h.g = null; h.up = true; Sfx.play('jump'); FX.dust(h.x, h.y, 0, 3); }
    if (!h.g) {
      h.vx += clamp((mv || h.stun > 0 ? mv * SFQ.run : 0) + (st.car.go && h.x > SFQ.hill ? st.car.v : 0) - h.vx, -1100 * dt, 1100 * dt); if (h.up && !n.jump && h.vy < -120) h.vy *= 0.86; if (h.vy >= 0) h.up = false; const x0 = h.x, y0 = h.y; h.vy = Math.min(900, h.vy + SFQ.G * dt); h.x += h.vx * dt; h.y += h.vy * dt; this.walls(st, h, x0, y0);
      if (st.fall && !st.car.go) { const e = h.y < this.top(st.car.seg, h.x) ? st.car.x + SFQ.car / 2 - 8 : st.hill.x1 - 2; if (h.x > e) { h.x = e; h.vx = 0; } } // (the car stands across the street: nobody jumps past it before it goes)
      let best = null, by = 1e9; const shut = !st.robe.gone && !st.fall, nook = shut && this.local(st, h.x, h.y)[0] < st.robe.x + 30; for (const q of L) { // (no way up past the wardrobe, not even with a good jump, from the front door when the house leans, or over the plank)
        if (h.x < q.x0 || h.x > q.x1 || Math.abs(q.a) > 1.15 || shut && (q.kind === 'stair' && q.k === 1 || q.kind === 'floor' && (q.k === 2 || q.k === 1 && nook) || q.kind === 'plank' && q.q.hotel) || q === h.off && h.dropT > 0 || h.dropT > 0 && q.k !== undefined && y0 > this.top(q, h.x) - 6) continue; const y = this.top(q, h.x), was = y - q.vy * dt; if (y0 <= was + 6 && h.y >= y && h.vy >= q.vy - 40 && y < by) { by = y; best = q; } }
      if (best) { const v = h.vy; h.g = best; h.s = (h.x - best.x0) / Math.max(1, best.x1 - best.x0) * Math.hypot(best.x1 - best.x0, best.y1 - best.y0); h.run = clamp(h.vx - best.vx, -330, 330); h.y = by; if (v > 260) { FX.dust(h.x, h.y, 0, v > 620 ? 8 : 4, '#e8d8cc'); Sfx.play('land'); } if (best.kind === 'slab') best.wv += (h.s / Math.max(1, best.x1 - best.x0) - 0.5) * Math.min(1.6, v / 380); }
      const low = h.x < SFQ.gap[1] + 200 ? sfqHill(h.x) + 300 : h.x < SFQ.hill - 20 ? SFQ.y + 330 : sfqHill2(h.x) + 40; if (h.y > low) this.lost(st, h, st.car.go ? 'Whoops!' : 'Whoa!');
    }
  },
  top: (q, x) => q.y0 + (q.y1 - q.y0) * (x - q.x0) / Math.max(1, q.x1 - q.x0),
  // off the end of a piece of ground: onto the next one if it is about level, against it if it is higher, else down
  edge(st, h, g, len, L) {
    const R = h.s > len, X = R ? g.x1 : g.x0, Y = R ? g.y1 : g.y0;
    if (g.kind === 'stair') { const up = g.up === R, k = g.k + (up ? 1 : 0), x = up ? st.stairs[g.k].b : st.stairs[g.k].a, f = st.fseg.find(q => q.kind !== 'stair' && q.k === k && x >= q.L[0] - 1 && x <= q.L[2] + 1); h.g = f; h.s = clamp(x - f.L[0] + (R ? 2 : -2), 1, f.L[2] - f.L[0] - 1); return; }
    if (g.kind === 'floor') { const a = g.L[0] <= 0 && !R, b = g.L[2] >= SFQ.hotel.w && R; if (g.k === 0 && a) { h.g = st.ledge; h.s = SFQ.hotel.x - SFQ.gap[1] - 2; return; } if (a || b) { h.s = clamp(h.s, 9, len - 9); h.run = 0; return; } }
    if (g.kind === 'car' && (st.car.go || R)) { h.s = clamp(h.s, 9, len - 9); h.run = 0; return; } // (the brass rail at both ends of the roof: only a jump goes over it)
    if (g === st.ledge && R && !st.fall) { h.g = st.fseg[0]; h.s = 2; return; } // (in at the door; once the hotel has fallen over there is only the drop)
    if (g === st.hill && R) { h.s = len - 1; h.run = 0; return; } // (the end of the street)
    if (g.kind === 'roof' && !R) { if (st.fall && st.ang > 0.45) { h.g = st.side; h.s = -SFQ.roof + h.s; return; } h.s = 6; h.run = Math.max(0, h.run); return; }
    if (g.kind === 'roof' && R && st.ang < 0.2) { h.s = len - 6; h.run = Math.min(0, h.run); return; }
    if (g.kind === 'side' && R && st.ang < 1.45) { h.g = st.fseg.find(f => f.kind === 'roof'); h.s = h.s - len; return; }
    const q = L.find(q => q !== g && Math.abs((R ? q.x0 : q.x1) - X) < 15 && Math.abs((R ? q.y0 : q.y1) - Y) < (g.kind === 'plank' ? 44 : 21)); if (q) { const l = Math.hypot(q.x1 - q.x0, q.y1 - q.y0); h.g = q; h.s = R ? Math.min(l, h.s - len + 1) : Math.max(0, l + h.s - 1); return; }
    if (g.kind !== 'car' && L.some(q => q !== g && Math.abs((R ? q.x0 : q.x1) - X) < 15 && (R ? q.y0 : q.y1) < Y && (R ? q.y0 : q.y1) > Y - 170)) { h.s = R ? len : 0; h.run = 0; return; }
    h.x = X + (R ? 2 : -2); h.y = Y; h.vx = h.run * Math.cos(g.a) + g.vx; h.vy = h.run * Math.sin(g.a) + Math.max(0, g.vy); h.g = null; h.off = g;
  },
  // a hotel floor: the foot of the stairs, things on wheels, the wardrobe
  floorMove(st, h, g, s0, mv, n) {
    const x0 = s0 + g.L[0]; let x = h.s + g.L[0]; const s = st.stairs[g.k];
    if (g.k === 1 && !st.robe.gone) { const e = st.robe.x + 36; if (x0 >= e - 2 && x < e + (mv < 0 ? 7 : 0)) { x = e; h.s = x - g.L[0]; h.run = st.robe.push === 2 ? -112 : 0; if (mv < 0) h.push = -1; } }
    for (const q of st.stuff) if (q.k === g.k && !q.off) { const d = x - q.x, r = q.hw + 13; if (Math.abs(d) >= r) continue; const e = d < 0 ? -1 : 1; if (q.v * e > 75 && h.hot <= 0) { h.stun = 0.35; h.hot = 1.1; h.run = q.v * 1.3; h.g = null; h.vy = -260; h.vx = q.v * 1.2 + g.vx; h.x = g.x0 + (x - g.L[0]); FX.word(q.kind === 'piano' ? 'Plonk!' : 'Oof!', h.x, h.y - 50, '#ffffff', 22); Sfx.play(q.kind === 'piano' ? 'sfqPiano' : 'bonk'); rumble(h.id, 0.5, 0.5, 150); q.v *= 0.5; return; } x = q.x + e * r; h.s = clamp(x - g.L[0], 2, g.L[2] - g.L[0] - 2); if (mv === -e) { q.v += mv * 260 * DT; h.push = mv; } }
    if (s && !n.down && mv === (s.b > s.a ? 1 : -1) && (x0 - s.a) * mv <= 3 && (x - s.a) * mv >= -3) { const q = st.fseg.find(f => f.kind === 'stair' && f.k === g.k); h.g = q; h.s = q.up ? 2 : Math.hypot(q.L[2] - q.L[0], q.L[3] - q.L[1]) - 2; }
  },
  // the hotel's outer walls, from inside and from outside (the door is on the left of the ground floor); tops of rolling things
  walls(st, h, x0, y0) {
    if (st.fall || h.x < SFQ.hotel.x - 120 || h.x > SFQ.foot[0] + 160) return; const H = SFQ.hotel, [a, b] = this.local(st, x0, y0), [x, y] = this.local(st, h.x, h.y); if (b < SFQ.roof - 2 || b > 6) return; const door = b > -84; let nx = x;
    if (a > 0 && a < H.w) { nx = clamp(x, door ? -30 : 11, H.w - 11); for (const q of st.stuff) if (!q.off && Math.abs(nx - q.x) < q.hw + 9 && h.vy > 0) { const t = -q.k * H.h - q.h; if (b <= t + 8 && y >= t) { h.vy = -430; h.up = false; h.y = y0 - 1; q.t = 1; Sfx.play(q.kind === 'piano' ? 'sfqPiano' : 'pmpBounce'); FX.dust(h.x, h.y, 0, 4); } } } else if (a <= 0 && !door) nx = Math.min(x, -11); else if (a >= H.w) nx = Math.max(x, H.w + 11);
    const e = st.robe.x + 36; if (!st.robe.gone && a >= e - 1 && nx < e && y < -H.h + 6 && y > -2 * H.h) nx = e; // (nobody jumps past the wardrobe: it takes two)
    if (nx !== x) { h.x += (nx - x); h.vx = 0; }
  },
  lost(st, h, word) { if (h.out) return; h.out = 0.8; h.g = null; h.hold = 0; G.falls++; st.falls++; Sfx.play('die'); rumble(h.id, 0.8, 0.5, 220); FX.word(word, h.x, h.y - 60, PCOL[h.id], 26); FX.smoke(h.x, h.y - 10, 8, 'rgba(210,190,190,0.8)', 14); },
  again(st, h) {
    const o = st.h[1 - h.id]; let q = h.safe && h.safe[0], s = h.safe && h.safe[1]; const bad = q => !q || q.off || q.ph === 'sink' || q.kind === 'slab' && q.x1 < st.tear + 160 || (st.fall && (q.kind === 'slab' || q.kind === 'plank' || q.kind === 'floor' || q.kind === 'stair' || q.kind === 'roof')) || st.car.go && q.kind !== 'car';
    if (bad(q)) { if (!o.out && o.safe && !bad(o.safe[0])) [q, s] = o.safe; else if (st.car.go) { q = st.car.seg; s = 150; } else if (st.fall) { q = st.side; s = 520; } else { q = st.slabs.find(z => z.ph !== 'sink' && z.x0 > st.tear + 120) || (st.tear < SFQ.gap[0] - 100 ? st.slabs[st.slabs.length - 1] : st.ledge); s = 40; } }
    if (st.fall && q.kind === 'side') s = clamp(s, 420, 640); Object.assign(h, { out: 0, g: q, s, run: 0, vx: 0, vy: 0, stun: 0, hold: 0, hot: 1, x: q.x0, y: q.y0 }); const u = s / Math.max(1, Math.hypot(q.x1 - q.x0, q.y1 - q.y0)); h.x = q.x0 + (q.x1 - q.x0) * u; h.y = q.y0 + (q.y1 - q.y0) * u; FX.glint(h.x, h.y - 20); burst(h.x, h.y - 16, 'rgba(255,255,255,0.9)', 10);
  },

  step(dt) {
    const st = G.mst, H = SFQ.hotel, c = st.car, on = st.h.filter(h => !h.out), last = Math.min(...(on.length ? on : st.h).map(h => h.x)), far = Math.max(...st.h.map(h => h.x)); st.T += dt; st.shake = Math.max(0, st.shake - dt * 0.7);
    if (!st.quake && (far > 640 || st.T > 6)) { st.quake = 0.001; Sfx.play('sfqQuake'); fxShake(0.8); st.shake = 2; Lumen.flash('#ffe0c8', 0.25); HUD.chapter('EARTHQUAKE!', 'Run down the hill'); for (const h of st.h) if (h.g) { h.vy = -300; h.g = null; } } if (st.quake) st.quake += dt;
    // aftershocks, and how the hotel sways
    if (st.quake > 4 && st.T % 7.5 < dt && !c.go) { st.shake = 1; Sfx.play('sfqQuake'); fxShake(0.35); } const deep = clamp(Math.max(...st.h.map(h => (h.x > H.x - 40 && !st.fall ? (SFQ.y - h.y) / -SFQ.roof : 0))), 0, 1); st.amp += ((far > H.x - 60 ? 0.026 + deep * 0.06 : 0.006) - st.amp) * dt * 0.8; st.sway = st.quake ? Math.sin(st.T * 1.25) * st.amp : 0;
    for (const q of st.slabs) { if (q.ph === 'firm' && st.quake && Math.abs(q.cx - 620) < st.quake * 1500 && q.x1 < SFQ.gap[0] - 6) { q.ph = 'broken'; q.ty = ((q.i * 7) % 5 - 2) * 11; q.ta = ((q.i * 5) % 7 - 3) * 0.026; q.wv = 1.2; FX.dust(q.x0, q.y0, 0, 5, '#d8c4b8'); if (q.i % 2) Sfx.play('sfqCrack'); } if (q.ph !== 'sink' && q.x1 < st.tear) { q.ph = 'sink'; q.t = 0; Sfx.play('sfqCrack'); FX.dust((q.x0 + q.x1) / 2, q.y0, 0, 10, '#d8c4b8'); fxShake(0.14); } }
    if (st.quake > 1.4) { const gap = last - st.tear, stop = last < SFQ.gap[1] - 4 ? SFQ.gap[0] - 260 : SFQ.gap[0] + 20, v = gap > 900 ? 420 : gap > 560 ? 235 : gap > 330 ? 140 : 70; st.tear = Math.min(stop, st.tear + v * dt); }
    this.planks(st, dt); this.stuffStep(st, dt); this.fallStep(st, dt); this.carStep(st, dt); this.place(st, dt); if (st.pop) { st.pop = 0; for (const h of st.h) if (h.g) { h.x = h.g.x0 + (h.g.x1 - h.g.x0) * clamp(h.s / 672, 0, 0.99); h.y = Math.min(h.y, this.top(h.g, h.x)) - 2; h.vy = -330; h.vx = h.run; h.g = null; } }
    const L = this.ground(st); for (const h of st.h) this.hero(st, h, dt, L);
    this.petStep(st, dt);
    const at = c.go ? 4 : st.fall ? 3 : far > H.x + 20 ? 2 : far > SFQ.gap[0] - 260 ? 1 : 0; if (at > st.part) { st.part = at; HUD.chapter(...SFQ.parts[at]); }
    st.h.forEach((h, i) => { const p = G.players[i]; GAMES.at(i, h.x, h.y); p.vx = h.vx; p.vy = h.vy; p.grounded = !!h.g; p.alive = !h.out; }); const inn = !st.fall && st.h.some(h => { const [x, y] = this.local(st, h.x, h.y); return !h.out && x > -46 && x < H.w + 10 && y > SFQ.roof - 10; }); st.face = clamp((st.face === undefined ? 1 : st.face) + (inn ? -2.4 : 3) * dt, 0, 1); this.cam(st, 5);
  },
  // where a pet's feet are (and how what it stands on leans)
  petAt(st, q) {
    if (q.on === 'slab') { const g = st.slabs[q.n] || st.ledge, c = Math.cos(g.a), s = Math.sin(g.a); return [g.x0 + c * q.s + s * q.up, g.y0 + s * q.s - c * q.up, g.a]; }
    if (q.on === 'hay') { const x = st.car.x - 262 - 46 + q.n * 17; return [x, sfqHill2(x) - 38, 0]; }
    const z = st.stuff[q.n]; return [...(q.on === 'stuff' ? this.at(st, z.x + (q.dx || 0), -z.k * SFQ.hotel.h - q.up) : this.at(st, q.x, -q.f * SFQ.hotel.h - q.up)), st.fall ? st.ang : st.sway];
  },
  // a pet leaps on to the next stones when its own go down, and into the hay cart when the hotel falls; who touches one takes it along
  petStep(st, dt) {
    const leap = (q, on, n, o) => { q.w = this.petAt(st, q); q.t = 0; Object.assign(q, { on, n, up: 0, hop: 0 }, o); }; let hay = 0;
    for (const q of st.pets) {
      if (q.by >= 0) { q.t += dt; continue; } if (q.on === 'hay') hay++;
      if (q.hop < 1) { q.hop = q.hop < 0 ? Math.min(0, q.hop + dt) : Math.min(1, q.hop + dt / (q.on === 'hay' ? 1.3 : 0.6)); if (q.hop === 1) FX.dust(...this.petAt(st, q).slice(0, 2), 0, 4); continue; }
      if (st.fall && q.on !== 'hay') { hay++; leap(q, 'hay', hay, { hop: -0.12 - hay * 0.16, out: q.f === 6 }); continue; } if (q.on === 'hay') continue;
      if (q.on === 'slab' && st.slabs[q.n] && st.slabs[q.n].ph === 'sink') { let n = q.n + 1; while (st.slabs[n] && st.slabs[n].ph === 'sink') n++; const g = st.slabs[n]; leap(q, 'slab', n, { s: g ? g.hw * 0.7 + q.i * 16 : 60 + q.i * 30 }); Sfx.play('sfqMew'); continue; }
      const w = this.petAt(st, q); for (const h of st.h) if (!h.out && q.by < 0 && Math.hypot(h.x - w[0], h.y - w[1]) < 38) { q.by = h.id; q.t = 0; q.w = w; this.saved(st, w[0], w[1] - 36, { cat: 'Mew!', dog: 'Woof!', parrot: 'Squawk!' }[q.k]); Sfx.play('sfqMew'); }
    }
  },
  saved(st, x, y, word) { st.saved++; FX.word(word, x, y - 20, '#ffe08a', 24); FX.sparks(x, y, 10, '#ffe08a', null, 0, 220); FX.glint(x, y); },
  planks(st, dt) {
    st.h.forEach(h => { h.hold = 0; }); for (const q of st.planks) { q.hold = -1; if (q.hotel && st.fall) continue; st.h.forEach((h, i) => { if (h.out || !h.g || h.g === q.seg || !G.players[i].input.act || q.hold >= 0) return; const [x, y] = q.hotel ? this.local(st, h.x, h.y) : [h.x, h.y]; if (Math.abs(y - q.y) > 40) return; const r = q.ropes.findIndex((r, i) => Math.abs(x - r) < (q.near ? q.near[i] : 32) && !(q.near && i && h.g.kind !== 'floor')); // (in the hotel: anywhere on that landing, the stairs begin right beside the rope)
      if (r >= 0) { q.hold = i; q.side = r; h.hold = 1; h.face = r ? -1 : 1; } }); if ((q.hold >= 0) !== !!q.was) { q.was = q.hold >= 0; Sfx.play('sfqCreak'); } }
  },
  stuffStep(st, dt) {
    if (st.fall) return; const H = SFQ.hotel; for (const q of st.stuff) { const f = st.floors[q.k], a = q.k === 4 && q.x > 230 ? 230 : f.x0, b = f.x1; q.v += Math.sin(st.sway) * SFQ.G * 0.95 * dt; q.v *= Math.exp(-dt * 0.5); q.x += q.v * dt; q.t = Math.max(0, q.t - dt * 3); if (q.x - q.hw < a + 4) { q.x = a + 4 + q.hw; if (q.v < -60) this.bump(st, q); q.v *= -0.35; } if (q.x + q.hw > b - 4) { q.x = b - 4 - q.hw; if (q.v > 60) this.bump(st, q); q.v *= -0.35; } }
    const r = st.robe; if (!r.gone) { const n = st.h.filter(h => h.push < 0 && h.g && h.g.k === 1 && h.g.kind === 'floor' && Math.abs(this.local(st, h.x, h.y)[0] - r.x - 36) < 10).length; r.push = n; if (n === 2 || n && st.h.some(h => h.g && h.g.k > 1)) { r.x -= 110 * dt; if (st.T % 0.3 < dt) { Sfx.play('sfqHeave'); fxShake(0.06); } } if (r.x < 14) { r.gone = 0.001; const w = this.at(st, r.x, -H.h - 40); r.wx = w[0]; r.wy = w[1]; Sfx.play('sfqCrack'); FX.shards(w[0], w[1], 18, ['#bfe6f0', '#8a5a3c', '#ffffff'], 380); FX.word('CRASH!', w[0] + 30, w[1] - 50, '#ffe08a', 30); fxShake(0.25); } } else if (r.gone < 3) { r.gone += dt; r.wx -= 130 * dt; r.vy += SFQ.G * 0.6 * dt; r.wy += r.vy * dt; if (r.wy > SFQ.y - 20 && !r.done) { r.done = 1; r.vy = 0; Sfx.play('sfqSlam'); FX.shards(r.wx, SFQ.y - 10, 22, ['#8a5a3c', '#b5794a', '#5a3428'], 420); FX.dust(r.wx, SFQ.y, 0, 14); } }
  },
  bump(st, q) { const w = this.at(st, q.x, -q.k * SFQ.hotel.h); if (!Cam.see(w[0], w[1], 60)) return; Sfx.play(q.kind === 'piano' ? 'sfqPiano' : 'sfqCrack'); FX.dust(w[0], w[1], 0, 4); fxShake(0.06); },
  // timber: it leans, stops, and then goes over to the right in about four seconds
  fallStep(st, dt) {
    const up = st.h.every(h => !h.out && h.g && h.g.kind === 'roof'); if (!st.fall) { st.ready = up ? (st.ready || 0) + dt : 0; if (st.ready > 0.35) { st.fall = 0.001; st.turn = st.sway; Sfx.play('sfqQuake'); fxShake(0.6); } return; }
    if (st.down) { st.down += dt; return; } st.fall += dt; const u = clamp((st.fall - 0.9) / 3.7, 0, 1); st.turn = u ? Math.PI / 2 * (0.1 * u + 0.9 * Math.pow(u, 2.3)) + 0.02 : 0.02 * Math.sin(st.fall * 9); if (st.fall % 0.55 < dt) Sfx.play('sfqCreak'); if (st.fall % 0.12 < dt) { const w = this.at(st, SFQ.hotel.w, -Math.random() * 300); FX.dust(w[0], w[1], 0, 3, '#e0cfc4'); }
    if (u >= 1) { st.turn = Math.PI / 2; st.down = 0.001; Sfx.play('sfqSlam'); fxShake(1); Cam.kick(0, 14); Lumen.flash('#ffe8d0', 0.4); for (let i = 0; i < 16; i++) FX.dust(SFQ.foot[0] + i * 44, SFQ.y - 30, i & 1 ? 1 : -1, 9, '#e0cfc4'); FX.shards(SFQ.foot[0] + 600, SFQ.y - 300, 30, ['#b8674a', '#e0b090', '#bfe6f0'], 520); HUD.chapter('A bridge!', 'Over to the cable car'); st.pop = 1; }
  },
  // the cable car: off when both stand on its roof
  carStep(st, dt) {
    const c = st.car, on = st.h.map(h => !h.out && h.g === c.seg); if (!c.go) { c.on = on[0] && on[1] ? (c.on || 0) + dt : 0; if (c.on > 0.4) { c.go = 0.001; Sfx.play('sfqBell'); FX.word('Ding ding!', c.x, c.y - 170, '#ffe08a', 30); } return; }
    for (const h of st.h) if (!h.out && h.g !== c.seg && c.x - h.x > 300 && !st.end) this.lost(st, h, 'Wait for me!'); // (stepped off as it left: back onto the roof)
    c.go += dt; if (!st.end) { const sl = Math.sin(c.a); c.v += (SFQ.v + sl * 260 - c.v) * dt * 0.9; const x0 = c.x; c.x += c.v * dt; c.ph += c.v * dt / 15; if (Math.floor(c.x / 120) !== Math.floor(x0 / 120)) Sfx.play('sfqRail'); const k = Math.floor((c.x - 5320) / 900); if (k !== c.k && k > 0 && c.x < 13000) { c.k = k; c.vf = -210; c.fly = -1; FX.word('Wheee!', c.x, c.y - 190, '#fff0b0', 26); } if (c.k === undefined) c.k = k; }
    if (c.fly < 0) { c.vf += 700 * dt; c.fly += c.vf * dt; if (c.fly >= 0) { c.fly = 0; Sfx.play('sfqCrack'); fxShake(0.14); FX.sparks(c.x - 80, c.y, 10, '#ffd76a'); FX.sparks(c.x + 80, c.y, 10, '#ffd76a'); } }
    // the blanket is up while they are close enough
    const [a, b] = st.h, d = Math.abs(a.s - b.s), can = on[0] && on[1] && a.stun <= 0 && b.stun <= 0; if (can && d < (st.blanket ? SFQ.blanket + 14 : SFQ.blanket - 6)) { if (!st.blanket) Sfx.play('sfqHeave'); st.blanket = Math.min(1, st.blanket + dt * 5); } else { if (st.blanket > 0.9 && can) FX.word('Too far!', (a.x + b.x) / 2, a.y - 60, '#ffffff', 20); st.blanket = 0; } st.sag = Math.max(0, st.sag - dt * 2.4);
    for (const q of st.drops) this.drop(st, q, dt); this.ending(st, dt);
  },
  // someone jumps from a window ahead: 1.35 s in the air, down to a place on the roof of the car
  drop(st, q, dt) {
    const c = st.car, T0 = 1.35; if (q.t < 0) { if (c.x >= q.x) { q.t = 0; q.x0 = q.bx; q.y0 = q.by; Sfx.play(q.k === 'cat' ? 'sfqMew' : 'sfqMiss'); } return; } q.t += dt; if (q.done) return; const S = c.seg, u = 0.5 + q.u * 128 / SFQ.car, X = S.x0 + (S.x1 - S.x0) * u, Y = S.y0 + (S.y1 - S.y0) * u - 27, k = Math.min(1, q.t / T0); q.px = q.x0 + (X - q.x0) * k; q.py = q.y0 + (Y - q.y0) * k * k - Math.sin(k * Math.PI) * 34;
    if (k < 1) return; const s = u * SFQ.car, a = Math.min(st.h[0].s, st.h[1].s), b = Math.max(st.h[0].s, st.h[1].s); if (st.blanket > 0.5 && s > a - 17 && s < b + 17) { q.done = 1; q.t = 0; st.sag = 1; st.row = (st.row || 0) + 1; st.sat.push(q.k); this.saved(st, X, Y - 40, st.row % 5 === 0 ? st.row + ' in a row!' : ['Got you!', 'Nice!', 'Caught!', 'Safe!'][q.i % 4]); Sfx.play('sfqCatch', st.row); Cam.punch(0.02); for (const i of [0, 1]) rumble(i, 0.3, 0.3, 90); } else { q.done = 2; q.t = 0; st.row = 0; Sfx.play('sfqMiss'); FX.word('Into the hay!', X, Y - 40, '#dfe8ff', 20); }
  },
  // off the end of the rails, over the water, onto the ferry
  ending(st, dt) {
    const c = st.car; if (!st.end) { if (c.x > SFQ.end - 160) { st.end = 0.001; c.ey = 0; HUD.chapter(...SFQ.parts[5]); FX.word('HOLD ON!', c.x + 60, c.y - 200, '#ffe08a', 36); Sfx.play('sfqHorn'); } return; }
    st.end += dt; const k = Math.min(1, st.end / 1.5), x1 = SFQ.end + 560; if (k < 1) { c.x = SFQ.end - 160 + (x1 - SFQ.end + 160) * k; c.fly = -Math.sin(k * Math.PI) * 190; } else if (!st.sail) { st.sail = 0.001; c.fly = 0; Sfx.play('sfqSlam'); Sfx.play('sfqHorn'); fxShake(0.5); FX.splash(x1 - 300, SFQ.sea, 1.4, '#dfe8dc'); FX.splash(x1 + 330, SFQ.sea, 1.4, '#dfe8dc'); for (let i = 0; i < 4; i++) confetti(x1 - 200 + i * 130, SFQ.sea - 300); } else { st.sail += dt; c.x = x1 + Math.max(0, st.sail - 0.6) ** 1.6 * 34; if (st.sail % 0.8 < dt) confetti(c.x - 200 + Math.random() * 400, SFQ.sea - 340); if (st.sail > 4.2 && G.mode === 'play') levelClear(); }
  },
  opening(st) { this.cam(st, Infinity); },
  cam(st, k) {
    const c = st.car, L = st.h.filter(h => !h.out || st.car.go), a = (L.length ? L : st.h), x = a.reduce((s, h) => s + h.x, 0) / a.length, y = a.reduce((s, h) => s + (h.g || k === Infinity ? h.y : Math.min(h.y, (h.cy || h.y) + 40)), 0) / a.length, d = Math.abs(st.h[0].x - st.h[1].x), e = Math.abs(st.h[0].y - st.h[1].y); for (const h of st.h) if (h.g) h.cy = h.y; Cam.box = { x: 0, y: -900, w: 16200, h: 3300 };
    if (st.end) return GAMES.look(c.x + 60, c.y - 150, 0.88, 3); if (c.go) { const u = clamp((c.x - 12700) / 700, 0, 1); return GAMES.look(c.x + 130 + u * 40, c.y - 176 - u * 110, 1.02 - u * 0.24, 7); } if (st.fall && st.down < 1.4) return GAMES.look(SFQ.foot[0] + 60 + st.turn * 90, Math.min(y + 250, SFQ.y - 330), 0.63, 2.6);
    const inn = x > SFQ.hotel.x - 60 && !st.fall; GAMES.look(x + (inn ? 0 : 110), y - (inn ? 66 : 74), clamp(Math.min(W / (d + 520), H / (e + 330)), 0.62, inn ? 1.24 : 1.12), k);
  },
  idle(dt) { const st = G.mst; if (!st.h) return; st.T += dt; if (st.sail) { st.sail += dt; st.car.x += 60 * dt; this.place(st, dt); for (const h of st.h) if (h.g) { h.x = h.g.x0 + (h.g.x1 - h.g.x0) * h.s / SFQ.car; h.y = this.top(h.g, h.x); GAMES.at(h.id, h.x, h.y); } this.cam(st, 4); } else if (G.mode !== 'play') this.cam(st, 5); },
});
SFQ.sea = sfqHill2(SFQ.end) + 64;

Object.assign(MODES.quake, {
  hud() {
    const st = G.mst; if (!st.h) return; HUD.count(0, c => { c.save(); c.translate(0, 13); c.scale(0.52, 0.52); SFQPart.folk(c, 'kid', 0); c.restore(); }, st.saved, st.total); if (G.mode !== 'play') return; const H = SFQ.hotel, live = st.h.every(h => !h.out);
    for (const q of st.planks) { if (q.hotel && st.fall) continue; const P = st.h.map(h => (q.hotel ? this.local(st, h.x, h.y) : [h.x, h.y])), lvl = P.map(p => Math.abs(p[1] - q.y) < 50), past = P.map((p, i) => lvl[i] && p[0] > q.x1 + 4); st.h.forEach((h, i) => { if (h.out || !lvl[i] || h.g === q.seg || q.hold >= 0) return; const r = q.ropes.findIndex((r, k) => Math.abs(P[i][0] - r) < (q.near ? q.near[k] : 34)); if (r < 0 || past[1 - i] === (r === 1)) return; HUD.prompt(i, 'act', 'Hold: rope'); }); const some = lvl.some((l, i) => l && P[i][0] > q.x0 - 260 && P[i][0] < q.x1 + 120); if (some && q.hold < 0 && !past.every(z => z)) { const side = past.some(z => z) ? 1 : 0, x = q.ropes[side]; if (!P.some((p, i) => lvl[i] && Math.abs(p[0] - x) < 34)) { const w = q.hotel ? this.at(st, x, q.y - 40) : [x, q.y - 62]; HUD.point(w[0], w[1], {}); } } else if (some && q.hold >= 0 && !st.h.some(h => h.g === q.seg)) { const w = q.hotel ? this.at(st, (q.x0 + q.x1) / 2, q.y - 22) : [(q.x0 + q.x1) / 2, q.y - 30]; HUD.point(w[0], w[1], { text: 'Cross' }); } }
    const r = st.robe; if (!r.gone && live && !st.fall && st.h.some(h => h.g && h.g.k === 1)) { const w = this.at(st, r.x, -H.h - 116); HUD.point(w[0], w[1], { text: r.push === 1 ? 'Both push!' : 'Push it out' }); }
    if (!st.fall && st.h.some(h => h.g && h.g.kind === 'roof') && !st.h.every(h => h.g && h.g.kind === 'roof')) { const w = this.at(st, 300, SFQ.roof - 30); HUD.point(w[0], w[1], { text: 'Both up here' }); } if (st.fall && !st.down) { const p = this.at(st, 0, SFQ.roof), u = st.ang; HUD.point(p[0] + (u < 0.4 ? 50 : 0) - Math.sin(u) * 30, p[1] - 58, { text: 'Stay on top!' }); }
    const c = st.car; if (st.down && !c.go) HUD.point(c.x, c.y - 134, { text: 'Both on the roof' });
  },
});
