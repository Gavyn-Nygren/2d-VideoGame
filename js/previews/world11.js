/* Pip & Bo - Level previews for World 11 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* ---------- 11-1 Synchro Diving ---------- */
// three dives out of the level itself: the stadium at sunset, the night over the harbour, and Moon Cliffs
definePreview('Synchro Diving', {
  blurb: 'Leap off ever higher boards side by side, through your own rings, all the way to Moon Cliffs.',
  loop: 7.8, still: 6.1,
  draw(v, t) {
    const n = Math.min(2, Math.floor(t / 2.6)), u = t - n * 2.6, [k, y0, sp, pts] = [[0, 480, 300, [[480, 390, 810], [750, 480, 720], [1040, 560, 640], [1270, 570, 630]]], [2, 1010, 395, [[1010, 415, 785], [1185, 580, 620], [1340, 700, 500], [1670, 780, 420], [1920, 640, 560], [2300, 570, 630]]], [4, 1990, 425, [[1960, 470, 740], [2180, 330, 560], [2400, 412, 468], [2560, 700, 640], [2650, 760, 690], [2940, 640, 820], [3200, 480, 400]]]][n];
    const at = (id, y) => { let i = 0; while (i < pts.length - 2 && y > pts[i + 1][0]) i++; return v.lerp(pts[i][1 + id], pts[i + 1][1 + id], v.ease.inOut(v.seg(y, pts[i][0], pts[i + 1][0]))); }, y = y0 + u * sp, F = [1040, 1920, 1960][n], f = v.seg(y, F - 60, F + 150);
    pw9Stage(v, 'Synchro Diving', { x: 600 + ((at(0, y) + at(1, y)) / 2 - 600) * 0.45, y: y + 34, z: 1.9 }, st => {
      if (st.k !== k) MODES.dive.begin(st, k); Object.assign(st, { T: 20 + t, t: 1 + u, ph: 'fall', streak: n === 2 ? 4 : 1, moon: 0, look: k, wave: 0 });
      st.h.forEach((h, id) => { const x = at(id, y), vx = (at(id, y + 8) - at(id, y - 8)) / 16 * sp; Object.assign(h, { x, y, vx, vy: sp, face: vx < -20 ? -1 : vx > 20 ? 1 : h.face, flip: f > 0 && f < 1 ? f : 0, tuck: 0, wet: 0, bonk: 0, rot: f > 0 && f < 1 ? (id ? -1 : 1) * 6.283 * (1 - Math.pow(1 - f, 1.7)) : clamp(vx * 0.0011, -0.4, 0.4), tail: Array.from({ length: 26 }, (_, i) => { const Y = y - (25 - i) * 0.034 * sp; return [at(id, Y), Y - 13]; }) }); });
      for (const q of st.items) { const d = y - q.y, on = d > 0 ? st.T - d / sp : null; q.done = d > 0; q.t = [on, on]; if (q.k === 'star') q.by = d > -10 && st.h.some(h => Math.abs(h.x - q.x) < 60); if (q.ok) q.ok = [on, on]; if (q.k === 'bats') q.x = 640 + Math.sin(t * 1.5) * 90; }
    }); pw9Cut(v, u, 2.6);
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
// three flights out of the level itself: past the scoreboard, low over the harbour, through an arch of the canyon
definePreview('Javelin Throw', {
  blurb: 'Throw your javelin, hang on, and fly it further than the other one: rings, warm air and sky-high dives.',
  loop: 7.8, still: 6.75,
  draw(v, t) { // the paths: [how far from the line, Pip's height, Bo's height]
    const n = Math.min(2, Math.floor(t / 2.6)), u = t - n * 2.6, [id, x0, sp, pts] = [['stadium', 560, 480, [[300, 300, 220], [560, 440, 330], [820, 520, 430], [1160, 440, 330], [1500, 470, 330], [1720, 420, 250], [2100, 330, 380]]], ['harbour', 3960, 480, [[3700, 260, 440], [3960, 190, 420], [4260, 100, 330], [4440, 52, 300], [4800, 330, 220], [5170, 600, 420], [5500, 560, 380]]], ['canyon', 4080, 460, [[3800, 380, 250], [4100, 330, 170], [4600, 300, 380], [4960, 540, 330], [5100, 560, 380], [5500, 460, 520]]]][n];
    const h = (k, x) => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const p = j => pts[clamp(j, 0, pts.length - 1)][1 + k], q = clamp((x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]), 0, 1), [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return b + 0.5 * q * (c - a + q * (2 * a - 5 * b + 4 * c - d + q * (3 * (b - c) + d - a))); };
    const X = [x0 + u * sp, x0 + u * sp - 70 + Math.sin(t * 1.4) * 40], mid = (h(0, X[0]) + h(1, X[1])) / 2, z = 1.3, y = JV.G - Math.max(mid, 270 / z - 50);
    pw9Stage(v, 'Javelin Throw', { x: JV.X0 + x0 + u * sp + 70, y, z }, st => {
      if (st.id !== id) { MODES.javelin.place(st, id, [0, 0]); st.look = id; } st.T = 30 + t; st.cheer = 0.6;
      st.f.forEach((f, k) => { const x = X[k], s = (h(k, x + 6) - h(k, x - 6)) / 12, a = Math.atan(s); Object.assign(f, { ph: 'fly', x: JV.X0 + x, y: JV.G - h(k, x), a, v: s > 0.5 ? 480 : 560, gems: 1, spin: 0, bonk: 0, gust: 0, dr: 0, tail: Array.from({ length: 34 }, (_, i) => { const Q = x - (33 - i) * 0.03 * sp; return [JV.X0 + Q - 54, JV.G - h(k, Q) + 54 * s]; }) }); });
      for (const q of st.items) { const d = (k, r) => st.f[k].x > q.x - 8 && Math.abs(JV.G - h(k, q.x - JV.X0) - q.y) < r; if (q.k === 'ring' || q.k === 'gem') q.got = [0, 1].map(k => (d(k, q.r + 16) ? st.T - (st.f[k].x - q.x) / sp : 0)); if (q.k === 'bal') q.pop = d(0, 60) || d(1, 60) ? 1 : 0; if (q.k === 'kite') { q.x = q.x0 + Math.sin(st.T * 1.1 + q.y0) * q.a; } }
    }); pw9Cut(v, u, 2.6);
  },
});
