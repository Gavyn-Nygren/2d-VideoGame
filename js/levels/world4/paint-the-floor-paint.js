/* Pip & Bo - Level 4-4 Paint the Floor: the wet paint. The rules are in paint-the-floor.js.

   Each place is painted once in white on two big pictures the size of the level: `wall` (what stands behind the play space)
   and `solid` (floors and ledges). Everything that splashes leaves a mark on one of them for the rest of the round: the
   mark takes on the shading of the white thing under it and gets a wet rim and highlights, and drips run down from it.
   The strips that count for the score (the cells on top of floors and ledges) are drawn live over that.
     ptfMark(st, s, x, y, r, k, kind)   leave a mark (s 0 = wall, 1 = solid; kind 'splat', 'dot', 'smear')
     ptfDrip(st, s, x, y, len, w, k)    a drip that runs down len px */
'use strict';

let PTF_K = 1.5;                                      // picture pixels per level px (ptfSharp says how many)
const PTF_R = 64, PTF_D = PTF_R * 2.9;               // the radius marks are painted at; the side of their picture
const PTF_COL = ['#e0522f', '#3a77cb'], PTF_LITE = ['#fbb898', '#b3d0f0'], PTF_DEEP = ['#96301a', '#234a90'], PTF_INK = ['#4d160d', '#14264f'];
// (on the wall the paint is a little paler, so that the heroes and the strips that count stand out: colours 2 and 3)
const PTF_SCOL = PTF_COL.concat(PTF_COL.map(c => Brush.mix(c, '#f6e6d0', 0.27))), PTF_SDEEP = PTF_DEEP.concat(PTF_DEEP.map((c, i) => Brush.mix(c, PTF_COL[i], 0.32))), PTF_SINK = PTF_INK.concat(PTF_INK.map((c, i) => Brush.mix(c, PTF_DEEP[i], 0.45)));
const ptfTmp = document.createElement('canvas'); ptfTmp.width = ptfTmp.height = 840;

/* ---------- pictures that are painted once ----------
   Painted by the helpers in the background (js/painters.js), kept as long as the level is open. null: not there yet. */
const PTF_KEPT = new Map(); KEPT.push(PTF_KEPT);
function ptfKeep(key, w, h, ox, oy, k, paint) {
  key += '|' + k; let cv = PTF_KEPT.get(key); if (cv) return cv;
  const make = () => { const q = document.createElement('canvas'); q.width = Math.ceil(w * k); q.height = Math.ceil(h * k); const c = q.getContext('2d'); c.scale(k, k); c.translate(ox, oy); paint(c); return q; };
  cv = Quill.on() && !Quill._whole ? Painters.ask('ptf|' + key, make, null, false, w * h * k * k) : false; if (cv === true) return null;
  cv = Pictures.still(cv || Quill.whole(make)); PTF_KEPT.set(key, cv); return cv;
}

/* ---------- the shapes ---------- */
// one splat: flat (the colour) and wet (what a brush and a pen add to it: pools, streaks, light, the ink round it), PTF_R px in radius
const PTF_KINDS = { splat: 7, dot: 3, smear: 3 };
function ptfShape(kind, v, k) {
  const get = what => ptfKeep('shape' + kind + v + k + what, PTF_D, PTF_D, PTF_D / 2, PTF_D / 2, 2, c => PtfPen.splat(c, kind, v, k, what)), flat = get('flat'), wet = get('wet');
  return flat && wet ? { flat, wet, D: PTF_D } : null;
}

/* ---------- the two pictures ---------- */
// art: the white place. pic: the place with its paint. (ptfPicture paints only a corner of it, at ox, oy: for the level's preview)
function ptfSheetOf(art, w, h) {
  const pic = document.createElement('canvas'), mw = Math.ceil(w / 4), mh = Math.ceil(h / 4), m = document.createElement('canvas'); pic.width = art.width; pic.height = art.height;
  // a small copy tells where there is something to paint on, and how light it is there
  m.width = mw; m.height = mh; const mc = m.getContext('2d', { willReadFrequently: true }); mc.imageSmoothingQuality = 'medium'; mc.drawImage(art, 0, 0, mw, mh);
  return { w, h, art, pic, c: pic.getContext('2d'), glow: null, mw, mh, mask: mc.getImageData(0, 0, mw, mh).data };
}
function ptfPicture(w, h, paint, ox = 0, oy = 0) { const art = document.createElement('canvas'); art.width = Math.ceil(w * PTF_K); art.height = Math.ceil(h * PTF_K); const c = art.getContext('2d'); c.scale(PTF_K, PTF_K); c.translate(-ox, -oy); Quill.whole(() => paint(c)); return ptfSheetOf(art, w, h); }
const ptfArt = (st, fi, what) => { const w = st.cols * T, h = st.rows * T; return ptfKeep('place' + fi + what, w, h, 0, 0, PTF_K, c => PTF_PLACES[fi].paint[what](c, w, h)); };
// how sharp: as the screen shows it, within reason (each place is four pictures of this size)
function ptfSharp() { const k = clamp(Math.round(canvas.width / W * 4) / 4, 1.5, 2.25); if (k !== PTF_K) { PTF_K = k; ptfTmp.width = ptfTmp.height = Math.ceil(560 * k); } }
// a painter looks through the level (js/painter-worker.js): these are the pictures it will need
function ptfScout(st) { ptfSharp(); const n = st.floors.length, one = i => { ptfArt(st, i, 'wall'); ptfArt(st, i, 'solid'); }; one(st.floorI); for (const kind in PTF_KINDS) for (let v = 0; v < PTF_KINDS[kind]; v++) for (let k = 0; k < 4; k++) ptfShape(kind, v, k); for (let i = 1; i < n; i++) one((st.floorI + i) % n); }
// (and W4.scout shows them the small things of every place, and those that only show in the course of a round)
function ptfLater(st) {
  const P = st.floor.paint, c = G.clock; for (let i = 0; i < 6; i++) { if (P.behind) P.behind(st, c + i * 0.7); if (i) ptfDigitArt(i); ptfCatArt(i & 1, i % 3); }
  ptfTubeArt(1); for (const k of [-1, 0, 1]) ptfRollerArt(k); if (st.bell) { st.bell.cool = 1; ptfBell(st.bell, c); st.bell.cool = 0; ptfBell(st.bell, c); }
  const s = G.level.spawns[0]; st.bucket = { x: s.x, y: s.y, t: 0 }; ptfBucketShow(st, c); st.bucket = null;
}
// the round's place, all white again. false: it is still being painted
function ptfOpen(st) {
  ptfSharp(); const fi = st.floorI, w = st.cols * T, h = st.rows * T; if (st.inkN !== lostN || st.inkK !== PTF_K) { st.arts = {}; st.nightOf = -1; }
  st.S = null; st.drips = []; st.marks = []; st.inkN = lostN; st.inkK = PTF_K;
  if (!st.arts[fi]) { const a = ptfArt(st, fi, 'wall'), b = ptfArt(st, fi, 'solid'); if (!a || !b) return false; st.arts = { [fi]: { wall: ptfSheetOf(a, w, h), solid: ptfSheetOf(b, w, h) } }; }
  const A = st.arts[fi];
  for (const S of [A.wall, A.solid]) {
    S.c.setTransform(1, 0, 0, 1, 0, 0); S.c.globalAlpha = 1; S.c.clearRect(0, 0, S.pic.width, S.pic.height); S.c.drawImage(S.art, 0, 0);
    if (st.floor.dark) { if (!S.glow) { S.glow = document.createElement('canvas'); S.glow.width = S.pic.width; S.glow.height = S.pic.height; S.g = S.glow.getContext('2d'); } S.g.clearRect(0, 0, S.glow.width, S.glow.height); }
  }
  st.S = [A.wall, A.solid]; st.marks = st.again || []; st.again = null; st.log = []; return true;
}
const ptfAt = (S, x, y) => { const X = Math.floor(x / 4), Y = Math.floor(y / 4); if (X < 0 || Y < 0 || X >= S.mw || Y >= S.mh) return 0; const i = (Y * S.mw + X) * 4; return S.mask[i + 3] < 128 ? 0 : (S.mask[i] + S.mask[i + 1] + S.mask[i + 2]) / 765; };
function ptfMark(st, s, x, y, r, k, kind = 'splat', a) { if (G.manual || !st.S) return; if (st.marks.length < 260) st.marks.push({ s, x, y, r, k, kind, a: a == null ? (kind === 'smear' ? (Math.random() - 0.5) * 0.3 : Math.random() * 6.28) : a, v: Math.floor(Math.random() * 21) }); }
function ptfDrip(st, s, x, y, len, w, k) { if (G.manual || !st.S) return; if (st.drips.length < 150) st.drips.push({ s, x, y, y1: y + len, w, k, v: 26 + Math.random() * 60, wob: Math.random() * 6 }); }
function ptfStamp(st, S, m) { // false: its shape is still being painted
  const wall = S === st.S[0] && !S.glow, sh = ptfShape(m.kind, m.v % PTF_KINDS[m.kind], m.k + (wall ? 2 : 0)); if (!sh) return false;
  const d = Math.min(ptfTmp.width, Math.ceil(m.r / PTF_R * sh.D * PTF_K)), t = ptfTmp.getContext('2d'), X = Math.round(m.x * PTF_K - d / 2), Y = Math.round(m.y * PTF_K - d / 2);
  const put = cv => { t.save(); t.translate(d / 2, d / 2); t.rotate(m.a); t.drawImage(cv, -d / 2, -d / 2, d, d); t.restore(); };
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, d, d); put(sh.flat);
  if (S.glow) S.g.drawImage(ptfTmp, 0, 0, d, d, X, Y, d, d);
  t.globalCompositeOperation = 'source-atop'; put(sh.wet);
  t.globalCompositeOperation = 'multiply'; t.globalAlpha = 0.8; t.drawImage(S.art, X, Y, d, d, 0, 0, d, d); t.globalAlpha = 1;     // the drawing under it shows through
  t.globalCompositeOperation = 'destination-in'; put(sh.flat); t.drawImage(S.art, X, Y, d, d, 0, 0, d, d); // only where there is something
  S.c.drawImage(ptfTmp, 0, 0, d, d, X, Y, d, d); return true;
}
function ptfWork(st, dt) { // once a drawn frame: new marks, running drips
  if (st.log && (st.inkN !== lostN || st.inkK !== PTF_K)) { st.again = st.log.concat(st.marks); if (!ptfOpen(st)) return; } // (js/core.js: the pictures were wiped, so the round's paint goes on again)
  // (a big splash is spread over a few frames where drawing is slow)
  const t0 = performance.now(), all = st.marks.length > 300; for (let n = all ? -100 : 0; st.marks.length && n < 26 && (all || n < 3 || performance.now() - t0 < 7); n++) { const m = st.marks[0], S = st.S[m.s]; if (m.kind !== 'wash' && !ptfStamp(st, S, m)) break; st.marks.shift(); if (st.log) st.log.push(m); if (m.kind === 'wash') { ptfWipe(S, m); continue; } if (m.kind !== 'smear' && m.r > 12) for (let i = 0, q = m.r > 40 ? 4 : m.r > 20 ? 2 : 1; i < q; i++) if (Math.random() < 0.8) { const x = m.x + (Math.random() - 0.5) * m.r * 1.3; ptfDrip(st, m.s, x, m.y + m.r * (0.2 + Math.random() * 0.3), m.r * (0.7 + Math.random() * 1.6), 2.4 + Math.random() * Math.min(4.5, m.r * 0.09), m.k); } }
  for (let i = st.drips.length - 1; i >= 0; i--) {
    const q = st.drips[i], S = st.S[q.s]; if (!ptfAt(S, q.x, q.y)) { st.drips.splice(i, 1); continue; } const left = q.y1 - q.y, ny = q.y + Math.min(left, q.v * dt * clamp(left / 26, 0.16, 1)), lum = ptfAt(S, q.x, ny + q.w * 0.5), end = !lum || left < 0.4, ki = q.k + (q.s === 0 && !S.glow ? 2 : 0);
    for (const c of [S.c, S.glow ? S.g : null]) { // (the ink on both edges, the paint between them; a drop hangs at the end)
      if (!c) continue; c.save(); c.scale(PTF_K, PTF_K); const w = q.w, X = y => q.x + Math.sin(y * 0.07 + q.wob) * 0.8, x = X(ny), lit = c === S.c ? 0.45 + 0.55 * (lum || 0.8) : 1, drop = (y, r) => { c.beginPath(); c.arc(X(y), y, r, 0, 6.3); c.fill(); };
      const run = (r, y0, y1, a = 0, b = w) => c.fillRect(x - w / 2 + a - r, y0, b + r * 2, y1 - y0), top = q.y - w / 2 - 1.4; if (end) { c.fillStyle = PTF_SINK[ki]; drop(q.y + 0.6, w * 0.58 + 0.9); }
      c.fillStyle = PTF_SINK[ki]; run(0.8, q.y - 1, ny); drop(ny, w / 2 + 0.8); c.fillStyle = Brush.mix('#2a1c20', PTF_SCOL[ki], lit); if (end) drop(q.y + 0.6, w * 0.58); drop(ny, w / 2); run(0, top, ny); c.fillStyle = Brush.a(PTF_DEEP[q.k], 0.4); run(0, top, ny, 0, w * 0.26); c.fillStyle = 'rgba(255,244,222,0.42)'; run(0, top, ny, w * 0.64, Math.max(0.6, w * 0.14)); c.restore(); }
    if (end) { st.drips.splice(i, 1); continue; }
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
    ctx.fillStyle = ctx.strokeStyle = PTF_INK[o]; ctx.lineWidth = 2.4; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); for (const r of mine) body(r, 0, 0); ctx.stroke(); ctx.fill();
    ctx.fillStyle = PTF_COL[o]; ctx.beginPath(); for (const r of mine) body(r, 0, -0.4); ctx.fill();
    ctx.strokeStyle = Brush.a(PTF_DEEP[o], 0.7); ctx.lineWidth = 1.1; ctx.beginPath(); // the pen's shading: short slanted strokes on the shadow side of every lump
    for (const r of mine) for (let q = r.a; q < r.b; q++) { const c = cells[q]; for (let i = 0; i < 2; i++) { const x = c.x0 + 1.6 + i * 4 + (c.h >>> i) % 2, y = r.y + 1.6 + (c.h >>> (i + 2)) % 2; ctx.moveTo(x + 2.4, y - 1.8); ctx.lineTo(x, y + 2.2); } if (c.drip > 8 && !c.plank) { const mx = c.x0 + 5 + ((c.h >>> 15) % 3 - 1), l = low(q); if (l > 11) { ctx.moveTo(mx - 1, r.y + 6); ctx.lineTo(mx - 1.2, r.y + l - 3); } } } ctx.stroke();
    ctx.strokeStyle = PTF_LITE[o]; ctx.lineWidth = 1.4; ctx.beginPath(); // the light along the top
    for (const r of mine) { ctx.moveTo(r.x0 + 1.5, r.y - up(r.a) + 1.6); for (let q = r.a; q < r.b; q++) if (cells[q].h % 7 === 0) ctx.moveTo(cells[q].x0 + 9, r.y - up(q) + 1.5); else ctx.lineTo(cells[q].x0 + 8.5, r.y - up(q) + 1.5); } ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,226,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); // wet spots, that slide a little as the picture moves
    for (const r of mine) for (let q = r.a; q < r.b; q++) { const c = cells[q]; if (c.h % 4 === 0) { const x = c.x0 + 2.5 + (((c.x0 * 0.7 + V.x * 0.35) % 5) + 5) % 5; ctx.moveTo(x, r.y - up(q) + 2.8); ctx.lineTo(x + 2 + c.h % 3, r.y - up(q) + 2.8); } } ctx.stroke();
  }
  // Super Paint: gold leaf in it, a gold edge, glints that run along
  for (const r of runs) if (r.th) {
    ctx.strokeStyle = '#e9b544'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x0, r.y - up(r.a)); for (let q = r.a; q < r.b; q++) ctx.lineTo(cells[q].x0 + 9, r.y - up(q) - 0.2); ctx.stroke();
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); for (let q = r.a; q < r.b; q++) { const c = cells[q]; for (let i = 0; i < 2; i++) { const h = c.h >>> (i * 5 + 3); ctx.rect(c.x0 + h % 8, r.y - 1 + (h >>> 3) % 6, 1.8, 1.8); } } ctx.fill();
    ctx.fillStyle = '#fff6dc'; ctx.beginPath(); for (let q = r.a; q < r.b; q++) { const c = cells[q], s = Math.sin(t * 5 - c.x0 * 0.05 + (c.h % 7)); if (s > 0.75) ptfStar(c.x0 + 5, r.y - 3 - (c.h % 3), 5 * (s - 0.75) * 4); } ctx.fill();
  }
  // where the two colours meet they push up a little ridge
  ctx.fillStyle = 'rgba(255,246,226,0.75)'; ctx.beginPath(); for (let i = 1; i < runs.length; i++) { const a = runs[i - 1], b = runs[i]; if (a.y === b.y && a.x1 === b.x0 && a.o !== b.o) { ctx.moveTo(b.x0 + 1.8, b.y - 3); ctx.arc(b.x0, b.y - 3, 1.8, 0, 6.3); } } ctx.fill();
}
function ptfStar(x, y, r) { ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.closePath(); }
