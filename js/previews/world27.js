/* Pip & Bo - Level previews for World 27 Robot Factory (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw27. Each level's preview sits between its own BEGIN/END lines
   (helpers pw27m = mech, pw27r = rumble). */
'use strict';

if (typeof definePreview === 'function') {
  // the level's own live things on a card: a flame that stands at x, y; a ribbed hose through points; a chain
  const pw27Flame = (v, x, y, w, h, k = 1) => v.game(() => IRW.flame(x, y, w, h, v.t * 1.5, 1, k));
  const pw27Hose = (v, L, w, col) => { const c = Quill.raw(v.ctx); c.save(); c.lineJoin = 'round'; for (const [q, k, cap, dash] of [[w + 1.4, '#241c20', 'round'], [w, col, 'round'], [w * 0.9, 'rgba(24,18,24,0.45)', 'butt', [0.7, w * 0.36]], [w * 0.2, 'rgba(255,246,220,0.45)', 'round']]) { c.lineCap = cap; c.setLineDash(dash || []); c.strokeStyle = k; c.lineWidth = q; c.beginPath(); L.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); } c.restore(); };
  const pw27Chain = (v, x0, y0, x1, y1, s) => v.game(() => IRW.links(x0, y0, x1, y1, s));
  // No. 27's head as the level draws it: feet of the neck at x, y
  const pw27Head = (v, x, y, K, mood, col, look) => { const lamp = Lumen.lamp; Lumen.lamp = () => {}; try { v.game(() => { ctx.save(); ctx.translate(x, y); ctx.scale(K, K); ctx.translate(0, -6); MODES.runbelt.headArt(null, { mood, look, blink: 1, x: 0, y: 0 }, 5, col, v.t); ctx.restore(); }); } finally { Lumen.lamp = lamp; } };
  // chips of something that broke: painted once, thrown about
  // On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands
  // still and shows its last whole picture (first of all a turning cog on an iron plate), never half a robot.
  const pw27Whole = (name, spec) => {
    const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
    definePreview(name, Object.assign(spec, { draw(v, t) {
      const c = v.ctx, cv = c.canvas, now = performance.now();
      if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
      const h = v.pw27 && v.pw27.name === name ? v.pw27 : (v.pw27 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 });
      if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
      // (every waiting card has its turn in each frame, a longer one each time: where drawing alone takes these 5 ms, nothing would
      // ever be painted. But when one large picture has used up the frame, the other waiting cards leave theirs for the next)
      const waits = h.at >= 0 || !h.last && !h.done, u = mod(t - h.lag), full = waits && now > PV.until + 60; if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
      const was = PV.busy; v.t = u; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
      if (!missing) {
        h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; } // (once round without a gap: no copies any more)
        if (!h.last) h.last = document.createElement('canvas'); if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
        const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
      }
      h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
      if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
      else { const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#59605d'); g.addColorStop(1, '#343836'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H); PV.paced = false; v.pic('gear', [-13, -13, 13, 13], q => MODES.runbelt.icon(q), v.W / 2, v.H / 2, 1.5, { rot: now / 900 }); PV.paced = true; }
      c.restore();
    } }));
  };
  const pw27Chip = (v, i, cols, x, y, rot, k = 0.34) => v.pic('chip' + cols.join('') + i % 6, [-20, -20, 20, 20], q => P27.mkBit(q, i % 4, cols[i % 3]), x, y, k, { rot });
  // ----- BEGIN 27-1 Mech Suit Duo preview -----
  // Two pictures. The yard at sunrise: the giant suit strides up to a blast door, Pip kicks the orange ring, Bo punches the
  // blue one, and it bursts. Then BRUTE in the reactor hall: duck under its hook, and one on the ring that lights up.
  // The suit is built from the level's own painters: feet at x, y; K = its size; foe = BRUTE, looking left.
  const pw27mSuit = (v, x, y, K, o) => {
    const c = v.ctx, f = o.foe ? 1 : 0, M = MODES.mechduo, P = (k, box, fn, X, Y, rot = 0, s = 1) => v.pic('mk' + k + f, box, q => fn(q, f), X * K, Y * K, K * s, { rot }), duck = o.duck || 0, hy = -(120 - 82 * duck) + (o.bob || 0), lean = o.lean || 0, w = o.walk || 0;
    c.save(); c.translate(x, y); if (f) c.scale(-1, 1); const arm = (sx, sy, hx, hy2, near) => { const an = o.fistA !== undefined && near ? o.fistA : Math.atan2(hy2 - sy, hx - sx), wx = hx - Math.cos(an) * 34, wy = hy2 - Math.sin(an) * 34, [ex, ey] = M.joint(sx, sy, wx, wy, 58, 74, 1), a2 = Math.atan2(wy - ey, wx - ex); const l1 = Math.hypot(ex - sx, ey - sy) / 58; c.save(); c.translate(sx * K, sy * K); c.rotate(Math.atan2(ey - sy, ex - sx)); c.scale(l1, 1); P('ua', [-11, -18, 69, 18], (q, d) => IRW.hose(q, [0, 0, 29, 0, 58, 0], 22, d ? '#3a3034' : '#4a4642'), 0, 0); c.restore(); P('fore', [-16, -44, 94, 32], (q, d) => P27.mkFore(q, 78, d), wx - Math.cos(a2) * 72, wy - Math.sin(a2) * 72, a2); P('elb', [-20, -20, 20, 20], (q, d) => P27.mkBall(q, 15, d ? '#5d5357' : '#9aa3a2'), ex, ey); P('fist', [-42, -42, 58, 42], (q, d) => P27.mkFist(q, d), hx, hy2, an, near && o.big || 1.08); if (f) P('spk', [-55, -62, 55, 38], q => P27.mkSpikes(q), sx, sy); else P('sho', [-32, -32, 32, 32], q => P27.mkShoulder(q), sx, sy); };
    const leg = (hx, fx, fy, r) => { const ax = fx + Math.sin(r) * 34, ay = fy - Math.cos(r) * 34, h0 = hy + 8, [k0, k1] = M.joint(hx, h0, ax, ay, 51, 53, -1), low = Math.max(0, k1 + 26), kx = k0 + low * 0.7, ky = k1 - low; P('thi', [-30, -16, 30, 74], (q, d) => P27.mkThigh(q, 56, d), hx, h0, Math.atan2(ky - h0, kx - hx) - 1.571, 0.94); P('shi', [-40, -16, 40, 74], (q, d) => P27.mkShin(q, 58, d), kx, ky, Math.atan2(ay - ky, ax - kx) - 1.571, 0.94); P('kne', [-22, -22, 22, 22], (q, d) => P27.mkBall(q, 17, d ? '#5d5357' : '#9aa3a2'), kx, ky); P('boo', [-48, -54, 76, 12], (q, d) => P27.mkBoot(q, d), fx, fy, r); };
    const s0 = Math.sin(w), s1 = Math.sin(w + 3.1416), up = q => -Math.max(0, Math.cos(q)) * 30 * (w ? 1 : 0), H1 = o.hand || [-100 - s0 * 16, hy + 2], H0 = o.hand0 || [104 + s0 * 14, hy - 44]; arm(44 + lean * 90, hy - 98, H0[0], H0[1], false);
    c.save(); c.translate(0, hy * K); c.rotate(lean); P('pack', [-124, -226, -20, 0], (q, d) => P27.mkPack(q, d), 0, 0); c.restore(); if (!f) { const w = u => (hy - 206 + Math.sin(v.t * 9 - u * 3) * u * 7) * K, raw = Quill.raw(c); raw.beginPath(); raw.moveTo(-64 * K, w(0)); raw.quadraticCurveTo(-90 * K, w(0.5), -118 * K, w(1) + 9 * K); raw.lineTo(-90 * K, w(0.5) + 21 * K); raw.lineTo(-64 * K, w(0) + 24 * K); raw.closePath(); raw.fillStyle = '#c5602c'; raw.fill(); raw.strokeStyle = '#4a2418'; raw.lineWidth = 0.8; raw.stroke(); }
    leg(20, 28 + s1 * 44, up(w + 3.1416), 0); if (o.kick) leg(-14, v.lerp(-28, 122, o.kick), -44 * o.kick, -0.5 * o.kick); else leg(-14, -28 + s0 * 44, up(w), 0);
    c.save(); c.translate(0, hy * K); c.rotate(lean); P('hips', [-60, -22, 64, 38], (q, d) => P27.mkHips(q, d), 0, 0); if (f) { P('pil', [-25, -58, 25, 12], q => P27.mkPilot(q), 2, -128); P('hor', [-80, -206, 90, -116], q => P27.mkHorns(q, 0), 0, 0); P('tor', [-92, -142, 108, 18], q => P27.mkTorso(q, 1), 0, 0); c.fillStyle = o.dizzy ? '#b98a48' : '#f4c463'; c.beginPath(); for (const [X, Y] of o.dizzy ? [[18, -94], [80, -86], [80, -83], [18, -90]] : [[14, -104], [82, -88], [84, -81], [24, -84]]) c.lineTo(X * K, Y * K); c.fill(); } else {
      v.fillCircle(2 * K, -30 * K, 31 * K, '#5c4030'); c.save(); v.circle(2 * K, -30 * K, 30 * K); c.clip(); v.hero(0, 0, -6 * K, { s: 1.42 * K, face: 1, mood: o.mood || 'happy' }); c.restore(); P('tor', [-92, -132, 92, 18], q => P27.mkTorso(q, 0), 0, 0); P('gl0', [-32, -32, 32, 32], q => P27.mkGlass(q, 0), 2, -30); for (const [X, r] of [[30, 11.5], [62, 9]]) { P('eye' + r, [-r - 4, -r - 4, r + 4, r + 4], q => P27.mkEye(q, r, 1), X, -86); const raw = Quill.raw(c); for (const [q, col] of [[0.44, '#6a3a1c'], [0.28, '#231a1c']]) { raw.fillStyle = col; raw.beginPath(); raw.arc((X + 2.6) * K, -86 * K, r * q * K, 0, 6.3); raw.fill(); } }
      v.hero(1, 6 * K, -114 * K, { s: 1.62 * K, face: 1, mood: o.mood || 'happy' }); P('col', [-58, -12, 58, 14], q => P27.mkCollar(q), 4, -120); P('gl1', [-50, -72, 50, 4], q => P27.mkGlass(q, 1), 4, -124); } c.restore(); arm((f ? -44 : -30) + lean * 90, hy - (f ? 108 : 96), H1[0], H1[1], true); c.restore();
  };
  pw27Whole('Mech Suit Duo', {
    blurb: 'One giant robot, two pilots! Pip is the legs, Bo is the arms. Kick, punch, climb and catch BRUTE.',
    loop: 8.4, still: 6.72,
    draw(v, t) {
      const c = v.ctx, e = v.ease, two = t > 4.2, u = two ? t - 4.2 : t, K = 0.4, gy = 150; v.t = t;
      const floor = (look, X) => { for (let i = Math.floor(X / 72) - 1; i * 72 - X < 330; i++) v.pic('mkfl' + look + ((i % 3) + 3) % 3, [0, -22, 240, 130], q => P27.mkFloor(q, look, ((i % 3) + 3) % 3), i * 72 - X, gy, 0.3); };
      if (!two) {
        const go = e.inOut(v.seg(u, 0, 1.35)) * 116 + v.seg(u, 2.75, 4.2) * 120, walk = u < 1.35 || u > 2.75 ? go * 0.095 : 0, X = go; v.scene('mkyard', 700 + X * 1.6, { y: 0 }); floor('yard', X); const dx = 330 - X, k1 = 1.75, k2 = 2.3, burst = u > k2 + 0.1; if (dx > -40 && !burst) v.pic('mkdoor', [-65, -470, 65, 6], q => P27.mkDoor(q, 46, 420), dx, gy, K);
        const ring = (k, y, done) => { if (burst || dx < -40) return; v.pic('mktg' + k + (done ? 'd' : ''), [-37, -37, 37, 37], q => P27.mkTarget(q, k, done), dx - 27 * K, gy - y * K, K); if (!done) { const r = (t * 1.3 + k * 0.4) % 1; c.strokeStyle = k ? '#b4cbd8' : '#e8b07a'; c.globalAlpha = 1 - r; c.lineWidth = 1.8; v.circle(dx - 27 * K, gy - y * K, 13 + r * 9); c.stroke(); c.globalAlpha = 1; } }; ring(0, 56, u > k1); ring(1, 192, u > k2);
        for (let i = 0; i < 6; i++) { const bx = 380 + i * 24 - X; if (bx > 128) v.pic('mkbolt', [-20, -20, 20, 20], q => P27.mkBolt(q, 14), bx, gy - 60 - Math.sin(i * 0.63) * 16, 0.42 * (0.8 + 0.2 * Math.cos(t * 4 + i)), { rot: t + i }); }
        const kick = Math.max(0, 1 - Math.abs(u - k1) / 0.24), pu = Math.max(0, 1 - Math.abs(u - k2) / 0.2); pw27mSuit(v, 150, gy, K, { walk, kick: kick > 0 ? e.out(kick) : 0, lean: u < 1.35 || u > 2.75 ? 0.08 : pu * 0.1, hand: pu > 0 ? [v.lerp(-60, 142, e.out(pu)), v.lerp(-130, -196, pu)] : undefined, big: 1.08 + pu * 0.2, bob: Math.abs(Math.sin(walk)) * 5, mood: u > 1.5 && u < 2.5 ? 'fierce' : 'happy' });
        if (u > k1 && u < k1 + 0.5) v.sparkle(dx - 14, gy - 22, v.seg(u, k1, k1 + 0.4)); if (burst) { const k = v.seg(u, k2 + 0.1, k2 + 1.15); if (k < 1) for (let i = 0; i < 22; i++) { const a = -0.9 + (i * 0.618 % 1) * 1.7, s = 60 + (i * 37) % 90, px = dx + Math.cos(a) * s * k * 1.5, py = gy - 10 - (i * 29) % 150 + Math.sin(a) * s * k + k * k * 130; pw27Chip(v, i, ['#7a868a', '#59656a', '#a9b0ac'], px, py, i + k * 9); } if (k < 1) { v.puff(dx, gy - 40, k); v.label('SMASH!', dx + 6, 62 - k * 12, 24, v.c.gold); } }
      } else {
        // the reactor hall: duck, then one on the ring
        v.scene('mkreactor', 2060, { y: 0 }); floor('reactor', 20); const hook = v.seg(u, 0.9, 1.12), wind = e.inOut(v.seg(u, 0.25, 0.85)) * (1 - hook), back = v.seg(u, 1.3, 1.6), hit = 2.35, pu = Math.max(0, 1 - Math.abs(u - hit) / 0.22), duck = e.out(v.seg(u, 0.62, 0.86)) * (1 - e.inOut(v.seg(u, 1.35, 1.65))), kb = e.out(v.seg(u, hit, hit + 0.4)), bx = 214 + kb * 26, open = u > 1.6 && u < hit;
        pw27mSuit(v, bx, gy, K * 1.08, { foe: true, lean: open ? -0.08 + Math.sin(t * 6) * 0.05 : hook > 0 && back < 1 ? 0.16 : -kb * 0.22 * (1 - v.seg(u, 3, 3.6)), dizzy: u > 1.6, hand: wind > 0 ? [v.lerp(46, -92, wind), v.lerp(-146, -284, wind)] : hook > 0 && back < 1 ? [v.lerp(v.lerp(-92, 176, hook), 40, back), v.lerp(-196, -96, back)] : [38, -88], hand0: u > 1.6 ? [70, -92] : [84, -168], big: 1.08 + wind * 0.3 });
        if (hook > 0 && u < 1.35) { c.strokeStyle = 'rgba(255,226,200,0.7)'; c.lineWidth = 9 * (1 - v.seg(u, 0.95, 1.35)); c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + 10, gy - 112); c.quadraticCurveTo(bx - 40, gy - 108, v.lerp(bx, bx - 78, hook), gy - 84); c.stroke(); }
        const rx = bx - 30, ry = gy - 84; if (open) { v.pic('mktg1', [-37, -37, 37, 37], q => P27.mkTarget(q, 1, false), rx, ry, K * 1.25); const r = (t * 2) % 1; c.strokeStyle = '#b4cbd8'; c.globalAlpha = 1 - r; c.lineWidth = 2; v.circle(rx, ry, 15 + r * 10); c.stroke(); c.globalAlpha = 1; }
        const mx = 104 + e.inOut(v.seg(u, 1.65, 2.2)) * 16; pw27mSuit(v, mx, gy, K, { duck, walk: u > 1.65 && u < 2.2 ? (u - 1.65) * 11 : 0, lean: pu * 0.14, hand: pu > 0 ? [v.lerp(-60, 168, e.out(pu)), v.lerp(-130, -206, pu)] : undefined, big: 1.08 + pu * 0.3, mood: u > hit ? 'happy' : 'fierce' });
        if (u > 1.05 && u < 1.75) v.label('Duck!', mx, 52, 18, '#dfe8cf'); if (u > hit && u < hit + 1.2) { const k = v.seg(u, hit, hit + 0.5); v.sparkle(rx, ry, k); v.glow(rx, ry, 30 * (1 - k), '#f8e6b8', 1); v.label('POW!', rx + 4, 46 - e.out(k) * 8, 30, v.c.gold); for (let i = 0; i < 9; i++) { const k2 = v.seg(u, hit, hit + 0.9), a = -0.6 + i * 0.35; if (k2 < 1) { pw27Chip(v, i, ['#7d352c', '#4a4347', '#b0604a'], rx + Math.cos(a) * 80 * k2, ry + Math.sin(a) * 60 * k2 + k2 * k2 * 80, i + k2 * 8, 0.3); } } }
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
  pw27Whole('Runaway Assembly Line', {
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
        const bx = S(196), px = S(262); c.lineCap = 'round'; { const L = []; for (let i = 0; i <= 14; i++) { const k = i / 14, n = 1 - k; L.push([n * n * bx + 2 * n * k * (bx + 34) + k * k * px, n * n * (low - 6) + 2 * n * k * 96 + k * k * (top - 70)]); } pw27Hose(v, L, 2.6, u > hit ? '#7d9150' : '#8a4a34'); } if (u > hit && u < hit + 0.3) { const k = v.seg(u, hit, hit + 0.25), n = 1 - k; v.glow(n * n * bx + 2 * n * k * (bx + 34) + k * k * px, n * n * (low - 6) + 2 * n * k * 96 + k * k * (top - 70), 12, '#f4e6b0', 1); }
        const bang = open > 0 ? 0 : Math.max(0, Math.sin(u * 7)), gap = 6 + open * 52 + bang * 26; v.pic('ram', [-14, -300, 14, 0], q => IRW.rod(q, 0, -300, 0, 0, 22, IRW.STEEL), px, top - gap - 20, K); v.pic('press', [-70, -50, 70, 6], q => P27.pressHead(q, 116, true), px, top - gap, K);
        belt(-60, 150, low); belt(178, 700, low); belt(-60, 700, top);
        // No. 27 on its cart, with a worried face, and a happy one once the way is open
        const rx = S(146 + u * 66), ry = low - 4, glad = u > hit; v.pic('cart', [-65, -36, 65, 8], q => P27.cart27(q), rx, ry, K * 0.8); for (const d of [-36, 36]) v.pic('cwh', [-13, -13, 13, 13], q => IRW.tyre(q, 0, 0, 10.5, IRW.BRASS), rx + d * K * 0.8, ry - 7 * K * 0.8, K * 0.8, { rot: u * 8 }); pw27Head(v, rx, ry - 13, K * 0.8, glad ? 'happy' : 'worry', 0, [glad ? 0.3 : 0.8, glad ? -0.2 : -0.6]);
        // the button, the gears on the way, and the two of them
        v.pic('post', [-20, -28, 20, 6], q => P27.post27(q, 0), bx, low, K); v.pic(u > hit ? 'btn1' : 'btn0', [-20, -44, 20, 6], q => P27.mushroom(q, u > hit), bx, low, K); if (u < hit) v.arrow(bx, low - 40, bx, low - 29, '#e9c98a');
        const hx = 96 + u * 66, jump = v.hop(v.seg(u, 0.72, 1.22), 24); for (let k = 0; k < 5; k++) { const gx = 236 + k * 22; if (gx > hx + 6) v.pic('gear', [-13, -13, 13, 13], q => MODES.runbelt.icon(q), S(gx), low - 14, 0.42, { rot: t + k }); if (300 + k * 20 > 150 + u * 66) v.pic('gear', [-13, -13, 13, 13], q => MODES.runbelt.icon(q), S(300 + k * 20), top - 14, 0.42, { rot: t + k }); }
        v.hero(1, S(138 + u * 66 - 46 * e.inOut(v.seg(u, 0.3, 1.2)) + 46 * e.inOut(v.seg(u, 1.6, 2.4))), top, { s: 0.86, face: 1, vx: 262, mood: u > hit ? 'joy' : 'wow' }); v.hero(0, S(hx), low + jump, { s: 0.86, face: 1, vx: 262, mood: u > hit - 0.2 && u < hit + 0.3 ? 'grit' : 'joy' });
        if (u > hit - 0.06 && u < hit + 0.4) { v.sparkle(bx, low - 16, v.seg(u, hit - 0.06, hit + 0.4)); v.label('BONK!', bx + 4, low - 44 - e.out(v.seg(u, hit, hit + 0.3)) * 6, 17, v.c.gold); }
        for (let i = 0; i < 6; i++) { const k = (t * 0.9 + i / 6) % 1; v.puff(S(edge) - 6 - i * 5, 150 - i * 16, k); }
      } else {
        // the flight home
        const lift = e.in(v.seg(u, 0.35, 1.5)), sky = v.seg(u, 0.9, 1.5); v.scene('w27dock', 300, { y: 0 }); if (sky > 0) { c.save(); c.globalAlpha = sky; v.scene('w27high', 200, { y: 0 }); c.restore(); }
        const y = v.lerp(150, 112, lift) + Math.sin(t * 3) * 1.6, x = 160 + Math.sin(t * 1.4) * 5, k0 = 0.46; if (u < 1.3) { const d = lift * 190; v.pic('dockfloor', [-330, -4, 330, 66], q => { for (let i = -5; i < 6; i++) { q.save(); q.translate(i * 60, 0); P27.floorTile(q, 'station', (i + 8) % 4); q.restore(); } }, 160, 152 + d, 0.52); for (let i = 0; i < 12; i++) { const k = v.seg(u, 0.2, 1.1) * (0.6 + (i % 4) * 0.13), dd = i % 2 ? 1 : -1; if (k > 0) { c.globalAlpha = (1 - k) * 0.9; v.puff(160 + dd * (14 + k * (60 + i * 9)), 148 + d - Math.sin(k * 3) * 14, k); c.globalAlpha = 1; } } }
        c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.4) * 0.06); if (u > 0.2) for (const d of [-1, 1]) { c.save(); c.translate(d * 17, -22); c.scale(1, -1); pw27Flame(v, 0, 0, 22, 62, d + 3); c.restore(); }
        v.pic('rocket', [-95, -72, 95, 88], q => P27.rocket(q, 1), 0, -66, k0); for (const d of [-1, 1]) { const up = e.out(v.seg(u, 0, 0.5)), hx = d * 52, hy = v.lerp(-8, -54, up); pw27Hose(v, [[d * 27, -60], [d * 45, (hy - 50) / 2 + 2], [hx, hy + 8]], 5.4, '#4c8580'); pw27Hose(v, [[d * 10, -30], [d * 9, -12]], 6.4, '#4c8580'); v.pic('boot' + d, [-30, -38, 40, 8], q => P27.robotBoot(q, 1), d * 9, 0, k0 * 0.9); v.pic('palm', [-55, -16, 55, 34], q => P27.robotPalm(q, 92, 1), hx, hy, k0); v.hero(d > 0 ? 1 : 0, hx, hy, { s: 0.72, face: -d, mood: 'joy' }); }
        v.pic('body1', [-70, -12, 70, 98], q => P27.robotBody(q, 1), 0, -68, k0); pw27Head(v, 0, -65, k0, 'happy', 1, [0, -0.2]); c.restore(); if (u > 0.35 && u < 1.5) v.label('LIFT-OFF!', 160, 26, 22, v.c.gold); if (u > 1.4) v.confetti(160, 60, (u - 1.4) / 1.4);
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
  pw27Whole('Magnet Crane Crew', {
    blurb: 'One drives the crane, one rides the magnet. Swing it, smash it, and feed the crusher.',
    loop: 7, still: 1.62,
    draw(v, t) {
      const c = v.ctx, e = v.ease, two = t > 3.1, u = two ? t - 3.1 : t, cam = two ? 0 : e.inOut(v.seg(t, 0.3, 1.5)) * 26;
      v.scene('w27yard', 300 + cam, { y: 0 }); v.ground(152);
      v.pic('rail', [0, 0, 1000, 60], q => P27.rail(q, 1000), -6, 0, 1 / 3);
      const boomAt = (x, y, k) => { if (k <= 0 || k >= 1) return; v.glow(x, y, 30 + 60 * k, '#f4bf6e', 0.8 * (1 - k)); for (let i = 0; i < 11; i++) { const h = i * 0.571 + 0.3, r = (18 + (i * 29) % 34) * e.out(k); pw27Chip(v, i, ['#7a868a', '#8f4436', '#b98d42'], x + Math.cos(h) * r * 1.3, y + Math.sin(h) * r + 26 * k * k, k * 7 + i, 0.3); } for (let i = 0; i < 4; i++) v.puff(x + (i - 1.5) * 16, y - i % 2 * 10, k); };
      const cab = (x, m) => { v.pic('cabB', [-50, -80, 50, 26], q => P27.mcCabB(q), x, 31, 0.36); v.hero(0, x, 32, { s: 0.6, face: 1, mood: m, shadow: false }); v.pic('cabF', [-50, -80, 50, 26], q => P27.mcCabF(q), x, 31, 0.36); };
      const chain = (x0, y0, x1, y1) => pw27Chain(v, x0, 33, x1, y1 - 5, 0.4);
      const magnet = (x, y, a, load) => { c.save(); c.translate(x, y); c.rotate(a); if (load === 'ball') v.pic('ball', [-6, -6, 98, 104], q => P27.ball(q, 43), -14, 8, 1 / 3); if (load === 'gas') v.pic('gas', [-10, -12, 62, 74], q => P27.gas(q, 46, 58), -9, 8, 0.4); v.pic('magnet', [-62, -30, 62, 34], q => P27.mcMagnet(q), 0, 0, 0.38); v.hero(1, 0, 0, { s: 0.8, face: 1, mood: load === 'ball' ? 'grit' : 'joy', shadow: false }); c.restore(); };
      if (!two) {
        // the swing, and the wall of cars
        const hit = 1.55, a = t < 0.7 ? 0.5 * e.inOut(v.seg(t, 0, 0.7)) : t < hit ? v.lerp(0.5, -0.62, e.in(v.seg(t, 0.7, hit))) : -0.62 * Math.cos((t - hit) * 2.4) * Math.exp(-(t - hit) * 0.7), cx = v.lerp(96, 152, e.inOut(v.seg(t, 0.5, 1.4))), x = cx - Math.sin(a) * 78, y = 30 + Math.cos(a) * 66, cols = ['#a84a32', '#4a7a84', '#c39a48', '#6c7a4a', '#7d5363'];
        for (let i = 0; i < 5; i++) { const k = Math.max(0, t - hit - 0.02 * (4 - i)), h = 26, bx = 232 + (i % 2) * 3, by = 130 - i * 23, dx = k * (60 + i * 26), dy = -k * (50 + (i * 37) % 60) + 190 * k * k, gy = Math.min(by + dy, 132); c.save(); c.translate(bx + dx + 20, gy + 12); c.rotate(k * (i % 2 ? 2.6 : 3.4) * (by + dy < 132 ? 1 : 0.8)); v.pic('car' + i, [-10, -10, 146, 80], q => P27.car(q, 132, 66, cols[i], i % 3, i + 2), -22, -11, 1 / 3); c.restore(); }
        chain(cx, 38, x, y); cab(cx, 'grit'); magnet(x, y, a, 'ball');
        if (t > hit) boomAt(226, 92, v.seg(t, hit, hit + 0.6)); if (t > hit && t < hit + 0.95) { v.label('CRASH!', 236, 58 - e.out(v.seg(t, hit, hit + 0.3)) * 8, 22, v.c.gold); }
      } else {
        // the crusher rolls in, opens wide, and gets a gas drum
        const X = v.lerp(-60, 118, e.out(v.seg(u, 0, 1.2))) + (u < 1.2 ? Math.sin(t * 40) * 0.8 : 0), fed = 2.05, op = u < fed ? 0.35 + 0.5 * e.inOut(v.seg(u, 0.7, 1.4)) : u < fed + 0.18 ? 0 : 0.5 + 0.2 * Math.sin(t * 30), boom = u > fed + 0.5;
        const cx = v.lerp(262, 206, e.inOut(v.seg(u, 0.9, 1.8))), a = u < 1.8 ? 0.16 * Math.sin(u * 3) : v.lerp(0.1, -0.25, e.inOut(v.seg(u, 1.8, 2.3))), x = cx - Math.sin(-a) * -64, y = 92;
        const K = 0.31; c.save(); c.translate(X, 154); c.scale(K, K); const S = (k, l, tp, w, h, f, x = 0, y = 0, o) => v.pic('cr' + k, [-l, -tp, w - l, h - tp], f, x, y, 1, o);
        S('Tr', 570, 114, 580, 124, q => P27.mcTracks(q)); for (let i = 0; i < 6; i++) S('Wh', 38, 38, 76, 76, q => P27.mcWheel(q), -500 + i * 84, -46, { rot: X * 0.09 }); S('Maw', 254, 376, 176, 316, q => P27.mcMaw(q)); for (const [y, s] of [[-285, 1], [-150, -1]]) S('Ro', 70, 70, 140, 140, q => P27.mcRoller(q), -150, y, { rot: t * 7 * s }); pw27Flame(v, -205, -90, 46, 110 + (boom ? 90 : 0), 5); S('Hull', 600, 482, 620, 430, q => P27.mcHull(q));
        c.save(); c.translate(-214, -92); c.rotate(op * 0.17); S('Low', 16, 94, 270, 124, q => P27.mcLow(q)); c.restore(); c.save(); c.translate(-222, -372); c.rotate(0.06 - op * 0.5); [[112, -50, 27], [186, -44, 31]].forEach(([ex, ey, r]) => { const hurt = u > fed ? 1 : 0; c.save(); c.translate(ex, ey); S('Eye' + r, r + 12, r + 12, r * 2 + 24, r * 2 + 34, q => P27.mcEye(q, r)); S('Gl' + r, r + 3, r + 3, r * 2 + 6, r * 2 + 6, q => P27.mcGlass(q, r, false)); S('Pu' + r + hurt, r / 2 + 3, r / 2 + 3, r + 6, r + 6, q => P27.mcPupil(q, r, hurt), hurt ? 0 : r * 0.38, hurt ? 0 : r * 0.1); c.rotate(0.32); S('Li' + r, r + 12, r + 12, r * 2 + 24, r + 20, q => P27.mcLid(q, r, -r * 0.34), 0, hurt ? -5 : 0); c.restore(); }); S('Up', 34, 50, 290, 190, q => P27.mcUp(q)); c.restore(); c.restore();
        v.glow(X - 58, 92, 60, '#f0a052', 0.3 + (boom ? 0.5 * (1 - v.seg(u, fed + 0.5, fed + 1.2)) : 0));
        const go = u > 1.75; chain(cx, 38, x, y); cab(cx, go ? 'joy' : 'grit'); if (go && u < fed) { const k = v.seg(u, 1.75, fed); v.pic('gas', [-10, -12, 62, 74], q => P27.gas(q, 46, 58), v.lerp(x - 9, X - 56, k), 99 - Math.sin(k * 3) * 6, 0.4); } magnet(x, y, a, go ? null : 'gas');
        if (u > 0.5 && u < 1.5) v.bubble('Lunch!', x + 12, y - 30); if (u > fed && !boom) v.label('Gulp!', X + 40, 34, 15, '#f4e6bc'); if (boom) { boomAt(X - 40, 84, v.seg(u, fed + 0.5, fed + 1.2)); v.label('BOOM!', X + 30, 40 - e.out(v.seg(u, fed + 0.5, fed + 0.8)) * 6, 24, v.c.gold); }
      }
      // rain, and now and then a flash
      const raw = Quill.raw(c); raw.strokeStyle = 'rgba(214,224,226,0.32)'; raw.lineWidth = 0.7; raw.beginPath(); for (let i = 0; i < 40; i++) { const rx = (i * 83 + t * 60) % 330, ry = (i * 47 + t * 330) % 190 - 8; raw.moveTo(rx, ry); raw.lineTo(rx - 2, ry + 9); } raw.stroke();
      const fl = Math.max(0, 1 - Math.abs(t - 3.12) * 5); if (fl > 0) { raw.fillStyle = `rgba(240,242,232,${fl * 0.7})`; raw.fillRect(0, 0, 320, 180); }
    },
  });
  // ----- END 27-3 Magnet Crane Crew preview -----
  //
  //
  //
  // ----- BEGIN 27-4 Robot Rumble preview -----
  // Three pictures, drawn by the level itself (its robots, parts and arenas) at 0.42: building in the Pit, a big punch
  // against a shield and then against a robot, and the Giant's tray.
  const pw27rRun = (v, st, x, y, K, fn) => { const lamp = Lumen.lamp; Lumen.lamp = () => {}; try { v.game(() => { ctx.save(); ctx.scale(K, K); ctx.translate(-x, -y); fn(MODES.robotrumble, { x, y, w: v.W / K, h: v.H / K }); ctx.restore(); }); } finally { Lumen.lamp = lamp; } };
  const pw27rBot = (v, k, o) => Object.assign({ k, x: 900, y: RUM.F, vx: 0, vy: 0, face: k ? -1 : 1, leg: '', arm: '', hp: 18, max: 18, m: 'go', on: { slope: 0 }, atk: null, ch: 0, duck: 0, dT: 1, gs: 1, stun: 0, inv: 0, flash: 0, burn: 0, zap: 0, flat: 0, mega: 0, jet: 0, roll: 0, walk: 0, lean: 0, sq: 0, bolt: {}, moodT: 1, mood: 'happy', head: m => v.hero(k, 0, -1, { s: 1.12, face: 1, vx: 0, air: false, mood: m, shadow: false }) }, o);
  pw27Whole('Robot Rumble', {
    blurb: 'Grab wheels, springs, hammers and fire, bolt them on and knock the other robot to bits!',
    loop: 10.4, still: 5.32,
    draw(v, t) {
      const c = v.ctx, e = v.ease, K = 0.42, F = RUM.F, S = (a, b) => v.seg(t, a, b); v.t = t;
      if (t < 6.6) {
        // the Pit: parts come down, each robot drives into two of them
        const hit = 5.2, fight = t > 3.1, zoom = K + 0.06 * e.inOut(S(3.1, 3.6)), vw = 320 / zoom, camX = 900 - vw / 2, camY = F + 78 - 180 / zoom, st = { pv: true, t, a: {}, A: { look: 'pit' }, crowd: 0 }; v.scene('rbpit', 500, { y: -8 });
        for (let r = 0; r < 4; r++) for (let i = 0; i < 27; i++) { const n = hash(i, r) % 8, up = t > hit && hash(i, r + 7) % 3 ? 1 : 0; v.pic('rbfan' + n + up, [-17, -48, 17, 4], q => P27.fan(q, n, up), -4 + i * 12.6 + (r % 2) * 6, 116 + r * 9 - Math.max(0, Math.sin(t * (6 + i % 4) + i)) * (t > hit ? 4 : 1), 0.42 + r * 0.03, { a: 0.55 + r * 0.1 }); }
        const px = v.lerp(640, 735, e.inOut(S(0.4, 1))) + e.inOut(S(1.2, 1.9)) * 60 + e.inOut(S(3.7, 4.2)) * 40, bx = v.lerp(1160, 1065, e.inOut(S(0.6, 1.2))) - e.inOut(S(1.5, 2.2)) * 60 - e.inOut(S(3.2, 3.6)) * 50, pop = u => Math.max(0, 1 - Math.abs(t - u) / 0.35);
        const A = pw27rBot(v, 0, { x: px, vx: t > 0.4 && t < 1.9 || t > 3.7 && t < 4.2 ? 150 : 0, walk: px * 0.09, roll: px / 30, leg: t > 1 ? 'wheel' : '', arm: t > 1.9 ? 'glove' : '', bolt: { leg: pop(1), arm: pop(1.9) }, mood: fight && t < hit ? 'fierce' : 'happy' }), hop = v.seg(t, 3.25, 3.75), B = pw27rBot(v, 1, { x: bx, vx: t > 0.6 && t < 2.2 ? -150 : 0, walk: bx * 0.09, y: F - Math.sin(hop * 3.1416) * 90, on: hop > 0 && hop < 1 ? null : { slope: 0 }, vy: hop < 0.5 ? -100 : 100, leg: t > 1.2 ? 'spring' : '', arm: t > 2.2 ? 'hammer' : '', bolt: { leg: pop(1.2), arm: pop(2.2) }, mood: 'fierce', hp: 9 });
        // Bo's hammer comes down on the shield; then Pip winds up the big glove
        const sw = t - 3.55; if (sw > 0 && sw < 0.8) B.atk = { s: { wind: 0.3, act: 0.16, rest: 0.34, r: 120 }, t: sw, big: false }; A.duck = e.out(S(3.55, 3.72)) * (1 - e.inOut(S(4.15, 4.35))); A.dT = Math.max(0, t - 3.86); A.ch = v.seg(t, 4.4, 5.0) * RUM.charge * (t < 5.02 ? 1 : 0); A.full = t > 4.96 && t < 5.02; const gl = t - 5.02; if (gl > 0 && gl < 0.75) A.atk = { s: { wind: 0.14, act: 0.24, rest: 0.4, r: 215 }, t: gl, big: true };
        const boom = t - hit, e2 = Math.max(0, boom); st.R = [A, B];
        pw27rRun(v, st, camX, camY, zoom, (M, V) => { M.tiles('pit', 0, 1800, V); for (const x of [330, 1040]) blitSprite(M.pic('slot'), x, F - 1); for (const x of [560, 1250]) { const fire = v.seg(t, 2.4, 2.6) * (1 - v.seg(t, 3.2, 3.4)); blitSprite(M.pic('vent'), x, F); if (fire > 0) M.fireColumn(x, F + 2, 240 * fire, 32, t); }
          for (const [kind, slot, x, got] of [['wheel', 'leg', 735, 1], ['glove', 'arm', 795, 1.9], ['hammer', 'arm', 1005, 2.2], ['spring', 'leg', 1065, 1.2]]) if (t < got) M.thing(st, { kind, slot, x, y: v.lerp(F - 330, F - 34, Math.min(1, e.in(v.seg(t, 0, 0.55)))), m: t < 0.55 ? 'fall' : 'rest', t, r: 0, life: 9 }, t);
          if (boom < 0) M.robot(st, B, t); else { B.eject = { x: B.x + 60 + e2 * 40, y: F - 90 - 120 * Math.min(1, e2 * 1.9) * (1 - 0.35 * v.seg(e2, 0.6, 1.4)), t: e2 }; for (let i = 0; i < 20; i++) { const a = -1.5 + (i * 0.618 % 1) * 2.4, s = 170 + (i * 53) % 260; M.put(M.bitPic(['plate', 'cog', 'spring', 'nut'][i % 4], 1, i % 3), B.x + Math.cos(a) * s * e2, Math.min(F - 8, F - 60 + Math.sin(a) * s * e2 * 1.6 + e2 * e2 * 620), i + e2 * 9, 1); } M.ejected(st, B, t); } M.robot(st, A, t); });
        if (t > 1 && t < 1.7) v.label('Wheel!', (px - camX) * zoom, 74, 13, v.c.gold); if (t > 1.9 && t < 2.6) v.label('Boxer!', (px - camX) * zoom, 74, 13, v.c.gold); if (t > 2.2 && t < 2.9) v.label('Hammer!', (bx - camX) * zoom, 74, 13, v.c.cream || '#f4e6bc');
        if (t > 3.88 && t < 4.4) { v.label('CLONK!', 158, 72, 18, '#f7f0dc'); v.sparkle(162, 112, S(3.88, 4.2)); } if (boom > 0 && boom < 1.2) { const k = v.seg(boom, 0, 0.4); v.glow(196, 104, 60 * (1 - k), '#f8e6b8', 1); v.sparkle(196, 104, k); v.label('KA-POW!', 160, 50 - e.out(k) * 6, 32, v.c.gold); }
      } else {
        // the Giant holds the tray, and slaps it
        const u = t - 6.6, slap = 1.85, k = K, camX = 900 - 160 / k, camY = F + 74 - 180 / k, near = u < slap ? v.seg(u, 0.7, slap) : 0, d = u < slap ? 0 : u < slap + 0.1 ? (u - slap) / 0.1 : 1 - e.inOut(v.seg(u, slap + 0.6, slap + 1.2)), J = Math.sin(v.seg(u, slap - 0.22, slap + 0.5) * 3.1416); v.scene('rbgiant', 520, { y: 0 });
        const st = { pv: true, t, rt: 9, crowd: 0, hot: 0, A: { look: 'giant' }, a: { S: [{ x0: 330, x1: 1470, cx: 900, slope: Math.sin(t * 2) * 0.03, y: F + d * 16 }], ev: u > slap ? 'slapR' : '', p: 1, next: u < slap ? 'slapR' : '', near, warn: near, palm: near > 0 || d > 0 ? { x: 1240, d, side: 'slapR' } : null } }, s = st.a.S[0], top = x => s.y + (x - 900) * s.slope;
        const ax = 720 + e.inOut(v.seg(u, 0.1, 0.8)) * 70, bx = v.lerp(1230, 1010, e.inOut(v.seg(u, slap - 0.75, slap - 0.05))), fire = u > 2.6 && u < 3.7, A = pw27rBot(v, 0, { x: ax, y: top(ax) - J * 90, vx: 120, on: J > 0.02 ? null : s, vy: -10, jet: J > 0.02 ? 1 : 0, leg: 'jet', arm: 'flame', mood: 'fierce', atk: fire ? { s: { wind: 0.05, act: 2, rest: 0.3, r: 180 }, t: 0.1, big: false } : null }), B = pw27rBot(v, 1, { x: bx, y: top(bx) - J * 60, on: J > 0.02 ? null : s, vx: -90, roll: bx / 30, leg: 'tread', arm: 'saw', hp: 12, mood: u < slap ? 'scared' : 'fierce', duck: e.out(v.seg(u, 2.5, 2.65)), dT: Math.max(0, u - 2.7) }); st.R = [A, B];
        pw27rRun(v, st, camX, camY, k, (M, V) => { M.giant(st, t, V); M.robot(st, B, t); M.robot(st, A, t); const q = st.a.palm; if (q) blitSprite(M.pic('gpalm'), q.x, top(q.x) - (q.d > 0 ? 430 * (1 - q.d) : 430 + 160 * (1 - near))); });
        if (u > 0.9 && u < slap) v.label('Look out!', 160, 58, 18, '#ecc294'); if (u > slap + 0.04 && u < slap + 0.8) v.label('SLAP!', 226, 60, 28, v.c.gold);
      }
    },
  });
  // ----- END 27-4 Robot Rumble preview -----
}
