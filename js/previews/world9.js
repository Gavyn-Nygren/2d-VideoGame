/* Pip & Bo - Level previews for World 9 (see js/previews/preview-core.js for how to write one). */
'use strict';

/* ---------- shared bits for World 9 (every top-level name starts with pw9) ---------- */
// draws scene(k) and, at the end of the loop, fades the opening frame in over it, so the loop has no seam
function pw9Loop(v, k, scene, from = 0.93) {
  scene(k);
  if (k > from) { v.ctx.save(); v.ctx.globalAlpha *= v.ease.inOut(v.seg(k, from, 1)); scene(0); v.ctx.restore(); }
}
// a vertical gradient from y0 to y1 through the given colours
function pw9Grad(v, y0, y1, cols) {
  const g = v.ctx.createLinearGradient(0, y0, 0, y1);
  cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
  return g;
}
// a friendly volcano cone with a glowing top and fluffy grey puffs (x = crater, base = foot line, s = size)
function pw9Volcano(v, x, base, s, t, body, shade) {
  const ctx = v.ctx, top = base - 100 * s, w = 110 * s;
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(x - w, base); ctx.quadraticCurveTo(x - w * 0.4, base - 60 * s, x - 18 * s, top); ctx.lineTo(x + 18 * s, top);
  ctx.quadraticCurveTo(x + w * 0.4, base - 60 * s, x + w, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade;
  ctx.beginPath(); ctx.moveTo(x + 6 * s, top); ctx.lineTo(x + 18 * s, top); ctx.quadraticCurveTo(x + w * 0.4, base - 60 * s, x + w, base); ctx.lineTo(x + 34 * s, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff9a4a'; ctx.beginPath(); ctx.ellipse(x, top, 19 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.ellipse(x, top - 0.5, 12 * s, 2.4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,80,0.8)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8 * s, top + 3 * s); ctx.quadraticCurveTo(x - 15 * s, top + 22 * s, x - 11 * s, top + 38 * s);
  ctx.moveTo(x + 8 * s, top + 3 * s); ctx.quadraticCurveTo(x + 13 * s, top + 18 * s, x + 18 * s, top + 30 * s); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const f = v.phase(t, 6, i), y = top - 6 * s - f * 90 * s, r = (8 + f * 20) * s, px = x + Math.sin(f * 5 + i) * 8 * s + f * 30 * s;
    v.fillCircle(px, y, r, 'rgba(150,140,160,' + (0.75 - f * 0.45).toFixed(3) + ')');
    v.fillCircle(px - r * 0.3, y - r * 0.3, r * 0.55, 'rgba(205,198,212,' + (0.6 - f * 0.35).toFixed(3) + ')');
  }
}
// a fluffy grey ash clump
function pw9Clump(v, x, y, r) {
  v.fillCircle(x, y, r, '#8e8598');
  v.fillCircle(x - r * 0.3, y - r * 0.3, r * 0.5, '#b9b1c2');
}

// a piece of the real level: its own rules set it up once (movers, scenery, coins), after that each frame puts everything
// where it should be for the picture and the level draws itself. go(st, on) does that; heroes(st) draws the pair
const pw9Stages = {};
function pw9Stage(v, name, cam, go, heroes) {
  const M = MODES[LEVELS.find(l => l.name === name).mode], kits = [Movers, Pools, Props, Pickups], old = kits.map(k => k.list), keep = [G.mst, G.mode, G.level, Lumen.lamp, Lumen.look, Lumen.flash, HUD.meter, Pickups.got, Pickups.total], cam0 = [Cam.on, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy, Cam._art, Cam.cfg], c = v.ctx;
  c.save(); c.scale(v.W / W, v.W / W);
  v.game(() => { try {
    G.mode = 'preview'; Lumen.lamp = Lumen.look = Lumen.flash = HUD.meter = () => {};
    let q = pw9Stages[name]; if (!q) { const def = LEVELS.find(l => l.name === name); G.level = { def, grid: def.map.map(r => r.split('')), cols: def.map[0].length, rows: def.map.length, sw: {}, plates: [] }; for (const k of kits) k.list = []; G.mst = {}; M.setup(G.mst, G.level); q = pw9Stages[name] = { L: G.level, st: G.mst, lists: kits.map(k => k.list) }; }
    G.level = q.L; G.mst = q.st; kits.forEach((k, i) => { k.list = q.lists[i]; }); go(q.st);
    Object.assign(Cam, { on: true, z: cam.z, x: cam.x - W / cam.z / 2, y: cam.y - H / cam.z / 2, cx: cam.x, cy: cam.y, _art: 1, cfg: Object.assign({}, q.L.def.cam) });
    c.save(); M.backdrop(); c.restore(); c.save(); c.scale(cam.z, cam.z); c.translate(-Cam.x, -Cam.y); if (M.back) M.back(); M.draw(); heroes(q.st); c.save(); M.drawTop(); c.restore(); c.restore();
  } finally { kits.forEach((k, i) => { k.list = old[i]; }); [G.mst, G.mode, G.level, Lumen.lamp, Lumen.look, Lumen.flash, HUD.meter, Pickups.got, Pickups.total] = keep; [Cam.on, Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy, Cam._art, Cam.cfg] = cam0; } });
  c.restore();
}
// a short cut to dark between two pieces
const pw9Cut = (v, u, len) => { const k = Math.max(0, 1 - u / 0.25, 1 - (len - u) / 0.12); if (k > 0) { v.ctx.fillStyle = `rgba(30,16,26,${k * 0.92})`; v.ctx.fillRect(0, 0, v.W, v.H); } };

/* ---------- 9-1 Pompeii Escape ---------- */
// three pieces of the run: over the roofs with the cloud behind them, down the flooded street, away on the ship
definePreview('Pompeii Escape', {
  blurb: 'The mountain is awake! Over the roofs, down the flooded street and away on the last ship.',
  loop: 8.1, still: 1.35,
  draw(v, t) {
    const n = Math.min(2, Math.floor(t / 2.7)), u = t - n * 2.7;
    if (n === 0) {
      // along the roofs: columns 78 to 96, a jump over the street at 85
      const at = d => { const x = (77.5 + (u - d) * 7.3) * T, a = 84.6 * T, b = 88.8 * T; let y = x < a ? 16 * T : 19 * T, vy = 0; if (x > a && x < b) { const k = (x - a) / (b - a); y = 16 * T - 330 * k * (1 - k) + 90 * k * k; vy = k < 0.4 ? -300 : 300; } return { x, y, air: x > a && x < b, vy }; };
      const P = at(0), B = at(0.36); pw9Stage(v, 'Pompeii Escape', { x: P.x - 10, y: 15.6 * T, z: 1.6 }, st => { Object.assign(st, { T: t, sky: 1.15, boom: 60, cloud: B.x - 170, rocks: [{ x: 93 * T, y: 19 * T, t: Math.min(1.1, u * 0.62), r: 15, s: 1 }], blast: 0.2, decal: [] }); }, () => { for (const [id, q] of [[1, B], [0, P]]) v.hero(id, q.x, q.y, { face: 1, vx: 220, air: q.air, vy: q.vy, mood: 'scared', outfit: 'now' }); });
    } else if (n === 1) {
      // the raft goes over the second fall
      const X = (331.5 + u * 8.6) * T, m0 = X + PMP.flood.w / 2, sl = PMP.deckY(m0 + 20) - PMP.deckY(m0 - 20), y = PMP.deckY(m0), hop = (id, d) => { const q = X + PMP.flood.w * (id ? 0.38 : 0.66), k = clamp((q - 334.4 * T - d) / (5.6 * T), 0, 1); return Math.sin(k * Math.PI) * 74; };
      pw9Stage(v, 'Pompeii Escape', { x: m0 + 40, y: y - 50, z: 1.55 }, st => { Object.assign(st, { T: t, sky: 2, boom: 60, cloud: X - 420, rocks: [], blast: 0 }); Object.assign(st.raft, { x: X, y, go: 5, tilt: clamp(sl * 0.012, 0, 0.17), wait: false }); }, () => { for (const id of [1, 0]) { const h = hop(id, 0); v.hero(id, X + PMP.flood.w * (id ? 0.38 : 0.66), y - h + (id ? -1 : 1) * clamp(sl, 0, 14) * 0.6, { face: 1, air: h > 2, vy: -100, mood: sl > 8 ? 'wow' : 'happy', pose: sl > 8 ? 'cheer' : '', outfit: 'now' }); } });
    } else {
      const X = (418 + u * 5) * T; pw9Stage(v, 'Pompeii Escape', { x: X + 250, y: 21.6 * T, z: 1 }, st => { Object.assign(st, { T: t, sky: 3, boom: 60, cloud: -900, rocks: [], blast: 0, cut: [1, 1], away: 2 }); Object.assign(st.ship, { x: X, y: 26 * T + Math.sin(t * 2.4) * 3 }); }, () => { for (const id of [0, 1]) { const h = Math.abs(Math.sin(t * 5 + id * 1.4)) * 16; v.hero(id, X + 330 + id * 46, 26 * T - h, { face: 1, air: h > 5, mood: 'happy', pose: 'cheer', outfit: 'now' }); } });
    }
    pw9Cut(v, u, 2.7);
  },
});

/* ---------- 9-2 San Francisco 1906 Quake ---------- */
// three pieces: the street breaks under them, the hotel goes over with both on top, the quilt on the cable car
definePreview('San Francisco 1906 Quake', {
  blurb: 'The street breaks, the hotel tips over, and the cable car won’t stop. Catch everyone!',
  loop: 9, still: 7.3,
  draw(v, t) {
    const n = Math.min(2, Math.floor(t / 3)), u = t - n * 3, M = MODES.quake, name = 'San Francisco 1906 Quake', H = SFQ.hotel;
    // both run at x with a hop over every crack; y comes from the slabs
    if (n === 0) {
      const at = (st, x) => { const q = st.slabs.find(z => x >= z.x0 - 4 && x <= z.x1 + 4), e = st.slabs.find(z => Math.abs(z.x1 - x) < 62 || Math.abs(z.x0 - x) < 62), k = e ? 1 - Math.min(Math.abs(e.x1 - x), Math.abs(e.x0 - x)) / 62 : 0; return { y: (q ? M.top(q, clamp(x, q.x0, q.x1)) : sfqHill(x) + 6) - Math.sin(k * 1.57) * 52, air: k > 0.05 }; };
      const X = 1180 + u * 230; pw9Stage(v, name, { x: X + 60, y: sfqHill(X) - 70, z: 1.25 }, st => { Object.assign(st, { T: t, quake: 9, shake: 1, tear: X - 330, fall: 0, sail: 0, blanket: 0 }); st.car.go = 0; for (const q of st.slabs) { const b = q.i % 2 ? 1 : -1, s = Math.max(0, st.tear - q.x1) / 230; Object.assign(q, { ph: 'broken', dy: ((q.i * 7) % 5 - 2) * 11 + s * s * 420, da: b * 0.05 + Math.sin(t * 5 + q.i) * 0.02 + s * b * 0.3 }); } M.place(st, 0); st.h.forEach(h => { h.out = 1; }); }, st => { for (const [id, d] of [[1, 64], [0, 0]]) { const x = X - d, a = at(st, x); v.hero(id, x, a.y, { s: SFQ.S, face: 1, vx: 230, air: a.air, vy: a.air ? -60 : 0, mood: 'scared' }); } });
    } else if (n === 1) {
      const a = 1.571 * Math.pow(clamp((u - 0.3) / 2, 0, 1), 2.2); pw9Stage(v, name, { x: SFQ.foot[0] + 40 + a * 90, y: 400, z: 0.56 }, st => { Object.assign(st, { T: t, quake: 40, shake: 0, fall: 2, turn: a, down: a > 1.57 ? u - 2.3 : 0, face: 1, blanket: 0, tear: 3300 }); st.car.go = 0; M.place(st, 0); st.h.forEach(h => { h.out = 1; }); }, st => { for (const id of [1, 0]) { const w = a < 0.5 ? M.at(st, 60 + id * 46 - a * 90, SFQ.roof) : M.at(st, 0, SFQ.roof + 14 + (a - 0.5) * (60 + id * 50) + id * 34), j = a > 1.57 ? Math.abs(Math.sin(u * 9 + id)) * 22 : 0; v.hero(id, w[0], w[1] - j, { s: 1.5, face: a < 0.5 ? -1 : 1, vx: a > 0.02 && a < 1.5 ? -160 : 0, mood: a > 1.57 ? 'joy' : 'scared' }); } });
    } else {
      const x = 7480 + u * 330; pw9Stage(v, name, { x: x + 70, y: sfqHill2(x) - 130, z: 1.16 }, st => { Object.assign(st, { T: t, quake: 60, shake: 0, fall: 2, turn: 1.571, down: 5, blanket: 1, sat: ['lady', 'cop', 'kid', 'goat', 'granny'], sag: Math.max(0, 1 - Math.abs(u - 1.62) * 3) }); const c = st.car; Object.assign(c, { x, go: 3, ph: x / 15, fly: 0 }); for (let i = 0; i < 9; i++) M.place(st, 0.03); const S = c.seg; st.drops.forEach(q => { q.t = -1; q.done = q.x < x - 300 ? 1 : 0; }); const q = st.drops[6], k = u / 1.45; if (k < 1) { const X1 = (S.x0 + S.x1) / 2 + 30, Y1 = (S.y0 + S.y1) / 2 - 27; Object.assign(q, { t: Math.max(0.01, k * 1.35), done: 0, px: q.bx + (X1 - q.bx) * k, py: q.by + (Y1 - q.by) * k * k - Math.sin(k * 3.14) * 34 }); } else q.done = 1; st.h.forEach((h, i) => { const s = 180 + (i ? -52 : 52), f = s / 300; Object.assign(h, { out: 0, g: S, s, run: 0, hold: 0, push: 0, x: S.x0 + (S.x1 - S.x0) * f, y: S.y0 + (S.y1 - S.y0) * f, vy: 0 }); }); }, () => {});
    }
    pw9Cut(v, u, 3);
  },
});

/* ---------- 9-3 Ice Age Glacier ---------- */
// the ice floe: bottom middle at the origin, w wide and h thick
function pw9Floe(v, w, h) {
  const ctx = v.ctx;
  ctx.fillStyle = '#7cc4ec'; v.rr(-w / 2, -h, w, h, 5); ctx.fill();
  ctx.fillStyle = '#bfeaff'; v.rr(-w / 2, -h, w, h - 4, 5); ctx.fill();
  ctx.fillStyle = '#fff'; v.rr(-w / 2 + 2, -h - 2, w - 4, 6, 3); ctx.fill();
  ctx.strokeStyle = '#4f9fd6'; ctx.lineWidth = 2; v.rr(-w / 2, -h, w, h, 5); ctx.stroke();
}
// a friendly woolly mammoth (after the level's own): feet at (x, y), s = size, dir 1 faces right
function pw9Mammoth(v, x, y, s, dir, t, toot) {
  const ctx = v.ctx, fur = '#8b5a3c', dark = '#5e3a24';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ctx.fillStyle = dark; for (const lx of [-38, -18, 14, 32]) { v.rr(lx - 8 + Math.sin(t * 6 + lx) * 3, -34, 16, 34, 6); ctx.fill(); }
  ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-4, -54, 54, 36, 0, 0, Math.PI * 2); ctx.fill();
  v.circle(40, -74, 28); ctx.fill(); v.circle(30, -96, 16); ctx.fill();
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(22, -74, 10, 15, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = fur; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(60, -68);
  if (toot) ctx.bezierCurveTo(78, -78, 84, -104, 76, -122); else ctx.bezierCurveTo(72, -50, 70, -26, 82, -20);
  ctx.stroke();
  ctx.strokeStyle = '#fffbe9'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(56, -60); ctx.quadraticCurveTo(76, -38, 92, -54); ctx.stroke();
  v.fillCircle(48, -82, 6, '#fff'); v.fillCircle(50, -82, 3.4, v.c.ink);
  ctx.restore();
  if (toot) for (let i = 0; i < 2; i++) {
    const u = v.phase(t, 1.2, i * 0.6);
    ctx.save(); ctx.globalAlpha *= 1 - u; v.text('♪', x + dir * (78 + u * 30) * s, y - 124 * s - u * 16, 12, '#fff'); ctx.restore();
  }
}
// Pip steers with the pole and Bo hops and ducks; the floe cracks, they swap seats in mid-air, Bo steers on, and a
// happy hop at the end puts them back in their first seats for the next loop
definePreview('Ice Age Glacier', {
  blurb: 'Slide down the glacier on one ice floe: one steers, one hops and ducks!',
  loop: 7, still: 3.3,
  draw(v, t) { pw9Loop(v, t / 7, k => this.scene(v, k, k * 7), 0.955); },
  scene(v, k, t) {
    const ctx = v.ctx, W = v.W, FX = 112, sl = 0.2, ang = Math.atan(sl), gyAt = x => 122 + (x - FX) * sl;
    const Sk = q => 92 * q * 7 + 70 * v.ease.inOut(v.seg(q, 0.3, 0.44)), S = Sk(k);
    const scr = wx => wx - S;   // world x -> screen x
    const archW = Sk(0.215) + FX, gapW = Sk(0.475) + FX, crackW = Sk(0.6) + FX;
    // sky, pale sun, far snowy peaks, near hills with pines (each scrolls slower than the ice)
    ctx.fillStyle = pw9Grad(v, 0, v.H, ['#7ec8f7', '#c9ecff', '#eef9ff']); ctx.fillRect(0, 0, W, v.H);
    v.fillCircle(270, 28, 20, 'rgba(255,253,235,0.35)'); v.fillCircle(270, 28, 13, 'rgba(255,253,235,0.95)');
    for (let i = 0; i < 5; i++) {
      const x = ((i * 92 - S * 0.07) % 460 + 460) % 460 - 70, h = 44 + (i * 17) % 26, w = 56 + (i * 13) % 20, y = 82;
      ctx.fillStyle = '#b9d6ef'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w, y); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - w * 0.3, y - h * 0.7); ctx.lineTo(x, y - h); ctx.lineTo(x + w * 0.3, y - h * 0.7); ctx.lineTo(x + w * 0.1, y - h * 0.62); ctx.lineTo(x - w * 0.1, y - h * 0.72); ctx.fill();
    }
    const hy = x => 84 + Math.sin((x + S * 0.28) * 0.02) * 6 + Math.sin((x + S * 0.28) * 0.047 + 2) * 3;
    ctx.fillStyle = '#e3f3fc'; ctx.beginPath(); ctx.moveTo(0, v.H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, hy(x)); ctx.lineTo(W, v.H); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = ((i * 97 - S * 0.28) % 388 + 388) % 388 - 30, y = hy(x) + 4;
      ctx.fillStyle = '#6f4a32'; ctx.fillRect(x - 1.5, y - 5, 3, 6);
      for (let j = 0; j < 2; j++) { ctx.fillStyle = j ? '#4f9a7c' : '#3f8a6e'; ctx.beginPath(); ctx.moveTo(x - 9 + j * 2, y - 4 - j * 7); ctx.lineTo(x, y - 18 - j * 7); ctx.lineTo(x + 9 - j * 2, y - 4 - j * 7); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 3, y - 20); ctx.lineTo(x, y - 25); ctx.lineTo(x + 3, y - 20); ctx.fill();
    }
    // Mammo trots along the hills beside them and toots at the end
    const mx = 284;
    pw9Mammoth(v, mx, hy(mx) + 3, 0.2, -1, t, k > 0.8);
    // the glacier: ice with a snowy top, broken by one crevasse
    const g0 = scr(gapW) - 22, g1 = scr(gapW) + 22;
    const iceRun = (a, b) => {
      ctx.fillStyle = '#93d3f3'; ctx.beginPath(); ctx.moveTo(a, v.H); ctx.lineTo(a, gyAt(a)); ctx.lineTo(b, gyAt(b)); ctx.lineTo(b, v.H); ctx.fill();
      for (const [d, col, lw] of [[14, 'rgba(255,255,255,0.35)', 3], [32, 'rgba(110,185,230,0.55)', 4]]) v.line(a, gyAt(a) + d, b, gyAt(b) + d, col, lw);
      v.line(a, gyAt(a) + 3, b, gyAt(b) + 3, '#d6eefb', 8); v.line(a, gyAt(a) + 1, b, gyAt(b) + 1, '#fff', 5);
    };
    if (g1 < -10 || g0 > W + 10) iceRun(-10, W + 10);
    else {
      iceRun(-10, g0); iceRun(g1, W + 10);
      ctx.fillStyle = pw9Grad(v, gyAt(g0), v.H, ['#3d80c4', '#1b3d6c']);
      ctx.beginPath(); ctx.moveTo(g0, gyAt(g0) + 2); ctx.lineTo(g0 + 7, gyAt(g0) + 22); ctx.lineTo(g0 + 3, v.H); ctx.lineTo(g1 - 3, v.H); ctx.lineTo(g1 - 6, gyAt(g1) + 20); ctx.lineTo(g1, gyAt(g1) + 2); ctx.fill();
      v.fillCircle(g0 - 1, gyAt(g0) + 2, 5, '#fff'); v.fillCircle(g1 + 1, gyAt(g1) + 2, 5, '#fff');
    }
    // the crack: a zigzag that runs down through the ice where the floe splits
    const cx = scr(crackW), grow = v.seg(k, 0.56, 0.62);
    if (grow > 0 && cx > -20 && cx < W + 20) {
      const cy = gyAt(cx), pts = [[0, 0], [5, 10], [-4, 20], [6, 32], [-3, 46], [4, 60]];
      ctx.strokeStyle = '#1f4f86'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let i = 0; i < Math.max(2, Math.ceil(pts.length * grow)); i++) { const [dx, dy] = pts[i]; if (i) ctx.lineTo(cx + dx, cy + dy); else ctx.moveTo(cx + dx, cy + dy); }
      ctx.stroke(); ctx.lineJoin = 'miter';
    }
    // the icicle arch: back legs first, its top and icicles in front of the riders
    const ax = scr(archW), aOn = ax > -60 && ax < W + 60;
    if (aOn) {
      ctx.fillStyle = '#a9dcf5';
      for (const [x, d] of [[ax - 30, -1], [ax + 30, 1]]) { ctx.beginPath(); ctx.moveTo(x + d * 8, gyAt(x) + 2); ctx.lineTo(x + d * 2, gyAt(x) - 52); ctx.lineTo(x - d * 6, gyAt(x) - 52); ctx.lineTo(x - d * 2, gyAt(x) + 2); ctx.fill(); }
    }
    // the ride: speed by the pole, a duck under the arch, a hop over the crevasse
    const duck = v.seg(k, 0.15, 0.18) * (1 - v.seg(k, 0.26, 0.29));
    const hopK = v.seg(k, 0.42, 0.53), split = k > 0.6 && k < 0.72, swapped = k >= 0.66 && k < 0.88;
    const back = v.seg(k, 0.88, 0.955), hopBack = back > 0 && back < 1;   // the happy hop back to the first seats
    const fy = gyAt(FX) + v.hop(hopK, 24), push = k > 0.3 && k < 0.42;
    const floeA = v.seg(k, 0.66, 0.7);
    ctx.save(); ctx.translate(FX, fy); ctx.rotate(ang);
    if (split) {   // the two halves slide apart and sink into the crack
      const s = v.seg(k, 0.6, 0.7);
      for (const d of [-1, 1]) {
        ctx.save(); ctx.globalAlpha *= 1 - s; ctx.translate(d * (17 + s * 26), s * s * 30); ctx.rotate(d * s * 0.8); pw9Floe(v, 32, 11); ctx.restore();
      }
    }
    if (!split || floeA > 0) {
      ctx.save(); if (split) { ctx.scale(0.5 + 0.5 * floeA, floeA); }
      // the steerer's pole: pushing strokes, or held up
      // (laid back low while ducking, so it clears the icicles)
      const ph = v.phase(t, 0.35), tipX = push ? -40 - ph * 26 : v.lerp(-44, -60, duck), tipY = push ? 2 : v.lerp(-46, -18, duck), hy = -26 + duck * 6;
      if (!split && !hopBack) { v.line(-14, hy, tipX, tipY, '#8a5833', 3.5); v.line(-14, hy, tipX, tipY, '#c98b5a', 1.5); }
      pw9Floe(v, 70, 12);
      ctx.restore();
    }
    // riders: in mid-air during the split they cross over and swap seats
    const sp = v.seg(k, 0.6, 0.72), happy = k > 0.8;
    for (const id of [0, 1]) {
      const steer = (id === 0) !== swapped, seat0 = id === 0 ? -18 : 18;
      let x = seat0, y = -11, rot = 0;
      if (split) { x = v.lerp(seat0, -seat0, v.ease.inOut(sp)); y = -11 + v.hop(sp, id === 0 ? 46 : 30); rot = (id === 0 ? 1 : -1) * Math.sin(sp * Math.PI) * 0.5; }
      else if (hopBack) { x = v.lerp(-seat0, seat0, v.ease.inOut(back)); y = -11 + v.hop(back, id === 0 ? 36 : 6); }
      else if (swapped) x = -seat0;
      const mood = happy ? 'joy' : split ? 'wow' : duck > 0.5 ? 'grit' : !steer && hopK > 0 && hopK < 1 ? 'joy' : push && steer ? 'grit' : 'happy';
      v.hero(id, x, y, { face: 1, sq: duck * 1.0, rot, mood, shadow: !split && !hopBack });
    }
    ctx.restore();
    if (aOn) {
      const top = x => gyAt(x) - 52;
      ctx.fillStyle = '#c8eeff'; ctx.strokeStyle = '#5faedd'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ax - 40, top(ax - 40)); ctx.quadraticCurveTo(ax, top(ax) - 20, ax + 40, top(ax + 40)); ctx.lineTo(ax + 40, top(ax + 40) + 6); ctx.lineTo(ax - 40, top(ax - 40) + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(ax - 42, top(ax - 42) - 1); ctx.quadraticCurveTo(ax, top(ax) - 23, ax + 42, top(ax + 42) - 1); ctx.quadraticCurveTo(ax, top(ax) - 14, ax - 42, top(ax - 42) - 1); ctx.fill();
      ctx.fillStyle = '#eafaff'; ctx.strokeStyle = '#8acdf0'; ctx.lineWidth = 1.2;
      for (let x = ax - 32, q = 0; x <= ax + 32; x += 9, q++) {
        const y0 = top(x) + 5, y1 = gyAt(x) - 34 - (q % 2) * 4;
        ctx.beginPath(); ctx.moveTo(x - 3.5, y0); ctx.lineTo(x + 3.5, y0); ctx.lineTo(x, y1); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    // speed streaks while pushing
    if (k > 0.33 && k < 0.5) {
      ctx.save(); ctx.globalAlpha *= v.seg(k, 0.33, 0.36) * (1 - v.seg(k, 0.46, 0.5));
      for (let i = 0; i < 3; i++) { const ph = v.phase(t, 0.3, i * 0.33), lx = FX - 46 - ph * 50, ly = fy - 14 - i * 9; v.line(lx, ly + (lx - FX) * sl, lx - 18, ly + (lx - 18 - FX) * sl, 'rgba(255,255,255,0.85)', 2.5); }
      ctx.restore();
    }
    // snowflakes along the ice after the swap: Pip (now up front) collects them
    for (const [q, fk] of [[0, 0.76], [1, 0.82]]) {
      const wx0 = Sk(fk) + FX + 30, x = scr(wx0), y = gyAt(x) - 30 + Math.sin(t * 3 + q) * 2;
      if (k < fk) { if (x < W + 20) { ctx.save(); ctx.translate(x, y); ctx.rotate(t); ctx.strokeStyle = '#5aa9e6'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.moveTo(-Math.cos(a) * 6, -Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); } ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); } }
      else { v.sparkle(FX + 18, fy - 36, v.seg(k, fk, fk + 0.06), '#fff', 8); const u = v.seg(k, fk, fk + 0.08); if (u < 1) { ctx.save(); ctx.globalAlpha *= 1 - u; v.label('+1', FX + 26, fy - 44 - u * 10, 12, '#bfeaff'); ctx.restore(); } }
    }
    // words
    const by = fy - 40;
    if (k > 0.1 && k < 0.18) v.bubble('Duck!', FX + 18, by);
    if (k > 0.3 && k < 0.4) v.bubble('Push!', FX - 18, by);
    if (k > 0.42 && k < 0.52) v.label('HOP!', FX + 30, 54, 16, '#fff');
    if (k > 0.6 && k < 0.74) v.label('SWAP!', FX, 40, 18, v.c.gold);
    v.confetti(FX, fy - 30, v.seg(k, 0.88, 0.99));
  },
});

/* ---------- 9-4 Krakatoa Ash Run ---------- */
// a palm tree with its foot at (x, y)
function pw9Palm(v, x, y, s, t) {
  const ctx = v.ctx, sway = Math.sin(t * 1.3) * 0.06;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#9b6a3e'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -50, 4 + sway * 120, -96); ctx.stroke();
  ctx.translate(4 + sway * 120, -96);
  for (let q = 0; q < 6; q++) {
    ctx.save(); ctx.rotate(-Math.PI / 2 + (q - 2.5) * 0.62 + sway * 2);
    ctx.fillStyle = q % 2 ? '#3fa45a' : '#2e7f45';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(26, -14, 52, 8); ctx.quadraticCurveTo(26, 0, 0, 0); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
// Pip fans the ash away, Bo follows the glowing footprints, floats over the gap on Pip's gust and drops the rope bridge
definePreview('Krakatoa Ash Run', {
  blurb: 'One fans the ash away, the other finds the path and pulls the levers.',
  loop: 7.5, still: 3.0,
  draw(v, t) { pw9Loop(v, t / 7.5, k => this.scene(v, k, k * 7.5)); },
  scene(v, k, t) {
    const ctx = v.ctx, W = v.W, gy = 148, gap0 = 174, gap1 = 230, lever = 280;
    // sky, sea at the horizon, Krakatoa puffing on the right
    ctx.fillStyle = pw9Grad(v, 0, v.H, ['#f29a7c', '#ffc49a', '#ffe3bb', '#fff0d6']); ctx.fillRect(0, 0, W, v.H);
    v.fillCircle(56, 30, 18, 'rgba(255,240,200,0.4)'); v.fillCircle(56, 30, 11, 'rgba(255,246,214,0.95)');
    ctx.fillStyle = pw9Grad(v, 112, v.H, ['#6cc6cf', '#2f8fb0']); ctx.fillRect(0, 112, W, v.H - 112);
    pw9Volcano(v, 238, 114, 0.62, t, '#8f6f7d', '#7a5c6b');
    ctx.fillStyle = 'rgba(70,130,90,0.55)'; ctx.beginPath(); ctx.moveTo(0, 130); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 122 + Math.sin(x * 0.03 + 2) * 4); ctx.lineTo(W, 130); ctx.fill();
    pw9Palm(v, 18, gy, 0.62, t); pw9Palm(v, 306, gy, 0.55, t + 1);
    // the jungle ground with a gap, sea down in the gap
    for (const [a, b] of [[-4, gap0], [gap1, W + 4]]) {
      ctx.fillStyle = '#7a5236'; ctx.fillRect(a, gy, b - a, v.H - gy);
      ctx.fillStyle = '#8c6142'; for (let x = a + 8; x < b - 10; x += 26) { v.rr(x, gy + 14 + (x % 3) * 4, 9, 5, 2.5); ctx.fill(); }
      ctx.fillStyle = '#5c3c26'; ctx.fillRect(a === -4 ? b - 3 : a, gy, 3, v.H - gy);
      ctx.fillStyle = '#4c9a38'; ctx.fillRect(a, gy, b - a, 7);
      ctx.fillStyle = '#6cc04a'; ctx.fillRect(a, gy, b - a, 4.5);
      for (let x = a + 5; x < b; x += 10) v.fillCircle(x, gy + 5, 2.8, '#6cc04a');
    }
    ctx.fillStyle = '#4fb9dc'; ctx.fillRect(gap0, 166, gap1 - gap0, v.H - 166);
    ctx.fillStyle = 'rgba(210,240,255,0.95)'; ctx.beginPath(); ctx.moveTo(gap0, 169);
    for (let i = 0; i <= 8; i++) ctx.lineTo(gap0 + i * 7, 166 + Math.sin(t * 3 + i) * 1.5);
    ctx.lineTo(gap1, 170); ctx.lineTo(gap0, 170); ctx.fill();
    // the rope bridge drops in, plank by plank, once Bo pulls the lever
    const drop = v.seg(k, 0.6, 0.67);
    if (drop > 0) {
      const n = 6, pw = (gap1 - gap0) / n;
      for (const x of [gap0 + 2, gap1 - 2]) v.line(x, gy, x, gy - 12, '#a07a45', 2);
      ctx.strokeStyle = '#e8cf95'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gap0 + 2, gy - 12); ctx.quadraticCurveTo((gap0 + gap1) / 2, gy - 4, gap1 - 2, gy - 12); ctx.stroke();
      for (let i = 0; i < n; i++) {
        const u = v.clamp(drop * (n + 2) - i, 0, 1);
        if (u <= 0) continue;
        const x = gap0 + i * pw, y = gy - 20 * (1 - u);
        ctx.save(); ctx.globalAlpha *= u;
        ctx.fillStyle = '#8a5833'; v.rr(x + 0.5, y, pw - 1, 6, 2); ctx.fill();
        ctx.fillStyle = '#d39a62'; v.rr(x + 1, y - 0.5, pw - 2, 4, 2); ctx.fill();
        ctx.restore();
      }
    }
    // the windsock at the gap: it streams out while the fan's gust blows
    const gust = v.seg(k, 0.3, 0.34) * (1 - v.seg(k, 0.5, 0.55));
    const sx = gap0 - 8;
    ctx.fillStyle = '#8a5833'; ctx.fillRect(sx - 1.5, gy - 40, 3, 40);
    ctx.save(); ctx.translate(sx + 1, gy - 37); ctx.rotate((1 - gust) * (0.9 + Math.sin(t * 2) * 0.15));
    for (let q = 0; q < 3; q++) {
      const fl = Math.sin(t * (gust > 0.5 ? 14 : 4)) * (q + 1) * 0.5, h0 = 6 - q * 1.2, h1 = 6 - (q + 1) * 1.2;
      ctx.fillStyle = q % 2 ? '#fff' : '#ff7a3d';
      ctx.beginPath(); ctx.moveTo(q * 8, -h0 + fl); ctx.lineTo(q * 8 + 8, -h1 + fl); ctx.lineTo(q * 8 + 8, h1 + fl); ctx.lineTo(q * 8, h0 + fl); ctx.fill();
    }
    ctx.restore();
    // the lever on the far side: red until pulled, then green
    const pulled = k > 0.57, la = pulled ? 0.75 * v.seg(k, 0.57, 0.6) : -0.6;
    ctx.fillStyle = '#5c3a20'; v.rr(lever - 10, gy - 7, 20, 7, 3); ctx.fill();
    ctx.save(); ctx.translate(lever, gy - 6); ctx.rotate(la); v.line(0, 0, 0, -22, '#d9c7a0', 4); v.fillCircle(0, -24, 5.5, pulled ? '#5fd17a' : '#e8344e'); ctx.restore();
    // glowing footprints: the trail only the leader knows
    for (const x of [96, 134, 254]) {
      ctx.fillStyle = 'rgba(255,215,90,0.35)'; ctx.beginPath(); ctx.ellipse(x, gy - 1, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd75e';
      for (const [dx, dy] of [[-4, 0], [4, -2]]) { ctx.beginPath(); ctx.ellipse(x + dx, gy - 1 + dy, 2.8, 1.8, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    // where everyone is
    const walk = (a, b) => (k > a && k < b ? v.hop(v.phase(t, 0.32), 4) : 0);
    const fanOn = k > 0.06 && k < 0.58;
    let pipX = v.lerp(28, 78, v.ease.inOut(v.seg(k, 0.08, 0.28))), pipY = gy + walk(0.08, 0.28);
    if (k > 0.66) { pipX = v.lerp(78, 214, v.ease.inOut(v.seg(k, 0.66, 0.82))); pipY = gy + walk(0.66, 0.82); }
    let boX = v.lerp(70, 160, v.ease.inOut(v.seg(k, 0.1, 0.3))), boY = gy + walk(0.1, 0.3), boFace = 1;
    const fly = v.seg(k, 0.34, 0.5);
    if (k > 0.34) { boX = v.lerp(160, 250, v.ease.inOut(fly)); boY = gy + v.hop(fly, 46); }
    if (k > 0.5) { boX = v.lerp(250, 266, v.seg(k, 0.5, 0.55)); boY = gy; }
    if (k > 0.62) boFace = -1;
    // the ash cloud: fluffy grey clumps, blown away in a cone in front of Pip's fan
    // (clumps are gathered into 5 see-through steps and each step is filled in one go: about 110 clumps stay cheap)
    const ox = pipX + 12, oy = gy - 14, reachR = 270 * v.ease.out(v.seg(k, 0.06, 0.3)), a0 = ctx.globalAlpha;
    const steps = [[], [], [], [], []];
    for (let cy = 50, row = 0; cy < gy + 2; cy += 20, row++) {
      for (let cx = -4 + (row % 2) * 13, col = 0; cx < W + 14; cx += 26, col++) {
        const x = cx + (v.rand(row * 41 + col) - 0.5) * 8, y = cy + (v.rand(row * 67 + col * 3) - 0.5) * 6;
        const dx = x - ox, half = 26 + Math.max(0, dx) * 0.6;
        // how far inside the cleared space this clump sits (bigger = more cleared); behind Pip stays clear too
        let inside = dx < 0 ? 60 - Math.abs(y - oy) : Math.min(reachR - dx, half - Math.abs(y - oy));
        inside = Math.max(inside, 92 - x);   // the clear pocket where Pip and Bo start
        const d = v.clamp(0.6 - inside / 18, 0, 1);
        if (d <= 0.04) continue;
        const r = (15 + v.rand(row * 13 + col * 7) * 6) * (0.55 + 0.45 * d), bx = Math.sin(t * 0.6 + row + col) * 1.5;
        steps[Math.min(4, Math.floor(d * 1.3 * 5))].push(x + bx, y, r);
      }
    }
    steps.forEach((s, i) => {
      if (!s.length) return;
      ctx.globalAlpha = a0 * (i + 1) / 5;
      for (const [col, f, o] of [['#8e8598', 1, 0], ['#b9b1c2', 0.5, -0.3]]) {
        ctx.fillStyle = col; ctx.beginPath();
        for (let j = 0; j < s.length; j += 3) { const r = s[j + 2] * f, x = s[j] + s[j + 2] * o, y = s[j + 1] + s[j + 2] * o; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
        ctx.fill();
      }
    });
    ctx.globalAlpha = a0;
    // wind streaks out of the fan, and swirls over the gap while the gust carries Bo
    if (fanOn) {
      for (let q = 0; q < 4; q++) {
        const u = v.phase(t, 0.6, q * 0.25), lx = ox + 10 + u * 120, ly = oy - 8 + (q - 1.5) * 9 + Math.sin(u * 8 + q) * 3;
        ctx.save(); ctx.globalAlpha *= Math.sin(u * Math.PI) * 0.85; v.line(lx, ly, lx + 16, ly - 1, '#fff', 2.5); ctx.restore();
      }
    }
    if (gust > 0) {
      ctx.save(); ctx.globalAlpha *= gust; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (let q = 0; q < 3; q++) { const u = v.phase(t, 1, q / 3), x = gap0 + u * (gap1 - gap0), y = gy - 30 - Math.sin(u * Math.PI) * 30; ctx.beginPath(); ctx.arc(x, y, 6, Math.PI * 0.2, Math.PI * 1.5); ctx.stroke(); }
      ctx.restore();
    }
    const happy = k > 0.83, lost = k < 0.1;
    // Bo, the leader, in an explorer hat
    v.hero(1, boX, boY, { face: boFace, mood: happy ? 'joy' : fly > 0 && fly < 1 ? 'wow' : k > 0.54 && k < 0.6 ? 'grit' : 'happy', shadow: fly <= 0 || fly >= 1 });
    const hy = boY - 25;
    ctx.fillStyle = '#c9a66b'; ctx.beginPath(); ctx.ellipse(boX, hy + 2, 13, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0c48a'; ctx.beginPath(); ctx.ellipse(boX, hy + 1, 8, 7, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8a5833'; ctx.fillRect(boX - 8, hy - 1, 16, 2.2);
    if (k > 0.54 && k < 0.6) { v.line(boX + 6, boY - 12, lever + Math.sin(la) * 22, gy - 6 - Math.cos(la) * 22, v.c.boDark, 5); v.line(boX + 6, boY - 12, lever + Math.sin(la) * 22, gy - 6 - Math.cos(la) * 22, v.c.bo, 2.8); }
    // Pip, the fanner, with a big palm-leaf fan
    v.hero(0, pipX, pipY, { face: 1, mood: happy ? 'joy' : fanOn && k > 0.3 && k < 0.5 ? 'grit' : 'happy' });
    const wave = fanOn ? Math.sin(t * 16) * 0.35 : Math.sin(t * 2) * 0.05;
    ctx.save(); ctx.translate(pipX + 9, pipY - 9); ctx.rotate(-0.55 + wave);
    v.line(0, 0, 9, -7, '#8a5833', 2.5); ctx.translate(9, -7);
    ctx.fillStyle = fanOn ? '#58c46e' : '#4caf5c'; ctx.strokeStyle = '#2e7f45'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 15, -1.25, 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // words
    if (lost) v.label('?', boX + 14, gy - 36, 16, '#fff');
    if (k > 0.13 && k < 0.27) v.bubble('This way!', boX, gy - 34);
    if (k > 0.36 && k < 0.5) v.label('WHOOSH!', 202, 52, 16, '#fff');
    if (k > 0.53 && k < 0.6) v.bubble('Pull!', boX, gy - 34);
    if (k > 0.83) { v.confetti(232, gy - 30, v.seg(k, 0.83, 0.99)); v.star(232, 72 - 6 * v.seg(k, 0.84, 0.95), 9 * v.ease.back(v.seg(k, 0.83, 0.9)) * (k < 0.99 ? 1 : 0)); }
  },
});
