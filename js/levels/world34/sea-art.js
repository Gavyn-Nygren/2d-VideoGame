/* Pip & Bo - World 34: the sea, the longship and the sea serpent, drawn with the pen and the brush (34-1 Sea Serpent Chase, 34-4
   Longship Race; Dec 2026). Colours, carving and people: nord-pen.js; the strips of sea, sails and planks: SeaPen (World 18).
     NORSE.water(tex, side, h, o) the sea in front of or behind things: a strip of painted waves, bent along the surface.
                                 side: 'back' or 'front' (that one can be looked through near the top), h(x) = the surface
     NORSE.swell(pal, o)         a band of far waves, for backdrop() (screen px)
     NORSE.foam(h, o)            what breaks on the crests and the spray the wind takes off them
     NORSE.ship(x, y, o)         the longship, its waterline on (x, y): rot, sail 0..1 (hauled up .. full), t, row (oar phase,
                                 null = oars up), shields [true, ...], mood of the crew, back / front = only that half,
                                 so that the heroes can stand between the two
     NORSE.body(pts, r, o)       the serpent's body along a line of points, tail first; r a number or a function of 0..1
     NORSE.head(x, y, o)         its head, the hinge of the jaw on (x, y): rot, s, open 0..1, mood, look, flip
     NORSE.pen(key, box, paint)  a picture made with the bare pen: paint(c) with 0, 0 where it is put; add: through the old brush
     NORSE.put(key, x, y, o)     such a picture of NORSE.P: s, rot, a, flip */
'use strict';

const NORSE = (() => {
  const TAU = Math.PI * 2, A = {}, P = A.P = {}, N = NordPen, INK = N.INK, rgba = (c, a) => rgbaOf(hexOf(c), a), S = () => TAG;
  const add = (key, box, paint, k = 1.15) => { P[key] = { box, paint, k }; }, pen = (key, box, paint, k = 1.4) => { P[key] = { box, paint, k, pen: 1 }; }; A.add = add; A.pen = pen;
  A.sprite = key => { const q = P[key], [l, u, r, b] = q.box; return artSprite('no-' + key, r - l, b - u, -l, -u, c => { if (q.pen) { const was = Quill.pure; Quill.pure = true; try { const g = Quill.raw(c); g.lineCap = g.lineJoin = 'round'; q.paint(g, N); } finally { Quill.pure = was; } return; } c.lineCap = c.lineJoin = 'round'; q.paint(c, S()); }, q.k); };
  A.now = 'gold';   // the sea drawn last: 'cap' is its foam
  A.put = (key, x, y, o = {}) => { const sp = A.sprite(key === 'cap' ? 'cap-' + A.now : key);  if (!o.rot && !o.s && !o.flip && !o.sy && o.a === undefined) return blitSprite(sp, x, y); ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * (o.s || 1), (o.s || 1) * (o.sy || 1)); blitSprite(sp, 0, 0); ctx.restore(); };
  // small live strokes with the bare pen (ropes, drops): fn(c)
  A.live = fn => { const c = Quill.raw(ctx); c.save(); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); };

  /* ---------- water ---------- */
  A.PAL = {}; for (const k in N.P) { const q = N.P[k]; A.PAL[k] = { glow: q.lite, top: q.lite, mid: q.mid, deep: q.deep, line: q.foam, foam: q.foam }; }
  const TW = 1024, TH = 480, FW = 768, FH = 300, SEED = { gold: 3, open: 5, fog: 7, storm: 9, belly: 11, moon: 13, ice: 15 }, floor = q => N.mix(q.dark, q.line, 0.45);
  // the strips: back = the water behind the ship, front = the water before it, far1 and far2 = further off, smaller and paler
  A.sea = (name, side) => {
    const q = N.P[name], sd = SEED[name], far = side === 'far1' ? 1 : side === 'far2' ? 2 : 0;
    if (far) return artSprite('no-sea' + name + side, FW, FH, 0, 0, c0 => { const was = Quill.pure, air = Quill.air; Quill.pure = true; Quill.air = far * 0.16; try { const c = Quill.raw(c0); SeaPen.strip(c, FW, FH, q, sd + far, { rows: [[10, 40, 3], [22, 48, 4], [38, 60, 6], [60, 78, 8], [92, 100, 10], [136, 128, 12], [196, 160, 14]], lace: 0.6 }); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgbaOf(q.haze || q.lite, far * 0.13); c.fillRect(0, 0, FW, FH); const g = c.createLinearGradient(0, 120, 0, FH); g.addColorStop(0, rgbaOf(q.deep, 0)); g.addColorStop(1, q.deep); c.fillStyle = g; c.fillRect(0, 0, FW, FH); c.globalCompositeOperation = 'source-over'; } finally { Quill.pure = was; Quill.air = air; } }, 1);
    return artSprite('no-sea' + name + side, TW, TH, 0, 0, c0 => {
      const was = Quill.pure, front = side === 'front'; Quill.pure = true; try {
        const c = Quill.raw(c0), low = c.createLinearGradient(0, TH - 190, 0, TH); SeaPen.strip(c, TW, TH, q, sd + (front ? 40 : 0), { rows: [[12, 58, 4], [30, 76, 7], [54, 100, 10], [88, 130, 13], [132, 164, 16], [186, 205, 19], [250, 250, 22], [326, 300, 24], [410, 350, 26]], foam: name === 'storm' ? 0.75 : 0.5 });
        low.addColorStop(0, rgbaOf(floor(q), 0)); low.addColorStop(1, floor(q)); c.globalCompositeOperation = 'source-atop'; c.fillStyle = low; c.fillRect(0, TH - 190, TW, 190); c.globalCompositeOperation = 'source-over';
        if (front) { const g = c.createLinearGradient(0, 0, 0, 170); [[0, 0.2], [0.12, 0.42], [0.4, 0.8], [0.75, 0.94], [1, 0.97]].forEach(([u, a]) => g.addColorStop(u, `rgba(0,0,0,${a})`)); c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, -4, TW, TH + 8); c.globalCompositeOperation = 'source-over'; SeaPen.lace(c, TW, q, sd + 40, 1); }
      } finally { Quill.pure = was; } }, 1);
  };
  // the picture bent along h(x), column by column. Every column sits on whole pixels of the screen, so none of them show
  A.water = (name, side, h, o = {}) => {
    if (!(o.a < 1)) A.now = name;
    const far = side === 'far1' || side === 'far2', tex = A.sea(name, side); if (tex === Quill.none) return; const w0 = far ? FW : TW, h0 = far ? FH : TH, tk = Math.floor(w0 * _spriteScale * tex.k + 0.01) / w0, c = Quill.raw(ctx), m = c.getTransform(), k = m.a, step = Math.max(8, Math.round(14 * k)), V = Cam.view(), w = c.canvas.width, dy = (o.dy || 0) - 5 * (o.sc || 1), sc = o.sc || 1, off = (o.t || 0) * (o.v || 0), x0 = o.x0 === undefined ? -1e9 : o.x0, x1 = o.x1 === undefined ? 1e9 : o.x1, below = far ? N.P[name].deep : floor(N.P[name]);
    const cut = o.cut ? Math.min(h0, o.cut / sc) : h0; c.save(); if (o.a !== undefined) c.globalAlpha *= o.a;
    for (let X = 0; X < w; X += step) {
      const a = (X - m.e) / k, b = (X + step - m.e) / k; if (b < x0 || a > x1) continue; const ya = h(a) + dy, yb = h(b) + dy; if (Math.min(ya, yb) * k + m.f > c.canvas.height) continue; let sx = ((((a + off) / sc) % w0) + w0) % w0; const sw = step / k / sc, rest = w0 - sx;
      c.setTransform(1, (yb - ya) * k / step, 0, 1, X, ya * k + m.f); if (rest >= sw) c.drawImage(tex, sx * tk, 0, sw * tk, cut * tk, 0, 0, step, cut * sc * k); else { const p = Math.round(step * rest / sw); if (p > 0) c.drawImage(tex, sx * tk, 0, rest * tk, cut * tk, 0, 0, p, cut * sc * k); if (p < step) c.drawImage(tex, 0, 0, (sw - rest) * tk, cut * tk, p, 0, step - p, cut * sc * k); }
      if (o.cut) continue; if (ya + h0 * sc < V.y + V.h) { c.fillStyle = below; c.fillRect(0, h0 * sc * k - 1, step, Math.max(0, (V.y + V.h - ya - h0 * sc) * k + 60)); }
    }
    c.restore();
  };
  // a far band of waves on the screen: y0 its line, amp and len of its waves, par how fast it goes by
  A.swell = (name, y0, amp, len, par, t, a = 1, sc = 0.6) => { const cx = (G.camX || 0) * par, f = x => { const u = x + cx; return y0 - amp * (1.3 * Math.pow(Math.abs(Math.sin(u / len * Math.PI + t * 0.25)), 1.5) - 0.7 + 0.4 * Math.sin(u / len * 2.7 * TAU - t * 0.8 + y0)); }; if (y0 - amp * 2 < 560) A.water(name, sc < 0.5 ? 'far2' : 'far1', f, { sc, t: 1, v: cx + t * 8, a }); };
  // what breaks on the crests: small ones get a cap of foam, big ones curl over to the lee, and the wind takes the spray along
  A.foam = (name, h, o = {}) => {
    const V = Cam.view(), t = o.t || 0, q = N.P[name], x1 = o.x1 === undefined ? V.x + V.w + 14 : o.x1, dy = o.dy || 0, D = [], x00 = o.x0 === undefined ? V.x : o.x0;
    for (let x = Math.floor(x00 / 40) * 40 - 160; x < x1 + 160; x += 40) { const a = h(x - 40), b = h(x), d = h(x + 40); if (!(b <= a && b < d)) continue; const r = clamp((h(x + 260) + h(x - 260) - 2 * b) / 260, 0, 1.4); if (r <= 0.16) continue; const X = x + 20 * clamp((a - d) / Math.max(1, a + d - 2 * b), -1, 1), big = r > 0.62, i = ((x / 40) % 3 + 3) % 3; A.put(big ? 'curl' + (i & 1) + '-' + name : 'cap-' + name, X, h(X) + dy + 3, { s: big ? 0.5 + r * 0.5 : 0.5 + r * 0.7, a: clamp(r * 3 - 0.4, 0, 1) }); for (let j = 0; j < 9; j++) { const u = (t * 1.1 + j * 0.111 + (x % 7) * 0.1) % 1; D.push(X + 30 + u * 130 * (0.6 + r), h(X) + dy - 12 - Math.sin(u * 2.6) * (12 + j * 4) * r + u * u * 40, (3 - (j % 3) * 0.7) * (1 - u * 0.7)); } }
    if (D.length) A.live(c => { c.fillStyle = rgba(q.foam, 0.9); c.beginPath(); for (let i = 0; i < D.length; i += 3) { c.moveTo(D[i] + D[i + 2], D[i + 1]); c.ellipse(D[i], D[i + 1], D[i + 2] * 1.3, D[i + 2] * 0.8, 0.3, 0, TAU); } c.fill(); });
  };
  for (const name in N.P) {
    const q = N.P[name];
    pen('cap-' + name, [-130, -20, 130, 46], c => {
      const R = Brush.rng(4), y = u => Math.abs(u) ** 1.7 * 27, F = []; for (let i = 0; i < 30; i++) { const u = R(-0.9, 0.9), l = R(12, 40) * (1 - Math.abs(u) * 0.5), d = R(-3, 11) * (1 - Math.abs(u) * 0.6), z = []; for (let j = 0; j <= 5; j++) { const v = u + l / 116 * (j / 5 - 0.5); z.push(v * 116, y(v) + d + Math.sin(j * 2 + i) * 1.3); } F.push(z); }
      const T1 = N.blob([-112, 26, -76, 10, -40, 1, -6, -5, 26, -5, 60, 5, 100, 22, 66, 17, 40, 14, 22, 18, 4, 11, -18, 16, -44, 13, -70, 22]); Quill.fill(c, T1, q.foam); Quill.shade(c, T1, q.mid, { a: 0.7, k: 0.4 }); Quill.lines(c, F, i => 1.4 + (i % 4) * 0.7, rgbaOf(q.foam, 0.92), { smooth: true, wob: 0.6, seed: 3 }); Quill.ink(c, T1, 1.1, rgbaOf(q.line, 0.55), { seed: 4 });
      Quill.lines(c, [[-60, 11, -30, 4, -6, 3], [8, 3, 34, 5, 56, 11]], 0.8, rgbaOf(q.line, 0.45), { smooth: true }); for (let i = 0; i < 12; i++) { const u = R(-0.5, 0.8); Quill.fill(c, N.ell(u * 100, y(u) - R(5, 15), R(1, 2.4)), q.foam); }
    });
    for (const w of [0, 1]) pen('curl' + w + '-' + name, [-190, -62, 160, 84], c => {
      // the wave stands up and leans over to the right: streaks run up its long back, its front is hollow and dark, foam is
      // torn off the lip and tumbles down before it
      const R = Brush.rng(6 + w), tip = w ? 52 : 44, L = [], M = [];
      const body = N.d(`M-184 64 C-120 46 -50 16 4 -18 C20 -29 34 -36 ${tip} -37 C${tip + 12} -36 ${tip + 14} -26 ${tip + 6} -20 C44 -12 42 6 54 22 C68 40 104 54 150 62 L150 84 L-184 84 Z`); const g0 = c.createLinearGradient(0, -36, 0, 70); g0.addColorStop(0, N.mix(q.lite, q.foam, 0.2)); g0.addColorStop(0.4, N.mix(q.lite, q.mid, 0.55)); g0.addColorStop(1, q.mid); c.fillStyle = g0; c.beginPath(); body.on(c); c.fill();
      N.inside(c, body, () => {
        const hol = N.d(`M${tip + 8} -22 C38 -14 34 8 46 26 C58 44 96 58 150 64 L150 44 C100 40 72 18 ${tip + 8} -22 Z`); Quill.fill(c, hol, N.mix(q.deep, q.dark, 0.35)); for (let i = 0; i < 7; i++) { const z = []; for (let j = 0; j <= 6; j++) { const v = j / 6; z.push(tip + 2 - Math.sin(v * 3) * (12 - i * 2.6) + v * v * 60 + i * 5 * v, -18 + v * (58 + i * 2)); } Quill.line(c, z, 1.2, rgbaOf(q.line, 0.65), { smooth: true, seed: i, a: 0.1, b: 0.6 }); }
        for (let i = 0; i < 15; i++) { const u = i / 14, z = []; for (let j = 0; j <= 8; j++) { const v = j / 8, x = -168 + u * 176 + v * (60 - u * 14), Y = 70 - Math.pow(clamp((x + 184) / 226, 0, 1.05), 1.5) * 104; z.push(x, Y + 40 * (1 - v) * (0.3 + u * 0.7) + 8 + i % 3 * 3); } (i & 1 ? L : M).push(z); } Quill.lines(c, L, 2.6, rgbaOf(q.foam, 0.75), { smooth: true, wob: 0.6, a: 0.6, b: 0.15, seed: 2 }); Quill.lines(c, M, 2, rgbaOf(q.deep, 0.55), { smooth: true, wob: 0.4, a: 0.5, b: 0.1, seed: 5 });
      });
      Quill.line(c, [-150, 54, -90, 33, -30, 4, 4, -18, 28, -32, tip, -37, tip + 10, -31, tip + 6, -20, 45, -6, 47, 12], 1.6, rgbaOf(q.line, 0.75), { smooth: true, a: 0.3, b: 0.2 });
      // fingers of foam that drip from the lip
      const F = []; for (let i = 0; i < 6; i++) { const x = tip + 8 - i * 6.5, y = -28 + i * 3.4, l = (i % 2 ? 11 : 19) - i; F.push(N.tube([x - 4, y - 4, x + 1, y + l * 0.4, x + (i < 3 ? 5 : 1), y + l * 0.75, x + (i < 3 ? 2 : -3), y + l], u => 4.4 * (1 - u * 0.75))); } for (const K of F) Quill.ink(c, K, 1.6, rgbaOf(q.line, 0.7), {}); for (const K of F) Quill.fill(c, K, q.foam);
      const lip = N.blob([-78, 26, -40, 6, 0, -19, 26, -34, tip, -41, tip + 13, -35, tip + 13, -25, tip + 3, -22, tip - 4, -15, 30, -14, 22, -6, 10, -8, 2, 2, -12, 0, -20, 10, -34, 9, -44, 19, -58, 18, -66, 26]); Quill.fill(c, lip, q.foam); Quill.shade(c, lip, q.mid, { a: 0.75, k: 0.4, ang: 0.7 }); Quill.ink(c, lip, 1.4, rgbaOf(q.line, 0.7), { seed: 8 });
      const S1 = []; for (let i = 0; i < 12; i++) { const u = R(0, 1), x = -52 + u * 92, y = 12 - u * 44 + R(1, 8); S1.push([x, y, x + R(6, 11), y - R(3, 6), x + R(14, 22), y - R(6, 10)]); } Quill.lines(c, S1, 0.9, rgbaOf(q.line, 0.4), { smooth: true, seed: 7 });
      // where it falls: lumps of foam at the foot of the hollow
      const base = [[64, 34, 11], [82, 40, 13], [101, 47, 11], [118, 54, 8], [74, 46, 12], [94, 54, 12]]; for (const [x, y, r] of base) { const B = N.blob([x - r, y + r * 0.5, x - r * 0.8, y - r * 0.4, x - r * 0.1, y - r * 0.75, x + r * 0.7, y - r * 0.5, x + r, y + r * 0.4, x, y + r * 0.7]); Quill.fill(c, B, q.foam); Quill.shade(c, B, q.mid, { a: 0.7, k: 0.4 }); Quill.ink(c, B, 1, rgbaOf(q.line, 0.5), { seed: x }); }
      for (let i = 0; i < 16; i++) { const x = R(tip - 10, 150), y = -34 + (x - tip) * 0.5 + R(-18, 14); Quill.fill(c, N.ell(x, y, R(1, 3)), q.foam); }
      const g = c.createLinearGradient(0, 34, 0, 76); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(-190, 34, 350, 60); const g2 = c.createLinearGradient(-186, 0, -80, 0); g2.addColorStop(0, '#000'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(-190, -62, 110, 160); c.globalCompositeOperation = 'source-over';
    });
  }
  // the shadow of something big down there
  A.deepShade = (x, y, w, h, a) => { const c = Quill.raw(ctx); c.save(); c.translate(x, y); c.scale(w, h); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(10,22,30,${a})`); g.addColorStop(0.6, `rgba(10,22,30,${a * 0.6})`); g.addColorStop(1, 'rgba(10,22,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };

  /* ---------- the longship: 0 = the middle of the waterline, the bow to the right ---------- */
  A.rail = x => -44 - 28 * (x / 172) ** 2; A.deck = x => A.rail(x) - 13;
  const rail = A.rail, keel = x => 32 - 36 * Math.abs(x / 150) ** 3.2, strip2 = (f0, f1, x0, x1, st = 8) => { const q = []; for (let x = x0; x <= x1; x += st) q.push(x, f0(x)); for (let x = x1; x >= x0; x -= st) q.push(x, f1(x)); return N.poly(q); }, along = (f, x0, x1, st = 10) => { const q = []; for (let x = x0; x <= x1; x += st) q.push(x, f(x)); return q; };
  // a plank to run on along the rail, and the helmsman's step at the stern
  pen('gangway', [-170, -100, 160, -20], c => {
    const y = A.deck; N.form(c, N.poly([-156, y(-156) + 6, -114, y(-114) + 6, -116, y(-114) + 24, -154, y(-154) + 24]), '#6d4a33', { w: 1.3, seed: 3, ang: 0 }); Quill.lines(c, [[-142, y(-142) + 7, -142, y(-142) + 24], [-128, y(-128) + 7, -128, y(-128) + 24]], 0.8, rgba(INK, 0.6), {});
    for (const [a, b, s] of [[-114, 146, 4], [-158, -112, 5]]) { const Q = strip2(x => y(x), x => y(x) + 6.4, a, b, 4); N.form(c, Q, '#a97a50', { w: 1.3, ang: 0, turn: 0.05, seed: s, shade: 0.5 }); Quill.line(c, along(x => y(x) + 1.1, a + 2, b - 2), 1.2, rgbaOf('#e9c896', 0.75), { smooth: true }); }
    const L = [], G = []; for (let x = -96; x < 146; x += 27) { L.push([x, y(x) + 0.4, x + 1, y(x) + 6.2]); G.push([x + 5, y(x + 5) + 3.4, x + 18, y(x + 18) + 3.6]); } Quill.lines(c, L, 1.1, INK, { a: 0, b: 0 }); Quill.lines(c, G, 0.6, rgba(INK, 0.5), {}); for (const x of [-104, -70, -34, 4, 40, 78, 116, 140]) { Quill.fill(c, N.ell(x, y(x) + 2.6, 0.9), INK); }
  });
  // the far side seen from within: ribs, planks, the chests they sit on, and what a crew takes along
  pen('ship-back', [-190, -104, 190, 10], c => {
    const r = rail, In = strip2(x => r(x) - 11, x => r(x) + 15, -172, 172); let g = Quill.cut(c, In); SeaPen.strakes(g, x => r(x) - 11, x => r(x) + 15, -174, 174, 4, '#6b4a34', 5, 0.8); const q = g.createLinearGradient(0, -84, 0, -30); q.addColorStop(0, 'rgba(24,16,18,0.12)'); q.addColorStop(1, 'rgba(24,16,18,0.6)'); g.fillStyle = q; g.fillRect(-180, -100, 360, 90); c = Quill.glue(g); Quill.ink(c, In, 1.2, INK, { seed: 2 });
    for (let x = -150; x <= 150; x += 30) { const R = N.tube([x, r(x) - 11, x + 1.6, r(x) + 1, x, r(x) + 14], 2); N.form(c, R, '#7d583c', { w: 1, seed: 7 }); }
    const cap = strip2(x => r(x) - 14, x => r(x) - 9.6, -174, 174); N.form(c, cap, '#a07048', { w: 1.2, ang: 0, turn: 0.04, seed: 4 });
    // chests, a coil of rope, a barrel of herring, a bale of furs
    for (const [x, col] of [[-84, '#7f5638'], [-46, '#6d4c3a'], [40, '#8a5f3e'], [80, '#6d4c3a']]) { const y = r(x) - 8, B = N.poly([x - 13, y, x + 13, y, x + 12, y + 17, x - 12, y + 17]); N.form(c, B, col, { w: 1.2, ang: 0, seed: x + 100 }); Quill.lines(c, [[x - 13, y + 5, x + 13, y + 5]], 0.9, INK, {}); for (const d of [-7, 7]) Quill.lines(c, [[x + d, y, x + d, y + 16]], 2, '#8b8f90', { a: 0, b: 0 }); N.form(c, N.poly([x - 2, y + 3, x + 2, y + 3, x + 2, y + 8, x - 2, y + 8]), N.GILT, { w: 0.7 }); }
    { const x = 118, y = r(x) - 14, B = N.d(`M${x - 9} ${y} Q${x - 13} ${y + 12} ${x - 9} ${y + 24} L${x + 9} ${y + 24} Q${x + 13} ${y + 12} ${x + 9} ${y} Z`); N.form(c, B, '#8d6444', { w: 1.2, ang: 1.5, seed: 12 }); Quill.lines(c, [[x - 11, y + 6, x, y + 8, x + 11, y + 6], [x - 11, y + 18, x, y + 20, x + 11, y + 18]], 1.8, '#4e4740', { smooth: true, a: 0, b: 0 }); Quill.fill(c, N.ell(x, y, 9, 2.8), '#c9d2cc'); Quill.ink(c, N.ell(x, y, 9, 2.8), 1, INK, {}); Quill.lines(c, [[x - 5, y - 0.4, x - 1, y - 2.6, x + 1, y + 0.4], [x + 1, y - 1, x + 5, y - 3, x + 6, y]], 1.4, '#6d8790', { smooth: true }); }
    { const x = -118, y = r(x) - 4, B = Quill.shaggy(N.blob([x - 13, y + 8, x - 12, y - 4, x, y - 8, x + 12, y - 3, x + 13, y + 9]), 4, 2, 3); N.form(c, B, '#8d6f50', { w: 1, seed: 6, mark: b => Quill.fur(c, [b[0], b[1], b[2], b[3]], ['#4f3928', '#c4a67c'], 50, () => 1.2, { l0: 4, l1: 8, w: 0.8 }) }); Quill.lines(c, [[x - 5, y - 8, x - 4, y + 8], [x + 6, y - 8, x + 5, y + 8]], 1.2, '#3f2f24', { a: 0, b: 0 }); }
    { const x = 4, y = r(x) - 2; for (let i = 0; i < 4; i++) { const E = N.ell(x + (i & 1), y + 5 - i * 3, 11 - i * 0.6, 3.4); Quill.ink(c, E, 3.4, INK, { even: true }); Quill.ink(c, E, 2.1, '#b99a6a', { even: true }); } }
  });
  // the hull: stem and stern of one oak each, carved; planks that lap over each other, tarred below
  pen('ship-hull', [-240, -214, 262, 46], c => {
    const r = rail, stern = [-92, 27, -132, 12, -166, -22, -188, -70, -203, -116, -205, -146, -193, -170, -173, -168, -163, -152, -169, -138, -182, -138, -186, -149, -180, -154], stem = [92, 27, 132, 12, 166, -20, 184, -66, 187, -108, 190, -136, 200, -158];
    const post = (q, w, sd) => { const T = N.tube(q, w); N.form(c, T, '#7a5136', { w: 1.8, seed: sd, ang: 1.4, shade: 0.6 }); }; N.form(c, N.tube([-100, 24, -50, 33, 0, 36, 50, 33, 100, 24], 5.5), '#5d3f2d', { w: 1.6, ang: 0, seed: 5 }); post(stern, u => (12.5 - u * 9.2) * clamp(0.4 + u * 5, 0, 1), 3); post(stem, u => (12.5 - u * 2) * clamp(0.4 + u * 4, 0, 1), 4);
    // bands woven along them, gilt that has worn; notches at the edges
    const way = (q, u0, u1) => { const e = Quill.dense(Quill.curve(q), 3), n = e.length / 2; return v => { const i = Math.min(n - 2, Math.max(1, Math.round((u0 + (u1 - u0) * v) * (n - 1)))); return [e[i * 2], e[i * 2 + 1], Math.atan2(e[i * 2 + 3] - e[i * 2 - 1], e[i * 2 + 2] - e[i * 2 - 2])]; }; }; N.knot(c, 0, 128, 0, 5, 2.3, '#c79a48', { at: way(stern, 0.36, 0.72), n: 9 }); N.knot(c, 0, 92, 0, 5.6, 2.5, '#c79a48', { at: way(stem, 0.47, 0.96), n: 7 });
    // the mane down the dragon's neck
    for (let i = 0; i < 7; i++) { const [x, y] = way(stem, 0.5, 0.98)(i / 6), s = 1.05 - i * 0.03, M = N.tube([x - 7, y + 5, x - 17 * s, y + 2, x - 25 * s, y - 7 * s, x - 21 * s, y - 13 * s, x - 15 * s, y - 9 * s], u => 4.6 * (1 - u * 0.72)); N.form(c, M, i & 1 ? '#8f3d2f' : '#a9502f', { w: 1.1, seed: i + 2 }); }
    dragon(c);
    // planks
    const hull = strip2(r, x => Math.max(keel(x), r(x) + 3), -172, 172); let g = Quill.cut(c, hull); SeaPen.strakes(g, x => r(x), x => Math.max(keel(x), r(x) + 3), -174, 174, 7, '#94673f', 9, 1.4); const f = (x, d) => r(x) + (Math.max(keel(x), r(x) + 3) - r(x)) * d;
    // each plank throws a shadow on the next, rivets in rows; tar and wet below, weed along the water
    for (let k = 1; k < 7; k++) { Quill.line(g, along(x => f(x, k / 7) + 1.6, -172, 172), 2.6, rgba('#241712', 0.42), { smooth: true, a: 0, b: 0 }); Quill.line(g, along(x => f(x, k / 7) - 1.6, -172, 172), 1, rgbaOf('#f0cf9c', 0.42), { smooth: true, a: 0, b: 0, wob: 0.6 }); g.fillStyle = rgba('#241712', 0.75); for (let x = -164 + k * 5; x < 168; x += 14) { g.beginPath(); g.arc(x, f(x, k / 7) - 3.2, 0.9, 0, TAU); g.fill(); } }
    { const q = g.createLinearGradient(0, -34, 0, 34); q.addColorStop(0, 'rgba(38,24,20,0)'); q.addColorStop(0.55, 'rgba(38,24,20,0.42)'); q.addColorStop(1, 'rgba(28,20,20,0.72)'); g.fillStyle = q; g.fillRect(-180, -80, 360, 130); const q2 = g.createLinearGradient(-172, 0, 172, 0); q2.addColorStop(0, 'rgba(38,22,30,0.4)'); q2.addColorStop(0.3, 'rgba(38,22,30,0)'); q2.addColorStop(0.75, 'rgba(255,226,170,0.1)'); q2.addColorStop(1, 'rgba(255,226,170,0.22)'); g.fillStyle = q2; g.fillRect(-180, -80, 360, 130); }
    { const R = Brush.rng(19), W1 = []; for (let i = 0; i < 60; i++) { const x = R(-150, 150), y = R(-6, 5); W1.push([x, y, x + R(-2, 3), y + R(4, 8), x + R(-3, 3), y + R(8, 17)]); } Quill.lines(g, W1, i => 1 + (i % 3) * 0.5, rgbaOf('#5c6b42', 0.75), { smooth: true, seed: 6 }); }
    // the painted strake under the oar holes with its carving
    { const T1 = strip2(x => f(x, 0.36), x => f(x, 0.5), -168, 168, 6); Quill.fill(g, T1, '#8f3428'); Quill.dabs(g, [-172, -60, 344, 60], ['#b0563c', '#5a2420', '#c98a5c'], 60, { size: [10, 26], ang: 0, turn: 0.2, a: 0.0, seed: 4 }); Quill.shade(g, T1, '#3a1614', { a: 0.5, ang: 0.8 }); Quill.ink(g, T1, 1, INK, { seed: 5 }); N.knot(g, 0, 330, 0, 2.9, 1.7, '#d3ab5c', { n: 34, rim: 1, at: v => { const x = -165 + v * 330; return [x, f(x, 0.43), Math.atan2(f(x + 3, 0.43) - f(x - 3, 0.43), 6)]; } }); }
    for (const x of A.OARS) { Quill.fill(g, N.ell(x, r(x) + 13, 4.4), '#241712'); Quill.ink(g, N.ell(x, r(x) + 13, 5), 1.8, '#5b4030', { even: true }); }
    c = Quill.glue(g); Quill.ink(c, hull, 1.9, INK, { seed: 8 });
    // the rail, bound with rope where the shields hang; the keel
    const cap = strip2(x => r(x) - 3.4, x => r(x) + 2.6, -175, 176); N.form(c, cap, '#a9774b', { w: 1.4, ang: 0, turn: 0.04, seed: 6, shade: 0.5 }); Quill.line(c, along(x => r(x) - 1.8, -170, 172), 1.3, rgbaOf('#f0cf9c', 0.8), { smooth: true }); Quill.line(c, along(x => r(x) + 5, -168, 168), 2.6, INK, { smooth: true, a: 0, b: 0 }); Quill.line(c, along(x => r(x) + 5, -168, 168), 1.5, '#b99a6a', { smooth: true, a: 0, b: 0 });
    // the steering oar on its withy
    N.form(c, N.tube([-140, -84, -152, -34, -160, 12], 2.8), '#8d6242', { w: 1.2, seed: 9 }); N.form(c, N.d('M-154 -14 L-162 -12 C-172 6 -172 24 -166 34 L-156 30 C-152 14 -150 0 -154 -14 Z'), '#7a5236', { w: 1.4, ang: 1.5, seed: 10 }); Quill.lines(c, [[-151, -52, -144, -46], [-152, -48, -145, -42]], 2, '#b99a6a', {});
  }, 1.6);
  A.OARS = [-104, -66, -28, 30, 68, 106];
  // the carved head on the stem, gilt and red in its grooves
  const dragon = A.dragon = c => {
    c.save(); c.translate(198, -166); c.rotate(-0.06); const oak = '#94643f', gilt = N.GILT, red = '#a23f30';
    // horns curl back behind the ear
    N.form(c, N.tube([-6, -18, -20, -36, -38, -40, -50, -30, -46, -19, -37, -22], u => 6 * (1 - u * 0.75)), gilt, { w: 1.4, seed: 2 }); N.form(c, N.tube([-10, -6, -28, -16, -42, -8, -38, 2], u => 5 * (1 - u * 0.7)), red, { w: 1.2, seed: 3 });
    const throat = N.d('M0 4 L40 -2 L44 8 L10 16 Z'); Quill.fill(c, throat, '#4a1a18');
    const jaw = N.d('M-10 10 C-2 6 8 10 20 13 C32 15 42 12 50 6 C56 4 58 10 52 16 C40 25 20 27 4 26 C-8 26 -16 18 -10 10 Z'); N.form(c, jaw, oak, { w: 1.6, seed: 4, shade: 0.6 });
    N.form(c, N.tube([14, 9, 30, 6, 44, 4, 56, 7, 62, 2, 58, -3], u => 3.4 * (1 - u * 0.55)), red, { w: 1.1, seed: 5 }); for (const [x, y] of [[22, 12.4], [31, 13], [40, 11.4]]) N.form(c, N.poly([x - 3, y + 1, x + 3, y, x + 0.6, y - 7]), '#e8dcc0', { w: 0.8 });
    const skull = N.d('M-20 24 C-28 6 -26 -14 -12 -25 C0 -34 18 -33 27 -23 C34 -18 42 -19 50 -23 C58 -27 66 -20 62 -12 C59 -5 50 -2 40 -1 C28 0 18 0 10 5 C2 12 -4 20 -6 30 Z'); N.form(c, skull, oak, { w: 1.8, seed: 6, shade: 0.62 });
    for (const [x, y] of [[20, -1], [29, -1.4], [38, -1.6], [47, -2.6], [54, -5]]) N.form(c, N.poly([x - 3.2, y - 0.6, x + 3.2, y - 0.8, x + 1, y + 8]), '#e8dcc0', { w: 0.8 });
    // the carver's lines: spirals on the cheek and the snout, a brow, scales on the neck
    Quill.carve(c, [N.coil(-6, 3, 9, 1.5, 0.6), N.coil(53, -15, 5, 1.2, 2.4), [30, -20, 40, -14, 50, -14], [26, -14, 36, -8, 48, -9]], 1.3, INK, { lite: '#e2b47c' }); Quill.lines(c, [N.coil(-6, 3, 7.2, 1.3, 0.9)], 1.2, gilt, { smooth: true });
    N.form(c, N.tube([-2, -20, 10, -28, 24, -25, 31, -17], u => 3.6 * (1 - Math.abs(u - 0.4))), gilt, { w: 1.1, seed: 7 }); const E1 = N.ell(13, -14, 7.4, 6.4); N.form(c, E1, '#e8d6a8', { w: 1.4 }); Quill.ink(c, N.ell(13, -14, 5.2, 4.4), 0.8, INK, {}); Quill.fill(c, N.ell(15, -14, 2.8, 3.6), '#1c1210'); Quill.fill(c, N.ell(16, -15.6, 0.9), '#fff6e0');
    c.restore();
  };
  // eight shields, no two alike
  for (let i = 0; i < 8; i++) pen('shield' + i, [-24, -24, 24, 24], c => { c.fillStyle = rgba('#1c1210', 0.4); c.beginPath(); c.arc(1.8, 3, 20.6, 0, TAU); c.fill(); N.shield(c, 20.4, i); }, 1.6);
  // the mast with its stays and shrouds: 0, 0 = the waterline as for the hull
  pen('rig', [-180, -300, 180, -24], c => {
    const r = rail, L = [], lash = []; for (const X of [-166, 164]) L.push([0, -262, X, r(X) - 2]); Quill.lines(c, L, 1.7, '#3f3028', { a: 0, b: 0, wob: 0.1 }); const S1 = []; for (const X of [-78, -64, -50, 50, 64, 78]) { S1.push([0, -250, X, r(X) - 9]); lash.push([X, r(X) - 12, X, r(X) - 3]); } Quill.lines(c, S1, 1.3, '#4a3a30', { a: 0, b: 0, wob: 0.1 }); Quill.lines(c, lash, 3.4, INK, { a: 0, b: 0 }); Quill.lines(c, lash, 2, '#b99a6a', { a: 0, b: 0 });
    c.save(); c.translate(0, -34); N.form(c, N.d('M-22 6 C-20 -6 -12 -12 -7 -14 L7 -14 C12 -12 20 -6 22 6 Z'), '#7a5338', { w: 1.4, seed: 4, ang: 0 }); c.restore(); N.form(c, N.tube([0, -36, 0.6, -150, 0, -266], u => 6.4 - u * 2.2, 0), '#9a6d48', { w: 1.6, ang: 1.57, turn: 0.04, seed: 5, shade: 0.6 }); for (const y of [-70, -104, -262, -246]) { const B = N.poly([-6.4, y - 4, 6.4, y - 4, 6.4, y + 4, -6.4, y + 4]); Quill.fill(c, B, '#b99a6a'); Quill.lines(c, [[-6, y - 1.6, 6, y - 2.4], [-6, y + 1.4, 6, y + 0.6]], 0.8, INK, {}); Quill.ink(c, B, 1, INK, {}); }
    N.form(c, N.ell(0, -268, 8, 3.4), '#8d6242', { w: 1.2 });
  });
  // sails of wool: stripes, and a serpent that bites its tail sewn on
  const worm = (col, ink = '#33201a') => c => { const Q = N.ell(0, 0, 35); Quill.fill(c, Q, '#eadcb8'); Quill.ink(c, Q, 1.6, ink, { seed: 3 }); const T1 = [], q = []; for (let i = 0; i < 26; i++) { const a = i * 0.2417; T1.push([Math.cos(a) * 32, Math.sin(a) * 32, Math.cos(a + 0.05) * 37, Math.sin(a + 0.05) * 37]); } Quill.lines(c, T1, 0.9, ink, {}); for (let i = 0; i <= 20; i++) { const a = -0.5 + i / 20 * 5.5; q.push(Math.cos(a) * 21, Math.sin(a) * 21); } const B = N.tube(q, u => 2 + 4.6 * Math.sin(Math.min(1, u * 1.3) * 1.57)); Quill.fill(c, B, col); Quill.ink(c, B, 1.2, ink, {}); N.knot(c, 0, 1, 0, 2.2, 1.2, '#eadcb8', { n: 9, rim: 0.4, at: v => { const a = 0.4 + v * 4; return [Math.cos(a) * 21, Math.sin(a) * 21, a + 1.57]; } });
    c.save(); c.translate(Math.cos(5) * 21, Math.sin(5) * 21); c.rotate(5 + 1.57); const H1 = N.d('M-6 -8 C4 -12 14 -10 20 -5 L12 -1 L21 4 C14 11 2 11 -6 7 Z'); Quill.fill(c, H1, col); Quill.ink(c, H1, 1.2, ink, {}); Quill.fill(c, N.ell(4, -4, 1.9), '#eadcb8'); c.restore(); Quill.line(c, N.coil(0, 0, 10, 1.7, 0.4), 2.4, col, { smooth: true, a: 0, b: 0.5 }); };
  for (const [key, col, stripe, sd] of [['red', '#e6d8b8', '#9c3b2e', 3], ['pip', '#ecdcb6', '#c9622c', 5], ['bo', '#dfe0d6', '#3f6594', 7], ['gold', '#eee0ba', '#c08d3c', 9]]) {
    const o = { col, stripe, seed: sd, belly: 0.6, patch: 0, mark: worm(stripe) }; pen('sail-' + key, [-114, -14, 134, 176], c => { SeaPen.sail(c, 204, 160, o); const T1 = []; for (let x = -92; x < 97; x += 15) T1.push([x, -6, x + 2, 5]); Quill.lines(c, T1, 2.2, INK, { a: 0, b: 0 }); Quill.lines(c, T1, 1.2, '#b99a6a', { a: 0, b: 0 }); });
    pen('furl-' + key, [-114, -14, 134, 40], c => { SeaPen.furled(c, 204, 17, col, sd); const T1 = []; for (let x = -84; x < 92; x += 24) T1.push([x, 1, x + 2, 8, x + 1, 14]); Quill.lines(c, T1, 6, rgbaOf(stripe, 0.85), { smooth: true, a: 0, b: 0.2 }); for (const x of [-96, 96]) N.form(c, N.d(`M${x - 5} 2 L${x + 6} 2 L${x + (x < 0 ? 4 : -2)} 34 L${x + (x < 0 ? -2 : -6)} 22 Z`), col, { w: 1.1, seed: 4 }); });
    if (key === 'red') pen('sail-torn', [-114, -14, 134, 176], c => SeaPen.sail(c, 204, 160, Object.assign({ torn: 0.55 }, o)));
  }
  pen('yard', [-116, -14, 116, 16], c => SeaPen.yard(c, 214, 11, 4, '#8d6242', 0));
  // the men and women at the oars: heads and shoulders above the shields, fists on the loom
  for (let i = 0; i < 5; i++) for (const m of ['row', 'fear', 'joy']) pen('crew' + i + m, [-36, -62, 38, 18], c => {
    const v = N.PEOPLE[i], w = 15 + v.b * 4, arm = (q, far) => { const T1 = N.tube(q.slice(0, 6), 5.4), F = N.tube(q.slice(4), [4, 3.4]); N.form(c, F, v.skin, { w: 1, ink: '#33201a' }); N.form(c, T1, far ? N.mix(v.tn, '#241a26', 0.3) : v.tn, { w: 1.2, seed: 3 }); N.hand(c, q[q.length - 2], q[q.length - 1], far ? 0.2 : 0.4, v.skin, 0.62, { open: m === 'fear' }); };
    if (m === 'row') arm([9, -6, 20, -1, 22, 0, 30, 0], 1); else if (m === 'joy') arm([11, -6, 24, -10, 24, -14, 27, -34], 1); else arm([10, -6, 21, -12, 19, -18, 12, -25], 1);
    const T1 = N.d(`M${-w} 18 C${-w - 2} 2 ${-w * 0.7} -8 -7 -9 L8 -9 C${w * 0.7} -8 ${w + 2} 2 ${w} 18 Z`); N.form(c, T1, v.tn, { w: 1.4, seed: i }); if (v.bd !== 'girl') { const F = Quill.shaggy(N.d(`M${-w * 0.86} 2 C${-w * 0.7} -11 ${w * 0.7} -11 ${w * 0.86} 1 C${w * 0.5} 7 ${-w * 0.5} 8 ${-w * 0.86} 2 Z`), 4, 2, 4); N.form(c, F, '#8d7558', { w: 1, seed: 5, mark: b => Quill.fur(c, [b[0], b[1], b[2], b[3]], ['#4f3928', '#c4ab84'], 40, x => 1.57 - x * 0.03, { l0: 3, l1: 7, w: 0.7 }) }); }
    c.save(); c.translate(1, -21); c.scale(0.84, 0.84); N.face(c, v, m, { look: m === 'fear' ? [0.9, -0.3] : [0.6, 0] }); c.restore();
    if (m === 'row') arm([-9, -4, -2, 6, 4, 7, 17, 6], 0); else if (m === 'joy') arm([-12, -3, -24, -8, -25, -13, -26, -34], 0); else arm([-12, -3, -21, -10, -20, -16, -13, -26], 0);
  }, 1.7);
  // the lookout: a puffin with an iron cap
  for (const m of ['', '!']) pen('puffin' + m, [-22, -40, 24, 6], c => {
    const e = '#1d1b20'; Quill.lines(c, [[-3, -1, -3, -7], [3, -1, 3, -7], [-6, -0.6, 0, -0.6], [0.6, -0.6, 7, -0.6]], 1.9, '#c9693a', { a: 0, b: 0 }); if (m) N.form(c, N.tube([-6, -15, -14, -21, -19, -12], u => 4 * (1 - u * 0.6)), '#2f2d36', { w: 1 });
    N.form(c, N.d('M-9 -8 C-12 -20 -6 -26 2 -26 C10 -25 12 -12 7 -5 C2 -1 -6 -2 -9 -8 Z'), '#34323b', { w: 1.3, seed: 2 }); Quill.fill(c, N.d('M3 -20 C10 -18 11 -8 6 -5 C0 -3 -2 -8 0 -14 Z'), '#ece6d8'); if (!m) N.form(c, N.d('M-9 -17 C-4 -18 0 -12 -3 -5 C-8 -3 -12 -8 -9 -17 Z'), '#26242c', { w: 1, seed: 3 }); N.form(c, N.d('M-6 -25 C-7 -33 8 -34 11 -27 C12 -20 6 -17 0 -18 C-4 -19 -6 -22 -6 -25 Z'), '#34323b', { w: 1.2 }); Quill.fill(c, N.ell(5.4, -24.4, 5, 4.6), '#ece6d8'); Quill.shade(c, N.ell(5.4, -24.4, 5, 4.6), '#8a8478', { a: 0.4 });
    const bill = m ? N.d('M9 -28 C16 -30 20 -28 21 -25 L11 -23 L19 -18 C15 -16 11 -17 8.4 -20 Z') : N.d('M9 -28.6 C16 -29 20 -25 19.4 -21 C15 -19 11 -19.4 8.4 -20.6 Z'); N.form(c, bill, '#c9562f', { w: 1.1 }); Quill.lines(c, [[11.6, -28, 11, -20]], 1.6, '#d9b566', { a: 0, b: 0 }); Quill.fill(c, N.ell(5.6, -25, m ? 2 : 1.4, m ? 2.2 : 1.6), e); Quill.fill(c, N.ell(6.1, -25.6, 0.5), '#fff'); N.form(c, N.d('M-6.6 -27 C-5 -36 9 -37 11 -29 C6 -30.4 -2 -30 -6.6 -27 Z'), '#8b9296', { w: 1.1 }); Quill.lines(c, [[2.6, -35, 3, -30]], 1.3, '#b08f4c', {});
  }, 1.7);
  // an oar, its handle's end at 0, 0
  pen('oar', [-4, -8, 90, 8], c => { N.form(c, N.tube([0, 0, 34, 0.4, 66, 0], 2.3), '#a9774b', { w: 1.1, ang: 0, turn: 0.04, seed: 3 }); N.form(c, N.d('M58 -2 C64 -6 78 -6.4 86 -4 C88 0 88 2 86 4 C78 6.4 64 6 58 2 Z'), '#b98855', { w: 1.2, ang: 0, turn: 0.05, seed: 4 }); Quill.lines(c, [[60, 0, 84, 0]], 0.8, rgba(INK, 0.6), {}); Quill.lines(c, [[75, -5.6, 75, 5.6], [78, -5.6, 78, 5.6]], 1.5, '#9c3b2e', { a: 0, b: 0 }); }, 1.6);
  // where the oars go in: a stroke for phase u (0..1), the blade back and forth, in and out
  const oar = (x, u, up) => { const y = rail(x) + 13, a = up ? -0.16 : 0.92 + Math.cos(u * TAU) * 0.42, lift = up ? 0 : Math.max(0, Math.sin(u * TAU)) * 0.34, dx = up ? -61 : -Math.cos(a) * 63 + 8, dy = up ? -10 : Math.sin(a) * 70 * (1 - lift * 0.5) - lift * 26, sp = A.sprite('oar'); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(Math.hypot(dx, dy) / 72, 1); blitSprite(sp, 0, 0); ctx.restore(); };
  A.ship = (x, y, o = {}) => {
    const t = o.t || 0, f = o.sail === undefined ? 1 : o.sail, both = !o.back && !o.front, wind = Math.sin(t * 2.1) * 0.5 + Math.sin(t * 5.3) * 0.25; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s) ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    if (o.back || both) {
      const yy = -246 + (1 - f) * 34, k = Math.max(0.3, f), cloth = o.cloth || 'red'; A.put('ship-back', 0, 0); A.put('rig', 0, 0);
      ctx.save(); ctx.translate(0, yy); if (o.glass) ctx.globalAlpha *= 1 - o.glass; if (f > 0.34) { ctx.transform(1, 0, (0.05 + wind * 0.03) * f + (o.skew || 0), 1, 0, 0); A.put('sail-' + (o.torn ? 'torn' : cloth), 0, 3, { sy: k * (1 + wind * 0.02) }); } else A.put('furl-' + cloth, 0, 2, { sy: 0.7 + f + Math.abs(wind) * 0.1 }); ctx.restore(); A.put('yard', 0, yy - 3);
      A.live(c => { const L = [[92 + (0.05 + wind * 0.03) * f * 150, yy + (f > 0.34 ? 158 * f : 30), 124, rail(124) - 6], [-94 + (0.05 + wind * 0.03) * f * 150, yy + (f > 0.34 ? 160 * f : 30), -128, rail(-128) - 6]]; c.lineWidth = 1.7; c.strokeStyle = '#3f3028'; c.beginPath(); for (const [a, b, d, e] of L) { c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, (b + e) / 2 + 5, d, e); } c.stroke(); });
      A.put('puffin' + (o.mood === 'fear' ? '!' : ''), 0, -270, { flip: o.look < 0, rot: wind * 0.1 }); if (o.pennant !== false) A.live(c => { const F = o.flag || '#b5512f', w = i => Math.sin(i * 0.8 - t * 11) * i * 0.6; c.fillStyle = hexOf(F); c.strokeStyle = INK; c.lineWidth = 1.3; c.beginPath(); c.moveTo(4, -260); for (let i = 0; i <= 8; i++) c.lineTo(4 + i * 7, -262 + w(i) - 4 + i * 0.3); c.lineTo(50, -262 + w(7) + 1); for (let i = 8; i >= 0; i--) c.lineTo(4 + i * 7, -262 + w(i) + 6 - i * 0.4); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 0.9; c.beginPath(); for (let i = 1; i < 7; i++) c.lineTo(4 + i * 7, -261 + w(i) + 1); c.stroke(); });
      if (o.crew !== false) [-96, -60, -25, 34, 72].forEach((X, i) => { if (i < (o.skip || 0)) return; const u = o.row === null || o.row === undefined ? 0 : Math.sin((o.row + i * 0.012) * TAU), j = o.mood === 'joy' ? -Math.abs(Math.sin(t * 7 + i)) * 7 : o.mood === 'fear' ? Math.sin(t * 34 + i * 2) * 1.4 : 0; A.put('crew' + i + (o.mood || 'row'), X + u * 6, rail(X) - 13 + j, { rot: u * 0.12, flip: (o.look || 1) < 0 }); });
    }
    if (o.front || both) {
      A.put('ship-hull', 0, 0); if (o.crew !== false) A.put('gangway', 0, 0); const none = o.row === null || o.row === undefined; if (o.oars !== false) A.OARS.forEach((X, i) => oar(X, (o.row || 0) + i * 0.012, none)); for (let i = 0; i < 8; i++) if (!o.shields || o.shields[i]) { const X = -126 + i * 36; A.put('shield' + i, X, rail(X) + 10, { rot: Math.sin(t * 3 + i) * 0.05 }); }
    }
    ctx.restore();
  };

  /* ---------- the serpent ---------- */
  const SK = { back: '#27463f', side: '#4c7a62', lite: '#8caa7a', belly: '#d8c496', bellyD: '#94734f', fin: '#b0583f', finD: '#6c2a2c', edge: '#142326', horn: '#d6c49c' };
  A.SK = SK;
  // one slice of it, 44 long and 150 thick, its back up. The edge towards the tail is free: rows of scales, below them a plate
  // of the belly. The next slice lies on its front. 0 plain, 1 scarred, 2 with barnacles, 3 with weed
  for (let v = 0; v < 4; v++) pen('seg' + v, [-32, -82, 36, 82], c => {
    const R = Brush.rng(31 + v), rows = 8, y0 = -76, y1 = 32, hh = (y1 - y0) / rows, q = [30, -75, -16, -75]; const yy = i => { const u = i / rows; return y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos(3.1416 * Math.pow(u, 0.86) * 0.93)) / 0.989; };
    const tips = dx => { const L = []; for (let i = 0; i < rows; i++) { const a = yy(i), b = yy(i + 1), m = (a + b) / 2; L.push([dx + 8, a, dx - 1, a + (b - a) * 0.16, dx - 6, m, dx, a + (b - a) * 0.86, dx + 8, b]); } return L; };
    const E0 = tips(-22); for (const l of E0) { const e = Quill.curve(l); for (let i = 0; i < e.length; i += 2) q.push(e[i], e[i + 1]); } q.push(-14, 34, -23, 46, -23, 62, -15, 75, 30, 75); const P1 = N.poly(q);
    c.save(); c.translate(-3.6, 2); c.globalAlpha = 0.42; Quill.fill(c, P1, SK.edge); c.restore();
    c.save(); P1.on(c); c.clip(); const g = c.createLinearGradient(0, -75, 0, 34); [[0, N.mix(SK.back, SK.edge, 0.6)], [0.16, SK.back], [0.42, SK.side], [0.62, SK.lite], [0.8, SK.side], [1, N.mix(SK.side, SK.edge, 0.4)]].forEach(([u, a]) => g.addColorStop(u, a)); c.fillStyle = g; c.fillRect(-40, -80, 80, 114); const g2 = c.createLinearGradient(0, 32, 0, 75); [[0, '#efe0b8'], [0.3, SK.belly], [0.75, SK.bellyD], [1, '#553f38']].forEach(([u, a]) => g2.addColorStop(u, a)); c.fillStyle = g2; c.fillRect(-40, 33, 80, 44);
    Quill.dabs(c, [-32, -74, 64, 104], [SK.lite, SK.back, '#6f8f5e', '#2f5a56', '#a7a468'], 34, { size: [9, 22], ang: 0.1, turn: 0.5, a: 0.3, seed: v + 3 }); Quill.dabs(c, [-32, 36, 64, 38], ['#f2e6c4', '#7c5f48', '#b99a68'], 14, { size: [10, 24], ang: 0, turn: 0.2, a: 0.34, seed: v + 5 });
    // three rows of scales: a pen edge, a lick of light on each, dark where one lies over the next
    const D = [], Li = [], Ri = []; [-3.6, 14.8].forEach((dx, j) => { for (let i = 0; i < rows; i++) { const a = yy(i + (j ? 0 : 0.5)), b = yy(Math.min(rows, i + (j ? 1 : 1.5))), m = (a + b) / 2; if (b - a < 1) continue; D.push([dx + 9, a, dx, a + (b - a) * 0.14, dx - 6, m, dx, a + (b - a) * 0.86, dx + 9, b]); Li.push([dx - 2, a + (b - a) * 0.3, dx + 3, a + (b - a) * 0.22, dx + 9, a + (b - a) * 0.3]); Ri.push([dx + 1, m, dx + 10, m + 0.6]); } }); for (let i = 0; i < rows; i++) { const a = yy(i), b = yy(i + 1); Li.push([-22, a + (b - a) * 0.3, -17, a + (b - a) * 0.22, -11, a + (b - a) * 0.3]); Ri.push([-19, (a + b) / 2, -10, (a + b) / 2 + 0.6]); }
    Quill.lines(c, D.map(l => l.map((k, i) => (i & 1 ? k + 1.2 : k - 2))), 2.6, rgba(SK.edge, 0.4), { smooth: true, a: 0, b: 0 }); Quill.lines(c, D, 1.3, SK.edge, { smooth: true, a: 0.06, b: 0.06, seed: v }); Quill.lines(c, Li, 1.5, rgbaOf('#d8e0a8', 0.55), { smooth: true, seed: 3 }); Quill.lines(c, Ri, 0.7, rgba(SK.edge, 0.5), { seed: 4 });
    // plates of the belly, the seam along the flank, the round of the body in hatching
    Quill.lines(c, [[-6, 34, -12, 50, -5, 75], [12, 34, 6, 50, 13, 75]], 1.4, rgba('#3a2a24', 0.85), { smooth: true, a: 0, b: 0 }); Quill.lines(c, [[-20, 40, -10, 39], [-2, 40, 8, 39], [14, 40, 28, 39]], 1.6, rgbaOf('#fff4d4', 0.6), { smooth: true }); Quill.line(c, [-24, 33, 32, 33.5], 2.2, SK.edge, { a: 0, b: 0 }); Quill.hatch(c, [-34, -76, 68, 30], { ang: 0.7, gap: 3.6, len: 10, w: 0.9, col: SK.edge, a: 0.5, seed: v, dens: (x, y) => clamp((-50 - y) / 24, 0, 0.8) }); Quill.hatch(c, [-34, 48, 68, 28], { ang: 0.7, gap: 3.4, len: 10, w: 0.9, col: '#3a2a24', a: 0.55, seed: v + 1, dens: (x, y) => clamp((y - 54) / 20, 0, 0.85) });
    if (v === 1) { Quill.carve(c, [[-14, -38, -2, -22, 8, -4], [-8, -42, 5, -26, 15, -9]], 1.8, SK.edge, { lite: '#d8b0a0' }); Quill.lines(c, [[-10, -28, -4, -32], [-4, -18, 3, -23], [3, -8, 9, -13]], 1, rgba(SK.edge, 0.8), {}); }
    if (v === 2) for (let i = 0; i < 6; i++) { const x = R(-12, 12), y = R(-6, 28), r = R(2.6, 5); const B = N.poly([x - r, y + r * 0.7, x - r * 0.5, y - r * 0.7, x + r * 0.5, y - r * 0.7, x + r, y + r * 0.7]); N.form(c, B, '#cfc8b4', { w: 0.9, seed: i }); Quill.fill(c, N.ell(x, y - r * 0.6, r * 0.42, r * 0.2), '#3a3230'); Quill.lines(c, [[x - r * 0.3, y - r * 0.5, x - r * 0.5, y + r * 0.6], [x + r * 0.3, y - r * 0.5, x + r * 0.5, y + r * 0.6]], 0.6, INK, {}); }
    if (v === 3) { const W1 = []; for (let i = 0; i < 9; i++) { const x = R(-16, 16); W1.push([x, -74, x + R(-3, 3), -62, x + R(-6, 6), R(-54, -36)]); } Quill.lines(c, W1, i => 2.4 + (i % 3) * 0.6, SK.edge, { smooth: true, a: 0, b: 0.5 }); Quill.lines(c, W1, i => 1.4 + (i % 3) * 0.6, '#7d8a45', { smooth: true, a: 0, b: 0.5 }); }
    c.restore(); Quill.lines(c, E0, 1.8, SK.edge, { smooth: true, a: 0, b: 0, seed: v }); Quill.line(c, [-14, 34, -23, 46, -23, 62, -15, 75], 1.7, '#3a2a24', { smooth: true, a: 0, b: 0 }); Quill.lines(c, [[-17, -75.4, 32, -75.4], [-15, 75.4, 32, 75.4]], 2.6, SK.edge, { a: 0, b: 0, wob: 0.2 });
  }, 1.4);
  // skin stretched between spines, torn at its edge: the comb along the back, and the fan of the tail
  const web = (c, root, rays, sd, w = 2.4) => { const q = []; rays.forEach(([x, y], i) => { q.push(x, y); const n = rays[i + 1]; if (n) { const mx = (x + n[0]) / 2, my = (y + n[1]) / 2, bx = root(i + 0.5), k = 0.26 + 0.12 * ((i + sd) % 2); q.push(mx + (bx[0] - mx) * k, my + (bx[1] - my) * k); } }); const m = rays.length - 1, a = root(m), b = root(0), P1 = N.poly([...q, a[0], a[1], b[0], b[1]]); Quill.form(c, P1, SK.fin, { w: 1.6, seed: sd, ink: '#33141a', shade: 0.6, k: 0.6 }); const V1 = [], R = Brush.rng(sd); rays.forEach(([x, y], i) => { const [bx, by] = root(i); for (let j = 0; j < 3; j++) { const u = R(0.2, 0.8), d = j & 1 ? 1 : -1, px = bx + (x - bx) * u, py = by + (y - by) * u; V1.push([px, py, px + d * R(3, 8), py + R(-5, 3)]); } }); Quill.lines(c, V1, 0.7, rgba('#33141a', 0.6), { smooth: true, seed: sd }); for (let i = 0; i < rays.length; i++) { const [x, y] = rays[i], [bx, by] = root(i), T1 = N.tube([bx, by, (x + bx) / 2 + (y - by) * 0.05, (y + by) / 2 - (x - bx) * 0.05, x, y], u => w * (1 - u * 0.75)); N.form(c, T1, '#8c4636', { w: 1.1, ink: '#33141a', seed: i }); } };
  pen('fin', [-48, -76, 48, 18], c => web(c, i => [-30 + i * 16, 12], [[-36, -66], [-13, -58], [9, -45], [27, -28], [40, -4]], 3));
  pen('fluke', [-26, -72, 118, 72], c => { web(c, i => [-8 + i * 1.5, -14 + i * 4.6], [[42, -62], [84, -52], [108, -26], [96, 0], [108, 28], [84, 53], [42, 62]], 4, 3); N.form(c, N.d('M-24 -14 C-8 -16 14 -10 34 0 C14 10 -8 16 -24 14 Z'), SK.side, { w: 1.8, ink: SK.edge, seed: 5 }); Quill.lines(c, [[-14, -10, -8, 0, -14, 10], [-2, -9, 4, 0, -2, 9], [10, -6, 15, 0, 10, 6]], 1.2, SK.edge, { smooth: true }); });
  // a scale of gold among the green ones
  const scale = c => { const P1 = N.d('M-14 -15 C-6 -20 6 -20 14 -15 C16 0 10 13 0 21 C-10 13 -16 0 -14 -15 Z'); N.form(c, P1, '#d9a83e', { w: 2, seed: 3, ink: '#4a2a12', shade: 0.6 }); Quill.ink(c, N.d('M-9 -11 C-4 -14 4 -14 9 -11 C10 0 6 8 0 14 C-6 8 -10 0 -9 -11 Z'), 1, '#6a4018', {}); Quill.line(c, N.coil(0, -2, 6, 1.4, 0.4), 1.4, '#6a4018', { smooth: true }); N.gleam(c, [4, -14, 10, -10, 11, -2], 2.4, 0.9, '#fff8da'); };
  pen('glowhud', [-19, -23, 19, 25], scale);
  pen('glow', [-40, -40, 40, 40], c => { const g = c.createRadialGradient(0, 0, 6, 0, 0, 36); g.addColorStop(0, 'rgba(255,226,140,0.42)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(-40, -40, 80, 80); const L = []; for (let i = 0; i < 12; i++) { const a = i * 0.5236; L.push([Math.cos(a) * 25, Math.sin(a) * 25, Math.cos(a) * (i & 1 ? 30 : 35), Math.sin(a) * (i & 1 ? 30 : 35)]); } Quill.lines(c, L, 1.5, 'rgba(255,240,190,0.85)', {}); scale(c); });
  // the same line cut into slices that overlap, counted from the head so that they swim along with it
  A.slices = (pts, R) => {
    let all = 0; for (let i = 1; i < pts.length; i++) all += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const out = [pts[pts.length - 1]]; let gone = 0, next = 0.5 * R(1);
    for (let i = pts.length - 1; i > 0; i--) { const [x, y] = pts[i], [a, b] = pts[i - 1], l = Math.hypot(a - x, b - y) || 0.001; while (next <= gone + l) { const u = (next - gone) / l; out.push([x + (a - x) * u, y + (b - y) * u]); next += Math.max(5, 0.5 * R(clamp(1 - next / all, 0, 1))); } gone += l; }
    return out.reverse();
  };
  const KIND = [0, 0, 1, 0, 3, 0, 0, 2, 0, 0, 3, 0, 0, 0, 2];
  A.body = (pts, r, o = {}) => {
    if (pts.length < 2) return; const R = typeof r === 'function' ? r : () => r, seg = [0, 1, 2, 3].map(v => A.sprite('seg' + v)), ph = o.flow || 0; if (o.flow === undefined) pts = A.slices(pts, R); const n = pts.length; if (n < 2) return; ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a;
    const at = i => { const [x, y] = pts[i], [a, b] = pts[Math.min(n - 1, i + 1)], [e, f] = pts[Math.max(0, i - 1)]; return [x, y, Math.atan2(b - f, a - e), R(i / (n - 1)) / 75]; }, no = i => (o.flow === undefined ? n - 1 - i : i) + (ph | 0);
    if (o.fins !== false) for (let i = 0; i < n; i++) if (no(i) % 3 === 0) { const [x, y, a, k] = at(i); ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (o.under) ctx.scale(1, -1); ctx.scale(k, k); ctx.translate(0, -70); ctx.rotate(-0.12); A.put('fin', 0, 0, { s: 0.92 }); ctx.restore(); }
    for (let i = 0; i < n; i++) { const [x, y, a, k] = at(i); ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (o.under) ctx.scale(1, -1); ctx.scale(k, k); blitSprite(seg[KIND[no(i) % 15]], 0, 0); ctx.restore(); } ctx.restore();
  };
  // a loop of it over the water: from x0 to x1, top H over the line y (points, the way it swims)
  A.loop = (x0, x1, y, H0, r, flow = 0) => { const n = Math.max(8, Math.round((Math.abs(x1 - x0) * 0.6 + H0 * 1.8) / (r * 0.44))), out = []; for (let i = -1; i <= n + 1; i++) { const u = (i + (flow % 1)) / n, a = Math.PI * clamp(u, -0.12, 1.12); out.push([(x0 + x1) / 2 - Math.cos(a) * (x1 - x0) / 2, y - Math.sin(a) * H0]); } return out; };

  const fang = (c, x, y, w, h, lean = 0, sd = 1) => { const T1 = N.poly([x - w, y, x - w * 0.62 + lean * 0.3, y + h * 0.5, x + lean, y + h, x + w * 0.7 + lean * 0.4, y + h * 0.42, x + w, y]); N.form(c, T1, '#e6dab8', { w: 1.2, seed: sd, ink: '#3a2a20' }); Quill.lines(c, [[x + w * 0.2, y + h * 0.1, x + w * 0.3 + lean * 0.4, y + h * 0.55]], 0.7, 'rgba(90,64,40,0.6)', {}); };
  pen('jaw', [-64, -44, 180, 92], c => {
    // beard of spines and a rag of weed, the flesh of the mouth, the tongue, teeth, then the bone of the jaw before them
    for (const [x, y, l, k] of [[-14, 38, 30, 0], [14, 42, 40, 1], [44, 42, 34, 0], [74, 38, 26, 1], [100, 32, 20, 0]]) N.form(c, N.tube([x, y - 4, x - 7, y + l * 0.55, x - 19 - k * 4, y + l], u => 5 * (1 - u * 0.86)), k ? SK.finD : SK.fin, { w: 1.3, ink: '#33141a', seed: x });
    const flesh = N.d('M-20 -8 Q60 12 152 0 Q146 16 90 22 Q20 24 -20 8 Z'); N.form(c, flesh, '#7c2c34', { w: 1.2, ink: '#33141a' }); const Tn = N.d('M6 8 C40 -12 84 0 108 3 C126 6 138 -4 148 -13 C142 0 146 4 156 3 C142 14 126 15 104 15 C60 20 24 20 6 8 Z'); N.form(c, Tn, '#b45a58', { w: 1.4, ink: '#33141a', seed: 3 }); Quill.lines(c, [[22, 7, 60, 5, 104, 9, 128, 8]], 1.1, 'rgba(80,22,30,0.7)', { smooth: true });
    for (const [x, y, h] of [[30, 13, 17], [50, 16, 23], [72, 17, 17], [94, 16, 25], [116, 13, 18], [136, 9, 28], [152, 6, 16]]) fang(c, x, y, 6, -h, -2, x);
    const J = N.d('M-48 -4 C-30 -14 -10 0 14 10 C60 20 110 18 142 6 C160 0 172 6 168 16 C158 32 130 38 100 42 C60 50 10 46 -20 38 C-44 32 -58 14 -48 -4 Z'); N.form(c, J, SK.belly, { w: 2.2, ink: SK.edge, seed: 4, shade: 0.66 });
    N.inside(c, J, () => { const g = c.createLinearGradient(0, 0, 0, 46); g.addColorStop(0, rgba(SK.side, 0.95)); g.addColorStop(0.36, rgba(SK.side, 0.75)); g.addColorStop(0.62, rgba(SK.side, 0)); c.fillStyle = g; c.fillRect(-64, -20, 240, 70); Quill.dabs(c, [-50, 4, 210, 20], [SK.lite, SK.back, '#6f8f5e'], 26, { size: [10, 26], ang: 0.05, turn: 0.4, a: 0.34, seed: 6 }); const L = []; for (let x = -26; x < 150; x += 17) L.push([x, 24, x + 6, 33, x + 2, 48]); Quill.lines(c, L, 1.2, 'rgba(58,42,36,0.75)', { smooth: true }); });
    Quill.line(c, [-40, 12, 0, 22, 60, 29, 120, 25, 160, 14], 1.4, rgba(SK.edge, 0.7), { smooth: true }); for (const [x, y] of [[20, 21], [42, 24], [64, 25], [86, 24], [108, 21], [128, 17]]) { Quill.fill(c, N.ell(x, y, 1.6), SK.edge); } Quill.line(c, [18, 12, 70, 19, 130, 12, 160, 4], 1.5, rgbaOf('#d8e0a8', 0.6), { smooth: true });
  }, 1.3);
  pen('skull', [-160, -196, 200, 64], c => {
    const E = SK.edge;
    // the frill at its nape, horns grown in rings
    web(c, i => [-46 + i * 5, -52 + i * 15], [[-146, -108], [-128, -66], [-120, -34], [-96, -8], [-66, 14]], 6, 3.6);
    const horn = (q, w, col, sd) => { const T1 = N.tube(q, u => w * (1 - u * 0.88)); N.form(c, T1, col, { w: 1.9, ink: '#2f2219', seed: sd, shade: 0.6 }); const e = Quill.dense(Quill.curve(q), 6), L = []; for (let i = 2; i < e.length / 2 - 3; i += 1) { const a = Math.atan2(e[i * 2 + 3] - e[i * 2 - 1], e[i * 2 + 2] - e[i * 2 - 2]), u = i / (e.length / 2), h = w * (1 - u * 0.88) * 0.94; L.push([e[i * 2] + Math.sin(a) * h, e[i * 2 + 1] - Math.cos(a) * h, e[i * 2] + Math.cos(a) * 2.6, e[i * 2 + 1] + Math.sin(a) * 2.6, e[i * 2] - Math.sin(a) * h, e[i * 2 + 1] + Math.cos(a) * h]); } Quill.lines(c, L, 1, 'rgba(58,40,26,0.7)', { smooth: true, a: 0.1, b: 0.4 }); };
    horn([-6, -94, -34, -112, -60, -136, -70, -178], 12, '#a8936c', 3); horn([-26, -82, -62, -96, -92, -122, -98, -166, -84, -184], 15, SK.horn, 4); horn([-46, -54, -78, -62, -102, -56, -116, -40], 8, SK.horn, 5);
    for (const [q, w] of [[[62, -84, 66, -98, 58, -110], 7], [[86, -76, 92, -90, 86, -102], 6.4], [[110, -74, 117, -86, 113, -96], 5.6], [[134, -75, 140, -84, 138, -92], 4.8]]) N.form(c, N.tube(q, u => w * (1 - u * 0.9)), SK.fin, { w: 1.3, ink: '#33141a', seed: w * 3 | 0 });
    // upper gum and teeth under the lip
    const gum = N.d('M44 -18 Q90 -12 124 -14 Q156 -14 182 -26 Q176 -6 150 -3 Q100 5 52 0 Q26 0 6 14 Q18 -14 44 -18 Z'); N.form(c, gum, '#8a3a3e', { w: 1.3, ink: '#33141a' }); for (const [x, y, h] of [[32, -4, 15], [52, -2, 22], [74, -1, 16], [96, -2, 24], [118, -3, 16], [142, -5, 30], [163, -10, 18]]) fang(c, x, y - 3, 6.6, h, -3, x);
    const H = N.d('M-64 42 C-88 6 -84 -36 -58 -62 C-36 -88 -8 -106 22 -106 C44 -106 58 -96 72 -88 C92 -80 110 -84 126 -82 C142 -90 158 -86 168 -78 C184 -70 194 -50 184 -28 C180 -16 168 -12 156 -11 C128 -10 104 -13 82 -14 C64 -15 48 -18 34 -14 C20 -8 14 2 6 14 C-8 34 -30 52 -64 42 Z'); N.form(c, H, SK.side, { w: 2.6, ink: E, seed: 5, shade: 0.7, k: 0.6 });
    N.inside(c, H, () => {
      const g = c.createLinearGradient(40, -110, 10, 30); [[0, rgba(SK.back, 0.85)], [0.34, rgba(SK.back, 0.2)], [0.55, rgba(SK.lite, 0.5)], [0.75, rgba(SK.lite, 0.16)], [1, rgba(E, 0.55)]].forEach(([u, a]) => g.addColorStop(u, a)); c.fillStyle = g; c.fillRect(-100, -120, 300, 180); Quill.dabs(c, [-84, -104, 270, 140], [SK.lite, SK.back, '#6f8f5e', '#2f5a56', '#a7a468'], 90, { size: [12, 34], ang: 0.2, turn: 0.6, a: 0.28, seed: 7 });
      // scales on the cheek and the nape, small ones on the snout
      const L = [], G = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { const x = -82 + i * 15 + (j & 1 ? 7 : 0), y = -66 + j * 12; if (x > 18 - Math.abs(y + 6) * 0.2 || Math.hypot(x - 32, y + 62) < 40) continue; L.push([x + 6, y - 6, x - 2, y - 4, x - 6, y, x - 2, y + 4, x + 6, y + 6]); G.push([x - 2, y - 2.6, x + 4, y - 3.4]); } for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const x = 78 + i * 12 + (j & 1 ? 6 : 0), y = -72 + j * 10 + i * 0.8; if (x > 150 && y > -74 && y < -48) continue; L.push([x + 4, y - 4, x - 3, y, x + 4, y + 4]); G.push([x, y - 2, x + 4, y - 2.6]); } Quill.lines(c, L, 1.2, rgba(E, 0.8), { smooth: true, a: 0.05, b: 0.1, seed: 4 }); Quill.lines(c, G, 1.3, rgbaOf('#d8e0a8', 0.5), { seed: 6 });
      Quill.hatch(c, [-90, 0, 120, 50], { ang: 0.7, gap: 4, len: 13, w: 1.1, col: E, a: 0.5, seed: 4, dens: (x, y) => clamp((y - 2 + (x + 60) * 0.1) / 40, 0, 0.8) });
    });
    // the lip, a crease behind the mouth, the nostril, wrinkles, an old scar over the snout
    Quill.line(c, [10, 10, 22, -8, 40, -18, 84, -19, 130, -15, 164, -17, 182, -30], 2.4, rgba(E, 0.85), { smooth: true, a: 0.1, b: 0.3 }); Quill.line(c, [40, -23, 84, -24, 130, -20, 162, -22], 1.6, rgbaOf('#d8e0a8', 0.7), { smooth: true }); N.form(c, N.d('M150 -66 C156 -76 170 -74 176 -62 C170 -58 156 -58 150 -66 Z'), SK.edge, { w: 1.4, ink: E }); Quill.line(c, [144, -66, 152, -80, 170, -80, 180, -66], 3, SK.lite, { smooth: true }); Quill.line(c, [142, -64, 150, -80, 170, -82, 182, -66], 1.3, E, { smooth: true });
    Quill.lines(c, [[72, -66, 84, -54, 98, -50], [70, -56, 80, -44, 92, -40], [-10, -28, 2, -22, 18, -24], [-14, -18, 0, -10, 14, -13], [-54, 30, -40, 20, -34, 8]], 1.5, rgba(E, 0.8), { smooth: true }); Quill.carve(c, [[104, -78, 112, -58, 126, -40], [112, -80, 121, -61, 134, -44]], 2, E, { lite: '#d8b0a0' });
    for (const [x, y, r] of [[-60, -20, 5], [-52, -12, 4], [-64, -8, 4.4], [-50, 0, 3.4]]) { N.form(c, N.poly([x - r, y + r * 0.7, x - r * 0.5, y - r * 0.8, x + r * 0.5, y - r * 0.8, x + r, y + r * 0.7]), '#cfc8b4', { w: 1, seed: x + 90 }); Quill.fill(c, N.ell(x, y - r * 0.6, r * 0.4, r * 0.2), '#3a3230'); }
    // the hollow of the eye under a heavy brow
    N.form(c, N.ell(32, -60, 28, 24, -0.1), N.mix(SK.back, E, 0.4), { w: 1.8, ink: E });
  }, 1.3);
  pen('brow', [-46, -46, 50, 20], c => { const B = N.d('M-40 2 C-34 -24 -8 -38 18 -32 C36 -28 46 -16 46 -4 C34 -14 16 -18 0 -14 C-16 -10 -28 -2 -40 2 Z'); N.form(c, B, SK.side, { w: 2, ink: SK.edge, seed: 3, shade: 0.5 }); Quill.lines(c, [[-26, -14, -8, -26, 14, -27, 30, -20], [-20, -8, -2, -19, 16, -20]], 1.4, rgba(SK.edge, 0.75), { smooth: true }); N.gleam(c, [-10, -29, 10, -30, 28, -23], 2.2, 0.5, '#d8e0a8'); });
  // eyes: amber with its rays; the pupil and the lids move
  for (const [k, a, b] of [['', '#e0b03c', '#a8541f'], ['+', '#ecd08a', '#c08a3a']]) pen('eye' + k, [-27, -24, 27, 24], c => { const E = N.ell(0, 0, 24, 21); Quill.fill(c, E, a); N.inside(c, E, () => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 25); g.addColorStop(0, rgbaOf('#fff2b8', 0.9)); g.addColorStop(0.5, rgbaOf(a, 0.2)); g.addColorStop(1, rgbaOf(b, 0.9)); c.fillStyle = g; c.fillRect(-30, -30, 60, 60); const L = []; for (let i = 0; i < 30; i++) { const q = i * 0.2094; L.push([Math.cos(q) * 7, Math.sin(q) * 7, Math.cos(q + 0.04) * (15 + i % 3 * 3), Math.sin(q + 0.04) * (13 + i % 3 * 3)]); } Quill.lines(c, L, 1, rgbaOf(b, 0.8), {}); c.fillStyle = 'rgba(30,16,16,0.32)'; c.fillRect(-30, -30, 60, 17); }); Quill.ink(c, E, 2.2, SK.edge, { even: true }); });
  A.head = (x, y, o = {}) => {
    const t = o.t || G.clock, op = clamp(o.open || 0, 0, 1), m = o.mood || 'mean', look = o.look || [1, 0]; ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); if (o.rot) ctx.rotate(o.rot); if (o.s) ctx.scale(o.s, o.s); if (o.a !== undefined) ctx.globalAlpha *= o.a;
    // the red inside, when it opens: ridges run back into the dark
    if (op > 0.08) { ctx.save(); ctx.rotate(op * 0.22); A.live(c => { const g = c.createRadialGradient(-2, 10, 8, 26, 6, 120); g.addColorStop(0, '#1c0a10'); g.addColorStop(0.45, '#5a1c26'); g.addColorStop(1, '#a04a48'); c.fillStyle = g; c.beginPath(); c.moveTo(-24, -4); c.quadraticCurveTo(40, -30 - op * 20, 112, -14 - op * 30); c.quadraticCurveTo(80, 20, 104, 20 + op * 54); c.quadraticCurveTo(30, 40 + op * 24, -30, 24); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,10,18,0.6)'; c.lineWidth = 2; c.beginPath(); for (let i = 1; i < 6; i++) { const X = 4 + i * 17; c.moveTo(X, -8 - op * (9 + i * 3.6)); c.quadraticCurveTo(X - 11, 8, X - 3, 18 + op * (6 + i * 7)); } c.stroke(); }); if (o.sore) { ctx.save(); ctx.translate(34, 2); A.live(c => { // a swollen lump: dark at its foot, red, a wet light on top, veins over it; it throbs
          const u = 0.5 + 0.5 * Math.sin(t * 9), g = c.createRadialGradient(-5, -6, 1, 0, 0, 19); g.addColorStop(0, '#d9786a'); g.addColorStop(0.45, u > 0.5 ? '#bf4a44' : '#b2433f'); g.addColorStop(1, '#6e2229'); c.fillStyle = g; c.beginPath(); c.moveTo(-19, 7); c.bezierCurveTo(-20, -8, -10, -15 - u, 1, -14 - u); c.bezierCurveTo(13, -14, 20, -5, 18, 7); c.bezierCurveTo(11, 14, -11, 15, -19, 7); c.closePath(); c.fill(); c.strokeStyle = 'rgba(46,10,18,0.85)'; c.lineWidth = 1.5; c.stroke();
          c.lineCap = 'round'; c.lineWidth = 0.9; c.strokeStyle = 'rgba(88,16,26,0.75)'; c.beginPath(); for (const [x, y, X, Y, a, b] of [[-15, 5, -7, 1, -5, -6], [-4, 11, -1, 4, 5, 0], [13, 6, 9, 0, 11, -6]]) { c.moveTo(x, y); c.quadraticCurveTo(X, Y, a, b); } c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,214,196,0.8)'; c.beginPath(); c.moveTo(-11, -6); c.quadraticCurveTo(-6, -11, 1, -11); c.stroke(); }); A.put('anchor', 0, 4, { s: 0.42, rot: 2.6 }); ctx.restore(); } ctx.restore(); }
    ctx.save(); ctx.rotate(op * 0.62 + (o.chew ? Math.sin(t * 16) * 0.05 : 0)); A.put('jaw', 0, 6); ctx.restore(); ctx.save(); ctx.rotate(-op * 0.3); A.put('skull', 0, 0);
    // the eye: mean, hurt, dizzy, kind, amazed
    const wide = m === 'wow' || m === 'ow' ? 1.06 : m === 'sweet' ? 1.04 : 0.98; ctx.save(); ctx.translate(33, -61); ctx.rotate(-0.1); A.put(m === 'sweet' ? 'eye+' : 'eye', 0, 0, { s: wide });
    A.live(c => {
      c.save(); c.beginPath(); c.ellipse(0, 0, 23 * wide, 20 * wide, 0, 0, TAU); c.clip();
      if (m === 'dizzy') { c.strokeStyle = '#2f1418'; c.lineWidth = 3; c.beginPath(); for (let u = 0; u < 16; u += 0.4) c.lineTo(Math.cos(u + t * 9) * u * 1.15, Math.sin(u + t * 9) * u * 1.05); c.stroke(); } else if (m === 'ow') { c.strokeStyle = '#2f1418'; c.lineWidth = 5; c.beginPath(); c.moveTo(-10, -9); c.lineTo(6, 0); c.lineTo(-10, 9); c.stroke(); }
      else { const px = look[0] * 7, py = look[1] * 6; c.fillStyle = '#120d10'; c.beginPath(); if (m === 'sweet') c.ellipse(px, py, 11, 13, 0, 0, TAU); else { const a = m === 'wow' ? 3.4 : 5, b = m === 'wow' ? 7 : 16; c.moveTo(px, py - b); c.quadraticCurveTo(px + a * 1.5, py, px, py + b); c.quadraticCurveTo(px - a * 1.5, py, px, py - b); } c.fill(); c.fillStyle = '#fffbea'; c.beginPath(); c.ellipse(px + 5, py - 7, m === 'sweet' ? 3.6 : 2.6, m === 'sweet' ? 4 : 3, 0.5, 0, TAU); c.fill(); if (m === 'sweet') { c.beginPath(); c.arc(px - 4, py + 5, 1.8, 0, TAU); c.fill(); } }
      const lid = o.blink ? 1 : m === 'mean' ? 0.36 : m === 'sweet' ? 0.1 : m === 'ow' ? 0.3 : 0.06, up = m === 'mean', y0 = -21 + lid * 42; c.fillStyle = SK.side; c.strokeStyle = SK.edge; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-34, -34); c.lineTo(34, -34); c.lineTo(30, y0 + (up ? 6 : 1)); c.quadraticCurveTo(0, y0 + (up ? 1 : -3) + (o.blink ? 9 : 0), -30, y0 - (up ? 9 : 0)); c.closePath(); c.fill(); c.stroke(); if (m === 'sweet' || m === 'ow') { c.beginPath(); c.moveTo(-30, 34); c.lineTo(-30, 15); c.quadraticCurveTo(0, 23 - (m === 'ow' ? 6 : 0), 30, 13); c.lineTo(30, 34); c.fill(); c.stroke(); } c.restore();
    });
    A.put('brow', 2, m === 'mean' ? -8 : m === 'ow' ? -10 : -17, { rot: m === 'mean' ? 0.24 : m === 'sweet' ? -0.1 : m === 'ow' ? 0.12 : -0.04 }); ctx.restore(); ctx.restore(); ctx.restore();
  };
  // the old anchor: rust, weed, a rag of rope
  pen('anchor', [-64, -100, 64, 64], c => {
    const rust = '#8a4f36', e = '#2c1812'; Quill.ink(c, N.ell(0, -80, 12), 10, e, { even: true }); Quill.ink(c, N.ell(0, -80, 12), 6.4, '#9c6040', { even: true }); N.form(c, N.poly([-7, -66, 7, -66, 8, 42, -8, 42]), rust, { w: 2, ink: e, seed: 3, ang: 1.5 }); N.form(c, N.tube([-30, -52, 0, -54, 30, -51], 5.4), '#7a4630', { w: 1.8, ink: e, seed: 4 });
    const F = N.d('M-52 6 Q-40 52 0 54 Q40 52 52 6 L58 28 Q40 0 32 14 L42 18 Q28 36 0 36 Q-28 36 -42 18 L-32 14 Q-40 0 -58 28 Z'); N.form(c, F, rust, { w: 2.2, ink: e, seed: 5, shade: 0.6 }); Quill.dabs(c, [-8, -60, 16, 100], ['#c08058', '#5a3224'], 12, { size: [6, 14], ang: 1.4, a: 0.5, seed: 4 }); for (const [x, y, r] of [[-3, -22, 3], [4, 4, 2.4], [-24, 43, 3.4], [22, 44, 2.6], [2, -44, 2.2]]) { N.form(c, N.ell(x, y, r, r * 0.8), '#cfc8b4', { w: 0.9 }); }
    Quill.lines(c, [[-26, -50, -30, -36, -25, -24], [18, -50, 22, -38, 18, -28, 23, -20], [36, 24, 40, 38, 34, 50]], 3.4, e, { smooth: true, a: 0, b: 0.5 }); Quill.lines(c, [[-26, -50, -30, -36, -25, -24], [18, -50, 22, -38, 18, -28, 23, -20], [36, 24, 40, 38, 34, 50]], 2.2, '#75803f', { smooth: true, a: 0, b: 0.5 }); Quill.lines(c, [[-9, -88, -18, -84, -24, -74, -20, -64]], 5, e, { smooth: true, a: 0, b: 0 }); Quill.lines(c, [[-9, -88, -18, -84, -24, -74, -20, -64]], 3.2, '#b99a6a', { smooth: true, a: 0, b: 0 }); N.gleam(c, [4, -60, 5, -30], 1.6, 0.35);
  });

  // every picture there is, and these seas: for a level's pictures() (js/painters.js). The painters take them in this order, and a
  // slow computer is still at it while one plays: soon = what shows in the first half minute, then the seas and skies as they
  // come, each with its wave crests and fog (a sky that is missing is a hole in the picture, a small thing the page paints
  // itself), then all the rest
  A.pictures = (seas, soon = []) => {
    for (const k of soon) A.sprite(k); SeaPen.lumps(SeaPen.spray(N.P[seas[0]]), SeaPen.SMOKE); SeaPen.flash(0, 0, 40);
    const own = /^(cap|curl.)-|^bank/, of = k => (/^bank/.test(k) ? 'fog' : k.split('-')[1]);
    for (const n of seas) { for (const s of ['back', 'front', 'far1', 'far2']) A.sea(n, s); for (const k in P) if (own.test(k) && of(k) === n) A.sprite(k); if (Quill.scouting && SCENES['w34' + n]) Backdrop.get('w34' + n); }
    for (const k in P) if (!own.test(k)) A.sprite(k);
    for (let i = 0; i < 4; i++) SeaPen.gullAt(0, 0, 60, 0.18 + i * 0.224); for (const n of seas) SeaPen.lumps(SeaPen.spray(N.P[n])); SeaPen.lumps(SeaPen.FIRE); for (let i = 0; i < 5; i++) SeaPen.coinPic(i);
  };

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
