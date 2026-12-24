/* Pip & Bo - Level previews for World 18 Pirate Cove (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw18. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // pictures painted once: pw18Pic(key, w, h, paint, sharpness), and a whole backdrop of the game as one picture
  const pw18Pics = wipeable(new Map());
  function pw18Pic(key, w, h, paint, k = 3) { let cv = pw18Pics.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d'); c.scale(k, k); paint(c); pw18Pics.set(key, cv); } return cv; }
  function pw18Scene(name) { return pw18Pic('scene' + name, 320, 180, c => { const S = SCENES[name]; c.scale(1 / 3, 1 / 3); S.sky(c, 960, 540, Brush.rng(11)); S.layers.forEach((L, i) => { const w = Math.round(960 * (L.w || 1.5)); L.paint(c, w, 540, Brush.rng(101 + i * 37), (x, half, fn) => Brush.wrap(w, x, half, fn)); }); }); }

  // ----- BEGIN 18-1 Runaway Ship preview -----
  // The real ship, sailed by hand: leaping over a reef, both cannons down the kraken's throat, and a backflip above the clouds.
  let pw18r = null;
  function pw18rSail(v, t) {
    const S = pw18r || (pw18r = { sea: rshipFresh(8900), kr: Object.assign(rshipFresh(22965), { arms: [], furl: 0 }), sky: Object.assign(rshipFresh(24000), { furl: 0.7 }) }), part = t < 2.7 ? 0 : t < 6.1 ? 1 : 2, u = t - [0, 2.7, 6.1][part], st = [S.sea, S.kr, S.sky][part], s = st.s, Q = st.q, A = v.t, E = v.ease.inOut;
    const scene = (name, fl) => { const cv = pw18Scene(name), z = Cam.z, up = (RSHIP.SEA - 160 - Cam.y - 270 / z) * z * 0.16; ctx.drawImage(cv, 0, Math.min(0, up - 60), 960, 660); void fl; };
    for (const q of Q) { q.h = 0; q.vh = 0; q.dir = 0; q.vu = 0; q.joy = 0; q.sq = 0; } st.polly.t = 0; let cam;
    if (part === 0) { const R0 = st.C.R.find(r => r.k === 'reef' && r.x > 3000) || { x: 6000 }, k = v.seg(u, 0.75, 2.45), up = Math.sin(k * Math.PI); s.x = R0.x - 560 + u * 420; s.y = v.lerp((rshipSea(st, s.x - 150) + rshipSea(st, s.x + 150)) / 2 + 8, RSHIP.SEA + 6, v.seg(k, 0, 0.2)) - up * 235; s.a = u < 0.75 ? -0.16 * v.seg(u, 0.2, 0.75) : k < 1 ? -0.16 - 0.16 * v.seg(k, 0, 0.3) + 0.5 * E(k) : 0.18 * (1 - v.seg(u, 2.45, 2.7)); s.air = k > 0 && k < 1 ? 1 : 0; s.vx = 220; Q.forEach((q, i) => { q.u = v.lerp([-60, 70][i], -236 + i * 36, E(v.seg(u, 0, 0.55 + i * 0.1))); q.face = -1; if (u < 0.55 + i * 0.1) { q.vu = -190; q.dir = -1; } if (k > 0 && k < 1) { q.joy = 2; q.h = 12 * up + 3; q.vh = 60; } }); cam = { x: s.x + 40, y: RSHIP.SEA - 168 - up * 70, z: 0.94 }; }
    else if (part === 1) { const kr = st.kr || (st.kr = { x: -24, t: 0, hits: 7, bump: 0, hurt: 0, n: 0 }), fire = 1.25, boom = 1.85; s.x = 22965; s.y = rshipSea(st, s.x) + 6; s.a = Math.sin(A * 1.3) * 0.03; s.vx = 0; kr.t = u; kr.s = u < boom ? 'gulp' : 'mad'; kr.bump = u < boom ? 0 : Math.max(0, 1 - (u - boom) * 1.2); kr.hurt = u < boom ? 0 : 1; kr.full = 0; st.guns = true; st.mast = { s: 'broken', t: 9 }; Q.forEach((q, i) => { const c = st.cn[i]; q.u = v.lerp([-40, 40][i], c.u - 6, E(v.seg(u, 0, 0.6))); q.face = i ? 1 : -1; if (u < 0.6) { q.vu = q.face * 150; q.dir = q.face; } if (u > boom + 0.1) { q.joy = 2; q.h = Math.abs(Math.sin(u * 7 + i)) * 22; } c.kick = Math.max(0, 1 - Math.abs(u - fire) * 3) * (u > fire ? 1 : 0); c.hot = u > fire ? 1 : 0; }); st.shots = u > fire && u < fire + 0.5 ? st.cn.map(c => ({ kr: 1, u: c.u, t: u - fire, T: 0.5 })) : []; st.rain = 1; cam = { x: s.x - 6 + (u > boom && u < boom + 0.4 ? Math.sin(u * 90) * 6 : 0), y: RSHIP.SEA - 156, z: 1 }; }
    else { st.sky = { t: 2.2 + u, x0: 22965, y0: RSHIP.SEA }; st.zn = RSHIP_ZONES.find(z => z.k === 'sky'); st.mast = { s: 'broken', t: 9 }; s.x = 24000 + u * 560; s.y = RSHIP.SEA - 900 - Math.sin(v.seg(u, 0, 2.5) * Math.PI) * 60; s.a = -6.2832 * E(v.seg(u, 0.15, 1.75)); s.air = 1; Q.forEach((q, i) => { q.joy = 2; q.h = 14 + 8 * Math.sin(u * 5 + i * 2); q.vh = 40; q.u = [-60, 70][i]; }); cam = { x: s.x, y: s.y - 60, z: 0.86 }; }
    rshipShow(st, cam, A, scene); return [part, u];
  }
  definePreview('Runaway Ship', {
    blurb: 'Hang on aboard a ship with a mind of her own: leap the reefs, fire the cannons, and feed the kraken a surprise.',
    loop: 8.5, still: 4.1,
    draw(v, t) {
      const ctx = v.ctx; ctx.save(); ctx.scale(v.W / 960, v.W / 960); const [part, u] = v.game(() => pw18rSail(v, t)); ctx.restore();
      if (part === 1) { if (u > 1.25 && u < 1.5) for (const x of [118, 206]) v.glow(x, 76, 26, '#ffe9a0', 1 - (u - 1.25) / 0.25); if (u > 1.85 && u < 2.9) { const k = v.ease.out(v.seg(u, 1.85, 2.1)); v.glow(153, 52, 60 * k, '#ffcf7a', 0.6 * (1 - v.seg(u, 2.2, 2.5))); v.label('Kaboom!', 153, 58, 26 * k, '#fff2c0'); } }
      if (part === 0 && u > 1 && u < 2.1) v.label('Whee!', 92, 40, 17 * v.ease.out(v.seg(u, 1, 1.2)), '#fff2c0');
      const w = Math.max(1 - (8.5 - t) / 0.16, 1 - Math.abs(t - 2.7) / 0.14, 1 - Math.abs(t - 6.1) / 0.14, 0); if (w > 0) { ctx.fillStyle = `rgba(240,250,255,${Math.min(1, w)})`; ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 18-1 Runaway Ship preview -----
  //
  //
  //
  // ----- BEGIN 18-2 Grapple & Zip preview -----
  // The real chase, moved by hand: down a line past the gulls, out over the sea on the Queen's own feet, and down with a mast.
  let pw18z = null;
  function pw18zChase(v, t) {
    if (!pw18z) { pw18z = [gzipFresh(5400), gzipFresh(27000), gzipFresh(40500)]; for (const s of pw18z) { s.lead = 0; s.t = 0; } } const part = t < 2.9 ? 0 : t < 6.1 ? 1 : 2, u = t - [0, 2.9, 6.1][part], st = pw18z[part], C0 = st.C, A = v.t + 20, Q = st.q, n = st.qn; let cam;
    const scene = name => { const up = clamp((GZIP_LOOKS[['cliffs', 'ride', 'wreck'][part]].fl + 120 - Cam.y - 540 / Cam.z) * 0.08, 0, 60); ctx.drawImage(pw18Scene(name), 0, up - 60, 960, 660); };
    for (const q of Q) Object.assign(q, { joy: 0, sq: 0, sw: 0, stun: 0, aim: null, t: 9, face: 1, held: 0 });
    if (part === 0) { // hop and shoo down the long line
      const s = C0.S.find(s => s.k === 'rope' && s.x0 === 5350), X = 5470 + u * 372, O = C0.O.filter(o => o.s === s.id), off = 0.52; O.forEach(o => { st.ob[o.i] = o.k === 'gull' && u > off ? A - (u - off) : 0; }); st.ci = 0;
      Q.forEach((q, i) => { q.x = X - i * 118; q.vx = 380; const y0 = gzipY(st, s, q.x) + GZIP.hang, k = v.seg(q.x, 6262 - 150, 6262 + 130); q.on = s.id; if (k > 0 && k < 1) { q.s = 'air'; q.vy = -300 + k * 600; q.y = y0 - Math.sin(k * Math.PI) * 118; q.joy = k > 0.3 ? 0.3 : 0; } else { q.s = 'rope'; q.y = y0; q.a = Math.atan((gzipY(st, s, q.x + 9) - gzipY(st, s, q.x - 9)) / 18); } }); if (u > 0.3 && u < 0.66) Q[0].sw = u - 0.3; if (u > 0.66 && u < 1.4) Q[0].joy = 0.6; for (const c of C0.C) if (c.x > 5300 && c.x < 7000) st.got[c.i] = c.x < X + 12 ? 1 : 0; Object.assign(n, { s: 'lead', t: 9, x: X + 372 + Math.sin(u * 2) * 20, y: Q[0].y - 150 + Math.sin(u * 3) * 16, a: 0.04, open: u > 1.5 && u < 2.3 ? 1 : 0.1, chest: true }); cam = { x: X + 150, y: gzipY(st, s, X) - 66, z: 1.06 }; }
    else if (part === 1) { // up for the needle, down under the kite
      const x = GZIP.r0 + 560 + u * 306, y = gzipQueenY(x), up = Math.sin(v.seg(u, 0.55, 1.75) * Math.PI), dn = v.ease.inOut(v.seg(u, 1.7, 2.2)); st.ride = { s: 'go', x, y, hi: 1, tug: 0, heave: null, t: 9 }; st.ci = 0; Object.assign(n, { s: 'ride', t: 9, x, y, a: Math.cos((x - GZIP.r0) / 520) * 0.2, open: u > 2.3 ? 1 : 0.1, chest: true }); Q.forEach((q, i) => { const L = 236 + i * 26 - up * 104 + dn * 80, th = -0.3 + Math.sin(u * 2.6 + i * 0.5) * 0.3; Object.assign(q, { s: 'bird', L, th, x: x + (i ? 26 : -26) + Math.sin(th) * L, y: y + 92 + Math.cos(th) * L + 34, a: -th, vx: 322, joy: u > 0.9 ? 1 : 0 }); }); for (const c of C0.C) if (c.x > GZIP.r0 && c.x < GZIP.r0 + 2400) st.got[c.i] = c.x < x - 20 ? 1 : 0; cam = { x: x + 140, y: y + 146, z: 0.87 }; }
    else { // timber!
      const m = st.masts[2], T = v.lerp(0.2, 2.5, v.seg(u, 0.35, 2.75)), M = GZIP_MAST[2]; m.s = 'fall'; m.t = u < 0.35 ? -0.1 : T; const a = gzipMastA(st, 2), x = M.x + Math.cos(a) * M.L, y = M.y - Math.sin(a) * M.L; Object.assign(n, { s: 'sulk', t: 9, x: 0, y: 0 }); st.sf[gzipMastSurf(st, 2).id] = { x0: x - 95, x1: x + 95, y0: y, y1: y }; Q.forEach((q, i) => { const o = i ? 34 : -30; Object.assign(q, { s: 'cling', x: x + Math.cos(a - 1.5708) * o, y: y - Math.sin(a - 1.5708) * o, a: 1.5708 - a, joy: T > 1 ? 1 : 0 }); }); Object.assign(st.chest, { s: 'slide', x: x + Math.cos(a - 1.5708) * 2, y: y - Math.sin(a - 1.5708) * 2, a: 1.5708 - a }); cam = { x: v.lerp(x + 40, 41560, 0.4), y: v.lerp(y, 1300, 0.3) + 60, z: 0.72 }; }
    gzipShow(st, cam, A, scene); return [part, u];
  }
  definePreview('Grapple & Zip', {
    blurb: 'A giant gull has your treasure! Ride the ropes, swing on your hooks, hang on to her feet and ride a mast down to get it back.',
    loop: 8.9, still: 4.4,
    draw(v, t) {
      const c = v.ctx; c.save(); c.scale(v.W / 960, v.W / 960); const [part, u] = v.game(() => pw18zChase(v, t)); c.restore();
      if (part === 0 && u > 0.5 && u < 1.5) v.label('Shoo!', 170, 52, 17 * v.ease.out(v.seg(u, 0.5, 0.7)), '#fff2c0'); if (part === 1 && u > 1 && u < 2.2) v.label('Hold on!', 220, 40, 17 * v.ease.out(v.seg(u, 1, 1.2)), '#fff2c0'); if (part === 2 && u > 0.35 && u < 1.9) v.label('Timber!', 214, 46, 24 * v.ease.out(v.seg(u, 0.35, 0.6)), '#fff2c0');
      const w = Math.max(1 - (8.9 - t) / 0.16, 1 - Math.abs(t - 2.9) / 0.14, 1 - Math.abs(t - 6.1) / 0.14, 0); if (w > 0) { c.fillStyle = `rgba(255,246,226,${Math.min(1, w)})`; c.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 18-2 Grapple & Zip preview -----
  //
  //
  //
  // ----- BEGIN 18-3 Tide Pool Dig preview -----
  // Three moments with the level's own paintings: the chest comes up and King Pinch takes it; the gold boat rides the water
  // up the shaft while Pip digs through its floors; a bucket in his face, and over he goes.
  const pw18Pen = f => c => { const u = Quill.pure; Quill.pure = true; try { f.call(TPART, Quill.raw(c)); } finally { Quill.pure = u; } };
  // a painting of the level, small; (x, y) in preview px, its own px are half of that
  const pw18Tp = (v, key, box, f, x, y, o = {}) => v.pic('tp' + key, box, pw18Pen(f), x, y, o.k || 0.5, o);
  // the part of a picture between x0 and x1 (y0, y1), all in preview px
  const pw18In = (v, x0, y0, x1, y1, f) => { const c = v.ctx; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); f(); c.restore(); };
  const pw18King = (v, k, x, gy) => { const c = v.ctx; c.save(); c.translate(x, gy); c.scale(0.56, 0.56); v.game(() => TPART.king({ done: k.done ? 1 : 0 }, Object.assign({ s: 'walk', t: v.t, tx: x, side: 1, up: [0.4, 0.4], sink: 0, tilt: 0, look: 0, wet: 0 }, k), 0, 0, v.t)); c.restore(); };
  // sea water from y down, with the pen's line on it
  const pw18Water = (v, x, y, w, h, t, a = 0.86) => { const c = v.ctx, K = SeaPen.P.day, g = c.createLinearGradient(0, y, 0, y + Math.max(40, h)), f = q => y + Math.sin(q * 0.13 + t * 4) * 0.9 + Math.sin(q * 0.31 - t * 3) * 0.5, L = []; for (let q = 0; q <= w; q += 5) L.push(x + q, f(x + q)); g.addColorStop(0, rgbaOf(K.mid, a)); g.addColorStop(0.35, rgbaOf(K.deep, a)); g.addColorStop(1, rgbaOf(K.dark, Math.min(1, a + 0.08))); c.fillStyle = g; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i < L.length; i += 2) c.lineTo(L[i], L[i + 1]); c.lineTo(x + w, y + h); c.fill(); v.game(() => { Quill.lines(ctx, [L.map((q, i) => i & 1 ? q + 1.5 : q)], 1.6, rgbaOf(K.line, 0.5), { smooth: true, a: 0, b: 0, wob: 0 }); Quill.lines(ctx, [L], 1.5, K.foam, { smooth: true, a: 0, b: 0, wob: 0 }); }); };
  const pw18Tool = (v, id, x, y, a = 0, full = 0) => id ? pw18Tp(v, 'bucket' + full, [-15, -16, 15, 20], TPART.bucket(full), x, y, { rot: a, k: 0.84 }) : pw18Tp(v, 'shovel', [-13, -28, 13, 28], TPART.shovel, x, y, { rot: a, k: 0.84 });
  const pw18Drops = (v, x, y, u, n, k = 1) => { const K = SeaPen.P.day; v.game(() => { const L = []; for (let i = 0; i < n; i++) { const a = -1.57 + (i / (n - 1) - 0.5) * 2.4, at = q => [x + Math.cos(a) * 60 * q * k, y + Math.sin(a) * 60 * q * k + 110 * q * q * k]; L.push([...at(Math.max(0, u - 0.09)), ...at(u)]); } ctx.save(); ctx.globalAlpha *= Math.min(1, (1 - u) * 3); Quill.lines(ctx, L, 3.4 * k + 0.8, rgbaOf(K.deep, 0.7), { a: 0.7, b: 0, wob: 0 }); Quill.lines(ctx, L, 2.4 * k + 0.4, K.foam, { a: 0.7, b: 0, wob: 0 }); ctx.restore(); }); };
  const pw18Gush = (v, x, y, a) => pw18Tp(v, 'gush', [-58, -20, 42, 20], q => TPART.gush(q, 0), x, y, { rot: a, k: 0.42 });
  // lumps of sand (or splinters of a floor) that fly up from (x, y): u 0..1
  const pw18Clods = (v, x, y, t, n, w = 24) => { const c = v.ctx; for (let i = 0; i < n; i++) { const u = (t * 2.3 + i / n) % 1; c.save(); c.translate(x + (v.rand(i + 3) - 0.5) * 2 * w * u, y - 46 * u + 70 * u * u); c.rotate(i + u * 7); c.fillStyle = ['#d8ba82', '#a9804f', '#f0dcae'][i % 3]; c.strokeStyle = '#4a3226'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-2.4, -1); c.lineTo(0.4, -2.3); c.lineTo(2.5, 0); c.lineTo(0, 2.1); c.closePath(); c.fill(); c.stroke(); c.restore(); } };
  const pw18Sand = (v, x0, y0, x1, y1) => pw18In(v, x0, y0, x1, y1, () => { for (let x = Math.floor(x0 / 45) * 45; x < x1; x += 45) for (let y = Math.floor(y0 / 45) * 45; y < y1; y += 45) pw18Tp(v, 'grain', [0, 0, 90, 90], c => TPART.grain(c, 0, 0), x, y); });
  definePreview('Tide Pool Dig', {
    blurb: 'Pip digs, Bo bails! Chase the giant crab that stole the treasure through pools, a wreck and a flooded cave.',
    loop: 8.4, still: 1.95,
    draw(v, t) {
      const c = v.ctx, S = 1.05, E = v.ease;
      if (t < 2.8) { // the beach
        const gy = 134, x0 = 96, x1 = 142, dig = v.seg(t, 0, 0.9), top = gy + 34 * dig, king = E.out(v.seg(t, 1.35, 1.65)) - E.in(v.seg(t, 2.4, 2.75)), rise = E.out(v.seg(t, 0.95, 1.35)), kx = 226; v.scene('tpShore', 30 + t * 2, { y: 2 });
        pw18Tp(v, 'camp', [-74, -100, 80, 16], TPART.camp, 44, gy + 1, { k: 0.62 }); pw18Tp(v, 'palm', [-120, -190, 120, 14], q => QB.tree(q, 0, 0, 160, { leaf: '#7d9150', trunk: '#75593f' }, 3, 'palm'), 292, gy + 3, { k: 0.62 });
        if (king > 0.02) pw18King(v, { s: 'steal', sink: 1 - king, up: [1, 0.5 + 0.3 * Math.sin(t * 9)], look: -1 }, kx, gy + 1); v.ground(gy);
        c.fillStyle = '#4b3a30'; c.fillRect(x0, gy + 1, x1 - x0, 60); c.fillStyle = 'rgba(20,14,14,0.35)'; c.fillRect(x0, gy + 1, 5, 60); if (t > 0.5) pw18Water(v, x0, gy + 34 - 24 * v.seg(t, 0.5, 1.4), x1 - x0, 40, t); pw18Sand(v, x0, top, x1, 182); v.game(() => Quill.lines(ctx, [[x0, top + 0.6, x0 + 14, top - 0.4, x0 + 32, top + 0.8, x1, top]], 1.4, '#4a3226', { smooth: true, a: 0, b: 0 }));
        if (king > 0.02) pw18Tp(v, 'ridge', [-90, -38, 90, 6], TPART.mound, kx, gy + 1, { k: 0.5 });
        if (t > 0.95) { const u = E.inOut(v.seg(t, 1.5, 1.8)), cx = v.lerp((x0 + x1) / 2, kx - 60, u), cy = v.lerp(gy + 28 - rise * 40, gy - 78, u) + (1 - king) * (t > 2.3 ? 90 : 0); pw18In(v, 0, 0, 320, t > 2.3 ? gy : 180, () => pw18Tp(v, 'chest', [-45, -80, 45, 10], q => SeaPen.chest(q, 0, 0, 62, 0), cx, cy, { k: 0.62 })); if (rise > 0.5 && u < 1) v.sparkle(cx + 8, cy - 18, v.seg(t, 1.1, 1.5)); }
        const out = E.out(v.seg(t, 0.95, 1.2)), px = v.lerp((x0 + x1) / 2, 74, out), py = t < 0.95 ? top : gy - v.hop(v.seg(t, 0.95, 1.25), 26), bx = 52 - out * 12, thr = t > 0.62 && t < 0.95, wow = king > 0.2 ? 'wow' : 'happy';
        v.shadow(bx, gy, 11); v.hero(1, bx, gy, { s: S, face: thr ? -1 : 1, mood: wow }); v.hero(0, px, py, { s: S, face: 1, mood: wow }); pw18Tool(v, 1, bx + (thr ? -13 : 13), gy - 13, thr ? -0.9 : 0, t > 0.35 && t < 0.62 ? 1 : 0); pw18Tool(v, 0, px + 13, py - 11, t < 0.95 ? 0.6 + Math.sin(t * 22) * 0.7 : 0.4);
        if (t < 0.95) pw18Clods(v, px, py - 4, t, 8); if (thr) { const u = (t - 0.62) / 0.33; pw18Gush(v, bx - 18 - u * 34, gy - 22 - 26 * u + 40 * u * u, 3.5 - u * 1.2); } if (t > 1.7 && t < 2.6) v.label('Mine! Ha ha!', kx + 28, 20, 14, v.c.gold);
      } else if (t < 5.6) { // up the shaft
        const u = t - 2.8, by = 130 - Math.sin(u * 2.3) * 3, sc = u * 62, x0 = 104, x1 = 216; v.scene('tpGrotto', 40, { y: -8 });
        // two floors of sand on old boards come down to them; Pip digs through
        for (const [a, b] of [[0.35, 1.0], [1.55, 2.2]]) { const y = Math.min(80, 80 - (a - u) * 92), broke = u > b, dug = v.seg(u, a, b) * 26; if (u > a - 0.95 && u < b + 0.5) { const yy = broke ? 80 + (u - b) * 92 : y; pw18Tp(v, 'fbeam', [-6, -8, 230, 24], TPART.beam(224), x0, yy, {}); const hx = 160, flr = (p, q) => { if (q <= p) return; pw18Sand(v, p, yy - 34, q, yy - 7); pw18In(v, p, yy - 8, q, yy + 1, () => pw18Tp(v, 'fboard', [0, -16, 224, 2], q2 => { QB.boards(q2, 0, -16, 224, 17, '#8f6a48', 3, { row: 8.4, nails: 1 }); Quill.lines(q2, [[0, -16, 224, -16], [0, 1, 224, 1]], 1.6, '#241712', { a: 0, b: 0 }); }, x0, yy)); v.game(() => Quill.lines(ctx, [[p, yy - 34, (p + q) / 2, yy - 35, q, yy - 34]], 1.3, '#4a3226', { smooth: true, a: 0, b: 0 })); }; flr(x0, hx - dug); flr(hx + dug, x1); if (!dug) flr(hx - 1, hx + 1); } if (u > a && u < b + 0.3) pw18Clods(v, 160, Math.min(84, y + 4), u, 9, 34); if (u > b && u < b + 0.55) v.label('Through!', 160, 50, 16, v.c.gold); }
        // the rock on both sides, with what it has kept
        for (const s of [0, 1]) for (let k = -1; k < 3; k++) { const y = k * 96 + (sc + s * 40) % 96, n = Math.floor((sc + s * 40) / 96) - k; pw18In(v, s ? x1 : 0, 0, s ? 320 : x0, 180, () => { pw18Tp(v, 'wall' + (n & 1), [-4, -4, 216, 200], q => { for (let j = 0; j < 3; j++) SeaPen.rock(q, SeaPen.poly([-6, j * 64 - 1, 60, j * 64 + 3, 140, j * 64 - 2, 216, j * 64 + 2, 216, j * 64 + 64, -6, j * 64 + 64]), { col: ['#7d6855', '#6f5b4b', '#87705a'][(j + (n & 1)) % 3], seed: j * 3 + (n & 1) + 4, wet: 0, bed: 12 }); }, s ? x1 : 0, y, {}); if ((n + s) & 1) { const id = ['ammonite', 'bones', 'chest'][(n * 2 + s + 6) % 3]; pw18Tp(v, 'fos' + id, [-60, -50, 60, 50], TPART.fossil(id, 52), s ? x1 + 52 : 52, y + 50, { k: 0.56 }); } }); const g = c.createLinearGradient(s ? x1 : x0, 0, s ? x1 + 14 : x0 - 14, 0); if (!k) { g.addColorStop(0, 'rgba(20,14,16,0.55)'); g.addColorStop(1, 'rgba(20,14,16,0)'); c.fillStyle = g; c.fillRect(s ? x1 : x0 - 14, 0, 14, 180); } }
        v.game(() => Quill.lines(ctx, [[x0, -4, x0 + 1, 60, x0 - 0.6, 120, x0, 184], [x1, -4, x1 - 1, 70, x1 + 0.6, 130, x1, 184]], 1.8, '#241a18', { a: 0, b: 0 }));
        pw18Water(v, x0, by + 6, x1 - x0, 60, t, 0.7); const cl = u > 1.0 && u < 1.7 ? Math.sin(v.seg(u, 1.0, 1.7) * 3.14) : 0; if (cl) { c.save(); c.translate(182, by + 40 - cl * 50); c.scale(0.6, 0.6); v.game(() => TPART.clawAt(0, 0, 0.1, 1, 0.3)); c.restore(); }
        const px = 138 + Math.sin(u * 5) * 5, bx = cl ? 160 : 181, q = (u * 1.7) % 1; v.hero(0, px, by, { s: S * 0.95, face: 1, mood: 'fierce', shadow: false }); v.hero(1, bx, by, { s: S * 0.95, face: 1, mood: cl ? 'wow' : 'happy', shadow: false }); pw18Tp(v, 'boat', [-32, -40, 184, 50], TPART.boat, 160 - 53, by, { k: 0.7 });
        pw18Tool(v, 0, px + 10, by - 24, 3.14 + Math.sin(u * 22) * 0.5); pw18Tool(v, 1, bx + 13, by - 14 - Math.sin(q * 3.14) * 7, q * 1.4, q < 0.4 ? 1 : 0); if (q > 0.35) pw18Drops(v, bx + 24, by - 16, (q - 0.35) / 0.65, 7, 0.55); pw18Water(v, x0, by + 15, x1 - x0, 60, t + 1, 0.8);
      } else { // the last fight
        const u = t - 5.6, gy = 146, hit = 0.75, fall = 1.75, kx = 212, daze = u > hit, over = E.out(v.seg(u, fall, fall + 0.3)); v.scene('tpSunset', 60 + t * 2, { y: 8 }); pw18Tp(v, 'palm2', [-120, -190, 120, 14], q => QB.tree(q, 0, 0, 160, { leaf: '#6f7c46', trunk: '#6b5340' }, 2, 'palm'), 26, gy + 3, { k: 0.72 });
        v.ground(gy); pw18Sand(v, 44, gy, 320, 182); v.game(() => Quill.lines(ctx, [[44, gy, 100, gy - 0.8, 180, gy + 0.6, 260, gy - 0.5, 322, gy]], 1.6, '#4a3226', { smooth: true, a: 0, b: 0 }));
        pw18King(v, { s: over ? 'fall' : daze ? 'daze' : 'rise', up: daze ? [0.5 + 0.2 * Math.sin(u * 14), 0.5 + 0.2 * Math.cos(u * 14)] : [Math.min(1, u * 2), 0.2], look: -1, wet: daze && u < hit + 1 ? 1 : 0, tilt: over ? over * 2.2 : daze ? v.seg(u, 1.0, fall) * 0.14 : 0 }, kx, gy + 1);
        const px = v.lerp(64, 144, E.inOut(v.seg(u, 0.7, 1.05))) - over * 20, bx = 88, joy = over ? 'joy' : 'fierce', h = over ? 1 : 0, py = gy - h * v.hop(v.phase(u + 0.2, 0.5), 12), by = gy - h * v.hop(v.phase(u, 0.5), 12); v.shadow(px, gy, 11); v.shadow(bx, gy, 11); v.hero(1, bx, by, { s: S, face: 1, mood: joy }); v.hero(0, px, py, { s: S, face: 1, mood: joy }); pw18Tool(v, 1, bx + 15, by - 13, u > 0.35 && u < 0.6 ? 1.3 : 0, u < 0.38 ? 1 : 0); pw18Tool(v, 0, px + 14, py - 10, u > 1 && u < fall ? 0.7 + Math.sin(u * 26) * 0.8 : 0.4);
        if (u > 0.38 && u < hit) { const q = (u - 0.38) / (hit - 0.38); pw18Gush(v, v.lerp(104, kx - 16, q), v.lerp(gy - 22, gy - 66, q) - Math.sin(q * 3.14) * 22, -0.7 + q * 1.1); } if (u > hit && u < hit + 0.5) pw18Drops(v, kx - 8, gy - 70, (u - hit) / 0.5, 13, 1.1);
        if (u > 1 && u < fall) pw18Clods(v, px + 20, gy - 2, u, 8); if (over) { v.label('Timber!', 160, 30, 19, v.c.gold); const q = v.seg(u, fall, fall + 0.9); if (q < 1) for (let i = 0; i < 9; i++) { c.save(); c.translate(kx - 40 + (i - 4) * 28 * q, gy - 30 - 90 * q + 130 * q * q + (i % 3) * 5); c.scale(0.5, 0.5); v.game(() => SeaPen.coinAt(0, 0, t + i)); c.restore(); } }
      }
    },
  });
  // ----- END 18-3 Tide Pool Dig preview -----
  //
  //
  //
  // ----- BEGIN 18-4 Plank Duel preview -----
  // Three of the five rounds, moved by hand: the plank a shark bites shorter, the deck between the guns, and the last mast,
  // where Bo's golden cutlass sends Pip home on a shark's back.
  let pw18d = null;
  const pw18dNew = (key, n) => { const st = {}; MODES.plankduel.setup(st, { grid: [] }); return Object.assign(st, { n, P: pduelPlace(key), q: [pduelNew(0, 1), pduelNew(1, 1)], gold: n === 5, lock: null, lost: -1, intro: 9, age: 0, sea: PDUEL_PLACES[key].sea }); };
  function pw18dFight(v, t) {
    if (!pw18d) pw18d = [pw18dNew('plank', 1), pw18dNew('deck', 2), pw18dNew('mast', 5)]; const part = t < 3 ? 0 : t < 5.9 ? 1 : 2, u = t - [0, 3, 5.9][part], st = pw18d[part], P = st.P, [p, b] = st.q, A = v.t, E = v.ease.inOut, S = v.seg, L = v.lerp, word = (from, len) => v.ease.out(S(u, from, from + 0.16)) * (u < from + len ? 1 : 0); let cam, say = null, over = null;
    for (const q of st.q) Object.assign(q, { h: 0, vh: 0, v: 0, s: 'stand', sw: null, low: false, stun: 0, wob: 0, win: 0, mood: 0, sq: 0, zap: 0, down: 0, face: q.k ? -1 : 1 }); const swing = (q, from, h, w = 0.3) => { const s = u - from; if (s > 0 && s < w + 0.3) q.sw = s < w ? { s: 'wind', t: s, w, h, kind: '' } : s < w + 0.1 ? { s: 'hit', t: s - w, w, h, kind: '' } : { s: 'rec', t: s - w - 0.1, w, rec: 0.2, h, kind: '' }; };
    st.lock = null; st.wet = null; st.flash = 0; P.balls = []; P.bolts = []; P.bite = null; st.gun = [0, 0];
    if (part === 0) { // the swords lock, a shove, and a shark comes up under the end
      P.y = P.D.y + Math.sin(A * 1.7) * 5; P.a = Math.sin(A * 1.5) * 0.02 + 0.05 * S(u, 1.3, 1.9) - 0.03 * S(u, 2.3, 2.9); P.E = u < 2.4 ? 300 : 254; P.E0 = 300; p.u = L(-110, -20, E(S(u, 0, 0.5))) + 40 * S(u, 1.32, 1.45); p.v = u < 0.5 ? 200 : 0; const fly = S(u, 1.32, 1.8), hop = S(u, 2.1, 2.8); b.u = u < 1.32 ? L(170, 74, E(S(u, 0, 0.5))) : L(L(74, 232, v.ease.out(fly)), 112, hop); b.v = u < 0.5 ? -200 : 0; b.h = Math.sin(fly * 3.14159) * 34 + Math.sin(hop * 3.14159) * 128; b.vh = hop > 0 && hop < 1 ? 500 * (1 - hop * 2) : 0; swing(p, 0.42, 'hi'); swing(b, 0.42, 'hi'); if (u > 0.76 && u < 1.32) st.lock = { h: 'hi', s: 0 }; if (u > 1.32 && u < 1.95) b.stun = 0.4; if (u > 1.4 && u < 2) p.mood = 1;
      if (u > 0.7) P.bite = { t: u - 0.68, done: u > 2.4 ? 1 : 0 }; cam = { x: L(700, 772, E(S(u, 1.2, 2))), y: 1880, z: 1.24 }; say = [['Clang!', 0.78, 0.5, 212, 58, '#fff2c0'], ['Shove!', 1.34, 0.6, 196, 46, '#ffffff'], ['Chomp!', 2.42, 0.56, 268, 40, v.c.gold]];
      over = () => { const k = S(u, 2.4, 2.95); if (k > 0 && k < 1) for (let i = 0; i < 9; i++) { const a = i * 2.2; ctx.save(); ctx.translate(P.x + 276 + Math.cos(a) * 90 * k, P.y - Math.abs(Math.sin(a * 1.7)) * 130 * k + 220 * k * k); ctx.rotate(k * 8 + i); ctx.fillStyle = i & 1 ? '#c79a64' : '#8a5f40'; ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.rect(-8, -3.4, 16, 6.8); ctx.fill(); ctx.stroke(); ctx.restore(); } };
    } else if (part === 1) { // hop the low ball; Bo ducks the high one and Pip bats it back over the pair of ears into the gun
      p.u = -96; b.u = 100; const V1 = 900, x1 = -440 + (u - 0.45) * V1, h0 = (440 - 96) / V1 + 0.45, h1 = (440 + 100) / V1 + 0.45, hop = (q, at) => { const k = S(u, at - 0.26, at + 0.26); q.h = Math.sin(k * 3.14159) * 96; q.vh = k > 0 && k < 1 ? 500 * (1 - k * 2) : 0; }; hop(p, h0); hop(b, h1); if (u < 0.45) P.balls.push({ d: 1, h: 'lo', t: u + 0.5, wait: 0.95, u: -440, v: V1, y: 17 }); else if (x1 < 460) P.balls.push({ d: 1, h: 'lo', t: 2, wait: 1, u: x1, v: V1, y: 17 }); if (u > 0.45) { st.gun[0] = Math.max(0, 1 - (u - 0.45) * 1.6); st.gunH[0] = 'lo'; }
      const V2 = 900, f2 = 1.5, hit = f2 + (440 + 14) / V2, x2 = u < hit ? 440 - (u - f2) * V2 : -14 + (u - hit) * V2 * 1.2; if (u > 0.95 && u < f2) P.balls.push({ d: -1, h: 'hi', t: u - 0.95 + 0.3, wait: f2 - 0.95 + 0.3, u: 440, v: -V2, y: 68 }); else if (u >= f2 && x2 < 460) P.balls.push({ d: -1, h: 'hi', t: 2, wait: 1, u: x2, v: u < hit ? -V2 : V2, y: 68 }); if (u > f2) { st.gun[1] = Math.max(0, 1 - (u - f2) * 1.6); st.gunH[1] = 'hi'; } b.low = u > 1.5 && u < 2.5; swing(p, hit - 0.36, 'hi'); if (u > 2.35) p.mood = 1; cam = { x: 1800, y: 1540, z: 0.98 }; say = [['Hop!', 0.72, 0.5, 118, 48, '#d9ff9a'], ['Smash!', hit, 0.6, 104, 58, v.c.gold]]; const end = hit + 454 / (V2 * 1.2);
      over = () => { const k = S(u, end, end + 0.5); if (k > 0 && k < 1) { SeaPen.flash(P.x + 462, P.y - 68, 34 * (1 - k), 1 - k); for (let i = 0; i < 6; i++) SeaPen.puff(P.x + 456 - i * 9, P.y - 70 + (i % 3 - 1) * 14, 24, k, i, SeaPen.SMOKE, 0.9); } };
    } else { // the last mast: lightning, the golden cutlass, and a wet way home
      const hit = 1.12, k = u - hit, y0 = P.y - 6; P.a = 0.07 * Math.sin(u * 2.2 + 0.5); const dash = S(u, 0.94, hit); b.u = L(150, 8, dash); p.u = L(-110, -62, E(S(u, 0.15, 0.7))); p.v = u > 0.15 && u < 0.7 ? 90 : 0; if (u > 0.35 && u < 0.94) b.sw = { s: 'charge', t: u, w: 0.3, h: 'hi', kind: '' }; else if (dash > 0 && k < 0.12) b.sw = { s: 'dash', t: 0.1, w: 0.3, h: 'hi', kind: 'dash' }; if (k > 0.3) b.win = 1; const zap = S(u, 0.2, 0.48); if (u > 0.2 && u < 0.48) { P.bolts.push({ u: 236, t: 1.35 + zap * 0.26, done: 1 }); st.flash = 0.8 * (1 - zap); }
      if (k > 0) { const T = 0.62, m = Math.min(1, k / T); Object.assign(p, { s: 'fall', x: P.x - 62 - 250 * m, y: y0 - 420 * k + 1050 * k * k, fy: -420 + 2100 * k, rot: -k * 8, down: k > T ? 1 : 0 }); if (k > T - 0.4) st.wet = { k: 0, x: P.x - 312, t: k - T + 0.36, hole: false }; if (st.wet && st.wet.t < 0.5) st.wet = null; over = () => { const d = S(k, T, T + 0.6), x = P.x - 312; if (d > 0 && d < 1) { SeaPen.drops(x, st.sea, 120, d, 16, rshipWater('pdStorm'), 3); for (let i = 0; i < 7; i++) SeaPen.foam(x + (i - 3) * 20, st.sea + 6 - Math.sin(d * 3.14) * (46 - Math.abs(i - 3) * 12), 22, i, rshipWater('pdStorm'), 1 - d); } }; }
      cam = { x: L(2060, 1960, E(S(k, 0.1, 0.8))), y: 486, z: 1.06 }; say = [['THWACK!', hit, 0.62, 96, 52, v.c.gold]];
    }
    for (const q of st.q) { if (q.s !== 'fall') [q.x, q.y] = pduelPos(st, q.u, q.h); st.t = A; [q.hx, q.hy, q.sa] = pduelArm(st, q); q.kx = 1; }
    pduelShow(st, cam, A, name => { const cv = pw18Scene(name); ctx.drawImage(cv, 0, 0, 960, 540); }, over); return say.map(([w, from, len, x, y, col]) => [w, x, y, word(from, len), col]);
  }
  definePreview('Plank Duel', {
    blurb: 'A sword fight all over a sinking treasure ship! Swing high or low, block, hop, and bonk the other one into the sea.',
    loop: 8.8, still: 1.1,
    draw(v, t) {
      const c = v.ctx; c.save(); c.scale(v.W / 960, v.W / 960); const words = v.game(() => pw18dFight(v, t)); c.restore(); for (const [w, x, y, k, col] of words) if (k > 0) v.label(w, x, y, 19 * k, col);
      const w = Math.max(1 - (8.8 - t) / 0.16, 1 - Math.abs(t - 3) / 0.14, 1 - Math.abs(t - 5.9) / 0.14, 0); if (w > 0) { c.fillStyle = `rgba(30,24,26,${Math.min(1, w)})`; c.fillRect(0, 0, v.W, v.H); }
    },
  });
  // ----- END 18-4 Plank Duel preview -----
  //
  //
  //
}
