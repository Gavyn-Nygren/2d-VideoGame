/* Pip & Bo - World 34: the sea, the longship and the sea serpent, painted (34-1 Sea Serpent Chase, 34-4 Longship Race).
     NORSE.water(tex, h, o)      the sea in front of or behind things: one painted picture of water, bent along the waves.
                                 tex: 'back' or 'front' of NORSE.sea(palette); h(x) the height of the surface
     NORSE.swell(pal, o)         a band of far waves, for backdrop() (screen px)
     NORSE.foam(h, o)            the white on top: a line along the surface, caps on the crests
     NORSE.ship(x, y, o)         the longship, its waterline on (x, y): rot, sail 0..1 (hauled up .. full), t, row (oar phase,
                                 null = oars up), shields [true, ...], mood of the crew, back / front = only that half,
                                 so that the heroes can stand between the two
     NORSE.body(pts, r, o)       the serpent's body along a line of points, tail first; r a number or a function of 0..1
     NORSE.head(x, y, o)         its head, the hinge of the jaw on (x, y): rot, s, open 0..1, mood, look, flip
     NORSE.put(key, x, y, o)     a still picture of NORSE.P: s, rot, a, flip */
'use strict';

const NORSE = (() => {
  const TAU = Math.PI * 2, A = {}, P = A.P = {}, rgba = (c, a) => rgbaOf(hexOf(c), a), S = () => TAG;
  const add = (key, box, paint, k = 1.15) => { P[key] = { box, paint, k }; }; A.add = add;
  A.sprite = key => { const q = P[key], [l, u, r, b] = q.box; return artSprite('no-' + key, r - l, b - u, -l, -u, c => { c.lineCap = c.lineJoin = 'round'; q.paint(c, S()); }, q.k); };
  A.put = (key, x, y, o = {}) => { const sp = A.sprite(key); if (!o.rot && !o.s && !o.flip && !o.sy && o.a === undefined) return blitSprite(sp, x, y); ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * (o.s || 1), (o.s || 1) * (o.sy || 1)); blitSprite(sp, 0, 0); ctx.restore(); };

  /* ---------- water ---------- */
  // glow = the light that comes through the top of a wave, top .. deep = down into it, foam, line = the bright strokes in it
  A.PAL = {
    gold: { glow: '#ffd98a', top: '#5fb8a4', mid: '#2a7f92', deep: '#12405e', line: '#ffe9b4', foam: '#fffaf0' },
    open: { glow: '#ffb27a', top: '#3f97a0', mid: '#22607f', deep: '#122c52', line: '#ffcfa0', foam: '#fff4ea' },
    fog: { glow: '#7fd8d0', top: '#2f7d8e', mid: '#1b4a68', deep: '#0c1f3c', line: '#a8ece4', foam: '#dcf4f4' },
    storm: { glow: '#8fe8d0', top: '#2f7c80', mid: '#1c4a5c', deep: '#0b1c30', line: '#c0f0e4', foam: '#eef8f8' },
    belly: { glow: '#e8ff8a', top: '#8fd84a', mid: '#3f9a4e', deep: '#1c3a3c', line: '#f0ffb0', foam: '#f4ffd8' },
    moon: { glow: '#a8f0ff', top: '#3f8fc0', mid: '#23548e', deep: '#10214e', line: '#d8f6ff', foam: '#f2fbff' },
    ice: { glow: '#d8fff6', top: '#6fc4d0', mid: '#3483a8', deep: '#174472', line: '#ffffff', foam: '#ffffff' },
  };
  const TW = 1024, TH = 480, seas = {}; KEPT.push(() => { for (const k in seas) delete seas[k]; });
  A.sea = name => {
    if (seas[name]) return seas[name]; const q = A.PAL[name], out = seas[name] = {}, R = Brush.rng(name.length * 7 + 3);
    const make = (front) => {
      const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const c = cv.getContext('2d'), al = front ? [0.2, 0.46, 0.72, 0.9, 0.97] : [1, 1, 1, 1, 1], g = c.createLinearGradient(0, 0, 0, TH);
      [[0, q.glow, 0], [0.05, q.top, 1], [0.22, q.mid, 2], [0.6, q.deep, 3], [1, tMix(q.deep, '#050a1c', 0.4), 4]].forEach(([k, col, i]) => g.addColorStop(k, rgba(col, al[i]))); c.fillStyle = g; c.fillRect(0, 0, TW, TH);
      // long strokes that lie along the wave
      for (let i = 0; i < (front ? 210 : 280); i++) { const u = R() ** 1.7, y = 8 + u * (TH - 60), x = R(0, TW), l = R(60, 260) * (0.5 + u * 0.6), w = R(1.5, 7) * (1 + u), lit = R() < 0.55 - u * 0.3; Brush.wrap(TW, x, l, X => { c.strokeStyle = rgba(lit ? (u < 0.12 ? q.line : q.top) : tMix(q.deep, '#050a1c', 0.3), (lit ? R(0.1, 0.32) : R(0.1, 0.26)) * (1 - u * 0.6)); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(X - l / 2, y + 3); c.bezierCurveTo(X - l * 0.2, y - 5, X + l * 0.2, y + 7, X + l / 2, y); c.stroke(); }); }
      // rays of light slanting down
      if (!front) for (let i = 0; i < 9; i++) { const x = R(0, TW), w = R(18, 60), l = R(160, 380); Brush.wrap(TW, x, 160, X => { const r = c.createLinearGradient(0, 0, 0, l); r.addColorStop(0, rgba(q.glow, 0.3)); r.addColorStop(1, rgba(q.glow, 0)); c.fillStyle = r; c.beginPath(); c.moveTo(X, 0); c.lineTo(X + w, 0); c.lineTo(X + w - l * 0.36, l); c.lineTo(X - w * 0.5 - l * 0.36, l); c.fill(); }); }
      // foam, marbled: rings that touch each other, thick at the top and thin lower down
      if (front) { for (let i = 0; i < 230; i++) { const u = R() ** 2.2, y = 4 + u * 92, x = R(0, TW), r = R(5, 20) * (1 - u * 0.4); Brush.wrap(TW, x, r * 2, X => { c.strokeStyle = rgba(q.foam, (0.5 - u * 0.42) * R(0.5, 1)); c.lineWidth = R(1.2, 3.6) * (1 - u * 0.5); c.beginPath(); c.ellipse(X, y, r * 1.9, r * 0.5, R(-0.2, 0.2), 0, TAU); c.stroke(); }); }
        for (let i = 0; i < 46; i++) { const x = R(0, TW), y = R(120, 420), r = R(1.5, 5); c.strokeStyle = rgba(q.line, 0.2); c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); } }
      return cv;
    };
    out.back = make(false); out.front = make(true); return out;
  };
  // the picture bent along h(x), column by column. Every column sits on whole pixels of the screen, so none of them show
  A.water = (name, side, h, o = {}) => {
    const tex = A.sea(name)[side], m = ctx.getTransform(), k = m.a, step = Math.max(8, Math.round(14 * k)), V = Cam.view(), w = canvas.width, dy = o.dy || 0, sc = o.sc || 1, off = (o.t || 0) * (o.v || 0), x0 = o.x0 === undefined ? -1e9 : o.x0, x1 = o.x1 === undefined ? 1e9 : o.x1;
    const cut = o.cut ? Math.min(TH, o.cut / sc) : TH; ctx.save(); if (o.a !== undefined) ctx.globalAlpha = o.a;
    for (let X = 0; X < w; X += step) {
      const a = (X - m.e) / k, b = (X + step - m.e) / k; if (b < x0 || a > x1) continue; const ya = h(a) + dy, yb = h(b) + dy, sx = ((((a + off) / sc) % TW) + TW) % TW, sw = Math.min(step / k / sc, TW - sx);
      ctx.setTransform(1, (yb - ya) * k / step, 0, 1, X, ya * k + m.f); ctx.drawImage(tex, sx, 0, sw, cut, 0, 0, step, cut * sc * k);
      if (o.cut) continue; if (ya + TH * sc < V.y + V.h) { ctx.fillStyle = tMix(A.PAL[name].deep, '#050a1c', 0.4); ctx.fillRect(0, TH * sc * k - 1, step, Math.max(0, (V.y + V.h - ya - TH * sc) * k + 60)); }
    }
    ctx.restore();
  };
  // a far band of waves on the screen: y0 its line, amp and len of its waves, par how fast it goes by
  A.swell = (name, y0, amp, len, par, t, a = 1, sc = 0.6) => { const cx = (G.camX || 0) * par, f = x => { const u = x + cx; return y0 - amp * (Math.sin(u / len * TAU + t * 0.5) + 0.45 * Math.sin(u / len * 2.7 * TAU - t * 0.8 + y0)); }; A.water(name, 'back', f, { sc, t: 1, v: cx, a }); const q = A.PAL[name]; ctx.strokeStyle = rgba(q.foam, 0.4 * a); ctx.lineWidth = 1.6; ctx.beginPath(); for (let x = -10; x <= W + 10; x += 12) ctx.lineTo(x, f(x)); ctx.stroke(); };
  A.foam = (name, h, o = {}) => {
    const V = Cam.view(), t = o.t || 0, q = A.PAL[name], x0 = o.x0 === undefined ? Math.floor(V.x / 14) * 14 - 14 : o.x0, x1 = o.x1 === undefined ? V.x + V.w + 14 : o.x1, dy = o.dy || 0;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = rgba(q.foam, 0.92); ctx.lineWidth = 3.4; ctx.beginPath(); for (let x = x0; x <= x1; x += 14) ctx.lineTo(x, h(x) + dy); ctx.stroke();
    ctx.strokeStyle = rgba(q.glow, 0.34); ctx.lineWidth = 15; ctx.beginPath(); for (let x = x0; x <= x1; x += 14) ctx.lineTo(x, h(x) + dy + 9); ctx.stroke();
    // caps on the crests, spray blown off them
    for (let x = Math.floor(V.x / 40) * 40 - 80; x < x1 + 80; x += 40) { const a = h(x - 40), b = h(x), d = h(x + 40); if (b <= a && b < d) { const r = clamp((h(x + 260) + h(x - 260) - 2 * b) / 260, 0, 1.4); if (r > 0.2) { A.put('cap', x + 20, b + dy + 2, { s: 0.55 + r * 0.6, a: clamp(r * 1.2, 0, 1) }); for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i * 0.137 + (x % 7) * 0.1) % 1; ctx.fillStyle = rgba(q.foam, 0.8 * (1 - u) * Math.min(1, r)); circle(x + 26 - u * 120 * (0.6 + r), b + dy - 8 - Math.sin(u * 2.6) * (16 + i * 4) * r, 3.2 * (1 - u * 0.6)); ctx.fill(); } } } }
  };
  add('cap', [-130, -34, 130, 44], (c) => { const R = Brush.rng(4); for (let i = 0; i < 90; i++) { const u = R() * 2 - 1, y = 2 + Math.abs(u) * 26 + R(-6, 12), r = R(5, 15) * (1 - Math.abs(u) * 0.62); c.fillStyle = `rgba(255,255,255,${R(0.16, 0.55)})`; c.beginPath(); c.ellipse(u * 112 - 6, y, r * 1.5, r * 0.8, u * 0.3, 0, TAU); c.fill(); } for (let i = 0; i < 16; i++) { const u = R() * 1.5 - 0.75; c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(u * 100, -4 + Math.abs(u) * 22 - R(0, 12), R(1.5, 4.5), 0, TAU); c.fill(); } });
  // the shadow of something big down there
  A.deepShade = (x, y, w, h, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(w, h); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(4,14,30,${a})`); g.addColorStop(0.6, `rgba(4,14,30,${a * 0.6})`); g.addColorStop(1, 'rgba(4,14,30,0)'); ctx.fillStyle = g; circle(0, 0, 1); ctx.fill(); ctx.restore(); };

  /* ---------- the longship: 0 = the middle of the waterline, the bow to the right ---------- */
  const OAK = ['#d99a58', '#a9683a', '#74401f', '#3c1f10'];
  A.rail = x => -44 - 28 * (x / 172) ** 2; A.deck = x => A.rail(x) - 13;
  // a plank to run on along the rail, and the helmsman's step at the stern
  add('gangway', [-170, -100, 160, -20], (c, G2) => {
    const y = A.deck, line = (x0, x1, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 6) c.lineTo(x, y(x) + d); c.stroke(); };
    G2.P(c, [-156, y(-156) + 6, -114, y(-114) + 6, -116, y(-114) + 22, -154, y(-154) + 22], G2.lg(c, 0, -84, 0, -50, '#8a5228', '#5a3016'), '#2c160a', 2);
    for (const [a, b] of [[-114, 146], [-158, -112]]) { line(a, b, 3.4, '#2c160a', 9.4); line(a + 1, b - 1, 3.2, '#a86a38', 6.4); line(a + 2, b - 2, 1.4, '#e8b478', 2); }
    for (let x = -96; x < 146; x += 24) { c.strokeStyle = 'rgba(44,22,10,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y(x) + 0.6); c.lineTo(x + 1, y(x) + 6); c.stroke(); }
  });
  add('ship-back', [-190, -96, 190, 10], (c, G2) => {
    const r = A.rail; c.beginPath(); c.moveTo(-170, r(-170) - 9); for (let x = -170; x <= 170; x += 10) c.lineTo(x, r(x) - 11); for (let x = 170; x >= -170; x -= 10) c.lineTo(x, r(x) + 14); c.closePath(); c.fillStyle = G2.lg(c, 0, -80, 0, -20, '#6a3c20', '#4a2814', '#2c160a'); c.fill();
    c.strokeStyle = '#2c160a'; c.lineWidth = 2; for (const d of [-11, -3]) { c.beginPath(); for (let x = -170; x <= 170; x += 10) c.lineTo(x, r(x) + d); c.stroke(); } c.strokeStyle = '#a87044'; c.lineWidth = 3.4; c.beginPath(); for (let x = -170; x <= 170; x += 10) c.lineTo(x, r(x) - 11); c.stroke();
    // the deck: boards, chests to sit on, coils of rope, a barrel of herring
    c.fillStyle = '#8f5c34'; c.beginPath(); for (let x = -160; x <= 160; x += 10) c.lineTo(x, r(x) + 4); for (let x = 160; x >= -160; x -= 10) c.lineTo(x, r(x) + 14); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,18,6,0.5)'; c.lineWidth = 1.2; for (let x = -150; x < 156; x += 17) { c.beginPath(); c.moveTo(x, r(x) + 4); c.lineTo(x - 3, r(x) + 14); c.stroke(); }
    for (const x of [-84, -46, 38, 76]) { G2.B(c, x - 12, r(x) - 6, 24, 14, '#7a4a28', '#2c160a', 2, 1.5); G2.L(c, [x - 12, r(x) - 1, x + 12, r(x) - 1], '#c89a4a', 1.8); }
  });
  add('ship-hull', [-240, -214, 262, 46], (c, G2) => {
    const r = A.rail, { L, E, lg } = G2, keel = x => 32 - 36 * Math.abs(x / 150) ** 3.2;
    // the tail at the stern, curled in; the neck of the dragon at the bow
    const post = (q, w0, w1, fill) => { const n = 26, up = [], dn = []; for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = q(u), [a, b] = q(Math.min(1, u + 0.02)), [e, f] = q(Math.max(0, u - 0.02)), l = Math.hypot(a - e, b - f) || 1, w = w0 + (w1 - w0) * u; up.push([x - (b - f) / l * w, y + (a - e) / l * w]); dn.push([x + (b - f) / l * w, y - (a - e) / l * w]); } c.beginPath(); up.forEach(p => c.lineTo(p[0], p[1])); dn.reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = OAK[3]; c.lineWidth = 2.6; c.stroke(); };
    const bez = (p0, p1, p2, p3) => u => { const v = 1 - u; return [0, 1].map(i => v * v * v * p0[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * p3[i]); }, neck = bez([148, -30], [206, -62], [176, -128], [196, -160]), tail = u => { const a = 0.6 + u * 5.2, q = 34 * (1 - u * 0.72); return u < 0.4 ? bez([-148, -30], [-206, -56], [-206, -96], [-206, -132])(u / 0.4) : [-206 + 26 - Math.cos((u - 0.4) / 0.6 * 4.6) * 26 * (1 - (u - 0.4) * 0.7), -132 - Math.sin((u - 0.4) / 0.6 * 4.6) * 28 * (1 - (u - 0.4) * 0.6)]; };
    post(tail, 14, 4, lg(c, -230, 0, -150, 0, OAK[2], OAK[1], OAK[0])); post(neck, 15, 12, lg(c, 150, 0, 214, 0, OAK[2], OAK[1], OAK[0]));
    for (let i = 1; i < 9; i++) { const u = i / 10, [x, y] = neck(u); L(c, [x + 8, y - 3, x - 9, y + 5], '#e8b85a', 2); const [a, b] = tail(u * 0.9); L(c, [a - 7, b - 3, a + 7, b + 4], '#e8b85a', 2); }
    for (let i = 0; i < 6; i++) { const [x, y] = neck(0.3 + i * 0.13); G2.P(c, [x - 9, y - 7, x - 25, y - 12, x - 11, y + 5], i & 1 ? '#c8372c' : '#e8583c', OAK[3], 1.5); }
    // the dragon
    c.save(); c.translate(198, -166); c.rotate(-0.06);
    G2.pt(c, 'M-22 14 Q-26 -14 -8 -26 Q10 -34 26 -22 L50 -16 Q60 -12 56 -2 L34 2 L10 4 Q0 18 -8 24Z', lg(c, 0, -32, 0, 22, OAK[0], OAK[1], OAK[2]), OAK[3], 2.6);
    G2.pt(c, 'M4 6 L48 10 Q52 16 44 20 L12 22 Q-2 20 -8 14Z', lg(c, 0, 4, 0, 24, OAK[1], OAK[2]), OAK[3], 2.4); G2.pt(c, 'M36 8 Q60 4 66 14 Q58 12 54 18 Q48 12 36 12Z', '#d8302a', '#6a140e', 1.4);
    for (let i = 0; i < 6; i++) G2.P(c, [16 + i * 7, 3 - i * 0.4, 22 + i * 7, 2.6 - i * 0.4, 19 + i * 7, 10], '#fff6de', '#5a3a1a', 0.8); E(c, 14, -14, 6.4, 5.6, '#ffd447', '#3c1f10', 2); E(c, 16, -14, 2.4, 3.4, '#1c1008'); G2.pt(c, 'M4 -21 L26 -19', null, '#3c1f10', 3); E(c, 49, -10, 2.4, 1.8, '#3c1f10');
    G2.pt(c, 'M-10 -25 Q-22 -48 -42 -48 Q-30 -38 -24 -16Z', '#e8b85a', OAK[3], 2); G2.pt(c, 'M-18 -12 Q-40 -26 -52 -16 Q-38 -10 -26 4Z', '#c8372c', OAK[3], 1.8); c.restore();
    // the hull: five strakes over each other, a red band, gold knots
    const hull = new Path2D(); hull.moveTo(-172, r(-172)); for (let x = -172; x <= 172; x += 8) hull.lineTo(x, r(x)); for (let x = 172; x >= -172; x -= 8) hull.lineTo(x, Math.max(keel(x), r(x) + 3)); hull.closePath(); c.fillStyle = lg(c, 0, -72, 0, 34, OAK[0], OAK[1], OAK[2], '#4a2612'); c.fill(hull); c.save(); c.clip(hull);
    for (let k = 1; k < 6; k++) { const f = x => r(x) + (keel(x) - r(x)) * k / 6; c.strokeStyle = 'rgba(40,16,4,0.62)'; c.lineWidth = 2.4; c.beginPath(); for (let x = -172; x <= 172; x += 8) c.lineTo(x, f(x)); c.stroke(); c.strokeStyle = 'rgba(255,214,150,0.32)'; c.lineWidth = 1.6; c.beginPath(); for (let x = -172; x <= 172; x += 8) c.lineTo(x, f(x) + 2.4); c.stroke(); c.fillStyle = 'rgba(30,12,4,0.55)'; for (let x = -160 + k * 5; x < 165; x += 21) { c.beginPath(); c.arc(x, f(x) - 3.4, 1.3, 0, TAU); c.fill(); } }
    { const f = (x, d) => r(x) + (keel(x) - r(x)) * d; c.fillStyle = 'rgba(178,40,32,0.88)'; c.beginPath(); for (let x = -172; x <= 172; x += 8) c.lineTo(x, f(x, 0.52)); for (let x = 172; x >= -172; x -= 8) c.lineTo(x, f(x, 0.68)); c.fill(); c.strokeStyle = '#f0c25a'; c.lineWidth = 2; for (const s of [0, Math.PI]) { c.beginPath(); for (let x = -172; x <= 172; x += 3) c.lineTo(x, f(x, 0.6) + Math.sin(x * 0.19 + s) * 4.2); c.stroke(); } }
    const R = Brush.rng(9); for (let i = 0; i < 60; i++) { const x = R(-160, 160), y = R(-60, 26); c.strokeStyle = `rgba(${R() < 0.5 ? '40,16,4' : '255,220,170'},${R(0.08, 0.2)})`; c.lineWidth = R(0.8, 2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + R(-3, 3), x + R(20, 44), y + R(-2, 2)); c.stroke(); } c.restore();
    c.strokeStyle = OAK[3]; c.lineWidth = 2.6; c.stroke(hull); c.strokeStyle = '#f2c07a'; c.lineWidth = 5; c.beginPath(); for (let x = -170; x <= 170; x += 10) c.lineTo(x, r(x)); c.stroke(); c.strokeStyle = OAK[3]; c.lineWidth = 1.4; c.beginPath(); for (let x = -170; x <= 170; x += 10) c.lineTo(x, r(x) + 3.4); c.stroke();
  });
  // eight shields, no two alike
  const SH = [['#d8402c', '#fff0d0', 0], ['#2f8f7a', '#ffd86a', 1], ['#f0b23a', '#7a2a1c', 2], ['#f4ead2', '#c8372c', 3], ['#5a4a9a', '#ffd86a', 4], ['#c8372c', '#26343c', 1], ['#3f8f4a', '#fff0d0', 0], ['#e8793a', '#3a2418', 3]];
  SH.forEach(([a, b, k], i) => add('shield' + i, [-24, -24, 24, 24], (c, G2) => {
    const { E, L, P: poly } = G2; E(c, 1.5, 2.5, 21, 21, 'rgba(20,8,2,0.4)'); E(c, 0, 0, 20.5, 20.5, '#8a8f98', '#2c2a30', 1.8); c.save(); c.beginPath(); c.arc(0, 0, 17.6, 0, TAU); c.clip(); c.fillStyle = a; c.fillRect(-20, -20, 40, 40); c.fillStyle = b;
    if (k === 0) for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 20, j * TAU / 4, j * TAU / 4 + TAU / 8); c.fill(); } if (k === 1) { c.fillRect(-4, -20, 8, 40); c.fillRect(-20, -4, 40, 8); } if (k === 2) { c.lineWidth = 5; c.strokeStyle = b; c.beginPath(); for (let u = 0; u < 9; u += 0.3) c.lineTo(Math.cos(u) * u * 2, Math.sin(u) * u * 2); c.stroke(); } if (k === 3) { c.beginPath(); c.arc(0, 0, 20, -1.57, 1.57); c.fill(); } if (k === 4) for (let j = 0; j < 5; j++) poly(c, [0, -6, 4, -18, -4, -18].map((v, n, Q) => n & 1 ? Math.sin(j * 1.257) * Q[n - 1] + Math.cos(j * 1.257) * v : Math.cos(j * 1.257) * v - Math.sin(j * 1.257) * Q[n + 1]), b);
    c.strokeStyle = 'rgba(20,8,2,0.28)'; c.lineWidth = 1; for (let x = -12; x < 16; x += 6) { c.beginPath(); c.moveTo(x, -20); c.lineTo(x, 20); c.stroke(); } const g = c.createRadialGradient(-6, -8, 2, 0, 0, 20); g.addColorStop(0, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(20,8,2,0.3)'); c.fillStyle = g; c.fillRect(-20, -20, 40, 40); c.restore(); E(c, 0, 0, 6.4, 6.4, '#d8dce4', '#2c2a30', 1.5); E(c, -1.6, -2, 2.2, 2.2, '#ffffff'); for (let j = 0; j < 8; j++) E(c, Math.cos(j * 0.785) * 19, Math.sin(j * 0.785) * 19, 1.3, 1.3, '#2c2a30'); void L;
  }));
  // sails: stripes and a beast on them
  const sail = (key, a, b, mark) => add('sail-' + key, [-112, -12, 124, 176], (c, G2) => {
    const s = new Path2D('M-98 0 L98 0 Q116 74 92 158 Q0 134 -90 162 Q-74 78 -98 0Z'); c.save(); c.clip(s); c.fillStyle = b; c.fillRect(-120, -10, 260, 200); c.fillStyle = a; for (let i = 0; i < 4; i++) { const x = -98 + i * 56; c.beginPath(); c.moveTo(x, -4); c.lineTo(x + 28, -4); c.quadraticCurveTo(x + 48, 80, x + 26, 180); c.lineTo(x - 2, 180); c.quadraticCurveTo(x + 22, 80, x, -4); c.fill(); }
    if (mark) mark(c, G2); const g = c.createLinearGradient(-100, 0, 110, 0); g.addColorStop(0, 'rgba(40,14,20,0.44)'); g.addColorStop(0.45, 'rgba(255,246,220,0.16)'); g.addColorStop(0.75, 'rgba(255,246,220,0.3)'); g.addColorStop(1, 'rgba(60,20,24,0.2)'); c.fillStyle = g; c.fillRect(-120, -10, 260, 200); const g2 = c.createLinearGradient(0, 0, 0, 170); g2.addColorStop(0, 'rgba(40,14,20,0.3)'); g2.addColorStop(0.2, 'rgba(40,14,20,0)'); g2.addColorStop(0.8, 'rgba(40,14,20,0)'); g2.addColorStop(1, 'rgba(40,14,20,0.34)'); c.fillStyle = g2; c.fillRect(-120, -10, 260, 200);
    c.strokeStyle = 'rgba(60,24,20,0.3)'; c.lineWidth = 1.4; for (const y of [48, 100]) { c.beginPath(); c.moveTo(-90, y); c.quadraticCurveTo(10, y - 14, 112, y); c.stroke(); } c.restore(); c.strokeStyle = '#4a1c18'; c.lineWidth = 2.6; c.stroke(s); c.strokeStyle = '#c8a878'; c.lineWidth = 2; for (let x = -90; x < 98; x += 15) { c.beginPath(); c.moveTo(x, -5); c.lineTo(x + 2, 5); c.stroke(); }
  });
  const sun = col => (c, G2) => { c.save(); c.translate(8, 76); G2.E(c, 0, 0, 34, 34, '#fff2d8', '#4a1c18', 2.2); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); for (let u = 0; u < 11; u += 0.2) c.lineTo(Math.cos(u) * (3 + u * 2.1), Math.sin(u) * (3 + u * 2.1)); c.stroke(); G2.P(c, [22, -10, 40, 2, 20, 9], col, '#4a1c18', 1.6); G2.E(c, 25, -3, 2, 2, '#fff2d8'); c.restore(); };
  sail('red', '#c8372c', '#fbeccb', sun('#c8372c')); sail('pip', '#f0663a', '#fff0d2', sun('#d8402c')); sail('bo', '#3f7fd8', '#eef4ff', sun('#2a5ab0')); sail('gold', '#f0a828', '#fff4d4', sun('#c87a10'));
  // the men and women at the oars: only their heads and shoulders show
  const CREW = [['#c8622a', 0, '#5a7a4a'], ['#e8b85a', 1, '#8a3a3a'], ['#7a4a2a', 2, '#3a5a7a'], ['#d8d4cc', 3, '#6a4a7a'], ['#a8442a', 4, '#7a6a3a']];
  CREW.forEach(([hair, k, tunic], i) => ['row', 'fear', 'joy'].forEach(m => add('crew' + i + m, [-26, -46, 26, 16], (c, G2) => {
    const { E, L, pt, P: poly } = G2, e = '#2c1410', skin = '#f2bd92', dk = Brush.dark(hair, 0.4); pt(c, 'M-19 16 Q-20 -4 -8 -7 L9 -7 Q20 -4 19 16Z', tunic, e, 2); E(c, 0, -17, 13, 13.5, skin, e, 2);
    // beard, plaits, moustache
    if (k !== 1) { pt(c, k === 3 ? 'M-13 -17 Q-14 14 0 15 Q14 14 13 -17 Q8 -8 0 -9 Q-8 -8 -13 -17Z' : k === 2 ? 'M-13 -18 Q-15 -2 -6 1 L-3 10 L0 2 L3 10 L6 1 Q15 -2 13 -18 Q7 -9 0 -10 Q-7 -9 -13 -18Z' : 'M-13 -18 Q-16 2 0 5 Q16 2 13 -18 Q7 -9 0 -10 Q-7 -9 -13 -18Z', hair, dk, 1.6); L(c, [-6, -4, -4, 2], dk, 1.2); L(c, [5, -4, 4, 2], dk, 1.2); }
    else for (const s of [-1, 1]) { pt(c, `M${s * 12} -20 Q${s * 19} -6 ${s * 15} 9 L${s * 11} 10 Q${s * 13} -4 ${s * 9} -14Z`, hair, dk, 1.6); L(c, [s * 13, 5, s * 16, 5], '#d8402c', 2.4); }
    if (m === 'fear') { E(c, 0, -8, 4.6, 5.6, '#4a1414', e, 1.4); for (const s of [-1, 1]) { E(c, s * 5.4, -19, 4.4, 5, '#fff', e, 1.3); E(c, s * 5.4 - 1.4, -19, 1.6, 1.9, '#1c1008'); } } else if (m === 'joy') { pt(c, 'M-7 -11 Q0 1 7 -11Z', '#7a1c1c', e, 1.4); for (const s of [-1, 1]) pt(c, `M${s * 5 - 3.4} -18 Q${s * 5} -23 ${s * 5 + 3.4} -18`, null, e, 2.2); } else { L(c, [-4, -8, 4, -8], e, 2); for (const s of [-1, 1]) { E(c, s * 5.2, -18.6, 2, 2.6, '#1c1008'); L(c, [s * 9, -24.6, s * 2.4, -22.4], dk, 2.6); } }
    E(c, 0, -14, 3.4, 2.8, '#e8966a', e, 1.1);
    // what is on their heads
    if (k === 0 || k === 3) { pt(c, 'M-14 -22 Q-13 -37 0 -38 Q13 -37 14 -22 Q0 -27 -14 -22Z', '#aab2bc', e, 1.8); L(c, [0, -37, 0, -25], '#6a727c', 2.4); for (const s of [-1, 1]) pt(c, `M${s * 12} -30 Q${s * 24} -32 ${s * 22} -44 Q${s * 16} -38 ${s * 10} -35Z`, '#fff0d0', e, 1.6); } if (k === 1) { pt(c, 'M-14 -21 Q-13 -36 0 -37 Q13 -36 14 -21 Q0 -26 -14 -21Z', '#d8a83a', e, 1.8); E(c, 0, -30, 3, 3, '#d8302a', e, 1); } if (k === 2) { pt(c, 'M-15 -21 Q-16 -39 0 -40 Q16 -39 15 -21 Q0 -28 -15 -21Z', '#7a6a5a', e, 1.8); for (let x = -12; x < 14; x += 5) L(c, [x, -25, x + 1, -30], '#b0a08c', 2.2); } if (k === 4) { pt(c, 'M-12 -26 Q-6 -42 1 -34 Q8 -44 13 -25 Q0 -31 -12 -26Z', hair, dk, 1.6); L(c, [-13, -25, 13, -25], '#3a5a7a', 3.4); }
  }, 1.6)));
  // the lookout: a puffin with a helmet
  for (const m of ['', '!']) add('puffin' + m, [-18, -32, 20, 6], (c, G2) => { const { E, pt, L } = G2, e = '#16141c'; L(c, [-3, 0, -3, -6], '#f0803a', 2.4); L(c, [3, 0, 3, -6], '#f0803a', 2.4); E(c, 0, -12, 9.5, 11, '#26242e', e, 1.6); E(c, 3, -10, 6.4, 8.6, '#ffffff'); E(c, 2, -21, 7.6, 7, '#26242e', e, 1.6); E(c, 4.4, -20.6, 5, 5, '#ffffff'); pt(c, m ? 'M8 -25 L18 -26 L10 -20 L17 -15 L8 -16Z' : 'M8 -24 Q17 -23 16 -17 L8 -17Z', '#f0663a', e, 1.4); L(c, [11, -23.6, 11, -17.4], '#ffd447', 1.8); E(c, 4.6, -21.6, m ? 2.2 : 1.5, m ? 2.4 : 1.7, '#16141c'); pt(c, 'M-6 -24 Q-4 -31 3 -31 Q9 -30 10 -24 Q2 -27 -6 -24Z', '#aab2bc', e, 1.4); pt(c, 'M-4 -28 Q-12 -28 -11 -35', null, '#fff0d0', 3); pt(c, m ? 'M-8 -14 Q-20 -22 -16 -8' : 'M-7 -15 Q-12 -8 -7 -4', m ? '#26242e' : null, m ? e : '#4a4656', 1.8); }, 1.6);

  // where the oars go in: a stroke of the oar for phase u (0..1), the blade back and forth, in and out
  const oar = (x, u, up) => { const y = A.rail(x) + 13, a = up ? -0.16 : 0.92 + Math.cos(u * TAU) * 0.42, lift = up ? 0 : Math.max(0, Math.sin(u * TAU)) * 0.34, L0 = 70, dx = up ? -Math.cos(0.12) * 62 : -Math.cos(a) * L0 * 0.9 + 8, dy = up ? -10 : Math.sin(a) * L0 * (1 - lift * 0.5) - lift * 26; ctx.strokeStyle = '#3c1f10'; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke(); ctx.strokeStyle = '#d8a464'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(Math.atan2(dy, dx)); ctx.fillStyle = '#e8b878'; ctx.strokeStyle = '#3c1f10'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(8, 0, 13, 5, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); };
  A.OARS = [-104, -66, -28, 30, 68, 106];
  A.ship = (x, y, o = {}) => {
    const t = o.t || 0, f = o.sail === undefined ? 1 : o.sail, both = !o.back && !o.front, wind = Math.sin(t * 2.1) * 0.5 + Math.sin(t * 5.3) * 0.25; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s) ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    if (o.back || both) {
      A.put('ship-back', 0, 0);
      // ropes, the mast, the sail on its yard
      ctx.strokeStyle = 'rgba(58,34,20,0.85)'; ctx.lineWidth = 1.8; ctx.beginPath(); for (const X of [-166, 164]) { ctx.moveTo(0, -262); ctx.lineTo(X, A.rail(X)); } for (const X of [-60, 60]) { ctx.moveTo(0, -250); ctx.lineTo(X, A.rail(X) - 8); } ctx.stroke();
      ctx.fillStyle = '#4a2612'; ctx.fillRect(-6.5, -268, 13, 226); ctx.fillStyle = '#a8703e'; ctx.fillRect(-4.5, -268, 9, 226); ctx.fillStyle = '#e0a868'; ctx.fillRect(1.6, -268, 2, 226);
      const yy = -246 + (1 - f) * 34; ctx.save(); ctx.translate(0, yy); if (o.glass) ctx.globalAlpha *= 1 - o.glass; ctx.transform(1, 0, (0.05 + wind * 0.03) * f + (o.skew || 0), 1, 0, 0); A.put('sail-' + (o.cloth || 'red'), 0, 3, { sy: Math.max(0.17, f) * (1 + wind * 0.02) }); if (o.torn) { ctx.fillStyle = 'rgba(20,24,50,0.8)'; ctx.beginPath(); ctx.moveTo(-30, 60); ctx.lineTo(-8, 74); ctx.lineTo(-16, 90); ctx.lineTo(6, 118); ctx.lineTo(-20, 96); ctx.lineTo(-14, 80); ctx.closePath(); ctx.fill(); } ctx.restore();
      ctx.save(); ctx.translate(0, yy); ctx.fillStyle = '#3c1f10'; rr(-106, -8, 212, 10, 5); ctx.fill(); ctx.fillStyle = '#c08a50'; rr(-104, -6.4, 208, 5, 2.5); ctx.fill(); ctx.restore(); ctx.strokeStyle = 'rgba(58,34,20,0.85)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(92, yy + 158 * f); ctx.lineTo(124, A.rail(124)); ctx.moveTo(-90, yy + 160 * f); ctx.lineTo(-128, A.rail(-128)); ctx.stroke();
      A.put('puffin' + (o.mood === 'fear' ? '!' : ''), 0, -268, { flip: o.look < 0, rot: wind * 0.1 }); if (o.pennant !== false) { ctx.fillStyle = o.flag || '#ffd447'; ctx.strokeStyle = '#4a2612'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(4, -262); for (let i = 0; i <= 8; i++) ctx.lineTo(4 + i * 7, -262 + Math.sin(i * 0.8 - t * 11) * i * 0.6 - 4 + i * 0.3); for (let i = 8; i >= 0; i--) ctx.lineTo(4 + i * 7, -262 + Math.sin(i * 0.8 - t * 11) * i * 0.6 + 6 - i * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      if (o.crew !== false) [-96, -60, -25, 34, 72].forEach((X, i) => { if (i < (o.skip || 0)) return; const u = o.row === null || o.row === undefined ? 0 : Math.sin((o.row + i * 0.012) * TAU), j = o.mood === 'joy' ? -Math.abs(Math.sin(t * 7 + i)) * 7 : o.mood === 'fear' ? Math.sin(t * 34 + i * 2) * 1.4 : 0; A.put('crew' + i + (o.mood || 'row'), X + u * 6, A.rail(X) - 1 + j, { rot: u * 0.12, flip: (o.look || 1) < 0 }); });
    }
    if (o.front || both) {
      A.put('ship-hull', 0, 0); if (o.crew !== false) A.put('gangway', 0, 0); for (let i = 0; i < 8; i++) if (!o.shields || o.shields[i]) { const X = -126 + i * 36; A.put('shield' + i, X, A.rail(X) + 10, { rot: Math.sin(t * 3 + i) * 0.05 }); }
      ctx.lineCap = 'round'; const none = o.row === null || o.row === undefined; if (o.oars !== false) A.OARS.forEach((X, i) => oar(X, (o.row || 0) + i * 0.012, none));
    }
    ctx.restore();
  };

  /* ---------- the serpent ---------- */
  const SK = { back: '#0f3f4c', side: '#1f8278', lite: '#4fd0a8', belly: '#f4dc9c', bellyD: '#b8864a', fin: '#ff7a58', finD: '#a8283c', edge: '#0a2430' };
  // one slice of it, 44 long and 150 thick, its back up
  add('seg', [-26, -80, 26, 80], (c, G2) => {
    const { lg } = G2; c.save(); c.beginPath(); c.rect(-24, -75, 48, 150); c.clip(); c.fillStyle = lg(c, 0, -75, 0, 34, SK.edge, SK.back, SK.side, SK.lite, SK.side); c.fillRect(-24, -75, 48, 112); c.fillStyle = lg(c, 0, 26, 0, 75, '#fff0c0', SK.belly, SK.bellyD, '#6a4a3a'); c.fillRect(-24, 32, 48, 44);
    for (let j = 0; j < 7; j++) { const y = -64 + j * 14.5, off = j & 1 ? 8 : 0, k = Math.cos((y + 10) / 80); for (let x = -40 + off; x < 40; x += 16) { c.fillStyle = j < 2 ? 'rgba(6,24,36,0.35)' : 'rgba(180,255,220,0.16)'; c.beginPath(); c.ellipse(x, y, 8, 9 * k, 0, 0, Math.PI); c.fill(); c.strokeStyle = 'rgba(6,30,40,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 8, 9 * k, 0, 0, Math.PI); c.stroke(); } }
    c.strokeStyle = 'rgba(110,60,30,0.6)'; c.lineWidth = 2; for (const x of [-18, -2, 14]) { c.beginPath(); c.moveTo(x, 33); c.quadraticCurveTo(x + 6, 54, x, 76); c.stroke(); } c.strokeStyle = 'rgba(10,40,48,0.7)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-24, 33); c.lineTo(24, 33); c.stroke(); c.fillStyle = 'rgba(200,255,232,0.35)'; c.fillRect(-24, -34, 48, 4); c.restore(); c.strokeStyle = SK.edge; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, -75); c.lineTo(24, -75); c.moveTo(-24, 75); c.lineTo(24, 75); c.stroke();
  });
  add('fin', [-46, -74, 46, 16], (c, G2) => { G2.pt(c, 'M-34 10 Q-44 -34 -30 -66 Q-16 -48 -10 -56 Q0 -36 8 -44 Q16 -24 24 -28 Q32 -8 36 10Z', G2.lg(c, 0, -66, 0, 10, '#ffb27a', SK.fin, SK.finD), '#5a1428', 2.4); for (const [x, y] of [[-30, -62], [-10, -52], [8, -40], [24, -25]]) G2.L(c, [x * 0.6 - 4, 10, x, y], 'rgba(90,20,40,0.65)', 2.4); });
  add('glow', [-40, -40, 40, 40], (c, G2) => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 38); g.addColorStop(0, 'rgba(255,240,150,0.75)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(-40, -40, 80, 80); G2.P(c, [0, -20, 15, 0, 0, 20, -15, 0], G2.lg(c, 0, -20, 0, 20, '#fffbe0', '#ffd447', '#f0902a'), '#7a3a10', 2.4); G2.P(c, [0, -13, 8, 0, 0, 0, -8, 0], 'rgba(255,255,255,0.7)'); });
  add('fluke', [-24, -70, 116, 70], (c, G2) => { G2.pt(c, 'M-20 0 Q20 -14 44 -60 Q56 -24 108 -46 Q88 -12 104 0 Q88 12 108 46 Q56 24 44 60 Q20 14 -20 0Z', G2.lg(c, 0, -60, 0, 60, '#ffb27a', SK.fin, SK.finD), '#5a1428', 2.8); for (const [x, y] of [[44, -52], [96, -36], [94, 0], [96, 36], [44, 52]]) G2.L(c, [-6, 0, x, y], 'rgba(90,20,40,0.6)', 2.8); });
  // the same line cut into slices that overlap, counted from the head so that they swim along with it
  A.slices = (pts, R) => {
    let all = 0; for (let i = 1; i < pts.length; i++) all += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const out = [pts[pts.length - 1]]; let gone = 0, next = 0.5 * R(1);
    for (let i = pts.length - 1; i > 0; i--) { const [x, y] = pts[i], [a, b] = pts[i - 1], l = Math.hypot(a - x, b - y) || 0.001; while (next <= gone + l) { const u = (next - gone) / l; out.push([x + (a - x) * u, y + (b - y) * u]); next += Math.max(5, 0.5 * R(clamp(1 - next / all, 0, 1))); } gone += l; }
    return out.reverse();
  };
  A.body = (pts, r, o = {}) => {
    if (pts.length < 2) return; const R = typeof r === 'function' ? r : () => r, seg = A.sprite('seg'), ph = o.flow || 0; if (o.flow === undefined) pts = A.slices(pts, R); const n = pts.length; if (n < 2) return; ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a;
    const at = i => { const [x, y] = pts[i], [a, b] = pts[Math.min(n - 1, i + 1)], [e, f] = pts[Math.max(0, i - 1)]; return [x, y, Math.atan2(b - f, a - e), R(i / (n - 1)) / 75]; };
    if (o.fins !== false) for (let i = 0; i < n; i++) if (((o.flow === undefined ? n - 1 - i : i) + (ph | 0)) % 3 === 0) { const [x, y, a, k] = at(i); ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (o.under) ctx.scale(1, -1); ctx.scale(k, k); ctx.translate(0, -70); ctx.rotate(-0.12); A.put('fin', 0, 0, { s: 0.92 }); ctx.restore(); }
    for (let i = 0; i < n; i++) { const [x, y, a, k] = at(i); ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (o.under) ctx.scale(1, -1); ctx.scale(k, k); blitSprite(seg, 0, 0); ctx.restore(); } ctx.restore();
  };
  // a loop of it over the water: from x0 to x1, top H over the line y (points, the way it swims)
  A.loop = (x0, x1, y, H0, r, flow = 0) => { const n = Math.max(8, Math.round((Math.abs(x1 - x0) * 0.6 + H0 * 1.8) / (r * 0.44))), out = []; for (let i = -1; i <= n + 1; i++) { const u = (i + (flow % 1)) / n, a = Math.PI * clamp(u, -0.12, 1.12); out.push([(x0 + x1) / 2 - Math.cos(a) * (x1 - x0) / 2, y - Math.sin(a) * H0]); } return out; };

  add('jaw', [-60, -40, 176, 80], (c, G2) => {
    const { pt, lg, P: poly } = G2; for (const [x, y, l] of [[60, 40, 30], [84, 38, 24], [104, 32, 18]]) pt(c, `M${x} ${y} Q${x - 6} ${y + l * 0.7} ${x - 16} ${y + l} Q${x + 8} ${y + l * 0.8} ${x + 9} ${y}Z`, SK.fin, '#5a1428', 2);
    pt(c, 'M-44 -6 Q-10 -16 20 2 Q80 14 140 2 Q164 -2 166 8 Q164 26 130 34 Q70 48 20 40 Q-30 36 -50 20Z', lg(c, 0, -10, 0, 46, SK.side, SK.belly, SK.bellyD), SK.edge, 3.4); pt(c, 'M8 0 Q80 16 150 3 Q140 14 90 18 Q40 18 8 0Z', '#8a1c30', '#4a0c1c', 1.6);
    pt(c, 'M20 6 Q60 -10 100 4 Q124 8 142 -6 Q134 8 146 14 Q124 14 100 14 Q56 18 20 10Z', '#f0607a', '#7a1430', 2); for (const [x, y, h] of [[28, 7, 15], [48, 11, 20], [70, 13, 15], [92, 12, 21], [114, 10, 15], [134, 6, 23], [150, 4, 14]]) poly(c, [x - 6, y + 3, x + 6, y + 2, x + 2, y - h], lg(c, 0, y - h, 0, y, '#ffffff', '#f4e2b0'), '#5a4020', 1.6);
    c.strokeStyle = 'rgba(110,60,30,0.45)'; c.lineWidth = 2; for (let x = 0; x < 140; x += 17) { c.beginPath(); c.moveTo(x, 24); c.quadraticCurveTo(x + 5, 32, x + 1, 40); c.stroke(); }
  });
  add('skull', [-150, -186, 196, 60], (c, G2) => {
    const { pt, lg, E, L, P: poly } = G2, hi = 'rgba(190,255,226,0.5)';
    pt(c, 'M-40 -60 Q-92 -96 -138 -92 Q-112 -70 -128 -52 Q-102 -46 -112 -24 Q-84 -26 -86 -2 Q-60 -14 -34 14Z', lg(c, -130, -60, -30, -30, '#ffb27a', SK.fin, SK.finD), '#5a1428', 3); for (const [x, y] of [[-128, -88], [-118, -52], [-104, -26], [-82, -6]]) L(c, [-38, -30, x, y], 'rgba(90,20,40,0.6)', 2.6);
    for (const [k, col] of [[-14, '#c8a878'], [0, '#fff0cc']]) pt(c, `M${-20 + k} ${-92 - k * 0.2} Q${-62 + k} ${-112} ${-78 + k} ${-168} Q${-38 + k} ${-146} ${6 + k} ${-106}Z`, lg(c, -70, -160, 0, -90, '#ffffff', col, '#9a7040'), '#4a3014', 2.6);
    pt(c, 'M-62 38 Q-86 -10 -58 -60 Q-34 -104 14 -108 Q48 -108 66 -88 Q96 -76 124 -78 Q160 -82 180 -60 Q192 -42 178 -20 Q150 -10 122 -10 Q84 -8 52 -14 Q22 -14 6 8 Q-20 40 -62 38Z', lg(c, 0, -110, 0, 36, SK.back, SK.side, SK.lite, SK.side), SK.edge, 3.8);
    pt(c, 'M52 -14 Q90 -8 124 -10 Q152 -10 178 -20 Q172 -6 150 -2 Q100 6 52 0 Q28 0 8 12 Q22 -14 52 -14Z', '#8a1c30', '#4a0c1c', 2); for (const [x, y, h] of [[34, -8, 15], [54, -5, 21], [76, -4, 15], [98, -4, 23], [120, -4, 15], [142, -6, 26], [162, -10, 17]]) poly(c, [x - 7, y - 3, x + 7, y - 3, x + 1, y + h], lg(c, 0, y, 0, y + h, '#f4e2b0', '#ffffff'), '#5a4020', 1.6);
    pt(c, 'M-40 -34 Q-20 -84 24 -92 Q60 -88 84 -68', null, hi, 5); for (const [x, y, r] of [[-44, 6, 9], [-34, -14, 9], [-24, 14, 8], [-14, -6, 8], [-48, -16, 8], [100, -58, 7], [116, -50, 7], [130, -60, 7], [84, -48, 7]]) { c.strokeStyle = 'rgba(8,40,48,0.6)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0.2, 2.9); c.stroke(); }
    E(c, 160, -62, 8, 5, '#0a2430', null, 0, 0.5); pt(c, 'M150 -72 Q164 -82 174 -66', null, SK.lite, 4); for (let i = 0; i < 4; i++) poly(c, [66 + i * 20, -82 + i * 1.5, 76 + i * 20, -100 + i * 5, 84 + i * 20, -78 + i * 0.5], SK.fin, '#5a1428', 2);
    // the hollow the eye sits in
    E(c, 32, -62, 27, 24, SK.back, SK.edge, 2.6, -0.1);
  });
  A.head = (x, y, o = {}) => {
    const t = o.t || G.clock, op = clamp(o.open || 0, 0, 1), m = o.mood || 'mean', look = o.look || [1, 0]; ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); if (o.rot) ctx.rotate(o.rot); if (o.s) ctx.scale(o.s, o.s); if (o.a !== undefined) ctx.globalAlpha *= o.a;
    // the red inside, when it opens
    if (op > 0.08) { ctx.save(); ctx.rotate(op * 0.22); const g = ctx.createRadialGradient(20, 8, 6, 30, 6, 110); g.addColorStop(0, '#2a0614'); g.addColorStop(0.5, '#7a1430'); g.addColorStop(1, '#c83a50'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-24, -4); ctx.quadraticCurveTo(40, -30 - op * 20, 112, -14 - op * 30); ctx.quadraticCurveTo(80, 20, 104, 20 + op * 54); ctx.quadraticCurveTo(30, 40 + op * 24, -30, 24); ctx.closePath(); ctx.fill(); if (o.sore) { ctx.save(); ctx.translate(34, 2); ctx.fillStyle = `rgba(255,90,90,${0.5 + 0.4 * Math.sin(t * 9)})`; circle(0, 0, 17); ctx.fill(); A.put('anchor', 0, 4, { s: 0.42, rot: 2.6 }); ctx.restore(); } ctx.restore(); }
    ctx.save(); ctx.rotate(op * 0.62 + (o.chew ? Math.sin(t * 16) * 0.05 : 0)); A.put('jaw', 0, 6); ctx.restore(); ctx.save(); ctx.rotate(-op * 0.3); A.put('skull', 0, 0);
    // the eye: mean, hurt, dizzy, kind, amazed
    const wide = m === 'wow' || m === 'ow' ? 1.15 : m === 'sweet' ? 1.12 : 1; ctx.save(); ctx.translate(33, -62); ctx.rotate(-0.1); ctx.beginPath(); ctx.ellipse(0, 0, 21 * wide, 18 * wide, 0, 0, TAU); ctx.fillStyle = m === 'sweet' ? '#ffe9a0' : '#ffd447'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = SK.edge; ctx.stroke(); ctx.clip(); const gg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); gg.addColorStop(0, 'rgba(255,250,200,0.9)'); gg.addColorStop(1, 'rgba(240,120,30,0.55)'); ctx.fillStyle = gg; ctx.fillRect(-26, -26, 52, 52);
    if (m === 'dizzy') { ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 3; ctx.beginPath(); for (let u = 0; u < 15; u += 0.4) ctx.lineTo(Math.cos(u + t * 9) * u * 1.1, Math.sin(u + t * 9) * u * 1.1); ctx.stroke(); } else if (m === 'ow') { ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(6, 0); ctx.lineTo(-10, 9); ctx.stroke(); }
    else { const px = look[0] * 7, py = look[1] * 6; ctx.fillStyle = '#14101c'; ctx.beginPath(); if (m === 'sweet') ctx.ellipse(px, py, 12, 14, 0, 0, TAU); else ctx.ellipse(px, py, m === 'wow' ? 3.6 : 5.4, m === 'wow' ? 6 : 15, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(px - 4, py - 6, m === 'sweet' ? 4.6 : 2.8); ctx.fill(); if (m === 'sweet') { circle(px + 4, py + 5, 2.4); ctx.fill(); } }
    const lid = o.blink ? 1 : m === 'mean' ? 0.42 : m === 'sweet' ? 0.08 : m === 'ow' ? 0.3 : 0.06; ctx.fillStyle = SK.side; ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, -30); ctx.lineTo(30, -20 + lid * 40 + (m === 'mean' ? 5 : 0)); ctx.lineTo(-30, -20 + lid * 40 - (m === 'mean' ? 11 : 0)); ctx.fill(); ctx.strokeStyle = SK.edge; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-30, -20 + lid * 40 - (m === 'mean' ? 11 : 0)); ctx.lineTo(30, -20 + lid * 40 + (m === 'mean' ? 5 : 0)); ctx.stroke(); ctx.restore(); ctx.restore(); ctx.restore();
  };
  add('anchor', [-60, -96, 60, 60], (c, G2) => { const { pt, E, L } = G2, e = '#3a1a10', q = G2.lg(c, -40, 0, 40, 0, '#7a4a34', '#c87a4a', '#8a4a30'); E(c, 0, -80, 12, 12, null, e, 11); E(c, 0, -80, 12, 12, null, '#b86a40', 6); L(c, [0, -66, 0, 40], e, 16); L(c, [0, -66, 0, 40], '#b86a40', 10); L(c, [-28, -52, 28, -52], e, 13); L(c, [-28, -52, 28, -52], '#a85a38', 7); pt(c, 'M-52 6 Q-40 52 0 54 Q40 52 52 6 L58 26 Q40 0 34 14 L42 18 Q28 36 0 36 Q-28 36 -42 18 L-34 14 Q-40 0 -58 26Z', q, e, 3); for (const [x, y] of [[-4, -20], [3, 6], [-24, 44], [22, 45], [2, -44]]) E(c, x, y, 3, 2, '#e8a868'); });

  /* ---------- sailing: how a ship runs over the waves (34-1, 34-4) ----------
     b { x, y, vx, vy, on, air }: the spot where the keel meets the water. held = the sail is dropped: it plunges, races down
     the back of a wave and climbs badly; let go and it flies off the top. h(x) the surface. o: base (the speed it likes),
     g, dive, max, min. Returns 'land' (with b.imp how hard, b.clean if it came down along the slope), 'off' or ''. */
  A.sail = (b, held, h, dt, o = {}) => {
    const g = (o.g || 720) * (held ? o.dive || 4 : 1), was = b.on; b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const y = h(b.x), s = (h(b.x + 5) - h(b.x - 5)) / 10, base = o.base || 500; b.slope = s;
    if (b.y >= y && b.vy > -1e5) {
      const n = Math.hypot(1, s), tx = 1 / n, ty = s / n; let v = b.vx * tx + b.vy * ty; const imp = -b.vx * ty + b.vy * tx; b.y = y; b.on = true;
      if (!was) { b.imp = imp; b.clean = s > 0.1 && b.air > 0.22 && imp < 620; b.flew = b.air; if (imp > 420) v -= (imp - 420) * 0.4; if (b.clean) v += 60; }
      v += (base - v) * 0.35 * dt; v = clamp(v, o.min || 280, o.max || 1040); b.vx = v * tx; b.vy = v * ty; b.air = 0; return was ? '' : 'land';
    }
    if (held && was && b.y > y - 1.6) { b.y = y; return ''; } if (y - b.y > 4) { b.on = false; b.air += dt; if (o.glide && !held) b.vy = Math.min(b.vy, o.glide); return was ? 'off' : ''; } return '';
  };
  return A;
})();
