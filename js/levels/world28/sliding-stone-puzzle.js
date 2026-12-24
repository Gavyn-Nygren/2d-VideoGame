/* Pip & Bo - 28-3 Sliding Stone Puzzle (rebuilt Dec 2026): push carved stones to match the pictures, and the old pyramid
   wakes up. One long side view (big map, moving camera), always "push the stones home":
   1 The Dig           push a stone to the wall to climb it, then both shove the sphinx block onto the cracked slab. It
                       breaks, and everything falls into the pyramid.
   2 Hall of Pictures  three stones, three places in the floor under a huge wall picture. The bird is heavy (both push),
                       the others are one-hero jobs. When all are home the picture comes alive and a whole wall lifts.
   3 The Sunbeam       two mirror stones on two ledges and a heavy one below bend a beam of sunlight to the door's eye.
   4 Sand!             the door slams, sand pours in and rises. Climb: a stone for a step, a pillar pushed over for a
                       bridge, two stones into the walls, and a geyser of sand throws both out of the top.
   5 The Pharaoh       two heavy stones open the giant's eyes; his hands lift the pair through the roof into the dawn, and there
                       lies the boat of the sun from the wall picture. Both aboard, and it sails off with them.
   Stones: hero pushes by walking against one, pulls by holding the action and stepping back. Heavy = both heroes (one
   behind the other, or one pushing and one pulling). They slide a tile at a time and fall when nothing is under them;
   the tiles they stand on are '%' in the grid, so running, jumping and the computer's path finding know them. A stone
   that ends up somewhere useless crumbles and comes back at its start.
   Drawn by hand in stone-places.js (the rock and the rooms), stone-things.js and stone-scenes.js (SSPA). */
'use strict';

const SSP = {
  O: 46, L: 41, F2: 64, F4: 41, F5: 34, ROOF: 12,        // floors (rows): the dig, its ledge, the halls, the sand shaft's top, the chamber, the roof
  // stones: w = size in tiles, need = heroes to move it, x0..x1 = columns it may be in and y = lowest row it may stand on
  stones: [
    { id: 'step', g: 'wave', x: 9, y: 44, w: 2, need: 1, x0: 6, x1: 16, y1: 46 },
    { id: 'sphinx', g: 'cat', x: 21, y: 38, w: 3, need: 2, x0: 18, x1: 31, y1: 80 },
    { id: 'bird', g: 'bird', x: 43, y: 61, w: 3, need: 2, x0: 34, x1: 82, y1: 64 },
    { id: 'sun', g: 'sun', x: 38, y: 62, w: 2, need: 1, x0: 33, x1: 82, y1: 64 },
    { id: 'eye', g: 'eye', x: 75, y: 57, w: 2, need: 1, x0: 33, x1: 80, y1: 64 },
    { id: 'm1', g: 'mirror', x: 98, y: 56, w: 2, need: 1, x0: 90, x1: 101, y1: 58 },
    { id: 'm2', g: 'mirror', x: 114, y: 56, w: 2, need: 1, x0: 108, x1: 117, y1: 58 },
    { id: 'm3', g: 'mirror', x: 104, y: 61, w: 3, need: 2, x0: 101, x1: 120, y1: 64 },
    { id: 'foot', g: 'reed', x: 142, y: 62, w: 2, need: 1, x0: 131, x1: 150, y1: 64 },
    { id: 'ram', g: 'scarab', x: 148, y: 51, w: 3, need: 2, x0: 143, x1: 153, y1: 54 },
    { id: 'left', g: 'snake', x: 135, y: 39, w: 2, need: 1, x0: 129, x1: 140, y1: 41 },
    { id: 'right', g: 'snake', x: 150, y: 39, w: 2, need: 1, x0: 145, x1: 158, y1: 41 },
    { id: 'day', g: 'sun', x: 129, y: 31, w: 3, need: 2, x0: 125, x1: 150, y1: 34 },
    { id: 'night', g: 'moon', x: 167, y: 31, w: 3, need: 2, x0: 150, x1: 174, y1: 34 },
  ],
  // where they belong: sink = it goes down into the floor; otherwise it locks where it is
  homes: [
    { id: 'bird', x: 49, y: 64, sink: true }, { id: 'sun', x: 57, y: 64, sink: true }, { id: 'eye', x: 66, y: 64, sink: true },
    { id: 'm1', x: 93, y: 58 }, { id: 'm2', x: 111, y: 58 }, { id: 'm3', x: 111, y: 64 }, { id: 'foot', x: 138, y: 64 }, { id: 'step', x: 15, y: 46 },
    { id: 'left', x: 130, y: 41 }, { id: 'right', x: 156, y: 41 }, { id: 'day', x: 135, y: 34, sink: true }, { id: 'night', x: 161, y: 34, sink: true },
  ],
  beam: { x: 94 * T, y0: 46 * T, eye: { x: 125 * T, y0: 61 * T, y1: 64 * T } },
  shaft: { x0: 131 * T, x1: 158 * T },
  face: { x: 152.5 * T, y: 34 * T },
  boat: 181 * T,                                          // where the boat of the sun moors, by the edge of the roof
};
const SSP_LAND = Land.make(192, 74, m => {
  const { O, L, F2, F4, F5, ROOF } = SSP;
  // 1 the dig: a low camp, the ledge, the cracked slab over the old shaft
  m.ground(0, 16, O); m.ground(17, 31, L); m.put(3, O - 1, '1'); m.put(5, O - 1, '2');
  // the pyramid, seen from outside as big steps
  for (let x = 32; x < 192; x++) m.ground(x, x, x <= 176 ? Math.max(ROOF, L - Math.floor((x - 32) / 7) * 2) : ROOF + (x - 176) * 2);
  m.fill(32, L - 9, 3, 9);
  m.clear(21, L, 10, F2 - L); m.fill(21, L, 10, 2, '%'); m.fill(20, L, 1, F2 - L);
  // 2 the hall of pictures
  m.clear(21, F2 - 14, 63, 14); m.fill(31, F2 - 14, 4, 4);
  m.fill(22, F2 - 1, 8, 1); m.fill(24, F2 - 2, 4, 1); m.put(33, F2 - 1, 'F');
  m.text(72, F2 - 5, '======='); m.fill(81, F2 - 2, 2, 2);
  m.fill(84, F2 - 14, 2, 14, 'W');
  // 3 the sunbeam
  m.clear(86, F2 - 18, 39, 18); m.put(87, F2 - 1, 'F');
  m.text(87, F2 - 3, '=='); m.fill(90, F2 - 6, 12, 1); m.clear(92, F2, 6, 5); m.fill(92, F2 + 4, 6, 1, '^');
  m.text(103, F2 - 4, '=='); m.fill(108, F2 - 6, 10, 1); m.text(111, F2 - 6, '=='); m.clear(93, F2 - 19, 2, 1); m.text(119, F2 - 3, '==');
  m.fill(125, F2 - 10, 2, 10, 'Y');
  // 4 the sand shaft
  m.clear(127, F2 - 10, 4, 10); m.clear(131, F4, 27, F2 - F4); m.clear(130, F4 - 4, 28, 4); m.put(128, F2 - 1, 'F');
  m.fill(131, F2 - 5, 7, 2); m.fill(140, F2 - 5, 15, 1, '='); m.fill(155, F2 - 7, 3, 1); m.fill(143, F2 - 10, 11, 2); m.fill(143, F2 - 22, 2, 12, '%');
  m.fill(131, F2 - 15, 3, 1); m.fill(136, F2 - 17, 3, 1, '='); m.fill(141, F2 - 20, 4, 1, '='); m.fill(149, F2 - 18, 3, 1, '=');
  m.fill(130, F4, 11, 1); m.fill(145, F4, 13, 1);
  // 5 the pharaoh's chamber
  m.clear(124, F5 - 17, 51, 17); 
});
const SSP_DEF = Object.assign({ drawn: true,
  name: 'Sliding Stone Puzzle', world: 27, kind: 'team', mode: 'stonepuzzle', big: true, respawn: 'safe', recordName: 'Sliding Stone Puzzle 2', passPartners: false, ownArt: 'WY=^F', noTiles: true,
  cam: { zoom: 1.45, min: 0.74, look: 90, pad: [170, 110], y: 0.66 },
  theme: { scene: 'ssdig', skyTop: '#7f93a8', skyBot: '#efc79c', sun: 'rgba(255, 244, 200, 0)', shadowTint: '#241812' }, scenes: ['ssdig', 'ssdawn'], loadScene: 'ssdig',
  tip: 'Push the stones to match the pictures. Big ones need you both!',
  act: { label: 'pull' },
  switches: { W: { plate: 'y', type: 'gate' }, Y: { plate: 'z', type: 'gate' } },
  signs: [
    { x: 6.6 * T, y: SSP.O * T, text: 'Push!', post: true },
    { x: 19 * T, y: SSP.L * T, text: 'Push together', post: true, size: 16 },
    { x: 36.6 * T, y: SSP.F2 * T, text: 'Match the\npicture', post: true, size: 16 },
    { x: 95.6 * T, y: (SSP.F2 - 5) * T + 52, text: 'Bend the light', size: 16 }, // (on ropes, under the ledge with the first mirror)
  ],
}, SSP_LAND);

POOL_KINDS.w28sand = { top: '#ffe3a4', mid: '#e0a95e', deep: '#8a4f2c', foam: '#fff0c8', drop: '#f0c883', a: 1 };
PICKUP_ART.scarab = () => SSPA.put('scarab', 0, 0, [-20, -18, 20, 14], SSPA.scarab, 2);
Object.assign(Sfx.extra, {
  sspGrind() { this.noise(0.24, { f: 240, to: 170, vol: 0.075 }); this.tone(58, 0.2, 'sawtooth', 0.02, 50); },
  sspThud(k = 1) { this.noise(0.3, { f: 300, to: 70, vol: 0.13 * k }); this.tone(74, 0.32, 'sine', 0.13 * k, 34); },
  sspHome() { this.tone(196, 0.5, 'triangle', 0.07); this.tone(294, 0.5, 'triangle', 0.06, null, 0.09); this.tone(392, 0.7, 'triangle', 0.06, null, 0.18); this.noise(0.4, { f: 200, to: 90, vol: 0.09 }); },
  sspBeam() { this.tone(660, 0.6, 'sine', 0.05, 1320); this.tone(990, 0.7, 'sine', 0.03, 1760, 0.08); },
  sspRumble() { this.noise(0.9, { f: 130, to: 80, vol: 0.12 }); this.tone(44, 0.8, 'sawtooth', 0.045, 38); },
  sspSand() { this.noise(0.6, { f: 2600, to: 2200, vol: 0.022 }); },
  sspWake() { this.tone(82, 1.4, 'sawtooth', 0.05, 110); this.tone(123, 1.4, 'sawtooth', 0.035, 165, 0.05); this.noise(1.2, { f: 200, to: 120, vol: 0.1 }); },
});

MODES.stonepuzzle = {
  softOf(q, u) { NILE.puffOf(q, u); },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk, push <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> walk, push <kbd>↑</kbd> jump' },
  medals: { bronze: 'Ride the giant’s hands into the dawn', goals: [{ key: 'time', gold: 165, silver: 260 }, { key: 'scarabs', gold: 24, silver: 14, more: true, word: 'scarab' }, { key: 'falls', gold: 3, silver: 8, word: 'fall' }] },
  medalValues() { return { scarabs: Pickups.got }; },
  stats() { return [['Scarabs', Pickups.got + ' of ' + Pickups.total]]; },

  setup(st, L) {
    Object.assign(st, { part: 0, S: [], open: { W: 0, Y: 0 }, crash: 0, sand: 0, alive: 0, beam: [], lit: {}, eyeT: 0, geyser: 0, face: [0, 0], hands: 0, up: 0, broke: false, tip: 0, tipOn: false, drops: [], shut: 0 });
    for (const q of SSP.stones) { const s = Object.assign({}, q, { X: q.x * T, Y: q.y * T, tx: q.x, ty: q.y, vy: 0, dir: 0, mode: 'rest', sink: 0, lit: 0, strain: 0, m: Movers.add({ x: q.x * T, y: q.y * T, w: q.w * T, h: q.w * T, stone: true }) }); st.S.push(s); this.put(s, '%'); }
    st.hand = Movers.add({ x: SSP.face.x - 75, y: SSP.F5 * T + 60, w: 150, h: 20, off: true });
    st.deck = Movers.add({ x: 177 * T, y: SSP.ROOF * T, w: SSP.boat + 106 - 177 * T, h: 14, off: true }); st.boat = { on: false, x: SSP.boat, y: SSP.ROOF * T, t: 0, v: 0, r: 0, go: 0 };
    st.pool = Pools.add({ x: SSP.shaft.x0 - 30, y: SSP.F2 * T + 40, w: SSP.shaft.x1 - SSP.shaft.x0 + 60, h: 60, kind: 'w28sand' });
    const A = (n, x0, y0, x1, y1, up = 0) => Pickups.line('scarab', n, x0 * T, y0 * T, x1 * T, y1 * T, up), F = SSP.F2;
    A(3, 11.5, 42.5, 14.5, 42.5); A(2, 24, 38.6, 27, 38.6); A(3, 37.7, F - 3.3, 40.3, F - 3.3, 22); A(3, 52, F - 3.6, 56, F - 3.6, 24); A(2, 73.5, F - 6, 77, F - 6); A(1, 81.9, F - 5.2, 81.9, F - 5.2);
    A(2, 91, F - 7, 96, F - 7); A(2, 103.4, F - 5, 104.6, F - 5); A(2, 115.5, F - 7, 117, F - 7); A(2, 119.4, F - 4, 120.6, F - 4);
    A(2, 132, F - 6, 135, F - 6); A(2, 145, F - 6, 149, F - 6); A(1, 156.5, F - 8, 156.5, F - 8); A(1, 132, F - 16, 132, F - 16); A(1, 137.5, F - 18, 137.5, F - 18); A(1, 150.5, F - 19, 150.5, F - 19);
    A(2, 143, SSP.F5 - 3, 146, SSP.F5 - 3, 20); A(2, 157, SSP.F5 - 3, 160, SSP.F5 - 3, 20);
  },

  // ---------- stones
  put(s, ch) { const g = G.level.grid; for (let y = s.ty; y < s.ty + s.w; y++) for (let x = s.tx; x < s.tx + s.w; x++) if (g[y] && x >= 0 && x < g[0].length) g[y][x] = ch; },
  free(s, tx, ty) { for (let y = ty; y < ty + s.w; y++) for (let x = tx; x < tx + s.w; x++) { if (x >= s.tx && x < s.tx + s.w && y >= s.ty && y < s.ty + s.w) continue; const c = tile(x, y); if (solidFor(c, G.players[0])) return false; } return true; },
  held(s) { for (let x = s.tx; x < s.tx + s.w; x++) { const c = tile(x, s.ty + s.w); if (c === '=' || solidFor(c, G.players[0])) return true; } return false; },
  // who is moving this stone, and which way: { dir, n, who }
  movers(s) {
    let best = { dir: 0, n: 0, who: [] };
    for (const dir of [1, -1]) {
      const who = [], mv = p => (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), ok = p => p.alive && p.grounded && p.stun <= 0 && mv(p) === dir && p.y + p.h > s.Y + 6 && p.y + p.h <= s.Y + s.w * T + 3 && p.y + p.h > s.Y + s.w * T - 34;
      for (const p of G.players) if (ok(p)) { const gap = dir > 0 ? s.X - (p.x + p.w) : p.x - (s.X + s.w * T), pull = dir > 0 ? p.x - (s.X + s.w * T) : s.X - (p.x + p.w); if (Math.abs(gap) < 4) who.push([p, 'push']); else if (p.input.act && Math.abs(pull) < 7) who.push([p, 'pull']); }
      if (who.length === 1 && who[0][1] === 'push') { const a = who[0][0], b = other(a); if (ok(b) && Math.abs(dir > 0 ? a.x - (b.x + b.w) : b.x - (a.x + a.w)) < 6) who.push([b, 'push']); }
      if (who.length > best.n) best = { dir, n: who.length, who };
    }
    return best;
  },
  // nobody stands inside a stone: whoever does (it landed on their toes, or they came back to life where it lies now) is put beside it, or on
  // top where there is no room. A stone that lands right on a hero squashes them
  beside(s, lands) {
    const m = lands ? 0 : 3; for (const p of G.players) if (p.alive && rectHit(p, s.X + m, s.Y + 2 + m, s.w * T - 2 * m, s.w * T - 3 - 2 * m)) {
      const row = Math.floor((p.y + p.h - 4) / T), at = [s.X - p.w, s.X + s.w * T].filter((x, k) => !solidFor(tile(Math.floor((k ? x + p.w - 1 : x) / T), row), p)).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x));
      if (lands && (!at.length || Math.abs(at[0] - p.x) > 20)) { FX.word('Squash!', p.x, p.y - 20, '#ffe08a', 20); kill(p); } else { p.vx = 0; if (at.length) p.x = at[0]; else { p.y = s.Y - p.h - 0.5; p.vy = -140; } }
    }
  },
  stoneStep(st, dt) {
    const L = G.level;
    for (const s of st.S) {
      s.strain = Math.max(0, s.strain - dt * 4); s.lit = approach(s.lit, s.home || s.glow ? 1 : 0, dt * 2);
      if (s.mode === 'sink') { const k = s.sink; s.sink = Math.min(1, s.sink + dt * 1.5); if (k < 1 && Math.random() < 0.5) FX.dust(s.X + Math.random() * s.w * T, (s.ty + s.w) * T, 0, 1, 'rgba(240,206,150,0.8)'); if (k < 1 && s.sink >= 1) { fxShake(0.24); Sfx.play('sspHome'); FX.ring(s.X + s.w * 15, (s.ty + s.w) * T, 90, '#ffe08a', 7, 0.6); Cam.kick(0, 6); this.landed(st, s); } continue; }
      if (s.mode === 'gone') { s.wait -= dt; if (s.wait <= 0) { Object.assign(s, { mode: 'rest', tx: s.x, ty: s.y, X: s.x * T, Y: s.y * T, vy: 0, dir: 0 }); 
        // somebody stands there: it waits a little, then it comes up under their feet
        const on = G.players.filter(p => p.alive && rectHit(p, s.X, s.Y, s.w * T, s.w * T)); s.late = on.length ? (s.late || 0) + 1 : 0; if (on.length && s.late < 4) { s.mode = 'gone'; s.wait = 0.5; continue; } s.late = 0; for (const p of on) { p.y = s.Y - p.h - 0.5; p.vy = -140; }
        this.put(s, '%'); s.m.off = false; Movers.to(s.m, s.X, s.Y); FX.dust(s.X + s.w * 15, s.Y + s.w * T, 0, 14); Sfx.play('sspThud', 0.5); } continue; }
      if (s.mode === 'fall') {
        s.vy = Math.min(1100, s.vy + 1900 * dt); let ny = s.Y + s.vy * dt; const row = Math.floor((ny + s.w * T) / T); let hit = false;
        for (let x = s.tx; x < s.tx + s.w; x++) { const c = tile(x, row); if ((c === '=' && s.Y + s.w * T <= row * T + 1) || solidFor(c, G.players[0])) hit = true; }
        if (hit) { ny = (row - s.w) * T; s.ty = row - s.w; const v = s.vy; s.vy = 0; s.mode = 'rest'; s.Y = ny; this.put(s, '%'); Movers.to(s.m, s.X, s.Y); if (s.id !== 'sphinx') this.beside(s, true); if (v > 200) { Sfx.play('sspThud', s.w > 2 ? 1.3 : 0.9); fxShake(Math.min(0.5, v / 1500)); Cam.kick(0, 8); FX.dust(s.X + s.w * 15, s.Y + s.w * T, 0, 18, 'rgba(240,206,150,0.8)'); FX.shards(s.X + s.w * 15, s.Y + s.w * T - 4, 9, ['#c4935a', '#efcf96', '#8a5a38'], 260); } this.rest(st, s); }
        else { s.Y = ny; Movers.to(s.m, s.X, s.Y); }
        // the sphinx takes the floor and the heroes along: beside it or on top, never in it
        if (s.id === 'sphinx') for (const p of G.players) if (p.alive && rectHit(p, s.X + 2, s.Y + 2, s.w * T - 4, s.w * T - 4)) { if (p.y + p.h < s.Y + 34) { p.y = s.Y - p.h; p.vy = Math.min(p.vy, s.vy); } else { const l = p.x + p.w / 2 < s.X + s.w * 15; p.x += clamp((l ? s.X - p.w : s.X + s.w * T) - p.x, -700 * dt, 700 * dt); } }
        for (const p of G.players) if (p.alive && s.vy > 160 && s.id !== 'sphinx' && rectHit(p, s.X + 5, s.Y + 6, s.w * T - 10, s.w * T - 4)) { FX.word('Squash!', p.x, p.y - 20, '#ffe08a', 20); kill(p); }
        continue;
      }
      if (s.mode === 'rest') this.beside(s);
      if (s.home && !s.free) continue;
      // a stone right in front of it goes along, if there are hands enough for the heavier of the two
      const M = this.movers(s), next = s.mode === 'rest' && M.n ? this.ahead(st, s, M.dir) : null, need = Math.max(s.need, next ? next.need : 0), can = M.n >= need; s.heavy = need > 1; this.wedged(st, s, dt);
      if (s.mode === 'slide') {
        const v = s.v || (s.w > 2 ? 118 : 138), to = s.tx * T, d = s.dir * v * dt; s.X += d; const done = s.dir > 0 ? s.X >= to : s.X <= to; if (done) s.X = to; Movers.to(s.m, s.X, s.Y);
        s.gr = (s.gr || 0) - dt; if (s.gr <= 0) { s.gr = 0.2; Sfx.play('sspGrind'); FX.dust(s.dir > 0 ? s.X : s.X + s.w * T, s.Y + s.w * T, -s.dir, 2, 'rgba(240,206,150,0.7)'); if (s.w > 2) fxShake(0.05); }
        if (done) { s.mode = 'rest'; s.v = 0; if (!this.held(s)) { this.put(s, '.'); s.mode = 'fall'; s.vy = 0; } else this.rest(st, s); }
        else { this.escort(s, M); continue; }
      }
      if (s.mode === 'rest') {
        if (!this.held(s)) { this.put(s, '.'); s.mode = 'fall'; s.vy = 0; continue; }
        if (M.n && !can) { s.strain = 1; s.want = M.dir; s.by = M.who[0][0].id; if (Math.random() < dt * 6) FX.dust(M.dir > 0 ? s.X : s.X + s.w * T, s.Y + s.w * T, -M.dir, 1); }
        if (can && next && this.free(next, next.tx + M.dir, next.ty) && !G.players.some(p => p.alive && rectHit(p, next.X + M.dir * T + 1, next.Y + 2, next.w * T - 2, next.w * T - 3))) { this.put(next, '.'); next.tx += M.dir; this.put(next, '%'); next.dir = M.dir; next.mode = 'slide'; next.v = s.v = 118; }
        if (can && !(s.home && !s.free) && this.free(s, s.tx + M.dir, s.ty) && !G.players.some(p => p.alive && !M.who.some(w => w[0] === p) && rectHit(p, s.X + M.dir * T + 1, s.Y + 2, s.w * T - 2, s.w * T - 3))) { this.put(s, '.'); s.tx += M.dir; this.put(s, '%'); s.dir = M.dir; s.mode = 'slide'; this.escort(s, M); }
      }
    }
  },
  // the loose stone that stands right in front of this one on the same floor
  ahead(st, s, dir) { return st.S.find(q => q !== s && q.mode === 'rest' && !q.home && q.ty + q.w === s.ty + s.w && (dir > 0 ? q.tx === s.tx + s.w : q.tx + q.w === s.tx)) || null; },
  // which way it has to go: 1, -1, or 0 when it is there
  way(s) { return Math.sign((s.id === 'sphinx' ? 28 : s.id === 'ram' ? 145 : SSP.homes.find(h => h.id === s.id).x) - s.tx); },
  // Nobody can get behind it to push it the way it has to go: they can pull it out, and if they don't, it crumbles and starts again.
  // When another loose stone takes up the room (and doesn't touch it, or the two would move together), that one does.
  wedged(st, s, dt) {
    const d = this.way(s), row = s.ty + s.w; let by = null; s.shut = false;
    if (s.mode === 'rest' && d && !s.home) for (let i = 1; i <= s.need && !s.shut; i++) {
      const x = d > 0 ? s.tx - i : s.tx + s.w - 1 + i, q = st.S.find(q => q !== s && q.mode === 'rest' && !q.home && x >= q.tx && x < q.tx + q.w && row - 1 >= q.ty && row - 1 < q.ty + q.w);
      if (q) { if (i === 1) break; s.shut = true; by = q; } else if (solidFor(tile(x, row - 1), G.players[0]) || !(tile(x, row) === '=' || solidFor(tile(x, row), G.players[0]))) s.shut = true;
    }
    s.shutT = s.shut ? (s.shutT || 0) + dt : 0; if (s.shutT > 8) { s.shutT = 0; this.crumble(by || s); }
  },
  // pushers walk right behind the moving stone, pullers right in front of it
  escort(s, M) {
    const v = s.w > 2 ? 118 : 138;
    for (const [p, how] of M.who) { p.pushing = { t: 0.1, how }; }
    for (const p of G.players) if (p.alive && p.y + p.h > s.Y + 4 && p.y < s.Y + s.w * T - 3) {
      const l = s.X - p.w, r = s.X + s.w * T, mid = p.x + p.w / 2 < s.X + s.w * 15;
      if (mid && p.x > l) { p.x = l; p.vx = Math.min(p.vx, s.dir * v); } else if (!mid && p.x < r) { p.x = r; p.vx = Math.max(p.vx, s.dir * v); }
      const pl = M.who.find(w => w[0] === p && w[1] === 'pull'); if (pl) { p.x = s.dir > 0 ? r : l; p.vx = 0; }
    }
  },
  // it came to rest: is this its place? or somewhere it can never leave?
  rest(st, s) {
    const h = SSP.homes.find(h => h.id === s.id), row = s.ty + s.w;
    if (s.id === 'sphinx' && row > SSP.L + 4) { this.crumble(s); s.wait = Infinity; Sfx.play('sspThud', 1.6); fxShake(0.6); Cam.kick(0, 12); for (let i = 0; i < 4; i++) FX.shards(s.X + s.w * 15 + (i - 1.5) * 24, s.Y + 60, 14, ['#c4935a', '#efcf96', '#8a5a38', '#e9b949'], 420); this.cloud(s.X + s.w * 15, s.Y + 70, 230, 10, 20); return; }
    if (h && !s.home && h.x === s.tx && h.y === row) { s.home = true; FX.sparks(s.X + s.w * 15, row * T - 4, 18, '#ffe08a', -1.57, 1.2, 260); if (h.sink) { s.mode = 'sink'; s.sink = 0; this.put(s, '.'); s.m.off = true; Sfx.play('sspRumble'); } else { Sfx.play('sspHome'); hitStop(0.04); fxShake(0.12); FX.ring(s.X + s.w * 15, s.Y + s.w * 15, 60, '#ffe08a', 5, 0.4); this.landed(st, s); } return; }
    if (row > s.y1 || s.tx < s.x0 || s.tx + s.w - 1 > s.x1) this.crumble(s);
  },
  // a cloud of sand and dust, w px wide
  cloud(x, y, w, n, size) { for (let i = 0; i < n; i++) FX.smoke(x + ((i + 0.5) / n - 0.5) * w, y + (Math.random() - 0.5) * size * 2.4, 3, i % 3 ? 'rgba(240,210,158,0.6)' : 'rgba(204,168,120,0.55)', size * (0.6 + Math.random() * 0.7)); },
  // stones burst over w px (no fire and no black smoke)
  bang(x, y, k, w) {
    FX.flash(x, y, 95 * k, '#fff2cc', 0.2); this.cloud(x, y, w, 12, 22 * k);
    Lumen.flash('#fff2cc', 0.3 * k); fxShake(0.26 + 0.14 * k); hitStop(0.07); Cam.punch(0.08 * k);
  },
  crumble(s) { this.put(s, '.'); s.m.off = true; s.mode = 'gone'; s.wait = 0.8; FX.shards(s.X + s.w * 15, s.Y + s.w * 15, 22, ['#c4935a', '#efcf96', '#8a5a38'], 320); this.cloud(s.X + s.w * 15, s.Y + s.w * 20, s.w * 34, 5, 12); Sfx.play('sspThud', 0.7); },
  is(st, id) { const s = st.S.find(q => q.id === id); return s.home && (s.mode !== 'sink' || s.sink >= 1); },
  landed(st, s) {
    FX.word(['Click!', 'It fits!', 'Yes!'][st.S.filter(q => q.home).length % 3], s.X + s.w * 15, s.Y - 8, '#ffe08a', 22);
    if (['bird', 'sun', 'eye'].every(k => this.is(st, k)) && !st.alive) { st.alive = 0.01; Cam.show(44 * T, 48 * T, 42 * T, 17.4 * T, 3.4); Sfx.play('roundWin'); }
    if (this.is(st, 'left') && this.is(st, 'right') && !st.geyser) { st.geyser = 0.01; Sfx.play('sspRumble'); }
    if (s.id === 'day' || s.id === 'night') { st.eyes = (st.eyes || 0) + 1; Sfx.play('sspWake'); fxShake(0.4); this.pebbles(st, 131, 172, SSP.F5 - 17, 16); }
  },
  pebbles(st, x0, x1, row, n) { for (let i = 0; i < n; i++) st.drops.push({ x: (x0 + Math.random() * (x1 - x0)) * T, y: row * T, vy: Math.random() * 60, r: 2 + Math.random() * 5, a: Math.random() * 6 }); },

  // the beam: down from the roof, turned by every mirror it meets
  trace(st) {
    let x = SSP.beam.x, y = SSP.beam.y0, dx = 0, dy = 1; const pts = [[x, y]], lit = {}, E = SSP.beam.eye;
    for (let n = 0, hop = 0; n < 900 && hop < 6; n++) {
      const s = st.S.find(s => s.g === 'mirror' && s.mode !== 'gone' && !lit[s.id] && x > s.X + 1 && x < s.X + s.w * T - 1 && y > s.Y && y < s.Y + s.w * T);
      if (s) { const w = s.w * T, k = dy ? (x - s.X) : (y - s.Y); if (dy) y = s.Y + k; else x = s.X + k; lit[s.id] = 1; pts.push([x, y]); [dx, dy] = [dy, dx]; hop++; x += dx * 2; y += dy * 2; continue; }
      if (dx > 0 && x >= E.x - 2 && y > E.y0 && y < E.y1) { lit.eye = 1; break; }
      const c = tile(Math.floor(x / T), Math.floor(y / T)); if (c === '#' || c === 'Y' && !G.level.sw.Y.on) break;
      x += dx * 6; y += dy * 6; if (x > 126 * T || y > (SSP.F2 + 4) * T) break;
    }
    pts.push([x, y]); st.beam = pts; return lit;
  },

  pre(dt) {
    const st = G.mst, L = G.level, ps = G.players, { F2, F4, F5, ROOF } = SSP;
    ps.forEach(p => { if (p.pushing && (p.pushing.t -= dt) <= 0) p.pushing = null; });
    this.stoneStep(st, dt); if (G.mode !== 'play') return;
    // the sphinx block reaches the cracked slab: down goes everything
    const sp = st.S[1]; if (!st.crash && sp.mode === 'rest' && sp.tx >= 25) { st.crash = 0.01; Sfx.play('htdCrack', 0.6); Sfx.play('sspRumble'); fxShake(0.3); }
    if (st.crash > 0 && st.crash < 9) {
      const was = st.crash; st.crash += dt; if (was < 0.7) { fxShake(0.1 + was * 0.2); if (Math.random() < dt * 30) FX.dust((21 + Math.random() * 10) * T, SSP.L * T, 0, 2); }
      if (was < 0.7 && st.crash >= 0.7) { for (let y = SSP.L; y < SSP.L + 2; y++) for (let x = 21; x < 31; x++) { L.grid[y][x] = '.'; FX.shards(x * T + 15, y * T + 10, 4, ['#efcf96', '#c4935a', '#8a5a38'], 300); } this.bang((sp.tx + 1.5) * T, SSP.L * T, 0.8, 300); Sfx.play('sspThud', 1.4); HUD.chapter('Whoa!', 'Into the pyramid'); for (const p of ps) if (p.alive && p.y > 30 * T && p.x > 20 * T) p.mood = 'scared'; st.fell = true; }
    }
    // the wall behind the picture
    if (st.alive) { st.alive += dt; if (st.alive > 1.5 && !L.sw.W.keep) { L.sw.W.keep = Infinity; Sfx.play('sspRumble'); fxShake(0.3); } }
    st.open.W = approach(st.open.W, L.sw.W.on ? 1 : 0, dt * 0.9); st.open.Y = approach(st.open.Y, L.sw.Y.on ? 1 : 0, dt * 0.9);
    // light
    const lit = this.trace(st); for (const s of st.S) if (s.g === 'mirror') { if (lit[s.id] && !s.glow) { Sfx.play('sspBeam'); FX.glint(s.X + s.w * 15, s.Y + s.w * 15, '#fff6c8', 26); } s.glow = !!lit[s.id]; }
    st.eyeT = approach(st.eyeT, lit.eye ? 1 : 0, dt * 1.1); if (st.eyeT >= 1 && !L.sw.Y.keep) { L.sw.Y.keep = Infinity; Sfx.play('sspRumble'); Sfx.play('roundWin'); fxShake(0.35); Cam.show(104 * T, 50 * T, 28 * T, 15.6 * T, 1.8); }
    this.sandStep(st, dt); this.chamber(st, dt); this.boatStep(st, dt);
  },
  // the boat of the sun: it comes sailing as the roof bursts, waits by its edge, and takes them away
  boatStep(st, dt) {
    if (!st.broke) return; const B = st.boat, D = st.deck, ps = G.players, y = SSP.ROOF * T; B.on = true; B.t += dt;
    // nobody runs over the edge while the boat is still on its way, or out over its bow
    const end = B.in ? B.x + 102 - 22 : 176.2 * T; for (const p of ps) if (p.alive && p.y < (SSP.ROOF + 1) * T && p.x > end) { p.x = end; p.vx = Math.min(p.vx, 0); }
    // whoever tumbles down the steep far side of the pyramid, or strolls a long way down its steps, is back on the roof
    for (const p of ps) if (p.alive && (p.x > 178 * T && p.y > (SSP.ROOF + 8) * T || p.x < 116 * T && p.y < SSP.F4 * T)) { G.safe[p.id] = null; G.spawnPts[p.id] = { x: (172 + p.id * 1.2) * T, y: SSP.ROOF * T - PH }; kill(p); }
    if (!B.in) { const u = clamp(1 - B.t / 3.2, 0, 1), e = u * u * (3 - 2 * u); B.x = SSP.boat + e * 760; B.y = y - Math.sin(e * 1.5) * 130; B.v = u * 300; B.r = -0.1 * u; if (u <= 0) { B.in = B.plank = true; D.off = false; Sfx.play('sspThud', 0.5); } return; }
    if (!B.go) { B.v = 0; B.hold = ps.every(p => p.alive && p.onMover === D && p.x > SSP.boat - 100) ? (B.hold || 0) + dt : 0; if (B.hold > 0.3) { B.go = 0.001; Sfx.play('roundWin'); Cam.box = { x: 0, y: -900, w: Cam.mapW() + 900, h: Cam.mapH() + 900 }; } return; }
    B.go += dt; B.v = Math.min(120, B.v + 90 * dt); B.x += B.v * dt; B.y -= B.v * 0.3 * dt; B.r = -0.05 * Math.min(1, B.go) + Math.sin(B.go * 2) * 0.012; Movers.to(D, D.x + B.v * dt, B.y);
    for (const p of ps) { p.mood = 'happy'; p.x = clamp(p.x, B.x - 98, B.x + 98 - p.w); if (p.y + p.h > B.y + 3) { p.y = B.y - p.h; p.vy = 0; } }
    if (B.go > 2.6 && !B.done) { B.done = true; G.level.goal = { x: B.x, y: B.y - 40 }; levelClear(); }
  },

  sandStep(st, dt) {
    const L = G.level, ps = G.players, { F2, F4, F5 } = SSP, q = st.pool;
    if (!st.sand) { if (ps.every(p => p.alive && p.x > 138.2 * T && p.y > (F4 - 5) * T)) { /* (also with somebody who has climbed ahead) */ st.sand = 1; st.level = F2 * T + 34; for (let y = F2 - 10; y < F2; y++) for (let x = 129; x < 131; x++) L.grid[y][x] = '%'; st.shut = 0.001; Sfx.play('sspThud', 1.5); fxShake(0.5); FX.dust(130 * T, F2 * T, 0, 20); HUD.chapter('Sand!', 'Up, up, up'); } return; }
    st.shut = Math.min(1, st.shut + dt * 6);
    // the pillar: once the ram touches it, over it goes
    const ram = st.S.find(s => s.id === 'ram'); if (!st.tipOn && ram.tx === 145 && ram.mode === 'rest') { st.tipOn = true; Sfx.play('htdCrack', 0.5); for (let y = F2 - 22; y < F2 - 10; y++) for (let x = 143; x < 145; x++) L.grid[y][x] = '.'; ram.home = true; }
    if (st.tipOn && st.tip < 1) { st.tipV = (st.tipV || 0.12) + dt * (0.4 + st.tip * 5); st.tip += st.tipV * dt; if (st.tip >= 1) { st.tip = 1; for (let x = 131; x < 143; x++) { L.grid[F2 - 12][x] = '%'; L.grid[F2 - 11][x] = '%'; } for (const p of ps) if (p.alive && p.x < 143 * T && p.x > 130 * T && p.y + p.h > (F2 - 12) * T && p.y < (F2 - 10) * T) p.y = (F2 - 12) * T - p.h; Sfx.play('sspThud', 1.6); fxShake(0.6); Cam.kick(0, 12); hitStop(0.06); for (let i = 0; i < 6; i++) FX.dust((132 + i * 2) * T, (F2 - 10) * T, 0, 8, 'rgba(240,206,150,0.8)'); { const v = Cam.view(); FX.word('CRASH!', clamp(138 * T, v.x + 110, v.x + v.w - 110), (F2 - 13) * T, '#ffe08a', 28); } } }
    // the sand: slow while someone is still low, never far behind
    if (!st.geyser) { const low = Math.max(...ps.map(p => (p.alive ? p.y + p.h : 0))), gap = st.level - low; st.sand += dt; const calm = !st.S.find(s => s.id === 'foot').home && st.sand < 30; st.level -= (gap > 330 ? 60 : gap > 190 ? 34 : gap > 90 ? 17 : 9) * dt; st.level = Math.max(st.level, calm ? F2 * T - 7 : F4 * T + 24); }
    q.y = st.level; q.h = F2 * T + 30 - st.level; st.sandT = (st.sandT || 0) - dt; if (st.sandT <= 0) { st.sandT = 0.5; Sfx.play('sspSand'); }
    if (st.geyser > 0 && st.geyser < 20) {
      const was = st.geyser; st.geyser += dt; const t = st.geyser;
      if (was < 1.0) { fxShake(0.16 + was * 0.2); if (Math.random() < dt * 26) FX.shards((140 + Math.random() * 6) * T, (F5 + 2) * T, 2, ['#c4935a', '#efcf96'], 120); }
      if (was < 1.0 && t >= 1.0) { for (let y = F5; y < F4 - 4; y++) for (let x = 140; x < 146; x++) { L.grid[y][x] = '.'; FX.shards(x * T, y * T, 2, ['#c4935a', '#efcf96', '#8a5a38'], 420); } this.bang(143 * T, 36 * T, 0.9, 190); Sfx.play('sspThud', 1.6); HUD.chapter('Whoosh!', ''); }
      if (t >= 1.0 && t < 3.2) {
        st.spout = 1; let up = 0; for (const p of ps) { if (!p.alive) { p.respawnT = Math.min(p.respawnT, 0.05); up++; continue; } const feet = p.y + p.h, o = ps[1 - p.id], side = (o.x === p.x ? p.id : p.x > o.x) ? 1 : -1 /* (out on the side where they are: they can't get past each other in the shaft) */, over = p.x + p.w > 140 * T - 4 && p.x < 146 * T + 4, cx = 143 * T + side * 27 - p.w / 2 - p.x;
          // far down in the shaft, under ledges: the sand sweeps them up past everything first
          if (feet > F4 * T + 6 || p.sweep) { p.sweep = (p.sweep || p.y) - 900 * dt; p.x += clamp(cx, -520 * dt, 520 * dt); p.y = p.sweep; p.vy = p.vx = 0; p.jumping = false; if (p.sweep + p.h < F4 * T - 4 && (Math.abs(cx) < 8 || p.sweep < (F5 + 5) * T)) { p.x = 143 * T + side * 27 - p.w / 2; p.sweep = 0; p.vy = -420; } continue; }
          if (p.out && feet <= F5 * T + 4) up++;
          if (feet > F5 * T + 4 || (over && feet > F5 * T - 50)) { if (feet > F5 * T + 4) p.out = false; p.vy = Math.max(-760, Math.min(p.vy, -200) - 2600 * dt); p.jumping = false; moveX(p, clamp(cx, -420 * dt, 420 * dt), true); p.vx = 0; if (Math.abs(cx) > 40 && p.y > 36 * T) p.vy = Math.max(p.vy, -60); }
          else if (over) { p.vx = side * 270; p.vy = Math.max(p.vy, -330); if (p.vy > 60) p.vy = 60; } else if (!p.out) { p.out = true; up++; } }
        if (up < 2) st.geyser = Math.min(st.geyser, 2.6);
      }
      if (t >= 3.2 && !st.capped) { st.capped = true; for (let x = 140; x < 146; x++) { L.grid[F5][x] = '%'; L.grid[F5 + 1][x] = '%'; L.grid[F5 + 2][x] = '%'; } for (const p of ps) if (p.alive && p.y + p.h > F5 * T && p.y < 38 * T) { p.y = F5 * T - p.h; p.vy = 0; } G.spawnPts = [{ x: 137 * T, y: F5 * T - PH }, { x: 139 * T, y: F5 * T - PH }]; G.safe = [null, null]; HUD.chapter('The Pharaoh', 'Open his eyes'); st.part = 5; }
    }
    st.spout = Math.max(0, (st.spout || 0) - dt * 0.8);
  },

  chamber(st, dt) {
    const L = G.level, ps = G.players, { F5, ROOF } = SSP, H2 = st.hand, day = this.is(st, 'day'), night = this.is(st, 'night');
    st.face[0] = approach(st.face[0], day ? 1 : 0, dt * 0.8); st.face[1] = approach(st.face[1], night ? 1 : 0, dt * 0.8);
    if (!(day && night)) return;
    st.hands += dt; const rest = F5 * T - 16;
    if (st.hands < 1.6) { const k = clamp(st.hands / 1.4, 0, 1); H2.off = k < 0.6; Movers.to(H2, H2.x, F5 * T + 60 - 76 * k * k * (3 - 2 * k)); if (Math.random() < dt * 30) FX.dust(H2.x + Math.random() * 150, F5 * T, 0, 2); if (st.hands > 0.1 && !st.said) { st.said = true; HUD.chapter('He is awake!', 'Climb into his hands'); } return; }
    H2.off = false; const on = ps.filter(p => H2.on[p.id]).length, high = p => p.alive && p.y < (ROOF + 3) * T, low = ps.some(p => p.alive && p.y > (F5 - 9) * T);
    // up with both (or with the last one), and down again for anyone who fell off
    if (st.up <= 0) { if (on === 2 || (on === 1 && ps.some(p => !H2.on[p.id] && high(p)))) st.ride = 1; else if (st.ride < 0) st.ride = 0; }
    st.miss = st.up >= 1 && low ? (st.miss || 0) + dt : 0; if (st.miss > 1.2) st.ride = -1;
    st.upV = approach(st.upV || 0, st.ride || 0, dt * 1.2); const span = rest - ROOF * T; st.up = clamp(st.up + st.upV * dt * 150 / span, 0, 1); if (st.up <= 0 || st.up >= 1) st.upV = st.ride > 0 && st.up <= 0 ? st.upV : 0; Movers.to(H2, H2.x, rest - span * st.up);
    // at the top he lays his fingers over the gap to both edges of the hole, so that one can walk off his hands
    st.flat = approach(st.flat || 0, st.up >= 1 ? 1 : 0, dt * 2.8); H2.w = st.flat > 0.7 ? 212 : 150; H2.x = SSP.face.x - H2.w / 2;
    if (Math.abs(st.upV) > 0.1 && st.up < 1) { st.gr = (st.gr || 0) - dt; if (st.gr <= 0) { st.gr = 0.4; Sfx.play('sspGrind'); fxShake(0.08); } }
    // the roof bursts before their heads touch it
    if (!st.broke && H2.y < (ROOF + 5) * T + 150) { st.broke = true; for (let y = ROOF; y < F5 - 17; y++) for (let x = 149; x < 156; x++) { L.grid[y][x] = '.'; FX.shards(x * T + 15, y * T + 10, 3, ['#efcf96', '#c4935a', '#8a5a38'], 460); } this.bang(SSP.face.x, (ROOF + 3) * T, 1.1, 230); Lumen.flash('#fff2cc', 0.5); Sfx.play('sspThud', 1.7); Sfx.play('roundWin'); for (let i = 0; i < 40; i++) confetti(SSP.face.x + (Math.random() - 0.5) * 200, (ROOF + 1) * T); }
    // (his fingers keep whoever rides, or hops about up there, from falling out)
    for (const p of ps) if (st.up < 1 && st.up > 0 && (p.onMover === H2 || (p.alive && p.y + p.h < H2.y + 24 && p.y + p.h > H2.y - 170 && Math.abs(p.x + p.w / 2 - H2.x - H2.w / 2) < H2.w / 2 + 6))) { const l = H2.x + 8, r = H2.x + H2.w - 8 - p.w; p.x = clamp(p.x, l, r); }
  },
  onKill(p) {
    // the third fall into the spikes under the sunbeam: out on the other side
    const st = G.mst; if (p.x > 91 * T && p.x < 98 * T && p.y > SSP.F2 * T) { const at = G.safe[p.id], left = !at || at.x < 95 * T; p.pits = p.pits && p.pits.left === left ? { left, n: p.pits.n + 1 } : { left, n: 1 }; if (p.pits.n > 2) { p.pits = null; G.safe[p.id] = null; G.spawnPts[p.id] = { x: (left ? 99 : 89) * T, y: SSP.F2 * T - PH }; } }
    if (st.sand && !st.geyser && p.x > 129 * T) { st.level = Math.min(SSP.F2 * T + 20, st.level + 75); this.safeAbove(st, p); }
  },
  safeAbove(st, p) {
    // back on the highest place they reached that is still clear of the sand
    const F = SSP.F2, o = other(p), spots = [[134, F - 5], [142, F - 5], [156, F - 7], [152, F - 10], [134, F - 12], [132, F - 15], [137, F - 17], [142.5, F - 20]]; let b = null; const goal = o.alive && o.x > 131 * T ? o.y + o.h : st.level - 100;
    for (const [x, r] of spots) { if (r * T > st.level - 30) continue; if (r === F - 12 && st.tip < 1) continue; if (!b || Math.abs(r * T - goal) < Math.abs(b[1] * T - goal)) b = [x, r]; } if (b) { G.safe[p.id] = null; G.spawnPts[p.id] = { x: b[0] * T - 11 + p.id * 8, y: b[1] * T - PH }; }
  },

  step(dt) {
    const st = G.mst, ps = G.players, far = Math.max(...ps.map(p => (p.alive ? p.x : 0))) / T, { F2, F5 } = SSP; Pickups.step(); if (st.sand && !st.geyser) Pools.step();
    // Somebody has to go back a little for the way round (the steps before the pit of The Sunbeam) and the other one stands so far ahead that the picture
    // ends there: it gives way, and comes back once they are together again.
    { const f = Cam.cfg, least = G.level.def.cam.min, [a, b] = ps[0].x < ps[1].x ? ps : [ps[1], ps[0]], tug = a.alive && b.alive && a.input.left && a.x < Cam.x + 14 && Cam.z < f.min + 0.02; st.tug = clamp((st.tug || 0) + (tug ? dt : -dt * 0.7), 0, 1);
      if (st.tug > 0.5) f.min = Math.max(0.5, f.min - 0.3 * dt); else if (f.min < least && b.x - a.x < 34 * T) f.min = Math.min(least, f.min + 0.15 * dt); }
    for (const s of st.S) if (s.mode === 'slide' || s.mode === 'rest') for (const p of ps) if (p.alive && s.mode === 'slide' && p.y + p.h > s.Y + 4 && p.y < s.Y + s.w * T - 3) { const mid = p.x + p.w / 2 < s.X + s.w * 15; if (mid && p.x + p.w > s.X) p.x = s.X - p.w; else if (!mid && p.x < s.X + s.w * T) p.x = s.X + s.w * T; }
    ps.forEach(p => { p.pose = p.pushing ? p.pushing.how : null; if (st.S.some(s => s.strain > 0.5 && Math.abs(s.X + s.w * 15 - p.x - 11) < s.w * 15 + 60)) p.mood = 'fierce'; else if (st.geyser > 1 && !st.capped) p.mood = 'scared'; else if (st.hands > 1.6 && st.up > 0.02) p.mood = 'wow'; else if (st.sand && !st.geyser && st.level - p.y < 110) p.mood = 'scared'; else if (!(st.crash > 0.6 && st.crash < 1.6)) p.mood = null; if (p.pose === 'pull') p.face = -Math.sign(p.vx || p.face) || p.face; });
    const at = [0, 32, 86, 131], nm = [['The Dig', 'Push the stone to the wall'], ['Hall of Pictures', 'Every stone has its place'], ['The Sunbeam', 'Turn the mirrors']];
    if (!st.hello) { st.hello = true; HUD.chapter(...nm[0]); } for (let i = st.part + 1; i < 3; i++) if (far > at[i] && (i > 1 || ps.some(p => p.y > 55 * T))) { st.part = i; HUD.chapter(...nm[i]); if (i === 1) { Cam.show(42 * T, 48 * T, 44 * T, 17.4 * T, 2); G.spawnPts = [{ x: 33 * T, y: F2 * T - PH }, { x: 34.4 * T, y: F2 * T - PH }]; } }
    for (const d of st.drops) { d.vy += 900 * dt; d.y += d.vy * dt; } st.drops = st.drops.filter(d => { if (d.y > F5 * T - 2 && d.y < (F5 + 3) * T) { FX.dust(d.x, F5 * T, 0, 1); return false; } return d.y < 70 * T; });
  },

  // ---------- drawing (js/levels/world28/stone-scenes.js)
  backdrop() { SSPA.show.sky(); return true; },
  back() { SSPA.show.back(G.mst); },
  draw() { SSPA.show.draw(G.mst); },
  drawTop() { SSPA.show.top(G.mst); },
  // the background painters (js/painters.js) see the level as it begins. Here is what comes later: every stone at home, the picture and the
  // king awake, the sand, the holes, the hands and the boat
  pictures() {
    if (!Painters.on) return; const was = G.mst, cam = [Cam.x, Cam.y, Cam.z], fl = G.level.flags.map(f => f.on), { F2, F5, ROOF } = SSP, z = Cam.cfg.min, look = (o, x, y) => { G.mst = Object.assign({}, was, { S: was.S.map(s => Object.assign({}, s, { home: true, lit: 0.5, mode: 'rest' })), alive: 0.8, crash: 9, eyeT: 0.5, face: [0.5, 0.5], broke: true }, o); Cam.z = z; Cam.x = x * T; Cam.y = y * T; SSPA.show.back(G.mst); SSPA.show.draw(G.mst); SSPA.show.top(G.mst); };
    try {
      for (const k in NILE.PUFFS) for (let v = 0; v < 4; v++) NILE.puff(k, v); G.level.flags.forEach(f => { f.on = true; }); for (const [x, y] of [[8, 30], [34, 44], [48, 44], [86, 44], [100, 44]]) look({}, x, y);
      const low = { sand: 5, level: (F2 - 6) * T, shut: 0.9, tip: 0.5 }; look(low, 122, 40); look(low, 122, 30); const up = { sand: 5, level: 46 * T, shut: 1, tip: 1, geyser: 2, spout: 1, capped: true, hands: 2, up: 0.5, hand: Object.assign({}, was.hand, { y: 24 * T }) }; look(up, 122, 26); look(up, 132, 14);
      look(Object.assign(up, { boat: { on: 1, x: SSP.boat, y: ROOF * T, r: 0, v: 0, plank: 1 }, hand: Object.assign({}, was.hand, { y: ROOF * T }) }), 158, 0); look(up, 130, 0);
    } finally { G.mst = was; [Cam.x, Cam.y, Cam.z] = cam; G.level.flags.forEach((f, i) => { f.on = fl[i]; }); }
  },
  hud() {
    const st = G.mst, ps = G.players, L = G.level; HUD.count(0, () => PICKUP_ART.scarab(), Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    // a heavy stone and only one at it: call the other
    for (const s of st.S) if (s.strain > 0.6 && (s.need > 1 || s.heavy)) { const a = ps[s.by], b = other(a); if (b.alive) { const D = a.x - b.x, away = Math.abs(D) > 95 || Math.abs(a.y + a.h - b.y - b.h) > 40 || (b.x + 11 - s.X - s.w * 15) * (a.x + 11 - s.X - s.w * 15) < 0; HUD.prompt(b.id, (!away ? s.want : Math.abs(D) < 70 ? -s.want : D) > 0 ? 'right' : 'left', away ? 'Go to ' + (a.id ? 'Bo' : 'Pip') : 'Push too!'); } HUD.point(s.X + s.w * 15, s.Y, { id: b.id }); }
    // nobody gets behind it any more: pull
    for (const s of st.S) if (s.shutT > 0.6 && s.need === 1 && !s.strain) { const d = this.way(s), p = ps.find(p => p.alive && Math.abs(p.y + p.h - s.Y - s.w * T) < 8 && Math.abs((d > 0 ? p.x - s.X - s.w * T : s.X - p.x - p.w)) < 90); if (p) HUD.prompt(p.id, [d > 0 ? 'right' : 'left', 'act'], 'Hold: pull it'); }
    if (st.hands > 1.6 && st.up < 0.02) ps.forEach(p => { if (p.alive && !st.hand.on[p.id]) { HUD.point(SSP.face.x, st.hand.y - 6, { id: p.id }); if (p.grounded && Math.abs(p.x + 11 - SSP.face.x) < 80) HUD.prompt(p.id, 'jump', 'Hop on'); } });
    if (G.time < 14 && st.S[0].tx === 9 && ps[0].alive) HUD.point(10 * T, 44 * T, {});
  },
  test: { SSP },
};
