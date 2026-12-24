/* Pip & Bo - Level 14-1 Egg Rescue (team, World 14 Dino Valley). */
'use strict';

/* ===== Rich props kit for Worlds 14-17 (art pass "richer props", Nov 2026, batch C) =====
   Gavyn: "the things on the ground ... I want way more detail". Shared drawing helpers for the props, blocks and ground
   of Worlds 14-17 (this file loads first of the four worlds, so the others use these too). Drawing only: nothing here
   touches gameplay or the seeded random numbers (placement comes from hash(), never Math.random()). Every helper draws
   with the shared ctx, so it also works inside a CK.pic picture.
   Shading rule for every prop: base colour, a darker lower/right side, a thin lit top/left edge, an outline in a dark
   shade of its own colour and a soft ground shadow, plus small themed details. */
const CK = {};
CK.r = (a, b) => hash(Math.floor(a), Math.floor(b)) / 4294967296;    // a stable 0..1 from two numbers
CK.shadow = (x, y, rx, ry, a) => { ctx.fillStyle = 'rgba(20,20,40,' + (a === undefined ? 0.18 : a) + ')'; ctx.beginPath(); ctx.ellipse(x, y, Math.max(1, rx), Math.max(1, ry || rx * 0.28), 0, 0, Math.PI * 2); ctx.fill(); };
CK.lit = a => 'rgba(255,255,255,' + a + ')';
CK.ink = a => 'rgba(20,20,40,' + a + ')';
// CK.pic(key, w, h, ox, oy, paint, x, y): a still prop drawn once into a picture at the canvas's own pixel scale and
// copied each frame (same idea as K.pic in shrunk-kit.js). paint() draws with the usual ctx and helpers, in the
// picture's own space with its origin (ox, oy) from the top-left; the copy puts that origin at (x, y). The key must
// change whenever what paint() draws would change.
(function () {
  const SKIP = new Set(['constructor', 'canvas']), pics = wipeable(new Map());
  let scale = 0, painting = false, onDepth = 0;
  // CK.on(c, paint): while paint() runs, every call and setting on the screen's ctx goes to the context c instead (so
  // the CK helpers can paint into a level's own cached picture)
  CK.on = (c, paint) => {
    if (c === ctx || onDepth) { paint(); return; }
    const proto = CanvasRenderingContext2D.prototype, own = [];
    for (const k of Object.getOwnPropertyNames(proto)) {
      if (SKIP.has(k)) continue;
      const d = Object.getOwnPropertyDescriptor(proto, k);
      if (typeof d.value === 'function') Object.defineProperty(ctx, k, { value: (...a) => c[k](...a), configurable: true, writable: true });
      else if (d.get) Object.defineProperty(ctx, k, { get: () => c[k], set: v => { c[k] = v; }, configurable: true });
      else continue;
      own.push(k);
    }
    onDepth++;
    try { paint(); } finally { onDepth--; for (const k of own) delete ctx[k]; }
  };
  CK.pic = (key, w, h, ox, oy, paint, x, y) => {
    if (painting || onDepth) { ctx.save(); ctx.translate(x, y); paint(); ctx.restore(); return; }
    const sc = Math.max(1, Math.min(3, canvas.width / W));
    if (sc !== scale) { pics.clear(); scale = sc; }
    let sp = pics.get(key);
    if (sp) { pics.delete(key); pics.set(key, sp); }
    else {
      if (pics.size >= 240) pics.delete(pics.keys().next().value);
      const px = Math.ceil(ox * sc), py = Math.ceil(oy * sc);
      sp = document.createElement('canvas'); sp.width = Math.max(1, Math.ceil(px + (w - ox) * sc)); sp.height = Math.max(1, Math.ceil(py + (h - oy) * sc));
      const c = sp.getContext('2d'); c.translate(px, py); c.scale(sc, sc);
      sp.px = px; sp.py = py;
      painting = true;
      try { CK.on(c, paint); } finally { painting = false; }
      pics.set(key, sp);
    }
    const m = ctx.getTransform();
    if (m.b === 0 && m.c === 0 && Math.abs(m.a - sc) < 1e-6 && Math.abs(m.d - sc) < 1e-6) {
      const X = Math.round(m.a * x + m.e) - sp.px, Y = Math.round(m.d * y + m.f) - sp.py, sm = ctx.imageSmoothingEnabled;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sp, X, Y);
      ctx.setTransform(m); ctx.imageSmoothingEnabled = sm;
    } else ctx.drawImage(sp, x - sp.px / sc, y - sp.py / sc, sp.width / sc, sp.height / sc);
  };
})();
// a lumpy closed outline (rocks, boulders, clods): n bumps, jitter j, a flat foot below cy + ry * flat (if given)
CK.blob = (cx, cy, rx, ry, seed, n, j, flat) => {
  n = n || 9; j = j === undefined ? 0.16 : j;
  const P = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, k = 1 - j + 2 * j * CK.r(seed, i);
    let y = cy + Math.sin(a) * ry * k; if (flat !== undefined) y = Math.min(y, cy + ry * flat);
    P.push([cx + Math.cos(a) * rx * k, y]);
  }
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const p = P[i % n], q = P[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (i === 0) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p[0], p[1], mx, my);
  }
  ctx.closePath();
};
// a shaded rock: lit top-left, dark lower-right, chiselled facets, specks, a crack, outline. o: { moss (a colour),
// flat (a flat foot), wet (a shine), shadow: false, n, j, lw }
CK.rock = (cx, cy, rx, ry, col, seed, o) => {
  o = o || {};
  const n = o.n || 9, j = o.j === undefined ? 0.15 : o.j;
  if (o.shadow !== false) CK.shadow(cx + rx * 0.08, cy + ry * (o.flat !== undefined ? o.flat : 0.85), rx * 1.08, Math.max(2, ry * 0.22), 0.2);
  CK.blob(cx, cy, rx, ry, seed, n, j, o.flat); ctx.fillStyle = col; ctx.fill();
  ctx.save(); CK.blob(cx, cy, rx, ry, seed, n, j, o.flat); ctx.clip();
  ctx.fillStyle = shade(col, 0.26); ctx.beginPath(); ctx.ellipse(cx + rx * 0.42, cy + ry * 0.62, rx * 1.05, ry * 0.78, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = tint(col, 0.22); ctx.beginPath(); ctx.ellipse(cx - rx * 0.32, cy - ry * 0.42, rx * 0.62, ry * 0.42, -0.35, 0, Math.PI * 2); ctx.fill();
  // facets: chiselled edges with a lit lip
  ctx.lineWidth = Math.max(1, Math.min(2, rx * 0.06)); ctx.lineCap = 'round';
  const nf = rx > 14 ? 3 : 2;
  for (let f = 0; f < nf; f++) {
    const a = CK.r(seed, 40 + f) * Math.PI * 2, r0 = 0.15 + CK.r(seed, 50 + f) * 0.3, l = 0.35 + CK.r(seed, 60 + f) * 0.35;
    const x0 = cx + Math.cos(a) * rx * r0, y0 = cy + Math.sin(a) * ry * r0, x1 = x0 + Math.cos(a + 0.9) * rx * l, y1 = y0 + Math.sin(a + 0.9) * ry * l;
    ctx.strokeStyle = shade(col, 0.38); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo((x0 + x1) / 2 + ry * 0.06, (y0 + y1) / 2 - rx * 0.05); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = CK.lit(0.22); ctx.beginPath(); ctx.moveTo(x0 - 1, y0 - 1.2); ctx.lineTo((x0 + x1) / 2 + ry * 0.06 - 1, (y0 + y1) / 2 - rx * 0.05 - 1.2); ctx.stroke();
  }
  // a hairline crack
  if (rx > 10 && CK.r(seed, 70) < 0.75) {
    const a = 0.5 + CK.r(seed, 71) * 1.6, sx = cx + Math.cos(a + Math.PI) * rx * 0.85, sy = cy - ry * 0.1;
    ctx.strokeStyle = shade(col, 0.45); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + rx * 0.2, sy + ry * 0.12); ctx.lineTo(sx + rx * 0.3, sy + ry * 0.02); ctx.lineTo(sx + rx * 0.48, sy + ry * 0.2); ctx.stroke();
  }
  // specks, dark and light, in one path each
  const ns = Math.min(14, 3 + Math.floor(rx * ry / 50));
  ctx.fillStyle = shade(col, 0.42); ctx.beginPath();
  for (let i = 0; i < ns; i++) { const sx = cx + (CK.r(seed, 100 + i) - 0.5) * rx * 1.5, sy = cy + (CK.r(seed, 130 + i) - 0.5) * ry * 1.4, s = 0.6 + CK.r(seed, 160 + i) * 0.9; ctx.moveTo(sx + s, sy); ctx.arc(sx, sy, s, 0, Math.PI * 2); }
  ctx.fill();
  ctx.fillStyle = CK.lit(0.35); ctx.beginPath();
  for (let i = 0; i < ns >> 1; i++) { const sx = cx + (CK.r(seed, 200 + i) - 0.6) * rx * 1.2, sy = cy + (CK.r(seed, 230 + i) - 0.7) * ry * 1.0, s = 0.5 + CK.r(seed, 260 + i) * 0.6; ctx.moveTo(sx + s, sy); ctx.arc(sx, sy, s, 0, Math.PI * 2); }
  ctx.fill();
  if (o.wet) { ctx.fillStyle = CK.lit(0.45); ctx.beginPath(); ctx.ellipse(cx - rx * 0.35, cy - ry * 0.5, rx * 0.18, ry * 0.07, -0.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = CK.lit(0.32); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.86, ry * 0.84, 0, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
  CK.blob(cx, cy, rx, ry, seed, n, j, o.flat); ctx.strokeStyle = shade(col, 0.55); ctx.lineWidth = o.lw || Math.max(1.4, Math.min(2.4, rx * 0.1)); ctx.stroke();
  if (o.moss) CK.moss(cx - rx * 0.15, cy - ry * 0.8, rx * 0.62, Math.max(2.5, ry * 0.18), o.moss, seed);
};
// a moss cap: a soft green mound along a top edge with lit dots
CK.moss = (cx, y, w, h, col, seed) => {
  const n = Math.max(3, Math.round(w / 6));
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(cx - w, y);
  for (let i = 0; i <= n; i++) { const x = cx - w + (2 * w * i) / n; ctx.lineTo(x, y - h * (0.4 + 0.6 * CK.r(seed, 300 + i)) * Math.sin(Math.PI * (i / n))); }
  for (let i = n; i >= 0; i--) { const x = cx - w + (2 * w * i) / n; ctx.lineTo(x, y + h * (0.5 + 0.9 * CK.r(seed, 330 + i)) * Math.sin(Math.PI * (i / n))); }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(col, 0.4); ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = tint(col, 0.35); ctx.beginPath();
  for (let i = 0; i < n; i++) { const x = cx - w * 0.8 + (1.6 * w * i) / Math.max(1, n - 1), yy = y - h * 0.15 + CK.r(seed, 360 + i) * h * 0.3; ctx.moveTo(x + 1.1, yy); ctx.arc(x, yy, 1.1, 0, Math.PI * 2); }
  ctx.fill();
};
// a pebble: small shaded stone with a lit dot (for soil and banks)
CK.pebble = (x, y, r, col, seed) => {
  const ry = r * (0.62 + CK.r(seed, 1) * 0.25), a = (CK.r(seed, 2) - 0.5) * 0.6;
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r, ry, a, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade(col, 0.28); ctx.beginPath(); ctx.ellipse(x + r * 0.15, y + ry * 0.3, r * 0.85, ry * 0.6, a, 0, Math.PI); ctx.fill();
  ctx.fillStyle = CK.lit(0.38); ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - ry * 0.35, r * 0.35, ry * 0.25, a, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = shade(col, 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, r, ry, a, 0, Math.PI * 2); ctx.stroke();
};
// a log lying on its side, top-left (x, y), length len, thickness d: plated bark with ridges, knots, moss, a stub and a
// ringed cut end. o: { bark, wood, moss, seed, right (a cut end on the right too), stub: false, shadow: false }
CK.log = (x, y, len, d, o) => {
  o = o || {};
  const bark = o.bark || '#8a5a34', wood = o.wood || '#e2b67c', seed = o.seed || 7, r = d / 2, cx = x + len / 2;
  if (o.shadow !== false) CK.shadow(cx + 2, y + d + 1, len / 2 + 10, 4.5, 0.22);
  ctx.fillStyle = bark; rr(x, y, len, d, r); ctx.fill();
  ctx.save(); rr(x, y, len, d, r); ctx.clip();
  // round body: a lit upper band, a dark belly
  ctx.fillStyle = tint(bark, 0.14); ctx.fillRect(x, y, len, d * 0.32);
  ctx.fillStyle = shade(bark, 0.2); ctx.fillRect(x, y + d * 0.6, len, d * 0.4);
  ctx.fillStyle = shade(bark, 0.36); ctx.fillRect(x, y + d * 0.84, len, d * 0.2);
  // bark ridges along the log, broken into plates
  ctx.lineCap = 'round';
  const rows = Math.max(3, Math.round(d / 5.5));
  ctx.strokeStyle = shade(bark, 0.42); ctx.lineWidth = 1.5; ctx.beginPath();
  for (let k = 0; k < rows; k++) {
    const yy = y + d * (0.14 + 0.76 * (k + 0.5) / rows);
    let xx = x + r * 0.5 + CK.r(seed, k) * 8;
    while (xx < x + len - 4) {
      const seg = 10 + CK.r(seed + xx, k) * 22, wob = (CK.r(seed + k, xx) - 0.5) * 2.4;
      ctx.moveTo(xx, yy + wob); ctx.quadraticCurveTo(xx + seg / 2, yy - wob, xx + seg, yy + wob * 0.5);
      xx += seg + 4 + CK.r(xx, seed + k) * 6;
    }
  }
  ctx.stroke();
  // plate joints (short cross splits) and lit plate edges
  ctx.strokeStyle = shade(bark, 0.38); ctx.lineWidth = 1.2; ctx.beginPath();
  for (let xx = x + r + 6; xx < x + len - 6; xx += 9 + CK.r(xx, seed) * 9) { const yy = y + d * (0.2 + CK.r(seed, xx) * 0.55); ctx.moveTo(xx, yy); ctx.lineTo(xx + 1.5, yy + d * 0.2); }
  ctx.stroke();
  ctx.strokeStyle = CK.lit(0.2); ctx.lineWidth = 1; ctx.beginPath();
  for (let xx = x + r + 3; xx < x + len - 6; xx += 14 + CK.r(seed, xx) * 10) { const yy = y + d * (0.12 + CK.r(xx, seed + 3) * 0.2); ctx.moveTo(xx, yy); ctx.lineTo(xx + 8, yy - 0.5); }
  ctx.stroke();
  // knots
  const nk = Math.max(1, Math.floor(len / 60));
  for (let i = 0; i < nk; i++) {
    const kx = x + r + 8 + (len - 2 * r - 16) * (i + 0.3 + CK.r(seed, 500 + i) * 0.4) / nk, ky = y + d * (0.35 + CK.r(seed, 510 + i) * 0.3), kr = Math.max(2.2, d * 0.13);
    ctx.fillStyle = shade(bark, 0.3); ctx.beginPath(); ctx.ellipse(kx, ky, kr * 1.5, kr, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shade(bark, 0.55); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(kx, ky, kr * 0.8, kr * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = CK.lit(0.25); ctx.beginPath(); ctx.ellipse(kx, ky, kr * 1.5, kr, 0, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
  }
  ctx.restore(); ctx.lineCap = 'butt';
  ctx.strokeStyle = shade(bark, 0.55); ctx.lineWidth = 2; rr(x, y, len, d, r); ctx.stroke();
  // a broken-off branch stub on top
  if (o.stub !== false && len > 44) {
    const sx = x + len * (0.55 + CK.r(seed, 600) * 0.2), sw = Math.max(4, d * 0.22);
    ctx.fillStyle = bark; ctx.beginPath(); ctx.moveTo(sx - sw, y + 3); ctx.lineTo(sx - sw * 0.2, y - d * 0.32); ctx.lineTo(sx + sw * 0.9, y - d * 0.24); ctx.lineTo(sx + sw, y + 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(bark, 0.55); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = wood; ctx.beginPath(); ctx.ellipse(sx + sw * 0.35, y - d * 0.28, sw * 0.6, sw * 0.22, 0.15, 0, Math.PI * 2); ctx.fill();
  }
  // ringed cut ends
  const end = (ex, flip) => {
    const erx = Math.max(4, r * 0.5), ery = r - 0.5;
    ctx.fillStyle = shade(bark, 0.25); ctx.beginPath(); ctx.ellipse(ex, y + r, erx + 2, ery + 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = wood; ctx.beginPath(); ctx.ellipse(ex, y + r, erx, ery - 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(wood, 0.12); ctx.beginPath(); ctx.ellipse(ex + erx * 0.2 * flip, y + r + ery * 0.25, erx * 0.8, ery * 0.6, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = shade(wood, 0.3); ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(ex, y + r, erx * k / 4.2, Math.max(1, (ery - 2) * k / 4.2), 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = shade(wood, 0.45); ctx.beginPath(); ctx.arc(ex, y + r, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shade(wood, 0.5); ctx.beginPath(); ctx.moveTo(ex, y + r); ctx.lineTo(ex + erx * 0.5 * flip, y + r - ery * 0.75); ctx.stroke();
    ctx.strokeStyle = CK.lit(0.35); ctx.beginPath(); ctx.ellipse(ex, y + r, erx, Math.max(1, ery - 2), 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
    ctx.strokeStyle = shade(bark, 0.6); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(ex, y + r, erx + 2, ery + 0.5, 0, 0, Math.PI * 2); ctx.stroke();
  };
  end(x + r * 0.5, 1);
  if (o.right) end(x + len - r * 0.5, -1);
  if (o.moss) CK.moss(x + len * 0.4, y + 1.5, Math.min(18, len * 0.2), 3.5, o.moss, seed);
};
// a carved stone block / ledge: base, lit bevel, dark foot and right side, brick courses with chips and cracks, specks.
// o: { course (row height, 0 = no bricks), brick (brick length), moss (a colour), lw, r, seed, hiTop }
CK.block = (x, y, w, h, col, o) => {
  o = o || {};
  const seed = o.seed || 3, rad = o.r === undefined ? 3 : o.r;
  ctx.fillStyle = col; rr(x, y, w, h, rad); ctx.fill();
  ctx.save(); rr(x, y, w, h, rad); ctx.clip();
  ctx.fillStyle = shade(col, 0.24); ctx.fillRect(x, y + h - Math.min(8, h * 0.22), w, h);
  ctx.fillStyle = shade(col, 0.14); ctx.fillRect(x + w - Math.min(6, w * 0.12), y, w, h);
  const course = o.course === undefined ? 15 : o.course, bl = o.brick || 30;
  if (course > 0) {
    const rows = Math.max(1, Math.round(h / course)), rh = h / rows;
    // each stone a touch lighter or darker
    for (let i = 0; i < rows; i++) {
      const off = (i % 2) * bl * 0.5;
      for (let bx = x - bl + off, k = 0; bx < x + w; bx += bl, k++) {
        const t = CK.r(seed + i * 31, k);
        if (t < 0.3) { ctx.fillStyle = CK.lit(0.06 + t * 0.15); ctx.fillRect(bx, y + i * rh, bl, rh); }
        else if (t > 0.7) { ctx.fillStyle = CK.ink(0.04 + (t - 0.7) * 0.25); ctx.fillRect(bx, y + i * rh, bl, rh); }
      }
    }
    ctx.strokeStyle = shade(col, 0.38); ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 1; i < rows; i++) { ctx.moveTo(x, y + i * rh); ctx.lineTo(x + w, y + i * rh); }
    for (let i = 0; i < rows; i++) {
      const off = (i % 2) * bl * 0.5;
      for (let bx = x - bl + off; bx < x + w; bx += bl) { if (bx > x + 3 && bx < x + w - 3) { ctx.moveTo(bx, y + i * rh); ctx.lineTo(bx, y + (i + 1) * rh); } }
    }
    ctx.stroke();
    ctx.strokeStyle = CK.lit(0.2); ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 1; i < rows; i++) { ctx.moveTo(x, y + i * rh + 1.4); ctx.lineTo(x + w, y + i * rh + 1.4); }
    for (let i = 0; i < rows; i++) {
      const off = (i % 2) * bl * 0.5;
      for (let bx = x - bl + off; bx < x + w; bx += bl) { if (bx > x + 3 && bx < x + w - 3) { ctx.moveTo(bx + 1.4, y + i * rh + 1); ctx.lineTo(bx + 1.4, y + (i + 1) * rh - 1); } }
    }
    ctx.stroke();
  }
  // chips and cracks
  ctx.fillStyle = shade(col, 0.3); ctx.beginPath();
  const nc = Math.max(1, Math.floor(w * h / 1400));
  for (let i = 0; i < nc; i++) {
    const cx = x + 4 + CK.r(seed, 700 + i) * (w - 8), cy = y + 4 + CK.r(seed, 720 + i) * (h - 8), s = 1.5 + CK.r(seed, 740 + i) * 2.5;
    ctx.moveTo(cx - s, cy); ctx.lineTo(cx, cy - s * 0.7); ctx.lineTo(cx + s, cy + s * 0.2); ctx.lineTo(cx - s * 0.2, cy + s * 0.6); ctx.closePath();
  }
  ctx.fill();
  if (w * h > 900) {
    const cx = x + w * (0.2 + CK.r(seed, 760) * 0.6);
    ctx.strokeStyle = shade(col, 0.48); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, y + 1); ctx.lineTo(cx + 3, y + Math.min(h * 0.3, 9)); ctx.lineTo(cx - 1, y + Math.min(h * 0.45, 14)); ctx.lineTo(cx + 2, y + Math.min(h * 0.6, 20)); ctx.stroke();
  }
  ctx.fillStyle = shade(col, 0.4); ctx.beginPath();
  const ns = Math.min(50, Math.floor(w * h / 110));
  for (let i = 0; i < ns; i++) { const sx = x + CK.r(seed, 800 + i) * w, sy = y + CK.r(seed, 900 + i) * h; ctx.rect(sx, sy, 1.3, 1.3); }
  ctx.fill();
  ctx.fillStyle = CK.lit(o.hiTop || 0.28); ctx.fillRect(x, y, w, 2.2); ctx.fillRect(x, y, 2, h);
  ctx.restore();
  ctx.strokeStyle = shade(col, 0.55); ctx.lineWidth = o.lw || 2; rr(x, y, w, h, rad); ctx.stroke();
  if (o.moss) {
    ctx.fillStyle = o.moss; ctx.beginPath(); ctx.moveTo(x - 1, y - 1);
    for (let mx = x; mx <= x + w + 0.1; mx += 6) { const dd = 2 + CK.r(seed, mx) * 4 + (CK.r(mx, seed) < 0.16 ? 6 : 0); ctx.lineTo(mx, y + dd); }
    ctx.lineTo(x + w + 1, y - 1); ctx.lineTo(x + w + 1, y - 3); ctx.lineTo(x - 1, y - 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(o.moss, 0.35); ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = tint(o.moss, 0.35); ctx.fillRect(x, y - 3, w, 1.6);
  }
};
// planks with grain and nails (a deck, a raft, a box); o.vert: the boards run up and down
CK.planks = (x, y, w, h, col, o) => {
  o = o || {};
  const seed = o.seed || 5, bw = o.board || 14, vert = !!o.vert;
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const n = Math.max(1, Math.round((vert ? w : h) / bw)), s = (vert ? w : h) / n;
  for (let i = 0; i < n; i++) {
    const t = CK.r(seed, i);
    ctx.fillStyle = t < 0.33 ? tint(col, 0.08) : t < 0.66 ? shade(col, 0.07) : col;
    if (vert) ctx.fillRect(x + i * s, y, s, h); else ctx.fillRect(x, y + i * s, w, s);
  }
  ctx.strokeStyle = shade(col, 0.3); ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < n; i++) for (let g = 0; g < 2; g++) {
    const off = s * (0.3 + 0.4 * g) + (CK.r(seed + g, i) - 0.5) * 2;
    if (vert) { const gx = x + i * s + off; ctx.moveTo(gx, y + 2); ctx.bezierCurveTo(gx + 1.5, y + h * 0.3, gx - 1.5, y + h * 0.6, gx + 0.5, y + h - 2); }
    else { const gy = y + i * s + off; ctx.moveTo(x + 2, gy); ctx.bezierCurveTo(x + w * 0.3, gy + 1.5, x + w * 0.6, gy - 1.5, x + w - 2, gy + 0.5); }
  }
  ctx.stroke();
  ctx.strokeStyle = shade(col, 0.5); ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 1; i < n; i++) { if (vert) { ctx.moveTo(x + i * s, y); ctx.lineTo(x + i * s, y + h); } else { ctx.moveTo(x, y + i * s); ctx.lineTo(x + w, y + i * s); } }
  ctx.stroke();
  ctx.strokeStyle = CK.lit(0.22); ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < n; i++) { if (vert) { ctx.moveTo(x + i * s + 1.5, y); ctx.lineTo(x + i * s + 1.5, y + h); } else { ctx.moveTo(x, y + i * s + 1.5); ctx.lineTo(x + w, y + i * s + 1.5); } }
  ctx.stroke();
  if (o.nails !== false) {
    ctx.fillStyle = o.nail || '#5a5560'; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * s;
      if (vert) { ctx.moveTo(x + m + 1.3, y + 4); ctx.arc(x + m, y + 4, 1.3, 0, Math.PI * 2); ctx.moveTo(x + m + 1.3, y + h - 4); ctx.arc(x + m, y + h - 4, 1.3, 0, Math.PI * 2); }
      else { ctx.moveTo(x + 5.3, y + m); ctx.arc(x + 4, y + m, 1.3, 0, Math.PI * 2); ctx.moveTo(x + w - 2.7, y + m); ctx.arc(x + w - 4, y + m, 1.3, 0, Math.PI * 2); }
    }
    ctx.fill();
  }
  ctx.fillStyle = shade(col, 0.2); if (vert) ctx.fillRect(x, y + h - 3, w, 3); else ctx.fillRect(x + w - 3, y, 3, h);
  ctx.restore();
  ctx.strokeStyle = shade(col, 0.55); ctx.lineWidth = o.lw || 1.8; ctx.strokeRect(x, y, w, h);
};
// a metal panel (space station, factory): bevel, inset seams, rivets, scuffs. o: { seam, rivet: false, hazard ('top' or
// 'bottom'), vents, r, lw, seed }
CK.metal = (x, y, w, h, col, o) => {
  o = o || {};
  const seed = o.seed || 9, rad = o.r === undefined ? 3 : o.r;
  ctx.fillStyle = col; rr(x, y, w, h, rad); ctx.fill();
  ctx.save(); rr(x, y, w, h, rad); ctx.clip();
  ctx.fillStyle = shade(col, 0.2); ctx.fillRect(x, y + h - Math.min(6, h * 0.25), w, h);
  ctx.fillStyle = shade(col, 0.1); ctx.fillRect(x + w - Math.min(5, w * 0.15), y, w, h);
  ctx.fillStyle = CK.lit(0.12); ctx.fillRect(x, y, w, Math.min(h * 0.35, 8));
  const seam = o.seam || 40;
  if (seam > 0 && w > seam * 1.2) {
    ctx.strokeStyle = shade(col, 0.35); ctx.lineWidth = 1.4; ctx.beginPath();
    for (let sx = x + seam; sx < x + w - 6; sx += seam) { ctx.moveTo(sx, y + 2); ctx.lineTo(sx, y + h - 2); }
    ctx.stroke();
    ctx.strokeStyle = CK.lit(0.2); ctx.lineWidth = 1; ctx.beginPath();
    for (let sx = x + seam; sx < x + w - 6; sx += seam) { ctx.moveTo(sx + 1.3, y + 2); ctx.lineTo(sx + 1.3, y + h - 2); }
    ctx.stroke();
  }
  if (seam > 0 && h > seam * 1.2) {
    ctx.strokeStyle = shade(col, 0.35); ctx.lineWidth = 1.4; ctx.beginPath();
    for (let sy = y + seam; sy < y + h - 6; sy += seam) { ctx.moveTo(x + 2, sy); ctx.lineTo(x + w - 2, sy); }
    ctx.stroke();
    ctx.strokeStyle = CK.lit(0.2); ctx.lineWidth = 1; ctx.beginPath();
    for (let sy = y + seam; sy < y + h - 6; sy += seam) { ctx.moveTo(x + 2, sy + 1.3); ctx.lineTo(x + w - 2, sy + 1.3); }
    ctx.stroke();
  }
  if (o.hazard) {
    const hy = o.hazard === 'top' ? y : y + h - 7;
    ctx.fillStyle = '#ffcf3a'; ctx.fillRect(x, hy, w, 7);
    ctx.fillStyle = '#3a3440'; ctx.beginPath();
    for (let sx = x - 8; sx < x + w; sx += 12) { ctx.moveTo(sx, hy + 7); ctx.lineTo(sx + 6, hy); ctx.lineTo(sx + 11, hy); ctx.lineTo(sx + 5, hy + 7); }
    ctx.fill();
  }
  if (o.vents && w > 40 && h > 16) {
    const vx = x + w * 0.5 - 12, vy = y + h * 0.5 - 5;
    ctx.fillStyle = shade(col, 0.45); for (let k = 0; k < 4; k++) ctx.fillRect(vx + k * 7, vy, 4, 10);
    ctx.fillStyle = CK.lit(0.2); for (let k = 0; k < 4; k++) ctx.fillRect(vx + k * 7, vy + 10, 4, 1);
  }
  ctx.strokeStyle = CK.lit(0.14); ctx.lineWidth = 1; ctx.beginPath();
  const nsc = Math.max(1, Math.floor(w * h / 2400));
  for (let i = 0; i < nsc; i++) { const sx = x + 6 + CK.r(seed, i) * (w - 12), sy = y + 6 + CK.r(seed, 50 + i) * (h - 12); ctx.moveTo(sx, sy); ctx.lineTo(sx + 5 + CK.r(seed, 90 + i) * 6, sy - 1.5); }
  ctx.stroke();
  ctx.restore();
  if (o.rivet !== false && w > 14 && h > 12) {
    const pts = [[x + 4.5, y + 4.5], [x + w - 4.5, y + 4.5], [x + 4.5, y + h - 4.5], [x + w - 4.5, y + h - 4.5]];
    if (w > 90) for (let sx = x + 40; sx < x + w - 30; sx += 40) { pts.push([sx, y + 4.5]); if (h > 20) pts.push([sx, y + h - 4.5]); }
    if (h > 90) for (let sy = y + 40; sy < y + h - 30; sy += 40) { pts.push([x + 4.5, sy]); if (w > 20) pts.push([x + w - 4.5, sy]); }
    ctx.fillStyle = shade(col, 0.42); ctx.beginPath(); for (const [px, py] of pts) { ctx.moveTo(px + 1.8, py + 0.4); ctx.arc(px, py + 0.4, 1.8, 0, Math.PI * 2); } ctx.fill();
    ctx.fillStyle = tint(col, 0.5); ctx.beginPath(); for (const [px, py] of pts) { ctx.moveTo(px + 0.5, py - 0.5); ctx.arc(px - 0.3, py - 0.5, 0.8, 0, Math.PI * 2); } ctx.fill();
  }
  ctx.strokeStyle = CK.lit(0.3); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + rad, y + 1); ctx.lineTo(x + w - rad, y + 1); ctx.stroke();
  ctx.strokeStyle = shade(col, 0.55); ctx.lineWidth = o.lw || 2; rr(x, y, w, h, rad); ctx.stroke();
};
// a wooden crate: plank faces, a dark frame, a diagonal brace and nails
CK.crate = (x, y, w, h, col, o) => {
  o = o || {};
  if (o.shadow !== false) CK.shadow(x + w / 2 + 2, y + h, w * 0.55, 3.5, 0.2);
  CK.planks(x, y, w, h, col, { board: Math.max(8, h / 3.2), seed: o.seed || 4, nails: false, lw: 2 });
  const f = Math.max(3, Math.min(6, w * 0.12)), fc = shade(col, 0.18);
  ctx.fillStyle = fc; ctx.fillRect(x, y, w, f); ctx.fillRect(x, y + h - f, w, f); ctx.fillRect(x, y, f, h); ctx.fillRect(x + w - f, y, f, h);
  ctx.strokeStyle = fc; ctx.lineWidth = f; ctx.beginPath(); ctx.moveTo(x + f, y + h - f); ctx.lineTo(x + w - f, y + f); ctx.stroke();
  ctx.strokeStyle = CK.lit(0.25); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 1, y + 1.2); ctx.lineTo(x + w - 1, y + 1.2); ctx.moveTo(x + 1.2, y + 1); ctx.lineTo(x + 1.2, y + h - 1); ctx.stroke();
  ctx.fillStyle = '#5c5864'; ctx.beginPath();
  for (const [px, py] of [[x + f / 2, y + f / 2], [x + w - f / 2, y + f / 2], [x + f / 2, y + h - f / 2], [x + w - f / 2, y + h - f / 2]]) { ctx.moveTo(px + 1.3, py); ctx.arc(px, py, 1.3, 0, Math.PI * 2); }
  ctx.fill();
  ctx.strokeStyle = shade(col, 0.6); ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
};
// grass blades along a top edge from x0 to x1 (yAt(x) gives the edge), one path
CK.tufts = (x0, x1, yAt, col, seed, step) => {
  step = step || 7;
  ctx.fillStyle = col; ctx.beginPath();
  for (let x = Math.floor(x0 / step) * step; x < x1; x += step) {
    const h = CK.r(seed, x); if (h < 0.35) continue;
    const bx = x + h * step, by = yAt(bx) + 1, t = 4 + h * 7;
    ctx.moveTo(bx - 2.2, by); ctx.lineTo(bx - 0.6 - h * 2, by - t); ctx.lineTo(bx + 0.4, by); ctx.moveTo(bx + 0.4, by); ctx.lineTo(bx + 2.5 + h, by - t * 0.7); ctx.lineTo(bx + 2.6, by);
  }
  ctx.fill();
};
// a little fossil (a bone or a curled shell) set in soil
CK.fossil = (x, y, kind, col) => {
  col = col || '#efe0c4';
  ctx.lineCap = 'round';
  if (kind % 2) {
    ctx.strokeStyle = shade(col, 0.4); ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x - 11, y + 1); ctx.lineTo(x + 11, y - 2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 11, y + 1); ctx.lineTo(x + 11, y - 2); ctx.stroke();
    ctx.fillStyle = col; ctx.strokeStyle = shade(col, 0.4); ctx.lineWidth = 1;
    for (const [ex, ey] of [[-12, 1], [12, -2]]) for (const s of [-2.2, 2.2]) { ctx.beginPath(); ctx.arc(x + ex, y + ey + s, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = CK.lit(0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 8, y - 0.3); ctx.lineTo(x + 8, y - 2.6); ctx.stroke();
  } else {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = shade(col, 0.45); ctx.lineWidth = 1.4; ctx.beginPath();
    for (let a = 0; a < 12.5; a += 0.3) { const r = 0.8 + a * 0.66; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath();
    for (let a = 4; a < 12.5; a += 0.75) { const r1 = 0.8 + a * 0.66, r2 = 0.8 + (a + 6.28) * 0.66 - 4; ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.lineTo(x + Math.cos(a) * Math.min(9, r2 + 3.5), y + Math.sin(a) * Math.min(9, r2 + 3.5)); }
    ctx.stroke();
    ctx.strokeStyle = shade(col, 0.5); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.lineCap = 'butt';
};
// soil seen from the side under a surface gy(x), from x0 to x1 (ok(x) false = no ground there): a dark humus band,
// layer dashes, grit, roots, shaded pebbles, buried rocks and fossils. For a CK.pic painter (it is a lot of paths).
CK.soil = (x0, x1, gy, ok, soil, seed, o) => {
  o = o || {};
  const lk = { soil }, eggStrip = CK.strip;
  // a dark humus band just under the turf, its lower edge wavy
  ctx.fillStyle = shade(lk.soil, 0.22); ctx.globalAlpha = 0.55; ctx.beginPath();
  let on = false;
  const seg = [];
  for (let x = x0; x <= x1; x += 6) {
    if (!ok(x)) { if (on) { eggStrip(seg, gy); seg.length = 0; on = false; } continue; }
    seg.push(x); on = true;
  }
  if (seg.length) eggStrip(seg, gy);
  ctx.fill(); ctx.globalAlpha = 1;
  // layer texture: short dark and lit dashes along each band of soil
  ctx.strokeStyle = shade(lk.soil, 0.3); ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
  for (const d of [30, 62, 84, 126, 168]) for (let x = x0; x < x1; x += 7) {
    const r = CK.r(x, seed + d); if (r > 0.55 || !ok(x)) continue;
    const y = gy(x) + d + (CK.r(seed, x + d) - 0.5) * 10, l = 3 + r * 10;
    ctx.moveTo(x, y); ctx.lineTo(x + l, y + (gy(x + l) - gy(x)));
  }
  ctx.stroke();
  ctx.strokeStyle = tint(lk.soil, 0.18); ctx.lineWidth = 1.2; ctx.beginPath();
  for (const d of [40, 74, 110, 150]) for (let x = x0; x < x1; x += 9) {
    const r = CK.r(x, seed + d + 1); if (r > 0.4 || !ok(x)) continue;
    const y = gy(x) + d + (CK.r(seed + 1, x + d) - 0.5) * 8, l = 3 + r * 12;
    ctx.moveTo(x, y); ctx.lineTo(x + l, y + (gy(x + l) - gy(x)));
  }
  ctx.stroke();
  // little specks of grit
  ctx.fillStyle = shade(lk.soil, 0.38); ctx.beginPath();
  for (let x = x0; x < x1; x += 5) { if (!ok(x)) continue; const y = gy(x) + 14 + CK.r(x, seed + 9) * 200; ctx.rect(x, y, 1.6, 1.6); }
  ctx.fill();
  ctx.fillStyle = tint(lk.soil, 0.3); ctx.beginPath();
  for (let x = x0 + 2; x < x1; x += 8) { if (!ok(x)) continue; const y = gy(x) + 18 + CK.r(x, seed + 10) * 190; ctx.rect(x, y, 1.3, 1.3); }
  ctx.fill();
  // roots hanging down from the turf, tapering, with a side root
  for (let x = x0; x < x1; x += 46) {
    const r = CK.r(x, seed + 20); if (r > 0.5 || !ok(x)) continue;
    const rx = x + r * 30, ry = gy(rx) + 6, len = 22 + r * 50, bend = (CK.r(seed, x) - 0.5) * 14;
    ctx.strokeStyle = shade(lk.soil, 0.45);
    for (let k = 0; k < 3; k++) {
      ctx.lineWidth = 3 - k; ctx.beginPath();
      ctx.moveTo(rx + bend * k / 3, ry + len * k / 3); ctx.quadraticCurveTo(rx + bend * (k + 0.5) / 3 + 3, ry + len * (k + 0.5) / 3, rx + bend * (k + 1) / 3, ry + len * (k + 1) / 3); ctx.stroke();
    }
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx + bend * 0.3, ry + len * 0.35); ctx.quadraticCurveTo(rx + bend * 0.3 + 8, ry + len * 0.45, rx + bend * 0.3 + 12, ry + len * 0.6); ctx.stroke();
    ctx.strokeStyle = tint(lk.soil, 0.15); ctx.beginPath(); ctx.moveTo(rx - 1, ry + 1); ctx.quadraticCurveTo(rx + bend * 0.15 + 2, ry + len * 0.15, rx + bend * 0.3 - 1, ry + len * 0.3); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // pebbles near the top, in a few stone colours
  const PEB = ['#9a8a7c', '#b3a08a', '#7d6e62', '#a39a92', '#c2ad8e'];
  for (let x = x0; x < x1; x += 19) {
    const r = CK.r(x, seed + 30); if (r > 0.72 || !ok(x)) continue;
    const px = x + r * 14, py = gy(px) + 18 + CK.r(seed, x + 3) * 60;
    CK.pebble(px, py, 2.4 + r * 3.6, (o.peb || PEB)[Math.floor(CK.r(x, 77) * (o.peb || PEB).length)], x + seed);
  }
  // bigger buried rocks deeper down
  for (let x = x0; x < x1; x += 110) {
    const r = CK.r(x, seed + 40); if (r > 0.55 || !ok(x - 20) || !ok(x + 40)) continue;
    // (kept inside the chunk's picture, which reaches 30 px past x1, so a rock is never cut off at a chunk seam)
    const bw = 13 + r * 16, bx = Math.min(x + 20 + r * 50, x1 + 28 - bw * 1.25), by = gy(bx) + 72 + CK.r(seed, x) * 40;
    CK.rock(bx, by, bw, bw * 0.62, (o.peb || PEB)[Math.floor(CK.r(x, 78) * 4)], x + seed, { shadow: false, j: 0.2 });
  }
  // fossils: a little bone or a curled shell
  if (o.fossils !== false)
  for (let x = x0; x < x1; x += 160) {
    const r = CK.r(x, seed + 50); if (r > 0.5 || !ok(x)) continue;
    const fx = Math.min(x + 30 + r * 80, x1 + 12); CK.fossil(fx, gy(fx) + 128 + CK.r(seed, x + 5) * 50, Math.floor(r * 10));
  }
};
// the humus band under the turf for one run of ground (a strip from 3 to about 15 px under the surface)
CK.strip = (xs, gy) => {
  ctx.moveTo(xs[0], gy(xs[0]) + 3);
  for (const x of xs) ctx.lineTo(x, gy(x) + 3);
  for (let i = xs.length - 1; i >= 0; i--) { const x = xs[i]; ctx.lineTo(x, gy(x) + 13 + Math.sin(x * 0.13) * 2 + CK.r(x, 5) * 3); }
  ctx.closePath();
};
// still ground detail painted in chunks of `size` px of world x, each chunk once into a picture (key + its index) and
// copied at (world - cam). gy(x): the surface; the picture spans `above` px over the highest point to `below` px under
// the lowest. paint(x0, x1) draws in world coordinates.
CK.chunks = (key, xa, xb, size, cam, gy, above, below, paint) => {
  for (let i = Math.floor(xa / size); i * size < xb; i++) {
    const x0 = i * size, x1 = x0 + size;
    let lo = Infinity, hi = -Infinity;
    for (let x = x0 - 30; x <= x1 + 30; x += 6) { const y = gy(x); if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
    if (!isFinite(lo)) continue;
    const top = Math.floor(lo - above), bottom = Math.ceil(hi + below), left = x0 - 30;
    CK.pic(key + '|' + i, size + 60, bottom - top, 0, 0, () => { ctx.translate(-left, -top); paint(x0, x1); }, left - cam.x, top - (cam.y || 0));
  }
};
// turf detail along a surface: a lit lip, two-tone blades, clover and tiny flowers (for a CK.chunks painter)
CK.turf = (x0, x1, gy, ok, grass, grassDark, seed) => {
  ctx.strokeStyle = tint(grass, 0.4); ctx.lineWidth = 1.6; ctx.beginPath();
  let on = false;
  for (let x = x0; x <= x1; x += 4) { if (!ok(x)) { on = false; continue; } const y = gy(x) - 0.8; if (on) ctx.lineTo(x, y); else { ctx.moveTo(x, y); on = true; } }
  ctx.stroke();
  CK.tufts(x0, x1, x => (ok(x) ? gy(x) : -1e4), grassDark, seed, 5);
  CK.tufts(x0, x1, x => (ok(x) ? gy(x) : -1e4), tint(grass, 0.15), seed + 1, 6);
  for (let x = x0; x < x1; x += 37) {
    const r = CK.r(x, seed + 3); if (r > 0.35 || !ok(x)) continue;
    const fx = x + r * 30, fy = gy(fx) - 2;
    if (r < 0.15) {
      ctx.fillStyle = shade(grass, 0.1); for (const a of [-2.3, -0.85, -1.57]) { ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 2.6, fy - 3 + Math.sin(a) * 2.6, 2.3, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = shade(grassDark, 0.2); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx, fy - 2); ctx.lineTo(fx, fy + 1); ctx.stroke();
    } else {
      ctx.strokeStyle = grassDark; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(fx, fy + 1); ctx.lineTo(fx + 0.5, fy - 6); ctx.stroke();
      ctx.fillStyle = ['#ffffff', '#ffd75e', '#ff9ec8'][Math.floor(r * 20) % 3]; ctx.beginPath(); ctx.arc(fx + 0.5, fy - 7, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(fx + 0.5, fy - 7, 0.8, 0, Math.PI * 2); ctx.fill();
    }
  }
};
/* ===== end of the rich props kit ===== */

/* ===== 14-1 Egg Rescue (mode 'eggrescue', team; rebuilt Dec 2026) =====
   One long way home with a big egg on a leaf between the two of them. The egg is a real thing: it rolls to the lower end,
   hops when both hop, flies when both lift at the same moment (TOSS!), and rolls off if nobody cares.
     ▲ hop       action: lift your end (both at once = toss the egg)       ▼ carry it low (both = duck)
   1 Fern Hill        a thief trips and the egg lands on your leaf. Hills, a log, a creek, a branch the egg has to fly over.
   2 The Long Necks   over the lake on the backs and necks of two drinking giants, then up a cliff on Grandpa's head.
   3 Steam Terraces   hot vents throw the egg up; six stones ride up and down on geysers.
   4 Red Canyon       Snatch wants his egg back (toss it over him), flyers dive at it (duck), then the T. rex wakes up: RUN!
   5 Stampede         the volcano blows. Ride home on the backs of the herd; the tired ones drop back, so keep moving up.
   6 Home             mother's nest under the first stars.
   A dropped egg bounces (they are tough): walk the leaf under it to scoop it up. Lost for good? Terry flies it back.
   EGGR holds the places, EGGRart the paintings; dinosaurs and views are in dino-kit.js and dino-valley.js. */
const EGGR = (() => {
  // smooth land through a list of points
  const line = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i], u = (x - a) / (c - a); return b + (d - b) * u * u * (3 - 2 * u); } return P[P.length - 1][1]; };
  const fern = line([[-400, 700], [260, 790], [470, 830], [760, 830], [930, 762], [1090, 762], [1250, 830], [1700, 830]]), bank = line([[1768, 830], [2060, 830]]), isle = line([[3884, 830], [4430, 830]]);
  const cliff = line([[4650, 430], [4860, 420], [5300, 420]]), high = line([[6190, 340], [6560, 340], [6800, 420], [7000, 430], [7250, 520], [7500, 610], [8480, 640], [8566, 640]]);
  const c2 = line([[8566, 640], [8900, 640], [9150, 600], [9400, 650], [9660, 650]]), c3 = line([[9742, 650], [10100, 650], [10350, 600], [10620, 640]]), edge = line([[11240, 640], [11500, 640], [11760, 720]]), home = line([[21450, 832], [21640, 832], [21840, 770], [22600, 770]]);
  const L = (id, f, x0, x1, look, depth) => ({ id, f, x0, x1, look, depth: depth || 460 });
  const red = { base: 'desert', body: 'rock', col: '#a9553a', col2: '#86402f', deep: '#35161f', stone: '#d08a5c', top: 'sand', grass: '#eda86a', grass2: '#b5643f' }, green = { base: 'forest', col: '#8a6244', col2: '#694631', deep: '#2a1b24', grass: '#86c04c', grass2: '#3c7a3c', flowers: ['#ffe08a', '#ff9f6b', '#ffffff', '#f7a8c8'] };
  return {
    line, r: 19, D: 128, dMin: 92, dMax: 158, walk: 172, run: 226, hop: 575, g: 1750, eg: 1500, toss: 640, hand: 37, lift: 24, low: 17, water: 905,
    lands: [L('fern', fern, -Infinity, 1700, green), L('bank', bank, 1768, 2060, green), L('isle', isle, 3884, 4430, green), L('cliff', cliff, 4650, 5300, Object.assign({}, green, { base: 'forest', col: '#9a7a5c', col2: '#75563f' }), 760), L('high', high, 6190, 8480, red, 800), L('c2', c2, 8566, 9660, red), L('c3', c3, 9742, 10620, red), L('edge', edge, 11240, 11760, red), L('home', home, 21450, Infinity, Object.assign({}, green, { grass: '#5fae7c', grass2: '#23605a', col: '#5b5360', col2: '#443c4e', deep: '#14101f' }))],
    // solid lumps to hop over, and things only the egg bumps into: [x, w, clear height under it, its thickness]
    logs: [[985, 46, 25, 0], [8160, 44, 26, 1], [9380, 48, 28, 1], [10180, 44, 26, 1]], bars: [[1420, 44, 48, 28, 0], [7730, 44, 50, 28, 1], [8860, 48, 50, 28, 1], [10420, 48, 50, 28, 1]],
    vents: [[4850, 0], [5030, 1.5], [5180, 0.6]], plates: [0, 1, 2, 3, 4, 5].map(i => ({ x: 5310 + i * 147, w: 134, y: 412 - i * 11, ph: i * 1.05 })),
    bronto: [{ x: 2500, y: 1035, s: 190, dir: 1, a: 0 }, { x: 3428, y: 1035, s: 190, dir: -1, a: 1.3 }], gramps: { x0: 4438, x1: 4644, y0: 830, y1: 432 },
    bridge: { x0: 10620, x1: 11240, n: 15, y: 640 }, rex: { at: 7980, x: 7480, end: 11300 }, cks: [330, 1880, 4010, 4700, 6300, 7560, 8640, 9820, 11330],
    herd: { x0: 11830, y: 960, gap: 178, n: 6, back: 92, end: 21330, v: 345 }, nest: 22060,
    // what comes on the way home, by the herd's own clock: b a branch, p a flyer, t the last one is tired, s Snatch, j the ravine
    ride: [['b', 3.6], ['t', 5.6], ['p', 9.2], ['t', 11.6], ['s', 15.2], ['b', 18.6], ['t', 20.2], ['j', 23.6], ['p', 27.4]],
    swoops: [[7060, 1]], thief: [6640, 7300],
  };
})();
(() => {
  const LV = LEVELS.find(l => l.name === 'Egg Rescue');
  for (const k of ['rooms', 'ownHUD', 'signs', 'switches', 'legend', 'medals', 'map']) delete LV[k];
  Object.assign(LV, Land.make(766, 46, m => { m.put(9, 25, '2'); m.put(13, 25, '1'); }), {
    drawn: true, big: true, ownStep: true, noFalls: true, recordName: 'Egg Rescue 2', act: { label: 'lift' }, scenes: ['dinovalley', 'dinocanyon', 'dinoplain', 'dinonight'],
    cam: { zoom: 1.3, min: 0.7, look: 110, pad: [220, 130], y: 0.72, leash: false },
    theme: { scene: 'dinovalley', terrain: { base: 'forest', grass: '#86c04c', grass2: '#3c7a3c' }, skyTop: '#2f8fd0', skyBot: '#fdf1cc', look: { day: 1, sun: [180, 120], sunCol: '#ffe6a8', rays: 0.24, haze: 0.06, hazeCol: '#dff0e0', shadowTint: '#24304a', lightTint: '#fff2d0', rim: 0.6, bloom: 0.34, vignette: 0.3, sat: 1.08 } },
    tip: 'Keep the leaf level. Lift BOTH ends at once and the egg flies!',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd> hop <kbd>F</kbd> lift your end <kbd>S</kbd> carry it low', bo: '<kbd>←</kbd><kbd>→</kbd> walk <kbd>↑</kbd> hop <kbd>/</kbd> lift your end <kbd>↓</kbd> carry it low' },
    signs: [], switches: {},
  });
})();

PICKUP_ART.mango = (c, t) => { c.save(); c.rotate(Math.sin(t * 2) * 0.12); c.fillStyle = '#7a2a1c'; c.beginPath(); c.ellipse(0, 1, 9.6, 10.6, 0.3, 0, 6.3); c.fill(); const g = c.createRadialGradient(3, -3, 1, 0, 1, 11); g.addColorStop(0, '#fff0a0'); g.addColorStop(0.45, '#ffb02e'); g.addColorStop(1, '#ee5a3a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 1, 8.2, 9.2, 0.3, 0, 6.3); c.fill(); c.strokeStyle = '#4a3018'; c.lineWidth = 2; c.beginPath(); c.moveTo(2, -8); c.lineTo(3, -12); c.stroke(); c.fillStyle = '#4fa04c'; c.beginPath(); c.ellipse(7, -11, 5, 2.4, -0.4, 0, 6.3); c.fill(); c.restore(); };

Object.assign(Sfx.extra, {
  egHop() { this.tone(330, 0.1, 'triangle', 0.05, 560); }, egPlop() { this.tone(240, 0.09, 'sine', 0.07, 150); },
  egToss() { this.tone(392, 0.12, 'triangle', 0.07, 784); this.tone(587, 0.16, 'triangle', 0.05, 1175, 0.06); this.noise(0.16, { f: 700, to: 2200, vol: 0.04 }); },
  egCatch() { this.tone(523, 0.08, 'triangle', 0.06, 440); this.tone(784, 0.12, 'sine', 0.04, null, 0.05); },
  egBoing() { this.tone(180, 0.22, 'sine', 0.1, 420); this.tone(300, 0.14, 'triangle', 0.04, 140, 0.1); },
  egScoop() { this.tone(440, 0.08, 'triangle', 0.06, 880); this.tone(660, 0.1, 'triangle', 0.05, 1320, 0.07); },
  egVent() { this.noise(0.6, { f: 1800, to: 500, vol: 0.1 }); }, egWarn() { this.tone(150, 0.14, 'sine', 0.05, 260); },
  egMoo() { this.tone(118, 0.9, 'sawtooth', 0.045, 164); this.tone(176, 0.8, 'sine', 0.05, 130, 0.12); },
  egSqueal() { this.tone(980, 0.16, 'sawtooth', 0.03, 620); this.tone(760, 0.18, 'sawtooth', 0.028, 1150, 0.14); },
  egDizzy() { for (let i = 0; i < 3; i++) this.tone(900 - i * 130, 0.09, 'triangle', 0.035, 700 - i * 120, i * 0.09); },
  egStep() { this.noise(0.16, { f: 130, to: 60, vol: 0.13 }); this.tone(54, 0.18, 'sine', 0.1, 38); },
  egRoar() { this.noise(1.2, { f: 420, to: 90, vol: 0.17 }); this.tone(104, 1.2, 'sawtooth', 0.09, 48); this.tone(156, 0.9, 'square', 0.035, 62, 0.05); },
  egBoom() { this.noise(1.4, { f: 260, to: 50, vol: 0.2 }); this.tone(66, 1.3, 'sine', 0.16, 30); },
  egGallop() { this.noise(0.05, { f: 190, to: 90, vol: 0.055 }); }, egCrack() { this.noise(0.05, { f: 3600, to: 1500, vol: 0.09 }); this.tone(1400, 0.04, 'square', 0.02, 700); },
  egPeep() { this.tone(1200, 0.09, 'triangle', 0.05, 1700); this.tone(1500, 0.12, 'triangle', 0.05, 2100, 0.13); }, egFlap() { this.noise(0.14, { f: 500, to: 260, vol: 0.06 }); },
  egPlank() { this.noise(0.08, { f: 1500, to: 400, vol: 0.09 }); this.tone(210, 0.1, 'triangle', 0.05, 120); },
});

const EGGRart = {
  log(c, w, h, red) { const col = red ? '#8c5642' : '#8a6040'; DINO.tube(c, [[-w * 0.9, -h * 0.5, h * 0.52], [0, -h * 0.52, h * 0.55], [w * 0.9, -h * 0.5, h * 0.5]], col, { n: 14, lw: 2 }); for (const [r, q] of [[0.52, '#3f2a20'], [0.45, '#dcb27a'], [0.3, '#c08f58'], [0.24, '#dcb27a'], [0.1, '#a87444']]) { c.fillStyle = q; c.beginPath(); c.ellipse(w * 0.92, -h * 0.5, h * r * 0.62, h * r, 0, 0, 6.3); c.fill(); } for (let i = 0; i < 7; i++) { c.strokeStyle = Brush.a('#2a1a16', 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-w * 0.8 + i * w * 0.23, -h * (0.3 + (i % 3) * 0.2)); c.lineTo(-w * 0.64 + i * w * 0.23, -h * (0.3 + (i % 3) * 0.2) + 1); c.stroke(); } c.fillStyle = red ? '#9a9a4c' : '#6fae4a'; c.beginPath(); c.moveTo(-w * 0.7, -h + 1); for (let i = 0; i <= 8; i++) c.lineTo(-w * 0.7 + i * w * 0.13, -h + 4 + (i % 2) * 4); c.lineTo(w * 0.34, -h + 0); c.quadraticCurveTo(-w * 0.1, -h - 5, -w * 0.7, -h + 1); c.fill(); if (!red) Brush.mushroom(c, w * 0.42, -h + 2, 15, { cap: '#e2574c' }, 2); },
  // a branch (or a stone lintel) across the way: 0, 0 = the ground under its middle, clear under it by `cl`
  bar(c, w, cl, th, red) {
    if (red) { const st = (x, y, W2, H2, q) => { c.fillStyle = Brush.dark(q, 0.55); rrOn(c, x - 2, y - 2, W2 + 4, H2 + 4, 9); c.fill(); const g = c.createLinearGradient(x, y, x + W2, y + H2); g.addColorStop(0, Brush.lite(q, 0.18)); g.addColorStop(1, Brush.dark(q, 0.24)); c.fillStyle = g; rrOn(c, x, y, W2, H2, 8); c.fill(); c.strokeStyle = Brush.a(Brush.dark(q, 0.6), 0.5); c.lineWidth = 1.6; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + 4, y + H2 * i / 4); c.lineTo(x + W2 - 5, y + H2 * i / 4 + 2); c.stroke(); } c.fillStyle = 'rgba(255,226,170,0.45)'; rrOn(c, x + 3, y + 2, W2 - 6, 3, 1.5); c.fill(); };
      st(-w * 0.5 - 30, -cl - th * 0.2, 26, cl + 20, '#a9543c'); st(w * 0.5 + 6, -cl - th * 0.2, 26, cl + 20, '#96482f'); st(-w * 0.5 - 36, -cl - th - 4, w + 72, th + 4, '#bd6a48'); c.fillStyle = 'rgba(20,10,16,0.4)'; c.fillRect(-w * 0.5 - 34, -cl - 3, w + 68, 3); for (let i = 0; i < 5; i++) Brush.fern(c, -w * 0.5 - 20 + i * 24, -cl - th, 22, { leaf: '#8a9a4a' }, i); return; }
    // a giant fallen tree, seen from its cut end, propped up on its own broken limb
    DINO.tube(c, [[w * 1.5, 14, 11], [w * 1.1, -cl * 0.5, 12], [w * 0.5, -cl - th * 0.5, 13]], '#6d4a34', { n: 10, lw: 2 }); DINO.tube(c, [[-w * 1.5, 10, 9], [-w * 1.05, -cl * 0.5, 10], [-w * 0.4, -cl - th * 0.4, 11]], '#5f4030', { n: 10, lw: 2 });
    DINO.tube(c, [[w * 3.4, -cl - th * 2.9, 15], [w * 1.8, -cl - th * 1.6, 17], [w * 0.2, -cl - th * 0.62, 18]], '#7b5439', { n: 14, lw: 2 });
    for (const [r, q] of [[0.62, '#3a261c'], [0.56, '#8a6040'], [0.48, '#e2ba82'], [0.36, '#c99a62'], [0.3, '#e2ba82'], [0.17, '#c08f58'], [0.11, '#e8c48e']]) { c.fillStyle = q; c.beginPath(); c.ellipse(0, -cl - th * 0.5, w * r, th * r * 1.12, 0, 0, 6.3); c.fill(); }
    c.fillStyle = '#6fae4a'; c.beginPath(); c.moveTo(-w * 0.5, -cl - th * 0.8); c.quadraticCurveTo(0, -cl - th * 1.5, w * 0.52, -cl - th * 0.8); for (let i = 0; i <= 6; i++) c.lineTo(w * 0.5 - i * w * 0.166, -cl - th * 0.86 + (i % 2) * 7); c.fill(); for (let i = 0; i < 4; i++) Brush.fern(c, w * (0.7 + i * 0.6), -cl - th * (1.5 + i * 0.42), 30, { leaf: '#5fae4c' }, i);
  },
  plate(c, w) { c.fillStyle = '#4a3a3c'; c.beginPath(); c.moveTo(-w / 2 - 1, -1); c.lineTo(w / 2 + 1, -1); c.lineTo(w / 2 - 12, 25); c.lineTo(-w / 2 + 14, 27); c.fill(); const g = c.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, '#d8c0a0'); g.addColorStop(1, '#8a6a5a'); c.fillStyle = g; c.beginPath(); c.moveTo(-w / 2 + 1, 1); c.lineTo(w / 2 - 1, 1); c.lineTo(w / 2 - 14, 23); c.lineTo(-w / 2 + 16, 25); c.fill(); c.fillStyle = '#f4e6c8'; rrOn(c, -w / 2, -2, w, 5, 2.5); c.fill(); c.strokeStyle = 'rgba(90,60,50,0.55)'; c.lineWidth = 1.6; for (const x of [-0.24, 0.08, 0.3]) { c.beginPath(); c.moveTo(x * w, 4); c.lineTo(x * w + 6, 13); c.lineTo(x * w - 2, 22); c.stroke(); } c.fillStyle = '#7fb45c'; for (const x of [-0.42, -0.1, 0.36]) { c.beginPath(); c.ellipse(x * w, 0, 11, 3, 0, 0, 6.3); c.fill(); } },
  vent(c) { c.fillStyle = '#5c4640'; c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(-20, -14, -12, -13); c.lineTo(12, -13); c.quadraticCurveTo(22, -14, 36, 6); c.fill(); c.fillStyle = '#c8a888'; c.beginPath(); c.moveTo(-30, 6); c.quadraticCurveTo(-18, -11, -11, -11); c.lineTo(10, -11); c.quadraticCurveTo(18, -10, 30, 6); c.fill(); c.fillStyle = '#ffe9c4'; c.beginPath(); c.ellipse(0, -11, 13, 4.4, 0, 0, 6.3); c.fill(); c.fillStyle = '#3a2a34'; c.beginPath(); c.ellipse(0, -10.6, 9.6, 3, 0, 0, 6.3); c.fill(); c.fillStyle = '#e2a25c'; for (const [x, y, r] of [[-20, 1, 4], [19, 2, 5], [8, -4, 3]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.5, 0, 0, 6.3); c.fill(); } },
  plank(c) { Brush.boards(c, -21, -6, 42, 13, '#9a6a44', 3, { row: 13 }); c.strokeStyle = '#3a2620'; c.lineWidth = 2; c.strokeRect(-21, -6, 42, 13); c.strokeStyle = '#d9b978'; c.lineWidth = 3.4; for (const x of [-15, 15]) { c.beginPath(); c.moveTo(x, -8); c.lineTo(x, 9); c.stroke(); } },
  post(c) { DINO.tube(c, [[0, 40, 11], [2, -20, 9], [0, -64, 8]], '#7a5238', { n: 10, lw: 2 }); c.strokeStyle = '#d9b978'; c.lineWidth = 4; for (const y of [-52, -46, -10]) { c.beginPath(); c.moveTo(-9, y); c.lineTo(10, y + 3); c.stroke(); } },
  branch(c) { DINO.tube(c, [[210, -150, 24], [110, -96, 19], [20, -40, 14], [-46, -18, 8]], '#5c3a32', { n: 20, lw: 2.4 }); for (let i = 0; i < 26; i++) { const u = (i * 0.618) % 1; Brush.leaf(c, -56 + u * 190, -20 - u * 74 + (i % 5) * 7, 34 + (i % 4) * 5, 1.2 + (i % 7) * 0.24, ['#a8702f', '#c98a3a', '#8a5a30', '#e0a850'][i % 4]); } },
};

MODES.eggrescue = {
  medals: { bronze: 'Bring the egg home to its mother', goals: [{ key: 'time', gold: 200, silver: 330 }, { key: 'mangos', gold: 42, silver: 24, more: true, word: 'mango', words: 'mangos' }, { key: 'drops', gold: 4, silver: 12, word: 'dropped egg' }] },
  medalValues() { const st = G.mst; return { mangos: Pickups.got, drops: st.drops }; },
  stats() { const st = G.mst; return [['Mangos', Pickups.got + ' of ' + Pickups.total], ['Eggs dropped', st.drops], ['Best toss', st.best ? st.best + ' in a row' : 'none']]; },
  music() { const st = G.mst; return { song: st && (st.rex.on && st.phase === 'rex' || st.phase === 'ride') ? 'eggrun' : 'eggwalk' }; },

  // ---------- setting up
  setup(st) {
    const E = EGGR; DINO.erupt = 0;
    Object.assign(st, { phase: 'walk', part: -1, t: 0, lock: 2.5, drops: 0, falls: 0, tosses: 0, best: 0, ck: 0, words: [], reset: null, S: [], shake: 0, tilt: 0, swoops: [], sw: 0, thN: 0, slowT: 0, end: 0, told: {},
      H: [0, 1].map(i => ({ id: i, x: i ? 280 : 408, y: 800, vx: 0, vy: 0, bvx: 0, on: null, coy: 0, lift: 0, low: 0, flick: 0, jb: 0, act: false, jump: false, inX: 0, stun: 0 })),
      egg: { m: 'thief', x: 900, y: 700, vx: 0, vy: 0, s: 0, v: 0, rot: 0, t: 0, sq: 0, crack: 0 }, th: { m: 'intro', x: 1000, y: 0, vx: -300, vy: 0, t: 0, dir: -1 },
      vents: E.vents.map(([x, ph]) => ({ x, ph, t: ph })), plates: E.plates.map(q => ({ ...q, Y: q.y })), bronto: E.bronto.map(b => ({ ...b, n: 0, look: 0 })), gramps: { y: E.gramps.y0, up: 0, moo: false },
      planks: Array.from({ length: E.bridge.n }, (_, i) => ({ x: E.bridge.x0 + 20.6 + i * 41.3, y: 640, f: 0, v: 0, t: -1 })), rex: { on: false, done: false, x: E.rex.x, y: 640, run: 0, jaw: 0, t: 0, step: 0 }, volcano: 0,
      herd: { on: false, x: E.herd.x0, v: 0, t: 0, i: 0, list: [], haz: [], stop: false }, baby: null });
    this.gather(st); const land = id => E.lands.find(l => l.id === id); this.land = x => { const l = E.lands.find(l => x >= l.x0 && x <= l.x1); return l ? l.f(x) : null; };
    st.ground = E.lands.map(l => Slope.make({ f: l.f, x0: l.x0, x1: l.x1, look: l.look, id: 'egg' + l.id, depth: l.depth, deco: (c, x, y, h) => this.deco(c, x, y, h, l) }));
    const pf = x => 960 + Math.sin(x / 210) * 5, rv = E.ravine = [19400, 19740]; st.plain = [[11690, rv[0]], [rv[1], Infinity]].map(([a, b], i) => Slope.make({ f: pf, x0: a, x1: b, look: { base: 'desert', body: 'earth', col: '#a8683c', col2: '#85492f', deep: '#3a1a22', top: 'grass', grass: '#e6a84c', grass2: '#a8622c', flowers: ['#fff0b0', '#ff9a5a'] }, id: 'eggplain' + i, depth: 430 }));
    st.S0 = E.lands.map(l => ({ k: 'land', solid: true, x0: l.x0, x1: l.x1, f: l.f, vx: 0 })).concat(E.logs.map(([x, w, h]) => ({ k: 'log', solid: true, x0: x - w / 2, x1: x + w / 2, f: X => this.land(X) - h, vx: 0 })));
    st.bars = E.bars.map(([x, w, cl, th]) => { const y = land(x < 1800 ? 'fern' : x < 8400 ? 'high' : x < 9700 ? 'c2' : 'c3').f(x); return { x, w, x0: x - w / 2, x1: x + w / 2, y1: y - cl, y0: y - cl - th, y }; });
    // mangos: some to walk through, some only a good toss can reach
    const M = (n, x0, y0, x1, y1, up) => Pickups.line('mango', n, x0, y0, x1, y1, up), A = (x, d) => (this.land(x) || 830) - d;
    M(3, 600, 740, 700, 740, 14); M(3, 955, 640, 1035, 640, 16); M(2, 1395, 690, 1445, 690, 0); M(2, 1700, 748, 1768, 748, 24); M(4, 2370, 770, 2640, 770, 8); M(2, 2940, 690, 3020, 690, 22); M(3, 3420, 660, 3560, 660, 24); M(3, 4120, 700, 4230, 700, 20); M(3, 4840, 280, 4900, 250, 0); M(3, 5500, 330, 5800, 300, 20); M(3, 6320, 180, 6440, 180, 18); M(2, 6900, 360, 6960, 370, 0); M(3, 7380, 430, 7480, 470, 0);
    M(3, 8200, 560, 8330, 560, 0); M(2, 8545, 552, 8590, 552, 16); M(3, 8850, 510, 8950, 510, 12); M(3, 9500, 575, 9620, 575, 0); M(2, 9680, 560, 9720, 560, 0); M(4, 10700, 575, 11100, 575, 0); st.herdM = Pickups.total;
    M(3, 14300, 730, 14480, 730, 14); M(3, 16200, 740, 16400, 740, 14); M(4, 19420, 600, 19720, 600, 34); M(3, 20500, 730, 20680, 730, 14); M(3, 21700, 720, 21860, 640, 0);
    this.dress(st);
  },
  gather(st) { const E = EGGR.herd; st.herd.list = Array.from({ length: E.n }, (_, i) => this.trike(st, i, i * E.gap)); },
  trike(st, i, off) { return { i, off, to: off, x: EGGR.herd.x0 + off, y: EGGR.herd.y, ph: i * 1.7, dv: 0, tired: 0, j: -1, col: ['#c9803e', '#7f9a5c', '#b8614a', '#5f93a0', '#c99a4a', '#9a6a8a'][i % 6], frill: ['#b34a3c', '#d9a43c', '#3f7f8a', '#e08a4a', '#8f4a6a', '#5a8a4c'][i % 6] }; },
  deco(c, x, y, h, l) {
    if (l.id === 'fern' || l.id === 'bank' || l.id === 'isle' || l.id === 'cliff' || l.id === 'home') { const nt = l.id === 'home', P = nt ? { leaf: ['#2f7a68', '#3f8f74', '#2a6a5c'][h % 3] } : { leaf: ['#4f9f45', '#6db84c', '#3f8f48'][h % 3] }; if (h % 5 < 2) Brush.fern(c, x, y + 4, 26 + h % 24, P, h); else if (h % 11 === 3) Brush.rock(c, x, y + 5, 18 + h % 16, { mid: nt ? '#5f6a7c' : '#a39a86' }, h); else if (h % 13 === 5) Brush.mushroom(c, x, y + 2, 15 + h % 8, { cap: nt ? '#5fd0c0' : '#e2574c' }, h); else if (h % 17 === 7 && Math.round(x / 30) % 4 === 0) DINO.horsetail(c, x, y + 3, 60 + h % 40, nt ? { stem: '#3f7a6a', leaf: '#4f9a80' } : {}, h); }
    else { if (h % 7 === 1) Brush.rock(c, x, y + 6, 18 + h % 24, { mid: '#b0644a' }, h); else if (h % 9 === 2) Brush.fern(c, x, y + 3, 24 + h % 14, { leaf: '#8f9c4c' }, h); else if (h % 23 === 5) DINO.bones(c, x, y + 4, 30 + h % 14); }
  },
  dress(st) {
    const A = EGGRart, P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'eg' + key, paint, o), g = x => this.land(x);
    EGGR.logs.forEach(([x, w, h, red]) => P('mid', x, g(x) + 3, [-w * 1.6, -h - 22, w * 1.6, 12], 'log' + w + red, c => A.log(c, w * 0.62, h + 3, red)));
    EGGR.bars.forEach(([x, w, cl, th, red]) => P('back', x, g(x), red ? [-90, -120, 90, 20] : [-110, -180, 190, 30], 'bar' + w + cl + red, c => A.bar(c, w, cl, th, red)));
    EGGR.vents.forEach(([x]) => P('mid', x, g(x) + 5, [-40, -20, 40, 12], 'vent', A.vent));
    for (const [x, s, k] of [[150, 330, 1], [560, 250, 2], [840, 360, 3], [1180, 280, 4], [1610, 320, 5], [1900, 260, 6], [4000, 300, 7], [4300, 230, 8], [4760, 260, 9], [5120, 330, 10], [21560, 300, 11], [21760, 250, 12]]) P('back', x, g(x) + 8, [-s * 0.6, -s * 1.1, s * 0.6, 14], 'palm' + k, c => (k % 4 === 0 ? DINO.cycad(c, 0, 0, s * 0.55, { leaf: x > 9000 ? '#2f7a68' : '#4fa04c' }, k) : Brush.tree(c, 0, 0, s, { leaf: x > 9000 ? '#2c6a62' : ['#5fae4c', '#7fc05a', '#4f9f4a'][k % 3], trunk: '#7a5638' }, k, k % 4 === 1 ? 'oak' : 'palm')), { sway: 0.012 });
    for (const [x, s, k] of [[6420, 90, 1], [6980, 70, 2], [7420, 100, 3], [8300, 80, 4], [8700, 100, 5], [9250, 70, 6], [9560, 100, 7], [10280, 90, 8], [11360, 110, 9]]) P('back', x, g(x) + 6, [-s, -s * 1.2, s, 14], 'red' + k, c => (k % 3 ? Brush.rock(c, 0, 0, s, { mid: '#9a4a38' }, k + 3) : DINO.cycad(c, 0, 0, s, { leaf: '#8a9a46' }, k)));
    P('back', 7250, 540, [-150, -160, 170, 30], 'bones', c => DINO.bones(c, 0, 0, 130)); P('back', 8980, 648, [-160, -170, 170, 30], 'bones', c => DINO.bones(c, 0, 0, 130));
    for (const x of [EGGR.bridge.x0 - 14, EGGR.bridge.x1 + 14]) { P('mid', x, 640, [-16, -78, 18, 46], 'post', A.post); }
    P('front', 1240, 850, [-90, -80, 90, 30], 'ff', c => { for (let i = 0; i < 7; i++) Brush.frond(c, (i - 3) * 9, 20, 78, -1.57 + (i - 3) * 0.32, '#2f7a3c', i); }); P('front', 4160, 850, [-90, -80, 90, 30], 'ff', c => { for (let i = 0; i < 7; i++) Brush.frond(c, (i - 3) * 9, 20, 78, -1.57 + (i - 3) * 0.32, '#2f7a3c', i); });
    P('back', EGGR.nest, 770, [-150, -60, 150, 70], 'nest0', c => DINO.nest(c, 240, { part: -1 })); P('front', EGGR.nest, 770, [-150, -40, 150, 90], 'nest1', c => DINO.nest(c, 240, { part: 1 }));
    EGGR.cks.slice(1).forEach((x, i) => { if (g(x)) P('back', x, g(x) + 3, [-24, -60, 24, 8], 'ck' + (x > 6000 ? 1 : 0), c => { DINO.tube(c, [[0, 4, 13], [-2, -20, 11], [1, -40, 8]], x > 6000 ? '#a8604a' : '#9a9484', { n: 8, lw: 2 }); c.save(); c.translate(0, -20); c.scale(0.36, 0.36); c.fillStyle = 'rgba(20,16,30,0.35)'; circleOn(c, 0, 0, 25); c.fill(); DINO.egg(c, 17); c.restore(); }); });
  },

  // ---------- what there is to stand on, this very moment
  brontoPts(b) { const k = b.s / 100, n = b.n; return { k, tail: [[-242, -95, 4], [-196, -95, 9], [-150, -93, 15], [-106, -87, 23], [-66, -80, 30]], neck: [[46, -85, 24], [92, -98 + n * 0.3, 16], [142, -107 + n * 0.7, 13], [190, -109 + n, 12.5]] }; },
  surfaces(st) {
    const L = st.S0.slice(), E = EGGR;
    for (const b of st.bronto) { if (Math.abs(b.x - st.mid) > 1300) continue; const q = this.brontoPts(b), P = q.tail.concat([[-26, -74, 36], [14, -74, 37]], q.neck, [[196, -110 + b.n, 13], [226, -108 + b.n, 11]]).map(([x, y, r]) => [b.x + b.dir * x * q.k, b.y + (y - r) * q.k + 2]); if (b.dir < 0) P.reverse(); L.push({ k: 'bronto', b, x0: P[0][0], x1: P[P.length - 1][0], f: this.poly(P), vx: 0 }); }
    if (Math.abs(st.mid - 4540) < 1200) L.push({ k: 'gramps', x0: E.gramps.x0, x1: E.gramps.x1 + 4, f: x => st.gramps.y + Math.abs(x - 4540) * 0.03, vx: 0 });
    if (Math.abs(st.mid - 5700) < 1400) for (const q of st.plates) L.push({ k: 'plate', q, x0: q.x, x1: q.x + q.w, f: () => q.Y, vx: 0 });
    if (Math.abs(st.mid - 10900) < 1400) for (const q of st.planks) if (q.f < 12) L.push({ k: 'plank', q, x0: q.x - 21, x1: q.x + 21, f: () => q.y + q.f, vx: 0 });
    if (st.phase === 'herd' || st.phase === 'ride' || st.phase === 'home') for (const m of st.herd.list) L.push({ k: 'trike', m, x0: m.x - 74, x1: m.x + 58, f: x => m.y - EGGR.herd.back + Math.abs(x - m.x + 8) * 0.04, vx: m.vx || 0 });
    return L;
  },
  poly: P => x => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i], u = clamp((x - a) / (c - a), 0, 1); return b + (d - b) * u; } return P[P.length - 1][1]; },
  at(st, x, y0, y1) { let b = null, by = Infinity; for (const s of st.S) { if (x < s.x0 || x > s.x1) continue; const y = s.f(x); if (y >= y0 && y <= y1 && y < by) { b = s; by = y; } } return b && { s: b, y: by }; },
  wall(st, x, y) { for (const s of st.S0) if (x >= s.x0 && x <= s.x1 && s.f(x) < y - 18) return true; return false; },

  // ---------- a carrier
  carrier(st, c, dt) {
    const E = EGGR, p = G.players[c.id], lock = st.lock > 0 || st.phase === 'nest', fast = st.phase === 'rex' ? E.run : E.walk;
    const press = !lock && c.act && !c.was; c.was = c.act; c.flick = press ? 0.3 : Math.max(0, c.flick - dt); if (press) { const e = st.egg; if (e.m === 'leaf' && !(st.H[1 - c.id].flick > 0)) { e.v += (c.id ? 70 : -70); Sfx.play('egPlop', c.id); } }
    c.lift = approach(c.lift, c.act && !lock ? 1 : 0, dt * 9); c.low = approach(c.low, c.down && !lock && !c.act ? 1 : 0, dt * 9);
    const jp = !lock && c.jump && !c.wasJ; c.wasJ = c.jump; c.jb = jp ? 0.13 : Math.max(0, c.jb - dt);
    const w = lock ? 0 : c.inX * fast * (c.low > 0.5 ? 0.84 : 1); c.vx = approach(c.vx, w, dt * (c.on ? 1500 : 900));
    if (c.fly) { const f = c.fly, u = Math.min(1, f.t += dt / f.d), m = f.m; c.x = f.x + (m.x - 8 - f.x) * u; c.y = f.y + (m.y - E.herd.back - f.y) * u - Math.sin(u * 3.1416) * 130; c.vx = 0; c.bvx = m.vx || 0; if (u >= 1) { c.fly = null; c.on = null; c.vy = 60; } return; }
    let nx = c.x + (c.vx + c.bvx) * dt; if (this.wall(st, nx + Math.sign(c.vx) * 8, c.y)) { nx = c.x; c.vx = 0; if (!c.on) c.bvx = 0; } c.x = nx;
    if (c.jb > 0 && (c.on || c.coy < 0.1)) { c.jb = 0; c.on = null; c.coy = 1; c.vy = -E.hop + Math.min(0, c.svy || 0) * 0.5; c.hopT = st.t; Sfx.play('egHop', c.id); FX.dust(c.x, c.y, 0, 3); }
    if (c.on) {
      const q = this.at(st, c.x, c.y - 18, c.y + 16); if (q) { c.svy = c.on === q.s || c.on.k === q.s.k ? (q.y - c.y) / dt : 0; c.y = q.y; c.on = q.s; c.bvx = q.s.vx; c.coy = 0; c.vy = 0; }
      else { c.on = null; c.coy = 0; c.vy = 0; c.hopT = -9; }
    } else {
      c.coy += dt; if (c.coy < 0.075 && c.vy === 0) return; if (!c.jump && c.vy < -260 && c.hopT > 0) c.vy += 2600 * dt; c.vy = Math.min(900, c.vy + E.g * dt); const ny = c.y + c.vy * dt;
      if (c.vy > -60) { const q = this.at(st, c.x, c.y - 9, ny + 2); if (q) { if (c.vy > 380) FX.dust(c.x, q.y, 0, 4); c.on = q.s; c.y = q.y; c.bvx = q.s.vx; c.coy = 0; c.svy = 0; if (q.s.k === 'trike') q.s.m.dip = Math.min(9, c.vy / 60); if (q.s.k === 'plate') q.s.q.dip = 5; c.vy = 0; return; } }
      c.y = ny;
    }
  },
  hands(c) { return c.y - EGGR.hand - c.lift * EGGR.lift + c.low * EGGR.low; },
  leash(st) { // the leaf only stretches so far; it never drags a friend along
    const [F, B] = st.H, E = EGGR, air = !F.on || !B.on, d = F.x - B.x, hi = E.dMax + (air ? 44 : 0); if (F.fly || B.fly) return;
    if (d > hi) { let k = d - hi; const fo = F.vx + F.bvx > B.vx + B.bvx && F.vx > 0, bo = B.vx < 0; if (fo && !bo) { F.x -= k; F.vx = Math.min(F.vx, Math.max(0, B.vx)); } else if (bo && !fo) { B.x += k; B.vx = Math.max(B.vx, Math.min(0, F.vx)); } else { F.x -= k / 2; B.x += k / 2; } }
    if (d < E.dMin) { const k = E.dMin - d; if (F.vx < 0 && B.vx <= 0) { F.x += k; F.vx = 0; } else if (B.vx > 0 && F.vx >= 0) { B.x -= k; B.vx = Math.min(B.vx, F.vx); } else { F.x += k / 2; B.x -= k / 2; } }
  },

  // ---------- the egg
  leafY(st, x) { const [F, B] = st.H, u = clamp((x - B.x) / Math.max(1, F.x - B.x), 0, 1); return st.hb + (st.hf - st.hb) * u + st.sag * 4 * u * (1 - u); },
  word(s, x, y, col, size) { for (const w of G.particles) if (w.kind === 'word' && w.life > 0.12) w.life = 0.12; FX.word(s, x, y, col, size); },
  toss(st) {
    const e = st.egg, [F, B] = st.H; e.m = 'air'; e.vy = -EGGR.toss + Math.min(0, st.lvy) * 0.3; e.vx = Math.max((F.vx + B.vx) / 2 + st.bvx, F.inX > 0 || B.inX > 0 ? st.bvx + 150 : -1e9); e.toss = true; F.flick = B.flick = 0; e.sq = -0.2; st.tosses++; st.run = (st.run || 0) + 1; st.best = Math.max(st.best, st.run);
    Sfx.play('egToss'); FX.ring(e.x, e.y + 16, 40, '#fff2c0', 4, 0.3); FX.leaves(e.x, e.y + 14, 5); this.word('TOSS!', e.x, e.y - 34, '#ffe27a', 24); Cam.kick(0, -4);
  },
  drop(st, why) { const e = st.egg; if (e.m === 'leaf') { e.vx = st.mvx + st.bvx + e.v; e.vy = -90; } e.m = 'loose'; e.t = 0; e.bn = 0; if (e.free > 0) return; e.free = 1.2; st.drops++; st.run = 0; this.word(why || 'Whoops!', e.x, e.y - 30, '#ffd0a0', 22); },
  eggStep(st, dt) {
    const e = st.egg, E = EGGR, [F, B] = st.H, r = E.r; e.t += dt; e.free = Math.max(0, (e.free || 0) - dt); e.sq *= Math.exp(-dt * 9); const ox = e.x;
    if (e.m === 'leaf') {
      const D = F.x - B.x, sl = (st.hf - st.hb) / Math.max(60, D), still = F.vx === 0 && B.vx === 0 ? 1 : 0;
      e.v += (sl * E.eg * 0.42 - e.s * 5 - e.v * (1.7 + still) - st.acc * 0.1) * dt; e.v += (Math.random() - 0.5) * (st.shake * 900 + 26) * dt * 8; e.s += e.v * dt; e.x = st.mid + e.s; const y = this.leafY(st, e.x) - r; const vy = st.lvy;
      if (F.flick > 0 && B.flick > 0) { e.y = y; this.toss(st); }
      else if (e.vy !== undefined && e.vy + E.eg * dt < vy - 60 && e.vy < -120) { e.m = 'air'; e.vx = st.mvx + st.bvx + e.v * 0.5; e.toss = false; }
      else { e.y = y; e.vy = vy; if (Math.abs(e.s) > D / 2 - 1) this.drop(st); }
      // a branch across the way holds the egg, and so the two of them
      if (e.m === 'leaf') for (const b of st.bars) if (e.x + r > b.x0 && e.x < b.x && e.y + r > b.y0 && e.y - r < b.y1) { const k = e.x + r - b.x0; if (k < 40) { F.x -= Math.min(k, 6); B.x -= Math.min(k, 6); F.vx = Math.min(0, F.vx); B.vx = Math.min(0, B.vx); st.bar = b; e.v = Math.min(e.v, 0); e.x -= Math.min(k, 6); } }
    } else if (e.m === 'air' || e.m === 'loose') {
      const near = e.m === 'air'; e.vy = Math.min(1000, (e.vy || 0) + E.eg * dt); if (near) e.vx += (clamp((st.mid - e.x) * 4, -120, 120) + st.mvx + st.bvx - e.vx) * Math.min(1, dt * 3.2);
      let nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
      for (const b of st.bars) if (nx + r > b.x0 && nx - r < b.x1 && ny + r > b.y0 && ny - r < b.y1) { if (e.y + r <= b.y0 + 9 && e.vy > 0) { ny = b.y0 - r; e.vy = 0; e.vx = Math.max(e.vx, 90); } else if (e.x < b.x) nx = b.x0 - r; else nx = b.x1 + r; }
      e.x = nx; e.y = ny;
      // back on the leaf?
      const D = F.x - B.x, u = (e.x - B.x) / D, ly = this.leafY(st, e.x), scoop = e.m === 'loose' && e.t > 0.35 && F.on && B.on && Math.abs(st.mid - e.x) < 34 && Math.abs(e.y + r - (F.y + B.y) / 2) < 40;
      if (scoop) { e.m = 'air'; e.toss = false; e.vy = -330; e.y = Math.min(e.y, ly - r - 4); e.vx = st.mvx + st.bvx; Sfx.play('egScoop'); this.word('Got it!', e.x, e.y - 24, '#c8f7a0', 20); FX.dust(e.x, F.y, 0, 5); }
      else if (u > 0.02 && u < 0.98 && e.y + r >= ly - 1 && e.y + r < ly + 30 && e.vy > st.lvy - 40 && (e.m === 'air' || e.t > 0.4 && e.y + r < Math.min(F.y, B.y) - 20)) {
        const hit = e.vy - st.lvy; e.y = ly - r; e.s = e.x - st.mid; e.v = clamp((e.vx - st.mvx - st.bvx) * 0.35, -70, 70); e.m = 'leaf'; e.vy = st.lvy; e.sq = Math.min(0.24, hit / 2600); st.sagV = Math.min(160, hit * 0.24); if (e.toss) { Sfx.play('egCatch'); if (hit > 380) FX.leaves(e.x, ly, 4); st.nice = st.t; } e.toss = false;
      } else {
        const q = this.at(st, e.x, e.y + r - 12 - Math.max(0, e.vy * dt), e.y + r + 3);
        if (q && e.vy >= -40) { if (e.m === 'air') this.drop(st); e.y = q.y - r; const sl = (q.s.f(e.x + 6) - q.s.f(e.x - 6)) / 12; if (e.vy > 150) { e.vy *= -0.42; e.bn++; Sfx.play('egBoing'); FX.dust(e.x, q.y, 0, 6); e.sq = 0.2; if (e.bn === 1) { Cam.kick(0, 5); e.crackFx = 0.2; } } else e.vy = 0; e.vx += (sl * 700 - (e.vx - q.s.vx) * 2.4) * dt; if (Math.abs(e.vx - q.s.vx) < 90) e.vx = q.s.vx + (e.vx - q.s.vx) * Math.exp(-dt * 3); }
        else if (e.y > (st.phase === 'ride' || st.phase === 'herd' ? E.herd.y - 24 : e.x < 4430 ? E.water : 1240)) { if (e.m === 'air') this.drop(st, 'Whoops!'); if (e.x < 4430 && e.y > E.water - 10) FX.splash(e.x, E.water, 1); this.terry(st); }
        if (this.wall(st, e.x + Math.sign(e.vx) * r * 0.7, e.y + r) && !(q && q.s.solid)) { e.x = ox; e.vx *= -0.4; }
      }
      if (e.m === 'loose' && (e.t > (st.phase === 'ride' ? 2.6 : 7) || st.phase === 'rex' && e.t > 1.1 || Math.abs(e.x - st.mid) > 620)) this.terry(st);
    } else if (e.m === 'terry') {
      const k = st.terry; k.t += dt; if (k.t < 1.15) { const u = k.t / 1.15; k.x = st.mid + (1 - u) * 420; k.y = Math.min(F.y, B.y) - 210 - Math.sin(u * 3) * 40; e.x = k.x; e.y = k.y + 44; } else { e.m = 'air'; e.toss = false; e.vx = st.mvx + st.bvx; e.vy = 40; k.go = true; Sfx.play('egPeep'); }
    } else if (e.m === 'stolen' || e.m === 'thief') { const h = st.th; e.x = h.x + h.dir * 52; e.y = h.y - 72; }
    e.rot += (e.x - ox - st.bvx * dt) / r * (e.m === 'leaf' ? 0.55 : 0.9); if (e.m === 'leaf') e.rot *= Math.exp(-dt * 2.2);
    if (st.terry && st.terry.go) { st.terry.t += dt; st.terry.x += (st.bvx + 260) * dt; st.terry.y -= 150 * dt; if (st.terry.t > 4) st.terry = null; }
  },
  terry(st) { const e = st.egg; e.m = 'terry'; e.t = 0; e.vy = 0; st.terry = { t: 0, x: st.mid + 420, y: 300 }; Sfx.play('egFlap'); if (!st.told.terry) { st.told.terry = true; HUD.say('Terry brings it back', 2.4); } },

  // ---------- giants, stones, steam
  machines(st, dt) {
    const E = EGGR, [F, B] = st.H, on = k => c => c.on && c.on.k === k, t = st.t;
    for (const b of st.bronto) { const here = st.H.some(c => c.on && c.on.b === b), n = -4 + Math.sin(t * 1.05 + b.a) * 17; b.n += (n - b.n) * Math.min(1, dt * 3); b.look = approach(b.look, here ? 1 : 0, dt * 2); if (here && !b.said) { b.said = true; Sfx.play('egMoo'); } }
    const g = st.gramps, both = on('gramps')(F) && on('gramps')(B); if (both && g.up <= 0 && st.egg.m === 'leaf') { g.go = true; if (!g.moo) { g.moo = true; Sfx.play('egMoo'); FX.splash(4470, E.water, 1.6); this.word('Hold on!', st.mid, F.y - 100, '#ffe9b0', 22); } } if (!both && g.up < 1 && !on('gramps')(F) && !on('gramps')(B) && F.x < 4640) g.go = false;
    g.up = clamp(g.up + dt * (g.go ? 0.2 : -0.3), 0, 1); const u = g.up * g.up * (3 - 2 * g.up); g.y = E.gramps.y0 + (E.gramps.y1 - E.gramps.y0) * u + (g.up > 0 && g.up < 1 ? 0 : Math.sin(t * 1.4) * (g.up ? 1 : 3));
    for (const q of st.plates) { q.dip = (q.dip || 0) * Math.exp(-dt * 6); q.Y = q.y + Math.sin(t * 1.25 + q.ph) * 40 + q.dip; }
    for (const v of st.vents) {
      const was = v.k; v.t = (v.t + dt) % 3.5; v.k = v.t < 1.9 ? 'q' : v.t < 2.8 ? 'w' : 'p'; if (Math.abs(v.x - st.mid) > 700) continue; const y = this.land(v.x); if (v.k !== was) { if (v.k === 'w') Sfx.play('egWarn'); if (v.k === 'p') { Sfx.play('egVent'); FX.smoke(v.x, y - 20, 8, 'rgba(255,255,255,0.8)', 16); } }
      if (v.k === 'p') { const e = st.egg; if ((e.m === 'leaf' || e.m === 'air' && e.y > y - 100) && Math.abs(e.x - v.x) < 30 && v.t < 3.2 && !(v.hit > st.t)) { v.hit = st.t + 1; e.m = 'air'; e.vy = -780; e.vx = st.mvx + st.bvx; e.toss = true; this.word('Wheee!', e.x, e.y - 30, '#ffffff', 22); } for (const c of st.H) if (c.on && Math.abs(c.x - v.x) < 22 && v.t < 3) { c.on = null; c.vy = -470; c.hopT = -9; c.coy = 1; } }
    }
    for (const q of st.planks) if (q.t >= 0) { q.t += dt; if (q.t > 0.18) { q.v += 1500 * dt; q.f += q.v * dt; } }
  },
  // Snatch, who thinks the egg is his
  thief(st, dt) {
    const h = st.th, e = st.egg, E = EGGR; if (!h) return; h.t += dt; const gy = (this.land(h.x) || h.y || 830), run = () => { h.x += h.vx * dt; h.y = gy; };
    if (h.m === 'intro') { run(); e.x = h.x + h.dir * 40; e.y = h.y - 66; if (h.x < 640) { h.m = 'trip'; h.t = 0; Sfx.play('egSqueal'); FX.dust(h.x, h.y, -1, 9); FX.hit(h.x - 20, h.y - 8, { k: 0.5, col: '#ffe9c0' }); e.m = 'air'; e.toss = true; e.free = 3; const T2 = 1.05; e.vx = (st.mid - e.x) / T2; e.vy = (800 - e.y) / T2 - 0.5 * E.eg * T2; e.fly = true; this.word('Whoa!', h.x, h.y - 110, '#ffd35c', 24); } }
    else if (h.m === 'trip') { h.x -= Math.max(0, 1 - h.t * 1.6) * 260 * dt; h.y = this.land(h.x) || 830; if (h.t > 1.9) { h.m = 'flee'; h.t = 0; h.dir = 1; h.vx = 330; Sfx.play('egSqueal'); this.word('Hey! My egg!', h.x, h.y - 100, '#d9b8ff', 20); } }
    else if (h.m === 'flee') { h.vx = approach(h.vx, 420 * h.dir, dt * 700); run(); if (!Cam.see(h.x, h.y - 40, 160) || h.t > 5) st.th = null; }
    else if (h.m === 'run') { run(); const d = Math.abs(h.x - e.x); if (d < 230) { h.m = 'crouch'; h.t = 0; h.vx = 0; Sfx.play('egSqueal'); } }
    else if (h.m === 'crouch') { h.y = gy; if (Math.abs(h.x - e.x) < 150) h.x += dt * 150; if (h.t > 0.62) { h.m = 'leap'; h.t = 0; h.x0 = h.x; h.y0 = h.y; h.tx = st.mid - 210; h.tip = false; Sfx.play('egToss'); } }
    else if (h.m === 'leap') {
      const T2 = 0.78, u = Math.min(1, h.t / T2); h.tx = Math.min(h.tx, st.mid - 200); h.x = h.x0 + (h.tx - h.x0) * u; const y1 = this.land(h.x) || h.y0; h.y = h.y0 + (y1 - h.y0) * u - Math.sin(u * 3.1416) * 62;
      if (!h.tip && (e.m === 'leaf' || e.m === 'air') && Math.abs(h.x - 30 - e.x) < 42 && Math.abs(h.y - 60 - e.y) < 40) { e.m = 'stolen'; e.t = 0; h.tip = true; st.drops++; st.run = 0; this.word('Snatched!', e.x, e.y - 40, '#ffb0a0', 24); Sfx.play('egSqueal'); }
      if (u >= 1) { h.t = 0; if (e.m === 'stolen') { h.m = 'dizzy'; h.dz = 0.9; e.m = 'loose'; e.t = 0; e.bn = 0; e.free = 1; e.vx = -40; e.vy = -260; e.y = h.y - 60; this.word('Bonk!', h.x, h.y - 90, '#ffe27a', 22); } else { h.m = 'dizzy'; h.dz = 1.6; this.word('Missed!', h.x, h.y - 90, '#c8f7a0', 24); Sfx.play('egDizzy'); st.missed = (st.missed || 0) + 1; } FX.dust(h.x, h.y, 0, 10); FX.hit(h.x, h.y - 6, { k: 0.5 }); }
    } else if (h.m === 'dizzy') { h.y = gy; h.x -= Math.max(0, 1 - h.t * 3) * 160 * dt; if (h.t > h.dz) { h.m = 'flee'; h.t = 0; h.dir = -1; h.vx = -120; } }
  },
  flyers(st, dt) { // they come in low over the leaf: carry it low to slip under
    const e = st.egg, fy = (st.H[0].y + st.H[1].y) / 2;
    for (const q of st.swoops) {
      q.t += dt; q.x += (st.bvx - q.v) * dt; const d = q.x - st.mid, want = d > 0 ? fy - 67 - Math.min(230, Math.max(0, d - 70) * 0.62) : fy - 67 - Math.min(260, -d * 0.5); q.y += (want - q.y) * Math.min(1, dt * 9);
      if (!q.hit && e.m === 'leaf' && Math.abs(q.x - e.x) < 30 && Math.abs(q.y - e.y) < 29) { q.hit = true; this.drop(st, 'Knocked off!'); e.vx = st.bvx - 150; e.vy = -260; FX.hit(e.x, e.y, { k: 0.5, col: '#fff0c0' }); FX.leaves(e.x, e.y, 6, ['#c98a5a', '#e8b88a']); }
      if (!q.gone && d < -40) { q.gone = true; if (!q.hit) this.word('Ducked!', st.mid, fy - 90, '#c8f7a0', 20); }
    }
    st.swoops = st.swoops.filter(q => q.x > st.mid - 900);
  },
  swoop(st) { st.swoops.push({ x: st.mid + 640, y: st.H[0].y - 330, v: 330, t: 0, c: st.sw++ % 3 }); Sfx.play('egSqueal'); },

  // ---------- the chase
  chase(st, dt) {
    const r = st.rex, E = EGGR, back = Math.min(st.H[0].x, st.H[1].x); if (r.done && !r.on) return;
    if (!r.on) {
      if (st.mid > 7600 && !st.told.rum) { st.told.rum = 1; st.rumT = 0; } if (st.told.rum) { st.rumT += dt; if (Math.floor(st.rumT / 0.95) > r.step && st.mid < E.rex.at) { r.step++; Sfx.play('egStep'); fxShake(0.12 + r.step * 0.03); st.shake = Math.max(st.shake, 0.4); Cam.kick(0, 5); } }
      if (st.mid > E.rex.at) { r.on = true; r.t = 0; r.x = Cam.view().x - 420; st.phase = 'rex'; Sfx.play('egRoar'); HUD.chapter('RUN!', 'Keep the egg on the leaf'); fxShake(0.4); st.shake = 1; }
      return;
    }
    r.t += dt; const end = E.bridge.x0 - 210, nose = r.x + 235, gap = back - nose; let v = gap > 420 ? 330 : gap > 250 ? 250 : gap > 110 ? 212 : 180; if (r.t < 1.1) v = 520; if (r.x > end - 4) { v = 0; r.x = end; } r.v = approach(r.v || 0, v, dt * 900); r.x = Math.min(end, r.x + r.v * dt); const was = Math.floor(r.run / Math.PI); r.run += r.v * dt / 62;
    if (Math.floor(r.run / Math.PI) !== was && r.v > 60) { Sfx.play('egStep'); fxShake(0.1); st.shake = Math.max(st.shake, 0.22); FX.dust(r.x + 20, this.rexY(r.x), 0, 6); }
    r.jaw = approach(r.jaw, r.t < 1.6 || gap < 150 || r.roar > 0 ? 1 : 0.25 + 0.2 * Math.sin(st.t * 3), dt * 4); r.roar = Math.max(0, (r.roar || 0) - dt); if (r.t > 1.6 && r.v > 60 && st.t > (r.next || 0)) { r.next = st.t + 4.4; r.roar = 0.9; Sfx.play('egRoar'); st.shake = 0.9; }
    if (gap < 6 && !st.reset && r.v > 0) { Sfx.play('egBoom'); this.word('CHOMP!', back, st.H[0].y - 90, '#ffb0a0', 32); this.fail(st, ''); return; }
    // the bridge comes down behind the last one over
    if (back > E.bridge.x0 + 60) for (const q of st.planks) if (q.t < 0 && back > q.x + 74) { q.t = 0; Sfx.play('egPlank'); }
    if (r.x >= end - 4 && back > E.bridge.x1 + 20 && !r.sad) { r.sad = st.t; r.done = true; st.phase = 'walk'; st.quake = 0; Sfx.play('egDizzy'); this.word('Phew!', st.mid, st.H[0].y - 100, '#c8f7a0', 26); st.lands = 1; }
  },
  rexY(x) { const y = this.land(x); if (y !== null) return y; for (let d = 10; d < 90; d += 10) { const a = this.land(x - d); if (a !== null) return a - 26; } return 640; },

  // ---------- the stampede
  herdStep(st, dt) {
    const h = st.herd, E = EGGR.herd; if (st.phase !== 'herd' && st.phase !== 'ride' && st.phase !== 'home') return;
    if (st.phase === 'herd') { for (const m of h.list) { m.x = E.x0 + m.off; m.vx = 0; m.y = E.y + (m.dip = (m.dip || 0) * Math.exp(-dt * 6)); m.air = 0; } this.tossUp(st); if (st.H.every(c => c.on && c.on.k === 'trike')) { st.goT = (st.goT || 0) + dt; if (st.goT > 0.5) { st.phase = 'ride'; h.t = 0; Sfx.play('egRoar'); Sfx.play('egBoom'); HUD.chapter('Stampede!', 'Move up when they tire'); st.shake = 0.7; fxShake(0.4); Lumen.flash('#ff9a4a', 0.5); } } else st.goT = 0; return; }
    const front = () => h.list.reduce((a, b) => (b.off > a.off ? b : a)), left = E.end - front().x; if (st.phase === 'ride' && left < 0) { st.phase = 'home'; Sfx.play('roundWin'); }
    const vmax = Math.min(E.v, Math.sqrt(Math.max(0, 2 * 240 * (left + 40)))); h.v = st.phase === 'home' ? 0 : approach(h.v, vmax, dt * (vmax < h.v ? 900 : 190)); h.x += h.v * dt; h.t += dt; const [ra, rb] = EGGR.ravine;
    for (const m of h.list) {
      if (m.tired) { m.tired += dt; m.dv = approach(m.dv, m.tired > 1.5 ? -95 : -26, dt * 70); m.off += m.dv * dt; } else if (Math.abs(m.to - m.off) > 1) m.off += clamp(m.to - m.off, -190, 190) * Math.min(1, dt * 2.2);
      const x = h.x + m.off, was = Math.sin(m.ph); m.vx = dt > 0 ? (x - m.x) / dt : 0; m.x = x; m.ph += dt * (h.v * 0.0355); m.dip = (m.dip || 0) * Math.exp(-dt * 6); if (h.v > 60 && was < 0 && Math.sin(m.ph) >= 0) { if (Cam.see(m.x, m.y, 0)) Sfx.play('egGallop'); if (Math.random() < 0.8) FX.dust(m.x - 40, E.y, -1, 3, 'rgba(236,190,130,0.7)'); }
      let jy = 0; const L = 520, x0 = ra - 90; if (m.x > x0 && m.x < x0 + L) { const u = (m.x - x0) / L; jy = Math.sin(u * 3.1416) * 128; if (!m.jumped) { m.jumped = true; FX.dust(m.x, E.y, 0, 8, 'rgba(236,190,130,0.8)'); } } m.air = jy; m.y = E.y - jy - Math.abs(Math.sin(m.ph)) * 7 * Math.min(1, h.v / 200) + m.dip;
    }
    h.list = h.list.filter(m => m.x > Cam.view().x - 900 || !m.tired);
    // the ravine in slow motion
    const mx = st.mid; if (mx > ra - 60 && mx < rb + 40 && !st.told.slow) { st.told.slow = true; this.word('JUMP!', st.mid, st.H[0].y - 110, '#ffe27a', 34); } if (!G.manual && !reduceMotion) G.slow = mx > ra - 60 && mx < rb + 30 ? 0.5 : 1;
    // what comes next
    const n = EGGR.ride[h.i]; if (n && h.t >= n[1] && st.phase === 'ride') {
      h.i++; const back = st.H.map(c => (c.on && c.on.m ? c.on.m.off : 1e9)).reduce((a, b) => Math.min(a, b)), X = st.mid;
      if (n[0] === 'b') h.haz.push({ k: 'b', x: X + 1500, hit: false }); if (n[0] === 's') h.haz.push({ k: 's', x: X + 1500, hit: false, t: 0 }); if (n[0] === 'p') this.swoop(st);
      if (n[0] === 't') { const bo = back < 1e8 ? back : Math.min(...h.list.map(m => m.off)); let k = 0; for (const m of h.list) if (m.off <= bo + 10 && !m.tired) { m.tired = 0.001; k++; } let f = front(); for (let i = 0; i < Math.max(1, k); i++) { const m = this.trike(st, h.list.length + h.i * 3 + i, f.off + 900); m.to = f.off + E.gap * (i + 1); m.x = h.x + m.off; h.list.push(m); } Sfx.play('egMoo'); }
    }
    const e = st.egg, by = E.y - E.back; for (const q of h.haz) {
      const d = q.x - e.x; if (q.k === 'b' && !q.hit && e.m === 'leaf' && Math.abs(d) < 26) { const f = (st.H[0].y + st.H[1].y) / 2; if (Math.abs(e.y - (f - 67)) < 29) { q.hit = true; this.drop(st, 'Knocked off!'); e.vx = st.bvx - 160; e.vy = -300; FX.leaves(q.x, e.y, 22, ['#c98a3a', '#e0a850', '#8a5a30']); FX.hit(e.x, e.y, { k: 0.5 }); } else if (!q.ok) { q.ok = true; FX.leaves(q.x, by - 80, 14, ['#c98a3a', '#e0a850', '#8a5a30']); this.word('Ducked!', st.mid, f - 90, '#c8f7a0', 20); } }
      if (q.k === 's') { const dd = q.x - st.mid; if (dd < 190 && q.t === 0) { q.t = 0.001; Sfx.play('egSqueal'); } if (q.t > 0 && q.t < 3) { q.t += dt; q.jx = q.x - Math.min(q.t, 0.9) * 190; q.jy = by - 34 - Math.sin(Math.min(1, q.t / 0.8) * 3.1416) * 26 + Math.max(0, q.t - 0.5) ** 2 * 900; if (!q.hit && !q.ok && e.m !== 'terry' && e.m !== 'loose' && Math.abs(q.jx - 24 - e.x) < 40 && Math.abs(q.jy - 28 - e.y) < 42) { q.hit = true; this.drop(st, 'Knocked off!'); e.vx = st.bvx - 200; e.vy = -330; FX.hit(e.x, e.y, { k: 0.6 }); Sfx.play('egSqueal'); } else if (!q.hit && !q.ok && q.jx < st.mid - 90) { q.ok = true; this.word('Missed!', st.mid, by - 120, '#c8f7a0', 26); Sfx.play('egDizzy'); } } }
    }
    h.haz = h.haz.filter(q => q.x > st.mid - 1200);
    this.tossUp(st);
  },

  tossUp(st) {
    const h = st.herd, E = EGGR.herd;
    // fallen off? the herd tosses you back up
    for (const c of st.H) if (!c.fly && c.y > E.y - 14 && c.x > 11700 && c.x < 21440) { const m = h.list.filter(m => !m.tired).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0]; if (!m) continue; const o = st.H[1 - c.id]; let T2 = m; if (o.on && o.on.m && !o.on.m.tired) T2 = h.list.find(q => Math.abs(q.off - o.on.m.off - (c.id ? -E.gap : E.gap)) < 60 && !q.tired) || o.on.m; c.fly = { x: c.x, y: c.y, t: 0, d: 0.7, m: T2 }; c.on = null; Sfx.play('egBoing'); FX.hit(c.x, c.y - 10, { k: 0.5 }); this.word('Up you go!', c.x, c.y - 50, '#ffe27a', 20); }
  },

  fail(st, why) { if (st.reset) return; st.falls++; st.reset = { t: 0, done: false }; if (why) this.word(why, st.mid, Math.min(st.H[0].y, st.H[1].y) - 60, '#bfe9ff', 26); },
  goBack(st) {
    const x = EGGR.cks[st.ck]; st.H.forEach((c, i) => Object.assign(c, { x: x + (i ? -64 : 64), vx: 0, vy: 0, bvx: 0, on: null, coy: 1, fly: null, lift: 0, low: 0 })); st.H.forEach(c => (c.y = (this.land(c.x) || this.land(x) || 830) - 2)); st.swoops = []; st.S = this.surfaces(st);
    Object.assign(st.egg, { m: 'leaf', s: 0, v: 0, x, vy: 0, t: 0, rot: 0 }); st.terry = null; if (st.th) st.th = null; st.mid = x;
    if (st.phase === 'rex') { Object.assign(st.rex, { x: x - 800, v: 0, t: 0.8 }); st.planks.forEach(q => { q.t = -1; q.f = q.v = 0; }); } if (x === 4010) { st.gramps.up = 0; st.gramps.go = false; }
    G.players.forEach(p => { const c = st.H[p.id]; p.x = c.x - 11; p.y = c.y - 26; }); Cam.reset();
  },

  // ---------- every tick
  step(dt) {
    const st = G.mst, E = EGGR, [F, B] = st.H, ps = G.players, e = st.egg; st.t += dt; st.lock = Math.max(0, st.lock - dt); if (st.lock > 0 && e.m === 'leaf') st.lock = 0; st.bar = null;
    if (st.reset) { const r = st.reset; r.t += dt; if (r.t > 0.5 && !r.done) { r.done = true; this.goBack(st); } if (r.t > 1) st.reset = null; if (r.t < 0.5) for (const c of st.H) { c.vy = Math.min(300, c.vy + 900 * dt); } }
    for (const c of st.H) { const i = ps[c.id].input; c.act = !!i.act; c.jump = !!i.jump; c.down = !!i.down; c.inX = (i.right ? 1 : 0) - (i.left ? 1 : 0); ps[c.id].pendingAct = ps[c.id].pendingJump = false; ps[c.id].jumpBuf = 0; }
    st.mid = (F.x + B.x) / 2; this.machines(st, dt); this.chase(st, dt); this.herdStep(st, dt); this.thief(st, dt); this.flyers(st, dt); st.S = this.surfaces(st);
    if (!(st.reset && !st.reset.done)) for (const c of st.H) this.carrier(st, c, dt); this.leash(st);
    st.mid = (F.x + B.x) / 2; const mv = (F.vx + B.vx) / 2; st.acc = clamp((mv - (st.mvx || 0)) / dt, -1500, 1500); st.mvx = mv; st.bvx = (F.bvx + B.bvx) / 2; st.shake *= Math.exp(-dt * 2.6);
    const hf = this.hands(F), hb = this.hands(B), lm = (hf + hb) / 2; st.lvy = st.lm === undefined || st.reset ? 0 : clamp((lm - st.lm) / dt, -700, 900); st.lm = lm; st.hf = hf; st.hb = hb;
    st.sagV = (st.sagV || 0) + (((e.m === 'leaf' ? 8 : 2) - (st.sag || 0)) * 260 - (st.sagV || 0) * 15) * dt; st.sag = clamp((st.sag || 0) + st.sagV * dt, -6, 20);
    if (!(st.reset && !st.reset.done) && e.m !== 'nest') this.eggStep(st, dt);
    for (const c of st.H) { const p = ps[c.id]; p.x = c.x - p.w / 2; p.y = c.y - p.h; p.vx = c.vx; p.vy = c.vy; p.grounded = !!c.on; p.face = c.inX ? c.inX : c.id ? 1 : c.vx < -20 ? -1 : 1; }
    // together, in the air
    if (!F.on && !B.on && F.hopT > 0 && Math.abs(F.hopT - B.hopT) < 0.16 && !st.tog) { st.tog = true; if (st.t - (st.togT || -9) > 5) { st.togT = st.t; this.word('Together!', st.mid, F.y - 96, '#ffffff', 18); } } if (F.on && B.on) st.tog = false;
    for (const q of Pickups.list) if (!q.by && (e.m === 'leaf' || e.m === 'air') && Math.abs(e.x - q.x) < 32 && Math.abs(e.y - q.y) < 36) { q.by = ps[0]; Pickups.got++; Sfx.play('coin'); FX.sparks(q.x, q.y, 6, '#ffc83a'); }
    Pickups.step(); this.story(st, dt);
  },
  story(st, dt) {
    const E = EGGR, [F, B] = st.H, e = st.egg, x = st.mid, back = Math.min(F.x, B.x);
    for (let i = st.ck + 1; i < E.cks.length; i++) if (back > E.cks[i] && F.on && B.on) { st.ck = i; if (this.land(E.cks[i])) { FX.glint(E.cks[i], this.land(E.cks[i]) - 26, '#fff2c0', 14); Sfx.play('egPeep'); } }
    if (!st.reset && st.phase !== 'ride' && st.phase !== 'herd') for (const c of st.H) { const low = c.x < 4430 ? E.water + 34 : c.x > 11700 ? 1e9 : 1080; if (c.y > low) { if (c.x < 4430) { FX.splash(c.x, E.water, 2); Sfx.play('splash'); } this.fail(st, c.x < 4430 ? 'Splash!' : 'Whoops!'); break; } }
    const at = [500, 2010, 4700, 6450], names = [['Fern Hill', 'Keep the leaf level'], ['The Long Necks', 'Mind their heads'], ['Steam Terraces', 'Up you go'], ['Red Canyon', 'Somebody wants the egg back']]; for (let i = st.part + 1; i < 4; i++) if (x >= at[i]) { st.part = i; HUD.chapter(...names[i]); }
    if (x > 6420 && x < 11000 && C.scene === 'dinovalley') { DINO.toScene('dinocanyon'); Lumen.look({ sun: [640, 150], sunCol: '#ffd9a0', hazeCol: '#f0b888', shadowTint: '#3a2030', lightTint: '#ffe6c0' }); }
    e.crack = st.phase === 'home' || st.phase === 'nest' ? 4 : st.phase === 'ride' ? 3 : x > 7900 ? 2 : x > 4700 ? 1 : 0; if (e.crack !== e.was) { if (e.was !== undefined) { Sfx.play('egCrack'); FX.sparks(e.x, e.y, 8, '#fff6d8', null, 1, 160); e.sq = 0.2; } e.was = e.crack; }
    if (e.crack > 1 && Math.sin(st.t * 1.7) > 0.985 && !st.reset) { e.sq = 0.1; e.v += (Math.random() - 0.5) * 24; }
    const th = E.thief[st.thN]; if (th && x > th && !st.th && e.m === 'leaf') { st.thN++; st.th = { m: 'run', x: x + 640, y: 400, vx: -290, vy: 0, t: 0, dir: -1 }; }
    const sw = E.swoops[st.sk || 0]; if (sw && x > sw[0]) { st.sk = (st.sk || 0) + 1; this.swoop(st); }
    if (st.rex.done && x > 11330 && !st.told.volc) { st.told.volc = true; Sfx.play('egBoom'); fxShake(0.6); st.shake = 1; Lumen.flash('#ff8a3a', 0.8); DINO.toScene('dinoplain'); Lumen.look({ sun: [300, 372], sunCol: '#ffd07a', rays: 0.08, rim: 0.75, haze: 0.03, mist: 0, sat: 1.2, contrast: 1.12, hazeCol: '#f09a5a', shadowTint: '#3a1c3c', lightTint: '#fff0d8', dayCol: '#fff6ee' }); st.phase = 'herd'; HUD.chapter('The Volcano!', 'Hop onto the herd'); }
    if (st.told.volc) DINO.erupt = approach(DINO.erupt, x > 21000 ? 0 : 1, dt * 0.8); if (st.herd.t > 24.5 && !st.told.night) { st.told.night = true; DINO.toScene('dinonight'); Lumen.look({ sun: [730, 130], sunCol: '#fff0d0', rays: 0.16, day: 0.84, dayCol: '#dfe8ff', hazeCol: '#8fa8b8', shadowTint: '#101c3c', lightTint: '#fff0d0', vignette: 0.42 }); }
    Cam.cfg.zoom += ((st.phase === 'ride' ? 1.06 : st.phase === 'rex' ? 1.05 : st.phase === 'nest' ? (st.end < 2.6 ? 1.62 : 1.2) : x > 1950 && x < 4660 ? (st.gramps.go ? 0.86 : 1.02) : x > 5250 && x < 6250 ? 1.12 : 1.26) - Cam.cfg.zoom) * Math.min(1, dt * 1.3); Cam.lead = st.phase === 'rex' ? { x: st.H[1].x - 300, y: st.H[1].y - 150 } : st.phase === 'nest' ? { x: E.nest + (st.end < 2.6 ? 20 : 150), y: st.end < 2.6 ? 752 : 700 } : null;
    if (x > E.nest - 74 && e.m === 'leaf' && st.phase !== 'nest') { st.phase = 'nest'; st.end = 0; e.m = 'nest'; e.t = 0; st.from = [e.x, e.y]; HUD.chapter('Home', 'Your turn, little one'); Sfx.play('egScoop'); }
    if (st.phase === 'nest') {
      const t0 = st.end; st.end += dt; const t = st.end, was = s => t0 < s && t >= s; if (t < 0.7) { const u = t / 0.7; e.x = st.from[0] + (E.nest - st.from[0]) * u; e.y = st.from[1] + (752 - st.from[1]) * u - Math.sin(u * 3.14) * 40; } else { e.x = E.nest; e.y = 752; }
      if (was(1.1) || was(1.6) || was(2) || was(2.3)) { Sfx.play('egCrack'); e.sq = 0.22; FX.sparks(e.x, e.y - 10, 8, '#fff6d8', null, 1, 180); e.crack = 5; } if (was(2.7)) { st.baby = 0.001; Sfx.play('egPeep'); Sfx.play('roundWin'); FX.shards(e.x, e.y - 14, 16, ['#fff6dc', '#e8d8a8', '#5fa88a'], 300); FX.flash(e.x, e.y - 10, 60, '#fff6d8', 0.2); FX.ring(e.x, e.y - 10, 120, '#ffe9b0', 8, 0.6); } if (st.baby) st.baby = Math.min(1, st.baby + dt * 1.6);
      if (was(3.6)) Sfx.play('egMoo'); if (t > 3 && Math.random() < dt * 5) FX.word('♥', E.nest + (Math.random() - 0.5) * 120, 690, '#ff8a9a', 18 + Math.random() * 12); if (t > 6) levelClear();
    }
  },

  // ---------- drawing
  sp: (key, w, h, ox, oy, paint, k) => artSprite('egg' + key, w, h, ox, oy, paint, k || 1.5),
  back() {
    const st = G.mst, t = G.clock, V = Cam.view(), E = EGGR; if (!st.H) return;
    // Mother, waiting at home
    if (V.x + V.w > 21700) { const k = 3.1, dn = st.phase === 'nest' ? clamp(st.end - 2.9, 0, 1) : 0, u = dn * dn * (3 - 2 * dn), sw = Math.sin(t * 0.8) * 5; ctx.save(); ctx.translate(E.nest + 395, 806); ctx.scale(-1, 1); DINO.bronto(ctx, k * 100, { col: '#5f9a8c', belly: '#cfe3b4', t, mood: 'happy', shut: u > 0.95 && st.end > 4.4, gaze: [0.7, 0.6], headA: 0.34 + u * 0.5, neck: [[46, -88, 22], [80, -128 + u * 22, 15], [92 + u * 8, -166 + u * 60 + sw * 0.3, 11.5], [82 + u * 14, -190 + u * 104 + sw, 10]] }); ctx.restore(); }
    // Grandpa: his neck comes up behind the bank
    if (V.x < 5000 && V.x + V.w > 4100) { const g = st.gramps, x = 4478, y = g.y + 58, S = ctx; DINO.tube(S, [[4210, 1330, 118], [4290, 1130 + (y - 880) * 0.2, 92], [4372, 960 + (y - 880) * 0.55, 74], [4424, y + 70, 62], [x, y, 56]], '#6f8f9c', { belly: '#d3dcc0', n: 34, lw: 3, over: (q, P) => DINO.spots(q, P.slice(4, 30), 'rgba(48,72,92,0.5)', 5, 22, 0.3) }); }
    Props.draw('back');
  },
  draw() {
    const st = G.mst; if (!st.H) return; DINO.fade(); const t = G.clock, V = Cam.view(), E = EGGR, W1 = V.x + V.w, e = st.egg; ctx.save();
    // the lake, and the two who drink there
    const lake = (part) => { if (V.x > 4500 || W1 < 1650) return; for (const [a, b] of [[1690, 1780], [2040, 3920], [4400, 4660]]) { const x0 = Math.max(a, V.x - 10), x1 = Math.min(b, W1 + 10); if (x1 < x0) continue; const y = E.water, g = ctx.createLinearGradient(0, y, 0, y + 190); g.addColorStop(0, part ? 'rgba(150,226,232,0.55)' : '#7fd0dc'); g.addColorStop(1, part ? 'rgba(20,80,120,0.85)' : '#1f6a94'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, V.y + V.h + 20); for (let x = x0; x <= x1 + 13; x += 14) ctx.lineTo(Math.min(x, x1), y + (part ? 9 : -4) + Math.sin(x * 0.03 + t * (part ? 1.7 : -1.2)) * 3.4); ctx.lineTo(x1, V.y + V.h + 20); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = part ? 2.4 : 1.4; ctx.beginPath(); for (let x = x0; x <= x1 + 13; x += 14) ctx.lineTo(Math.min(x, x1), y + (part ? 9 : -4) + Math.sin(x * 0.03 + t * (part ? 1.7 : -1.2)) * 3.4); ctx.stroke(); if (part) { ctx.lineCap = 'round'; ctx.lineWidth = 2; for (let i = Math.floor(x0 / 70); i * 70 < x1; i++) { const h = hash(i, 5), X = i * 70 + Math.sin(t * 0.6 + i) * 9, a2 = 0.25 + 0.3 * Math.sin(t * 1.8 + h); if (a2 < 0.1 || X < x0 + 12 || X + 40 > x1 - 12) continue; ctx.strokeStyle = 'rgba(255,255,255,' + a2 + ')'; ctx.beginPath(); ctx.moveTo(X, y + 24 + h % 60); ctx.lineTo(X + 14 + h % 24, y + 24 + h % 60); ctx.stroke(); } } } };
    lake(0);
    for (const b of st.bronto) if (b.x + 520 > V.x && b.x - 520 < W1) { const q = this.brontoPts(b); ctx.save(); ctx.translate(b.x, b.y); if (b.dir < 0) ctx.scale(-1, 1); DINO.bronto(ctx, b.s, { col: b.dir > 0 ? '#5fa88a' : '#c98a5a', belly: b.dir > 0 ? '#cfe3b4' : '#f1ddb0', t: t + b.a, tail: q.tail, neck: q.neck, headA: -b.n * 0.004, gaze: b.look > 0.5 ? [-0.7, -0.8] : [0.5, 0.2], chew: b.look < 0.5 }); ctx.restore(); }
    lake(1);
    // the plain and its ravine
    if (W1 > 11600) { const [ra, rb] = E.ravine; if (V.x < rb + 40 && W1 > ra - 40) { const g = ctx.createLinearGradient(0, 960, 0, 1380); g.addColorStop(0, '#5a2a30'); g.addColorStop(0.5, '#2a1424'); g.addColorStop(1, '#ff7a2e'); ctx.fillStyle = g; ctx.fillRect(ra - 6, 962, rb - ra + 12, 460); Lumen.lamp((ra + rb) / 2, 1180, 420, '#ff8a3a', 0.9); } for (const s of st.plain) s.draw(); }
    for (const s of st.ground) s.draw();
    // the bridge
    if (V.x < E.bridge.x1 + 60 && W1 > E.bridge.x0 - 60) { for (const dy of [-44, 4]) { ctx.strokeStyle = '#3a2620'; ctx.lineWidth = 5; const f = u => 640 + dy + Math.sin(u * 3.1416) * (dy < 0 ? 26 : 0); const cut = st.rex.sad ? clamp((st.t - st.rex.sad) * 2, 0, 1) : 0; if (!cut) { for (const [w, col] of [[6, '#3a2620'], [3, '#c9a468']]) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); for (let i = 0; i <= 20; i++) ctx.lineTo(E.bridge.x0 - 10 + (E.bridge.x1 - E.bridge.x0 + 20) * i / 20, f(i / 20)); ctx.stroke(); } } } const pl = this.sp('plank', 48, 24, 24, 12, EGGRart.plank); for (const q of st.planks) if (q.f < 700) { if (q.f < 5 && !st.rex.sad) { ctx.strokeStyle = '#b8935a'; ctx.lineWidth = 1.8; const u = (q.x - E.bridge.x0) / (E.bridge.x1 - E.bridge.x0); ctx.beginPath(); ctx.moveTo(q.x, 640 - 44 + Math.sin(u * 3.1416) * 26); ctx.lineTo(q.x, 642); ctx.stroke(); } ctx.save(); ctx.translate(q.x, 646 + q.f); ctx.rotate(q.f * 0.004 * (q.x % 2 ? 1 : -1)); blitSprite(pl, 0, 0); ctx.restore(); } }
    // geysers and their stones
    if (V.x < 6300 && W1 > 5200) for (const q of st.plates) { const x = q.x + q.w / 2, y = q.Y + 22; if (x < V.x - 120 || x > W1 + 120) continue; const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, 'rgba(120,196,220,0.85)'); g.addColorStop(0.5, 'rgba(246,254,255,0.95)'); g.addColorStop(1, 'rgba(130,204,226,0.85)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 22, y); for (let k = 0; k <= 12; k++) ctx.lineTo(x - 22 - k * 1.1 + Math.sin(t * 14 + k * 1.4) * 2.6, y + k * 62); for (let k = 12; k >= 0; k--) ctx.lineTo(x + 22 + k * 1.1 + Math.sin(t * 13 + k * 1.7 + 2) * 2.6, y + k * 62); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { const u = (t * 1.6 + k * 0.2) % 1; ctx.beginPath(); ctx.moveTo(x - 12 + k * 6, y + 420 * (1 - u)); ctx.lineTo(x - 12 + k * 6, y + 420 * (1 - u) - 34); ctx.stroke(); } for (let k = 0; k < 9; k++) { const u = (t * 1.3 + k * 0.111) % 1, s = k & 1 ? 1 : -1; ctx.fillStyle = 'rgba(255,255,255,' + 0.6 * (1 - u) + ')'; circle(x + s * (24 + u * 34), y + 4 + u * u * 40, 7 + u * 9); ctx.fill(); } ctx.save(); ctx.translate(x, q.Y); ctx.rotate(Math.cos(st.t * 1.25 + q.ph) * 0.02); blitSprite(this.sp('plate', q.w + 8, 40, q.w / 2 + 4, 6, c => EGGRart.plate(c, q.w)), 0, 0); ctx.restore(); }
    if (V.x < 6300 && W1 > 5200) { const g = ctx.createLinearGradient(0, 900, 0, 1250); g.addColorStop(0, 'rgba(240,250,255,0)'); g.addColorStop(1, 'rgba(240,250,255,0.95)'); ctx.fillStyle = g; const a = Math.max(5290, V.x - 5), b = Math.min(6200, W1 + 5); ctx.fillRect(a, 900, b - a, 420); }
    // Grandpa's head, a good flat one
    if (V.x < 4900 && W1 > 4300) { const g = st.gramps; ctx.save(); ctx.translate(4478, g.y + 58); ctx.scale(2.86, 2.86); DINO.brontoHead(ctx, { col: '#6f8f9c', belly: '#d3dcc0', gaze: st.H.some(c => c.on && c.on.k === 'gramps') ? [-0.5, -0.9] : [0.6, 0.1] }); ctx.restore(); ctx.save(); ctx.translate(4541, g.y + 2); ctx.scale(1, 0.5); for (let i = 0; i < 9; i++) Brush.fern(ctx, -88 + i * 22, 6, 26, { leaf: ['#5f9a58', '#79b05c'][i % 2] }, i); ctx.restore(); }
    Props.draw('mid');
    for (const v of st.vents) if (Cam.see(v.x, 420, 200)) { const y = this.land(v.x) - 8; if (v.k === 'w') { for (let i = 0; i < 5; i++) { const u = (t * 2.2 + i * 0.2) % 1; ctx.fillStyle = 'rgba(255,255,255,' + 0.7 * (1 - u) + ')'; circle(v.x + Math.sin(i * 2 + t * 6) * 7, y - u * 26, 3 + u * 4); ctx.fill(); } } if (v.k === 'p') { const u = clamp((v.t - 2.8) / 0.12, 0, 1) * clamp((3.5 - v.t) / 0.25, 0, 1), h = 150 * u; const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.4, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(210,240,250,0.95)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(v.x - 9, y); ctx.quadraticCurveTo(v.x - 16, y - h * 0.6, v.x - 26 + Math.sin(t * 20) * 3, y - h); ctx.lineTo(v.x + 26 + Math.sin(t * 22) * 3, y - h); ctx.quadraticCurveTo(v.x + 16, y - h * 0.6, v.x + 9, y); ctx.fill(); if (Math.random() < 0.4) FX.smoke(v.x, y - h, 1, 'rgba(255,255,255,0.55)', 12); } }
    Pickups.draw(); this.beasts(st, V, t); this.carry(st, V, t); ctx.restore();
  },
  beasts(st, V, t) {
    const E = EGGR, h = st.th, W1 = V.x + V.w, r = st.rex;
    if (h && h.y) { ctx.save(); ctx.translate(h.x, h.y); ctx.scale(h.dir < 0 ? -1.12 : 1.12, 1.12); if (h.m === 'trip') ctx.rotate(h.t < 1.3 ? 0.5 * Math.min(1, h.t * 6) : 0.5 * Math.max(0, 1 - (h.t - 1.3) * 3)); const run = ['intro', 'run', 'flee'].includes(h.m); DINO.raptor(ctx, { col: '#7a5aa0', feather: '#35b3a4', tip: '#c6ff8a', mask: '#2a2140', stripe: '#4a356c', t, run: run ? st.t * 15 : null, crouch: h.m === 'crouch' ? Math.min(1, h.t * 4) : h.m === 'dizzy' || h.m === 'trip' ? 0.8 : 0, leap: h.m === 'leap' ? 1 : 0, jaw: h.m === 'leap' ? 1 : h.m === 'intro' ? 0.5 : h.m === 'crouch' ? 0.3 + 0.3 * Math.sin(t * 20) : 0, mood: h.m === 'dizzy' || h.m === 'trip' && h.t < 1.3 ? 'dizzy' : 'fierce', gaze: h.m === 'flee' ? [-0.7, 0] : [0.6, -0.3] }); ctx.restore(); if (h.m === 'crouch') { ctx.save(); ctx.translate(h.x, h.y - 112 - Math.sin(t * 14) * 4); ctx.font = '34px "Lilita One", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#2a1c2e'; ctx.strokeText('!', 0, 0); ctx.fillStyle = '#ffd35c'; ctx.fillText('!', 0, 0); ctx.restore(); } }
    if (r.on && r.x + 330 > V.x && r.x - 360 < W1) { const y = this.rexY(r.x); ctx.save(); ctx.translate(r.x, y); DINO.rex(ctx, { run: r.v > 20 ? r.run : null, jaw: r.sad ? (st.t - r.sad < 1.4 ? 0.2 : 0.05) : r.jaw, t, head: r.sad ? 0.16 : Math.sin(r.run * 2) * 0.03, mood: r.sad ? 'sad' : 'mad', gaze: [0.7, 0.3] }); ctx.restore(); }
    if (st.phase === 'herd' || st.phase === 'ride' || st.phase === 'home' || st.phase === 'nest') for (const m of st.herd.list) { if (m.x < V.x - 180 || m.x > W1 + 180) continue; const run = st.herd.v > 40; ctx.fillStyle = 'rgba(60,20,30,0.28)'; ctx.beginPath(); ctx.ellipse(m.x + 4, E.herd.y + 2, 92 - m.air * 0.2, 9, 0, 0, 6.3); ctx.fill(); ctx.save(); ctx.translate(m.x, m.y); const u = m.air ? (m.x - (E.ravine[0] - 90)) / 520 : 0; if (m.air) ctx.rotate((u - 0.5) * 0.5); ctx.scale(2, 2); DINO.trike(ctx, { col: m.col, frill: m.frill, run: run ? (m.air > 6 ? 1.2 : m.ph) : null, head: run ? Math.sin(m.ph) * 0.05 : Math.sin(t + m.i) * 0.04, mood: m.tired ? 'sad' : 'happy', gaze: [0.6, 0] }); ctx.restore(); if (m.tired) { for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i * 0.33) % 1; ctx.fillStyle = 'rgba(160,220,255,' + (1 - q) + ')'; ctx.beginPath(); ctx.ellipse(m.x + 66 - q * 26 + i * 6, m.y - 118 - q * 26, 3.4, 5, 0.4, 0, 6.3); ctx.fill(); } } }
  },
  // the leaf, the egg and the two under it
  carry(st, V, t) {
    const [F, B] = st.H, e = st.egg, ps = G.players, rot = e.m === 'leaf' || e.m === 'air';
    for (const c of st.H) {
      const p = ps[c.id], hy = -(EGGR.hand + c.lift * EGGR.lift - c.low * EGGR.low) + 3, sgn = c.id ? 1 : -1, cheer = st.phase === 'nest' && st.end > 2.7;
      const hop = cheer ? Math.abs(Math.sin(t * 7 + c.id)) * 12 : 0; ctx.save(); if (c.fly) { ctx.translate(c.x, c.y - 13); ctx.rotate(c.fly.t / c.fly.d * 6.28 * (c.id ? 1 : -1)); ctx.translate(-c.x, -c.y + 13); }
      drawPlayer(Object.assign({}, p, { alive: true, y: p.y - hop, vx: c.vx, vy: 0, grounded: true, face: cheer ? 1 : c.id || c.inX >= 0 ? 1 : -1, pose: cheer ? 'cheer' : c.low > 0.5 ? 'crouch' : c.fly ? 'cheer' : '', _poseT: undefined, tilt: 0, hands: cheer || c.fly ? null : [[-5 * sgn - 3, Math.max(-44, hy) + 2], [5 * sgn + 3, Math.max(-44, hy)]], mood: cheer ? 'happy' : c.fly || st.shake > 0.5 || st.phase === 'rex' ? 'scared' : e.m === 'loose' || e.m === 'stolen' ? 'wow' : c.lift > 0.5 ? 'fierce' : 'happy', gaze: st.phase === 'rex' ? [c.id ? -1 : -0.6, -0.2] : [clamp((e.x - c.x) / 90, -1, 1), e.m === 'air' ? -0.9 : -0.35], sx: 1, sy: 1 })); ctx.restore();
    }
    if (st.phase === 'nest' && st.end > 0.1) { if (st.end > 0.7) this.hatch(st, t); else this.eggDraw(e, 1); }
    // two layers of leaf with the egg between them
    const tw = st.phase === 'nest' && st.end > 0.5 ? clamp((st.end - 0.5) * 2, 0, 1) : 0; if (tw < 1) { ctx.save(); ctx.globalAlpha = 1 - tw; this.leaf(st, 0); if (e.m === 'leaf' || e.m === 'air' && e.y > (st.hf + st.hb) / 2 - 60) this.eggDraw(e, 1); this.leaf(st, 1); ctx.restore(); }
    if (e.m === 'air' && e.y <= (st.hf + st.hb) / 2 - 60 || e.m === 'loose' || e.m === 'stolen' || e.m === 'thief') { if (e.m === 'loose' || e.m === 'air') { const q = this.at(st, e.x, e.y, e.y + 260); if (q) { ctx.fillStyle = 'rgba(20,16,40,0.2)'; ctx.beginPath(); ctx.ellipse(e.x, q.y + 1, 17, 4, 0, 0, 6.3); ctx.fill(); } } this.eggDraw(e, 1); }
    if (st.terry) { const k = st.terry; ctx.save(); ctx.translate(k.x, k.y); ctx.scale(k.go ? 1.1 : -1.1, 1.1); DINO.ptero(ctx, { flap: Math.sin(t * 11), col: '#e2914a', wing: '#f4bf78' }); ctx.restore(); if (!k.go) { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; for (const d of [-9, 9]) { ctx.beginPath(); ctx.moveTo(k.x + d * 0.5, k.y + 12); ctx.lineTo(k.x + d, k.y + 34); ctx.stroke(); } this.eggDraw(e, 1); } }
    for (const q of st.swoops) { ctx.save(); ctx.translate(q.x, q.y); ctx.scale(-1.25, 1.25); ctx.rotate(0.12); DINO.ptero(ctx, { flap: Math.sin(t * 9 + q.c) * 0.8, col: ['#c9643e', '#4f8fae', '#8f6fa8'][q.c], head: 0.1 }); ctx.restore(); }
    for (const q of st.herd.haz) { if (q.x < V.x - 260 || q.x > V.x + V.w + 260) continue; const by = EGGR.herd.y - EGGR.herd.back; if (q.k === 'b') { blitSprite(this.sp('branch', 330, 260, 70, 210, EGGRart.branch, 1.2), q.x, by - 34); const tx = q.x + 200; DINO.tube(ctx, [[tx + 16, 980, 34], [tx + 8, 860, 26], [tx, 700, 24], [tx - 16, 560, 20]], '#5c3a32', { n: 14, lw: 2.4 }); blitSprite(this.sp('crown', 560, 220, 280, 200, c => DINO.umbrella(c, 0, 210, 240, '#9c6a3c', 5), 1), tx - 20, 640); }
      else { const jump = q.t > 0; blitSprite(this.sp('perch', 200, 300, 100, 160, c => { Brush.rock(c, 0, 132, 150, { mid: '#a85c42' }, 4); Brush.rock(c, 6, 60, 118, { mid: '#b86a48' }, 7); Brush.rock(c, 0, 2, 92, { mid: '#c97a50' }, 9); }, 1), q.x + 20, by + 4); ctx.save(); ctx.translate(jump ? q.jx : q.x, jump ? q.jy : by - 80); ctx.scale(-1.12, 1.12); if (jump) ctx.rotate(q.t > 0.8 ? q.t * 4 : 0); DINO.raptor(ctx, { col: '#7a5aa0', feather: '#35b3a4', tip: '#c6ff8a', mask: '#2a2140', stripe: '#4a356c', t, crouch: jump ? 0 : 0.8, leap: jump ? 1 : 0, jaw: jump ? 1 : 0.4, mood: q.ok ? 'dizzy' : 'fierce' }); ctx.restore(); } }
  },
  leaf(st, front) {
    const [F, B] = st.H, d = F.x - B.x, sg = st.sag, y0 = st.hb, y1 = st.hf, n = 16, P = u => [B.x - 13 + (d + 26) * u, y0 + (y1 - y0) * u + sg * 4 * u * (1 - u) - Math.pow(Math.abs(u - 0.5) * 2, 6) * 9], w = u => Math.sin(Math.min(1, u * 1.04) * 3.1416) ** 0.45; ctx.lineJoin = 'round';
    if (!front) { ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = P(u); ctx.lineTo(x, y + 2); } for (let i = n; i >= 0; i--) { const u = i / n, [x, y] = P(u); ctx.lineTo(x, y - 15 * w(u)); } ctx.closePath(); ctx.fillStyle = '#2c6a34'; ctx.fill(); ctx.strokeStyle = '#1f4426'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.fillStyle = '#4c9a40'; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = P(u); ctx.lineTo(x, y); } for (let i = n; i >= 0; i--) { const u = i / n, [x, y] = P(u); ctx.lineTo(x, y - 11.5 * w(u)); } ctx.fill(); return; }
    ctx.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = P(i / n); ctx.lineTo(x, y - 1); } for (let i = n; i >= 0; i--) { const u = i / n, [x, y] = P(u); ctx.lineTo(x, y + 13 * w(u) + (i % 2) * 2 * w(u)); } ctx.closePath(); const g = ctx.createLinearGradient(B.x, 0, F.x, 0); g.addColorStop(0, '#3f8f3a'); g.addColorStop(0.5, '#8fd152'); g.addColorStop(1, '#4f9f40'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#1f4426'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(232,255,176,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = P(i / n); ctx.lineTo(x, y + 0.6); } ctx.stroke(); ctx.strokeStyle = 'rgba(31,80,36,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 2; i < n - 1; i++) { const [x, y] = P(i / n); ctx.moveTo(x, y + 1); ctx.lineTo(x + (i < n / 2 ? -6 : 6), y + 11); } ctx.stroke();
    for (const [i, c] of st.H.entries()) { const y = i ? y0 : y1, col = i ? HERO_SKIN[1] : HERO_SKIN[0]; for (const dx of [-7, 5]) { ctx.fillStyle = col.edge; circle(c.x + dx, y + 4, 4.7); ctx.fill(); ctx.fillStyle = col.mid; circle(c.x + dx, y + 3.6, 3.5); ctx.fill(); } }
  },
  eggDraw(e, k) { ctx.save(); ctx.translate(e.x, e.y); const s = e.sq || 0; ctx.translate(0, 19); ctx.scale(k * (1 + s * 0.6), k * (1 - s)); ctx.translate(0, -19); ctx.rotate(e.rot + (e.crack > 1 ? Math.sin(G.clock * 22) * 0.05 * Math.max(0, Math.sin(G.clock * 1.7) - 0.7) * 3 : 0)); blitSprite(this.sp('egg' + (e.crack || 0), 56, 62, 28, 32, c => DINO.egg(c, 19.5, { crack: e.crack }), 2), 0, -1); ctx.restore(); },
  hatch(st, t) {
    const e = st.egg, u = st.baby; if (!u) { this.eggDraw(e, 1.06); return; } const pop = u < 1 ? Math.sin(u * 3.14) * 26 : Math.abs(Math.sin(t * 5)) * 4;
    ctx.save(); ctx.translate(e.x - 6, e.y + 26 - pop); ctx.scale(0.86 * u, 0.86 * u); DINO.bronto(ctx, 40, { col: '#7fc09c', belly: '#e8f0c4', t, mood: 'joy', gaze: [0.6, -0.8], shut: Math.sin(t * 1.3) > 0.94, tail: [[-110, -40, 3], [-90, -48, 8], [-76, -58, 14], [-60, -70, 22]], neck: [[44, -88, 22], [62, -120, 18], [70, -146, 16], [76, -164 + Math.sin(t * 5) * 4, 15]] }); ctx.restore();
    ctx.save(); ctx.translate(e.x + 26 * u, e.y - 40 - pop - 10 * u); ctx.rotate(Math.sin(t * 5) * 0.08 + 0.1); ctx.scale(0.8, 0.8); ctx.beginPath(); ctx.moveTo(-17, 0); for (let i = 0; i <= 6; i++) ctx.lineTo(-17 + i * 5.7, i % 2 ? 6 : 0); ctx.quadraticCurveTo(16, -24, 0, -25); ctx.quadraticCurveTo(-16, -24, -17, 0); ctx.closePath(); ctx.fillStyle = '#f3e3b8'; ctx.fill(); ctx.strokeStyle = '#4a5a48'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = '#5fa88a'; circle(-4, -14, 4); ctx.fill(); circle(7, -8, 3); ctx.fill(); ctx.restore();
    Lumen.lamp(e.x, e.y - 20, 240, '#ffe2a0', 0.8);
  },
  drawTop() {
    const st = G.mst; if (!st.H) return; Props.draw('front');
    if (st.reset) { const r = st.reset, k = r.t < 0.5 ? r.t / 0.5 : 1 - (r.t - 0.5) / 0.5, X = Cam.sx(st.mid), Y = Cam.sy(st.H[0].y - 30), rad = Math.max(0, 1 - clamp(k, 0, 1)) * 760; ctx.save(); const dpr = canvas.width / W; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#141c24'; ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20); const cx = clamp(X, 60, W - 60), cy = clamp(Y, 60, H - 60); ctx.moveTo(cx + rad, cy); ctx.arc(cx, cy, rad, 0, 6.2832, true); ctx.fill('evenodd'); ctx.restore(); }
  },
  hud() {
    const st = G.mst; if (!st.H) return; const E = EGGR, [F, B] = st.H, e = st.egg; HUD.count(0, c => PICKUP_ART.mango(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play' || st.reset || st.lock > 0 || st.phase === 'nest') return;
    const both = (w, s) => { for (const c of st.H) HUD.prompt(c.id, w, s); }, bar = st.bars.find(b => e.x < b.x && b.x0 - e.x < (st.phase === 'rex' ? 150 : 110) && b.x0 - e.x > -30), th = st.th;
    const duck = st.swoops.find(q => !q.gone && q.x - st.mid < 330) || st.herd.haz.find(q => q.k === 'b' && !q.ok && !q.hit && q.x - st.mid > -20 && q.x - st.mid < 420), leap = th && (th.m === 'crouch' && th.t > 0.25 || th.m === 'leap' && th.t < 0.25) || st.herd.haz.find(q => q.k === 's' && !q.ok && !q.hit && q.x - st.mid < 300 && q.x > st.mid);
    if (e.m === 'leaf' && (bar || leap)) both('act', st.tosses < 1 ? 'Both at once: toss!' : 'Toss!'); else if (duck && e.m === 'leaf') both('down', 'Duck!');
    else if (e.m === 'loose' && e.t > 0.5) HUD.point(e.x, e.y - 24, { text: 'Scoop it up' });
    else if (e.m === 'leaf' && st.part < 1 && Math.abs(e.s) > 24) { const c = e.s > 0 ? F : B; HUD.prompt(c.id, 'act', 'Lift your end!'); }
    if (st.phase === 'ride' || st.phase === 'herd') for (const c of st.H) if (c.on && c.on.m && c.on.m.tired) HUD.prompt(c.id, 'jump', 'Move up!');
    if (st.phase === 'herd') for (const c of st.H) if (!(c.on && c.on.k === 'trike') && c.x > 11600) { HUD.point(E.herd.x0 + (c.id ? 0 : E.herd.gap) - 10, E.herd.y - 110, { text: c.id ? '' : 'Hop on!' }); }
    if (st.phase === 'ride' && st.herd.t < 27.6) { const u = clamp((st.mid - E.herd.x0) / (E.herd.end - E.herd.x0), 0, 1); ctx.fillStyle = 'rgba(16,18,24,0.6)'; rr(W / 2 - 110, H - 26, 220, 10, 5); ctx.fill(); ctx.fillStyle = '#ffcf6a'; rr(W / 2 - 108, H - 24, 216 * u + 4, 6, 3); ctx.fill(); ctx.save(); ctx.translate(W / 2 - 108 + 216 * u, H - 22); ctx.scale(0.42, 0.42); DINO.egg(ctx, 19); ctx.restore(); }
  },
};

/* ---------- the music: a warm walking tune, and the same family at a gallop ---------- */
SONGS.eggwalk = {
  bpm: 108, vol: 0.26, root: 55, scale: 'major', form: ['A', 'A', 'B', 'A'],
  inst: { lead: 'flute', bass: 'upright', comp: 'pizz', arp: 'marimba' }, oct: { arp: 1, lead: 1 },
  bass: '0 . . 0 2 . 0 .', comp: '. . x . . . x x', arp: '0 . 2 . 1 . 2 .',
  drums: { t: 'x.....x...x.....', z: 'x.x.x.x.x.x.x.x.', w: '....o.......o..o' },
  sec: {
    A: { ch: [0, 3, 0, 4], lead: ['0 - 2 4 - 2 4 -', '5 - 3 5 7 - 5 -', '4 - 2 0 - 2 4 5', '4 - 1 - 2 - . .'] },
    B: { ch: [5, 3, 1, 4], lead: ['5 - 7 9 - 7 5 -', '7 - 5 3 - 5 3 -', '1 - 3 5 - 3 1 -', '4 - 6 8 - - . .'] },
  },
};
SONGS.eggrun = {
  bpm: 158, vol: 0.29, root: 52, scale: 'dorian', form: ['A', 'A', 'B', 'C'],
  inst: { lead: 'brass', bass: 'tuba', arp: 'marimba', comp: 'pizz' }, oct: { arp: 1 },
  bass: '0 0 . 0 0 . 2 .', arp: '0 2 1 2 3 2 1 2', comp: '. x . x . x . x',
  drums: { T: 'x..x..x.x..x..xx', t: '..x..x...x..x...', k: 'x...x...x...x...', z: 'xxx.xxx.xxx.xxx.' },
  sec: {
    A: { ch: [0, 0, 6, 0], lead: ['0 . 0 2 4 - 4 .', '7 - 6 4 2 - 4 -', '6 . 6 5 3 - 1 -', '2 - 1 0 - - . .'] },
    B: { ch: [3, 3, 0, 0], lead: ['3 - 5 7 - 8 7 5', '10 - 9 7 5 - 7 -', '4 - 7 9 - 7 4 2', '4 - - . 2 4 . .'] },
    C: { ch: [5, 6, 0, 0], lead: ['5 - 7 9 - 7 9 10', '6 - 8 10 - 8 10 11', '11 - - 9 7 - 9 -', '7 - - - . . . .'] },
  },
};
MUSIC_BY_LEVEL['Egg Rescue'] = 'eggwalk';
