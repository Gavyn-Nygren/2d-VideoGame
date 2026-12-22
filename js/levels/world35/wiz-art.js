/* Pip & Bo - World 35 Wizard Academy: the pictures every class of 35-1 Moonwick Academy shares (December 2026). */
'use strict';

/* ===== WZA: the art of Moonwick =====
   The rules live in wiz-school.js and the class files; nothing here changes them. A school day has its own light: broom
   flying at sunset, the lamp-lit library, green fire in the cellars, a night garden, northern lights over the moat, dawn
   in the cloud paddock, an ink storm for the exam and lanterns for the graduation.
     WZA.back(list, camX, fy, o)    the painted backdrop of a class on the screen, called from its backdrop(st) hook. list:
                                    'scene' or [['sceneA', 1], ['sceneB', 0.4]] (a cross-fade); camX slides it, fy lifts it
     WZA.wall(key, w, h, par, cam, paint, o)   a painted wall that repeats both ways (a room taller than the screen)
     WZA.put(sp, x, y, k, r, kx)    a sprite at (x, y), scaled, turned, flipped (kx = -1)
     WZA.hm(c, g)                   Headmistress Thimblewick: c = st.hm, g = wizHmGeo(c)
     WZA.hat(id, x, y, s, n, t)     a first-year hat on its own (brim centre at x, y)     the outfit 'moonwick' is in here
     WZA.cast(p, ang, key, k)       this frame p points the wand that way, its tip burning in the spell's colour; returns
                                    the tip in p's own coordinates. While a class draws, the players' x, y are SCREEN
                                    coordinates (the core took st.cam away): add st.cam.x, st.cam.y to get the class's space
     WZA.beam(x0, y0, x1, y1, key, t, k)   a spell in the air     WZA.sigil(x, y, r, key, t, a)   a turning magic circle
     WZA.motes(x, y, r, key, t, n)  sparks drifting round a spot  WZA.glow(x, y, r, col, a)  a soft light, painted (cheap)
     WZA.tower(c, x, y, w, h, o)    one of the school's crooked towers    WZA.castle(c, x, y, s, o)  the whole school
     WZA.window(c, x, y, w, h, o)   an arched window (night, lit or stained glass)     WZA.candle(x, y, s, t, k)
     WZA.torch(x, y, t, k, col)     a wall torch with its light   WZA.pillar(c, x, y0, y1, w, col, seed)
     WZA.door / flag / shade / pill / flame / pips   small things     WZA.spr / lin / rad / ink / poly / disc   for art-<class>.js
     WZA.doors(k)                   the classroom doors between two classes      WZA.endScene(st)  graduation night */
const WZA = (() => {
  const TAU = Math.PI * 2, INK = '#1c1a30', B = Brush, rng = B.rng, A = B.a, lite = B.lite, dark = B.dark, mix = B.mix, cl = clamp;
  const spr = (k, w, h, ox, oy, fn, z = 1.4) => artSprite('wza' + k, w, h, ox, oy, fn, z);
  const lin = (c, x0, y0, x1, y1, ...cs) => { const g = c.createLinearGradient(x0, y0, x1, y1); cs.forEach((q, i) => (Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (cs.length - 1), q))); return g; };
  const rad = (c, x, y, r0, r1, ...cs) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); cs.forEach((q, i) => (Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (cs.length - 1), q))); return g; };
  const put = (sp, x, y, k = 1, r = 0, kx = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); ctx.scale(k * kx, k); blitSprite(sp, 0, 0); ctx.restore(); };
  const ink = (c, w = 2.2, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const poly = (c, pts, close = true) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const star = (c, x, y, r, q = 0.45, n = 5, a0 = -Math.PI / 2) => { c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = a0 + k * Math.PI / n, R = k % 2 ? r * q : r; c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } c.closePath(); };
  function glow(x, y, r, col, a = 0.5) { const k = ctx.globalAlpha; ctx.globalAlpha = k * a; ctx.drawImage(softPuff(col), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = k; }
  const SP = k => WIZ_SPELLS[k] || WIZ_SPELLS.zoom;

  /* ---------- backdrops ---------- */
  function back(list, camX, fy = 0, o = {}) {
    const t = reduceMotion ? 0 : G.clock, L = typeof list === 'string' ? [[list, 1]] : list; G.camX = 0;
    L.forEach(([name, a], n) => {
      if (a <= 0.003) return; const b = Backdrop.get(name); ctx.globalAlpha = a; ctx.drawImage(b.sky, 0, 0, W, H);
      if (b.S.liveSky) { ctx.save(); b.S.liveSky(t, camX, a); ctx.restore(); ctx.globalAlpha = a; }
      for (const q of b.clouds) ctx.drawImage(q.cv, ((q.x - camX * q.par - t * (b.S.clouds.speed || 4)) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9 + fy * 0.05, q.w, q.h);
      b.layers.forEach((q, k) => {
        const w = q.w, up = q.L.tall || 0, s = 1.04 + q.L.par * 0.14, dy = cl(fy, -200, 1600) * q.L.par, ox = -(((camX * q.L.par) % w) + w) % w * s, y0 = H - H * s + dy + 10;
        for (let x = ox; x < W; x += w * s) if (x + w * s > 0) ctx.drawImage(q.cv, x, y0 - up * s, w * s + 0.6, (H + up) * s);
        if (b.S.live) { ctx.save(); b.S.live(t, k, (x, y) => { let X = ox + (((x % w) + w) % w) * s; if (X > W + 200) X -= w * s; else if (X < -200) X += w * s; return { x: X, y: y0 + y * s, s, on: X > -200 && X < W + 200 }; }); ctx.restore(); ctx.globalAlpha = a; }
      });
      if (o.over && n === L.length - 1) o.over(t);
    });
    ctx.globalAlpha = 1; return true;
  }
  // one picture w x h that repeats sideways and up and down, sliding at `par` of the camera's speed. o: { x, y } where it starts
  function wall(key, w, h, par, cam, paint, o = {}) {
    const sp = spr('wall' + key, w, h, 0, 0, c => { c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); paint(c, w, h); c.restore(); }, o.k || 1.01);
    const ox = -((((cam.x * par - (o.x || 0)) % w) + w) % w), oy = -((((cam.y * par - (o.y || 0)) % h) + h) % h);
    for (let y = oy; y < H; y += h) for (let x = ox; x < W; x += w) blitSprite(sp, Math.round(x), Math.round(y));
  }

  /* ---------- the school: stone, towers, windows ---------- */
  // dressed stone: courses of uneven blocks, each its own tone, the odd mossy or cracked one
  function stones(c, x, y, w, h, col, seed = 1, o = {}) {
    const R = rng(seed + 5), rh = o.row || 18, bw = o.len || rh * 1.9; c.fillStyle = dark(col, 0.34); c.fillRect(x, y, w, h);
    for (let j = 0, Y = y; Y < y + h - 0.5; j++, Y += rh) for (let X = x - (j % 2 ? bw * 0.5 : 0) - R(0, 4); X < x + w;) {
      const q = bw * R(0.7, 1.3), x0 = Math.max(x, X), x1 = Math.min(x + w, X + q - 1.6), y1 = Math.min(y + h, Y + rh - 1.6); X += q; if (x1 - x0 < 2) { R(0, 1); continue; }
      const d = R(-0.13, 0.13), k = d > 0 ? lite(col, d) : dark(col, -d); c.fillStyle = k; rrOn(c, x0, Y, x1 - x0, y1 - Y, Math.min(3, rh * 0.18)); c.fill();
      c.fillStyle = A(lite(k, 0.5), 0.35); c.fillRect(x0 + 1.5, Y + 0.6, x1 - x0 - 3, 1.1); c.fillStyle = A(dark(k, 0.5), 0.28); c.fillRect(x0 + 1.5, y1 - 1.7, x1 - x0 - 3, 1.4);
      if (R(0, 1) < 0.16) { c.fillStyle = A(dark(k, 0.4), 0.3); for (let i = 0; i < 3; i++) c.fillRect(R(x0 + 2, Math.max(x0 + 3, x1 - 4)), R(Y + 3, Math.max(Y + 4, y1 - 4)), R(1, 3), 1.2); }
      if (o.moss && R(0, 1) < 0.1) { c.fillStyle = A(o.moss, 0.6); c.beginPath(); c.ellipse(R(x0, x1), y1 - 1, R(4, 9), R(2, 4), 0, 0, TAU); c.fill(); }
      if (R(0, 1) < 0.04) { c.strokeStyle = A(dark(col, 0.7), 0.6); c.lineWidth = 1; const a = R(x0 + 3, Math.max(x0 + 4, x1 - 6)); c.beginPath(); c.moveTo(a, Y + 1); c.lineTo(a + R(-3, 4), Y + rh * 0.45); c.lineTo(a + R(-4, 3), y1); c.stroke(); }
    }
  }
  // an arched window, its sill at y. o: glass (colour), lit (0..1), frame, bars, stain: [colours]
  function windowArt(c, x, y, w, h, o = {}) {
    const f = o.frame || '#b8a890', r = w / 2, path = (m) => { c.beginPath(); c.moveTo(x - r - m, y + m); c.lineTo(x - r - m, y - h + r); c.arc(x, y - h + r, r + m, Math.PI, 0); c.lineTo(x + r + m, y + m); c.closePath(); };
    path(Math.max(2, w * 0.16)); c.fillStyle = lin(c, x - r, 0, x + r, 0, dark(f, 0.35), f, lite(f, 0.2)); c.fill(); if (w > 14) ink(c, Math.min(1.8, w * 0.05), A(INK, 0.7));
    path(0); const gl = o.glass || '#ffd27a'; c.fillStyle = lin(c, 0, y - h, 0, y, lite(gl, o.lit === 0 ? 0.05 : 0.35), gl, dark(gl, o.lit === 0 ? 0.1 : 0.22)); c.fill(); c.save(); c.clip();
    if (o.stain) { const R = rng(o.seed || 3), n = 5; for (let j = 0; j < 7; j++) for (let i = 0; i < n; i++) { c.fillStyle = A(R.pick(o.stain), 0.92); const X = x - r + i * w / n, Y = y - h + j * h / 7; poly(c, [[X, Y + R(-2, 2)], [X + w / n, Y + R(-2, 2)], [X + w / n + R(-2, 2), Y + h / 7], [X + R(-2, 2), Y + h / 7]]); c.fill(); c.strokeStyle = A(INK, 0.75); c.lineWidth = Math.max(1, w * 0.02); c.stroke(); } if (o.emblem) o.emblem(c, x, y - h * 0.56, w * 0.32); }
    c.fillStyle = 'rgba(255,255,255,0.22)'; poly(c, [[x - r, y - h * 0.2], [x - r * 0.1, y - h], [x + r * 0.35, y - h], [x - r * 0.7, y]]); c.fill(); c.restore();
    if (!o.stain) { c.strokeStyle = A(dark(f, 0.55), 0.9); c.lineWidth = Math.max(0.9, w * 0.07); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.moveTo(x - r, y - h * 0.38); c.lineTo(x + r, y - h * 0.38); if (w > 22) { c.moveTo(x - r, y - h * 0.7); c.lineTo(x + r, y - h * 0.7); } c.stroke(); }
    c.fillStyle = lite(f, 0.24); rrOn(c, x - r - w * 0.22, y, w * 1.44, Math.max(2, w * 0.15), 1.5); c.fill(); c.fillStyle = A(INK, 0.25); c.fillRect(x - r - w * 0.2, y + Math.max(2, w * 0.15), w * 1.4, Math.max(1, w * 0.05));
  }
  // a witch-hat roof from an eave w wide, rh tall, its tip bent over by `bend`
  function roofArt(c, x, y, w, rh, col, o = {}) {
    const b = o.bend || 0, path = () => { c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.16, y - rh * 0.34, x + b * 0.5 - w * 0.05, y - rh * 0.8); c.quadraticCurveTo(x + b * 0.7, y - rh * 1.02, x + b, y - rh); c.quadraticCurveTo(x + b * 0.7 + w * 0.02, y - rh * 0.84, x + b * 0.36 + w * 0.07, y - rh * 0.7); c.quadraticCurveTo(x + w * 0.2, y - rh * 0.3, x + w / 2, y); c.quadraticCurveTo(x, y + w * 0.09, x - w / 2, y); c.closePath(); };
    path(); c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, dark(col, 0.42), dark(col, 0.12), lite(col, 0.18), col); c.fill(); c.save(); c.clip();
    const R = rng((o.seed || 1) + 40), n = Math.max(4, Math.round(rh / Math.max(5, w * 0.11)));
    for (let j = 0; j < n; j++) { const Y = y - rh * j / n, k = 1 - j / n; c.strokeStyle = A(dark(col, 0.6), 0.34); c.lineWidth = Math.max(0.8, w * 0.014); c.beginPath(); c.moveTo(x - w * 0.5 * k - 2, Y); c.quadraticCurveTo(x + b * (1 - k), Y + w * 0.09 * k, x + w * 0.5 * k + 2, Y); c.stroke(); const m = Math.max(2, Math.round(7 * k)); for (let i = 0; i < m; i++) if (R(0, 1) < 0.34) { c.fillStyle = A(R(0, 1) < 0.5 ? '#ffffff' : dark(col, 0.6), 0.1); c.fillRect(x - w * 0.5 * k + i * w * k / m, Y - rh / n, w * k / m, rh / n); } }
    c.fillStyle = 'rgba(255,240,210,0.2)'; c.beginPath(); c.moveTo(x + w * 0.42, y); c.quadraticCurveTo(x + w * 0.15, y - rh * 0.3, x + b * 0.4 + w * 0.05, y - rh * 0.72); c.lineTo(x + b * 0.4, y - rh * 0.72); c.quadraticCurveTo(x + w * 0.04, y - rh * 0.3, x + w * 0.2, y); c.closePath(); c.fill(); c.restore();
    path(); ink(c, Math.min(2, Math.max(0.8, w * 0.022)), A(INK, o.line == null ? 0.6 : o.line));
    if (o.tip !== false) { disc(c, x + b, y - rh, Math.max(1.4, w * 0.035)); c.fillStyle = '#f0c45a'; c.fill(); }
  }
  // a crooked tower, the middle of its foot at (x, y), h up to the eaves. o: wall, roof, glass, lean, rh (roof height), bend, seed, line, ivy, side (a
  // little turret on its shoulder: -1 / 1), balcony, clock, moss, far (true: no small detail)
  function tower(c, x, y, w, h, o = {}) {
    const col = o.wall || '#9a8f8a', roof = o.roof || '#3f6a8a', R = rng((o.seed || 1) * 13 + 7), top = -h, cw = w * 1.2; c.save(); c.translate(x, y); if (o.lean) c.rotate(o.lean);
    if (o.side) { const sx = o.side * w * 0.58, sy = -h * 0.62, sw = w * 0.46; c.fillStyle = lin(c, sx - sw / 2, 0, sx + sw / 2, 0, dark(col, 0.4), col, lite(col, 0.14)); poly(c, [[sx - sw / 2, sy - w * 0.7], [sx + sw / 2, sy - w * 0.7], [sx + sw / 2, sy], [sx - o.side * sw * 0.5, sy + w * 0.6], [sx - sw / 2, sy]]); c.fill(); ink(c, 1.2, A(INK, 0.4)); roofArt(c, sx, sy - w * 0.7, sw * 1.4, w * 0.8, roof, { seed: 3, bend: o.side * w * 0.12, line: o.line }); windowArt(c, sx, sy - w * 0.12, sw * 0.34, w * 0.36, { glass: o.glass, frame: lite(col, 0.1) }); }
    // the wall: a little wider at the foot, a corbelled crown
    const body = () => poly(c, [[-w * 0.54, 0], [-w * 0.5, top], [w * 0.5, top], [w * 0.54, 0]]); c.save(); body(); c.clip();
    if (o.far) { c.fillStyle = col; c.fillRect(-w, top, w * 2, h); for (let i = 0; i < h / 7; i++) { c.fillStyle = A(R(0, 1) < 0.5 ? '#ffffff' : dark(col, 0.6), 0.09); c.fillRect(R(-0.5, 0.35) * w, top + R(0, h), w * R(0.12, 0.26), Math.max(2, w * 0.07)); } } else stones(c, -w * 0.56, top, w * 1.12, h + 2, col, (o.seed || 1) + 3, { row: Math.max(7, w * 0.15), moss: o.moss });
    c.fillStyle = lin(c, -w / 2, 0, w / 2, 0, 'rgba(18,12,40,0.5)', 'rgba(18,12,40,0.12)', 'rgba(255,236,200,0.14)', 'rgba(255,236,200,0.02)'); c.fillRect(-w, top, w * 2, h); c.fillStyle = lin(c, 0, top, 0, 0, 'rgba(0,0,0,0)', A(o.fog || '#1a1430', o.fogK == null ? 0.3 : o.fogK)); c.fillRect(-w, top, w * 2, h); c.restore(); body(); ink(c, Math.min(2, Math.max(0.8, w * 0.024)), A(INK, o.line == null ? 0.6 : o.line));
    // windows up the wall, not quite in a line
    const n = Math.max(1, Math.floor((h - w * 0.7) / (w * 1.05))); for (let i = 0; i < n; i++) { const wy = top + w * 1.15 + i * w * 1.05, wx = ((i + (o.seed || 0)) % 3 - 1) * w * 0.16, ww = w * 0.2, on = R(0, 1) < (o.lit == null ? 0.72 : o.lit); if (wy > -w * 0.4) break; if (on) { c.fillStyle = A(o.glass || '#ffd27a', 0.16); disc(c, wx, wy - w * 0.16, w * 0.32); c.fill(); } windowArt(c, wx, wy, ww, w * 0.36, { glass: on ? o.glass || '#ffd27a' : '#34406a', lit: on ? 1 : 0, frame: lite(col, 0.12) }); }
    c.fillStyle = lin(c, -cw / 2, 0, cw / 2, 0, dark(col, 0.42), col, lite(col, 0.22)); rrOn(c, -cw / 2, top - w * 0.3, cw, w * 0.34, 2); c.fill(); ink(c, Math.min(1.8, Math.max(0.8, w * 0.02)), A(INK, o.line == null ? 0.55 : o.line)); const m = 6; for (let i = 0; i < m; i++) { c.fillStyle = A(INK, 0.42); const X = -cw / 2 + (i + 0.5) * cw / m; c.beginPath(); c.arc(X, top + w * 0.04, cw / m * 0.34, Math.PI, 0); c.fill(); }
    if (o.clock) { const r = w * 0.34, Y = top + w * 0.52; disc(c, 0, Y, r); c.fillStyle = rad(c, 0, Y, 1, r, '#fff6d8', '#f0cf8a'); c.fill(); ink(c, w * 0.07, '#7a5a30'); c.strokeStyle = '#3a2a30'; c.lineWidth = w * 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, Y); c.lineTo(0, Y - r * 0.66); c.moveTo(0, Y); c.lineTo(r * 0.44, Y + r * 0.2); c.stroke(); }
    if (o.balcony) { const Y = -h * o.balcony, s = o.bside || 1; c.fillStyle = dark(col, 0.2); poly(c, [[s * w * 0.4, Y], [s * w * 0.95, Y], [s * w * 0.86, Y + w * 0.1], [s * w * 0.5, Y + w * 0.3]]); c.fill(); ink(c, 1.2, A(INK, 0.5)); c.strokeStyle = lite(col, 0.16); c.lineWidth = Math.max(1, w * 0.03); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(s * (w * 0.55 + i * w * 0.095), Y); c.lineTo(s * (w * 0.55 + i * w * 0.095), Y - w * 0.2); c.stroke(); } c.beginPath(); c.moveTo(s * w * 0.5, Y - w * 0.2); c.lineTo(s * w * 0.95, Y - w * 0.2); c.stroke(); }
    roofArt(c, 0, top - w * 0.28, cw * 1.12, o.rh || w * 1.5, roof, { seed: o.seed, bend: o.bend || 0, line: o.line });
    if (o.flag) { const bx = o.bend || 0, by = top - w * 0.28 - (o.rh || w * 1.5); c.strokeStyle = '#d8b060'; c.lineWidth = Math.max(1, w * 0.03); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - w * 0.5); c.stroke(); c.fillStyle = o.flag; c.beginPath(); c.moveTo(bx, by - w * 0.5); c.quadraticCurveTo(bx + w * 0.3, by - w * 0.56, bx + w * 0.62, by - w * 0.38); c.quadraticCurveTo(bx + w * 0.3, by - w * 0.34, bx, by - w * 0.2); c.closePath(); c.fill(); }
    if (o.ivy) for (let i = 0; i < 26; i++) { const u = R(0, 1); c.fillStyle = A(R.pick([o.ivy, dark(o.ivy, 0.25), lite(o.ivy, 0.2)]), 0.95); c.beginPath(); c.ellipse(-w * 0.5 + R(-0.04, 0.42) * w * (1 - u * 0.7), -u * h * 0.55, w * 0.07, w * 0.05, R(0, 3), 0, TAU); c.fill(); }
    c.restore();
  }
  // Moonwick itself: a heap of crooked towers round an old hall, s px wide, its foot at (x, y). o: wall, roofs, glass, far, fog
  function castle(c, x, y, s, o = {}) {
    const wl = o.wall || '#8a7f86', rf = o.roofs || ['#3f6a8a', '#8a4a50', '#4a7a6a'], T = (u, w, h, q) => tower(c, x + u * s, y, w * s, h * s, Object.assign({ wall: wl, roof: rf[0], glass: o.glass, far: o.far, fog: o.fog, fogK: o.fogK, line: o.line, lit: o.lit }, q)), bw = wl;
    T(-0.3, 0.06, 0.5, { seed: 3, lean: -0.035, bend: -0.03 * s, roof: rf[1], wall: dark(bw, 0.1) }); T(0.22, 0.06, 0.62, { seed: 5, lean: 0.03, bend: 0.035 * s, roof: rf[2 % rf.length], wall: dark(bw, 0.1), balcony: 0.6 }); T(-0.12, 0.075, 0.7, { seed: 8, lean: -0.012, bend: -0.03 * s, rh: 0.17 * s, wall: dark(bw, 0.05), side: -1, flag: '#d8594a' });
    // bridges between them
    for (const [a, b, Y, k] of [[-0.3, -0.12, 0.34, 0.06], [-0.1, 0.22, 0.46, 0.07], [0.22, 0.4, 0.26, 0.05]]) { const X0 = x + a * s, X1 = x + b * s, y0 = y - Y * s, h = 0.022 * s; c.fillStyle = dark(wl, 0.18); c.beginPath(); c.moveTo(X0, y0); c.quadraticCurveTo((X0 + X1) / 2, y0 - k * s * 0.3, X1, y0); c.lineTo(X1, y0 + h); c.quadraticCurveTo((X0 + X1) / 2, y0 - k * s * 0.1, X0, y0 + h * 3); c.closePath(); c.fill(); ink(c, 1, A(INK, 0.4)); }
    // the great hall: a steep roof, buttresses, a row of tall lit windows, a rose window in the gable
    const hx = x - 0.02 * s, hw = 0.36 * s, hh = 0.2 * s; c.save(); c.beginPath(); c.rect(hx - hw / 2, y - hh, hw, hh); c.clip(); if (o.far) { c.fillStyle = wl; c.fillRect(hx - hw / 2, y - hh, hw, hh); } else stones(c, hx - hw / 2, y - hh, hw, hh, wl, 9, { row: Math.max(6, s * 0.014) }); c.restore();
    const rh = 0.15 * s; poly(c, [[hx - hw * 0.54, y - hh], [hx - hw * 0.4, y - hh - rh], [hx + hw * 0.34, y - hh - rh], [hx + hw * 0.54, y - hh]]); c.fillStyle = lin(c, 0, y - hh - rh, 0, y - hh, lite(rf[0], 0.2), rf[0], dark(rf[0], 0.3)); c.fill(); ink(c, 1.2, A(INK, 0.5)); for (let i = 1; i < 6; i++) { c.strokeStyle = A(INK, 0.16); c.lineWidth = 1; c.beginPath(); const u = i / 6; c.moveTo(hx - hw * (0.4 + 0.14 * u), y - hh - rh * (1 - u)); c.lineTo(hx + hw * (0.34 + 0.2 * u), y - hh - rh * (1 - u)); c.stroke(); }
    for (let i = 0; i < 7; i++) { const X = hx - hw * 0.43 + i * hw * 0.143; windowArt(c, X, y - hh * 0.2, s * 0.018, hh * 0.56, { glass: o.glass || '#ffd27a', frame: lite(wl, 0.12) }); if (i < 6) { c.fillStyle = lin(c, X + hw * 0.05, 0, X + hw * 0.09, 0, dark(wl, 0.3), lite(wl, 0.12)); c.fillRect(X + hw * 0.055, y - hh * 0.86, hw * 0.034, hh * 0.86); } }
    for (const u of [-0.24, 0.02, 0.2]) { const X = hx + u * hw, Y = y - hh - rh * 0.3; poly(c, [[X - s * 0.018, Y], [X, Y - s * 0.05], [X + s * 0.018, Y]]); c.fillStyle = dark(rf[0], 0.2); c.fill(); windowArt(c, X, Y, s * 0.012, s * 0.02, { glass: o.glass || '#ffd27a', frame: lite(wl, 0.1) }); }
    T(0.06, 0.1, 0.56, { seed: 11, lean: 0.015, bend: 0.045 * s, rh: 0.2 * s, clock: true, roof: rf[1], flag: '#f0c45a' }); T(-0.21, 0.08, 0.36, { seed: 14, lean: -0.045, bend: -0.05 * s, rh: 0.15 * s, side: -1, roof: rf[2 % rf.length], ivy: o.ivy }); T(0.4, 0.07, 0.42, { seed: 17, lean: 0.05, bend: 0.04 * s, side: 1, roof: rf[0], balcony: 0.5, bside: -1 }); T(0.3, 0.05, 0.26, { seed: 21, lean: 0.02, bend: 0.02 * s, roof: rf[1], ivy: o.ivy }); T(-0.4, 0.055, 0.28, { seed: 23, lean: -0.06, bend: -0.03 * s, roof: rf[0] });
  }
  // an islet hanging in the air: a green top, a rocky keel, roots. w px wide, the grass at y
  function islet(c, x, y, w, o = {}) {
    const R = rng((o.seed || 1) + 60), col = o.rock || '#8a7a86', P = [], n = 9; for (let i = 0; i <= n; i++) { const u = i / n; P.push([x - w / 2 + u * w, y + Math.sin(u * Math.PI) * w * R(0.3, 0.5) * (o.keel || 1) + (i % 2 ? w * 0.05 : 0)]); }
    c.beginPath(); c.moveTo(x - w / 2, y); for (const p of P) c.lineTo(p[0], p[1]); c.lineTo(x + w / 2, y); c.closePath(); c.fillStyle = lin(c, 0, y, 0, y + w * 0.5, lite(col, 0.1), col, dark(col, 0.35)); c.fill(); c.save(); c.clip(); for (let i = 0; i < 12; i++) { c.fillStyle = A(i & 1 ? '#ffffff' : dark(col, 0.6), 0.1); poly(c, [[x + R(-0.5, 0.4) * w, y + R(0, 0.3) * w], [x + R(-0.4, 0.5) * w, y + R(0, 0.3) * w], [x + R(-0.4, 0.4) * w, y + R(0.1, 0.4) * w]]); c.fill(); } c.fillStyle = 'rgba(20,14,40,0.26)'; c.fillRect(x - w / 2, y, w * 0.4, w); c.restore();
    const gr = o.grass || '#6aa860'; c.fillStyle = dark(gr, 0.25); c.beginPath(); c.ellipse(x, y + w * 0.02, w * 0.52, w * 0.06, 0, 0, TAU); c.fill(); c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, w * 0.52, w * 0.05, 0, 0, TAU); c.fill(); c.strokeStyle = A(lite(gr, 0.5), 0.6); c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y - 0.6, w * 0.5, w * 0.045, 0, Math.PI, TAU); c.stroke();
    if (o.top) o.top(c, x, y, w, R);
  }
  // a clipped garden shape in a pot. kind: ball, cone, spiral, bird, bear
  function topiary(c, x, y, s, kind, col = '#3f8a4a', seed = 1, o = {}) {
    const R = rng(seed + 9), leaf = (X, Y, r) => { c.fillStyle = lin(c, X - r, Y - r, X + r, Y + r, dark(col, 0.24), col, lite(col, 0.16)); disc(c, X, Y, r); c.fill(); for (let i = 0; i < r * r * 0.12 + 8; i++) { const a = R(0, TAU), q = Math.sqrt(R(0, 1)) * r * 0.98, u = Math.cos(a) * 0.6 - Math.sin(a) * 0.8; c.fillStyle = A(u > 0 ? lite(col, 0.3) : dark(col, 0.42), 0.55); c.beginPath(); c.ellipse(X + Math.cos(a) * q, Y + Math.sin(a) * q, Math.max(1, r * 0.09), Math.max(0.7, r * 0.055), a, 0, TAU); c.fill(); } };
    c.fillStyle = '#5a4030'; c.fillRect(x - s * 0.025, y - s * 0.5, s * 0.05, s * 0.4);
    if (o.pot !== false) { c.fillStyle = lin(c, x - s * 0.13, 0, x + s * 0.13, 0, dark(o.pot || '#b86a48', 0.4), o.pot || '#b86a48', lite(o.pot || '#b86a48', 0.16)); poly(c, [[x - s * 0.13, y - s * 0.17], [x + s * 0.13, y - s * 0.17], [x + s * 0.09, y], [x - s * 0.09, y]]); c.fill(); rrOn(c, x - s * 0.15, y - s * 0.2, s * 0.3, s * 0.05, 2); c.fill(); }
    if (kind === 'ball') { leaf(x, y - s * 0.36, s * 0.17); leaf(x, y - s * 0.64, s * 0.13); leaf(x, y - s * 0.86, s * 0.085); } else if (kind === 'cone') { for (let i = 0; i < 7; i++) leaf(x, y - s * (0.28 + i * 0.105), s * (0.17 - i * 0.02)); }
    else if (kind === 'spiral') { for (let i = 0; i < 22; i++) { const u = i / 21; leaf(x + Math.sin(i * 0.62) * s * 0.1 * (1 - u * 0.75), y - s * (0.26 + u * 0.68), s * (0.1 - u * 0.055)); } }
    else if (kind === 'bird') { leaf(x, y - s * 0.4, s * 0.17); leaf(x + s * 0.1, y - s * 0.52, s * 0.1); leaf(x + s * 0.17, y - s * 0.7, s * 0.075); leaf(x - s * 0.17, y - s * 0.5, s * 0.08); leaf(x - s * 0.24, y - s * 0.6, s * 0.06); poly(c, [[x + s * 0.23, y - s * 0.72], [x + s * 0.33, y - s * 0.68], [x + s * 0.22, y - s * 0.66]]); c.fillStyle = dark(col, 0.1); c.fill(); }
    else { leaf(x, y - s * 0.36, s * 0.2); leaf(x, y - s * 0.66, s * 0.13); leaf(x - s * 0.1, y - s * 0.78, s * 0.05); leaf(x + s * 0.1, y - s * 0.78, s * 0.05); leaf(x - s * 0.18, y - s * 0.42, s * 0.07); leaf(x + s * 0.18, y - s * 0.42, s * 0.07); }
  }

  /* ---------- fire, candles, spells ---------- */
  const flameArt = v => spr('flame' + v, 70, 130, 35, 122, c => {
    const pal = [['#ff9a3a', '#ff6a2a', '#d8321e', '#ffd25a', '#ffae3a', '#fffbe0'], ['#5ae8a0', '#2fc07a', '#128a5a', '#b0ffce', '#6ff0a8', '#f4fff0'], ['#7ac8ff', '#3f8af0', '#2450c0', '#c0eaff', '#80c8ff', '#f4fbff']][v >> 2], tip = [-8, 6, 9, -4][v & 3];
    const body = (w, h, col, dx = 0) => { c.fillStyle = col; c.beginPath(); c.moveTo(-w * 0.55 + dx, 0); c.bezierCurveTo(-w * 1.25 + dx, -h * 0.34, -w * 0.5 + dx, -h * 0.55, tip * 0.6 + dx - w * 0.1, -h); c.bezierCurveTo(w * 0.1 + dx, -h * 0.78, w * 0.62 + dx, -h * 0.66, w * 0.7 + dx, -h * 0.42); c.bezierCurveTo(w * 1.1 + dx, -h * 0.24, w * 0.8 + dx, -h * 0.04, w * 0.5 + dx, 0); c.quadraticCurveTo(dx, h * 0.05, -w * 0.55 + dx, 0); c.closePath(); c.fill(); };
    body(27, 116, lin(c, 0, 0, 0, -116, pal[0], pal[1], pal[2])); body(19, 86, lin(c, 0, 0, 0, -86, pal[3], pal[4], pal[0]), 1); body(11, 54, lin(c, 0, 0, 0, -54, pal[5], pal[3], pal[4]), 1);
  }, 1);
  // a tongue of fire, its foot at (x, y); col: 0 orange, 1 green, 2 blue
  function flame(x, y, h, t, k = 0, col = 0) { const f = 0.86 + 0.16 * Math.sin(t * 11 + k * 2.3) + 0.07 * Math.sin(t * 23 + k), w = 0.92 + 0.12 * Math.sin(t * 8 + k * 1.7); ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, Math.sin(t * 5 + k) * 0.07, 1, 0, 0); ctx.scale(h / 116 * w, h / 116 * f); blitSprite(flameArt(col * 4 + ((k + Math.floor(t * 7)) & 3)), 0, 0); ctx.restore(); }
  const candleArt = v => spr('candle' + v, 24, 46, 12, 40, c => { const h = [26, 34, 20][v]; c.fillStyle = lin(c, -5, 0, 5, 0, '#c8b890', '#fff8e0', '#e8d8b0'); rrOn(c, -4.4, -h, 8.8, h, 2.4); c.fill(); ink(c, 1.2, A(INK, 0.6)); c.fillStyle = '#fff8e4'; for (const [x, l] of [[-3.4, 9], [2.6, 13], [0, 5]]) { rrOn(c, x - 1.4, -h - 1, 3, l, 1.5); c.fill(); } c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, -h - 3); c.stroke(); }, 1.8);
  // a candle standing at (x, y) (or floating); k: lamp strength (0 = painted glow only)
  function candle(x, y, s, t, k = 0, v = 0) { const h = [26, 34, 20][v] * s; put(candleArt(v), x, y, s); glow(x, y - h - 6 * s, 26 * s, '#ffb45a', 0.42); flame(x, y - h - 1.5 * s, 15 * s, t, Math.round(x) & 7); if (k) Lumen.lamp(x, y - h - 6 * s, 90 * s, '#ffb45a', k); }
  const torchArt = () => spr('torch', 40, 60, 20, 24, c => { c.fillStyle = lin(c, -6, 0, 6, 0, '#2c2832', '#6a6474', '#3a3642'); poly(c, [[-3, 4], [3, 4], [2, 30], [-2, 30]]); c.fill(); ink(c, 1.6); rrOn(c, -9, -8, 18, 13, 3); c.fillStyle = lin(c, -9, 0, 9, 0, '#4a4450', '#9a92a4', '#5a5460'); c.fill(); ink(c, 1.6); c.fillStyle = '#d8a94a'; c.fillRect(-9, -3, 18, 2.4); c.beginPath(); c.arc(0, 20, 6, 0, Math.PI); ink(c, 2.6, '#4a4450'); }, 1.6);
  function torch(x, y, t, k = 1, col = 0) { put(torchArt(), x, y); const cc = ['#ffa04a', '#5af0a0', '#6ab8ff'][col]; glow(x, y - 20, 60, cc, 0.34); flame(x, y - 6, 34, t, Math.round(x) & 7, col); if (k) Lumen.lamp(x, y - 20, 230, cc, k); }
  // the wand: this frame p points it
  function cast(p, ang, key, k = 1) {
    const f = Math.cos(ang) >= 0 ? 1 : -1, hx = Math.cos(ang) * 14, hy = -13 + Math.sin(ang) * 9; p.hands = f > 0 ? [null, [hx, hy]] : [[hx, hy], null]; p._wand = { t: G.clock, x: hx, y: hy, a: ang, key, k };
    return { x: p.x + p.w / 2 + hx + Math.cos(ang) * 15, y: p.y + p.h - 4 + hy + Math.sin(ang) * 15 };
  }
  function motes(x, y, r, key, t, n = 6, a = 1) { const s = SP(key); for (let i = 0; i < n; i++) { const q = i * 2.4 + t * (0.6 + (i % 3) * 0.35), R = r * (0.55 + 0.45 * Math.sin(t * 1.3 + i * 1.9)), k = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.3); ctx.fillStyle = A(i % 3 ? s.col : '#ffffff', a * (0.35 + 0.6 * k)); star(ctx, x + Math.cos(q) * R, y + Math.sin(q) * R * 0.8, 1.6 + k * 2.2, 0.32, 4, q); ctx.fill(); } }
  // a spell in the air: a braided rope of light
  function beam(x0, y0, x1, y1, key, t, k = 1) {
    const s = SP(key), d = Math.hypot(x1 - x0, y1 - y0); if (d < 4) return; const n = Math.max(6, Math.round(d / 14)), ux = (x1 - x0) / d, uy = (y1 - y0) / d; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    for (const [w, col, am, ph] of [[13 * k, A(s.col, 0.16), 5, 0], [4.4 * k, A(s.col, 0.85), 5.5, 0], [3 * k, A(s.dark, 0.8), 5.5, 3.1], [1.8 * k, '#ffffff', 2.4, 1]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, q = Math.sin(u * d * 0.05 - t * 16 + ph) * am * k * Math.sin(u * Math.PI); ctx.lineTo(x0 + ux * d * u - uy * q, y0 + uy * d * u + ux * q); } ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i / 5) % 1; ctx.fillStyle = '#ffffff'; star(ctx, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(i * 3 + t * 8) * 6, 3.4 * k, 0.3, 4, t * 4 + i); ctx.fill(); } ctx.restore();
    Lumen.lamp((x0 + x1) / 2, (y0 + y1) / 2, Math.max(120, d * 0.7), s.col, 0.5 * k);
  }
  const sigilArt = key => spr('sigil' + key, 220, 220, 110, 110, c => {
    const s = SP(key), R = rng(key.length * 7 + key.charCodeAt(0)); c.strokeStyle = s.col; c.lineCap = 'round'; for (const [r, w] of [[100, 3], [92, 1.2], [70, 2], [30, 1.6]]) { disc(c, 0, 0, r); c.lineWidth = w; c.stroke(); }
    const n = 5 + key.length % 3; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i <= n; i++) { const a = i * TAU * 2 / n - TAU / 4; c.lineTo(Math.cos(a) * 70, Math.sin(a) * 70); } c.stroke();
    for (let i = 0; i < 14; i++) { c.save(); c.rotate(i * TAU / 14); c.translate(0, -81); c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(R(-5, 5), R(-6, 6)); c.lineTo(R(-5, 5), R(-6, 6)); } c.stroke(); if (i % 3 === 0) { c.fillStyle = s.col; disc(c, R(-4, 4), R(-5, 5), 1.6); c.fill(); } c.restore(); }
  }, 1.3);
  function sigil(x, y, r, key, t, a = 1, flat = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.globalAlpha *= a; glow(0, 0, r * 1.2, SP(key).col, 0.28); ctx.rotate(t * 0.7); ctx.scale(r / 100, r / 100); blitSprite(sigilArt(key), 0, 0); ctx.restore(); }

  /* ---------- the first-years' clothes: robe, scarf, hat, wand ---------- */
  const SPOT = [[-3.4, -30.4], [3.2, -31.2], [-0.4, -34.4], [4, -36], [-2.6, -37.6], [1.2, -39.6], [-0.6, -42.6], [2.8, -43.4], [1.6, -46.4], [5, -47.6]];
  // the hat in the body's own units (brim at y -25): its cloth is in the wearer's dark colour, a band, a patch, a star for each spell
  function hatIn(g, id, t, n, tassel, sway = 0) {
    const col = id ? '#2f4f9a' : '#a8452c', band = id ? '#8fc0ff' : '#ffb45a', f = Math.sin(t * 2.4 + id * 2) * 1.2 + sway * 6;
    g.lineJoin = 'round'; g.beginPath(); g.moveTo(-15.5, -24); g.quadraticCurveTo(-9, -28.4, 0, -28.2); g.quadraticCurveTo(9, -28.4, 15.5, -24.4); g.quadraticCurveTo(8, -21.6, 0, -21.9); g.quadraticCurveTo(-8, -21.6, -15.5, -24); g.closePath(); g.fillStyle = lin(g, -15, 0, 15, 0, dark(col, 0.34), col, lite(col, 0.16)); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.moveTo(-9.6, -25.6); g.bezierCurveTo(-8, -33, -5, -41, -2 + f * 0.5, -47); g.bezierCurveTo(1 + f, -52, 8 + f * 1.4, -53, 12.5 + f * 1.8, -47.5); g.bezierCurveTo(8 + f, -48.5, 6 + f * 0.6, -45, 6, -40); g.bezierCurveTo(6.6, -35, 8.4, -30, 9.6, -25.6); g.quadraticCurveTo(0, -22.8, -9.6, -25.6); g.closePath(); g.fillStyle = lin(g, -9, 0, 9, 0, dark(col, 0.3), col, lite(col, 0.22), col); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = A(dark(col, 0.6), 0.5); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-5.6, -37.4); g.quadraticCurveTo(0, -35.4, 5.6, -38.4); g.moveTo(-3.6, -42.4); g.quadraticCurveTo(1, -40.8, 5.4, -43.6); g.stroke();
    g.beginPath(); g.moveTo(-9.9, -25.4); g.quadraticCurveTo(0, -22.6, 9.9, -25.4); g.lineTo(9, -29); g.quadraticCurveTo(0, -26.4, -9, -29); g.closePath(); g.fillStyle = band; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); g.fillStyle = '#ffe08a'; rrOn(g, -2.4, -28, 4.8, 4, 1); g.fill(); g.stroke(); g.fillStyle = band; g.fillRect(-1, -26.8, 2, 1.6);
    for (let k = 0; k < Math.min(10, n); k++) { const c = WIZ_CLASSES[WIZ_ORDER[k]], sp = c.spell === 'frostflame' ? '#9fe0ff' : WIZ_SPELLS[c.spell].col, [x, y] = SPOT[k], q = 0.8 + 0.2 * Math.sin(t * 4 + k * 1.7), sh = f * Math.max(0, (-y - 36) / 12); g.fillStyle = A(sp, 0.35); disc(g, x + sh, y, 2.9 * q); g.fill(); star(g, x + sh, y, 2.3 * q); g.fillStyle = sp; g.fill(); g.strokeStyle = A(INK, 0.5); g.lineWidth = 0.4; g.stroke(); }
    if (tassel) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(12.5 + f * 1.8, -47.5); g.quadraticCurveTo(16 + f, -43, 14.6 + f, -38); g.stroke(); g.fillStyle = '#ffd23f'; rrOn(g, 13 + f, -39, 3.2, 5.4, 1); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.7; g.stroke(); }
  }
  function hat(id, x, y, s, n, tassel) { ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.7, s * 1.7); ctx.translate(0, 25); hatIn(ctx, id, G.clock, n, tassel); ctx.restore(); }
  defineOutfitPart('mwCape', { layer: 'back', draw(c) { // the short cape of the robe, trailing
    const g = c.g, id = c.id, col = id ? '#263a70' : '#6e2c22', s = cl(-(c.vx || 0) / 40, -7, 7), w = Math.sin(c.t * 6 + id) * (Math.abs(c.vx || 0) > 20 ? 1.6 : 0.4);
    g.beginPath(); g.moveTo(-9.6, -13); g.bezierCurveTo(-13 + s * 0.4, -8, -13.6 + s, -3, -14 + s * 1.3, 0.6 + w); g.quadraticCurveTo(s, 2.6, 14 + s * 1.3, 0.4 - w); g.bezierCurveTo(13.6 + s, -3, 13 + s * 0.4, -8, 9.6, -13); g.closePath(); g.fillStyle = lin(g, 0, -13, 0, 2, col, dark(col, 0.3)); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  } });
  defineOutfitPart('mwRobe', { draw(c) {
    const g = c.g, id = c.id, col = id ? '#31508f' : '#8f3a28', trim = id ? '#a8d0ff' : '#ffc070', s = cl(-(c.vx || 0) / 60, -4, 4);
    g.save(); g.beginPath(); g.moveTo(-10.6, -10.4); g.quadraticCurveTo(0, -7.4, 10.6, -10.4); g.lineTo(11.6 + s * 0.4, -0.4); g.quadraticCurveTo(0, 1.4, -11.6 + s * 0.4, -0.4); g.closePath(); g.fillStyle = lin(g, -11, 0, 11, 0, dark(col, 0.28), col, lite(col, 0.18)); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke(); g.clip();
    g.fillStyle = trim; g.fillRect(-13, -2.5, 26, 1.7); g.strokeStyle = A(dark(col, 0.6), 0.6); g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -8); g.lineTo(s * 0.3, 1); g.moveTo(-6, -7); g.lineTo(-7, 0); g.moveTo(6, -7); g.lineTo(7, 0); g.stroke(); g.restore();
    // a striped scarf, one end hanging
    const st = (x, y, w, h, n, v) => { for (let i = 0; i < n; i++) { g.fillStyle = i & 1 ? '#fff3d8' : trim; if (v) g.fillRect(x, y + i * h / n, w, h / n + 0.2); else g.fillRect(x + i * w / n, y, w / n + 0.2, h); } }; g.save(); rrOn(g, -10.2, -12, 20.4, 3.6, 1.8); g.save(); g.clip(); st(-10.2, -12, 20.4, 3.6, 9); g.restore(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke(); const X = (c.face >= 0 ? -6.6 : 3.4); g.translate(X, -9); g.rotate(s * 0.09); rrOn(g, 0, 0, 3.4, 7, 0.8); g.save(); g.clip(); st(0, 0, 3.4, 7, 5, true); g.restore(); g.stroke(); g.restore();
    star(g, 0, -9.8, 1.9); g.fillStyle = '#ffe08a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.6; g.stroke();
  } });
  const bare = () => { const st = G.mst; return st && st.cut && st.cut.hats; };
  defineOutfitPart('mwHat', { layer: 'head', lift: 24, draw(c) { const st = G.mst && G.mst.stars ? G.mst : null; if (!bare()) hatIn(c.g, c.id, c.t, st ? wizHatStars(st) : 5, st && wizChampOf(st) === c.id, cl(-(c.vx || 0) / 400, -0.6, 0.6)); } });
  defineOutfitPart('mwWand', { layer: 'front', draw(c) {
    const p = G.players[c.id], q = p && p._wand, g = c.g; if (!q || G.clock - q.t > 0.05) return; const s = SP(q.key);
    g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(6, -1.6, 14, 0); g.stroke(); g.strokeStyle = '#9a6a3c'; g.lineWidth = 2; g.stroke(); g.strokeStyle = '#ffe0a0'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0.4, 0); g.lineTo(2, -0.2); g.stroke(); const k = q.k * (0.85 + 0.15 * Math.sin(c.t * 30)); g.fillStyle = A(s.col, 0.4); disc(g, 15, 0, 6 * k); g.fill(); g.fillStyle = '#ffffff'; star(g, 15, 0, 5 * k, 0.3, 4, c.t * 5); g.fill(); g.restore();
  } });
  defineOutfit('moonwick', { both: [['mwCape'], ['mwRobe'], ['mwHat'], ['mwWand']] });
  defineOutfit('moonwickBare', { both: [['mwCape'], ['mwRobe'], ['mwWand']] });

  /* ---------- Headmistress Thimblewick in her flying armchair ---------- */
  const CH = '#8f3d46', PT = ['#c97a4a', '#4f86a8', '#e0b452', '#5f9a72', '#b85a6a'], RB = '#2f7468', HR = '#f6f2ea', SK = '#f4d6bc';
  const patch = (c, x, y, w, h, k, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); rrOn(c, -w / 2, -h / 2, w, h, 3); c.fillStyle = PT[k]; c.fill(); c.save(); c.clip(); c.strokeStyle = A(k & 1 ? '#fff6d8' : INK, 0.3); c.lineWidth = 1.6; for (let i = -4; i < 5; i++) { c.beginPath(); if (k === 0 || k === 3) { c.moveTo(i * 6, -h); c.lineTo(i * 6, h); } else if (k === 1) { c.moveTo(i * 6 - h, -h); c.lineTo(i * 6 + h, h); } c.stroke(); if (k === 2 || k === 4) { c.fillStyle = A('#fff6d8', 0.5); disc(c, i * 6, (i & 1) * 6 - 2, 1.5); c.fill(); } } c.restore(); c.setLineDash([2.4, 2.2]); c.strokeStyle = A('#fff2d0', 0.85); c.lineWidth = 1.1; rrOn(c, -w / 2 + 1.6, -h / 2 + 1.6, w - 3.2, h - 3.2, 2); c.stroke(); c.setLineDash([]); c.restore(); };
  const chairBack = () => spr('chairb', 110, 140, 55, 128, c => {
    c.beginPath(); c.moveTo(-35, -20); c.bezierCurveTo(-42, -60, -46, -92, -40, -108); c.bezierCurveTo(-34, -124, -16, -118, -4, -120); c.bezierCurveTo(12, -124, 30, -122, 35, -106); c.bezierCurveTo(40, -90, 34, -58, 30, -20); c.closePath(); c.fillStyle = lin(c, -42, -100, 36, -30, dark(CH, 0.2), lite(CH, 0.12), CH, dark(CH, 0.3)); c.fill(); c.save(); c.clip();
    patch(c, -26, -100, 26, 22, 0, -0.1); patch(c, 20, -98, 24, 24, 3, 0.08); patch(c, -24, -60, 22, 26, 4, 0.05); patch(c, 22, -58, 20, 26, 1, -0.06); patch(c, -4, -112, 18, 14, 2, 0.03); c.fillStyle = lin(c, 0, -60, 0, -20, 'rgba(30,8,20,0)', 'rgba(30,8,20,0.5)'); c.fillRect(-60, -70, 120, 60); c.restore();
    c.beginPath(); c.moveTo(-35, -20); c.bezierCurveTo(-42, -60, -46, -92, -40, -108); c.bezierCurveTo(-34, -124, -16, -118, -4, -120); c.bezierCurveTo(12, -124, 30, -122, 35, -106); c.bezierCurveTo(40, -90, 34, -58, 30, -20); ink(c, 2.4); c.strokeStyle = A('#ffd9a0', 0.8); c.lineWidth = 1.6; c.setLineDash([1, 4]); c.beginPath(); c.moveTo(-31, -26); c.bezierCurveTo(-38, -60, -41, -92, -36, -104); c.bezierCurveTo(-30, -118, 26, -120, 31, -103); c.bezierCurveTo(35, -90, 30, -58, 26, -26); c.stroke(); c.setLineDash([]);
    for (const [x, y] of [[-10, -84], [8, -86], [-8, -62], [8, -64]]) { disc(c, x, y, 2.4); c.fillStyle = '#e8b860'; c.fill(); ink(c, 1); } for (const x of [-40, 34]) { disc(c, x, -110, 5); c.fillStyle = lin(c, x - 5, -115, x + 5, -105, '#ffe6a0', '#c08a2e'); c.fill(); ink(c, 1.6); }
  }, 1.9);
  const chairFront = () => spr('chairf', 120, 80, 60, 66, c => {
    for (const x of [-32, 28]) { c.fillStyle = lin(c, x - 4, 0, x + 6, 0, '#4a2c1c', '#9a6a40', '#5a3824'); c.beginPath(); c.moveTo(x - 4, -10); c.quadraticCurveTo(x - 6, 0, x - 2, 8); c.lineTo(x + 4, 8); c.quadraticCurveTo(x + 7, 0, x + 6, -10); c.closePath(); c.fill(); ink(c, 1.8); }
    rrOn(c, -38, -38, 74, 30, 10); c.fillStyle = lin(c, 0, -38, 0, -8, lite(CH, 0.2), CH, dark(CH, 0.36)); c.fill(); c.save(); c.clip(); patch(c, -16, -26, 24, 18, 2, 0.05); patch(c, 14, -22, 26, 18, 1, -0.05); c.restore(); rrOn(c, -38, -38, 74, 30, 10); ink(c, 2.4);
    // a fringe along the bottom
    c.fillStyle = '#e8b860'; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(-34 + i * 4, -9); c.lineTo(-32 + i * 4 + (i % 3 - 1), -1.5 - (i % 2)); c.lineTo(-30.6 + i * 4, -9); c.closePath(); c.fill(); } c.fillStyle = '#b8862e'; c.fillRect(-35, -11, 69, 2.6);
    for (const [x, k] of [[-45, 3], [27, 0]]) { rrOn(c, x, -58, 20, 48, 10); c.fillStyle = lin(c, x, 0, x + 20, 0, dark(CH, 0.3), lite(CH, 0.14), dark(CH, 0.2)); c.fill(); c.save(); c.clip(); patch(c, x + 10, -26, 18, 20, k, 0.06); c.restore(); rrOn(c, x, -58, 20, 48, 10); ink(c, 2.4); disc(c, x + 10, -48, 7.4); c.fillStyle = lin(c, x, -55, x + 18, -42, lite(CH, 0.26), dark(CH, 0.2)); c.fill(); ink(c, 1.6); c.beginPath(); for (let a = 0; a < 12; a += 0.5) c.lineTo(x + 10 + Math.cos(a) * a * 0.5, -48 + Math.sin(a) * a * 0.5); ink(c, 1.1, A(INK, 0.6)); }
  }, 1.9);
  const gown = () => spr('gown', 64, 60, 30, 54, c => {
    c.beginPath(); c.moveTo(-17, -4); c.bezierCurveTo(-20, -22, -10, -40, 0, -42); c.lineTo(8, -42); c.bezierCurveTo(18, -38, 26, -22, 24, -4); c.quadraticCurveTo(4, 2, -17, -4); c.closePath(); c.fillStyle = lin(c, -17, 0, 24, 0, dark(RB, 0.34), RB, lite(RB, 0.2), RB); c.fill(); ink(c, 2.2); c.strokeStyle = A(dark(RB, 0.6), 0.6); c.lineWidth = 1.2; for (const [x, d] of [[-8, -3], [2, 0], [13, 3]]) { c.beginPath(); c.moveTo(x + 2, -26); c.quadraticCurveTo(x, -14, x + d, -3); c.stroke(); } c.fillStyle = '#e8b860'; for (let i = 0; i < 9; i++) { star(c, -14 + i * 4.6, -6 + Math.sin(i / 8 * Math.PI) * 2.4, 1.7); c.fill(); }
    // a knitted shawl with a moon brooch
    c.beginPath(); c.moveTo(-14, -26); c.quadraticCurveTo(-10, -42, 4, -44); c.quadraticCurveTo(18, -42, 21, -26); c.quadraticCurveTo(10, -18, 4, -14); c.quadraticCurveTo(-4, -20, -14, -26); c.closePath(); c.fillStyle = lin(c, -14, -40, 21, -20, '#e8c890', '#d8925a', '#a85a48'); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(80,30,30,0.35)'; c.lineWidth = 1; for (let i = -14; i < 26; i += 4) { c.beginPath(); c.moveTo(i, -46); c.lineTo(i - 6, -10); c.moveTo(i - 6, -46); c.lineTo(i + 2, -10); c.stroke(); } c.restore(); ink(c, 1.8); c.fillStyle = '#e8c890'; for (let i = 0; i < 9; i++) { const u = i / 8; c.beginPath(); c.ellipse(-14 + u * 35, -26 + Math.sin(u * Math.PI) * 13, 1.4, 3, 0, 0, TAU); c.fill(); }
    disc(c, 4, -36, 3.6); c.fillStyle = '#ffe9a8'; c.fill(); ink(c, 1.2); c.beginPath(); c.arc(5.4, -36.8, 2.6, 0, TAU); c.fillStyle = '#c08a2e'; c.fill();
  }, 2.2);
  const head = () => spr('hmhead', 56, 50, 26, 26, c => {
    for (const [x, y, r] of [[-13, 4, 7], [-15, -4, 7.4], [-11, -10, 7], [12, -9, 6], [14, -2, 5], [-9, 10, 5.4]]) { disc(c, x, y, r); c.fillStyle = rad(c, x + 2, y - 2, 1, r * 1.3, '#ffffff', HR, '#c8c0d0'); c.fill(); ink(c, 1.8); c.beginPath(); c.arc(x, y, r * 0.5, 0.6, 3.6); ink(c, 1, A('#8a8098', 0.6)); }
    disc(c, 0, 0, 13); c.fillStyle = rad(c, 4, -5, 2, 17, '#ffeedd', SK, '#d8a486'); c.fill(); ink(c, 2.2);
    c.fillStyle = 'rgba(236,104,110,0.38)'; for (const x of [-5.6, 9.4]) { c.beginPath(); c.ellipse(x, 5, 3.2, 2.2, 0, 0, TAU); c.fill(); } c.strokeStyle = A('#a8684e', 0.55); c.lineWidth = 0.9; c.beginPath(); c.arc(-3, 1.4, 5.4, 0.7, 2.2); c.moveTo(12, 4.4); c.arc(7.5, 1.6, 5.2, 0.9, 1.9); c.moveTo(-4, -9); c.quadraticCurveTo(2, -10.4, 8, -9); c.stroke();
    disc(c, 0, 14, 2); c.fillStyle = SK; c.fill();
  }, 2.6);
  const hmHat = () => spr('hmhat', 80, 92, 34, 82, c => {
    const H1 = '#2c4a86'; c.beginPath(); c.ellipse(0, 0, 25, 5.4, -0.03, 0, TAU); c.fillStyle = lin(c, -25, 0, 25, 0, dark(H1, 0.36), H1, lite(H1, 0.24)); c.fill(); ink(c, 2.1);
    const p = () => { c.beginPath(); c.moveTo(-14, -1); c.bezierCurveTo(-12, -20, -10, -40, -5, -54); c.bezierCurveTo(0, -70, 12, -78, 27, -70); c.bezierCurveTo(30, -66, 27, -62, 24, -63); c.bezierCurveTo(14, -66, 7, -58, 6, -44); c.bezierCurveTo(6, -28, 12, -14, 14, -1); c.quadraticCurveTo(0, 4, -14, -1); c.closePath(); }; p(); c.fillStyle = lin(c, -14, 0, 16, 0, dark(H1, 0.34), H1, lite(H1, 0.26), H1); c.fill(); c.save(); c.clip();
    c.strokeStyle = A(dark(H1, 0.7), 0.5); c.lineWidth = 1.2; for (const y of [-24, -36, -48, -58]) { c.beginPath(); c.moveTo(-14, y); c.quadraticCurveTo(0, y + 5, 14, y - 3); c.stroke(); } c.fillStyle = '#ffe9a8'; for (const [x, y, r] of [[-5, -20, 2.4], [5, -30, 1.8], [-3, -42, 2], [2, -54, 1.6], [12, -66, 1.7], [7, -15, 1.4]]) { star(c, x, y, r); c.fill(); } c.restore(); p(); ink(c, 2.1);
    c.beginPath(); c.moveTo(-14.4, -2); c.quadraticCurveTo(0, 3, 14.4, -2); c.lineTo(12.8, -9.4); c.quadraticCurveTo(0, -5, -13.4, -9.4); c.closePath(); c.fillStyle = lin(c, -14, 0, 14, 0, '#a8722a', '#f0c050', '#c88a34'); c.fill(); ink(c, 1.4); patch(c, 5, -22, 9, 9, 4, 0.2); disc(c, 27, -62, 3.2); c.fillStyle = '#ffd86a'; c.fill(); ink(c, 1.2); c.fillStyle = INK; c.fillRect(26.4, -60.8, 1.4, 2);
  }, 2.2);
  const cup = () => spr('hmcup', 30, 22, 12, 12, c => { c.beginPath(); c.arc(8.6, -1, 3.6, -1.3, 1.5); ink(c, 3.4); c.beginPath(); c.arc(8.6, -1, 3.6, -1.3, 1.5); ink(c, 1.6, '#fff8ec'); c.beginPath(); c.moveTo(-8, -6); c.lineTo(8, -6); c.quadraticCurveTo(7.4, 5, 0, 6); c.quadraticCurveTo(-7.4, 5, -8, -6); c.closePath(); c.fillStyle = lin(c, -8, 0, 8, 0, '#d8ccd8', '#ffffff', '#efe4ec'); c.fill(); ink(c, 1.6); c.fillStyle = '#d8594a'; for (const x of [-4, 0, 4]) { disc(c, x, -1, 1.2); c.fill(); } c.beginPath(); c.ellipse(0, -6, 7.4, 1.8, 0, 0, TAU); c.fillStyle = '#a8683a'; c.fill(); ink(c, 1); }, 2.4);
  function hm(c, g) {
    const t = c.t; ctx.save(); ctx.globalAlpha *= cl(c.alpha == null ? 1 : c.alpha, 0, 1); const s = c.s;
    // the magic that holds the chair up: a turning circle and falling sparks
    sigil(c.x, c.y + 12 * s, 40 * s, 'glow', t, 0.55, 0.24); for (let k = 0; k < 7; k++) { const u = (t * 0.6 + k / 7) % 1; ctx.fillStyle = A(k & 1 ? '#ffe9a8' : '#ffffff', (1 - u) * 0.9); star(ctx, c.x + Math.sin(k * 2.4) * 34 * s, c.y + (8 + u * 40) * s, (3.4 - u * 2) * s, 0.3, 4, t * 3 + k); ctx.fill(); }
    ctx.translate(c.x, c.y + g.bob * s); ctx.scale(s * (c.face || 1), s); ctx.rotate(g.lean); blitSprite(chairBack(), 0, 0); blitSprite(chairFront(), 0, 0);
    // little buckled boots swinging over the cushion's edge
    for (const [x, d] of [[10, 0], [19, 1.6]]) { const q = Math.sin(t * 2.4 + d) * 0.25; ctx.save(); ctx.translate(x, -38); ctx.rotate(q); ctx.fillStyle = '#e8dcc8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; rr(-2.6, -2, 5.2, 10, 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#4a2f2a'; ctx.beginPath(); ctx.moveTo(-3.6, 6); ctx.lineTo(3.4, 6); ctx.quadraticCurveTo(9.4, 8, 9.6, 12); ctx.lineTo(-3.6, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f0c050'; ctx.fillRect(-1, 7.2, 3.6, 2.6); ctx.restore(); }
    blitSprite(gown(), 0, -34);
    const arm = (sx, a, front) => { const hx = sx + Math.sin(a) * 21, hy = -64 + Math.cos(a) * 21; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sx, -64); ctx.quadraticCurveTo((sx + hx) / 2 - Math.cos(a) * 4, (-64 + hy) / 2 + Math.sin(a) * 4, hx - Math.sin(a) * 3, hy - Math.cos(a) * 3); ctx.stroke(); ctx.strokeStyle = front ? lite(RB, 0.1) : dark(RB, 0.16); ctx.lineWidth = 7.4; ctx.stroke(); ctx.save(); ctx.translate(hx - Math.sin(a) * 3, hy - Math.cos(a) * 3); ctx.rotate(-a); ctx.fillStyle = '#e8b860'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3; rr(-6, -3, 12, 4.4, 2); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.fillStyle = SK; ctx.strokeStyle = INK; ctx.lineWidth = 1.7; circle(hx, hy, 4.2); ctx.fill(); ctx.stroke(); return { x: hx, y: hy }; };
    const ch = arm(-8, g.armC, false); ctx.save(); ctx.translate(ch.x + 4, ch.y - 6); ctx.rotate(g.cupUp ? 0.5 : Math.sin(t * 1.4) * 0.08); blitSprite(cup(), 0, 0); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; for (const d of [-2, 2.4]) { ctx.beginPath(); for (let q = 0; q < 9; q++) ctx.lineTo(d + Math.sin(t * 3.4 + q * 0.8 + d) * 2, -8 - q * 2.4); ctx.stroke(); } ctx.restore();
    // her head: the face is painted, the eyes, brows and mouth move
    ctx.save(); ctx.translate(4, -80); ctx.rotate(Math.sin(t * 1.7) * 0.03 + (c.pose === 'laugh' ? Math.sin(t * 20) * 0.05 : 0)); blitSprite(head(), 0, 0);
    const shut = g.eyes === 'shut', wide = g.eyes === 'wide', lx = c.look ? cl((c.look.x - c.x) * (c.face || 1) / 90, -1.4, 1.4) : Math.sin(t * 0.7) * 0.8 + 0.7;
    for (const ex of [-3.4, 7.2]) { if (shut) { ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.arc(ex, -2.6, 3, 0.25, Math.PI - 0.25); ctx.stroke(); } else { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(ex, -2, 3.7, wide ? 4.8 : 3.8, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3f8a6a'; circle(ex + lx, -1.6, wide ? 1.7 : 2.3); ctx.fill(); ctx.fillStyle = INK; circle(ex + lx, -1.6, 1.2); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(ex + lx - 0.7, -2.5, 0.8); ctx.fill(); } }
    // spectacles on a gold chain
    ctx.strokeStyle = '#c08a2e'; ctx.lineWidth = 1.5; for (const ex of [-3.4, 7.2]) { circle(ex, -2, 5); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(1.4, -2.6); ctx.quadraticCurveTo(2, -4, 2.4, -2.6); ctx.moveTo(-8.4, -2); ctx.quadraticCurveTo(-13, 4, -10, 12); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-5, -4, 1.6, 2.6, 0.6, 0, TAU); ctx.ellipse(5.6, -4, 1.6, 2.6, 0.6, 0, TAU); ctx.fill();
    const br = c.mood === 'cross' ? 1 : wide || g.mouth === 'open' ? -1 : 0; ctx.strokeStyle = '#d8d0dc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-7.4, -8.4 - br * -1.2); ctx.quadraticCurveTo(-4, -11 + br * 1.4, -0.4, -9 + br * 1.4); ctx.moveTo(4, -9 + br * 1.4); ctx.quadraticCurveTo(7.6, -11 + br * 1.4, 11, -8.4 + br * -1.2); ctx.stroke();
    ctx.fillStyle = rad(ctx, 4.8, 1.6, 0.4, 6, '#ffd8c4', '#eeb090', '#d88a70'); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(3.6, 2.8, 4.4, 3.7, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.7; if (g.mouth === 'o') { ctx.fillStyle = '#7a2436'; ctx.beginPath(); ctx.ellipse(3.6, 9, 2.3, 2.7, 0, 0, TAU); ctx.fill(); ctx.stroke(); } else if (g.mouth === 'open') { ctx.fillStyle = '#7a2436'; ctx.beginPath(); ctx.moveTo(-1.4, 7.4); ctx.quadraticCurveTo(3.6, 9, 8.8, 7.2); ctx.quadraticCurveTo(7.4, 13, 3.4, 12.8); ctx.quadraticCurveTo(-0.6, 12.4, -1.4, 7.4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(2.2, 8.3, 2.6, 1.7); } else if (g.mouth === 'flat') { ctx.beginPath(); ctx.moveTo(-0.6, 9); ctx.lineTo(7.6, 8.6); ctx.stroke(); } else if (g.mouth === 'smile') { ctx.beginPath(); ctx.moveTo(-1, 7.8); ctx.quadraticCurveTo(3.6, 11.6, 8.6, 7.4); ctx.stroke(); }
    ctx.save(); ctx.translate(0, -9.6); ctx.rotate(g.hat); blitSprite(hmHat(), 0, 0); ctx.restore(); ctx.restore();
    const wh = arm(15, g.armW, true), a = g.armW, wx = wh.x + Math.sin(a) * 19, wy = wh.y + Math.cos(a) * 19; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(wh.x - Math.sin(a) * 4, wh.y - Math.cos(a) * 4); ctx.quadraticCurveTo((wh.x + wx) / 2 + 3, (wh.y + wy) / 2 - 3, wx, wy); ctx.stroke(); ctx.strokeStyle = '#a8763c'; ctx.lineWidth = 2.2; ctx.stroke();
    const k = c.pose === 'cast' ? 1.7 : 1; glow(wx, wy, 15 * k, '#ffe08a', 0.55 + 0.25 * Math.sin(t * 6)); ctx.fillStyle = '#fffbe6'; star(ctx, wx, wy, 5.4 * k, 0.3, 4, t * 2); ctx.fill(); ctx.restore();
    Lumen.lamp(c.x, c.y - 50 * s, 150 * s, '#ffdfa0', 0.4);
  }

  /* ---------- small things every class shares ---------- */
  function shade(x, y, w, a = 0.26) { ctx.fillStyle = 'rgba(12,10,28,' + a + ')'; ctx.beginPath(); ctx.ellipse(x, y + 1, w / 2, Math.min(9, w * 0.07 + 2), 0, 0, TAU); ctx.fill(); }
  function pill(x, y, w, h, r = h / 2) { ctx.fillStyle = 'rgba(12,16,24,0.74)'; rr(x, y, w, h, r); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.2; ctx.stroke(); }
  function pips(x, y, n, full, col) { for (let q = 0; q < n; q++) { const X = x + (q - (n - 1) / 2) * 13, on = q < full; if (on) glow(X, y, 11, col, 0.45); ctx.fillStyle = on ? col : 'rgba(16,18,30,0.6)'; circle(X, y, 4.4); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.stroke(); } }
  function pillar(c, x, y0, y1, w, col, seed = 1) { stones(c, x - w / 2, y0, w, y1 - y0, col, seed, { row: w * 0.42, len: w * 0.6 }); c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, 'rgba(10,6,24,0.62)', 'rgba(10,6,24,0.1)', 'rgba(255,236,206,0.16)', 'rgba(10,6,24,0.3)'); c.fillRect(x - w / 2, y0, w, y1 - y0); for (const [Y, h, k] of [[y0, w * 0.26, 1.36], [y0 + w * 0.26, w * 0.14, 1.18], [y1 - w * 0.34, w * 0.34, 1.36], [y1 - w * 0.48, w * 0.14, 1.18]]) { c.fillStyle = lin(c, x - w * k / 2, 0, x + w * k / 2, 0, dark(col, 0.45), col, lite(col, 0.24), dark(col, 0.1)); rrOn(c, x - w * k / 2, Y, w * k, h, 2.5); c.fill(); ink(c, 1.4, A(INK, 0.5)); } }
  // an arched plank door in a stone frame, its foot at (cx, gy)
  function door(cx, gy, w, h, col = '#5a3a2a', o = {}) {
    const r = Math.min(w / 2 - 4, 26); blitSprite(spr('door' + [w, h, col].join(), w + 40, h + 34, w / 2 + 20, h + 26, c => {
      const arch = m => { c.beginPath(); c.moveTo(-w / 2 - m, 0); c.lineTo(-w / 2 - m, -h + r); c.quadraticCurveTo(-w / 2 - m, -h - m, 0, -h - m); c.quadraticCurveTo(w / 2 + m, -h - m, w / 2 + m, -h + r); c.lineTo(w / 2 + m, 0); c.closePath(); };
      c.save(); arch(11); c.clip(); stones(c, -w / 2 - 14, -h - 14, w + 28, h + 14, '#a39a9c', w + 3, { row: 13, len: 19 }); c.restore(); arch(11); ink(c, 2.4);
      c.save(); arch(0); c.clip(); B.boards(c, -w / 2, -h, w, h, lite(col, 0.16), 7, { up: true, row: w / 5 }); c.fillStyle = lin(c, -w / 2, 0, w / 2, 0, 'rgba(255,230,190,0.16)', 'rgba(0,0,0,0)', 'rgba(20,6,10,0.4)'); c.fillRect(-w / 2, -h, w, h); for (const y of [-h * 0.74, -h * 0.26]) { c.fillStyle = lin(c, 0, y - 4, 0, y + 4, '#6a6472', '#2c2832'); c.beginPath(); c.moveTo(-w / 2, y - 3.4); c.lineTo(w * 0.24, y - 2.4); c.quadraticCurveTo(w * 0.42, y - 7, w * 0.36, y); c.quadraticCurveTo(w * 0.42, y + 7, w * 0.24, y + 2.4); c.lineTo(-w / 2, y + 3.4); c.closePath(); c.fill(); for (let x = -w / 2 + 6; x < w * 0.24; x += 9) { disc(c, x, y, 1.5); c.fillStyle = '#b8b0c0'; c.fill(); } } c.restore(); arch(0); ink(c, 2);
      disc(c, w * 0.26, -h * 0.48, 6); ink(c, 3.6, '#3a2a10'); disc(c, w * 0.26, -h * 0.48, 6); ink(c, 2, '#e8b84a'); disc(c, w * 0.26, -h * 0.48 - 6, 2.6); c.fillStyle = '#e8b84a'; c.fill();
      star(c, 0, -h - 6, 6); c.fillStyle = '#ffd86a'; c.fill(); ink(c, 1.4);
    }, 1.5), cx, gy);
  }
  // a mid-class safe spot: a brass post with a pennant; reached, it lights a star lamp
  function flag(x, gy, lit, col = '#ffd23f') {
    blitSprite(spr('post', 30, 76, 15, 72, c => { c.fillStyle = lin(c, -3, 0, 3, 0, '#7a5a20', '#ffe49a', '#a87a2c'); c.fillRect(-2.4, -60, 4.8, 58); ink(c, 0.1); c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(-2.4, -60, 4.8, 58); rrOn(c, -11, -5, 22, 6, 2); c.fillStyle = '#8a8494'; c.fill(); ink(c, 1.6); rrOn(c, -7, -10, 14, 6, 2); c.fillStyle = '#a8a2b0'; c.fill(); ink(c, 1.6); }, 1.6), x, gy);
    const t = G.clock, w = i => Math.sin(t * 4 + x + i * 1.2) * 2.4 * (i / 3); ctx.beginPath(); ctx.moveTo(x + 2, gy - 58); ctx.quadraticCurveTo(x + 14, gy - 60 + w(1), x + 32, gy - 51 + w(3)); ctx.quadraticCurveTo(x + 14, gy - 42 + w(2), x + 2, gy - 36); ctx.closePath(); ctx.fillStyle = lit ? col : '#6a6e80'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(); star(ctx, x + 11, gy - 48 + w(1), 4.4); ctx.fillStyle = lit ? '#ffffff' : '#9a9eb0'; ctx.fill();
    if (lit) { glow(x, gy - 66, 30, col, 0.5); Lumen.lamp(x, gy - 64, 130, col, 0.7); } star(ctx, x, gy - 66, lit ? 8 : 6.4, 0.45, 5, -Math.PI / 2 + Math.sin(t * 2) * 0.2); ctx.fillStyle = lit ? '#fff3b8' : '#8a8494'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  }
  // the classroom doors swing shut (k: 0 open .. 1 shut): carved oak, iron, the school's moon and star in brass
  const leafArt = () => spr('leaf', W / 2 + 4, H, 0, 0, c => {
    const w = W / 2; B.boards(c, 0, 0, w, H, '#8a5a34', 5, { up: true, row: 48 }); c.fillStyle = lin(c, 0, 0, w, 0, 'rgba(20,8,10,0.55)', 'rgba(20,8,10,0.05)', 'rgba(255,220,170,0.12)', 'rgba(20,8,10,0.4)'); c.fillRect(0, 0, w, H);
    for (const y of [64, H - 64]) { c.fillStyle = lin(c, 0, y - 15, 0, y + 15, '#7a7484', '#3a3642', '#23202a'); c.beginPath(); c.moveTo(0, y - 11); c.lineTo(w - 130, y - 9); c.bezierCurveTo(w - 70, y - 44, w - 40, y - 26, w - 74, y - 7); c.lineTo(w - 44, y); c.lineTo(w - 74, y + 7); c.bezierCurveTo(w - 40, y + 26, w - 70, y + 44, w - 130, y + 9); c.lineTo(0, y + 11); c.closePath(); c.fill(); ink(c, 2.4); for (let x = 30; x < w - 140; x += 44) { disc(c, x, y, 4.4); c.fillStyle = rad(c, x - 1, y - 1, 0.5, 5, '#e8e0f0', '#5a5464'); c.fill(); ink(c, 1); } }
    rrOn(c, 60, 122, w - 128, H - 244, 26); c.strokeStyle = 'rgba(30,12,8,0.7)'; c.lineWidth = 9; c.stroke(); c.strokeStyle = 'rgba(255,214,160,0.35)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(30,12,8,0.2)'; c.fill();
    for (const [x, y, r] of [[120, 190, 11], [190, 350, 8], [300, 170, 7], [120, 330, 6], [w - 130, 360, 9]]) { star(c, x, y, r); c.fillStyle = '#b8863a'; c.fill(); ink(c, 1.6); }
    c.fillStyle = 'rgba(12,4,8,0.6)'; c.fillRect(w - 5, 0, 5, H);
  }, 1.01);
  function doors(k) {
    if (k <= 0) return; const e = k * k * (3 - 2 * k), half = W / 2 * e, sp = leafArt(); ctx.save();
    for (const d of [0, 1]) { ctx.save(); if (d) { ctx.translate(W, 0); ctx.scale(-1, 1); } blitSprite(sp, half - W / 2, 0); ctx.fillStyle = 'rgba(8,4,12,' + 0.35 * (1 - e) + ')'; ctx.fillRect(0, 0, half, H); ctx.restore(); }
    // the brass seal, one half on each leaf, and the ring pulls
    for (const d of [-1, 1]) { ctx.save(); ctx.beginPath(); const x = d < 0 ? half : W - half; ctx.rect(d < 0 ? 0 : x, 0, d < 0 ? x : W, H); ctx.clip(); blitSprite(spr('seal', 220, 220, 110, 110, c => { disc(c, 0, 0, 96); c.fillStyle = lin(c, -96, -96, 96, 96, '#ffe9a0', '#d8a03e', '#7a4f1a'); c.fill(); ink(c, 4); disc(c, 0, 0, 80); c.fillStyle = rad(c, 0, 0, 10, 80, '#2c5a86', '#16304e'); c.fill(); ink(c, 3); c.beginPath(); c.arc(0, 0, 54, 0.9, 5.4); c.arc(16, 0, 42, 5.1, 1.2, true); c.closePath(); c.fillStyle = lin(c, -54, -54, 30, 54, '#fff6d0', '#e8b84a'); c.fill(); ink(c, 2.4); star(c, 26, 0, 24); c.fillStyle = '#ffe28a'; c.fill(); ink(c, 2.4); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; disc(c, Math.cos(a) * 88, Math.sin(a) * 88, 3.4); c.fillStyle = '#7a4f1a'; c.fill(); } }, 1.2), x, H / 2); ctx.restore(); }
    ctx.fillStyle = 'rgba(6,4,12,0.9)'; if (e > 0.98) ctx.fillRect(W / 2 - 1.5, 0, 3, H / 2 - 98); if (e > 0.98) ctx.fillRect(W / 2 - 1.5, H / 2 + 98, 3, H / 2 - 98); ctx.restore();
  }
  return { TAU, INK, B, SP, rng, A, lite, dark, mix, spr, lin, rad, ink, poly, disc, star, put, glow, back, wall, stones, window: windowArt, roof: roofArt, tower, castle, islet, topiary, flame, candle, candleArt, torch, torchArt, cast, motes, beam, sigil, hatIn, hat, hm, shade, pill, pips, pillar, door, flag, doors, patch };
})();

/* (until the last classes have their own pictures: beast, duel, frostflame and morph still ask for these two) */
function wizDusk(t, scrollX) { WZA.back('mwLawns', scrollX || 0); }
function wizLawn(x0, y0, x1, y1) { if (x1 <= x0 || y1 <= y0) return; ctx.fillStyle = WZA.lin(ctx, 0, y0, 0, y1, '#7f9a48', '#5a4a40', '#2a2030'); ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
