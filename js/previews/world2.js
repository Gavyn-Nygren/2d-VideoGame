/* Pip & Bo - Level previews for World 2 (see js/previews/preview-core.js for how to write one). */
'use strict';

// 2-1: Chomper the digger comes rolling, Bo's crane drops a brick into every gap and Pip hops over on it
definePreview('Brick by Brick', {
  blurb: 'One of you drives the crane and drops bricks. The other runs across them, with a hungry digger behind.',
  loop: 4.8, still: 1.75,
  draw(v, t) {
    const c = v.ctx, W2 = v.W, H = v.H, gy = H - 34, beat = 1.2, step = 104, n = Math.floor(t / beat), u = v.phase(t, beat), sc = t * step / beat, cols = ['#ffd046', '#6f97ff', '#62cf78', '#ff6a78'], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7f86cf'); g.addColorStop(0.55, '#f0a5ae'); g.addColorStop(1, '#ffe0b4'); c.fillStyle = g; c.fillRect(0, 0, W2, H); v.clouds(t * 0.5);
    // the brick town, two rows deep; both rows repeat inside one loop
    const row = (key, par, k, base, al, list, w) => { const off = sc * par % w; c.globalAlpha = al; for (let q = 0; q * w - off < W2 + 90; q++) list.forEach(([x, tw, th, col], m) => pwArt(v, key + m, tw + 60, th + tw + 50, tw / 2 + 30, th + tw + 20, a => BlockKit.tower(a, 0, 0, tw, th, col, 31 + m * 3), q * w - off + x, base, k)); c.globalAlpha = 1; };
    row('f', 0.25, 0.34, gy + 4, 0.55, [[10, 120, 300, '#b7a4e0'], [60, 110, 210, '#8fb6e6']], 104); row('n', 0.5, 0.42, gy + 8, 1, [[30, 130, 190, '#ff9d8a'], [104, 120, 120, '#8fd39a'], [168, 130, 230, '#ffd86a']], 208);
    // the road: islands of ground, wet concrete between them, a brick in each gap
    c.fillStyle = '#a9adb8'; c.fillRect(0, gy + 12, W2, H); c.fillStyle = '#d7d9de'; c.fillRect(0, gy + 12, W2, 3);
    const px = W2 * 0.5, gapAt = b => px + 78 + b * step - sc; for (let b = Math.floor(sc / step) - 4; b < sc / step + 4; b++) {
      const x = gapAt(b); c.fillStyle = '#c98f58'; rrOn(c, x + 42, gy, step - 42, 60, 5); c.fill(); c.fillStyle = '#9acb58'; rrOn(c, x + 40, gy - 3, step - 38, 9, 4); c.fill(); c.fillStyle = '#5d9a48'; c.fillRect(x + 43, gy + 4, step - 44, 2);
      const drop = v.ease.in(v.seg(t / beat, b - 0.2, b + 0.2)), col = cols[((b % 4) + 4) % 4]; if (drop > 0) for (const s of [0, 1]) pwArt(v, 'br' + col + s, 34, 40, 2, 8, a => BYart.cell(a, col, s ? 8 : 2), x + s * 21, v.lerp(66, gy + 1, drop), 0.7);
    }
    // the crane with Bo, over the next gap
    const nb = Math.ceil(t / beat - 0.2), a0 = v.seg(t / beat, nb - 0.8, nb - 0.35), cx = v.lerp(gapAt(nb - 1), gapAt(nb), v.ease.inOut(a0)) + 21; for (let q = 0; q < 3; q++) pwArt(v, 'rail', 212, 44, 2, 22, a => BYart.rail(a, 208), q * 150 - (sc * 1.0817 % 150), 13, 0.8); const k = 0.62;
    pwArt(v, 'cab0', 100, 100, 50, 84, a => BYart.cab(a, false), cx, 58, k); v.hero(1, cx, 50, { s: 0.75, face: -1, mood: u > 0.4 && u < 0.8 ? 'happy' : 'wow', shadow: false }); pwArt(v, 'cab1', 100, 100, 50, 84, a => BYart.cab(a, true), cx, 58, k);
    // Pip hops over every gap
    const jp = v.seg(u, 0.62, 1), hop = Math.sin(jp * 3.14) * 34; v.hero(0, px, gy - 3 - hop, { face: 1, mood: 'scared', run: true, shadow: hop < 1 });
    // Chomper
    const bite = Math.abs(Math.sin(t * 6.283 / 0.6)), dx = px - 84 + Math.sin(t * 6.283 / 4.8) * 6, ds = 0.44; c.save(); c.translate(dx, gy - 2 + Math.sin(t * 26) * 0.8); c.scale(ds, ds);
    c.save(); c.translate(24, -84); c.rotate(0.08 + bite * 0.34); pwArt(v, 'jaw', 190, 90, 30, 40, a => BYart.jaw(a), 0, 0, 1); c.restore(); pwArt(v, 'dig', 310, 230, 140, 222, a => BYart.digger(a), 0, 0, 1);
    for (const s of [0, 1]) { const ex = 58 + s * 38, ey = -166 + s * 3; c.fillStyle = '#2c2f44'; circleOn(c, ex, ey, 14.5); c.fill(); c.fillStyle = '#fff'; circleOn(c, ex, ey, 12.5); c.fill(); c.fillStyle = '#1b1e33'; circleOn(c, ex + 4, ey + 3, 5); c.fill(); c.strokeStyle = '#7c2412'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - 14, ey - (s ? 7 : 17)); c.lineTo(ex + 14, ey - (s ? 17 : 7)); c.stroke(); }
    pwArt(v, 'tread', 230, 70, 156, 64, a => BYart.tread(a), 0, 0, 1); for (let i = 0; i < 5; i++) { c.save(); c.translate(-118 + i * 38, -29); c.rotate(sc / 14); c.fillStyle = '#aeb6cc'; circleOn(c, 0, 0, 14); c.fill(); c.fillStyle = '#5a6284'; for (let q = 0; q < 4; q++) { c.rotate(1.5708); c.fillRect(4, -2, 8, 4); } c.restore(); } c.restore();
  },
});

// 2-2: storey after storey drops onto the tower, Pip and Bo pop out on top, and Bertie watches with his new hat on
definePreview('Sky Tower', {
  blurb: 'Jump up, grab your cords and drop floor after floor, from the street up to the stars.',
  loop: 6.4, still: 2.9,
  draw(v, t) {
    const c = v.ctx, W2 = v.W, H = v.H, beat = 1.6, ids = ['ice', 'aquarium', 'disco', 'gym'], n = Math.floor(t / beat), u = v.phase(t, beat), k = 0.52, fh = 78 * k, mid = W2 * 0.46, base = H * 0.66;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#20235a'); g.addColorStop(0.4, '#6a4a9e'); g.addColorStop(0.75, '#f08a92'); g.addColorStop(1, '#ffc99a'); c.fillStyle = g; c.fillRect(0, 0, W2, H); for (let i = 0; i < 34; i++) { const a = 0.5 + 0.5 * Math.sin(t * 6.283 / 6.4 * (1 + i % 3) + i); v.fillCircle((i * 97.3) % W2, (i * 41.7) % (H * 0.5), 0.6 + (i % 3) * 0.4, `rgba(255,255,255,${0.25 + a * 0.6})`); } v.clouds(t * 0.4);
    pwArt(v, 'moon', 80, 80, 40, 40, q => { q.fillStyle = '#f6ecd2'; circleOn(q, 0, 0, 34); q.fill(); q.fillStyle = 'rgba(176,156,150,0.45)'; for (const [x, y, r] of [[-12, -8, 7], [10, 6, 9], [4, -18, 4], [-8, 16, 5]]) { circleOn(q, x, y, r); q.fill(); } }, W2 * 0.86, 34, 0.62);
    // the drop: the new storey swings in, falls, and everything sinks by one floor
    const sway = Math.sin(t * 6.283 / 3.2) * 2, fall = v.ease.in(v.seg(u, 0.5, 0.64)), sink = v.ease.inOut(v.seg(u, 0.78, 1)), up = base - 104, bx = i => mid + sway * (1 - i * 0.2), floor = (i, x, y, sq = 0) => pwArt(v, 'fl' + ids[((i % 4) + 4) % 4], 256, 92, 128, 4, q => { q.translate(-120, 0); SKart.storey(q, ids[((i % 4) + 4) % 4], true); }, x, y, k, 0, 1 - sq);
    // Bertie, holding on behind the tower
    const by = base + 22 + Math.sin(t * 6.283 / 3.2) * 3; pwArt(v, 'apeb', 340, 440, 170, 60, q => SKart.body(q), mid + 98, by + 58, k); pwArt(v, 'apeh', 324, 300, 162, 140, q => { SKart.head(q); const z = SKart.kit(q); for (const s of [-1, 1]) { z.a(s * 40, -22, 18, 3.5, 5.9, 7, '#33201c'); z.r(s * 40 - 27, -74, 54, 14, '#4a2a1e', 7); } q.fillStyle = '#5a1f22'; q.beginPath(); q.moveTo(-46, 56); q.quadraticCurveTo(0, 66, 46, 56); q.quadraticCurveTo(36, 104, 0, 106); q.quadraticCurveTo(-36, 104, -46, 56); q.fill(); z.r(-34, 60, 68, 9, '#fff8e8', 3); z.e(0, 97, 18, 8, '#ff8f8f'); }, mid + 92, by, k * 0.86, 0.06); pwArt(v, 'hats', 256, 92, 128, 4, q => { q.translate(-120, 0); SKart.storey(q, 'hats', true); }, mid + 95, by - 77, k * 0.86, 0.08);
    for (let i = -3; i <= 0; i++) floor(n + i, bx(-i), base - i * fh + sink * fh); if (u > 0.64) floor(n + 1, bx(0), base - fh + sink * fh, Math.max(0, 0.12 - (u - 0.64)) * 0.6);
    const lx = mid + Math.sin(v.seg(u, 0, 0.5) * 4.71) * 60 * (1 - v.seg(u, 0.1, 0.5)), ly = v.lerp(up - 40 * (1 - v.ease.out(v.seg(u, 0, 0.2))), base - fh, fall), hang = u > 0.3 && u < 0.64; if (u <= 0.64) { c.strokeStyle = '#33364a'; c.lineWidth = 2; if (u < 0.5) { c.beginPath(); c.moveTo(lx, -4); c.lineTo(lx - 50, ly); c.moveTo(lx, -4); c.lineTo(lx + 50, ly); c.stroke(); } }
    const hero = (id, s) => { const cx = lx + s * 47, cy = ly + fh + 26; if (u <= 0.5) { c.strokeStyle = id ? '#5b95ff' : '#ff7a45'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, ly + fh); c.lineTo(cx, cy); c.moveTo(cx - 6, cy); c.lineTo(cx + 6, cy); c.stroke(); } if (u < 0.3) { const j = v.seg(u, 0.18, 0.3); v.hero(id, v.lerp(bx(0) + s * 47, cx, j), v.lerp(base, cy + 25, v.ease.out(j)), { s: 0.85, face: -s, mood: 'happy', shadow: false }); } else if (hang && u < 0.52) v.hero(id, cx, cy + 25, { s: 0.85, face: -s, mood: 'wow', shadow: false }); else if (u > 0.64) { const q = v.seg(u, 0.64, 0.86); v.hero(id, bx(0) + s * 47, base - fh + sink * fh - Math.sin(q * 3.14) * 26, { s: 0.85, face: -s, mood: 'happy', shadow: false }); } }; hero(0, -1); hero(1, 1); if (u <= 0.64) floor(n + 1, lx, ly);
    if (u > 0.64 && u < 0.98) { c.save(); c.globalAlpha = 1 - v.seg(u, 0.86, 0.98); c.font = '700 19px "Lilita One", system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#1c1a36'; c.fillStyle = '#ffe08a'; const y = base - fh - 34 - v.seg(u, 0.64, 0.98) * 12; c.strokeText('Perfect!', mid, y); c.fillText('Perfect!', mid, y); c.restore(); }
  },
});

// a Robo Pong paddle with a face (robo-pong.js drawPaddleFace): who 0 Pip, 1 Bo, 2 Robo; eyes follow the ball (bx, by)
function pw2Paddle(v, x, y, w, h, who, bx, by, joy) {
  const ctx = v.ctx, cx = x + w / 2, ey = y + Math.min(15, h * 0.3);
  const lx = v.clamp((bx - cx) / 100, -1, 1) * 1.4, ly = v.clamp((by - ey) / 70, -1, 1) * 1.4;
  if (who < 2) {
    const col = who ? v.c.bo : v.c.pip, dark = who ? v.c.boDark : v.c.pipDark;
    if (who === 1) { ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 1.6; for (const ex of [x + 2, x + w - 2]) { v.circle(ex, y + 1, 3.6); ctx.fill(); ctx.stroke(); } }
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    v.rr(x, y, w, h, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; v.rr(x + 2, y + 3, 3, h - 6, 1.5); ctx.fill();
    if (who === 0) { v.line(cx, y, cx + 1, y - 4, '#3f8f5c', 1.6); ctx.fillStyle = '#5cc27f'; ctx.beginPath(); ctx.ellipse(cx + 3.5, y - 5.5, 4.2, 2.1, -0.5, 0, Math.PI * 2); ctx.fill(); }
    for (const ex of [cx - 3, cx + 3]) {
      if (joy) { ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(ex, ey + 1, 2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); continue; }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex + lx * 0.4, ey, 2.7, 3.3, 0, 0, Math.PI * 2); ctx.fill();
      v.fillCircle(ex + lx, ey + ly * 0.6, 1.5, v.c.ink);
    }
    v.fillCircle(cx, ey + 7, 1.7, 'rgba(255,120,140,0.5)');
  } else {
    v.line(cx, y, cx, y - 7, '#5d6485', 1.6);
    v.fillCircle(cx, y - 8.5, 2.6, (v.t % 1) < 0.5 ? '#ff5a6e' : '#ffd25e');
    ctx.fillStyle = '#c6cbe0'; ctx.strokeStyle = '#5d6485'; ctx.lineWidth = 2;
    v.rr(x, y, w, h, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; v.rr(x + 2, y + 3, 3, h - 6, 1.5); ctx.fill();
    ctx.fillStyle = '#5d6485'; for (let q = 1; q <= 3; q++) ctx.fillRect(x + 3, y + h - 6 * q - 2, w - 6, 1.5);
    ctx.fillStyle = '#2b2f4a'; v.rr(x + 1.5, ey - 5, w - 3, 10, 3); ctx.fill();
    v.fillCircle(cx + lx * 0.6, ey + ly * 0.8, 4.5, 'rgba(255,90,110,0.35)');
    v.fillCircle(cx + lx * 0.6, ey + ly * 0.8, 2.3, '#ff5a6e');
  }
}

// 2-3: a rally against Robo. Pip takes the top, Bo the bottom; Bo's shot sneaks past Robo for a point
definePreview('Robo Pong', {
  blurb: 'Pip guards the top, Bo the bottom. Team up to beat Robo at pong!',
  loop: 6.5, still: 4.16,
  draw(v, t) {
    const ctx = v.ctx, k = t / 6.5, top = 20, bot = 166, mid = 93, pw = 13, ph = 38, rh = 56, padX = 10, aiX = 297, r = 5;
    v.sky(); v.sun(); v.clouds(t); v.hills(120);
    // the court: a tinted field, each player's half on the left, a dashed centre line
    ctx.fillStyle = 'rgba(28,26,54,0.12)'; ctx.fillRect(0, top, v.W, bot - top);
    ctx.fillStyle = 'rgba(255,107,74,0.14)'; ctx.fillRect(0, top, 40, mid - top);
    ctx.fillStyle = 'rgba(91,149,255,0.14)'; ctx.fillRect(0, mid, 40, bot - mid);
    ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(v.W / 2, top + 4); ctx.lineTo(v.W / 2, bot); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(28,26,54,0.35)';
    ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(40, mid); ctx.stroke(); ctx.restore();
    v.block(-2, -4, v.W + 4, top + 4, false); v.block(-2, bot, v.W + 4, v.H - bot + 2, false);
    v.label('Pip', 56, top + 12, 12, v.c.pip); v.label('Bo', 56, bot - 12, 12, v.c.bo);
    // the ball's path: serve to Robo, Pip, Robo, Bo, a bounce off the floor wall, and past Robo
    const K = [[0.06, 160, 93], [0.15, aiX - r, 70], [0.32, padX + pw + r, 38], [0.48, aiX - r, 120], [0.64, padX + pw + r, 144], [0.71, 150, bot - r], [0.8, 334, 103]];
    const ball = q => {
      if (q <= K[0][0]) return [K[0][1], K[0][2]];
      for (let i = 1; i < K.length; i++) if (q <= K[i][0]) { const s = (q - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return [v.lerp(K[i - 1][1], K[i][1], s), v.lerp(K[i - 1][2], K[i][2], s)]; }
      return null;
    };
    const hitAt = (q, at) => Math.max(0, 1 - Math.abs(q - at) / 0.03); // a short squash when the paddle hits
    // paddles slide to meet the ball, then drift back; Robo goes the wrong way at the end
    const ease = v.ease.inOut, sg = (a, b) => ease(v.seg(k, a, b));
    const pipY = 57 + (38 - 57) * sg(0.2, 0.3) - (38 - 57) * sg(0.36, 0.5);
    const boY = 130 + (144 - 130) * sg(0.52, 0.62) - (144 - 130) * sg(0.68, 0.85);
    const roboY = 93 + (70 - 93) * sg(0.04, 0.13) + (93 - 70) * sg(0.18, 0.3) + (120 - 93) * sg(0.34, 0.46) + (70 - 120) * sg(0.52, 0.76) + (93 - 70) * sg(0.86, 1);
    const b = ball(k), point = k > 0.8, joy = point && k < 0.97;
    const [bx, by] = b || [334, 103];
    pw2Paddle(v, padX - 2 * hitAt(k, 0.32), pipY - ph / 2, pw, ph, 0, bx, by, joy);
    pw2Paddle(v, padX - 2 * hitAt(k, 0.64), boY - ph / 2, pw, ph, 1, bx, by, joy);
    pw2Paddle(v, aiX + 2 * (hitAt(k, 0.15) + hitAt(k, 0.48)), roboY - rh / 2, pw, rh, 2, bx, by);
    // the ball (blinking while it waits to be served) with a short trail
    if (b && (k > 0.06 || (t * 4) % 1 < 0.6)) {
      for (let q = 4; q >= 1; q--) { const p = ball(k - q * 0.008); if (p) v.fillCircle(p[0], p[1], r * (1 - q * 0.15), 'rgba(255,255,255,' + (0.35 - q * 0.07) + ')'); }
      v.fillCircle(bx + 1, by + 2, r, 'rgba(28,26,54,0.25)');
      v.fillCircle(bx, by, r, '#fffaf0'); ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.6; v.circle(bx, by, r); ctx.stroke();
    }
    if (k > 0.76 && k < 0.92) v.label('?', aiX + pw / 2, roboY - rh / 2 - 20, 16, '#c6cbe0');
    if (point) {
      const s = v.ease.back(v.seg(k, 0.8, 0.85)) * (1 - v.seg(k, 0.94, 0.98));
      ctx.save(); ctx.translate(160, 62); ctx.scale(s, s); v.label('POINT!', 0, 0, 22, v.c.gold); ctx.restore();
      v.confetti(40, 93, v.seg(k, 0.8, 1));
      v.star(160, 92, 9 * s);
    }
    // the serve waits in the middle again at the end of the loop
    if (k > 0.93 && (t * 4) % 1 < 0.6) { ctx.save(); ctx.globalAlpha *= v.seg(k, 0.93, 0.97); v.fillCircle(160, 93, r, '#fffaf0'); ctx.strokeStyle = v.c.ink; ctx.lineWidth = 1.6; v.circle(160, 93, r); ctx.stroke(); ctx.restore(); }
  },
});

// the crown (render.js drawCrownShape), centred on (x, y)
function pw2Crown(v, x, y, s = 1) {
  const ctx = v.ctx;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * 0.75, s * 0.75);
  ctx.fillStyle = v.c.gold; ctx.strokeStyle = v.c.goldDark; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, 7); ctx.lineTo(-13, -6); ctx.lineTo(-6, 0); ctx.lineTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(13, -6); ctx.lineTo(12, 7); ctx.closePath();
  ctx.fill(); ctx.stroke();
  v.fillCircle(0, 2, 2.6, '#ff5f7e'); v.fillCircle(-7, 3, 2, '#7fd8ff'); v.fillCircle(7, 3, 2, '#7fd8ff');
  ctx.restore();
}

// 2-4: Pip grabs the crown, Bo stomps Pip and steals it, Pip stomps back and fills the crown meter first
definePreview('Crown Keep', {
  blurb: 'Grab the crown and keep it! Stomp on whoever has it to steal it.',
  loop: 8, still: 3.2,
  draw(v, t) {
    const ctx = v.ctx, gy = 160, k = t / 8, pl = 112;
    v.backdrop(gy);
    v.block(142, gy - 20, 36, 22, false); // the stone lump in the middle of the floor
    v.plank(118, pl, 84); v.plank(22, 86, 60); v.plank(238, 86, 60);
    v.plank(58, 136, 46); v.plank(216, 136, 46); // the low steps: every plank is a short hop up, even with the heavy crown
    for (const px of [122, 194]) { ctx.fillStyle = v.c.plankDark; ctx.fillRect(px, pl + 5, 3, 6); }
    const reset = k >= 0.95, fade = k < 0.9 ? 1 : reset ? v.seg(k, 0.95, 1) : 1 - v.seg(k, 0.9, 0.95);
    const run = (a, b) => (k > a && k < b ? v.hop(v.phase(t, 0.34), 3) : 0);
    const pip = { x: 40, y: gy, face: 1, mood: 'grit', sq: 0, air: false }, bo = { x: 280, y: gy, face: -1, mood: 'grit', sq: 0, air: false };
    const arc = (h, a, b, x0, y0, x1, y1, hh) => { const s = v.seg(k, a, b); h.x = v.lerp(x0, x1, s); h.y = v.lerp(y0, y1, s) + v.hop(s, hh); h.air = s > 0 && s < 1; };
    // Pip: runs in, hops up, grabs the crown; gets stomped; stomps Bo back and wins
    pip.x = v.lerp(40, 108, v.ease.inOut(v.seg(k, 0.02, 0.12))); pip.y += run(0.02, 0.12);
    if (k > 0.12) arc(pip, 0.12, 0.19, 108, gy, 148, pl, 18);
    if (k > 0.38 && k < 0.5) { pip.mood = 'dizzy'; pip.sq = 0.3 * (1 - v.seg(k, 0.38, 0.44)); }
    if (k > 0.52) { pip.x = v.lerp(148, 190, v.ease.inOut(v.seg(k, 0.52, 0.6))); pip.y = pl + run(0.52, 0.6); pip.face = 1; }
    if (k > 0.61) arc(pip, 0.61, 0.69, 190, pl, 248, gy - 25, 14);
    if (k > 0.69) arc(pip, 0.69, 0.77, 248, gy - 25, 280, gy, 16);
    // Bo: runs in under the plank, hops onto its end, jumps on Pip's head, bounces off and runs off with the crown
    bo.x = v.lerp(280, 216, v.ease.inOut(v.seg(k, 0.03, 0.15))); bo.y += run(0.03, 0.15);
    if (k > 0.2) arc(bo, 0.2, 0.27, 216, gy, 192, pl, 16);
    if (k > 0.3) arc(bo, 0.3, 0.38, 192, pl, 150, pl - 25, 20);
    if (k > 0.38) arc(bo, 0.38, 0.46, 150, pl - 25, 180, pl, 16);
    if (k > 0.46) { bo.face = 1; }
    if (k > 0.47) arc(bo, 0.47, 0.54, 180, pl, 222, gy, 10);
    if (k > 0.54) { bo.x = v.lerp(222, 248, v.ease.inOut(v.seg(k, 0.54, 0.6))); bo.y = gy + run(0.54, 0.6); }
    if (k > 0.69 && k < 0.82) { bo.mood = 'dizzy'; bo.sq = 0.3 * (1 - v.seg(k, 0.69, 0.75)); bo.face = 1; }
    if (k > 0.82) { bo.mood = 'wow'; bo.face = 1; }
    if (reset) { pip.x = 40; pip.y = gy; bo.x = 280; bo.y = gy; bo.face = -1; bo.mood = pip.mood = 'grit'; pip.sq = bo.sq = 0; }
    const win = k > 0.82 && !reset;
    if (win) { pip.mood = 'joy'; pip.y = gy + v.hop(v.phase(t, 0.5), 8); pip.face = -1; }
    // who holds the crown: nobody, Pip (0.19), Bo (0.38 stomp), Pip (0.69 stomp)
    const head = h => [h.x, h.y - 24 * (1 - h.sq * 0.3) - 8];
    let cx = 160, cy = 92 + Math.sin(t * 3) * 3, holder = null;
    if (k > 0.19) holder = pip;
    if (k > 0.38) holder = bo;
    if (k > 0.69) holder = pip;
    if (reset) holder = null;
    if (holder) [cx, cy] = head(holder);
    // the stolen crown flies across in a little arc
    const fly = (a, b, from, to) => { const s = v.seg(k, a, b), [x0, y0] = head(from), [x1, y1] = head(to); cx = v.lerp(x0, x1, s); cy = v.lerp(y0, y1, s) + v.hop(s, 30); };
    if (k > 0.38 && k < 0.45) fly(0.38, 0.45, pip, bo);
    if (k > 0.69 && k < 0.75) fly(0.69, 0.75, bo, pip);
    if (!holder) v.fillCircle(cx, cy, 14 + Math.sin(t * 5) * 1.5, 'rgba(255,215,90,0.3)');
    v.hero(0, pip.x, pip.y, { face: pip.face, mood: pip.mood, sq: pip.sq, shadow: !pip.air, alpha: fade });
    v.hero(1, bo.x, bo.y, { face: bo.face, mood: bo.mood, sq: bo.sq, shadow: !bo.air, alpha: fade });
    ctx.save(); ctx.globalAlpha *= fade; pw2Crown(v, cx, cy, holder ? 0.9 : 1.1); ctx.restore();
    v.sparkle(160, 92, v.seg(k, 0.19, 0.3), v.c.gold, 12);
    // the shout goes beside the stomp, so it never hides the heroes or the crown
    for (const [a, x, y] of [[0.38, 92, pl - 50], [0.69, 200, gy - 66]]) {
      if (k > a && k < a + 0.09) { const s = v.ease.back(v.seg(k, a, a + 0.03)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); v.label('STOMP!', 0, 0, 15, '#fff'); ctx.restore(); }
    }
    // crown meters: Pip's fills from the left, Bo's from the right
    const pipM = 0.5 * v.seg(k, 0.19, 0.38) + 0.5 * v.seg(k, 0.72, 0.82), boM = 0.45 * v.seg(k, 0.44, 0.69);
    const mf = 1 - v.seg(k, 0.9, 0.95);
    for (const [id, x0, m] of [[0, 18, pipM], [1, 182, boM]]) {
      ctx.fillStyle = 'rgba(28,26,54,0.55)'; v.rr(x0, 9, 120, 12, 6); ctx.fill();
      const fw = 116 * m * mf;
      if (fw > 1) { ctx.fillStyle = id ? v.c.bo : v.c.pip; v.rr(id ? x0 + 118 - fw : x0 + 2, 11, fw, 8, 4); ctx.fill(); }
    }
    pw2Crown(v, 160, 15, 0.8);
    if (win) {
      const s = v.ease.back(v.seg(k, 0.82, 0.86));
      ctx.save(); ctx.globalAlpha *= fade; ctx.translate(160, 54); ctx.scale(s, s); v.label('WIN!', 0, 0, 24, v.c.gold); ctx.restore();
      v.confetti(pip.x, pip.y - 30, v.seg(k, 0.82, 1));
      v.star(78, 15, 8 * s);
    }
  },
});
