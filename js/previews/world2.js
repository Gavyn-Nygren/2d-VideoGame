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

// 2-3: a rally in the toy workshop, a golden ball that both bats meet, and the giant Robo on the roof
definePreview('Robo Pong', {
  blurb: 'Your ball, your lamps and one cheeky robot. Smash through his workshops and chase him up to the roof.',
  loop: 7.6, still: 3.72,
  draw(v, t) {
    const c = v.ctx, W2 = v.W, H = v.H, A = RPart, cut = 4.3, bat = (id, y, o = {}) => {   // a hover board, its rider and the bat
      const x = o.x || 34, s = o.swing || 0; v.game(() => { for (const d of [-8, 9]) A.flame(x + d, y + 15, 7, '#6fd0ff'); if (o.fast) A.flame(x - 13, y + 11, 12, '#ff8a3c', 3.14); }); v.pic('rpboard' + id, [-40, -20, 46, 14], q => A.board(q, id), x, y + 12, 0.5); v.hero(id, x, y + 8, { s: 0.74, face: 1, vx: 0, air: false, mood: o.mood || 'fierce', pose: o.pose, hands: o.pose ? null : [[13, -12], [12, -7]], gaze: o.gaze, shadow: false }); v.line(x + 8, y - 3, x + 14 + s * 9, y - 3, '#2a2240', 3.4); v.line(x + 8, y - 3, x + 14 + s * 9, y - 3, '#dfe4f2', 1.4); v.pic('rpbat' + id, [-30, -44, 8, 44], q => A.bat(q, id, false), x + 25 + s * 9, y - 3, 0.5); };
    if (t < cut) {
      v.scene('toyshop', 520); c.fillStyle = 'rgba(22,32,66,0.44)'; c.fillRect(0, 0, W2, H); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(160, 0); c.lineTo(160, H); c.stroke(); v.circle(160, 90, 28); c.stroke();
      const P = [[0, 256, 70], [0.7, 70, 46], [1.4, 256, 118], [2.1, 70, 134], [2.8, 256, 60], [3.5, 70, 92], [3.82, 312, 92]], at = q => { let i = 0; while (i < P.length - 2 && q > P[i + 1][0]) i++; const u = v.clamp((q - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1); return [v.lerp(P[i][1], P[i + 1][1], u), v.lerp(P[i][2], P[i + 1][2], u), i]; }, key = (L, q) => { let i = 0; while (i < L.length - 2 && q > L[i + 1][0]) i++; return v.lerp(L[i][1], L[i + 1][1], v.ease.inOut(v.clamp((q - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1))); };
      const [bx, by, leg] = at(t), gold = leg === 5, hit = q => Math.max(0, 1 - Math.abs(t - q) / 0.13), broke = t > 3.8;
      // his wall and its lamps, the brick rails
      v.pic('rpwall', [-6, -6, 46, 472], q => A.wallPic(q, 0), 300, -2, 0.42); for (const s of [0, 1]) for (let i = 0; i < 9; i++) v.pic('rprail' + i, [-4, -4, 46, 26], q => BlockKit.brick(q, 0, 0, 40, 20, BlockKit.cols[(i * 3) % 8], 0, 5), i * 36, s ? H - 14 : -4, 0.9);
      [40, 92, 144].forEach((y, i) => { const lit = !(i === 1 && broke); if (lit) v.glow(302, y, 24, '#7dffb0', 0.35); v.pic('rplamp' + (lit ? 1 : 0), [-34, -34, 34, 34], q => A.bulb(q, 25, lit ? ['#b8ffd0', '#2fc47a'] : null), 304, y, 0.5); });
      // Robo runs after the ball, and is left standing
      const ry = key([[0, 74], [1.35, 116], [2.75, 62], [3.5, 66], [3.9, 130], [4.3, 126]], t), rm = gold || broke ? 'shock' : t > 2.9 ? 'laugh' : 'smug', rx = 274; v.game(() => A.flame(rx, ry + 27, 10, '#ff9a4a')); v.pic('rprobo', [-48, -26, 52, 66], q => A.body(q, 0), rx, ry, 0.46); v.pic('rphead', [-44, -54, 44, 8], q => A.head(q, 0), rx, ry - 7, 0.46, { rot: rm === 'laugh' ? Math.sin(t * 20) * 0.1 : 0 }); c.save(); c.translate(rx - 1, ry - 18); A.face(c, rm, t, 0.46, [v.clamp((bx - rx) / 100, -1, 0), v.clamp((by - ry) / 60, -1, 1)]); c.restore(); v.pic('rpshield', [-6, -60, 30, 60], q => A.shield(q), rx - 20 - (hit(1.4) + hit(2.8)) * 2, ry, 0.46);
      const py = key([[0, 60], [0.65, 50], [1.6, 70], [2.6, 58], [3.4, 76], [4.3, 66]], t), oy = key([[0, 120], [1.4, 128], [2.05, 136], [2.8, 116], [3.4, 112], [4.3, 122]], t), g2 = [v.clamp((bx - 34) / 90, 0, 1), v.clamp((by - py) / 70, -1, 1)], yay = broke ? { mood: 'joy', pose: 'cheer' } : null; bat(0, py, yay || { swing: Math.max(hit(0.7), hit(3.5)), gaze: g2 }); bat(1, oy, yay || { swing: Math.max(hit(2.1), hit(3.5)), gaze: g2 });
      if (!broke) { for (let i = 7; i > 0; i--) { const q = at(Math.max(0, t - i * 0.018)); v.fillCircle(q[0], q[1], (gold ? 6.4 : 4.4) * (1 - i / 9), gold ? 'rgba(255,212,71,0.5)' : leg % 2 ? 'rgba(255,160,90,0.4)' : 'rgba(255,255,255,0.25)'); } if (gold) v.glow(bx, by, 26, '#ffd447', 0.5); v.fillCircle(bx, by, 5.6, '#4a3a58'); v.fillCircle(bx, by, 4.6, gold ? '#ffd447' : '#fff6e6'); v.fillCircle(bx - 1.2, by - 1.4, 1.5, '#ffffff'); }
      for (const [q, x, y] of [[0.7, 72, 46], [2.1, 72, 134], [3.5, 74, 92]]) if (t > q && t < q + 0.3) v.puff(x, y, (t - q) / 0.3); if (t > 3.5) { const u = v.seg(t, 3.5, 4.2); c.save(); c.globalAlpha = 1 - v.seg(u, 0.75, 1); v.label('Together!', 118, 60 - u * 8, 19, '#ffe08a'); c.restore(); } if (broke) { const u = v.seg(t, 3.8, 4.3); for (let i = 0; i < 14; i++) { const a = v.rand(i) * 6.28, r = 60 * v.ease.out(u) * (0.4 + v.rand(i + 40)); v.fillCircle(300 - Math.abs(Math.cos(a)) * r, 92 + Math.sin(a) * r + u * u * 30, 2.4 * (1 - u), ['#b8ffd0', '#ffd447', '#ffffff'][i % 3]); } }
      const f = v.seg(t, 4.12, 4.3); if (f > 0) { c.fillStyle = `rgba(255,255,255,${f})`; c.fillRect(0, 0, W2, H); }
      return;
    }
    // the roof: the giant ball between them and the giant
    const u = (t - cut) / (7.6 - cut), k = u < 0.8 ? 0.4 + 0.32 * v.ease.inOut(u / 0.8) + Math.sin(t * 9) * 0.02 : v.lerp(0.72, 1, (u - 0.8) / 0.1), boom = u > 0.88, bx = v.lerp(46, 226, v.clamp(k, 0, 1)), by = 94 + Math.sin(t * 2.4) * 8, S = 0.4, mx = 262 + (boom ? Math.sin(t * 60) * 3 : 0), my = 104 + Math.sin(t * 1.6) * 2; v.scene('roofnight', 300); c.fillStyle = 'rgba(14,14,46,0.26)'; c.fillRect(0, 0, W2, H);
    v.pic('rpmbody', [-110, -140, 240, 340], q => A.megaBody(q), mx, my, S); c.save(); c.translate(mx, my); c.scale(S, S); const g = c.createRadialGradient(-11, 0, 4, -11, 0, 80); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffb06a'); g.addColorStop(1, '#8a1f2a'); c.fillStyle = g; c.fillRect(-70, -62, 118, 124); c.restore(); v.heart(mx - 4, my, 11 + Math.abs(Math.sin(t * 6)) * 2, '#ff4a5a'); v.pic('rpmhead', [-140, -104, 140, 86], q => A.megaHead(q), mx + 6, my - 68, S, { rot: Math.sin(t * 40) * 0.02 }); c.save(); c.translate(mx + 4, my - 71); A.face(c, boom ? 'dizzy' : k > 0.6 ? 'shock' : 'angry', t, 3.1 * S, [-1, 0]); c.restore();
    const w = 9 + Math.sin(t * 30) * 2; c.fillStyle = 'rgba(255,120,80,0.75)'; c.beginPath(); c.moveTo(bx, by - w); c.quadraticCurveTo((bx + mx) / 2, by - w * 0.3, mx - 4, my - 5); c.lineTo(mx - 4, my + 5); c.quadraticCurveTo((bx + mx) / 2, by + w * 0.3, bx, by + w); c.fill(); c.strokeStyle = 'rgba(255,244,214,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + mx) / 2, by, mx - 4, my); c.stroke();
    const j = t * 5 % 1; bat(0, by - 24, { x: bx - 55, swing: Math.max(0, 1 - j * 2.4), fast: true }); bat(1, by + 26, { x: bx - 55, swing: Math.max(0, 1 - (j + 0.5) % 1 * 2.4), fast: true });
    v.glow(bx, by, 48, '#ffb86a', 0.55); const r = 23; const q = c.createRadialGradient(bx - 6, by - 6, 2, bx, by, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#ffe59a'); q.addColorStop(1, '#ff8a3c'); c.fillStyle = q; v.circle(bx, by, r); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(bx, by, r * 0.96, r * (0.3 + 0.2 * i), t * (2 + i) + i, 0, 3.6); c.stroke(); }
    const f = Math.max(1 - v.seg(u, 0, 0.08), v.seg(u, 0.9, 1)); if (f > 0) { c.fillStyle = `rgba(255,255,255,${f})`; c.fillRect(0, 0, W2, H); }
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
