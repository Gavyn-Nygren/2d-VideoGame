/* Pip & Bo - Level previews for World 27 Robot Factory (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw27. Each level's preview sits between its own BEGIN/END lines
   (helpers pw27m = mech, pw27r = rumble). */
'use strict';

if (typeof definePreview === 'function') {
  // the factory backdrop every World 27 preview shares
  const pw27Hall = (v, t, scroll = 0) => {
    const c = v.ctx;
    const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#4b5d86'); g.addColorStop(1, '#a8b8d8');
    c.fillStyle = g; c.fillRect(0, 0, 320, 180);
    // tall factory windows far behind, then the girders
    for (let x = -((scroll * 0.12) % 160) + 30; x < 330; x += 160) {
      c.fillStyle = 'rgba(220,232,255,0.28)'; c.fillRect(x, 30, 60, 90);
      c.fillStyle = 'rgba(75,93,134,0.45)'; for (let k = 1; k < 3; k++) c.fillRect(x + k * 20 - 1, 30, 2, 90); for (let k = 1; k < 4; k++) c.fillRect(x, 30 + k * 22.5 - 1, 60, 2);
    }
    c.fillStyle = '#3c4a6e';
    for (let x = -((scroll * 0.3) % 120); x < 330; x += 120) { c.fillStyle = '#3c4a6e'; c.fillRect(x, 0, 8, 180); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x, 0, 2, 180); }
    c.save(); c.globalAlpha = 0.3;
    const gear = (x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#6f86b6'; c.beginPath(); for (let k = 0; k < 20; k++) { const rr = k % 2 ? r * 0.8 : r, a0 = k / 20 * Math.PI * 2; c.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); } c.closePath(); c.fill(); c.restore(); };
    gear(70 - (scroll * 0.4) % 400, 60, 34, t * 0.6); gear(250 - (scroll * 0.4) % 400 + 400 * (scroll > 0 ? 1 : 0), 50, 26, -t * 0.8);
    c.restore();
    c.fillStyle = '#6f86b6'; c.fillRect(0, 12, 320, 6);
    c.fillStyle = Math.sin(t * 5) > 0 ? '#ffb84d' : '#5a4a3a'; v.circle(160, 24, 3.5); c.fill();
  };
  const pw27Stripes = (v, x, y, w, h) => {
    const c = v.ctx; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#ffc53d'; c.fillRect(x, y, w, h); c.fillStyle = '#2a2a3a';
    for (let k = -h; k < w + h; k += 10) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + 5, y + h); c.lineTo(x + k + 5 + h, y); c.lineTo(x + k + h, y); c.closePath(); c.fill(); }
    c.restore();
  };
  const pw27Floor = (v, x, y, w) => {
    const c = v.ctx; c.fillStyle = '#56607e'; c.fillRect(x, y, w, 180 - y); c.fillStyle = '#8a96b4'; c.fillRect(x, y, w, 6);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, y, w, 1.2); c.fillStyle = 'rgba(28,26,54,0.25)'; c.fillRect(x, y + 6, w, 2);
    c.fillStyle = 'rgba(28,26,54,0.3)'; for (let k = x + 6; k < x + w; k += 16) { v.circle(k, y + 3, 1); c.fill(); }
    for (let k = x + 30; k < x + w; k += 40) c.fillRect(k, y + 10, 1.5, 180 - y - 10);
  };
  const pw27Crate = (v, x, y, s, kind) => {
    const c = v.ctx, pal = kind === 'wood' ? ['#d39a5c', '#8e5a2e'] : kind === 'gold' ? ['#ffd36b', '#b9850f'] : ['#9aa8c8', '#5d6a8e'];
    c.fillStyle = pal[0]; c.strokeStyle = pal[1]; c.lineWidth = 1.6; v.rr(x, y, s, s, 2); c.fill();
    c.fillStyle = 'rgba(28,26,54,0.16)'; c.fillRect(x + 1, y + s - 4, s - 2, 3); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x + 2, y + 2, s - 4, 1.5);
    c.stroke();
    if (kind === 'wood') { c.beginPath(); c.moveTo(x + 3, y + 3); c.lineTo(x + s - 3, y + s - 3); c.moveTo(x + s - 3, y + 3); c.lineTo(x + 3, y + s - 3); c.stroke(); }
    else { c.fillStyle = pal[1]; c.fillRect(x + 3, y + 3, s - 6, 2); }
  };
  // ----- BEGIN 27-1 Mech Suit Duo preview -----
  // Two pictures. The yard at sunrise: the giant suit strides up to a blast door, Pip kicks the orange ring, Bo punches the
  // blue one, and it bursts. Then BRUTE in the reactor hall: duck under its hook, and one on the ring that lights up.
  // The suit is built from the level's own painters: feet at x, y; K = its size; foe = BRUTE, looking left.
  const pw27mSuit = (v, x, y, K, o) => {
    const c = v.ctx, f = o.foe ? 1 : 0, M = MODES.mechduo, P = (k, box, fn, X, Y, rot = 0, s = 1) => v.pic('mk' + k + f, box, q => fn(q, f), X * K, Y * K, K * s, { rot }), duck = o.duck || 0, hy = -(120 - 82 * duck) + (o.bob || 0), lean = o.lean || 0, w = o.walk || 0;
    c.save(); c.translate(x, y); if (f) c.scale(-1, 1); const arm = (sx, sy, hx, hy2, near) => { const an = o.fistA !== undefined && near ? o.fistA : Math.atan2(hy2 - sy, hx - sx), wx = hx - Math.cos(an) * 34, wy = hy2 - Math.sin(an) * 34, [ex, ey] = M.joint(sx, sy, wx, wy, 58, 74, 1), a2 = Math.atan2(wy - ey, wx - ex); c.lineCap = 'round'; for (const [q, col] of [[27, '#141828'], [21, f ? '#241c26' : '#2c3040']]) { c.strokeStyle = col; c.lineWidth = q * K; c.beginPath(); c.moveTo(sx * K, sy * K); c.lineTo(ex * K, ey * K); c.stroke(); } P('fore', [-16, -44, 94, 32], (q, d) => P27.mkFore(q, 78, d), wx - Math.cos(a2) * 72, wy - Math.sin(a2) * 72, a2); P('elb', [-20, -20, 20, 20], (q, d) => P27.mkBall(q, 15, d ? '#6a6470' : '#c8d0dc'), ex, ey); P('fist', [-42, -42, 58, 42], (q, d) => P27.mkFist(q, d), hx, hy2, an, near && o.big || 1.08); if (f) P('spk', [-55, -62, 55, 38], q => P27.mkSpikes(q), sx, sy); else P('sho', [-32, -32, 32, 32], q => P27.mkBall(q, 27, '#4486e8'), sx, sy); };
    const leg = (hx, fx, fy, r) => { const ax = fx + Math.sin(r) * 34, ay = fy - Math.cos(r) * 34, h0 = hy + 8, [k0, k1] = M.joint(hx, h0, ax, ay, 51, 53, -1), low = Math.max(0, k1 + 26), kx = k0 + low * 0.7, ky = k1 - low; P('thi', [-30, -16, 30, 74], (q, d) => P27.mkThigh(q, 56, d), hx, h0, Math.atan2(ky - h0, kx - hx) - 1.571, 0.94); P('shi', [-40, -16, 40, 74], (q, d) => P27.mkShin(q, 58, d), kx, ky, Math.atan2(ay - ky, ax - kx) - 1.571, 0.94); P('kne', [-22, -22, 22, 22], (q, d) => P27.mkBall(q, 17, d ? '#6a6470' : '#c8d0dc'), kx, ky); P('boo', [-48, -54, 76, 12], (q, d) => P27.mkBoot(q, d), fx, fy, r); };
    const s0 = Math.sin(w), s1 = Math.sin(w + 3.1416), up = q => -Math.max(0, Math.cos(q)) * 30 * (w ? 1 : 0), H1 = o.hand || [-100 - s0 * 16, hy + 2], H0 = o.hand0 || [104 + s0 * 14, hy - 44]; arm(44 + lean * 90, hy - 98, H0[0], H0[1], false);
    c.save(); c.translate(0, hy * K); c.rotate(lean); P('pack', [-124, -226, -20, 0], (q, d) => P27.mkPack(q, d), 0, 0); c.restore(); if (!f) { c.fillStyle = '#ffb43c'; c.beginPath(); c.moveTo(-64 * K, (hy - 206) * K); c.quadraticCurveTo(-90 * K, (hy - 206 + Math.sin(v.t * 9) * 8) * K, -118 * K, (hy - 196) * K); c.lineTo(-64 * K, (hy - 180) * K); c.fill(); }
    leg(20, 28 + s1 * 44, up(w + 3.1416), 0); if (o.kick) leg(-14, v.lerp(-28, 122, o.kick), -44 * o.kick, -0.5 * o.kick); else leg(-14, -28 + s0 * 44, up(w), 0);
    c.save(); c.translate(0, hy * K); c.rotate(lean); P('hips', [-60, -22, 64, 38], (q, d) => P27.mkHips(q, d), 0, 0); if (f) { P('pil', [-25, -58, 25, 12], q => P27.mkPilot(q), 2, -128); P('hor', [-80, -206, 90, -116], q => P27.mkHorns(q, 0), 0, 0); P('tor', [-92, -142, 108, 18], q => P27.mkTorso(q, 1), 0, 0); c.fillStyle = o.dizzy ? '#ffb84a' : '#b8ff4a'; c.beginPath(); for (const [X, Y] of o.dizzy ? [[18, -94], [80, -86], [80, -83], [18, -90]] : [[14, -104], [82, -88], [84, -81], [24, -84]]) c.lineTo(X * K, Y * K); c.fill(); } else {
      v.fillCircle(2 * K, -30 * K, 31 * K, '#4a3024'); c.save(); v.circle(2 * K, -30 * K, 30 * K); c.clip(); v.hero(0, 0, -6 * K, { s: 1.42 * K, face: 1, mood: o.mood || 'joy' }); c.restore(); P('tor', [-92, -132, 92, 18], q => P27.mkTorso(q, 0), 0, 0); P('gl0', [-32, -32, 32, 32], q => P27.mkGlass(q, 0), 2, -30); for (const [X, r] of [[30, 11.5], [62, 9]]) { v.fillCircle(X * K, -86 * K, r * K, '#fff6cc'); v.fillCircle((X + 3) * K, -86 * K, r * 0.5 * K, '#e07a1c'); v.fillCircle((X + 3) * K, -86 * K, r * 0.28 * K, '#2c2430'); }
      v.hero(1, 6 * K, -114 * K, { s: 1.62 * K, face: 1, mood: o.mood || 'joy' }); P('col', [-58, -12, 58, 14], q => P27.mkCollar(q), 4, -120); P('gl1', [-50, -72, 50, 4], q => P27.mkGlass(q, 1), 4, -124); } c.restore(); arm((f ? -44 : -30) + lean * 90, hy - (f ? 108 : 96), H1[0], H1[1], true); c.restore();
  };
  definePreview('Mech Suit Duo', {
    blurb: 'One giant robot, two pilots! Pip is the legs, Bo is the arms. Kick, punch, climb and catch BRUTE.',
    loop: 8.4, still: 6.72,
    draw(v, t) {
      const c = v.ctx, e = v.ease, two = t > 4.2, u = two ? t - 4.2 : t, K = 0.4, gy = 150; v.t = t;
      const floor = (look, X) => { for (let i = Math.floor(X / 72) - 1; i * 72 - X < 330; i++) v.pic('mkfl' + look + ((i % 3) + 3) % 3, [0, -22, 240, 130], q => P27.mkFloor(q, look, ((i % 3) + 3) % 3), i * 72 - X, gy, 0.3); };
      if (!two) {
        const go = e.inOut(v.seg(u, 0, 1.35)) * 116 + v.seg(u, 2.75, 4.2) * 120, walk = u < 1.35 || u > 2.75 ? go * 0.095 : 0, X = go; v.scene('mkyard', 700 + X * 1.6, { y: 0 }); floor('yard', X); const dx = 330 - X, k1 = 1.75, k2 = 2.3, burst = u > k2 + 0.1; if (dx > -40 && !burst) v.pic('mkdoor', [-65, -470, 65, 6], q => P27.mkDoor(q, 46, 420), dx, gy, K);
        const ring = (k, y, done) => { if (burst || dx < -40) return; v.pic('mktg' + k + (done ? 'd' : ''), [-37, -37, 37, 37], q => P27.mkTarget(q, k, done), dx - 27 * K, gy - y * K, K); if (!done) { const r = (t * 1.3 + k * 0.4) % 1; c.strokeStyle = k ? '#8ac0ff' : '#ffb06a'; c.globalAlpha = 1 - r; c.lineWidth = 1.8; v.circle(dx - 27 * K, gy - y * K, 13 + r * 9); c.stroke(); c.globalAlpha = 1; } }; ring(0, 56, u > k1); ring(1, 192, u > k2);
        for (let i = 0; i < 6; i++) { const bx = 380 + i * 24 - X; if (bx > 128) v.pic('mkbolt', [-20, -20, 20, 20], q => P27.mkBolt(q, 14), bx, gy - 60 - Math.sin(i * 0.63) * 16, 0.42 * (0.8 + 0.2 * Math.cos(t * 4 + i)), { rot: t + i }); }
        const kick = Math.max(0, 1 - Math.abs(u - k1) / 0.24), pu = Math.max(0, 1 - Math.abs(u - k2) / 0.2); pw27mSuit(v, 150, gy, K, { walk, kick: kick > 0 ? e.out(kick) : 0, lean: u < 1.35 || u > 2.75 ? 0.08 : pu * 0.1, hand: pu > 0 ? [v.lerp(-60, 142, e.out(pu)), v.lerp(-130, -196, pu)] : undefined, big: 1.08 + pu * 0.2, bob: Math.abs(Math.sin(walk)) * 5, mood: u > 1.5 && u < 2.5 ? 'grit' : 'joy' });
        if (u > k1 && u < k1 + 0.5) v.sparkle(dx - 14, gy - 22, v.seg(u, k1, k1 + 0.4)); if (burst) { const k = v.seg(u, k2 + 0.1, k2 + 1.15); if (k < 1) for (let i = 0; i < 22; i++) { const a = -0.9 + (i * 0.618 % 1) * 1.7, s = 60 + (i * 37) % 90, px = dx + Math.cos(a) * s * k * 1.5, py = gy - 10 - (i * 29) % 150 + Math.sin(a) * s * k + k * k * 130; c.save(); c.translate(px, py); c.rotate(i + k * 9); c.fillStyle = ['#8ea2b4', '#5f7488', '#c8d2dc'][i % 3]; c.fillRect(-5, -3, 10 - (i % 3) * 2, 6); c.restore(); } if (k < 1) { v.puff(dx, gy - 40, k); v.label('SMASH!', dx + 6, 62 - k * 12, 24, v.c.gold); } }
      } else {
        // the reactor hall: duck, then one on the ring
        v.scene('mkreactor', 2060, { y: 0 }); floor('reactor', 20); const hook = v.seg(u, 0.9, 1.12), wind = e.inOut(v.seg(u, 0.25, 0.85)) * (1 - hook), back = v.seg(u, 1.3, 1.6), hit = 2.35, pu = Math.max(0, 1 - Math.abs(u - hit) / 0.22), duck = e.out(v.seg(u, 0.62, 0.86)) * (1 - e.inOut(v.seg(u, 1.35, 1.65))), kb = e.out(v.seg(u, hit, hit + 0.4)), bx = 214 + kb * 26, open = u > 1.6 && u < hit;
        pw27mSuit(v, bx, gy, K * 1.08, { foe: true, lean: open ? -0.08 + Math.sin(t * 6) * 0.05 : hook > 0 && back < 1 ? 0.16 : -kb * 0.22 * (1 - v.seg(u, 3, 3.6)), dizzy: u > 1.6, hand: wind > 0 ? [v.lerp(46, -92, wind), v.lerp(-146, -284, wind)] : hook > 0 && back < 1 ? [v.lerp(v.lerp(-92, 176, hook), 40, back), v.lerp(-196, -96, back)] : [38, -88], hand0: u > 1.6 ? [70, -92] : [84, -168], big: 1.08 + wind * 0.3 });
        if (hook > 0 && u < 1.35) { c.strokeStyle = 'rgba(255,226,200,0.7)'; c.lineWidth = 9 * (1 - v.seg(u, 0.95, 1.35)); c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + 10, gy - 112); c.quadraticCurveTo(bx - 40, gy - 108, v.lerp(bx, bx - 78, hook), gy - 84); c.stroke(); }
        const rx = bx - 30, ry = gy - 84; if (open) { v.pic('mktg1', [-37, -37, 37, 37], q => P27.mkTarget(q, 1, false), rx, ry, K * 1.25); const r = (t * 2) % 1; c.strokeStyle = '#8ac0ff'; c.globalAlpha = 1 - r; c.lineWidth = 2; v.circle(rx, ry, 15 + r * 10); c.stroke(); c.globalAlpha = 1; }
        const mx = 104 + e.inOut(v.seg(u, 1.65, 2.2)) * 16; pw27mSuit(v, mx, gy, K, { duck, walk: u > 1.65 && u < 2.2 ? (u - 1.65) * 11 : 0, lean: pu * 0.14, hand: pu > 0 ? [v.lerp(-60, 168, e.out(pu)), v.lerp(-130, -206, pu)] : undefined, big: 1.08 + pu * 0.3, mood: u > hit ? 'joy' : 'grit' });
        if (u > 1.05 && u < 1.75) v.label('Duck!', mx, 52, 18, '#a8f0a0'); if (u > hit && u < hit + 1.2) { const k = v.seg(u, hit, hit + 0.5); v.sparkle(rx, ry, k); v.glow(rx, ry, 30 * (1 - k), '#fff2c0', 1); v.label('POW!', rx + 4, 46 - e.out(k) * 8, 30, v.c.gold); for (let i = 0; i < 9; i++) { const k2 = v.seg(u, hit, hit + 0.9), a = -0.6 + i * 0.35; if (k2 < 1) { c.save(); c.translate(rx + Math.cos(a) * 80 * k2, ry + Math.sin(a) * 60 * k2 + k2 * k2 * 80); c.rotate(i + k2 * 8); c.fillStyle = i % 2 ? '#a82c30' : '#5a4650'; c.fillRect(-4, -3, 8, 6); c.restore(); } } }
      }
    },
  });
  // ----- END 27-1 Mech Suit Duo preview -----
  //
  //
  //
  // ----- BEGIN 27-2 Runaway Assembly Line preview -----
  // The press hall: the line falls apart behind them. Pip smacks the button, the press above lifts for Bo, and both dash on
  // with No. 27 between them. Then the finished robot lifts them out through the roof.
  definePreview('Runaway Assembly Line', {
    blurb: 'Two lines, one way out! Hit the buttons for each other and build No. 27 on the run.',
    loop: 7, still: 1.75,
    draw(v, t) {
      const c = v.ctx, e = v.ease, two = t > 4.2, u = two ? t - 4.2 : t, K = 0.52;
      if (!two) {
        const hit = 1.35, X = u * 62, top = 66, low = 136, S = x => x - X, open = e.out(v.seg(u, hit + 0.15, hit + 0.45));
        v.scene('w27press', X * 1.6, { y: 0 }); const edge = 34 + X * 0.98, belt = (x0, x1, y) => { for (let k = Math.floor(x0 / 31.2); k * 31.2 < x1 - 1; k++) { const x = k * 31.2; if (S(x) > 330 || S(x) < -40) continue; const f = Math.max(0, (edge - x) / 62); c.save(); c.translate(S(x) + 15.6, y + 6 + f * f * 200); c.rotate(f * (k % 2 ? 1.4 : -1.1)); v.pic('belt' + ((k % 4) + 4) % 4, [-1, -3, 61, 29], q => P27.beltTile(q, 'press', ((k % 4) + 4) % 4), -15.6, -6, K); c.restore(); } for (const [x, d] of [[x0, -1], [x1, 1]]) if (x > edge + 8 && S(x) > -30 && S(x) < 350) v.pic('lip' + d, [-35, -5, 35, 29], q => P27.lip(q, 'press', d), S(x), y, K); };
        // the big toothed rollers below, the posts and the hangers
        for (let k = 0; k < 11; k++) v.pic('mill', [-66, -66, 66, 66], q => { P27.cog(q, 62, 12, '#5a6a8a', { solid: true, spokes: 6 }); }, S(k * 54), 184 + (k % 2) * 4, K, { rot: (k % 2 ? -1 : 1) * t * 1.5 + k }); for (let k = 0; k < 6; k++) { const x = 40 + k * 110; if (x > edge + 10) { v.pic('leg', [-30, -4, 30, 150], q => P27.leg(q, 'press', 140), S(x), low, K); v.pic('hang', [-22, -150, 22, 28], q => P27.hanger(q, 'press', 150), S(x + 40), top, K); } }
        // the cable, and the press it works
        const bx = S(196), px = S(262); c.lineCap = 'round'; for (const [w, col] of [[3.4, 'rgba(12,16,34,0.7)'], [1.6, u > hit ? '#7ae06a' : '#ff8a4c']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(bx, low - 6); c.quadraticCurveTo(bx + 34, 96, px, top - 70); c.stroke(); } if (u > hit && u < hit + 0.3) { const k = v.seg(u, hit, hit + 0.25), n = 1 - k; v.glow(n * n * bx + 2 * n * k * (bx + 34) + k * k * px, n * n * (low - 6) + 2 * n * k * 96 + k * k * (top - 70), 12, '#d8ffb0', 1); }
        const bang = open > 0 ? 0 : Math.max(0, Math.sin(u * 7)), gap = 6 + open * 52 + bang * 26; c.fillStyle = '#26324a'; c.fillRect(px - 6, 0, 12, top - gap - 20); c.fillStyle = '#9ab0c8'; c.fillRect(px - 4, 0, 2.4, top - gap - 20); v.pic('press', [-70, -50, 70, 6], q => P27.pressHead(q, 116, true), px, top - gap, K);
        belt(-60, 150, low); belt(178, 700, low); belt(-60, 700, top);
        // No. 27 on its cart, with a worried face, and a happy one once the way is open
        const rx = S(146 + u * 66), ry = low - 4, glad = u > hit; v.pic('cart', [-60, -36, 60, 6], q => { P27.sheet(q, -56, -30, 112, 16, '#5d6a84', 5); P27.stripes(q, -53, -27, 106, 8, 9); for (const d of [-36, 36]) P27.tyre(q, d, -7, 10.5); }, rx, ry, K * 0.8); v.pic('head', [-70, -100, 70, 10], q => P27.robotHead(q, 0), rx, ry - 13, K * 0.8, { rot: Math.sin(t * 9) * 0.03 }); for (const d of [-1, 1]) { const x = rx + d * 7.4 + 2, y = ry - 31.4; if (glad) { c.strokeStyle = '#8af4ff'; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y + 2, 3.4, 3.6, 5.8); c.stroke(); } else { v.fillCircle(x, y, 4, '#8af4ff'); v.fillCircle(x + 1, y + 0.6, 1.9, '#0c2438'); } }
        // the button, the gears on the way, and the two of them
        v.pic('post', [-20, -28, 20, 6], q => P27.post27(q, 0), bx, low, K); v.pic(u > hit ? 'btn1' : 'btn0', [-20, -44, 20, 6], q => P27.mushroom(q, u > hit), bx, low, K); if (u < hit) v.arrow(bx, low - 40, bx, low - 29, '#ff8a4c');
        const hx = 96 + u * 66, jump = v.hop(v.seg(u, 0.72, 1.22), 24); for (let k = 0; k < 5; k++) { const gx = 236 + k * 22; if (gx > hx + 6) v.pic('gear', [-13, -13, 13, 13], q => MODES.runbelt.icon(q), S(gx), low - 14, 0.42, { rot: t + k }); if (300 + k * 20 > 150 + u * 66) v.pic('gear', [-13, -13, 13, 13], q => MODES.runbelt.icon(q), S(300 + k * 20), top - 14, 0.42, { rot: t + k }); }
        v.hero(1, S(138 + u * 66 - 46 * e.inOut(v.seg(u, 0.3, 1.2)) + 46 * e.inOut(v.seg(u, 1.6, 2.4))), top, { s: 0.86, face: 1, vx: 262, mood: u > hit ? 'joy' : 'wow' }); v.hero(0, S(hx), low + jump, { s: 0.86, face: 1, vx: 262, mood: u > hit - 0.2 && u < hit + 0.3 ? 'grit' : 'joy' });
        if (u > hit - 0.06 && u < hit + 0.4) { v.sparkle(bx, low - 16, v.seg(u, hit - 0.06, hit + 0.4)); v.label('BONK!', bx + 4, low - 44 - e.out(v.seg(u, hit, hit + 0.3)) * 6, 17, v.c.gold); }
        for (let i = 0; i < 6; i++) { const k = (t * 0.9 + i / 6) % 1; v.puff(S(edge) - 6 - i * 5, 150 - i * 16, k); }
      } else {
        // the flight home
        const lift = e.in(v.seg(u, 0.35, 1.5)), sky = v.seg(u, 0.9, 1.5); v.scene('w27dock', 300, { y: 0 }); if (sky > 0) { c.save(); c.globalAlpha = sky; v.scene('w27high', 200, { y: 0 }); c.restore(); }
        const y = v.lerp(150, 112, lift) + Math.sin(t * 3) * 1.6, x = 160 + Math.sin(t * 1.4) * 5, k0 = 0.46; if (u < 1.3) { const d = lift * 190; v.pic('dockfloor', [-330, -4, 330, 66], q => { for (let i = -5; i < 6; i++) { q.save(); q.translate(i * 60, 0); MODES.runbelt.floorTile(q, 'station', (i + 8) % 4); q.restore(); } }, 160, 152 + d, 0.52); for (let i = 0; i < 12; i++) { const k = v.seg(u, 0.2, 1.1) * (0.6 + (i % 4) * 0.13), dd = i % 2 ? 1 : -1; if (k > 0) { c.globalAlpha = (1 - k) * 0.9; v.fillCircle(160 + dd * (14 + k * (60 + i * 9)), 148 + d - Math.sin(k * 3) * 14, 9 + k * 16, i % 3 ? '#ffe2d2' : '#f2b8a8'); c.globalAlpha = 1; } } }
        c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.4) * 0.06); if (u > 0.2) for (const d of [-1, 1]) for (const [w, h, col] of [[10, 62, 'rgba(255,110,50,0.8)'], [7, 46, 'rgba(255,190,80,0.95)'], [3.4, 28, '#fffbe0']]) { const h1 = h * (0.85 + 0.2 * Math.sin(t * 40 + w)); c.fillStyle = col; c.beginPath(); c.moveTo(d * 17 - w * 0.5, -22); c.quadraticCurveTo(d * 17 - w, h1 * 0.3 - 22, d * 17, h1 - 22); c.quadraticCurveTo(d * 17 + w, h1 * 0.3 - 22, d * 17 + w * 0.5, -22); c.fill(); }
        v.pic('rocket', [-95, -72, 95, 88], q => P27.rocket(q, 1), 0, -66, k0); for (const d of [-1, 1]) { const up = e.out(v.seg(u, 0, 0.5)), hx = d * 52, hy = v.lerp(-8, -54, up); c.lineCap = 'round'; for (const [w, col] of [[7, '#1d5a70'], [5, '#3cc0d8']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(d * 27, -60); c.lineTo(d * 45, (hy - 50) / 2 + 2); c.lineTo(hx, hy + 8); c.stroke(); } for (const [w, col] of [[8, '#1d5a70'], [6, '#3cc0d8']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(d * 10, -30); c.lineTo(d * 9, -12); c.stroke(); } v.pic('boot' + d, [-30, -38, 40, 8], q => P27.robotBoot(q, 1), d * 9, 0, k0 * 0.9); v.pic('palm', [-55, -16, 55, 34], q => P27.robotPalm(q, 92, 1), hx, hy, k0); v.hero(d > 0 ? 1 : 0, hx, hy, { s: 0.72, face: -d, mood: 'joy' }); }
        v.pic('body1', [-70, -12, 70, 98], q => P27.robotBody(q, 1), 0, -68, k0); v.pic('head1', [-70, -100, 70, 10], q => P27.robotHead(q, 1), 0, -65, k0); for (const d of [-1, 1]) { c.strokeStyle = '#8af4ff'; c.lineWidth = 2.4; c.beginPath(); c.arc(d * 8, -83, 3.8, 3.6, 5.8); c.stroke(); } c.restore(); if (u > 0.35 && u < 1.5) v.label('LIFT-OFF!', 160, 26, 22, v.c.gold); if (u > 1.4) v.confetti(160, 60, (u - 1.4) / 1.4);
      }
    },
  });
  // ----- END 27-2 Runaway Assembly Line preview -----
  //
  //
  //
  // ----- BEGIN 27-3 Magnet Crane Crew preview -----
  // A stormy scrapyard: Pip drives the crane, Bo rides the magnet with a wrecking ball on it and smashes a wall of cars.
  // Then the crusher comes: it opens its jaws, a gas drum swings in, and boom.
  definePreview('Magnet Crane Crew', {
    blurb: 'One drives the crane, one rides the magnet. Swing it, smash it, and feed the crusher.',
    loop: 7, still: 1.62,
    draw(v, t) {
      const c = v.ctx, e = v.ease, two = t > 3.1, u = two ? t - 3.1 : t, cam = two ? 0 : e.inOut(v.seg(t, 0.3, 1.5)) * 26;
      v.pic('yard', [0, 0, 1080, 540], q => { SCENES.w27yard.sky(q, 1080, 540, Brush.rng(5)); for (const [x, w, h, n] of [[-40, 480, 150, 3], [360, 520, 190, 8], [800, 420, 140, 12]]) P27.heap(q, x, 470, w, h, n, { d: '#1b2342', m: '#2b3558', l: '#4a5a86', pop: ['#7a4a4a', '#4a7a80', '#8a7446'] }); const g = q.createLinearGradient(0, 260, 0, 480); g.addColorStop(0, 'rgba(40,60,110,0)'); g.addColorStop(1, 'rgba(24,34,72,0.55)'); q.fillStyle = g; q.fillRect(0, 260, 1080, 220); for (const x of [300, 860]) { q.save(); q.translate(x, 470); P27.mast(q, 190); q.restore(); } q.fillStyle = '#20263c'; q.fillRect(0, 462, 1080, 78); q.fillStyle = '#6d7896'; q.fillRect(0, 460, 1080, 7); }, -cam, 0, 1 / 3);
      for (const x of [100, 286.7]) v.glow(x - cam, 90, 46, '#ffe9b8', 0.4);
      v.pic('rail', [0, 0, 1000, 60], q => P27.rail(q, 1000), -6, 6, 1 / 3);
      const boomAt = (x, y, k) => { if (k <= 0 || k >= 1) return; v.glow(x, y, 30 + 60 * k, '#ffb347', 0.8 * (1 - k)); for (let i = 0; i < 11; i++) { const h = i * 0.571 + 0.3, r = (18 + (i * 29) % 34) * e.out(k); c.fillStyle = ['#ffd86e', '#ff8a3c', '#c4cee6'][i % 3]; c.save(); c.globalAlpha = 1 - k; c.translate(x + Math.cos(h) * r * 1.3, y + Math.sin(h) * r + 26 * k * k); c.rotate(k * 7 + i); c.fillRect(-3, -2, 6, 4); c.restore(); } };
      const chain = (x0, y0, x1, y1) => { c.strokeStyle = '#12162a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#c4cee6'; c.lineWidth = 1.3; c.setLineDash([3, 2]); c.stroke(); c.setLineDash([]); };
      const cab = (x, m) => { c.fillStyle = '#161a2c'; v.rr(x - 13, 18, 26, 21, 4); c.fill(); v.hero(0, x, 37, { s: 0.62, face: 1, mood: m }); c.strokeStyle = '#e0a62c'; c.lineWidth = 3; v.rr(x - 13, 18, 26, 21, 4); c.stroke(); c.fillStyle = '#e0a62c'; c.fillRect(x - 13, 33, 26, 6); };
      const magnet = (x, y, a, load) => { c.save(); c.translate(x, y); c.rotate(a); if (load === 'ball') v.pic('ball', [-6, -6, 98, 104], q => P27.ball(q, 43), -14, 7, 1 / 3); if (load === 'gas') v.pic('gas', [-4, -4, 54, 66], q => P27.gas(q, 46, 58), -9, 7, 0.4); c.fillStyle = '#12162a'; v.rr(-18, 0, 36, 9, 3); c.fill(); c.fillStyle = '#f2b52c'; v.rr(-17, 0.6, 34, 4.4, 2); c.fill(); c.fillStyle = '#1b1c26'; for (let i = -14; i < 16; i += 8) { c.beginPath(); c.moveTo(i, 5); c.lineTo(i + 3.6, 5); c.lineTo(i + 6, 0.8); c.lineTo(i + 2.4, 0.8); c.fill(); } c.fillStyle = '#d8393c'; c.fillRect(-15, 5, 9, 4); c.fillRect(6, 5, 9, 4); c.fillStyle = '#e6ecfa'; c.fillRect(-6, 5, 12, 4); v.hero(1, 0, 0, { s: 0.8, face: 1, mood: load === 'ball' ? 'grit' : 'joy' }); c.restore(); };
      if (!two) {
        // the swing, and the wall of cars
        const hit = 1.55, a = t < 0.7 ? 0.5 * e.inOut(v.seg(t, 0, 0.7)) : t < hit ? v.lerp(0.5, -0.62, e.in(v.seg(t, 0.7, hit))) : -0.62 * Math.cos((t - hit) * 2.4) * Math.exp(-(t - hit) * 0.7), cx = v.lerp(96, 152, e.inOut(v.seg(t, 0.5, 1.4))), x = cx - Math.sin(a) * 78, y = 30 + Math.cos(a) * 66, cols = ['#d8583c', '#3f8fb0', '#e0a62c', '#6fa04c', '#b85a8a'];
        for (let i = 0; i < 5; i++) { const k = Math.max(0, t - hit - 0.02 * (4 - i)), h = 26, bx = 232 + (i % 2) * 3, by = 128 - i * 23, dx = k * (60 + i * 26), dy = -k * (50 + (i * 37) % 60) + 190 * k * k, gy = Math.min(by + dy, 132); c.save(); c.translate(bx + dx + 20, gy + 12); c.rotate(k * (i % 2 ? 2.6 : 3.4) * (by + dy < 132 ? 1 : 0.8)); v.pic('car' + i, [-4, -4, 140, 74], q => P27.car(q, 132, 66, cols[i], i % 3, i + 2), -22, -11, 1 / 3); c.restore(); }
        chain(cx, 38, x, y); cab(cx, 'grit'); magnet(x, y, a, 'ball');
        if (t > hit) boomAt(226, 92, v.seg(t, hit, hit + 0.6)); if (t > hit && t < hit + 0.95) { v.label('CRASH!', 236, 58 - e.out(v.seg(t, hit, hit + 0.3)) * 8, 22, v.c.gold); }
      } else {
        // the crusher rolls in, opens wide, and gets a gas drum
        const X = v.lerp(-60, 118, e.out(v.seg(u, 0, 1.2))) + (u < 1.2 ? Math.sin(t * 40) * 0.8 : 0), fed = 2.05, op = u < fed ? 0.35 + 0.5 * e.inOut(v.seg(u, 0.7, 1.4)) : u < fed + 0.18 ? 0 : 0.5 + 0.2 * Math.sin(t * 30), boom = u > fed + 0.5;
        const cx = v.lerp(262, 206, e.inOut(v.seg(u, 0.9, 1.8))), a = u < 1.8 ? 0.16 * Math.sin(u * 3) : v.lerp(0.1, -0.25, e.inOut(v.seg(u, 1.8, 2.3))), x = cx - Math.sin(-a) * -64, y = 92;
        c.save(); c.translate(X, 152);
        v.pic('hull', [-420, -400, 420, 410], q => { q.fillStyle = '#12141f'; rrOn(q, -420, -70, 400, 74, 34); q.fill(); for (let i = 0; i < 5; i++) { q.fillStyle = '#565f7c'; circleOn(q, -380 + i * 80, -32, 27); q.fill(); q.fillStyle = '#262b40'; circleOn(q, -380 + i * 80, -32, 16); q.fill(); } q.fillStyle = '#1a0c14'; q.fillRect(-190, -300, 180, 250); const g = q.createRadialGradient(-120, -170, 8, -120, -170, 140); g.addColorStop(0, '#ffd07a'); g.addColorStop(0.45, '#e2542a'); g.addColorStop(1, 'rgba(60,10,20,0)'); q.fillStyle = g; q.fillRect(-190, -300, 180, 250); P27.sheet(q, -420, -360, 240, 296, '#c04a32', 8); P27.rivets(q, -404, -340, -200, -340, 10); P27.rivets(q, -404, -84, -200, -84, 10); P27.stripes(q, -420, -112, 240, 18, 15); q.font = "44px 'Lilita One', sans-serif"; q.textAlign = 'center'; q.fillStyle = '#ffe2a8'; q.fillText('MUNCHER', -300, -210); }, 0, 0, 1 / 3);
        const teeth = (q, y0, s) => { for (let i = 0; i < 6; i++) { q.fillStyle = '#dfe6f6'; q.beginPath(); q.moveTo(36 + i * 27, y0); q.lineTo(49 + i * 27, y0 + s * 44); q.lineTo(62 + i * 27, y0); q.fill(); } };
        c.save(); c.translate(-60, -26); c.rotate(op * 0.2); v.pic('low', [-10, -60, 220, 90], q => { teeth(q, -10, -1); P27.sheet(q, -6, -14, 210, 42, '#b0452f', 8); P27.stripes(q, 40, 10, 160, 12, 11); }, 0, 0, 1 / 3); c.restore();
        c.save(); c.translate(-62, -96); c.rotate(0.05 - op * 0.55); v.pic('up', [-14, -100, 230, 180], q => { teeth(q, 30, 1); P27.sheet(q, -8, -52, 212, 84, '#d85a38', 16); P27.stripes(q, 4, 14, 192, 14, 12); }, 0, 0, 1 / 3); for (const [ex, r] of [[34, 8], [56, 9.5]]) { v.fillCircle(ex, -19, r + 2, '#12141f'); v.fillCircle(ex, -19, r, '#fff2b8'); if (u > fed) { c.strokeStyle = '#1a0a14'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(ex - 4, -23); c.lineTo(ex + 4, -15); c.moveTo(ex + 4, -23); c.lineTo(ex - 4, -15); c.stroke(); } else { v.fillCircle(ex + r * 0.4, -18, r * 0.46, '#e23a24'); v.fillCircle(ex + r * 0.5, -18, r * 0.2, '#1a0a14'); } } c.restore(); c.restore();
        v.glow(X - 30, 98, 56, '#ff8a3c', 0.35 + (boom ? 0.5 * (1 - v.seg(u, fed + 0.5, fed + 1.2)) : 0));
        const go = u > 1.75; chain(cx, 38, x, y); cab(cx, go ? 'joy' : 'grit'); if (go && u < fed) { const k = v.seg(u, 1.75, fed); v.pic('gas', [-4, -4, 54, 66], q => P27.gas(q, 46, 58), v.lerp(x - 9, X - 40, k), 99 + k * k * 10, 0.4); } magnet(x, y, a, go ? null : 'gas');
        if (u > 0.5 && u < 1.5) v.bubble('Lunch!', x + 12, y - 30); if (u > fed && !boom) v.label('Gulp!', X + 6, 34, 15, '#ffe7a8'); if (boom) { boomAt(X - 30, 84, v.seg(u, fed + 0.5, fed + 1.2)); v.label('BOOM!', X + 4, 40 - e.out(v.seg(u, fed + 0.5, fed + 0.8)) * 6, 24, '#ffb347'); }
      }
      // rain, and now and then a flash
      c.strokeStyle = 'rgba(190,210,255,0.3)'; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 40; i++) { const rx = (i * 83 + t * 60) % 330, ry = (i * 47 + t * 330) % 190 - 8; c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 9); } c.stroke();
      const fl = Math.max(0, 1 - Math.abs(t - 3.12) * 5); if (fl > 0) { c.fillStyle = `rgba(226,236,255,${fl * 0.7})`; c.fillRect(0, 0, 320, 180); }
    },
  });
  // ----- END 27-3 Magnet Crane Crew preview -----
  //
  //
  //
  // ----- BEGIN 27-4 Robot Rumble preview -----
  // Parts ride the belt, Pip and Bo snap them onto their robots, then the two robots face off on the platform over the
  // foam: Pip's robot charges (gold glow), lunges, KA-POW, Bo's robot tumbles into the pink foam.
  const pw27rBot = (v, x, feet, id, face, o = {}) => {
    const c = v.ctx, col = id ? '#4fa8ff' : '#ff6b5a';
    c.fillStyle = '#2a2f4f'; v.rr(x - 15, feet - 10, 30, 10, 5); c.fill();
    c.fillStyle = '#9aa8c8'; c.strokeStyle = '#2a2f4f'; c.lineWidth = 1.6; v.rr(x - 14, feet - 34, 28, 24, 5); c.fill(); c.stroke();
    c.fillStyle = col; c.fillRect(x - 12, feet - 16, 24, 3);
    v.hero(id, x, feet - 16, { s: 0.5, face, mood: o.mood || 'grit' });
    c.fillStyle = '#c4cee6'; v.rr(x - 9, feet - 48, 18, 14, 4); c.fill(); c.stroke();
    const reach = o.lunge ? 18 : 0, fx = x + face * (20 + reach);
    v.line(x + face * 12, feet - 26, fx, feet - 24, '#5d6a8e', 4);
    v.fillCircle(fx, feet - 24, 6, '#e8574a');
    if (o.charge) { c.strokeStyle = o.charge >= 1 ? v.c.gold : 'rgba(255,255,255,0.8)'; c.lineWidth = 2; v.circle(fx, feet - 24, 8 + o.charge * 3); c.stroke(); }
  };
  definePreview('Robot Rumble', {
    blurb: 'Grab parts off the belt to build your robot fast, then wrestle! Push the other robot off the platform.',
    loop: 6, still: 4.0,
    draw(v, t) {
      const c = v.ctx, e = v.ease;
      pw27Hall(v, t);
      if (t < 2.4) {
        // build: parts slide along the belt toward each pad, the heroes run them home
        pw27Floor(v, 0, 150, 320);
        c.fillStyle = '#2a2f4f'; v.rr(100, 112, 120, 9, 4); c.fill();
        c.fillStyle = '#5a6488'; c.beginPath(); c.moveTo(140, 70); c.lineTo(180, 70); c.lineTo(168, 92); c.lineTo(152, 92); c.closePath(); c.fill();
        for (const d of [-1, 1]) for (let k = 0; k < 2; k++) { const px = 160 + d * (8 + ((t * 40 + k * 45) % 60)); c.fillStyle = 'rgba(28,26,54,0.8)'; v.rr(px - 7, 99, 14, 13, 3); c.fill(); v.fillCircle(px, 105, 3, k ? '#e8574a' : '#c4cee6'); }
        for (const id of [0, 1]) {
          const padX = id ? 290 : 30;
          c.fillStyle = id ? '#4fa8ff' : '#ff6b5a'; v.rr(padX - 22, 146, 44, 5, 2); c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.5)'; c.setLineDash([3, 3]); v.rr(padX - 14, 104, 28, 40, 5); c.stroke(); c.setLineDash([]);
          const k = v.pingpong(v.phase(t, 1.2)), hx = v.lerp(id ? 290 : 30, id ? 236 : 84, k);
          v.hero(id, hx, 150, { s: 0.8, face: (k < 0.5 ? 1 : -1) * (id ? -1 : 1), mood: 'joy' });
        }
        v.pill('Build your robot!', 160, 22, { size: 10 });
      } else {
        // rumble on the platform over the foam
        c.fillStyle = '#ff9fd6'; c.fillRect(0, 150, 320, 30);
        for (let x = 6; x < 320; x += 16) v.fillCircle(x, 152 + Math.sin(t * 2 + x) * 2, 8, '#ffc3e6');
        c.fillStyle = '#8a96b4'; c.fillRect(60, 120, 200, 10); pw27Stripes(v, 60, 120, 6, 10); pw27Stripes(v, 254, 120, 6, 10);
        c.fillStyle = '#4a5270'; c.fillRect(145, 130, 30, 22);
        const ch = v.seg(t, 2.6, 3.6), lunge = t > 3.6 && t < 3.85, hit = t > 3.7;
        const kb = e.out(v.seg(t, 3.7, 4.6)), fall = v.seg(t, 4.3, 5.0);
        const bx = 190 + kb * 90, by = 120 + fall * fall * 50, ax = 130 + (lunge ? 14 : 0);
        pw27rBot(v, ax, 120, 0, 1, { charge: t < 3.6 ? ch : 0, lunge, mood: hit ? 'joy' : 'grit' });
        c.save(); if (hit) { c.translate(bx, by - 20); c.rotate(kb * 0.6); c.translate(-bx, -(by - 20)); }
        pw27rBot(v, bx, by, 1, -1, { mood: hit ? 'dizzy' : 'grit' });
        c.restore();
        if (t > 3.7 && t < 4.4) v.label('KA-POW!', 170, 72, 16, v.c.gold);
        if (t > 4.9) v.label('Sploosh!', 280, 140, 13, '#ff6bb5');
      }
    },
  });
  // ----- END 27-4 Robot Rumble preview -----
}
