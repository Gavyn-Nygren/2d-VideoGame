/* ===== RICH PROPS KIT (Worlds 10-13, Nov 2026; its own file since Dec 2026) =====
   Gavyn asked for "way more detail" on the things players stand on, jump over, push, collect or dodge. These helpers
   draw the shared kinds of prop with the polish rules (base colour, darker lower/right side, a thin lit top/left edge,
   an outline in a dark shade of its own colour, a soft ground shadow) plus small themed details: wood grain, knots and
   nails; stone chips, specks and cracks; metal rivets and sheen; shaded pebbles; lumpy dirt with roots and crumbs.
   Placement is always from hash(), never Math.random(). Every helper takes the context to draw on first (ctx, or a
   cached picture's context: rkPic / artSprite), so still props can be painted once and copied each frame.
   Colours passed in are '#rrggbb' (shade / tint / mixCol only work on those). Names all start with rk. */
'use strict';
const rkH = (s, k) => hash(s | 0, k | 0);
const rkF = (s, k) => (hash(s | 0, k | 0) % 1000) / 1000;          // 0..1, stable
function rkRR(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function rkShadow(g, x, y, rx, ry, a) { g.fillStyle = 'rgba(20,18,40,' + (a === undefined ? 0.18 : a) + ')'; g.beginPath(); g.ellipse(x, y, Math.max(1, rx), Math.max(1, ry || rx * 0.25), 0, 0, Math.PI * 2); g.fill(); }
// a still picture painted once and copied each frame (the shared sprite cache; keys start 'rk|')
function rkPic(key, w, h, ox, oy, paint, k) { return artSprite('rk|' + key, w, h, ox, oy, paint, k); }
function rkPut(key, x, y, w, h, ox, oy, paint) { blitSprite(rkPic(key, w, h, ox, oy, paint), x, y); }
// lit top/left and dark lower/right inside a rounded box (call after filling it)
function rkBevel(g, x, y, w, h, r, col, o) {
  o = o || {};
  g.save(); rkRR(g, x, y, w, h, r); g.clip();
  g.fillStyle = shade(col, o.dark || 0.2); g.fillRect(x, y + h * (o.foot || 0.7), w, h); g.fillRect(x + w * (o.side || 0.86), y, w, h);
  g.fillStyle = 'rgba(255,255,255,' + (o.lit || 0.28) + ')'; g.fillRect(x, y, w, Math.max(1.5, Math.min(3.5, h * 0.12))); g.fillRect(x, y, Math.max(1.5, Math.min(3, w * 0.1)), h);
  g.restore();
}
function rkOutline(g, x, y, w, h, r, col, lw, t) { g.strokeStyle = shade(col, t || 0.55); g.lineWidth = lw || 2; rkRR(g, x + (lw || 2) / 2 - 0.5, y + (lw || 2) / 2 - 0.5, w - (lw || 2) + 1, h - (lw || 2) + 1, r); g.stroke(); }
// wavy wood grain across a box (horizontal planks unless vert), with knots
function rkGrain(g, x, y, w, h, col, seed, vert, n, noKnots) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.strokeStyle = shade(col, 0.3); g.globalAlpha = 0.45; g.lineWidth = 0.9; g.beginPath();
  const L = vert ? h : w, S = vert ? w : h; n = n || Math.max(2, Math.round(S / 5));
  for (let i = 0; i < n; i++) {
    const o = (i + 0.5 + (rkF(seed, i) - 0.5) * 0.6) * S / n, a = 0.8 + rkF(seed, i + 40) * 1.4, f = 0.05 + rkF(seed, i + 80) * 0.06;
    for (let t = 0; t <= L; t += 4) { const d = o + Math.sin(t * f + i) * a; vert ? (t ? g.lineTo(x + d, y + t) : g.moveTo(x + d, y + t)) : (t ? g.lineTo(x + t, y + d) : g.moveTo(x + t, y + d)); }
  }
  g.stroke(); g.globalAlpha = 1;
  // knots: a dark eye with a ring
  const nk = noKnots ? 0 : Math.max(0, Math.round(L * S / 900) - 0) + (rkH(seed, 7) % 2); // (a board with words on it asks for no knots)
  for (let k = 0; k < nk; k++) {
    const a = 6 + rkF(seed, 100 + k) * (L - 12), b = 3 + rkF(seed, 120 + k) * (S - 6), kx = vert ? x + b : x + a, ky = vert ? y + a : y + b;
    // (on a thin board a ringed knot reads as an eye: there it is only a small dark pin knot along the grain)
    if (S < 11) { g.fillStyle = shade(col, 0.36); g.beginPath(); g.ellipse(kx, ky, vert ? 0.8 : 1.8, vert ? 1.8 : 0.8, 0, 0, Math.PI * 2); g.fill(); continue; }
    g.fillStyle = shade(col, 0.42); g.beginPath(); g.ellipse(kx, ky, vert ? 1.4 : 2.4, vert ? 2.4 : 1.4, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = shade(col, 0.3); g.lineWidth = 0.8; g.beginPath(); g.ellipse(kx, ky, vert ? 2.6 : 4.2, vert ? 4.2 : 2.6, 0, 0, Math.PI * 2); g.stroke();
  }
  g.restore();
}
function rkNail(g, x, y, r, metal) { r = r || 1.6; g.fillStyle = shade(metal || '#9aa0b4', 0.45); g.beginPath(); g.arc(x, y + 0.4, r, 0, Math.PI * 2); g.fill(); g.fillStyle = metal || '#c7ccd9'; g.beginPath(); g.arc(x - 0.2, y - 0.1, r * 0.75, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.32, 0, Math.PI * 2); g.fill(); }
function rkRivet(g, x, y, r, col) { r = r || 2; g.fillStyle = shade(col, 0.45); g.beginPath(); g.arc(x + 0.5, y + 0.6, r, 0, Math.PI * 2); g.fill(); g.fillStyle = tint(col, 0.15); g.beginPath(); g.arc(x, y, r * 0.85, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2); g.fill(); }
// a wooden board or beam: planks (along its length), grain, knots, nails at the ends, bevel and outline
function rkBoard(g, x, y, w, h, col, seed, o) {
  o = o || {}; const vert = o.vert != null ? o.vert : h > w * 1.4, r = o.r != null ? o.r : Math.min(3, w / 4, h / 4);
  g.fillStyle = col; rkRR(g, x, y, w, h, r); g.fill();
  // plank to plank tone changes
  const np = o.planks || 1, L = vert ? w : h;
  if (np > 1) {
    g.save(); rkRR(g, x, y, w, h, r); g.clip();
    for (let i = 0; i < np; i++) { const a = i * L / np; g.fillStyle = (rkH(seed, 300 + i) % 3) === 0 ? 'rgba(255,255,255,0.07)' : (rkH(seed, 300 + i) % 3) === 1 ? 'rgba(40,20,0,0.07)' : 'rgba(0,0,0,0)'; vert ? g.fillRect(x + a, y, L / np, h) : g.fillRect(x, y + a, w, L / np); }
    g.strokeStyle = shade(col, 0.5); g.lineWidth = 1; g.beginPath();
    for (let i = 1; i < np; i++) { const a = Math.round(i * L / np) + 0.5; vert ? (g.moveTo(x + a, y), g.lineTo(x + a, y + h)) : (g.moveTo(x, y + a), g.lineTo(x + w, y + a)); }
    g.stroke(); g.restore();
  }
  rkGrain(g, x + 1, y + 1, w - 2, h - 2, col, seed, vert, o.grain, o.knots === false);
  // end splits / butt joints
  if (o.joints) { g.strokeStyle = shade(col, 0.5); g.lineWidth = 1; g.beginPath(); for (const jx of o.joints) { g.moveTo(x + jx + 0.5, y + 1); g.lineTo(x + jx + 0.5, y + h - 1); } g.stroke(); }
  rkBevel(g, x, y, w, h, r, col, { foot: vert ? 0.86 : 0.68, side: vert ? 0.78 : 0.93, lit: o.lit || 0.3 });
  if (o.nails !== false) {
    const nr = Math.max(1.1, Math.min(1.9, Math.min(w, h) * 0.12));
    if (vert) { for (const ny of [y + 4 + nr, y + h - 4 - nr]) for (const nx of (w > 14 ? [x + w * 0.3, x + w * 0.7] : [x + w / 2])) rkNail(g, nx, ny, nr, o.metal); }
    else for (const nx of [x + 4 + nr, x + w - 4 - nr]) for (const ny of (h > 14 ? [y + h * 0.3, y + h * 0.7] : [y + h / 2])) rkNail(g, nx, ny, nr, o.metal);
  }
  if (o.outline !== false) rkOutline(g, x, y, w, h, r, col, o.lw || 1.6, 0.58);
}
// a framed wooden crate: four frame boards, a diagonal brace, plank infill, nails at the corners
function rkCrate(g, x, y, w, h, col, seed, o) {
  o = o || {};
  const f = Math.max(3, Math.round(Math.min(w, h) * 0.16)), inner = shade(col, 0.12);
  g.fillStyle = inner; g.fillRect(x, y, w, h);
  // infill planks (vertical)
  const np = Math.max(2, Math.round(w / 10));
  g.save(); g.beginPath(); g.rect(x + f, y + f, w - 2 * f, h - 2 * f); g.clip();
  for (let i = 0; i < np; i++) { const px = x + f + i * (w - 2 * f) / np; g.fillStyle = mixCol(inner, col, 0.25 + rkF(seed, i) * 0.4); g.fillRect(px, y, (w - 2 * f) / np, h); }
  rkGrain(g, x + f, y + f, w - 2 * f, h - 2 * f, inner, seed + 3, true, np * 2);
  g.strokeStyle = shade(col, 0.5); g.lineWidth = 1; g.beginPath(); for (let i = 1; i < np; i++) { const px = Math.round(x + f + i * (w - 2 * f) / np) + 0.5; g.moveTo(px, y); g.lineTo(px, y + h); } g.stroke();
  g.fillStyle = 'rgba(20,10,0,0.18)'; g.fillRect(x + f, y + f, w - 2 * f, 3); g.fillRect(x + f, y + f, 2, h - 2 * f);
  g.restore();
  // the diagonal brace
  if (o.brace !== false) {
    g.save(); g.beginPath(); g.rect(x + f, y + f, w - 2 * f, h - 2 * f); g.clip();
    g.translate(x + w / 2, y + h / 2); g.rotate(-Math.atan2(h - 2 * f, w - 2 * f) * ((seed & 1) ? 1 : -1));
    const L = Math.hypot(w, h);
    g.fillStyle = 'rgba(20,10,0,0.22)'; g.fillRect(-L / 2, -f / 2 + 1.5, L, f);
    g.fillStyle = col; g.fillRect(-L / 2, -f / 2, L, f);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(-L / 2, -f / 2, L, 1.2);
    g.fillStyle = shade(col, 0.2); g.fillRect(-L / 2, f / 2 - 1.5, L, 1.5);
    g.restore();
  }
  // frame boards
  const bd = (bx, by, bw, bh, s, vert) => { g.fillStyle = col; g.fillRect(bx, by, bw, bh); rkGrain(g, bx, by, bw, bh, col, s, vert, 2); g.fillStyle = 'rgba(255,255,255,0.24)'; vert ? g.fillRect(bx, by, 1.2, bh) : g.fillRect(bx, by, bw, 1.2); g.fillStyle = shade(col, 0.18); vert ? g.fillRect(bx + bw - 1.2, by, 1.2, bh) : g.fillRect(bx, by + bh - 1.2, bw, 1.2); };
  bd(x, y + f, f, h - 2 * f, seed + 11, true); bd(x + w - f, y + f, f, h - 2 * f, seed + 12, true);
  bd(x, y, w, f, seed + 13, false); bd(x, y + h - f, w, f, seed + 14, false);
  g.strokeStyle = shade(col, 0.45); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x + f + 0.5, y + f); g.lineTo(x + f + 0.5, y + h - f); g.moveTo(x + w - f - 0.5, y + f); g.lineTo(x + w - f - 0.5, y + h - f); g.stroke();
  const nr = Math.max(1, f * 0.22);
  for (const [nx, ny] of [[x + f / 2, y + f / 2], [x + w - f / 2, y + f / 2], [x + f / 2, y + h - f / 2], [x + w - f / 2, y + h - f / 2]]) rkNail(g, nx, ny, nr, o.metal);
  // a stencil mark or a scuff
  if (o.mark) { g.fillStyle = shade(col, 0.5); g.globalAlpha = 0.35; g.font = '700 ' + Math.round(h * 0.26) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.mark, x + w / 2, y + h / 2); g.globalAlpha = 1; }
  g.strokeStyle = shade(col, 0.6); g.lineWidth = 1.5; g.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
}
// a cut stone block: chipped corners, specks, a hairline crack, bevel and outline
function rkStone(g, x, y, w, h, col, seed, o) {
  o = o || {}; const r = o.r != null ? o.r : 2.5;
  g.fillStyle = col; rkRR(g, x, y, w, h, r); g.fill();
  g.save(); rkRR(g, x, y, w, h, r); g.clip();
  // mottled face
  for (let k = 0; k < 3; k++) { g.fillStyle = (k % 2) ? 'rgba(255,255,255,0.07)' : 'rgba(20,20,40,0.07)'; g.beginPath(); g.ellipse(x + rkF(seed, k) * w, y + rkF(seed, k + 9) * h, w * (0.25 + rkF(seed, k + 3) * 0.2), h * (0.2 + rkF(seed, k + 6) * 0.2), 0, 0, Math.PI * 2); g.fill(); }
  // specks
  const ns = Math.round(w * h / 60);
  for (let k = 0; k < ns; k++) { g.fillStyle = (rkH(seed, 50 + k) % 3) ? 'rgba(20,20,40,0.22)' : 'rgba(255,255,255,0.3)'; g.fillRect(x + 2 + rkF(seed, 60 + k) * (w - 4), y + 2 + rkF(seed, 160 + k) * (h - 4), 1.2, 1.2); }
  g.restore();
  rkBevel(g, x, y, w, h, r, col, { foot: 0.78, side: 0.88, lit: 0.3, dark: 0.22 });
  // a crack
  if (o.crack !== false && rkH(seed, 3) % 3 === 0) {
    g.strokeStyle = shade(col, 0.55); g.lineWidth = 0.9; g.beginPath();
    let cx = x + w * (0.25 + rkF(seed, 4) * 0.5), cy = y + 1; g.moveTo(cx, cy);
    for (let k = 0; k < 3; k++) { cx += (rkF(seed, 20 + k) - 0.5) * w * 0.3; cy += h * 0.18; g.lineTo(cx, cy); }
    g.stroke();
  }
  // chipped corners
  g.fillStyle = shade(col, 0.32);
  for (let k = 0; k < 4; k++) if (rkH(seed, 30 + k) % 3 === 0) { const cx = k % 2 ? x + w - 1 : x + 1, cy = k > 1 ? y + h - 1 : y + 1, sx = k % 2 ? -1 : 1, sy = k > 1 ? -1 : 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * 4, cy); g.lineTo(cx, cy + sy * 3.5); g.closePath(); g.fill(); }
  if (o.moss) { g.fillStyle = 'rgba(110,160,80,0.55)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 3 + rkF(seed, 70 + k) * (w - 6), y + h - 2, 3 + rkF(seed, 80 + k) * 3, 1.8, 0, Math.PI, 0); g.fill(); } }
  rkOutline(g, x, y, w, h, r, col, o.lw || 1.6, 0.6);
}
// a metal plate: brushed sheen, seam, corner rivets, bevel and outline
function rkMetal(g, x, y, w, h, r, col, seed, o) {
  o = o || {};
  g.fillStyle = col; rkRR(g, x, y, w, h, r); g.fill();
  g.save(); rkRR(g, x, y, w, h, r); g.clip();
  g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1; g.beginPath();
  for (let k = 3; k < h; k += 3) { g.moveTo(x, y + k); g.lineTo(x + w, y + k + (rkF(seed, k) - 0.5)); } g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(x + w * 0.15, y); g.lineTo(x + w * 0.38, y); g.lineTo(x + w * 0.2, y + h); g.lineTo(x - w * 0.03, y + h); g.closePath(); g.fill();
  g.restore();
  rkBevel(g, x, y, w, h, r, col, { foot: 0.74, side: 0.9, lit: 0.34, dark: 0.24 });
  if (o.rivets !== false) { const m = Math.max(3, Math.min(5, Math.min(w, h) * 0.2)), rr2 = Math.max(1.2, Math.min(2.2, Math.min(w, h) * 0.08)); for (const [rx, ry] of [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m]]) rkRivet(g, rx, ry, rr2, col); }
  rkOutline(g, x, y, w, h, r, col, o.lw || 1.8, 0.6);
}
// a shaded pebble: base, dark lower-right, lit spot top-left, outline in its own darker shade
function rkPebble(g, x, y, rx, ry, col, rot) {
  rot = rot || 0;
  g.fillStyle = 'rgba(20,18,40,0.22)'; g.beginPath(); g.ellipse(x + rx * 0.25, y + ry * 0.55, rx, ry * 0.7, rot, 0, Math.PI * 2); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill();
  g.fillStyle = shade(col, 0.25); g.beginPath(); g.ellipse(x + rx * 0.22, y + ry * 0.25, rx * 0.78, ry * 0.72, rot, 0, Math.PI * 2); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(x - rx * 0.12, y - ry * 0.14, rx * 0.74, ry * 0.68, rot, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(x - rx * 0.38, y - ry * 0.4, rx * 0.28, ry * 0.2, rot - 0.4, 0, Math.PI * 2); g.fill();
  g.strokeStyle = shade(col, 0.5); g.lineWidth = 0.9; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.stroke();
}
// a dug-up mound of earth: overlapping clods, crumbs, a pebble or two, roots, lit tops and a soft shadow.
// (cx, by) = middle of its foot; w x h its size
function rkMound(g, cx, by, w, h, col, seed, o) {
  o = o || {};
  rkShadow(g, cx, by + 1, w * 0.56, Math.max(2.5, h * 0.18), 0.22);
  const dk = shade(col, 0.35), lt = tint(col, 0.18);
  // body
  g.fillStyle = col; g.beginPath(); g.moveTo(cx - w / 2, by);
  g.bezierCurveTo(cx - w * 0.42, by - h * 0.7, cx - w * 0.2, by - h, cx, by - h); g.bezierCurveTo(cx + w * 0.22, by - h, cx + w * 0.44, by - h * 0.66, cx + w / 2, by); g.closePath(); g.fill();
  // shaded right and foot
  g.save(); g.clip();
  g.fillStyle = shade(col, 0.2); g.beginPath(); g.ellipse(cx + w * 0.32, by, w * 0.4, h * 0.95, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(20,10,0,0.18)'; g.fillRect(cx - w / 2, by - h * 0.22, w, h);
  // clods: lumps with lit tops and dark undersides
  const n = Math.max(o.clods ? 3 : 5, Math.round(w / 6 * (o.clods || 1)));
  for (let k = 0; k < n; k++) {
    const fx = rkF(seed, k), fy = rkF(seed, k + 20), lx = cx - w * 0.42 + fx * w * 0.84, top = by - h * (1 - Math.pow(Math.abs(lx - cx) / (w / 2), 2) * 0.85);
    const ly = top + (by - top) * (0.15 + fy * 0.75), r = 2 + rkF(seed, k + 40) * Math.max(2, h * 0.16);
    g.fillStyle = dk; g.beginPath(); g.ellipse(lx + 0.6, ly + 0.9, r, r * 0.72, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = (k % 3) ? col : mixCol(col, '#ffffff', 0.06); g.beginPath(); g.ellipse(lx, ly, r, r * 0.7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = lt; g.beginPath(); g.ellipse(lx - r * 0.25, ly - r * 0.32, r * 0.55, r * 0.26, -0.2, 0, Math.PI * 2); g.fill();
  }
  // roots
  g.strokeStyle = mixCol(col, '#f0d8a8', 0.35); g.lineWidth = 1; g.beginPath();
  for (let k = 0; k < 2; k++) { const rx = cx - w * 0.3 + rkF(seed, 60 + k) * w * 0.6, ry = by - h * (0.3 + rkF(seed, 62 + k) * 0.35); g.moveTo(rx, ry); g.quadraticCurveTo(rx + 4, ry + 2, rx + 6 + rkF(seed, 64 + k) * 4, ry - 2); }
  g.stroke();
  g.restore();
  // lit rim along the top
  g.strokeStyle = 'rgba(255,240,210,' + (o.rim || 0.35) + ')'; g.lineWidth = 1.5; g.beginPath();
  g.moveTo(cx - w * 0.36, by - h * 0.52); g.bezierCurveTo(cx - w * 0.24, by - h * 0.92, cx - w * 0.08, by - h * 0.99, cx + w * 0.08, by - h * 0.97); g.stroke();
  // outline
  g.strokeStyle = shade(col, 0.55); g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - w / 2, by);
  g.bezierCurveTo(cx - w * 0.42, by - h * 0.7, cx - w * 0.2, by - h, cx, by - h); g.bezierCurveTo(cx + w * 0.22, by - h, cx + w * 0.44, by - h * 0.66, cx + w / 2, by); g.stroke();
  // crumbs and pebbles spilled at the foot
  for (let k = 0; k < 6; k++) { const px = cx + (rkF(seed, 90 + k) - 0.5) * w * 1.25, s = 1 + rkF(seed, 100 + k) * 1.6; g.fillStyle = k % 2 ? dk : col; g.beginPath(); g.ellipse(px, by - s * 0.5, s * 1.2, s * 0.8, 0, 0, Math.PI * 2); g.fill(); }
  if (o.pebbles !== false) { rkPebble(g, cx - w * 0.22, by - h * 0.32, 2.6, 2, o.stone || '#9a97a8', 0.2); rkPebble(g, cx + w * 0.3, by - 2, 2.2, 1.7, o.stone || '#9a97a8', -0.3); }
  if (o.grass) { g.strokeStyle = o.grass; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k < 3; k++) { const gx = cx - w * 0.5 + 2 + k * 3; g.moveTo(gx, by); g.lineTo(gx - 1 + k, by - 4 - k); } for (let k = 0; k < 3; k++) { const gx = cx + w * 0.5 - 2 - k * 3; g.moveTo(gx, by); g.lineTo(gx + 1 - k, by - 4 - k); } g.stroke(); }
}
// a band of earth seen from the side, top edge given by topY(x): strata, shaded pebbles, roots, worm holes and
// crumbs. Paint into a cached picture (it has a lot in it). cols = { dirt, deep, stone }
function rkEarth(g, x0, x1, topY, bottom, cols, seed) {
  const dirt = cols.dirt, deep = cols.deep || shade(dirt, 0.35), stone = cols.stone || '#8e8a9c';
  // strata: wavy bands that darken with depth
  for (let b = 1; b <= 4; b++) {
    g.fillStyle = mixCol(dirt, deep, b / 4); g.beginPath();
    for (let x = x0; x <= x1 + 8; x += 8) { const y = topY(x) + b * 22 + Math.sin(x * 0.021 + b * 1.7 + seed) * 5 + Math.sin(x * 0.057 + b) * 2.5; x === x0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.lineTo(x1 + 8, bottom + 10); g.lineTo(x0, bottom + 10); g.closePath(); g.fill();
  }
  // thin light seams on the strata tops
  g.strokeStyle = 'rgba(255,230,190,0.08)'; g.lineWidth = 1.2; g.beginPath();
  for (let b = 1; b <= 3; b++) for (let x = x0; x <= x1 + 8; x += 8) { const y = topY(x) + b * 22 + Math.sin(x * 0.021 + b * 1.7 + seed) * 5 + Math.sin(x * 0.057 + b) * 2.5; x === x0 ? g.moveTo(x, y) : g.lineTo(x, y); }
  g.stroke();
  // roots hanging from the turf
  g.strokeStyle = mixCol(dirt, '#e8cfa0', 0.3); g.lineWidth = 1.1; g.beginPath();
  for (let x = x0 + 10; x < x1; x += 26) { const h = rkH(seed + 5, x | 0); if (h % 3) continue; const ty = topY(x) + 4; let px = x, py = ty; g.moveTo(px, py); for (let k = 0; k < 3; k++) { px += ((h >>> (k * 3)) % 7) - 3; py += 5 + ((h >>> (k * 2)) % 4); g.lineTo(px, py); } }
  g.stroke();
  // shaded pebbles and stones, more and bigger with depth
  for (let x = x0 + 6; x < x1; x += 13) {
    const h = rkH(seed, x | 0); if (h % 4 === 0) continue;
    const d = 10 + (h % 997) / 997 * (bottom - topY(x) - 14), y = topY(x) + d; if (y > bottom - 3) continue;
    const big = d > 45 && h % 5 === 0, rx = big ? 4.5 + (h % 4) : 1.6 + (h % 3) * 0.8;
    rkPebble(g, x + ((h >>> 8) % 9), y, rx, rx * 0.72, mixCol(stone, dirt, (h >>> 4) % 3 * 0.18), ((h >>> 6) % 10) / 10 - 0.5);
  }
  // worm holes and crumbs
  for (let x = x0 + 9; x < x1; x += 19) { const h = rkH(seed + 9, x | 0), y = topY(x) + 14 + (h % 80); if (y > bottom - 4) continue; g.fillStyle = 'rgba(20,10,10,0.35)'; g.beginPath(); g.ellipse(x, y, 1.6, 1.1, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,230,190,0.12)'; g.fillRect(x - 3 + (h % 6), y + 4, 1.3, 1.3); }
}
// a little grass tuft (blades in two tones), for ground edges
function rkTuft(g, x, y, s, col, seed) {
  const n = 4 + rkH(seed, 1) % 3;
  g.lineCap = 'round';
  for (let k = 0; k < n; k++) { const a = (k / (n - 1) - 0.5) * 1.3 + (rkF(seed, k) - 0.5) * 0.3, l = s * (0.6 + rkF(seed, k + 9) * 0.6); g.strokeStyle = k % 2 ? col : shade(col, 0.18); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x + (k - n / 2) * 1.2, y); g.quadraticCurveTo(x + Math.sin(a) * l * 0.4, y - l * 0.6, x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); }
  g.lineCap = 'butt';
}
