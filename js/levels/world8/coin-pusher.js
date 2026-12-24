/* Pip & Bo - Level 8-4 Coin Pusher (versus): the rules and the coins' physics. The looks are in coin-places.js. */
'use strict';

/* ===== 8-4 Coin Pusher (mode 'coin', versus, best of 5): inside the machine, on a shelf full of coins (rebuilt Dec 2026) =====
   Pip and Bo stand on the shelf themselves. What goes over the left edge falls into Pip's tank, over the right edge into Bo's.
   The pusher in the middle shoves to and fro, a hopper drops more coins, and the two of them plough, kick and stomp the heap
   their own way. Action on the ground = charge (a snow plough, and it knocks the other one over), in the air = stomp (coins fly
   up all round, most of them the way you hold). First to fill the tank wins the round, or the fuller tank at the bell.
   Every round is another machine: the Lucky Shelf, the Rocking Ship (ring the bell and the whole machine tips your way), Coin City
   (towers of coins to knock down), the Prize Shop (big golden balls) and Jackpot Mountain (it erupts).
   Coins are real bodies: circles that push each other by their positions (coinWorld). Heroes are circles in the same world.
   Everything is prefixed coin / COIN. Rule randomness only from MODES.coin.rand. */
const COIN = {
  L: 330, R: 870, bed: 404, mid: 600, r: 8.5, g: 1700, wallL: 214, wallR: 986, bedMu: 0.5, lip: 15,   // the shelf from L to R, its top; the glass at both sides
  tank: { w: 104, top: 436, bot: 592 },
  hw: 82, ph: 30, amp: 70, period: 5.4,          // the pusher: half its width, its height, how far and how long it goes
  hr: 12.5, hm: 5, run: 215, acc: 1900, air: 1150, jumpV: 575,
  dashV: 520, dashT: 0.2, dashM: 13, dashCD: 0.5, stompV: 940, stompR: 108, stun: 0.5, back: 1.0, spill: 4,
  target: 110, rate: 6.5, start: 150, max: 300, prizeAt: 9, prizeEvery: 13, prizeR: 19, prizeVal: 8, prizeMax: 1,
};
const COIN_ROUNDS = {
  palace: { name: 'The Lucky Shelf', hint: 'Shove coins over your own edge!', P: {} },
  ship: { name: 'The Rocking Ship', hint: 'Ring the bell: the ship tips your way!', P: { bell: true, target: 120, sway: 0.035 } },
  city: { name: 'Coin City', hint: 'Knock the towers down towards your edge!', P: { towers: true, target: 110, start: 120, rate: 2.6 } },
  toys: { name: 'The Prize Shop', hint: 'A golden ball is worth eight coins!', P: { prizeAt: 0.6, prizeEvery: 2.8, prizeMax: 4, target: 110, start: 120, rate: 3 } },
  mountain: { name: 'Jackpot Mountain', hint: 'It erupts! Get everything you can!', P: { rate: 9, erupt: 7, target: 170, start: 170, max: 340, period: 3.7, prizeEvery: 11 } },
  sudden: { place: 'mountain', name: 'The Giant Coin', hint: 'Roll it over your own edge!', P: { giant: true, prizeAt: 0.1, prizeEvery: 999, prizeR: 33, target: 999, start: 50, rate: 1, max: 120 } },
};
const COIN_DIR = [-1, 1];

/* ---------- the coins: circles, positions first (each step: move, push apart a few times, speed = way made) ---------- */
function coinWorld(P) {
  const S = { P, b: [], boxes: [], gx: 0, gy: P.g, mu: 0.32, bedMu: P.bedMu, big: [], n: 0 };
  S.add = (x, y, r, o) => { const q = Object.assign({ id: S.n++, x, y, px: x, py: y, vx: 0, vy: 0, r, m: 1, a: (S.n * 2.4) % 6.28, sup: 0, kind: 'coin', hit: 0 }, o); S.b.push(q); if (r > P.r + 1) S.big.push(q); return q; };
  S.drop = q => { S.b.splice(S.b.indexOf(q), 1); const i = S.big.indexOf(q); if (i >= 0) S.big.splice(i, 1); };
  function pair(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= R * R || (a.ghost && b.kind === 'hero') || (b.ghost && a.kind === 'hero')) return; const d = Math.sqrt(d2) || 0.01, nx = d2 ? dx / d : 0, ny = d2 ? dy / d : 1, pen = R - d, wa = 1 / a.m, wb = 1 / b.m, w = wa + wb, k = pen / w;
    a.x -= nx * k * wa; a.y -= ny * k * wa; b.x += nx * k * wb; b.y += ny * k * wb; if (ny > 0.35) a.sup = b.kind === 'hero' ? 2 : 1; else if (ny < -0.35) b.sup = a.kind === 'hero' ? 2 : 1;
    if (a.kind === 'hero' || b.kind === 'hero') { if (a.kind === 'hero') { a.push += pen; if (b.kind === 'coin') b.hit = 1; } if (b.kind === 'hero') { b.push += pen; if (a.kind === 'coin') a.hit = 1; } return; }
    const tx = -ny, ty = nx, s = ((b.x - b.px) - (a.x - a.px)) * tx + ((b.y - b.py) - (a.y - a.py)) * ty, f = clamp(s, -S.mu * pen, S.mu * pen) / w; a.x += tx * f * wa; a.y += ty * f * wa; b.x -= tx * f * wb; b.y -= ty * f * wb;
  }
  // a box that may move (vx px a second): the bed, the pusher, a tower
  function box(q, B, dt) {
    const cx = clamp(q.x, B.x0, B.x1), cy = clamp(q.y, B.y0, B.y1), dx = q.x - cx, dy = q.y - cy, d2 = dx * dx + dy * dy; if (d2 >= q.r * q.r) return; let nx, ny, pen;
    if (d2 > 1e-6) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; pen = q.r - d; } else { const l = q.x - B.x0, r = B.x1 - q.x, t = q.y - B.y0; if (t <= l + 6 && t <= r + 6) { nx = 0; ny = -1; pen = t + q.r; } else if (l < r) { nx = -1; ny = 0; pen = l + q.r; } else { nx = 1; ny = 0; pen = r + q.r; } }
    q.x += nx * pen; q.y += ny * pen; if (ny < -0.35) { q.sup = B.kind === 'bed' ? 3 : 4; q.on = B; } else if (Math.abs(nx) > 0.7 && B.touch) B.touch(q, nx);
    const mu = q.kind === 'hero' ? (B.vx ? 1 : 0) : (B.kind === 'bed' ? S.bedMu : S.mu), tx = -ny, ty = nx, s = (q.x - q.px - (B.vx || 0) * dt) * tx + (q.y - q.py) * ty; if (q.kind === 'hero') { if (B.vx && ny < -0.7) q.x += B.vx * dt / 4; return; } const f = clamp(s, -mu * pen, mu * pen); q.x -= tx * f; q.y -= ty * f;
  }
  S.step = dt => {
    const b = S.b, C = 17.5, grid = new Map(), pairs = [];
    for (const q of b) { q.px = q.x; q.py = q.y; if (!q.fly) { q.vx += S.gx * dt * (q.kind === 'hero' ? 0.6 : 1); q.vy += S.gy * dt * (q.gk === undefined ? 1 : q.gk); } q.x += q.vx * dt; q.y += q.vy * dt; q.sup = 0; q.push = 0; q.hit = 0; q.on = null; }
    for (const q of b) if (q.r <= P.r + 1) { const cx = Math.floor(q.x / C), cy = Math.floor(q.y / C), k = cx * 512 + cy; let l = grid.get(k); if (!l) grid.set(k, l = []); for (const [ox, oy] of [[0, 0], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, 0], [-1, 1], [0, 1], [1, 1]]) { const m = grid.get((cx + ox) * 512 + cy + oy); if (m) for (const o of m) if (o !== q && Math.abs(o.x - q.x) < 19 && Math.abs(o.y - q.y) < 19) pairs.push(o, q); } l.push(q); }
    for (let i = 0; i < S.big.length; i++) { const a = S.big[i]; for (const q of b) if (q !== a && (q.r <= P.r + 1 || S.big.indexOf(q) > i) && Math.abs(q.x - a.x) < a.r + q.r + 4 && Math.abs(q.y - a.y) < a.r + q.r + 4) pairs.push(a, q); }
    for (let k = 0; k < 4; k++) { for (let i = 0; i < pairs.length; i += 2) pair(pairs[i], pairs[i + 1]); for (const q of b) { if (q.y > P.bed + 60) { q.x = q.x < P.mid ? Math.min(q.x, P.L - q.r - 2) : Math.max(q.x, P.R + q.r + 2); } for (const B of S.boxes) if (!B.off) box(q, B, dt); if (q.x < P.wallL + q.r) q.x = P.wallL + q.r; else if (q.x > P.wallR - q.r) q.x = P.wallR - q.r; } }
    for (const q of b) { let vx = (q.x - q.px) / dt, vy = (q.y - q.py) / dt; const top = q.kind === 'hero' ? 1000 : 820, l = Math.hypot(vx, vy); if (l > top) { vx *= top / l; vy *= top / l; } if (q.sup && l < 14 && q.kind !== 'hero') { vx *= 0.82; vy *= 0.82; } if (q.kind === 'hero' && q.vy < 0 && vy > 0 && vy < 30) vy = 0; q.vx = vx; q.vy = vy; q.a += (q.x - q.px) / q.r; }
  };
  return S;
}

/* ---------- a round ---------- */
function coinPl(k, W) { const s = W.add(COIN.mid + COIN_DIR[k] * 150, COIN.bed - 90, COIN.hr, { kind: 'hero', m: COIN.hm, k, st: 'run', t: 0, cd: 0, coy: 0, stunT: 0, dir: -COIN_DIR[k], ghost: 0, sq: 0, by: -1, byT: 9, lost: 9 }); return s; }
function coinTower(st, x, n = 14) { const y = coinTop(st, x), B = { kind: 'tower', x0: x - 17, x1: x + 17, y0: -400, y1: -300, vx: 0, n, h: n * 7, x, drop: 340, st: 'come', t: 0, touch: (q, nx) => { if (q.kind === 'hero' && (q.st === 'dash' || Math.abs(q.vx) > 330) && B.st === 'stand') coinTopple(st, B, -Math.sign(nx), q); } }; B.base = y; st.towers.push(B); st.w.boxes.push(B); return B; }
// what a thing let down at x would stand on
function coinTop(st, x) { return Math.abs(x - st.push.x) < st.P.hw + 10 ? COIN.bed - st.P.ph : COIN.bed; }
function coinTopple(st, B, d, q) { B.st = 'fall'; B.t = 0; B.d = d; B.off = true; st.stat.towers[q ? q.k : 0] += q ? 1 : 0; B.by = q ? q.k : -1; coinFx('topple', B); }
function coinBurst(st, B) { // the stack comes apart along the way it fell
  const R = MODES.coin.rand; for (let i = 0; i < B.n; i++) { const u = (i + 0.5) / B.n * B.h; if (st.w.b.length < st.P.max + 30) st.w.add(B.x + B.d * (12 + u * 0.95), B.base - 12 - R() * 14, COIN.r, { vx: B.d * (110 + u * 2.2 + R() * 60), vy: -60 - R() * 130 }); } st.w.boxes.splice(st.w.boxes.indexOf(B), 1); st.towers.splice(st.towers.indexOf(B), 1); coinFx('burst', B);
}
const coinFace = st => ['star', 'crown', 'bear', 'duck'][(st.nBall = (st.nBall === undefined ? Math.floor(MODES.coin.rand() * 4) : st.nBall + 1)) % 4];
// the claw of the toy shop comes down with a ball, lets go and goes up behind the crest for the next one
const coinClawY = st => { const C = st.claw, e = u => u * u * (3 - 2 * u); return C.has ? 14 + 178 * e(clamp((1.5 - st.prizeT) / 0.9, 0, 1)) : 192 - 178 * e(clamp((C.t - 0.3) / 0.6, 0, 1)); };
// a golden ball: out of the claw, out of the mountain, or out of the trap in the middle of the roof
function coinBall(st, x, giant, face) { const q = st.w.add(x, st.claw ? coinClawY(st) + 34 : st.P.erupt ? 140 : 40, st.P.prizeR, { kind: 'ball', m: giant ? 24 : 4.5, face: giant ? 'coin' : face || coinFace(st), val: giant ? 1 : st.P.prizeVal, giant }); coinFx('ball', q); return q; }
function coinStomp(st, s) {
  const P = st.P, d0 = s.want || 0; s.st = 'land'; s.t = 0; s.sq = 1; s.vy = -120; s.vx *= 0.3; let n = 0;
  for (const q of st.w.b) { if (q === s) continue; const dx = q.x - s.x, dy = q.y - (s.y + 6), d = Math.hypot(dx, dy); const R = P.stompR + (q.r - COIN.r); if (d > R) continue; const f = 1 - d / R;
    if (q.kind === 'hero') { if (d < 72 && q.ghost <= 0 && q.st !== 'out') coinKnock(st, s, q, Math.sign(dx) || 1, 300, 330); continue; } const k = q.kind === 'ball' ? 0.75 : 1; q.vx += ((dx / (d || 1)) * 230 + d0 * 330) * (0.25 + f * 0.8) * k; q.vy -= (130 + 290 * f) * k; n++; }
  coinFx('stomp', { s, n });
}
function coinKnock(st, s, o, d, v, up) { o.st = 'stun'; o.stunT = st.P.stun; o.t = 0; o.vx = d * v; o.vy = -up; o.sq = 1; o.by = s.k; o.byT = 0; o.gk = 1; o.m = COIN.hm; st.stat.bumps[s.k]++; coinFx('knock', { s, o, d }); coinSpill(st, o); }
// a knock shakes a few coins out of the other one's tank, back on the shelf
function coinSpill(st, o) { const n = Math.min(st.P.spill, st.pts[o.k]); if (!n || st.P.giant) return; st.pts[o.k] -= n; for (let i = 0; i < n; i++) st.w.add(o.x + (i - n / 2) * 9, o.y - 30 - (i % 2) * 14, COIN.r, { vx: (i - n / 2) * 60, vy: -240 - i * 12 }); coinFx('spill', { s: o, n }); }
function coinPlay(st, s, dt, live) {
  const P = st.P, p = G.players[s.k], i = p.input; s.t += dt; s.cd -= dt; s.byT += dt; s.lost += dt; s.ghost = Math.max(0, s.ghost - dt); s.sq = Math.max(0, s.sq - dt * 4); s.coy = s.sup ? 0.09 : s.coy - dt; s.jb = p.pendingJump ? 0.12 : (s.jb || 0) - dt; const act = live && p.pendingAct; p.pendingJump = p.pendingAct = false; const dx = live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0; s.want = dx;
  if (s.st === 'out') { if (s.t > P.back) { s.x = COIN.mid + COIN_DIR[s.k] * 26; s.y = 60; s.vx = COIN_DIR[s.k] * -30; s.vy = 200; s.fly = 0; s.st = 'stomp'; s.t = 1; s.ghost = 1.4; s.gk = 1; s.m = 30; coinFx('again', s); } else { s.fly = 1; s.vx = s.vy = 0; s.x = COIN.mid; s.y = -120; } return; }
  if (s.st === 'stun') { s.stunT -= dt; s.vx *= Math.exp(-1.6 * dt); if (s.stunT <= 0) { s.st = 'run'; s.ghost = 0.35; } return; }
  if (s.st === 'dash') { s.vx = s.dir * P.dashV; s.vy = Math.min(s.vy, 60); if (s.t > P.dashT) { s.st = 'run'; s.vx *= 0.42; s.gk = 1; s.m = COIN.hm; } return; }
  if (s.st === 'stomp') { if (s.t < 0.09) { s.vx *= 0.8; s.vy = -60; } else { s.vy = P.stompV; s.vx = dx * 120; } if (s.t > 0.12 && s.wasSup) { s.m = COIN.hm; coinStomp(st, s); } return; }
  if (s.st === 'land') { s.vx *= Math.exp(-9 * dt); if (s.t > 0.16) s.st = 'run'; return; }
  if (dx) s.dir = dx; const v = dx * P.run, a = (s.sup ? P.acc : P.air) * dt; s.vx += clamp(v - s.vx, -a, a);
  if (s.jb > 0 && s.coy > 0 && live) { s.jb = 0; s.coy = -1; s.vy = -P.jumpV; s.jumpAt = st.t; coinFx('jump', s); } if (s.vy < -200 && !i.jump && st.t - (s.jumpAt || -9) < 0.4 && !s.cut) { s.vy *= 0.6; s.cut = 1; } if (s.sup) s.cut = 0;
  if (act && s.cd <= 0) { s.cd = P.dashCD; s.t = 0; if (s.sup || s.coy > 0) { s.st = 'dash'; s.gk = 0.2; s.m = P.dashM; s.sq = 0.5; st.stat.dashes[s.k]++; coinFx('dash', s); } else { s.st = 'stomp'; s.m = 30; s.wasSup = 0; coinFx('hang', s); } }
}
function coinMeet(st) {
  const [a, b] = st.pl; if (a.st === 'out' || b.st === 'out' || a.ghost > 0 || b.ghost > 0) return; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d > 33) return; const da = a.st === 'dash' && a.dir * dx > 0, db = b.st === 'dash' && b.dir * dx < 0;
  if (da && db) { for (const [s, g] of [[a, -1], [b, 1]]) { s.st = 'stun'; s.stunT = 0.3; s.m = COIN.hm; s.gk = 1; s.vx = Math.sign(dx) * g * 330; s.vy = -240; s.sq = 1; } coinFx('clash', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); } else if (da || db) { const s = da ? a : b, o = da ? b : a; coinKnock(st, s, o, s.dir, 400, 270); s.st = 'run'; s.vx = s.dir * 130; s.m = COIN.hm; s.gk = 1; s.t = 0; }
}
function coinScore(st, k, n, q) { st.pts[k] += n; st.gain[k].n += n; st.gain[k].t = 0; st.stat.coins[k] += n; st.stat.best[k] = Math.max(st.stat.best[k], st.gain[k].n); coinFx('in', { k, n, q }); }
function coinTick(dt, live) {
  const st = G.mst, P = st.P, W = st.w, R = MODES.coin.rand; st.t += dt;
  // the pusher, the tilt
  const T = st.push; T.t += dt * (live ? 1 : 0.35); const x = COIN.mid + Math.sin(T.t / P.period * 6.2832) * P.amp * T.first; T.vx = (x - T.x) / dt; if (Math.sign(T.vx) !== T.dir && Math.abs(T.vx) > 4) { T.dir = Math.sign(T.vx); coinFx('turn', T); } T.x = x; T.box.x0 = x - P.hw; T.box.x1 = x + P.hw; T.box.vx = T.vx;
  const B = st.bell; if (B) { B.t += dt; if (B.on > 0) B.on -= dt; else B.cd -= dt; B.swing *= Math.exp(-0.9 * dt); if (live && B.cd <= 0) for (const s of st.pl) if (s.st !== 'out' && Math.hypot(s.x - B.x, s.y - 6 - B.y) < 30) { B.on = 1.9; B.cd = 5.2; B.by = s.k; B.t = 0; B.swing = COIN_DIR[s.k]; st.stat.bells[s.k]++; coinFx('bell', { s, B }); break; } }
  const want = B && B.on > 0 ? COIN_DIR[B.by] * 0.2 : (P.sway || 0) * Math.sin(st.t * 1.3); st.tilt += (want - st.tilt) * Math.min(1, dt * 3.4); W.gx = Math.sin(st.tilt) * P.g; W.gy = Math.cos(st.tilt) * P.g; W.bedMu = B && B.on > 0 ? 0.1 : P.bedMu; W.mu = B && B.on > 0 ? 0.14 : 0.32;
  // more coins
  if (live) {
    st.dropT -= dt * P.rate; if (st.dropT <= 0 && W.b.length < P.max) { st.dropT += 1; st.side = 1 - (st.side || 0); const hx = coinHopX(st); P.erupt ? W.add(hx + (R() - 0.5) * 30, 150, COIN.r, { vx: (st.side ? 1 : -1) * R() * 210, vy: -150 - R() * 150 }) : W.add(hx + (R() - 0.5) * 8, 92, COIN.r, { vx: (R() - 0.5) * 60, vy: 120 }); coinFx('drop', { x: hx }); }
    if (P.erupt) { st.eruptT -= dt; if (st.eruptT < 1.2 && !st.rumble) { st.rumble = 1; coinFx('rumble'); } if (st.eruptT <= 0) { st.eruptT = P.erupt; st.rumble = 0; st.spray = 26; coinFx('erupt'); } if (st.spray > 0 && (st.sprayT = (st.sprayT || 0) - dt) <= 0) { st.sprayT = 0.025; st.spray--; const d = st.spray & 1 ? 1 : -1; if (W.b.length < P.max + 30) W.add(COIN.mid + d * R() * 22, 150, COIN.r, { vx: d * (60 + R() * 330), vy: -260 - R() * 260 }); } }
    st.prizeT -= dt; if (st.prizeT <= 0 && W.big.filter(q => q.kind === 'ball').length < P.prizeMax) { st.prizeT = P.prizeEvery; const C = st.claw; if (C) { coinBall(st, C.x, false, C.face); C.has = 0; C.t = 0; } else coinBall(st, COIN.mid, P.giant); }
    if (st.claw) { const C = st.claw; C.t += dt; if (!C.has && C.t > 1) { C.has = 1; C.face = coinFace(st); C.to = COIN.mid + (R() - 0.5) * 130; } if (C.has) C.x += clamp(C.to - C.x, -110 * dt, 110 * dt); }
    if (P.towers) { st.towerT -= dt; if (st.towerT <= 0 && st.towers.length < 3) { st.towerT = 3.4; const L = [-95, 0, 95, -48, 48].map(o => COIN.mid + o).filter(x => st.towers.every(q => Math.abs(q.x - x) > 60)); if (L.length) coinTower(st, L[Math.floor(R() * L.length)], 16 + Math.floor(R() * 5)); } }
  }
  for (const q of st.towers.slice()) {
    q.t += dt; if (q.st === 'come') { const u = Math.min(1, q.t / 0.55); q.off = u < 1; q.drop = 340 * (1 - u * u); if (u >= 1) { q.st = 'stand'; q.t = 0; q.let = 1; q.base = coinTop(st, q.x); for (const o of W.b) if (Math.abs(o.x - q.x) < 17 + o.r && o.y > q.base - q.h - o.r) { if (o.kind === 'hero') { coinKnock(st, { k: 1 - o.k }, o, Math.sign(o.x - q.x) || 1, 260, 200); st.stat.bumps[1 - o.k]--; } else { o.vx += Math.sign(o.x - q.x) * 260; o.vy -= 160; } } coinFx('thud', q); } }
    if (q.st === 'stand') { const ride = Math.abs(q.x - T.x) < P.hw + 6 && q.base < COIN.bed; if (ride) q.x += T.vx * dt; else if (q.base >= COIN.bed && Math.abs(q.x - T.x) < P.hw + 17) coinTopple(st, q, Math.sign(q.x - T.x) || 1); q.vx = ride ? T.vx : 0; }
    q.x0 = q.x - 17; q.x1 = q.x + 17; q.y1 = q.base - q.drop * (q.st === 'come' ? 1 : 0); q.y0 = q.y1 - q.h; if (q.st === 'fall' && q.t > 0.42) coinBurst(st, q);
  }
  for (const s of st.pl) { s.wasSup = s.sup; coinPlay(st, s, dt, live); }
  W.step(dt); if (live) coinMeet(st);
  // a plough throws coins up in front of it
  for (const s of st.pl) if (s.st === 'dash') for (const q of W.b) if (q.hit && Math.abs(q.x - s.x) < 30 && (q.x - s.x) * s.dir > 0 && !(q.kick > st.t)) { q.kick = st.t + 0.25; if (q.y < s.y + 3) q.vx = Math.max(Math.abs(q.vx), 230) * s.dir; q.vy -= 60 + ((q.id * 37) % 100) * 1.7; }
  // over the edge
  for (const q of W.b.slice()) {
    if (q.kind === 'hero') { if (q.st !== 'out' && (q.y > COIN.bed + 96 || q.y > 700)) { coinFx('fell', q); if (q.byT < 1.8 && q.by >= 0) st.stat.knocks[q.by]++; st.stat.falls[q.k]++; q.st = 'out'; q.t = 0; q.fly = 1; q.m = COIN.hm; q.gk = 1; q.lost = 0; } continue; }
    if (q.y > COIN.bed + 26) { const k = q.x < COIN.mid ? 0 : 1; W.drop(q); if (q.giant && live && !st.over) { st.over = 1; st.pts[k]++; coinFx('giantin', q); matchRoundEnd(k, 'The giant coin!'); } else if (live && !st.over) coinScore(st, k, q.kind === 'ball' ? q.val : 1, q); else coinFx('in', { k, n: 0, q }); if (q.kind === 'ball') st.stat.balls[k]++; }
  }
  for (const g of st.gain) { g.t += dt; if (g.t > 1.1) g.n = 0; }
  coinSync(st);
  if (live && !st.over) { const [a, b] = st.pts; if (a >= P.target || b >= P.target) { st.over = 1; matchRoundEnd(a === b ? -1 : a > b ? 0 : 1, 'The tank is full!'); } }
}
const coinHopX = st => COIN.mid + (st.P.erupt ? 0 : Math.sin(st.t * 0.9) * 105);
// a spot of the machine on the map, with its tilt
function coinPt(x, y) { const a = G.mst && G.mst.tilt || 0, c = Math.cos(a), s = Math.sin(a), X = x - COIN.mid, Y = y - COIN.bed; return [COIN.mid + X * c - Y * s, COIN.bed + X * s + Y * c]; }
function coinSync(st) { for (const s of st.pl) { const p = G.players[s.k]; p.x = s.x - p.w / 2; p.y = s.y + COIN.hr - p.h; p.vx = s.vx; p.vy = s.sup ? 0 : s.vy; p.grounded = !!s.sup; p.face = s.dir; p.alive = s.st !== 'out'; p.respawnT = 0; } }

MODES.coin = {
  rand: Math.random, testTwist: null, testOver: null,
  setup(st) {
    const z = () => [0, 0]; st.stat = { coins: z(), best: z(), bumps: z(), knocks: z(), falls: z(), dashes: z(), stomps: z(), balls: z(), towers: z(), bells: z() };
    const mix = ['ship', 'city', 'toys']; for (let i = 2; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; } st.order = ['palace', ...mix, 'mountain'];
  },
  roundLines() { const st = G.mst, w = COIN_ROUNDS[st.twist], k = st.pts ? st.pts.indexOf(6) : -1; return w ? [w.name, w.hint, k < 0 ? '' : NAMES[k] + ' starts with six coins', k] : null; },
  resetRound(n, info) {
    const st = G.mst, m = G.match, R = this.rand; G.slow = 1; st.twist = info.suddenDeath ? 'sudden' : (this.testTwist || st.order[Math.min(4, n - 1)]); const tw = COIN_ROUNDS[st.twist]; st.place = tw.place || st.twist; st.next = st.order[Math.min(4, n)]; const P = st.P = Object.assign({}, COIN, tw.P, this.testOver || {});
    st.t = 0; st.over = 0; st.tilt = 0; st.pts = [0, 0]; st.gain = [{ n: 0, t: 9 }, { n: 0, t: 9 }]; st.towers = []; st.dropT = 1; st.prizeT = P.prizeAt; st.eruptT = 4.5; st.rumble = 0; st.spray = 0; st.towerT = 5; st.nBall = undefined; st.claw = P.prizeMax > 1 ? { x: COIN.mid + (R() - 0.5) * 130, to: COIN.mid, t: 0, has: 1, face: 'star' } : null; if (st.claw) { st.claw.to = st.claw.x; st.claw.face = coinFace(st); } st.bell = P.bell ? { x: COIN.mid, y: 268, cd: 1.5, on: 0, by: 0, t: 9, swing: 0 } : null;
    const W = st.w = coinWorld(P); st.push = { x: COIN.mid, t: 0, vx: 0, dir: 0, first: n & 1 ? 1 : -1, box: { kind: 'push', x0: COIN.mid - P.hw, x1: COIN.mid + P.hw, y0: COIN.bed - P.ph, y1: COIN.bed + 1, vx: 0 } };
    W.boxes.push({ kind: 'bed', x0: COIN.L, x1: COIN.R, y0: COIN.bed, y1: COIN.bed + 400 }, { kind: 'lip', x0: COIN.L, x1: COIN.L + 7, y0: COIN.bed - P.lip, y1: COIN.bed + 1 }, { kind: 'lip', x0: COIN.R - 7, x1: COIN.R, y0: COIN.bed - P.lip, y1: COIN.bed + 1 }, st.push.box);
    // the first heap, the same for both: a bank by each edge, a few on the pusher
    for (let i = 0; i < P.start / 2; i++) { const u = i / (P.start / 2), x = 344 + ((i * 47) % 156) + R() * 3, y = COIN.bed - 12 - Math.floor(u * 6) * 18; for (const d of [-1, 1]) W.add(COIN.mid + d * (COIN.mid - x), y, COIN.r); }
    for (let i = 0; i < 110; i++) W.step(1 / 120); for (const q of W.b.slice()) if (q.y > COIN.bed + 10) W.drop(q); for (const q of W.b) q.vx = q.vy = 0;
    if (P.towers) for (const x of [-60, 60]) { const B = coinTower(st, COIN.mid + x, 12); B.st = 'stand'; B.drop = 0; B.base = coinTop(st, B.x); B.y1 = B.base; B.y0 = B.y1 - B.h; }
    st.pl = [0, 1].map(k => coinPl(k, W)); for (let i = 0; i < 60; i++) W.step(1 / 120); for (const q of W.b) q.vx = q.vy = 0;
    const lead = [m.wins[1] - m.wins[0], m.wins[0] - m.wins[1]]; for (const k of [0, 1]) if (!info.suddenDeath && lead[k] >= 2) { st.pts[k] = 6; } COINA.round(st); coinSync(st); this.cam(true);
  },
  step(dt) { coinTick(dt, true); this.cam(false); },
  idle(dt) { const st = G.mst; if (!st.pl) return; if (G.match.phase === 'end') coinTick(dt, false); else coinSync(st); this.cam(false); },
  timeUp() { const [a, b] = G.mst.pts; if (G.mst.over) return; G.mst.over = 1; return a === b ? { winner: -1, reason: 'As full as each other!' } : { winner: a > b ? 0 : 1, reason: 'The fuller tank!' }; },
  cam(wide) {
    // the whole shelf with both tanks and their counters, always: wider upwards when somebody is up there, and wider when it rocks
    // (the counters under the tanks never leave the picture)
    const st = G.mst, m = G.match, L = st.pl.filter(s => s.st !== 'out'), y0 = Math.min(COIN.bed, ...L.map(s => s.y)), x = L.length ? L.reduce((a, s) => a + s.x, 0) / L.length : COIN.mid; const up = Math.max(0, 226 - y0) * 0.9; let w = 856 + up * 1.78, cx = COIN.mid + (x - COIN.mid) * 0.06, cy = 384 - up / 2;
    if (wide || (m && (m.phase === 'ready' || (m.phase === 'count' && m.t < 1.2)))) { w = 1150; cx = COIN.mid; cy = 334; } else if (st.tilt * st.tilt > 0.01) { w = 1080; cy = 411; } else if (st.place === 'ship') { w += 34; cy += 3; } const h = w * 0.5625; Cam.show(cx - w / 2, cy - h / 2, w, h, 0.2);
  },
  backdrop() { const st = G.mst; if (!st || !st.pl) return true; if (!Cam.shot) { this.cam(true); const t = Cam.want(); Cam.cx = t.cx; Cam.cy = t.cy; Cam._z = t.z; Cam.place(); } ctx.save(); Cam.apply(); COINA.scene(st); ctx.restore(); return true; },
  draw() { COINA.world(G.mst); for (const p of G.players) p.hide = true; },
  drawTop() { for (const p of G.players) p.hide = false; COINA.top(G.mst); },
  hud() { COINA.hud(G.mst); },
  tiebreak() { const s = G.mst.stat; return s.coins[0] !== s.coins[1] ? { winner: s.coins[0] > s.coins[1] ? 0 : 1, reason: 'Most coins this match!' } : -1; },
  stats() { const s = G.mst.stat, all = [['Coins won', s.coins], ['Biggest landslide', s.best], ['Knock-downs', s.bumps], ['Shoved off the shelf', s.knocks], ['Towers toppled', s.towers], ['Golden balls', s.balls], ['Bells rung', s.bells]]; return all.filter((q, i) => i < 3 || q[1][0] + q[1][1] > 0).slice(0, 5).map(([label, v]) => ({ label, values: v.slice() })); },
  test: { COIN, ROUNDS: COIN_ROUNDS },
};

{
  const rows = Array.from({ length: 23 }, () => '.'.repeat(40)); rows[12] = '.'.repeat(15) + '1' + '.'.repeat(8) + '2' + '.'.repeat(15);
  Object.assign(LEVELS.find(l => l.name === 'Coin Pusher'), {
    map: rows, drawn: true, big: true, ownStep: true, noFalls: true, noTiles: true, signs: [], switches: {}, recordName: 'Coin Pusher 2', outfit: 'moneybags', match: { bestOf: 5, roundTime: 45 }, cam: { zoom: 1.2, min: 0.8, look: 0, leash: false }, act: { label: 'charge' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump', pad: 'stick: run, <span data-glyph="jump"></span> jump, <span data-glyph="a"></span>' },
    tip: 'Shove the coins over your own edge! Pip\'s tank is on the left, Bo\'s on the right.',
    howTo: ['On the ground the button charges: a snow plough for coins, and it knocks the other one over.', 'In the air it stomps: coins fly up, most of them the way you hold.', 'First to fill the tank wins the round. Every round is another machine!'],
  });
}
