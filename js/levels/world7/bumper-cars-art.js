/* Pip & Bo - Level 7-4 Bumper Cars: the looks, drawn with the pen (Dec 2026). The rules are in bumper-cars.js, the five
   places in bumper-places.js (BUMP), the cars and all that stands about in bumper-kit.js (BKIT). Nothing here changes the rules. */
'use strict';

/* ---------- the floor: the painted island cut along the tiles that are left ---------- */
// the outline of the floor as loops, its corners rounded; also used for the foam
function bumperOutline(st) {
  const f = st.floor, on = (x, y) => f[y] && f[y][x] > 0, next = new Map(), add = (a, b) => { const k = a.join(); if (!next.has(k)) next.set(k, []); next.get(k).push(b); };
  for (let y = 0; y < f.length; y++) for (let x = 0; x < f[y].length; x++) if (on(x, y)) { if (!on(x, y - 1)) add([x, y], [x + 1, y]); if (!on(x + 1, y)) add([x + 1, y], [x + 1, y + 1]); if (!on(x, y + 1)) add([x + 1, y + 1], [x, y + 1]); if (!on(x - 1, y)) add([x, y + 1], [x, y]); }
  const P = new Path2D(), loops = [];
  while (next.size) {
    const k0 = next.keys().next().value; let p = k0.split(',').map(Number), pts = [], dir = null;
    for (;;) { const k = p.join(), l = next.get(k); if (!l) break; let i = 0; if (l.length > 1 && dir) { const right = l.findIndex(q => dir[0] * (q[1] - p[1]) - dir[1] * (q[0] - p[0]) > 0); if (right >= 0) i = right; } const q = l.splice(i, 1)[0]; if (!l.length) next.delete(k); const d = [q[0] - p[0], q[1] - p[1]]; if (!dir || d[0] !== dir[0] || d[1] !== dir[1]) pts.push(p); dir = d; p = q; }
    if (pts.length < 3) continue; loops.push(pts); const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2 * T, (a[1] + b[1]) / 2 * T]; const m0 = mid(pts[n - 1], pts[0]); P.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], m = mid(a, b); P.arcTo(a[0] * T, a[1] * T, m[0], m[1], 11); P.lineTo(m[0], m[1]); } P.closePath();
  }
  return { P, loops };
}
// what the side of the floor is made of: lines on the bank that shows below its south edge
function bumperSides(c, st) {
  const f = st.floor, pl = st.place, A = [], B = []; for (let y = 0; y < f.length; y++) for (let x = 0; x < f[y].length; x++) { if (!(f[y][x] > 0) || (f[y + 1] && f[y + 1][x] > 0)) continue; const X = x * T, Y = y * T + T, h = bumperHash(x, y), k = bumperHash(y, x);
    if (pl === 'yard') { A.push([X, Y + 8.6, X + 15, Y + 8.2 + h, X + 30, Y + 8.6]); A.push([X + 7 + h * 7, Y, X + 7 + h * 7, Y + 8], [X + 22 + k * 5, Y, X + 22 + k * 5, Y + 8], [X + 2 + k * 6, Y + 9, X + 2 + k * 6, Y + 17], [X + 16 + h * 6, Y + 9, X + 16 + h * 6, Y + 17]); }
    else if (pl === 'fair') { for (let i = 0; i < 4; i++) A.push([X + i * 7.5 + 1, Y, X + i * 7.5 + 1, Y + 17]); B.push([X + 4 + h * 3, Y + 4, X + 4 + h * 3, Y + 14]); }
    else if (pl === 'ice') { A.push([X + h * 8, Y, X + 4 + h * 8, Y + 8, X + 2 + h * 8, Y + 17], [X + 14 + k * 8, Y, X + 12 + k * 8, Y + 11]); B.push([X + 8 + h * 9, Y + 2, X + 9 + h * 9, Y + 12], [X + 24, Y + 3, X + 22 + k * 3, Y + 9]); }
    else if (pl === 'garden') { A.push([X + h * 10, Y + 2, X + 3 + h * 10, Y + 6, X + 1 + h * 10, Y + 11], [X + 14, Y + 9 + k * 3, X + 18, Y + 7 + k * 3, X + 23, Y + 9 + k * 3, X + 18, Y + 12 + k * 3, X + 14, Y + 9 + k * 3], [X + 26, Y, X + 24 + h * 4, Y + 8]); }
    else { A.push([X + h * 9, Y, X + 6 + h * 9, Y + 6, X + 3 + h * 9, Y + 17], [X + 13 + k * 9, Y, X + 17 + k * 6, Y + 9, X + 14 + k * 9, Y + 17]); B.push([X + 4, Y + 15.6, X + 27, Y + 15.6]); } }
  Quill.lines(c, A, 1.1, 'rgba(26,18,22,0.8)', { a: 0, b: 0.2, each: true }); Quill.lines(c, B, 1.2, pl === 'dragon' ? 'rgba(255,150,70,0.6)' : 'rgba(255,248,226,0.45)', { a: 0.1, b: 0.3, each: true });
}
function bumperFloorPic(st) {
  const top = BUMP.floor(st.place), key = [st.place, st.roundVer, st.floorVer, canvas.width, lostN, !!top].join('|'); if (st._fl && st._fl.key === key) return st._fl;
  const old = st._fl, res = BUMP.sharp(1.04), w = Math.ceil(940 * res), h = Math.ceil(444 * res), cv = old && old.cv.width === w ? old.cv : document.createElement('canvas'); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'), O = bumperOutline(st), [face, dark, rim] = BUMP.face[st.place], c = Quill.raw(g), u = Quill.pure; Quill.pure = true; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); c.setTransform(res, 0, 0, res, -250 * res, -210 * res); c.lineJoin = c.lineCap = 'round';
  c.save(); c.translate(0, 16.5); c.strokeStyle = CPEN.INK; c.lineWidth = 2.6; c.stroke(O.P); c.restore(); for (let d = 16; d >= 1; d -= 1) { c.save(); c.translate(0, d); c.fillStyle = tMix(face, dark, d < 3 ? 0.35 : d > 12 ? 0.9 : 0.12 + d * 0.04); c.fill(O.P, 'evenodd'); c.restore(); }
  c.globalCompositeOperation = 'source-atop'; bumperSides(c, st); c.globalCompositeOperation = 'source-over';
  c.save(); c.clip(O.P, 'evenodd'); if (top) c.drawImage(top, 250, 210, 940, 420); else { c.fillStyle = face; c.fillRect(250, 210, 940, 420); } c.strokeStyle = Brush.a(dark, 0.55); c.lineWidth = 11; c.stroke(O.P); c.strokeStyle = CPEN.INK; c.lineWidth = 7.6; c.stroke(O.P); c.strokeStyle = rim; c.lineWidth = 5.4; c.stroke(O.P); c.restore(); c.strokeStyle = CPEN.INK; c.lineWidth = 1.7; c.stroke(O.P); Quill.pure = u; if (typeof Pictures.still === 'function') Pictures.still(cv);
  return (st._fl = { key, cv, O, res });
}

/* ---------- a car ---------- */
function bumperFlagShape(x, y, s, col, t, i) { const w = Math.sin(t * 9 + i) * 1.6, c = ctx; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8 * s, y - 2 + w, x + 17 * s, y + 3.4 * s + w * 0.5); c.quadraticCurveTo(x + 8 * s, y + 4.4 * s - w * 0.4, x, y + 8.6 * s); c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,244,214,0.4)'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(x, y + 1.6 * s); c.quadraticCurveTo(x + 8 * s, y - 0.4 + w, x + 17 * s, y + 4 * s + w * 0.5); c.stroke(); c.strokeStyle = 'rgba(30,18,22,0.4)'; c.lineWidth = 0.8; for (const q of [4, 8]) { c.beginPath(); c.moveTo(x + q * s, y); c.lineTo(x + (q - 1) * s, y + 8 * s); c.stroke(); } c.restore(); c.strokeStyle = CPEN.INK; c.lineWidth = 1.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8 * s, y - 2 + w, x + 17 * s, y + 3.4 * s + w * 0.5); c.quadraticCurveTo(x + 8 * s, y + 4.4 * s - w * 0.4, x, y + 8.6 * s); c.closePath(); c.stroke(); }
const BUMPER_GOLD = '#d8b05a', bumperFlagCol = (id, gold) => (gold ? BUMPER_GOLD : BKIT.LIV[id].body);
function bumperLine(q, w, col) { ctx.strokeStyle = CPEN.INK; ctx.lineWidth = w + 1.8; ctx.beginPath(); q(); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); q(); ctx.stroke(); }
function bumperDrawCar(c) {
  const st = G.mst, P = bumperP(), t = G.clock, id = c.id, big = c.r / P.r; let s = big, lift = c.z || 0, alpha = 1, sink = 0;
  if (c.state === 'sink') { sink = Math.min(1, c.t / P.sinkT); s *= 1 - 0.18 * sink; if (sink >= 1) return; }
  if (c.state === 'drop') lift = (1 - clamp(c.t / P.dropT, 0, 1)) ** 1.4 * 190;
  if (c.ghost > 0 && bumperSolid(c)) alpha = 0.55 + 0.3 * Math.sin(t * 20);
  // its shadow on the floor
  if (c.state !== 'sink') { ctx.fillStyle = `rgba(22,14,20,${0.42 * alpha * (1 - clamp(lift / 260, 0, 0.7))})`; const q = s * (1 - clamp(lift / 400, 0, 0.4)); ctx.beginPath(); ctx.ellipse(c.x - 3 - lift * 0.1, c.y + 4, 23 * q, 21 * q, 0, 0, 6.3); ctx.fill(); }
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(c.x, c.y - lift); ctx.lineCap = ctx.lineJoin = 'round';
  if (sink) { ctx.beginPath(); ctx.rect(-80, -140, 160, 148 - sink * 4); ctx.clip(); ctx.translate(0, sink * 30); ctx.rotate(Math.sin(t * 9) * 0.12); }
  if (c.state === 'drop') { // three balloons let it down
    const sw = Math.sin(t * 3 + id) * 4; for (const [x, y, k] of [[-15, -74, 0], [15, -78, 1], [0, -96, 2]]) { ctx.strokeStyle = CPEN.INK; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(x * 0.3, -44, x + sw, y + 17); ctx.stroke(); blitSprite(BKIT.thing('balloon', id * 3 + k), x + sw, y); }
  }
  const wob = c.state === 'teeter' && !reduceMotion ? Math.sin(t * 26) * 0.13 : 0, a = c.a, hx = Math.cos(a), hy = Math.sin(a); if (wob) ctx.rotate(wob); ctx.scale(s * (1 + c.sq * 0.1), s * (1 - c.sq * 0.1));
  // boost: a flame out of the back
  if (c.boostT > 0 || c.rocket > 0) { const on = c.boostT > 0, fl = (on ? 25 : 12) + bumperHash(Math.floor(t * 50), id) * 9; ctx.save(); ctx.translate(0, -7); ctx.rotate(a); for (const [col, w, l] of [['#8a2f1a', 10.4, 1.08], ['#d9632a', 9, 1], ['#f0a83e', 6, 0.74], ['#fff0be', 3, 0.45]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-17, -w); ctx.quadraticCurveTo(-22 - fl * l * 0.6, -w * 0.7, -20 - fl * l, 0); ctx.quadraticCurveTo(-22 - fl * l * 0.6, w * 0.7, -17, w); ctx.fill(); } ctx.restore(); if (on) Lumen.lamp(-hx * 26, -hy * 26 - 7, 110, c.super ? '#ffd27a' : '#ff9a4a', 0.7); }
  // the pole with the flags stands behind the seat: the flags are the lives
  const px = -hx * 15, py = -hy * 15 - 11, PL = 50 - hy * 10, pole = () => { bumperLine(() => { ctx.moveTo(px, py); ctx.lineTo(px, py - PL); }, 1.9, '#8a6242'); ctx.fillStyle = CPEN.INK; circle(px, py - PL - 1, 3.6); ctx.fill(); ctx.fillStyle = CPEN.BRASS; circle(px, py - PL - 1, 2.6); ctx.fill(); for (let i = 0; i < c.flags; i++) bumperFlagShape(px + 1, py - PL + 1 + i * 10, 1, bumperFlagCol(id, i < c.gold), t, i); };
  // the hole of the seat: the driver shows above its middle and inside it
  const cy = -hy * 4 - 13 * BKIT.UP, cx = -hx * 4, headBack = hy < -0.15, hero = () => {
    if (Quill.scouting) return;   // (the page paints the heroes itself)
    const win = st.cele && st.cele.id === id, mood = c.dizzy > 0 ? 'wow' : sink || c.state === 'teeter' ? 'scared' : win ? 'happy' : c.boostT > 0 || c.king > 0 ? 'fierce' : c.state === 'air' ? 'wow' : undefined, wheel = [[hx * 7 - hy * 4.5, -9 + hy * 2.4 + hx * 2], [hx * 7 + hy * 4.5, -9 + hy * 2.4 - hx * 2]];
    const cheer = win && st.cele.t > 0.25, p = Object.assign({}, G.players[id], { alive: true, x: -PW / 2, y: -PH, vx: 0, vy: 0, grounded: true, stun: 0, sx: 1, sy: 1, face: Math.abs(hx) < 0.2 ? (G.players[id].face || 1) : hx > 0 ? 1 : -1, pose: cheer ? 'cheer' : 'sit', hands: cheer ? null : c.dizzy > 0 || c.state === 'air' ? [[-14, -29], [14, -29]] : wheel, mood, gaze: [hx, hy], tilt: clamp(-(c.lat || 0) / 900, -0.22, 0.22), _poseT: undefined });
    ctx.save(); ctx.beginPath(); ctx.rect(-44, -96, 88, 96 + cy); ctx.ellipse(cx, cy, 9.4, 9.4, 0, 0, 3.1416); ctx.clip(); ctx.translate(cx, cy + 5); ctx.scale(0.86, 0.86); drawPlayer(p); ctx.restore();
  };
  // the boost lamp on the tail: fills while it recharges, green when ready, gold when SUPER
  const lamp = () => { const ready = c.cd <= 0, sup = ready && (c.rocket > 0 || c.readyT >= P.superT), lx = -hx * 18.5, ly = -hy * 18.5 - 8; ctx.fillStyle = CPEN.INK; circle(lx, ly, 5.4); ctx.fill(); ctx.fillStyle = CPEN.BRASS; circle(lx, ly, 4.6); ctx.fill(); ctx.fillStyle = '#231a1a'; circle(lx, ly, 3.7); ctx.fill(); ctx.fillStyle = sup ? '#f2c55a' : ready ? '#7fbf73' : '#d9743c'; if (ready) { circle(lx, ly, 3.2); ctx.fill(); ctx.fillStyle = 'rgba(255,252,232,0.8)'; circle(lx + 1, ly - 1.1, 1); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.arc(lx, ly, 3.2, -1.57, -1.57 + 6.283 * (1 - c.cd / P.boostCD)); ctx.fill(); } if (sup) { ctx.strokeStyle = `rgba(246,214,130,${0.5 + 0.5 * Math.sin(t * 14)})`; ctx.lineWidth = 2; circle(lx, ly, 6.8); ctx.stroke(); } };
  BKIT.car(id, a, 0); if (hy > 0.1) lamp(); if (py < cy) pole(); if (headBack) BKIT.car(id, a, 1); hero(); if (hy <= -0.35) BKIT.car(id, a, 2);
  if (!headBack) BKIT.car(id, a, 1); if (py >= cy) pole(); if (hy <= 0.1) lamp();
  if (c.duck) { ctx.save(); ctx.translate(0, -3); bumperLine(() => ctx.ellipse(0, 0, 25, 21, 0, 0.15, 3.0), 7, '#d2a245'); ctx.strokeStyle = 'rgba(255,246,214,0.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, -2, 25, 21, 0, 0.4, 1.4); ctx.stroke(); for (const [x, y, r1, col] of [[25, -11, 8.2, '#d2a245']]) { ctx.fillStyle = CPEN.INK; circle(x, y, r1 + 1.1); ctx.fill(); ctx.fillStyle = col; circle(x, y, r1); ctx.fill(); } ctx.fillStyle = '#b9662e'; ctx.strokeStyle = CPEN.INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(31, -14); ctx.lineTo(40, -10); ctx.lineTo(31, -7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = CPEN.INK; circle(27, -13, 1.5); ctx.fill(); ctx.restore(); }
  if (c.king > 0) blitSprite(BKIT.thing('crown'), cx, cy - 32 + Math.sin(t * 5) * 1.4);
  ctx.restore();
  // how long a prize still works
  const left = c.king > 0 ? c.king / P.kingT : c.rocket > 0 ? c.rocket / P.rocketT : 0; if (left > 0 && c.state !== 'sink') HUD.meter(c.x, c.y - lift - 74 * big, 44, left, c.king > 0 ? '#e0b44e' : '#d9743c');
  if (c.dizzy > 0 && bumperSolid(c)) for (let i = 0; i < 4; i++) { const q = t * 8 + i * 1.57; bumperStar(c.x + Math.cos(q) * 20, c.y - 44 * big + Math.sin(q) * 6, 4.8, '#e8c062'); }
  if (c.state === 'teeter') { const b = Math.abs(Math.sin(t * 12)) * 3; ctx.fillStyle = 'rgba(28,22,24,0.84)'; circle(c.x + 26, c.y - 52 - b, 11); ctx.fill(); text('!', c.x + 26, c.y - 51 - b, 18, C.gold, 'center'); }
}
function bumperStar(x, y, r, col) { ctx.fillStyle = col; ctx.strokeStyle = CPEN.INK; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.57 + i * 0.6283, q = i & 1 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); }

/* ---------- things on the floor ---------- */
function bumperDrawProp(q) {
  const t = G.clock; let s = 1, dy = 0; if (q.gone > 0) { if (q.kind === 'snow' && !q.sunk) blitSprite(BKIT.thing('melt'), q.x, q.y); return; } // (a puddle lies on ice, not on the water)
  if (q.sunk) { const k = clamp(q.sunk / 0.8, 0, 1); if (k >= 1) return; dy = k * 50; ctx.save(); ctx.beginPath(); ctx.rect(q.x - 90, q.y - 160, 180, 176); ctx.clip(); } else ctx.save();
  if (q.grow < 1) s = 0.2 + 0.8 * Math.sin(q.grow * 1.9) / Math.sin(1.9); const hit = q.t < 0.4 ? Math.sin(q.t * 40) * (0.4 - q.t) * 0.3 : 0; ctx.translate(q.x, q.y + dy); ctx.scale(s * (1 + hit), s * (1 - hit)); blitSprite(BKIT.thing(q.kind, q.kind === 'post' ? (q.t < 0.35 ? 1 : 0) : q.kind === 'snow' ? q.i % 4 : 0), 0, 0);
  if (q.kind === 'well') { // the goose spouts, and the basins run over
    const tall = q.t < 1 ? 26 * (1 - q.t) : 0; for (let i = 0; i < 26; i++) { const u = (t * 1.1 + i / 26) % 1, a = i * 2.4, r = 27 * u; ctx.fillStyle = `rgba(226,242,238,${0.9 - 0.5 * u})`; circle(Math.cos(a) * r, -73 - (24 + tall) * 4 * u * (1 - u) + u * 62 + Math.sin(a) * r * 0.5, 1.8 - u * 0.5); ctx.fill(); }
    ctx.strokeStyle = 'rgba(226,242,238,0.75)'; ctx.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const x = -17 + i * 4.3, e = Math.sqrt(1 - (x / 20) ** 2), f = (t * 2 + i * 0.37) % 1; ctx.setLineDash([5, 3]); ctx.lineDashOffset = -f * 8; ctx.beginPath(); ctx.moveTo(x, -28 + e * 8); ctx.lineTo(x * 1.12, -8 + e * 7); ctx.stroke(); } ctx.setLineDash([]); for (let i = 0; i < 2; i++) { const u = (t * 0.6 + i / 2) % 1; ctx.globalAlpha = 0.7 * (1 - u); ctx.beginPath(); ctx.ellipse(0, -5, 12 + 17 * u, 9 + 14 * u, 0, 0, 6.3); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (q.kind === 'post') Lumen.lamp(0, -22, q.t < 0.35 ? 170 : 80, '#ffcf7a', q.t < 0.35 ? 0.9 : 0.3); if (q.kind === 'gem') Lumen.lamp(0, -44, 110, '#ffb07a', 0.34 + 0.1 * Math.sin(t * 2));
  ctx.restore();
}

/* ---------- the dragon looks out of its gate, its arms on the rim of the pool ---------- */
function bumperDragon(st) {
  const D = st.vis.drake, t = G.clock; if (!D) return; const f = st.fires && st.fires.find(q => q.state === 'warn'), open = D.open, hx = D.x, hy = 178 + Math.sin(t * 1.3) * 5 - D.back * 18, bx = 720 + (hx - 720) * 0.16, n = 13, breathe = Math.sin(t * 1.1) * 1.6;
  ctx.save(); ctx.beginPath(); ctx.rect(0, -60, 1440, 900); ctx.clip(); const pt = k => [bx + (hx - bx) * (k * k * (3 - 2 * k)) + Math.sin(k * 5 + t) * 5 * k, 34 + (hy - 24 - 34) * k - Math.sin(k * 3.1416) * 14]; const seg = BKIT.thing('dneck');
  for (let i = 0; i <= 3; i++) { const [x, y] = pt(i / n); ctx.save(); ctx.translate(x, y); ctx.scale(1.24 - i * 0.03, 1.24 - i * 0.03); blitSprite(seg, 0, 0); ctx.restore(); }
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(720 + s * 138, 180 + breathe * 0.4); ctx.scale(s, 1); blitSprite(BKIT.thing('darm'), 0, 0); ctx.restore(); }
  for (let i = 4; i <= n; i++) { const k = i / n, [x, y] = pt(k), z = 1.12 - 0.4 * k; ctx.save(); ctx.translate(x, y); ctx.scale(z, z); blitSprite(seg, 0, 0); ctx.restore(); }
  ctx.translate(hx, hy); ctx.rotate(clamp((D.tx - hx) / 900, -0.2, 0.2)); const sc = 1.1 + 0.05 * open; ctx.scale(sc, sc);
  const jy = 14 + open * 24; blitSprite(BKIT.thing('djaw'), 0, jy); if (open > 0.1) { for (const [r, col] of [[1, '#e87a2e'], [0.64, '#ffd27a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, jy + 2, 20 * r, (5 + open * 11) * r, 0, 0, 6.3); ctx.fill(); } Lumen.lamp(0, jy, 200, '#ff9a3a', open); } blitSprite(BKIT.thing('dface'), 0, 0);
  for (const s of [-1, 1]) { const ex = clamp((D.tx - hx) / 60, -4, 4), blink = (t * 0.31 + 0.2) % 1 < 0.02; ctx.fillStyle = '#231418'; ctx.beginPath(); ctx.ellipse(s * 27 + ex, -20, f ? 2.6 : 3.4, blink ? 0.8 : 7.2, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(255,252,232,0.85)'; circle(s * 27 + ex + 2, -24, 1.4); ctx.fill(); if (f) { ctx.fillStyle = 'rgba(255,150,60,0.8)'; ctx.beginPath(); ctx.ellipse(s * 14, 11, 3, 2, s * 0.4, 0, 6.3); ctx.fill(); } } blitSprite(BKIT.thing('dbrow', f ? 1 : 0), 0, -32 + (f ? 3 : 0)); ctx.restore();
  if (f && bumperVR() < 0.2) FX.smoke(hx + (bumperVR() < 0.5 ? -15 : 15), hy + 8, 1, 'rgba(90,80,80,0.5)', 6); D.mouth = [hx, hy + 44];
}
// where the fire will land, and the ball on its way
function bumperDrawFires(st, air) {
  const P = bumperP(), t = G.clock, D = st.vis.drake; for (const f of st.fires) {
    if (f.state === 'warn') {
      const u = f.t / P.fireWarn; if (!air) { ctx.fillStyle = `rgba(214,82,28,${0.18 + 0.3 * u + 0.07 * Math.sin(t * 16)})`; circle(f.x, f.y, P.fireR); ctx.fill(); ctx.strokeStyle = '#f2b45a'; ctx.lineWidth = 3; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 40; circle(f.x, f.y, P.fireR); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 2.4; circle(f.x, f.y, P.fireR * (1.7 - 0.7 * u)); ctx.stroke(); Lumen.lamp(f.x, f.y, 130, '#ff7a2a', 0.6 * u); }
      else if (u > 0.56 && D && D.mouth) { const k = (u - 0.56) / 0.44, [mx, my] = D.mouth, x = mx + (f.x - mx) * k, y = my + (f.y - my) * k - Math.sin(k * 3.1416) * 90; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(f.y - my - Math.cos(k * 3.1416) * 283, f.x - mx)); const fl = 1 + 0.07 * Math.sin(t * 40); ctx.scale(fl, 2 - fl); blitSprite(BKIT.thing('fire'), 0, 0); ctx.restore(); Lumen.lamp(x, y, 210, '#ff9a3a', 1); }
    } else if (!air && f.state === 'hole' && f.t < 1.2) Lumen.lamp(f.x, f.y, 180, '#ff8a2a', 1 - f.t / 1.2);
  }
}

/* ---------- the whole scene ---------- */
// somebody of the crowd, looking at the fight. side: whose friend, 0 Pip's, 1 Bo's
function bumperFan(x, y, who, side, i, s = 1) { const v = G.mst.vis, t = G.clock, j = v.cheer > 0 && (v.cheerSide < 0 || v.cheerSide === side), hop = reduceMotion ? 0 : j ? Math.abs(Math.sin(t * 8 + i * 1.7)) * 8 : Math.max(0, Math.sin(t * 2.2 + i * 2.1)) * 1.4; ctx.save(); ctx.translate(x, y - hop); ctx.scale(x < 720 ? 0.62 * s : -0.62 * s, 0.62 * s); blitSprite(BKIT.fan(who, j ? 2 : Math.sin(t * 0.5 + i * 2.7) > 0.8 ? 1 : 0), 0, 0); ctx.restore(); }
// Painters look through this without painting: all five places, and all that can turn up in them
function bumperScout() {
  for (const p in BUMP.set) BUMP.ask(p, false); BUMP.sheet('water'); BUMP.sheet('lava'); for (const id of [0, 1]) for (let h = 0; h < BKIT.N; h++) for (const k of [0, 1, 2]) BKIT.car(id, h / BKIT.N * 6.28319, k);
  const N = { post: 2, snow: 4, goose: 2, boat: 5, balloon: 6, prize: 3, dbrow: 2 }; for (const k in BKIT.things) for (let i = 0; i < (N[k] || 1); i++) blitSprite(BKIT.thing(k, i), 720, 420); for (let i = 0; i < 9; i++) for (const p of [0, 1, 2]) blitSprite(BKIT.fan(i, p), 720, 420);
}
function bumperScene() { // the still world: water, land, floor, what lies on it
  const st = G.mst; if (Quill.scouting) { if (!st.scouted) bumperScout(); st.scouted = true; return; } if (!st.cars) return; const place = st.place, t = G.clock, F = bumperFloorPic(st), res = F.res, lava = place === 'dragon', k = reduceMotion ? 0 : Math.sin(t * 1.7); BUMP.liquid(place); if (st.after && st.after !== place && G.mode === 'play' && Painters.on && !Painters.busy()) BUMP.ask(st.after);
  // the island's shadow in the water, and the lines the water makes round it
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.translate(0, 13); ctx.fillStyle = lava ? 'rgba(90,20,12,0.45)' : 'rgba(16,26,34,0.42)'; ctx.save(); ctx.translate(-7, 8); ctx.fill(F.O.P, 'evenodd'); ctx.restore(); const foam = lava ? '255,226,140' : '232,242,232'; for (const [w, a, d, v] of [[23 + 3 * k, 0.13, null, 0], [15 - 1.6 * k, 0.24, [46, 9, 20, 13, 70, 11], 5], [6.4, 0.78, [90, 5, 34, 8], -3]]) { ctx.strokeStyle = `rgba(${foam},${a})`; ctx.lineWidth = w; if (d) { ctx.setLineDash(d); ctx.lineDashOffset = reduceMotion ? 0 : t * v; } ctx.stroke(F.O.P); ctx.setLineDash([]); } ctx.restore();
  for (const [i, [x, y, who, side, craft]] of BUMP.floats[place].entries()) { const b = Math.sin(t * 1.4 + i * 2) * 2.2, X = x + Math.sin(t * 0.35 + i) * 6, d = x < 720 ? 1 : -1; if (!Cam.see(X, y, 90)) continue; ctx.strokeStyle = `rgba(${foam},0.4)`; ctx.lineWidth = 1.4; for (const q of [0, 1]) { ctx.beginPath(); ctx.ellipse(X, y + 14 + b * 0.3, (craft < 0 ? 24 : 42) + q * 9 + k * 2, (craft < 0 ? 7 : 13) + q * 4, 0, 0.2 + q, 2.9 - q * 0.4); ctx.stroke(); } const boat = dx => { ctx.save(); ctx.translate(X + dx, y + b); ctx.scale(d, 1); blitSprite(craft < 0 ? BKIT.thing('swim') : BKIT.thing('boat', craft), 0, 0); ctx.restore(); }; if (craft === 0 || craft === 1) { bumperFan(X, y + b + 8, who, side, i, 0.95); boat(0); } else { boat(0); if (craft > 1 && who >= 0) bumperFan(X, y + b + 4, who, side, i, 0.95); } }
  BUMP.land(place);
  for (const [i, [x, y, who, side]] of BUMP.fans[place].entries()) if (Cam.see(x, y - 30, 60)) bumperFan(x, y, who, side, i + 9);
  // lights
  if (place === 'fair') { for (const [x, y] of BUMP.lamps) if (Cam.see(x, y - 78, 110)) Lumen.lamp(x, y - 78, 118, '#ffcf8a', 0.62 + 0.05 * Math.sin(t * 7 + x)); Lumen.lamp(720, 110, 190, '#ffdf9a', 0.5); for (const [x, y] of [[72, 280], [64, 430], [78, 586], [1368, 280], [1378, 430], [1362, 586]]) if (Cam.see(x, y, 100)) Lumen.lamp(x, y, 90, '#ffc878', 0.5); }
  if (place === 'ice') { Lumen.lamp(720, 126, 80, '#ffc878', 0.45); if (!reduceMotion) for (let i = 0; i < 4; i++) { const u = (t * 0.16 + i / 4) % 1; ctx.fillStyle = `rgba(238,238,230,${0.5 * Math.sin(u * 3.1416)})`; circle(748 + Math.sin(u * 5 + i) * 6 + u * 14, 44 - u * 44, 4 + u * 9); ctx.fill(); } }
  if (lava) for (const [i, [x, y]] of BUMP.fires.entries()) if (Cam.see(x, y - 40, 120)) { CPEN.flame(x, y - 36, 2.1, t, i); Lumen.lamp(x, y - 46, 160, '#ff9a3a', 0.7); }
  // bits of floor on their way down, under the floor that stays
  const top = BUMP.floor(place); if (top && st.falling.length) {
    const r1 = top.width / 940, v = st.vis; if (v.stuff !== top) { v.stuff = top; v.fill = ctx.createPattern(top, 'no-repeat'); }
    for (const f of st.falling) {
      const h = bumperHash(f.tx, f.ty), h2 = bumperHash(f.ty + 3, f.tx + 5), u = clamp((f.t - h2 * 0.2) / 0.5, 0, 1), s = 1 - 0.45 * u, P = []; if (u >= 1) continue;
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + h * 2 + (bumperHash(f.tx + i, f.ty * 3) - 0.5) * 0.6, r = 15 + bumperHash(f.tx * 3, f.ty + i) * 6; P.push([Math.cos(a) * r, Math.sin(a) * r]); }
      const poly = () => { ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
      ctx.save(); ctx.globalAlpha = 1 - u * u; ctx.translate(f.tx * T + 15 + (h - 0.5) * 16 * u, f.ty * T + 15 + u * u * (22 + h2 * 12)); ctx.rotate(u * (h - 0.5) * 2.6); ctx.scale(s, s); ctx.lineJoin = 'round';
      ctx.translate(0, 6); poly(); ctx.fillStyle = BUMP.face[place][1]; ctx.strokeStyle = CPEN.INK; ctx.lineWidth = 2; ctx.stroke(); ctx.fill(); ctx.translate(0, -6); // (its broken side, then its top)
      poly(); if (v.fill) { v.fill.setTransform(new DOMMatrix([1 / r1, 0, 0, 1 / r1, 250 - f.tx * T - 15, 210 - f.ty * T - 15])); ctx.fillStyle = v.fill; } ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    }
  }
  ctx.drawImage(F.cv, 250, 210, F.cv.width / res, F.cv.height / res);
  // cracks in the ring that goes next
  if (st.cr.warn || st.fires.some(f => f.state === 'warn')) {
    const v = st.vis, hot = new Set(); for (const f of st.fires) if (f.state === 'warn') for (const [x, y] of f.tiles) hot.add(x + ',' + y); const key = st.roundVer + ':' + st.floorVer + ':' + [...hot].join(' ');
    if (!v.net || v.net.key !== key) { const two = (x, y) => (st.floor[y] || [])[x] === 2; v.net = { key, ring: bumperCracks(st, (x, y) => two(x, y) && !hot.has(x + ',' + y)), hot: hot.size ? bumperCracks(st, (x, y) => two(x, y) && hot.has(x + ',' + y)) : null }; }
    const q = 0.5 + 0.5 * Math.sin(t * 18), u = clamp(((G.match ? G.match.roundT : st.t) - st.cr.next + bumperP().crumbleWarn) / 0.8, 0, 1), ice = place === 'ice'; ctx.lineCap = ctx.lineJoin = 'round';
    Quill.bare(() => { // (the live pen knows no Path2D)
      ctx.fillStyle = `rgba(${lava ? '190,62,24' : ice ? '34,78,112' : '96,42,26'},${(0.1 + 0.2 * q) * u})`; ctx.fill(v.net.ring.slab);
      for (const [N, glow] of [[u > 0 && v.net.ring, lava], [v.net.hot, true]]) if (N) {
        ctx.save(); ctx.translate(0.9, 1.7); ctx.strokeStyle = ice ? 'rgba(244,250,252,0.75)' : 'rgba(255,240,206,0.4)'; ctx.lineWidth = 1.3; ctx.stroke(N.main); ctx.stroke(N.twigs); ctx.restore();
        ctx.strokeStyle = ice ? '#1d3d55' : CPEN.INK; const w = N === v.net.hot ? 1 : u; ctx.lineWidth = 0.8 + 2.4 * w; ctx.stroke(N.main); ctx.lineWidth = 0.6 + w; ctx.stroke(N.twigs); if (glow) { ctx.strokeStyle = '#f0a83e'; ctx.lineWidth = 1.5; ctx.stroke(N.main); ctx.lineWidth = 0.9; ctx.stroke(N.twigs); }
      }
    });
  }
}
// how the floor breaks where `has(x, y)` says that a tile goes next: slab, the piece that comes off (its inner side is torn);
// main, the crack along that side; twigs, the thin ones that run from it out to the edge
function bumperCracks(st, has) {
  const fl = (x, y) => ((st.floor[y] || [])[x] || 0) > 0, stays = (x, y) => fl(x, y) && !has(x, y), J = (x, y, k) => bumperHash(x * 7 + k * 3, y * 11 + k * 5) - 0.5;
  // a corner of the tiles: torn off its place inside the floor, pulled in where the floor has a round corner
  const at = (x, y) => { const n = [[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]], f = n.filter(q => fl(...q)); if (f.length === 4) return n.some(q => stays(...q)) ? [x * T + J(x, y, 1) * 17, y * T + J(x, y, 2) * 17] : [x * T, y * T]; if (f.length === 1) return [x * T + (f[0][0] < x ? -7 : 7), y * T + (f[0][1] < y ? -7 : 7)]; return [x * T, y * T]; };
  // one side of a tile from corner to corner; torn: with teeth
  const side = (x1, y1, x2, y2, torn) => { const a = at(x1, y1), b = at(x2, y2), k = Math.min(x1, x2) * 2 + Math.min(y1, y2) * 91 + (x1 === x2 ? 1 : 0), out = [a]; if (torn) for (const u of x1 + y1 < x2 + y2 ? [0.24, 0.5, 0.77] : [0.77, 0.5, 0.24]) { const w = x1 + y1 < x2 + y2 ? u : 1 - u, e = J(k, 40, Math.round(u * 10)) * 11, g = J(k, 70, Math.round(u * 10)) * 5; out.push([a[0] + (b[0] - a[0]) * w + (x1 === x2 ? e : g), a[1] + (b[1] - a[1]) * w + (x1 === x2 ? g : e)]); } out.push(b); return out; };
  const slab = new Path2D(), main = new Path2D(), twigs = new Path2D(), run = (p, q, on) => q.forEach(([x, y], i) => (i || on ? p.lineTo(x, y) : p.moveTo(x, y)));
  for (let y = 0; y < st.floor.length; y++) for (let x = 0; x < st.floor[y].length; x++) if (has(x, y)) {
    [[x, y, x + 1, y, 0, -1], [x + 1, y, x + 1, y + 1, 1, 0], [x + 1, y + 1, x, y + 1, 0, 1], [x, y + 1, x, y, -1, 0]].forEach(([x1, y1, x2, y2, dx, dy], i) => {
      const torn = stays(x + dx, y + dy), S = side(x1, y1, x2, y2, torn); run(slab, S, i > 0); if (!torn) return; run(main, S);
      const h = bumperHash(x * 5 + i, y * 9 + i); if (h < 0.22) return; let [X, Y] = S[1 + Math.floor(h * 2.99)], a = Math.atan2(-dy, -dx) + (h - 0.6) * 1.9; twigs.moveTo(X, Y);
      for (let n = 0; n < 3; n++) { const l = 6 + bumperHash(x + n * 13, y + i) * 9; a += (bumperHash(x + n, y * 3 + i) - 0.5) * 1.5; X += Math.cos(a) * l; Y += Math.sin(a) * l; if (!fl(Math.floor(X / T), Math.floor(Y / T))) break; twigs.lineTo(X, Y); if (n === 0 && h > 0.55) { twigs.lineTo(X + Math.cos(a + 0.9) * 9, Y + Math.sin(a + 0.9) * 9); twigs.moveTo(X, Y); } }
    }); slab.closePath();
  }
  return { slab, main, twigs };
}
function bumperDrawWorld() {
  const st = G.mst; if (!st.cars) return; const v = st.vis, t = G.clock, P = bumperP(), items = [], put = (y, f) => items.push([y, f]);
  // flat things
  for (const m of v.marks) { ctx.strokeStyle = `rgba(30,18,40,${0.34 * (1 - m.t / 2.4)})`; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m.x1, m.y1); ctx.lineTo(m.x2, m.y2); ctx.stroke(); }
  for (const q of st.pads) if (bumperFloorAt(q.x, q.y)) { ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.dx, 1); blitSprite(BKIT.thing('pad'), 0, 0); for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14) * (q.t < 0.4 ? 1 : 0.85); ctx.fillStyle = q.t < 0.4 ? '#fff8e6' : '#dcb866'; const x = -24 + u * 44; ctx.beginPath(); ctx.moveTo(x - 5, -9); ctx.lineTo(x + 6, 0); ctx.lineTo(x - 5, 9); ctx.lineTo(x - 1, 0); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore(); }
  bumperDrawFires(st, false);
  for (const b of st.balls) if (b.state === 'warn' && b.k === 0 && b.t > 0) { const d = b.side ? -1 : 1, x0 = b.side ? st.box.x1 : st.box.x0, u = b.t / P.ballWarn; ctx.save(); ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 14); ctx.fillStyle = P.parade > 1 ? '#3f6794' : '#a8462a'; for (let i = 0; i < 9 * Math.min(1, u * 1.7); i++) { const x = x0 + d * (26 + i * 46 + (t * 60) % 46); if (!bumperFloorAt(x, b.y)) continue; ctx.beginPath(); ctx.moveTo(x - d * 9, b.y - 13); ctx.lineTo(x + d * 10, b.y); ctx.lineTo(x - d * 9, b.y + 13); ctx.lineTo(x - d * 3, b.y); ctx.fill(); } ctx.restore(); }
  // standing things, back to front
  for (const q of st.props) put(q.y, () => bumperDrawProp(q)); for (const q of st.ramps) if (bumperFloorAt(q.x, q.y)) put(q.y - 60, () => { ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.dx, 1); blitSprite(BKIT.thing('ramp'), 0, 0); ctx.restore(); });
  for (const c of st.cars) put(c.y + (c.state === 'air' ? 30 : 0), () => bumperDrawCar(c));
  for (const b of st.balls) put(b.y, () => bumperDrawBall(st, b)); if (P.balls) for (const s of [0, 1]) for (const y of st.lanes) { const x = s ? st.box.x1 + 74 : st.box.x0 - 74, w = st.balls.find(b => b.side === s && b.y === y && b.state === 'warn'); if (P.parade > 1) continue; put(y, () => { const kick = v.kick.find(q => q.s === s && q.y === y), d = kick ? (0.4 - kick.t) * 26 : 0; ctx.save(); ctx.translate(x, y + Math.sin(t * 1.3 + y) * 1.6); ctx.scale(s ? -1 : 1, 1); ctx.translate(-d, 0); blitSprite(BKIT.thing('cannon'), 0, 0); if (w) bumperStar(-26, -24 + Math.sin(t * 40), 8 + 3 * Math.sin(t * 30), Math.floor(t * 22) & 1 ? '#fff0be' : '#f0a83e'); ctx.restore(); if (w) Lumen.lamp(x, y - 20, 80, '#ffb040', 0.8); }); }
  if (st.arm) { const A = st.arm; for (const s of [0, Math.PI]) { const ax = Math.cos(A.a + s), ay = Math.sin(A.a + s), hit = A.hit < 0.3 && Math.abs(A.hitS - s) < 0.1 ? Math.sin(A.hit * 50) * (0.3 - A.hit) * 22 : 0, L = P.armR - 8 + hit; put(A.y + ay * L * 0.6, () => { ctx.save(); ctx.translate(A.x, A.y); ctx.strokeStyle = 'rgba(20,10,40,0.35)'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax * 20 - 5, ay * 20 + 6); ctx.lineTo(ax * L - 5, ay * L + 6); ctx.stroke(); ctx.fillStyle = 'rgba(20,10,40,0.35)'; circle(ax * L - 5, ay * L + 6, 20); ctx.fill(); ctx.translate(0, -20); ctx.strokeStyle = CPEN.INK; ctx.lineWidth = 11.6; ctx.beginPath(); ctx.moveTo(ax * 6, ay * 6); ctx.lineTo(ax * (L - 16), ay * (L - 16)); ctx.stroke(); ctx.strokeStyle = '#dccba4'; ctx.lineWidth = 8.4; ctx.stroke(); ctx.lineCap = 'butt'; ctx.strokeStyle = '#3f7068'; ctx.setLineDash([10, 12]); ctx.stroke(); ctx.setLineDash([]); ctx.translate(ax * L, ay * L); ctx.rotate(Math.atan2(ay, ax) + (A.w > 0 ? 0.5 : -0.5)); ctx.scale(1, A.w > 0 ? 1 : -1); blitSprite(BKIT.thing('glove'), 0, 0); ctx.restore(); }); } put(A.y + 26, () => { ctx.save(); ctx.translate(A.x, A.y - 52); ctx.rotate(Math.sin(A.a) * 0.12); blitSprite(BKIT.thing('jester'), 0, 0); ctx.restore(); Lumen.lamp(A.x, A.y - 60, 160, '#ffcf7a', 0.5); }); }
  if (st.prize) { const q = st.prize; put(q.y, () => { const last = q.land > P.prizeStay - 2 && Math.floor(t * 9) & 1, sw = q.z > 0 ? Math.sin(t * 3) * 7 : 0; ctx.fillStyle = 'rgba(20,12,40,0.3)'; ctx.beginPath(); ctx.ellipse(q.x, q.y + 6, 19, 9, 0, 0, 6.3); ctx.fill(); if (q.z <= 0) { ctx.strokeStyle = BUMPER_PRIZES[q.kind].col; ctx.lineWidth = 3; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 6); ctx.beginPath(); ctx.ellipse(q.x, q.y + 4, 27 + Math.sin(t * 6) * 2, 14, 0, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; } if (last) return; ctx.save(); ctx.translate(q.x + sw, q.y - q.z); ctx.rotate(sw * 0.012); if (q.z > 0) blitSprite(BKIT.thing('chute'), 0, -30); blitSprite(BKIT.thing('prize', BUMPER_KINDS.indexOf(q.kind)), 0, q.z > 0 ? 0 : -Math.abs(Math.sin(t * 3.4)) * 4); ctx.restore(); }); }
  for (const c of st.cars) if (c.lostFlag) { const L = c.lostFlag, k = L.t / 1.2; put(L.y + 40, () => { ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(L.x + 10 + k * 50, L.y - 40 - k * 70 + Math.sin(k * 12) * 6); ctx.rotate(Math.sin(k * 9) * 0.8); bumperFlagShape(0, 0, 1.4, bumperFlagCol(c.id, L.gold), t, 0); ctx.restore(); }); }
  items.sort((a, b) => a[0] - b[0]); for (const [, f] of items) f();
  if (st.place === 'dragon') { bumperDragon(st); bumperDrawFires(st, true); }
  for (const b of v.balloons) { const k = b.t / 2; ctx.globalAlpha = 1 - k; blitSprite(BKIT.thing('balloon', b.id * 3), b.x + b.sway * 40 * k + Math.sin(k * 9) * 5, b.y - 190 * k); blitSprite(BKIT.thing('balloon', b.id * 3 + 1), b.x - 15 + b.sway * 60 * k, b.y + 18 - 170 * k); ctx.globalAlpha = 1; }
}
const BUMPER_KINDS = ['king', 'rocket', 'duck'];
function bumperDrawBall(st, b) {
  const P = bumperP(), t = G.clock; if (b.state === 'warn') { if (P.parade > 1 && b.t > -0.6) { const d = b.side ? -1 : 1, x = b.x - d * (14 + b.k * 20), hop = Math.abs(Math.sin(t * 11 + b.k)) * 4; ctx.save(); ctx.translate(x, b.y + (b.k & 1 ? 9 : -9) - hop); ctx.scale(d, 1); blitSprite(BKIT.thing('goose', 0), 0, 0); ctx.restore(); } return; }
  const k = b.state === 'sink' ? Math.min(1, b.t / 0.6) : 0; ctx.save(); ctx.globalAlpha = 1 - k; if (!k) { ctx.fillStyle = 'rgba(22,14,20,0.34)'; ctx.beginPath(); ctx.ellipse(b.x - 3, b.y + 5, b.r * (1.1 - b.z / 90), b.r * 0.8 * (1 - b.z / 90), 0, 0, 6.3); ctx.fill(); }
  ctx.translate(b.x, b.y - b.z - 6 + k * 14); if (P.parade > 1) { const a = b.hit > 0 ? t * 16 : Math.atan2(b.vy, Math.abs(b.vx)) * (b.vx < 0 ? -1 : 1); ctx.scale(b.vx < 0 ? -1 : 1, 1); ctx.rotate(a + Math.sin(t * 9 + b.k) * 0.06); blitSprite(BKIT.thing('goose', 1), 0, 0); ctx.restore(); return; }
  // a ball of rubber with a painted band that shows how it rolls
  const r = b.r + 2, z = r / 17; ctx.scale(z, z); blitSprite(BKIT.thing('ball'), 0, 0); ctx.save(); circle(0, 0, 16.2); ctx.clip(); const u = ((b.spin / 3.1416) % 1 + 1) % 1; for (const q of [u, u - 1]) { const x = q * 34, w = 4.6 * Math.sqrt(Math.max(0.05, 1 - (x / 18) ** 2)); ctx.fillStyle = 'rgba(168,70,42,0.9)'; ctx.strokeStyle = CPEN.INK; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(x, 0, w, 19, 0, 0, 6.3); ctx.fill(); ctx.stroke(); } ctx.restore(); ctx.restore();
}
function bumperDrawTop() {
  const st = G.mst, m = G.match, v = st.vis, t = G.clock; if (!st.cars) return;
  // weather
  const V = Cam.view(), kind = st.place; if (kind === 'ice' || kind === 'dragon' || kind === 'garden') { const n = 46; for (let i = 0; i < n; i++) { const h = hash(i, 7), up = kind === 'dragon', sp = 26 + h % 34, x = V.x + (((h >>> 6) % 1000) / 1000 * V.w + Math.sin(t * 0.8 + i) * 22 + (up ? 0 : t * -14)) % V.w, y0 = (((h >>> 16) % 1000) / 1000 * V.h + t * sp) % V.h, y = V.y + (up ? V.h - y0 : y0), X = x < V.x ? x + V.w : x; if (kind === 'ice') { ctx.fillStyle = 'rgba(255,255,255,0.85)'; circle(X, y, 1.4 + (h % 3) * 0.7); ctx.fill(); } else if (up) { ctx.fillStyle = i & 1 ? 'rgba(255,170,60,0.85)' : 'rgba(255,90,40,0.8)'; circle(X, y, 1 + (h % 3) * 0.5); ctx.fill(); } else if (i < 12) { ctx.save(); ctx.translate(X, y); ctx.rotate(t * 1.4 + i); ctx.fillStyle = i & 1 ? 'rgba(201,120,112,0.9)' : 'rgba(240,226,206,0.9)'; ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 2.4, 0, 0, 6.3); ctx.fill(); ctx.restore(); } } }
  // the nearest row of the crowd
  [1, 5, 2, 3, 7, 6, 4, 0, 8, 5, 1, 3, 2, 7].forEach((k, i) => { const x = 200 + i * 80, y = 842 + (i % 3) * 5; if (Cam.see(x, y - 40, 80)) bumperFan(x, y, k, i < 7 ? 0 : 1, i + 40, 1.4); });
  bumperDrawCele(st);
  for (const c of st.cars) {
    if (c.honkT > 0) { const k = 1 - c.honkT / 0.5; ctx.globalAlpha = 1 - k; bigText('honk!', c.x, c.y - 66 - 16 * k, 14, '#ffffff'); ctx.globalAlpha = 1; }
    if (c.popT < 1 && !(G.match && G.match.phase !== 'live') && !G.particles.some(q => q.kind === 'word' && Math.hypot(q.x - c.x, q.y - c.y + 80) < 110)) { const k = c.popT; ctx.globalAlpha = 1 - k * k; bigText(c.pop, c.x, c.y - 74 - 34 * k, 20, c.popCol || '#fff', 1 + 0.35 * Math.max(0, 1 - k * 6)); ctx.globalAlpha = 1; }
  }
  if (m && (m.phase === 'ready' || m.phase === 'count') || G.introT > 0) for (const c of st.cars) HUD.point(c.x, c.y - 72, { col: PCOL[c.id], id: c.id });
  if (m && m.phase === 'live' && m.roundT < 9 && m.round <= 2) for (const c of st.cars) if (!st.stat.boosts[c.id] && bumperSolid(c) && c.cd <= 0 && m.roundT > 1) HUD.prompt(c.id, 'act', 'Boost!', { at: [c.x, c.y - 66] });
}
function bumperDrawCele(st) {
  const ce = st.cele; if (!ce || ce.t < 0.2 || !st.cars) return; const w = st.cars[ce.id]; if (!bumperSolid(w)) return; const a = clamp((ce.t - 0.2) / 0.2, 0, 1), y = w.y - w.z - 70 - Math.abs(Math.sin(ce.t * 6)) * 5;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(w.x, y); ctx.scale(1.25, 1.25); blitSprite(BKIT.thing('crown'), 0, 8); ctx.restore(); for (let i = 0; i < 5; i++) { const q = ce.t * 3 + i * 1.257; bumperStar(w.x + Math.cos(q) * 36, y + 6 + Math.sin(q) * 11, 5.4, i & 1 ? '#f7efdc' : '#e8c062'); }
}
function bumperHud() {
  const st = G.mst, m = G.match; if (!st.cars) return;
  const big = hudBig() ? 1.4 : 1, tw = BUMPER_TWISTS[st.twist], t = G.clock;
  // the flags left: under the score, each on its own side
  for (const c of st.cars) {
    const L = c.id === 0, n = c.flags + (c.lostFlag ? 1 : 0), w = 54 * big, x = L ? 16 : W - 16 - w - n * 21 * big, y = H - 50 * big, lost = c.lostFlag ? c.lostFlag.t / 1.2 : 1;
    ctx.fillStyle = 'rgba(20,22,28,0.72)'; rr(x, y, w + n * 21 * big, 36 * big, 14 * big); ctx.fill(); ctx.strokeStyle = c.gold > 0 ? BUMPER_GOLD : Brush.a(PCOL[c.id], 0.8); ctx.lineWidth = 2; ctx.stroke(); text(NAMES[c.id], x + 27 * big, y + 18.5 * big, 15 * big, PCOL[c.id], 'center');
    for (let i = 0; i < n; i++) { const gone = i === c.flags, fx = x + w + i * 21 * big, k = gone ? 1 - lost : 1; if (k <= 0) continue; ctx.save(); ctx.globalAlpha = k; ctx.translate(fx, y + 8 * big + (gone ? lost * 18 : 0)); ctx.scale(big, big); ctx.strokeStyle = '#c9a06c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 21); ctx.stroke(); bumperFlagShape(0, 0, 0.94, bumperFlagCol(c.id, gone ? c.lostFlag.gold : i < c.gold), t, i); ctx.restore(); }
  }
  if (st.alert && m.phase === 'live') { const a = Math.min(1, st.alert.t * 6, (2.2 - st.alert.t) * 4), y = H - 78 * big; ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.font = `700 ${16 * big}px "Atkinson Hyperlegible", system-ui, sans-serif`; const w = ctx.measureText(st.alert.text).width + 44; ctx.fillStyle = 'rgba(20,22,28,0.8)'; rr(W / 2 - w / 2, y, w, 32 * big, 16 * big); ctx.fill(); text(st.alert.text, W / 2, y + 16.5 * big, 16 * big, '#ffd873', 'center', 'body'); ctx.restore(); }
}

/* ---------- effects ---------- */
function bumperVisNew() { return { marks: [], balloons: [], kick: [], cheer: 0, cheerSide: -1, drake: { x: 720, tx: 720, open: 0, back: 0 } }; }
function bumperVisTick(st, dt) {
  if (G.match && (G.match.phase === 'end' || G.match.phase === 'over')) G.particles = G.particles.filter(q => q.kind !== 'word');   // (the card with the result says it all)
  const v = st.vis; if (!v) return; const age = (l, T1) => { for (const e of l) e.t += dt; return l.filter(e => e.t < T1); };
  v.marks = age(v.marks, 2.4); v.balloons = age(v.balloons, 2); v.kick = age(v.kick, 0.4); v.cheer = Math.max(0, v.cheer - dt); if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; } if (st.arm) st.arm.hit += dt; for (const b of st.balls || []) if (b.hit > 0) b.hit -= dt;
  if (!st.cars) return; const D = v.drake, f = (st.fires || []).find(q => q.state === 'warn'), lead = f || st.cars[Math.floor(st.t / 4) % 2], P = bumperP(); D.tx = lead.x; D.x += (clamp(720 + (lead.x - 720) * 0.75, 480, 960) - D.x) * Math.min(1, dt * (f ? 3 : 1.2)); const u = f ? f.t / P.fireWarn : 0; D.back += ((f && u < 0.5 ? 1 : 0) - D.back) * Math.min(1, dt * 7); D.open += ((f && u > 0.45 ? 1 : 0) - D.open) * Math.min(1, dt * 11); if (f && u > 0.55 && !f.spat) { f.spat = true; Sfx.play('bumperSpit'); }
  for (const c of st.cars) {
    if (bumperSolid(c) && bumperFloorAt(c.x, c.y)) {
      const slide = Math.abs(c.lat || 0) > 95 || Math.abs(c.spin) > 3 || (c.dizzy > 0 && Math.hypot(c.vx, c.vy) > 60); c.markT -= dt;
      if (slide && c.markT <= 0) { c.markT = 0.025; const bx = c.x - Math.cos(c.a) * 9, by = c.y - Math.sin(c.a) * 9, sx = -Math.sin(c.a) * 12, sy = Math.cos(c.a) * 12, w = [[bx + sx, by + sy], [bx - sx, by - sy]]; if (c.mk) for (let k = 0; k < 2; k++) v.marks.push({ x1: c.mk[k][0], y1: c.mk[k][1], x2: w[k][0], y2: w[k][1], t: 0 }); c.mk = w; if (bumperVR() < 0.3) FX.dust(bx, by + 6, 0, 1); } else if (!slide) c.mk = null;
    } else c.mk = null;
    if (c.state === 'teeter') { c.dripT -= dt; if (c.dripT <= 0) { c.dripT = 0.09; FX.dust(c.x + (bumperVR() - 0.5) * 30, c.y + 10, 0, 1, BUMP.face[st.place][0]); } }
    if (c.rocket > 0 && bumperVR() < dt * 40) FX.smoke(c.x - Math.cos(c.a) * 24, c.y - Math.sin(c.a) * 24 - 6, 1, 'rgba(255,220,180,0.6)', 6);
  }
  if (v.marks.length > 240) v.marks.splice(0, v.marks.length - 240);
}
const bumperWet = st => (st.place === 'dragon' ? '#f0a83e' : st.place === 'ice' ? '#dcebea' : '#b9d8d6');
function bumperFxBoost(c, hx, hy, sup) { FX.sparks(c.x - hx * 22, c.y - hy * 22 - 6, sup ? 12 : 6, sup ? '#ffd23f' : '#ffb27a', Math.atan2(-hy, -hx), 0.6, 260); FX.smoke(c.x - hx * 18, c.y - hy * 18, sup ? 5 : 3); if (sup) { FX.ring(c.x, c.y - 6, 52, '#ffd873', 6, 0.35); Cam.punch(0.03); } }
// one comic word at a time
function bumperWord(str, x, y, col, size) { const v = G.mst.vis; if (G.clock - (v.wordT || -9) < 0.45 && G.clock >= v.wordT) return; v.wordT = G.clock; for (const c of G.mst.cars) if (Math.hypot(c.x - x, c.y - 60 - y) < 120) c.popT = 9; FX.word(str, x, y, col, size); }   // (one word at a time in one place)
function bumperFxBump(px, py, nx, ny, closing, big) {
  if (closing < 90) return; const st = G.mst; if (big) { FX.hit(px, py - 8, { k: clamp(closing / 520, 0.7, 1.5), col: '#ffe9b0', dir: Math.atan2(ny, nx) }); bumperWord(['BONK!', 'WHAM!', 'BOOF!', 'CRUNCH!'][Math.floor(bumperVR() * 4)], px, py - 46, '#ffffff', 24); st.vis.cheer = Math.max(st.vis.cheer, 0.7); st.vis.cheerSide = -1; }
  else { FX.sparks(px, py - 8, 5, '#fff6c8', Math.atan2(ny, nx) + 1.57, 0.6, 180); FX.sparks(px, py - 8, 5, '#fff6c8', Math.atan2(ny, nx) - 1.57, 0.6, 180); }
}
function bumperFxSnowman(q, c) { FX.shards(q.x, q.y - 24, 22, ['#f1f3ee', '#dbe6e6', '#a9c3cb', '#c8743a'], 300); FX.smoke(q.x, q.y - 16, 9, 'rgba(255,255,255,0.9)', 14); FX.word('POOF!', q.x, q.y - 60, '#ffffff', 20); Cam.punch(0.025); void c; }
function bumperFxProp(q, x, y, v) { const st = G.mst; if (q.kind === 'post') { FX.ring(q.x, q.y - 16, 46, '#ffd873', 6, 0.3); FX.glint(x, y - 14); FX.sparks(x, y - 12, 7, '#ffd23f', Math.atan2(y - q.y, x - q.x), 0.7, 240); } else if (q.kind === 'well') { FX.splash(q.x, q.y - 50, 0.6 + v / 500); } else if (q.kind === 'statue') FX.leaves(q.x, q.y - 50, 10); else if (q.kind === 'gem') { FX.glint(q.x + 8, q.y - 56, '#ffe6cc', 12); FX.dust(x, y, 0, 4); } else FX.dust(x, y, 0, 5); if (v > 260) Cam.punch(0.02); void st; }
function bumperFxJump(c, q) { FX.dust(c.x - q.dx * 14, c.y + 8, -q.dx, 9); FX.word('Whee!', c.x, c.y - 50, '#ffffff', 17); G.mst.vis.cheer = 1; G.mst.vis.cheerSide = c.id; }
function bumperFxStomp(c) { FX.dust(c.x - 16, c.y + 10, -1, 8); FX.dust(c.x + 16, c.y + 10, 1, 8); FX.ring(c.x, c.y, 92, '#fff3c8', 7, 0.36); Cam.kick(0, 8); fxShake(0.12); }
function bumperFxShot(b) { const st = G.mst, d = b.side ? -1 : 1; if (bumperP().parade > 1) return; const x = b.x + d * 38, y = b.y - 12; FX.flash(x, y, 40, '#fff0c0', 0.12); FX.smoke(x, y, 12, 'rgba(245,240,235,0.85)', 14); FX.sparks(x, y, 9, '#ffb040', b.side ? Math.PI : 0, 0.4, 320); Lumen.flash('#ffe2a8', 0.12); Cam.kick(-d * 5, 0); st.vis.kick.push({ s: b.side, y: b.y, t: 0 }); }
function bumperFxBall(x, y, dv, pen) { if (pen) { bumperWord('Honk!', x, y - 34, '#ffffff', 16); FX.sparks(x, y - 8, 5, '#dff2ff'); return; } FX.hit(x, y - 8, { k: clamp(dv / 420, 0.4, 1.2) }); if (dv > 200) bumperWord('BOING!', x, y - 40, '#ffd23f', 21); }
function bumperFxSwat(x, y, nx, ny) { FX.hit(x + nx * 18, y + ny * 18 - 12, { k: 1.1, col: '#ffd0c0', dir: Math.atan2(ny, nx) }); bumperWord('POW!', x, y - 50, '#ff6a5a', 26); G.mst.vis.cheer = 1; G.mst.vis.cheerSide = -1; }
function bumperFxFire(f) { FX.boom(f.x, f.y - 6, 0.8); FX.splash(f.x, f.y, 1.4, '#ffb14a'); FX.shards(f.x, f.y, 14, ['#5a4b4e', '#33262a', '#f0a83e'], 320); }
function bumperFxPlop(x, y, s) { const st = G.mst; FX.splash(x, y, s, bumperWet(st)); FX.ring(x, y, 40 * s + 20, bumperWet(st), 4, 0.5); }
function bumperFxSplash(st, c, live) {
  const w = bumperWet(st); FX.splash(c.x, c.y, 2, w); FX.ring(c.x, c.y, 60, w, 7, 0.5); FX.ring(c.x, c.y, 96, w, 4, 0.8); if (st.place === 'dragon') { FX.smoke(c.x, c.y - 10, 12, 'rgba(90,70,80,0.7)', 15); Lumen.flash('#ffb060', 0.16); } else FX.bubbles(c.x, c.y, 8);
  if (!live) return; FX.word(st.place === 'dragon' ? 'HOT HOT HOT!' : 'SPLASH!', c.x, c.y - 44, st.place === 'dragon' ? '#ffd23f' : '#dff6ff', 28); st.vis.cheer = 1.4; st.vis.cheerSide = 1 - c.id; Sfx.play('bumperCheer'); fxShake(0.14); Cam.punch(0.05);
}
function bumperFxCrumble(st, tiles) { for (let i = 0; i < tiles.length; i++) { const [tx, ty] = tiles[i], x = tx * T + 15, y = ty * T + 15, F = BUMP.face[st.place]; if (i % 2 === 0) FX.shards(x, y, 2, [F[0], F[1], F[2]], 180); if (i % 3 === 0) FX.dust(x, y, 0, 2); if (i % 6 === 0) FX.splash(x, y + 10, 0.5, bumperWet(st)); } Sfx.play('bumperPlop'); fxShake(0.2); }
function bumperFxPrize(q, c) { FX.ring(q.x, q.y - 8, 60, BUMPER_PRIZES[q.kind].col, 7, 0.4); FX.shards(q.x, q.y - 10, 10, ['#9a6d46', '#6b4632', '#d8b05a'], 260); FX.glint(q.x, q.y - 14, '#fff6c8', 14); Cam.punch(0.03); void c; }
function bumperFxWin(st, w, l) { G.slow = 0.35; st.slowT = 0.22; st.vis.cheer = 4; st.vis.cheerSide = w.id; if (bumperSolid(w)) FX.ring(w.x, w.y, 70, '#ffd873', 6, 0.5); void l; }
