/* Pip & Bo - The prop painters (dk*) that Worlds 18 to 21 share. */
'use strict';

/* ---------- Worlds 18-21 prop kit (Nov 2026, "richer props" pass) ----------
   Gavyn asked for much more detail on the things players stand on, jump over, push, collect or dodge. These painters
   draw wood, barrels, crates, rocks, pebbles, metal and cut-away ground with a base colour, a darker lower/right side, a
   lit top/left edge, an outline in a dark shade of the prop's own colour and small hashed details (grain, knots, nails,
   rivets, cracks, moss, chips). They take a 2D context (the screen's ctx or a picture's), use hash() for placement
   (never Math.random()) and are used by Worlds 18-21 (this file loads before all of them). dkPic() draws still art once
   into a cached picture (artSprite) and copies it each frame. Colours passed in must be '#rrggbb'. */
const dkR = (s, k) => (hash(s | 0, k | 0) % 10000) / 10000;   // 0..1 from a seed and an index
const dkHex = c => { if (c[0] === '#') return c; const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); return m ? '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('') : c; };
const dkS = (c, t) => dkHex(shade(c, t)), dkT = (c, t) => dkHex(tint(c, t)), dkMix = (a, b, t) => dkHex(mixCol(a, b, t));
function dkPic(key, w, h, ox, oy, paint, x, y) { blitSprite(artSprite('dk|' + key, w, h, ox, oy, paint), x, y); }
// a world-anchored texture pattern (its tile painted at the canvas scale), set so one tile pixel lands on exactly one
// screen pixel under the current transform: the fractional part of the camera offset is taken up by a sub-pixel shift
// of the pattern, which lets the browser copy it instead of filtering it (a filtered pattern fill costs ~10x more)
function dkPatAlign(pat) {
  if (!pat || typeof pat === 'string') return pat;
  const m = ctx.getTransform();
  if (!m.a || !m.d || m.b || m.c) return pat;
  pat.setTransform(new DOMMatrix([1 / m.a, 0, 0, 1 / m.d, (Math.round(m.e) - m.e) / m.a, (Math.round(m.f) - m.f) / m.d]));
  return pat;
}
// fill the current path (or, given x, y, w, h, a rect) with an aligned texture pattern, sampled without smoothing: the
// pattern maps 1:1 to pixels, so nothing is lost, and the browser can copy instead of filter (much cheaper per frame)
function dkPatFill(pat, x, y, w, h) {
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.fillStyle = pat;
  if (x === undefined) ctx.fill(); else ctx.fillRect(x, y, w, h);
  ctx.imageSmoothingEnabled = sm;
}
// a plain wooden post (sign posts, poles), centred on x, from yTop down h: grained, lit left, outlined, a dark cap end
function dkPost(x, yTop, w, h, col, seed) {
  h = Math.round(h);
  dkPic('post|' + w + '|' + h + '|' + col, w + 4, h + 4, w / 2 + 2, 2, c => {
    dkPlank(c, -w / 2, 0, w, h, col, seed || h, { vert: true, r: 1, lit: 0.25, lw: 0.8, outline: dkMix(col, '#1a0e05', 0.4) });
    c.fillStyle = 'rgba(30,15,5,0.3)'; c.fillRect(-w / 2, 0, w, 2);
  }, x, yTop);
}
// the same, painted k times sharper (for scenes drawn under a zooming camera); always drawn with a scaled drawImage
const dkHi = new Map();
function dkPicHi(key, w, h, ox, oy, paint, x, y, k) {
  const sc = Math.max(1, Math.min(Pictures.finest, canvas.width / W)) * (k || 1.35);
  let sp = dkHi.get(key);
  if (!sp || sp.sc !== sc) {
    if (dkHi.size > 400) dkHi.clear();
    sp = document.createElement('canvas'); sp.width = Math.ceil(w * sc); sp.height = Math.ceil(h * sc); sp.sc = sc;
    const c = sp.getContext('2d'); c.scale(sc, sc); c.translate(ox, oy); paint(c);
    dkHi.set(key, sp);
  }
  ctx.drawImage(sp, x - ox, y - oy, sp.width / sc, sp.height / sc);
}
// wood grain: wavy lines along a board, with a knot now and then (clipped to the board's box)
function dkGrain(c, x, y, w, h, col, seed, vert) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const L = vert ? h : w, D = vert ? w : h, n = Math.max(2, Math.round(D / 4.5));
  c.lineWidth = 1; c.strokeStyle = dkS(col, 0.4); c.globalAlpha = 0.4; c.beginPath();
  for (let i = 0; i < n; i++) {
    const o = (i + 0.5) * D / n + (dkR(seed, i) - 0.5) * 2, ph = dkR(seed, i + 40) * 6, a = 0.6 + dkR(seed, i + 9) * 1.2;
    for (let u = 0; u <= L + 6; u += 6) { const v = o + Math.sin(u * 0.05 + ph) * a; if (vert) { if (!u) c.moveTo(x + v, y + u); else c.lineTo(x + v, y + u); } else { if (!u) c.moveTo(x + u, y + v); else c.lineTo(x + u, y + v); } }
  }
  c.stroke();
  c.strokeStyle = dkT(col, 0.3); c.globalAlpha = 0.32; c.beginPath();
  for (let i = 0; i < n - 1; i++) {
    const o = (i + 1) * D / n + 1.2, u0 = dkR(seed, i + 70) * L * 0.5, u1 = u0 + L * (0.2 + dkR(seed, i + 80) * 0.4);
    if (vert) { c.moveTo(x + o, y + u0); c.lineTo(x + o, y + Math.min(L, u1)); } else { c.moveTo(x + u0, y + o); c.lineTo(x + Math.min(L, u1), y + o); }
  }
  c.stroke(); c.globalAlpha = 1;
  const nk = L > 40 ? [0, 1, 1, 2][hash(seed, 3) % 4] : (hash(seed, 3) % 3 === 0 ? 1 : 0);
  for (let k = 0; k < nk && D >= 5; k++) {
    const u = L * (0.18 + dkR(seed, 50 + k) * 0.64), v = D * (0.3 + dkR(seed, 60 + k) * 0.4), r = Math.max(1.3, Math.min(D * 0.17, 3.2));
    const kx = vert ? x + v : x + u, ky = vert ? y + u : y + v;
    c.strokeStyle = dkS(col, 0.45); c.globalAlpha = 0.5; c.lineWidth = 0.9; c.beginPath(); c.ellipse(kx, ky, vert ? r * 1.6 : r * 2.8, vert ? r * 2.8 : r * 1.6, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
    c.fillStyle = dkS(col, 0.5); c.beginPath(); c.ellipse(kx, ky, vert ? r * 0.8 : r * 1.4, vert ? r * 1.4 : r * 0.8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.arc(kx - r * 0.3, ky - r * 0.3, r * 0.35, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
function dkNail(c, x, y, r) {
  c.fillStyle = 'rgba(30,20,10,0.3)'; c.beginPath(); c.arc(x + r * 0.3, y + r * 0.35, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5a5662'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.45, 0, Math.PI * 2); c.fill();
}
function dkRivet(c, x, y, r, col) {
  col = col || '#8a8f9e';
  c.fillStyle = dkS(col, 0.45); c.beginPath(); c.arc(x + r * 0.25, y + r * 0.3, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.42, 0, Math.PI * 2); c.fill();
}
// one board: base, grain, knots, lit top/left edge, shaded bottom/right, a chip now and then, nails, outline
function dkPlank(c, x, y, w, h, col, seed, o) {
  o = o || {};
  const vert = !!o.vert, r = o.r != null ? o.r : Math.min(2, h / 4, w / 4);
  c.fillStyle = col; rrOn(c, x, y, w, h, r); c.fill();
  dkGrain(c, x, y, w, h, col, seed, vert);
  c.fillStyle = 'rgba(255,255,255,' + (o.lit != null ? o.lit : 0.28) + ')';
  if (vert) c.fillRect(x + 0.5, y + 1, Math.max(1, Math.min(2, w * 0.18)), h - 2); else c.fillRect(x + 1, y + 0.5, w - 2, Math.max(1, Math.min(2, h * 0.2)));
  c.fillStyle = dkS(col, 0.35); c.globalAlpha = 0.6;
  if (vert) { const s = Math.max(1.2, w * 0.2); c.fillRect(x + w - s, y + 1, s, h - 2); } else { const s = Math.max(1.2, h * 0.22); c.fillRect(x + 1, y + h - s, w - 2, s); }
  c.globalAlpha = 1;
  if (hash(seed, 17) % 3 === 0 && Math.min(w, h) > 5) {
    c.strokeStyle = dkS(col, 0.55); c.lineWidth = 0.9; c.beginPath();
    if (vert) { const yy = y + (hash(seed, 18) % 2 ? 3 : h - 9); c.moveTo(x + w * 0.35, yy); c.lineTo(x + w * 0.55, yy + 5); }
    else { const xx = x + (hash(seed, 18) % 2 ? 3 : w - 9); c.moveTo(xx, y + h * 0.3); c.lineTo(xx + 5, y + h * 0.55); }
    c.stroke();
  }
  if (o.nails) {
    const nr = o.nailR || Math.max(0.9, Math.min(1.5, (vert ? w : h) * 0.12)), pts = vert ? [[x + w / 2, y + 3.5], [x + w / 2, y + h - 3.5]] : [[x + 3.5, y + h / 2], [x + w - 3.5, y + h / 2]];
    if (o.nails === 2) { const m = vert ? [x + w / 2, y + h / 2] : [x + w / 2, y + h / 2]; pts.push(m); }
    for (const [nx, ny] of pts) dkNail(c, nx, ny, nr);
  }
  c.strokeStyle = o.outline || dkS(col, 0.55); c.lineWidth = o.lw || 1.2; rrOn(c, x, y, w, h, r); c.stroke();
}
// boards side by side (a deck, a wall, a dock top); bw = board width, vert = upright boards
function dkBoards(c, x, y, w, h, col, seed, o) {
  o = o || {};
  const vert = !!o.vert, bw = o.bw || (vert ? 14 : 12), span = vert ? w : h;
  for (let p = 0, i = 0; p < span - 0.5; i++) {
    const s = Math.min(bw, span - p), v = ((hash(seed, i) % 7) - 3) * 0.025, cc = v >= 0 ? dkT(col, v) : dkS(col, -v);
    const po = { vert, nails: o.nails, outline: o.outline, r: o.r != null ? o.r : 1, lw: o.lw };
    if (vert) dkPlank(c, x + p, y, s, h, cc, seed * 31 + i, po); else dkPlank(c, x, y + p, w, s, cc, seed * 31 + i, po);
    p += s;
  }
}
// a barrel standing up: bowed staves, round shading, iron hoops with rivets, a lid, outline, a ground shadow
function dkBarrel(c, x, y, w, h, col, seed, o) {
  o = o || {};
  const hoop = o.hoop || '#6c6f7c';
  const body = () => { c.beginPath(); c.moveTo(x + w * 0.08, y + h * 0.03); c.quadraticCurveTo(x - w * 0.05, y + h / 2, x + w * 0.08, y + h); c.lineTo(x + w * 0.92, y + h); c.quadraticCurveTo(x + w * 1.05, y + h / 2, x + w * 0.92, y + h * 0.03); c.closePath(); };
  if (!o.noShadow) { c.fillStyle = 'rgba(20,20,40,0.18)'; c.beginPath(); c.ellipse(x + w * 0.56, y + h, w * 0.62, Math.max(2.5, h * 0.07), 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = col; body(); c.fill();
  c.save(); body(); c.clip();
  dkGrain(c, x, y, w, h, col, seed, true);
  const ns = Math.max(4, Math.round(w / 6));
  c.strokeStyle = dkS(col, 0.45); c.lineWidth = 1; c.globalAlpha = 0.75; c.beginPath();
  for (let i = 1; i < ns; i++) { const u = i / ns, sx = x + w * u, bow = (u - 0.5) * w * 0.14; c.moveTo(sx, y); c.quadraticCurveTo(sx + bow, y + h / 2, sx, y + h); }
  c.stroke(); c.globalAlpha = 1;
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.14)'); g.addColorStop(0.27, 'rgba(255,255,255,0.24)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(0.78, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.36)');
  c.fillStyle = g; c.fillRect(x - 3, y, w + 6, h);
  c.restore();
  for (const k of o.hoops || [0.17, 0.83]) {
    const hy = y + h * k, hh = Math.max(2.5, h * 0.08);
    c.fillStyle = hoop; c.beginPath(); c.moveTo(x + w * 0.015, hy - hh / 2); c.quadraticCurveTo(x + w / 2, hy - hh / 2 + h * 0.02, x + w * 0.985, hy - hh / 2); c.lineTo(x + w * 0.985, hy + hh / 2); c.quadraticCurveTo(x + w / 2, hy + hh / 2 + h * 0.02, x + w * 0.015, hy + hh / 2); c.closePath(); c.fill();
    c.strokeStyle = dkS(hoop, 0.5); c.lineWidth = 0.8; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(x + w * 0.1, hy - hh / 2 + 0.3, w * 0.36, 1);
    for (const u of [0.22, 0.5, 0.78]) dkRivet(c, x + w * u, hy + h * 0.008, Math.max(0.7, hh * 0.26), dkT(hoop, 0.25));
  }
  c.strokeStyle = o.outline || dkS(col, 0.55); c.lineWidth = o.lw || 1.6; body(); c.stroke();
  if (!o.noLid) {
    const ly = y + h * 0.03, lr = Math.max(1.5, h * 0.05);
    c.fillStyle = dkS(col, 0.12); c.beginPath(); c.ellipse(x + w / 2, ly, w * 0.42, lr, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = dkS(col, 0.45); c.lineWidth = 0.8; c.beginPath(); c.ellipse(x + w / 2, ly, w * 0.26, lr * 0.55, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = o.outline || dkS(col, 0.55); c.lineWidth = 1; c.beginPath(); c.ellipse(x + w / 2, ly, w * 0.42, lr, 0, 0, Math.PI * 2); c.stroke();
  }
}
// a wooden crate: boards, a cross brace, a frame round the edge, nails, a stencil mark, outline, a ground shadow
function dkCrate(c, x, y, w, h, col, seed, o) {
  o = o || {};
  const fr = Math.max(3, Math.min(w, h) * 0.15);
  if (!o.noShadow) { c.fillStyle = 'rgba(20,20,40,0.18)'; c.beginPath(); c.ellipse(x + w * 0.55, y + h, w * 0.6, Math.max(2.5, h * 0.08), 0, 0, Math.PI * 2); c.fill(); }
  dkBoards(c, x, y, w, h, dkS(col, 0.1), seed, { bw: Math.max(6, h / 3), r: 0 });
  c.fillStyle = 'rgba(20,10,0,0.18)'; c.fillRect(x + fr, y + fr, w - fr * 2, 2.5); c.fillRect(x + fr, y + fr, 2, h - fr * 2);
  if (!o.noBrace) {
    c.save(); c.beginPath(); c.rect(x + fr, y + fr, w - fr * 2, h - fr * 2); c.clip();
    c.translate(x + w / 2, y + h / 2); c.rotate(Math.atan2(h - fr * 2, w - fr * 2) * (o.flip ? -1 : 1));
    const bl = Math.hypot(w, h);
    c.fillStyle = 'rgba(20,10,0,0.2)'; c.fillRect(-bl / 2, fr * 0.55, bl, 2);
    dkPlank(c, -bl / 2, -fr * 0.55, bl, fr * 1.1, dkT(col, 0.05), seed + 5, { r: 0 });
    c.restore();
  }
  const fc = dkT(col, 0.1);
  dkPlank(c, x, y + fr, fr, h - fr * 2, fc, seed + 13, { vert: true, r: 0 }); dkPlank(c, x + w - fr, y + fr, fr, h - fr * 2, fc, seed + 14, { vert: true, r: 0 });
  dkPlank(c, x, y, w, fr, fc, seed + 11, { r: 1 }); dkPlank(c, x, y + h - fr, w, fr, fc, seed + 12, { r: 1 });
  for (const [nx, ny] of [[x + fr / 2, y + fr / 2], [x + w - fr / 2, y + fr / 2], [x + fr / 2, y + h - fr / 2], [x + w - fr / 2, y + h - fr / 2]]) dkNail(c, nx, ny, Math.max(0.8, fr * 0.2));
  if (o.mark) {
    c.save(); c.globalAlpha = 0.55; c.fillStyle = dkS(col, 0.6); c.font = Math.round(Math.min(h * 0.3, w * 0.24)) + 'px "Lilita One", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.mark, x + w / 2, y + h / 2 + 1); c.restore();
  }
  c.strokeStyle = o.outline || dkS(col, 0.6); c.lineWidth = o.lw || 1.5; c.strokeRect(x, y, w, h);
}
// a lumpy faceted rock standing on by (centre cx, width w, height h)
function dkRockPath(c, cx, by, w, h, seed) {
  const n = 9; c.beginPath(); c.moveTo(cx - w / 2, by);
  for (let i = 1; i < n; i++) {
    const a = Math.PI + (i / n) * Math.PI, j = (dkR(seed, i) - 0.5) * 0.24;
    c.lineTo(cx + Math.cos(a) * w / 2 * (1 + j * 0.5), Math.min(by, by + Math.sin(a) * h * (1 + j)));
  }
  c.lineTo(cx + w / 2, by); c.closePath();
}
function dkRock(c, cx, by, w, h, col, seed, o) {
  o = o || {};
  if (!o.noShadow) { c.fillStyle = 'rgba(20,20,40,0.2)'; c.beginPath(); c.ellipse(cx + w * 0.06, by + 1, w * 0.58, Math.max(2, h * 0.12), 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = col; dkRockPath(c, cx, by, w, h, seed); c.fill();
  c.save(); dkRockPath(c, cx, by, w, h, seed); c.clip();
  const pk = cx + w * (dkR(seed, 20) - 0.5) * 0.2;
  c.fillStyle = dkT(col, 0.22); c.beginPath(); c.moveTo(cx - w * 0.55, by); c.lineTo(cx - w * 0.4, by - h * 1.1); c.lineTo(pk, by - h * 1.2); c.lineTo(cx - w * 0.06, by - h * 0.48); c.lineTo(cx - w * 0.2, by); c.closePath(); c.fill();
  c.fillStyle = dkS(col, 0.24); c.beginPath(); c.moveTo(cx + w * 0.08, by); c.lineTo(cx + w * 0.2, by - h * 0.62); c.lineTo(cx + w * 0.6, by - h * 0.45); c.lineTo(cx + w * 0.6, by); c.closePath(); c.fill();
  c.fillStyle = dkS(col, 0.4); c.globalAlpha = 0.55; c.fillRect(cx - w, by - h * 0.13, w * 2, h * 0.15); c.globalAlpha = 1;
  c.strokeStyle = dkS(col, 0.42); c.lineWidth = 1; c.globalAlpha = 0.65; c.beginPath();
  c.moveTo(cx - w * 0.06, by - h * 0.48); c.lineTo(cx + w * 0.2, by - h * 0.62); c.moveTo(cx - w * 0.06, by - h * 0.48); c.lineTo(cx + w * 0.08, by);
  c.moveTo(cx - w * 0.06, by - h * 0.48); c.lineTo(pk, by - h * 1.2); c.stroke(); c.globalAlpha = 1;
  c.strokeStyle = dkS(col, 0.62); c.lineWidth = 1.1; c.beginPath();
  const kx = cx + (dkR(seed, 30) - 0.5) * w * 0.5; c.moveTo(kx, by - h * 0.85); c.lineTo(kx + 3, by - h * 0.62); c.lineTo(kx - 1, by - h * 0.42); c.lineTo(kx + 2, by - h * 0.3); c.stroke();
  for (let i = 0; i < Math.max(4, w / 7); i++) {
    const sx = cx + (dkR(seed, 100 + i) - 0.5) * w * 0.9, sy = by - dkR(seed, 200 + i) * h * 0.85;
    c.fillStyle = i % 3 ? 'rgba(20,20,40,0.22)' : 'rgba(255,255,255,0.38)'; c.beginPath(); c.arc(sx, sy, 0.8 + dkR(seed, 300 + i) * 0.9, 0, Math.PI * 2); c.fill();
  }
  if (o.moss) {
    c.fillStyle = o.moss; c.beginPath();
    for (let i = 0; i < 5; i++) { const mx = cx - w * 0.34 + i * w * 0.13, my = by - h * (0.95 - Math.abs(i - 2) * 0.13); c.moveTo(mx + w * 0.1, my); c.ellipse(mx, my, w * 0.1, h * 0.1, 0, 0, Math.PI * 2); }
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); for (let i = 0; i < 5; i++) { const mx = cx - w * 0.36 + i * w * 0.13, my = by - h * (0.99 - Math.abs(i - 2) * 0.13); c.moveTo(mx + w * 0.04, my); c.ellipse(mx, my, w * 0.04, h * 0.035, 0, 0, Math.PI * 2); } c.fill();
  }
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.32)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - w * 0.44, by - h * 0.3); c.quadraticCurveTo(cx - w * 0.4, by - h * 0.86, cx - w * 0.08, by - h * 0.97); c.stroke();
  c.strokeStyle = o.outline || dkS(col, 0.55); c.lineWidth = o.lw || 1.6; dkRockPath(c, cx, by, w, h, seed); c.stroke();
}
// a small shaded pebble: shadow, base, dark lower-right, highlight, outline
function dkPebble(c, x, y, rx, ry, col, seed) {
  const a = (dkR(seed, 1) - 0.5) * 0.8;
  c.fillStyle = 'rgba(20,20,40,0.16)'; c.beginPath(); c.ellipse(x + rx * 0.25, y + ry * 0.55, rx, ry * 0.65, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = dkS(col, 0.28); c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.fill();
  c.fillStyle = col; c.beginPath(); c.ellipse(x - rx * 0.14, y - ry * 0.16, rx * 0.8, ry * 0.74, a, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(x - rx * 0.36, y - ry * 0.4, rx * 0.3, ry * 0.2, -0.4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = dkS(col, 0.5); c.lineWidth = 0.9; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.stroke();
}
// an irregular rounded cobble (for packed stone and bedrock): jittered outline, lit top-left facet, shaded lower
// right, a speck or two and an outline in its own dark shade
function dkCobble(c, x, y, rx, ry, col, seed) {
  const pts = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + dkR(seed, 40) * 0.6, j = 0.82 + dkR(seed, i) * 0.3; pts.push([x + Math.cos(a) * rx * j, y + Math.sin(a) * ry * j]); }
  const path = () => { c.beginPath(); for (let i = 0; i <= 9; i++) { const p = pts[i % 9], q = pts[(i + 1) % 9], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(p[0], p[1], mx, my); } c.closePath(); };
  c.fillStyle = 'rgba(20,10,0,0.3)'; c.save(); c.translate(1.2, 1.6); path(); c.fill(); c.restore();
  c.fillStyle = col; path(); c.fill();
  c.save(); path(); c.clip();
  c.fillStyle = dkS(col, 0.3); c.beginPath(); c.ellipse(x + rx * 0.35, y + ry * 0.45, rx * 0.95, ry * 0.7, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = col; c.beginPath(); c.ellipse(x - rx * 0.12, y - ry * 0.12, rx * 0.8, ry * 0.72, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = dkT(col, 0.22); c.beginPath(); c.ellipse(x - rx * 0.3, y - ry * 0.38, rx * 0.5, ry * 0.32, -0.2, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(x - rx * 0.42, y - ry * 0.5, rx * 0.2, ry * 0.12, -0.3, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(30,20,10,0.3)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + (dkR(seed, 50 + i) - 0.5) * rx * 1.2, y + (dkR(seed, 60 + i) - 0.3) * ry, 0.8, 0, Math.PI * 2); c.fill(); }
  c.restore();
  c.strokeStyle = dkS(col, 0.55); c.lineWidth = 1.1; path(); c.stroke();
}
// a riveted metal plate with a bevel
function dkPlate(c, x, y, w, h, col, o) {
  o = o || {};
  const r = o.r != null ? o.r : 2;
  c.fillStyle = col; rrOn(c, x, y, w, h, r); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,0.3)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.26)');
  c.fillStyle = g; rrOn(c, x, y, w, h, r); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.42)'; c.fillRect(x + 2, y + 1, w - 4, 1.2);
  if (o.rivets !== false) {
    const rs = Math.max(0.8, Math.min(1.8, Math.min(w, h) * 0.08)), step = o.step || 12, inset = rs + 2.2;
    for (let px = x + inset; px <= x + w - inset + 0.1; px += step) { dkRivet(c, px, y + inset, rs, dkT(col, 0.15)); if (h > 14) dkRivet(c, px, y + h - inset, rs, dkT(col, 0.15)); }
  }
  c.strokeStyle = o.outline || dkS(col, 0.5); c.lineWidth = o.lw || 1.3; rrOn(c, x, y, w, h, r); c.stroke();
}
// cut-away ground from y0 down h px over [x0, x0 + w): bands of colour with wavy borders (each with a lit lip and a dark
// seam), fine grains, embedded shaded stones, hairline cracks and (o.roots) little roots from the top
function dkSoil(c, x0, y0, w, h, cols, seed, o) {
  o = o || {};
  const depth = o.depth || h / cols.length, wav = (x, i) => Math.sin(x * 0.021 + i * 1.7) * 4 + Math.sin(x * 0.063 + i) * 1.5;
  for (let i = 0; i < cols.length; i++) {
    const top = y0 + i * depth;
    c.fillStyle = cols[i]; c.beginPath(); c.moveTo(x0, y0 + h);
    for (let x = 0; x <= w + 8; x += 8) c.lineTo(x0 + x, i ? top + wav(x0 + x, i) : top);
    c.lineTo(x0 + w + 8, y0 + h); c.closePath(); c.fill();
    if (i) {
      c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,0.13)'; c.beginPath();
      for (let x = 0; x <= w + 8; x += 8) { const yy = top + 1.6 + wav(x0 + x, i); if (!x) c.moveTo(x0 + x, yy); else c.lineTo(x0 + x, yy); }
      c.stroke();
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(40,20,10,0.18)'; c.beginPath();
      for (let x = 0; x <= w + 8; x += 8) { const yy = top - 0.8 + wav(x0 + x, i); if (!x) c.moveTo(x0 + x, yy); else c.lineTo(x0 + x, yy); }
      c.stroke();
    }
  }
  const ns = Math.round(w * h / (o.speck || 80));
  c.fillStyle = o.speckDk || 'rgba(60,30,10,0.24)'; c.beginPath();
  for (let i = 0; i < ns; i++) { const sx = x0 + dkR(seed, i) * w, sy = y0 + 3 + dkR(seed, i + 5000) * (h - 3); c.moveTo(sx + 0.9, sy); c.arc(sx, sy, 0.9, 0, Math.PI * 2); } c.fill();
  c.fillStyle = o.speckLt || 'rgba(255,250,230,0.28)'; c.beginPath();
  for (let i = 0; i < ns * 0.5; i++) { const sx = x0 + dkR(seed, i + 9000) * w, sy = y0 + 3 + dkR(seed, i + 9500) * (h - 3); c.moveTo(sx + 0.7, sy); c.arc(sx, sy, 0.7, 0, Math.PI * 2); } c.fill();
  c.strokeStyle = o.crack || 'rgba(50,25,10,0.24)'; c.lineWidth = 1;
  for (let i = 0; i < w * h / 7000; i++) {
    let kx = x0 + dkR(seed, i + 1600) * w, ky = y0 + 12 + dkR(seed, i + 1700) * (h - 20); c.beginPath(); c.moveTo(kx, ky);
    for (let k = 0; k < 3; k++) { kx += 4 + dkR(seed, i * 5 + k + 1800) * 5; ky += (dkR(seed, i * 5 + k + 1900) - 0.5) * 8; c.lineTo(kx, ky); }
    c.stroke();
  }
  if (o.roots) {
    c.strokeStyle = o.roots; c.lineWidth = 1.2; c.lineCap = 'round';
    for (let i = 0; i < w / 70; i++) {
      let rx = x0 + dkR(seed, i + 1300) * w, ry = y0 + 2; c.beginPath(); c.moveTo(rx, ry);
      for (let k = 0; k < 4; k++) { rx += (dkR(seed, i * 7 + k + 1400) - 0.5) * 12; ry += 5 + dkR(seed, i * 7 + k + 1500) * 7; c.lineTo(rx, ry); }
      c.stroke();
    }
    c.lineCap = 'butt';
  }
  const np = Math.round(w * h / (o.stone || 2400)), pc = o.pebbles || ['#a89c90', '#8f8378', '#b8aa98', '#9a8270'];
  for (let i = 0; i < np; i++) {
    const sx = x0 + dkR(seed, i + 700) * w, sy = y0 + 10 + dkR(seed, i + 800) * (h - 14), r = 2.2 + dkR(seed, i + 900) * (o.big || 4.5);
    dkPebble(c, sx, sy, r * 1.25, r * 0.85, pc[i % pc.length], seed + i);
  }
}
