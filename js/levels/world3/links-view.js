/* Pip & Bo - World 3 Fairway Fun: how the golf courses look: the land painter, golfer, ball, flag, cart, dotted line and
   HUD. Each course brings its own backdrop, materials and props (js/levels/world3/<level>.js); see links.js for the rules.

   The land is a cut through the hill with a strip of its top showing behind the ball (the "lip"), so greens and bunkers
   read as places, not lines. It is painted once in pieces of LK_CH px and kept.
   A material (C.mats[name]): { lite, mid, dark } the body from top to bottom, seam: colour of its layers, blocks: 0..1 how
   blocky, soil: colour under the turf or null, turf: { lite, mid, dark, green, greenLite, sand, sandLite, edge }, lip: px of top seen,
   paint(c, L, x0, y0, S)  extra painting inside the body, over(c, L, ...) after the turf. */
'use strict';

const LK_CH = 480, LKV = { map: new Map(), n: 0, scale: 0, lv: null };
const lkHash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const lkNoise = (x, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = lkHash(i, s), b = lkHash(i + 1, s); return a + (b - a) * u; };
// the top line of a land between two x's, moved down by d
function lkLine(c, L, a, b, d, go = 'lineTo') { a = Math.max(a, L.x0); b = Math.min(b, L.x1); for (let x = a; ; x += 10) { const X = Math.min(x, b); c[go](X, L.f(X) + (typeof d === 'function' ? d(X) : d)); go = 'lineTo'; if (X >= b) break; } }
function lkBody(c, L) {
  const S = L.x1 - L.x0; c.beginPath(); lkLine(c, L, L.x0, L.x1, 0, 'moveTo'); const bot = x => (L.un ? L.un(x) : L.bot), y1 = L.f(L.x1), b1 = bot(L.x1), y0 = L.f(L.x0), b0 = bot(L.x0), r = L.rough === undefined ? 7 : L.rough;
  for (let y = y1 + 14; y < b1; y += 16) c.lineTo(L.x1 + (lkNoise(y / 26, L.id + 3) - 0.75) * r * 2, y);
  if (L.un) for (let x = L.x1; x > L.x0; x -= 14) c.lineTo(x, L.un(x) + (lkNoise(x / 22, L.id + 5) - 0.4) * r * 2.4); else { c.lineTo(L.x1, b1); c.lineTo(L.x0, b0); }
  for (let y = b0; y > y0 + 14; y -= 16) c.lineTo(L.x0 - (lkNoise(y / 26, L.id + 9) - 0.75) * r * 2, y); c.closePath(); return S;
}
const lkLip = (L, M, x) => { const s = Math.abs(L.f(x + 6) - L.f(x - 6)) / 12, e = Math.min(x - L.x0, L.x1 - x); return (M.lip === undefined ? 15 : M.lip) * clamp(1.25 - s * 1.1, 0, 1) * clamp(e / 26 + 0.15, 0, 1); };
function lkPaintLand(c, C, L, x0, y0, S) {
  const M = C.mats[L.mat], B = Brush, F = M.turf, a = Math.max(L.x0, x0 - 30), b = Math.min(L.x1, x0 + S + 30); if (b <= a) return; let top = 1e9, low = -1e9; for (let x = a; x <= b; x += 20) { const y = L.f(x); top = Math.min(top, y); low = Math.max(low, y); } if (top - 60 > y0 + S || (L.un ? L.un((a + b) / 2) + 80 : L.bot) < y0 && low < y0) { let q = -1e9; if (L.un) for (let x = a; x <= b; x += 30) q = Math.max(q, L.un(x)); if (top - 60 > y0 + S || q + 40 < y0) return; }
  c.save(); lkBody(c, L); c.save(); c.clip();
  let t0 = 1e9; for (let x = L.x0; x <= L.x1; x += 40) t0 = Math.min(t0, L.f(x)); const t1 = L.un ? L.botY || (L.botY = Math.max(...L.top.map(p => L.un(p[0])))) : Math.min(L.bot, t0 + 900);
  const g = c.createLinearGradient(0, t0, 0, t1); g.addColorStop(0, M.lite); g.addColorStop(0.4, M.mid); g.addColorStop(1, M.dark); c.fillStyle = g; c.fillRect(x0 - 2, y0 - 2, S + 4, S + 4);
  // blocks of stone: a lit face, a shaded foot
  if (M.blocks) { const gw = M.bw || 74, gh = M.bh || 40; for (let j = Math.floor(y0 / gh) - 1; j <= (y0 + S) / gh; j++) for (let i = Math.floor(x0 / gw) - 1; i <= (x0 + S) / gw; i++) {
    const h = lkHash(i + L.id * 7, j), u = lkHash(i * 3, j * 5 + L.id), v = lkHash(i * 7 + 1, j * 11), x = (i + (j & 1) * 0.5 + (u - 0.5) * 0.4) * gw, y = (j + (v - 0.5) * 0.35) * gh, w = gw * (0.7 + 0.55 * h), q = gh * (0.72 + 0.4 * u);
    c.fillStyle = h < 0.5 ? B.a(M.lite, 0.34 * M.blocks * (0.4 + v)) : B.a(M.dark, 0.3 * M.blocks * (0.4 + v)); c.beginPath(); c.moveTo(x + 6 * u, y + 5); c.quadraticCurveTo(x + w * 0.5, y - 5 * v, x + w - 5, y + 4); c.lineTo(x + w, y + q * 0.7); c.quadraticCurveTo(x + w * 0.6, y + q + 5, x + 4, y + q - 3); c.closePath(); c.fill();
    c.strokeStyle = B.a(M.dark, 0.34 * M.blocks); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 2, y + q * 0.6); c.lineTo(x + 4, y + q - 3); c.quadraticCurveTo(x + w * 0.6, y + q + 5, x + w, y + q * 0.7); c.stroke(); c.strokeStyle = 'rgba(255,248,226,' + 0.3 * M.blocks + ')'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x + 8 * u + 3, y + 5.6); c.quadraticCurveTo(x + w * 0.5, y - 5 * v + 1.4, x + w - 9, y + 4.6); c.stroke();
  } }
  // layers, lying level
  if (M.seam) { c.lineCap = 'round'; for (let k = Math.floor((y0 - 40) / 46); k * 46 < y0 + S + 40; k++) { const h = lkHash(k, 77 + L.id), yy = k * 46 + h * 20; c.strokeStyle = h < 0.5 ? B.a(M.seam, 0.2 + 0.16 * h) : 'rgba(255,246,220,' + (0.1 + 0.12 * h) + ')'; c.lineWidth = 2 + h * 7; c.beginPath(); for (let x = x0 - 20; x <= x0 + S + 20; x += 20) c.lineTo(x, yy + (lkNoise(x / 120, k) - 0.5) * 26); c.stroke(); } }
  if (M.paint) M.paint(c, L, x0, y0, S);
  // darker the deeper it goes, and at its two ends
  for (const [d, al] of [[60, 0.1], [130, 0.1], [240, 0.12], [380, 0.12]]) { c.fillStyle = B.a(M.deep || M.dark, al); c.beginPath(); lkLine(c, L, a, b, x => d + (lkNoise(x / 60, d) - 0.5) * 34, 'moveTo'); c.lineTo(b, y0 + S + 40 + 1e4); c.lineTo(a, y0 + S + 40 + 1e4); c.closePath(); c.fill(); }
  if (L.x1 < x0 + S + 40) { const q = c.createLinearGradient(L.x1 - 44, 0, L.x1, 0); q.addColorStop(0, 'rgba(255,240,206,0)'); q.addColorStop(1, 'rgba(255,240,206,' + (M.edge === undefined ? 0.4 : M.edge) + ')'); c.fillStyle = q; c.fillRect(L.x1 - 44, y0, 50, S); } if (L.x0 > x0 - 40) { const q = c.createLinearGradient(L.x0, 0, L.x0 + 70, 0); q.addColorStop(0, B.a(M.deep || M.dark, 0.5)); q.addColorStop(1, B.a(M.deep || M.dark, 0)); c.fillStyle = q; c.fillRect(L.x0 - 8, y0, 80, S); }
  // earth under the turf
  if (M.soil && F) { c.fillStyle = M.soil; c.beginPath(); lkLine(c, L, a, b, 0, 'moveTo'); for (let x = Math.ceil(b / 9) * 9; x >= a - 9; x -= 9) c.lineTo(x, L.f(x) + 25 + 11 * lkNoise(x / 17, 4) + 6 * lkNoise(x / 5, 8)); c.closePath(); c.fill(); for (let x = Math.ceil(a / 13) * 13; x < b; x += 13) { const h = lkHash(x, 5), y = L.f(x) + 16 + h * 14; c.fillStyle = h < 0.4 ? B.a(M.lite, 0.8) : B.a(M.dark, 0.5); c.beginPath(); c.ellipse(x + h * 9, y, 2 + h * 3.4, 1.6 + h * 2, h, 0, 6.3); c.fill(); } }
  c.restore();
  c.strokeStyle = B.a(M.deep || M.dark, 0.85); c.lineWidth = 2.4; c.lineJoin = 'round'; lkBody(c, L); c.stroke();
  if (F) lkTurf(c, C, L, M, a, b); if (M.over) M.over(c, L, a, b); c.restore();
}
function lkTurf(c, C, L, M, a, b) {
  const F = M.turf, B = Brush, K = { fair: [F.mid, F.lite, F.dark], rough: [F.dark, F.mid, B.dark(F.dark, 0.18)], green: [F.green, F.greenLite, B.dark(F.green, 0.2)], tee: [F.green, F.greenLite, F.dark], sand: [F.sand, F.sandLite, B.dark(F.sand, 0.16)] }, lipAt = x => lkLip(L, M, x);
  const runs = []; let s = a, k = L.kind(a); for (let x = a; x <= b + 5; x += 5) { const q = x >= b ? null : L.kind(x); if (q !== k) { runs.push([s, Math.min(x, b), k]); s = x; k = q; } }
  for (const [p, q, kind] of runs) {
    const P = K[kind]; if (!P) continue; const sand = kind === 'sand', deep = sand ? 24 : kind === 'green' || kind === 'tee' ? 13 : 15;
    // the top of the ground, going away from us
    c.fillStyle = P[1]; c.beginPath(); lkLine(c, L, p, q, 1, 'moveTo'); for (let x = q; x >= p; x -= 8) c.lineTo(x, L.f(x) - lipAt(x)); c.lineTo(p, L.f(p) - lipAt(p)); c.closePath(); c.fill();
    c.save(); c.clip(); // mown stripes, rake lines
    if (!sand) for (let x = Math.floor(p / 52) * 52; x < q; x += 52) { if (Math.floor(x / 52) & 1) continue; const y = L.f(x); c.fillStyle = B.a(P[0], 0.5); c.beginPath(); c.moveTo(x - 8, y + 40); c.lineTo(x + 44, L.f(x + 52) + 40); c.lineTo(x + 60, L.f(x + 52) - 30); c.lineTo(x + 8, y - 30); c.closePath(); c.fill(); } else for (const d of [-4, -8, -12]) { c.strokeStyle = B.a(P[2], 0.55); c.lineWidth = 1.2; c.beginPath(); lkLine(c, L, p, q, x => d + Math.sin(x / 9) * 1.1, 'moveTo'); c.stroke(); }
    c.fillStyle = B.a(P[2], 0.34); c.beginPath(); lkLine(c, L, p, q, x => -lipAt(x) + 3, 'moveTo'); for (let x = q; x >= p; x -= 8) c.lineTo(x, L.f(x) - lipAt(x) - 3); c.closePath(); c.fill(); c.restore();
    // its front edge
    const under = x => deep + (sand ? 4 * Math.sin(x / 23) : 5 * lkNoise(x / 9, 1) + 4 * lkNoise(x / 4, 2)); c.fillStyle = P[2]; c.beginPath(); lkLine(c, L, p, q, 0, 'moveTo'); for (let x = q; x >= p; x -= 4) c.lineTo(x, L.f(x) + under(x)); c.lineTo(p, L.f(p) + under(p)); c.closePath(); c.fill();
    c.fillStyle = P[0]; c.beginPath(); lkLine(c, L, p, q, 0, 'moveTo'); for (let x = q; x >= p; x -= 4) c.lineTo(x, L.f(x) + under(x) * 0.62); c.lineTo(p, L.f(p) + under(p) * 0.6); c.closePath(); c.fill();
    c.strokeStyle = B.lite(P[1], 0.4); c.lineWidth = 1.8; c.beginPath(); lkLine(c, L, p, q, 0.6, 'moveTo'); c.stroke();
    if (sand) { for (let x = Math.ceil(p / 5) * 5; x < q; x += 5) { const h = lkHash(x, 9); c.fillStyle = h < 0.5 ? B.a(P[2], 0.9) : 'rgba(255,255,255,0.7)'; c.fillRect(x, L.f(x) + 3 + h * 16, 1.6, 1.6); } }
    else { // blades: hanging over the front, standing along the back
      c.lineCap = 'round'; const tall = kind === 'rough' ? 1.7 : kind === 'fair' ? 0.8 : 0.35; for (let x = Math.ceil(p / 4) * 4; x < q; x += 4) { const h = lkHash(x, 21), y = L.f(x); if (kind !== 'green' && kind !== 'tee' || h < 0.4) { c.strokeStyle = h < 0.45 ? P[1] : P[0]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + 3); c.quadraticCurveTo(x + (h - 0.5) * 4, y - 2 * tall, x + (h - 0.35) * 8, y - (2 + h * 5) * tall); c.stroke(); }
        const l = lipAt(x); if (l > 5) { c.strokeStyle = h < 0.5 ? P[0] : P[2]; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y - l + 1); c.quadraticCurveTo(x + (h - 0.5) * 4, y - l - 3 * tall, x + (h - 0.4) * 9, y - l - (3 + h * 7) * (0.4 + tall)); c.stroke(); } }
      if (kind === 'rough' && F.flowers) B.flowers(c, p + 6, q - 6, x => L.f(x) - lipAt(x) * 0.6, F.flowers, Math.round(p), 46, 0.9);
    }
  }
}
function lkPiece(C, i, j) {
  const S = LK_CH, k = Quill.on() ? Math.min(Pictures.finest, Math.max(1, canvas.width / W * 1.13)) : Math.min(Pictures.room > 1 ? 4 : 2.4, Math.max(1.2, canvas.width / W * 1.2)), cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(S * k); const c = cv.getContext('2d'), x0 = i * S, y0 = j * S; c.scale(cv.width / S, cv.height / S); c.translate(-x0, -y0); let any = false;
  if (Quill.on()) { LKD.piece(c, C, x0, y0, S); return cv; }   // (drawn by hand: links-drawn.js)
  for (const L of C.lands) if (L.x1 > x0 - 40 && L.x0 < x0 + S + 40) { any = true; lkPaintLand(c, C, L, x0, y0, S); } if (!any) return { none: true };
  for (const h of C.holes) if (h.cup > x0 - 40 && h.cup < x0 + S + 40) { c.fillStyle = 'rgba(20,40,20,0.35)'; c.beginPath(); c.ellipse(h.cup, h.cy - 2, LK.cup + 5, 7.5, 0, 0, 6.3); c.fill(); const g = c.createLinearGradient(0, h.cy - 8, 0, h.cy + 26); g.addColorStop(0, '#1b2b22'); g.addColorStop(1, '#0d1512'); c.fillStyle = g; c.beginPath(); c.ellipse(h.cup, h.cy - 2, LK.cup, 5.6, 0, Math.PI, 0); c.lineTo(h.cup + LK.cup, h.cy + 24); c.quadraticCurveTo(h.cup, h.cy + 30, h.cup - LK.cup, h.cy + 24); c.closePath(); c.fill(); c.strokeStyle = '#f7f3e4'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(h.cup - LK.cup, h.cy + 24); c.lineTo(h.cup - LK.cup, h.cy - 2); c.ellipse(h.cup, h.cy - 2, LK.cup, 5.6, 0, Math.PI, 0); c.lineTo(h.cup + LK.cup, h.cy + 24); c.stroke(); }
  return Pictures.still(cv);
}
// later: only for the next pieces, which nobody sees yet. null: a painter in the background has it (js/painters.js)
function lkGet(C, i, j, later) {
  const id = i * 1000 + j, S = LK_CH, pen = Quill.on(); let p = LKV.map.get(id);
  if (!p) {
    if (pen && !LKD.any(C, i * S, j * S, S)) p = { none: true };
    if (!p && pen && !Quill._whole) { p = Painters.ask(['lk', i, j, canvas.width].join('|'), () => lkPiece(C, i, j), null, later); if (p === true || !p && Quill.later()) return null; }
    if (!p) p = lkPiece(C, i, j); LKV.map.set(id, p); if (LKV.map.size > 30) { let old = null; for (const [q, v] of LKV.map) if (!old || v.used < old[1].used) old = [q, v]; if (old[0] !== id) LKV.map.delete(old[0]); }
  } p.used = ++LKV.n; return p;
}
function lkLands(st) {
  const C = st.C, v = Cam.view(), S = LK_CH; if (LKV.scale !== canvas.width || LKV.lv !== G.level) { LKV.map.clear(); LKV.scale = canvas.width; LKV.lv = G.level; }
  const i0 = Math.floor((v.x - 8) / S), i1 = Math.floor((v.x + v.w + 8) / S), j0 = Math.floor((v.y - 8) / S), j1 = Math.floor((v.y + v.h + 8) / S); ctx.imageSmoothingEnabled = true; let made = 0; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (!LKV.map.has(i * 1000 + j)) made++; const p = lkGet(C, i, j); if (p && !p.none) ctx.drawImage(p, i * S, j * S, S + 0.5, S + 0.5); }
  // while nobody is looking there yet: the next pieces of this hole, one a frame
  if (!made && LKV.map.size < 28) { const H = st.H, y = Math.floor(H.cy / S); for (let x = Math.floor(H.tee / S); x <= Math.floor((H.cup + 200) / S); x++) for (const d of [0, -1, 1]) if (!LKV.map.has(x * 1000 + y + d)) { lkGet(C, x, y + d, true); return; } }
}

/* ---------- props: painted once, set along the course ---------- */
// C.props entries: { x, y, s, key, n, flip, z } with LK_ART[key] = { b: [left, up, right, down], paint(c, n), live(x, y, s, p) }
const LK_ART = {};
function lkProp(p) {
  const A = LK_ART[p.key], s = p.s || 1, b = A.b, sp = A.paint ? artSprite('lk' + p.key + '_' + (p.n || 0), b[0] + b[2], b[1] + b[3], b[0], b[1], c => A.paint(c, p.n || 0), Math.max(1, s) * (A.k || 1.3)) : null;
  ctx.save(); ctx.translate(p.x, p.y); if (A.sway) { const q = Math.sin(G.clock * 1.3 + p.x * 0.013) * A.sway * lkS().windK; ctx.transform(1, 0, q, 1, 0, 0); } ctx.scale(p.flip ? -s : s, s); if (sp) { ctx.imageSmoothingEnabled = true; blitSprite(sp, 0, 0); } if (A.live) A.live(p); ctx.restore();
}
function lkProps(list) { const v = Cam.view(); for (const p of list) { const A = LK_ART[p.key], s = p.s || 1, b = A.b; if (p.x + b[2] * s < v.x || p.x - b[0] * s > v.x + v.w || p.y - b[1] * s > v.y + v.h || p.y + b[3] * s < v.y) continue; lkProp(p); } }

/* ---------- each frame ---------- */
function lkBackdrop(st) { return st.C && st.C.backdrop ? st.C.backdrop(st) : false; }
function lkBack(st) { if (st.C && st.C.back) st.C.back(st); }
function lkDraw(st) {
  const C = st.C; if (!C) return; st.windK = st.windK === undefined ? 1 : st.windK; lkProps(C.props); if (C.behind) C.behind(st); lkLands(st); if (C.mid) C.mid(st);
  for (const h of C.holes) if (Cam.see(h.cup, h.cy - 40, 120)) lkFlag(st, h); lkStars(st); if (st.phase === 'aim' || st.phase === 'swing') lkDots(st);
  for (const h of C.holes) { if (h.i < st.hole - 1) continue; const go = st.phase === 'ride'; if (h.i >= st.hole && !(go && h.i === st.hole) && !(st.phase === 'end' && !C.holes[h.i + 1]) && C.holes[h.i + 1] && Cam.see(lkParked(h), h.cy, 90)) { const x = lkParked(h), y = C.topAt(x, h.cy - 60); lkCart(st, x, y, Math.atan2(C.topAt(x + 20, h.cy - 60) - C.topAt(x - 20, h.cy - 60), 40), 1, 0, false); } if (h.i === st.hole && h.i > 0 && Cam.see(h.tee - 96, h.ty, 90)) lkCart(st, h.tee - 96, C.topAt(h.tee - 96, h.ty - 60), 0, 1, 0, false); }
  if (st.phase === 'ride' && st.cart) lkCart(st, st.cart.x, st.cart.y, st.cart.a, 1, st.cart.wheel); else { lkGolfer(st); lkBallDraw(st); }
}
function lkTop(st) { if (!st.C) return; lkProps(st.C.props2); if (st.C.front) st.C.front(st); }
function lkFlag(st, h) {
  const x = h.cup + 3, y = h.cy - 3, t = G.clock, now = h === st.H, H = 92, done = h.i < st.hole || now && (st.phase === 'sunk' || st.phase === 'ride' || st.phase === 'end'), wave = 0.6 + 0.6 * (st.windK || 1);
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = 'rgba(30,40,40,0.25)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-34, 7); ctx.stroke(); ctx.lineCap = 'round'; ctx.strokeStyle = '#8c8f9c'; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -H); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-0.4, 2); ctx.lineTo(-0.4, -H); ctx.stroke(); ctx.fillStyle = LK_GOLD; circle(0, -H - 2, 4); ctx.fill();
  const col = done ? '#3fbf6a' : '#f0483a', L = 48; ctx.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(1 + u * L, -H + 3 + u * 11 + Math.sin(t * 6 * wave - u * 5) * 4.4 * u); } for (let i = 8; i >= 0; i--) { const u = i / 8; ctx.lineTo(1 + u * L, -H + 33 - u * 9 + Math.sin(t * 6 * wave - u * 5) * 4.4 * u); } ctx.closePath(); { const g = ctx.createLinearGradient(1, 0, 1 + L, 0); g.addColorStop(0, Brush.lite(col, 0.3)); g.addColorStop(0.45, col); g.addColorStop(0.72, Brush.lite(col, 0.16)); g.addColorStop(1, Brush.dark(col, 0.14)); ctx.fillStyle = g; } ctx.fill(); ctx.strokeStyle = Brush.dark(col, 0.35); ctx.lineWidth = 1.8; ctx.stroke();
  text(done ? '✓' : String(h.i + 1), 18, -H + 19 + Math.sin(t * 6 * wave - 1.8) * 1.8, 18, '#ffffff', 'center'); ctx.restore();
}
function lkStars(st) {
  const v = Cam.view(), t = G.clock, sp = artSprite('lkStar', 44, 44, 22, 22, c => { const p = r => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i & 1 ? r * 0.52 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }; c.lineJoin = 'round'; p(13); c.fillStyle = '#a8620f'; c.strokeStyle = '#a8620f'; c.lineWidth = 5; c.stroke(); c.fill(); const g = c.createLinearGradient(-8, -12, 8, 12); g.addColorStop(0, '#fff3ae'); g.addColorStop(0.5, '#ffcf3f'); g.addColorStop(1, '#f39a1e'); c.fillStyle = g; c.strokeStyle = g; c.lineWidth = 2; p(12.4); c.stroke(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-3.4, -4.6, 3.4, 2, -0.7, 0, 6.3); c.fill(); }, 1.6);
  for (const s of st.C.starsAt) { if (st.got[s.i] || s.x < v.x - 30 || s.x > v.x + v.w + 30 || s.y < v.y - 30 || s.y > v.y + v.h + 30) continue; ctx.save(); ctx.translate(s.x, s.y + Math.sin(t * 2.6 + s.i * 0.7) * 3); ctx.scale(0.72 + 0.28 * Math.abs(Math.cos(t * 1.7 + s.i * 0.5)), 1); blitSprite(sp, 0, 0); ctx.restore(); if (Math.sin(t * 1.9 + s.i * 1.7) > 0.985) FX.glint(s.x + 6, s.y - 7); }
  for (const r of st.C.rings) { if (!Cam.see(r.x, r.y, 60)) continue; const used = st.rung[r.i] === st.strokes[st.hole]; ctx.save(); ctx.translate(r.x, r.y); ctx.globalAlpha = used ? 0.35 : 1; const w = 1 + 0.04 * Math.sin(t * 4 + r.x); ctx.scale(0.62 * w, w); for (const [q, lw, col] of [[34, 11, '#a8620f'], [34, 7.5, '#ffc53d'], [32.5, 2.2, '#fff3ae']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; circle(0, 0, q); ctx.stroke(); } ctx.restore(); }
}
function lkDots(st) {
  const P = lkPredict(st), put = (pts, a, col, max) => { const n = pts.length / 2; let d = 0; for (let i = 1; i < n; i++) { const x = pts[i * 2], y = pts[i * 2 + 1]; d += Math.hypot(x - pts[i * 2 - 2], y - pts[i * 2 - 1]); if (d < 24) continue; d = 0; const u = i / n, r = 4.4 - 2.2 * u; ctx.globalAlpha = a * (1 - u * 0.55); ctx.fillStyle = 'rgba(24,30,50,0.55)'; circle(x, y + 1, r + 1.8); ctx.fill(); ctx.fillStyle = col; circle(x, y, r); ctx.fill(); } ctx.globalAlpha = 1; };
  if (G.introT > 0.8 || st.look && st.look.t < st.look.dur - 0.5) return; if (P.now) { put(P.now.pts, 1, '#ffffff'); const r = P.now.r; if (r.k !== 'air' || true) { const bad = r.k === 'water' || r.k === 'out', q = 1 + 0.12 * Math.sin(G.clock * 9); ctx.save(); ctx.translate(r.x, r.y + LK.r - 1); ctx.scale(1, 0.36); ctx.strokeStyle = bad ? '#ff6a55' : LK_GOLD; ctx.lineWidth = 5; circle(0, 0, 19 * q); ctx.stroke(); ctx.restore(); } } else put(P.far.pts, st.putt ? 0.75 : 0.5, '#ffffff');
}
// the golfer, with the club: a = how far it is swung back (+) or through (-), in radians
function lkGolfer(st) {
  const g = st.golfer, id = st.C.golfer, p = G.players[id], d = g.face, k = LK.scale, ph = st.phase; let a = 0, mood, lean = 0, show = true;
  if (ph === 'aim') { a = st.charging ? 0.35 + st.power * 2.2 : 0.12 + 0.08 * Math.sin(G.clock * 2.2); mood = st.charging ? 'fierce' : undefined; lean = st.charging ? -0.1 - 0.12 * st.power : 0; } else if (ph === 'swing') { const u = st.pt / LK.swing; a = (0.35 + st.power * 2.2) * (1 - u * u * u) ; lean = -0.2 * (1 - u); mood = 'fierce'; }
  else if (ph === 'fly' && st.hitT < 0.7) { const u = Math.min(1, st.hitT / 0.16); a = -(st.putt ? 0.7 : 2.5) * (1 - (1 - u) * (1 - u)); lean = 0.16 * u; mood = 'wow'; } else show = false;
  const looks = ph === 'fly' || ph === 'miss', gx = looks ? clamp((st.b.x - g.x) / 200, -1, 1) : ph === 'aim' ? d * 0.8 : 0, gy = looks ? clamp((st.b.y - g.y) / 200, -1, 1) : 0.3, face = looks && Math.abs(st.b.x - g.x) > 20 && !show ? Math.sign(st.b.x - g.x) : d;
  const piv = [0, -14], turn = (x, y) => { const c = Math.cos(a), s = Math.sin(a); return [d * (x * c - y * s), piv[1] + (x * s + y * c)]; }, hand = turn(8, 6), head = turn(20.5, 15), grip = turn(6, 3.6);
  const o = Object.assign({}, p, { x: -11, y: -26, w: 22, h: 26, vx: 0, vy: g.air ? -60 : 0, grounded: !g.air, alive: true, face, gaze: [gx, gy], stun: 0, sx: 1, sy: 1, mood: ph === 'sunk' ? 'happy' : ph === 'miss' ? 'scared' : mood, pose: ph === 'sunk' && st.pt > 0.3 ? 'cheer' : undefined, _poseT: undefined, hands: show ? [[hand[0] - d, hand[1] + HERO_LIMB], [hand[0] + d * 0.6, hand[1] + HERO_LIMB - 1]] : looks && st.w.on ? [null, [face * 12, -18]] : null });
  ctx.save(); ctx.translate(g.x, g.y); ctx.scale(k, k); if (ph === 'sunk' && st.pt > 0.3) ctx.translate(0, -Math.abs(Math.sin(st.pt * 7)) * 9); ctx.save(); ctx.rotate(lean * d); heroDraw(o);
  if (show) { ctx.lineCap = 'round'; ctx.strokeStyle = '#2b2f3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...grip); ctx.lineTo(...head); ctx.stroke(); ctx.strokeStyle = '#d9dfea'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(...grip); ctx.lineTo(...head); ctx.stroke(); ctx.strokeStyle = '#3a2f2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...grip); ctx.lineTo(...hand); ctx.stroke(); const q = Math.atan2(head[1] - hand[1], head[0] - hand[0]); ctx.translate(...head); ctx.rotate(q); ctx.fillStyle = '#2b2f3c'; rr(-2.4, d > 0 ? -7 : -2, 6.4, 9, 2.4); ctx.fill(); ctx.fillStyle = st.putt ? '#c9d2e0' : '#b98a4a'; rr(-1.4, d > 0 ? -6 : -1, 4.4, 7, 1.8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-0.6, d > 0 ? -5 : 0, 1.2, 5);
    if (ph === 'fly' && st.hitT < 0.16) { ctx.rotate(-q); ctx.translate(-head[0], -head[1]); ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, piv[1], 27, d > 0 ? -0.4 : Math.PI - 0.9, d > 0 ? 0.9 : Math.PI + 0.4); ctx.stroke(); } }
  ctx.restore(); if (looks && !show && st.C.remote) st.C.remote(st, face); ctx.restore();
}
const lkBoard = (st, H) => (st.C.holes[H.i + 1] ? clamp((st.pt - 2) / 0.4, 0, 1) : 0);
// the ball: the partner curled up in a dimpled golf-ball suit, face out
// (C.suit: what the ball is dressed as: a golf ball, a cheese, a beach ball, a glass marble. body(c, r) is painted once, and
// marks(b, r, t) turn with it as it rolls)
const LK_SUITS = {
  golf: {
    body(c, r) { const g = c.createRadialGradient(-4, -5, 1, 0, 0, r + 1); g.addColorStop(0, '#ffffff'); g.addColorStop(0.62, '#f1efe6'); g.addColorStop(1, '#bdbccb'); c.fillStyle = g; circleOn(c, 0, 0, r - 0.4); c.fill(); },
    marks() { for (let i = 0; i < 15; i++) { const a = i * 2.399, q = 2.2 + Math.sqrt(i) * 2.7; ctx.fillStyle = 'rgba(120,124,150,0.34)'; circle(Math.cos(a) * q, Math.sin(a) * q, 1.35); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; circle(Math.cos(a) * q + 0.4, Math.sin(a) * q + 0.6, 0.6); ctx.fill(); } },
  },
  cheese: {
    body(c, r) { const g = c.createRadialGradient(-4, -5, 1, 0, 0, r + 1); g.addColorStop(0, '#fff0a0'); g.addColorStop(0.6, '#ffd34e'); g.addColorStop(1, '#dd9a22'); c.fillStyle = g; circleOn(c, 0, 0, r - 0.4); c.fill(); },
    marks(b, r) { for (const [a, q, s] of [[0.2, 9.4, 2.1], [1.5, 8.6, 1.5], [2.5, 9.8, 2.4], [3.7, 8.8, 1.7], [4.7, 9.6, 2.2], [5.6, 8.2, 1.3]]) { ctx.fillStyle = 'rgba(176,110,20,0.75)'; circle(Math.cos(a) * q, Math.sin(a) * q, s); ctx.fill(); ctx.fillStyle = 'rgba(255,240,170,0.75)'; circle(Math.cos(a) * q + 0.5, Math.sin(a) * q + 0.7, s * 0.5); ctx.fill(); } },
  },
};
const lkSuit = () => LK_SUITS[lkS().C.suit] || LK_SUITS.golf;
function lkBallArt(id) {
  const S = lkSuit();
  return artSprite('lkBall' + id + (lkS().C.suit || ''), 30, 30, 15, 15, c => { c.fillStyle = HERO_SKIN[id].edge; circleOn(c, 0, 0, LK.r + 1.1); c.fill(); S.body(c, LK.r); }, 2.4);
}
function lkBallDraw(st, o = {}) {
  const b = st.b, id = 1 - st.C.golfer, p = G.players[id], S = HERO_SKIN[id], ph = st.phase, r = LK.r, t = G.clock; if (b.tubeT > 0 || ph === 'miss' && st.pt < 1.05) return;
  if (ph === 'sunk' && st.up || ph === 'end') { const u = clamp((st.pt - 0.95) / 0.45, 0, 1), H = st.H, q = lkBoard(st, H), x = H.cup + 34 * u + (lkParked(H) - 19 - H.cup - 34) * q, y = H.cy - Math.sin(Math.PI * u) * 62 - (u >= 1 ? Math.abs(Math.sin(st.pt * 7 + 1)) * 11 * (1 - q) : 0) - Math.sin(Math.PI * q) * 60 - 18 * q; ctx.save(); ctx.translate(x, y); ctx.scale(LK.scale, LK.scale); heroDraw(Object.assign({}, p, { x: -11, y: -26, w: 22, h: 26, vx: 0, vy: -100, grounded: false, alive: true, face: -1, sx: 1, sy: 1, stun: 0, mood: 'happy', pose: 'cheer', _poseT: undefined })); ctx.restore(); return; }
  if (ph === 'sunk') { ctx.save(); ctx.beginPath(); ctx.rect(b.x - 40, b.y - 90, 80, 86); ctx.clip(); }
  const tr = st.trail; if (tr.length > 2 && ph === 'fly') { ctx.lineCap = 'round'; for (let i = 1; i < tr.length; i++) { const u = i / tr.length; ctx.strokeStyle = st.perfect ? 'rgba(255,226,120,' + 0.6 * u + ')' : 'rgba(255,255,255,' + 0.5 * u + ')'; ctx.lineWidth = 17 * u * (st.perfect ? 1.15 : 1); ctx.beginPath(); ctx.moveTo(tr[i - 1][0], tr[i - 1][1]); ctx.lineTo(tr[i][0], tr[i][1]); ctx.stroke(); } }
  // its shadow on the ground below, to judge where it will land
  if (ph === 'fly' && !b.ground) { const y = st.C.topAt(b.x, b.y); if (y < b.y + 700) { const q = clamp(1 - (y - b.y) / 700, 0.2, 1); ctx.fillStyle = 'rgba(16,24,40,' + 0.34 * q + ')'; ctx.beginPath(); ctx.ellipse(b.x, y - 2, 15 * (1.3 - 0.5 * q) , 4.4, 0, 0, 6.3); ctx.fill(); } } else { ctx.fillStyle = 'rgba(16,24,40,0.28)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + r - 0.5, 14, 4, 0, 0, 6.3); ctx.fill(); }
  const v = Math.hypot(b.vx, b.vy), fl = ph === 'fly' && !b.ground, st1 = fl ? clamp(v / 4200, 0, 0.2) : 0, sq = st.squash * 0.34, tuck = (ph === 'swing' || st.charging) && st.t - st.tuckT < 0.3;
  ctx.save(); ctx.translate(b.x, b.y + (ph === 'aim' ? Math.sin(t * 5) * 0.4 : 0)); if (sq > 0.02) { ctx.rotate(st.sqA); ctx.translate(-r * sq, 0); ctx.scale(1 - sq, 1 + sq * 0.7); ctx.rotate(-st.sqA); } else if (st1) { const a = Math.atan2(b.vy, b.vx); ctx.rotate(a); ctx.scale(1 + st1, 1 - st1 * 0.8); ctx.rotate(-a); } if (tuck) ctx.scale(1.12, 0.86);
  const tip = ph === 'fly' ? clamp(b.vx / 1600, -0.5, 0.5) : st.lean * lkDir(st) * 0.34; ctx.save(); ctx.rotate(tip); ctx.lineJoin = 'round';
  // what sticks out of the suit: Bo's ears, Pip's sprout
  if (id) for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 7, -r + 1); ctx.rotate(clamp(-b.vx / 1500, -0.5, 0.5) * (fl ? 1 : 0.2)); ctx.fillStyle = S.mid; ctx.strokeStyle = S.edge; ctx.lineWidth = 1.7; circle(0, -2, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,196,214,0.75)'; circle(0, -1.8, 2.6); ctx.fill(); ctx.restore(); }
  else { ctx.save(); ctx.translate(0, -r); ctx.rotate(clamp(-b.vx / 900, -0.9, 0.9) * (fl ? 1 : 0.3) + Math.sin(t * 3) * 0.06); ctx.strokeStyle = '#2c6b42'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, -6); ctx.stroke(); for (const [q, l, col] of [[-0.4, 11, '#66cf87'], [-2.6, 8, '#4fb873']]) { ctx.save(); ctx.translate(0, -6); ctx.rotate(q); ctx.fillStyle = col; ctx.strokeStyle = '#2c6b42'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 0.4, -5, l, 0); ctx.quadraticCurveTo(l * 0.5, 4, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.restore(); }
  ctx.restore(); ctx.imageSmoothingEnabled = true; blitSprite(lkBallArt(id), 0, 0);
  // its marks turn as it rolls
  ctx.save(); circle(0, 0, r - 0.8); ctx.clip(); ctx.rotate(b.rot % 6.2832); lkSuit().marks(b, r, t); ctx.restore();
  // the face looks out through the front
  const dirX = ph === 'fly' ? clamp(b.vx / 260, -1, 1) : lkDir(st) * 0.9; ctx.save(); ctx.rotate(tip); ctx.translate(dirX * 1.6, 0.6); ctx.fillStyle = S.edge; ctx.beginPath(); ctx.ellipse(0, 0, 9.4, 7.7, 0, 0, 6.3); ctx.fill(); const g = ctx.createRadialGradient(-3, -4, 1, 0, 0, 9); g.addColorStop(0, S.hi); g.addColorStop(0.6, S.mid); g.addColorStop(1, S.lo); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 6.8, 0, 0, 6.3); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 8.6, 6.9, 0, 0, 6.3); ctx.clip(); ctx.scale(0.78, 0.78);
  const mood = tuck ? 'fierce' : ph === 'fly' ? (b.puff ? 'fierce' : st.near ? 'scared' : b.open > 0.4 ? 'happy' : b.vy < -160 ? 'wow' : v > 700 ? 'scared' : undefined) : st.charging && st.power > 0.75 ? 'scared' : undefined; ctx.translate(0, 13.6); heroFace(Object.assign({}, p, { face: Math.sign(dirX) * 0.35, vy: 0, vx: 0, mood, gaze: ph === 'fly' ? [clamp(b.vx / 400, -1, 1), clamp(b.vy / 400, -1, 1)] : st.charging ? [-lkDir(st), 0] : [lkDir(st) * 0.9, -0.2], stun: 0, alive: true }), { idle: 0 }, 22, 26, 1, { air: false }); ctx.restore(); ctx.restore(); ctx.restore();
  if (ph === 'sunk') { ctx.restore(); return; }
  if (st.C.ballOver) st.C.ballOver(st, b);
  // breath left (a ring round it), power (a bigger one) and spin (an arrow curling round it)
  if (ph === 'fly' && (b.fuel < 0.985 || b.fuel > 1) && !(b.ground && v < 40)) { const f = b.fuel / 1; ctx.lineCap = 'round'; ctx.lineWidth = 5.4; ctx.strokeStyle = 'rgba(16,20,34,0.55)'; ctx.beginPath(); ctx.arc(b.x, b.y, 24, 0.7, 2.44); ctx.stroke(); if (f > 0.02) { ctx.lineWidth = 3.2; ctx.strokeStyle = f > 1 ? LK_GOLD : f < 0.25 ? '#ff7a5c' : '#ffffff'; ctx.beginPath(); ctx.arc(b.x, b.y, 24, 2.44 - 1.74 * Math.min(1, f), 2.44); ctx.stroke(); } }
  if (st.charging) { const f = st.power, a0 = Math.PI * 0.62, a1 = a0 + Math.PI * 1.76; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(16,20,34,0.6)'; ctx.beginPath(); ctx.arc(b.x, b.y, 31, a0, a1); ctx.stroke(); ctx.lineWidth = 5.4; ctx.strokeStyle = f < 0.5 ? '#7ddb6a' : f < 0.82 ? '#ffd24a' : '#ff6a4a'; ctx.beginPath(); ctx.arc(b.x, b.y, 31, a0, a0 + (a1 - a0) * f); ctx.stroke(); }
  if ((ph === 'aim' || ph === 'swing') && st.lean) { const d = lkDir(st) * st.lean, R = st.charging ? 42 : 25, q = t * 3 * d; ctx.lineCap = 'round'; for (const [w, col] of [[6.5, 'rgba(16,20,34,0.6)'], [3.4, PCOL[id]]]) for (let i = 0; i < 2; i++) { const a = q + i * Math.PI; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(b.x, b.y, R, a, a + 1.5); ctx.stroke(); const e = d > 0 ? a + 1.5 : a, ex = b.x + Math.cos(e) * R, ey = b.y + Math.sin(e) * R, ta = e + (d > 0 ? 1.57 : -1.57); ctx.beginPath(); ctx.moveTo(ex + Math.cos(ta + 2.5) * 8, ey + Math.sin(ta + 2.5) * 8); ctx.lineTo(ex + Math.cos(ta) * 3, ey + Math.sin(ta) * 3); ctx.lineTo(ex + Math.cos(ta - 2.5) * 8, ey + Math.sin(ta - 2.5) * 8); ctx.stroke(); } }
}
// the golf cart, both of them aboard
function lkCart(st, x, y, a, face, wheel, riders = true) {
  const A = LK_CARTS[st.C.cart || 'cart'], hop = riders ? Math.abs(Math.sin(wheel * 1.7)) * 1.4 : 0; ctx.save(); ctx.translate(x, y - hop); ctx.rotate(a); ctx.scale(face, 1); if (A.under) A.under(wheel, st);
  if (riders) for (const [id, X, Y] of [[1 - st.C.golfer, A.seats[1][0], A.seats[1][1]], [st.C.golfer, A.seats[0][0], A.seats[0][1]]]) { ctx.save(); ctx.translate(X, Y); ctx.scale(1.18, 1.18); heroDraw(Object.assign({}, G.players[id], { x: -11, y: -26, w: 22, h: 26, vx: 0, vy: 0, grounded: true, alive: true, face: 1, sx: 1, sy: 1, stun: 0, mood: 'happy', pose: 'sit', _poseT: undefined, gaze: [0.8, id === st.C.golfer ? 0 : -0.4], hands: id === st.C.golfer && A.wheelAt ? [[(A.wheelAt[0] - X) / 1.18 - 2, (A.wheelAt[1] - Y) / 1.18], [(A.wheelAt[0] - X) / 1.18, (A.wheelAt[1] - Y) / 1.18 + 3]] : null })); ctx.restore(); }
  A.over(wheel, st); ctx.restore();
}
const LK_CARTS = {
  cart: {
    seats: [[4, -16], [-19, -16]], wheelAt: [22, -28],
    under() { ctx.fillStyle = 'rgba(16,24,40,0.28)'; ctx.beginPath(); ctx.ellipse(0, 1, 48, 6, 0, 0, 6.3); ctx.fill(); blitSprite(artSprite('lkCartU', 110, 90, 55, 80, c => { const B = Brush; for (const x of [-30, 27]) { c.fillStyle = '#6b7280'; rrOn(c, x - 1.6, -72, 3.2, 54, 1.4); c.fill(); c.fillStyle = '#e4e9f2'; rrOn(c, x - 1, -72, 1.6, 54, 0.8); c.fill(); } c.fillStyle = '#8a4b2c'; rrOn(c, -36, -40, 9, 28, 4); c.fill(); c.fillStyle = '#c9794a'; rrOn(c, -34, -39, 6, 25, 3); c.fill(); c.fillStyle = '#8a4b2c'; rrOn(c, -34, -19, 48, 9, 4); c.fill(); c.fillStyle = B.lite('#c9794a', 0.1); rrOn(c, -33, -19, 46, 5, 3); c.fill(); }, 1.8), 0, 0); },
    over(w) {
      blitSprite(artSprite('lkCartO', 120, 100, 60, 86, c => { const B = Brush; c.lineJoin = 'round';
        c.fillStyle = '#1d6a54'; c.beginPath(); c.moveTo(-46, -16); c.lineTo(-46, -8); c.quadraticCurveTo(-46, -4, -40, -4); c.lineTo(40, -4); c.quadraticCurveTo(48, -4, 48, -11); c.quadraticCurveTo(46, -24, 34, -27); c.lineTo(28, -27); c.lineTo(20, -13); c.lineTo(-34, -13); c.closePath(); c.fill(); c.strokeStyle = '#0f3d33'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#2f9c78'; c.beginPath(); c.moveTo(33, -25); c.quadraticCurveTo(43, -22, 45, -13); c.lineTo(23, -13); c.lineTo(29, -25); c.closePath(); c.fill(); c.fillStyle = '#f6efdf'; c.fillRect(-44, -11.6, 90, 2.6); c.fillStyle = '#fff3b0'; circleOn(c, 44, -14, 2.8); c.fill();
        c.strokeStyle = '#2b2f3c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(27, -20); c.lineTo(20, -31); c.stroke(); c.beginPath(); c.ellipse(20, -30, 2, 6, -0.6, 0, 6.3); c.stroke();
        // the bag of clubs at the back, and the striped roof
        for (let i = 0; i < 3; i++) { c.strokeStyle = '#c9d2e0'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-44 + i * 3, -28); c.lineTo(-49 + i * 4, -50 - i * 3); c.stroke(); c.fillStyle = ['#e2a23c', '#7c8596', '#b5523f'][i]; circleOn(c, -49 + i * 4, -51 - i * 3, 3); c.fill(); } c.fillStyle = '#9a3f35'; rrOn(c, -50, -34, 13, 24, 4); c.fill(); c.fillStyle = '#c95a4a'; rrOn(c, -49, -33, 5, 21, 2); c.fill();
        for (let i = 0; i < 10; i++) { c.fillStyle = i & 1 ? '#f8f1df' : '#e0533f'; c.beginPath(); c.moveTo(-42 + i * 8.4, -74); c.lineTo(-33.6 + i * 8.4, -74); c.lineTo(-33.6 + i * 8.4, -66); c.quadraticCurveTo(-37.8 + i * 8.4, -61, -42 + i * 8.4, -66); c.closePath(); c.fill(); } c.fillStyle = '#b23a30'; rrOn(c, -43, -79, 86, 6, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; rrOn(c, -41, -78.4, 82, 2, 1); c.fill();
      }, 1.8), 0, 0);
      for (const x of [-28, 30]) { ctx.save(); ctx.translate(x, -6); ctx.fillStyle = '#23262f'; circle(0, 0, 8.4); ctx.fill(); ctx.rotate(w); ctx.fillStyle = '#e8e4d8'; circle(0, 0, 4.4); ctx.fill(); ctx.strokeStyle = '#8b8577'; ctx.lineWidth = 1.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-4 * Math.cos(i * 1.05), -4 * Math.sin(i * 1.05)); ctx.lineTo(4 * Math.cos(i * 1.05), 4 * Math.sin(i * 1.05)); ctx.stroke(); } ctx.restore(); }
    },
  },
};

/* ---------- HUD ---------- */
function lkHud(st) {
  const C = st.C; if (!C || G.mode === 'title') return; const big = hudBig() ? 1.3 : 1, live = G.mode === 'play', b = st.b, g = C.golfer, bl = 1 - g, ph = st.phase;
  HUD.count(0, q => { q.save(); q.scale(0.62, 0.62); q.drawImage(_lkStarIcon(), -20, -20, 40, 40); q.restore(); }, st.stars, C.starsAt.length);
  // the flags so far, par and strokes
  { const n = C.holes.length, w = (n * 26 + 134) * big, x0 = W / 2 - w / 2, y = 10 * big; pill(W / 2, y, w, 30 * big, 'center'); for (let i = 0; i < n; i++) { const x = x0 + (20 + i * 26) * big, Y = y + 23 * big, done = i < st.hole || i === st.hole && (ph === 'sunk' || ph === 'ride' || ph === 'end'), on = i === st.hole && !done; ctx.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.8 * big; ctx.beginPath(); ctx.moveTo(x, Y); ctx.lineTo(x, Y - 16 * big); ctx.stroke(); ctx.fillStyle = done ? (st.strokes[i] <= C.holes[i].par ? '#56d07e' : '#d6cfa8') : on ? '#ff6a4a' : 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.moveTo(x, Y - 16 * big); ctx.lineTo(x + 12 * big, Y - 12 * big); ctx.lineTo(x, Y - 7 * big); ctx.closePath(); ctx.fill(); if (done) text(String(st.strokes[i]), x + 8 * big, Y - 2 * big, 10 * big, '#ffffff', 'center'); }
    const H = st.H, s = st.strokes[st.hole] || 0; text('Par ' + H.par, x0 + (n * 26 + 40) * big, y + 15.5 * big, 14 * big, 'rgba(255,255,255,0.75)', 'center'); text(s + (s === 1 ? ' hit' : ' hits'), x0 + (n * 26 + 96) * big, y + 15.5 * big, 16 * big, s > H.par ? '#ffb38a' : '#ffffff', 'center'); }
  if (!live) return; const M = C.mach, tr = C.trick;
  // the golfer's machine, at the bottom, while the ball is in the air
  if (M && M.tank && (ph === 'fly' && !st.putt) && st.H.i >= (M.from || 0)) { const w = 128 * big, h = 32 * big, x = 12 + w / 2, y = H_ - 12 - h; pill(x, y, w, h, 'center'); ctx.save(); ctx.translate(x - w / 2 + 19 * big, y + h / 2); ctx.scale(big, big); M.icon(ctx, st.w.on); ctx.restore(); const X = x - w / 2 + 38 * big, bw = w - 52 * big; ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(X, y + h / 2 - 5 * big, bw, 10 * big, 5 * big); ctx.fill(); if (st.w.tank > 0.03) { ctx.fillStyle = st.w.dry ? '#ff7a5c' : M.col; rr(X, y + h / 2 - 5 * big, bw * st.w.tank, 10 * big, 5 * big); ctx.fill(); } }
  // the computer swings, and waits for a sign of life from the person who is the ball
  if (ph === 'aim' && typeof CPU !== 'undefined' && cpuSolo() && cpuOn(g) && cpuPartnerAway(bl)) { HUD.prompt(bl, 'act', 'Ready? Press to play on', { at: [b.x, b.y - 40] }); return; }
  if (G.introT > 0.9) return; const at = { at: [b.x, b.y - 34] }, go = { at: [st.golfer.x - lkDir(st) * 10, st.golfer.y - 46] };
  if (ph === 'aim' && !st.look) { if (st.hole === 0 && !st.turned && st.strokes[0] < 1) HUD.prompt(g, ['left', 'right'], 'Aim', go); else if (!st.charging && (st.hole === 0 && st.strokes[0] < 2 || st.pt > 6)) HUD.prompt(g, 'act', 'Hold', go); else if (st.charging && st.hole === 0 && st.power > 0.3) HUD.prompt(g, 'act', 'Let go!', go); if (st.hole >= (C.spinFrom === undefined ? 1 : C.spinFrom) && !st.leaned && !st.charging && !st.putt) HUD.prompt(bl, ['left', 'right'], 'Lean for spin', { at: [b.x, b.y - 78] }); else if (st.lean && !st.charging && st.pt < 40 && !st.putt) HUD.prompt(bl, st.lean * lkDir(st) > 0 ? 'right' : 'left', st.lean > 0 ? 'Runs on' : 'Stops', { at: [b.x, b.y - 78] }); }
  if ((ph === 'swing' || st.charging && st.power > 0.25) && st.perfects < 2) HUD.prompt(bl, 'act', 'At the hit!', { at: [b.x + lkDir(st) * 60, b.y - 50] });
  if (ph === 'fly' && st.hole === 0 && st.pt > 0.45 && st.pt < 2.4 && b.fuel > 0.5 && !st.putt) HUD.prompt(bl, ['left', 'right'], 'Steer', at);
  if (C.hud) C.hud(st, at);
}
let _lkIcon = null;
LOST.push(() => { LKV.map.clear(); _lkIcon = null; });
function _lkStarIcon() { if (_lkIcon) return _lkIcon; const cv = document.createElement('canvas'); cv.width = cv.height = 80; const c = cv.getContext('2d'); c.translate(40, 40); c.scale(2.4, 2.4); c.lineJoin = 'round'; const p = r => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i & 1 ? r * 0.52 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); }; p(13); c.fillStyle = c.strokeStyle = '#ffcf3f'; c.lineWidth = 3; c.stroke(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-3.4, -4.6, 3.4, 2, -0.7, 0, 6.3); c.fill(); return _lkIcon = cv; }
