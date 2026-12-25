/* Pip & Bo - the picture of 22-3 Shipwreck Lights: the ship (wreck-ship.js), what moves in her (its pictures: wreck-art.js),
   then the dark over all of it with a hole for every light, and last what glows by itself: Glimmer, the glow fish, eyes.
   top() is the heart of it: a light is a soft round hole in the dark (and a Lumen lamp, where the light pass runs).
   Everything that stays the same is a kept picture; ropes, flames and glows are drawn with the plain context (Quill.raw), or
   the pen would put a dark line round them in every frame. */
'use strict';

const WRECKdraw = {
  g() { return Quill.raw(ctx); },
  // a spot in the ship -> on the screen (0..W, 0..H), leaning and all
  toS(x, y) { const X = (x - Cam.x) * Cam.z - W / 2, Y = (y - Cam.y) * Cam.z - H / 2, c = Math.cos(Cam.roll), s = Math.sin(Cam.roll); return [W / 2 + X * c - Y * s, H / 2 + X * s + Y * c]; },
  seen(x, y, m) { const [X, Y] = this.toS(x, y); m *= Cam.z; return X > -m && X < W + m && Y > -m && Y < H + m; },
  // a wide view that is kept whole
  lay(cv, x, y, w, h, a = 1) { if (!cv || a <= 0) return; const g = this.g(); g.save(); g.globalAlpha *= a; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, x, y, w, h); g.restore(); },
  // pictures by name: [box, sharpness]
  P: { tallcrate: [[-38, -106, 38, 5]], pilenet: [[-108, -6, 108, 428]], ring: [[-17, -17, 17, 17], 1.6], deckhatch: [[-96, -34, 96, 34]], winchpost: [[-18, -16, 18, 154]], bulk: [[-34, -96, 34, 96]], bulkgone: [[-34, -100, 34, 100]], windlass: [[-64, -58, 64, 26]], door: [[-32, -94, 32, 94]], grate: [[-160, -13, 160, 34]], rimwheel: [[-58, -58, 58, 58]], lantern: [[-18, -4, 18, 54], 1.6], bracket: [[-12, -25, 13, 6], 1.6], bigGun: [[-150, -164, 150, 34]], cannon: [[-56, -44, 56, 18]], truck: [[-13, -13, 13, 13], 1.6], ball: [[-14, -14, 14, 14], 1.6], jar: [[-26, -52, 26, 13], 1.6], cork: [[-10, -60, 10, -42], 1.6], chandelier: [[-214, -118, 214, 122]], candle: [[-10, -30, 10, 4], 1.6], lens: [[-66, -70, 66, 70]], glowfish: [[-18, -15, 16, 12], 2], glim: [[-38, -36, 30, 22], 2], dotfish: [[-18, -18, 15, 13], 2.4], ink: [[-84, -84, 84, 84], 1], octhead: [[-116, -204, 122, 86], 1.6], octeye: [[-32, -32, 32, 32], 1.6], octpupil: [[-17, -17, 17, 17], 1.6], octlid: [[-36, -36, 36, 4], 1.6], mouth: [[-28, 24, 28, 58], 1.6] },
  sp(n, ...a) { const q = this.P[n]; return WRECKart.pic(n, q[0], q[1] || 1.4, ...a); },
  at(n, x, y, r = 0, sx = 1, sy = sx, ...a) { DEEP.put(ctx, this.sp(n, ...a), x, y, r, sx, sy); },

  backdrop(st) {
    if (!st.t) { WRECK.camera(st, 0); Cam.place(); } // (behind the ready card: the whole ship already)
    const f = st.stage === 'finale'; Lumen.look({ soft: 0, haze: 0, rays: st.stage === 'out' ? 0.2 : f ? 0.24 * st.all : 0, caustics: st.stage === 'out' ? 0.06 : 0.03, mist: 0, shadow: 0.5, deep: 0.2, bevel: 0, bloom: 0.22, vignette: 0.3, day: 1, dayCol: f ? '#fff6e4' : '#eef0ff' });
    if (st.stage === 'out' || f || st.stage === 'lamp' || st.stage === 'tower') SEA.back({ scene: 'sea-wreck', dark: 0 }); else { ctx.fillStyle = '#0a1626'; ctx.fillRect(0, 0, W, H); }
  },
  back(st) {
    const A = WRECKart, z = Cam.z, out = st.stage === 'out', f = st.stage === 'finale', t = reduceMotion ? 0 : G.clock, ask = Quill.scouting && Painters.on;
    if (z < 0.75 && (out || f)) { this.lay(A.sheet(f ? 'bed' : 'ledge', 1), 0, 2380, 5400, 680); if (f) { ctx.globalAlpha = st.all; this.neighbours(st, t); ctx.globalAlpha = 1; } }
    if (out && z < 0.95 || ask) { const cv = A.sheet('shell', 1); if (z < 0.58) { if (A._sheets.shell.left.length) st.murk = st.t + 0.9; const a = st.murk === undefined ? 1 : clamp(1 - (st.murk - st.t) / 0.9, 0, 1); if (a < 1) this.shade(); this.lay(cv, 0, 0, WRECK.W, WRECK.H, a); if (!ask) return; } }
    if (z < 0.56 && !out) this.lay(A.sheet('ship', 1), 0, 0, WRECK.W, WRECK.H); else A.ship(st);
    if (out && z < 0.95) this.lay(A.sheet('shell', 1), 0, 0, WRECK.W, WRECK.H, clamp((0.95 - z) / 0.37, 0, 1));
    // (the great view at the end is painted bit by bit while they are busy)
    if (ask || !out && !f && (Painters.on ? st.stage !== 'hold' : ['chase', 'tug', 'tower', 'lamp'].includes(st.stage))) { A.sheet('ship'); A.sheet('bed'); }
    if (st.stage === 'gun' || st.stage === 'chase') this.passing(st, t);
  },
  // On a slow computer the great view may still be in the making when the level begins: until it is whole she is a dark shape in the murk
  shade() { const g = this.g(); g.save(); g.fillStyle = '#2b2a33'; g.fill(WRECKart.hullPath()); g.fillRect(3900, 400, 440, 540); g.fillRect(3840, 80, 560, 330); g.restore(); },
  // what goes by the windows while she falls
  passing(st, t) { if (st.roll < 0.5) return; const g = this.g(); for (const [x, y, r] of [[2996, 1120, 32], [3700, 1096, 29]]) { if (!this.seen(x, y, 60)) continue; g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.3); g.clip(); g.strokeStyle = 'rgba(214,236,238,0.6)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i * 0.21) % 1; g.beginPath(); g.moveTo(x + r - u * r * 2.6, y - r + i * r * 0.5); g.lineTo(x + r - u * r * 2.6 + 26, y - r + i * r * 0.5); g.stroke(); } g.restore(); } },
  neighbours(st, t) { const S = (n, k, x, y, w, h, v, s, q) => { for (let i = 0; i < n; i++) { const a = hash(i, q), u = ((a % 1000) / 1000 * w + t * Math.abs(v) * (0.9 + (a >>> 12) % 10 * 0.02)) % w, X = v > 0 ? x + u : x + w - u; SEA.fish(k, X, y + ((a >>> 6) % 100 / 100 - 0.5) * h + Math.sin(t * 1.3 + X * 0.004) * 40, { s, face: v > 0 ? 1 : -1 }); } }; S(14, 'tang', -100, 560, 5600, 420, 150, 2.6, 3); S(12, 'pink', -100, 300, 5600, 380, -130, 2.2, 5); S(10, 'stripe', -100, 2300, 5600, 380, 120, 2.6, 8); S(9, 'blue', -100, 760, 5600, 300, -170, 2.4, 11); for (let i = 0; i < 6; i++) SEA.jelly(300 + i * 960, 520 + Math.sin(t * 0.6 + i * 2) * 120 + (i % 2) * 160, 62, t + i, ['#d98ab8', '#8fb4d8', '#a890d0'][i % 3]); SEA.turtle(1500 + (t * 90) % 2600, 420, 4.2, t); SEA.ray(4900 - (t * 100) % 4000, 660, 3.4, t, -1, 0.95); },

  // ---------- everything that moves
  JELLY: ['#d98ab8', '#86bccb', '#d6a470', '#a48fd0', '#8fc09c', '#d08a94'],
  draw(st) {
    const t = G.clock, z = Cam.z, far = z < 0.56; if (far && st.stage === 'out') return;
    if (!far && !(st.stage === 'out' && z < 0.7)) { this.machines(st, t); this.jars(st); this.loose(st); this.chandelier(st, t); }
    for (const j of st.jelly) if ((st.stage === 'ball' || st.stage === 'lift' || st.stage === 'theft' || far) && (far || this.seen(j.x, j.y, 80))) SEA.jelly(j.x, j.y, 26 * (1 + j.boing * 0.3), t + j.i * 1.3, this.JELLY[j.i]);
    const u = st.puffer; if (!(st.stage === 'out' && z < 0.95) && this.seen(u.x, u.y, 140)) { const br = u.st === 'sleep' ? 1 + Math.sin(t * 1.8) * 0.03 + (u.squish > 0 ? Math.sin(u.squish * 30) * 0.06 : 0) : 1; ctx.save(); ctx.translate(u.x, u.y); if (u.st === 'fly') ctx.rotate(u.a); SUBart.puffer(0, 0, u.r * br, u.st === 'sleep' ? t * 0.2 : t, -1, u.st === 'sleep' ? 'sleep' : ''); ctx.restore(); if (u.st === 'sleep' && u.r > 40) { const r = 5 + 7 * (0.5 + 0.5 * Math.sin(t * 1.8)); DEEP.bubble(u.x - u.r - r, u.y - 4 - r * 0.4, r); } }
    this.lens(st, t); for (const a of st.arms) if (a.st !== 'in') this.arm(st, a, t);
    if (st.sn.st === 'loom') this.loom(st, t); else if (st.sn.st !== 'hide') this.snaffle(st, t);
    if (st.gun.done && st.gun.kick > 0) { const g = this.g(), k = st.gun.kick, r = 130 * (1.4 - k), q = g.createRadialGradient(2000, 1810, 4, 2000, 1810, r); q.addColorStop(0, 'rgba(255,246,214,1)'); q.addColorStop(0.5, 'rgba(250,206,120,0.9)'); q.addColorStop(1, 'rgba(214,120,60,0)'); g.save(); g.globalAlpha = k; g.fillStyle = q; g.beginPath(); g.arc(2000, 1810, r, 0, 6.3); g.fill(); g.restore(); }
  },
  rope(P, w = 4, col = '#a88a5c') { DEEP.line2(P, w, col); },
  machines(st, t) {
    const A = WRECKart, K = WRECK, see = (x, y, m = 160) => this.seen(x, y, m);
    // the pile in the hold, in its net, with the rope to pull
    if (!st.pile.gone && see(1265, 2270, 320)) { const k = st.pile.k, w = k > 0 ? Math.sin(t * 40) * 3 * k : 0; ctx.save(); ctx.translate(w - k * 10, 0); for (let i = 0; i < 4; i++) for (const x of [0, 1]) this.at('tallcrate', 1232 + x * 66 + Math.sin(i * 2 + x) * 3, 2480 - i * 104, 0, 1, 1, (i + x) % 3); this.at('pilenet', 1265, 2060); ctx.restore(); const y = 2290 + Math.sin(t * 2) * 3, x = 1174 - k * 30, R = []; for (let i = 0; i <= 8; i++) { const u = i / 8; R.push([(1 - u) * (1 - u) * (1212 + w) + 2 * u * (1 - u) * 1192 + u * u * x, (1 - u) * (1 - u) * 2280 + 2 * u * (1 - u) * (y + 14 - k * 12) + u * u * y]); } this.rope(R, 5); this.at('ring', x - 11, y); }
    // the hatch, its winch and the chain between them, over a pulley under the deck
    if (see(3150, 2100, 420)) { const o = st.winch.open, [wx, wy] = K.winch, g = this.g(); if (o < 1) { g.save(); g.beginPath(); g.rect(3060, 1990, 181, 80); g.clip(); this.at('deckhatch', 3150 + o * 188, 2030); g.restore(); } DEEP.chain([[wx, wy - 26], [3212, 2082]], 8); if (o < 0.96) DEEP.chain([[3222, 2076], [Math.min(3240, 3214 + o * 40), 2050]], 8); this.at('truck', 3218, 2080, -o * 9, 1.2); this.at('winchpost', wx, wy); this.wheel(wx, wy, 34, st.winch.k * 14, '#8f3f34'); if (st.stage === 'galley' && st.winch.k > 0.01 && st.winch.open < 1) HUD.meter(wx, wy - 62, 70, st.winch.k); }
    // the bulkhead, and the big gun that looks at it
    if (see(1950, 1780, 300)) this.at(st.gun.done ? 'bulkgone' : 'bulk', 1950, 1780);
    if (see(2130, 1900, 300)) { const k = st.gun.done ? Math.max(0, st.gun.kick - 0.4) * 60 : 0; this.at('bigGun', 2120 + k, 1976); if (st.gun.ball && st.gun.fuse <= 0 && !st.gun.done || st.gun.fuse > 0) { const u = st.gun.fuse > 0 ? clamp(st.gun.fuse / 1.25, 0, 1) : 1; this.rope([[2212, 1872], [2220, 1862], [2221, 1862 - 12 * u], [2212 + 8 * u, 1864 - 28 * u]], 3, '#d8c08a'); } }
    // the windlass in the ballroom: its rope goes up to the ceiling, along it, and down to the chandelier
    if (['ball', 'lift', 'gun', 'theft'].includes(st.stage) && (see(1640, 1930, 1000) || see(1690, 1000, 420))) { const [x, y] = K.windlass; this.rope([[1690, y - 30], [1692, 1002]], 4); this.rope([[1684, 994], [1296, 994]], 4); for (const X of [1690, 1290]) this.at('truck', X, 1000, st.chand.k * 20 + X, 1.2); this.at('windlass', x, y); this.rope([[x + 30, y - 42], [1690, y - 40]], 4); this.wheel(x, y - 24, 30, st.chand.k * 26, '#46607f'); }
    // the doors Snaffle goes through
    if (!st.doorOpen && see(1950, 1210, 200)) this.at('door', 1950, 1210);
    // the gratings and the crank in the tower
    for (const q of st.grates) if (see(4120, q.y, 220)) { if (q.k < 1) { const g = this.g(); g.save(); g.beginPath(); g.rect(3960, q.y - 40, 320, 80); g.clip(); this.at('grate', 4120 + q.side * q.k * 316, q.y); g.restore(); } if (q.k > 0.02 && q.k < 1) HUD.meter(4120, q.y + 48, 60, q.k); }
    if (see(K.crank[0], K.crank[1], 120)) { this.wheel(K.crank[0], K.crank[1], 28, st.lens.k * 16, '#46607f'); if (st.lens.k > 0.01 && st.lens.k < 1) HUD.meter(K.crank[0] + 10, K.crank[1] - 52, 64, st.lens.k); }
    // the ship's lamps, each on its iron arm
    for (const m of st.lamps) if (see(m.x, m.y, 60)) { this.at('bracket', m.x, m.y - 26); this.at('lantern', m.x, m.y - 26, Math.sin(t * 1.3 + m.i) * 0.05 - Cam.roll); }
  },
  wheel(x, y, r, a, col) { this.at('rimwheel', x, y, a, 1, 1, r, col); },
  jars(st) {
    for (const j of st.jars) if (this.seen(j.x, j.y, 120)) { if (j.hang) { const r = WRECK.rooms[WRECK.roomAt(j.x, j.y)]; this.rope([[j.x, r ? r[1] : j.y - 80], [j.x, j.y - (j.open ? 40 : 54)]], 3); } this.at('jar', j.x, j.y); if (!j.open) this.at('cork', j.x, j.y); if (j.hang) this.rope([[j.x - 8, j.y - 41], [j.x + 8, j.y - 41]], 3); }
  },
  LOOSE: { barrel: [30, 32, c => { c.translate(0, 25); QB.barrel(c, 0, 0, 50, { wood: '#8a5f42' }); }], crate: [38, 38, c => { c.translate(0, 31); QB.crate(c, 0, 0, 62, { wood: '#8f6a44' }); }], chair: [32, 36, c => { c.translate(0, 28); WRECKart.chair(c, 56); }], trunk: [42, 32, c => { c.translate(0, 24); WRECKart.trunk(c, 72, 48); }], books: [34, 28, c => { c.translate(-24, 18); WRECKart.books(c, 0, 0, 52, 40, Brush.rng(3)); }], drum: [34, 28, c => WRECKart.drum(c, 27)], globe: [36, 36, c => WRECKart.globe(c, 25)], pillow: [32, 24, c => WRECKart.pillow(c)], boot: [26, 24, c => { c.translate(-3, 14); WRECKart.boot(c, 28); }], teapot: [38, 32, c => { c.translate(0, 14); WRECKart.teapot(c, 30); }] },
  loosePic(k) { const [w, h, f] = this.LOOSE[k]; return DEEP.pic('wrl' + k, [-w, -h, w, h], f, 1.4); },
  loose(st) {
    for (const q of st.loose) { if (q.gone || !this.seen(q.x, q.y, 60)) continue; if (q.k === 'cannon') { this.at('cannon', q.x, q.y); for (const dx of [-20, 20]) this.at('truck', q.x + dx, q.y + 15, q.rot * 2.2); } else if (q.k === 'ball') this.at('ball', q.x, q.y, q.rot); else DEEP.put(ctx, this.loosePic(q.k), q.x, q.y, q.wait && q.k === 'barrel' ? 0 : q.rot); }
  },
  RINGS: [[190, 34, 9], [128, -14, 7], [64, -58, 5]],
  chandelier(st, t) {
    if (!['gun', 'ball', 'lift', 'theft', 'chase'].includes(st.stage)) return; const c0 = WRECK.chand, y = WRECK.chandY(st), c2 = st.chand, sw = Math.sin(t * 1.2) * 0.03 * (c2.k > 0.02 ? 1 : 0) - st.roll * 0.6 + (c2.k < 0.02 ? 0.12 : 0); if (!this.seen(c0[0], y, 360)) return; const l = y - 990; ctx.save(); ctx.translate(c0[0], 990); ctx.rotate(sw * 0.3); DEEP.chain([[0, 4], [0, l - 108]], 9); ctx.translate(0, l); this.at('chandelier', 0, 0);
    this.RINGS.forEach(([w, h, n], ring) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, x = u * w, yy = h + Math.sqrt(1 - u * u) * w * 0.16; this.at('candle', x, yy); if (ring < c2.lit) this.flame(x, yy - 25, 8, t + i); } }); ctx.restore();
  },
  flame(x, y, s, t) { const g = this.g(), w = Math.sin(t * 9) * 0.12; for (const [k, col] of [[1.08, '#b8542a'], [0.94, '#e8903c'], [0.68, '#f4c65a'], [0.4, '#fff4d0']]) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - s * 0.8 * k, y - s * 0.2, x - s * 0.5 * k, y - s * k, x + w * s, y - s * 1.9 * k); g.bezierCurveTo(x + s * 0.5 * k, y - s * k, x + s * 0.8 * k, y - s * 0.2, x, y); g.fill(); } },
  lens(st) { if (!['tower', 'lamp', 'finale'].includes(st.stage)) return; const [x, y0] = WRECK.lens, y = st.stage === 'finale' ? y0 : 132 + (y0 - 132) * st.lens.k; if (!this.seen(x, y, 120)) return; DEEP.chain([[x, 82], [x, y - 62]], 7); this.at('lens', x, y); },

  // ---------- Snaffle: an arm out of a pot, or all of him
  limb(P, w0, w1) { SUBart.limb.call(WRECKart, P, w0, w1); },
  arm(st, a, t) {
    const d = Math.hypot(a.hx - a.x, a.hy - a.y); if (a.st === 'warn') { const q = Math.sin(t * 50) * 2, e = clamp(a.t * 2, 0, 1); ctx.save(); ctx.translate(a.x + q, a.y); this.limb([[0, 0], [Math.cos(a.a) * 9 * e, Math.sin(a.a) * 9 * e], [Math.cos(a.a) * 20 * e, Math.sin(a.a) * 20 * e + 1], [Math.cos(a.a + 0.6) * 28 * e, Math.sin(a.a + 0.6) * 28 * e]], 10, 3); ctx.restore(); return; }
    const P = [], n = 15, k = Math.min(200, d * 0.55 + 20), bx = a.x + Math.cos(a.a) * k, by = a.y + Math.sin(a.a) * k, hx = a.hx, hy = a.hy; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, w = Math.sin(t * 6 - u * 7 + a.wob) * 12 * u * v * 3; const x = v * v * v * a.x + 3 * v * v * u * bx + 3 * v * u * u * ((bx + hx) / 2) + u * u * u * hx, y = v * v * v * a.y + 3 * v * v * u * by + 3 * v * u * u * ((by + hy) / 2 - 20) + u * u * u * hy; P.push([x + w * 0.5, y + w]); } const e = P[n], f = P[n - 1], q = Math.atan2(e[1] - f[1], e[0] - f[0]); for (let i = 1; i <= 4; i++) P.push([e[0] + Math.cos(q + i * 0.7) * i * 4, e[1] + Math.sin(q + i * 0.7) * i * 4]); this.limb(P, 17, 4);
  },
  // his head: 0, 0 is between the eyes. mood: mad, dazzled, sad, happy
  head(mood, look, t, sq) {
    ctx.save(); if (sq) ctx.scale(1 + sq * 0.16, 1 - sq * 0.12); const b = 1 + Math.sin(t * 2.2) * 0.012; this.at('octhead', 0, 0, 0, b, 2 - b); const open = mood === 'happy' || mood === 'dazzled', sad = mood === 'sad' ? 1 : 0, wink = !open && t % 4.3 < 0.13; for (const s of [-1, 1]) { const x = s * 31, y = -3; this.at('octeye', x, y, 0, mood === 'dazzled' ? s : 1, 1, open ? mood : wink ? 'happy' : 'x'); if (open || wink) continue; this.at('octpupil', x + look[0] * 9, y + look[1] * 8, 0, 1, 1, sad); this.at('octlid', x, y, s * (sad ? 0.4 : -0.24), 1, sad ? 0.8 : 1); if (sad) { const u = (t * 0.7 + (s > 0 ? 0.5 : 0)) % 1; DEEP.bubble(x + s * 16, 22 + u * 26, 5, 0.9 * (1 - u)); } } this.at('mouth', 0, 0, 0, 1, 1, mood); ctx.restore();
  },
  snaffle(st, t) {
    const sn = st.sn, L = st.light, fr = -st.roll; if (!this.seen(sn.x, sn.y, 320)) return; const calm = sn.st === 'afraid', fin = st.stage === 'finale', c = Math.cos(st.roll), s = Math.sin(st.roll), D = [s, c], Rt = [c, -s];
    // arms: the ones with lights trail behind him, the rest swim
    const base = i => [sn.x + Rt[0] * (i - 3.5) * 13 + D[0] * 30, sn.y + Rt[1] * (i - 3.5) * 13 + D[1] * 30]; let n = 0; const bez = (b, h, k) => { const P = [], m = 14; for (let j = 0; j <= m; j++) { const u = j / m, v = 1 - u, w = Math.sin(t * 7 - u * 6 + k * 1.7) * 13 * u * v * 3, x = v * v * b[0] + 2 * v * u * (b[0] + D[0] * 70) + u * u * h[0], y = v * v * b[1] + 2 * v * u * (b[1] + D[1] * 70) + u * u * h[1]; P.push([x + Rt[0] * w, y + Rt[1] * w]); } return P; };
    if (sn.st === 'stuck') for (const k of [-1, 1]) { const P = []; for (let j = 0; j <= 12; j++) { const u = j / 12; P.push([sn.x - 30 * u - 30, sn.y + k * (40 + 60 * u) + Math.sin(t * 9 + u * 5) * 6 * u]); } this.limb(P, 17, 5); }
    sn.b.forEach((b, i) => { const h = WRECK.bundle(st, i); this.limb(bez(base((i * 3) % 8), h, i), 16, 5); n++; });
    const hug = calm && !fin; for (let i = n; i < (fin ? 8 : 6); i++) { const b = base((i * 3 + 1) % 8), a = i * 1.05 + t * (fin ? 3 : 0.6), h = hug ? [sn.x + (i % 2 ? -1 : 1) * (26 + i * 5) + Math.sin(t * 13 + i) * 2, sn.y + 56 + (i % 3) * 6] : fin ? [sn.x + Math.cos(i * 0.785 + 0.4) * 120 + Math.sin(t * 5 + i) * 12, sn.y + 20 + Math.sin(i * 0.785 + 0.4) * 90 + Math.cos(t * 5 + i) * 14] : [sn.x - Math.cos(sn.a) * 120 + Math.cos(a) * 20 + D[0] * (i - 4) * 14, sn.y - Math.sin(sn.a) * 120 + Math.sin(a) * 26 + D[1] * (i - 4) * 14]; this.limb(bez(b, h, i), 15, 4); }
    const lx = L.x - sn.x, ly = L.y - sn.y, ll = Math.hypot(lx, ly) || 1, look = [(lx * c - ly * s) / ll, (lx * s + ly * c) / ll]; ctx.save(); ctx.translate(sn.x, sn.y); ctx.rotate(fr + (calm ? Math.sin(t * 24) * (hug ? 0.02 : 0) + (fin && st.all > 0.2 ? Math.sin(t * 5) * 0.12 : 0) : Math.sin(t * 5) * 0.06)); const z = calm ? 0.62 : 0.7; ctx.scale(z, z); this.head(fin ? sn.mood : calm ? 'sad' : sn.daz > 0 ? 'dazzled' : 'mad', look, t, sn.sq || (sn.st === 'stuck' ? 0.5 + Math.sin(t * 12) * 0.2 : 0)); ctx.restore();
  },
  // the enormous thing behind the chandelier
  loom(st, t) {
    const T0 = st.stT, k = clamp((T0 - 0.9) / 1, 0, 1); ctx.save(); ctx.globalAlpha = k; const targets = [[1500, 1130], [1060, 1130], [1700, 1420], [860, 1430], [1640, 1700], [920, 1700]], g = clamp((T0 - 1.7) / 1.6, 0, 1), back = clamp((T0 - 4.02) / 0.46, 0, 1); /* (small again just as he flees) */ targets.forEach(([x, y], i) => { const P = []; for (let j = 0; j <= 16; j++) { const u = j / 16, e = u * g * (1 - back * 0.8); P.push([1280 + (i - 2.5) * 34 + (x - 1280) * e * 1.0 + Math.sin(t * 3 - u * 5 + i) * 26 * u * u, 1520 + (y - 1520) * e + 120 * Math.sin(u * 3.14) * (0.4 + g * 0.6)]); } this.limb(P, 40 - back * 24, 7 - back * 3); }); const L = st.light; ctx.translate(1280, 1430 - (1 - k) * 40); ctx.scale(2.3 - back * 1.6, 2.3 - back * 1.6); this.head('mad', [clamp((L.x - 1280) / 260, -1, 1), clamp((L.y - 1430) / 260, -1, 1)], t, 0); ctx.restore();
  },

  // ---------- Pip and Bo, swimming; Bo's long claw
  heroes(st, t) {
    const c = st.claw, roll = st.roll, D = WRECK.down(st), g = this.g();
    st.h.forEach((h, k) => {
      if (st.stage === 'finale' && Cam.z < 0.4) return; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(-roll + h.a); const sp = Math.hypot(h.vx, h.vy) / 236; ctx.scale(h.face, 1);
      for (const s of [-1, 1]) DEEP.put(ctx, DEEP.pic('wrflip' + (s > 0 ? 0 : 1), [-11, -5, 11, 29], q => ROPart.flipper(q, s < 0), 1.6), s * 5 - 2, 13, 0.3 + Math.sin(h.kick * 2 + (s > 0 ? 3.14 : 0)) * (0.25 + sp * 0.5));
      ctx.scale(h.face, 1); const caught = k && st.arms.some(a => a.st === 'bo'), sad = st.stage === 'theft' && st.stT > 1 || st.stage === 'chase' && !st.glim && k === 0 && st.t % 5 < 1; SEA.hero(k, 0, 16, { scale: 1.2, face: h.face, mood: h.stun > 0 || caught ? 'scared' : st.wow > 0 || st.stage === 'finale' ? 'happy' : sad ? 'wow' : st.stage === 'chase' ? 'fierce' : undefined, hands: k ? [[12 * h.face, -8], [12 * h.face, -4]] : undefined });
      ctx.restore();
      if (h.ink > 0) for (let i = 0; i < 4; i++) this.at('ink', h.x + Math.sin(t * 3 + i * 2) * 14, h.y - 6 + Math.cos(t * 2.4 + i * 1.7) * 14, i, 0.16);
      if (h.stun > 0 && !st.bubble) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.09; SUBDraw.dizzy(h.x - D[0] * 34 + Math.cos(a) * 18, h.y - D[1] * 34 + Math.sin(a) * 6, 6, a); }
      if (st.bubble && st.bubble.k === k) DEEP.bubble(h.x, h.y, 35);
    });
    if (st.stage === 'finale' || st.stage === 'out' && Cam.z < 0.5) return; const b = st.h[1], ax = b.x + D[1] * b.face * 12 + D[0] * 4, ay = b.y - D[0] * b.face * 12 + D[1] * 4, dx = c.x - ax, dy = c.y - ay, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), n = 5, w = Math.max(3, 11 - d * 0.045);
    // lazy tongs: the crossed bars stretch and fold
    g.save(); g.translate(ax, ay); g.rotate(a); g.lineCap = g.lineJoin = 'round'; for (const s of [-1, 1]) for (const [lw, col, o] of [[5.4, '#1c1a24', 0], [3.2, '#a87c38', 0], [1, '#ecd296', -0.7]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(d * 0.92 * i / n, (i % 2 ? 1 : -1) * s * w * (i === 0 || i === n ? 0.3 : 1) + o); g.stroke(); } for (let i = 0; i < n; i++) { g.fillStyle = '#1c1a24'; g.beginPath(); g.arc(d * 0.92 * (i + 0.5) / n, 0, 2.5, 0, 6.3); g.fill(); g.fillStyle = '#cfc8b8'; g.beginPath(); g.arc(d * 0.92 * (i + 0.5) / n, 0, 1.4, 0, 6.3); g.fill(); }
    const shut = c.on ? 0.15 : c.snap > 0 ? 0.2 + (1 - c.snap) * 0.5 : 0.75 + Math.sin(t * 2) * 0.08; g.translate(d * 0.92, 0); for (const s of [-1, 1]) DEEP.put(g, DEEP.pic('wrjaw', [-6, -8, 28, 14], q => DEEP.metal(q, DEEP.shape([[-3, -3], [10, 1], [15, 3], [24, -5, 1], [25, -1], [16, 9], [9, 9], [-3, 4]]), '#5f7f96', { seed: 4, w: 1.6, rust: 0.4 }), 1.8), 0, 0, s * (0.2 + shut * 0.5), 1, s); DEEP.put(g, DEEP.pic('wrpin', [-7, -7, 7, 7], q => DEEP.metal(q, DEEP.ell(0, 0, 4.6), DEEP.BRASS, { seed: 3, w: 1.4, rust: 0 }), 1.8), 0, 0); g.restore();
  },

  // ---------- the dark, and what shines through it
  top(st) {
    const t = G.clock, g0 = this.g(), n = 4, cv = this._dk || (this._dk = document.createElement('canvas')), w = W / n, h = H / n, f = st.stage === 'finale', out = st.stage === 'out'; if (cv.width !== w) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
    const lampOn = Lumen.on(), base = f ? 0.94 - 0.7 * st.all : out ? 0.5 + 0.42 * clamp((Cam.z - 0.3) / 0.6, 0, 1) : st.stage === 'chase' ? 0.9 : 0.925; c.fillStyle = f ? `rgba(6,14,34,${base})` : `rgba(4,8,20,${base})`; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; let lamps = 0;
    const hole = (x, y, r, a = 1, col, k = 1) => { const [X, Y] = this.toS(x, y), q = r * Cam.z; if (q < 0.5 || X < -q || X > W + q || Y < -q || Y > H + q) return; const g = c.createRadialGradient(X / n, Y / n, 0, X / n, Y / n, q / n); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.5, `rgba(0,0,0,${a * 0.94})`); g.addColorStop(0.78, `rgba(0,0,0,${a * 0.5})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect((X - q) / n, (Y - q) / n, q * 2 / n, q * 2 / n); if (col) { if (lampOn && lamps < 24) { lamps++; Lumen.lamp(x, y, r * 1.05, col, k); } if (glows.length < 60) glows.push([x, y, r, col, k]); } }, glows = [];
    const L = st.light, fl = st.flash; if (L.r > 4) hole(L.x, L.y, L.r * (1 + Math.sin(t * 7) * 0.012) + fl * fl * 190, 1, st.glim ? '#ffd58a' : '#a8dcff', (st.glim ? 0.5 : 0.34) + fl * (st.glim ? 0.6 : 0.3));
    for (const p of st.h) hole(p.x, p.y, 58, 0.85); hole(st.claw.x, st.claw.y, 26, 0.6);
    for (const m of st.lamps) if (m.k > 0.02) hole(m.x, m.y, 176 * m.k * (1 + Math.sin(t * 8 + m.i * 2) * 0.015), 0.95, '#ffb85c', 0.6 * m.k);
    if (st.chand.glow > 0.02) { const y = WRECK.chandY(st); hole(1280, y - 10, 720 * st.chand.glow + 40, 1, '#ffd890', 0.5 * st.chand.glow); hole(1280, y + 200, 640 * st.chand.glow, 0.7); }
    for (const j of st.jars) if (!j.open && this.seen(j.x, j.y, 60)) hole(j.x, j.y - 14, 40, 0.6);
    if (st.gun.fuse > 0) hole(2212, 1850, 90, 0.9, '#ffb040', 0.8); if (st.gun.kick > 0 && st.gun.done) hole(2010, 1800, 700 * st.gun.kick, st.gun.kick, '#ffd890', 1);
    if (['ball', 'lift', 'theft'].includes(st.stage)) for (const j of st.jelly) hole(j.x, j.y, 62, 0.6);
    const sn = st.sn; sn.b.forEach((b, i) => { const q = WRECK.bundle(st, i); hole(q[0], q[1], b.glim ? 190 : 128, 1, b.glim ? '#ffd58a' : '#ffc070', 0.6); }); if (st.stage === 'theft' && sn.eye > 0) hole(1280, 1420, 270 * sn.eye, 0.62 * sn.eye); if (sn.st === 'afraid' && !f) hole(sn.x, sn.y, 120, 0.6); if (sn.st === 'away') hole(sn.x, sn.y, 100, 0.75);
    if (st.stage === 'lamp' && st.lens.k > 0) hole(4120, 226, 130 * st.lens.k * (0.5 + st.lens.fill), 0.7, '#ffe0a0', 0.4 + st.lens.fill * 0.5);
    for (const q of st.fish) if (q.st === 'free') hole(q.x, q.y, 46, 0.6);
    // in the chase the sea's light falls in through the windows, and what tumbles past can be seen coming
    if (st.stage === 'chase' || st.stage === 'tug') { for (const [x, y] of [[2996, 1120], [3700, 1096]]) hole(x, y + 40, 210, 0.72, '#6fb0d0', 0.45); for (const q of st.loose) if (q.free) hole(q.x, q.y, q.r + 44, 0.66); }
    if (f) { // room after room comes on, and the great beam sweeps the sea
      const u = st.lens.on; hole(4120, 226, 900 * u, 1, '#fff0c0', 1); const R = Object.assign({}, WRECK.rooms, WRECK.shut); for (const k in R) { const at = k === 'lamp' ? 0 : st.roomsLit[k]; if (at === undefined) continue; const e = k === 'lamp' ? u : clamp((st.t - at) * 3, 0, 1) * (st.t - at < 0.5 && Math.sin((st.t - at) * 60) < 0 ? 0.6 : 1), r = R[k], [X, Y] = this.toS(r[0], r[1]), z = Cam.z / n; c.save(); c.translate(X / n, Y / n); c.rotate(Cam.roll); c.fillStyle = `rgba(0,0,0,${e})`; c.fillRect(-4 * z, -4 * z, (r[2] - r[0] + 8) * z, (r[3] - r[1] + 8) * z); c.restore(); }
      const [X, Y] = this.toS(4120, 226); for (const s of [0, 1]) { const a = Math.sin(t * 0.5) * 0.35 + s * 3.1416; c.save(); c.translate(X / n, Y / n); c.rotate(a); const g = c.createLinearGradient(0, 0, 330, 0); g.addColorStop(0, `rgba(0,0,0,${0.9 * u})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -4); c.lineTo(330, -46); c.lineTo(330, 46); c.lineTo(0, 4); c.fill(); c.restore(); }
    }
    g0.save(); SEA.flat(g0); g0.imageSmoothingEnabled = true; g0.imageSmoothingQuality = 'high'; g0.drawImage(cv, 0, 0, W, H);
    // the colour of each light, laid on softly
    g0.globalCompositeOperation = 'lighter'; for (const [x, y, r, col, k] of glows) { const [X, Y] = this.toS(x, y), q = r * Cam.z * 0.9, g = g0.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, rgbaOf(col, 0.1 * Math.min(1.3, k))); g.addColorStop(1, rgbaOf(col, 0)); g0.fillStyle = g; g0.fillRect(X - q, Y - q, q * 2, q * 2); }
    if (f) { const [X, Y] = this.toS(4120, 226), u = st.lens.on; for (const s of [0, 1]) { const a = Math.sin(t * 0.5) * 0.35 + s * 3.1416; g0.save(); g0.translate(X, Y); g0.rotate(a); for (const [q, k] of [[1, 0.3], [0.62, 0.26]]) { const g = g0.createLinearGradient(0, 0, 1300, 0); g.addColorStop(0, `rgba(255,236,186,${k * u})`); g.addColorStop(1, 'rgba(255,220,150,0)'); g0.fillStyle = g; g0.beginPath(); g0.moveTo(0, -12 * q); g0.lineTo(1300, -150 * q); g0.lineTo(1300, 150 * q); g0.lineTo(0, 12 * q); g0.fill(); } g0.restore(); } }
    g0.restore(); this.glowing(st, t); this.heroes(st, t); if (!(st.stage === 'out' && Cam.z < 0.3)) { if (st.glim) this.glimmer(st.light.x, st.light.y, st.h[0].face, st.flash, t, -st.roll, st.cool); else if (st.dot > 0) this.dot(st.light.x, st.light.y, st.h[0].face, st, t, -st.roll); } if (!f) this.words(st);
  },
  haloPic(col) { return DEEP.pic('wrhalo' + col, [-32, -32, 32, 32], c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 32); g.addColorStop(0, rgbaOf(col, 0.9)); g.addColorStop(0.35, rgbaOf(col, 0.34)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); }, 1); },
  glow(x, y, r, col, a) { const sp = this.haloPic(col); if (sp === Quill.none) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.8; DEEP.put(ctx, sp, x, y, 0, r / 32); ctx.restore(); },
  glowing(st, t) {
    const rot = -st.roll, f = st.stage === 'finale', far = Cam.z < 0.56, V = this, g = this.g(), dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); };
    // the last lit windows, seen from outside, going out one by one
    if (st.stage === 'out' && Cam.z < 0.95) { const a = clamp((0.95 - Cam.z) / 0.4, 0, 1); WRECKart.windows.forEach(([x, y], i) => { const n = 6 - (st.snuffed || 0); if (i < n) { g.save(); g.globalAlpha = a; const q = g.createRadialGradient(x, y - 6, 4, x, y, 42); q.addColorStop(0, '#fff0be'); q.addColorStop(0.6, '#f0bc62'); q.addColorStop(1, '#a8602c'); dot(x, y, 42, q); g.strokeStyle = '#3a2418'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y - 42); g.lineTo(x, y + 42); g.moveTo(x - 42, y); g.lineTo(x + 42, y); g.stroke(); g.restore(); V.glow(x, y, 180, '#ffb85c', 0.7 * a); } else if (i === n) { g.save(); g.globalAlpha = a; for (const s of [-1, 1]) { g.fillStyle = '#e8bc58'; g.beginPath(); g.ellipse(x + s * 15, y, 11, 14, 0, 0, 6.3); g.fill(); g.fillStyle = '#160c18'; g.fillRect(x + s * 15 - 10, y - 1, 15, 5); } g.restore(); } }); }
    for (const m of st.lamps) if (m.k > 0.05 && (far || V.seen(m.x, m.y, 40))) { ctx.save(); ctx.translate(m.x, m.y - 26); ctx.rotate(Math.sin(t * 1.3 + m.i) * 0.05 + rot); ctx.globalAlpha = m.k; if (!far) V.flame(0, 41, 8, t + m.i); ctx.globalAlpha = 1; V.glow(0, 30, far ? 96 : 46, '#ffb85c', 0.6 * m.k); ctx.restore(); }
    // portholes: a little of the sea's own blue
    const inside = st.stage !== 'out' || Cam.z > 0.9; if (!f && inside) for (const [x, y] of [[820, 2170], [1240, 2180], [1600, 2300], [2010, 2180], [3014, 2160], [2440, 2330], [2230, 1745], [2466, 1745], [2702, 1745], [2938, 1745], [3174, 1745], [3410, 1745], [2996, 1120], [3700, 1096], [4040, 890], [4210, 630], [4050, 450]]) if (V.seen(x, y, 60)) V.glow(x, y, 54, '#3f7fa8', 0.36);
    if (st.chand.lit > 0) { const y = WRECK.chandY(st); V.RINGS.forEach(([w, h, n], ring) => { if (ring < st.chand.lit) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1; V.glow(1280 + u * w, y + h + Math.sqrt(1 - u * u) * w * 0.16 - 30, 24, '#ffc060', 0.6); } }); }
    if (['ball', 'lift', 'theft'].includes(st.stage)) for (const j of st.jelly) V.glow(j.x, j.y - 6, 58, V.JELLY[j.i], 0.4);
    // Snaffle's eyes in the dark
    const sn = st.sn; if (st.stage === 'theft' && sn.eye > 0 && sn.st === 'loom') { const e = sn.eye * (1 - clamp((st.stT - 4.2) / 0.4, 0, 1)); for (const s of [-1, 1]) V.glow(1280 + s * 71, 1423, 100, '#e8b040', 0.45 * e); }
    // ink
    for (const q of st.puffs) if (q.k > 0) V.ink(q.x, q.y, q.k, t + q.x); if (['tug', 'tower', 'lamp'].includes(st.stage)) for (const q of st.ink) if (q.k > 0 && V.seen(q.x, q.y, 260)) for (let i = 0; i < 5; i++) V.ink(q.x + (i - 2) * 68, q.y + Math.sin(t * 1.4 + i * 2) * 9 + (i % 2) * 14, q.k, t + i * 3);
    // the fish
    const dim = 0.44 / (1 + WRECK.pack(st) / 14); for (const q of st.fish) { if (q.st === 'gone' || !inside) continue; if (!far && !V.seen(q.x, q.y, 30)) continue; const s = q.st === 'jar' ? 0.72 : far ? 2.4 : 0.9; V.glow(q.x, q.y, 22 * s, ['#ffc050', '#ff9a5c', '#d0e060'][q.i % 3], q.st === 'jar' ? 0.42 : q.st === 'snaf' ? 0.4 : dim); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(rot + clamp((q.vy || 0) / 400, -0.5, 0.5) * q.face); ctx.scale(q.face * s, s * (1 + Math.sin(q.a) * 0.06)); ctx.transform(1, Math.sin(q.a) * 0.1, 0, 1, 0, 0); V.at('glowfish', 0, 0, 0, 1, 1, q.i % 3); ctx.restore(); }
    if (sn.b.length && sn.b[sn.b.length - 1].glim) { const q = WRECK.bundle(st, sn.b.length - 1); V.glimmer(q[0], q[1], -1, 0, t, rot + Math.sin(t * 14) * 0.2, 0, true); }
    if (st.stage === 'tug' && sn.b.length === 1) { const b = WRECK.bundle(st, 0); HUD.meter(b[0], b[1] - 50, 80, st.tug); }
  },
  ink(x, y, k, t) { ctx.save(); ctx.globalAlpha = k; this.at('ink', x, y, Math.sin(t) * 0.3); ctx.restore(); },
  // Glimmer, with a lamp of her own on her forehead
  glimmer(x, y, face, flash, t, rot, cool, sad) {
    const g = this.g(); this.glow(x, y, 54 + flash * 120, '#ffd58a', 0.34 + flash * 0.5); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (flash > 0.4) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,240,190,${(flash - 0.4) * 1.3})`; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i * 0.449 + 0.2, l = 60 + (1 - flash) * 190 + (i % 2) * 26; g.lineWidth = 4 * flash; g.beginPath(); g.moveTo(Math.cos(a) * l * 0.62, Math.sin(a) * l * 0.62); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); } g.restore(); }
    const s = 1 + flash * 0.3 + Math.sin(t * 5) * 0.03; ctx.scale(face * s, s); ctx.transform(1, Math.sin(t * 10) * 0.05, 0, 1, 0, 0); this.at('glim', 0, 0, 0, 1, 1, sad ? 1 : 0); g.fillStyle = '#7a4a1c'; g.beginPath(); g.arc(23, -21, 5.6 + flash * 4, 0, 6.3); g.fill(); g.fillStyle = cool > 0 && flash < 0.3 ? '#f0bc78' : '#fffbe6'; g.beginPath(); g.arc(23, -21, 4.4 + flash * 5, 0, 6.3); g.fill(); ctx.restore(); this.glow(x + face * 23 * Math.cos(rot), y - 21, 20 + flash * 34, '#fff2c0', 0.7);
  },
  // Dot: the smallest lantern fish there is, very brave
  dot(x, y, face, st, t, rot) { const f = st.flash, g = this.g(); this.glow(x, y, 46 + f * 90, '#a8dcff', 0.6); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = st.dot * (1 + f * 0.4); ctx.scale(face * s, s); this.at('dotfish', 0, 0); g.fillStyle = '#2a4a5a'; g.beginPath(); g.arc(10, -12, 3.6 + f * 3, 0, 6.3); g.fill(); g.fillStyle = '#f6fcff'; g.beginPath(); g.arc(10, -12, 2.6 + f * 3, 0, 6.3); g.fill(); void t; ctx.restore(); },

  // ---------- the buttons, where they are needed
  words(st) {
    if (st.stage === 'out' && st.stT < 2.6 || st.stage === 'theft' || G.mode !== 'play') return; const pl = WRECK.plan(st), K = WRECK, P = [0, 1].map(k => { const h = st.h[k], D = K.down(st); return K.at(st, h.x - D[0] * 26, h.y - D[1] * 26); }), far = (k, q) => Math.hypot(st.h[k].x - q.x, st.h[k].y - q.y), a = pl.pip, b = pl.bo, n = st.litOnce.size;
    const pt = { lamp: n < 3 ? 'light it' : '', arm: 'flash it!', puffer: 'wake it', fuse: 'light the fuse', candles: 'light them', dazzle: 'dazzle him!', ink: 'clear it', lens: 'NOW!' }[a.why]; if (a.act && pt && K.inFlash(st, a.why) && st.cool <= 0) HUD.prompt(0, 'act', pt, { at: P[0] });
    const g = K.can(st), c = st.claw; if (st.arms.some(q => q.st === 'bo')) { HUD.prompt(1, 'act', 'stuck! Pip, flash!', { at: P[1] }); return; }
    if (c.on) { if (c.on.kind === 'ball') { HUD.point(...K.at(st, K.mouth[0] - 6, K.mouth[1] - 20), { id: 1 }); HUD.prompt(1, 'act', 'keep holding', { at: P[1] }); } } else if (g) { const w = { jar: st.got < 9 ? 'pop' : '', pile: 'hold: pull', arm: 'tickle it!', winch: 'hold: wind', ball: 'hold: carry', windlass: st.chand.lit < st.chand.tier ? '' : 'hold: wind', bundle: 'snatch!', glim: 'hold: pull!', grate: 'hold: heave', crank: 'hold: wind' }[g.kind]; if (w) HUD.prompt(1, 'act', w, { at: P[1] }); }
    // somebody who has gone back or stayed behind in another room sees the way on
    for (const k of [0, 1]) { const w = K.lostWay(st, k); if (w) HUD.point(...K.at(st, w[0], w[1] - 30), { id: k }); }
    // an arrow over the next big thing while they are still on their way to it
    if (['pile', 'winch', 'ball', 'windlass', 'grate', 'crank'].includes(b.why) && !c.on && far(1, b) > 130) { const q = { pile: [1170, 2270], winch: K.winch, ball: [b.x, b.y + 40], windlass: [K.windlass[0], K.windlass[1] - 60], grate: [4120, b.y - 70], crank: [K.crank[0], K.crank[1] - 30] }[b.why]; HUD.point(...K.at(st, q[0], q[1]), { id: 1 }); }
    if (['puffer', 'fuse', 'candles', 'lens'].includes(a.why) && (far(0, a) > 130 || !K.inFlash(st, a.why))) { const q = { puffer: [2190, 2190], fuse: [K.fuse[0], K.fuse[1] - 26], candles: [1280, K.chandY(st) - 100], lens: [4120, 160] }[a.why]; HUD.point(...K.at(st, q[0], q[1]), { id: 0 }); }
    if (st.stage === 'gun' && st.gun.done && st.h[0].x > 2000) HUD.point(...K.at(st, 1950, 1700), {});
  },
};
