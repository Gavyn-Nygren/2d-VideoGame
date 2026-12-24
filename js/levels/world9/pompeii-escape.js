/* Pip & Bo - 9-1 Pompeii Escape (rebuilt Dec 2026, team): one run through the whole town, with the ash cloud behind you.
   A sunny market morning; then the mountain blows its top and the street cracks open. From there a wall of ash rolls
   after the pair (st.cloud, a place in px): it keeps up but waits for whoever is behind, and only pushes back who dawdles.
     1 The Market      stalls to bounce on, cracks to jump
     2 Over the Wall   a crane: one holds the winch, the other rides the deck up, then winds from the top (needs both)
     3 The Rooftops    gaps over streets of lava, an awning, a footbridge whose planks drop away, falling rocks
     4 The Forum       a wobbly column: push it together, and all four fall in a row, a way over the lava that slowly sinks
     5 The Aqueduct    a second crane, then a sprint: it comes down arch by arch behind them. The big blast is here
     6 The Flood       off the end, onto a sail that throws them over the town, then down the flooded street on a big door:
                       hop what sticks out of the water; at a dam both go to the back, the nose comes up and it leaps over
     7 The Harbour     both cut a rope and the ship is away
   Nobody gets hurt: lava is a "Hot foot!", the cloud leaves them sooty and sneezing a little further on.
   Built from the shared kits (Land, Movers, Pools, Pickups, Props); buildings are '%' (solid, painted here: PMPart.house). */
'use strict';

const PMP = {
  gy: 28 * T, forum: 26 * T, cols: 476, rows: 40, lava: 25.4 * T,
  cranes: [{ x: 49.4 * T, y0: 28 * T, y1: 19 * T, lo: 45.6 * T, hi: 55.4 * T, v: 165 }, { x: 179.4 * T, y0: 26 * T, y1: 13 * T, lo: 175.4 * T, hi: 185.6 * T, v: 215 }], deck: 92,
  // roofs: [first column, last column, the roof's row]
  roofs: [[53, 60, 19], [64, 71, 20], [76, 84, 16], [89, 99, 19], [113, 121, 21], [122, 125, 23], [126, 129, 25]],
  drums: [143, 151, 159, 167], lake: [144, 172], spans: [[189, 194], [195, 200], [204, 209], [210, 215], [219, 224], [225, 230], [234, 239]], aq: 13 * T,
  awn: [{ x: 8 * T, y: 24.4 * T, w: 118, v: 820, col: 0 }, { x: 28.2 * T, y: 24.6 * T, w: 108, v: 860, col: 1 }, { x: 72.1 * T, y: 22 * T, w: 108, v: 1010, col: 2 }, { x: 241.6 * T, y: 16.4 * T, w: 260, v: 1160, col: 3, fly: 405 }],
  // the flood: how high the raft's deck rides (rows, from a column on), what sticks out of the water, the dams
  flood: { x0: 269, x1: 400, w: 7.4 * T, v: 235, lv: [[269, 19], [301, 22], [344, 25]], hop: [[279, 1], [286, 1], [293, 2], [309, 1], [315, 1], [331, 1], [337, 2], [353, 1], [359, 1], [365, 2], [381, 1], [388, 1]], dam: [324, 374] },
  ship: { x: 413 * T, y: 26 * T, w: 17 * T }, pier: [400, 412], parts: [0, 43, 60.6, 130, 173, 188, 256, 270.5, 400],
};
PMP.deckRow = c => { let r = 19; for (const [x, y] of PMP.flood.lv) if (c >= x) r = y; return r; };
// how high the deck rides at x (px): flat stretches with a fall of water between them
PMP.deckY = x => { const L = PMP.flood.lv; let y = L[0][1]; for (let i = 1; i < 3; i++) { const u = clamp((x / T - L[i][0] + 1.5) / 4.5, 0, 1); y += (L[i][1] - L[i - 1][1]) * u * u * (3 - 2 * u); } return y * T; };
const PMP_LAND = Land.make(PMP.cols, PMP.rows, m => {
  m.ground(0, 52, 28); m.fill(17, 27, 1, 1, '%'); m.fill(40, 26, 2, 2, '%');
  m.fill(53, 19, 5, 19, '%'); m.fill(58, 19, 3, 19, '%'); for (const [a, b, r] of PMP.roofs.slice(1)) m.fill(a, r, b - a + 1, PMP.rows - r, '%');
  m.fill(94, 17, 1, 2, '%'); m.fill(80, 15, 1, 1, '%'); m.fill(116, 20, 1, 1, '%'); m.ground(61, 112, 34);
  m.ground(130, 143, 26); m.fill(143, 20, 1, 6, '%'); m.ground(144, 171, 34); for (const c of PMP.drums.slice(1)) m.fill(c - 1, 26, 2, 12, '#'); m.ground(172, 182, 26);
  m.fill(183, 13, 6, 25, '%'); for (const [a, b] of PMP.spans) m.fill(a, 13, b - a + 1, 2, '%'); for (const c of [192, 207, 222]) m.fill(c, 12, 1, 1, '%');
  m.ground(189, 255, 37); m.ground(256, 268, 18); m.ground(269, 399, 37); for (const [c, w] of PMP.flood.hop) m.fill(c, PMP.deckRow(c) - 1, w, 1, '%'); m.fill(PMP.pier[0], 26, PMP.pier[1] - PMP.pier[0] + 1, 1, '='); m.ground(400, 475, 37); m.put(3, 27, '1'); m.put(5, 27, '2');
});
(() => {
  const LV = LEVELS.find(l => l.name === 'Pompeii Escape'); for (const k of ['rooms', 'legend', 'ownHUD', 'noFalls', 'switches', 'roomWord']) delete LV[k];
  Object.assign(LV, PMP_LAND, {
    big: true, passPartners: true, respawn: 'safe', recordName: 'Pompeii Escape 2', ownArt: '=', act: { label: 'wind' }, switches: {}, signs: [],
    cam: { zoom: 1.24, min: 0.74, look: 120, pad: [190, 100], y: 0.66 },
    theme: { water: { top: '#eab39a', mid: '#8a5474', deep: '#2f1f46', foam: '#fbe6d0', line: '#2c1c36', a: 0.94 }, terrain: { base: 'castle', col: '#b39a86', col2: '#94796a', deep: '#3a2630', stone: '#d0b8a0', top: 'slab', grass: '#d8c6ae', grass2: '#a58b78', under: '' }, look: { rays: 0.2, haze: 0.02, mist: 0, soft: 0.2, vignette: 0.28 } },
    tip: 'Vesuvius is awake! Get each other over the walls and down to the ship.',
    howTo: ['At a crane, one holds the winch and the other rides.', 'Heavy things need two to push.'],
    legend: { jump: 'jump', pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump', act: 'wind or cut' },
  }); delete LV.legend; LV.act = { label: 'wind or cut' };
})();
Object.assign(Sfx.extra, {
  pmpBoom() { this.noise(1.8, { f: 260, to: 50, vol: 0.32 }); this.tone(62, 1.4, 'sawtooth', 0.12, 28); this.noise(0.5, { f: 1600, to: 200, vol: 0.18 }); }, pmpRumble() { this.noise(0.7, { f: 150, to: 70, vol: 0.09 }); }, pmpWind() { this.noise(0.05, { f: 900, to: 500, vol: 0.05 }); this.tone(260, 0.05, 'square', 0.025, 200); }, pmpBounce() { this.tone(210, 0.24, 'triangle', 0.11, 620); this.noise(0.1, { f: 700, to: 1500, vol: 0.05 }); },
  pmpFall() { this.noise(0.7, { f: 700, to: 90, vol: 0.2 }); this.tone(95, 0.4, 'square', 0.06, 40); }, pmpCrack() { this.noise(0.16, { f: 2200, to: 500, vol: 0.1 }); }, pmpHeave() { this.noise(0.24, { f: 320, to: 180, vol: 0.09 }); }, pmpCut() { this.noise(0.08, { f: 3000, to: 900, vol: 0.12 }); this.tone(500, 0.12, 'square', 0.05, 180); }, pmpAchoo() { this.noise(0.22, { f: 2500, to: 700, vol: 0.13 }); this.tone(520, 0.2, 'triangle', 0.08, 180); }, pmpHorn() { this.tone(196, 0.9, 'sawtooth', 0.05, 200); this.tone(294, 0.9, 'triangle', 0.07, 296); },
});

MODES.pompeii = {
  medals: { bronze: 'Both aboard the ship', goals: [{ key: 'coins', gold: 58, silver: 34, more: true, word: 'coin' }, { key: 'falls', gold: 4, silver: 10, word: 'fall' }] },
  medalValues() { return { coins: Pickups.got }; }, stats() { return [['Coins', Pickups.got + ' of ' + Pickups.total]]; },
  setup(st) {
    Object.assign(st, { T: 0, part: -1, boom: 0, cloud: -900, sky: 0, fall: 0, rocks: [], decal: [], planks: [], push: 0, pushT: 0, drums: PMP.drums.map((c, i) => ({ x: (c + 0.5) * T, ph: 'up', a: 0, v: 0, y: 0, load: 0, m: null, i })), spans: PMP.spans.map((s, i) => ({ x0: s[0] * T, x1: (s[1] + 1) * T, ph: 'up', y: 0, v: 0, t: 0, i })), run: 0, fly: [0, 0], cut: [0, 0], away: 0, air: [0, 0], blast: 0, dust: 0 });
    st.cranes = PMP.cranes.map(q => ({ q, m: Movers.add({ kind: 'deck', x: q.x, y: q.y0, w: PMP.deck, h: 10 }), v: 0, wind: 0, by: -1 }));
    st.awn = PMP.awn.map(q => ({ q, m: Movers.add({ kind: 'awn', x: q.x, y: q.y, w: q.w, h: 10, thin: true }), dip: 0, dv: 0, was: [false, false] }));
    for (const d of st.drums) d.m = Movers.add({ kind: 'drum', x: d.x + 0.5 * T, y: PMP.forum, w: 6 * T + 4, h: 24, off: true }); st.drums[3].m.w = 4 * T + 6; st.ship = Movers.add({ kind: 'ship', x: PMP.ship.x, y: PMP.ship.y, w: PMP.ship.w, h: 14 });
    st.raft = Movers.add({ kind: 'raft', x: 269 * T + 2, y: 19 * T, w: PMP.flood.w, h: 14 }); Object.assign(st.raft, { v: 0, tilt: 0, go: 0, dam: 0, hop: 0, back: 0, ride: [false, false] });
    Pools.add({ kind: 'lava', x: 61 * T - 4, y: PMP.lava, w: 52 * T + 8, h: 330 }); Pools.add({ kind: 'lava', x: 144 * T - 2, y: 27.3 * T, w: 28 * T + 4, h: 250 }); Pools.add({ kind: 'lava', x: 189 * T - 4, y: 29 * T, w: 67 * T + 8, h: 260 }); Pools.add({ kind: 'water', x: 400 * T - 4, y: 27.6 * T, w: 76 * T + 8, h: 330 });
    st.pits = [[23, 25], [34, 37]];
    const A = (n, x0, y0, x1, y1, up, o) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; Pickups.add('coin', (x0 + (x1 - x0) * u) * T, (y0 + (y1 - y0) * u) * T - Math.sin(u * Math.PI) * (up || 0), o); } };
    A(4, 9, 21.4, 11, 21.4, 34); A(3, 22.6, 26, 26.4, 26, 46); A(4, 28.8, 21.2, 31.4, 21.2, 40); A(3, 33.8, 26, 38.4, 26, 50); A(3, 56, 17.6, 59, 17.6); A(3, 61, 18, 64, 18, 34); A(3, 72.6, 16.4, 75, 13.8); A(3, 77, 14.6, 79, 14.6); A(3, 85, 14.6, 88.4, 17, 26); A(2, 90.6, 17.6, 92.4, 17.6); A(3, 100, 17.4, 103, 18.4, 30); A(5, 105, 18.6, 111, 18.6); A(2, 118, 19.6, 120, 19.6);
    A(4, 133, 24.6, 138, 24.6); A(3, 146, 24.4, 149, 24.4); A(3, 154, 23, 157, 23, 20); A(3, 162, 24.4, 165, 24.4); A(2, 169, 23.4, 171, 23.4); A(4, 190, 11.6, 196, 11.6); A(3, 201, 11, 204, 11, 34); A(3, 206, 11.6, 209, 11.6); A(3, 216, 11, 219, 11, 34); A(3, 231, 11, 234, 11, 34); A(9, 246, 12, 261, 15, 170); for (const [c, w] of PMP.flood.hop) { const r = PMP.deckRow(c) - 2.6; A(3, c - 1.4, r + 0.9, c + w + 1.4, r + 0.9, 34); } for (const c of PMP.flood.dam) A(4, c - 1, PMP.deckRow(c) - 4.4, c + 5, PMP.deckRow(c) - 4.4, 44); A(4, 402, 24.6, 410, 24.6);
    this.dress(st);
  },

  // ----- the day goes from blue to copper to fire to a red dusk over the sea
  pre(dt) {
    const st = G.mst, ps = G.players; st.T += dt;
    for (const k of st.cranes) this.crane(st, k, dt); for (const a of st.awn) this.awning(st, a, dt); this.drumStep(st, dt);
    ps.forEach((p, i) => { if (st.fly[i] > 0 && p.alive) { st.fly[i] -= dt; p.vx = 405; p.face = 1; if (p.grounded && p.vy >= 0 && st.fly[i] < 1.2) st.fly[i] = 0; } });
    this.raftStep(st, dt);
    if (st.away) { st.away += dt; const v = Math.min(210, st.away * 90); Movers.to(st.ship, st.ship.x + v * dt, PMP.ship.y + Math.sin(st.away * 2.4) * 3); } else Movers.to(st.ship, st.ship.x, PMP.ship.y + (st.ship.on[0] ? 1.5 : 0) + (st.ship.on[1] ? 1.5 : 0) + Math.sin(st.T * 1.7) * 1.6);
  },
  // over the deck in a jump: still its rider (or a hop would drop it away from under their feet)
  over: (k, p) => p.alive && !p.grounded && p.x + p.w > k.m.x && p.x < k.m.x + k.m.w && k.m.y < k.q.y0 - 6 && p.y + p.h < k.m.y + 8 && p.y + p.h > k.m.y - 190,
  // a crane: whoever holds the winch, below or on the roof, winds the deck up; it sinks by itself
  crane(st, k, dt) {
    const q = k.q, m = k.m, ps = G.players, near = (p, x, y) => p.alive && p.input.act && Math.abs(p.x + p.w / 2 - x) < 38 && Math.abs(p.y + p.h - y) < 14; 
    k.by = ps.findIndex(p => !m.on[p.id] && (near(p, q.lo, q.y0) || near(p, q.hi, q.y1))); 
    const wind = k.by >= 0, rider = m.on[0] || m.on[1] || ps.some(p => this.over(k, p)), top = m.y <= q.y1 + 1.5;
    const want = wind && rider ? -q.v : rider ? (top ? 0 : 46) : 260;
    k.v = approach(k.v, want, 900 * dt); 
    const y = top && rider ? q.y1 : clamp(m.y + k.v * dt, q.y1, q.y0); // (flush with the roof: a hair lower and nobody can walk off)
    if (y === q.y1 || y === q.y0) k.v = 0;
    if (Math.abs(y - m.y) > 0.2 && wind) { k.wind += dt * 9; if (Math.floor(k.wind) !== k.tick) { k.tick = Math.floor(k.wind); Sfx.play('pmpWind'); } }
    k.a = (y - q.y0) / 14; Movers.to(m, m.x, y);
  },
  // the door that carries them down the flooded street: off when both are on it; whoever jumps keeps its speed
  raftStep(st, dt) {
    const m = st.raft, F = PMP.flood, ps = G.players, both = m.on[0] && m.on[1], end = F.x1 * T - m.w - 2; let y;
    if (!m.go) { if (both) { m.go = 0.001; HUD.chapter('The Flood!', 'Hop whatever sticks out'); Sfx.play('pmpCut'); FX.splash(m.x, m.y + 10, 2, '#e8dcc8'); } } else m.go += dt;
    const dam = F.dam[m.dam], at = dam ? dam * T - m.w : 1e9, slope = PMP.deckY(m.x + m.w / 2 + 20) - PMP.deckY(m.x + m.w / 2 - 20), done = m.x >= end;
    // at a dam: both at the back, the nose comes up, over it goes
    const wait = !m.hop && m.x >= at - 1, aft = p => p.alive && p.onMover === m && p.x + 11 < m.x + m.w * 0.4; if (wait) { const n = ps.filter(aft).length; m.back = n === 2 ? m.back + dt : Math.max(0, m.back - dt * 2); if (m.back > 0.45) { m.hop = 0.001; m.back = 0; FX.word('HUP!', m.x + 60, m.y - 80, '#ffe08a', 34); Sfx.play('pmpBounce'); FX.splash(m.x + 20, m.y + 12, 2, '#e8dcc8'); } }
    m.wait = wait; const want = !m.go || done || wait ? 0 : m.hop ? 330 : F.v + Math.max(0, slope) * 9; m.v = approach(m.v, want, (want < m.v ? 1400 : 420) * dt); let nx = m.x + m.v * dt; if (!m.hop) nx = Math.min(nx, at); nx = Math.min(nx, end);
    let up = 0; if (m.hop) { m.hop += dt; const u = m.hop / 0.95; up = Math.sin(Math.min(1, u) * Math.PI) * 74; if (u >= 1) { m.hop = 0; m.dam++; Sfx.play('splash'); fxShake(0.3); FX.splash(m.x + m.w, m.y + 10, 2.4, '#e8dcc8'); FX.splash(m.x, m.y + 10, 1.6, '#e8dcc8'); } }
    const load = (m.on[0] ? (ps[0].x + 11 - m.x) / m.w - 0.5 : 0) + (m.on[1] ? (ps[1].x + 11 - m.x) / m.w - 0.5 : 0); m.tilt += ((m.hop ? -0.24 + m.hop * 0.42 : clamp(slope * 0.012, 0, 0.17) + load * 0.06 - m.back * 0.3) - m.tilt) * Math.min(1, dt * 9);
    y = PMP.deckY(nx + m.w / 2) - up + (m.go && !up ? Math.sin(st.T * 3.1) * 1.4 : 0); const dx = nx - m.x;
    ps.forEach((p, i) => { if (!p.alive || p.grounded && p.onMover !== m) m.ride[i] = false; else if (p.onMover === m) m.ride[i] = true; else if (m.ride[i]) moveX(p, dx, true); });
    Movers.to(m, nx, y); if (m.go && m.v > 80 && st.T % 0.07 < dt) { FX.splash(m.x + m.w + 4, m.y + 12, 0.2, '#e8dcc8'); if (slope > 8) FX.splash(m.x + Math.random() * m.w, m.y + 14, 0.35, '#ffffff'); }
    if (slope > 14 && !m.whee) { m.whee = 1; FX.word('Wheee!', m.x + m.w / 2, m.y - 90, '#fff0b0', 32); Sfx.play('pmpBounce'); } else if (slope < 4) m.whee = 0;
    // whoever goes in is back aboard in a moment
    if (m.go && !(st.pierT > 0)) ps.forEach((p, i) => { if (p.x < F.x1 * T && p.x > 268 * T) G.safe[i] = { x: m.x + m.w * (i ? 0.62 : 0.34), y: m.y - PH - 26 }; const dry = m.on[i] || p.onMover === m || p.x + p.w > m.x && p.x < m.x + m.w && p.y + p.h < m.y + 10; if (p.alive && !dry && p.x + 11 > F.x0 * T && p.x + 11 < F.x1 * T && p.y + 12 > PMP.deckY(p.x + 11) + 9) { FX.splash(p.x + 11, PMP.deckY(p.x + 11) + 9, 1.4, '#e8dcc8'); FX.word('Splash!', p.x + 11, p.y - 40, '#dff4ff', 24); Sfx.play('splash'); kill(p); } });
  },
  awning(st, a, dt) { const q = a.q; a.dv += (-a.dip * 260 - a.dv * 9) * dt; a.dip += a.dv * dt; G.players.forEach((p, i) => { if (a.m.on[i] && !a.was[i] && p.alive) { a.dip = 16; a.dv = -60; p.vy = -q.v; p.y -= 2; p.grounded = false; p.onMover = null; p.jumping = false; p.coyote = 0; Sfx.play('pmpBounce'); FX.dust(p.x + 11, q.y, 0, 6, '#fff0d0'); FX.word(q.fly ? 'WHEEEE!' : 'Boing!', p.x + 11, q.y - 40, '#fff0b0', q.fly ? 34 : 22); rumble(i, 0.4, 0.4, 120); if (q.fly) { st.fly[i] = 2.2; Cam.punch(-0.03); } } a.was[i] = a.m.on[i]; }); },
  // the columns of the forum
  drumStep(st, dt) {
    const ps = G.players, d0 = st.drums[0]; if (d0.ph === 'up') { const face = 143 * T, at = ps.filter(p => p.alive && p.grounded && p.input.right && Math.abs(p.x + p.w - face) < 4); st.push = at.length; if (at.length === 2) { st.pushT += dt; if (st.T % 0.3 < dt) { Sfx.play('pmpHeave'); fxShake(0.08); FX.dust(face + 15, PMP.forum, 0, 3); } } else st.pushT = Math.max(0, st.pushT - dt * 0.6); d0.a = Math.min(0.13, st.pushT * 0.12) + (at.length === 1 ? Math.sin(st.T * 30) * 0.004 : 0); if (st.pushT > 0.95) this.topple(st, 0); }
    st.drums.forEach((d, i) => {
      const m = d.m; if (d.ph === 'fall') { d.v += (1.4 + Math.sin(d.a) * 7) * dt; d.a += d.v * dt; if (d.a >= Math.PI / 2) { d.a = Math.PI / 2; d.ph = 'lie'; m.off = false; Sfx.play('pmpFall'); fxShake(0.45); Cam.kick(0, 8); const X = d.x + 90; for (let j = 0; j < 5; j++) FX.dust(d.x + 30 + j * 36, PMP.forum, j & 1 ? 1 : -1, 5, '#f0e4d0'); FX.shards(X + 60, PMP.forum, 12, ['#f4ece0', '#c8b8a4'], 340); Pools.wave(X, 420); if (i < 3) this.topple(st, i + 1); else { FX.word('Clear!', d.x + 60, PMP.forum - 90, '#ffe08a', 34); Sfx.play('roundWin'); } } }
      if (d.ph !== 'lie') return; const on = m.on[0] || m.on[1], last = Math.min(...ps.filter(p => p.alive).map(p => p.x), 1e9), gone = last > m.x + m.w + 6; d.load = on ? d.load + dt : Math.max(0, d.load - dt); const want = gone && last < 1e9 ? 90 : on && d.load > 2.2 ? Math.min(60, (d.load - 2.2) * 20) : 0; d.y = approach(d.y, want, (want > d.y ? 26 : 60) * dt); m.off = d.y > 62; Movers.to(m, m.x, PMP.forum + d.y + (on ? Math.sin(st.T * 5) * 1.2 : 0));
    });
  },
  topple(st, i) { const d = st.drums[i], L = G.level; d.ph = 'fall'; d.v = 0.35; if (!i) { for (let r = 20; r < 26; r++) L.grid[r][143] = '.'; Cam.show(141 * T, 14 * T, 34 * T, 17 * T, 2.6); FX.word('HEAVE!', d.x, PMP.forum - 210, '#ffe08a', 36); } Sfx.play('pmpCrack'); },

  step(dt) {
    const st = G.mst, ps = G.players, live = ps.filter(p => p.alive), last = Math.min(...(live.length ? live : ps).map(p => p.x)), far = Math.max(...ps.map(p => p.x)); Pickups.step();
    Pools.step({ onIn: (p, q) => { if (q.kind === 'lava') { FX.word('Hot foot!', p.x + 11, p.y - 30, '#ffd76a', 26); FX.sparks(p.x + 11, q.y, 14, '#ffb347'); } Pools.splash(p.x + 11, q, 1.4); kill(p); } });
    const n = [['The Market', 'A sunny morning in Pompeii'], ['Over the Wall', 'One winds, the other rides'], ['The Rooftops', ''], ['The Forum', 'Push it over, together'], ['The Aqueduct', 'One more crane'], ['It is coming down!', 'Run!'], ['Over the Town', 'Get on the raft, both of you'], null, ['The Harbour', 'Cut both ropes']];
    for (let i = st.part + 1; i < 9; i++) if (far > PMP.parts[i] * T) { st.part = i; if (n[i]) HUD.chapter(...n[i]); }
    // the mountain wakes up
    if (!st.boom && (far > 15.5 * T || st.T > 9)) this.erupt(st); if (st.boom) st.boom += dt; const want = !st.boom ? 0 : far > 396 * T ? 3 : far > 183 * T ? 2 : 1; st.sky = approach(st.sky, want, dt * 0.55); st.blast = Math.max(0, st.blast - dt * 0.5);
    if (st.boom && st.T % 5.3 < dt) { Sfx.play('pmpRumble'); fxShake(0.12); }
    // the cloud: quick when far behind, gentle when close, and it waits where two have to work (always behind the raft: whoever fell in comes back onto that)
    // one of them is still down by a crane and the other one has run on: after a while the ash comes for whoever is left there (and they turn up beside their friend)
    const alone = p => p.alive && other(p).alive && st.cranes.some(({ q }) => p.x < q.x + PMP.deck && p.x > q.x - 25 * T && p.y + PH > q.y1 + 60 && other(p).x > q.x + PMP.deck + 11 * T); st.left = ps.some(alone) ? (st.left || 0) + dt : 0;
    if (st.boom > 1.6) { const gap = st.left > 7 ? 600 : last - st.cloud, stop = st.left > 7 ? last + 90 : last < 60 * T ? 38 * T : last < 143 * T ? 126 * T : last < 189 * T && !st.run ? 166 * T : last < 269 * T ? 238 * T : last < 402 * T ? (st.raft.go ? Math.min(372 * T, st.raft.x - 250) : 238 * T) : 386 * T, v = gap > 900 ? 330 : gap > 560 ? 200 : gap > 330 ? 120 : 62; st.cloud = Math.min(stop, st.cloud + (st.cloud < stop ? v * dt : 0)); if (st.cloud > stop) st.cloud = Math.max(stop, st.cloud - 40 * dt);
      for (const p of ps) if (p.alive && p.x + 11 < st.cloud - 24) { FX.word('Ah... CHOO!', p.x + 40, p.y - 34, '#ffffff', 28); Sfx.play('pmpAchoo'); FX.smoke(p.x + 11, p.y + 10, 12, 'rgba(120,104,110,0.9)', 14); kill(p); st.soot = [st.soot && st.soot[0] || 0, st.soot && st.soot[1] || 0]; st.soot[p.id] = 4; } }
    if (st.soot) st.soot = st.soot.map(v => Math.max(0, v - dt));
    this.rockStep(st, dt, far); this.plankStep(st, dt); this.spanStep(st, dt, live);
    // both ropes, and away
    if (!st.away) { ps.forEach(p => { if (p.alive && p.onMover === st.ship) for (const j of [0, 1]) if (st.cut[j] < 1 && p.input.act && Math.abs(p.x + 11 - this.ropeX(st, j)) < 34) { st.cut[j] = Math.min(1, st.cut[j] + dt / 0.9); if (st.T % 0.18 < dt) { Sfx.play('pmpCut'); FX.shards(this.ropeX(st, j), st.ship.y - 26, 3, ['#e8d0a0', '#b08a54'], 160); } if (st.cut[j] >= 1) { FX.word('Snip!', this.ropeX(st, j), st.ship.y - 70, '#ffe08a', 28); Sfx.play('pmpBounce'); } } });
      if (st.cut[0] >= 1 && st.cut[1] >= 1 && ps.every(p => p.onMover === st.ship || !p.grounded && p.x > st.ship.x)) { st.away = 0.001; Sfx.play('pmpHorn'); this.blastNow(st, 1.4); HUD.chapter('Away!', 'All aboard'); for (let i = 0; i < 3; i++) confetti(st.ship.x + 120 + i * 140, st.ship.y - 160); } }
    else { ps.forEach((p, i) => { p.mood = 'happy'; const S = st.ship; G.safe[i] = { x: S.x + S.w * (0.4 + i * 0.16), y: S.y - PH - 30 }; if (p.alive) { const x = clamp(p.x, S.x + 26, S.x + S.w - 50); if (x !== p.x) { p.x = x; p.vx = 0; } } }); // (nobody goes overboard any more, and nobody stays behind)
      if (st.away > 1 && st.away % 0.9 < dt) confetti(st.ship.x + 80 + Math.random() * 360, st.ship.y - 200); if (st.away > 4.6 && G.mode === 'play') levelClear(); }
    if (!st.away) ps.forEach((p, i) => { p.mood = !p.alive ? null : st.fly[i] > 0 ? 'wow' : st.boom && st.boom < 2.4 ? 'wow' : st.boom && p.x - st.cloud < 300 || st.run && p.x < 240 * T && p.x > 188 * T ? 'scared' : null; });
  },
  ropeX: (st, j) => st.ship.x + (j ? 13.6 : 3) * T,
  erupt(st) { st.boom = 0.001; this.blastNow(st, 1); st.cloud = -700; HUD.chapter('Vesuvius!', 'Run for the harbour'); const L = G.level; for (const [a, b] of st.pits) { for (let c = a; c <= b; c++) for (let r = 28; r < PMP.rows; r++) L.grid[r][c] = r > 33 ? '#' : '.'; Pools.add({ kind: 'lava', x: a * T - 3, y: 29 * T, w: (b - a + 1) * T + 6, h: 160 }); FX.shards((a + b + 1) / 2 * T, 28 * T, 20, ['#d8c6ae', '#94796a', '#ffb347'], 420); } for (const p of G.players) { if (p.grounded) p.vy = -200; const c = Math.floor((p.x + 11) / T); for (const [a, b] of st.pits) if (c >= a - 1 && c <= b + 1) p.x = (a - 2) * T; } },
  blastNow(st, k) { st.blast = k; Sfx.play('pmpBoom'); fxShake(0.7 * k); Lumen.flash('#ffb070', 0.42 * k); for (const i of [0, 1]) rumble(i, 0.8, 1, 500); },

  // rocks from the sky: a shadow first, then the bang. A knock, never a fall by itself
  rockStep(st, dt, far) {
    st.rockT = (st.rockT === undefined ? 5 : st.rockT) - dt; const zone = far > 62 * T && far < 128 * T || far > 190 * T && far < 236 * T; if (st.boom && zone && st.rockT <= 0) { st.rockT = 1.5; const p = G.players[Math.random() < 0.5 ? 0 : 1], x = p.x + 60 + Math.random() * 260, y = this.floorAt(x, p.y - 160); if (y !== null && p.alive) st.rocks.push({ x, y, t: 0, r: 11 + Math.random() * 7, s: Math.random() * 9 }); }
    for (const q of st.rocks) { q.t += dt; if (q.t >= 1.15 && !q.hit) { q.hit = 1; FX.boom(q.x, q.y - 6, 0.5); FX.shards(q.x, q.y, 9, ['#5a4048', '#ffb347', '#8a6a66'], 300); Sfx.play('pmpCrack'); fxShake(0.18); st.decal.push({ x: q.x, y: q.y, t: 0 }); if (st.decal.length > 14) st.decal.shift(); G.players.forEach((p, i) => { if (p.alive && Math.hypot(p.x + 11 - q.x, p.y + 20 - q.y) < 44) { p.vy = -260; p.vx = p.x + 11 < q.x ? -160 : 160; p.stun = Math.max(p.stun, 0.3); FX.word('Oof!', p.x + 11, p.y - 24, '#ffffff', 20); Sfx.play('bonk'); rumble(i, 0.6, 0.6, 160); } }); } } st.rocks = st.rocks.filter(q => !q.hit); for (const d of st.decal) d.t += dt;
  },
  floorAt(x, y0) { const c = Math.floor(x / T); for (let r = Math.max(0, Math.floor(y0 / T)); r < 30; r++) if ('#%='.includes(tile(c, r))) return r * T; return null; },
  // the footbridge between two houses: a plank drops half a second after the first foot, and is put back once they are gone
  plankStep(st, dt) { const L = G.level; if (!st.pl) { st.pl = []; for (let c = 103; c <= 112; c++) st.pl.push({ c, t: 0, y: 0, v: 0, ph: 0 }); } for (const q of st.pl) { const x = q.c * T; if (q.ph === 0) { if (L.grid[20][q.c] !== '=') L.grid[20][q.c] = '='; if (G.players.some(p => p.alive && p.grounded && Math.abs(p.y + PH - 20 * T) < 3 && p.x + 18 > x && p.x + 4 < x + T)) { q.ph = 1; q.t = 0; Sfx.play('pmpCrack'); } } else if (q.ph === 1) { q.t += dt; if (q.t > 0.85) { q.ph = 2; q.t = 0; q.v = 0; L.grid[20][q.c] = '.'; } } else { q.t += dt; q.v += 900 * dt; q.y += q.v * dt; if (q.y > 200 && !q.wet) { q.wet = 1; Pools.splash(x + 15, Pools.list[0], 0.5); } if (q.t > 2.6 && !G.players.some(p => p.alive && Math.abs(p.x - x) < 40 && p.y > 18 * T)) Object.assign(q, { ph: 0, y: 0, v: 0, wet: 0 }); } } },
  // the aqueduct comes down behind them, one arch after the other
  spanStep(st, dt, live) {
    const L = G.level; if (!st.run && live.some(p => p.x > 190.5 * T) && live.length === 2 && live.every(p => p.x > 187 * T && p.y < 14 * T)) { st.run = 0.001; this.blastNow(st, 1.2); HUD.chapter('It is coming down!', 'Run!'); }
    if (!st.run) return; st.run += dt; const last = Math.min(...G.players.map(p => p.x)); for (const s of st.spans) { if (s.ph === 'up') { const due = 1.3 + s.i * 1.05; if (st.run > due && (s.i === 0 || st.spans[s.i - 1].ph !== 'up') && (last > s.x0 - 40 || st.run > due + 1.5)) { s.ph = 'shake'; s.t = 0; Sfx.play('pmpRumble'); } } else if (s.ph === 'shake') { s.t += dt; if (Math.random() < dt * 24) FX.dust(s.x0 + Math.random() * (s.x1 - s.x0), PMP.aq + 50, 0, 2, '#e8d8c4'); if (s.t > 0.85) { s.ph = 'down'; s.v = 0; for (let c = Math.round(s.x0 / T); c < Math.round(s.x1 / T); c++) for (let r = 12; r < 15; r++) L.grid[r][c] = '.'; Sfx.play('pmpFall'); fxShake(0.3); } } else if (s.y < 700) { s.v += 1000 * dt; s.y += s.v * dt; if (s.y > 380 && !s.wet) { s.wet = 1; Pools.splash((s.x0 + s.x1) / 2, Pools.list[2], 2.4); } } }
  },
  // back on something that is still there, ahead of the cloud, beside the other one if they are further on
  onKill(p) {
    if (G.mst.away) return;
    if (p.x > 268 * T && p.x < PMP.flood.x1 * T) return; const st = G.mst, o = other(p), firm = (x, y) => { const c = Math.floor((x + 11) / T), r = Math.round((y + PH) / T); return '#%='.includes(tile(c, r)) && !'#%'.includes(tile(c, r - 1)); }; let s = G.safe[p.id]; const bad = s => !s || !firm(s.x, s.y) || s.x < st.cloud + 190 || s.x > 102.6 * T && s.x < 113 * T || st.spans.some(q => q.ph !== 'up' && s.x + 11 > q.x0 && s.x + 11 < q.x1);
    if (bad(s)) { s = null; const t = o.alive && G.safe[o.id]; if (t && !bad(t)) s = { x: t.x, y: t.y }; else for (let c = Math.ceil(Math.max(st.cloud + 230, p.x - 60) / T); c < 269 && !s; c++) { if (c > 142 && c < 172 || c > 102 && c < 113) continue; const y = this.floorAt(c * T + 15, (c > 182 && c < 241 ? 9 : 10) * T); if (y !== null && !Pools.at(c * T + 15, y - 6)) { const q = { x: c * T + 4, y: y - PH }; if (!bad(q)) s = q; } } if (!s) s = { x: 258 * T, y: 18 * T - PH }; G.safe[p.id] = s; }
    if (s.x < st.cloud + 330) st.cloud = s.x - 330; if (st.run && p.x > 188 * T && p.x < 241 * T) st.run -= 1.4;
  },
  onRespawn(p) { p.downLatch = false; },
};

/* ---------- the paintings: morning, copper, fire, dusk over the sea ---------- */

Object.assign(MODES.pompeii, {
  hud() {
    const st = G.mst, ps = G.players; if (!st.cranes) return; HUD.count(0, c => { c.scale(1.05, 1.05); PICKUP_ART.coin(c, 0); }, Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    for (const k of st.cranes) { const q = k.q, up = p => p.alive && p.y + PH < q.y1 + 6 && p.x > q.x + 70; ps.forEach((p, i) => { const o = ps[1 - i]; if (!p.alive || p.x < q.lo - 260 || p.x > q.hi + 160 || p.y + PH > q.y0 + 20 || p.y + PH < q.y1 - 120) return; const at = up(p) ? q.hi : q.lo, y = up(p) ? q.y1 : q.y0; if (up(p) && up(o) || k.m.on[i]) return; if (Math.abs(p.x + 11 - at) < 38) { if (!p.input.act) HUD.prompt(i, 'act', 'Hold: wind'); } else if (k.m.on[1 - i] || up(p)) HUD.point(at, y - 62, { id: i }); }); if (ps.every(p => !up(p) && Math.abs(p.x - q.x) < 280 && p.alive && p.y + PH > q.y1 + 40) && !k.m.on[0] && !k.m.on[1]) HUD.point(q.x + PMP.deck / 2, k.m.y - 8, { text: 'Hop on' }); }
    if (st.drums[0].ph === 'up' && ps.some(p => Math.abs(p.x - 142 * T) < 200)) HUD.point(142.4 * T, PMP.forum - 70, { text: st.push ? 'Both push!' : 'Push' }); const m = st.raft; if (!m.go && ps.some(p => p.x > 262 * T && p.x < 280 * T)) HUD.point(m.x + m.w / 2, m.y - 30, { text: 'Both aboard' }); if (m.wait) HUD.point(m.x + m.w * 0.2, m.y - 46, { text: 'Both to the back' });
    if (!st.away) for (const j of [0, 1]) if (st.cut[j] < 1 && ps.some(p => p.onMover === st.ship)) { const X = this.ropeX(st, j); let near = false; ps.forEach((p, i) => { if (p.alive && Math.abs(p.x + 11 - X) < 34) { near = true; if (!p.input.act) HUD.prompt(i, 'act', 'Hold: cut'); } }); if (!near) HUD.point(X, st.ship.y - 62, {}); }
  },
});
