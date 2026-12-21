/* Pip & Bo - Level previews for World 3 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* World 3 props, drawn like js/levels/golf.js (scaled to the preview). Every helper starts with pw3. */
// the partner curled up as the ball: white with their colour round the edge, Bo's ears or Pip's sprout on top
function pw3Ball(v, id, x, y, o = {}) {
  const ctx = v.ctx, r = 10, col = id ? v.c.bo : v.c.pip, dark = id ? v.c.boDark : v.c.pipDark;
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.translate(x, y);
  if (id === 1) {
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 1.5;
    for (const ex of [-6, 6]) { v.circle(ex, -r + 1, 3.8); ctx.fill(); ctx.stroke(); }
  } else {
    v.line(0, -r, 1, -r - 4, '#3f8f5c', 1.6);
    ctx.fillStyle = '#5cc27f'; ctx.beginPath(); ctx.ellipse(4, -r - 5, 4.5, 2.2, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  v.fillCircle(0, 0, r, '#fbfaf5');
  ctx.save(); ctx.rotate(o.spin || 0); ctx.fillStyle = 'rgba(28,26,54,0.13)';
  for (let i = 0; i < 6; i++) { const a = i * 1.05; v.circle(Math.cos(a) * 6, Math.sin(a) * 6, 1.4); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = col; ctx.lineWidth = 2.8; v.circle(0, 0, r); ctx.stroke();
  const lx = o.lx == null ? 1.2 : o.lx, ly = o.ly || 0;
  for (const ex of [-3.4, 3.4]) {
    if (o.dizzy) { v.line(ex - 1.8, -3.3, ex + 1.8, 0.3, v.c.ink, 1.4); v.line(ex + 1.8, -3.3, ex - 1.8, 0.3, v.c.ink, 1.4); continue; }
    v.fillCircle(ex + lx, -1.5 + ly, 1.9, v.c.ink);
    v.fillCircle(ex + lx + 0.6, -2.1 + ly, 0.6, '#fff');
  }
  ctx.restore();
}
// the club from the golfer's hands to just behind the ball at (bx, by); off = radians swung back (+) or through (-)
function pw3Club(v, x, gy, face, bx, by, off) {
  const ctx = v.ctx, hx = x + face * 4, hy = gy - 15, headX = bx - face * 12, headY = by + 7;
  const len = Math.hypot(headX - hx, headY - hy), ang = Math.atan2(headY - hy, headX - hx) + face * off;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
  v.line(0, 0, len, 0, '#8d8aa6', 3);
  ctx.fillStyle = '#d9dbe8'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.5;
  v.rr(len - 3, -2, 8, 9, 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// the club's swing: charge from c0 to c1 (power 0..pow), whack, follow through, then back to rest
function pw3Swing(v, t, c0, c1, pow = 1) {
  if (t < c0) return { off: 0, p: 0 };
  if (t < c1) { const p = v.seg(t, c0, c1) * pow; return { off: 0.5 * v.seg(t, c0, c0 + 0.12) + p * 2.1, p }; }
  const back = 0.5 + pow * 2.1;
  if (t < c1 + 0.12) return { off: v.lerp(back, -2.3, v.ease.in(v.seg(t, c1, c1 + 0.12))), p: 0 };
  return { off: v.lerp(-2.3, 0, v.ease.inOut(v.seg(t, c1 + 1.1, c1 + 1.6))), p: 0 };
}
// the power meter beside the golfer (fills green, gold, then red)
function pw3Meter(v, x, y, f) {
  const ctx = v.ctx, mh = 34;
  ctx.fillStyle = 'rgba(28,26,54,0.8)'; v.rr(x - 3, y - 3, 16, mh + 6, 5); ctx.fill();
  ctx.fillStyle = f < 0.5 ? v.c.grass : f < 0.85 ? v.c.gold : '#ff6b6b';
  if (f > 0.02) { v.rr(x, y + mh * (1 - f), 10, mh * f, 3); ctx.fill(); }
}
// the cup in the ground at (x, y) with its flag (gold, green once the ball is in: sunk 0..1); wave 0..1 loops
function pw3Cup(v, x, y, sunk, wave) {
  const ctx = v.ctx, w = Math.sin(wave * Math.PI * 2) * 2.5, fx = x + 6;
  ctx.fillStyle = v.c.doorIn; ctx.fillRect(x - 12, y - 3, 24, 15);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 12, y - 3, 24, 4);
  ctx.fillStyle = '#e9e4f5'; ctx.fillRect(fx - 1.5, y - 48, 3, 52);
  ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.2;
  for (const [col, a] of [[v.c.gold, 1], [v.c.grass, sunk]]) {
    if (a <= 0) continue;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(fx + 1.5, y - 48); ctx.lineTo(fx + 26, y - 40 + w); ctx.lineTo(fx + 1.5, y - 32); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
// the golfer stands in the same spot at both ends of the loop, so it is drawn outside the fade: three joy hops once
// the ball is in (at inT), the club put away, then back in hand (and a calm face) while the scene fades to its start
function pw3Golfer(v, id, x, gy, t, loop, inT, mood, sw, bx, by, hopH) {
  const after = t > inT, fk = v.seg(t, loop - 0.5, loop);
  const j = after && t < inT + 1.5 ? v.hop(v.phase(t - inT, 0.5), hopH) : 0;
  v.hero(id, x, gy + j, { face: 1, mood: after ? (fk > 0.3 ? 'happy' : 'joy') : mood });
  const ca = !after || t < inT + 0.4 ? 1 : fk;
  if (ca <= 0) return;
  v.ctx.save(); v.ctx.globalAlpha *= ca; pw3Club(v, x, gy + j, 1, bx, by, sw.off); v.ctx.restore();
}
// how green the flag is: once the ball drops in, until the end-of-loop fade
const pw3Sunk = (v, t, loop, inT) => (t > inT ? 1 - v.seg(t, loop - 0.5, loop) : 0);
// a hero popping up out of the cup (k 0..1), hidden below the green
function pw3Pop(v, id, x, y, k, o) {
  if (k <= 0) return;
  const ctx = v.ctx;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, v.W, y + 1); ctx.clip();
  v.hero(id, x, y + (1 - v.ease.back(k)) * 30, Object.assign({ shadow: k >= 1 }, o));
  ctx.restore();
}
// the partner curling up into the ball on the tee: a squash, a puff, and there is the ball
function pw3Curl(v, id, t, x0, bx, gy, t0) {
  const hk = v.seg(t, t0, t0 + 0.4), sk = v.seg(t, t0 + 0.4, t0 + 0.55);
  if (sk < 1) v.hero(id, v.lerp(x0, bx, v.ease.inOut(hk)), gy + v.hop(hk, 14), { face: -1, s: 1 - sk * 0.5, sq: sk * 0.6, mood: sk > 0 ? 'blink' : 'happy', shadow: sk < 0.5 });
  v.puff(bx, gy - 4, v.seg(t, t0 + 0.5, t0 + 0.85));
}
// pink bounce pad on the ground at (x, base); sq 0..1 squashes it
function pw3Pad(v, x, base, sq) {
  const ctx = v.ctx, top = base - 11 + sq * 5;
  ctx.fillStyle = '#4a4766'; v.rr(x - 10, base - 4, 20, 4, 2); ctx.fill();
  ctx.strokeStyle = '#d9dbe8'; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 4; i++) ctx.lineTo(x - 5 + (i % 2) * 10, base - 4 - (base - 4 - top) * i / 4);
  ctx.stroke();
  ctx.fillStyle = '#ff5fa2'; ctx.strokeStyle = '#6e1d48'; ctx.lineWidth = 1.5;
  v.rr(x - 12, top - 5, 24, 6, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.moveTo(x, top - 15); ctx.lineTo(x + 5, top - 8); ctx.lineTo(x - 5, top - 8); ctx.closePath(); ctx.fill();
}
// windmill sails (cream with orange tips) round a brown hub; a = angle of the first sail
function pw3Mill(v, x, y, a, arms, len, hw, lit) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y);
  for (let k = 0; k < arms; k++) {
    ctx.save(); ctx.rotate(a + k * Math.PI * 2 / arms);
    ctx.fillStyle = '#f6efdf'; ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = 2;
    v.rr(5, -hw, len - 5, hw * 2, hw); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,107,74,0.85)'; v.rr(len * 0.45, -hw + 1.5, len * 0.5, hw * 2 - 3, 2); ctx.fill();
    ctx.restore();
  }
  v.fillCircle(0, 0, 7, lit ? '#ffe3ae' : '#7a3b2e');
  v.fillCircle(0, 0, 2.6, '#f6efdf');
  ctx.restore();
}
// a portal (an oval of colour with a swirl); ph turns the swirl, flash 0..1 makes it swell
function pw3Portal(v, x, y, col, ph, flash = 0) {
  const ctx = v.ctx, s = 1 + flash * 0.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(28,26,54,0.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
  for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 7, 12, 0, ph + k * Math.PI, ph + k * Math.PI + 1.8); ctx.stroke(); }
  ctx.restore();
}
// the ball's boost: its fuel bar above it and white puffs behind it (dir = which way it flies)
function pw3Boost(v, x, y, k, col, dir) {
  if (k <= 0 || k >= 1) return;
  const ctx = v.ctx;
  ctx.save();
  for (let q = 0; q < 4; q++) { ctx.globalAlpha = 0.9 - q * 0.2; v.fillCircle(x - dir * (13 + q * 7), y + 2 + q * 1.5, 4 - q * 0.7, col); }
  ctx.restore();
  ctx.fillStyle = 'rgba(28,26,54,0.75)'; v.rr(x - 15, y - 26, 30, 8, 4); ctx.fill();
  ctx.fillStyle = '#fff'; v.rr(x - 13, y - 24.5, 26 * (1 - k), 5, 2.5); ctx.fill();
}
// the end of every loop: the actors fade from the last moment back into the first
function pw3Fade(v, t, loop, fade, actors) {
  const k = v.seg(t, loop - fade, loop), ctx = v.ctx;
  if (k <= 0) { actors(t); return; }
  ctx.save(); ctx.globalAlpha *= 1 - k; actors(t); ctx.restore();
  ctx.save(); ctx.globalAlpha *= k; actors(0); ctx.restore();
}
// a short word that pops up and drifts up a little over k = 0..1
function pw3Pop2(v, str, x, y, k, size, col, rise = 8) {
  if (k <= 0 || k >= 1) return;
  const ctx = v.ctx;
  ctx.save(); ctx.globalAlpha *= 1 - v.seg(k, 0.7, 1);
  v.label(str, x, y - k * rise, size * (0.7 + 0.3 * v.ease.back(v.seg(k, 0, 0.25))), col);
  ctx.restore();
}

/* The golf courses themselves (js/levels/world3/links.js): a preview shows the real course through a small window. */
const PW3 = {};
function pw3Pic(v, sp, x, y, s = 1, rot = 0) { // a picture from the game's own painters: (x, y) is its anchor
  const k = _spriteScale * (sp.k || 1), c = v.ctx;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(sp, -sp.px / k, -sp.py / k, sp.width / k, sp.height / k); c.restore();
}
function pw3Course(name) { // the course with its props set along it
  if (!PW3[name]) { const C = lkBuild(LINKS[name]); if (C.setup) C.setup({ C, w: lkNewWorld(C), preview: true }); PW3[name] = C; }
  return PW3[name];
}
// a stretch of a course, land and props: world box (x0, y0, w, h) seen by a camera whose top left is (cx, cy) at zoom z
function pw3Land(v, name, x0, y0, w, h, cx, cy, z) {
  const C = pw3Course(name), sp = artSprite('pw3' + name + x0 + '_' + y0, w * z, h * z, 0, 0, c => {
    c.scale(z, z); c.translate(-x0, -y0);
    for (const p of C.props) {
      const A = LK_ART[p.key], s = p.s || 1; if (!A.paint || p.x < x0 - 300 || p.x > x0 + w + 300) continue;
      c.save(); c.translate(p.x, p.y); c.scale(p.flip ? -s : s, s); A.paint(c, p.n || 0); c.restore();
    }
    for (let X = x0; X < x0 + w; X += LK_CH) {
      c.save(); c.beginPath(); c.rect(X, y0, LK_CH + 0.6, h); c.clip();
      for (const L of C.lands) if (L.x1 > X - 40 && L.x0 < X + LK_CH + 40) lkPaintLand(c, C, L, X, y0, Math.max(LK_CH, h));
      c.restore();
    }
  }, 2);
  pw3Pic(v, sp, (x0 - cx) * z, (y0 - cy) * z);
}
// the bay behind: the level's own sky (k: 0 morning, 2 sunset), its sun and the sea down from y
function pw3Bay(v, k, y, t, sx, sy) {
  const c = v.ctx, dusk = k === 2;
  pw3Pic(v, artSprite('pw3sky' + k, 320, 180, 0, 0, q => Brush.sky(q, 320, 180, TEE_SKY[k], { seed: 4 + k, streaks: 2 }), 2), 0, 0);
  c.fillStyle = dusk ? 'rgba(255,200,120,0.4)' : 'rgba(255,246,206,0.5)'; v.circle(sx, sy, 20); c.fill(); v.fillCircle(sx, sy, 10, dusk ? '#fff0c2' : '#fffbe6');
  for (let i = 0; i < 4; i++) pw3Pic(v, artSprite('pw3cl' + (i & 1) + k, 110, 50, 55, 35, q => Brush.cloud(q, 0, 0, 76 + (i & 1) * 10, dusk ? { lite: '#ffe9cf', mid: '#f3b9a4', dark: '#b98aae' } : { lite: '#ffffff', mid: '#e6f0fb', dark: '#a9c3e4' }, 3 + (i & 1) * 5), 2), (i * 103 + t * 4) % 420 - 50, 26 + (i * 17 % 34), 0.6 + (i % 3) * 0.16);
  const g = c.createLinearGradient(0, y, 0, 180); g.addColorStop(0, dusk ? '#ffc4a6' : '#9fd3ea'); g.addColorStop(0.3, dusk ? '#a08cb8' : '#5fb0d6'); g.addColorStop(1, dusk ? '#4a5cb0' : '#2a86b8');
  c.fillStyle = g; c.fillRect(0, y, 320, 180 - y);
  for (let i = 0; i < 40; i++) { const u = v.rand(i + 3), Y = y + 3 + (170 - y) * u * u; c.fillStyle = i % 3 ? 'rgba(255,255,255,0.35)' : 'rgba(20,70,120,0.22)'; c.fillRect((v.rand(i) * 340 + t * (2 + 9 * u)) % 340 - 14, Y, 5 + 13 * u, 0.7 + u * 0.8); }
  for (let i = 0; i < 16; i++) if (Math.sin(t * 5 + i * 2.1) > -0.3) { const u = i / 16; c.fillStyle = 'rgba(255,248,214,0.7)'; c.fillRect(sx - 6 - 12 * u + v.rand(i) * 20 * u, y + 2 + 60 * u * u, 8 + 14 * u, 1.1); }
}
// the flag of a course, its pole in the cup at (x, y); done: green with a tick
function pw3Flag(v, x, y, t, done, n) {
  const c = v.ctx; v.line(x, y, x, y - 44, '#e9ecf2', 2.4); v.fillCircle(x, y - 45, 2, v.c.gold);
  c.fillStyle = done ? '#3fbf6a' : '#f0483a'; c.beginPath(); c.moveTo(x + 1, y - 43); for (let i = 1; i <= 6; i++) c.lineTo(x + 1 + i * 4, y - 43 + i * 0.9 + Math.sin(t * 7 - i) * 1.1); for (let i = 6; i >= 0; i--) c.lineTo(x + 1 + i * 4, y - 28 - i * 0.6 + Math.sin(t * 7 - i) * 1.1); c.fill();
  v.text(done ? '✓' : n, x + 11, y - 35, 9, '#fff');
}
// the power ring round the ball
function pw3Ring(v, x, y, k) {
  const c = v.ctx, a = Math.PI * 0.62; c.lineCap = 'round';
  c.strokeStyle = 'rgba(16,20,34,0.6)'; c.lineWidth = 5.4; c.beginPath(); c.arc(x, y, 17, a, a + 5.5); c.stroke();
  c.strokeStyle = k > 0.8 ? '#ff6b4a' : v.c.gold; c.lineWidth = 3.2; c.beginPath(); c.arc(x, y, 17, a, a + 5.5 * Math.max(0.02, k)); c.stroke();
}
function pw3Veil(v, a, col = '#1c1e26') { if (a <= 0) return; v.ctx.save(); v.ctx.globalAlpha = Math.min(1, a); v.ctx.fillStyle = col; v.ctx.fillRect(0, 0, v.W, v.H); v.ctx.restore(); }

// 3-1: Pip whacks Bo along the stars to the first green; then, at sunset, Bo floats into the golden cup on the lighthouse
definePreview('Tee for Two', {
  blurb: 'Pip swings the club and Bo IS the ball. Six flags along the bay!',
  loop: 7.6, still: 1.45,
  draw(v, t) {
    const c = v.ctx, two = t >= 3.7, name = 'Tee for Two';
    if (!two) {
      const z = 0.52, hit = 0.75, k = v.seg(t, hit, 2.3), roll = v.seg(t, 2.3, 2.75), arc = 4 * k * (1 - k);
      const bx = roll > 0 ? v.lerp(1190, 1330, v.ease.out(roll)) : v.lerp(262, 1190, k), by = (roll > 0 ? 1088 : v.lerp(1048, 1088, k)) - arc * 215;
      const cam = v.lerp(110, 890, v.ease.inOut(v.seg(t, 0.85, 2.35))), cy = 800 - arc * 36, X = x => (x - cam) * z, Y = y => (y - cy) * z;
      pw3Bay(v, 0, 84 + arc * 6, t, 250 - cam * 0.02, 36);
      pw3Land(v, name, 0, 700, 1600, 560, cam, cy, z);
      const S = pw3Course(name).starsAt;
      for (let i = 0; i < 9; i++) { const s = S[i + 0 < S.length ? S.findIndex(q => q.x === 420) + i : 0]; if (!s) break; const at = hit + (s.x - 262) / 928 * 1.55; if (t < at) v.star(X(s.x), Y(s.y), 6.4, v.c.gold, Math.sin(t * 3 + i) * 0.14); else v.sparkle(X(s.x), Y(s.y), v.seg(t, at, at + 0.35), '#fff4c0', 9); }
      const done = t > 2.8, sw = pw3Swing(v, t, 0.1, hit, 1);
      if (X(262) > -60) { c.save(); c.translate(X(228), Y(1056)); v.hero(0, 0, 0, { s: 0.95, face: 1, mood: t < hit ? 'grit' : 'wow' }); c.restore(); if (t < hit + 0.7) pw3Club(v, X(228), Y(1056), 1, X(268), Y(1050), sw.off); }
      pw3Flag(v, X(1332), Y(1098), t, done, '1');
      if (!done) {
        if (k > 0 && k < 1) for (let i = 1; i < 9; i++) { const q = Math.max(0, k - i * 0.022), a = 4 * q * (1 - q); c.fillStyle = 'rgba(255,226,120,' + (0.6 - i * 0.06) + ')'; v.circle(X(v.lerp(262, 1190, q)), Y(v.lerp(1048, 1088, q) - a * 215), 5.5 - i * 0.5); c.fill(); }
        c.save(); c.translate(X(bx), Y(by)); c.scale(0.86, 0.86); pw3Ball(v, 1, 0, 0, { spin: k * 9 + roll * 5, lx: 1.4, ly: k > 0 && k < 0.5 ? -1 : 0.6 }); c.restore();
        if (t < hit && t > 0.1) pw3Ring(v, X(262), Y(1048), sw.p);
      } else {
        const j = v.seg(t, 2.85, 3.2); c.save(); c.translate(X(1290) , Y(1100) + v.hop(j, 26) + (j >= 1 ? v.hop(v.phase(t, 0.42), 6) : 0)); v.hero(1, 0, 0, { s: 0.95, face: -1, mood: 'joy' }); c.restore(); v.confetti(X(1332), Y(1085), v.seg(t, 2.8, 3.8), 22);
      }
    } else {
      const u = t - 3.7, z = 0.44, top = v.seg(u, 0, 1.25), run = v.seg(u, 1.35, 2.35), out = v.seg(u, 2.35, 2.95), done = u > 2.98, LX = 10250, x0 = v.lerp(LX - 250, LX - 130, v.ease.inOut(v.seg(u, 1.1, 2.4))), y0 = v.lerp(372, 850, v.ease.inOut(v.seg(u, 1.2, 2.3)));
      const X = x => (x - x0) * z, Y = y => (y - y0) * z;
      pw3Bay(v, 2, 96 - (y0 - 372) * 0.06, u, 60, 62);
      { const a = u * 1.3 + 0.4, e = Math.cos(a); c.save(); c.globalCompositeOperation = 'screen'; for (const s of [1, -1]) { const L = 250 * e * s, g = c.createLinearGradient(X(LX), 0, X(LX) + (L || 1), 0); g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X(LX), Y(596)); c.lineTo(X(LX) + L, Y(596) - 8 - 16 * Math.abs(e)); c.lineTo(X(LX) + L, Y(596) + 8 + 16 * Math.abs(e)); c.fill(); } c.restore(); }
      pw3Pic(v, teeLHArt(), X(LX), Y(1160), z);
      c.save(); c.translate(X(LX), Y(1160)); c.scale(z, z); c.fillStyle = '#3d3a4c'; v.rr(-34, -590, 68, 60, 5); c.fill(); c.fillStyle = '#fff2b8'; v.rr(-30, -586, 60, 54, 3); c.fill(); c.fillStyle = '#3d3a4c'; for (const q of [-11, 9]) c.fillRect(q, -588, 3, 56);
      for (let i = 0; i < 6; i++) { const yy = -478 + i * 78, q = i & 1 ? 12 : -14, near = run > 0 && run < 1 && Math.abs(run * 6 - i - 0.5) < 0.6; c.fillStyle = '#6b2c33'; v.rr(q - 11, yy - 15, 22, 31, 10); c.fill(); c.fillStyle = near ? '#fffbe0' : '#ffd98a'; v.rr(q - 8, yy - 12, 16, 25, 8); c.fill(); if (near) { c.fillStyle = 'rgba(255,246,190,0.4)'; v.circle(q, yy, 30); c.fill(); v.fillCircle(q, yy + 2, 8, v.c.bo); } } c.restore();
      pw3Land(v, name, 10020, 1000, 960, 480, x0, y0, z);
      pw3Flag(v, X(10542), Y(1154), t, done, '6');
      if (top < 1) { // drifting in under the parasol
        const bx = v.lerp(LX - 260, LX, v.ease.out(top)), by = v.lerp(440, 560, top * top); c.save(); c.translate(X(bx), Y(by)); c.save(); c.rotate(0.2 * (1 - top)); v.line(0, -6, 0, -24, '#7a5638', 1.6); c.fillStyle = '#4f8df0'; c.beginPath(); c.moveTo(-20, -20); c.quadraticCurveTo(-16, -36, 0, -36); c.quadraticCurveTo(16, -36, 20, -20); c.quadraticCurveTo(13, -24, 7, -20); c.quadraticCurveTo(0, -24, -7, -20); c.quadraticCurveTo(-13, -24, -20, -20); c.fill(); c.fillStyle = '#fff8ea'; c.beginPath(); c.moveTo(0, -36); c.lineTo(7, -20); c.quadraticCurveTo(0, -24, -7, -20); c.fill(); c.restore(); c.scale(0.8, 0.8); pw3Ball(v, 1, 0, 0, { spin: top * 3, ly: 1 }); c.restore();
      }
      pw3Pic(v, teeCupArt(), X(LX), Y(560), z); v.sparkle(X(LX), Y(520), v.seg(u, 1.2, 1.7), '#fff4c0', 16);
      if (out > 0 && !done) { c.save(); c.translate(X(v.lerp(10310, 10540, out)), Y(1143)); c.scale(0.8, 0.8); pw3Ball(v, 1, 0, 0, { spin: out * 9, lx: 1.4 }); c.restore(); }
      if (done) { for (const [id, x] of [[0, 10590], [1, 10490]]) v.hero(id, X(x), Y(1156) + v.hop(v.phase(t, 0.44, id * 0.2), 10), { s: 0.95, face: id ? 1 : -1, mood: 'joy' }); v.confetti(X(10540), Y(1130), v.seg(u, 2.98, 3.9), 26); }
      else if (u > 1.6) v.hero(0, X(10590), Y(1156), { s: 0.95, face: -1, mood: 'wow' });
    }
    pw3Veil(v, 1 - v.seg(t, 0, 0.18) + (two ? 1 - v.seg(t, 3.7, 3.88) : v.seg(t, 3.54, 3.7)) + v.seg(t, 7.42, 7.6));
  },
});

// 3-2: Bo putts Pip through the tunnel onto the pink pads: boing, boing, BOING up onto the high green
definePreview('Bounce House', {
  blurb: 'Roll the ball onto the pink pads and boing up to the hole!',
  loop: 6, still: 2.85,
  draw(v, t) {
    const gy = 156, green = 80, cupX = 276, pads = [118, 150, 182], hits = [2.0, 2.35, 2.75];
    v.sky(); v.sun(); v.clouds(24); v.hills(gy - 40);
    v.ground(gy, 0, 214);
    v.block(0, -4, 104, 112, false);
    v.block(214, green, 106, 110);
    const ballX0 = 62, ballY0 = gy - 10;
    pads.forEach((x, i) => pw3Pad(v, x, gy, t > hits[i] ? 1 - v.seg(t, hits[i] + 0.05, hits[i] + 0.3) : 0));
    pw3Cup(v, cupX, green, pw3Sunk(v, t, 6, 3.82), t / 2);
    {
      const sw = pw3Swing(v, t, 0.75, 1.5, 0.55);
      pw3Golfer(v, 1, 34, gy, t, 6, 3.82, t > 0.75 && t < 1.5 ? 'grit' : t > 1.5 ? 'wow' : 'happy', sw, ballX0, ballY0, 8);
      if (t > 0.75 && t < 1.52) pw3Meter(v, 8, gy - 44, sw.p);
    }
    pw3Fade(v, t, 6, 0.5, tt => {
      const done = tt > 3.82;
      // the ball's trip: roll, three bounces, a roll on the green, into the cup
      let bx = ballX0, by = ballY0, spin = 0, lift = 0;
      if (tt > 1.55) {
        if (tt < hits[0]) { const k = v.seg(tt, 1.55, hits[0]); bx = v.lerp(ballX0, pads[0], k); by = ballY0 - 10 * v.ease.in(v.seg(k, 0.75, 1)); spin = k * 6; }
        else if (tt < hits[1]) { const k = v.seg(tt, hits[0], hits[1]); bx = v.lerp(pads[0], pads[1], k); by = gy - 20 + v.hop(k, 40); spin = 6 + k * 3; lift = 1; }
        else if (tt < hits[2]) { const k = v.seg(tt, hits[1], hits[2]); bx = v.lerp(pads[1], pads[2], k); by = gy - 20 + v.hop(k, 50); spin = 9 + k * 3; lift = 1; }
        else if (tt < 3.4) { const k = v.seg(tt, hits[2], 3.4); bx = v.lerp(pads[2], 244, k); by = v.lerp(gy - 20, green - 10, k) - 240 * k * (1 - k); spin = 12 + k * 6; lift = 1; }
        else { const k = v.ease.out(v.seg(tt, 3.4, 3.7)); bx = v.lerp(244, cupX, k); by = green - 10 + v.seg(tt, 3.7, 3.82) * 14; spin = 18 + k * 3; }
      }
      // Pip curls up on the tee, then rides the pads
      if (tt < 0.6) pw3Curl(v, 0, tt, 90, ballX0, gy, 0.05);
      if (tt > 0.55 && !done) pw3Ball(v, 0, bx, by, { spin, lx: 1.6, ly: lift ? -1.4 : 0 });
      hits.forEach((h, i) => pw3Pop2(v, 'BOING!', pads[i], gy + 12, v.seg(tt, h, h + 0.45), 13, '#ff8fc7', 0));
      if (done) {
        const pk = v.seg(tt, 3.95, 4.25);
        pw3Pop(v, 0, cupX - 2, green + (pk >= 1 ? v.hop(v.phase(tt - 4.25, 0.55), 7) : 0), pk, { face: -1, mood: 'joy' });
        v.sparkle(cupX, green - 8, v.seg(tt, 3.82, 4.2), '#fff', 10);
        v.confetti(cupX, green - 20, v.seg(tt, 3.85, 5.4));
        pw3Pop2(v, 'IN!', cupX - 46, green - 34, v.seg(tt, 3.9, 5.4), 20, v.c.gold);
      }
    });
  },
});

// 3-3: the sails bat Bo back (bonk!), Pip waits for the gap, then sends him straight through to the cup
definePreview('Windmill Way', {
  blurb: 'Wait for a gap in the spinning windmill sails, then swing!',
  loop: 7, still: 4.42,
  draw(v, t) {
    const gy = 156, cupX = 286, hubX = 166, hubY = 96, w = Math.PI * 2 / 7, ctx = v.ctx;
    // one sail points straight down at t = 1.0 (the bonk) and the sails leave a gap at the bottom at t = 4.5
    const ang = Math.PI / 2 + Math.PI / 3 + w * (t - 4.5);
    v.sky(); v.sun(); v.clouds(24); v.hills(gy - 36);
    v.ground(gy);
    v.block(hubX - 15, hubY + 8, 30, 14);
    // the mill turns all the time (one full turn per loop), lit up when it bats the ball
    pw3Mill(v, hubX, hubY, ang, 3, 54, 6, t > 1.25 && t < 1.5);
    const ballX0 = 60, ballY0 = gy - 10;
    pw3Cup(v, cupX, gy, pw3Sunk(v, t, 7, 5.02), t / 1.75);
    {
      const s1 = pw3Swing(v, t, 0.2, 0.85, 0.6), s2 = pw3Swing(v, t, 3.15, 4.2, 0.75), sw = t < 3.15 ? s1 : s2;
      const mood = (t > 0.2 && t < 0.85) || (t > 3.15 && t < 4.2) ? 'grit' : (t > 1.25 && t < 2.6) || t > 4.2 ? 'wow' : 'happy';
      pw3Golfer(v, 0, 34, gy, t, 7, 5.02, mood, sw, ballX0, ballY0, 9);
      if ((t > 0.2 && t < 0.87) || (t > 3.15 && t < 4.22)) pw3Meter(v, 8, gy - 52, sw.p);
      if (t > 2.4 && t < 3.3) v.bubble('Wait...', 34, gy - 34, { size: 11 });
      if (t > 3.9 && t < 4.5) v.bubble('Now!', 34, gy - 34, { size: 11 });
    }
    pw3Fade(v, t, 7, 0.5, tt => {
      const done = tt > 5.02;
      // the ball: a roll into the sails, batted back to the tee, then a fast roll through the gap
      let bx = ballX0, by = ballY0, spin = 0, dizzy = false;
      if (tt > 0.95 && tt < 1.25) { const k = v.seg(tt, 0.95, 1.25); bx = v.lerp(ballX0, 142, k); spin = k * 8; }
      else if (tt >= 1.25 && tt < 2.1) { const k = v.seg(tt, 1.25, 2.1); bx = v.lerp(142, ballX0, v.ease.out(k)); by = ballY0 + v.hop(k, 22); spin = 8 - v.ease.out(k) * 8; dizzy = tt < 2.7; }
      else if (tt >= 2.1 && tt < 2.7) dizzy = true;
      else if (tt >= 4.23) {
        if (tt < 4.6) { const k = v.seg(tt, 4.23, 4.6); bx = v.lerp(ballX0, 230, k); spin = k * 16; }
        else { const k = v.ease.out(v.seg(tt, 4.6, 4.9)); bx = v.lerp(230, cupX, k); spin = 16 + k * 5; by = ballY0 + v.seg(tt, 4.9, 5.02) * 14; }
      }
      if (!done) pw3Ball(v, 1, bx, by, { spin, dizzy, lx: tt > 4.2 ? 1.8 : 1.2 });
      pw3Pop2(v, 'BONK!', 150, 116, v.seg(tt, 1.25, 1.9), 15, '#ffb36b');
      if (done) {
        const pk = v.seg(tt, 5.15, 5.45);
        pw3Pop(v, 1, cupX - 2, gy + (pk >= 1 ? v.hop(v.phase(tt - 5.45, 0.55), 7) : 0), pk, { face: -1, mood: 'joy' });
        v.sparkle(cupX, gy - 8, v.seg(tt, 5.02, 5.4), '#fff', 10);
        v.confetti(cupX, gy - 20, v.seg(tt, 5.05, 6.5));
        pw3Pop2(v, 'IN!', cupX - 6, gy - 64, v.seg(tt, 5.1, 6.5), 20, v.c.gold);
      }
    });
  },
});

// 3-4: Bo putts Pip into the purple portal down in the tunnel; Pip zips out of the other one up high and lands on the green
definePreview('Portal Park', {
  blurb: 'Two long holes that scroll! Putt into a portal and zoom across the course.',
  loop: 8, still: 3.3,
  draw(v, t) {
    // the course is wider than the scene: the view pans with the ball, then glides back to the tee for the next loop
    const gy = 170, ctx = v.ctx, purple = '#b48cff', ph = t / 8 * Math.PI * 2 * 5;
    const inX = 200, inY = gy - 16, outX = 262, outY = 64, mesa = 100, green = 128, cupX = 620, ringX = 500, ringY = 98;
    const cam = 360 * (v.ease.inOut(v.seg(t, 1.7, 3.8)) - v.ease.inOut(v.seg(t, 7.0, 7.85)));
    v.sky(); v.sun(v.W - 40, 30, 14); v.clouds(t * 3); v.hills(mesa + 20, cam);
    ctx.save(); ctx.translate(-cam, 0);
    // tee and pond, the tall wall, the mesa behind it, the windmill, the spike pit with its ring, the green
    v.ground(gy, 0, 90); v.water(90, gy + 2, 62, 14, t); v.ground(gy + 14, 90, 62); v.ground(gy, 152, 60);
    v.block(212, 30, 30, gy - 30 + 12); v.block(242, mesa, 112, gy - mesa + 12); v.ground(gy, 354, 126);
    v.block(400, 112, 38, 16); pw3Mill(v, 419, 104, t * 0.9 + 0.3, 3, 34, 4, false);
    v.ground(gy + 12, 480, 50, false); v.spikes(482, gy + 2, 46);
    v.block(530, green, 160, gy - green + 12);
    pw3Portal(v, inX, inY, purple, ph, 1 - v.seg(Math.abs(t - 2.1), 0, 0.25));
    pw3Portal(v, outX, outY, purple, -ph, 1 - v.seg(Math.abs(t - 2.15), 0, 0.25));
    const ringHit = v.seg(t, 3.28, 3.6);
    if (t < 3.28 || t > 7) { ctx.strokeStyle = v.c.goldDark || '#c98a1b'; ctx.lineWidth = 5; v.circle(ringX, ringY, 12); ctx.stroke(); ctx.strokeStyle = v.c.gold; ctx.lineWidth = 3; v.circle(ringX, ringY, 12); ctx.stroke(); }
    else v.sparkle(ringX, ringY, ringHit, v.c.gold, 12);
    const inT = 4.37;
    pw3Cup(v, cupX, green, pw3Sunk(v, t, 8, inT), t / 1.6);
    {
      const sw = pw3Swing(v, t, 0.65, 1.3, 0.55);
      pw3Golfer(v, 1, 32, gy, t, 8, inT, t > 0.65 && t < 1.3 ? 'grit' : t > 1.3 ? 'wow' : 'happy', sw, 58, gy - 10, 6);
      if (t > 0.65 && t < 1.32) pw3Meter(v, 5, gy - 40, sw.p);
    }
    pw3Fade(v, t, 8, 0.5, tt => {
      const done = tt > inT;
      // chip over the pond, roll into the portal, zap out on top of the wall and fly the course to the cup
      let bx = 58, by = gy - 10, spin = 0, show = tt > 0.55 && !done, boost = 0;
      const arc = (k, x0, y0, x1, y1, hh) => [v.lerp(x0, x1, k), v.lerp(y0, y1, k) - 4 * hh * k * (1 - k)];
      if (tt > 1.35 && tt < 1.9) { [bx, by] = arc(v.seg(tt, 1.35, 1.9), 58, gy - 10, 172, gy - 10, 46); spin = tt * 12; }
      else if (tt >= 1.9 && tt < 2.1) { bx = v.lerp(172, inX, v.seg(tt, 1.9, 2.1)); by = gy - 10; spin = tt * 14; }
      else if (tt >= 2.1 && tt < 2.15) show = false;
      else if (tt >= 2.15 && tt < 3.0) { [bx, by] = arc(v.seg(tt, 2.15, 3.0), outX, outY, 470, 104, 34); spin = tt * 14; }
      else if (tt >= 3.0 && tt < 3.6) { [bx, by] = arc(v.seg(tt, 3.0, 3.6), 470, 104, 548, green - 10, 14); spin = tt * 14; boost = v.seg(tt, 3.05, 3.55); }
      else if (tt >= 3.6 && tt < inT) { const k = v.ease.out(v.seg(tt, 3.6, 4.25)); bx = v.lerp(548, cupX, k); by = green - 10 + v.seg(tt, 4.25, inT) * 14; spin = 50 + k * 6; }
      if (tt < 0.6) pw3Curl(v, 0, tt, 84, 58, gy, 0.05);
      if (show) {
        if (tt > 1.92 && tt < 2.1) for (let q = 0; q < 3; q++) v.line(bx - 16 - q * 2, by - 5 + q * 5, bx - 30 - q * 6, by - 5 + q * 5, 'rgba(255,255,255,0.85)', 2);
        pw3Boost(v, bx, by, boost, v.c.pip, 1);
        pw3Ball(v, 0, bx, by, { spin, lx: tt > 1.3 ? 1.8 : 1.2 });
      }
      pw3Pop2(v, 'ZAP!', inX - 26, inY - 26, v.seg(tt, 2.05, 2.6), 14, purple);
      pw3Pop2(v, 'ZAP!', outX + 4, outY - 28, v.seg(tt, 2.15, 2.7), 14, purple);
      if (done) {
        const pk = v.seg(tt, inT + 0.13, inT + 0.43);
        pw3Pop(v, 0, cupX - 2, green + (pk >= 1 ? v.hop(v.phase(tt - inT - 0.43, 0.55), 7) : 0), pk, { face: -1, mood: 'joy' });
        v.sparkle(cupX, green - 8, v.seg(tt, inT, inT + 0.38), '#fff', 10);
        v.confetti(cupX, green - 20, v.seg(tt, inT + 0.03, inT + 1.7));
        pw3Pop2(v, 'IN!', cupX - 40, green - 30, v.seg(tt, inT + 0.08, inT + 2), 20, v.c.gold);
      }
    });
    ctx.restore();
  },
});
