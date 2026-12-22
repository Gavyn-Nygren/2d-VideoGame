/* Pip & Bo - Level previews for World 26 Circus Big Top (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw26. The whole file is skipped when the preview engine isn't loaded yet.
   Each level's preview sits between its own BEGIN/END lines (helpers pw26t = trapeze, pw26c = clown car,
   pw26b = cannonball, pw26s = stilts; pw26Tent / pw26Stripes are shared scenery). */
'use strict';

if (typeof definePreview === 'function') {
  // the inside of the big top: dark plum with red canvas stripes fanning down from the peak
  const pw26Stripes = v => {
    const c = v.ctx, g = c.createLinearGradient(0, 0, 0, 180);
    g.addColorStop(0, '#2a1838'); g.addColorStop(1, '#7a3040');
    c.fillStyle = g; c.fillRect(0, 0, 320, 180);
    for (let i = -6; i <= 6; i++) {
      c.fillStyle = i % 2 ? 'rgba(232,68,58,0.45)' : 'rgba(255,244,230,0.12)';
      c.beginPath(); c.moveTo(160 + i * 6, -4); c.lineTo(160 + i * 52 - 20, 130); c.lineTo(160 + i * 52 + 30, 130); c.lineTo(160 + i * 6 + 6, -4); c.closePath(); c.fill();
    }
    for (let i = 0; i <= 16; i++) { const u = i / 16; v.fillCircle(u * 320, 18 + Math.sin(u * Math.PI) * 14, 1.6, i % 2 ? '#ffcf5a' : '#ff8fb0'); }
  };
  const pw26Tent = (v, x, y, w, h, a, b) => {
    const c = v.ctx, ry = y - h * 0.45;
    c.fillStyle = 'rgba(40,20,30,0.18)'; c.beginPath(); c.ellipse(x, y + 1, w * 0.56, 3.5, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? b : a;
      c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - w / 2 + i * w / 6, ry); c.lineTo(x - w / 2 + (i + 1) * w / 6, ry); c.closePath(); c.fill();
      c.fillRect(x - w / 2 + i * w / 6, ry, w / 6 + 0.5, h * 0.45);
      c.beginPath(); c.arc(x - w / 2 + (i + 0.5) * w / 6, ry, w / 12, 0, Math.PI); c.fill();
    }
    // the right half in shade, a gold trim, a dark doorway and an outline
    c.fillStyle = 'rgba(40,20,50,0.16)'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w / 2, ry); c.lineTo(x + w / 2, y); c.lineTo(x, y); c.closePath(); c.fill();
    c.fillStyle = '#ffc53d'; c.fillRect(x - w / 2, ry - 1, w, 1.6);
    c.fillStyle = '#3a1c30'; c.beginPath(); c.moveTo(x - w * 0.09, y); c.lineTo(x, y - h * 0.3); c.lineTo(x + w * 0.09, y); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,20,30,0.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - w / 2, ry); c.lineTo(x - w / 2, y); c.moveTo(x, y - h); c.lineTo(x + w / 2, ry); c.lineTo(x + w / 2, y); c.stroke();
    c.strokeStyle = '#7a3a2a'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y - h - 8); c.stroke();
    c.fillStyle = '#ffc53d'; c.beginPath(); c.moveTo(x, y - h - 8); c.lineTo(x + 7, y - h - 6); c.lineTo(x, y - h - 4); c.closePath(); c.fill();
  };

  // ----- BEGIN 26-1 Trapeze Catch preview -----
  // Bo hangs by the knees and reaches. Pip swings, lets go, flips through a burning hoop and is caught; the two swing on,
  // and the crowd goes wild.
  definePreview('Trapeze Catch', {
    blurb: 'Swing, let go, fly, get caught, and catch your friend in return.',
    loop: 5.6, still: 2.75,
    draw(v, t) {
      const c = v.ctx, e = v.ease, L = 68, A = [74, -6], B = [226, -6], wild = t > 3.1 && t < 5.2 ? 1 : 0;
      v.pic('tent', [0, 0, 960, 540], q => { SCENES.w26top.sky(q, 960, 540, Brush.rng(3)); q.fillStyle = '#381630'; q.fillRect(0, 400, 960, 140); P26.stands(q, -10, 970, 500, 4, 17, 47, 1.5); for (const x of [150, 480, 810]) P26.pole(q, x, 540, 560, 20); P26.bunting(q, -20, 96, 480, 96, 46, 14, 13); P26.bunting(q, 480, 96, 980, 96, 46, 14, 13); const g = q.createLinearGradient(0, 380, 0, 540); g.addColorStop(0, 'rgba(40,12,44,0.5)'); g.addColorStop(1, 'rgba(70,24,40,0.1)'); q.fillStyle = g; q.fillRect(0, 380, 960, 160); }, 0, 0, 1 / 3);
      for (let i = 0; i < 9; i++) { const x = 18 + i * 36, y = 166 - wild * Math.abs(Math.sin(t * 9 + i * 2)) * 7, col = ['#e0574a', '#4a90d9', '#f2b63c', '#5fb36a'][i % 4]; v.fillCircle(x, y + 9, 6.5, col); c.strokeStyle = '#e9b98c'; c.lineWidth = 2; if (wild) { c.beginPath(); c.moveTo(x - 5, y + 5); c.lineTo(x - 8, y - 5); c.moveTo(x + 5, y + 5); c.lineTo(x + 8, y - 5); c.stroke(); } v.fillCircle(x, y, 4.4, ['#f2c79c', '#a86b45', '#d99f72'][i % 3]); }
      // the net
      c.strokeStyle = 'rgba(255,240,214,0.7)'; c.lineWidth = 0.8; c.beginPath(); for (let x = 6; x < 314; x += 7) { const y = 141 + Math.sin(x / 100) * 3; c.moveTo(x, y); c.lineTo(x + 7, y + 9); c.moveTo(x + 7, y); c.lineTo(x, y + 9); } c.stroke(); c.strokeStyle = '#d8393c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, 141); c.quadraticCurveTo(160, 146, 316, 141); c.stroke();
      // who swings how
      const a = t < 1.7 ? -0.75 * Math.cos(t / 1.7 * Math.PI) : 0.75 * Math.cos((t - 1.7) * 2.6) * Math.exp(-(t - 1.7) * 0.5), T2 = 3.05, b = t < T2 ? -0.34 + Math.sin(t * 2) * 0.05 : -0.34 * Math.cos((t - T2) * 2.7) + 0.24 * Math.sin((t - T2) * 2.7);
      const end = (p, th, d) => [p[0] + (L + d) * Math.sin(th), p[1] + (L + d) * Math.cos(th)], bar = (p, th) => { const [x, y] = end(p, th, 0), nx = Math.cos(th) * 9, ny = -Math.sin(th) * 9; c.strokeStyle = '#f3dcae'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(p[0] - 7, p[1]); c.lineTo(x - nx, y - ny); c.moveTo(p[0] + 7, p[1]); c.lineTo(x + nx, y + ny); c.stroke(); c.strokeStyle = '#5a2430'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.stroke(); c.strokeStyle = '#ffe27a'; c.lineWidth = 2.4; c.stroke(); };
      // the hoop: its far half, the heroes, its near half
      const hx = 150, hy = 47, fire = near => { c.strokeStyle = '#f2b63c'; c.lineWidth = 2.4; const a0 = near ? 1.571 : -1.571; c.beginPath(); c.ellipse(hx, hy, 9, 27, 0, a0, a0 + 3.142); c.stroke(); for (let i = 0; i <= 9; i++) { const q = a0 + i / 9 * 3.142, x = hx + Math.cos(q) * 9, y = hy + Math.sin(q) * 27, l = 8 + 3 * Math.sin(t * 14 + i * 2); for (const [k, col] of [[1, 'rgba(232,82,32,0.85)'], [0.6, 'rgba(255,176,60,0.95)'], [0.3, '#fff0b0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 3 * k, y + 1); c.quadraticCurveTo(x - 3.4 * k, y - l * k * 0.5, x + Math.sin(t * 11 + i), y - l * k); c.quadraticCurveTo(x + 3.4 * k, y - l * k * 0.5, x + 3 * k, y + 1); c.fill(); } } };
      v.glow(hx, hy, 62, '#ff9a3c', 0.34); bar(A, a); bar(B, b); fire(false);
      const [kx, ky] = end(B, b, 7), [gx, gy] = end(B, b, 30), spot = (x, y) => { c.fillStyle = 'rgba(255,246,220,0.16)'; v.circle(x, y, 25); c.fill(); }, S = 0.8;
      let fx, fy, rot, mood = 'happy';
      if (t < 1.7) { [fx, fy] = end(A, a, 11); rot = -a; } else if (t < T2) { const u = (t - 1.7) / (T2 - 1.7), [sx, sy] = end(A, 0.75, 11); fx = v.lerp(sx, gx, u); fy = v.lerp(sy, gy, u) - Math.sin(u * Math.PI) * 34; rot = -0.75 * (1 - u) + e.inOut(v.seg(u, 0.12, 0.82)) * 6.283; mood = 'joy'; } else { [fx, fy] = [gx, gy]; rot = -b; mood = 'joy'; }
      spot(kx, ky); spot(fx, fy); const hero = (id, x, y, r, m) => { c.save(); c.translate(x, y); c.rotate(r); v.hero(id, 0, 11, { s: S, mood: m, face: id ? -1 : 1 }); c.restore(); };
      hero(1, kx, ky, Math.PI - b, t < T2 ? 'happy' : 'joy'); hero(0, fx, fy, rot, mood); fire(true);
      if (t > 0.7 && t < 1.8) v.bubble('Fly!', kx + 6, ky - 34); if (t > 2.15 && t < 2.9) v.label('Whoosh!', hx, 24, 13, '#ffd86e'); if (t > T2 && t < 4.9) v.label('Caught!', 226, 118 - e.out(v.seg(t, T2, T2 + 0.3)) * 6, 17, v.c.gold); if (t > T2) { v.sparkle(gx, gy - 8, v.seg(t, T2, T2 + 0.8)); v.confetti(160, 20, v.seg(t, T2, 5.5)); }
    },
  });
  // ----- END 26-1 Trapeze Catch preview -----

  // ----- BEGIN 26-2 Clown Car Getaway preview -----
  // Through the fair, where a clown leaps onto Bo's tower; through the old town with the baker behind them, whose pie hits
  // the lens; and a jump past the full moon.
  definePreview('Clown Car Getaway', {
    blurb: 'A wobbling tower of clowns, a mad baker and one very small car.',
    loop: 8.4, still: 7.1,
    draw(v, t) {
      const c = v.ctx, e = v.ease, K = 0.42, part = t < 2.9 ? 0 : t < 5.7 ? 1 : 2, u = part === 0 ? t : part === 1 ? t - 2.9 : t - 5.7, road = 146;
      v.scene(['w26fair', 'w26town', 'w26night'][part], u * 95 + part * 300, { y: 4 });
      if (part === 2) { const r = 58 + u * 3, x = 188, y = 78; v.glow(x, y, r * 1.7, '#dfe6ff', 0.4); v.pic('ccmoon', [-104, -104, 104, 104], q => { q.fillStyle = '#fdf6dc'; circleOn(q, 0, 0, 100); q.fill(); q.fillStyle = 'rgba(186,182,190,0.35)'; for (const [X, Y, s] of [[-34, -26, 32], [12, 18, 36], [-44, 34, 20], [40, -36, 24]]) { Brush.clump(q, X, Y, s, 11); q.fill(); } }, x, y, r / 100); }
      const ride = (x, y, rot, n, lean, pop) => {
        const at = i => { let X = x - 12 * K, Y = y - 64 * K; for (let k = 0; k < i; k++) { const a = rot * 0.4 + lean * (0.4 + k * 0.12); X += Math.sin(a) * 22 * K; Y -= Math.cos(a) * 22 * K; } return [X, Y, rot * 0.4 + lean * (0.4 + i * 0.12)]; };
        v.pic('ccb', [-96, -86, 96, 24], q => P26.car(q, 'back'), x, y, K, { rot }); v.hero(0, x + 17 * K + 26 * K * Math.sin(rot), y - 28 * K, { s: K * 1.05, pose: 'sit', shadow: false, rot, mood: part === 2 ? 'wow' : 'happy' });
        const top = at(n); v.hero(1, top[0], top[1] - (pop || 0), { s: K * 1.05, pose: part === 2 || pop ? 'cheer' : 'stand', shadow: false, rot: top[2], air: !!pop, mood: part === 2 ? 'joy' : 'happy' }); for (let i = n - 1; i >= 0; i--) { const q = at(i); v.pic('ccl' + i, [-28, -54, 28, 12], w => P26.clown(w, i, 'up'), q[0], q[1], K, { rot: q[2] }); }
        v.pic('ccf', [-96, -86, 96, 24], q => P26.car(q, 'front'), x, y, K, { rot }); for (const wx of [-38, 40]) v.pic('ccw', [-20, -20, 20, 20], q => P26.wheel(q), x + (wx * Math.cos(rot) + 17 * Math.sin(rot)) * K, y + (wx * Math.sin(rot) - 17 * Math.cos(rot)) * K, K, { rot: t * 14 });
      };
      if (part < 2) { c.fillStyle = part ? '#6b6070' : '#a8774a'; c.fillRect(0, road, 320, 40); if (part) for (let i = -1; i < 28; i++) for (let r = 0; r < 2; r++) { const x = i * 13 - (u * 190) % 13 + r * 6; c.fillStyle = r ? '#8f8498' : '#aa9eaa'; v.rr(x, road - 1 + r * 6, 12, 5.4, 2.4); c.fill(); } else { c.fillStyle = '#8cba52'; c.fillRect(0, road - 7, 320, 6); c.fillStyle = '#e6c188'; c.fillRect(0, road - 1, 320, 5); } }
      if (part === 0) {
        const s = u * 190, jx = 330 - s; for (const [k, x] of [['popcorn', 190], ['floss', 560]]) v.pic('ccs' + k, [-120, -206, 120, 14], q => P26.stall(q, k, 2), x - s * 0.9, road - 6, 0.46);
        const L = v.seg(u, 0.9, 1.7), n = L >= 1 ? 4 : 3, cx = 118; ride(cx, road, Math.sin(u * 3) * 0.03, n, L < 1 ? 0.1 * Math.sin(L * 3.14) : 0, 0); v.pic('cct', [-50, -50, 50, 8], q => { q.fillStyle = '#5a3040'; for (const X of [-38, -14, 14, 38]) q.fillRect(X - 3, -28, 6, 28); for (let i = 0; i < 12; i++) { q.fillStyle = i & 1 ? '#fff0d4' : '#e0453c'; q.beginPath(); q.ellipse(0, -31, 46, 11, 0, i * 0.5236, i * 0.5236 + 0.5236); q.lineTo(0, -31); q.fill(); } q.fillStyle = '#2f3a6a'; q.beginPath(); q.ellipse(0, -31, 37, 8, 0, 0, 6.3); q.fill(); }, jx, road, K);
        if (L > 0 && L < 1) { const x0 = 330 - 0.9 * 190, tx = cx - 4, ty = road - 64 * K - 3 * 22 * K - 14; v.pic('cclp', [-28, -54, 28, 12], q => P26.clown(q, 3, 'leap'), v.lerp(x0, tx, L), v.lerp(road - 16, ty, L) - Math.sin(L * 3.14) * 46, K, { rot: Math.sin(L * 6) * 0.5 }); } if (L >= 1 && u < 2.4) { v.label('Hup!', cx + 4, 46 - e.out(v.seg(u, 1.7, 2.1)) * 8, 14, '#fff0c4'); v.sparkle(cx, 70, v.seg(u, 1.7, 2.3)); }
      } else if (part === 1) {
        const thr = v.seg(u, 0.7, 1.2), vx = 28 + Math.sin(u * 2) * 5; v.game(() => { c.save(); c.translate(vx + 74 * 0.36, road - 126 * 0.36); c.scale(0.36, 0.36); P26.baker(c, t, { mad: true, arm: v.seg(u, 0.6, 0.75) * (1 - v.seg(u, 1, 1.3)), hold: u < 0.6 }); c.restore(); }); v.pic('ccvan', [-150, -236, 150, 14], q => P26.van(q), vx, road, 0.36); for (const wx of [-92, 88]) v.pic('ccvw', [-28, -28, 28, 28], q => P26.wheel(q, 25), vx + wx * 0.36, road - 24 * 0.36, 0.36, { rot: t * 12 });
        ride(188, road, 0, 5, Math.sin(u * 2.6) * 0.12, 0); const px = v.lerp(vx + 34, 168, thr), py = v.lerp(road - 74, 74, thr) - Math.sin(thr * 3.14) * 22; if (thr > 0 && thr < 1) v.pic('ccpie', [-22, -26, 22, 14], q => P26.pie(q, 0, 0), px, py, 0.5 + thr * thr * 2.6, { rot: Math.sin(thr * 7) * 0.4 });
        const w = v.seg(u, 1.95, 2.45); if (thr >= 1 && w < 1) { c.globalAlpha = 1 - v.seg(w, 0.4, 0.7); v.pic('ccsplat', [-130, -130, 130, 130], q => P26.cream(q, 0, 0, 86, 3, false), 168 + v.seg(w, 0.4, 1) * 60, 74 + (u - 1.2) * 6, 0.62 * Math.min(1, 0.5 + (u - 1.2) * 6)); c.globalAlpha = 1; if (u < 1.8) v.label('Splat!', 168, 78, 17, '#d8453c'); } if (w > 0 && w < 1) { c.save(); c.translate(160, 226); c.rotate(-1.15 + 2.3 * e.inOut(w)); c.fillStyle = '#2a2034'; c.fillRect(-3, -216, 6, 170); c.fillStyle = '#e0453c'; c.fillRect(-5, -220, 9, 130); c.restore(); }
      } else {
        const k = v.seg(u, 0, 2.7), x = v.lerp(70, 250, k), y = 162 - Math.sin(k * 3.0) * 56, rot = -0.3 + k * 0.6; c.strokeStyle = 'rgba(255,246,214,0.6)'; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x - 38 - (i * 17) % 23, y - 6 - i * 9); c.lineTo(x - 66 - (i * 17) % 23, y - 2 - i * 9); c.stroke(); } ride(x, y, rot, 5, 0.05, 0); if (u > 0.5 && u < 2.2) v.label('Wheee!', 74, 40, 17, '#fff0c4');
      }
    },
  });
  // ----- END 26-2 Clown Car Getaway preview -----

  // ----- BEGIN 26-3 Human Cannonball Tour preview -----
  // Out of the cannon, a bell, and down into the net on Bo's truck; both of them over the clouds and along a rainbow; and
  // the rockets Bo lit at night, burst one after another.
  definePreview('Human Cannonball Tour', {
    blurb: 'One long flight, one fast truck and the biggest cannon in the world.',
    loop: 9, still: 7.4,
    draw(v, t) {
      const c = v.ctx, e = v.ease, K = 0.4, part = t < 3.1 ? 0 : t < 5.9 ? 1 : 2, u = part === 0 ? t : part === 1 ? t - 3.1 : t - 5.9, road = 150;
      v.scene(['w26gold', 'w26clouds', 'w26show'][part], u * 90 + part * 260, { y: part === 1 ? 0 : 6 });
      const pip = (x, y, rot, s, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#43182c'; c.beginPath(); c.moveTo(-5, -5); c.quadraticCurveTo(-26, 2 + Math.sin(t * 15) * 5, -48, -4 + Math.sin(t * 13) * 7); c.lineTo(-44, 14 + Math.sin(t * 13 + 1) * 7); c.quadraticCurveTo(-24, 14, -4, 7); c.fill(); c.fillStyle = '#e8303a'; c.beginPath(); c.moveTo(-5, -3); c.quadraticCurveTo(-26, 4 + Math.sin(t * 15) * 5, -45, -2 + Math.sin(t * 13) * 7); c.lineTo(-42, 11 + Math.sin(t * 13 + 1) * 7); c.quadraticCurveTo(-24, 12, -4, 5); c.fill(); c.restore(); v.hero(0, x, y + 13 * s, Object.assign({ s, shadow: false, air: true, rot: o.up || 0 }, o)); v.game(() => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); MODES.cannonball.helmet(ctx, 1); ctx.restore(); }); };
      const truck = (x, y, rot, dip, k = K, o = {}) => {
        v.pic('hctb', [-120, -170, 160, 20], q => P26.truck(q, 'back'), x, y, k, { rot }); const at = (X, Y) => [x + (X * Math.cos(rot) - Y * Math.sin(rot)) * k, y + (X * Math.sin(rot) + Y * Math.cos(rot)) * k]; c.lineCap = 'round'; for (const [a, b] of [[-84, -98], [32, 56], [-52, 20], [2, -62]]) for (const [w, col] of [[8, '#43243c'], [4.4, '#c8ccd8']]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); c.moveTo(...at(a, -60)); c.lineTo(...at(b, -86)); c.stroke(); }
        const s = at(58, -40); v.hero(1, s[0], s[1], Object.assign({ s: k * 1.36, pose: 'sit', shadow: false, rot, mood: 'happy' }, o)); v.pic('hctf', [-120, -170, 160, 20], q => P26.truck(q, 'front'), x, y, k, { rot }); const n = at(-20, -98); v.pic('hctr', [-110, -30, 110, 30], q => P26.truck(q, 'ring'), n[0], n[1], k, { rot }); v.game(() => { ctx.save(); ctx.translate(n[0], n[1]); ctx.rotate(rot); ctx.scale(k, k); P26.cloth(ctx, 88, dip, false); ctx.restore(); }); for (const wx of [-64, 4, 98]) { const w = at(wx, -19); v.pic('hctw', [-25, -25, 25, 25], q => P26.wheel(q, 20), w[0], w[1], k, { rot: t * 12 }); }
      };
      const lane = (a, b, l) => { c.fillStyle = a; c.fillRect(0, road, 320, 40); c.fillStyle = b; c.fillRect(0, road - 6, 320, 6); c.fillStyle = l; c.fillRect(0, road - 1, 320, 4); };
      if (part === 0) {
        lane('#8a5c3c', '#8cba52', '#e6c188'); const s = Math.max(0, u - 0.6) * 118, f = v.seg(u, 0.6, 2.05), f2 = v.seg(u, 2.05, 3.1), bx = 196 - s * 0.5, x = f2 ? v.lerp(196, 236, f2) : v.lerp(64, 196, f), y = f2 ? 104 - Math.sin(f2 * 2.2) * 74 : v.lerp(74, 104, f) - Math.sin(f * 3.14) * 46, hit = f > 0.52;
        v.pic('hcts', [-150, -190, 150, 12], q => P26.tent(q, 0, 0, 260, 168, { n: 13, flag: '#2f9aa6' }), 30 - s * 0.8, road - 4, 0.62); v.pic('hcst', [-65, -330, 65, 14], q => P26.strikerTall(q, 300), bx, road, 0.36); v.pic('hcbr', [-40, -40, 40, 40], q => P26.brass(q, 29), bx, road - 118, 0.44, { rot: hit ? Math.sin((f - 0.52) * 40) * (1 - f) : 0 });
        c.save(); c.translate(50 - s, 0); c.fillStyle = '#d8393c'; v.rr(-26, 118, 52, 32, 3); c.fill(); c.fillStyle = '#fff0d4'; for (let i = 0; i < 4; i++) c.fillRect(-20 + i * 12, 118, 5, 32); c.restore(); v.pic('hcg', [-80, -60, 150, 60], q => P26.barrel3(q, 74, 25, '#d8393c', '#fff0d4'), 48 - s, 108, 0.5, { rot: -0.86 }); v.pic('hcgw', [-40, -40, 40, 40], q => P26.bigWheel(q, 28), 45 - s, 118, 0.5);
        truck(v.lerp(150, 204, e.inOut(v.seg(u, 0.5, 2))), road, 0, f2 && f2 < 0.3 ? 30 * (1 - f2 / 0.3) : 6, K, { mood: f2 ? 'joy' : 'wow' }); if (u > 0.6) pip(x, y, f2 ? -0.5 + f2 * 0.6 : -0.7 + f * 1.3, 0.66, { mood: hit ? 'joy' : 'wow', pose: f2 ? 'cheer' : undefined }); else v.hero(0, 66, 88, { s: 0.5, shadow: false }); if (u > 0.55 && u < 1.5) { v.label('BOOM!', 50, 46 - e.out(v.seg(u, 0.55, 0.9)) * 12, 19, '#fff0c4'); v.puff(68 - s, 88, v.seg(u, 0.55, 1.4)); } if (hit && f2 < 0.4) { v.sparkle(bx, road - 118, v.seg(f, 0.52, 1), v.c.gold, 12); }
      } else if (part === 1) {
        v.pic('hcrb', [-20, -150, 340, 30], q => { ['#ff5a4c', '#ff9a3c', '#ffd84a', '#7ad46a', '#4ab4e8', '#7a7ae0'].forEach((col, i) => { q.strokeStyle = col; q.lineWidth = 5.4; q.beginPath(); for (let j = 0; j <= 30; j++) q.lineTo(j / 30 * 320, -Math.sin(j / 30 * 3.14) * 120 + i * 5); q.stroke(); }); }, 60 - u * 18, 128, 0.86); const k = v.seg(u, 0.35, 2.7), X = 60 - u * 18 + k * 275, Y = 128 - Math.sin(k * 3.14) * 103 - 10; truck(110 + u * 26, 158 - Math.abs(Math.sin(u * 2.2)) * 16, Math.sin(u * 4.4) * -0.07, 5, K, { mood: 'happy' });
        v.pic('hccl', [-190, -50, 190, 60], q => { const L = []; for (let i = 0; i < 15; i++) L.push([-170 + i * 24, 6 + (i * 7) % 11, 24 + (i * 5) % 14]); P26.heap(q, L, ['#ffffff', '#ffd2c0', '#a874a8'], -24, 60); }, 80 - (u * 70) % 60, 172, 0.72); v.pic('hccl', [-190, -50, 190, 60], null, 300 - (u * 70) % 60, 174, 0.72); v.pic('hccl', [-190, -50, 190, 60], null, 58 - u * 18, 138, 0.24); v.pic('hccl', [-190, -50, 190, 60], null, 336 - u * 18, 138, 0.24); pip(X, Y, Math.cos(k * 3.14) * -0.75, 0.66, { mood: 'joy' }); for (let i = 0; i < 6; i++) { const w = (t * 1.6 + i / 6) % 1; c.fillStyle = `rgba(255,255,255,${1 - w})`; v.circle(X - 14 - w * 44, Y + 8 + Math.sin(i * 5 + t * 6) * 6 + w * 10, 2.4 * (1 - w) + 0.6); c.fill(); }
      } else {
        lane('#2c2438', '#3a6460', '#8a7a88'); const L = [[96, 62, 0.5, 0], [172, 44, 1.15, 4], [248, 58, 1.8, 2]], hop = u < 0.5 ? 0 : u < 1.15 ? 1 : u < 1.8 ? 2 : 3, P = [[30, 128], [96, 62], [172, 44], [248, 58], [300, 96]], a = P[hop], b = P[hop + 1], w = v.seg(u, [0, 0.5, 1.15, 1.8][hop], [0.5, 1.15, 1.8, 2.9][hop]), px = v.lerp(a[0], b[0], w), py = v.lerp(a[1], b[1], w) - Math.sin(w * 3.14) * (hop === 3 ? 6 : 26);
        for (const [x, s, k] of [[60, '#e0453c', 0.5], [236, '#2f9aa6', 0.56]]) v.pic('hcn' + s, [-150, -190, 150, 12], q => P26.tent(q, 0, 0, 250, 160, { n: 13, a: s }), x, road - 4, k); v.game(() => { for (const [x, y, t0, k] of L) if (u > t0) P26.burst(ctx, x, y, (u - t0) * 1.1, 52, k); }); for (const [x, y, t0, k] of L) if (u < t0) { v.pic('hcrk' + k, [-30, -62, 30, 78], q => P26.rocket(q, k), x, y + 12, 0.5); v.glow(x, y + 44, 12, '#ffc070', 0.8); }
        truck(118 + u * 24, road, 0, 5, K, { mood: 'wow' }); v.glow(px, py, 22, '#fff0cc', 0.4); pip(px, py, hop === 3 ? 0.3 : -0.4, 0.66, { mood: 'fierce', pose: 'cheer' }); if (u > 1.2 && u < 2.7) v.label('Kaboom!', 172, 96, 15, '#ffe27a');
      }
    },
  });
  // ----- END 26-3 Human Cannonball Tour preview -----

  // ----- BEGIN 26-4 Stilt Race preview -----
  // Pip and Bo race on tall striped stilts down the midway. Bo leans too far and topples into the sawdust ("Whoa!");
  // Pip keeps a steady lean, hops a popcorn box and wins under the finish banner.
  const pw26sRacer = (v, id, x, y, lean, step, fall) => {
    const c = v.ctx;
    c.save(); c.translate(x, y); c.rotate(fall ? fall * 1.3 : lean);
    const sw = Math.sin(step * Math.PI) * 3;
    for (const k of [-1, 1]) { c.fillStyle = id ? '#5b95ff' : '#ff6b4a'; c.fillRect(k * 3 - 2 + k * sw * 0.3, -46, 4, 46); c.fillStyle = '#fff'; for (let s = -42; s < 0; s += 9) c.fillRect(k * 3 - 2 + k * sw * 0.3, s, 4, 4); }
    v.hero(id, 0, -46, { s: 0.55, mood: fall ? 'dizzy' : 'happy' });
    c.restore();
  };
  definePreview('Stilt Race', {
    blurb: 'Race on wobbly stilts: lean to go faster, but lean too far and you topple!',
    loop: 5.4, still: 1.8,
    draw(v, t) {
      const c = v.ctx, g = c.createLinearGradient(0, 0, 0, 120);
      g.addColorStop(0, '#4a3a90'); g.addColorStop(1, '#ffa080'); c.fillStyle = g; c.fillRect(0, 0, 320, 180);
      pw26Tent(v, 70, 112, 90, 70, '#8a2a3a', '#f0d8d0'); pw26Tent(v, 250, 112, 90, 70, '#5b3a8a', '#e8d8f0');
      c.fillStyle = '#c9a46a'; c.fillRect(0, 112, 320, 68); c.fillStyle = '#d9b47a'; c.fillRect(0, 128, 320, 8); c.fillRect(0, 160, 320, 8);
      // the finish banner
      c.fillStyle = v.c.gold; v.rr(268, 34, 48, 14, 4); c.fill(); v.text('FINISH', 292, 41.5, 9, '#3a2048', 'center');
      c.fillStyle = '#c9b39a'; c.fillRect(268, 34, 3, 140); c.fillRect(313, 34, 3, 140);
      // Pip (back lane) steady and hopping the popcorn, Bo (front lane) leaning too far and toppling
      const px = v.lerp(30, 300, v.seg(t, 0, 4.4)), hop = v.hop(v.seg(px, 140, 180), 14);
      if (px < 150) { c.fillStyle = '#ff5f6d'; c.fillRect(158, 124, 10, 10); v.fillCircle(163, 123, 4, '#fff6c0'); }
      pw26sRacer(v, 0, px, 134 + hop, 0.18 + Math.sin(t * 5) * 0.05, px / 20, 0);
      const bt = v.seg(t, 0, 1.9), bx = v.lerp(40, 190, bt), fall = t > 1.9 ? Math.min(1, (t - 1.9) / 0.3) : 0;
      pw26sRacer(v, 1, bx, 166, 0.2 + bt * 0.6, bx / 20, fall);
      if (t > 1.9 && t < 3) v.label('Whoa!', bx + 20, 100, 14, '#ffffff');
      if (px > 290) { v.label('Pip wins!', 160, 60, 16, v.c.gold); v.confetti(292, 60, v.seg(t, 4.4, 5.4)); }
    },
  });
  // ----- END 26-4 Stilt Race preview -----
}
