/* Pip & Bo - Level 4-1 King of the Hill: the five hills of the crater, one a round, and what each of them does. The fight
   itself is in king-of-the-hill.js, the pictures in king-of-the-hill-view.js.

   The map is 46 x 24 tiles: a moat of lava and an island 32 tiles wide. A hill is 12 rows of the
   island (KOTH_HILLS): '#' stone, '=' a plank, 'h' the air over the top (where you score), 'g' the golden glove, 'J' a
   steam vent. Lava never knocks you out: it throws you back at the island with your trousers on fire. */
'use strict';

const KOTH_X = 7, KOTH_Y = 8, KOTH_LAVA = 584;  // where the island starts (tiles), how high the lava stands
const KOTH_HILLS = {
  classic: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '.....====....hhhhhh....====.....',
    '.............######.............',
    '...........##########...........',
    '.===.....##############.....===.',
    '.......##################.......',
    '.....######################.....',
    '################################',
  ],
  springs: [
    '................................',
    '................................',
    '................................',
    '.............hhhhhh.............',
    '.............######.............',
    '.............######.............',
    '...====.....########.....====...',
    '............########............',
    '.......===..########..===.......',
    '...........##########...........',
    '...J......J##########J......J...',
    '################################',
  ],
  mitts: [
    '................................',
    '................................',
    '................................',
    '................................',
    '................................',
    '.............hhhhhh.............',
    '.........####======####.........',
    '........#####......#####........',
    '......#######......#######......',
    '.....########......########.....',
    '...##########......##########...',
    '#############......#############',
  ],
  gold: [
    '................................',
    '................................',
    '................................',
    '................................',
    '....hhhhhh............hhhhhh....',
    '....######.....g......######....',
    '....######..==....==..######....',
    '...########..hhhhhh..########...',
    '...########..######..########...',
    '..##########.######.##########..',
    '..############################..',
    '################################',
  ],
  shrink: [
    '................................',
    '................................',
    '................................',
    '.............hhhhhh.............',
    '.............######.............',
    '...........##########...........',
    '.====....##############....====.',
    '.......##################.......',
    '.....######################.....',
    '...##########################...',
    '...##########################...',
    '################################',
  ],
};
const KOTH_EV = {
  hot: { vy: 860, vx: 270, stun: 0.42, burn: 1.3, cost: 1, credit: 3.5 }, // out of the lava: up, inland, dazed; seconds it costs; who gets the credit (s since their hit)
  vent: { every: 7.5, first: 5, warn: 1.3, blow: 0.45, r: 27, vy: 820 },     // the old geyser in the middle of the steep hill
  sun: { stay: 8.5, warn: 1.5, fly: 1.3 },                                    // Twin Peaks: how long the sun stays on one top
  rise: { from: 5, to: 32, y: 500 },                                           // Eruption: the lava climbs from / until (s), up to y
  crumble: [9, 21], crumbleWarn: 1.6,                                           // ...and the top loses a block at each end
  bomb: { first: 4, every: 2.6, warn: 1.25, r: 46, kx: 420, vy: 470, stun: 0.4 },
};

// a level of its own: the ground plan with the first hill in it
(() => {
  const rows = []; for (let y = 0; y < 24; y++) {
    const q = y - KOTH_Y, mid = q < 0 ? '.'.repeat(32) : q < 12 ? KOTH_HILLS.classic[q].replace(/#/g, '%').replace(/[hg]/g, '.') : '%'.repeat(32);
    rows.push('%......' + mid + '......%'); // (a wall at each end that nobody sees)
  }
  const put = (y, x, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); }; put(18, KOTH_X + 1, '1'); put(18, KOTH_X + 30, '2');
  Object.assign(LEVELS.find(l => l.name === 'King of the Hill'), {
    mode: 'koth', match: { bestOf: 5, roundTime: 70 }, act: { label: 'punch' }, big: true, recordName: 'King of the Hill 2',
    cam: { zoom: 1.34, min: 0.75, look: 24, pad: [190, 118], leash: false, y: 0.54 }, scenes: ['koth1', 'koth2', 'koth3', 'koth4', 'koth5'],
    tip: 'Stand alone on top of the hill to score. Tap punch to jab, hold it for a MEGA punch!',
    theme: { terrain: { base: 'volcano', col: '#6a4a48', col2: '#4f3540', deep: '#20121f', stone: '#8a655c', top: 'moss', grass: '#7fae58', grass2: '#4a7a44', under: '' }, stone: '#6d5643', stoneLight: '#806650', stoneEdge: '#4e3d30' },
    switches: {}, map: rows,
  });
})();

// put a hill on the island: the map, where you score, the vents, the lava
function kothArena(st, name) {
  const g = G.level.grid, rows = KOTH_HILLS[name]; st.arena = name; st.sites = []; st.goldSpots = []; st.springs = []; let run = null;
  for (let y = 0; y < 12; y++) for (let x = 0; x <= 32; x++) {
    const ch = x < 32 ? rows[y][x] : '.', X = KOTH_X + x, Y = KOTH_Y + y;
    if (ch === 'h') { if (!run) run = { x0: X * T, top: (Y + 1) * T }; } else if (run) { run.x1 = X * T; st.sites.push(run); run = null; }
    if (x === 32) continue; g[Y][X] = ch === '#' ? '%' : ch === '=' ? '=' : '.';
    if (ch === 'g') st.goldSpots.push({ x: (X + 1) * T, y: Y * T + T / 2, side: x < 16 ? 0 : 1 });
    if (ch === 'J') st.springs.push({ tx: X, ty: Y, x: X * T + T / 2, y: (Y + 1) * T, t: 0, dir: 0 });
  }
  for (let x = 0; x < 32; x++) for (let y = 12; y < 16; y++) g[KOTH_Y + y][KOTH_X + x] = rows[11][x] === '#' ? '%' : '.';
  // the middle of Twin Peaks comes first, the two tops after it
  if (st.sites.length > 1) st.sites.sort((a, b) => Math.abs(a.x0 + a.x1 - 1380) - Math.abs(b.x0 + b.x1 - 1380)); kothSite(st, 0);
  Pools.reset(); const lava = (x, w) => Pools.add({ kind: 'lava', x, w, y: KOTH_LAVA, h: 240 });
  if (name === 'shrink') lava(20, 1340); else { lava(20, 194); lava(1166, 194); if (name === 'mitts') lava((KOTH_X + 13) * T - 4, 188); }
  st.sunT = 0; st.sunFly = 0; st.sunAt = null; st.vent = { t: KOTH_EV.vent.first, on: 0, hit: [false, false] }; st.bombs = []; st.bombT = KOTH_EV.bomb.first; st.falls = []; st.fallN = 0; st.lavaY = KOTH_LAVA;
}
function kothSite(st, i) { const q = st.sites[i]; st.site = i; st.zoneX0 = q.x0; st.zoneX1 = q.x1; st.sumTop = q.top; st.hx = (q.x0 + q.x1) / 2; }

// into the lava: up and back to the island, trousers on fire, a second of hill time gone
function kothScald(p, pool) {
  const st = G.mst, s = st.pl[p.id], K = KOTH_EV.hot, cx = p.x + p.w / 2, gap = pool.w < 200 && pool.x > 300, again = s.hot > 0.5;
  const mid = (KOTH_X + 16) * T, dir = gap ? (cx < mid ? -1 : 1) : cx < mid ? 1 : -1; Pools.splash(cx, pool, 1.7); FX.boom(cx, pool.y - 6, 0.55);
  p.y = Math.min(p.y, pool.y - p.h * 0.5 - 1); p.vy = -K.vy - (gap ? 90 : 0); p.vx = dir * K.vx * (gap ? 0.75 : 1); p.carryVx = 0; p.grounded = false; p.jumping = false; p.offT = 0.05; p.sx = 0.65; p.sy = 1.45;
  p.stun = kothStunCap(p, K.stun); kothDrop(p, true); s.launched = false; s.hot = K.burn; st.rs.dips++; st.dips[p.id]++; Sfx.play('kothHotfoot', p.id); rumble(p.id, 0.9, 0.7, 260); fxShake(0.2); Cam.kick(0, 12); kothCrowd(1 - p.id, 1);
  if (again) return; const by = s.lastBy >= 0 && G.match.roundT - s.hitAt < K.credit ? s.lastBy : -1;
  kothPop(['HOT HOT HOT!', 'YOWCH!', 'Trousers on fire!'][st.rs.dips % 3], cx, p.y - 60, { size: 24, col: '#ff9a4a', life: 1.1, big: true, rise: 40 });
  if (by >= 0) { st.ringOuts[by]++; if (!reduceMotion && !G.manual) { G.slow = 0.4; st.slowEnd = G.clock + 0.55; } Cam.punch(0.1); }
  kothKnockOut(by >= 0 ? G.players[by] : other(p), p, K.cost, 44);
}

// what a hill does while the round runs
function kothHillStep(st, dt) {
  const E = KOTH_EV, m = G.match, ps = G.players, R = MODES.koth.rand; Pools.step({ onIn: kothScald });
  for (const p of ps) { const s = st.pl[p.id]; s.hot = Math.max(0, s.hot - dt); }
  if (st.arena === 'springs') { // the old geyser in the middle of the top
    const v = st.vent, V = E.vent, was = v.t; v.t -= dt; v.on = Math.max(0, v.on - dt); if (was > V.warn && v.t <= V.warn) Sfx.play('kothRumble');
    if (v.t <= 0) { v.t = V.every; v.on = V.blow; v.hit = [false, false]; Sfx.play('kothBlow'); FX.smoke(st.hx, st.sumTop - 10, 10, 'rgba(240,250,255,0.8)', 14); fxShake(0.12); }
    if (v.on > 0) for (const p of ps) if (p.alive && !v.hit[p.id] && Math.abs(p.x + p.w / 2 - st.hx) < V.r && p.y + p.h > st.sumTop - 90 && p.y + p.h < st.sumTop + 4) { v.hit[p.id] = true; p.vy = -V.vy; p.vx += (p.x + p.w / 2 < st.hx ? -1 : 1) * 130; p.grounded = false; p.jumping = false; p.offT = 0.05; p.sx = 0.7; p.sy = 1.35; kothDrop(p, false); Sfx.play('boing', p.id); rumble(p.id, 0.2, 0.5, 100); }
  }
  if (st.sites.length > 1) { // the sun moves on
    const S = E.sun; if (st.sunFly > 0) { st.sunFly = Math.max(0, st.sunFly - dt); if (!st.sunFly) { Sfx.play('crown'); FX.ring(st.hx, st.sumTop - 70, 90, C.gold, 6, 0.4); } }
    else { const was = st.sunT; st.sunT += dt; if (was < S.stay - S.warn && st.sunT >= S.stay - S.warn) Sfx.play('kothRumble');
      if (st.sunT >= S.stay) { st.sunT = 0; st.sunFly = S.fly; const from = [st.hx, st.sumTop], prev = st.site; let i = 0; if (prev === 0) { i = st.sunNext || (R() < 0.5 ? 1 : 2); st.sunNext = 3 - i; } else if (st.sunBack) i = 0; else i = 3 - prev; st.sunBack = prev !== 0 && !st.sunBack ? 1 : 0; kothSite(st, i); st.sunAt = [from[0], from[1], st.hx, st.sumTop]; Sfx.play('kothSun'); } }
  }
  if (st.arena === 'shrink') { // the volcano has had enough
    const Q = E.rise, k = clamp((m.roundT - Q.from) / (Q.to - Q.from), 0, 1); st.lavaY = KOTH_LAVA + (Q.y - KOTH_LAVA) * k; Pools.list[0].y = st.lavaY;
    E.crumble.forEach((at, i) => { if (m.roundT >= at && st.fallN <= i) { st.fallN = i + 1; const c = Math.round(st.zoneX0 / T); for (const X of [c + i, Math.round(st.zoneX1 / T) - 1 - i]) { const Y = Math.round(st.sumTop / T); G.level.grid[Y][X] = '.'; st.falls.push({ x: X * T, y: Y * T, vx: X * T < st.hx ? -70 : 70, vy: -60, r: 0, t: 0 }); FX.shards(X * T + 15, Y * T + 10, 10, ['#c89a72', '#8a5f52', '#e8c49a'], 200); FX.dust(X * T + 15, Y * T + 26, 0, 8); } fxShake(0.25); Sfx.play('kothCrumble'); } });
    for (const q of st.falls) { q.t += dt; q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vx * 0.05 * dt; if (!q.wet && q.y > st.lavaY) { q.wet = true; Pools.splash(q.x + 15, Pools.list[0], 1); } }
    const B = E.bomb; st.bombT -= dt; if (st.bombT <= 0) { st.bombT = B.every * (0.75 + 0.5 * R()); const p = R() < 0.55 ? ps[R() < 0.5 ? 0 : 1] : null, x = clamp(p ? p.x + p.w / 2 + (R() - 0.5) * 90 : st.hx + (R() - 0.5) * 620, 230, 1150); st.bombs.push({ x, y: kothGround(x), t: B.warn }); Sfx.play('kothFall'); }
    for (let i = st.bombs.length - 1; i >= 0; i--) { const q = st.bombs[i]; q.t -= dt; if (q.t > 0) continue; st.bombs.splice(i, 1); FX.boom(q.x, q.y - 4, 0.9); fxShake(0.22); Sfx.play('kothBoom'); for (const p of ps) { const dx = p.x + p.w / 2 - q.x; if (!p.alive || Math.abs(dx) > B.r || Math.abs(p.y + p.h - q.y) > 60) continue; const s = st.pl[p.id], stun = kothStunCap(p, B.stun); knock(p, (dx < 0 ? -1 : 1) * B.kx, -B.vy, stun, 0); s.safe = stun + KOTH.hitSafe; kothDrop(p, true); s.launched = true; rumble(p.id, 0.8, 0.6, 180); kothPop('BOOM!', p.x + p.w / 2, p.y - 20, { size: 20, col: '#ff9a4a', life: 0.7 }); } }
  }
}
// the ground under x (stone or plank, the first from the top; the lava if there is none)
function kothGround(x) { const g = G.level.grid, X = Math.floor(x / T); for (let y = 6; y < 24; y++) if (g[y][X] === '%' || g[y][X] === '=') return Math.min(y * T, G.mst.lavaY); return G.mst.lavaY; }
// the fans: k = whose side roars, v = how loud
function kothCrowd(k, v) { const st = G.mst; if (!st.fans) return; st.fans[k] = Math.max(st.fans[k], v); if (v > 0.6 && !(G.clock - (st.fanS || -9) < 0.7)) { st.fanS = G.clock; Sfx.play('kothFans'); } }
Object.assign(Sfx.extra, {
  kothHotfoot(p) { this.play('sizzle'); this.tone(420 * p, 0.5, 'square', 0.05, 1500 * p); this.tone(640 * p, 0.35, 'triangle', 0.05, 1900 * p, 0.12); },
  kothRumble() { this.tone(58, 0.9, 'sawtooth', 0.07, 74); this.noise(0.9, { f: 180, to: 420, vol: 0.09 }); }, kothBlow() { this.noise(0.6, { f: 1200, to: 3600, vol: 0.16 }); this.tone(180, 0.4, 'sine', 0.09, 520); },
  kothCrumble() { this.noise(0.7, { f: 700, to: 120, vol: 0.2 }); this.tone(90, 0.5, 'sawtooth', 0.08, 40); }, kothSun() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.05, null, i * 0.09)); },
  kothFall() { this.tone(1500, 1.1, 'sine', 0.03, 260); }, kothBoom() { this.noise(0.5, { f: 900, to: 90, vol: 0.24 }); this.tone(110, 0.4, 'sawtooth', 0.1, 38); },
  kothFans() { this.noise(0.9, { f: 700, to: 1500, vol: 0.06 }); this.noise(0.6, { f: 1500, to: 900, vol: 0.04 }); },
});
