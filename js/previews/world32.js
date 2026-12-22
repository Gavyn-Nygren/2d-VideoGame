/* Pip & Bo - Level previews for World 32 Superhero City (new Dec 2026). Each one is a little comic trailer painted with the
   levels' own art (HEROCITY.subwayArt, bridgeArt, roofArt, punchArt): one shot for every part of the level, with an inked
   wipe between them. pw32Shot runs the game's painters small: the lens is borrowed for the moment, and the pictures it keeps
   are kept here at the preview's own size, so the levels' big ones are not painted (or thrown out) for a preview. */
'use strict';

const pw32Pics = wipeable(new Map());
let pw32Res = 1;
const pw32Get = function (key, box, paint) {
  const k = key + '|' + pw32Res.toFixed(2); let q = pw32Pics.get(k); if (q) { pw32Pics.delete(k); pw32Pics.set(k, q); return q; }
  const r = pw32Res, cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil((box[2] - box[0]) * r)); cv.height = Math.max(1, Math.ceil((box[3] - box[1]) * r));
  const c = cv.getContext('2d'); c.scale(r, r); c.translate(-box[0], -box[1]); c.lineJoin = 'round'; paint(c);
  q = { cv, n: 0 }; pw32Pics.set(k, q); if (pw32Pics.size > 240) pw32Pics.delete(pw32Pics.keys().next().value); return q;
};
// one shot: fn draws in the game's 960 x 540 with the lens at x, y, zoomed in z times
const pw32Shot = (v, z, x, y, fn) => v.game(() => {
  const L = Lens, keep = {}, get = L._get; for (const k of ['z', 'x', 'y', '_p', 'kx', 'ky', '_was', '_v', '_did']) keep[k] = L[k];
  Object.assign(L, { z, x, y, _p: 0, kx: 0, ky: 0, _v: null, _get: pw32Get, _did: G.clock });
  const m = ctx.getTransform(); pw32Res = Math.max(0.5, Math.round(Math.hypot(m.a, m.b) * v.W / W * z * 4.6) / 4);
  ctx.save(); ctx.scale(v.W / W, v.W / W); Lens.apply(); try { fn(HEROCITY, HEROCITY.INK); } finally { ctx.restore(); Object.assign(L, keep); L._get = get; }
});
// the trailer: shots of `dur` seconds, a slanted inked wipe into the next one, the panel's border on top
const pw32Trailer = (v, t, dur, shots) => {
  const c = v.ctx, n = shots.length, k = Math.floor(t / dur) % n, u = t % dur, wipe = v.seg(u, dur - 0.22, dur), one = (i, s) => { c.save(); shots[i % n](s); c.restore(); };
  one(k, u);
  if (wipe > 0) { const x = v.W + 40 - (v.W + 90) * wipe; c.save(); c.beginPath(); c.moveTo(x, -4); c.lineTo(v.W + 9, -4); c.lineTo(v.W + 9, v.H + 4); c.lineTo(x - 40, v.H + 4); c.closePath(); c.clip(); one(k + 1, 0); c.restore(); v.line(x, -4, x - 40, v.H + 4, '#14121c', 9); v.line(x, -4, x - 40, v.H + 4, '#fffdf4', 4); }
  c.strokeStyle = '#fffdf4'; c.lineWidth = 7; c.strokeRect(0, 0, v.W, v.H); c.strokeStyle = '#14121c'; c.lineWidth = 2.6; c.strokeRect(4, 4, v.W - 8, v.H - 8);
};
const pw32Hop = (u, a, len, h) => { const q = (u - a) / len; return q > 0 && q < 1 ? Math.sin(q * Math.PI) * h : 0; };
const pw32Shadow = (x, y) => { ctx.fillStyle = 'rgba(20,18,28,0.45)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 18, 5, 0, 0, 7); ctx.fill(); };

// ----- BEGIN 32-1 Runaway Subway -----
// Pip races along the walkway to a brake lever, Bo catches what falls on the roof: the tunnel, under the river, the high line,
// the harbour.
{
  const RF = 228, GY = 412, shot = (v, k) => u => pw32Shot(v, 1.2, 500, 268, K => {
    const A = K.subwayArt, t = v.t, wx = 3000 + k * 900 + u * 430, st = { k, n: 9, levers: Array(9).fill({ done: false }), joy: 0, state: 'run', cam: { x: 0 }, dist: wx, v: 430, lift: 1, run: [{ x: 440, y: 228 }, { x: 440, y: 228 }], slice: 0 }, lx = 640, px = v.lerp(250, lx - 26, v.ease.out(v.seg(u, 0, 0.85))), at = v.seg(u, 0.85, 1.6), fall = v.seg(u, 0.25, 0.62), bx = 440, hop = pw32Hop(u, 0.18, 0.42, 70);
    A.back(st, k, wx, t, {}); A.car(st, k, 60, RF, GY - 20, 420, false, t); A.joint(480, RF, GY - 20, 34); A.car(st, k + 1, 514, RF, GY - 20, 420, false, t); A.lever(lx, GY - 22, at, at < 1, at >= 1, 0, t);
    const by = v.lerp(40, RF - 26 * 1.45 - 10, fall * fall); K.big(1, bx, RF, 1.45, { face: 1, sy: fall >= 1 ? 0.92 : 1, kit: 'strong', arms: fall >= 1 ? 'up' : 'ready', hands: true, capeV: 0.8 }); A.load(k, bx, by + (fall >= 1 ? Math.sin(t * 22) * 1.4 : 0), Math.sin(t * 9) * 0.04);
    A.ground(st, k, wx, GY, null); const jx = 360 + (1 - v.seg(u, 0, 0.85)) * 60; A.junk(k, 1, jx - u * 90, GY, 46, 34, t);
    if (at <= 0) K.speedLines(px - 8, GY - 4 - hop, 1, t, { n: 6, len: 110 }); pw32Shadow(px, GY); K.big(0, px, GY - hop, 1.45, { face: 1, rot: at > 0 ? -0.22 * Math.min(1, at * 4) : 0.14, kit: 'speed', capeV: 1 });
    if (fall >= 1 && u < 1.05) K.comic(bx + 118, by - 6, 'CLANG!', 0.72, -0.1); if (at >= 1) K.word('Screeeech!', lx + 10, GY - 116, 44, '#ffffff', { rot: -0.06, lw: 9, shadow: 4 });
  });
  definePreview('Runaway Subway', {
    blurb: 'Stop the runaway train! Pip races along and pulls the brakes, Bo catches everything that falls on the roof.',
    loop: 7.2, still: 4.6, draw(v, t) { v.t = t; pw32Trailer(v, t, 1.8, [0, 1, 2, 3].map(k => shot(v, k))); },
  });
}
// ----- END 32-1 Runaway Subway -----

// ----- BEGIN 32-2 Bridge Collapse -----
// Pip stretches across the gap and Bo carries a full bus over: noon, sunset, the storm, the morning after.
{
  const GY = 400, shot = (v, k) => u => pw32Shot(v, 1.3, 480, 308, K => {
    const B = K.bridgeArt, t = v.t, cx = 900 + k * 640, st = { k, front: -1e9, edge: 0, cam: { x: cx }, c: { cars: [], segs: [], endX: 1e9 }, clock: t }, a = cx + 370, b = cx + 590, x = v.lerp(cx + 230, cx + 690, v.seg(u, 0, 1.8)), on = x > a - 20 && x < b + 20, grow = v.ease.out(v.seg(u, 0.05, 0.3)), sag = on ? Math.sin(v.clamp((x - a) / (b - a), 0, 1) * Math.PI) * 26 : 6;
    B.back(st, k, cx, t); ctx.translate(-cx, 0); B.towers(st, cx, t);
    B.slab(st, { x0: cx - 150, x1: a }, k, 0, 0, t, false, true); B.slab(st, { x0: b, x1: cx + 1110 }, k, 0, 0, t, true, false);
    const pts = []; for (let i = 0; i <= 20; i++) { const q = i / 20, w = (x - a) / (b - a), s = on ? (q < w ? q / Math.max(0.05, w) : (1 - q) / Math.max(0.05, 1 - w)) * sag : Math.sin(q * Math.PI) * sag; pts.push([K.lerp(a - 6, K.lerp(a - 6, b + 6, grow), q), GY + 4 + s]); }
    B.rubber(0, pts, t, { strain: on ? 0.4 : 0 }); const y = GY + (on ? sag - 8 : 0); pw32Shadow(x, y); K.big(1, x, y, 1.5, { face: 1, rot: 0.06, sy: 0.96 + Math.sin(t * 16) * 0.03, kit: 'strong', arms: 'up', hands: true, capeV: 0.7 }); B.bus(k, x, y - 58 + Math.sin(t * 16) * 2, { t, mood: k === 2 ? 'scared' : 'joy', held: true, drop: 0 });
    if (k === 2) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.2; ctx.beginPath(); for (let n = 0; n < 40; n++) { const q = (t * (1.5 + K.hash(n) * 0.8) + K.hash(n + 3)) % 1, rx = cx + 60 + K.hash(n + 7) * 960 - q * 130, ry = 60 + q * 460; ctx.moveTo(rx, ry); ctx.lineTo(rx - 11, ry + 29); } ctx.stroke(); }
    if (on && u < 0.95) K.word('Creeeak!', (a + b) / 2, GY + 84, 42, '#ffe14a', { rot: 0.05, lw: 9, shadow: 4 });
  });
  definePreview('Bridge Collapse', {
    blurb: 'The bridge is falling down! Pip stretches across the gaps, Bo carries whole buses full of people over.',
    loop: 7.2, still: 0.95, draw(v, t) { v.t = t; pw32Trailer(v, t, 1.8, [0, 1, 2, 3].map(k => shot(v, k))); },
  });
}
// ----- END 32-2 Bridge Collapse -----

// ----- BEGIN 32-3 Rooftop Chase -----
// After the Magpie: a swing by moonlight, past a guard drone in the neon, over the rolling pipes, and up to the airship.
{
  const roofs = (K, k, list, cx, t) => { const st = { k, c: { b: list, props: [], fans: [], piles: [] } }; K.roofArt.back(st, k, cx, t); ctx.translate(-cx, 0); for (const b of list) K.roofArt.house(b, k); K.roofArt.stuff(st, cx, t); return st; };
  const run = (K, id, x, y, kit, o = {}) => { if (!o.air) pw32Shadow(x, y); K.big(id, x, y - (o.up || 0), 1.45, Object.assign({ face: 1, rot: 0.1, kit, capeV: 1 }, o)); };
  const SHOTS = v => [
    u => pw32Shot(v, 1.2, 480, 262, K => { const R = K.roofArt, t = v.t, cx = 700, st = roofs(K, 0, [{ x0: cx - 200, x1: cx + 330, top: 380, seed: 3 }, { x0: cx + 650, x1: cx + 1200, top: 370, seed: 4 }], cx, t), th = v.lerp(-0.86, 0.86, v.ease.inOut(v.seg(u, 0, 1.6))), g = { ax: cx + 490, ay: 128, a: cx + 330, b: cx + 650 }, x = g.ax + Math.sin(th) * 206, y = g.ay + Math.cos(th) * 206; R.hook(st, g, t, true); R.bird(cx + 720 + u * 40, 364, 1.5, 1, 1, t, {}); R.web(g.ax, g.ay, x, y - 26, t, 0); run(K, 1, x - 4, y + 48, 'ghost', { air: true, rot: -th * 0.8 }); run(K, 0, x, y + 8, 'web', { air: true, rot: -th * 0.8, arms: 'up', hands: true }); if (u > 0.55 && u < 1.2) K.word('Whoosh!', g.ax, 448, 50, '#ffffff', { rot: -0.05, lw: 10, shadow: 4 }); }),
    u => pw32Shot(v, 1.2, 480, 262, K => { const R = K.roofArt, t = v.t, cx = 1500, x = cx + v.lerp(240, 640, v.seg(u, 0, 1.8)); roofs(K, 1, [{ x0: cx - 200, x1: cx + 1200, top: 380, seed: 5 }], cx, t); ctx.beginPath(); ctx.ellipse(x - 14, 352, 52, 40, 0, 0, 7); ctx.setLineDash([9, 7]); ctx.strokeStyle = K.INK; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#d6f4ff'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.setLineDash([]); for (const [id, dx, kit] of [[1, 0, 'ghost'], [0, -30, 'web']]) K.big(id, x + dx, 374, 1.45, { face: 1, kit, alpha: 0.4, vanish: true, capeV: 0.6 }); R.drone({ x: cx + 500, y: 130, ph: 0, dir: 1, alarm: 0 }, Math.sin(u * 2 - 1.6) * 0.32, 0.22, t, false); K.word('Shhh...', x - 10, 268, 40, '#bff6ff', { rot: -0.05, lw: 8 }); }),
    u => pw32Shot(v, 1.3, 480, 292, K => { const R = K.roofArt, t = v.t, cx = 2300; roofs(K, 2, [{ x0: cx - 200, x1: cx + 1200, top: 390, seed: 8 }], cx, t); const x = cx + v.lerp(250, 560, v.seg(u, 0, 1.8)); R.bird(cx + 770, 384, 1.5, 0, -1, t, { laugh: true }); for (let i = 0; i < 2; i++) R.pipe(cx + 560 + i * 250 - u * 190, 384 - 17, -u * 11, i); run(K, 1, x - 74, 384, 'ghost', { up: pw32Hop(u, 0.66, 0.6, 96) }); run(K, 0, x, 384, 'web', { up: pw32Hop(u, 0.42, 0.6, 96) }); if (u > 0.5 && u < 1.2) K.word('Hop!', x + 6, 240, 42, '#ffe14a', { rot: -0.06, lw: 9, shadow: 4 }); }),
    u => pw32Shot(v, 1.12, 480, 262, K => { const R = K.roofArt, t = v.t, cx = 3000 + u * 330; R.back({ k: 3 }, 3, cx, t); const x = 540, y = 190 + Math.sin(t * 1.4) * 6, L = v.lerp(190, 110, v.seg(u, 0, 1.8)), th = -0.42 + Math.sin(t * 2) * 0.1, hx = x + Math.sin(th) * L, hy = y + 26 + Math.cos(th) * L; R.bird(x - 6, y + 14, 1.35, 0, -1, t, { laugh: Math.sin(t * 9) > 0 }); R.web(x, y + 26, hx, hy, t, 0); R.airship(x, y, t, {}); run(K, 1, hx - 6, hy + 66, 'ghost', { air: true, rot: -th * 0.8 }); run(K, 0, hx, hy + 34, 'web', { air: true, rot: -th * 0.8, arms: 'up', hands: true }); }),
  ];
  definePreview('Rooftop Chase', {
    blurb: 'Catch the Magpie, the jewel thief! Pip swings you both over the gaps, Bo makes you both vanish past the guard drones.',
    loop: 7.2, still: 0.9, draw(v, t) { v.t = t; pw32Trailer(v, t, 1.8, SHOTS(v)); },
  });
}
// ----- END 32-3 Rooftop Chase -----

// ----- BEGIN 32-4 Power Punch Showdown -----
// A punch in each of the five arenas; on the train they keep under the low signal, in the yard they duck the wrecking ball.
{
  const arenas = {}, shot = (v, k) => u => pw32Shot(v, 1.42, 480, k === 4 ? 300 : 330, K => {
    const A = K.punchArt, M = MODES.punchout, t = v.t, ar = arenas[k] || (arenas[k] = M.arena(k)), hit = v.seg(u, 0.55, 0.62), who = k % 2, d = who ? -1 : 1, st = { res: false, win: -1 };
    A.back(k, t); A.crowd(ar, t, hit > 0); for (const q of ar.plats) if (q.kind === 'sign') A.plat(q, ar, t); A.floor(ar, t); for (const q of ar.plats) if (q.kind !== 'sign') A.plat(q, ar, t);
    const fx = 480 + d * 40, a = { id: who, x: 480 - d * v.lerp(110, 22, v.seg(u, 0, 0.5)), y: 440, vx: 200, vy: 0, face: d, grounded: true, punch: u > 0.5 && u < 0.8 ? 0.1 : -1, hurt: 0, sq: 0, flash: 0, safe: 0, shield: 0, pow: k === 4 ? 'giant' : null };
    const f = v.seg(u, 0.6, 1.4), b = { id: 1 - who, x: fx + d * f * 230, y: 440 - Math.sin(f * Math.PI * 0.7) * (k === 4 ? 170 : 110), vx: 0, vy: 0, face: -d, grounded: f <= 0, punch: -1, hurt: f > 0 ? 0.3 : 0, sq: 0, flash: 0, safe: 0, shield: 0, pow: null };
    if (k === 3) { b.x = 560; b.y = a.y = 440; b.hurt = 0; b.grounded = true; a.x = 440; a.punch = -1; a.block = b.block = u > 0.35 && u < 1.15; } if (hit > 0 && u < 1.2 && k !== 3) K.comic(fx + d * 10, 352, ['POW!', 'BAM!', 'WHAM!', '', 'KA-POW!'][k], k === 4 ? 0.95 : 0.8, -0.08);
    M.fighter(st, b, t); M.fighter(st, a, t);
    if (k === 3) { const w = -1.12 * Math.cos(Math.PI * v.seg(u, 0.2, 1.5)); A.ball({ a: w, x: 480 + Math.sin(w) * 548, y: -164 + Math.cos(w) * 548, px: 480, py: -164 }, t); } A.front(k, t);
  });
  definePreview('Power Punch Showdown', {
    blurb: 'Knock your rival over the edge! A new arena every round: the roof, a blimp, a speeding train, a wrecking yard and the moon.',
    loop: 7.5, still: 0.8, draw(v, t) { v.t = t; pw32Trailer(v, t, 1.5, [0, 1, 2, 3, 4].map(k => shot(v, k))); },
  });
}
// ----- END 32-4 Power Punch Showdown -----
