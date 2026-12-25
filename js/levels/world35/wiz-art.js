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
  // (two scenes: the first one's land sinks out of the picture while the second one's comes up; only skies and clouds fade into each other)
  function back(list, camX, fy = 0, o = {}) {
    const t = reduceMotion ? 0 : G.clock, L = (typeof list === 'string' ? [[list, 1]] : list).filter(q => q[1] > 0.003).map(([name, a]) => ({ b: Backdrop.get(name), a })), f = L.length > 1 ? L[1].a : 0, none = Quill.none, ease = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }; G.camX = 0;
    if (!L.length) return true; if (L[0].b.sky === none) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.skyTop); g.addColorStop(1, C.skyBot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } // (still being painted)
    for (const { b, a } of L) { ctx.globalAlpha = a; if (b.sky !== none) ctx.drawImage(b.sky, 0, 0, W, H); if (b.S.liveSky) { ctx.save(); b.S.liveSky(t, camX, a); ctx.restore(); } }
    L.forEach(({ b, a }, n) => { ctx.globalAlpha = n ? a : 1 - f; for (const q of b.clouds) if (q.cv !== none) ctx.drawImage(q.cv, ((q.x - camX * q.par - t * (b.S.clouds.speed || 4)) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9 + fy * 0.05, q.w, q.h); });
    ctx.globalAlpha = 1;
    L.forEach(({ b }, n) => { const sink = n ? (1 - ease(f, 0.02, 0.78)) * 430 : ease(f, 0.24, 1) * 430; if (sink > 425) return; b.layers.forEach((q, k) => {
      if (Quill.scouting && b.S.live) for (const T of [0, 0.9, 1.7, 3.1, 5.2]) { ctx.save(); b.S.live(T, k, (x, y) => ({ x, y, s: 1, on: true })); ctx.restore(); }   // (for the painters' list: whatever moves over this layer)
      if (q.cv === none) return; const w = q.w, up = q.L.tall || 0, s = 1.04 + q.L.par * 0.14, dy = cl(fy, -200, 1600) * q.L.par, ox = -(((camX * q.L.par) % w) + w) % w * s, y0 = H - H * s + dy + 10 + sink;
      for (let x = ox; x < W; x += w * s) if (x + w * s > 0) ctx.drawImage(q.cv, x, y0 - up * s, w * s + 0.6, (H + up) * s);
      if (b.S.live) { ctx.save(); b.S.live(t, k, (x, y) => { let X = ox + (((x % w) + w) % w) * s; if (X > W + 200) X -= w * s; else if (X < -200) X += w * s; return { x: X, y: y0 + y * s, s, on: X > -200 && X < W + 200 }; }); ctx.restore(); }
    }); });
    if (o.over) o.over(t); return true;
  }
  // one picture w x h that repeats sideways and up and down, sliding at `par` of the camera's speed. o: { x, y } where it starts
  function wall(key, w, h, par, cam, paint, o = {}) {
    const sp = spr('wall' + key, w + 2, h + 2, 0, 0, c => paint(c, w, h), o.k || 1.01); // (a little over the edge, so that no hair-thin gap shows between two)
    const ox = -((((cam.x * par - (o.x || 0)) % w) + w) % w), oy = -((((cam.y * par - (o.y || 0)) % h) + h) % h);
    for (let y = oy; y < H; y += h) for (let x = ox; x < W; x += w) blitSprite(sp, x, y);
  }

  /* ---------- the school: stone, towers, windows (painted with the pen: ink-kit.js) ---------- */
  const { stones, window: windowArt, roof: roofArt, tower, castle, islet, topiary, pillar } = WZK;

  /* ---------- fire, candles, spells ---------- */
  const { flameArt, candleArt, torchArt } = WZK;
  // a tongue of fire, its foot at (x, y); col: 0 orange, 1 green, 2 blue
  function flame(x, y, h, t, k = 0, col = 0) { Quill.bare(() => { const f = 0.86 + 0.16 * Math.sin(t * 11 + k * 2.3) + 0.07 * Math.sin(t * 23 + k), w = 0.92 + 0.12 * Math.sin(t * 8 + k * 1.7); ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, Math.sin(t * 5 + k) * 0.07, 1, 0, 0); ctx.scale(h / 116 * w, h / 116 * f); blitSprite(flameArt(col * 4 + ((k + Math.floor(t * 7)) & 3)), 0, 0); ctx.restore(); }); }
  // a candle standing at (x, y) (or floating); k: lamp strength (0 = painted glow only)
  function candle(x, y, s, t, k = 0, v = 0) { const h = [26, 34, 20][v] * s; put(candleArt(v), x, y, s); glow(x, y - h - 6 * s, 26 * s, '#ffb45a', 0.42); flame(x, y - h - 1.5 * s, 15 * s, t, Math.round(x) & 7); if (k) Lumen.lamp(x, y - h - 6 * s, 90 * s, '#ffb45a', k); }
  function torch(x, y, t, k = 1, col = 0) { put(torchArt(), x, y); const cc = ['#f0a050', '#7ed088', '#86b8d8'][col]; glow(x, y - 20, 56, cc, 0.28); flame(x, y - 6, 34, t, Math.round(x) & 7, col); if (k) Lumen.lamp(x, y - 20, 230, cc, k); }
  // the wand: this frame p points it
  function cast(p, ang, key, k = 1) {
    const f = Math.cos(ang) >= 0 ? 1 : -1, hx = Math.cos(ang) * 14, hy = -13 + Math.sin(ang) * 9; p.hands = f > 0 ? [null, [hx, hy]] : [[hx, hy], null]; p._wand = { t: G.clock, x: hx, y: hy, a: ang, key, k };
    return { x: p.x + p.w / 2 + hx + Math.cos(ang) * 15, y: p.y + p.h - 4 + hy + Math.sin(ang) * 15 };
  }
  function motes(x, y, r, key, t, n = 6, a = 1) { Quill.bare(() => { const s = SP(key); for (let i = 0; i < n; i++) { const q = i * 2.4 + t * (0.6 + (i % 3) * 0.35), R = r * (0.55 + 0.45 * Math.sin(t * 1.3 + i * 1.9)), k = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.3); ctx.fillStyle = A(i % 3 ? s.col : '#ffffff', a * (0.35 + 0.6 * k)); star(ctx, x + Math.cos(q) * R, y + Math.sin(q) * R * 0.8, 1.6 + k * 2.2, 0.32, 4, q); ctx.fill(); } }); }
  // a spell in the air: a braided rope of light
  function beam(x0, y0, x1, y1, key, t, k = 1) {
    Quill.bare(() => { const s = SP(key), d = Math.hypot(x1 - x0, y1 - y0); if (d < 4) return; const n = Math.max(6, Math.round(d / 14)), ux = (x1 - x0) / d, uy = (y1 - y0) / d; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    for (const [w, col, am, ph] of [[13 * k, A(s.col, 0.16), 5, 0], [4.4 * k, A(s.col, 0.85), 5.5, 0], [3 * k, A(s.dark, 0.8), 5.5, 3.1], [1.8 * k, '#ffffff', 2.4, 1]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, q = Math.sin(u * d * 0.05 - t * 16 + ph) * am * k * Math.sin(u * Math.PI); ctx.lineTo(x0 + ux * d * u - uy * q, y0 + uy * d * u + ux * q); } ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i / 5) % 1; ctx.fillStyle = '#ffffff'; star(ctx, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(i * 3 + t * 8) * 6, 3.4 * k, 0.3, 4, t * 4 + i); ctx.fill(); } ctx.restore();
    Lumen.lamp((x0 + x1) / 2, (y0 + y1) / 2, Math.max(120, d * 0.7), s.col, 0.5 * k);
  }); }
  const sigilArt = key => WZK.sp('sigil' + key, 220, 220, 110, 110, c => {
    const s = SP(key), R = rng(key.length * 7 + key.charCodeAt(0)); c.strokeStyle = s.col; c.lineCap = 'round'; for (const [r, w] of [[100, 3], [92, 1.2], [70, 2], [30, 1.6]]) { disc(c, 0, 0, r); c.lineWidth = w; c.stroke(); }
    const n = 5 + key.length % 3; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i <= n; i++) { const a = i * TAU * 2 / n - TAU / 4; c.lineTo(Math.cos(a) * 70, Math.sin(a) * 70); } c.stroke();
    for (let i = 0; i < 14; i++) { c.save(); c.rotate(i * TAU / 14); c.translate(0, -81); c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 3; k++) { c.moveTo(R(-5, 5), R(-6, 6)); c.lineTo(R(-5, 5), R(-6, 6)); } c.stroke(); if (i % 3 === 0) { c.fillStyle = s.col; disc(c, R(-4, 4), R(-5, 5), 1.6); c.fill(); } c.restore(); }
  }, 1.3);
  function sigil(x, y, r, key, t, a = 1, flat = 1) { Quill.bare(() => { ctx.save(); ctx.translate(x, y); ctx.scale(1, flat); ctx.globalAlpha *= a; glow(0, 0, r * 1.2, SP(key).col, 0.28); ctx.rotate(t * 0.7); ctx.scale(r / 100, r / 100); blitSprite(sigilArt(key), 0, 0); ctx.restore(); }); }

  /* ---------- the first-years' clothes: robe, scarf, hat, wand ---------- */
  const SPOT = [[-3.4, -30.4], [3.2, -31.2], [-0.4, -34.4], [4, -36], [-2.6, -37.6], [1.2, -39.6], [-0.6, -42.6], [2.8, -43.4], [1.6, -46.4], [5, -47.6]];
  // the hat in the body's own units (brim at y -25): its cloth is in the wearer's dark colour, a band, a patch, a star for each spell
  function hatIn(g, id, t, n, tassel, sway = 0) {
    const col = id ? '#2f4f9a' : '#a8304a', band = id ? '#8fc0ff' : '#ffb45a', f = Math.sin(t * 2.4 + id * 2) * 1.2 + sway * 6;
    g.lineJoin = 'round'; g.beginPath(); g.moveTo(-15.5, -24); g.quadraticCurveTo(-9, -28.4, 0, -28.2); g.quadraticCurveTo(9, -28.4, 15.5, -24.4); g.quadraticCurveTo(8, -21.6, 0, -21.9); g.quadraticCurveTo(-8, -21.6, -15.5, -24); g.closePath(); g.fillStyle = lin(g, -15, 0, 15, 0, dark(col, 0.34), col, lite(col, 0.16)); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.moveTo(-9.6, -25.6); g.bezierCurveTo(-8, -33, -5, -41, -2 + f * 0.5, -47); g.bezierCurveTo(1 + f, -52, 8 + f * 1.4, -53, 12.5 + f * 1.8, -47.5); g.bezierCurveTo(8 + f, -48.5, 6 + f * 0.6, -45, 6, -40); g.bezierCurveTo(6.6, -35, 8.4, -30, 9.6, -25.6); g.quadraticCurveTo(0, -22.8, -9.6, -25.6); g.closePath(); g.fillStyle = lin(g, -9, 0, 9, 0, dark(col, 0.3), col, lite(col, 0.22), col); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = A(dark(col, 0.6), 0.5); g.lineWidth = 0.9; g.beginPath(); g.moveTo(-5.6, -37.4); g.quadraticCurveTo(0, -35.4, 5.6, -38.4); g.moveTo(-3.6, -42.4); g.quadraticCurveTo(1, -40.8, 5.4, -43.6); g.stroke();
    g.beginPath(); g.moveTo(-9.9, -25.4); g.quadraticCurveTo(0, -22.6, 9.9, -25.4); g.lineTo(9, -29); g.quadraticCurveTo(0, -26.4, -9, -29); g.closePath(); g.fillStyle = band; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); g.fillStyle = '#ffe08a'; rrOn(g, -2.4, -28, 4.8, 4, 1); g.fill(); g.stroke(); g.fillStyle = band; g.fillRect(-1, -26.8, 2, 1.6);
    for (let k = 0; k < Math.min(10, n); k++) { const c = WIZ_CLASSES[WIZ_ORDER[k]], sp = c.spell === 'frostflame' ? '#9fe0ff' : WIZ_SPELLS[c.spell].col, [x, y] = SPOT[k], q = 0.8 + 0.2 * Math.sin(t * 4 + k * 1.7), sh = f * Math.max(0, (-y - 36) / 12); g.fillStyle = A(sp, 0.35); disc(g, x + sh, y, 2.9 * q); g.fill(); star(g, x + sh, y, 2.3 * q); g.fillStyle = sp; g.fill(); g.strokeStyle = A(INK, 0.5); g.lineWidth = 0.4; g.stroke(); }
    if (tassel) { g.strokeStyle = '#ffd23f'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(12.5 + f * 1.8, -47.5); g.quadraticCurveTo(16 + f, -43, 14.6 + f, -38); g.stroke(); g.fillStyle = '#ffd23f'; rrOn(g, 13 + f, -39, 3.2, 5.4, 1); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.7; g.stroke(); }
  }
  function hat(id, x, y, s, n, tassel) { ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.7, s * 1.7); ctx.translate(0, 25); hatIn(ctx, id, G.clock, n, tassel); ctx.restore(); }
  defineOutfitPart('mwCape', { layer: 'back', draw(c) { // the short cape of the robe, trailing
    const g = c.g, id = c.id, col = id ? '#263a70' : '#6c2036', s = cl(-(c.vx || 0) / 40, -7, 7), w = Math.sin(c.t * 6 + id) * (Math.abs(c.vx || 0) > 20 ? 1.6 : 0.4);
    g.beginPath(); g.moveTo(-9.6, -13); g.bezierCurveTo(-13 + s * 0.4, -8, -13.6 + s, -3, -14 + s * 1.3, 0.6 + w); g.quadraticCurveTo(s, 2.6, 14 + s * 1.3, 0.4 - w); g.bezierCurveTo(13.6 + s, -3, 13 + s * 0.4, -8, 9.6, -13); g.closePath(); g.fillStyle = lin(g, 0, -13, 0, 2, col, dark(col, 0.3)); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
  } });
  defineOutfitPart('mwRobe', { draw(c) {
    const g = c.g, id = c.id, col = id ? '#31508f' : '#8e2a42', trim = id ? '#a8d0ff' : '#ffc070', s = cl(-(c.vx || 0) / 60, -4, 4);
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
  const LD = WZK.lady, HM = { INK: '#271d1b', skin: '#e6c3a2', lip: '#7a3a34' };
  function hm(c, g) { Quill.bare(() => {
    const t = c.t, s = c.s, INK2 = HM.INK, sg = (q, w, col, smooth) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); if (smooth) { ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2], q[3], q[4], q[5]); } else for (let i = 0; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.stroke(); };
    ctx.save(); ctx.globalAlpha *= cl(c.alpha == null ? 1 : c.alpha, 0, 1);
    // the magic that holds the chair up: a turning circle and falling sparks
    sigil(c.x, c.y + 12 * s, 40 * s, 'glow', t, 0.5, 0.24); for (let k = 0; k < 7; k++) { const u = (t * 0.6 + k / 7) % 1; ctx.fillStyle = A(k & 1 ? '#f4dc9a' : '#fff6dc', (1 - u) * 0.9); star(ctx, c.x + Math.sin(k * 2.4) * 34 * s, c.y + (8 + u * 40) * s, (3.2 - u * 2) * s, 0.3, 4, t * 3 + k); ctx.fill(); }
    ctx.translate(c.x, c.y + g.bob * s); ctx.scale(s * (c.face || 1), s); ctx.rotate(g.lean); blitSprite(LD.back(), 0, 0); blitSprite(LD.front(), 0, 0);
    for (const [x, d] of [[8, 0], [17, 1.6]]) { ctx.save(); ctx.translate(x, -24); ctx.rotate(Math.sin(t * 1.6 + d) * 0.14); blitSprite(LD.boot(), 0, 8); ctx.restore(); }
    const arm = (sx, a, front) => { ctx.save(); ctx.translate(sx, -64); ctx.rotate(-a); blitSprite(LD.arm(front), 0, 0); ctx.restore(); return { x: sx + Math.sin(a) * 22, y: -64 + Math.cos(a) * 22 }; };
    blitSprite(LD.gown(), 0, -34);
    // the far hand has the teacup; when she sips it is at her lips, before her face
    const ch = arm(-7, g.armC, false), cup = () => { ctx.save(); if (g.cupUp) { ctx.translate(15, -70); ctx.rotate(-0.42); ctx.scale(-1, 1); } else { ctx.translate(ch.x + 4, ch.y - 6); ctx.rotate(Math.sin(t * 1.4) * 0.05); } blitSprite(LD.cup(), 0, 0); if (!reduceMotion) for (const d of [-2, 2.4]) { ctx.strokeStyle = 'rgba(244,236,216,0.42)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath(); for (let q = 0; q < 9; q++) ctx.lineTo(d + Math.sin(t * 2.6 + q * 0.8 + d) * 2, -8 - q * 2.4); ctx.stroke(); } ctx.restore(); }; if (!g.cupUp) cup();
    // her head: the face is painted, the eyes, brows and mouth move
    ctx.save(); ctx.translate(4, -81); ctx.rotate(Math.sin(t * 1.3) * 0.025 + (c.pose === 'laugh' ? Math.sin(t * 20) * 0.04 : 0)); blitSprite(LD.head(), 0, 0);
    const shut = g.eyes === 'shut', wide = g.eyes === 'wide', lx = c.look ? cl((c.look.x - c.x) * (c.face || 1) / 120, -0.9, 0.9) : Math.sin(t * 0.7) * 0.5 + 0.35, up = wide ? 0.7 : 0;
    for (const ex of [-2.5, 6.4]) {
      if (shut) { sg([ex - 2.6, -1.8, ex, 0.2, ex + 2.6, -2], 1.1, INK2, true); sg([ex - 1.8, 0.4, ex, 1.5, ex + 2, 0.2], 0.5, '#9a6450', true); continue; }
      ctx.beginPath(); ctx.moveTo(ex - 2.5, -1.4); ctx.quadraticCurveTo(ex - 0.6, -3.9 - up, ex + 0.6, -3.7 - up); ctx.quadraticCurveTo(ex + 2.1, -3.4 - up, ex + 2.6, -1.5); ctx.quadraticCurveTo(ex + 0.4, 0.3 + up, ex - 2.5, -1.4); ctx.closePath(); ctx.fillStyle = '#f4ecda'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#4f7360'; circle(ex + lx, -1.9, 1.55); ctx.fill(); ctx.fillStyle = '#17110f'; circle(ex + lx, -1.9, 0.8); ctx.fill(); ctx.fillStyle = '#fff6e0'; circle(ex + lx + 0.6, -2.5, 0.4); ctx.fill(); ctx.restore();
      sg([ex - 2.8, -1.3, ex, -5.1 - up * 1.4, ex + 2.8, -1.4], 1.05, INK2, true); sg([ex - 1.7, 0.2, ex + 0.4, 1, ex + 2, 0], 0.5, '#9a6450', true);
    }
    // half-moon spectacles, low on her nose
    for (const ex of [-2.2, 7]) { ctx.beginPath(); ctx.moveTo(ex - 3.5, 0.5); ctx.lineTo(ex + 3.5, 0.5); ctx.bezierCurveTo(ex + 3.4, 5, ex - 3.4, 5, ex - 3.5, 0.5); ctx.closePath(); ctx.fillStyle = 'rgba(232,240,232,0.26)'; ctx.fill(); ctx.strokeStyle = '#7a5a28'; ctx.lineWidth = 0.95; ctx.stroke(); } sg([1.3, 0.8, 2.4, -0.4, 3.5, 0.8], 0.9, '#7a5a28', true); sg([-5.7, 0.6, -8.8, -0.6], 0.8, '#7a5a28');
    // the nose
    ctx.beginPath(); ctx.moveTo(1.4, -3); ctx.quadraticCurveTo(4.8, 1, 6.6, 4.4); ctx.quadraticCurveTo(7, 7, 4.2, 6.6); ctx.quadraticCurveTo(1.6, 7, 1.2, 4.8); ctx.quadraticCurveTo(1.8, 1.4, 1.4, -3); ctx.closePath(); ctx.fillStyle = '#dfb594'; ctx.fill(); ctx.beginPath(); ctx.moveTo(2.2, -2.2); ctx.quadraticCurveTo(5, 1.2, 6.6, 4.4); ctx.quadraticCurveTo(7, 7, 4.2, 6.6); ctx.quadraticCurveTo(2.2, 7, 1.2, 5.2); ctx.strokeStyle = INK2; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = 'rgba(200,96,74,0.3)'; circle(4.8, 5, 1.7); ctx.fill();
    const br = c.mood === 'cross' ? 1 : wide || g.mouth === 'open' ? -1 : 0; for (const w of [2.3, 1.2]) { const col = w > 2 ? INK2 : '#dcd8cd'; sg([-5.8, -5.8 - (br < 0 ? 1.2 : 0), -2.8, -8.2 + (br > 0 ? 1.6 : br * 1.2), 0.2, -5.8 + (br > 0 ? 1.4 : br)], w, col, true); sg([4, -5.8 + (br > 0 ? 1.4 : br), 6.8, -8.2 + (br > 0 ? 1.6 : br * 1.2), 9.6, -5.6 - (br < 0 ? 1.2 : 0)], w, col, true); }
    if (g.mouth === 'o') { ctx.beginPath(); ctx.ellipse(3, 10, 1.7, 1.9, 0, 0, TAU); ctx.fillStyle = '#5a2626'; ctx.fill(); ctx.strokeStyle = HM.lip; ctx.lineWidth = 1; ctx.stroke(); } else if (g.mouth === 'open') { ctx.beginPath(); ctx.moveTo(-1.4, 8.6); ctx.quadraticCurveTo(3, 9.8, 7.2, 8.4); ctx.quadraticCurveTo(5.8, 12.6, 2.8, 12.4); ctx.quadraticCurveTo(-0.4, 12, -1.4, 8.6); ctx.closePath(); ctx.fillStyle = '#5a2626'; ctx.fill(); ctx.strokeStyle = INK2; ctx.lineWidth = 0.9; ctx.stroke(); sg([-0.2, 9.4, 3, 10, 6, 9.2], 1, '#efe4cc', true); } else if (g.mouth === 'flat') sg([-0.8, 9.8, 3, 9.4, 6.6, 9.9], 1.1, HM.lip, true); else if (g.mouth === 'smile') { sg([-1.8, 8.8, 2.6, 11.6, 7.2, 8.4], 1.15, HM.lip, true); sg([-2.4, 8.2, -2, 9, -1.4, 9.2], 0.6, '#9a6450', true); }
    ctx.save(); ctx.translate(0.6, -10.6); ctx.rotate(g.hat - 0.06); blitSprite(LD.hat(), 0, 0); ctx.restore(); ctx.restore(); if (g.cupUp) cup();
    // the near hand has the wand
    const wh = arm(16, g.armW, true), a = g.armW, wx = wh.x + Math.sin(a) * 19, wy = wh.y + Math.cos(a) * 19; ctx.save(); ctx.translate(wh.x, wh.y); ctx.rotate(-a); blitSprite(LD.wand(), 0, 0); ctx.restore(); const k = c.pose === 'cast' ? 1.7 : 1; glow(wx, wy, 14 * k, '#f4cf80', 0.45 + 0.2 * Math.sin(t * 6)); ctx.fillStyle = '#fff6dc'; star(ctx, wx, wy, 5 * k, 0.28, 4, t * 1.6); ctx.fill(); ctx.restore();
    Lumen.lamp(c.x - 58 * s * (c.face || 1), c.y - 84 * s, 120 * s, '#ffd08a', 0.5); Lumen.lamp(c.x, c.y - 50 * s, 120 * s, '#ffdfa0', 0.25);
  }); }

  /* ---------- small things every class shares ---------- */
  function shade(x, y, w, a = 0.26) { Quill.bare(() => { ctx.fillStyle = 'rgba(28,18,22,' + a + ')'; ctx.beginPath(); ctx.ellipse(x, y + 1, w / 2, Math.min(9, w * 0.07 + 2), 0, 0, TAU); ctx.fill(); }); }
  // what a sign or a counter stands on: a strip of dark stained card
  function pill(x, y, w, h) { Quill.bare(() => Quill.tag(x, y, w, h)); wizBoard(x, y, w, h); }
  function pips(x, y, n, full, col) { Quill.bare(() => { for (let q = 0; q < n; q++) { const X = x + (q - (n - 1) / 2) * 13, on = q < full; if (on) glow(X, y, 10, col, 0.35); ctx.fillStyle = on ? WZK.T(col) : 'rgba(40,30,28,0.7)'; circle(X, y, 4.4); ctx.fill(); ctx.strokeStyle = WZK.INK; ctx.lineWidth = 1.5; ctx.stroke(); if (on) { ctx.fillStyle = 'rgba(255,246,220,0.75)'; circle(X + 1.3, y - 1.5, 1.1); ctx.fill(); } } }); }
  // an arched plank door in a stone frame, its foot at (cx, gy)
  function door(cx, gy, w, h, col = '#5a3a2a') { blitSprite(WZK.doorArt(w, h, col), cx, gy); }
  // a mid-class safe spot: a brass post with a pennant; reached, a lantern lights on top of it
  function flag(x, gy, lit, col = '#ffd23f') { Quill.bare(() => {
    const t = G.clock, w = i => Math.sin(t * 3.4 + x + i * 1.2) * 2.2 * (i / 3), cl2 = lit ? WZK.T(col) : '#77706c'; ctx.beginPath(); ctx.moveTo(x + 2, gy - 57); ctx.quadraticCurveTo(x + 14, gy - 60 + w(1), x + 34, gy - 52 + w(3)); ctx.quadraticCurveTo(x + 24, gy - 47 + w(2), x + 31, gy - 41 + w(3)); ctx.quadraticCurveTo(x + 14, gy - 40 + w(2), x + 2, gy - 35); ctx.closePath(); ctx.fillStyle = cl2; ctx.fill(); ctx.strokeStyle = WZK.INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = A(WZK.dk(cl2, 0.6), 0.6); ctx.lineWidth = 0.9; ctx.beginPath(); for (const q of [8, 14, 20]) { ctx.moveTo(x + q, gy - 57 + w(1)); ctx.quadraticCurveTo(x + q + 2, gy - 48 + w(1), x + q - 1, gy - 39 + w(1)); } ctx.stroke(); star(ctx, x + 11, gy - 48 + w(1), 4.2); ctx.fillStyle = lit ? '#f4e8c4' : '#a59d92'; ctx.fill();
    blitSprite(WZK.postArt(), x, gy); blitSprite(WZK.sp('postlamp' + (lit ? 1 : 0), 40, 40, 20, 34, c => WZK.lamp(c, 0, -27, 26, '#f0c070', lit), 1.7), x, gy - 58); if (lit) { glow(x, gy - 68, 30, '#f0c070', 0.4); Lumen.lamp(x, gy - 68, 130, '#ffd08a', 0.7); }
  }); }
  // the classroom doors swing shut (k: 0 open .. 1 shut): carved oak, iron, the school's moon and star in brass
  function doors(k) {
    if (k <= 0) return; const e = k * k * (3 - 2 * k), half = W / 2 * e, sp = WZK.leafArt(); ctx.save();
    for (const d of [0, 1]) { ctx.save(); if (d) { ctx.translate(W, 0); ctx.scale(-1, 1); } blitSprite(sp, half - W / 2, 0); ctx.fillStyle = 'rgba(8,4,12,' + 0.35 * (1 - e) + ')'; ctx.fillRect(0, 0, half, H); ctx.restore(); }
    // the brass seal, one half on each leaf, and the ring pulls
    for (const d of [-1, 1]) { ctx.save(); ctx.beginPath(); const x = d < 0 ? half : W - half; ctx.rect(d < 0 ? 0 : x, 0, d < 0 ? x : W, H); ctx.clip(); blitSprite(WZK.sealArt(), x, H / 2); ctx.restore(); }
    ctx.fillStyle = 'rgba(6,4,12,0.9)'; if (e > 0.98) ctx.fillRect(W / 2 - 1.5, 0, 3, H / 2 - 98); if (e > 0.98) ctx.fillRect(W / 2 - 1.5, H / 2 + 98, 3, H / 2 - 98); ctx.restore();
  }
  /* ---------- smoke, steam and dust: lumps shaded with the pen ---------- */
  // puff(x, y, r, i, a, col): i picks one of three lumps, col is a colour (the nearest of eight kinds of smoke is taken)
  const PUFF = [['#d8d2c2', 1], ['#a99b88', 1], ['#c9b089', 1], ['#a9c0cc', 1], ['#8db592', 1], ['#c98fa0', 1], ['#d9a05a', 1], ['#5d565c', 1]].map(([m]) => ({ m: qRgba(m), K: { deep: hexOf(qMix(m, '#2a2024', 0.42)), mid: hexOf(qMix(m, '#4a3e3c', 0.16)), lite: hexOf(qMix(m, '#fff4dc', 0.4)), foam: hexOf(qMix(m, '#fff8e8', 0.72)), line: hexOf(qMix(m, '#1c1416', 0.74)), dry: true } })), PUFFS = new Map();
  const puffKind = col => { let k = PUFFS.get(col); if (!k) { const v = qRgba(Quill.tone(hexOf(col))) || [216, 210, 194]; k = PUFF.reduce((a, b) => (d3(a.m, v) <= d3(b.m, v) ? a : b)).K; if (PUFFS.size > 300) PUFFS.clear(); PUFFS.set(col, k); } return k; }, d3 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const puff = (x, y, r, i, a = 1, col = '#d8d2c2') => Quill.bare(() => QWater.foam(x, y, r, i % 3, puffKind(col), a, i * 0.7 % 1.2 - 0.6));
  // how the soft particles of js/fx.js look in this school. q: the particle, u: 1 to 0
  function softOf(q, u) { if (q.pk === undefined) q.pk = Math.floor(Math.abs(q.x * 7 + q.y * 3)) % 3; const v = qRgba(q.col), g = ctx.globalAlpha; ctx.globalAlpha = 1; puff(q.x, q.y, q.size * 0.95, q.pk, Math.min(1, u * 1.8) * (v && v[3] < 1 ? 0.35 + 0.65 * v[3] : 1), q.col); ctx.globalAlpha = g; }

  return { puff, softOf, PUFF, TAU, INK, B, SP, rng, A, lite, dark, mix, spr, lin, rad, ink, poly, disc, star, put, glow, back, wall, stones, window: windowArt, roof: roofArt, tower, castle, islet, topiary, flame, candle, candleArt, torch, torchArt, cast, motes, beam, sigil, hatIn, hat, hm, shade, pill, pips, pillar, door, flag, doors, patch: WZK.patch };
})();
