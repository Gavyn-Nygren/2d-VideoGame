/* Pip & Bo - Level previews for World 9 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* ---------- shared bits for World 9 (every top-level name starts with pw9) ---------- */
// a piece of the real level: its own rules set it up once (movers, scenery, coins), after that each frame puts everything
// where it should be for the picture and the level draws itself, with the pair through v.hero. go(st) does that; heroes(st)
// draws them afterwards instead, in a level that leaves them out (h.out). World 11 uses it too
const pw9Stages = {};
function pw9Stage(v, name, cam, go, heroes = () => {}) {
  const hero = GAMES.hero, M = MODES[LEVELS.find(l => l.name === name).mode], kits = [Movers, Pools, Props, Pickups], old = kits.map(k => k.list), keep = [G.mst, G.mode, G.level, Lumen.lamp, Lumen.look, Lumen.flash, HUD.meter, Pickups.got, Pickups.total], cam0 = [Cam.on, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy, Cam._art, Cam.cfg], c = v.ctx;
  c.save(); c.scale(v.W / W, v.W / W);
  v.game(() => { try {
    GAMES.hero = (id, x, y, o = {}) => v.hero(id, x, y, Object.assign({}, o, { mood: o.mood || 'happy' })); G.mode = 'preview'; Lumen.lamp = Lumen.look = Lumen.flash = HUD.meter = () => {};
    let q = pw9Stages[name]; if (!q) { const def = LEVELS.find(l => l.name === name); G.level = { def, grid: def.map.map(r => r.split('')), cols: def.map[0].length, rows: def.map.length, sw: {}, plates: [] }; for (const k of kits) k.list = []; G.mst = {}; M.setup(G.mst, G.level); q = pw9Stages[name] = { L: G.level, st: G.mst, lists: kits.map(k => k.list) }; }
    G.level = q.L; G.mst = q.st; kits.forEach((k, i) => { k.list = q.lists[i]; }); go(q.st);
    Object.assign(Cam, { on: true, z: cam.z, x: cam.x - W / cam.z / 2, y: cam.y - H / cam.z / 2, cx: cam.x, cy: cam.y, _art: 1, cfg: Object.assign({}, q.L.def.cam) });
    c.save(); M.backdrop(); c.restore(); c.save(); c.scale(cam.z, cam.z); c.translate(-Cam.x, -Cam.y); if (M.back) M.back(); M.draw(); heroes(q.st); if (M.drawTop) { c.save(); M.drawTop(); c.restore(); } c.restore();
  } finally { GAMES.hero = hero; kits.forEach((k, i) => { k.list = old[i]; }); [G.mst, G.mode, G.level, Lumen.lamp, Lumen.look, Lumen.flash, HUD.meter, Pickups.got, Pickups.total] = keep; [Cam.on, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy, Cam._art, Cam.cfg] = cam0; } });
  c.restore();
}
/* Each level here shows three pieces of itself (len seconds each), and together they need some hundred paintings: opening the
   world's page would halt for seconds. So in a menu (PV.paced) they are painted a picture or two a frame, on a canvas nobody
   sees: first the opening piece of every card, then the others. A card shows the pieces that are ready, one after the other, and until then the two on the run */
const pw9Cards = {}, pw9Load = { frame: 0, k: 0 /* how many frames of the menu so far */, v: null };
LOST.push(() => { for (const k in pw9Cards) delete pw9Cards[k]; });
const pw9Pieces = (len, still, draw) => function (v, t) {
  if (!PV.paced || !Quill._force) return draw(v, t);
  const name = v.level.name, q = pw9Cards[name] || (pw9Cards[name] = { name, len, draw, level: v.level, cv: v.ctx.canvas, ready: [], todo: [still, ...[0, 1, 2].filter(n => n !== still)], at: 0, seen: 0 }), n = Math.floor(t / len), R = q.ready; if (pw9Load.frame !== PV.last) { pw9Load.frame = PV.last; pw9Load.k++; } q.cv = v.ctx.canvas; q.seen = pw9Load.k;
  if (q.todo.length) { PV.busy = true; if (pw9Load.at !== PV.last) { pw9Load.at = PV.last; pw9Step(v); } }
  if (R.length) return draw(v, R.includes(n) ? t : R[n % R.length] * len + t % len);
  const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#2c2430'); g.addColorStop(1, '#6a4a40'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); // (the two are off already)
  c.fillStyle = '#2a2024'; c.beginPath(); c.moveTo(0, v.H); for (let i = 0; i <= 16; i++) c.lineTo(i * v.W / 16, v.H - 26 - Math.sin(i * 1.7 - t * 3) * 1.2 - (i % 3)); c.lineTo(v.W, v.H); c.fill();
  for (const id of [0, 1]) v.hero(id, v.W / 2 + 22 - id * 44, v.H - 26 - Math.abs(Math.sin(t * 9 + id * 1.4)) * 5, { face: 1, vx: 200, mood: 'happy' });
};
function pw9Step(v) {
  // (seen lately is counted in frames, not in seconds: on a slow computer two cards took turns, and each threw away what the other had begun)
  const L = Object.values(pw9Cards).filter(q => q.todo.length && pw9Load.k - q.seen < 12).sort((a, b) => b.todo.length - a.todo.length), q = L[0]; if (!q) return;
  const S = pw9Load, cv = S.cv || (S.cv = document.createElement('canvas')), w = q.cv.width, h = q.cv.height, was = [Quill.opens, Quill._until, Quill._wait, Quill._made]; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; S.v = pvKit(cv.getContext('2d'), v.W, v.H); }
  S.v.setWorld(v.world); S.v.level = q.level; S.v.t = (q.todo[0] + [0.12, 0.5, 0.88][q.at]) * q.len; const c = S.v.ctx; c.setTransform(w / v.W, 0, 0, h / v.H, 0, 0); c.save(); Quill.opens = true; Quill._until = PV.until; Quill._wait = 0; Quill._made = 1;
  let wait = 0; try { q.draw(S.v, S.v.t); wait = Quill._wait; } catch (e) { console.warn('Preview for "' + q.name + '": ' + e.message); } finally { c.restore(); [Quill.opens, Quill._until, Quill._wait, Quill._made] = was; }
  if (!wait && ++q.at > 2) { q.at = 0; q.ready.push(q.todo.shift()); }
}
// a short cut to dark between two pieces
const pw9Cut = (v, u, len) => { const k = Math.max(0, 1 - u / 0.25, 1 - (len - u) / 0.12); if (k > 0) { v.ctx.fillStyle = `rgba(30,16,26,${k * 0.92})`; v.ctx.fillRect(0, 0, v.W, v.H); } };

/* ---------- 9-1 Pompeii Escape ---------- */
// three pieces of the run: over the roofs with the cloud behind them, down the flooded street, away on the ship
definePreview('Pompeii Escape', {
  blurb: 'The mountain is awake! Over the roofs, down the flooded street and away on the last ship.',
  loop: 8.1, still: 1.35,
  draw: pw9Pieces(2.7, 0, (v, t) => {
    const n = Math.min(2, Math.floor(t / 2.7)), u = t - n * 2.7;
    if (n === 0) {
      // along the roofs: columns 78 to 96, a jump over the street at 85
      const at = d => { const x = (77.5 + (u - d) * 7.3) * T, a = 84.6 * T, b = 88.8 * T; let y = x < a ? 16 * T : 19 * T, vy = 0; if (x > a && x < b) { const k = (x - a) / (b - a); y = 16 * T - 330 * k * (1 - k) + 90 * k * k; vy = k < 0.4 ? -300 : 300; } return { x, y, air: x > a && x < b, vy }; };
      const P = at(0), B = at(0.36); pw9Stage(v, 'Pompeii Escape', { x: P.x - 10, y: 15.6 * T, z: 1.6 }, st => { Object.assign(st, { T: t, sky: 1.15, boom: 60, cloud: B.x - 170, rocks: [{ x: 93 * T, y: 19 * T, t: Math.min(1.1, u * 0.62), r: 15, s: 1 }], blast: 0.2, decal: [] }); }, () => { for (const [id, q] of [[1, B], [0, P]]) v.hero(id, q.x, q.y, { face: 1, vx: 220, air: q.air, vy: q.vy, mood: 'scared', outfit: 'now' }); });
    } else if (n === 1) {
      // the raft goes over the second fall
      const X = (331.5 + u * 8.6) * T, m0 = X + PMP.flood.w / 2, sl = PMP.deckY(m0 + 20) - PMP.deckY(m0 - 20), y = PMP.deckY(m0), hop = (id, d) => { const q = X + PMP.flood.w * (id ? 0.38 : 0.66), k = clamp((q - 334.4 * T - d) / (5.6 * T), 0, 1); return Math.sin(k * Math.PI) * 74; };
      pw9Stage(v, 'Pompeii Escape', { x: m0 + 40, y: y - 50, z: 1.55 }, st => { Object.assign(st, { T: t, sky: 2, boom: 60, cloud: X - 420, rocks: [], blast: 0 }); Object.assign(st.raft, { x: X, y, go: 5, tilt: clamp(sl * 0.012, 0, 0.17), wait: false }); }, () => { for (const id of [1, 0]) { const h = hop(id, 0); v.hero(id, X + PMP.flood.w * (id ? 0.38 : 0.66), y - h + (id ? -1 : 1) * clamp(sl, 0, 14) * 0.6, { face: 1, air: h > 2, vy: -100, mood: sl > 8 ? 'wow' : 'happy', pose: sl > 8 ? 'cheer' : '', outfit: 'now' }); } });
    } else {
      const X = (418 + u * 5) * T; pw9Stage(v, 'Pompeii Escape', { x: X + 250, y: 21.6 * T, z: 1 }, st => { Object.assign(st, { T: t, sky: 3, boom: 60, cloud: -900, rocks: [], blast: 0, cut: [1, 1], away: 2 }); Object.assign(st.ship, { x: X, y: 26 * T + Math.sin(t * 2.4) * 3 }); }, () => { for (const id of [0, 1]) { const h = Math.abs(Math.sin(t * 5 + id * 1.4)) * 16; v.hero(id, X + 330 + id * 46, 26 * T - h, { face: 1, air: h > 5, mood: 'happy', pose: 'cheer', outfit: 'now' }); } });
    }
    pw9Cut(v, u, 2.7);
  }),
});

/* ---------- 9-2 San Francisco 1906 Quake ---------- */
// three pieces: the street breaks under them, the hotel goes over with both on top, the quilt on the cable car
definePreview('San Francisco 1906 Quake', {
  blurb: 'The street breaks, the hotel tips over, and the cable car won’t stop. Catch everyone!',
  loop: 9, still: 7.3,
  draw: pw9Pieces(3, 2, (v, t) => {
    const n = Math.min(2, Math.floor(t / 3)), u = t - n * 3, M = MODES.quake, name = 'San Francisco 1906 Quake', H = SFQ.hotel;
    // both run at x with a hop over every crack; y comes from the slabs
    if (n === 0) {
      const at = (st, x) => { const q = st.slabs.find(z => x >= z.x0 - 4 && x <= z.x1 + 4), e = st.slabs.find(z => Math.abs(z.x1 - x) < 62 || Math.abs(z.x0 - x) < 62), k = e ? 1 - Math.min(Math.abs(e.x1 - x), Math.abs(e.x0 - x)) / 62 : 0; return { y: (q ? M.top(q, clamp(x, q.x0, q.x1)) : sfqHill(x) + 6) - Math.sin(k * 1.57) * 52, air: k > 0.05 }; };
      const X = 1180 + u * 230; pw9Stage(v, name, { x: X + 60, y: sfqHill(X) - 70, z: 1.25 }, st => { Object.assign(st, { T: t, quake: 9, shake: 1, tear: X - 330, fall: 0, sail: 0, blanket: 0 }); st.car.go = 0; for (const q of st.slabs) { const b = q.i % 2 ? 1 : -1, s = Math.max(0, st.tear - q.x1) / 230; Object.assign(q, { ph: 'broken', dy: ((q.i * 7) % 5 - 2) * 11 + s * s * 420, da: b * 0.05 + Math.sin(t * 5 + q.i) * 0.02 + s * b * 0.3 }); } M.place(st, 0); st.h.forEach(h => { h.out = 1; }); }, st => { for (const [id, d] of [[1, 64], [0, 0]]) { const x = X - d, a = at(st, x); v.hero(id, x, a.y, { s: SFQ.S, face: 1, vx: 230, air: a.air, vy: a.air ? -60 : 0, mood: 'scared' }); } });
    } else if (n === 1) {
      const a = 1.571 * Math.pow(clamp((u - 0.3) / 2, 0, 1), 2.2); pw9Stage(v, name, { x: SFQ.foot[0] + 40 + a * 90, y: 400, z: 0.56 }, st => { Object.assign(st, { T: t, quake: 40, shake: 0, fall: 2, turn: a, down: a > 1.57 ? u - 2.3 : 0, face: 1, blanket: 0, tear: 3300 }); st.car.go = 0; M.place(st, 0); st.h.forEach(h => { h.out = 1; }); }, st => { for (const id of [1, 0]) { const w = a < 0.5 ? M.at(st, 60 + id * 46 - a * 90, SFQ.roof) : M.at(st, 0, SFQ.roof + 14 + (a - 0.5) * (60 + id * 50) + id * 34), j = a > 1.57 ? Math.abs(Math.sin(u * 9 + id)) * 22 : 0; v.hero(id, w[0], w[1] - j, { s: 1.5, face: a < 0.5 ? -1 : 1, vx: a > 0.02 && a < 1.5 ? -160 : 0, mood: a > 1.57 ? 'joy' : 'scared' }); } });
    } else {
      const x = 7480 + u * 330; pw9Stage(v, name, { x: x + 70, y: sfqHill2(x) - 130, z: 1.16 }, st => { Object.assign(st, { T: t, quake: 60, shake: 0, fall: 2, turn: 1.571, down: 5, blanket: 1, sat: ['lady', 'cop', 'kid', 'goat', 'granny'], sag: Math.max(0, 1 - Math.abs(u - 1.62) * 3) }); const c = st.car; Object.assign(c, { x, go: 3, ph: x / 15, fly: 0 }); for (let i = 0; i < 9; i++) M.place(st, 0.03); const S = c.seg; st.drops.forEach(q => { q.t = -1; q.done = q.x < x - 300 ? 1 : 0; }); const q = st.drops[6], k = u / 1.45; if (k < 1) { const X1 = (S.x0 + S.x1) / 2 + 30, Y1 = (S.y0 + S.y1) / 2 - 27; Object.assign(q, { t: Math.max(0.01, k * 1.35), done: 0, px: q.bx + (X1 - q.bx) * k, py: q.by + (Y1 - q.by) * k * k - Math.sin(k * 3.14) * 34 }); } else q.done = 1; st.h.forEach((h, i) => { const s = 180 + (i ? -52 : 52), f = s / 300; Object.assign(h, { out: 0, g: S, s, run: 0, hold: 0, push: 0, x: S.x0 + (S.x1 - S.x0) * f, y: S.y0 + (S.y1 - S.y0) * f, vy: 0 }); }); });
    }
    pw9Cut(v, u, 3);
  }),
});

/* ---------- 9-3 Ice Age Glacier ---------- */
// down the ice on one rope, over the backs of the herd, and the jump of the whale
definePreview('Ice Age Glacier', {
  blurb: 'One rope, two friends, and a glacier that breaks up behind you. All the way down!',
  loop: 9, still: 7.6,
  draw: pw9Pieces(3, 2, (v, t) => {
    const n = Math.min(2, Math.floor(t / 3)), u = t - n * 3, name = 'Ice Age Glacier', K = ICE.track, F = ICE.fall, base = { T: t, off: 9, row: 0, rowT: -9, end: 0, dive: 0, cave: 0, kid: null, taut: 0 };
    const put = (st, P) => st.h.forEach((h, i) => { const p = P[i]; Object.assign(h, { out: 1, x: p.x, y: p.y, g: p.g, rot: p.rot || 0, belly: 0, tum: 0, hang: 0, vx: 300, vy: p.vy || 0, stun: 0 }); });
    const gems = (st, f) => st.gems.forEach(q => { if (q.m === undefined) { q.X = q.x; q.Y = q.y; } q.t = f(q) ? 1 : 0; }), hero = (id, p, o) => v.hero(id, p.x, p.y - (o.lift || 0), Object.assign({ s: ICE.S, face: 1 }, o));
    if (n === 0) { // one jumps the crack, the other waits its turn: the rope sweeps up the crystals
      const g = K.gaps[1], at = (x, x0) => { const k = (x - x0) / 330, y = ICE.y(x); if (k > 0 && k < 1) { const a = ICE.y(x0), b = ICE.y(x0 + 330); return { x, y: a + (b - a) * k - Math.sin(k * 3.1416) * 118, g: null, rot: -0.3 + k * 0.7 }; } return { x, y, g: 'ice', rot: Math.atan((ICE.y(x + 9) - ICE.y(x - 9)) / 18) }; }, X = g[0] - 260 + u * 330, P = [at(X, g[0] - 70), at(X - 150, g[0] - 90)];
      pw9Stage(v, name, { x: X + 60, y: ICE.y(X) - 24, z: 1.18 }, st => { Object.assign(st, base, { part: 'slide', crack: 9, look: 0, back: X - 330, run: 0, kid: { x: X + 270, y: ICE.y(X + 270), go: 1, air: 0 } }); if (MODES.glacier.gapAt(st.kid.x)) st.kid.y = ICE.y(g[0]) - 40; put(st, P); gems(st, q => q.x < X - 20); }, () => { for (const id of [1, 0]) hero(id, P[id], { lift: 5, rot: P[id].rot, air: !P[id].g, mood: 'joy' }); });
    } else if (n === 1) {
      const x0 = K.herd + 2600 + u * 340, H = ICE.herd, L = i => x0 + (i - 2) * H.gap, top = x => ICE.y(x) - H.h, k0 = clamp((u - 0.9) / 0.75, 0, 1), k1 = clamp((u - 1.7) / 0.75, 0, 1), P = [k0, k1].map((k, i) => { const x = L(2) + (i ? -40 : 34) + k * (H.gap - (i ? 0 : 20)); return { x, y: top(x) - Math.sin(k * 3.1416) * 96, g: k > 0 && k < 1 ? null : 'back' }; });
      pw9Stage(v, name, { x: x0 + 110 + u * 40, y: ICE.y(x0) - 140, z: 0.98 }, st => { Object.assign(st, base, { part: 'herd', crack: 9, look: 1, run: 6 + u, back: x0 - 520, home: 0, kid: { x: 0, y: 0 } }); st.ms.forEach((m, i) => { m.x = L(i); m.gait = t * 8 + i; m.top = H.h; m.y = ICE.y(m.x) + Math.abs(Math.sin(m.gait)) * -6; m.tired = i === 1 ? 1 : 0; }); put(st, P); st.gems.forEach(q => { if (q.m === undefined) return; const m = st.ms[q.m]; q.t = !m || q.m === 3 && u > 1.3 ? 1 : 0; if (m) { q.X = m.x + q.dx; q.Y = ICE.y(q.X) + q.y; } }); }, () => { for (const id of [1, 0]) hero(id, P[id], { vx: 300, air: !P[id].g, mood: 'happy' }); });
    } else {
      const S = ICE.sea, b = ICE.whale.bergs[1], X = F.x + b - 420 + u * 300, k = clamp((u - 0.75) / 1.5, 0, 1), up = Math.sin(k * 3.1416) * 226, a = k > 0 && k < 1 ? (k - 0.5) * 0.9 : 0;
      pw9Stage(v, name, { x: X + 90, y: S - 126 - up * 0.45, z: 0.9 }, st => { Object.assign(st, base, { part: 'whale', crack: 9, look: 4, next: 0, broke: null, kid: { x: 0, y: 0 } }); Object.assign(st.whale, { x: X, y: S + 34 - up, a, vx: 330, leap: k > 0 && k < 1 ? k : 0, arm: 0, go: 3 }); const M = MODES.glacier, P = [58, -52].map(d => ({ x: X + d, y: M.whaleTop(st.whale, X + d), g: 'whale' })); put(st, P); this.P = P; gems(st, q => !q.big || q.x < X + 40); }, () => { for (const id of [1, 0]) hero(id, this.P[id], { rot: a, hands: k > 0 && k < 1 ? [[-13, -34], [13, -36]] : null, mood: 'joy' }); });
    }
    pw9Cut(v, u, 3);
  }),
});

/* ---------- 9-4 Krakatoa Ash Run ---------- */
// three pieces of the way out: Bo's wind carries Pip over the gorge, the cooled road over the lava, their boat on the great wave
definePreview('Krakatoa Ash Run', {
  blurb: 'Pip has the light and a big leaf, Bo has the wind. Out from under the volcano, and away on the great wave!',
  loop: 9, still: 7.2,
  draw: pw9Pieces(3, 2, (v, t) => {
    const n = Math.min(2, Math.floor(t / 3)), u = t - n * 3, name = 'Krakatoa Ash Run', part = [1, 2, 4][n];
    const base = { T: 60 + t, part, ashT: 30, fog: 0, blast: 0, end: 0, bolt: 0, holes: [], swarm: [], rains: null, surf: null, winch: 0, glow: 0, got: 150, wave: { x: -9e9, v: 0 } }, put = (st, P) => st.h.forEach((h, i) => Object.assign(h, { vx: 0, vy: 0, face: 1, tool: 0, aim: 0, ride: 0, out: 0, stun: 0, burn: 0, g: 'land', ph: t * 260 }, P[i]));
    const bugs = (st, x, y) => { st.swarm = Array.from({ length: 5 }, (_, i) => ({ t: 1, ph: i, x: x + Math.cos(t * 3 + i * 1.3) * (16 + i * 5), y: y + Math.sin(t * 3.4 + i * 1.7) * (12 + i * 4), vx: Math.cos(t * 3 + i) * 90, vy: Math.sin(t * 3 + i) * 90 })); };
    if (n === 0) {
      const x = 6040 + u * 190, y = 92 + Math.sin(u * 2.4) * 12; pw9Stage(v, name, { x: 6120 + u * 50, y: 130, z: 1.12 }, st => { Object.assign(st, base, { sk: { a: 2, b: 2, u: 1, T: 60 + t }, look: 2 }); st.bridges[1].k = 0; put(st, [{ x, y, g: null, ride: 1, tool: 1, vx: 300 }, { x: 5950, y: ASH.y(5950), tool: 1 }]); bugs(st, x + 60, y - 10); });
    } else if (n === 1) {
      const x = 9470 + u * 150; pw9Stage(v, name, { x: x + 40, y: 340, z: 1.2 }, st => { Object.assign(st, base, { sk: { a: 3, b: 3, u: 1, T: 60 + t }, look: 3, rains: [{ x0: 9330, x1: 9980, on: 1, warn: 0 }] }); st.lava[2].c = st.lava[2].c.map((c, i) => clamp((x + 260 - 9330 - i * ASH.cell) / 90, 0, 1)); put(st, [{ x: x - 26, y: ASH.hot - 5, g: 'crust', tool: 1, vx: 150 }, { x: x + 32, y: ASH.hot - 5, g: 'crust', tool: 1, vx: 150 }]); });
    } else {
      const s = 7330 + u * 430, w = Math.sin(u * 2 + 0.6), S = { t: 20 + u, s, u: 0.12, v: 0.52 + w * 0.12, vv: Math.cos(u * 2 + 0.6) * 0.5, vu: 0, spin: 0, X: 0, sp: 430, curl: -0.95 + u * 0.1 }; pw9Stage(v, name, { x: s + 60, y: ASH.ride.y - 190, z: 0.94 }, st => { Object.assign(st, base, { surf: S, look: 'r' }); const [x, y] = MODES.ash.boatAt(st); S.x = x; S.y = y; put(st, [{ x: x + 30, y, g: 'boat' }, { x: x - 38, y, g: 'boat', tool: 1 }]); st.items.forEach(q => { q.t = q.k === 'bug' && MODES.ash.itemAt(st, q)[0] < x + 60 ? 1 : 0; q.hit = 0; }); });
    }
    pw9Cut(v, u, 3);
  }),
});
