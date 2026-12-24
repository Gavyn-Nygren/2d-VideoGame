/* Pip & Bo - Level previews for World 23 Barnyard Fair (see js/previews/preview-core.js for how to write one).
   Every top-level name starts with pw23. The whole file is skipped when the preview engine isn't loaded yet. */
'use strict';

if (typeof definePreview === 'function') {
  // pen strokes on a strip of land: between f(x) + y0 and f(x) + y1, moved on by d. n strokes, l long
  const pw23hatch = (c, f, d, y0, y1, n, l, col, seed) => { const R = Brush.rng(seed); c.strokeStyle = col; c.lineCap = 'round'; for (const w of [0.7, 1.1]) { c.lineWidth = w; c.beginPath(); for (let i = 0; i < n / 2; i++) { const x = (((R(0, 344) - d) % 344) + 344) % 344 - 12, y = y0 + (y1 - y0) * R(), q = l * R(0.5, 1.2); c.moveTo(x, f(x) + y); c.quadraticCurveTo(x + q / 2, f(x + q / 2) + y - 0.8, x + q, f(x + q) + y + R(-0.6, 0.6)); } c.stroke(); } };
  // a rim of grass along f(x) + y, two greens, leaning blades; and the ink line under it
  const pw23grass = (c, f, d, t, y, h, cols, seed) => { const R = Brush.rng(seed); for (const [k, col] of cols.entries()) { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 1.2 - k * 0.2; c.beginPath(); for (let i = 0; i < 150; i++) { const x = (((R(0, 344) - d) % 344) + 344) % 344 - 12, q = h * R(0.5, 1.1), a = R(-2.4, 2.4) + Math.sin(t * 2.4 + x * 0.05) * 0.7; c.moveTo(x, f(x) + y + 1.4); c.quadraticCurveTo(x + a * 0.2, f(x) + y - q * 0.6, x + a, f(x) + y - q); } c.stroke(); } };
  const pw23line = (c, f, y, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = -4; x <= 324; x += 6) c.lineTo(x, f(x) + y + Math.sin(x * 0.7) * 0.3); c.stroke(); };
  //
  //
  // On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands still
  // and shows its last whole picture (first of all a turning cart wheel), never a wagon without its tractor. (As pw39Whole of World 39.)
  const pw23Wheel = q => {
    q.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (const [w, col] of [[7, '#2e1c10'], [4, '#b98a55']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); q.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); q.stroke(); } }
    for (const [r, w, col] of [[26, 10, '#2e1c10'], [25, 5, '#a8703e'], [29, 2, '#8b8780']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke(); }
    q.fillStyle = '#c24a34'; q.strokeStyle = '#2e1c10'; q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 7, 0, 7); q.fill(); q.stroke();
  };
  const pw23Whole = (name, spec) => {
    const draw = spec.draw.bind(spec), loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
    definePreview(name, Object.assign(spec, { draw(v, t) {
      const c = v.ctx, cv = c.canvas, now = performance.now();
      if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
      const h = v.pw23 && v.pw23.name === name ? v.pw23 : (v.pw23 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 });
      if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
      // (every waiting card has its turn in each frame, a longer one each time, or nothing would ever be painted where drawing alone
      // takes all the time. But when one large picture has used up the frame, the other waiting cards leave theirs for the next)
      const waits = h.at >= 0 || !h.last && !h.done, u = mod(t - h.lag), full = waits && now > PV.until + 60;
      if (waits && !full) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
      const was = PV.busy; PV.busy = full; if (!full) draw(v, u); const missing = PV.busy; PV.busy = was || missing;
      if (!missing) {
        h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; h.done = true; return; } // (once round without a gap: no copies any more)
        if (!h.last) h.last = document.createElement('canvas');
        if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
        const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
      }
      h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
      if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
      else {
        const g = c.createRadialGradient(v.W / 2, v.H / 2, 10, v.W / 2, v.H / 2, 190); g.addColorStop(0, '#6a5136'); g.addColorStop(1, '#241c16'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
        PV.paced = false; v.pic('pw23wheel', [-36, -36, 36, 36], pw23Wheel, v.W / 2, v.H / 2, 0.9, { rot: now / 900 }); PV.paced = true;
      }
      c.restore();
    } }));
  };
  // ----- BEGIN 23-1 Tractor & Trailer preview -----
  // Pip drives, Bo rides the load. A goose throws a bale (0-3), the twister is behind them (3-5.4), over the clouds past the
  // moon (5.4-7.2), and into the barn at the fair: first prize for the King (7.2-9.4). Painted with the level's own RIDEKit.
  pw23Whole('Tractor & Trailer', {
    blurb: 'One tractor, one wobbly mountain of hay, one very proud pumpkin. Pip drives, Bo keeps it all on board!',
    loop: 9.4, still: 4.55,
    draw(v, t) {
      const c = v.ctx, E = v.ease, K = RIDEKit, pic = (k, l, p, x, y, s, o) => v.pic('pw23t' + k, l, p, x, y, s, o), part = t < 3 ? 0 : t < 5.4 ? 1 : t < 7.2 ? 2 : 3, u = t - [0, 3, 5.4, 7.2][part], S = 0.36;
      const thing = (kind, n, x, y, a = 0, s = 1, mood = 'happy') => (kind === 'king' ? pic('king' + mood, [-82, -130, 82, 58], q => K.king(q, mood), x, y, s, { rot: a }) : pic(kind + n, [-42, -46, 42, 34], q => K.load(q, kind, n), x, y, s, { rot: a }));
      const LOAD = [['bale', 0, -146, -19, 0], ['bale', 1, -84, -19, 0], ['sack', 1, -30, -20, 0], ['bale', 2, 26, -19, 0], ['crate', 0, 80, -21, 0], ['bale', 3, 136, -19, 0], ['pump', 0, -142, -57, 0.1], ['king', 0, -34, -86, 0], ['corn', 0, 54, -50, 0.2], ['coop', 1, 124, -59, -0.05], ['sack', 2, 86, -86, 0.2]];
      // the whole rig: x, y is the road between tractor and wagon
      const rig = (x, y, a, o = {}) => {
        const sh = o.shake || 0, W = [x - 146 * S * Math.cos(a), y - 146 * S * Math.sin(a)], T = [x + 146 * S * Math.cos(a), y + 146 * S * Math.sin(a)], loc = (R, X, Y, fn) => { c.save(); c.translate(R[0], R[1]); c.rotate(a); c.scale(S, S); c.translate(X, Y); fn(); c.restore(); }, spin = (o.dist || 0) / S;
        loc(W, 0, 0, () => { c.strokeStyle = '#3a3040'; c.lineWidth = 9; c.beginPath(); c.moveTo(190, -50); c.lineTo(200, -48); c.stroke(); pic('wagon', [-212, -180, 232, 14], q => K.wagon(q), 0, 0, 1); }); for (const X of [-112, 112]) loc(W, X, -25, () => pic('cw', [-28, -28, 28, 28], q => K.cartwheel(q, 25), 0, 0, 1, { rot: spin / 25 }));
        const n = o.n === undefined ? LOAD.length : o.n; for (let i = 0; i < n; i++) { const [k, m, X, Y, r] = LOAD[i], w = Math.sin(t * 17 + i * 2.3) * sh, up = o.up ? o.up * (12 + (i * 37) % 30 + (k === 'king' ? 22 : 0)) : 0; loc(W, X + w * 2, -62 + Y - Math.abs(w) * 3 - up, () => thing(k, m, 0, 0, r + w * 0.03 + (o.up ? Math.sin(i) * 0.3 * o.up : 0), 1, o.mood || 'happy')); }
        if (o.bo !== false) loc(W, o.bx || -34, (o.by === undefined ? -240 : o.by) - (o.up ? o.up * 64 : 0), () => { c.save(); c.translate(20, -16); c.rotate(o.fork === undefined ? -1.2 : o.fork); pic('fork', [-34, -24, 78, 24], q => K.fork(q), 0, 0, 0.92); c.restore(); v.hero(1, 0, 0, { s: 1.5, face: 1, mood: o.bm || 'joy', shadow: false, hands: o.hands || null }); });
        for (const [X, r, k] of [[-52, 44, 'a'], [58, 26, 'b']]) if (k === 'b') loc(T, X + 10, -r, () => pic('ty' + k, [-r * 1.1, -r * 1.1, r * 1.1, r * 1.1], q => K.tyre(q, r, '#ffc83c'), 0, 0, 1)); loc(T, 0, Math.sin(t * 40) * 0.8, () => { pic('tr', [-120, -166, 116, 6], q => K.tractor(q), 0, 0, 1); v.hero(0, -40, -112, { s: 1.5, face: 1, mood: o.pm || 'joy', shadow: false, hands: [[13, -12], [17, -9]] }); }); for (const [X, r, k] of [[-52, 44, 'a'], [58, 26, 'b']]) loc(T, X, -r, () => pic('ty' + k, [-r * 1.1, -r * 1.1, r * 1.1, r * 1.1], q => K.tyre(q, r, '#ffc83c'), 0, 0, 1, { rot: spin / r })); loc(T, 0, 0, () => pic('gd', [-118, -112, 24, 4], q => K.guard(q), 0, 0, 1));
        return { W, T };
      };
      const road = (f, m) => {
        const d = [t * 92, (t - 3) * 130, 0, 0][part], ink = Brush.dark(m[4], 0.5), g = c.createLinearGradient(0, 128, 0, 176); g.addColorStop(0, m[1]); g.addColorStop(1, m[2]); c.fillStyle = m[0]; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= 320; x += 8) c.lineTo(x, f(x) - 7); c.lineTo(320, 180); c.fill(); pw23grass(c, f, d, t, -6, 4, [Brush.dark(m[0], 0.3), Brush.lite(m[0], 0.2)], 5); c.fillStyle = g; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= 320; x += 8) c.lineTo(x, f(x) - 4); c.lineTo(320, 180); c.fill(); pw23line(c, f, -4, 1.2, ink); pw23hatch(c, f, d, -2, 17, 130, 13, Brush.dark(m[2], 0.34), 3); pw23hatch(c, f, d, -2, 15, 50, 15, Brush.lite(m[1], 0.35), 4);
        const w = c.createLinearGradient(0, 158, 0, 181); w.addColorStop(0, m[3]); w.addColorStop(1, Brush.dark(m[3], 0.4)); c.fillStyle = w; c.beginPath(); c.moveTo(0, 181); for (let x = 0; x <= 320; x += 8) c.lineTo(x, f(x) + 17); c.lineTo(320, 181); c.fill(); pw23grass(c, f, d, t, 18, 7, [Brush.dark(m[3], 0.35), m[3], Brush.lite(m[3], 0.25)], 8); pw23grass(c, f, d, t, 28, 8, [Brush.dark(m[3], 0.5), Brush.dark(m[3], 0.2), Brush.lite(m[3], 0.12)], 9);
        for (let i = 0; i < 9; i++) { const x = (((i * 41 - d) % 344) + 344) % 344 - 12; v.fillCircle(x, f(x) + 13, 1.7, '#2e2a20'); v.fillCircle(x, f(x) + 13, 1.2, ['#d8a63c', '#ece4cc', '#c9707c'][i % 3]); }
      };
      if (part === 0) {
        const d = u * 92, f = x => 142 + Math.sin((x + d) * 0.021) * 7, sl = x => Math.atan((f(x + 30) - f(x - 30)) / 60); v.scene('ride-gold', 500 + d * 0.9, { y: 26 }); road(f, ['#93ad5c', '#c9a878', '#94704e', '#7a9848', '#5a3c2c']);
        const gx = 292 - d * 0.72, thr = v.seg(t, 0.95, 1.7), got = thr >= 1; pic('bstack', [-70, -90, 70, 6], q => { for (const [x, y, i] of [[-32, -2, 0], [32, -2, 1], [0, -40, 2]]) { q.save(); q.translate(x, y); FARM.bale(q, 38, i); q.restore(); } }, gx + 30, f(gx + 30) - 4, S); pic('gs' + (thr > 0), [-56, -150, 56, 8], q => FARM.folk(q, 116, { kind: 'goose', coat: '#5fa8d8', hat: 'flower', mood: 'happy', arms: thr > 0 ? 'up' : 'hold', wear: 'apron' }), gx, f(gx) - 4, S);
        const R = rig(140, f(140), sl(140), { dist: d, n: got ? 11 : 10, shake: 0.4 + (got ? 1 * Math.max(0, 1 - (t - 1.7) * 2) : 0), fork: thr > 0.4 && t < 2 ? -1.6 + 2.2 * v.seg(t, 1.4, 1.75) : undefined, bm: got ? 'joy' : null }); if (thr <= 0) thing('sack', 2, gx - 2, f(gx) - 24, 0, S); else if (!got) thing('sack', 2, v.lerp(gx, R.W[0] + 28, thr), v.lerp(f(gx) - 40, R.W[1] - 56, thr) - Math.sin(thr * 3.14) * 40, thr * 7, S); if (got && t < 2.6) v.label('YOINK!', 150, 48, 15, '#a8d4ff');
      } else if (part === 1) {
        const d = u * 130, f = x => 144 + Math.sin((x + d) * 0.024) * 9, sl = x => Math.atan((f(x + 30) - f(x - 30)) / 60), fl = (u % 1.3) < 0.12 && u > 0.5; v.scene('ride-storm', 300 + d * 0.9, { y: 26 }); if (fl) { c.fillStyle = 'rgba(226,240,255,0.6)'; c.fillRect(0, 0, 320, 180); } road(f, ['#5f7850', '#7d6a5a', '#54463e', '#4a6446', '#241e2a']);
        const tx = 26 + Math.sin(u * 3) * 7 + u * 5; v.game(() => { ctx.save(); ctx.translate(tx, 146); ctx.scale(0.27, 0.27); RIDEDraw.funnel(0, 0, 640, t, 1); ctx.restore(); }); [['cow', 0], ['bale', 1], ['loo', 2], ['pump', 1], ['tub', 4]].forEach(([k, i]) => { const a = t * (3 - i * 0.2) + i * 1.5, q = 0.25 + i * 0.15, X = tx + Math.cos(a) * (34 + q * 48), Y = 146 - q * 150 + Math.sin(a) * 5; if (k === 'bale' || k === 'pump') thing(k, i, X, Y, t * 4 + i, 0.32); else pic('o' + k, [-80, -120, 80, 60], p => { p.translate(0, 45); if (k === 'cow') FARM.cow(p, 92); else if (k === 'loo') K.loo(p, 1); else K.tub(p); }, X, Y, 0.3, { rot: t * 3 + i }); });
        for (let i = 0; i < 9; i++) { const a = t * 6 + i * 0.7; v.fillCircle(tx + Math.cos(a) * (12 + (i * 7) % 16), 143 - Math.abs(Math.sin(a * 1.3)) * 9, 5 + (i * 3) % 5, 'rgba(170,152,132,0.45)'); }
        const hop = Math.max(0, Math.sin((u - 0.7) * 3.2)) * (u > 0.7 && u < 1.7 ? 1 : 0); rig(188, f(188) - hop * 26, sl(188) - hop * 0.16, { dist: d, shake: 1.5, up: hop, mood: 'wow', bm: 'scared', pm: 'scared' }); c.strokeStyle = 'rgba(214,232,240,0.55)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 46; i++) { const x = ((i * 47 - t * 210) % 350 + 350) % 350 - 10, y = ((i * 71 + t * 420) % 200); c.moveTo(x, y); c.lineTo(x + 5, y - 10); } c.stroke(); if (u < 1) v.label('TWISTER!', 206, 34, 20, '#ffffff');
      } else if (part === 2) {
        const g = c.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, '#161c34'); g.addColorStop(0.7, '#3c4a68'); g.addColorStop(1, '#7c84a0'); c.fillStyle = g; c.fillRect(0, 0, 320, 180); for (let i = 0; i < 40; i++) v.fillCircle((i * 83) % 320, (i * 47) % 120, 0.6 + (i % 3) * 0.25, 'rgba(255,246,222,' + (0.5 + 0.4 * Math.sin(t * 3 + i)) + ')'); v.glow(182, 74, 120, '#ffe6b0', 0.4); pic('moon', [-130, -130, 130, 130], q => FARM.moon(q, 116), 182, 74, 0.52);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) pic('cl' + (i + j) % 3, [-260, -270, 260, 60], q => Brush.cloud(q, 0, 0, 340, { lite: '#e8e4e0', mid: '#a8aec4', dark: '#666f92' }, (i + j) % 3 + 2), ((i * 74 + j * 31 - t * (10 + j * 8)) % 440 + 440) % 440 - 60, 164 + j * 16, 0.36 + j * 0.05); const y = 150 - Math.sin(Math.min(1, u / 1.5) * 1.57) * 34 + u * 5; rig(80 + u * 76, y, -0.2 + u * 0.16, { dist: t * 60, up: 0.5 + 0.2 * Math.sin(t * 3), mood: 'proud' }); if (u > 0.5) v.label('ooooh...', 70, 40, 14, '#fff6d0');
      } else {
        v.scene('ride-night', 700, { y: 26 }); road(() => 146, ['#4a6a58', '#6f6878', '#4a4456', '#3c5c4c', '#1c1a2c']); pic('barn', [-300, -430, 300, 12], q => FARM.barn(q, 420, '#c8413a', { open: 1 }), 236, 146, 0.34); for (let i = 0; i < 6; i++) pic('cr' + i, [-50, -140, 50, 10], q => FARM.folk(q, 104, Object.assign(FARM.WHO(i + 7), { mood: 'happy', arms: i & 1 ? 'up' : 'wave' })), 10 + i * 26, 142 - Math.abs(Math.sin(t * 7 + i)) * 5, 0.3);
        const n = Math.max(0, 11 - Math.floor(Math.max(0, u - 0.35) * 14)), dr = E.out(Math.min(1, u / 0.4)); rig(20 + dr * 74, 150, 0, { dist: dr * 90, n: Math.min(n, 7), by: n > 4 ? -240 : -62, bx: -60 }); for (let i = 0; i < 11; i++) { const k = v.clamp((u - 0.35 - (10 - i) / 14) / 0.4, 0, 1); if (k <= 0 || k >= 1 || LOAD[i][0] === 'king') continue; thing(LOAD[i][0], LOAD[i][1], v.lerp(70, 236, k), v.lerp(110, 120, k) - Math.sin(k * 3.14) * 60, k * 6, S * (1 - k * 0.4)); }
        const kk = E.out(v.clamp((u - 0.85) / 0.5, 0, 1)); if (kk > 0) thing('king', 0, v.lerp(60, 236, kk), v.lerp(100, 124, kk) - Math.sin(kk * 3.14) * 56, 0, 0.42, 'proud'); if (u > 1.2) { v.label('FIRST PRIZE!', 160, 34, 22, '#ffd23f'); for (let i = 0; i < 26; i++) { const k = ((u - 1.2) * 0.8 + i * 0.13) % 1; v.fillCircle((i * 61) % 320, k * 170, 1.8, ['#ff8ab0', '#ffd23f', '#8fe0ff', '#b8f09a'][i % 4]); } }
      }
      const cut = Math.max(...[3, 5.4, 7.2].map(q => 1 - Math.abs(t - q) / 0.16)); if (cut > 0) { c.fillStyle = 'rgba(255,244,214,' + Math.min(1, cut) + ')'; c.fillRect(0, 0, 320, 180); }
    },
  });
  // ----- END 23-1 Tractor & Trailer preview -----
  //
  //
  //
  //
  // ----- BEGIN 23-2 Runaway Pigs preview -----
  // Pip chases a greased pig across the farm at dawn, Bo cuts it off by the hay: squeezed from both sides it pops up
  // like soap, a balloon pig drifts by, and it lands in a hug. Loop 5.4 s; still at 2.9 s (the pop).
  pw23Whole('Runaway Pigs', {
    blurb: 'Eight greased pigs, one getaway! Come at each pig from both sides and squeeze till it pops up for a hug.',
    loop: 5.4, still: 2.86,
    draw(v, t) {
      const c = v.ctx, G0 = 146, E = v.ease, run = v.clamp(t / 1.9, 0, 1), cx = E.out(run) * 150, sq = v.seg(t, 1.9, 2.3), up = v.seg(t, 2.3, 3.5), hug = t > 3.5;
      v.scene('farm-dawn', 420 + cx, { y: 18 });
      const pic = (k, l, w, x, y, s, p, o) => v.pic('pw23p' + k, [-l, -w * 0.9, w - l, 30], p, x, y, s, o), X = q => q - cx;
      const gf = x => G0 + Math.sin((x + cx) * 0.03) * 1.6, g = c.createLinearGradient(0, G0, 0, 180); g.addColorStop(0, '#9a7450'); g.addColorStop(1, '#5a4034'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 180); for (let x = 0; x <= 320; x += 8) c.lineTo(x, gf(x) + 1); c.lineTo(320, 180); c.fill(); pw23hatch(c, gf, cx, 8, 34, 150, 13, '#4a3228', 3); pw23hatch(c, gf, cx, 8, 26, 46, 14, '#bd9468', 4);
      c.fillStyle = '#6f8f42'; c.beginPath(); for (let x = -4; x <= 324; x += 4) c.lineTo(x, gf(x)); for (let x = 324; x >= -4; x -= 4) c.lineTo(x, gf(x) + 6 + ((Math.round((x + cx) / 4) * 7) % 5)); c.closePath(); c.fill(); pw23line(c, x => gf(x) + 6 + ((Math.round((x + cx) / 4) * 7) % 5), 0.6, 1, '#33301e'); pw23grass(c, gf, cx, t, 2, 6, ['#4c6a32', '#7f9c48', '#b4c06a'], 7);
      pic('bale', 60, 120, X(372), G0 + 2, 0.46, q => FARM.bale(q, 66, 1)); pic('bale2', 60, 120, X(418), G0 + 2, 0.46, q => FARM.bale(q, 66, 4)); pic('bale3', 60, 120, X(396), G0 - 28, 0.46, q => FARM.bale(q, 66, 7));
      pic('pump', 50, 100, X(96), G0 + 2, 0.34, q => FARM.pumpkin(q, 60)); pic('hen', 50, 100, X(188) + Math.sin(t * 2) * 3, G0 + 1, 0.5, q => FARM.hen(q, 40));
      // the pig: runs, is squeezed, pops up spinning, lands in their arms
      const mid = 316, pgx = t < 1.9 ? 150 + E.out(run) * 166 : mid, py = G0 - (up > 0 && up < 1 ? Math.sin(up * 3.1416) * 76 : 0) - (hug ? 13 : up >= 1 ? 13 : 13 * up), ph = Math.floor(t * 16) % 8, wow = up > 0 && !hug;
      const pig = (k, o) => q => FARM.pig(q, 78, Object.assign({ col: 'pink' }, o));
      c.save(); c.translate(X(pgx), py); if (wow) { c.translate(0, -16); c.rotate(up * 6.2832); c.translate(0, 16); } if (sq > 0 && up <= 0) c.scale(1 - sq * 0.24, 1 + sq * 0.22);
      if (t < 1.9) v.pic('pw23prun' + ph, [-80, -122, 90, 14], pig('r', { run: 1, ph: ph / 8, mood: 'wow' }), 0, 0, 0.5); else v.pic('pw23p' + (hug ? 'hap' : 'wow'), [-80, -122, 90, 14], pig('w', { mood: hug ? 'happy' : 'wow' }), 0, 0, 0.5); c.restore();
      // Pip chases, Bo cuts it off and slides in on their belly
      const px = t < 1.9 ? 92 + E.out(run) * 188 : mid - 34 + sq * 4 - (up > 0 && !hug ? 4 : 0), bx = t < 1.2 ? 470 : v.lerp(470, mid + 36, E.out(v.seg(t, 1.2, 2.0))) + (sq > 0 ? -4 * sq : 0);
      v.hero(0, X(px), G0 - (t < 1.9 ? Math.abs(Math.sin(t * 9)) * 4 : hug ? Math.abs(Math.sin(t * 7)) * 3 : 0), { s: 0.8, face: 1, mood: hug ? 'joy' : t < 1.9 ? 'grit' : 'wow', run: t < 1.9 });
      v.hero(1, X(bx), G0 - (hug ? Math.abs(Math.sin(t * 7 + 1)) * 3 : 0), { s: 0.8, face: -1, mood: hug ? 'joy' : t < 2 ? 'grit' : 'wow', run: t < 2 });
      if (t < 2) for (let i = 0; i < 5; i++) { const k = (t * 3 + i / 5) % 1; v.fillCircle(X(px) - 10 - k * 26, G0 - 3 - k * 9, 2 + k * 3.4, 'rgba(230,200,150,' + (0.5 * (1 - k)) + ')'); }
      if (up > 0 && up < 0.6) { v.label('POP!', X(mid) - 74, G0 - 84, 17, '#ffe27a'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 12 + up * 58; v.star(X(mid) + Math.cos(a) * r, G0 - 22 + Math.sin(a) * r * 0.7, 3.4 * (1 - up), '#fff6c8', a); } }
      if (hug) for (let i = 0; i < 4; i++) { const k = v.clamp((t - 3.5 - i * 0.16) / 1.4, 0, 1), x = X(mid) + (i - 1.5) * 17 + Math.sin(k * 6 + i) * 4, y = G0 - 52 - k * 44; if (k > 0 && k < 1) { c.save(); c.globalAlpha = 1 - k; c.translate(x, y); c.fillStyle = '#c84a62'; c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -2, -4, -8, 0, -3); c.bezierCurveTo(4, -8, 9, -2, 0, 5); c.fill(); c.restore(); } }
    },
  });
  // ----- END 23-2 Runaway Pigs preview -----
  //
  //
  //
  //
  // ----- BEGIN 23-3 Hot Dog Stand Rush preview -----
  // The wagon at the night fair: Pip grabs a sausage (ketchup on), throws it to Bo, who adds the mustard and throws it on
  // to a hungry bear at the right; a second one with ketchup only goes left. Loop 5.6 s; still at 1.5 s (the pass).
  pw23Whole('Hot Dog Stand Rush', {
    blurb: 'Pip is ketchup, Bo is mustard! Feed the whole fair at night from a rolling wagon, then dress the biggest hot dog in the world.',
    loop: 5.6, still: 1.46,
    draw(v, t) {
      const c = v.ctx, G0 = 160, K = 0.41, D = G0 - 62 * K, X = 160; v.scene('fair-night', 300, { y: 14 });
      const g = c.createLinearGradient(0, G0 - 3, 0, 180); g.addColorStop(0, '#6a5a58'); g.addColorStop(1, '#2e2636'); c.fillStyle = g; c.fillRect(0, G0 - 2, 320, 24); pw23line(c, () => G0 - 2, 0, 1.2, '#1c1622'); pw23hatch(c, () => G0, 0, 0, 20, 130, 13, '#241c2a', 3); pw23hatch(c, () => G0, 0, 0, 14, 50, 14, '#9a8070', 4);
      const pic = (k, l, up, r, dn, p, x, y, s, o) => v.pic('pw23h' + k, [-l, -up, r, dn], p, x, y, s, o), dog = (k, x, y, s, rot) => pic('d' + k, 30, 25, 30, 18, q => HDKit.dog(q, 44, { r: k !== 'y', y: k !== 'r' }), x, y, s, { rot: rot || 0 });
      const folk = (i, x, mood, arms, face) => pic('f' + i + mood, 60, 155, 60, 14, q => FARM.folk(q, 98, Object.assign(FARM.WHO(i), { mood, arms })), x, G0, 0.5, { flip: face < 0 }), eatR = t > 2.75, eatL = t > 4.2 || t < 0.35, by = u => Math.abs(Math.sin(u * 9)) * 5 * Math.max(0, 1 - u * 0.7);
      c.save(); c.translate(0, eatL ? -by((t + 5.6 - 4.2) % 5.6) : 0); folk(7, 22, eatL ? 'yum' : 'wow', eatL ? 'hold' : 'wave', 1); c.restore(); c.save(); c.translate(0, eatR && t < 5 ? -by(t - 2.75) : 0); folk(12, 298, eatR && t < 5.1 ? 'yum' : 'wow', eatR && t < 5.1 ? 'hold' : 'wave', -1); c.restore(); if (eatR && t < 5.1) dog('b', 296, G0 - 20, 0.42); if (eatL) dog('r', 24, G0 - 20, 0.42);
      v.glow(X, D - 40, 110, '#ffca80', 0.35); pic('wg', 290, 380, 290, 30, q => HDKit.wagon(q, 1), X, D, K); const hot = t < 0.6 ? 0 : t > 3 && t < 3.4 ? 0 : 1; for (let i = 0; i < 5; i++) if (i !== 1 || hot) pic('sg', 26, 14, 26, 14, q => HDKit.sausage(q, 38, 1), X + (-84 + i * 42) * K, D - 51 * K, K); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,${120 + i % 3 * 30},40,${0.6 + Math.sin(t * 6 + i * 2) * 0.25})`; c.fillRect(X + (-104 + i * 24) * K, D - 25 * K, 16 * K, 6 * K); }
      // Pip: grabs, throws to Bo; grabs again, throws left. Bo: catches, throws right
      const p1 = v.seg(t, 1.2, 1.75), t2 = v.seg(t, 2.3, 2.75), t3 = v.seg(t, 3.75, 4.2), px = t < 2.9 ? X - 44 : t < 3.6 ? v.lerp(X - 44, X - 92, v.ease.inOut(v.seg(t, 2.95, 3.6))) : v.lerp(X - 92, X - 44, v.ease.inOut(v.seg(t, 4.5, 5.2))), bx = v.lerp(X + 40, X + 88, v.ease.inOut(v.seg(t, 1.8, 2.2))) - 48 * v.ease.inOut(v.seg(t, 3.4, 4.2)), hold0 = t > 0.6 && t < 1.2 || t > 2.95 && t < 3.75, hold1 = t > 1.75 && t < 2.3, hs = 0.74;
      v.hero(0, px, D, { s: hs, face: t > 2.95 && t < 4.4 ? -1 : 1, run: t > 2.95 && t < 3.6 || t > 4.5 && t < 5.2, mood: 'happy', shadow: false }); v.hero(1, bx, D, { s: hs, face: t > 3.4 && t < 4.2 ? -1 : t < 1.75 ? -1 : 1, run: t > 1.8 && t < 2.2 || t > 3.4 && t < 4.2, mood: 'happy', shadow: false });
      const hy = D - 34; if (hold0) dog('r', px, hy, 0.5); if (hold1) dog('b', bx, hy, 0.5, Math.sin(t * 22) * 0.05); const arc = (u, x0, x1, h, k, y1) => { if (u > 0 && u < 1) dog(k, v.lerp(x0, x1, u), v.lerp(hy, y1 || hy, u) - Math.sin(u * 3.1416) * h, 0.5, u * 6.28 * Math.sign(x1 - x0)); }; arc(p1, X - 44, X + 40, 26, 'r'); arc(t2, X + 88, 296, 22, 'b', G0 - 22); arc(t3, X - 92, 24, 20, 'r', G0 - 22);
      pic('fr', 265, 4, 265, 40, q => HDKit.front(q), X, D, K); for (const d of [-172, 172]) pic('wh', 30, 30, 30, 30, q => HDKit.wheel(q, 27), X + d * K, D + 36 * K, K);
      const bub = (k, x, on) => { if (on) pic('b' + k, 44, 52, 44, 18, q => HDKit.bubble(q, k), x, G0 - 72 + Math.sin(t * 3 + x) * 1.4, 0.52); }; bub('b', 294, !eatR || t > 5.1); bub('r', 26, !eatL); if (p1 >= 1 && t < 2.2) v.label('Both!', bx, hy - 20, 12, '#ffe27a');
      for (const [x, t0] of [[298, 2.75], [22, 4.2]]) for (let i = 0; i < 3; i++) { const k = ((t - t0 + 5.6) % 5.6 - i * 0.14) / 1.2; if (k > 0 && k < 1) { c.save(); c.globalAlpha = 1 - k; c.translate(x + (i - 1) * 13, G0 - 62 - k * 30); c.fillStyle = '#c84a62'; c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -2, -4, -8, 0, -3); c.bezierCurveTo(4, -8, 9, -2, 0, 5); c.fill(); c.restore(); } }
    },
  });
  // ----- END 23-3 Hot Dog Stand Rush preview -----
  //
  //
  //
  //
  // ----- BEGIN 23-4 Pie-Eating Contest preview -----
  // the first round in small: both dive into their pies. Pip comes up just in time and spits a stone; Bo, who was up for a
  // moment, gets it on the nose. Pip finishes, Bo gets a cream pie in the face
  pw23Whole('Pie-Eating Contest', {
    blurb: 'Hold your breath and dive face first into the pie! Five silly rounds, from flying pies to towers of them.',
    loop: 6, still: 1.7,
    draw(v, t) {
      const c = v.ctx, K = 0.4, X = [-215, 215], T0 = 122, pen = f => Quill.bare(f); v.scene('pie-noon', 340, { y: 0 }); const M = this.m || (this.m = { of: OUTFITS.pieeaters, R: { k: 'dunk', sc: 5.2, goal: 400 }, e: [0, 1].map(k => PIE.eater(k)), bake: [], stat: {} }), on = (a, b) => v.ease.inOut(v.seg(t, a, a + 0.14)) * (1 - v.ease.inOut(v.seg(t, b, b + 0.14)));
      const D = [Math.max(on(0.3, 1.9), on(2.5, 4.1)), Math.max(on(0.5, 2.0), on(3.2, 4.4))], eat = [v.lerp(0, 0.55, v.seg(t, 0.4, 1.9)) + v.lerp(0, 0.45, v.seg(t, 2.6, 4.1)), v.lerp(0, 0.42, v.seg(t, 0.6, 2.0)) + v.lerp(0, 0.22, v.seg(t, 3.3, 4.4))], hit = t > 2.42 && t < 3.1, splat = t > 5.02;
      v.game(() => pen(() => {
        ctx.save(); ctx.translate(160, T0); ctx.scale(K, K); ctx.translate(-PIE.CX, -PIE.TY); PIEDraw.judge(M, PIE.CX, PIE.TY + 26, 1, t);
        M.e.forEach((E, k) => { const x = PIE.CX + X[k]; E.pts = 330 * eat[k]; E.x = x; E.dk = D[k]; E.dt = D[k] > 0.8 ? 1 : 0; E.chew = t * 13; E.look = k ? -0.35 : 0.35; E.air = D[k] > 0.8 ? 1 - v.seg(t, k ? (t < 3 ? 0.5 : 3.2) : t < 2.2 ? 0.3 : 2.5, k ? (t < 3 ? 2.3 : 5) : t < 2.2 ? 1.95 : 4.2) : 1; E.stun = k && (hit || splat) ? 1 : 0; E.happy = k ? 0 : t > 4.2 ? 1 : 0; E.phew = !k && t > 1.95 && t < 2.3 ? 0.8 : 0; E.mouth = !k && t > 2.2 && t < 2.42 ? 1 : 0; const n = Math.floor(eat[k] * 11) + (k && splat ? 14 : 0), R = Brush.rng(5 + k * 9); E.cream = []; for (let i = 0; i < n; i++) { const a = R(-0.5, 3.6); E.cream.push({ x: Math.cos(a) * R(6, 9.4), y: (i > 16 ? -18 : -7.6) + Math.sin(a) * R(3.4, 4.6), r: R(1, 2), v: i * 0.13, col: i > 7 ? '#f3e9d4' : R.pick(['#a8242e', '#f3e9d4', '#a8242e']), t: 0 }); } const hop = !k && t > 4.3 ? Math.abs(Math.sin(t * 8)) * 30 : 0; PIEDraw.face(M, E, x, PIE.TY - 6 + D[k] * 44 - hop, 5.2, t, { hands: hop ? [[-14, -27], [14, -27]] : undefined }); });
        PIEDraw.table(940, '#b04a42'); PIEDraw.banner(PIE.CX, PIE.TY + 62);
        M.e.forEach((E, k) => { const Q = E.q || (E.q = PIE.pie('cherry', E.x, 214, 50, { k })), u = eat[k], n = Q.n; let i = 0; for (; i < n; i++) { const z = (k ? 1 - (i + 0.5) / n : (i + 0.5) / n); Q.h[i] = z < u * 1.08 ? Math.max(0, Math.sin(z * 34) * 3) : Q.f[i]; } Q.left = 1 - u; Q.wob = D[k] > 0.8 ? 1 : 0; PIEDraw.pie(Q, t); });
        ctx.restore();
      }));
      const at = (k, dy = 0) => [160 + X[k] * K, T0 - 62 * K + dy], st = v.seg(t, 2.24, 2.44); if (st > 0 && st < 1) { const [x0, y0] = at(0), [x1] = at(1); v.pic('pw23st', [-13, -13, 13, 13], q => PIEKit.stone(q), v.lerp(x0 + 16, x1, st), y0, 0.5, { rot: t * 20 }); }
      if (t > 4.62 && t < 5.02) { const u = v.seg(t, 4.62, 5.02), [x1, y1] = at(1); v.pic('pw23cr', [-70, -70, 70, 8], q => PIEKit.tin(q, 'cream', 110, 34), v.lerp(170, x1, u), v.lerp(190, y1 + 8, u) - Math.sin(u * 3.14) * 50, 0.42, { rot: u * 6 }); }
      if (t > 1.95 && t < 2.5) v.label('PHEW!', at(0)[0], 34, 14, '#ffc890'); if (hit && t < 3) v.label('BONK!', at(1)[0], 34, 15, '#fff0c0'); if (splat && t < 5.8) v.label('SPLAT!', at(1)[0], 34, 16, '#ffffff'); if (t > 4.3 && t < 5) v.label('CLEAN PLATE!', at(0)[0], 30, 13, '#ffd23f');
    },
  });
  // ----- END 23-4 Pie-Eating Contest preview -----
  //
  //

}
