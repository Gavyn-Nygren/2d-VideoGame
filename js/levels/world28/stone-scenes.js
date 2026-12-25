/* Pip & Bo - 28-3 Sliding Stone Puzzle, drawn by hand (Dec 2026): how a moment is put together, and what lives in it.
   Loads after stone-things.js and before sliding-stone-puzzle.js.

   SSPA.show = { sky, back, draw, top }: st is the level's state, M its mode (M.is tells which stones are home).
     back   the painted walls, the great picture and the stone king (Lumen puts a little air before them)
     draw   doors, places for stones, the rock, what stands about, stones, beam, sand
     top    what is in front of Pip and Bo: the king's fingers, the side of the boat
   What never changes is in the tables FAR (behind the rock) and NEAR (before it): [key, x, y (tiles), box, painter]. */
'use strict';

SSPA.show = (() => {
  const W3 = SSPA, N = NILE, C = N.C, { put, live, at, HOLES } = W3, TAU = Math.PI * 2, still = () => (typeof reduceMotion !== 'undefined' && reduceMotion ? 0 : G.clock), [O, L, F2, F4, F5, ROOF] = [46, 41, 64, 41, 34, 12];
  const seen = (v, x, y, b) => x + b[2] > v.x && x + b[0] < v.x + v.w && y + b[3] > v.y && y + b[1] < v.y + v.h, near = (x, y, r) => { const v = Lens.view(); return x > v.x - r && x < v.x + v.w + r && y > v.y - r && y < v.y + v.h + r; };
  const glow = (x, y, r, a, col) => TOMB.shine(x, y, r, col || '255,190,96', a);
  const KX = 152.5 * T, KY = F5 * T, MX = 59 * T, MY = (F2 - 2) * T;

  /* ---------- what stands about ---------- */
  const palm = (h, s) => c => N.palm(c, 0, 4, h, s), column = (h, w, o) => [[-w, -h - 8, w, 8], c => N.column(c, 0, 0, h, w, o)], bowl = [[-46, -140, 46, 10], c => TOMB.bowl(c)], jar = (h, k) => [[-h * 0.5, -h - 8, h * 0.5, 6], c => N.jar(c, 0, 0, h, k)], plank = n => [[-6, -4, n * T + 6, 24], c => W3.plank(c, n * T, n)], walk = (n, h) => [[-20, -4, n * T + 20, h + 8], c => W3.walk(c, n * T, h)];
  // bowls of fire that always burn: [x, floor]
  const FIRES = [[44.4, F2], [80, F2], [99.7, F2], [118.2, F2], [140.4, F5], [164.6, F5]];
  const FAR = [
    // the dig
    ['palmA', -0.6, O, [-130, -230, 130, 12], palm(196, 3)], ['palmB', 8.1, O, [-120, -200, 120, 12], palm(164, 5)], ['tent', 3.7, O, [-100, -110, 100, 10], c => N.tent(c, 0, 2, 150, 1)], ['derrick', 10.4, O, [-86, -246, 90, 14], W3.derrick], ['sieve', 13.3, O, [-84, -84, 60, 20], c => { c.scale(-1, 1); W3.sieve(c); }],
    ['king1', 34.55, L, [-96, -320, 96, 10], c => N.colossus(c, 0, 0, 296, { col: '#cba671', paint: 0.35, crown: 'double', seed: 4 })],
    // the hall of pictures
    ['mural', 59, F2 - 2, [-418, -330, 418, 24], W3.mural], ['scaffold', 72, F2 - 5, [-16, -6, 226, 158], c => { c.translate(0, 150); W3.scaffold(c, 210, 150); }],
    // the sunbeam
    ['walkA', 87, F2 - 3, ...walk(2, 90)], ['walkB', 103, F2 - 4, ...walk(2, 120)], ['walkC', 119, F2 - 3, ...walk(2, 90)], ...[90.9, 101.1, 108.8, 117.2].map((x, i) => ['colB', x, F2, ...column(150, 22, { seed: 3, kind: 1, col: '#8d8780', paint: 0.4 })]), ['spears', 92, F2 + 5, [-4, -52, 186, 8], W3.spears], ['hawk', 123, F2, [-60, -186, 60, 10], c => { c.scale(-1, 1); N.falcon(c, 0, 0, 172); }], ['hawk2', 106.7, F2, [-60, -186, 60, 10], c => N.falcon(c, 0, 0, 172)],
    // the shaft: the pillars under its block, the walk, the lions, the stone the pillar falls on
    ...[145.4, 151.6].map((x, i) => ['pilS' + i, x, F2, [-40, -248, 40, 8], c => N.pillar(c, 0, 0, 240, 42, { col: '#b67c58', seed: 4 + i, paint: 0.4 })]), ['walkS', 140, F2 - 5, ...walk(15, 150)], ['pkA', 136, F2 - 17, ...plank(3)], ['pkB', 141, F2 - 20, ...plank(4)], ['pkC', 149, F2 - 18, ...plank(3)], ['corbel', 131, F2 - 10, [-2, -3, 68, 64], W3.corbel], ...[134.5, 139.3, 154.5].map(x => ['lion', x, F4 + 2.55, [-38, -48, 38, 38], W3.spout]),
    // the king's room
    ['giant', 152.5, F5, [-332, -450, 332, 26], W3.giant], ['colK', 126.3, F5, ...column(500, 50, { seed: 5 })], ['colK2', 173, F5, ...column(500, 50, { seed: 8 })], ['hoardA', 125.9, F5, [-96, -96, 96, 10], c => N.hoard(c, 0, 0, 150, 3)], ['hoardB', 173, F5, [-96, -96, 96, 10], c => N.hoard(c, 0, 0, 150, 6)],
  ];
  FIRES.forEach(([x, y]) => FAR.push(['bowl', x, y, ...bowl]));
  const NEAR = [
    ['crate', 1.2, O, [-32, -62, 32, 8], c => W3.crate(c, 46, 36, 1)], ['jarA', 2.35, O, ...jar(38, 1)], ['jarB', 3.05, O, ...jar(30, 4)], ['rubA', 18.7, L, [-60, -24, 60, 6], c => N.rubble(c, 0, 1, 74, 3, { col: W3.MAT.out.cap })],
    ['heap', 26, F2, [-168, -84, 168, 10], W3.heap], ['rubB', 36.6, F2, [-50, -24, 50, 6], c => N.rubble(c, 0, 1, 60, 6, { col: W3.MAT.hall.cap })], ['jarC', 70.5, F2, ...jar(44, 2)], ['jarD', 71.7, F2, ...jar(36, 6)], ['jarE', 83.3, F2, ...jar(40, 3)], ['grate', 111, F2 - 6, [-5, -3, 66, 32], W3.grate], ['rubC', 123.6, F2, [-50, -24, 50, 6], c => N.rubble(c, 0, 1, 50, 2, { col: W3.MAT.beam.cap })],
    ['obA', 159.6, ROOF, [-40, -206, 40, 8], c => N.obelisk(c, 0, 0, 192, { seed: 4 })], ['obB', 171.4, ROOF, [-40, -206, 40, 8], c => N.obelisk(c, 0, 0, 192, { seed: 7 })],
  ];
  const stand = (list, v) => { for (const [k, x, y, b, fn] of list) if (seen(v, x * T, y * T, b)) put(k, x * T, y * T, b, fn); };

  /* ---------- the sky, and the light of each place ---------- */
  const LIGHT = {
    dig: { day: 1, dayCol: '#fff0e4', rays: 0.22, sunOff: false, sun: [742, 318], sunCol: '#ffc088', vignette: 0.24 }, dawn: { day: 1, dayCol: '#fff8ee', rays: 0.36, sunOff: false, sun: [480, 356], sunCol: '#ffe2a8', vignette: 0.2 },
    hall: { day: 0.8, dayCol: '#ffeada', rays: 0, sunOff: true, vignette: 0.36 }, beam: { day: 0.66, dayCol: '#efe4e4', rays: 0, sunOff: true, vignette: 0.42 }, shaft: { day: 0.78, dayCol: '#ffe4d2', rays: 0, sunOff: true, vignette: 0.4 }, king: { day: 0.76, dayCol: '#ffe9d2', rays: 0, sunOff: true, vignette: 0.38 },
  };
  const where = v => { const x = (v.x + v.w / 2) / T, y = (v.y + v.h / 2) / T; return x < 60 && y < 47 ? 'dig' : x > 100 && y < 19 ? 'dawn' : x < 85 ? 'hall' : x < 127.5 ? 'beam' : y > 37 ? 'shaft' : 'king'; };
  // a sky where there is some to be seen; else only the dark between the stones
  const sky = () => { const v = Cam.on ? Cam.view() : { x: 0, y: 34 * T, w: W, h: H }; if (v.x < 40 * T && v.y < 42 * T) Backdrop.draw('ssdig'); else if (v.x + v.w > 100 * T && v.y < 40 * T && (v.y < 17 * T || v.x + v.w > 175 * T)) Backdrop.draw('ssdawn'); else live(g => { g.fillStyle = '#2a1a17'; g.fillRect(-20, -20, W + 40, H + 40); }); };

  /* ---------- the great picture comes alive ---------- */
  const zig = (g, x0, x1, y, t) => { g.beginPath(); for (let x = x0; x <= x1; x += 9) g.lineTo(x, y + (Math.round((x - x0) / 9) & 1 ? 3 : -3) + Math.sin(x * 0.02 + t * 1.6) * 1.6); g.stroke(); };
  const picture = (st, M) => {
    if (!near(MX, MY - 150, 440)) return; const t = still(), a = st.alive ? Math.min(1, st.alive / 1.2) : 0, sun = M.is(st, 'sun'), bird = M.is(st, 'bird'), eye = M.is(st, 'eye'); ctx.save(); ctx.beginPath(); ctx.rect(MX - 389, MY - 299, 778, 298); ctx.clip();
    const sx = MX + 34, sy = MY - 150 - 52 * a; if (sun) { glow(sx, sy, 150, 0.34 + 0.05 * Math.sin(t * 2)); at(sx, sy, () => put('mrays', 0, 0, [-104, -104, 104, 104], W3.paintRays), t * 0.12); Lumen.lamp(sx, sy, 250, '#ffc874', 0.5); } put('msun' + (sun ? 1 : 0), sx, sy, [-48, -48, 48, 48], c => W3.paintSun(c, sun));
    const ex = MX + 186, ey = MY - 226; put('meye' + (eye ? 1 : 0), ex, ey, [-64, -58, 60, 58], c => W3.paintEye(c, eye)); if (eye) { const p = G.players.find(q => q.alive) || G.players[0], b = Math.sin(t * 0.9) > 0.985 ? 0.15 : 1; at(ex + clamp((p.x - ex) * 0.04, -13, 13), ey - 1, () => put('miris', 0, 0, [-17, -17, 17, 17], c => W3.iris(c, '#3f7486')), 0, 0.74, 0.74 * b); }
    // the cranes: two pictures by turns, as in a flip book
    for (let i = 0; i < (bird ? 5 : 2); i++) { const X = MX - 300 + (bird ? (i * 143 + t * 34) % 760 - 60 : 60 + i * 74), Y = MY - 208 + (i * 37) % 52 + (bird ? Math.sin(t * 1.4 + i * 2) * 7 : 0), f = bird && Math.sin(t * 7 + i * 1.9) > 0 ? 1 : 0; put('mbird' + f + (bird ? 1 : 0), X, Y, [-42, -40, 42, 40], c => W3.paintBird(c, f, bird)); }
    const bx = MX - 96 + (st.alive ? Math.min(250, Math.max(0, st.alive - 0.6) * 34) : 0), bob = Math.sin(t * 1.8) * 3 * a; if (a > 0) live(g => { g.strokeStyle = `rgba(255,248,222,${0.5 * a})`; g.lineWidth = 2; for (let j = 0; j < 4; j++) zig(g, MX - 389 + ((t * (9 + j * 3)) % 18) - 18, MX + 389, MY - 72 + j * 20, t + j); });
    if (a < 1) put('mboat0', bx, MY - 44, [-138, -140, 138, 34], c => W3.paintBoat(c, 0)); if (a > 0) { ctx.globalAlpha = a; at(bx, MY - 44 + bob, () => put('mboat1', 0, 0, [-138, -140, 138, 34], c => W3.paintBoat(c, 1)), bob * 0.006); ctx.globalAlpha = 1; }
    ctx.restore();
  };

  /* ---------- the stone king ---------- */
  const king = st => {
    if (!near(KX, KY - 220, 420)) return; const t = still(), p = G.players.find(q => q.alive) || G.players[0], gx = clamp((p.x - KX) * 0.03, -10, 10), gy = clamp((p.y - KY + 240) * 0.02, -3, 5);
    [-1, 1].forEach((d, i) => {
      const k = st.face[i], x = KX + d * 50, y = KY - 236, u = k >= 1 && Math.sin(t * 0.7 + 0.4) > 0.985 ? 0.2 : k; if (k > 0) { put('eyeW' + i, x, y, [-44, -28, 44, 26], c => W3.white(c, d)); ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.ellipse(0, 1, 36, 17, 0, 0, TAU); ctx.clip(); put('eyeI' + i, gx, gy, [-17, -17, 17, 17], c => W3.iris(c, i ? '#4a86a4' : '#d98a34')); ctx.restore(); glow(x, y, 90, 0.3 * k, i ? '150,205,235' : '255,190,96'); Lumen.lamp(x, y, 210, i ? '#a8d0e8' : '#ffc070', 0.6 * k); }
      if (u < 1) { ctx.save(); ctx.translate(x, y - 19); ctx.scale(1, 1 - u * 0.94); put('lid' + i, 0, 19, [-44, -28, 44, 26], c => W3.lid(c, d)); ctx.restore(); }
    });
    const m = st.face[0] * st.face[1], X = KX, Y = KY - 130; if (m < 1) { ctx.save(); ctx.globalAlpha = 1 - m; put('lips0', X, Y, [-64, -26, 64, 32], c => W3.lips(c, 0)); ctx.restore(); } if (m > 0) { ctx.save(); ctx.globalAlpha = m; put('lips1', X, Y, [-64, -26, 64, 32], c => W3.lips(c, 1)); ctx.restore(); }
  };

  /* ---------- places, doors, stones ---------- */
  const stone = (s, x, y, lit) => put('st' + s.w + s.g + (lit ? 'l' : ''), x, y, [-3, -3, s.w * T + 3, s.w * T + 3], c => W3.stone(c, s.w, s.g, lit), 1.6);
  const places = st => {
    const t = still(); for (const h of SSP.homes) { const s = st.S.find(q => q.id === h.id), w = s.w * T, x = h.x * T, y = h.y * T; if (!near(x + w / 2, y, 200)) continue; const k = 0.5 + 0.5 * Math.sin(t * 2.6 + h.x);
      if (h.sink) { put('slot' + s.w + s.g, x, y, [-12, -6, w + 12, w + 12], c => W3.slot(c, s.w, s.g), 1.5); if (s.mode !== 'sink') { glow(x + w / 2, y - 6, 64, 0.16 + 0.16 * k); Lumen.lamp(x + w / 2, y - 8, 90, '#ffc874', 0.3 + k * 0.25); } }
      else if (!s.home) { put('frame' + s.w + s.g, x, y - w, [-8, -4, w + 8, w + 9], c => W3.frame(c, s.w, s.g), 1.5); glow(x + w / 2, y - w / 2, w * 0.9, 0.1 + 0.14 * k); } }
  };
  const door = (key, x, row, n, up, eye, st) => { // n tiles high; up: how far it has slid into the wall over it
    if (up >= 1 || !near((x + 1) * T, (row + n / 2) * T, 330)) return; const j = up > 0 && key !== 'S' ? Math.sin(G.clock * 70) * 0.7 : 0; ctx.save(); ctx.beginPath(); ctx.rect(x * T - 3, row * T - 2, 66, n * T + 4); ctx.clip(); ctx.translate(x * T + j, (row - up * n) * T); put('door' + n + (eye ? 'e' : ''), 0, 0, [-3, -3, 63, n * T + 3], c => W3.door(c, n * T, eye));
    if (eye) { const y = n * T - 48, o = st.eyeT; put('dEye', 30, y, [-24, -18, 24, 18], W3.doorEye, 2); for (const d of [-1, 1]) if (o < 1) { ctx.save(); ctx.translate(30, y + d * 14); ctx.scale(1, 1 - o * 0.86); put('dLid' + d, 0, -d * 14, [-27, -18, 27, 18], c => W3.doorLid(c, d), 2); ctx.restore(); } put('dRim', 30, y, [-30, -22, 30, 22], W3.doorRim, 2); if (o > 0) { glow(30, y, 90 * o, 0.6 * o); Lumen.lamp(30, y, 190 * o, '#ffd890', 0.9 * o); } }
    ctx.restore();
  };
  const stones = st => {
    const t = G.clock; for (const s of st.S) {
      if (s.mode === 'gone' || !near(s.X + 45, s.Y + 45, 140)) continue; const w = s.w * T, x = s.X + (s.strain > 0 && s.mode === 'rest' ? Math.sin(t * 60) * 0.9 * s.strain : 0), y = s.Y + (s.mode === 'sink' ? s.sink * s.sink * w : 0);
      if (s.mode !== 'sink' && s.mode !== 'fall') live(g => { g.fillStyle = 'rgba(30,16,14,0.34)'; g.beginPath(); g.ellipse(s.X + w / 2, s.Y + w, w * 0.55, 4.4, 0, 0, TAU); g.fill(); });
      if (s.lit < 1) stone(s, x, y, false); if (s.lit > 0) { ctx.save(); ctx.globalAlpha = s.lit; stone(s, x, y, true); ctx.restore(); glow(x + w / 2, y + w / 2, w * 1.1, 0.2 * s.lit); Lumen.lamp(x + w / 2, y + w / 2, w * 2, '#ffc874', 0.4 * s.lit); }
    }
  };

  /* ---------- the sunbeam ---------- */
  const beam = st => {
    const P = st.beam; if (P.length < 2 || !near(108 * T, 54 * T, 900)) return; const t = still(), pulse = 0.94 + 0.06 * Math.sin(t * 3);
    live(g => {
      g.lineCap = 'butt'; g.lineJoin = 'miter'; g.globalCompositeOperation = 'lighter'; for (const [w, a, col] of [[40, 0.1, '255,196,110'], [24, 0.16, '255,206,124'], [12, 0.34, '255,226,160'], [4.4, 0.6, '255,246,214']]) { g.strokeStyle = `rgba(${col},${a * pulse})`; g.lineWidth = w; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }
      for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], l = Math.hypot(x1 - x0, y1 - y0), up = y1 !== y0; for (let k = 0; k < l / 12; k++) { const h = hash(k, i * 7), u = ((h % 100) / 100 + t * 0.014 * (1 + h % 3)) % 1, o = (h >>> 8) % 26 - 13 + Math.sin(t * 0.8 + k) * 4; g.fillStyle = `rgba(255,248,216,${0.3 + 0.3 * Math.sin(t * 1.7 + k * 2)})`; g.beginPath(); g.arc(x0 + (x1 - x0) * u + (up ? o : 0), y0 + (y1 - y0) * u + (up ? 0 : o), 0.7 + (h >>> 14) % 3 * 0.35, 0, TAU); g.fill(); } }
    });
    for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], l = Math.hypot(x1 - x0, y1 - y0); for (let d = 40; d < l; d += 130) Lumen.lamp(x0 + (x1 - x0) * d / l, y0 + (y1 - y0) * d / l, 130, '#ffe2aa', 0.45); if (i < P.length - 1) glow(x1, y1, 52, 0.6, '255,226,160'); } const [ex, ey] = P[P.length - 1]; glow(ex, ey, 60 + Math.sin(t * 5) * 3, 0.7, '255,226,160'); Lumen.lamp(ex, ey, 150, '#ffe6b4', 0.8);
  };

  /* ---------- sand ---------- */
  const X0 = 131 * T, X1 = 158 * T, LIONS = [134.5, 139.3, 154.5];
  // where a stream from the wall ends: on a ledge, on the fallen pillar, or on the sand
  const lands = (x, y0, top) => { for (let r = Math.ceil(y0 / T); r * T < top; r++) { const c = tile(Math.floor(x / T), r); if (c === '#' || c === '%' || c === '=') return r * T; } return top; };
  const swell = (x, y, t) => y + Math.sin(x * 0.018 + 1) * 5 + Math.sin(x * 0.047) * 2.4 + Math.sin(x * 0.09 + t * 0.9) * 0.8 - LIONS.reduce((a, q) => a + 15 * Math.exp(-(((x - q * T) / 46) ** 2)), 0);
  const sand = st => {
    if (!st.sand) return; const t = still(), top = st.level, v = Lens.view(); if (v.x > X1 || v.x + v.w < X0) return;
    if (!st.geyser) for (const q of LIONS) { const x = q * T, y0 = (F4 + 3.1) * T, y1 = lands(x, y0, top); if (y1 - y0 > 8 && near(x, clamp(v.y + v.h / 2, y0, y1), 700)) N.sandfall(x, y0, 26, y1 - y0 + 3, 1, '#d9b073'); if (y1 < top && y1 - y0 > 8) put('small', x, y1, [-34, -16, 34, 6], c => N.drift(c, 0, 2, 56, 11, 3, { col: '#d9b073' })); }
    if (top < v.y + v.h + 40) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(X0, top + 700); for (let x = X0; x <= X1; x += 9) ctx.lineTo(x, swell(x, top, t)); ctx.lineTo(X1, top + 700); ctx.closePath(); ctx.clip(); put('body', X0 - 30, top, [0, -30, 870, 700], W3.sandbody); ctx.restore();
      live(g => { const line = d => { g.beginPath(); for (let x = X0; x <= X1; x += 9) g.lineTo(x, swell(x, top, t) + d); g.stroke(); }; g.strokeStyle = 'rgba(255,240,204,0.75)'; g.lineWidth = 2.4; line(2.6); g.strokeStyle = '#4a2c1c'; g.lineWidth = 1.7; line(0); g.fillStyle = 'rgba(246,216,160,0.8)'; for (let i = 0; i < 40; i++) { const h = hash(i, 23), u = (t * (0.5 + (h % 7) * 0.08) + (h >>> 5) % 100 / 100) % 1, x = X0 + 10 + (h >>> 8) % (X1 - X0 - 20) + u * 16; g.beginPath(); g.arc(x, swell(x, top, t) - Math.sin(u * 3.14) * (4 + h % 9), 1, 0, TAU); g.fill(); } });
      // what it carries up with it
      for (const [x, k, a] of [[X0 + 210, 'cj', 0.5], [X0 + 470, 'cb', 0], [X0 + 726, 'cp', -0.7]]) at(x, swell(x, top, t) + 5, () => put(k, 0, 0, [-34, -36, 34, 12], c => (k === 'cb' ? N.bones(c, 0, 0, 40, 5) : N.jar(c, 0, 9, 34, k === 'cj' ? 3 : 6))), a + Math.sin(t * 0.7 + x) * 0.06);
    }
    if (st.spout > 0 && st.geyser > 1) {
      const x = 143 * T, y0 = 46 * T, y1 = (F5 - 3.4) * T, a = Math.min(1, st.spout * 1.6), s = (G.clock * 900) % 240; ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x - 70, y0); ctx.quadraticCurveTo(x - 56, F5 * T, x - 92, y1 + 6); ctx.quadraticCurveTo(x, y1 - 40, x + 92, y1 + 6); ctx.quadraticCurveTo(x + 56, F5 * T, x + 70, y0); ctx.closePath(); ctx.clip(); for (let y = y0; y > y1 - 260; y -= 240) put('gush', x, y - s, [-84, 0, 84, 240], W3.gush); ctx.restore(); glow(x, F5 * T, 170, 0.22 * a); if (Math.random() < 0.6) FX.smoke(x + (Math.random() - 0.5) * 130, y1 + 10, 1, 'rgba(226,186,124,0.75)', 17);
    }
  };

  /* ---------- the pillar, the hands, the boat ---------- */
  const pillar = st => {
    const y = (F2 - 10) * T; if (!near(143 * T, y - 180, 520)) return; put('stump', 144 * T, y, [-32, -18, 32, 4], W3.stump); ctx.save(); if (st.tip > 0) { ctx.translate(143 * T + 22 * st.tip, y); ctx.rotate(-Math.PI / 2 * st.tip); ctx.translate(30, 0); } else ctx.translate(144 * T, y); put('pil', 0, 0, [-34, -364, 34, 6], W3.pillar); ctx.restore();
  };
  const hands = st => {
    if (!(st.hands > 0) || !near(KX, st.hand.y, 760)) return; const y = st.hand.y; ctx.save(); ctx.beginPath(); ctx.rect(KX - 170, -200, 340, F5 * T + 201); ctx.clip(); for (let q = y + 56; q < F5 * T; q += 99) put('arm', KX, q, [-66, -3, 66, 104], W3.arm); put('hands', KX, y, [-90, -14, 90, 66], W3.hands); ctx.restore(); if (st.hands > 0.5) put('rim', KX, F5 * T, [-166, -44, 170, 14], W3.rim);
  };
  // the light it swims on, behind the steps of the pyramid
  const river = st => { const B = st.boat, t = still(); if (!B || !B.on || !near(B.x, B.y - 60, 300)) return; ctx.save(); ctx.globalAlpha = 0.8 + 0.12 * Math.sin(t * 2); put('river', B.x + Math.sin(t * 0.9) * 10, B.y + 48, [-256, -8, 256, 64], W3.skyRiver); ctx.restore(); };
  const boat = (st, front) => {
    const B = st.boat; if (!B || !B.on || !near(B.x, B.y - 60, 300)) return; const r = B.r || 0;
    if (!front) { glow(B.x, B.y + 40, 190, 0.26, '255,222,150'); at(B.x, B.y, () => put('boatB', 0, 0, [-134, -236, 134, 20], W3.boatBack), r); if (B.plank) put('gang', 176.4 * T, ROOF * T - 3, [-6, -4, 66, 24], c => W3.plank(c, 56, 1)); }
    else at(B.x, B.y, () => { put('boatF', 0, 0, [-216, -146, 222, 62], W3.boatHull); for (const [x, k] of [[-52, 0], [48, 1]]) at(x, 30, () => put('oar', 0, 0, [-50, -40, 84, 66], W3.oar), Math.sin(G.clock * (B.v > 10 ? 3.4 : 0.8) + k * 0.3) * (B.v > 10 ? 0.34 : 0.05)); }, r);
  };

  /* ---------- everything together ---------- */
  // (the ends of the walls between hall and house of the sun, and between that and the shaft; the doors slide in front of them)
  const POSTS = [[2550, 1494, 1930, W3.MAT.hall], [3780, 1604, 1930, W3.MAT.beam]];
  function back(st) { W3.view(v => { W3.walls(v); POSTS.forEach(([x, y0, y1, M], i) => { if (x + 120 > v.x && x - 120 < v.x + v.w && y1 > v.y && y0 < v.y + v.h) { ctx.save(); ctx.beginPath(); ctx.rect(x - 130, y0, 260, y1 - y0); ctx.clip(); N.post('post' + i, x, y0, y1, 116, { col: M.stone, paint: 0.6, put }); ctx.restore(); } }); if (st.broke) put('crown', 148 * T, 17 * T, [-6, -170, 276, 8], W3.crown); stand(FAR.filter(q => q[0] === 'mural' || q[0] === 'giant'), v); }); W3.view(() => { picture(st, MODES.stonepuzzle); king(st); }); Lumen.look(LIGHT[where(Cam.view())]); }
  const REST = FAR.filter(q => q[0] !== 'mural' && q[0] !== 'giant');
  function draw(st) {
    W3.view(v => {
      const g = G.clock; door('W', 84, F2 - 14, 14, st.open.W, 0, st); door('Y', 125, F2 - 10, 10, st.open.Y, 1, st); if (st.shut) door('S', 129, F2 - 10, 10, 1 - st.shut, 0, st); hands(st); stand(REST, v); river(st); W3.sand(v); W3.rock(v); if (!(st.geyser > 1)) W3.plug('spout'); if (st.capped) put('cap', 140 * T, F5 * T, [-3, -18, 183, 93], W3.sandplug); if (!st.broke) W3.plug('roof'); else put('rimR', 152.5 * T, ROOF * T, [-216, -44, 220, 14], c => W3.rim(c, 1.42));
      if (st.crash < 0.7 && near(26 * T, L * T, 300)) { const j = st.crash ? Math.sin(g * 60) * 3 * st.crash : 0; put('crack', 21 * T + j, L * T + Math.abs(j), [-3, -14, 303, 64], W3.cracked); }
      places(st); stand(NEAR, v); for (const f of G.level.flags) if (near(f.x, f.y, 120)) { put('braz', f.x + 15, f.y + T, [-34, -64, 34, 10], c => N.brazier(c, 0, 0, 58)); if (f.on) { N.flame(f.x + 15, f.y + T - 45, 0.95, f.x, 210, 0.8); glow(f.x + 15, f.y - 24, 70, 0.3); } }
      for (const [x, y] of FIRES) if (near(x * T, y * T - 130, 230)) { N.flame(x * T, y * T - 122, 1.15, x, 260, 0.85); glow(x * T, y * T - 136, 96, 0.3); }
      beam(st); stones(st); pillar(st); sand(st); boat(st, 0); Pickups.draw(); for (const d of st.drops) at(d.x, d.y, () => put('chip', 0, 0, [-9, -9, 10, 9], W3.chip), d.a, d.r / 6);
    });
  }
  function top(st) { W3.view(() => { if (st.hands > 1.2 && near(KX, st.hand.y, 300)) {
    // up on the roof he opens his hands: the fingers lie down over the gap, one behind the other, onto the edge
    const f = st.flat || 0, u = f * f * (3 - 2 * f), mix = (a, b) => a + (b - a) * u; for (const d of [-1, 1]) for (let i = 0; i < 4; i++) at(KX + d * mix(76 - i * 15, 72), st.hand.y + mix(22, 5 + i * 2.2), () => put('fing' + i, 0, -22, [-10, -30, 10, 26], c => W3.finger(c, i)), d * u * 1.57, 1 - u * 0.2, 1 + u * (0.24 + i * 0.25));
  } boat(st, 1); }); }
  return { sky, back, draw, top };
})();
