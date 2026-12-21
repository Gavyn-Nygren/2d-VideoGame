/* Pip & Bo - Level previews for World 11 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* ---------- shared bits for World 11 (every top-level name starts with pw11) ---------- */
// draws scene(k) and, at the end of the loop, fades the opening frame in over it, so the loop has no seam
function pw11Loop(v, k, scene, from = 0.92) {
  scene(k);
  if (k > from) { v.ctx.save(); v.ctx.globalAlpha *= v.ease.inOut(v.seg(k, from, 1)); scene(0); v.ctx.restore(); }
}
// a gold medal on a ribbon, hanging from (x, y)
function pw11Medal(v, x, y, r = 9) {
  const ctx = v.ctx;
  ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.moveTo(x - r * 0.9, y); ctx.lineTo(x - r * 0.15, y + r * 1.4); ctx.lineTo(x + r * 0.15, y + r * 1.4); ctx.lineTo(x + r * 0.9, y); ctx.lineTo(x + r * 0.3, y); ctx.lineTo(x, y + r * 0.8); ctx.lineTo(x - r * 0.3, y); ctx.closePath(); ctx.fill();
  v.fillCircle(x, y + r * 2.2, r, v.c.gold);
  ctx.strokeStyle = v.c.goldDark; ctx.lineWidth = 1.5; v.circle(x, y + r * 2.2, r * 0.68); ctx.stroke();
  v.star(x, y + r * 2.2, r * 0.5, '#fff3b0');
}
// a little crowd: rows of fans (shirt + head) that bob, and jump while cheer > 0
function pw11Crowd(v, x0, x1, y, rows, gap, t, cheer, seed) {
  const ctx = v.ctx, shirts = ['#ff6b6b', '#2ec4b6', '#ffd23f', '#8e6cff', '#5bd16f', '#ff9f1c', '#ffffff', '#ff8fc7'], skins = ['#f6d3b3', '#e0a97c', '#b97a53', '#8a5636'];
  for (let r = 0; r < rows; r++) for (let x = x0 + (r % 2) * gap / 2, i = 0; x < x1; x += gap, i++) {
    const h = v.rand(seed + r * 97 + i * 7);
    if (h < 0.12) continue;
    const yy = y + r * 11 - (cheer > 0 ? Math.abs(Math.sin(t * 9 + i * 1.7 + r)) * 3 * cheer : 0);
    ctx.fillStyle = shirts[Math.floor(h * 8)]; ctx.fillRect(x - 4, yy - 1, 8, 6);
    v.fillCircle(x, yy - 4, 3, skins[Math.floor(v.rand(seed + i * 13 + r) * 4)]);
  }
}

/* ---------- 11-1 Synchro Diving ---------- */
// falling side by side past the moon: a ring each, a flip together, the gold heart ring, head first into the lagoon
function pw11Hoop(v, x, y, r, col, half) { const c = v.ctx; for (const [w, k] of [[5.4, Brush.dark(col, 0.45)], [3.6, col], [1.1, Brush.lite(col, 0.7)]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, half < 0 ? Math.PI : 0, half < 0 ? 2 * Math.PI : Math.PI); c.stroke(); } }
definePreview('Synchro Diving', {
  blurb: 'Leap off ever higher boards side by side, through your own rings, all the way to Moon Cliffs.',
  loop: 6, still: 2.15,
  draw(v, t) {
    const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H); [[0, '#161a54'], [0.5, '#4a48a0'], [1, '#c088c0']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
    for (let i = 0; i < 34; i++) v.fillCircle(v.rand(i) * v.W, v.rand(i + 50) * 120, 0.5 + v.rand(i + 9) * 0.7, 'rgba(255,255,255,0.7)');
    const m = c.createRadialGradient(160, 66, 20, 160, 66, 120); m.addColorStop(0, 'rgba(255,244,214,0.5)'); m.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = m; c.fillRect(0, 0, v.W, v.H); v.fillCircle(160, 66, 42, '#f8f0dc'); for (const [x, y, r] of [[148, 56, 9], [172, 78, 11], [168, 48, 5], [146, 84, 5]]) v.fillCircle(x, y, r, 'rgba(200,190,190,0.35)');
    const end = 6 * 150 - 190, S = Math.min(t * 150, end + 30); // how far they fell
    for (const [par, x0, a, b] of [[0.4, 84, '#5a57a8', '#6f6abc'], [1, 48, '#2a2c66', '#46508c']]) for (const s of [0, 1]) { c.save(); if (s) { c.translate(v.W, 0); c.scale(-1, 1); } c.beginPath(); c.moveTo(-4, 0); for (let y = 0; y <= v.H + 8; y += 8) { const q = y + S * par + s * 70; c.lineTo(x0 + Math.sin(q * 0.03) * 7 + Math.sin(q * 0.083) * 4, y); } c.lineTo(-4, v.H + 8); c.closePath(); c.fillStyle = a; c.fill(); c.strokeStyle = b; c.lineWidth = 2.4; c.stroke(); if (par === 1) for (let i = 0; i < 6; i++) { const y = ((i * 47 + s * 21 - S) % 282 + 282) % 282 - 40, q = y + S + s * 70, x = x0 + Math.sin(q * 0.03) * 7 + Math.sin(q * 0.083) * 4; for (let k = -2; k <= 2; k++) v.line(x - 3, y, x + 12 - Math.abs(k) * 2, y + k * 5 - 2, k & 1 ? '#3f9a80' : '#5fc09a', 2); } c.restore(); }
    c.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 12; i++) c.fillRect(60 + v.rand(i) * 200, ((v.rand(i + 20) * 260 - S * 1.4) % 260 + 260) % 260 - 40, 1, 22);
    const at = q => 62 + q - S, rings = [[150, 112, 208, 0], [330, 160, 160, 2], [560, 200, 120, 0]], u = v.seg(t, 2.75, 3.35), fall = Math.min(S, end + 26), hx = id => { const k = [[0, 0], [150, 1], [330, 2], [440, 2], [560, 3], [end, 4]], X = [[150, 170], [112, 208], [146, 174], [200, 120], [142, 178]]; let i = 0; while (i < k.length - 2 && fall > k[i + 1][0]) i++; return v.lerp(X[k[i][1]][id], X[k[i + 1][1]][id], v.ease.inOut(v.seg(fall, k[i][0], k[i + 1][0]))); };
    for (const [q, a, b, both] of rings) { const y = at(q); if (y < -20 || y > v.H + 20) continue; if (both) { pw11Hoop(v, 160, y, 40, '#ffcb3d', -1); v.heart(160, y - 26, 7, '#ff6b8a'); } else { pw11Hoop(v, a, y, 22, v.c.pip, -1); pw11Hoop(v, b, y, 22, v.c.bo, -1); } }
    const fy = at(440); if (fy > -10 && fy < v.H + 10) { c.fillStyle = 'rgba(190,255,214,0.25)'; c.fillRect(56, fy - 6, 208, 12); c.fillStyle = '#dfffe9'; c.fillRect(56, fy - 1, 208, 2); }
    const wy = at(end) + 20, wet = S > end; if (wy < v.H + 10) { c.fillStyle = '#1f8f9c'; c.fillRect(0, wy, v.W, v.H); c.strokeStyle = '#a8fff0'; c.lineWidth = 2.4; c.beginPath(); for (let x = 0; x <= v.W; x += 10) c.lineTo(x, wy + Math.sin(x * 0.08 + t * 5) * 1.6); c.stroke(); }
    if (!wet) for (const id of [0, 1]) { const x = hx(id), y = 76, dive = v.seg(S, end - 90, end - 50); c.globalAlpha = 0.75; for (let i = 0; i < 12; i++) v.fillCircle(hx(id) + (i > 5 ? (160 - x) * 0 : 0), y - 14 - i * 6, 2.6 - i * 0.2, S > 330 ? '#ffd447' : id ? v.c.bo : v.c.pip); c.globalAlpha = 1; v.hero(id, x, y + 4 * dive, { face: id ? -1 : 1, rot: (u > 0 && u < 1 ? (id ? -1 : 1) * v.ease.out(u) * 6.283 : 0) + dive * 3.1416, mood: S > 300 ? 'joy' : 'wow' }); }
    else { const q = v.seg(t, end / 150, 5.9); for (const x of [142, 178]) for (let i = 0; i < 9; i++) v.fillCircle(x + (i - 4) * 7 * q, wy - Math.sin(q * Math.PI) * (34 - Math.abs(i - 4) * 5), 2.6 * (1 - q) + 0.6, '#dffcff'); }
    for (const [q, a, b, both] of rings) { const y = at(q); if (y < -20 || y > v.H + 20) continue; if (both) pw11Hoop(v, 160, y, 40, '#ffcb3d', 1); else { pw11Hoop(v, a, y, 22, v.c.pip, 1); pw11Hoop(v, b, y, 22, v.c.bo, 1); } if (S > q && S < q + 70) v.label('Together!', 160, y - 34, 13, '#ffd76a'); }
  },
});

/* ---------- 11-2 Tandem Velodrome ---------- */
// down a street at night: Pip steers, Bo pedals; past the Toucans, a turbo past the Foxes, a hop over a cone
definePreview('Tandem Velodrome', {
  blurb: 'One bike, two seats: one steers, one pedals on the beat. Race out of the velodrome, through the city and back.',
  loop: 6, still: 3.1,
  draw(v, t) {
    const c = v.ctx, L = 944, S = t / 6 * L, sky = c.createLinearGradient(0, 0, 0, 120); [[0, '#060a24'], [0.6, '#17225a'], [1, '#a85a78']].forEach(q => sky.addColorStop(...q)); c.fillStyle = sky; c.fillRect(0, 0, v.W, v.H); for (let i = 0; i < 30; i++) v.fillCircle(v.rand(i) * v.W, v.rand(i + 40) * 60, 0.8, 'rgba(255,255,255,0.8)'); v.fillCircle(270, 26, 10, '#fff2d0');
    const far = pw12Pic('tdFar', 472, 120, (d, w) => GAMES.city(d, w, 120, Brush.rng(4), (x, h, fn) => Brush.wrap(w, x, h, fn), { col: '#222759', n: 13, min: 40, max: 96, k: 0.24, haze: '#6a4a7e' }), 1.6), row = pw12Pic('tdRow', L, 260, d => { for (let i = 0; i < 8; i++) { if (i === 3 || i === 6) continue; d.save(); d.translate(i * 118, 0); d.scale(0.5, 0.5); tdmHouse(d, 236, 520, i, false); d.restore(); } }, 1.6), road = pw12Pic('tdRoad', 600, 270, d => { d.scale(0.5, 0.5); TDM_ROAD[1](d, 1200, 540, Brush.rng(12), (x, h, fn) => Brush.wrap(1200, x, h, fn)); }, 1.6);
    for (let x = -(S * 0.5) % 472; x < v.W; x += 472) c.drawImage(far, x, -8, 472, 120); for (let x = -S; x < v.W; x += L) c.drawImage(row, x, -112, L, 260); for (let i = 0; i < 9; i++) { const x = ((i * 118 + 104 - S) % L + L) % L - 20; c.fillStyle = '#232a52'; c.fillRect(x, 34, 2.4, 70); v.fillCircle(x + 7, 34, 13, 'rgba(255,208,130,0.22)'); c.fillStyle = '#fff0c0'; c.beginPath(); c.ellipse(x + 7, 34, 5.6, 3, 0, 0, 6.3); c.fill(); }
    const R = -(t / 6 * 1200) % 600; for (let x = R; x < v.W; x += 600) c.drawImage(road, x, 76, 600, 270); for (let i = 0; i < 18; i++) { const x = ((i * 52.5 - S) % L + L) % L - 16; if (x > v.W) continue; c.save(); c.translate(x, 101 - Math.abs(Math.sin(t * 6.283 + i)) * 2.4); GAMES.fan(c, 0, 0, 0.8, Brush.rng(i * 7 + 2), i % 2 === 0, 0.1); c.restore(); }
    const bike = (x, y, team, pose) => { const s = 0.72, cr = t * 9.4248, col = team ? team.col : '#ff7f48'; c.fillStyle = 'rgba(8,8,34,0.4)'; c.beginPath(); c.ellipse(x, y + 2 + (pose.z || 0), 56, 5, 0, 0, 6.3); c.fill(); c.save(); c.translate(x, y); c.rotate(pose.a || 0); c.scale(s, s); for (const X of [-54, 54]) { c.save(); c.translate(X, -22); c.rotate(t * 12.566); c.drawImage(pw12Pic('tdWh', 48, 48, d => TDMart.wheel(d)), -24, -24, 48, 48); c.restore(); } c.drawImage(pw12Pic('tdFr' + col, 150, 84, d => { d.translate(74, 78); TDMart.frame(d, col); }), -74, -78, 150, 84);
      for (const [id, sx, bb] of [[1, -32, -20], [0, 6, 18]]) { if (team) c.drawImage(pw12Pic('tdRi' + team.kind, 96, 76, d => { d.translate(42, 68); TDMart.rider(d, team); }), sx - 41, -119, 96, 76); else { c.restore(); const X = x + (sx + 3) * s, Y = y - 53 * s + Math.sin(cr * 2 + id); v.hero(id, X, Y, { face: 1, s: 0.86, mood: pose.boost ? 'grit' : 'happy' }); c.save(); c.translate(x, y); c.rotate(pose.a || 0); c.scale(s, s); } const fx = bb + Math.cos(cr) * 9, fy = -20 + Math.sin(cr) * 9; c.lineCap = 'round'; for (const [q, w] of [['#17162c', 9], [team ? Brush.dark(team.skin, 0.1) : v.c[id ? 'bo' : 'pip'], 6]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(sx + 5, -52); c.quadraticCurveTo((sx + fx) / 2 + 20, -44, fx, fy - 3); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.ellipse(fx + 3, fy - 1, 7, 3.6, 0, 0, 6.3); c.fill(); } c.restore(); };
    const w = t / 6 * 6.283, boost = t > 2.4 && t < 4.2, hop = v.seg(t, 4.55, 5.15), z = hop > 0 && hop < 1 ? Math.sin(hop * 3.14) * 30 : 0, us = 116 + (boost ? 12 * Math.sin((t - 2.4) / 1.8 * 3.14) : 0), slide = (a, x0, x1, t0, t1) => x0 + (x1 - x0) * ((t - t0) / (t1 - t0)); for (let i = 0; i < 6; i++) { const x = ((i * 157 + 300 - S * 1.27) % 1000 + 1000) % 1000 - 20; if (x > us + 20 && x < v.W + 10) GAMES.star5(c, x, 122 + Math.sin(t * 6 + i) * 2, 6, '#ffd447'); }
    if (t < 3.4) bike(slide(0, 240, -70, 0, 3.4), 126, TDM.teams[2], {}); if (t > 1.6 && t < 5.2) bike(slide(0, 390, -90, 1.6, 5.2), 128, TDM.teams[4], {});
    if (boost) for (let i = 0; i < 6; i++) { const l = 30 + v.rand(Math.floor(t * 30) + i) * 40; c.fillStyle = i % 2 ? 'rgba(120,214,255,0.6)' : 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(us - 44, 122 + i * 3); c.lineTo(us - 50 - l, 131 + (i - 3) * 2); c.lineTo(us - 44, 126 + i * 3); c.fill(); } const cx = us + 40 - (t - 4.85) * 200; if (cx > -30 && cx < v.W + 30) { c.save(); c.translate(cx, 150); c.scale(0.7, 0.7); TDMart.cone(c); c.restore(); } bike(us, 150 - z + Math.sin(w * 2) * 2, null, { a: z ? -0.1 * Math.cos(hop * 3.14) : 0, z, boost });
  },
});

/* ---------- 11-3 Hurdle Dash ---------- */
// on the roof of the express, painted by the level's own painters (DSHart, dshWagon): over the crates, under a signal, over
// the gap between two wagons, Bo with a dash at the end. 6 s are exactly three wagons, so it runs on without a seam
definePreview('Hurdle Dash', {
  blurb: 'Five races in five places! Jump off the gold, slide under signals and dash for the line.',
  loop: 6, still: 4.55,
  draw(v, tt) {
    const c = v.ctx, t = (tt % 6 + 6) % 6, P = 840, S = t * 420, G = 236;
    const sky = pw12Pic('hdSky', 640, 360, d => { Brush.sky(d, 640, 360, [[0, '#3f8fd4'], [0.4, '#a4d6ee'], [0.68, '#fff0cc']], { sun: [520, 66, 22, '#ffe49a'], streaks: 5, seed: 5 }); Brush.range(d, 640, 210, { base: 165, amp: 90, n: 3, col: '#7a94c0', lite: '#c8d8ec', dark: '#5a72a8', snow: true, seed: 5 }); Brush.cloud(d, 170, 84, 190, { lite: '#fffaf0', mid: '#e0dcec', dark: '#a4acd0' }, 3); }, 1);
    const far = pw12Pic('hdFar', 840, 240, d => { const R = Brush.rng(9), f = Brush.ridge(9, 840, 120, 26, 2); Brush.hill(d, 840, 240, f, { top: '#c8b45a', bot: '#8aa468', rim: '#fff0b0', tex: 'field', seed: 6 }); for (let i = 0; i < 34; i++) { const x = R(0, 840), s = R(24, 46), y = f(x) + R(4, 60), leaf = R.pick(['#e09a3a', '#c86a3a', '#8aa04a']); Brush.wrap(840, x, 40, X => Brush.tree(d, X, y, s, { leaf }, i, i % 3 ? 'oak' : 'pine')); } }, 1);
    const near = pw12Pic('hdNear', 1260, 260, d => { const R = Brush.rng(4), f = Brush.ridge(4, 1260, 190, 12, 3); Brush.hill(d, 1260, 260, f, { top: '#d8bc58', bot: '#a89a48', rim: '#fff4b0', tex: 'grass', seed: 8 }); for (let i = 0; i < 9; i++) { const x = i * 140 + R(0, 60), s = R(110, 176), leaf = ['#e8a03a', '#d86a34', '#c8b040'][i % 3]; Brush.wrap(1260, x, 130, X => Brush.tree(d, X, f(x) + 8, s, { leaf }, i + 9, i % 4 === 1 ? 'birch' : 'oak')); } }, 1);
    const wagon = i => pw12Pic('hdWag' + i, P, 262, d => { d.translate(14, 0); d.fillStyle = '#4a2f34'; d.beginPath(); d.moveTo(-14, 0); d.lineTo(12, 86); d.lineTo(12, 200); d.lineTo(-14, 116); d.fill(); d.save(); d.beginPath(); d.moveTo(-14, 0); d.lineTo(738, 0); d.lineTo(764, 86); d.lineTo(764, 204); d.lineTo(12, 204); d.lineTo(12, 86); d.closePath(); d.clip(); DSH_GROUND.train(d, 1200, 104, Brush.rng(9)); d.translate(12, 92); dshWagon(d, 420, 112, i); d.translate(420, 0); dshWagon(d, 420, 112, i); d.restore(); d.fillStyle = '#3a3440'; d.fillRect(764, 178, 62, 10); for (const x of [70, 118, 640, 688]) { d.fillStyle = '#23202e'; circleOn(d, x, 218, 20); d.fill(); d.strokeStyle = '#a8a4b4'; d.lineWidth = 4; circleOn(d, x, 218, 16); d.stroke(); d.fillStyle = '#d8d4e0'; circleOn(d, x, 218, 5); d.fill(); } }, 1.2);
    const box = (n, k) => pw12Pic('hdBox' + n + k, 100, 150, d => { d.translate(50, 112); if (n) DSHart.cases(d, ...DSH_CUT[k], 1); else DSHart.crates(d, ...DSH_CUT[k], 0); }, 1.6), sig = k => pw12Pic('hdSig' + k, 140, 480, d => { d.translate(60, 200); DSHart.signal(d, ...DSH_CUT[k]); }, 1.2);
    c.save(); c.scale(0.5, 0.5); c.drawImage(sky, 0, 0, 640, 360); for (let x = -(t * 140) % 840; x < 640; x += 840) c.drawImage(far, x, 22, 840, 240); for (let x = -(t * 630) % 1260; x < 640; x += 1260) c.drawImage(near, x, -6, 1260, 260);
    c.fillStyle = '#a89664'; c.fillRect(0, 252, 640, 110); c.fillStyle = '#5a3e34'; for (let x = -(t * 1120) % 40; x < 640; x += 40) c.fillRect(x, 338, 24, 14); c.fillStyle = '#e8ecf4'; c.fillRect(0, 342, 640, 3);
    for (let i = Math.floor(S / P) - 1; i * P - S < 640; i++) { const x = i * P - S; if (x > -P) c.drawImage(wagon([0, 1, 3][((i % 3) + 3) % 3]), x - 14, G - 58, P, 262); }
    // where the crates are, and how high somebody is at that spot of the roof
    const HX = 300, hs = []; for (let i = Math.floor(S / P) - 1; i * P + HX - S < 720; i++) hs.push([i * P + HX - S, ((i % 3) + 3) % 3 === 1 ? 1 : 0]);
    const arc = (r, a, b, h) => { const u = (r - a) / (b - a); return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; }, dash = v.seg(t, 5, 5.7), pos = [330 + Math.sin(t / 6 * 6.283) * 24, 236 + Math.sin(t / 6 * 6.283 + 2.4) * 26 + Math.sin(dash * 3.14) * 120];
    for (const [x] of hs) { c.fillStyle = 'rgba(255,205,60,0.85)'; c.strokeStyle = '#fff2b8'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 122, G - 58); c.lineTo(x - 54, G - 58); c.lineTo(x - 30, G + 22); c.lineTo(x - 98, G + 22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffffff'; for (const [a, b] of [[-96, -38], [-68, -38], [-84, 2], [-56, 2]]) { c.beginPath(); c.moveTo(x + a, b + G - 9); c.lineTo(x + a + 12, b + G - 9); c.lineTo(x + a + 24, b + G); c.lineTo(x + a + 16, b + G + 9); c.lineTo(x + a + 4, b + G + 9); c.lineTo(x + a + 12, b + G); c.fill(); } }
    const sx = 300 + 980 * (4.62 - t);
    for (let k = 0; k < 3; k++) {
      for (const [x, n] of hs) c.drawImage(box(n, k), x - 50, G - 112, 100, 150); if (sx > -100 && sx < 760) { if (!k) v.glow(sx + 30, G - 171, 70, '#ff6a4a', 0.6); c.drawImage(sig(k), sx - 60, G - 200, 140, 480); } if (k > 1) break;
      const X = pos[k], r = ((X + S) % P + P) % P, lag = k ? 10 : 0, z = Math.max(arc(r, HX - 78 + lag, HX + 168 + lag, 96), arc(r, 726, 966, 84), arc(r + P, 726, 966, 84)), sl = z <= 0 && sx > X - 130 && sx < X + 190, y = G + DSH.lane[k] - z, d = k && dash > 0 && dash < 1;
      if (d) { const g = c.createLinearGradient(X - 130, 0, X, 0); g.addColorStop(0, 'rgba(99,156,255,0)'); g.addColorStop(1, 'rgba(160,200,255,0.9)'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 130, y - 20); c.lineTo(X, y - 36); c.lineTo(X, y - 4); c.fill(); }
      c.restore(); v.hero(k, X / 2, (y + (sl ? 5 : 0)) / 2, { face: 1, s: 0.86, vx: 330, air: z > 2, rot: sl ? -0.62 : d ? 0.4 : z > 0 ? 0.08 : 0.1, pose: sl ? 'sit' : '', mood: d || sl ? 'fierce' : z > 0 ? 'wow' : 'happy', shadow: z < 2 }); c.save(); c.scale(0.5, 0.5);
      const over = r - HX; if (over > 20 && over < 190) { c.globalAlpha = clamp((190 - over) / 90, 0, 1); v.label('Perfect!', X, y - 72, 25, '#ffe08a'); c.globalAlpha = 1; }
    }
    c.restore();
  },
});

/* ---------- 11-4 Javelin Throw ---------- */
// thrown, they hang on and fly: Bo dives for speed, Pip climbs through the gold ring, both race for the target
definePreview('Javelin Throw', {
  blurb: 'Throw your javelin, hang on, and fly it further than the other one: rings, warm air and sky-high dives.',
  loop: 6, still: 2.6,
  draw(v, t) {
    const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H); [[0, '#5b4a9c'], [0.35, '#d06a8e'], [0.65, '#ff9a6a'], [1, '#ffe0a0']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); v.fillCircle(228, 96, 26, 'rgba(255,236,170,0.35)'); v.fillCircle(228, 96, 18, '#fff0b8');
    const S = t * 150, hill = (par, y, a, col, n) => { c.fillStyle = col; for (let i = -1; i < 6; i++) { const w = 70 + v.rand(i + n) * 60, x = i * 90 - (S * par) % 90, k = i + Math.floor(S * par / 90), h = a * (0.5 + v.rand(k * 7 + n) * 0.8); c.beginPath(); c.moveTo(x - 8, v.H); c.lineTo(x + 6, y - h); c.lineTo(x + w - 6, y - h - 3); c.lineTo(x + w + 10, v.H); c.fill(); } };
    for (let i = 0; i < 4; i++) { const x = ((i * 110 - S * 0.08) % 440 + 440) % 440 - 60, y = 24 + (i % 2) * 22; for (const [dx, r] of [[-16, 8], [0, 13], [16, 9], [30, 6]]) v.fillCircle(x + dx, y, r, 'rgba(255,214,170,0.75)'); }
    hill(0.12, 150, 46, '#c2668c', 3); hill(0.3, 166, 54, '#a04c70', 23); hill(0.6, 190, 50, '#7c3454', 43); c.fillStyle = '#d8784a'; c.fillRect(0, 166, v.W, 14); c.fillStyle = '#ffb070'; c.fillRect(0, 166, v.W, 2); for (let i = 0; i < 4; i++) { const x = ((i * 120 - S) % 480 + 480) % 480 - 40; v.fillCircle(x, 172, 2, '#8a3a40'); v.pill(((Math.floor((S + x) / 120) % 9) + 5) * 10 + ' m', x, 160, { size: 7, bg: '#fff6e2', col: '#3a2434' }); }
    const X = [150 + Math.sin(t * 1.05) * 42, 150 - Math.sin(t * 1.05) * 46], Y = [92 - Math.sin(t * 2.1 + 0.6) * 34, 96 + Math.sin(t * 2.1 + 0.2) * 30], A = [-Math.cos(t * 2.1 + 0.6) * 0.5, Math.cos(t * 2.1 + 0.2) * 0.5], rings = [1.2, 2.7, 4.6];
    const hoop = half => { for (const r of rings) { const x = 150 + (r - t) * 150, y = 92 - Math.sin(r * 2.1 + 0.6) * 34; if (x < -30 || x > v.W + 30) continue; for (const [w, k] of [[5, '#a86a10'], [3.2, '#ffcb3d'], [1, '#fff2b8']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, 7, 24, 0, half < 0 ? 1.5708 : -1.5708, half < 0 ? 4.712 : 1.5708); c.stroke(); } } };
    hoop(-1); for (const id of [1, 0]) { const col = id ? v.c.bo : v.c.pip; for (let i = 1; i < 14; i++) { const q = t - i * 0.035, y = id ? 96 + Math.sin(q * 2.1 + 0.2) * 30 : 92 - Math.sin(q * 2.1 + 0.6) * 34; c.globalAlpha = 0.6 * (1 - i / 14); v.fillCircle(X[id] - 34 - i * 5, y, 2.4 - i * 0.14, col); } c.globalAlpha = 1; c.save(); c.translate(X[id], Y[id]); c.rotate(A[id]); v.line(-34, 0, 30, 0, '#4a2a34', 4.6); v.line(-34, 0, 30, 0, '#f0d09a', 3); for (const x of [-22, -8, 16]) v.line(x, 0, x + 5, 0, col, 3); c.fillStyle = '#e8eef8'; c.beginPath(); c.moveTo(30, -3); c.lineTo(42, 0); c.lineTo(30, 3); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-26, 0); c.lineTo(-40, -8); c.lineTo(-36, 0); c.lineTo(-40, 8); c.fill(); v.hero(id, -4, 1, { face: 1, s: 0.8, mood: A[id] > 0.2 ? 'grit' : 'joy' }); c.restore(); } hoop(1);
  },
});
