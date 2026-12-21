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
// a race over hurdles: Pip jumps from the gold zone for a speed burst, Bo jumps too early and clips one, then bursts back;
// Pip dips over the line just ahead
definePreview('Hurdle Dash', {
  blurb: 'Race over the hurdles! Jump from the gold zone for a speed burst.',
  loop: 6.4, still: 2.4,
  draw(v, t) { pw11Loop(v, t / 6.4, k => this.scene(v, k, k * 6.4)); },
  scene(v, k, t) {
    const ctx = v.ctx, lanes = [{ gy: 118, s: 0.95 }, { gy: 164, s: 1 }];
    // where each runner is (world px): a start from the blocks, then bursts and a stumble
    const base = kk => { const u = v.seg(kk, 0.08, 0.84); return 40 + 560 * (u < 0.12 ? u * u / 0.24 : u - 0.06) + 46 * v.ease.out(v.seg(kk, 0.84, 0.95)); };
    const H1 = base(0.33), H2 = base(0.6), FIN = base(0.82);
    const xOf = (id, kk) => base(kk) + (id === 0
      ? 30 * v.ease.inOut(v.seg(kk, 0.33, 0.46))
      : -24 * v.ease.out(v.seg(kk, 0.32, 0.42)) + 40 * v.ease.inOut(v.seg(kk, 0.6, 0.74)));
    // when runner id reaches world x (the runs only go forward, so halving the interval finds it)
    const when = (id, x) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (xOf(id, m) < x) a = m; else b = m; } return a; };
    const JUMP = 32;   // a hop takes off this far before the hurdle (when it's right on time)
    const jumps = [[when(0, H1 - JUMP), when(0, H2 - JUMP)], [when(1, H1 - JUMP - 22), when(1, H2 - JUMP)]];
    const AIR = 0.085;
    const xs = [xOf(0, k), xOf(1, k)];
    const cam = Math.min(Math.max(0, (xs[0] + xs[1]) / 2 - 150), FIN - 150);   // (stops so the winner ends mid-frame)
    const sx = x => x - cam;
    // stands, crowd, ad boards
    v.sky();
    ctx.fillStyle = '#3f5a86'; ctx.fillRect(0, 14, v.W, 50);
    ctx.fillStyle = '#4f6c9c'; for (let y = 22; y < 64; y += 12) ctx.fillRect(0, y, v.W, 2);
    ctx.save(); ctx.translate(-((cam * 0.3) % 13), 0);
    pw11Crowd(v, 4, v.W + 14, 34, 2, 13, t, k > 0.8 ? 1 : 0.25, 31);
    ctx.restore();
    const ads = [['#ffd166', '#5a3b00'], ['#5b95ff', '#ffffff'], ['#ff6b4a', '#ffffff'], ['#8fe3b0', '#1f5a3a'], ['#b28dff', '#ffffff']];
    for (let i = Math.floor(cam / 80) - 1; i < Math.floor(cam / 80) + 6; i++) {
      const a = ads[((i % 5) + 5) % 5], x = i * 80 - cam;
      ctx.fillStyle = a[0]; ctx.fillRect(x, 64, 78, 16);
      v.text(i % 2 ? 'GO FOR GOLD' : 'SUMMER GAMES', x + 39, 72.5, 10, a[1], 'center', true);
    }
    // the track: two lanes, white lines, a kerb and the grass
    ctx.fillStyle = '#d4553d'; ctx.fillRect(0, 80, v.W, 94);
    ctx.fillStyle = '#b2412d'; ctx.fillRect(0, 80, v.W, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; for (const y of [84, 128, 172]) ctx.fillRect(0, y - 1, v.W, 2);
    ctx.fillStyle = '#f1efe6'; ctx.fillRect(0, 173, v.W, 3);
    ctx.fillStyle = '#7ccc62'; ctx.fillRect(0, 176, v.W, 4);
    // the start line and the finish line (checks across both lanes, a FINISH board)
    if (sx(40) > -10) { ctx.fillStyle = '#fff'; ctx.fillRect(sx(40) + 10, 84, 3, 88); }
    const fx = sx(FIN);
    if (fx < v.W + 60) {
      for (let j = 0; j < 11; j++) for (let c = 0; c < 2; c++) { ctx.fillStyle = (j + c) % 2 ? '#ffffff' : '#1c1a36'; ctx.fillRect(fx + c * 5 - 5 + j * 0.4, 84 + j * 8, 5, 8); }
      ctx.fillStyle = '#c9cede'; ctx.fillRect(fx + 22, 52, 4, 32);
      ctx.fillStyle = '#2b2850'; v.rr(fx - 28, 38, 64, 20, 5); ctx.fill();
      ctx.strokeStyle = v.c.gold; ctx.lineWidth = 1.5; ctx.stroke();
      v.text('FINISH', fx + 4, 48.5, 13, v.c.gold);
    }
    // each lane: gold zones, hurdles, the runner
    for (const id of [0, 1]) {
      const { gy, s } = lanes[id], x = sx(xs[id]);
      for (const [hi, hx] of [[0, H1], [1, H2]]) {
        const zx = sx(hx - JUMP);
        if (zx < -40 || zx > v.W + 60) continue;
        ctx.fillStyle = 'rgba(255,205,70,0.7)'; ctx.beginPath();
        ctx.moveTo(zx - 11, gy - 6); ctx.lineTo(zx + 13, gy - 6); ctx.lineTo(zx + 9, gy + 6); ctx.lineTo(zx - 15, gy + 6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,240,190,0.9)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.strokeStyle = 'rgba(150,90,0,0.55)'; ctx.lineWidth = 1.6;
        for (let c = zx - 9; c < zx + 8; c += 7) { ctx.beginPath(); ctx.moveTo(c, gy - 3); ctx.lineTo(c + 3, gy); ctx.lineTo(c, gy + 3); ctx.stroke(); }
        // Bo's first jump is too early: the hurdle tips over as Bo's trailing foot catches it (nobody gets hurt)
        const tip = id === 1 && hi === 0 ? v.seg(k, jumps[1][0] + AIR * 0.75, jumps[1][0] + AIR * 0.75 + 0.03) : 0;
        this.hurdle(v, sx(hx), gy, s, tip * 1.4);
      }
      // the jump arcs, the stumble and the finish
      let y = gy, rot = 0.12, mood = 'grit', sq = 0;
      const set = k < 0.08;
      if (set) { sq = 0.22; rot = 0.3; mood = 'happy'; }
      for (const j of jumps[id]) { const u = v.seg(k, j, j + AIR); if (u > 0 && u < 1) { y = gy + v.hop(u, 30); rot = 0.25; } }
      if (!set && y === gy && k < 0.84) y = gy + v.hop(v.phase(t, 0.24, id * 0.5), 3);
      if (id === 1) { const st = v.seg(k, jumps[1][0] + AIR, jumps[1][0] + AIR + 0.06); if (st > 0 && st < 1) { rot = 0.35 * Math.sin(st * Math.PI * 3); mood = 'wow'; } }
      const dip = Math.sin(Math.PI * v.seg(k, 0.8, 0.88));
      if (dip > 0) rot += 0.45 * dip;
      if (k > 0.86) { rot = 0; mood = id === 0 ? 'joy' : 'happy'; if (id === 0) y = gy + v.hop(v.phase(t, 0.45), 8); }
      // a speed burst: a gold trail of streaks and twinkles
      const burst = id === 0 ? v.seg(k, jumps[0][0] + AIR, jumps[0][0] + AIR + 0.13) : v.seg(k, jumps[1][1] + AIR, jumps[1][1] + AIR + 0.13);
      if (burst > 0 && burst < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - burst;
        for (let q = 0; q < 4; q++) v.line(x - 16 - q * 6, y - 6 - q * 5, x - 44 - q * 6, y - 6 - q * 5, v.c.gold, 2.2);
        ctx.restore();
        if (burst < 0.75) v.label('BURST!', id ? x + 44 : x + 2, id ? y - 24 : y - 44, 13, v.c.gold);
      }
      v.hero(id, x, y, { s, face: 1, rot, sq, mood, shadow: y > gy - 4 });
      if (id === 1) { const oop = v.seg(k, jumps[1][0] + AIR * 0.8, jumps[1][0] + AIR + 0.12); if (oop > 0 && oop < 1) v.label('Oops!', x + 40, gy - 22, 13, '#ffffff'); }
    }
    if (k > 0.04 && k < 0.14) v.label('GO!', 160, 104, 24, v.c.gold);
    // Pip wins by a chest
    if (k > 0.86) {
      const px = sx(xs[0]), m = v.ease.back(v.seg(k, 0.86, 0.9));
      v.star(px, lanes[0].gy - 52, 9 * m, v.c.gold, t * 2);
      v.label('WIN!', px + 34, lanes[0].gy - 40, 14, v.c.gold);
      v.confetti(px, lanes[0].gy - 30, v.seg(k, 0.86, 1), 18);
    }
  },
  // a hurdle seen a little from the side (near leg, far leg, the striped bar), feet at (x, gy); tip > 0 tips it forward
  hurdle(v, x, gy, s, tip) {
    const ctx = v.ctx, h = 26, fx = 12, fy = -10;
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); ctx.rotate(tip);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3d3a5c'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(fx - 10, fy); ctx.lineTo(fx, fy); ctx.lineTo(fx, fy - h + 2); ctx.stroke();
    ctx.strokeStyle = '#d9dbe8'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(0, 0); ctx.lineTo(0, -h + 2); ctx.stroke();
    const bh = 7, bar = () => { ctx.beginPath(); ctx.moveTo(-2, -h - 2); ctx.lineTo(fx + 2, fy - h - 2); ctx.lineTo(fx + 2, fy - h + bh); ctx.lineTo(-2, -h + bh); ctx.closePath(); };
    ctx.save(); bar(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#e8443a';
    for (let i = 0; i < 4; i++) ctx.fillRect(-2 + i * 5, -h - 20, 2.6, 34);
    ctx.restore();
    bar(); ctx.strokeStyle = 'rgba(28,26,54,0.6)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.restore();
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
