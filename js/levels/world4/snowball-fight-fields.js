/* Pip & Bo - Level 4-2 Snowball Fight: the five fields, one a round, and what each of them does. The fight itself is in
   snowball-fight.js, the pictures in snowball-fight-view.js.

   The map is 46 x 24 tiles, the field the 30 columns in its middle (SNOW_X), so throws reach from fort to fort. A field is
   15 rows: '%' ground, '=' a plank, 'f' a brick of a fort (3 hits, its owner's snowballs fly over it), 'b' a block of
   loose snow that stops everybody's snowballs, 'o' a snowball pile, 'm' / 'n' where the MEGA snowball lands (middle / at
   the side of whoever has more snow on), '1' '2' the starts. An invisible wall stands at each end. */
'use strict';

const SNOW_X = 8, SNOW_Y = 8, SNOW_W = 30; // where the field starts (tiles), how wide it is
const SNOW_FIELDS = {
  green: { name: 'The Village Green', hint: 'Hit them 4 times to make a snowman!', scene: 'snow1', thaw: 'Sun’s out! Forts melting!', thawIn: 'Sun in ', map: [
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '.....n.................n......',
    '.....====............====.....',
    '..............m...............',
    '..............%%..............',
    '..1.o.fff...%%%%%%...fff.o.2..',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
  ] },
  lake: { name: 'The Frozen Lake', hint: 'Slippery ice! A seal brings the MEGA snowball', scene: 'snow2', ice: [9, 21], thaw: 'Sun’s out! Forts melting!', thawIn: 'Sun in ', map: [
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '...n.....................n....',
    '...====......====......====...',
    '..............................',
    '...........b......b...........',
    '..1.o.fff..bb.m..bb..fff.o.2..',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
  ] },
  pass: { name: 'The Windy Pass', hint: 'The wind pushes snowballs. The dotted line shows it!', scene: 'snow3', wind: true, thaw: 'Warm wind! Forts melting!', thawIn: 'Warm wind in ', map: [
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '...n.....................n....',
    '...====................====...',
    '..............................',
    '..............................',
    '..1.o.fff.....m......fff.o.2..',
    '%%%%%%%%%%%========%%%%%%%%%%%',
    '%%%%%%%%%%%........%%%%%%%%%%%',
    '%%%%%%%%%%%........%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
  ] },
  plough: { name: 'Snowplough Street', hint: 'Bells ringing? Get off the road!', scene: 'snow4', plough: { first: 8, every: 12.5, warn: 2.3, v: 470 }, megaFirst: 9, thaw: 'Warm wind! Forts melting!', thawIn: 'Warm wind in ', map: [
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '.............====.............',
    '...n.....................n....',
    '..............................',
    '..1.o.fff............fff.o.2..',
    '%%%%%%%%%====....====%%%%%%%%%',
    '%%%%%%%%%............%%%%%%%%%',
    '%%%%%%%%%.....m......%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
  ] },
  castle: { name: 'Night of the Ice Castles', hint: 'GIANT snowballs, and MEGAs all the time!', scene: 'snow5', giant: true, megaFirst: 7, megaAgain: 8, thaw: 'Bonfires! Castles melting!', thawIn: 'Bonfires in ', map: [
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '....n...................n.....',
    '....===.......m........===....',
    '.............%%%%.............',
    '.........==..%%%%..==.........',
    '..1.o.fff.f..%%%%..f.fff.o.2..',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
  ] },
};
const SNOW_PLOUGH = { len: 150, tall: 74, vy: 700, vx: 300, stun: 0.5 };

// a level of its own: the ground plan with the first field in it
(() => {
  const rows = []; for (let y = 0; y < 24; y++) { const q = y - SNOW_Y, mid = q < 0 ? '.'.repeat(30) : q < 15 ? SNOW_FIELDS.green.map[q].replace(/[fbomn12]/g, '.') : '%'.repeat(30), side = y >= 19 ? '%'.repeat(7) : '.'.repeat(7); rows.push(side + '%' + mid + '%' + side); }
  const put = (y, x, ch) => { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); }; put(18, SNOW_X + 2, '1'); put(18, SNOW_X + 27, '2');
  Object.assign(LEVELS.find(l => l.name === 'Snowball Fight'), {
    drawn: true, mode: 'snow', match: { bestOf: 5, roundTime: 60 }, outfit: 'snowfight', big: true, noTiles: true, ownArt: ['='], recordName: 'Snowball Fight 2', scenes: ['snow1', 'snow2', 'snow3', 'snow4', 'snow5'],
    cam: { zoom: 1.5, min: 0.8, look: 20, pad: [112, 96], leash: false, y: 0.62 }, map: rows, signs: [],
    tip: 'Hit them 4 times to make a snowman! Hold throw to aim, catch their snowballs, and hide behind your fort.',
    howTo: [
      'Tap throw for a quick throw. Hold throw to aim: ▲ ▼ tilt the dotted line, let go to throw. Aim high to lob over a fort.',
      'Catch! When a snowball is about to hit you, a gold “Catch!” pops up: press throw to catch it. A catch shakes 1 snow off you.',
      'Your fort: your snowballs fly over your own wall, theirs can’t get through. Grab more snowballs at your pile. ▼ ducks under quick throws.',
      'A new field every round. Fetch the golden MEGA snowball: it smashes forts and counts as 2 hits. At 40 seconds the forts melt.',
    ],
    theme: { terrain: { base: 'snow', under: '' }, stone: '#56688c', stoneLight: '#667aa0', stoneEdge: '#3b4a6c', grass: '#f8fcff', grassDark: '#c4d8ec' },
  });
})();

// put a field on the map: ground, forts, piles, where the MEGA lands
function snowField(st, name) {
  const F = st.F = SNOW_FIELDS[name], g = G.level.grid; st.field = name; st.forts = []; st.own = {}; st.megaSide = [null, null]; st.piles = [null, null]; st.megaC = { x: 690, y: 480 }; st.spawn = [];
  for (let y = 0; y < 15; y++) for (let x = 0; x < SNOW_W; x++) {
    const ch = F.map[y][x], X = SNOW_X + x, Y = SNOW_Y + y, at = { x: (X + 1) * T, y: Y * T + 15 }; g[Y][X] = ch === '%' ? '%' : ch === '=' ? '=' : '.';
    if (ch === 'f' || ch === 'b') { const side = ch === 'b' ? -1 : x < SNOW_W / 2 ? 0 : 1; st.forts.push({ tx: X, ty: Y, side }); st.own[Y * 100 + X] = side; }
    else if (ch === 'm') st.megaC = at; else if (ch === 'n') st.megaSide[x < SNOW_W / 2 ? 0 : 1] = at; else if (ch === 'o') st.piles[x < SNOW_W / 2 ? 0 : 1] = { x: X * T + T / 2, y: (Y + 1) * T };
  }
  if (F.ice) st.megaC.y -= 22; for (const f of st.forts) g[f.ty][f.tx] = 'P'; st.floorY = 19 * T; st.brickHP = {}; st.chunks = [];
  // each fort's flag stands on the brick next to its pile
  st.flags = [0, 1].map(k => { const fs = st.forts.filter(f => f.side === k); return fs.length ? fs.reduce((a, b) => (Math.abs(b.tx * T - st.piles[k].x) < Math.abs(a.tx * T - st.piles[k].x) ? b : a)) : null; }); st.megaSide = st.megaSide.map(q => q || st.megaC);
  st.plough = F.plough ? { t: F.plough.first, on: false, x: 0, dir: 1, n: 0, hit: [false, false], warn: 0 } : null; st.seal = F.ice ? { up: 0, t: 9, k: 0 } : null; st.deep = snowDeep(st);
}
/* The deep snow: how high it lies on every open top, in steps of 5 px. Feet press it down, landings and snowballs make
   holes in it, packing digs it out, and it slowly fills up again. Only for the eye: nobody walks slower in it. */
const SNOW_DEEP = { step: 5, h: 13, tread: 3.4, grow: 0.3 };
function snowDeep(st) {
  const g = G.level.grid, out = [], open = (x, y) => y < 0 || (y < 19 && (x === 7 || x === 38)) || (g[y][x] !== '%' && g[y][x] !== 'P'), F = st.F; // (no snow is missing under the invisible walls)
  for (let y = 1; y < 24; y++) for (let x = 0; x < 46; x++) {
    if (g[y][x] !== '%' || !open(x, y - 1)) continue; if (x === 7 || x === 38) { if (y < 19) continue; } let e = x; while (e < 46 && g[y][e] === '%' && open(e, y - 1)) e++; const n = Math.round((e - x) * T / SNOW_DEEP.step) + 1, S = { x0: x * T, x1: e * T, y: y * T, d: new Float32Array(n), w: new Float32Array(n) };
    for (let i = 0; i < n; i++) { const X = S.x0 + i * SNOW_DEEP.step, edge = Math.min(1, Math.min(i, n - 1 - i) / 3 + 0.35), tx = X / T - SNOW_X, thin = F.ice && y === 19 && tx > F.ice[0] - 0.3 && tx < F.ice[1] + 0.3 ? 0.12 : F.plough && y === 22 ? 0.5 : 1; S.w[i] = thin * edge * SNOW_DEEP.h * (0.86 + 0.2 * Math.sin(X * 0.031 + y) + 0.12 * Math.sin(X * 0.083 + 2)); S.d[i] = S.w[i]; } out.push(S); x = e - 1;
  }
  return out;
}
// press the snow at (x, y) down to `to` px within r; `dig` takes that much off instead
function snowPress(x, y, r, to, dig = 0) {
  for (const S of G.mst.deep || []) { if (Math.abs(S.y - y) > 4 || x < S.x0 - r || x > S.x1 + r) continue; const s = SNOW_DEEP.step, a = Math.max(0, Math.ceil((x - r - S.x0) / s)), b = Math.min(S.d.length - 1, Math.floor((x + r - S.x0) / s)); for (let i = a; i <= b; i++) { const u = 1 - Math.pow((S.x0 + i * s - x) / r, 2); S.d[i] = dig ? Math.min(S.w[i] + 9, Math.max(0.8, S.d[i] - dig * u)) : Math.min(S.d[i], S.w[i] < to ? S.w[i] : S.w[i] + (to - S.w[i]) * Math.min(1, u * 1.8)); } for (const i of [a - 1, b + 1]) if (i >= 0 && i < S.d.length && S.w[i] > 4) S.d[i] = Math.min(S.w[i] + 2, S.d[i] + 0.4);
    // no needles: a steep heap slumps
    for (let i = Math.max(1, a - 3); i <= Math.min(S.d.length - 2, b + 3); i++) S.d[i] = Math.min(S.d[i], Math.min(S.d[i - 1], S.d[i + 1]) + 3.4);
  }
}
function snowDepth(x, y) { for (const S of G.mst.deep || []) if (Math.abs(S.y - y) < 4 && x >= S.x0 && x <= S.x1) return S.d[Math.round((x - S.x0) / SNOW_DEEP.step)] || 0; return 0; }

// what a field does while the round runs
function snowFieldStep(st, dt) {
  const F = st.F, ps = G.players; for (const S of st.deep) for (let i = 0; i < S.d.length; i++) if (S.d[i] < S.w[i]) S.d[i] = Math.min(S.w[i], S.d[i] + SNOW_DEEP.grow * dt);
  for (const p of ps) { if (!p.alive) continue; const cx = p.x + p.w / 2, feet = p.y + p.h, s = st.pl[p.id]; if (p.grounded && p.tileGround && !p.onOneWay) { if (!s.onSnow && s.fallV > 260) { const k = Math.min(1, s.fallV / 800); snowPress(cx, feet, 20, 1.5); FX.dust(cx, feet, 0, Math.round(4 + 7 * k), 'rgba(255,255,255,0.9)'); } snowPress(cx, feet, 12, SNOW_DEEP.tread); s.onSnow = true; } else s.onSnow = false; s.fallV = p.vy; }
  if (F.wind) { st.wind.t -= dt; if (st.wind.t <= 0) { st.wind.t = SNOW.windFlip; st.wind.dir *= -1; st.wind.bounce = 0.4; Sfx.play('snowWind'); } st.wind.k += (st.wind.dir - st.wind.k) * Math.min(1, dt * 2.4); }
  if (st.seal) st.seal.t += dt;
  const Q = st.plough; if (!Q) return; const E = F.plough, R = SNOW_PLOUGH, x0 = (SNOW_X + 9) * T, x1 = (SNOW_X + 21) * T, road = 22 * T;
  if (!Q.on) {
    Q.t -= dt; const w = Q.t < E.warn ? 1 - Q.t / E.warn : 0; if (w > 0 && !Q.warn) { Q.dir = Q.n % 2 ? -1 : 1; Sfx.play('snowBell'); } if (w > 0 && Math.floor(w * 5) !== Math.floor(Q.warn * 5)) Sfx.play('snowBell'); Q.warn = w;
    if (Q.t <= 0) { Q.on = true; Q.warn = 1; Q.x = Q.dir > 0 ? x0 - R.len : x1 + R.len; Q.hit = [false, false]; Q.gift = false; Sfx.play('snowPlough'); }
    return;
  }
  Q.x += Q.dir * E.v * dt; const nose = Q.x + Q.dir * R.len / 2, lo = Math.min(Q.x - R.len / 2, nose), hi = Math.max(Q.x + R.len / 2, nose); if (nose > x0 && nose < x1) { snowPress(nose, road, 26, 1); if (!reduceMotion && G.tickN % 6 === 0) { FX.smoke(nose + Q.dir * 14, road - 6, 1, 'rgba(255,255,255,0.45)', 8); FX.shards(nose + Q.dir * 10, road - 18, 1, ['#ffffff', '#cfdff0'], 300); } }
  for (const p of ps) { if (!p.alive || Q.hit[p.id]) continue; const cx = p.x + p.w / 2; if (cx > lo - 4 && cx < hi + 4 && cx > x0 && cx < x1 && p.y + p.h > road - R.tall) { Q.hit[p.id] = true; const s = st.pl[p.id]; snowCancel(s); knock(p, Q.dir * R.vx, -R.vy, R.stun, 0.4); p.grounded = false; st.swept[p.id]++; snowFx('pop', ['WHOOSH!', 'Snowploughed!'][Q.n & 1], 0, 0, 1, p.id); snowBurst(cx, p.y + 16, 2, Q.dir); hitStop(0.06); Sfx.play('snowMegaHit'); rumble(p.id, 0.9, 0.6, 240); Cam.kick(0, 10); fxShake(0.16); } }
  // halfway along the street a big ball of snow rolls off its load; snowballs burst on it
  if (!Q.gift && (Q.x - (x0 + x1) / 2) * Q.dir > 40) { Q.gift = true; if (!st.mega && !st.pl.some(s => s.mega) && !st.balls.some(b => b.mega)) snowMegaAt(st.megaC); }
  for (const b of st.balls) if (!b.dead && b.x > lo && b.x < hi && b.y > road - R.tall) { b.dead = true; snowBurst(b.x, b.y, 0.5); Sfx.play('snowSplat'); }
  if ((Q.dir > 0 && Q.x > x1 + R.len) || (Q.dir < 0 && Q.x < x0 - R.len)) { Q.on = false; Q.t = E.every; Q.n++; Q.warn = 0; }
}
// is it a bad idea to stand on the road just now? (for the computer)
const snowRoadBad = (st, t = 2.4) => { const Q = st.plough; return !!Q && (Q.on || Q.t < t); };
Sfx.extra.snowBell = function () { this.tone(1180, 0.16, 'triangle', 0.05, 1120); this.tone(1770, 0.1, 'sine', 0.025); };
Sfx.extra.snowPlough = function () { this.tone(70, 1.5, 'sawtooth', 0.05, 95); this.tone(320, 0.7, 'square', 0.03, 300); };
