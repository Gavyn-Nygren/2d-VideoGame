/* Pip & Bo - 28-2 Tomb Torch Explorers: how a moment of it is drawn (Dec 2026). Loads after tomb-cast.js.
   TOMB.show = { backdrop, draw, top, hud, words }(st, E): st is the level's state, E its numbers and small helpers (API in
   tomb-torch-explorers.js).
   draw: walls, the shadows the torch throws on them, columns and giants, floors, things, the living. top: the dark is laid over all of it
   (TOMB.light), then whatever glows by itself is drawn once more on top.
   hud: counters, words, prompts.

   Everything here is a picture (TOMB.put, TOMB.strip) or drawn with the plain pen (TOMB.live): on ctx itself a hand-drawn level would
   ink every line anew in every frame. */
'use strict';

TOMB.show = (() => {
  const T2 = TOMB, TAU = Math.PI * 2, { put, at, live, shine, MAT } = T2, C = NILE.C, INK = '#231612', L01 = u => clamp(u, 0, 1), ease = u => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
  const FY = 1700;
  // [x, floor, height, width, colours, look]
  const COLS = [[1230, 0, 610, 74, 0, 'hall'], [1720, 0, 610, 78, 1, 'hall'], [1935, 0, 610, 78, 2, 'hall'], [2345, 0, 610, 78, 0, 'hall'], [2575, -46, 570, 74, 1, 'hall'], [3010, -46, 570, 74, 2, 'hall'], [3250, 40, 900, 92, 1, 'hall'], [3668, 40, 900, 96, 0, 'hall'], [4640, FY, 620, 80, 1, 'room'], [5020, FY, 620, 80, 0, 'room'], [5740, FY, 620, 80, 2, 'room'], [6070, FY, 620, 80, 1, 'room']];
  const GIANTS = [[640, 0, 560, 'king', 'cliff'], [250, 0, 400, 'cat', 'cliff'], [-110, 0, 400, 'dog', 'cliff'], [3480, 40, 660, 'cat', 'hall'], [3860, 40, 660, 'dog', 'hall'], [4830, FY, 430, 'bird', 'room'], [5905, FY, 430, 'bird', 'room']];
  const GOLD = [[4730, 150, 46, 1], [5160, 270, 92, 2], [5600, 290, 104, 3], [5820, 170, 60, 4], [5995, 130, 40, 5]], CATS = [[1120, 0.8, 'cat'], [2560, 0.95, 'cat'], [3750, 0.8, 'dog'], [5480, 1.5, 'cat'], [6820, 1, 'king'], [7950, 0.95, 'bird'], [9150, 1.05, 'king']];
  const sees = (v, x, y, r) => x > v.x - r && x < v.x + v.w + r && y > v.y - r && y < v.y + v.h + r, SEE = { on: false };   // (SEE.on: the painters' list wants everything)
  // a long wall or floor, painted in parts as they come into view
  function pieces(key, v, w, y0, y1, a, b, paint, k = 1.05) {
    if (v.x > b || v.x + v.w < a || v.y > y1 || v.y + v.h < y0) return; const i0 = Math.max(0, Math.floor((v.x - a) / w)), i1 = Math.min(Math.ceil((b - a) / w) - 1, Math.floor((v.x + v.w - a) / w));
    for (let i = i0; i <= i1; i++) { const xa = a + i * w, xb = Math.min(b, xa + w); put(key + i, 0, 0, [xa, y0, Math.min(b, xb + 1.6), y1], c => paint(c, xa, Math.min(b, xb + 2)), k); }
  }
  const giant = (x, y, s, kind, look) => put('gi' + kind + s + look, x, y, [-s * 0.4, -s * 1.15, s * 0.4, 8], c => T2.colossus(c, s, kind, look), 1.05), pillar = (x, y, h, w, k, look) => put('co' + h + '_' + w + k + look, x, y, [-w * 1.1, -h - 6, w * 1.1, 8], c => T2.column(c, h, w, k, look), 1);
  const star = (x, y, r) => put('dizzy', x, y, [-9, -9, 9, 9], c => NILE.glyph(c, 'star', 0, 0, 8, { col: C.goldHi, ink: '#5a3a1a', w: 1.2, a: 1 }), 2 * r);
  // glide of dust or wind: short strokes with the plain pen
  const strokes = (col, w, n, fn) => live(g => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < n; i++) { const [x0, y0, x1, y1] = fn(i); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 3, x1, y1); } g.stroke(); });

  /* ---------- the sky, far away ---------- */
  const sky = k => put('sky' + k, -(Math.max(-60, Math.min(60, Lens.x * 0.012 % 60)) + 60), -60, [0, 0, 1080, 660], c => T2.sky(c, k), 1);
  function hills(k) { [0.06, 0.13, 0.26].forEach((p, n) => Lens.layer(p, k ? -16000 : 0, k ? -2200 : 0, v => { for (let i = Math.floor(v.x / 1500); i * 1500 < v.x + v.w; i++) T2.strip('dn' + k + n, i * 1500, 0, 760, 1500, 500, (c, a, b) => T2.dunes(c, a, b, k, n), { top: 90, k: 0.95 }); }, p * 0.35)); }
  // (painted at the start of draw(), not in the hook: Lumen puts what the hook painted on a sheet of its own, and the dark that is laid over the
  // walls would then lie as plain colour where the sky is)
  const backdrop = () => true;
  function skies(st) { if (st.end) { sky(1); hills(1); return; } const v = Lens.view(); if (v.x < 1130) { sky(0); hills(0); } else live(g => { g.fillStyle = '#120b0b'; g.fillRect(-20, -20, W + 40, H + 40); }); }

  /* ---------- the rooms ---------- */
  // the cavern of the river: a drowned city far behind; halls that fell in on this side, and after the great drop the king's gold
  const caveClip = fn => { const x0 = Math.max(-20, Lens.sx(6196)); if (x0 > W) return; ctx.save(); ctx.beginPath(); ctx.rect(x0, -20, W + 40 - x0, H + 40); ctx.clip(); fn(); ctx.restore(); }, deep = st => L01(((st.ride ? st.ride.s : 0) - 4500) / 900);
  // (light is laid over the picture: its pieces must meet exactly, or every joint shines twice)
  const shone = (key, x0, y0, h, len, w, fn, top) => { const v = Lens.view(), n = Math.ceil(len / w) - 1; for (let i = Math.max(0, Math.floor((v.x - x0) / w)); i <= Math.min(n, Math.floor((v.x + v.w - x0) / w)); i++) put(key + '|' + i, x0 + i * w, y0, [0, top, w, h], c => { c.translate(-i * w, 0); fn(c, i * w, i * w + w); }, 0.6); };
  function caveLayers(glow) {
    Lens.layer(0.16, 0, 0, () => (glow ? shone('ctg', -60, 0, 500, 3400, 340, (c, a, b) => T2.city(c, a, b, true), -60) : T2.strip('ct', -60, 0, 840, 3400, 340, (c, a, b) => T2.city(c, a, b), { top: 40, k: 0.95, ahead: false })), 0.1);
    if (!glow) Lens.layer(0.3, 0, 0, q => { for (let i = Math.floor(q.x / 1400); i * 1400 < q.x + q.w; i++) T2.strip('tt' + (i & 1), i * 1400, 440, 240, 1400, 350, (c, a, b) => { c.save(); c.translate((i & 1) * -1400, 0); T2.roof(c, a + (i & 1) * 1400, b + (i & 1) * 1400, 1); c.restore(); }, { top: -480, k: 0.7 }); }, 0.3);
    Lens.layer(0.5, 0, 0, q => { for (let i = Math.floor(q.x / 1400); i * 1400 < q.x + q.w; i++) { const x = i * 1400, k = x < 5500 ? i & 1 : 2 + (i & 1), y = k < 2 ? 1200 : 1330; if (glow) shone('bkg' + k, x, y, 60, 1400, 350, (c, a, b) => T2.bank(c, a, b, k, true), -90); else T2.strip('bk' + k, x, y, 330, 1400, 350, (c, a, b) => T2.bank(c, a, b, k), { top: -440, k: 0.85 }); } }, 0.5);
  }
  const cave = st => caveClip(() => { const d = deep(st), c = (a, b) => tMix(a, b, d); live(q => { const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c('#2a3038', '#22343c')); g.addColorStop(0.55, c('#6b767c', '#55747a')); g.addColorStop(1, c('#b0a084', '#a29e78')); q.fillStyle = g; q.fillRect(-20, -20, W + 40, H + 40); }); caveLayers(false); });
  function rooms(st, E, v) {
    if (v.x < 1130) { // the cliff with its great door
      put('cliff', 1010, 0, [-240, -1110, 1310, 40], c => T2.cliff(c), 0.95); const up = ease(st.gates[0]) * 396; ctx.save(); ctx.beginPath(); ctx.rect(936, -410, 148, 412); ctx.clip(); for (const k of [0, 1]) put('leaf' + k, 1010, 2 - up, [k ? 0 : -77, -415, k ? 77 : 0, 6], c => T2.leaf(c, k ? 1 : -75, k), 1.1); ctx.restore();
    }
    if (v.x + v.w > 1096) { const a = Math.max(1096, v.x - 10), b = Math.min(6200, v.x + v.w + 10); if (b > a) live(g => { g.fillStyle = '#160d0c'; g.fillRect(a, v.y - 20, b - a, v.h + 40); }); }
    for (const z of T2.ZONES) if (z.x1 > v.x && z.x0 < v.x + v.w) pieces('w' + z.k, v, z.k === 'shaft' ? 500 : 320, z.top, z.floor, z.x0, z.x1, (c, a, b) => T2.wall(c, a, b, z), 1);
    // solid rock all round the rooms
    for (const [x0, y0, x1, y1, look] of [[1096, 500, 4060, 2700, 'shaft'], [4560, -900, 6200, 862, 'shaft'], [4060, 2150, 6200, 2700, 'shaft']]) { const a = Math.max(x0, v.x), b = Math.min(x1, v.x + v.w), c = Math.max(y0, v.y), d = Math.min(y1, v.y + v.h); if (b <= a || d <= c) continue; ctx.save(); ctx.beginPath(); ctx.rect(a, c, b - a, d - c); ctx.clip(); for (let i = Math.floor(a / 560); i * 560 < b; i++) for (let j = Math.floor(c / 560); j * 560 < d; j++) { const k = (i + j) & 1; put('rock' + k, i * 560, j * 560, [0, 0, 561, 561], q => T2.rock(q, k, look), 0.95); } ctx.restore(); }
    // the walls between them, seen from the end: dark at both sides
    const wall = (key, x, y, w, h, look) => { if (x > v.x + v.w || x + w < v.x || y > v.y + v.h || y + h < v.y) return; put('rk' + key, x, y, [0, 0, w, h + 1], c => { T2.courses(c, 0, w, 0, h + 1, MAT[look].stone, { row: 60, len: 118, seed: 5 }); const g = c.createLinearGradient(0, 0, w, 0); for (const [k, a] of [[0, 0.72], [0.5, 0.24], [1, 0.72]]) g.addColorStop(k, 'rgba(24,12,12,' + a + ')'); c.fillStyle = g; c.fillRect(0, 0, w, h + 1); Quill.lines(c, [[1, 0, 1, h + 1], [w - 1, 0, w - 1, h + 1]], 2, INK, { a: 0, b: 0, wob: 0.3 }); }, 0.9); };
    wall('a', 1070, -1100, 70, 872, 'cliff'); wall('b', 3988, -900, 72, 712, 'hall'); if (v.x < 4080 && v.x + v.w > 3960 && v.y < 60) put('pass0', 3988, -188, [-24, -24, 84, 234], c => T2.pass(c, 'hall', 72, 230), 1); for (let y = -900; y < 1466; y += 600) wall('c' + y, 4560, y, 44, Math.min(600, 1466 - y), 'shaft'); for (let y = 40; y < 2100; y += 600) wall('l' + y, 4022, y, 40, 600, 'shaft'); wall('d', 6110, 860, 90, 580, 'room'); if (v.x + v.w > 6080 && v.y + v.h > 1100) { put('pass', 6110, 1440, [-24, -24, 104, 264], c => T2.pass(c, 'room', 90, 262), 1); put('crag', 6198, 1180, [-14, -8, 96, 544], c => T2.crag(c), 1); }
  }
  // what the torch throws on the wall behind
  function shadows(st, E, v, t) {
    const h = st.h[0], k = st.torch.k; if (k < 0.05 || h.x < 1000 || st.ride || st.end || !E.alive(h)) return; const [lx, ly] = E.torchAt(h), wob = 1.27 + Math.sin(t * 13) * 0.006 + Math.sin(t * 7.7) * 0.006, fade = x => k * 0.62 * L01(1.25 - Math.abs(x - lx) / 480);
    ctx.save(); ctx.beginPath(); for (const z of T2.ZONES) ctx.rect(z.x0, z.top, z.x1 - z.x0, z.floor - z.top - (z.k === 'hall' ? 44 : 0)); ctx.clip();
    for (const [x, y, hh, w, , look] of COLS) if (sees(v, x, y - hh / 2, 700) && x > 1110) T2.cast(lx, ly, wob, fade(x), () => at(x, y, () => T2.shade('col' + hh + w, [-w * 1.1, -hh - 6, w * 1.1, 8], c => T2.column(c, hh, w, 0, look)))); for (const [x, y, s, kind, look] of GIANTS) if (x > 1110 && sees(v, x, y - s / 2, 700)) T2.cast(lx, ly, wob, fade(x), () => at(x, y, () => T2.shade('gi' + kind + s, [-s * 0.4, -s * 1.15, s * 0.4, 8], c => T2.colossus(c, s, kind, look))));
    const b = st.h[1], s2 = 1.75 + Math.sin(t * 11) * 0.012; if (E.alive(b) && Math.abs(b.x - lx) < 420) T2.cast(lx, ly + 30, s2, k * 0.6 * L01(1.2 - Math.abs(b.x - lx) / 380), () => T2.twin(b.x, b.y, 130, 130, () => { hero1(st, E, b, t, true); })); for (const m of st.mum) if (m.st !== 'off' && Math.abs(m.x - lx) < 420) T2.cast(lx, ly + 30, s2, k * 0.6 * L01(1.2 - Math.abs(m.x - lx) / 380), () => T2.twin(m.x, m.y, 140, 140, () => T2.mummy(m.x, m.y, t, { face: m.face, walk: true, seed: m.seed })));
    const q = st.boss; if (q && !['wake', 'gone'].includes(q.st) && Math.abs(q.x - lx) < 640) T2.cast(lx, ly, 1.42, k * 0.55 * L01(1.3 - Math.abs(q.x - lx) / 560), () => T2.twin(q.x, FY - (q.up || 0), 420, 420, () => king(st, E, t))); ctx.restore();
    // the monster on the wall that is really a small cat
    const c = st.cat; if (c.st === 'loom' || c.st === 'come' && c.t < 0.7) { const u = c.st === 'loom' ? ease(L01(c.t / 0.9)) : 1 - ease(L01(c.t / 0.7)), S2 = 2.2 + u * 7.4; ctx.save(); ctx.globalAlpha = 0.8 * L01(u * 2); ctx.beginPath(); ctx.rect(1126, -640, 2000, 640); ctx.clip(); T2.twin(1760, 0, 60 * S2, 60 * S2, () => T2.cat(1760, 0, 1, { sit: true, face: -1, s: S2 })); ctx.restore(); }
  }

  /* ---------- the living ---------- */
  // Pip's torch: burning, or smoking
  function torch(x, y, a, st, t, sh) { at(x, y, () => { put('torch', 0, 0, [-12, -34, 12, 20], c => T2.torch(c), 1.8); if (sh) return; if (st.torch.k > 0.06) T2.flame(0, -22, 17 * st.torch.k * (1 + Math.max(0, st.h[0].act) * 1.6), t); else live(g => { for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; g.fillStyle = 'rgba(206,196,182,' + (0.4 * (1 - u)).toFixed(2) + ')'; g.beginPath(); g.ellipse(Math.sin(t * 2 + i * 2) * 5, -30 - u * 34, 4 + u * 6, 3 + u * 5, 0, 0, TAU); g.fill(); } g.fillStyle = '#d9662c'; g.beginPath(); g.ellipse(0, -26, 4, 2.6, 0, 0, TAU); g.fill(); }); }, a); }
  const pick = (x, y, a, f) => at(x, y, () => { ctx.scale(f, 1); put('pick', 0, 0, [-32, -52, 34, 22], c => T2.pick(c), 1.8); }, a * f);
  function hero1(st, E, h, t, sh) {
    const HS = E.HS, id = h.id, X = h.x, Y = h.y, o = { s: HS, face: h.face, vx: h.vx, vy: h.vy, air: !h.on || h.hop > 1, mood: '' }, run = Math.abs(h.vx) > 20 && h.on; if (h.land > 0) { o.sx = 1 + h.land * 0.7; o.sy = 1 - h.land * 0.9; } if (h.dz > 0) o.stun = true; const won = st.end && st.end.wet; if (h.dk > 0.7) o.mood = 'scared'; if (won) { o.mood = 'happy'; o.hands = [[-15, -44], [15, -44]]; }
    if (id === 0) { const u = h.act > 0 ? 1 - h.act / 0.24 : -1, a = u >= 0 ? mix(-0.9, 1.3, ease(u)) : 0.16 + (run ? Math.sin(t * 18) * 0.06 : Math.sin(t * 2) * 0.03), hx = 15, hy = u >= 0 ? -36 : -34; if (!won) o.hands = [[hx, hy], [-9, -17]]; if (u >= 0) o.mood = 'fierce'; Lens.hero(0, X, Y, o); if (!won) torch(X + h.face * hx * HS * 0.94, Y + hy * HS * 0.98, a * h.face, st, t, sh); return; }
    const u = h.act > 0 ? 1 - h.act / 0.26 : -1, f = h.face; if (u < 0) { if (!won) pick(X - f * 12, Y - 34 + (run ? Math.sin(t * 18) * 1.5 : 0), -0.75, f); Lens.hero(1, X, Y, o); return; }
    const a = mix(-1.5, 1.75, ease(u)); o.hands = [[Math.sin(a) * 15 + 4, -28 - Math.cos(a) * 12], [Math.sin(a) * 11 + 3, -24 - Math.cos(a) * 9]]; o.mood = 'fierce'; Lens.hero(1, X, Y, o); pick(X + f * (Math.sin(a) * 24 + 6), Y - 36 - Math.cos(a) * 20, a + 0.2, f);
    if (!sh && u > 0.2 && u < 0.85) live(g => { const a0 = mix(-1.5, 1.75, ease(Math.max(0, u - 0.25))) - 1.57, a1 = a - 1.57; g.strokeStyle = 'rgba(255,244,216,0.55)'; g.lineWidth = 6; g.beginPath(); if (f > 0) g.arc(X + 6, Y - 36, 64, a0, a1); else g.arc(X - 6, Y - 36, 64, Math.PI - a1, Math.PI - a0); g.stroke(); });
  }
  function heroes(st, E, t) {
    for (const id of [1, 0]) {
      const h = st.h[id], X = h.x, Y = h.y; if (h.ou > 0) { ctx.save(); const r = Math.sin(t * 9) * 0.2; Lens.hero(id, X, Y, { s: E.HS, stun: true, air: true, rot: r }); at(X, Y, () => put('coc', 0, 0, [-30, -68, 30, 5], c => T2.cocoon(c), 1.5), r); for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; star(X + Math.cos(a) * 26, Y - 78 + Math.sin(a) * 7, 0.9); } ctx.restore(); continue; }
      if (h.inv > 0 && Math.sin(t * 34) > 0.2) ctx.globalAlpha = 0.6; if (h.on) live(g => { g.fillStyle = 'rgba(20,9,8,0.4)'; g.beginPath(); g.ellipse(X, E.topY(h.on, X) + 3, 18, 4.4, 0, 0, TAU); g.fill(); }); hero1(st, E, h, t); ctx.globalAlpha = 1;
    }
  }
  function king(st, E, t) {
    const b = st.boss; if (!b) { bedKing(E, t, 0); return; } const x = b.x, f = b.face;
    if (b.st === 'wake') { const u = ease(L01((b.t - 1.3) / 0.9)); if (u < 1) { bedKing(E, t, u); return; } T2.pharaoh(x, FY, t, { face: st.h[0].x > x ? 1 : -1, mood: b.t > 3.05 ? 'roar' : 'look', arm: b.t > 3 ? 0.9 : 0.1, arm2: b.t > 3 ? 0.9 : 0.1, look: 1, lean: b.t > 3.05 ? Math.sin(t * 40) * 0.012 : 0 }); return; }
    const o = { face: f, step: b.step, mood: 'grump', walk: 0, arm2: 0.1 }, y = FY - (b.up || 0);
    if (b.st === 'hunt') { o.walk = b.walk; o.mood = b.mood || 'grump'; o.arm = b.walk ? 0.32 + Math.sin(b.step) * 0.1 : 0.1; o.reach = 0.2; if (b.flinch > 0) { o.mood = 'look'; o.arm = 0.86; o.reach = -0.3; o.lean = -0.1; } if (b.mood === 'look') o.look = Math.sin(t * 2); }
    else if (b.st === 'stomp') { o.stomp = b.t < 0.72 ? ease(L01(b.t / 0.5)) : 0; o.arm = o.arm2 = b.t < 0.72 ? 0.9 : 0.2; o.lean = b.t < 0.72 ? -0.08 : 0.06; o.mood = 'roar'; o.squash = b.t > 0.72 ? 0.16 * L01((1 - b.t) * 4) : 0; }
    else if (b.st === 'blow') { const i = b.t < 0.95; o.mood = i ? 'look' : 'blow'; o.mouth = i ? 1.6 : 1; o.lean = i ? -0.14 * ease(L01(b.t / 0.8)) : 0.12; o.hx = i ? -4 : 10; }
    else if (b.st === 'hurt') { o.mood = 'hurt'; o.arm = o.arm2 = 0.7; if (b.kind === 'block') { o.squash = b.t < 1.3 ? 1 : Math.max(0, 1 - (b.t - 1.3) * 5) - Math.sin((b.t - 1.3) * 22) * 0.3 * L01(1.9 - b.t); o.arm = o.arm2 = 0; } else if (b.kind === 'lions') { o.lean = Math.sin(t * 16) * 0.05; o.arm = 0.1; } else o.lean = Math.sin(t * 9) * 0.2; }
    else if (b.st === 'rage' || b.st === 'gone') { const s = b.t - 1.1, k = Math.floor(s / 0.55); o.mood = 'roar'; o.arm = 0.95; o.arm2 = 0.95; o.stomp = s > 0 && k < 3 ? Math.max(0, Math.sin((s % 0.55) / 0.55 * Math.PI)) : 0; o.lean = Math.sin(t * 42) * 0.012; }
    T2.pharaoh(x, y, t, o); if (b.st !== 'hurt') return;
    if (b.kind === 'lions') for (let i = 0; i < 7; i++) at(x - f * (64 + (i % 3) * 7), y - 92 - i * 11, () => { ctx.scale(-f, 1); put('dart', 0, 0, [-30, -10, 26, 10], c => T2.dart(c), 1.6); }, f * (i - 3) * 0.09); for (let i = 0; i < 5; i++) { const a = t * 5 + i * 1.26; star(x + Math.cos(a) * 70, y - (b.kind === 'block' && b.t < 1.3 ? 210 : 366) + Math.sin(a) * 15, 1.5); }
  }
  // he lies on his back, his head at the left, under a sheet that goes up and down; u: how far he has got up
  function bedKing(E, t, u) {
    const B = E.BED, r = Math.sin(t * 1.6), a = mix(-Math.PI / 2, 0, u); at(mix(B + 165, B, u), mix(FY - 172, FY, u) - Math.sin(u * Math.PI) * 60, () => T2.pharaoh(0, 0, t, { mood: u > 0.15 ? 'look' : 'sleep', arm: 0.02, arm2: 0.05, noair: true }), a); if (u > 0) return;
    at(B, FY - 100, () => put('sheet', 0, 0, [-62, -178, 192, 32], c => T2.sheet(c, 0), 1.2), 0, 1, 1 + r * 0.028); T2.feather(B - 92 + Math.sin(t * 0.8) * 8, FY - 262 - r * 26, Math.sin(t * 1.6 + 1) * 0.35, 1.15);
  }

  /* ---------- things ---------- */
  const sealAt = (q, x, y, a, on) => { if (a < 0.02) return; ctx.save(); ctx.globalAlpha *= a; at(x, y, () => put('seal' + (on ? 1 : 0), 0, 0, [-34, -34, 34, 34], c => T2.seal(c, on), 1.5), 0, 1 - Math.max(0, q.push || 0) * 0.2); ctx.restore(); };
  function flames(st, v, t) { for (const b of st.bowls) if (b.k > 0.03 && sees(v, b.x, b.y - 130, 90)) T2.flame(b.x, b.y - 122, 36 * b.k, t, b.x % 7); if (st.oil > 0) for (let x = 3220, i = 0; x < 4050; x += 42, i++) { const u = Math.abs(x - 3270) / 780; if (st.oil > u) T2.flame(x, -470, (20 + (i * 7) % 9) * L01((st.oil - u) * 8), t, x % 11); } }
  const lionAt = (q, shut) => put('lion' + (shut ? 1 : 0), 0, 0, [-58, -98, 54, 6], c => T2.lion(c, shut), 1.4), gateAt = (key, x, y, h, look) => put(key, x, y, [-32, -h - 8, 32, 6], c => T2.gate(c, h, look), 1.1), caseAt = open => put('case' + (open ? 'o' : 'c'), 0, 0, [-60, -190, 60, 12], c => T2.case_(c, open), 1.2);
  function things(st, E, v, t) {
    if (v.x < 4100 && v.x + v.w > 3180 && v.y < 60) { for (let i = 0; i < 6; i++) put('corbel', 3260 + i * 152, -446, [-18, -2, 18, 28], c => T2.corbel(c), 1.1); put('oil', 3210, -470, [-20, -8, 860, 30], c => T2.trough(c), 1); T2.rope(3270, -444, -88, 0, 5); }
    if (v.x < 4200 && v.x + v.w > 3180 && st.hall > 0.5) { T2.pour(3352, -760, 44, 26, t, L01(st.hall * 2 - 1)); T2.pour(3965, -760, 44, 34, t + 0.4, L01(st.hall * 2 - 1)); }
    st.cases.forEach(c => { if (!sees(v, c.x, c.y - 80, 160)) return; at(c.x, c.y, () => { caseAt(true); const u = ease(L01(c.o)); ctx.save(); ctx.translate(-50 * u, 0); ctx.scale(1 - 0.72 * u, 1); caseAt(false); ctx.restore(); }); });
    for (const b of st.bowls) if (sees(v, b.x, b.y - 60, 120)) put('bowl', b.x, b.y, [-42, -132, 42, 8], c => T2.bowl(c), 1.3);
    // the king's room
    if (v.x + v.w > 4560 && v.x < 6200 && v.y + v.h > 900) { put('bed', E.BED, FY, [-268, -170, 258, 12], c => T2.bed(c), 1.1); for (const [x, w, h, s] of GOLD) if (sees(v, x, FY, w)) put('gold' + s, x, FY, [-w / 2 - 20, -h - 80, w / 2 + 34, 10], c => T2.gold(c, w, h, s), 1.1); if (st.boss && st.boss.st !== 'gone' && st.boss.st !== 'wake') st.traps.forEach(q => trap(st, q, t, 0)); }
    for (const q of st.seals) { if (!E.here(st, q) || !sees(v, q.x, q.y, 60)) continue; sealAt(q, q.x, q.y, q.hit ? 1 : q.seen ? Math.max(0.16, L01(q.lit * 4)) : L01(q.lit * 5), q.hit > 0); }
    for (const q of st.jars) if (!q.b && sees(v, q.x, q.y, 60)) put('jar' + q.k % 3, q.x, q.y, [-30, -62, 30, 5], c => T2.jar(c, q.k), 1.5);
    for (const q of st.spk) if (q.seen > 0 && sees(v, q.x, q.y, 80)) { ctx.save(); ctx.globalAlpha *= q.seen; if (q.up > 0.02) { ctx.save(); ctx.beginPath(); ctx.rect(q.x - 60, q.y - 80, 120, 81); ctx.clip(); put('spk', q.x, q.y + 46 * (1 - q.up), [-52, -52, 52, 4], c => T2.spikes(c), 1.3); ctx.restore(); } put('plate' + (q.off ? 1 : 0), q.x, q.y, [-56, -16, 56, 14], c => T2.plate(c, 104, q.off), 1.3); ctx.restore(); }
    for (const q of st.lions) if (sees(v, q.x, q.y - 40, 100)) { ctx.save(); ctx.globalAlpha *= Math.max(0, q.seen); at(q.x + (q.glow > 0 && !q.off ? Math.sin(t * 60) * q.glow * 1.4 : 0), q.y, () => lionAt(q, !!q.off)); ctx.restore(); }
    for (const d of st.darts) at(d.x, d.y, () => { ctx.scale(d.vx < 0 ? 1 : -1, 1); put('dart', 0, 0, [-30, -10, 26, 10], c => T2.dart(c), 1.6); });
    for (const w of st.webs) if (w.b < 1 && sees(v, w.x, w.y - 200, 300)) { ctx.save(); ctx.globalAlpha *= 1 - w.b; put('web', w.x, w.y, [-66, -472, 66, 4], c => { T2.web(c, 250); c.save(); c.translate(0, -226); T2.web(c, 240); c.restore(); }, 1.1); ctx.restore(); if (w.b > 0) for (let i = 0; i < 5; i++) T2.flame(w.x - 34 + i * 17, w.y - 30 - i * 40 * (1 - w.b), 24 * Math.sin(w.b * Math.PI), t, i); }
    if (v.x < 4080 && v.x + v.w > 3980 && v.y < 60) { ctx.save(); ctx.beginPath(); ctx.rect(3980, -190, 90, 232); ctx.clip(); gateAt('gate', 4022, 41 - ease(st.gates[1]) * 228, 230, 'hall'); ctx.restore(); }
    if (v.x + v.w > 6060 && v.y + v.h > 1400 && v.x < 6260 && !st.gate2) gateAt('gateb', 6142, FY + 2, 262, 'room');
  }
  // the three traps of his own bed chamber: a ring in the floor shows where he must stand
  function trap(st, q, t, front) {
    const live2 = q.st === 'set', b = st.boss, near = live2 && Math.abs(b.x - q.x) < 100; if (!front && q.st !== 'spent') { ctx.save(); ctx.globalAlpha *= live2 ? 0.72 + Math.sin(t * 6) * 0.22 : 0.3; put('mark' + (near ? 1 : 0), q.x, FY + 5, [-96, -18, 96, 18], c => { const oval = (a, k) => Quill.path(g => g.ellipse(0, 0, a, k, 0, 0, TAU)); Quill.ink(c, oval(88, 12), near ? 9 : 6, near ? '#f8e2a0' : C.gold, { even: 1 }); Quill.ink(c, oval(92, 14), 1.3, INK, { even: 1 }); Quill.ink(c, oval(83, 10), 1.3, INK, { even: 1 }); for (let i = 0; i < 20; i++) { const a = i * TAU / 20; c.fillStyle = i & 1 ? C.red : C.blue; c.beginPath(); c.ellipse(Math.cos(a) * 88, Math.sin(a) * 12, 3.6, 2, 0, 0, TAU); c.fill(); } }, 1.3); ctx.restore(); }
    if (q.k === 'block' && front) { const down = b.st === 'hurt' && b.kind === 'block', u = q.st === 'go' ? L01(q.t / 0.26) ** 2 : q.st === 'reset' ? 1 - L01(q.t / 1.4) : q.st === 'spent' && down ? 1 : 0, y = mix(FY - 430, FY + (q.hit || q.st === 'spent' ? -176 : 0), u); if (q.st === 'spent' && !(down && b.t < 1.4)) return; for (const m of [-1, 1]) T2.rope(q.x + m * 45, FY - 900, y - 168, y, 6); at(q.x, y, crusher, 0, 1.25, 0.9); }
    if (q.k === 'spring' && !front) { const u = q.st === 'go' ? Math.sin(L01(q.t / 0.9) * Math.PI) : 0; if (u > 0.03) at(q.x, FY, () => put('splint', 0, 0, [-48, -66, 48, 6], c => T2.splint(c), 1.2), 0, 1, u); if (q.st !== 'spent') put('splate', q.x, FY - u * 60, [-90, -8, 90, 12], c => T2.springPlate(c), 1.2); }
    if (q.k === 'lions' && !front && q.st !== 'spent') for (const m of [-1, 1]) at(q.x + m * 216, FY, () => { ctx.scale(m, 1); lionAt(q, false); });
  }
  const CR_TOP = -430, crusher = () => put('crusher', 0, 0, [-68, -200, 68, 18], c => T2.crusher(c), 1.2);
  function crushers(st, v, t) { for (const q of st.cr) if (sees(v, q.x, -200, 300)) { const y = mix(CR_TOP + 190, -46, q.off ? L01(q.y) : q.y), X = q.x + (q.shake && !q.off ? Math.sin(t * 70) * 2.4 : 0); for (const m of [-1, 1]) T2.rope(X + m * 36, -660, y - 200, y, 5); live(g => { g.fillStyle = 'rgba(20,9,8,' + (0.2 + q.y * 0.3).toFixed(2) + ')'; g.beginPath(); g.ellipse(q.x, -42, 62, 7, 0, 0, TAU); g.fill(); }); at(X, y - 12, crusher); if (q.off) put('wedge', X - 57, y - 182, [-22, -34, 22, 34], c => { NILE.slab(c, NILE.poly([-16, 26, 8, -30, 16, -26, -6, 30]), '#a9784a', { w: 1.8, size: [8, 26] }); }, 1.2); } }
  // the holes: an old cellar wall that goes down into the dark, with eyes in it
  const PITS = [[1500, 1640, 0], [3060, 3200, -46]];
  function pits(v) { for (const [a, b, y] of PITS) if (b > v.x && a < v.x + v.w) put('pit' + a, a, y, [-6, 0, b - a + 6, 560], c => { T2.courses(c, -6, b - a + 6, 0, 560, '#8a6a4c', { row: 42, len: 76, seed: 4 }); for (const [x, d] of [[-6, 1], [b - a + 6, -1]]) NILE.roots(c, x, 16, 60 * d, 130, 3 + d); NILE.tone(c, -6, b - a + 12, 0, 560, [[0, 'rgba(18,9,10,0.3)'], [0.5, 'rgba(14,7,8,0.96)'], [1, '#0e0708']]); const g = c.createLinearGradient(0, 0, b - a, 0); for (const [k, q] of [[0, 0.7], [0.22, 0], [0.78, 0], [1, 0.7]]) g.addColorStop(k, 'rgba(14,7,8,' + q + ')'); c.fillStyle = g; c.fillRect(-6, 0, b - a + 12, 560); }, 1); }
  const pitEyes = (v, t) => live(g => { g.fillStyle = '#e88a4a'; for (const [a, b, y] of PITS) if (b > v.x && a < v.x + v.w) for (let i = 0; i < 9; i++) { const u = (i * 0.618) % 1, X = a + 14 + u * (b - a - 28), Y = y + 190 + (i * 37) % 90 + Math.sin(t * 1.3 + i) * 5; if (Math.sin(t * 0.9 + i * 2.3) > -0.5) for (const e of [-1, 1]) { g.beginPath(); g.ellipse(X + e * 4, Y, 2.1, 2.5, 0, 0, TAU); g.fill(); } } });
  function floors(st, E, v) {
    for (const p of st.way) { if (p.k !== 'floor' || p.x1 < v.x || p.x0 > v.x + v.w || p.y > v.y + v.h) continue; const D = p.look === 'sand' ? 460 : 520; pieces('f' + p.i, v, 400, p.y - 14, p.y + D, p.x0, p.x1, (c, a, b) => T2.floor(c, a - 30, b + 30, p, D), 0.95); }
    if (v.x < 1300 && v.x + v.w > 1020) put('sill', 1108, 0, [-64, -20, 176, 484], c => T2.sill(c), 1); if (v.x < 2540 && v.x + v.w > 2480 && v.y < 80) put('step', 2500, -46, [-4, -2, 14, 50], c => NILE.slab(c, T2.rect(0, 1, 10, 47), NILE.lit(MAT.hall.stone, 0.2), { w: 1.8, seed: 3, ang: 1.57 }), 1.2);
    for (const p of st.way) if (p.k === 'ledge') { const w = p.x1 - p.x0; if (sees(v, E.mid(p), p.y, 200)) put('led' + w, E.mid(p), p.y, [-w / 2 - 4, -4, w / 2 + 4, 50], c => T2.ledge(c, w, p.look), 1.2); }
  }

  /* ---------- the lift ---------- */
  const HOLES = [[150, -1], [150, 1], [810, -1], [810, 1], [1230, -1], [1230, 1]], MOUTHS = [[440, -1], [1110, 1], [1470, -1], [1470, 1]];
  function lift(st, E, v, t) {
    if (v.x > 4620 || v.x + v.w < 4000) return; const l = st.lift, X = 4310, w = 492, sw = l.st === 'down' ? Math.sin(t * 1.6) * 0.006 : 0, j = l.st === 'down' && l.v > 10 ? Math.sin(t * 50) * 0.8 : 0;
    for (const [y, e] of HOLES) if (sees(v, X, y, 300)) at(X + e * 236, y, () => { ctx.scale(-e, 1); put('hole', 0, 0, [-20, -120, 54, 14], c => T2.hole(c), 1.2); });
    for (const [y, e] of MOUTHS) if (sees(v, X, y, 300)) { const q = l.wind.find(n => n.e === e && Math.abs(n.y - y) < 200), k = q && q.t > 0 && q.t < 2.1 ? (q.t < 1.1 ? 1 + 0.12 * Math.sin(q.t * 3) : 1.16 + Math.sin(t * 50) * 0.02) : 1; at(X + e * 178, y - 70, () => { ctx.scale(-e * k, k); put('mouth', 0, 0, [-68, -66, 68, 66], c => T2.mouth(c), 1.3); }); }
    for (const x of [-206, 206]) T2.rope(X + x, -900, l.y - 2, l.y, 7);
    if (l.st === 'wait') { put('stand', X, 0, [-74, -98, 74, 44], c => T2.stand(c), 1.2); put('winch', X, -90, [-62, -106, 62, 8], c => T2.winch(c), 1.2); T2.rope(X, -900, -186, 0, 6); if (l.rope) for (let i = 0; i < 3; i++) T2.flame(X - 8 + i * 8, -168 + i * 5, 16 + l.rope * 16, t, i); }
    at(X + j, l.y, () => put('deck', 0, 0, [-258, -22, 258, 70], c => T2.liftDeck(c, w), 1.1), sw); for (const q of l.webs) if (q.b < 1) { ctx.save(); ctx.globalAlpha *= 1 - q.b; at(q.x, l.y - 30, () => put('web1', 0, 0, [-64, -222, 64, 4], c => T2.web(c, 210), 1.1), q.x < X ? 0.2 : -0.2); ctx.restore(); if (q.b > 0) for (let i = 0; i < 4; i++) T2.flame(q.x - 24 + i * 16, l.y - 60 - i * 36, 26 * Math.sin(q.b * Math.PI), t, i); }
  }
  function windLines(st, t) {
    const frac = u => (u % 1 + 1) % 1; for (const w of st.lift.wind) if (w.t > 0 && w.t < 2.1) { const out = w.t > 1.1, X = w.e < 0 ? 4130 : 4490, k = out ? L01((2.1 - w.t) * 4) : L01(w.t * 2) * 0.6; strokes('rgba(236,222,196,' + (0.6 * k).toFixed(2) + ')', 3, 12, i => { const q = frac(t * (out ? 2.4 : -1.4) + i * 0.37), d = q * 380, y = w.y - 70 + ((i * 37) % 90 - 45) * (0.5 + q); return [X - w.e * d, y, X - w.e * (d + 46), y + (i % 3 - 1) * 5]; }); }
    const b = st.boss; if (b && b.st === 'blow' && b.t > 0.2) { const out = b.t > 0.95, k = out ? L01((1.8 - b.t) * 4) : 0.5; if (k > 0) strokes('rgba(236,222,196,' + (0.6 * k).toFixed(2) + ')', 3.6, 20, i => { const q = frac(t * (out ? 2.2 : -1.3) + i * 0.37), d = 50 + q * 520, y = FY - 246 + ((i * 53) % 200 - 60) * (0.2 + q); return [b.x + b.face * d, y, b.x + b.face * (d + 60), y + 6]; }); }
  }

  /* ---------- the river ---------- */
  const SANDS = [[0, '#f0d29a'], [0.12, '#d9a765'], [0.5, '#a06a40'], [1, '#4a2c26']], reach = (v, E) => [Math.max(6172, v.x - 10), Math.min(E.CLIFF + 900, v.x + v.w + 10)];
  // the sand behind the broken end of his floor (drawn before the floors: it shows through the gaps between the stones)
  function shoreSand(st, E, v) { if (st.end || v.x > 6176 || v.x + v.w < 6150) return; const [x0, x1] = reach(v, E), y = E.riv((x0 + Math.max(x0, x1)) / 2); live(c => { const g = c.createLinearGradient(0, y - 40, 0, y + 330); for (const [k, q] of SANDS) g.addColorStop(k, q); c.fillStyle = g; c.fillRect(6148, E.riv(6172) + 3, 27, v.y + v.h - E.riv(6172) + 20); }); }
  function river(st, E, v, t) {
    if (v.x + v.w < 6160 || st.end && v.x > E.CLIFF) return; const [x0, x1] = reach(v, E), f = x => E.riv(x) + Math.sin(x * 0.021 - t * 5) * 4 + Math.sin(x * 0.05 - t * 8) * 2; if (x1 <= x0) return; const y = E.riv((x0 + x1) / 2), fl = t * 150;
    live(c => {
      const g = c.createLinearGradient(0, y - 40, 0, y + 330); for (const [k, q] of SANDS) g.addColorStop(k, q); c.fillStyle = g; c.beginPath(); c.moveTo(x0, v.y + v.h + 20); for (let x = x0; x <= x1 + 12; x += 12) c.lineTo(x, f(x)); c.lineTo(x1, v.y + v.h + 20); c.closePath(); c.fill();
      for (const [d, w, q] of [[3.4, 3, 'rgba(255,244,212,0.85)'], [0, 1.7, 'rgba(86,46,28,0.85)']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1 + 12; x += 12) (x === x0 ? c.moveTo(x, f(x) + d) : c.lineTo(x, f(x) + d)); c.stroke(); }
      // the sand that runs: long pen strokes, light and dark, and shorter ones between them
      for (const [k, q, w, step, reach] of [[0, 'rgba(255,238,198,0.5)', 1.9, 48, 210], [1, 'rgba(92,50,30,0.42)', 1.6, 40, 250], [2, 'rgba(92,50,30,0.3)', 1, 26, 280]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (let i = Math.floor((x0 - fl) / step) - 1; i * step + fl < x1; i++) { const n = hash(i, 3 + k), X = i * step + fl + n % 40, d = 14 + (n >>> 5) % reach, l = k === 2 ? 16 + n % 18 : 34 + n % 52; if (X < x0 || X + l > x1) continue; c.moveTo(X, f(X) + d); c.bezierCurveTo(X + l * 0.3, f(X + l * 0.3) + d - 5, X + l * 0.6, f(X + l * 0.6) + d + 4, X + l, f(X + l) + d); } c.stroke(); }
    });
    // what has sunk in it, close to us
    for (let i = Math.floor(((x0 - Lens.x) / 1.2 + Lens.x - 200) / 330); i < 40; i++) { const n = hash(i, 71), q = i * 330 + n % 170, X = q + (q - Lens.x) * 0.2; if (X > x1 + 150) break; if (q < 6500 || q > E.CLIFF - 200) continue; put('sunk' + ((i % 7) + 7) % 7, X, E.riv(X) + 150 + (n >>> 4) % 50, [-134, -190, 134, 46], c => T2.sunk(c, ((i % 7) + 7) % 7), 1); }
  }
  function roofs(st, E, v) { if (v.x + v.w < 6196) return; for (const [a, b, y] of [[6200, 6350 + 4420, FY - 470], [6350 + 5500, E.CLIFF - 60, FY + 40]]) pieces('rf' + a, v, 440, y - 420, y + 156, a, b, (c, xa, xb) => { c.save(); c.translate(0, y); T2.roof(c, xa, xb); c.restore(); }, 0.8); }
  const caveGiant = kind => put('bst' + kind, 0, 0, [-220, -625, 220, 8], c => T2.colossus(c, 540, kind, 'cave'), 1), bigcat = () => put('bcat', 0, 0, [-150, -510, 150, 6], c => T2.bigcat(c), 1);
  function rideThings(st, E, v, t) {
    for (const [d, s, kind] of CATS) { const x = E.BX + d; if (sees(v, x, E.riv(x) - 200, 620)) at(x, E.riv(x) + 46, () => (kind === 'cat' ? bigcat() : caveGiant(kind)), 0, s); }
    for (const e of st.ev) {
      if (!sees(v, e.x + 240, E.riv(e.x) - 100, 700)) continue; const y = E.riv(e.x);
      if (e.k === 'wood' && !(e.b >= 1)) { ctx.save(); ctx.globalAlpha *= 1 - (e.b || 0) * 0.9; at(e.x, y + 26 + (e.b || 0) * 60, () => put('barr', 0, 0, [-70, -212, 70, 38], c => T2.barrier(c), 1.1), (e.b || 0) * 0.3); ctx.restore(); if (e.b > 0) for (let i = 0; i < 5; i++) T2.flame(e.x - 34 + i * 17, y - 30 - (i * 53) % 110, 40 * Math.sin(L01(e.b) * Math.PI), t, i); }
      else if (e.k === 'seal') { const X = e.x, gx = X + E.GATE2, u = ease(e.g || 0), gy = E.riv(gx) + 34 + u * 330; T2.rope(gx, y - 316, gy - 296, gy, 5); gateAt('gatec', gx, gy, 300, 'cave'); put('house', X, y, [-66, -382, E.GATE2 + 80, 74], c => T2.gatehouse(c, E.GATE2), 1); sealAt(e, X, y - 112, 1, e.st === 'hit'); }
    }
  }
  // where the river ends: a thin wall, and the morning behind it
  const breach = (st, E, v) => { if (v.x + v.w > E.CLIFF - 120) put('breach', E.CLIFF, E.riv(E.CLIFF) - 20, [-240, -1000, 800, 560], c => T2.breach(c), 0.75); };
  function breachGlow(st, E, v, t) {
    if (v.x + v.w < E.CLIFF - 60) return; const X = E.CLIFF, Y = E.riv(X) - 20; live(c => {
      c.globalCompositeOperation = 'lighter'; for (const [w, a] of [[34, 0.08], [16, 0.16], [5, 0.7]]) { c.strokeStyle = 'rgba(255,214,140,' + (a * (0.85 + Math.sin(t * 9) * 0.15)).toFixed(3) + ')'; c.lineWidth = w; c.beginPath(); for (const q of T2.CRACK) q.forEach((p, i) => (i ? c.lineTo(X + p[0], Y + p[1]) : c.moveTo(X + p[0], Y + p[1]))); c.stroke(); }
      for (let i = 0; i < 6; i++) { const y = Y - 400 + i * 74, g = c.createLinearGradient(X, 0, X - 520, 0); g.addColorStop(0, 'rgba(255,220,150,0.3)'); g.addColorStop(1, 'rgba(255,200,130,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X + 20, y); c.lineTo(X - 520, y + 60 + i * 26); c.lineTo(X - 520, y + 110 + i * 30); c.lineTo(X + 20, y + 12); c.fill(); }
    });
  }
  const armOut = st => st.ev.find(e => e.k === 'hand' && e.st && e.st !== 'done' && !(e.st === 'ow' && e.t > 0.8));
  // the king rides after them on the lid of his coffin
  function lidKing(st, E, t) {
    const k = st.ride && st.ride.k; if (!k || k.x === undefined || st.end) return; const hand = st.ev.find(e => e.k === 'hand' && ['aim', 'slam', 'rest'].includes(e.st)), ow = st.ev.find(e => e.k === 'hand' && e.st === 'ow' && e.t < 1.6);
    at(k.x, k.y, () => { put('lid', 0, 0, [-214, -90, 226, 10], c => T2.lid(c), 1.1); T2.pharaoh(-10, -40, t, { s: 1, face: 1, mood: ow ? 'hurt' : hand ? 'roar' : Math.sin(t * 0.7) > 0.5 ? 'roar' : 'grump', noarm: !!armOut(st), arm: ow ? 0.9 : 0.4 + Math.sin(t * 5) * 0.14, arm2: 0.55 + Math.sin(t * 4) * 0.2, reach: hand ? 0.9 : 0.2, lean: Math.sin(t * 3) * 0.04 }); }, clamp(E.slope(k.x) * 0.5, -0.2, 0.3), 0.94);
  }
  function boat(st, E, v) { if (v.x + v.w < 6060 || v.y + v.h < 1400) return; const p = st.way[E.BOAT]; at((p.x0 + p.x1) / 2 - 5, p.y, () => { put('boat', 0, 0, [-292, -192, 304, 96], c => T2.boat(c), 1.2); put('bgold', -176, 4, [-60, -60, 60, 8], c => T2.gold(c, 78, 30, 9), 1.2); }, Math.atan(p.sl)); }
  function hands(st, E, t) {
    if (st.end) return; const X = E.mid(st.way[E.BOAT]), p = st.way[E.BOAT]; for (const e of st.ev) {
      if (e.k !== 'hand' || !e.st || e.st === 'done' || e.st === 'ow' && e.t > 0.8) continue; const x = X + e.hx, y = E.topY(p, x), up = e.st === 'aim' ? 230 - 60 * ease(L01(e.t / 0.6)) - (e.t > 0.9 ? (e.t - 0.9) * -120 : 0) : e.st === 'slam' ? 170 * (1 - L01(e.t / 0.12)) : e.st === 'ow' ? e.t * 420 : 0;
      if (e.st === 'aim') live(g => { const k = L01(e.t); g.fillStyle = 'rgba(30,10,8,' + (0.3 + 0.35 * k).toFixed(2) + ')'; g.beginPath(); g.ellipse(x, y + 1, 30 + 28 * k, 9, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(214,74,40,' + (0.5 + 0.4 * Math.sin(t * 22) * k).toFixed(2) + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 1, 32 + 28 * k, 10, 0, 0, TAU); g.stroke(); });
      const k = st.ride && st.ride.k, w = e.st === 'ow' ? ease(L01(e.t / 0.7)) : 0, sx = k ? k.x + 46 : x - 150, sy = k ? k.y - 232 : y - 190; T2.hand(mix(x, sx + 90, w), mix(y - (e.st === 'ow' ? 0 : up), sy + 30, w), t, { from: [sx, sy], hurt: e.st === 'ow', rot: e.st === 'ow' ? -w * 0.8 : 0 });
    }
  }
  // the sand that bursts into his room and carries them off
  function flood(st, E, v, t) {
    const f = st.flood; if (!f || st.end) return; const x1 = Math.min(f.x, 6172), h = Math.min(260, 90 + f.t * 130) * (st.ride ? Math.max(0, 1 - st.ride.t * 0.22) : 1); if (!st.ride) for (const [x, w, d] of [[4760, 60, 0], [5060, 44, 0.3], [5330, 70, 0.1], [5610, 48, 0.5], [5860, 64, 0.25], [6040, 40, 0.7]]) if (sees(v, x, FY - 300, 420)) T2.pour(x, FY - 760, FY + 4, w, t + x, L01((f.t - d) * 2.4)); if (x1 < v.x - 260 || h < 4) return;
    const top = x => FY - h * (0.7 + 0.14 * Math.sin(x * 0.012 - t * 5) + 0.06 * Math.sin(x * 0.04 - t * 9)), a = Math.max(4470, v.x - 30); live(c => {
      const g = c.createLinearGradient(0, FY - h, 0, FY + 20); g.addColorStop(0, '#f0d29a'); g.addColorStop(0.4, '#cf9a5c'); g.addColorStop(1, '#7a4a32'); c.fillStyle = g; const P = new Path2D(); P.moveTo(a, FY + 6); for (let x = a; x < x1 - 60; x += 18) P.lineTo(x, top(x)); P.quadraticCurveTo(x1 - 26, FY - h * 1.2, x1 + 44, FY - h * 0.86); P.quadraticCurveTo(x1 + 6, FY - h * 0.7, x1 + 26, FY - h * 0.3); P.lineTo(x1 + 66, FY + 6); P.closePath(); c.fill(P); c.save(); c.clip(P);
      for (const [q, w, n, s] of [['rgba(255,240,204,0.55)', 2, 40, 1], ['rgba(92,50,30,0.45)', 1.5, 60, 0.8]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const u = (i * 0.618) % 1, X = a + ((i * 137 + t * 420 * s) % Math.max(60, x1 - a + 60)), Y = FY - h * u * 0.9, l = 30 + i % 5 * 12; c.moveTo(X, Y); c.bezierCurveTo(X + l * 0.3, Y - 5, X + l * 0.6, Y + 5, X + l, Y - 2); } c.stroke(); } c.restore(); c.strokeStyle = 'rgba(86,46,28,0.9)'; c.lineWidth = 2; c.stroke(P); c.strokeStyle = 'rgba(255,246,218,0.9)'; c.lineWidth = 3; c.beginPath(); for (let x = a; x < x1 - 60; x += 18) c.lineTo(x, top(x) + 4); c.stroke();
      for (let i = 0; i < 22; i++) { const u = (i * 0.618) % 1, X = mix(Math.max(4480, v.x), x1 + 30, u), q = (t * 1.6 + i * 0.3) % 1; c.fillStyle = i % 5 ? 'rgba(244,216,164,0.8)' : C.gold; c.beginPath(); c.arc(X, FY - h * (0.8 + Math.sin(q * Math.PI) * 0.5), i % 5 ? 2 + i % 3 : 4.4, 0, TAU); c.fill(); }
    });
  }

  /* ---------- the way out ---------- */
  function outside(st, E, v, t) {
    const X = E.CLIFF, e = st.end; if (v.x < X - 880) live(g => { g.fillStyle = '#9a6a48'; g.fillRect(v.x - 20, v.y - 20, X - 880 - v.x + 24, v.h + 40); });
    T2.strip('shore', X, E.WATER, 60, 2640, 440, (c, a, b) => T2.shore(c, a, b), { top: -330, k: 1 }); put('mount', X, E.HOLE + 80, [-900, -1000, 230, 900], c => T2.mount(c), 0.9);
    const m = e.t < 1.4 ? 'roar' : e.t < 3.6 ? 'look' : e.t < 5.2 ? 'yawn' : 'sleep'; ctx.save(); ctx.beginPath(); ctx.moveTo(X - 260, E.HOLE - 420); ctx.lineTo(X + 420, E.HOLE - 420); ctx.lineTo(X + 420, E.HOLE + 84); ctx.lineTo(X - 200, E.HOLE + 84); ctx.closePath(); ctx.clip(); if (e.t > 0.5) T2.pharaoh(X - 46 + ease(L01((e.t - 0.5) * 3)) * 22, E.HOLE + 226 - ease(L01((e.t - 0.5) * 2)) * 20, t, { face: 1, mood: m, look: 1, lookY: m === 'look' ? -0.4 : 0, arm: m === 'yawn' ? 0.95 : m === 'roar' ? 0.8 : 0.24, arm2: m === 'yawn' ? 0.95 : 0.2 }); ctx.restore(); put('rim', X, E.HOLE + 66, [-240, -50, 190, 70], c => T2.rim(c), 1);
    T2.nile(X + 128, v.x + v.w + 40, E.WATER, v.y + v.h + 60, t, 0.13); put('foot', X + 132, E.WATER, [-90, -40, 100, 34], c => T2.foot(c), 1.1);
  }

  /* ---------- the picture ---------- */
  const gemAt = (k, x, y, sx, sy) => at(x, y, () => put('gem' + k % 4, 0, 0, [-19, -19, 19, 19], c => T2.gem(c, k), 1.8), 0, sx, sy);
  function draw(st, E) {
    const t = st.clock; Lumen.look({ day: 1, dayCol: '#ffffff' }); Lens.flow(0, 0); const v0 = Lens.view(), under = v0.x + v0.w > 6190 && !st.end; skies(st); if (under) cave(st); ctx.save(); Lens.apply(); const v = Lens.view(); v.x -= 6; v.w += 12;
    if (st.end) outside(st, E, v, t); else { rooms(st, E, v); shadows(st, E, v, t); } lights(st, E); if (Lumen.on() && st.dawn < 1) T2.lay(false); if (under) { ctx.restore(); caveClip(() => { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; caveLayers(true); }); ctx.save(); Lens.apply(); } Lumen.mark();
    if (st.end) { boat(st, E, v); T2.cat(st.cat.x, st.cat.y, t, { sit: true, purr: st.end.wet, s: 1.2 }); heroes(st, E, t); front(st, t); ctx.restore(); return; }
    for (const [x, y, s, kind, look] of GIANTS) if (sees(v, x, y - s / 2, s * 0.7)) giant(x, y, s, kind, look); for (const [x, y, hh, w, k, look] of COLS) if (sees(v, x, y - hh / 2, hh * 0.62)) pillar(x, y, hh, w, k, look);
    pits(v); lift(st, E, v, t); rideThings(st, E, v, t); things(st, E, v, t); shoreSand(st, E, v); floors(st, E, v); crushers(st, v, t); roofs(st, E, v); breach(st, E, v);
    lidKing(st, E, t); if (!st.boss ? v.x + v.w > 5000 && v.y + v.h > 1200 : st.boss.st !== 'gone' || !st.ride && st.boss) king(st, E, t); if (st.boss && !['gone', 'wake'].includes(st.boss.st)) st.traps.forEach(q => trap(st, q, t, 1));
    for (const m of st.mum) if (sees(v, m.x, m.y - 40, 120)) { const u = m.st === 'rise' && !m.jump ? L01(m.t / 0.6) : 1; ctx.save(); if (m.jump && m.st === 'rise') { ctx.beginPath(); ctx.rect(E.LIFT[0] + 2, m.y - 400, E.LIFT[1] - E.LIFT[0] - 4, 800); ctx.clip(); } if (m.st === 'off') ctx.globalAlpha *= L01((0.7 - m.t) * 4); T2.mummy(m.x, m.y, t, { face: m.face, walk: m.st === 'walk', seed: m.seed, hot: m.hot, s: 1.12 * (0.6 + 0.4 * u), rot: m.st === 'off' ? m.dir * m.t * 9 : 0 }); if (m.st === 'off' && m.hot) T2.flame(m.x, m.y - 20, 22, t); ctx.restore(); }
    boat(st, E, v); flood(st, E, v, t); const c = st.cat; if (c.st === 'come' && sees(v, c.x, c.y, 60)) T2.cat(c.x, c.y, t, { face: c.face, run: c.run, sit: !c.run, s: 1.15 }); river(st, E, v, t); for (const b of st.bugs) { ctx.save(); ctx.globalAlpha *= b.run ? L01((0.8 - b.run) * 3) : L01(b.t * 4); T2.scarab(b.x, b.y, t + b.x, { face: b.face, s: b.s, rot: b.fly ? b.run * 12 : 0 }); ctx.restore(); }
    // the dust wave of a royal stamp
    for (const w of st.waves) { ctx.save(); ctx.globalAlpha *= L01((470 - w.s) / 160); at(w.x, FY, () => put('wave', 0, 0, [-60, -58, 36, 6], q => { const P = NILE.poly([-54, 3, -28, -6, -10, -24, 2, -46, 14, -52, 26, -44, 27, -30, 18, -36, 14, -24, 20, -8, 24, 3], { smooth: true }); NILE.slab(q, P, '#e6c188', { w: 2, seed: 5, size: [8, 26], shade: 0.4 }); Quill.lines(q, [[-40, -1, -14, -12, 2, -34], [-20, 0, 0, -10, 8, -28], [2, 0, 9, -10, 10, -20]], 1.6, 'rgba(120,74,42,0.7)', { smooth: true }); for (let i = 0; i < 12; i++) { q.fillStyle = i % 3 ? '#e6c188' : '#fff1cf'; q.beginPath(); q.arc(4 + (i * 17) % 30, -56 + (i * 11) % 30, 1.4 + i % 3, 0, TAU); q.fill(); } }, 1.4), 0, w.d, 1); ctx.restore(); }
    for (const g of st.gems) { if (g.got > 0.25 || !sees(v, g.x, g.y, 40)) continue; const u = g.got ? g.got / 0.25 : 0; ctx.save(); ctx.globalAlpha *= 1 - u; gemAt(g.k, g.x, g.y - u * 40 + Math.sin(t * 2.6 + g.k) * 3.4, (1 + u * 0.7) * (Math.cos(t * 2 + g.k) * 0.06 + 0.97), 1 + u * 0.7); ctx.restore(); }
    heroes(st, E, t); hands(st, E, t); front(st, t); ctx.restore();
  }
  function front(st, t) { live(g => { for (const p of st.puff) { const r = p.r * (1 - p.t * 0.6); g.globalAlpha = 0.85 * (1 - p.t); g.fillStyle = p.t < 0.4 ? '#f2c45c' : '#c9572a'; g.beginPath(); g.arc(p.x, p.y - p.t * 16, Math.max(0.1, r), 0, TAU); g.fill(); } }); for (const f of st.fires) T2.flame(f.x, f.y + 10, 20, t); }

  /* ---------- the dark ---------- */
  const AMB = { night: '#8a9ab4', tomb: '#2c2628', hall: '#6e5038', cave: '#565c60' };
  function lights(st, E) {
    const t = st.clock, z = Lens.zz, h = st.h, L = [], add = (x, y, r, col, k = 1, sq = 1) => L.push([Lens.sx(x), Lens.sy(y), r * z, col, k, sq]), x = Lens.x, fl = 1 + Math.sin(t * 13) * 0.025 + Math.sin(t * 29) * 0.018, beams = [], day = st.dawn;
    let amb = tMix(AMB.night, AMB.tomb, L01((x - 860) / 330)); if (x > 1200 && st.hall > 0 && x < 4100) amb = tMix(amb, AMB.hall, st.hall * 0.75); if (st.ride) amb = tMix(AMB.tomb, AMB.cave, L01(st.ride.t)); if (st.end) amb = tMix(AMB.cave, '#ffffff', day); if (day >= 1) return;
    const p = h[0], b = h[1]; if (st.torch.k > 0.02 && E.alive(p)) { const [tx, ty] = E.torchAt(p), k = st.torch.k; add(tx, ty + 14, E.S.light * 1.28 * fl, '#e2a062', 0.95 * k); add(tx, ty + 14, E.S.light * 0.72 * fl, '#ffe2b4', 0.8 * k); } if (st.lift.st === 'down') add(4310, st.lift.y - 90, 900, '#7a5440', 0.85 * (0.35 + 0.65 * st.torch.k)); add(p.x, p.y - 32, 104, '#a88868', 0.75); add(b.x, b.y - 32, 118, '#8e9aa8', 0.85);
    for (const q of st.bowls) if (q.k > 0.02) { add(q.x, q.y - 150, 430 * fl, '#e09a56', 0.95 * q.k); add(q.x, q.y - 150, 200, '#ffe0a8', 0.7 * q.k); } if (st.oil > 0) for (let X = 3230; X < 4060; X += 200) { const u = L01((st.oil - Math.abs(X - 3270) / 780) * 6); if (u > 0) { add(X, -480, 420 * fl, '#e8a860', 0.7 * u); add(X, -120, 330, '#b88450', 0.4 * u); } } for (const f of st.fires) add(f.x, f.y, 190, '#ffb868', 0.95); for (const q of st.puff) if (q.r > 12) add(q.x, q.y, 130 * (1 - q.t), '#f0a05a', 0.8);
    for (const q of st.seals) if (E.here(st, q) && (q.lit > 0.1 || q.hit)) add(q.x, q.y, 78, '#ffd88a', q.hit ? 0.9 : 0.85 * L01(q.lit * 4)); for (const q of st.webs.concat(st.lift.webs, st.ev)) if (q.b > 0 && q.b < 1) add(q.x, q.k === 'wood' ? E.riv(q.x) - 90 : (q.y === undefined ? st.lift.y : q.y) - 110, 330, '#ffb060', Math.sin(q.b * Math.PI)); for (const q of st.lions) if (q.glow > 0 && !q.off) add(q.x - 10, q.y - 60, 70, '#ffe07a', q.glow * 0.8); if (st.lift.st === 'down') for (const [y, e] of HOLES) add(4310 + e * 210, y - 55, 130, '#8a8a80', 0.5);
    const B = st.boss, near = x > 4500 && x < 6300; if (near && !st.ride) { add(5380, FY - 230, 330, '#a89474', 0.5); if (B && B.st !== 'gone') { add(B.x, FY - 230 - (B.up || 0), 330, '#c4b496', 0.62); for (const q of st.traps) if (q.st === 'set') add(q.x, FY, 130, '#e8c070', 0.55, 0.5); } if (st.flood) { add(st.flood.x - 40, FY - 150, 560, '#f0c890', 1); add(st.flood.x - 480, FY - 200, 520, '#c89878', 0.8); add(6350, FY - 80, 420, '#b0b4b0', 0.8); } }
    if (st.ride && !st.end) { const q = st.way[E.BOAT], X = E.mid(q); add(X + 60, q.y - 90, 620, '#c89c70', 0.55); add(X + 520, q.y - 40, 460, '#8a949c', 0.5); if (st.ride.k) add(st.ride.k.x, q.y - 160, 400, '#c4b496', 0.7); for (const e of st.ev) if (e.k === 'seal') { add(e.x, E.riv(e.x) - 112, 130, '#ffd88a', 0.9); if (e.st === 'hit') add(e.x + E.GATE2, E.riv(e.x) - 90, 240, '#ffd88a', 0.6); } else if (e.k === 'wood' && !e.b) add(e.x, E.riv(e.x) - 80, 220, '#c8a080', 0.6); const d = E.CLIFF - X; if (d < 1500) add(E.CLIFF, E.HOLE, 900, '#ffe9c8', L01(1 - d / 1500) * 1.4); }
    if (x > 1100 && !st.ride && !near) for (const q of st.gems) if (!q.got && Math.abs(q.x - x) < 700) add(q.x, q.y, 34, '#c8c0a8', 0.5);
    // the moon looks in: at the door, and through slits high in the hall
    if (st.gates[0] > 0 && x < 1800) beams.push([[[Lens.sx(1100), Lens.sy(-230)], [Lens.sx(1100), Lens.sy(0)], [Lens.sx(1330), Lens.sy(4)], [Lens.sx(1220), Lens.sy(-150)]], '#76889e', 0.5 * st.gates[0]]); if (x > 1200 && x < 4200) for (const X of [1810, 2520]) beams.push([[[Lens.sx(X), Lens.sy(-660)], [Lens.sx(X + 40), Lens.sy(-660)], [Lens.sx(X - 150), Lens.sy(6)], [Lens.sx(X - 270), Lens.sy(6)]], '#6c7c92', 0.42]);
    if (day > 0) amb = tMix(amb, '#ffffff', day); T2.light(amb, L, beams);
  }
  function top(st, E) {
    const t = st.clock, h = st.h, x = Lens.x, fl = 1 + Math.sin(t * 13) * 0.025 + Math.sin(t * 29) * 0.018, day = st.dawn; if (day < 1) T2.lay(Lumen.marked);
    // what shines by itself
    ctx.save(); Lens.apply(); const v = Lens.view(), p = h[0]; if (day < 1) for (const [X, Y, s, kind] of GIANTS) if (sees(v, X, Y - s, s)) { const q = X < 1100 ? Math.max(0, ...st.bowls.slice(0, 2).map(b => b.k * L01(1.4 - Math.abs(b.x - X) / 380))) : st.hall * (X < 4100 ? 1 : 0); T2.eyes(X, Y, s, kind, t, q * 0.8); }
    flames(st, v, t); for (const q of st.bowls) if (q.k > 0.05 && sees(v, q.x, q.y - 140, 200)) shine(q.x, q.y - 150, 130, '255,170,80', 0.32 * q.k); if (st.torch.k > 0.05 && E.alive(p) && !(st.end && st.end.wet)) { const [tx, ty] = E.torchAt(p); shine(tx + p.face * 2, ty - 12, 92 * fl, '255,180,90', 0.34 * st.torch.k); Lumen.lamp(tx, ty, 300, '#ffb066', 0.3 * st.torch.k); T2.flame(tx + p.face * (p.act > 0 ? 8 : 3), ty + 6, 16 * st.torch.k, t); } for (const f of st.fires) { shine(f.x, f.y, 70, '255,170,80', 0.5); T2.flame(f.x, f.y + 10, 18, t); }
    if (day <= 0) {
      if (x < 3300 && x > 1100) pitEyes(v, t); live(g => { g.fillStyle = '#f0c65e'; for (const m of st.mum) if (m.st !== 'off') for (const X of [0.6, 10.6]) { g.beginPath(); g.ellipse(m.x + m.face * X * 1.12, m.y - 82, 3, 3.2, 0, 0, TAU); g.fill(); } g.fillStyle = '#d9703c'; for (const b of st.bugs) if (!b.run) { g.beginPath(); g.arc(b.x + b.face * 14, b.y - 9, 1.8, 0, TAU); g.fill(); } }); windLines(st, t); if (st.ride) breachGlow(st, E, v, t); if (st.torch.k < 0.3 && st.boss && st.boss.st === 'hunt') for (const m of [-1, 1]) shine(st.boss.x + st.boss.face * (10 + m * 18), FY - 276, 26, '255,226,150', 0.7);
    }
    if (x > 1000 && !st.ride && !st.end) live(g => { g.globalCompositeOperation = 'lighter'; const [tx, ty] = E.torchAt(p); for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * 0.09, d = 60 + (i * 47) % 230, k = L01(1 - d / 300) * st.torch.k * (0.5 + 0.5 * Math.sin(t * 1.4 + i)); if (k > 0.03) { g.fillStyle = 'rgba(255,226,170,' + (0.5 * k).toFixed(3) + ')'; g.fillRect(tx + Math.cos(a) * d, ty + Math.sin(a * 1.3) * d * 0.7 + Math.sin(t + i) * 8, 2, 2); } } });
    ctx.restore();
  }

  /* ---------- HUD ---------- */
  const crown = () => put('hudking', 0, 0, [-13, -15, 13, 13], c => NILE.kingHead(c, 0, -1, 10.5, { col: C.gold, gold: true, crown: 'none', lw: 0.9, paint: 1, beard: false }), 1.4);
  function words(st) {
    for (const w of st.words) { const u = w.t, k = u < 0.12 ? 0.5 + u * 5 : Math.max(1, 1.1 - (u - 0.12)), y = Lens.sy(w.y) - 46 * (1 - Math.exp(-u * 2.6)), m = 24 + w.s.length * w.size * 0.27, x = clamp(Lens.sx(w.x), m, W - m - (y < 150 ? 104 : 0)), q = wordAt(w, w.s, x, Math.max(76, y), w.size, PICTURE); ctx.save(); ctx.globalAlpha *= clamp((1.5 - u) * 3.4, 0, 1); ctx.translate(q[0], q[1]); ctx.scale(k, k); ctx.font = w.size + 'px "Lilita One", "Arial Rounded MT Bold", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = w.size * 0.24; ctx.strokeStyle = INK; ctx.strokeText(w.s, 0, 0); ctx.fillStyle = w.col; ctx.fillText(w.s, 0, 0); ctx.restore(); }
  }
  function hud(st, E) {
    const X = x => Lens.sx(x), Y = y => Lens.sy(y), K = SHRUNK; Lens.time(st.waiting); HUD.count(0, () => gemAt(1, 0, 0, 0.72, 0.72), st.found, E.GEMS.length + E.JARS.length); const B = st.boss; if (B && B.st !== 'gone' && B.st !== 'wake') HUD.count(1, crown, B.n, 3);
    words(st);
    if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W); if (st.waiting) HUD.say(K.BREAK, 0.4); if (st.waiting || G.introT > 0 || st.state !== 'go') return; const P = E.plan(st), p = P.p, o = P.o, [a, b] = st.h, n = st.stats, say = (h, w, s) => HUD.prompt(h.id, w, s, { at: [X(h.x), Y(h.y - 78)] });
    if (E.alive(a)) { if (p.act && n.thrown < 9 && !st.fires.length || p.why === 'wood' && p.act) say(a, 'act', { bowl: 'Throw fire', web: 'Burn it', rope: 'Burn the rope', mum: 'Fire!', wood: 'Burn it!' }[p.why] || 'Fire!'); else if (p.why === 'shield' && n.shield < 2) say(a, p.face > 0 ? 'right' : 'left', 'Back to the wind'); else if (p.why === 'lure' && B && B.st === 'hunt') say(a, [], 'Lead him here'); else if (p.why === 'over' || p.why === 'dodge') say(a, p.why === 'over' ? 'jump' : p.dir > 0 ? 'right' : 'left', ''); else if (!st.torch.on) Math.abs(a.x - b.x) < 90 ? say(a, [], 'Stay with Bo') : say(a, a.x < b.x ? 'right' : 'left', 'Go to Bo'); }
    if (E.alive(b)) { if (o.act && (o.why === 'spark' || o.why === 'trap' || o.why === 'hand' || o.why === 'gate')) say(b, 'act', { spark: 'Strike sparks', trap: 'NOW!', hand: 'Hit it!', gate: 'Hit the beetle' }[o.why]); else if (o.act && n.seals + n.jammed + n.mummies < 9) say(b, 'act', { seal: 'Hit the beetle', lion: 'Shut it up', jam: 'Jam it', bonk: 'Bonk!', bug: 'Shoo!', jar: '' }[o.why] || ''); else if (o.why === 'post' && B && B.n < 2) say(b, [], 'Wait here'); else if (o.why === 'spark') { if (Math.abs(a.x - b.x) > 40) say(b, b.x < a.x ? 'right' : 'left', 'Go to Pip'); } else if (o.why === 'over' || o.why === 'dodge') say(b, o.why === 'over' ? 'jump' : o.dir > 0 ? 'right' : 'left', ''); }
  }
  return { backdrop, draw, top, hud, words };
})();
