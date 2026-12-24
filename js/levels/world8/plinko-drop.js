/* Pip & Bo - Level 8-1 Plinko Drop (team; mode 'plinko', ownStep). One long fall down the front and through the middle of
   the old Lucky Palace. Pip is curled up inside a big palace chip: lean, hop, dive. Bo is the bellhop with the spring tray:
   run under the chip, kick it where it should go (where it lands on the tray says which way it flies; a kick at the right
   moment is a power kick). Pretend tickets only.
     1 the SIGN      pegs and the six letters of PLINKO, then five windows with prizes
     2 the CAT       a giant lucky cat waves its paw at the chip: bat it into the mouth when the cat yawns
     3 the PARLOUR   a pinball hall: light the nine lamps of the crown and the trapdoor opens
     4 the WORKS     Bo tilts the ramps with a crank, Pip rolls, stampers stamp, a bucket wheel carries the chip over
     5 BIG GOLDIE    the palace's giant gold chip wakes up and comes after them: Bo slides the hatches, Pip dives through
                     glass floors
     6 the PIT       Goldie is stuck overhead; three JACKPOTs and the whole palace pays out
   Nothing here can be lost: a miss costs time and tickets. Rules here (px, one tall map), paint in plinko-tower-art.js,
   brain in js/cpu/levels/world8/plinko-drop.js. No randomness: plkRand is a counter. */
'use strict';

const PLK = {
  H: 11460, r: 17, g: 1000, vMax: 600, vDive: 900, lean: 640, leanMax: 215, hop: 390, hopCD: 0.16, hops: 2,
  pegR: 7, pegE: 0.5, wallE: 0.45,
  tray: 56, trayUp: 45, run: 360, acc: 3400, side: 285, pushT: 0.22, pushCD: 0.34, late: 0.09,
  cat: { x: 480, y: 1905, R: 150, mouth: [480, 1992], open: 2.1, shut: 1.0, saves: 3 },
  crown: { x: 480, y: 3480, r: 345, ry: 250, n: 9 },
  ramp: { half: 236, max: 0.3, rate: 1.5, lean: 90 }, stamp: { up: 150, every: 2.7, warn: 0.6, w: 40 },
  wheel: { x: 590, y: 5300, r: 124, n: 6, w: 1.5 },
  floor0: 5900, floorGap: 272, kinds: 'HGHHGHGHHGHGHH', hatch: 48,
  gold: { R: 128, x: 480, y: 5690 }, pit: { every: 2.1 },
  // where Bo works. y: the catwalk; x0..x1: how far; v: a plain kick, p: a power kick; end: Bo goes on when the chip is below
  posts: [
    { id: 'sign', y: 1120, x0: 140, x1: 820, v: 560, p: 900, end: 1175 },
    { id: 'cat', y: 2300, x0: 130, x1: 830, v: 560, p: 810, end: 2660 },
    { id: 'parlour', y: 3690, x0: 190, x1: 770, v: 620, p: 910, end: 3830 },
    { id: 'works', y: 4080, x0: 118, x1: 118, cab: true, end: 5560 },
    { id: 'chase', hatch: true, end: 9716 },
    { id: 'pit', y: 10290, x0: 140, x1: 820, v: 540, p: 740, end: 9e9 },
  ],
  slots1: { y0: 1335, y1: 1430, xs: [90, 246, 402, 558, 714, 870], pay: [10, 25, 50, 100, 25] },
  slots2: { y0: 10416, y1: 10521, xs: [90, 246, 402, 558, 714, 870] },
};
PLK.kinds = PLK.kinds.split('');

function plkRand(st) { st.rn = (st.rn * 1103515245 + 12345) % 2147483648; return st.rn / 2147483648; }

// everything that stands still, in lists sorted by height
function plkTower() {
  const M = { pegs: [], bumps: [], segs: [], picks: [], letters: [], lamps: [], ramps: [], stamps: [], floors: [] }, P = PLK, near = (x, y, list, d) => list.some(q => Math.hypot(q.x - x, q.y - y) < d);
  const peg = (x, y, col = 0) => M.pegs.push({ x, y, col, t: 0, r: P.pegR }), seg = (x0, y0, x1, y1, r = 5, kind = 'wall', o) => M.segs.push(Object.assign({ x0, y0, x1, y1, r, kind, t: 0 }, o)), pick = (x, y, v = 5) => M.picks.push({ x, y, v, got: 0 }), bump = (x, y, r, kind, out = 430) => M.bumps.push({ x, y, r, kind, out, t: 0 });
  // 1 the sign
  [['P', 236, 430], ['L', 628, 470], ['I', 400, 594], ['N', 754, 652], ['K', 236, 768], ['O', 566, 826]].forEach(([ch, x, y], i) => M.letters.push({ ch, x, y, r: 29, i, on: 0, t: 0 }));
  for (let j = 0; j < 12; j++) for (let i = 0; i < 10; i++) { const x = 137 + i * 76 + (j & 1 ? 38 : 0), y = 330 + j * 58; if (x < 846 && !near(x, y, M.letters, 58)) peg(x, y, i); }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) { const x = 129 + i * 78 + (j ? 39 : 0); if (x < 850) peg(x, 1202 + j * 58, i); }
  for (const x of P.slots1.xs.slice(1, -1)) seg(x, P.slots1.y0, x, P.slots1.y1, 6, 'post');
  seg(84, 0, 84, 1440, 6); seg(876, 0, 876, 1440, 6);
  for (const [x, y] of [[176, 360], [330, 420], [700, 360], [480, 500], [160, 640], [320, 690], [480, 720], [660, 760], [800, 850], [160, 900], [400, 900], [700, 940]]) pick(x, y); pick(110, 1090, 25); pick(850, 1090, 25);
  // 2 the cat: its head, two ears; the paw and the mouth move (plkTick)
  seg(60, 1440, 60, 2640, 6); seg(900, 1440, 900, 2640, 6); const c = P.cat;
  seg(c.x - 118, c.y - 92, c.x - 104, c.y - 178, 12, 'ear'); seg(c.x - 104, c.y - 178, c.x - 42, c.y - 140, 12, 'ear'); seg(c.x + 118, c.y - 92, c.x + 104, c.y - 178, 12, 'ear'); seg(c.x + 104, c.y - 178, c.x + 42, c.y - 140, 12, 'ear');
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) { const x = 480 + s * (374 - i * 86 - (j & 1 ? 43 : 0)); if (Math.abs(x - 480) > 210) peg(x, 1540 + j * 64, j); }
  bump(742, 2080, 42, 'koban', 420); bump(140, 2050, 26, 'lantern', 330); bump(850, 2150, 26, 'lantern', 330);
  for (const [x, y] of [[250, 1700], [710, 1700], [110, 1900], [850, 1900], [150, 2180], [640, 2170], [480, 2130]]) pick(x, y); pick(480, 1690, 25);
  seg(60, 2650, 380, 2700, 7, 'floor'); seg(900, 2650, 580, 2700, 7, 'floor');
  // 3 the parlour
  seg(60, 2720, 60, 3870, 6); seg(900, 2720, 900, 3870, 6); const K = P.crown; for (let i = 0; i < K.n; i++) { const a = -2.79 + i * (2.44 / (K.n - 1)); M.lamps.push({ x: K.x + Math.cos(a) * K.r, y: K.y + Math.sin(a) * K.ry, r: 25, on: 0, i, t: 0 }); }
  bump(330, 3452, 25, 'mush', 360); bump(630, 3452, 25, 'mush', 360); seg(98, 3506, 160, 3620, 9, 'sling', { nx: 0.86, ny: -0.5 }); seg(862, 3506, 800, 3620, 9, 'sling', { nx: -0.86, ny: -0.5 });
  seg(60, 3740, 400, 3848, 7, 'floor'); seg(900, 3740, 560, 3848, 7, 'floor');
  for (const [x, y] of [[480, 3310], [250, 3390], [710, 3390], [400, 3500], [560, 3500], [480, 3420], [120, 3310], [840, 3310]]) pick(x, y);
  // 4 the works: five ramps on their middles, a gap to the right, to the left, ...
  for (let i = 0; i < 5; i++) M.ramps.push({ i, x: i & 1 ? 574 : 386, y: 4090 + i * 240, half: P.ramp.half, hole: i === 2 ? [-10, 78] : null });
  seg(144, 3880, 144, 5560, 6); seg(816, 3880, 816, 5560, 6); seg(816, 5080, 742, 5196, 7, 'floor'); seg(400, 3850, 330, 3930, 6, 'floor'); seg(560, 3850, 480, 3930, 6, 'floor');
  M.stamps = [{ ramp: 1, x: 560, off: 0 }, { ramp: 3, x: 640, off: 0 }, { ramp: 3, x: 470, off: 1.35 }, { ramp: 4, x: 400, off: 0.6 }].map(s => ({ ...s, y: 0, state: 'up', t: s.off }));
  M.ramps.forEach((r, i) => { for (const u of i === 2 ? [-160, -90, 140, 190] : [-150, -60, 30, 120]) M.picks.push({ ramp: i, u, v: 5, got: 0, x: r.x + u, y: r.y - 30 }); });
  // 5 the chase
  seg(144, 5560, 144, 9636, 6); seg(816, 5560, 816, 9636, 6); P.kinds.forEach((kind, k) => { const y = P.floor0 + k * P.floorGap; M.floors.push({ k, kind, y, x: [480, 480, 640, 330, 480, 560, 480, 300, 650, 480, 360, 480, 620, 480][k], broken: 0, open: 0 }); if (k < P.kinds.length - 1) { if (k % 3 === 1) { bump(330, y + 140, 24, 'mush', 330); bump(630, y + 140, 24, 'mush', 330); } else for (let i = 0; i < 5; i++) peg(216 + i * 132 + (k & 1 ? 0 : 0), y + 128, i); } for (const u of [-1, 1]) pick(480 + u * (k & 1 ? 200 : 110), y + 74, k % 4 === 3 ? 25 : 5); });
  // 6 the pit
  seg(144, 9636, 330, 9776, 8, 'floor'); seg(816, 9636, 630, 9776, 8, 'floor'); seg(330, 9776, 330, 9826, 8, 'floor'); seg(630, 9776, 630, 9826, 8, 'floor'); seg(84, 9826, 84, 10676, 6); seg(876, 9826, 876, 10676, 6);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const x = 137 + i * 76 + (j & 1 ? 38 : 0); if (x < 846) peg(x, 10010 + j * 58, i); } for (let i = 0; i < 10; i++) peg(129 + i * 78, 10352, i);
  for (const x of P.slots2.xs.slice(1, -1)) seg(x, P.slots2.y0, x, P.slots2.y1, 6, 'post');
  for (const L of [M.pegs, M.bumps, M.lamps, M.letters]) L.sort((a, b) => a.y - b.y); M.total = M.picks.reduce((a, q) => a + q.v, 0); return M;
}

/* ---------- small helpers ---------- */
const plkBo = st => st.bo, plkPost = st => PLK.posts[st.post];
function plkTix(st, n, x, y, big) { st.tix += n; st.tixPop = 1; if (x !== undefined) plkFx('tix', { n, x, y, big }); }
function plkFx(kind, o) { MODES.plinko.fx(kind, o || {}); }
function plkSay(st, k, id) { if (!st.said[k]) { st.said[k] = 1; plkFx('say', { k, id }); } }
function plkRampY(st, r, x) { return r.y + (x - r.x) * Math.tan(st.tilt); }
function plkJack(st) { const n = 5, j = st.jp, w = st.help; return Array.from({ length: n }, (_, k) => k === j || (w > 0 && k === (j < 2 ? j + 1 : j - 1)) || (w > 1 && Math.abs(k - j) === 1)); }

function plkHitCircle(b, x, y, R, e, o) {
  const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 0.01, lim = R + PLK.r; if (d >= lim) return 0;
  const nx = dx / d, ny = dy / d; b.x = x + nx * lim; b.y = y + ny * lim; const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return 0.01;
  if (o && o.out) { b.vx += nx * (o.out - vn); b.vy += ny * (o.out - vn); } else { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; } b.nx = nx; b.ny = ny; return -vn + 0.02;
}
function plkHitSeg(b, s, e, sv) {
  const wx = s.x1 - s.x0, wy = s.y1 - s.y0, l2 = wx * wx + wy * wy || 1, u = clamp(((b.x - s.x0) * wx + (b.y - s.y0) * wy) / l2, 0, 1), px = s.x0 + wx * u, py = s.y0 + wy * u, dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy) || 0.01, lim = s.r + PLK.r; if (d >= lim) return 0;
  const nx = dx / d, ny = dy / d, ux = sv ? sv[0] : 0, uy = sv ? sv[1] : 0; b.x = px + nx * lim; b.y = py + ny * lim; const vn = (b.vx - ux) * nx + (b.vy - uy) * ny; b.nx = nx; b.ny = ny; b.u = u; if (vn >= 0) return 0.01;
  const k = vn > -90 ? 1 : 1 + e; b.vx -= k * vn * nx; b.vy -= k * vn * ny; return -vn + 0.02;
}

/* ---------- the chip ---------- */
function plkChip(st, dt) {
  const b = st.b, P = PLK, p = G.players[0], I = p.input, M = st.M, L = (I.right ? 1 : 0) - (I.left ? 1 : 0), jump = p.pendingJump; p.pendingJump = false; const down = (I.down && !st.wasDown) || (I.act && !st.wasAct0); st.wasAct0 = I.act; st.wasDown = I.down; b.leanD = L; b.hopCD -= dt; b.inv -= dt;
  b.look = L; const free = b.state === 'fall';
  if (b.state === 'claw') {
    // hanging from the crane: swing it along and let go
    b.t += dt; st.clawV = approach(st.clawV, L * 230, 900 * dt); st.clawX = clamp(st.clawX + st.clawV * dt, 200, 760); if (st.clawX <= 200 || st.clawX >= 760) st.clawV *= -0.3; b.x = st.clawX; b.y = 236 + Math.sin(b.t * 2) * 3; b.vx = st.clawV;
    if ((jump || down) && b.t > 0.4 || b.t > 7) { b.state = 'fall'; b.vy = 60; b.vx = st.clawV * 0.6; b.hops = P.hops; plkFx('drop', b); } return;
  }
  if (b.state === 'pipe') { // on its way through a brass pipe
    b.t -= dt; if (b.t <= 0) { const q = b.to; Object.assign(b, { state: 'fall', x: q.x, y: q.y, vx: q.vx || 0, vy: q.vy || 0, hops: P.hops, inv: 0.6, aim: q.aim || 0 }); plkFx('pop', b); } return;
  }
  if (b.state === 'flat') { b.t -= dt; if (b.t <= 0) { b.state = 'fall'; b.inv = 1.5; b.hops = P.hops; b.vy = -300; b.vx = 0; plkFx('unflat', b); } return; }
  if (b.state === 'cup') {
    const w = P.wheel, a = st.wheelA + b.cup * 6.2832 / w.n; b.x = w.x + Math.cos(a) * w.r; b.y = w.y + Math.sin(a) * w.r + 4; b.vx = b.vy = 0; const c = Math.cos(a), s = Math.sin(a); b.cupT += dt;
    if (b.cupT > 0.5 && c < -0.8 && Math.abs(s) < 0.24 && st.wheelV < 0) { b.state = 'fall'; b.x = w.x - w.r - 26; b.vx = -60; b.vy = 40; if (!st.wheelJack) { st.wheelJack = 1; plkTix(st, 100, b.x, b.y, true); plkFx('jack', b); } }
    else if (b.cupT > 0.3 && s > 0.93) { b.state = 'fall'; b.vy = 60; plkFx('pop', b); } return;
  }
  if (!free) return;
  // leaning, hopping, diving
  const acc = b.ground ? (b.ground === 'ramp' ? P.ramp.lean : P.lean) : P.lean, top = b.ground === 'ramp' ? 330 : P.leanMax;
  b.toss = Math.max(0, (b.toss || 0) - dt); if (L && b.vx * L < top) b.vx += L * acc * (b.toss > 0 ? 0.25 : 1) * dt; else if (!L) b.vx *= 1 - (b.ground === 'floor' ? 4 : b.ground ? 0.25 : 0.7) * dt;
  if (jump && b.hopCD <= 0 && (b.ground || b.hops > 0)) { if (!b.ground) b.hops--; b.vy = Math.min(b.vy, 0) * 0.3 - P.hop * (b.ground ? 1 : 0.92); b.hopCD = P.hopCD; b.ground = ''; b.heavy = false; b.sq = -0.5; st.n.hops++; plkFx('hop', b); }
  if (down && !b.ground && !b.heavy) { b.heavy = true; b.vy = Math.max(b.vy, 640); b.sq = -0.6; plkFx('dive', b); }
  b.vy = Math.min(b.vy + P.g * dt * (b.heavy ? 1.7 : 1), b.heavy ? P.vDive : P.vMax); b.gT -= dt; if (b.gT <= 0) b.ground = '';
  const oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.a += (b.ground ? b.vx / P.r : b.vx * 0.03) * dt; b.sq *= Math.exp(-dt * 9); b.pegT -= dt;
  const land = (kind, v) => { if (v > 130) { b.sq = Math.min(0.6, v / 700); plkFx('land', { x: b.x, y: b.y + P.r, v }); } if (b.ny < -0.5) { b.ground = kind; b.gT = 0.08; b.hops = P.hops; b.heavy = false; } };
  // things that stand still
  for (const q of M.pegs) { if (q.y < b.y - 40) continue; if (q.y > b.y + 40) break; const v = plkHitCircle(b, q.x, q.y, q.r, b.heavy ? 0.2 : P.pegE); if (v) { if (v > 40 && b.pegT <= 0) { b.pegT = 0.05; q.t = 1; st.n.pegs++; plkFx('peg', { q, v }); } if (Math.abs(b.vx) < 12) b.vx += (b.x >= q.x ? 1 : -1) * 34; } }
  for (const q of M.bumps) { if (Math.abs(q.y - b.y) > 90) continue; const v = plkHitCircle(b, q.x, q.y, q.r, 0, q); if (v > 0.015) { q.t = 1; b.hops = P.hops; b.heavy = false; if (q.kind === 'koban' && !q.paid) { q.paid = 1; plkTix(st, 25, q.x, q.y - 40); } plkFx('bump', { q, v }); } }
  for (const q of M.letters) if (!q.on && Math.hypot(q.x - b.x, q.y - b.y) < q.r + P.r + 4) { q.on = 1; q.t = 1; plkTix(st, 10, q.x, q.y - 26); st.n.letters++; plkFx('letter', q); if (M.letters.every(l => l.on)) { plkTix(st, 100, 480, 700, true); plkFx('word', {}); } } else if (Math.abs(q.y - b.y) < 80 && plkHitCircle(b, q.x, q.y, q.r, 0.55) > 60) { q.t = 0.6; plkFx('peg', { q: { x: q.x, y: q.y, col: q.i }, v: 90 }); }
  for (const s of M.segs) {
    if (Math.min(s.y0, s.y1) - 40 > b.y || Math.max(s.y0, s.y1) + 40 < b.y) continue; const v = plkHitSeg(b, s, s.kind === 'floor' ? 0.15 : s.kind === 'post' ? 0.3 : P.wallE); if (!v) continue;
    if (s.kind === 'sling' && b.vx * s.nx >= -40 && v > 0.015) { b.vx = s.nx * 400; b.vy = s.ny * 760; s.t = 1; b.hops = P.hops; plkFx('sling', { x: b.x, y: b.y, s }); } else { if (s.kind === 'floor' || s.kind === 'ear') land('slope', v); if (v > 120 && s.kind !== 'floor') plkFx('wall', { x: b.x - b.nx * P.r, y: b.y - b.ny * P.r, v }); if (s.kind === 'post' && Math.abs(b.vx) < 20) b.vx += (b.x > s.x0 ? 1 : -1) * 40; }
  }
  for (const q of M.picks) if (!q.got && Math.abs(q.y - b.y) < 34 && Math.abs(q.x - b.x) < 34) { q.got = 1; st.n.picks++; plkTix(st, q.v); plkFx('pick', q); }
  if (st.part === 1) plkCat(st, b, dt); else if (st.part === 2) plkLamps(st, b, dt); else if (st.part === 3) plkRamps(st, b, land); else if (st.part === 4) plkFloors(st, b, oy, land);
  // stuck between two things: a friendly nudge
  if (Math.hypot(b.x - b.sx, b.y - b.sy) > 26) { b.sx = b.x; b.sy = b.y; b.st = 0; } else if ((b.st += dt) > (st.part === 3 || st.part === 4 ? 9 : 1.6)) { b.st = 0; b.vx += (plkRand(st) < 0.5 ? -1 : 1) * 160; b.vy = -260; }
}

/* ---------- 2 the cat ---------- */
function plkCat(st, b, dt) {
  const c = PLK.cat, K = st.cat; if (b.y < 1600) return;
  const [mx, my] = c.mouth; if (K.open && Math.hypot(b.x - mx, b.y - my) < 50 && (b.vy < 60 || b.y > my - 4)) { K.fed = 1; K.t = 0; b.state = 'pipe'; b.t = 1.5; b.x = mx; b.y = my; b.to = plkOutlet(st); plkTix(st, 100, mx, my - 60, true); plkFx('gulp', { x: mx, y: my }); return; }
  const v = K.open && Math.abs(b.x - mx) < 54 && b.y > c.y ? 0 : plkHitCircle(b, c.x, c.y, c.R, 0.4); if (v > 0.015) { if (v > 160) { K.ouch = 0.5; plkFx('bonkcat', { x: b.x, y: b.y, v }); } b.ground = ''; if (Math.abs(b.vx) < 40 && b.y < c.y - 120) b.vx += (b.x >= c.x ? 1 : -1) * 60; }
  // a chip that settles between the ears tickles: the cat shakes it off to one side
  K.itch = b.y < c.y - 110 && b.y > c.y - 220 && Math.abs(b.x - c.x) < 100 ? (K.itch || 0) + dt : Math.max(0, (K.itch || 0) - dt * 0.5);
  if (K.itch > 2.2) { const d = b.x === c.x ? (plkRand(st) < 0.5 ? -1 : 1) : Math.sign(b.x - c.x); K.itch = 0; K.ouch = 0.5; b.vx = d * 380; b.vy = -420; b.ground = ''; b.hops = PLK.hops; b.toss = 0.7; plkFx('bonkcat', { x: b.x, y: b.y, v: 300 }); }
  // the waving paw: a flipper
  const s = plkPaw(st), w = K.pawV, u = clamp(((b.x - s.x0) * (s.x1 - s.x0) + (b.y - s.y0) * (s.y1 - s.y0)) / (s.L * s.L), 0, 1), dx = (s.x1 - s.x0) * u, dy = (s.y1 - s.y0) * u, h = plkHitSeg(b, s, 0.5, [-dy * w, dx * w]); if (h > 60) { b.hops = PLK.hops; plkFx('paw', { x: b.x, y: b.y }); }
  // missed the tray: the tail flicks the chip back up, three times
  if (b.y > 2410) { if (K.saves > 0) { K.saves--; K.tail = 1; b.y = 2410; b.vy = -880; b.vx = clamp((480 - b.x) * 0.45, -170, 170); b.hops = PLK.hops; b.heavy = false; st.n.misses++; plkFx('tail', { x: b.x, y: b.y }); } else if (b.y > 2668) { b.state = 'pipe'; b.t = 1.1; b.to = plkOutlet(st); plkTix(st, 10, b.x, 2620); plkFx('pipein', b); } }
}
function plkPaw(st) { const a = st.cat.paw, x0 = 282, y0 = 2150, L = 150; return { x0, y0, x1: x0 + Math.cos(a) * L, y1: y0 + Math.sin(a) * L, r: 32, L }; }

/* ---------- 3 the parlour ---------- */
// the chip comes out of the two pipes in turn, never quite the same way
function plkOutlet(st) {
  const s = (st.outs = (st.outs || 0) + 1) & 1 ? 1 : -1, x = 480 - s * 388, y = 3466, out = { x, y, vx: s * (230 + 130 * plkRand(st)), vy: -170 - 90 * plkRand(st) };
  // no new lamp for a while: the pipe blows the chip straight at the nearest one that is dark
  if (st.part === 2 && st.hall.dry > 10) { const q = st.M.lamps.filter(q => !q.on).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (q) { const up = Math.sqrt(2 * PLK.g * Math.max(30, y - q.y + 26)); out.aim = 1; out.vy = -up; out.vx = (q.x - x) / (up / PLK.g) * 1.06; } }
  return out;
}
function plkLamps(st, b, dt) {
  const H = st.hall, T = st.t - st.partT, R = T > 50 ? 48 : T > 28 ? 36 : 0; H.dry += dt; for (const q of st.M.lamps) { if (R && !q.on) q.r = R; // (a long wait: the last lamps swell)
    if (Math.abs(q.y - b.y) > 70 || (q.on && (b.y < q.y || b.aim && b.vy < 0))) continue; const v = plkHitCircle(b, q.x, q.y, q.r, 0.55); if (!v) continue; q.t = 1; if (!q.on) { q.on = 1; q.r = 25; H.lit++; H.dry = 0; st.n.lamps++; plkTix(st, 5, q.x, q.y + 34); plkFx('lamp', q); if (H.lit % 3 === 0 && H.lit < 9) { H.rain = 7; H.rainT = 0.2; plkFx('rain', {}); } if (H.lit === 9) { H.open = 0.01; plkTix(st, 100, 480, 2980, true); plkFx('crown', {}); } } else if (v > 60) plkFx('peg', { q: { x: q.x, y: q.y, col: q.i }, v }); }
  if (b.y > 3862) { if (H.open) return; st.n.misses++; b.state = 'pipe'; b.t = 0.95; b.to = plkOutlet(st); plkFx('pipein', b); }
}

/* ---------- 4 the works ---------- */
function plkRamps(st, b, land) {
  const P = PLK, W = P.wheel;
  for (const r of st.M.ramps) {
    if (Math.abs(r.y - b.y) > 120) continue; const ca = Math.cos(st.tilt), sa = Math.sin(st.tilt), bits = r.hole ? [[-r.half, r.hole[0]], [r.hole[1], r.half]] : [[-r.half, r.half]];
    for (const [a, z] of bits) { const s = { x0: r.x + a * ca, y0: r.y + a * sa, x1: r.x + z * ca, y1: r.y + z * sa, r: 9 }, u = b.x - r.x, v = plkHitSeg(b, s, 0.25, [-(b.y - r.y) * st.tiltV * 0.4, u * st.tiltV]); if (v) land('ramp', v); }
    if (r.hole && st.tubT <= 0) { const u = (b.x - r.x) * ca + (b.y - r.y) * sa, d = (b.y - r.y) * ca - (b.x - r.x) * sa; if (u > r.hole[0] && u < r.hole[1] && d > 34 && d < 90) { b.state = 'pipe'; b.t = 0.55; b.to = { x: r.x + Math.cos(st.tilt) * 30, y: r.y + 30, vx: -205, vy: -620 }; st.tubT = 1.3; st.n.misses++; plkFx('tub', { x: b.x, y: b.y }); } }
  }
  for (const s of st.M.stamps) if (s.state === 'down' && b.inv <= 0 && Math.abs(b.x - s.x) < P.stamp.w + 8 && s.y > b.y - P.r - 6 && s.y - 150 < b.y) { b.state = 'flat'; b.t = 1; b.y = s.y + 2; b.vx = b.vy = 0; b.ground = 'ramp'; st.n.squash++; G.falls++; plkFx('stamped', { x: b.x, y: b.y }); return; }
  // the bucket wheel
  if (b.y > W.y - W.r - 40 && b.y < W.y + W.r + 20 && b.vy > 0) for (let i = 0; i < W.n; i++) { const a = st.wheelA + i * 6.2832 / W.n, x = W.x + Math.cos(a) * W.r, y = W.y + Math.sin(a) * W.r; if (Math.cos(a) > -0.6 && Math.abs(b.x - x) < 44 && Math.abs(b.y - y) < 22 && !st.cupBan) { b.state = 'cup'; b.cup = i; b.cupT = 0; st.cupBan = 1; b.hops = P.hops; plkFx('cup', b); return; } }
}

/* ---------- 5 the chase ---------- */
function plkFloors(st, b, oy, land) {
  const P = PLK, g = st.gold;
  if (g.state === 'sleep') { const v = plkHitCircle(b, g.x, g.y, g.R, 0, { out: 300 }); if (v > 0.015) { b.hops = P.hops; if (Math.abs(b.vx) < 90) b.vx = b.x < g.x ? -150 : 150; plkWake(st); } }
  for (const f of st.M.floors) {
    if (f.k <= st.passed || f.broken || b.y + P.r < f.y || oy + P.r > f.y + 10 || b.vy < 0) continue;
    if (f.kind === 'H' && Math.abs(b.x - f.x) < P.hatch - 4) { if (!f.open) { f.open = 1; st.passed = f.k; st.n.hatches++; b.vx *= 0.4; plkTix(st, 5, f.x, f.y - 20); plkFx('hatch', f); } b.heavy = false; continue; }
    if (f.kind === 'G' && b.heavy) { f.broken = 1; st.n.glass++; b.vy = 330; b.heavy = false; b.hops = P.hops; plkTix(st, 10, b.x, f.y - 20); plkFx('glass', { f, x: b.x }); continue; }
    b.y = f.y - P.r; const v = b.vy; b.ny = -1; if (v > 170) b.vy = -v * 0.2; else b.vy = 0; land('floor', v); if (g.state === 'sleep') plkWake(st); b.ground = 'floor'; b.gT = 0.08; b.hops = P.hops;
  }
  if (g.state === 'chase' && b.inv <= 0 && Math.hypot(b.x - g.x, b.y - g.y) < g.R + P.r - 20) { b.state = 'flat'; b.t = 1; b.vx = b.vy = 0; b.inv = 2; g.vy = -760; g.hop = 1; st.n.squash++; G.falls++; plkFx('squish', b); }
}
function plkWake(st) { const g = st.gold; g.state = 'wake'; g.t = 0; plkFx('wake', g); }
function plkGold(st, dt) {
  const g = st.gold, b = st.b, P = PLK; g.t += dt; if (g.state === 'sleep') return;
  if (g.state === 'wake') { g.x = P.gold.x + Math.sin(g.t * 46) * Math.min(5, g.t * 6); if (g.t > 1.5) { g.state = 'chase'; g.vx = 210; g.vy = -260; plkFx('goldgo', g); } return; }
  if (g.state === 'chase') {
    if (g.vy < 0 || g.hop) { g.vy += 1500 * dt; g.y += g.vy * dt; if (g.vy > 120) g.hop = 0; }
    else { const gap = b.y - (g.y + g.R), want = clamp(56 + gap * 0.56 + Math.max(0, gap - 170) * 3, 56, 1100); g.v = approach(g.v || 0, want, 900 * dt); if (g.stall > 0) g.stall -= dt; g.y += g.v * dt * (g.stall > 0 ? 0.35 : 1); }
    g.x += g.vx * dt; if (g.x < 150 + g.R || g.x > 810 - g.R) { g.x = clamp(g.x, 150 + g.R, 810 - g.R); g.vx *= -1; plkFx('goldwall', g); } g.a += g.vx / g.R * dt;
    for (const f of st.M.floors) if (!f.gone && g.y + g.R * 0.72 > f.y) { f.broken = f.gone = 1; g.stall = 0.16; plkFx('goldfloor', { f, g }); }
    if (g.y > 9636) { const k = clamp((g.y - 9636) / 90, 0, 1); g.x += (480 - g.x) * Math.min(1, dt * 8) * k; if (g.y > 9741) { g.y = 9741; g.x = 480; g.state = 'jam'; g.t = 0; plkFx('jam', g); } }
  } else if (g.state === 'jam') { g.x = 480 + Math.sin(g.t * 30) * Math.max(0, 1.4 - (g.t % 3)) * 3; g.y = 9741 + st.hits * 14; }
  else if (g.state === 'free') { g.vy = Math.min((g.vy || 0) + 900 * dt, 700); g.y += g.vy * dt; g.a += dt; if (g.y > 11146) { g.state = 'gone'; plkFx('payout', g); } }
}

/* ---------- 6 the pit, and the prize windows of the sign ---------- */
function plkSlots(st, S, b) { if (b.y < S.y1 - 24 || b.y > S.y1 + 60) return -1; for (let k = 0; k < S.xs.length - 1; k++) if (b.x < S.xs[k + 1]) return k; return S.xs.length - 2; }
function plkPit(st, dt) {
  const b = st.b, P = PLK; if (b.state !== 'fall' && b.state !== 'pipe') return;
  if (b.y < P.posts[5].y - 30 || b.state === 'pipe') { st.jpT += dt; if (st.jpT > P.pit.every) { st.jpT = 0; st.jpI++; st.jp = [3, 1, 4, 2, 0, 3, 0, 2, 4, 1][st.jpI % 10]; plkFx('jpmove', { k: st.jp }); } }
  if (st.done || b.state !== 'fall') return; const k = plkSlots(st, P.slots2, b); if (k < 0) return;
  if (plkJack(st)[k]) { st.hits++; st.help = 0; st.jpT = 0; st.jackAt = G.clock; plkTix(st, 100, (P.slots2.xs[k] + P.slots2.xs[k + 1]) / 2, P.slots2.y0 - 20, true); plkFx('jack', { x: b.x, y: b.y, k, pit: st.hits });
    if (st.hits >= 3) { st.done = 0.01; st.gold.state = 'free'; st.gold.vy = -120; b.state = 'fall'; return; } }
  else { st.help++; st.n.misses++; plkTix(st, 25, b.x, P.slots2.y0 - 10); plkFx('slot', { k, x: b.x, y: b.y }); }
  st.side = !st.side; b.state = 'pipe'; b.t = 0.9; b.to = { x: st.side ? 700 : 260, y: 9896, vx: st.side ? -90 : 90, vy: 60 };
}

/* ---------- Bo ---------- */
function plkBoTick(st, dt) {
  const o = st.bo, P = PLK, p = G.players[1], I = p.input, b = st.b, post = plkPost(st), press = p.pendingJump || (I.act && !st.wasAct1) || (I.down && !st.wasDn1); p.pendingJump = false; st.wasAct1 = I.act; st.wasDn1 = I.down; o.push -= dt; o.cd -= dt; o.kick -= dt; o.since += dt;
  const L = (I.right ? 1 : 0) - (I.left ? 1 : 0); o.dir = L;
  if (st.done && st.gold.state === 'gone') { if (!o.fell) { o.fell = 0.01; o.hop = null; o.x = b.x > 480 ? 226 : 734; o.y = 10800; o.vx = 0; o.vy = 200; } o.fell += dt; o.vy += P.g * dt; o.y += o.vy * dt; if (o.y > 11278) { o.y = 11278; o.vy = o.fell < 2.4 ? -230 : 0; } return; } // down with the coins
  if (o.hop) { // on the way to the next post
    const h = o.hop; h.t += dt / h.d; const k = Math.min(1, h.t), [tx, ty] = plkSpot(st, h.to); o.x = h.x + (tx - h.x) * k; o.y = h.y + (ty - h.y) * k * k - Math.sin(k * Math.PI) * 30; o.vx = 0; if (k >= 1) { st.post = h.to; st.hatchK = h.k; o.hop = null; o.x = tx; o.y = ty; plkFx('bodown', o); } return;
  }
  if (post.hatch) {
    const f = st.M.floors[st.hatchK]; if (f) { if (!f.broken && !f.open) { o.vx = approach(o.vx, L * P.run, P.acc * dt); f.x = clamp(f.x + o.vx * dt, 144 + P.hatch + 12, 816 - P.hatch - 12); } else o.vx = 0; o.x = f.x; o.y = f.y; }
    if (st.part === 5) return plkBoGo(st, 5); if (f && (f.open || f.broken || b.y > f.y + 20)) { let k = st.hatchK + 1; while (k < st.M.floors.length && st.M.floors[k].kind !== 'H') k++; if (k < st.M.floors.length) plkBoGo(st, 4, k); } return;
  }
  if (post.cab) {
    // the crank: turn it one way and every ramp tips that way (and the bucket wheel turns)
    const t = L * P.ramp.max, was = st.tilt; st.tilt = approach(st.tilt, t, P.ramp.rate * dt * (L ? 1 : 0.8)); st.tiltV = (st.tilt - was) / dt; o.crank += L * dt * 7; const y = clamp(b.y + 6, 4000, 5400); o.y += (y - o.y) * Math.min(1, dt * 3); o.vx = 0; o.x = post.x0;
    if (st.part === 3 && b.y > 5120 || b.state === 'cup') st.wheelV = approach(st.wheelV, L * P.wheel.w, 6 * dt); else st.wheelV = approach(st.wheelV, 0.35, 2 * dt); if (st.part > 3) plkBoGo(st, 4, 0); return;
  }
  o.vx = approach(o.vx, L * P.run, P.acc * dt); o.x += o.vx * dt; if (o.x < post.x0 || o.x > post.x1) { o.x = clamp(o.x, post.x0, post.x1); o.vx = 0; } o.y = post.y;
  if (press && o.cd <= 0) { o.push = P.pushT; o.cd = P.pushCD; o.kick = 0.16; if (o.since < P.late && !o.pow && b.state === 'fall') { b.vy = -post.p; o.pow = 1; st.n.power++; plkFx('power', b); } else plkFx('push', o); }
  // the chip on the tray
  const top = post.y - P.trayUp, dx = b.x - o.x; if (!(post.id === 'parlour' && st.hall.open > 0.6) && b.state === 'fall' && b.vy > 0 && b.y + P.r > top && b.y + P.r - b.vy * dt < top + 16 && Math.abs(dx) < P.tray + 12) {
    const off = clamp(dx / P.tray, -1, 1), pow = o.push > 0; b.y = top - P.r; b.vy = -(pow ? post.p : post.v + (post.id === 'parlour' ? clamp((st.hall.dry - 6) * 24, 0, 250) : 0)); b.vx = off * P.side + o.vx * 0.3 + b.vx * 0.15; b.hops = P.hops; b.heavy = false; b.ground = ''; b.sq = 0.5; o.since = 0; o.pow = pow ? 1 : 0; o.kick = 0.16; o.push = 0; st.n.kicks++; if (pow) st.n.power++; plkFx(pow ? 'power' : 'kick', { x: b.x, y: top, off });
  }
  for (const c of st.coins) if (!c.got && Math.abs(c.x - o.x) < P.tray + 10 && Math.abs(c.y - top) < 22) { c.got = 1; plkTix(st, 5); st.n.caught++; plkFx('catch', c); }
}
function plkSpot(st, i, k = st.hop2) { const q = PLK.posts[i]; if (q.hatch) { const f = st.M.floors[st.bo.hop ? st.bo.hop.k : st.hatchK]; return [f.x, f.y]; } if (q.cab) return [q.x0, q.y]; return [clamp(st.bo.x, q.x0, q.x1), q.y]; }
function plkBoGo(st, to, k = 0) { const o = st.bo; if (o.hop) return; o.hop = { to, k, t: 0, d: to === 4 && st.post === 4 ? 0.3 : 0.55, x: o.x, y: o.y }; }

/* ---------- the tick ---------- */
function plkTick(st, dt) {
  const b = st.b, P = PLK, M = st.M, C = st.cat, H = st.hall; st.t += dt; st.tubT -= dt; st.tixPop *= Math.exp(-dt * 6);
  for (const L of [M.pegs, M.bumps, M.lamps, M.letters]) for (const q of L) if (q.t > 0) q.t = Math.max(0, q.t - dt * 4); for (const s of M.segs) if (s.t > 0) s.t = Math.max(0, s.t - dt * 4);
  // the cat waves and yawns
  if (st.part <= 1) { C.t += dt; const ph = (st.t * 1.9) % 6.2832, was = C.paw, up = -1.95, dn = -0.75, k = 0.5 + 0.5 * Math.sin(ph); C.paw = dn + (up - dn) * k * k * (3 - 2 * k); C.pawV = (C.paw - was) / dt; C.ouch -= dt; C.tail = Math.max(0, C.tail - dt * 2.4); if (!C.fed) { const T1 = P.cat.shut + P.cat.open, q = C.t % T1; C.open = q > P.cat.shut ? 1 : 0; if (C.open && !C.was) plkFx('yawn', {}); C.was = C.open; } else C.open = C.t < 0.25 ? 1 : 0; }
  // coins that rain in the parlour
  if (H.rain > 0 && (H.rainT -= dt) <= 0) { H.rain--; H.rainT = 0.34; st.coins.push({ x: 230 + plkRand(st) * 500, y: 3190, vy: 40, vx: (plkRand(st) - 0.5) * 60, got: 0 }); }
  for (const c of st.coins) if (!c.got) { c.vy = Math.min(c.vy + 420 * dt, 250); c.y += c.vy * dt; c.x += c.vx * dt; if (c.y > 3800) c.got = 2; } if (st.coins.length && st.coins[0].got) st.coins.shift();
  if (H.open > 0) H.open = Math.min(1, H.open + dt * 2);
  if (st.part === 3) for (const s of M.stamps) {
    s.t += dt; const S = P.stamp, r = M.ramps[s.ramp], rest = plkRampY(st, r, s.x) - 9 - S.up, hit = plkRampY(st, r, s.x) - 9; if (s.state === 'up') { s.y = rest; if (s.t > S.every - S.warn - 0.5) { s.state = 'warn'; s.t = 0; } } else if (s.state === 'warn') { s.y = rest - 8 * Math.min(1, s.t * 5) + Math.sin(s.t * 60) * 1.6; if (s.t > S.warn) { s.state = 'down'; s.t = 0; } } else if (s.state === 'down') { s.y = Math.min(hit, s.y + 1500 * dt); if (s.y >= hit && !s.thud) { s.thud = 1; plkFx('stamp', { x: s.x, y: hit }); } if (s.t > 0.34) { s.state = 'rise'; s.t = 0; s.thud = 0; } } else { s.y = hit + (rest - hit) * Math.min(1, s.t * 2); if (s.t > 0.5) { s.state = 'up'; s.t = 0; } }
  }
  if (st.part === 3) for (const q of M.picks) if (q.ramp !== undefined) { const r = M.ramps[q.ramp]; q.x = r.x + q.u * Math.cos(st.tilt) + 28 * Math.sin(st.tilt); q.y = r.y + q.u * Math.sin(st.tilt) - 28 * Math.cos(st.tilt); }
  st.wheelA += st.wheelV * dt; if (st.part >= 4 || st.gold.state !== 'sleep') plkGold(st, dt);
  // two small steps for the chip keep fast kicks honest
  plkChip(st, dt); plkBoTick(st, dt);
  // where are we?
  if (st.part === 0) { if (b.state === 'fall' && !st.paid1) { const k = plkSlots(st, P.slots1, b); if (k >= 0) { st.paid1 = 1; st.slotK = k; plkTix(st, P.slots1.pay[k], b.x, P.slots1.y0 - 10, k === 3); plkFx(k === 3 ? 'jack' : 'slot', { x: b.x, y: b.y, k }); } } if (b.y > 1470) plkPart(st, 1); }
  else if (st.part === 1) { if (b.state === 'pipe' && b.to.y > 2700) plkPart(st, 2); }
  else if (st.part === 2) { if (b.y > 3875) plkPart(st, 3); }
  else if (st.part === 3) { if (b.y > 5540) plkPart(st, 4); }
  else if (st.part === 4) { if (b.y > 9746) plkPart(st, 5); }
  else plkPit(st, dt);
  const post = plkPost(st); if (!st.bo.hop && !post.hatch && !post.cab && b.y > post.end && (st.post !== 2 || st.part > 2) && b.state !== 'flat' && !st.done) { const to = st.post + 1; if (to < P.posts.length) plkBoGo(st, to); } if (!st.bo.hop && st.post === 1 && st.part === 2) plkBoGo(st, 2);
  if (st.done) { st.done += dt; if (st.gold.state === 'gone') { st.cheer = (st.cheer || 0) + dt; if (st.cheer > 3.2 && !st.over) { st.over = 1; levelClear(); } } if (b.state === 'fall' && b.y > 11256) { b.y = 11256; b.vy *= -0.3; b.vx *= 0.8; if (Math.abs(b.vy) < 60) b.state = 'out'; } }
  // the heroes' own bodies (bubbles, the camera's marks, the paint)
  const [a, z] = G.players; a.x = b.x - PW / 2; a.y = b.y - PH / 2; a.vx = b.vx; a.vy = 0; a.grounded = true; z.x = st.bo.x - PW / 2; z.y = st.bo.y - PH; z.vx = st.bo.vx; z.vy = 0; z.grounded = true; if (Math.abs(st.bo.vx) > 20) z.face = Math.sign(st.bo.vx); if (Math.abs(b.vx) > 20) a.face = Math.sign(b.vx);
}
function plkPart(st, k) { st.part = k; st.partT = st.t; plkFx('part', { k }); }
const PLK_START = [null, { x: 480, y: 1480, post: 1 }, { x: 480, y: 3000, post: 2 }, { x: 440, y: 3900, post: 3 }, { x: 420, y: 5570, post: 4 }, { x: 480, y: 9876, post: 5 }];

{
  const rows = Array.from({ length: PLK.H / 30 }, (_, i) => '.'.repeat(32)); rows[7] = '........1......2'.padEnd(32, '.');
  Object.assign(LEVELS.find(l => l.name === 'Plinko Drop'), {
    map: rows, drawn: true, big: true, ownStep: true, noFalls: true, signs: [], recordName: 'Plinko Drop 2', outfit: 'bellhop', cam: { zoom: 1.4, min: 1, look: 0, leash: false },
    tip: 'Fall down the Lucky Palace! Pip rides in the chip, Bo runs with the spring tray and kicks it where it should go.',
    act: { label: 'kick', labels: ['dive', 'kick'] },
    jobs: {
      chip: { title: 'Chip', legend: '<kbd>A</kbd><kbd>D</kbd> lean <kbd>W</kbd> hop <kbd>S</kbd> dive', howTo: ['Dive to smash through glass.'] },
      tray: { title: 'Spring tray', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> power kick', howTo: ['The chip flies to the side it lands on.'] },
    },
    theme: { skyTop: '#16264a', skyBot: '#e89a6a', hillFar: '#5a6a92', hillNear: '#3f4a6a', sun: 'rgba(0,0,0,0)', sunGlow: 'rgba(0,0,0,0)' },
  });
}

MODES.plinko = {
  medals: { bronze: 'Make the palace pay out', goals: [{ key: 'time', gold: 170, silver: 270 }, { key: 'tickets', gold: 1050, silver: 950, more: true, word: 'tickets', text: n => `${n} tickets or more`, gap: (v, n) => `${n - v} more tickets` }] },
  medalValues() { const st = G.mst; return { tickets: st.tix || 0 }; },
  CFG: PLK, testPart: 0,
  setup(st) {
    Object.assign(st, { M: plkTower(), t: 0, part: 0, partT: 0, tix: 0, tixPop: 0, rn: 7, clawX: 400, clawV: 0, said: {}, coins: [], tilt: 0, tiltV: 0, tubT: 0, wheelA: 0.2, wheelV: 0.35, post: 0, hatchK: 0, passed: -1, hits: 0, help: 0, jp: 3, jpI: 0, jpT: 0,
      cat: { t: 0, paw: -1, pawV: 0, open: 0, ouch: 0, tail: 0, saves: PLK.cat.saves, fed: 0 }, hall: { lit: 0, dry: 0, open: 0, rain: 0, rainT: 0 }, gold: { x: PLK.gold.x, y: PLK.gold.y, R: PLK.gold.R, a: 0, state: 'sleep', t: 0, vx: 0, vy: 0 },
      n: { hops: 0, pegs: 0, letters: 0, picks: 0, lamps: 0, misses: 0, squash: 0, hatches: 0, glass: 0, kicks: 0, power: 0, caught: 0 },
      b: { x: 400, y: 236, vx: 0, vy: 0, a: 0, state: 'claw', t: 0, hops: 2, hopCD: 0, inv: 0, ground: '', gT: 0, sq: 0, pegT: 0, sx: 0, sy: 0, st: 0, heavy: false }, bo: { x: 480, y: PLK.posts[0].y, vx: 0, push: 0, cd: 0, kick: 0, since: 9, crank: 0, hop: null } });
    if (typeof setJobs === 'function') setJobs(['chip', 'tray']);
    const k = this.testPart; if (k) { const q = PLK_START[k]; st.part = k; st.post = q.post; Object.assign(st.b, { x: q.x, y: q.y, state: 'fall', vy: 100 }); const s = PLK.posts[q.post]; st.bo.x = s.x0 === s.x1 ? s.x0 : 480; st.bo.y = s.y || PLK.floor0; if (k === 5) { st.gold.state = 'jam'; st.gold.y = 9741; } }
    for (const p of G.players) { p.alive = true; p.x = st.b.x; p.y = st.b.y; } this.art && this.art(st); this.cam(st, true);
  },
  step(dt) { const st = G.mst; plkTick(st, dt); this.cam(st, false); },
  // the picture: the chip a little above the middle, Bo's post in it when it is near
  cam(st, cut) {
    const b = st.b, o = st.bo; let w = [900, 940, 960, 800, 800, 960][st.part], cx = 480 + (b.x - 480) * 0.35, cy = b.y + 110;
    if (b.state === 'claw') { w = 800; cy = 330; } else if (b.state === 'pipe' && b.to) cy = b.y + (b.to.y - b.y) * clamp(1 - b.t / 0.8, 0, 1) + 60;
    const h = w * 0.5625; if (st.part <= 2 || st.part === 5) { const py = plkPost(st).y + 40; if (st.post === [0, 1, 2, 3, 4, 5][st.part] && py - b.y < h - 40) cy = clamp(cy, py - h / 2, b.y + h / 2 - 60); } if (st.part === 1 && b.y > 1700) cy = clamp(cy, 1960, 2100); if (st.part === 2 && (b.y > 3100 || b.state === 'pipe')) cy = b.state === 'pipe' && b.t > 0.9 ? 2300 : 3462; if (st.part === 3) cx = 480; if (st.part === 4) { cx = 480 + (b.x - 480) * 0.12; const g = st.gold; cy = b.y + 60; if (g.state === 'wake') cy = g.y + 40; else if (g.state === 'chase') cy = Math.max(b.y - 10, Math.min(b.y + 70, g.y + g.R + 160)); }
    if (st.part === 5) { cx = 480; cy = st.done && b.y > 10500 ? clamp(cy, 10262, 11190) : b.y < 9880 ? cy : 10262; } if (st.gold.state === 'gone') { w = 940; cx = 480; cy = 11166; }
    const H1 = w * 0.5625; Cam.show(cx - w / 2, cy - H1 / 2, w, H1, 0.2); if (cut) { const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; }
  },
  fx() {}, backdrop() { return true; }, draw() {}, hud() {},
  stats() { const st = G.mst, n = st.n; return [{ label: 'Tickets', value: String(st.tix) }, { label: 'Letters', value: n.letters + ' of 6' }, { label: 'Power kicks', value: String(n.power) }, { label: 'Squashed flat', value: String(n.squash) }]; },
};
