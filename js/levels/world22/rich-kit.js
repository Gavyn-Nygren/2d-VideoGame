/* Pip & Bo - Rich props kit for Worlds 22-25 (it used to sit at the top of 22-1's file). */
'use strict';

/* ---------- Rich props kit for Worlds 22-25 (drawing only) ----------
   ERICH.* draws richer still props onto any canvas context `c`: wood boards with grain, knots and nails, logs with bark
   ridges and ringed ends, shaded pebbles, carved stone blocks with chips, cracks and moss, riveted metal and stitched
   cushions. Placement comes from hash() (never Math.random()). ERICH.put caches a still picture once (artSprite, keyed
   by size/seed/colour) and copies it each frame. Used by all four worlds' level files (this file loads first). */
const ERICH = (() => {
  const fr = (a, b) => (hash(a | 0, b | 0) % 10007) / 10007;
  const put = (key, w, h, ox, oy, paint, x, y) => blitSprite(artSprite('E:' + key, w, h, ox, oy, paint), x, y);
  function shadow(c, x, y, rx, ry, a) { c.fillStyle = 'rgba(20,20,40,' + (a == null ? 0.18 : a) + ')'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
  // a wavy wood-grain line from (x0,y) to (x1,y)
  function grainLine(c, x0, x1, y, amp, ph, k) { c.moveTo(x0, y); for (let x = x0 + 6; x <= x1 + 0.1; x += 6) c.lineTo(Math.min(x, x1), y + Math.sin(x * k + ph) * amp); }
  // one wooden board, lengthwise along x (pass vert:true to stand it up): o = { col, seed, r, lw, nails, knots, end }
  function board(c, x, y, w, h, o = {}) {
    if (o.vert) { c.save(); c.translate(x, y + h); c.rotate(-Math.PI / 2); board(c, 0, 0, h, w, Object.assign({}, o, { vert: false })); c.restore(); return; }
    const col = o.col || '#b9824e', dk = o.edge || shade(col, 0.42), r = o.r == null ? Math.min(3, h / 3) : o.r, s = o.seed || 1;
    rrOn(c, x, y, w, h, r); c.fillStyle = col; c.fill();
    c.save(); rrOn(c, x, y, w, h, r); c.clip();
    c.fillStyle = shade(col, 0.12); c.fillRect(x, y + h * 0.58, w, h * 0.42);
    c.fillStyle = shade(col, 0.22); c.fillRect(x, y + h - Math.max(1.5, h * 0.14), w, h);
    // grain: long wavy lines, darker and lighter
    const n = Math.max(2, Math.round(h / 5));
    c.lineWidth = Math.max(0.8, Math.min(1.4, h / 14)); c.lineCap = 'round';
    c.strokeStyle = shade(col, 0.3); c.globalAlpha = 0.5; c.beginPath();
    for (let i = 1; i < n; i++) { const yy = y + h * i / n + (fr(s, i) - 0.5) * 2; grainLine(c, x + fr(s, i + 40) * w * 0.2, x + w - fr(s, i + 80) * w * 0.25, yy, Math.min(1.6, h * 0.08), s + i * 1.7, 0.035 + fr(s, i + 9) * 0.03); }
    c.stroke();
    c.strokeStyle = tint(col, 0.35); c.globalAlpha = 0.4; c.beginPath();
    for (let i = 0; i < n - 1; i++) { const yy = y + h * (i + 0.5) / n; grainLine(c, x + w * (0.1 + fr(s, i + 120) * 0.4), x + w * (0.5 + fr(s, i + 160) * 0.45), yy, 1, s * 3 + i, 0.05); }
    c.stroke(); c.globalAlpha = 1;
    // knots with rings
    const kn = o.knots == null ? Math.min(3, Math.floor(w / 70) + (fr(s, 7) < 0.6 ? 1 : 0)) : o.knots;
    for (let i = 0; i < kn; i++) {
      const kx = x + w * (0.15 + 0.7 * fr(s, i + 200)), ky = y + h * (0.3 + 0.4 * fr(s, i + 220)), kr = Math.max(1.6, Math.min(h * 0.22, 4.5));
      c.fillStyle = shade(col, 0.45); c.beginPath(); c.ellipse(kx, ky, kr * 1.5, kr, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = shade(col, 0.25); c.lineWidth = 0.9; c.beginPath(); c.ellipse(kx, ky, kr * 2.6, kr * 1.7, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = tint(col, 0.3); c.beginPath(); c.ellipse(kx - kr * 0.4, ky - kr * 0.35, kr * 0.5, kr * 0.3, 0, 0, Math.PI * 2); c.fill();
    }
    // lit top and left edges
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, y, w, Math.max(1.2, Math.min(2.5, h * 0.12)));
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x, y, Math.max(1.5, Math.min(3, w * 0.03)), h);
    c.restore();
    c.strokeStyle = dk; c.lineWidth = o.lw || 1.6; rrOn(c, x, y, w, h, r); c.stroke();
    if (o.end) { c.strokeStyle = shade(col, 0.3); c.lineWidth = 0.8; for (let k = 1; k <= 2; k++) { c.beginPath(); c.arc(x + w - 1, y + h / 2, h * 0.18 * k, Math.PI * 0.6, Math.PI * 1.4); c.stroke(); } }
    if (o.nails !== false && w > 24) nails(c, [[x + Math.min(6, w * 0.08), y + h / 2], [x + w - Math.min(6, w * 0.08), y + h / 2]], Math.max(1.3, Math.min(2.2, h * 0.13)));
  }
  // round nail heads with a glint
  function nails(c, pts, r) {
    for (const [nx, ny] of pts) {
      c.fillStyle = 'rgba(30,20,10,0.35)'; c.beginPath(); c.arc(nx + 0.6, ny + 0.7, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#8c8a92'; c.beginPath(); c.arc(nx, ny, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d8d6de'; c.beginPath(); c.arc(nx - r * 0.35, ny - r * 0.35, r * 0.42, 0, Math.PI * 2); c.fill();
    }
  }
  // rivets (metal)
  function rivets(c, pts, r, col) {
    for (const [nx, ny] of pts) {
      c.fillStyle = shade(col || '#9aa2b4', 0.45); c.beginPath(); c.arc(nx + 0.5, ny + 0.6, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = col || '#9aa2b4'; c.beginPath(); c.arc(nx, ny, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(nx - r * 0.35, ny - r * 0.35, r * 0.38, 0, Math.PI * 2); c.fill();
    }
  }
  // a shaded pebble: base, darker lower-right, lit top-left, outline in its own dark
  function pebble(c, x, y, rx, ry, col, s, noShadow) {
    if (!noShadow) { c.fillStyle = 'rgba(30,20,20,0.18)'; c.beginPath(); c.ellipse(x + rx * 0.25, y + ry * 0.75, rx * 1.05, ry * 0.45, 0, 0, Math.PI * 2); c.fill(); }
    const a = (fr(s, 1) - 0.5) * 0.6;
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath();
    for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2, k = 0.86 + fr(s, i + 3) * 0.2; c.lineTo(Math.cos(t) * rx * k, Math.sin(t) * ry * k); }
    c.closePath(); c.fillStyle = col; c.fill();
    c.save(); c.clip();
    c.fillStyle = shade(col, 0.28); c.beginPath(); c.ellipse(rx * 0.35, ry * 0.5, rx * 1.05, ry * 0.8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.ellipse(-rx * 0.3, -ry * 0.38, rx * 0.45, ry * 0.3, -0.3, 0, Math.PI * 2); c.fill();
    if (rx > 4) { c.fillStyle = shade(col, 0.4); c.globalAlpha = 0.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((fr(s, i + 20) - 0.5) * rx, (fr(s, i + 30) - 0.5) * ry, 0.7, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; }
    c.restore();
    c.strokeStyle = shade(col, 0.45); c.lineWidth = rx > 5 ? 1.2 : 0.8; c.stroke();
    c.restore();
  }
  // a carved stone block: bevel, chips at the corners, a crack, specks, optional moss on top
  function stone(c, x, y, w, h, o = {}) {
    const col = o.col || '#9aa0ae', s = o.seed || 1, r = o.r == null ? 3 : o.r;
    c.fillStyle = col; rrOn(c, x, y, w, h, r); c.fill();
    c.save(); rrOn(c, x, y, w, h, r); c.clip();
    const b = Math.max(2, Math.min(5, Math.min(w, h) * 0.14));
    c.fillStyle = tint(col, 0.22); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - b, y + b); c.lineTo(x + b, y + b); c.lineTo(x + b, y + h - b); c.lineTo(x, y + h); c.closePath(); c.fill();
    c.fillStyle = shade(col, 0.24); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x + b, y + h - b); c.lineTo(x + w - b, y + h - b); c.lineTo(x + w - b, y + b); c.closePath(); c.fill();
    for (let i = 0; i < Math.max(2, Math.round(w * h / 300)); i++) {
      const px = x + b + fr(s, i + 10) * (w - 2 * b), py = y + b + fr(s, i + 50) * (h - 2 * b), lit = fr(s, i + 90) < 0.4;
      c.fillStyle = lit ? 'rgba(255,255,255,0.18)' : shade(col, 0.32); c.globalAlpha = lit ? 1 : 0.5;
      c.beginPath(); c.arc(px, py, 0.7 + fr(s, i + 130) * 1.3, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    if (o.crack !== false && fr(s, 3) < 0.7) {
      const cx = x + w * (0.25 + fr(s, 4) * 0.5), cy = y + b;
      c.strokeStyle = shade(col, 0.45); c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy);
      c.lineTo(cx + (fr(s, 5) - 0.5) * w * 0.25, cy + h * 0.3); c.lineTo(cx + (fr(s, 6) - 0.5) * w * 0.3, cy + h * 0.55);
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(cx + 1, cy); c.lineTo(cx + 1 + (fr(s, 5) - 0.5) * w * 0.25, cy + h * 0.3); c.stroke();
    }
    c.fillStyle = shade(col, 0.4);
    if (fr(s, 11) < 0.5) { c.beginPath(); c.moveTo(x + w, y + 2); c.lineTo(x + w - 5, y + 3); c.lineTo(x + w, y + 8); c.fill(); }
    if (fr(s, 12) < 0.45) { c.beginPath(); c.moveTo(x, y + h - 2); c.lineTo(x + 5, y + h - 3); c.lineTo(x, y + h - 8); c.fill(); }
    c.restore();
    c.strokeStyle = o.edge || shade(col, 0.48); c.lineWidth = o.lw || 1.6; rrOn(c, x, y, w, h, r); c.stroke();
    if (o.moss) {
      c.fillStyle = o.moss; c.beginPath();
      for (let i = 0; i < Math.round(w / 7); i++) { const mx = x + 2 + fr(s, i + 300) * (w - 4); c.moveTo(mx + 4, y); c.ellipse(mx, y + 0.5, 3 + fr(s, i + 330) * 3, 2 + fr(s, i + 360) * 1.6, 0, 0, Math.PI * 2); }
      c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); for (let i = 0; i < Math.round(w / 14); i++) { const mx = x + 3 + fr(s, i + 400) * (w - 6); c.moveTo(mx + 1.6, y - 1); c.arc(mx, y - 1, 1.6, 0, Math.PI * 2); } c.fill();
    }
  }
  // a riveted metal plate with brushed lines and a sheen
  function metal(c, x, y, w, h, o = {}) {
    const col = o.col || '#a8b0c0', s = o.seed || 1, r = o.r == null ? 2 : o.r;
    const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, tint(col, 0.25)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, 0.22));
    c.fillStyle = g; rrOn(c, x, y, w, h, r); c.fill();
    c.save(); rrOn(c, x, y, w, h, r); c.clip();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 0.8; c.beginPath();
    for (let i = 0; i < Math.round(h / 3); i++) { const yy = y + 2 + i * 3 + fr(s, i) * 1.5, x0 = x + fr(s, i + 30) * w * 0.4; c.moveTo(x0, yy); c.lineTo(x0 + w * (0.2 + fr(s, i + 60) * 0.5), yy); }
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.moveTo(x + w * 0.15, y); c.lineTo(x + w * 0.35, y); c.lineTo(x + w * 0.1, y + h); c.lineTo(x - w * 0.1, y + h); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y, w, 1.5);
    c.restore();
    c.strokeStyle = shade(col, 0.5); c.lineWidth = o.lw || 1.6; rrOn(c, x, y, w, h, r); c.stroke();
    if (o.rivets !== false) { const i = Math.min(4, Math.min(w, h) * 0.18); rivets(c, [[x + i, y + i], [x + w - i, y + i], [x + i, y + h - i], [x + w - i, y + h - i]], Math.max(1.2, Math.min(2.2, Math.min(w, h) * 0.08)), tint(col, 0.1)); }
  }
  // a puffy stitched cushion: rounded body, shaded underside, lit top, dashed seam, a tufting button with creases
  function cushion(c, x, y, w, h, o = {}) {
    const col = o.col || '#f4a0a0', r = o.r == null ? Math.min(w, h) * 0.32 : o.r, dk = shade(col, 0.32);
    c.fillStyle = col; rrOn(c, x, y, w, h, r); c.fill();
    c.save(); rrOn(c, x, y, w, h, r); c.clip();
    c.fillStyle = shade(col, 0.14); c.beginPath(); c.ellipse(x + w * 0.62, y + h * 1.02, w * 0.75, h * 0.45, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(x + w * 0.34, y + h * 0.2, w * 0.36, h * 0.16, -0.15, 0, Math.PI * 2); c.fill();
    c.restore();
    const ins = Math.max(3, Math.min(w, h) * 0.16);
    c.save(); c.setLineDash([2.4, 2.2]); c.strokeStyle = o.thread || shade(col, 0.22); c.lineWidth = 1; rrOn(c, x + ins, y + ins, w - ins * 2, h - ins * 2, Math.max(1, r - ins)); c.stroke(); c.restore();
    if (o.button !== false) {
      const bx = x + w / 2, by = y + h / 2, br = Math.max(1.6, Math.min(w, h) * 0.08);
      c.strokeStyle = shade(col, 0.2); c.lineWidth = 0.9; c.beginPath();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; c.moveTo(bx + Math.cos(a) * br * 1.4, by + Math.sin(a) * br * 1.4); c.lineTo(bx + Math.cos(a) * br * 3.4, by + Math.sin(a) * br * 3.4); }
      c.stroke();
      c.fillStyle = shade(col, 0.3); c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.arc(bx - br * 0.3, by - br * 0.3, br * 0.4, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = o.edge || dk; c.lineWidth = o.lw || 1.8; rrOn(c, x, y, w, h, r); c.stroke();
  }
  // a log lying along x from 0 to len, centred on y = 0, radius r: bark ridges, knots, moss, a ringed cut end
  function log(c, len, r, o = {}) {
    const col = o.col || '#9a6a3c', s = o.seed || 3, dk = shade(col, 0.45);
    rrOn(c, 0, -r, len, r * 2, r); c.fillStyle = col; c.fill();
    c.save(); rrOn(c, 0, -r, len, r * 2, r); c.clip();
    c.fillStyle = shade(col, 0.2); c.fillRect(0, r * 0.25, len, r);
    c.fillStyle = shade(col, 0.34); c.fillRect(0, r * 0.7, len, r);
    c.fillStyle = 'rgba(255,240,210,0.22)'; c.fillRect(0, -r, len, r * 0.45);
    const n = Math.max(3, Math.round(r / 3.2));
    for (let i = 0; i < n; i++) {
      const yy = -r + (i + 0.5) * (2 * r / n);
      let x = fr(s, i) * 20;
      while (x < len) {
        const seg = 22 + fr(s, i * 31 + x) * 40;
        c.strokeStyle = shade(col, 0.42); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, yy);
        c.quadraticCurveTo(x + seg / 2, yy + (fr(s, x + i) - 0.5) * 3, Math.min(len, x + seg), yy + (fr(s, x * 2 + i) - 0.5) * 2); c.stroke();
        c.strokeStyle = 'rgba(255,235,200,0.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 2, yy - 1.6); c.lineTo(Math.min(len, x + seg * 0.8), yy - 1.4); c.stroke();
        x += seg + 5 + fr(s, i + x) * 12;
      }
    }
    for (let i = 0; i < Math.max(1, Math.floor(len / 90)); i++) {
      const kx = 30 + fr(s, i + 500) * (len - 60), ky = (fr(s, i + 520) - 0.5) * r * 0.9, kr = r * 0.32;
      c.fillStyle = shade(col, 0.5); c.beginPath(); c.ellipse(kx, ky, kr * 1.3, kr, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = shade(col, 0.3); c.lineWidth = 1.2; c.beginPath(); c.ellipse(kx, ky, kr * 2, kr * 1.5, 0, 0, Math.PI * 2); c.stroke();
      c.fillStyle = tint(col, 0.25); c.beginPath(); c.ellipse(kx - kr * 0.3, ky - kr * 0.3, kr * 0.45, kr * 0.3, 0, 0, Math.PI * 2); c.fill();
    }
    if (o.moss) {
      c.fillStyle = o.moss; c.beginPath();
      for (let i = 0; i < Math.floor(len / 14); i++) { if (fr(s, i + 700) < 0.45) continue; const mx = 8 + i * 14 + fr(s, i + 720) * 8; c.moveTo(mx + 6, -r); c.ellipse(mx, -r + 1, 5 + fr(s, i + 740) * 5, 3 + fr(s, i + 760) * 2.5, 0, 0, Math.PI * 2); }
      c.fill();
      c.fillStyle = tint(o.moss, 0.35); c.beginPath();
      for (let i = 0; i < Math.floor(len / 22); i++) { if (fr(s, i + 800) < 0.5) continue; const mx = 10 + i * 22; c.moveTo(mx + 2, -r); c.arc(mx, -r, 2, 0, Math.PI * 2); }
      c.fill();
    }
    c.restore();
    c.strokeStyle = dk; c.lineWidth = o.lw || 2.5; rrOn(c, 0, -r, len, r * 2, r); c.stroke();
    const ex = len - r * 0.35, ew = Math.max(4, r * 0.42);
    c.fillStyle = shade(col, 0.3); c.beginPath(); c.ellipse(ex, 0, ew + 1.5, r, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = o.endCol || '#e9c48e'; c.beginPath(); c.ellipse(ex, 0, ew, r - 2.5, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#b98a54'; c.lineWidth = 1;
    for (let k = 1; k <= 3; k++) { c.beginPath(); c.ellipse(ex, 0, ew * k / 4, (r - 2.5) * k / 4, 0, 0, Math.PI * 2); c.stroke(); }
    c.strokeStyle = '#a0703c'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(ex, 0); c.lineTo(ex + ew * 0.5, -(r - 3) * 0.7); c.moveTo(ex, 0); c.lineTo(ex - ew * 0.4, (r - 3) * 0.6); c.stroke();
    c.fillStyle = '#8a5a2c'; c.beginPath(); c.arc(ex, 0, 1.4, 0, Math.PI * 2); c.fill();
    c.strokeStyle = dk; c.lineWidth = 1.6; c.beginPath(); c.ellipse(ex, 0, ew + 1.5, r, 0, 0, Math.PI * 2); c.stroke();
  }
  // a wooden crate: inner planks, a frame of four boards, a diagonal brace, nails at the corners, an outline
  function crate(c, x, y, w, h, o = {}) {
    const col = o.col || '#b5864f', s = o.seed || 1, f = Math.max(4, Math.min(w, h) * 0.15), dk = o.edge || shade(col, 0.5);
    c.fillStyle = shade(col, 0.35); rrOn(c, x, y, w, h, 3); c.fill();
    const n = Math.max(2, Math.round((h - 2 * f) / 12)), ph = (h - 2 * f) / n;
    for (let i = 0; i < n; i++) board(c, x + f - 1, y + f + i * ph, w - 2 * f + 2, ph, { col: i % 2 ? shade(col, 0.06) : col, seed: s * 7 + i, r: 0, nails: false, lw: 0.8, knots: i === 1 ? 1 : 0 });
    if (o.brace !== false) {
      c.save(); c.beginPath(); c.rect(x + f, y + f, w - 2 * f, h - 2 * f); c.clip();
      const iw = w - 2 * f, ih = h - 2 * f, len = Math.hypot(iw, ih);
      c.translate(x + w / 2, y + h / 2); c.rotate(Math.atan2(ih, iw) * (o.flip ? -1 : 1));
      c.fillStyle = 'rgba(20,10,0,0.3)'; c.fillRect(-len / 2, -f / 2 + 1.5, len, f);
      board(c, -len / 2, -f / 2, len, f, { col: tint(col, 0.06), seed: s * 7 + 50, r: 0, nails: false, lw: 1, knots: 0 });
      c.restore();
    }
    board(c, x, y, w, f, { col: tint(col, 0.08), seed: s * 7 + 61, r: 1.5, nails: false, lw: 1.1, knots: 0 });
    board(c, x, y + h - f, w, f, { col: shade(col, 0.04), seed: s * 7 + 62, r: 1.5, nails: false, lw: 1.1, knots: 0 });
    board(c, x, y + f - 1, f, h - 2 * f + 2, { col, seed: s * 7 + 63, r: 0, nails: false, lw: 1.1, knots: 0, vert: true });
    board(c, x + w - f, y + f - 1, f, h - 2 * f + 2, { col: shade(col, 0.08), seed: s * 7 + 64, r: 0, nails: false, lw: 1.1, knots: 0, vert: true });
    const nr = Math.max(1.1, f * 0.18);
    nails(c, [[x + f / 2, y + f / 2], [x + w - f / 2, y + f / 2], [x + f / 2, y + h - f / 2], [x + w - f / 2, y + h - f / 2]], nr);
    c.strokeStyle = dk; c.lineWidth = o.lw || 1.8; rrOn(c, x, y, w, h, 3); c.stroke();
  }
  // a hay bale centred on (0,0): straw texture in two tones, stray straws, two twine bands with shadows, shaded body
  function bale(c, w, h, gold, o = {}) {
    const col = gold ? '#ffd84a' : (o.col || '#f2cf63'), dk = gold ? '#b8862e' : shade(col, 0.42), x = -w / 2, y = -h / 2, r = Math.min(5, h * 0.22), s = o.seed || 5;
    rrOn(c, x, y, w, h, r); c.fillStyle = col; c.fill();
    c.save(); rrOn(c, x, y, w, h, r); c.clip();
    c.fillStyle = shade(col, 0.16); c.fillRect(x, y + h * 0.62, w, h);
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x, y, w, h * 0.16);
    c.lineCap = 'round';
    const n = Math.round(w * h / 14);
    for (const [cl, lw, off] of [[shade(col, 0.32), 1, 0], [tint(col, 0.45), 0.9, 900]]) {
      c.strokeStyle = cl; c.lineWidth = lw; c.beginPath();
      for (let i = 0; i < n; i++) { const px = x + fr(s, i + off) * w, py = y + fr(s, i + off + 400) * h, a = (fr(s, i + off + 800) - 0.5) * 0.7, l = 3 + fr(s, i + off + 1200) * 5; c.moveTo(px, py); c.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); }
      c.stroke();
    }
    c.restore();
    c.strokeStyle = dk; c.lineWidth = Math.max(1.2, h * 0.08); rrOn(c, x, y, w, h, r); c.stroke();
    // stray straws poking out of the ends
    c.strokeStyle = shade(col, 0.1); c.lineWidth = 1;
    c.beginPath(); for (let i = 0; i < 4; i++) { const py = y + h * (0.2 + fr(s, i + 1600) * 0.6), side = i % 2 ? 1 : -1, bx = side > 0 ? x + w : x; c.moveTo(bx - side, py); c.lineTo(bx + side * (2 + fr(s, i + 1700) * 3), py + (fr(s, i + 1800) - 0.5) * 3); } c.stroke();
    // twine: a shadow line beside each band, then the band with a light fleck
    for (const k of [-0.24, 0.24]) {
      const bx = k * w;
      c.strokeStyle = 'rgba(80,40,10,0.35)'; c.lineWidth = Math.max(1.5, w * 0.05); c.beginPath(); c.moveTo(bx + 1.2, y + 0.5); c.lineTo(bx + 1.2, y + h - 0.5); c.stroke();
      c.strokeStyle = gold ? '#b8862e' : '#a0522d'; c.lineWidth = Math.max(1.4, w * 0.055); c.beginPath(); c.moveTo(bx, y + 0.5); c.lineTo(bx, y + h - 0.5); c.stroke();
      c.strokeStyle = 'rgba(255,220,180,0.5)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(bx - 0.5, y + 1.5); c.lineTo(bx - 0.5, y + h * 0.4); c.stroke();
    }
  }
  // a pumpkin centred on (0,0): ribbed lobes shaded back to front, a grained stem, a curly vine and a glint
  function pumpkin(c, rx, ry, o = {}) {
    const col = o.col || '#ff8a2a', dk = shade(col, 0.4);
    c.fillStyle = shade(col, 0.15); c.beginPath(); c.ellipse(0, 1, rx, ry, 0, 0, Math.PI * 2); c.fill();
    for (const [lx, lw, t] of [[-0.55, 0.5, 0.1], [0.55, 0.5, 0.18], [-0.25, 0.48, 0.02], [0.25, 0.48, 0.08], [0, 0.42, -0.06]]) {
      c.fillStyle = t < 0 ? tint(col, -t) : shade(col, t); c.beginPath(); c.ellipse(lx * rx, 1, lw * rx, ry * 0.98, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = dk; c.globalAlpha = 0.45; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
    }
    c.save(); c.beginPath(); c.ellipse(0, 1, rx, ry, 0, 0, Math.PI * 2); c.clip();
    c.fillStyle = 'rgba(120,40,0,0.22)'; c.beginPath(); c.ellipse(rx * 0.3, ry * 0.9, rx * 1.1, ry * 0.5, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    c.strokeStyle = dk; c.lineWidth = 1.8; c.beginPath(); c.ellipse(0, 1, rx, ry, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-rx * 0.42, -ry * 0.35, rx * 0.12, ry * 0.3, -0.3, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#5a7a2a'; rrOn(c, -2.5, -ry - 4, 5, 7, 2); c.fill(); c.strokeStyle = '#3a5418'; c.lineWidth = 1; c.stroke();
    c.strokeStyle = '#8ab04a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-1, -ry - 3); c.lineTo(-1, -ry + 2); c.stroke();
    c.strokeStyle = '#4f8a2a'; c.lineWidth = 1.5; c.beginPath(); c.arc(5, -ry - 1, 4, Math.PI, Math.PI * 1.9); c.stroke();
    c.fillStyle = '#6fae3a'; c.beginPath(); c.ellipse(-7, -ry - 1, 5, 2.4, 0.4, 0, Math.PI * 2); c.fill();
  }
  // a painted wooden toy block: bevelled edges lit top-left, shaded bottom-right, faint grain, an inset panel (letters go on top)
  function toyBlock(c, x, y, w, h, col, o = {}) {
    const r = o.r == null ? Math.min(5, w * 0.14) : o.r, dk = shade(col, 0.42), b = Math.max(2, Math.min(w, h) * 0.1), s = o.seed || 1;
    c.fillStyle = col; rrOn(c, x, y, w, h, r); c.fill();
    c.save(); rrOn(c, x, y, w, h, r); c.clip();
    c.fillStyle = shade(col, 0.16); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x + b, y + h - b); c.lineTo(x + w - b, y + h - b); c.lineTo(x + w - b, y + b); c.closePath(); c.fill();
    c.fillStyle = tint(col, 0.28); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - b, y + b); c.lineTo(x + b, y + b); c.lineTo(x + b, y + h - b); c.closePath(); c.fill();
    c.strokeStyle = shade(col, 0.12); c.globalAlpha = 0.5; c.lineWidth = 0.8; c.beginPath();
    for (let i = 0; i < 3; i++) grainLine(c, x + 2, x + w - 2, y + h * (0.25 + i * 0.25) + (fr(s, i) - 0.5) * 3, 0.8, s + i, 0.12);
    c.stroke(); c.globalAlpha = 1;
    if (o.panel !== false) {
      const p = Math.max(3, w * 0.18), pr = Math.max(1.5, r - 1.5);
      c.fillStyle = 'rgba(255,255,255,0.86)'; rrOn(c, x + p, y + p, w - 2 * p, h - 2 * p, pr); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + p + 0.6, y + h - p - 1); c.lineTo(x + p + 0.6, y + p + 0.6); c.lineTo(x + w - p - 1, y + p + 0.6); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(x + w - p - 0.6, y + p + 1); c.lineTo(x + w - p - 0.6, y + h - p - 0.6); c.lineTo(x + p + 1, y + h - p - 0.6); c.stroke();
    }
    c.restore();
    c.strokeStyle = dk; c.lineWidth = o.lw || 1.6; rrOn(c, x, y, w, h, r); c.stroke();
  }
  // a book lying flat, seen from the spine side: a rounded cloth spine with shading, gold bands, a title strip, page edges at the ends
  function bookSpine(c, x, y, w, h, col, o = {}) {
    const s = o.seed || 1, dk = shade(col, 0.4);
    c.fillStyle = col; rrOn(c, x, y, w, h, Math.min(3, h * 0.25)); c.fill();
    c.save(); rrOn(c, x, y, w, h, Math.min(3, h * 0.25)); c.clip();
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x, y + 1, w, h * 0.22);
    c.fillStyle = shade(col, 0.2); c.fillRect(x, y + h * 0.72, w, h);
    const bands = Math.max(2, Math.round(w / 90));
    for (let i = 0; i < bands; i++) {
      const bx = x + w * (0.12 + 0.76 * (i + 0.5) / bands) + (fr(s, i) - 0.5) * 10;
      c.fillStyle = '#e8c35a'; c.fillRect(bx - 1.5, y, 1.5, h); c.fillRect(bx + 3, y, 1.5, h);
      if (i === 0 && w > 50) { c.fillStyle = o.label || '#fffaf0'; c.fillRect(bx + 10, y + h * 0.28, Math.min(46, w * 0.25), h * 0.44); c.fillStyle = shade(o.label || '#fffaf0', 0.35); c.fillRect(bx + 13, y + h * 0.45, Math.min(30, w * 0.16), 1); }
    }
    c.restore();
    c.strokeStyle = dk; c.lineWidth = o.lw || 1.2; rrOn(c, x, y, w, h, Math.min(3, h * 0.25)); c.stroke();
  }
  // a book standing on a shelf, seen spine-on, top-left at (x, y): a rounded cloth spine (lit left, shaded right),
  // head and tail caps, cloth weave flecks, worn corners and one of four spine styles: 0 gold double bands, 1 raised
  // leather ribs, 2 a pale title label with lettering and an emblem, 3 a gilt title block; outline in its own dark
  function standBook(c, x, y, w, h, col, o = {}) {
    const s = o.seed || 1, st = o.style == null ? s % 4 : o.style, r = Math.min(3, w * 0.15), dk = shade(col, 0.45);
    rrOn(c, x, y, w, h, r); c.fillStyle = col; c.fill();
    c.save(); rrOn(c, x, y, w, h, r); c.clip();
    // the round of the spine
    c.fillStyle = tint(col, 0.22); c.fillRect(x, y, w * 0.2, h);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + w * 0.24, y, Math.max(1, w * 0.07), h);
    c.fillStyle = shade(col, 0.14); c.fillRect(x + w * 0.66, y, w * 0.34, h);
    c.fillStyle = shade(col, 0.26); c.fillRect(x + w * 0.84, y, w * 0.16, h);
    // cloth weave flecks
    c.globalAlpha = 0.5;
    for (let i = 0; i < Math.round(w * h / 40); i++) {
      const px = x + 1 + fr(s, i + 500) * (w - 2), py = y + 2 + fr(s, i + 700) * (h - 4), lit = fr(s, i + 900) < 0.45;
      c.fillStyle = lit ? tint(col, 0.35) : shade(col, 0.3); c.fillRect(px, py, lit ? 1.4 : 1, 0.8);
    }
    c.globalAlpha = 1;
    // head and tail caps (the covers' edges)
    c.fillStyle = shade(col, 0.3); c.fillRect(x, y, w, 2.2); c.fillRect(x, y + h - 2.6, w, 2.6);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y + 2.2, w, 1);
    const gold = '#e8c35a', goldD = '#a87e22', gl = (yy, hh) => { c.fillStyle = goldD; c.fillRect(x + 1.5, yy + 0.6, w - 3, hh); c.fillStyle = gold; c.fillRect(x + 1.5, yy, w - 3, hh); c.fillStyle = 'rgba(255,250,220,0.7)'; c.fillRect(x + 1.5, yy, w * 0.4, Math.min(0.8, hh)); };
    if (st === 0) {
      for (const yy of [y + 8, y + 12, y + h - 15, y + h - 11]) gl(yy, 1.6);
      if (h > 70) { c.fillStyle = gold; for (let i = 0; i < 3; i++) c.fillRect(x + w * 0.28, y + h * 0.4 + i * 4, w * (0.44 - i * 0.1), 1.2); }
    } else if (st === 1) {
      const n = Math.max(3, Math.min(5, Math.round(h / 34)));
      for (let i = 0; i < n; i++) {
        const yy = y + 10 + (h - 24) * i / (n - 1);
        c.fillStyle = shade(col, 0.32); c.fillRect(x, yy + 2, w, 2.2);
        c.fillStyle = tint(col, 0.3); c.fillRect(x, yy, w, 2);
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, yy, w * 0.35, 0.8);
      }
      gl(y + 10 + (h - 24) * 0.5 - 8, 1.2);
    } else if (st === 2) {
      const lh = Math.min(34, h * 0.26), ly = y + h * 0.3, lc = o.label || '#fff6e0';
      c.fillStyle = 'rgba(0,0,0,0.18)'; rrOn(c, x + 3, ly + 1, w - 5, lh, 1.5); c.fill();
      c.fillStyle = lc; rrOn(c, x + 2.5, ly, w - 5, lh, 1.5); c.fill();
      c.strokeStyle = shade(lc, 0.3); c.lineWidth = 0.8; rrOn(c, x + 3.5, ly + 1, w - 7, lh - 2, 1); c.stroke();
      c.fillStyle = shade(col, 0.2);
      for (let i = 0; i < 3; i++) c.fillRect(x + 5, ly + 5 + i * 4, (w - 10) * (0.9 - fr(s, i + 30) * 0.4), 1.4);
      c.beginPath(); c.arc(x + w / 2, ly + lh - 6, Math.min(3, w * 0.12), 0, Math.PI * 2); c.fill();
      gl(y + 7, 1.4); gl(y + h - 10, 1.4);
    } else {
      const by = y + h * 0.18, bh = Math.min(42, h * 0.3);
      c.fillStyle = shade(col, 0.35); rrOn(c, x + 2, by, w - 4, bh, 1.5); c.fill();
      c.strokeStyle = gold; c.lineWidth = 1; rrOn(c, x + 3, by + 1.5, w - 6, bh - 3, 1); c.stroke();
      c.fillStyle = gold; for (let i = 0; i < 4; i++) c.fillRect(x + 5, by + 6 + i * ((bh - 10) / 4), (w - 10) * (0.85 - fr(s, i + 40) * 0.35), 1.3);
      c.fillStyle = gold; c.beginPath(); c.moveTo(x + w / 2, y + h - 22); c.lineTo(x + w / 2 + 3, y + h - 18); c.lineTo(x + w / 2, y + h - 14); c.lineTo(x + w / 2 - 3, y + h - 18); c.closePath(); c.fill();
    }
    // worn corners and a scuff
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, y, 2.5, 2.5); c.fillRect(x + w - 2.5, y, 2.5, 1.5);
    if (fr(s, 60) < 0.5) { c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + w * 0.3, y + h * (0.55 + fr(s, 61) * 0.3), w * 0.35, 1); }
    c.restore();
    c.strokeStyle = o.edge || dk; c.lineWidth = o.lw || 1.2; rrOn(c, x, y, w, h, r); c.stroke();
  }
  // a still patch of lawn w x h for tiling (nothing crosses the left/right edges, so tiles meet without seams): soft
  // lighter and darker patches, dense short blades in three greens with lit tips, clover clumps, daisies, buttercups
  // and the odd pebble. o = { base, seed, flowers (0-1 density), dense }
  function grassTile(c, w, h, o = {}) {
    const base = o.base || '#8fd264', s = o.seed || 1, dkG = shade(base, 0.28), ltG = tint(base, 0.3), m = 4;
    if (o.fill !== false) { c.fillStyle = base; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < Math.round(w * h / 9000); i++) {
      const px = m + 30 + fr(s, i + 1) * (w - 2 * m - 60), py = fr(s, i + 2) * h, lit = i % 2;
      c.fillStyle = lit ? 'rgba(255,255,220,0.1)' : 'rgba(30,80,20,0.1)';
      c.beginPath(); c.ellipse(px, py, 22 + fr(s, i + 3) * 26, 9 + fr(s, i + 4) * 9, 0, 0, Math.PI * 2); c.fill();
    }
    const n = Math.round(w * h / (o.dense || 22));
    c.lineCap = 'round';
    for (const [col, lw, k0] of [[dkG, 1.5, 0], [shade(base, 0.12), 1.3, 1], [ltG, 1.1, 2]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.globalAlpha = k0 === 2 ? 0.8 : 0.55; c.beginPath();
      for (let i = k0; i < n; i += 3) {
        const bx = m + fr(s, i * 3 + 11) * (w - 2 * m), by = 6 + fr(s, i * 3 + 12) * (h - 6), len = 3.5 + fr(s, i * 3 + 13) * 5, lean = (fr(s, i + 14) - 0.5) * 4;
        c.moveTo(bx, by); c.quadraticCurveTo(bx + lean * 0.3, by - len * 0.6, bx + lean, by - len);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
    // clover clumps
    for (let i = 0; i < Math.round(w * h / 7000); i++) {
      const cx = m + 8 + fr(s, i + 300) * (w - 2 * m - 16), cy = 8 + fr(s, i + 301) * (h - 12);
      for (let k = 0; k < 3 + (i % 3); k++) {
        const lx = cx + (fr(s, i * 7 + k + 310) - 0.5) * 14, ly = cy + (fr(s, i * 7 + k + 330) - 0.5) * 8;
        c.fillStyle = 'rgba(20,50,20,0.18)'; c.beginPath(); c.arc(lx + 0.8, ly + 1, 3.2, 0, Math.PI * 2); c.fill();
        c.fillStyle = shade(base, 0.2);
        for (let j = 0; j < 3; j++) { const a = j * 2.09 + k; c.beginPath(); c.arc(lx + Math.cos(a) * 1.7, ly + Math.sin(a) * 1.7, 1.7, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(lx - 0.6, ly - 0.8, 0.8, 0, Math.PI * 2); c.fill();
      }
    }
    // flowers: daisies, buttercups and pink clover heads, each with a tiny shadow
    const nf = Math.round(w * h / 5200 * (o.flowers == null ? 1 : o.flowers));
    for (let i = 0; i < nf; i++) {
      const fx = m + 6 + fr(s, i + 500) * (w - 2 * m - 12), fy = 8 + fr(s, i + 501) * (h - 14), k = Math.floor(fr(s, i + 502) * 3);
      c.fillStyle = 'rgba(20,50,20,0.2)'; c.beginPath(); c.ellipse(fx + 1, fy + 2.4, 3.4, 1.2, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = dkG; c.lineWidth = 1; c.beginPath(); c.moveTo(fx, fy + 2.5); c.lineTo(fx - 0.5, fy); c.stroke();
      if (k === 0) {
        c.fillStyle = '#ffffff'; for (let j = 0; j < 6; j++) { const a = j * 1.047 + i; c.beginPath(); c.ellipse(fx + Math.cos(a) * 2, fy + Math.sin(a) * 1.6, 1.5, 0.9, a, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#d8d0c8'; c.beginPath(); c.ellipse(fx + 1.2, fy + 1.4, 1.6, 0.8, 0.4, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#f2b23a'; c.beginPath(); c.arc(fx, fy, 1.2, 0, Math.PI * 2); c.fill();
      } else if (k === 1) {
        c.fillStyle = '#f2c21a'; for (let j = 0; j < 5; j++) { const a = j * 1.257 + i; c.beginPath(); c.arc(fx + Math.cos(a) * 1.5, fy + Math.sin(a) * 1.3, 1.3, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#fff6a0'; c.beginPath(); c.arc(fx - 0.5, fy - 0.5, 0.8, 0, Math.PI * 2); c.fill();
      } else {
        c.fillStyle = '#e888b8'; c.beginPath(); c.ellipse(fx, fy, 2, 2.4, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffc0dc'; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(fx - 0.8 + j * 0.8, fy - 1 + (j % 2), 0.6, 0, Math.PI * 2); c.fill(); }
      }
    }
    // the odd pebble peeking through
    for (let i = 0; i < Math.round(w * h / 16000); i++) pebble(c, m + 8 + fr(s, i + 800) * (w - 2 * m - 16), 8 + fr(s, i + 801) * (h - 14), 2.4 + fr(s, i + 802) * 1.6, 1.6 + fr(s, i + 803), ['#b8ab96', '#a89a88', '#c8bca4'][i % 3], s + i);
  }
  return { fr, put, shadow, board, nails, rivets, pebble, stone, metal, cushion, log, grainLine, crate, bale, pumpkin, toyBlock, bookSpine, standBook, grassTile };
})();
// little still things on a seabed (cached pictures, one per kind and variant), sitting on the sand line at (x, y):
// 'star' a starfish, 'peb' a cluster of pebbles, 'scallop' a ribbed shell, 'snail' a spiral shell, 'rock' a half-buried
// rock, 'grass' a tuft of sea grass, 'urchinless' coral rubble. v picks one of 4 variants.
ERICH.seaBit = function (kind, x, y, v, pal) {
  v = Math.abs(v | 0) % 4;
  const P = pal || 'sand', F = ERICH.fr;
  ERICH.put('sea' + kind + v + P, 56, 40, 28, 28, c => {
    const s = v * 13 + 5;
    if (kind === 'star') {
      const col = ['#ff8a6a', '#ff9a4a', '#ff6f8a', '#ffb05a'][v], a0 = v * 0.4, ro = 9, ri = 3.6;
      c.fillStyle = 'rgba(80,50,20,0.18)'; c.beginPath(); c.ellipse(1.5, 2, 10, 3.5, 0, 0, Math.PI * 2); c.fill();
      c.save(); c.scale(1, 0.62);
      const path = () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = a0 - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; c.lineTo(Math.cos(a) * r, Math.sin(a) * r - 3); } c.closePath(); };
      path(); c.fillStyle = col; c.fill();
      c.save(); path(); c.clip(); c.fillStyle = shade(col, 0.22); c.beginPath(); c.arc(4, 3, 9, 0, Math.PI * 2); c.fill(); c.restore();
      c.lineJoin = 'round'; c.strokeStyle = shade(col, 0.45); c.lineWidth = 1.3; path(); c.stroke();
      c.fillStyle = tint(col, 0.55);
      for (let i = 0; i < 5; i++) { const a = a0 - Math.PI / 2 + i * Math.PI * 2 / 5; for (const d of [2.6, 5]) { c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d - 3, 0.9, 0, Math.PI * 2); c.fill(); } }
      c.restore();
    } else if (kind === 'peb') {
      const cols = P === 'trench' ? ['#8a88b0', '#a4a2c8', '#6e6c98'] : ['#b8ab96', '#9a8f80', '#d2c6b0', '#8a8a92'];
      const n = 2 + (v % 2);
      for (let i = 0; i < n; i++) ERICH.pebble(c, -8 + i * 8 + F(s, i) * 3, -2.5 - (i % 2) * 1.5, 4 + F(s, i + 5) * 2.5, 2.8 + F(s, i + 9) * 1.4, cols[(v + i) % cols.length], s + i);
    } else if (kind === 'scallop') {
      const col = ['#ffd0dc', '#fff0d8', '#ffc89a', '#f4d2ff'][v];
      c.fillStyle = 'rgba(80,50,20,0.18)'; c.beginPath(); c.ellipse(1, 0.5, 9, 2.5, 0, 0, Math.PI * 2); c.fill();
      c.save(); c.rotate((v - 1.5) * 0.15);
      const path = () => { c.beginPath(); c.moveTo(0, -1); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.08 + i / 8 * 0.84), r = 9 + (i % 2) * 0.8; c.lineTo(Math.cos(a) * r, -1 + Math.sin(a) * r); } c.closePath(); };
      path(); c.fillStyle = col; c.fill();
      c.save(); path(); c.clip(); c.fillStyle = shade(col, 0.16); c.fillRect(1, -12, 12, 12); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-3, -6, 3, 2, -0.5, 0, Math.PI * 2); c.fill(); c.restore();
      c.strokeStyle = shade(col, 0.35); c.lineWidth = 0.9; for (let i = 1; i < 8; i++) { const a = Math.PI * (1.08 + i / 8 * 0.84); c.beginPath(); c.moveTo(0, -1); c.lineTo(Math.cos(a) * 8.5, -1 + Math.sin(a) * 8.5); c.stroke(); }
      c.strokeStyle = shade(col, 0.48); c.lineWidth = 1.2; path(); c.stroke();
      c.fillStyle = col; c.beginPath(); c.moveTo(-3.5, -1); c.lineTo(3.5, -1); c.lineTo(2.5, 1.5); c.lineTo(-2.5, 1.5); c.closePath(); c.fill(); c.stroke();
      c.restore();
    } else if (kind === 'snail') {
      const col = ['#f2c48a', '#e8d8c8', '#f0a888', '#d8c0a0'][v], dir = v % 2 ? -1 : 1;
      c.fillStyle = 'rgba(80,50,20,0.18)'; c.beginPath(); c.ellipse(0, 0.5, 9, 2.5, 0, 0, Math.PI * 2); c.fill();
      c.save(); c.scale(dir, 1);
      c.fillStyle = col; c.beginPath(); c.moveTo(-9, -1); c.quadraticCurveTo(-8, -10, 1, -10); c.quadraticCurveTo(8, -9, 9, -1); c.closePath(); c.fill();
      c.save(); c.clip(); c.fillStyle = shade(col, 0.2); c.fillRect(-10, -4, 20, 4); c.restore();
      c.strokeStyle = shade(col, 0.45); c.lineWidth = 1.2; c.stroke();
      c.strokeStyle = shade(col, 0.35); c.lineWidth = 1; c.beginPath(); for (let a = 0; a < 9; a += 0.4) { const r = 6.5 - a * 0.65; c.lineTo(1 + Math.cos(a) * r, -5.5 + Math.sin(a) * r * 0.8); } c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-3, -7.5, 2.4, 1.2, -0.4, 0, Math.PI * 2); c.fill();
      c.restore();
    } else if (kind === 'rock') {
      const col = P === 'trench' ? '#7c7aa8' : ['#a49a8c', '#8f96a8', '#b0a48a', '#9a9aa6'][v];
      c.save(); c.beginPath(); c.rect(-30, -30, 60, 30.5); c.clip();
      ERICH.pebble(c, 0, 1, 13 + v * 1.5, 9 + v, col, s, true);
      c.restore();
      c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(0, 0.5, 15 + v, 1.6, 0, 0, Math.PI * 2); c.fill();
      if (v % 2 === 0) { c.fillStyle = '#6fbf73'; c.beginPath(); c.ellipse(-5, -8 - v * 0.6, 4, 2.2, -0.3, 0, Math.PI * 2); c.fill(); c.fillStyle = '#9fe08a'; c.beginPath(); c.arc(-6, -9 - v * 0.6, 1.2, 0, Math.PI * 2); c.fill(); }
    } else if (kind === 'grass') {
      const cols = P === 'trench' ? ['#4a8a9a', '#6ab0b8'] : ['#3f9a52', '#6cc46a'];
      for (let i = 0; i < 6; i++) {
        const bx = -6 + i * 2.4, hgt = 9 + F(s, i) * 9, lean = (F(s, i + 7) - 0.5) * 8;
        c.strokeStyle = cols[i % 2]; c.lineWidth = 2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(bx, 0); c.quadraticCurveTo(bx + lean * 0.3, -hgt * 0.6, bx + lean, -hgt); c.stroke();
      }
      c.fillStyle = 'rgba(80,50,20,0.15)'; c.beginPath(); c.ellipse(0, 0.5, 8, 1.8, 0, 0, Math.PI * 2); c.fill();
    }
  }, x, y);
};
