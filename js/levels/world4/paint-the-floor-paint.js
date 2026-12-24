/* Pip & Bo - Level 4-4 Paint the Floor: the wet paint. The rules are in paint-the-floor.js.

   Each place is painted once in white on two big pictures the size of the level: `wall` (what stands behind the play space)
   and `solid` (floors and ledges). Everything that splashes leaves a mark on one of them for the rest of the round: the
   mark takes on the shading of the white thing under it and gets a wet rim and highlights, and drips run down from it.
   The strips that count for the score (the cells on top of floors and ledges) are drawn live over that.
     ptfMark(st, s, x, y, r, k, kind)   leave a mark (s 0 = wall, 1 = solid; kind 'splat', 'dot', 'smear')
     ptfDrip(st, s, x, y, len, w, k)    a drip that runs down len px */
'use strict';

const PTF_K = 1.5, PTF_R = 64;                       // picture pixels per level px; the radius marks are painted at
const PTF_COL = [PCOL[0], PCOL[1]], PTF_LITE = ['#ffb199', '#b4d2ff'], PTF_DEEP = ['#b83a1e', '#2c57b8'];
// (on the wall the paint is a little paler, so that the heroes and the strips that count stand out: colours 2 and 3)
const PTF_SCOL = PTF_COL.concat(PTF_COL.map(c => Brush.mix(c, '#fff3ee', 0.3))), PTF_SDEEP = PTF_DEEP.concat(PTF_DEEP.map((c, i) => Brush.mix(c, PTF_COL[i], 0.45)));
const ptfTmp = document.createElement('canvas'); ptfTmp.width = ptfTmp.height = 840;

/* ---------- the shapes ---------- */
const PTF_SHAPES = new Map();
LOST.push(() => PTF_SHAPES.clear());
// one splat shape: flat (the colour) and wet (rim, light edge, highlights), PTF_R px in radius
function ptfShape(kind, v, k) {
  const key = kind + v + k; let s = PTF_SHAPES.get(key); if (s) return s;
  const D = PTF_R * 2.8, mk = fn => { const c = document.createElement('canvas'); c.width = c.height = D * 1.5; const g = c.getContext('2d'); g.scale(1.5, 1.5); g.translate(D / 2, D / 2); fn(g); return c; };
  const spec = [], shape = g => {
    const R = Brush.rng(v * 31 + kind.length * 7 + 5); spec.length = 0; g.beginPath(); const C0 = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.3); if (r > 3) spec.push([x, y, r]); };
    if (kind === 'dot') { C0(0, 0, PTF_R * 0.78); for (let i = 0; i < 5; i++) { const a = R(0, 6.28); C0(Math.cos(a) * 34, Math.sin(a) * 30, R(16, 30)); } g.fill(); return; }
    if (kind === 'smear') { for (let i = 0; i < 9; i++) C0(-58 + i * 14.5, R(-6, 6), R(12, 22) * (1 - Math.abs(i - 4) * 0.08)); g.fill(); return; }
    C0(0, 0, PTF_R * 0.5); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + R(-0.3, 0.3); C0(Math.cos(a) * 22, Math.sin(a) * 22, R(15, 25)); } g.fill();
    const n = R.int(9, 13); for (let i = 0; i < n; i++) { // the arms: thin at the body, a round end
      const a = i / n * 6.283 + R(-0.22, 0.22), d = R(40, 74), b = R(4, 10.5) * (d < 52 ? 1.15 : 0.9), w0 = b * R(1.1, 1.9), w1 = b * 0.42, ca = Math.cos(a), sa = Math.sin(a), P = (l, q) => [ca * l - sa * q, sa * l + ca * q];
      g.beginPath(); g.moveTo(...P(20, -w0 * 1.5)); g.quadraticCurveTo(...P(d * 0.62, -w1), ...P(d, -b * 0.8)); g.lineTo(...P(d, b * 0.8)); g.quadraticCurveTo(...P(d * 0.62, w1), ...P(20, w0 * 1.5)); g.fill(); g.beginPath(); C0(ca * d, sa * d, b); g.fill();
      if (R() < 0.6) { const e = d + b + R(4, 13), q = R(1.6, 4); g.beginPath(); C0(ca * e, sa * e, q); g.fill(); }
    }
  };
  const flat = mk(g => { g.fillStyle = PTF_SCOL[k]; shape(g); });
  const edge = (dx, dy, col, a) => mk(g => { g.fillStyle = col; shape(g); g.globalCompositeOperation = 'destination-out'; g.save(); g.translate(dx, dy); g.fillStyle = '#000'; shape(g); g.restore(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(-D, -D, D * 2, D * 2); });
  const rim = edge(-3.4, -4.4, PTF_SDEEP[k], 0.72), lit = edge(2.6, 3.2, '#ffffff', k > 1 ? 0.45 : 0.62);
  const wet = mk(g => { g.drawImage(rim, -D / 2, -D / 2, D, D); g.drawImage(lit, -D / 2, -D / 2, D, D); const S = spec.slice(); g.lineCap = 'round';
    for (const [x, y, r] of S) if (r > 5 && (Math.hypot(x, y) > 30 || r > 30)) { g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = Math.min(5, r * 0.26); g.beginPath(); g.arc(x, y, r * 0.62, 3.5, 4.5); g.stroke(); if (r > 8) { g.fillStyle = 'rgba(255,255,255,0.8)'; circleOn(g, x + r * 0.06, y - r * 0.62, Math.min(2.4, r * 0.12)); g.fill(); } } });
  s = { flat, wet, D }; PTF_SHAPES.set(key, s); return s;
}

/* ---------- the two pictures ---------- */
// (ox, oy: only this corner of the place, for the level's preview)
function ptfPicture(w, h, paint, ox = 0, oy = 0) {
  const mk = () => { const c = document.createElement('canvas'); c.width = Math.ceil(w * PTF_K); c.height = Math.ceil(h * PTF_K); return c; }, art = mk(), pic = mk(), c = art.getContext('2d'); c.scale(PTF_K, PTF_K); c.translate(-ox, -oy); paint(c);
  // a small copy tells where there is something to paint on, and how light it is there
  const mw = Math.ceil(w / 4), mh = Math.ceil(h / 4), m = document.createElement('canvas'); m.width = mw; m.height = mh; const mc = m.getContext('2d', { willReadFrequently: true }); mc.drawImage(art, 0, 0, mw, mh);
  return { w, h, art, pic, c: pic.getContext('2d'), glow: null, mw, mh, mask: mc.getImageData(0, 0, mw, mh).data };
}
// the round's place, all white again
function ptfOpen(st) {
  const fi = st.floorI, w = st.cols * T, h = st.rows * T, P = st.floor.paint;
  if (st.inkN !== lostN) { st.arts = {}; st.nightOf = -1; }
  const A = st.arts[fi] || (st.arts[fi] = { wall: ptfPicture(w, h, c => P.wall(c, w, h, st)), solid: ptfPicture(w, h, c => P.solid(c, w, h, st)) });
  for (const S of [A.wall, A.solid]) {
    S.c.setTransform(1, 0, 0, 1, 0, 0); S.c.clearRect(0, 0, S.pic.width, S.pic.height); S.c.drawImage(S.art, 0, 0);
    if (st.floor.dark) { if (!S.glow) { S.glow = document.createElement('canvas'); S.glow.width = S.pic.width; S.glow.height = S.pic.height; S.g = S.glow.getContext('2d'); } S.g.clearRect(0, 0, S.glow.width, S.glow.height); }
  }
  st.S = [A.wall, A.solid]; st.drips = []; st.marks = []; st.log = []; st.inkN = lostN;
}
const ptfAt = (S, x, y) => { const X = Math.floor(x / 4), Y = Math.floor(y / 4); if (X < 0 || Y < 0 || X >= S.mw || Y >= S.mh) return 0; const i = (Y * S.mw + X) * 4; return S.mask[i + 3] < 128 ? 0 : (S.mask[i] + S.mask[i + 1] + S.mask[i + 2]) / 765; };
function ptfMark(st, s, x, y, r, k, kind = 'splat', a) { if (G.manual || !st.S) return; if (st.marks.length < 260) st.marks.push({ s, x, y, r, k, kind, a: a == null ? (kind === 'smear' ? (Math.random() - 0.5) * 0.3 : Math.random() * 6.28) : a, v: Math.floor(Math.random() * 9) }); }
function ptfDrip(st, s, x, y, len, w, k) { if (G.manual || !st.S) return; if (st.drips.length < 150) st.drips.push({ s, x, y, y1: y + len, w, k, v: 26 + Math.random() * 60, wob: Math.random() * 6 }); }
function ptfStamp(st, S, m) {
  const wall = S === st.S[0] && !S.glow, sh = ptfShape(m.kind, m.v % (m.kind === 'splat' ? 9 : 4), m.k + (wall ? 2 : 0)), d = Math.min(ptfTmp.width, Math.ceil(m.r / PTF_R * sh.D * PTF_K)), t = ptfTmp.getContext('2d'), X = Math.round(m.x * PTF_K - d / 2), Y = Math.round(m.y * PTF_K - d / 2);
  const put = cv => { t.save(); t.translate(d / 2, d / 2); t.rotate(m.a); t.drawImage(cv, -d / 2, -d / 2, d, d); t.restore(); };
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, d, d); put(sh.flat);
  if (S.glow) S.g.drawImage(ptfTmp, 0, 0, d, d, X, Y, d, d);
  t.globalCompositeOperation = 'multiply'; t.globalAlpha = 0.85; t.drawImage(S.art, X, Y, d, d, 0, 0, d, d); t.globalAlpha = 1;     // the shading of what it hit
  t.globalCompositeOperation = 'source-atop'; put(sh.wet); t.globalCompositeOperation = 'destination-in'; put(sh.flat); t.drawImage(S.art, X, Y, d, d, 0, 0, d, d); // only where there is something
  S.c.drawImage(ptfTmp, 0, 0, d, d, X, Y, d, d);
}
function ptfWork(st, dt) { // once a drawn frame: new marks, running drips
  if (st.log && st.inkN !== lostN) { const all = st.log.concat(st.marks); ptfOpen(st); st.marks = all; } // (js/core.js: the pictures were wiped, so the round's paint goes on again)
  for (let n = st.marks.length > 300 ? -100 : 0; st.marks.length && n < 26; n++) { const m = st.marks.shift(), S = st.S[m.s]; if (st.log) st.log.push(m); if (m.kind === 'wash') { ptfWipe(S, m); continue; } ptfStamp(st, S, m); if (m.kind !== 'smear' && m.r > 12) for (let i = 0, q = m.r > 40 ? 4 : m.r > 20 ? 2 : 1; i < q; i++) if (Math.random() < 0.8) { const x = m.x + (Math.random() - 0.5) * m.r * 1.3; ptfDrip(st, m.s, x, m.y + m.r * (0.2 + Math.random() * 0.3), m.r * (0.7 + Math.random() * 1.6), 2.4 + Math.random() * Math.min(4.5, m.r * 0.09), m.k); } }
  for (let i = st.drips.length - 1; i >= 0; i--) {
    const q = st.drips[i], S = st.S[q.s], left = q.y1 - q.y, ny = q.y + Math.min(left, q.v * dt * clamp(left / 26, 0.16, 1)), lum = ptfAt(S, q.x, ny + q.w * 0.5);
    if (!lum || left < 0.4) { st.drips.splice(i, 1); continue; }
    for (const c of [S.c, S.glow ? S.g : null]) { if (!c) continue; c.save(); c.scale(PTF_K, PTF_K); const x = q.x + Math.sin(ny * 0.07 + q.wob) * 0.8, w = q.w; c.fillStyle = Brush.mix('#1a1838', PTF_SCOL[q.k + (q.s === 0 && !S.glow ? 2 : 0)], c === S.c ? 0.3 + 0.7 * lum : 1); c.fillRect(x - w / 2, q.y - 1, w, ny - q.y + 2); circleOn(c, x, ny, w * 0.62); c.fill(); c.fillStyle = Brush.a(PTF_DEEP[q.k], 0.5); c.fillRect(x + w * 0.22, q.y - 1, w * 0.28, ny - q.y + 1.5); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x - w * 0.34, q.y - 1, Math.max(0.7, w * 0.2), ny - q.y + 1.4); c.restore(); }
    q.y = ny;
  }
}
// washed white again: a soft-edged piece of the original goes back on
function ptfWipe(S, m) {
  const w = Math.round(m.r * 2 * PTF_K), X = Math.round((m.x - m.r) * PTF_K), h = Math.min(ptfTmp.height, S.pic.height), t = ptfTmp.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.globalAlpha = 1; t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, w, h);
  for (let y = 0; y < S.pic.height; y += h) { t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, w, h); const g = t.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,0.55)'); g.addColorStop(0.7, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); t.fillStyle = g; t.fillRect(0, 0, w, h); t.globalCompositeOperation = 'source-in'; t.drawImage(S.art, X, y, w, h, 0, 0, w, h); S.c.drawImage(ptfTmp, 0, 0, w, h, X, y, w, h); }
}
function ptfWashMark(st, x, half) { if (G.manual || !st.S) return; for (const s of [0, 1]) st.marks.push({ s, x, r: half, kind: 'wash' }); }

/* ---------- what splashes leave behind ---------- */
function ptfSplash(st, x, y, half, k, big, sup) {
  if (G.manual) return; const R = Math.random, col = PTF_COL[k];
  ptfMark(st, 0, x, y - 18, Math.min(118, half * [0.9, 1.05, 1.2][big]), k); if (half > 100) for (const s of [-1, 1]) ptfMark(st, 0, x + s * half * 0.72, y - 14 - R() * 30, half * (0.36 + R() * 0.16), k); for (let i = 0; i < [1, 3, 5][big]; i++) ptfMark(st, 0, x + (R() - 0.5) * half * 3, y - 10 - R() * half * 1.7, 8 + R() * half * 0.36, k);
  ptfMark(st, 1, x, y + 10, half * 0.8, k); for (let i = 0; i < [2, 4, 6][big]; i++) ptfDrip(st, 1, x + (R() - 0.5) * half * 1.7, y + 5, 14 + R() * 60, 3 + R() * 4, k);
  FX.splash(x, y - 4, [0.9, 1.4, 2][big], col); FX.ring(x, y - 2, half * 1.2, sup ? C.gold : '#ffffff', [3, 5, 7][big], 0.28); FX.hit(x, y - 3, { k: [0.25, 0.45, 0.8][big], col });
  for (let i = 0; i < [5, 10, 18][big]; i++) { const a = -1.571 + (R() - 0.5) * 2.6, v = 120 + R() * [160, 260, 380][big]; fxAdd({ kind: 'drop', x, y: y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7, max: 0.7, col: i % 4 ? col : PTF_LITE[k], size: 2 + R() * 3.4, grav: 900 }); }
  Cam.kick(0, [2, 5, 10][big]); if (big) { hitStop([0, 0.03, 0.05][big]); Cam.punch([0, 0.02, 0.05][big]); } if (big === 2) fxShake(0.12);
}
function ptfMega(st, x, y, r, k) {
  if (G.manual) return; const R = Math.random; ptfMark(st, 0, x, y - 30, r * 1.15, k); ptfMark(st, 0, x, y - 40, r * 0.9, k); for (let i = 0; i < 14; i++) { const a = R() * 6.28, d = r * (0.7 + R() * 0.8); ptfMark(st, i & 1, x + Math.cos(a) * d, y - 20 + Math.sin(a) * d * 0.8, 14 + R() * 38, k); }
  for (let i = 0; i < 14; i++) ptfDrip(st, 1, x + (R() - 0.5) * r * 2, y + 5, 30 + R() * 90, 4 + R() * 4, k); FX.boom(x, y - 14, 0.5); FX.ring(x, y - 14, r * 1.3, C.gold, 10, 0.45); FX.ring(x, y - 14, r, PTF_COL[k], 12, 0.35); Lumen.flash(PTF_LITE[k], 0.4);
  for (let i = 0; i < 40; i++) { const a = R() * 6.28, v = 200 + R() * 460; fxAdd({ kind: i % 3 ? 'drop' : 'conf', x, y: y - 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, life: 1, max: 1, col: i % 3 ? PTF_COL[k] : C.gold, size: 3 + R() * 4, grav: 700, rot: R() * 6, vr: 8 }); }
  hitStop(0.1); Cam.punch(0.12); fxShake(0.26);
}
// a few steps further: feet flick paint at the wall, and some runs down the front of the floor
function ptfStep(st, p, k, roll) {
  if (G.manual) return; const R = Math.random, x = p.x + p.w / 2, y = p.y + p.h; ptfMark(st, 0, x - p.face * R() * 16, y - 5 - R() * R() * (roll ? 66 : 40), roll ? 10 + R() * 12 : 4 + R() * 7, k); if (roll) ptfMark(st, 0, x, y - 12, 26, k, 'smear');
  if (R() < 0.75) ptfDrip(st, 1, x - p.face * R() * 14, y + 5, 8 + R() * R() * 70, 2.4 + R() * 3.4, k);
}
function ptfSpray(p, k) { if (G.manual) return; fxAdd({ kind: 'drop', x: p.x + p.w / 2 - Math.sign(p.vx) * 10, y: p.y + p.h - 3, vx: -p.vx * 0.25 + _fxR(-20, 20), vy: _fxR(-150, -60), life: 0.4, max: 0.4, col: PTF_COL[k], size: _fxR(1.4, 2.8), grav: 900 }); }

/* ---------- the strips that count ---------- */
const ptfRuns = [];
function ptfCells(st) {
  const cells = st.cells, own = st.own, thick = st.thick, N = st.n, now = st.now == null ? G.time : st.now, runs = ptfRuns, t = G.clock, V = st.view || Cam.view(); // (now, view: the preview has its own)
  runs.length = 0;
  for (let i = 0; i < N;) {
    const o = own[i]; if (o < 0) { i++; continue; } const th = thick[i], ty = cells[i].ty; let j = i + 1;
    while (j < N && own[j] === o && thick[j] === th && cells[j].ty === ty && cells[j].x0 === cells[j - 1].x0 + 10) j++;
    const c = cells[i]; if (c.top > V.y - 30 && c.top < V.y + V.h + 30) runs.push({ a: i, b: j, o, th, x0: c.x0, x1: cells[j - 1].x0 + 10, y: c.top }); i = j;
  }
  // how high the paint stands on a cell: lumps, a splash that settles, the count that lifts it for a moment
  const m = G.match, sx = m && m.phase === 'bell' && st.sweep > 0 && st.sweep < 1 ? st.sweep * st.cols * T : -999;
  const up = q => { const c = cells[q], a = now - st.wet[q]; let h = 2 + (c.h >>> 9) % 3 * 0.5 + thick[q] * 2.4; if (a >= 0 && a < 0.5) h += Math.sin(a * 26 + c.i) * 3.4 * (1 - a / 0.5); const d = sx - c.x0; if (d > 0 && d < 90) h += 9 * Math.sin(d / 90 * 3.14); return Math.max(0.6, h); };
  const low = q => { const c = cells[q], a = clamp((now - st.wet[q]) * 1.6, 0, 1), L = c.drip * (0.25 + 0.75 * a * (2 - a)); return c.plank ? 4 + L * 0.45 : 6 + L; };
  const body = (r, dy, dl) => { // one run of one colour: a lumpy top, a bottom of drips
    ctx.moveTo(r.x0 - 1.5, r.y + 4 + dy); ctx.quadraticCurveTo(r.x0 - 1.5, r.y - up(r.a) + dy, r.x0 + 3, r.y - up(r.a) + dy);
    for (let q = r.a; q < r.b; q++) { const x = cells[q].x0, h = up(q), h2 = q + 1 < r.b ? up(q + 1) : h; ctx.quadraticCurveTo(x + 5, r.y - h - 0.8 + dy, x + 10, r.y - (h + h2) / 2 + dy); }
    ctx.quadraticCurveTo(r.x1 + 1.5, r.y - up(r.b - 1) + dy, r.x1 + 1.5, r.y + 4 + dy);
    for (let q = r.b - 1; q >= r.a; q--) { const x = cells[q].x0, l = low(q) + dl, w = 2.2 + (cells[q].h >>> 12) % 3 * 0.7, mx = x + 5 + ((cells[q].h >>> 15) % 3 - 1); ctx.lineTo(x + 10, r.y + 4.5 + dl); ctx.quadraticCurveTo(mx + w, r.y + 5 + dl, mx + w, r.y + l - w + dl); ctx.arc(mx, r.y + l - w + dl, w, 0, 3.1416); ctx.quadraticCurveTo(mx - w, r.y + 5 + dl, x, r.y + 4.5 + dl); }
    ctx.closePath();
  };
  for (let o = 0; o < 2; o++) {
    const mine = runs.filter(r => r.o === o); if (!mine.length) continue;
    ctx.fillStyle = Brush.a(PTF_DEEP[o], 0.95); ctx.beginPath(); for (const r of mine) body(r, 0.6, 1.5); ctx.fill();
    ctx.fillStyle = PTF_COL[o]; ctx.beginPath(); for (const r of mine) body(r, 0, -0.6); ctx.fill();
    ctx.strokeStyle = PTF_LITE[o]; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); // the light along the top
    for (const r of mine) { ctx.moveTo(r.x0 + 1.5, r.y - up(r.a) + 1.6); for (let q = r.a; q < r.b; q++) ctx.lineTo(cells[q].x0 + 8.5, r.y - up(q) + 1.5); } ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.7; ctx.beginPath(); // wet highlights, that slide a little as the picture moves
    for (const r of mine) for (let q = r.a; q < r.b; q++) { const c = cells[q]; if (c.h % 3 === 0) { const x = c.x0 + 2.5 + (((c.x0 * 0.7 + V.x * 0.35) % 5) + 5) % 5; ctx.moveTo(x, r.y - up(q) + 2.6); ctx.lineTo(x + 2.4 + c.h % 4, r.y - up(q) + 2.6); } if (c.drip > 8 && !c.plank) { const mx = c.x0 + 5 + ((c.h >>> 15) % 3 - 1), l = low(q); if (l > 11) { ctx.moveTo(mx - 1, r.y + l - 5); ctx.lineTo(mx - 1, r.y + l - 3.4); } } } ctx.stroke();
  }
  // Super Paint: gold leaf in it, a gold edge, glints that run along
  for (const r of runs) if (r.th) {
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x0, r.y - up(r.a)); for (let q = r.a; q < r.b; q++) ctx.lineTo(cells[q].x0 + 9, r.y - up(q) - 0.2); ctx.stroke();
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); for (let q = r.a; q < r.b; q++) { const c = cells[q]; for (let i = 0; i < 2; i++) { const h = c.h >>> (i * 5 + 3); ctx.rect(c.x0 + h % 8, r.y - 1 + (h >>> 3) % 6, 1.8, 1.8); } } ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (let q = r.a; q < r.b; q++) { const c = cells[q], s = Math.sin(t * 5 - c.x0 * 0.05 + (c.h % 7)); if (s > 0.75) ptfStar(c.x0 + 5, r.y - 3 - (c.h % 3), 5 * (s - 0.75) * 4); } ctx.fill();
  }
  // where the two colours meet they push up a little ridge
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); for (let i = 1; i < runs.length; i++) { const a = runs[i - 1], b = runs[i]; if (a.y === b.y && a.x1 === b.x0 && a.o !== b.o) { ctx.moveTo(b.x0 + 1.8, b.y - 3); ctx.arc(b.x0, b.y - 3, 1.8, 0, 6.3); } } ctx.fill();
}
function ptfStar(x, y, r) { ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath(); }
