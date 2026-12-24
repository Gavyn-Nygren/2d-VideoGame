/* Pip & Bo - The pictures of 16-4 Sprinkle Catch (js/levels/world16/sprinkle-catch.js), drawn with the kit of World 16
   (CQ, js/levels/world16/candy-drawn.js). Every round is played in another corner of the confectioner's works, and what
   stands in it belongs there: two iron columns carry a lattice girder, the sprinkle hopper rolls along that on a trolley,
   the piñata hangs from it on a rope, the upper board on chains; the jars that tip over at the end wait in iron cradles on
   the columns all round long. Below are the tables of the place: the shop's, the bakehouse's, a workbench, a market stall. */
'use strict';

const SPA_INK = '#2b1a18', SPA_GOB = [['#b5434f', '#d7a83c', '#4f8a8c'], ['#7c5a86', '#8fa05a', '#cf8440'], ['#4f7f9c', '#cf8a94', '#d7a83c']];
// what each round looks like: its scene, floor, tables, ironwork and light
const SPRINKLE_LOOKS = { // (shift: how far along its scene the place lies, so that nothing in the distance ends just at the height of the swing)
  plain: { scene: 'w16shop', floor: 'tiles', tile: ['#a8525a', '#e6d6b8'], table: 'shop', wood: '#7a4a30', ice: '#cf8a94', iron: '#4b6b6a', veil: 'rgba(40,26,34,0.12)', lamps: [[136, 100, '#ffc98a'], [578, 96, '#ffd79a']], light: { day: 1.02, dayCol: '#ffeeda', deep: 0.24, soft: 0.1, haze: 0.04, shadow: 0.32, mist: 0.02, shadowTint: '#241a34', vignette: 0.3 } },
  cake: { scene: 'w16shop', floor: 'tiles', tile: ['#4f7f80', '#e6dcc4'], table: 'shop', wood: '#5f3c34', ice: '#f0e2c6', iron: '#6a4a50', veil: 'rgba(24,22,56,0.24)', lamps: [[136, 100, '#ffc98a'], [578, 96, '#ffd79a']], light: { day: 0.94, dayCol: '#e8e6f6', deep: 0.26, soft: 0.1, haze: 0.04, shadow: 0.34, mist: 0.03, shadowTint: '#1a1834', vignette: 0.34 } },
  storm: { scene: 'w16town', floor: 'cobble', table: 'stall', wood: '#6e4634', ice: '#f3ead6', iron: '#3f4a5c', snow: 1, lamps: [], light: { day: 0.96, dayCol: '#e2e2f4', deep: 0.24, soft: 0.1, haze: 0.03, shadow: 0.28, sun: [760, 96], sunCol: '#fff0d0', rays: 0.16, mist: 0.03, mistCol: '#b4a4cc', shadowTint: '#14162c', vignette: 0.3 } },
  jelly: { scene: 'w16canyon', shift: 2176, floor: 'jelly', table: 'log', wood: '#8a5c3c', ice: '#f0e2c6', iron: '#6a5648', lamps: [], light: { deep: 0.22, soft: 0.12, haze: 0.06, hazeCol: '#f0d8b8', shadow: 0.28, dayCol: '#fff3e2', sun: [720, 90], sunCol: '#ffe9b8', rays: 0.22, mist: 0.02, shadowTint: '#3c2434', vignette: 0.24 } },
  belt: { scene: 'w16works', floor: 'belt', table: 'bench', wood: '#8a5a3a', ice: '#d7a83c', iron: '#4a5f6a', veil: 'rgba(40,26,34,0.1)', lamps: [], light: { day: 1.03, dayCol: '#ffeada', deep: 0.24, soft: 0.12, haze: 0.06, hazeCol: '#f0c8a8', shadow: 0.3, mist: 0.04, mistCol: '#e0b8a0', shadowTint: '#241a34', vignette: 0.3 } },
  mega: { scene: 'w16kitchen', floor: 'tiles', tile: ['#a0604a', '#b8785a'], flour: 1, table: 'baker', wood: '#a87a50', ice: '#6b4230', iron: '#54484c', veil: 'rgba(40,22,30,0.14)', lamps: [[110, 420, '#ff9a4a'], [660, 420, '#ff9a4a']], light: { day: 1, dayCol: '#ffecd6', deep: 0.24, soft: 0.12, haze: 0.05, hazeCol: '#f0c0a0', shadow: 0.32, mist: 0.03, shadowTint: '#2a1626', vignette: 0.32 } },
  gumdrop: { scene: 'w16canyon', shift: 2176, floor: 'cake', table: 'log', wood: '#70483a', ice: '#cf8a94', iron: '#5a4650', veil: 'rgba(214,120,96,0.16)', lamps: [], light: { day: 0.95, deep: 0.24, soft: 0.12, haze: 0.08, hazeCol: '#eebaa0', shadow: 0.3, dayCol: '#ffe2cc', sun: [720, 90], sunCol: '#ffd29a', rays: 0.3, mist: 0.03, shadowTint: '#3a2038', vignette: 0.28 } },
  golden: { scene: 'w16town', floor: 'cobble', table: 'stall', wood: '#6e4634', ice: '#e2b955', iron: '#8a6a34', snow: 1, lamps: [[480, 84, '#ffd873']], light: { day: 0.96, dayCol: '#f4e6d6', deep: 0.24, soft: 0.12, haze: 0.04, shadow: 0.28, sun: [760, 96], sunCol: '#fff0d0', rays: 0.2, mist: 0.03, mistCol: '#c8a48c', shadowTint: '#1c162c', vignette: 0.32 } },
};
const sprinkleLook = st => SPRINKLE_LOOKS[st.twist] || SPRINKLE_LOOKS.plain;
const spaSp = (n, w, h, ox, oy, f, k = 1) => artSprite('v16s' + n, w, h, ox, oy, c => CQ._pure(() => f(Quill.raw(c))), k);
const spaPut = (sp, x, y, k = 1, a = 0, kx = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (k !== 1 || kx !== 1) ctx.scale(k * kx, k); blitSprite(sp, 0, 0); ctx.restore(); };
const _spShine = (c, x, y, a, b, r = 0.5, q = 0.75) => { c.fillStyle = `rgba(255,250,236,${q})`; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 6.3); c.fill(); };

const SPART = {
  /* ----- floors: (0, 0) is where the feet are, 62 px deep ----- */
  // tiles laid square, seen from a little above, worn in the middle; k: flour trodden into them
  tiles(k) { return c => {
    const [a, b] = k.tile, R = Brush.rng(5), rows = [[-1, 9], [9, 25], [25, 64]], X = (i, y) => 480 + i * (38 + y * 0.42), G = [], cr = [];
    rows.forEach(([y0, y1], r) => { for (let i = -15; i < 15; i++) { const P = CQ.poly([[X(i, y0), y0], [X(i + 1, y0), y0], [X(i + 1, y1), y1], [X(i, y1), y1]]), t = CQ.T((i + r) & 1 ? a : b), q = P.box(); if (q[0] > 965 || q[0] + q[2] < -5) continue; Quill.fill(c, P, hexOf(qMix(t, R() < 0.5 ? '#fff0cf' : '#241a28', R(0, 0.13)))); G.push(X(i, y0), 0); if (R() < 0.13) { const x = X(i + R(0.2, 0.8), y0), y = y0 + (y1 - y0) * R(0.1, 0.4); cr.push([x, y, x + R(-8, 8), y + (y1 - y0) * 0.3, x + R(-14, 14), y + (y1 - y0) * 0.55]); } } });
    Quill.dabs(c, [0, 0, 960, 62], [rgbaOf('#fff0cf', 0.5), rgbaOf('#241a28', 0.7)], 260, { size: [10, 60], a: 0.14, seed: 4 }); const L = []; for (let i = -15; i <= 15; i++) L.push([X(i, -1), -1, X(i, 64), 64]); for (const y of [9, 25]) L.push([-4, y, 964, y]); const ink = CQ.ink(a); Quill.lines(c, L, 1.5, rgbaOf(ink, 0.75), { a: 0, b: 0, wob: 0.3, each: true }); Quill.lines(c, L.map(q => q.map((v, j) => v + (j & 1 ? 1.4 : 1))), 0.8, 'rgba(255,246,222,0.35)', { a: 0, b: 0, wob: 0.3, each: true }); Quill.lines(c, cr, 0.9, rgbaOf(ink, 0.7), { each: true, smooth: true });
    if (k.flour) for (let i = 0; i < 9; i++) { const x = R(20, 940), y = R(8, 50), w = R(24, 70); Quill.dabs(c, [x - w / 2, y - 3, w, 7], ['#f6ead2'], 9, { size: [8, 26], a: 0.4, seed: i }); for (let j = 0; j < 12; j++) { c.fillStyle = 'rgba(248,238,214,0.6)'; c.fillRect(x + R(-w, w) * 0.7, y + R(-5, 7), R(1, 2.4), R(0.8, 1.6)); } }
    CQ.sprinkles(c, 0, 4, 960, 54, 34, 7, R); SPART.lip(c, 62);
  }; },
  // the bottom of the picture goes dark, and what stands on the floor touches it
  lip(c, h) { const g = c.createLinearGradient(0, h * 0.35, 0, h); g.addColorStop(0, 'rgba(30,18,32,0)'); g.addColorStop(1, 'rgba(30,18,32,0.42)'); c.fillStyle = g; c.fillRect(0, 0, 960, h + 6); c.fillStyle = 'rgba(255,246,222,0.42)'; c.fillRect(0, -1, 960, 1.4); Quill.lines(c, [[-4, -1.4, 240, -1.8, 480, -1.3, 720, -1.8, 964, -1.4]], 1.6, SPA_INK, { a: 0, b: 0, wob: 0.4 }); },
  // cobbles under trodden snow
  cobble() { return c => {
    const R = Brush.rng(8); c.fillStyle = '#3a3446'; c.fillRect(0, -1, 960, 66); let y = 0; for (let r = 0; r < 5; r++) { const h = 7 + r * 3.4, w = h * 2.1; for (let x = -R(0, w); x < 965; x += w * R(0.9, 1.08)) { const P = Quill.path(g => g.roundRect(x + 0.8, y + 0.8, w * 0.93, h * 0.9, h * 0.42)), t = hexOf(qMix(R.pick(['#746a7a', '#665e70', '#82747c', '#5e5a70']), '#2a2236', R(0, 0.2))); Quill.fill(c, P, t); c.fillStyle = 'rgba(234,226,240,0.32)'; c.fillRect(x + w * 0.24, y + h * 0.16, w * 0.52, h * 0.14); Quill.ink(c, P, 0.9, '#282334', { seed: r * 40 + (x | 0) % 37 + 40, wob: 0.3 }); } y += h; }
    for (let i = 0; i < 26; i++) { const x = R(0, 960), yy = R(8, 58), w = R(20, 74); Quill.dabs(c, [x - w / 2, yy - 3, w, 6], ['#eee8ea', '#d8d2e2'], 8, { size: [10, 30], a: 0.55, seed: i }); } const q = []; for (let x = -20; x <= 980; x += 40) q.push(x, 1 + R(-1, 2)); CQ.snowcap(c, q, 11, 3); SPART.lip(c, 62);
  }; },
  // the crust of the cake country: sponge, cream and jam, with frosted grass on top
  cake() { return c => { const R = Brush.rng(3), rows = [[0, 22, '#a9764a'], [22, 29, '#ecdcc0'], [29, 35, '#a8485a'], [35, 66, '#7c5034']]; for (const [y0, y1, col] of rows) { const P = CQ.box(-6, y0, 972, y1 - y0 + 1); Quill.fill(c, P, col); Quill.dabs(c, [0, y0, 960, y1 - y0], [qMix(col, '#ffe9bd', 0.34), qMix(col, '#231a24', 0.3)], y1 - y0 > 12 ? 150 : 40, { size: [8, 40], a: 0.36, seed: y0 + 2 }); Quill.lines(c, [Array.from({ length: 34 }, (_, i) => (i & 1 ? y1 + R(-0.8, 0.8) : -6 + (i >> 1) * 61))], 1.1, rgbaOf(SPA_INK, 0.7), { a: 0, b: 0, smooth: true }); } const L = []; for (let i = 0; i < 260; i++) { const x = R(0, 960), y = R() < 0.5 ? R(6, 20) : R(38, 60); L.push([x, y, x + R(2, 6), y + R(-0.8, 0.8)]); } Quill.lines(c, L, 1.3, rgbaOf(SPA_INK, 0.45), { each: true, wob: 0 }); CQ.drip(c, -8, 968, -2, 15, '#cf8a94', 7); QB.grass(c, -4, 964, () => 0, 9, ['#c2a058', '#8a6438', '#d8bc78'], 5); SPART.lip(c, 62); }; },
  // the works' own belt: rollers in an iron frame
  beltbed() { return c => { CQ.metal(c, CQ.box(-6, 40, 972, 26), '#5a6a72', { flat: 1, seed: 2 }); c.fillStyle = '#1f1a26'; c.fillRect(0, 12, 960, 29); Quill.dabs(c, [0, 12, 960, 29], ['#3a3040', '#120e18'], 60, { size: [20, 90], a: 0.5, seed: 5 }); CQ.metal(c, CQ.box(-6, 36, 972, 6), '#a9803f', { flat: 1, seed: 3 }); for (let x = 18; x < 960; x += 44) CQ.rivet(c, x, 60, 1.9, '#8a7a66'); }; },
  belttop() { return c => { const P = CQ.box(-4, 0, 1064, 13); Quill.fill(c, P, '#4a3a3c'); for (let x = -48; x < 1064; x += 48) { const S = CQ.poly([[x + 8, 0], [x + 26, 0], [x + 19, 13], [x + 1, 13]]); Quill.fill(c, S, '#b98246'); c.fillStyle = 'rgba(255,236,196,0.4)'; c.fillRect(x + 11, 0.6, 12, 2); Quill.ink(c, S, 0.9, SPA_INK, { wob: 0.15 }); } c.fillStyle = 'rgba(255,240,208,0.4)'; c.fillRect(0, 0, 1064, 1.6); c.fillStyle = 'rgba(20,12,24,0.45)'; c.fillRect(0, 9.5, 1064, 3.5); Quill.lines(c, [[-4, 0, 1064, 0], [-4, 13, 1064, 13]], 1.5, SPA_INK, { a: 0, b: 0, wob: 0.2 }); }; },
  roller(c) { CQ.metal(c, CQ.round(0, 0, 11), '#a9b0b0', { seed: 4 }); CQ.metal(c, CQ.round(0, 0, 4.4), '#a9803f', { seed: 5 }); Quill.lines(c, [0, 1, 2].map(i => { const a = i * 2.094; return [Math.cos(a) * 5.4, Math.sin(a) * 5.4, Math.cos(a) * 9.6, Math.sin(a) * 9.6]; }), 1.6, rgbaOf(SPA_INK, 0.75), { wob: 0 }); },
  arrow(hot) { return c => { const P = CQ.box(-30, -9, 60, 18, 4); CQ.metal(c, P, hot ? '#d7a83c' : '#e6d6b8', { flat: 1, seed: 3 }); const A = CQ.poly([[20, 0], [7, -6.5], [7, -2.6], [-19, -2.6], [-19, 2.6], [7, 2.6], [7, 6.5]]); Quill.fill(c, A, hot ? '#7a2430' : '#8a3a3c'); Quill.ink(c, A, 0.9, SPA_INK, { wob: 0.1 }); for (const d of [-26, 26]) CQ.rivet(c, d, 0, 1.4); }; },
  // what floats in the jelly
  jelly() { return c => { const R = Brush.rng(3); for (let i = 0; i < 30; i++) { const x = 16 + i * 32 + R(-7, 7), y = R(26, 50), k = i % 3; c.save(); c.translate(x, y); c.rotate(R(-0.5, 0.5)); if (k === 0) { const O = Quill.path(g => { g.arc(0, 0, 10, 0, 3.1416); g.closePath(); }); Quill.fill(c, O, '#cf8440'); c.save(); O.on(c); c.clip(); c.fillStyle = '#e6b568'; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(0, 1); c.arc(0, 1, 7.6, j * 0.785 + 0.06, j * 0.785 + 0.72); c.fill(); } c.restore(); Quill.ink(c, O, 0.9, '#5a2420', { wob: 0.1 }); } else if (k === 1) CQ.ball(c, 0, 0, R(5, 8), R.pick(['#8fa05a', '#d7a83c', '#7c2f4a', '#6a4a80'])); else CQ.bear(c, 0, 9, 19, R.pick(['#d7a83c', '#8fa05a', '#5a8a9c'])); c.restore(); } for (let i = 0; i < 70; i++) { const r = R(0.7, 2.2); c.strokeStyle = 'rgba(255,226,222,0.5)'; c.lineWidth = 0.7; c.beginPath(); c.arc(R(0, 960), R(12, 58), r, 0, 6.3); c.stroke(); } Quill.dabs(c, [0, 8, 960, 54], [rgbaOf('#f0a0a0', 0.6), rgbaOf('#5a1428', 0.7)], 90, { size: [14, 60], a: 0.18, seed: 9 }); }; },
  mould() { return c => { CQ.metal(c, CQ.box(-6, 46, 972, 20), CQ.COPPER, { flat: 1, seed: 6 }); const L = []; for (let x = 12; x < 960; x += 24) L.push([x, 49, x - 3, 62]); Quill.lines(c, L, 1.2, rgbaOf(SPA_INK, 0.45), { wob: 0.2, each: true }); CQ.metal(c, CQ.box(-6, 43, 972, 5), '#cf8a5a', { flat: 1, seed: 7 }); }; },
  /* ----- ironwork ----- */
  girder(K) { return c => { CQ.girder(c, 14, 12, 946, 12, 18, K.iron, 4); if (K.snow) { const q = []; for (let x = 16; x <= 944; x += 58) q.push(x, 3); CQ.snowcap(c, q, 7, 5); } }; },
  column(K, s) { return c => { CQ.column(c, 0, 0, 410, 20, K.iron, 6); const B = Quill.path(g => { g.moveTo(s * 7, 62); g.quadraticCurveTo(s * 14, 22, s * 52, 16); g.lineTo(s * 52, 11); g.lineTo(s * 7, 11); g.closePath(); }), H = Quill.path(g => { g.moveTo(s * 9, 48); g.quadraticCurveTo(s * 15, 24, s * 40, 16.5); g.lineTo(s * 9, 16.5); g.closePath(); }); c.save(); c.beginPath(); c.rect(-60, 0, 120, 90); H.on(c, 1); c.clip('evenodd'); CQ.metal(c, B, K.iron, { seed: 3 }); c.restore(); Quill.ink(c, H, 1.3, CQ.ink(K.iron), { wob: 0.2 }); if (K.snow) CQ.snowcap(c, [-14, 0, 14, 0], 7, 8); }; },
  // the cradle that holds a giant jar on its column: an arm, a strut, the bearing it tips in
  cradle(K) { return c => { const ink = CQ.ink(K.iron); CQ.girder(c, 4, 0, 52, 0, 9, K.iron, 3); CQ.girder(c, 5, 52, 46, 6, 7, K.iron, 4); CQ.metal(c, CQ.round(52, 0, 10), CQ.BRASS, { seed: 2 }); CQ.metal(c, CQ.round(52, 0, 4), '#7a5a30', { seed: 4 }); void ink; }; },
  jar(c) { // its bearing at (0, 0)
    CQ.jar(c, 0, 62, 86, 118, 'gum', 9, { lid: 0, fill: 0.88, label: 0 }); CQ.metal(c, CQ.box(-45, -7, 90, 14, 2), CQ.BRASS, { flat: 1, seed: 5 }); for (const d of [-36, -18, 18, 36]) CQ.rivet(c, d, 0, 2); const P = CQ.box(-26, 12, 52, 24, 2); Quill.fill(c, P, '#ecdcb8'); Quill.lines(c, [[-18, 20, 17, 19.6], [-13, 28, 12, 28.4]], 1.6, rgbaOf('#6a2a34', 0.8), { wob: 1 }); Quill.ink(c, P, 1, '#6a4a34', { wob: 0.3 });
  },
  /* ----- places to stand: (0, 0) is the left end of the top ----- */
  // a board on chains
  board(K, w) { return c => {
    SPART.top(c, K, w); for (const x of [18, w - 18]) { CQ.metal(c, CQ.box(x - 6, -5, 12, 27, 2), K.iron, { seed: 3 }); CQ.metal(c, CQ.round(x, -9, 4.6), CQ.BRASS, { seed: 4 }); }
  }; },
  // the top of every table: a thick plank, what the place puts on it
  top(c, K, w) {
    const P = CQ.box(0, 0, w, 15, 3), R = Brush.rng(w); CQ.form(c, P, K.wood, { ang: 0, size: [20, 80], per: 60, seed: w, cross: false, w: 1.7 }); const L = []; for (let i = 0; i < 7; i++) { const x = R(4, w * 0.7), y = 3 + (i % 4) * 3; L.push([x, y, x + w * 0.12, y + R(-0.8, 0.8), x + w * R(0.16, 0.3), y]); } Quill.lines(c, L, 0.9, rgbaOf(CQ.ink(K.wood), 0.5), { smooth: true, each: true }); c.fillStyle = 'rgba(255,240,208,0.45)'; c.fillRect(3, 0.8, w - 6, 1.6);
    if (K.snow) { const q = []; for (let x = 0; x <= w; x += w / 6) q.push(x, 1); CQ.snowcap(c, q, 9, w); }
    else if (K.table === 'baker') { Quill.dabs(c, [6, 0, w - 12, 5], ['#f6ead2'], 16, { size: [10, 34], a: 0.6, seed: 4 }); CQ.sprinkles(c, 8, 1, w - 16, 3, 8, 6, R); }
    else if (K.table === 'bench') { CQ.metal(c, CQ.box(-2, 11, w + 4, 6, 1), K.iron, { flat: 1, seed: 4 }); for (let x = 12; x < w; x += 28) CQ.rivet(c, x, 14, 1.5); }
    else { CQ.drip(c, -4, w + 4, -1.5, 13, K.ice, w); CQ.sprinkles(c, 4, -1, w - 8, 4, Math.round(w / 9), 6.5, R); }
  },
  table(K, w, h) { return c => {
    const k = K.table, R = Brush.rng(w + 3), wood = K.wood, dk = hexOf(qMix(wood, '#241a28', 0.25)), leg = (x, y0, y1, t = 11) => CQ.form(c, CQ.box(x - t / 2, y0, t, y1 - y0, 1), dk, { ang: 1.57, seed: x | 0, cross: false, w: 1.4 }); for (const x of [20, w - 20]) QB.shadow(c, x, h, 13, 0.34);
    if (k === 'shop') { // turned legs, a drawer front with brass knobs
      for (const x of [20, w - 20]) { for (const [y0, y1, a, b] of [[34, 46, 7, 7], [46, 52, 9, 9], [52, 88, 5, 8], [88, 94, 9, 9], [94, h, 5.5, 4]]) CQ.form(c, CQ.poly([[x - a, y0], [x + a, y0], [x + b, y1], [x - b, y1]]), wood, { ang: 1.57, seed: y0 + x, cross: false, w: 1.3 }); } CQ.form(c, CQ.box(20, 76, w - 40, 6), dk, { ang: 0, seed: 3, cross: false, w: 1.2 }); CQ.form(c, CQ.box(8, 14, w - 16, 22), wood, { ang: 0, size: [16, 60], seed: 5, cross: false, w: 1.4 }); const n = Math.round((w - 20) / 62), d = (w - 20) / n; for (let i = 0; i < n; i++) { const x = 10 + i * d; Quill.ink(c, CQ.box(x + 5, 18, d - 10, 14, 1), 1.2, CQ.ink(wood), { wob: 0.3, seed: i + 2 }); CQ.bead(c, x + d / 2, 25, 2.6, CQ.BRASS); }
    } else if (k === 'stall') { // a trestle under a striped cloth
      for (const x of [20, w - 20]) { for (const s of [-1, 1]) CQ.form(c, CQ.poly([[x + s * 2 - 4, 14], [x + s * 2 + 4, 14], [x + s * 13 + 4, h], [x + s * 13 - 4, h]]), dk, { ang: 1.57, seed: x + s, cross: false, w: 1.3 }); CQ.form(c, CQ.box(x - 11, 70, 22, 6), wood, { ang: 0, seed: 4, cross: false, w: 1.2 }); } const n = Math.round(w / 21), d = (w - 4) / n; for (let i = 0; i < n; i++) { const x = 2 + i * d, P = Quill.path(g => { g.moveTo(x, 13); g.lineTo(x + d, 13); g.lineTo(x + d, 38); g.quadraticCurveTo(x + d / 2, 52, x, 38); g.closePath(); }), t = i & 1 ? '#e6dac4' : '#a03c48'; CQ.form(c, P, t, { seed: i, ang: 1.57, size: [8, 26], shade: 0.4, cross: false, w: 1.1 }); }
    } else if (k === 'bench') { // iron legs, braced
      for (const x of [20, w - 20]) CQ.girder(c, x, 14, x, h, 13, K.iron, 3); CQ.girder(c, 26, 82, w - 26, 82, 8, K.iron, 5); CQ.metal(c, CQ.box(w / 2 - 26, 16, 52, 18, 2), CQ.COPPER, { flat: 1, seed: 6 }); CQ.bead(c, w / 2, 25, 2.6, CQ.BRASS);
    } else if (k === 'baker') { // square legs, a board of tins below
      for (const x of [20, w - 20]) leg(x, 14, h, 14); CQ.form(c, CQ.box(12, 14, w - 24, 12), dk, { ang: 0, seed: 3, cross: false, w: 1.3 }); CQ.form(c, CQ.box(14, 82, w - 28, 7), wood, { ang: 0, seed: 7, cross: false, w: 1.3 }); for (let i = 0; i < 4; i++) { const x = 46 + i * (w - 92) / 3, t = ['#b5683f', '#5a7a86', '#a9803f', '#8a4a50'][i]; CQ.metal(c, CQ.poly([[x - 15, 64 + (i & 1) * 5], [x + 15, 64 + (i & 1) * 5], [x + 12, 82], [x - 12, 82]]), t, { seed: i + 2 }); }
    } else { // logs of chocolate bark, lashed
      for (const x of [20, w - 20]) { CQ.form(c, CQ.poly([[x - 8, 14], [x + 8, 14], [x + 9, h + 1], [x - 10, h + 1]]), wood, { ang: 1.57, size: [12, 46], seed: x, w: 1.5 }); const L = []; for (let i = 0; i < 7; i++) { const q = x + R(-6, 6), y = R(24, h - 24); L.push([q, y, q + R(-1, 1), y + R(8, 20)]); } Quill.lines(c, L, 1, rgbaOf(CQ.ink(wood), 0.6), { wob: 0.4 }); Quill.lines(c, [0, 1, 2].map(i => [x - 10, 20 + i * 3.4, x, 22 + i * 3.4, x + 10, 19.4 + i * 3.4]), 2.4, '#c9a878', { smooth: true, a: 0, b: 0 }); } CQ.form(c, CQ.poly([[22, 78], [w - 22, 40], [w - 21, 49], [22, 87]]), dk, { ang: -0.2, seed: 6, cross: false, w: 1.3 });
    }
    SPART.top(c, K, w);
  }; },
  // a shelf on its bracket, screwed to the column at the left end (the right one is this turned round)
  ledge(K, w) { return c => { const B = Quill.path(g => { g.moveTo(-2, 70); g.quadraticCurveTo(30, 62, 78, 14); g.lineTo(66, 14); g.quadraticCurveTo(28, 48, -2, 56); g.closePath(); }); CQ.metal(c, B, K.iron, { seed: 4 }); CQ.metal(c, CQ.round(30, 38, 9), K.iron, { seed: 5 }); Quill.fill(c, CQ.round(30, 38, 5), '#2a2430'); CQ.metal(c, CQ.box(-2, 14, 9, 62, 1), K.iron, { seed: 6 }); for (const y of [24, 66]) CQ.rivet(c, 2.6, y, 2, '#c0913f'); SPART.top(c, K, w); }; },
  // one tier of the great cake: (0, 0) is its upper left corner
  tier(i, w, h) { return c => {
    const [col, ice, trim, rose] = [['#d3b284', '#cf8a94', '#f0e2c6', '#a83440'], ['#5d3a29', '#f0e2c6', '#cf8a94', '#d7a83c'], ['#e6d3b4', '#7fa3a6', '#f0e2c6', '#b5434f']][i], base = i ? h : h - 9, P = CQ.box(0, 0, w, base, 5), R = Brush.rng(i + 9), ink = CQ.ink(col); if (!i) { CQ.metal(c, CQ.poly([[-20, h - 9], [w + 20, h - 9], [w + 14, h], [-14, h]]), '#c9b98e', { flat: 1, seed: 3 }); QB.shadow(c, w / 2, h, w * 0.54, 0.3); }
    Quill.fill(c, P, col); c.save(); P.on(c); c.clip(); Quill.dabs(c, [0, 0, w, base], [qMix(col, '#ffe9bd', 0.4), qMix(col, '#231a24', 0.3), col], 90, { size: [20, 70], a: 0.34, seed: i + 2 }); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(44,22,38,0.5)'); g.addColorStop(0.35, 'rgba(44,22,38,0.1)'); g.addColorStop(0.74, 'rgba(255,240,206,0.26)'); g.addColorStop(1, 'rgba(44,22,38,0.16)'); c.fillStyle = g; c.fillRect(0, 0, w, base); Quill.hatch(c, [0, 0, w * 0.34, base], { gap: 4, len: 15, ang: -0.95, w: 0.9, col: ink, a: 0.5, dens: X => clamp(0.95 - X / (w * 0.34), 0, 0.85), seed: i }); c.restore(); Quill.ink(c, P, 1.9, ink, { seed: i, wob: 0.4 });
    const n = Math.round(w / 50), d = w / n, y1 = base * 0.52, S = []; for (let j = 0; j < n; j++) { const q = []; for (let t = 0; t <= 8; t++) { const u = t / 8; q.push(j * d + u * d, y1 + Math.sin(u * 3.1416) * 13); } S.push(q); } for (const q of S) CQ.piping(c, q, 5, trim); for (let j = 0; j <= n; j++) { const x = clamp(j * d, 7, w - 7), y = y1 - 1; for (let k = 0; k < 5; k++) { const a = k * 1.257 - 1.57; CQ.bead(c, x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4, 3.6, rose); } CQ.bead(c, x, y, 2.6, hexOf(qMix(rose, '#fff3d6', 0.45))); }
    for (let x = 7; x < w; x += 12.4) CQ.bead(c, x, base - 5, 6, trim); CQ.drip(c, -6, w + 6, -2, 24, ice, i + 4); CQ.sprinkles(c, 4, -1, w - 8, 6, Math.round(w / 8), 7, R);
  }; },
  /* ----- the hopper on its trolley: (0, 0) is the pin it swings from ----- */
  trolley(K) { return c => { for (const x of [-13, 13]) CQ.metal(c, CQ.poly([[x - 3, -14], [x + 3, -14], [x * 0.5 + 3, 2], [x * 0.5 - 3, 2]]), '#8a6a3c', { seed: 3 }); CQ.metal(c, CQ.box(-19, -18, 38, 7, 2), CQ.BRASS, { flat: 1, seed: 4 }); void K; }; },
  wheel(c) { CQ.metal(c, CQ.round(0, 0, 8.4), '#6a7478', { seed: 2 }); CQ.metal(c, CQ.round(0, 0, 3), CQ.BRASS, { seed: 3 }); Quill.lines(c, [0, 1, 2, 3].map(i => { const a = i * 1.571; return [Math.cos(a) * 3.8, Math.sin(a) * 3.8, Math.cos(a) * 7, Math.sin(a) * 7]; }), 1.3, rgbaOf(SPA_INK, 0.7), { wob: 0 }); },
  hopper(gold) { return c => {
    const R = Brush.rng(6), body = gold ? '#c9983a' : CQ.COPPER, G = CQ.box(-22, 6, 44, 30, 6); CQ.metal(c, CQ.box(-4, -4, 8, 9, 1), CQ.BRASS, { seed: 2 }); Quill.fill(c, G, '#3a2c34'); c.save(); G.on(c); c.clip(); CQ.sprinkles(c, -23, 13, 46, 24, 90, 8, R, gold ? ['#e2b13c', '#f3d88a', '#c9983a'] : undefined); c.fillStyle = 'rgba(28,18,32,0.28)'; c.fillRect(-22, 6, 13, 30); c.fillStyle = 'rgba(255,250,234,0.5)'; c.fillRect(11, 8, 4.4, 26); c.fillStyle = 'rgba(255,250,234,0.3)'; c.fillRect(17, 9, 1.8, 22); c.restore(); Quill.ink(c, G, 1.6, SPA_INK, { wob: 0.2 });
    CQ.metal(c, CQ.poly([[-26, 1], [26, 1], [24, 9], [-24, 9]]), body, { flat: 1, seed: 3 }); const F = CQ.poly([[-26, 34], [26, 34], [24, 41], [8, 52], [8, 58], [-8, 58], [-8, 52], [-24, 41]]); CQ.metal(c, F, body, { seed: 5 }); for (const x of [-19, -6, 7, 19]) CQ.rivet(c, x, 37.6, 1.5); CQ.metal(c, CQ.box(-10, 54, 20, 5, 1), CQ.BRASS, { flat: 1, seed: 6 }); // the crank at its side
    CQ.pipe(c, [[24, 24], [32, 24]], 3.4, CQ.BRASS); CQ.bead(c, 33, 24, 3.6, '#a83440');
  }; },
  cloud(c) { const pal = { lite: '#fbe9e2', mid: '#e6b3ba', dark: '#a8768a' }; for (const [n, d, y, w] of [[7, 160, 92, 320], [9, 118, 126, 210], [8, 131, 146, 130]]) for (let i = 0; i < n; i++) Brush.cloud(c, i * d + (n & 1) * 30, y - (i * 7 % 5) * 6, w * (0.8 + (i * 3 % 4) * 0.12), pal, i * 5 + n); },
  /* ----- the sweets, all about the middle ----- */
  gumdrop(v) { return c => { c.save(); c.translate(0, 11.6); c.scale(0.96, 0.96); CBART.gum(c, CQ.GUM[v]); c.restore(); }; },
  sprinkle(v) { return c => CQ.sprinkle(c, 0, 0, 15, 0, CQ.SPR[v]); },
  ball(v) { return c => CQ.ball(c, 0, 0, 11, CQ.GUM[v]); },
  mint(c) { for (const k of [-1, 1]) { const P = CQ.poly([[k * 8, -2.6], [k * 21, -8.6], [k * 17.6, -3], [k * 22, 0.4], [k * 17.4, 3.6], [k * 20.4, 8.4], [k * 8, 2.6]]); CQ.form(c, P, '#e9d6cc', { seed: 3 + k, cross: false, w: 1.2 }); Quill.lines(c, [[k * 9, -1.2, k * 17.6, -5.4], [k * 9, 0.4, k * 18.4, 0.2], [k * 9, 1.4, k * 17.4, 5.2]], 0.8, '#a05058', { a: 0, b: 0.5 }); } CQ.lolly(c, 0, 0, 11, '#a83440', '#f3e8d2', 0); },
  cupcake(c) { CQ.cupcake(c, 0, 14, 27, '#cf8a94', 2); },
  gold(c) { for (const k of [-1, 1]) { const P = CQ.poly([[k * 8, -3], [k * 23, -10], [k * 19, -3.4], [k * 24, 0.4], [k * 19, 4], [k * 22, 9.6], [k * 8, 3]]); CQ.form(c, P, '#e2b13c', { seed: 3 + k, cross: false, w: 1.3 }); Quill.lines(c, [[k * 9, -1.4, k * 19, -6.4], [k * 9, 0.4, k * 20, 0.4], [k * 9, 1.6, k * 18.6, 6]], 0.9, '#7a5210', { a: 0, b: 0.5 }); } CQ.metal(c, CQ.round(0, 0, 12.4), '#e2b13c', { seed: 5, w: 1.6, lite: 0.8 }); const S = CQ.poly(Array.from({ length: 10 }, (_, i) => { const a = i * 0.6283 - 1.571, r = i & 1 ? 3.2 : 7; return [Math.cos(a) * r, Math.sin(a) * r]; })); Quill.fill(c, S, '#fbeebc'); Quill.ink(c, S, 0.9, '#8a5c14', { wob: 0 }); _spShine(c, 5.6, -7.6, 2.6, 1.3); },
  // a giant gobstopper, licked down to its rings, speckled and chipped; its light stays where it is while it rolls
  gob(r, v) { return c => { const [a, b, d] = SPA_GOB[v], P = CQ.round(0, 0, r), R = Brush.rng(v + 4), f = r / 22; Quill.fill(c, P, a); c.save(); P.on(c); c.clip(); Quill.dabs(c, [-r, -r, r * 2, r * 2], [qMix(a, '#fff0cf', 0.4), qMix(a, '#241a28', 0.3)], 46, { size: [6 * f, 20 * f], a: 0.4, seed: v }); const ring = (k, col, off) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 48; i++) { const q = i / 48 * 6.2832, z = r * k * (1 + Quill.n1(v * 7 + k * 40, Math.cos(q) * 1.6 + 3 + Math.sin(q) * 1.6) * 0.1); c.lineTo(r * off + Math.cos(q) * z, r * off * 0.5 + Math.sin(q) * z); } c.fill(); c.strokeStyle = rgbaOf(SPA_INK, 0.6); c.lineWidth = 1.1 * Math.sqrt(f); c.stroke(); }; ring(0.78, '#efe0c4', 0.05); ring(0.62, b, 0.08); ring(0.44, '#efe0c4', 0.1); ring(0.28, d, 0.12); for (let i = 0; i < 40 * f; i++) { const q = R(0, 6.3), z = r * Math.sqrt(R(0.02, 0.96)); c.fillStyle = R.pick([a, b, d, '#fbf0d8']); c.beginPath(); c.arc(Math.cos(q) * z, Math.sin(q) * z, R(0.7, 1.7) * Math.sqrt(f), 0, 6.3); c.fill(); } const L = []; for (let i = 0; i < 4; i++) { const q = i * 1.7 + v, z = r * 0.86; L.push([Math.cos(q) * r, Math.sin(q) * r, Math.cos(q + 0.12) * z, Math.sin(q + 0.12) * z, Math.cos(q + 0.05) * r * 0.7, Math.sin(q + 0.05) * r * 0.7]); } Quill.lines(c, L, 1.2 * Math.sqrt(f), rgbaOf(SPA_INK, 0.6), { b: 0.8 }); c.restore(); }; },
  gobshade(r) { return c => { const P = CQ.round(0, 0, r), f = r / 22, s = c.createRadialGradient(r * 0.36, -r * 0.42, r * 0.1, 0, 0, r * 1.04); s.addColorStop(0, 'rgba(255,248,226,0.42)'); s.addColorStop(0.42, 'rgba(255,248,226,0)'); s.addColorStop(0.75, 'rgba(38,20,38,0.12)'); s.addColorStop(1, 'rgba(38,20,38,0.6)'); c.save(); P.on(c); c.clip(); c.fillStyle = s; c.fillRect(-r, -r, r * 2, r * 2); Quill.hatch(c, [-r, -r, r * 2, r * 2], { gap: 3.2 * Math.sqrt(f), len: 9 * f, ang: 0.95, w: 0.9, col: SPA_INK, a: 0.5, dens: (X, Y) => clamp((-X * 0.6 + Y * 0.8) / r * 1.25 - 0.35, 0, 0.8), seed: 3 }); c.restore(); Quill.ink(c, P, 1.9 * Math.sqrt(f), SPA_INK, { seed: 4, wob: 0.3 }); _spShine(c, r * 0.4, -r * 0.55, r * 0.22, r * 0.1, 0.6, 0.85); _spShine(c, r * 0.62, -r * 0.28, r * 0.07, r * 0.04, 0.9, 0.7); }; },
  // the piñata: paper fringe on papier-mâché; every blow tears it further open (hp left: 4 to 1)
  pig(hp) { return c => {
    const cols = ['#b5434f', '#d7a83c', '#4f8a8c', '#cf8440', '#cf8a94', '#8fa05a', '#b5434f', '#d7a83c'], R = Brush.rng(8), B = CQ.round(0, 0, 40, 28); for (const [x, y] of [[-22, 22], [-8, 26], [11, 26], [24, 21]]) CQ.form(c, CQ.poly([[x - 6, y - 8], [x + 6, y - 8], [x + 5, y + 13], [x - 5, y + 13]]), '#b86878', { seed: x + 40, cross: false, w: 1.4 }); Quill.line(c, [-38, -6, -48, -12, -50, -3, -44, 1, -42, -7, -51, -12], 3.4, '#b86878', { smooth: true, a: 0, b: 0.5 }); Quill.fill(c, B, '#7a3a48');
    const strip = (P, box, n) => { c.save(); P.on(c); c.clip(); const [x0, y0, w, h] = box, d = h / n; for (let j = n - 1; j >= 0; j--) { const col = cols[j % 8], y = y0 + j * d, L = []; for (let x = x0 - 3; x < x0 + w; x += 5.4) { const t = hexOf(qMix(col, R() < 0.5 ? '#fff0cf' : '#241a28', R(0, 0.26))), l = d * R(1.2, 1.55); c.fillStyle = t; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5.6, y); c.lineTo(x + 5 + R(-0.6, 0.6), y + l); c.lineTo(x + 0.7 + R(-0.6, 0.6), y + l * 0.94); c.fill(); L.push([x, y + 1, x + 0.4, y + l * 0.92]); } Quill.lines(c, L, 0.7, rgbaOf(SPA_INK, 0.5), { wob: 0.1 }); } const g = c.createRadialGradient(x0 + w * 0.7, y0 + h * 0.2, 2, x0 + w * 0.5, y0 + h * 0.5, w * 0.62); g.addColorStop(0, 'rgba(255,244,214,0.34)'); g.addColorStop(0.5, 'rgba(40,20,40,0)'); g.addColorStop(1, 'rgba(40,20,40,0.5)'); c.fillStyle = g; c.fillRect(x0, y0, w, h); c.restore(); };
    strip(B, [-40, -28, 80, 57], 8); Quill.ink(c, B, 1.8, SPA_INK, { seed: 3, wob: 0.7 }); // the head, its ears, a paper snout, a button for an eye
    for (const [x, a] of [[24, -0.5], [37, 0.25]]) { c.save(); c.translate(x, -22); c.rotate(a); CQ.form(c, CQ.poly([[-6, 3], [0, -14], [7, 3]]), '#b86878', { seed: x, cross: false, w: 1.4 }); c.restore(); } const H = CQ.round(34, -7, 18, 17); Quill.fill(c, H, '#7a3a48'); strip(H, [16, -24, 37, 35], 5); Quill.ink(c, H, 1.7, SPA_INK, { seed: 5, wob: 0.5 }); const N = CQ.round(51, -4, 6.4, 8); CQ.form(c, N, '#cf8a94', { seed: 7, cross: false, w: 1.5 }); c.fillStyle = SPA_INK; for (const d of [-2.6, 2.4]) { c.beginPath(); c.ellipse(52, -4 + d, 1.5, 1.2, 0, 0, 6.3); c.fill(); } CQ.bead(c, 38, -12, 3.7, '#2c2230'); c.strokeStyle = 'rgba(240,226,198,0.9)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(36.6, -13.2); c.lineTo(39.4, -10.8); c.moveTo(39.4, -13.2); c.lineTo(36.6, -10.8); c.stroke();
    for (let i = hp; i < 4; i++) { const x = [-20, 6, -4][3 - i], y = [-16, -2, 12][3 - i], P = CQ.poly([[x - 9, y - 6], [x - 2, y - 2], [x + 5, y - 8], [x + 8, y + 1], [x + 13, y + 5], [x + 2, y + 6], [x - 4, y + 10], [x - 6, y + 2]]); Quill.fill(c, P, '#2c1a24'); CQ.bead(c, x + 1, y + 1, 3.4, CQ.GUM[i + 1]); CQ.bead(c, x + 6, y + 3, 2.8, CQ.GUM[i + 3]); Quill.ink(c, P, 1.2, '#e6d0a8', { seed: i, wob: 0.8 }); }
    CQ.metal(c, CQ.round(-2, -31, 5), CQ.BRASS, { seed: 2 });
  }; },
  /* ----- the basket on a head: (0, 0) is the crown of the hat ----- */
  basket(k, w, gold) { return c => {
    const b = w / 2, col = gold ? '#d7a83c' : '#b98650', t = CQ.T(col), ink = CQ.ink(col), rib = ['#c8642c', '#3f72ac'][k], P = CQ.poly([[-b - 2, -15], [b + 2, -15], [b - 5, 1], [-b + 5, 1]]); Quill.fill(c, P, hexOf(qMix(t, '#241a28', 0.42))); c.save(); P.on(c); c.clip(); for (let r = 0; r < 4; r++) for (let x = -b - 6, i = 0; x < b + 6; x += 6.4, i++) { const up = (r + i) & 1, y = -12.6 + r * 4; c.fillStyle = hexOf(qMix(t, up ? '#fff0cf' : '#241a28', up ? 0.34 : 0.12)); c.beginPath(); c.ellipse(x + 3, y, 4.2, 2, up ? 0.25 : -0.25, 0, 6.3); c.fill(); c.strokeStyle = rgbaOf(ink, 0.75); c.lineWidth = 0.7; c.stroke(); } const g = c.createLinearGradient(-b, 0, b, 0); g.addColorStop(0, 'rgba(40,18,24,0.5)'); g.addColorStop(0.55, 'rgba(40,18,24,0)'); g.addColorStop(0.75, 'rgba(255,246,222,0.26)'); g.addColorStop(1, 'rgba(40,18,24,0.2)'); c.fillStyle = g; c.fillRect(-b - 4, -16, w + 8, 20); c.restore(); Quill.ink(c, P, 1.5, ink, { wob: 0.3 });
    const M = CQ.box(-b - 5, -18.6, w + 10, 6, 3); CQ.form(c, M, rib, { ang: 0, seed: 3, cross: false, w: 1.4 }); const L = []; for (let x = -b; x < b + 4; x += 6) L.push([x, -18, x - 2.4, -13]); Quill.lines(c, L, 0.8, rgbaOf(CQ.ink(rib), 0.6), { wob: 0 }); for (const d of [-1, 1]) CQ.form(c, Quill.path(g => { g.moveTo(0, -11); g.quadraticCurveTo(d * 10, -19, d * 10, -11); g.quadraticCurveTo(d * 10, -4, 0, -11); g.closePath(); }), rib, { seed: 4 + d, cross: false, w: 1.1 }); CQ.bead(c, 0, -11, 2.7, hexOf(qMix(rib, '#fff3d6', 0.3)));
  }; },
  warn(c) { const P = CQ.round(0, 0, 17); CQ.metal(c, P, CQ.BRASS, { seed: 4 }); const Q = CQ.round(0, 0, 13); Quill.fill(c, Q, '#a83440'); Quill.shade(c, Q, SPA_INK, { a: 0.4, k: 0.5, cross: false, gap: 3 }); Quill.ink(c, Q, 1, SPA_INK, { wob: 0.1 }); const E = CQ.poly([[-2.8, -8.6], [2.8, -8.6], [1.6, 2.4], [-1.6, 2.4]]); Quill.fill(c, E, '#fbf0d8'); Quill.ink(c, E, 0.8, SPA_INK, { wob: 0 }); CQ.bead(c, 0, 6.6, 2, '#fbf0d8'); },
  icon(c) { c.save(); c.translate(0, 9); for (const [x, y, v] of [[-6, -17, 0], [5, -18, 2], [0, -21.5, 5]]) CQ.ball(c, x, y, 5.4, CQ.GUM[v]); c.scale(0.66, 0.9); SPART.basket(0, 40, 0)(c); c.restore(); },
};
// the picture of one sweet; ball: one out of the jars
function spaSweet(kind, col, ball) { const v = col % 7; if (ball) return spaSp('ball' + v, 28, 28, 14, 14, SPART.ball(v), 2); if (kind === 'gumdrop') return spaSp('gum' + v, 34, 34, 17, 17, SPART.gumdrop(v), 2); if (kind === 'sprinkle') return spaSp('spr' + v, 22, 12, 11, 6, SPART.sprinkle(v), 2); return spaSp(kind, 56, 50, 28, 32, SPART[kind], 2); }

/* ---------- drawing ---------- */
// the backdrop leans a little toward the players, so the place has depth on a still screen
function sprinkleBackdrop() {
  const st = G.mst; if (!st.pl) return false;
  const K = sprinkleLook(st), mid = (G.players[0].x + G.players[1].x) / 2 - 470, v = st.vis; v.lean = (v.lean || 0) + (mid - (v.lean || 0)) * 0.03; CQ.light(st, K.light);
  const was = G.camX; G.camX = (K.shift || 0) + v.lean * 0.5; Backdrop.draw(K.scene); G.camX = was; if (K.veil) { ctx.fillStyle = K.veil; ctx.fillRect(0, 0, W, H); } return true;
}
function sprinkleDrawFloor(st) {
  const y = SPRINKLE.floorY, K = sprinkleLook(st), t = G.clock, f = K.floor, flat = (n, fn) => blitSprite(spaSp(n, W, 80, 0, 14, fn), 0, y);
  if (f === 'jelly') {
    const at = x => { let d = Math.sin(t * 3 + x / 40) * 1.5; for (const j of st.jelly) { const k = 1 - j.t / 0.9, q = Math.abs(x - j.x); if (q < 150) d += Math.sin(j.t * 22 - q / 18) * 10 * j.a * k * (1 - q / 150); } return d; }, line = dy => { ctx.beginPath(); for (let x = -4; x <= W + 4; x += 8) ctx.lineTo(x, y + dy + at(x)); };
    const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#d0606a'); g.addColorStop(0.3, '#a83a4c'); g.addColorStop(1, '#5a1a30'); ctx.fillStyle = g; line(0); ctx.lineTo(W + 4, H); ctx.lineTo(-4, H); ctx.fill(); ctx.globalAlpha = 0.85; blitSprite(spaSp('jelly', W, 62, 0, 0, SPART.jelly()), 0, y + at(480) * 0.4); ctx.globalAlpha = 1;
    ctx.lineCap = 'round'; for (const [dy, w, col] of [[7.5, 5, 'rgba(255,206,196,0.34)'], [2.6, 2.2, 'rgba(255,240,226,0.8)'], [0, 2, SPA_INK]]) { ctx.strokeStyle = col; ctx.lineWidth = w; line(dy); ctx.stroke(); }
    for (let i = 0; i < 9; i++) { const a = 70 + i * 104; ctx.fillStyle = 'rgba(255,240,226,0.42)'; ctx.beginPath(); ctx.ellipse(a, y + 13 + at(a), 20, 2.4, 0, 0, 6.3); ctx.fill(); } flat('mould', SPART.mould()); return;
  }
  if (f === 'belt') {
    const b = st.belt, dir = Math.sign(b.v), warn = b.flipIn < 1.3 && G.match && G.match.phase === 'live', ph = ((b.phase % 48) + 48) % 48; flat('beltbed', SPART.beltbed()); const roll = spaSp('roller', 28, 28, 14, 14, SPART.roller, 2); for (let x = 22; x < W; x += 46) spaPut(roll, x, y + 25, 1, b.phase / 11);
    blitSprite(spaSp('belttop', W + 96, 20, 0, 3, SPART.belttop()), ph - 48, y); if (!warn || Math.floor(t * 6) % 2 === 0) for (let x = 230; x < W; x += 250) { spaPut(spaSp('arrow' + (warn ? 1 : 0), 66, 24, 33, 12, SPART.arrow(warn), 2), x, y + 50, 1, 0, dir); if (warn) Lumen.lamp(x, y + 46, 80, '#ffcf70', 0.6); } return;
  }
  flat(f + (K.tile || ''), SPART[f](K));
}
// a place to stand: a table of the place, a board on chains, a shelf on its bracket, a tier of the great cake
function sprinkleDrawSurf(st, q) {
  if (q.floor) return; const w = q.x1 - q.x0, K = sprinkleLook(st), h = SPRINKLE.floorY - q.y, id = st.twist + w;
  if (q.kind === 'tier') { const bot = q.tier === 0 ? SPRINKLE.floorY : q.tier === 1 ? 400 : 296, d = bot - q.y; blitSprite(spaSp('tier' + q.tier, w + 60, d + 34, 30, 24, SPART.tier(q.tier, w, d)), q.x0, q.y); return; }
  if (q.kind === 'shelf') { const left = q.x0 < 100; spaPut(spaSp('ledge' + id, w + 24, 104, 12, 18, SPART.ledge(K, w)), left ? q.x0 : q.x1, q.y, 1, 0, left ? 1 : -1); return; }
  if (q.y > 300) { blitSprite(spaSp('table' + id, w + 28, h + 34, 14, 22, SPART.table(K, w, h)), q.x0, q.y); return; }
  for (const x of [q.x0 + 18, q.x1 - 18]) blitSprite(spaSp('chain' + h, 12, 172, 6, 0, c => CQ.chain(c, 0, 0, 162, 1.35)), x, 100); blitSprite(spaSp('board' + id, w + 28, 52, 14, 22, SPART.board(K, w)), q.x0, q.y);
}
function sprinkleDrawShaker(st) {
  const sh = st.shaker, x = sh.x, P = SPRINKLE, K = sprinkleLook(st), shaking = sh.state === 'shake' && G.match && G.match.phase === 'live', gold = st.sd || (shaking && sh.next === 'gold') ? 1 : 0;
  const rot = shaking ? Math.sin(sh.wob * 46) * 0.2 : clamp((sh.tx - sh.x) * -0.0016, -0.3, 0.3) * (sh.state === 'move' ? 1 : 0) + Math.sin(sh.wob * 2) * 0.03;
  spaPut(spaSp('trolley', 48, 32, 24, 24, SPART.trolley(K), 2), x, 88); for (const d of [-13, 13]) spaPut(spaSp('wheel', 22, 22, 11, 11, SPART.wheel, 2), x + d, 74, 1, x * 0.12);
  ctx.save(); ctx.translate(x, 90); ctx.rotate(rot); if (shaking) ctx.translate(0, Math.sin(sh.wob * 60) * 2); blitSprite(spaSp('hopper' + gold, 80, 76, 40, 10, SPART.hopper(gold), 2), 0, 0); ctx.restore(); if (gold) Lumen.lamp(x, 116, 80, '#ffd070', 0.6);
  if (shaking && sh.next) { const k = sh.next === 'storm' ? 'sprinkle' : sh.next; sprinkleDrawCandy({ kind: k, r: SPRINKLE_KINDS[k].r, rot: 0, col: 2, t: G.clock }, x, P.spawnY + 2, 0.9); }
}
// the pink cloud out of the candyfloss country that rains gumdrops
function sprinkleDrawCloud() { blitSprite(artSprite('v16scloud', W + 40, 190, 0, 0, SPART.cloud), -20, -16 + Math.sin(G.clock * 0.9) * 3); }
// one sweet at (x, y), scale s
function sprinkleDrawCandy(c, x, y, s = 1) {
  if (c.kind === 'gold') { const g = 0.5 + 0.5 * Math.sin((c.t || 0) * 8); ctx.save(); ctx.translate(x, y); ctx.rotate((c.t || 0) * 0.8); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,206,110,${0.12 + 0.08 * g})`; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.3927, z = c.r * s * (i % 2 ? 1.2 : 2.6); ctx.lineTo(Math.cos(a) * z, Math.sin(a) * z); } ctx.fill(); ctx.restore(); if (s > 0.8) Lumen.lamp(x, y, 60, '#ffd070', 0.5); }
  const turn = c.kind === 'cupcake' ? 0 : c.kind === 'gold' ? Math.sin((c.t || 0) * 5) * 0.25 : c.kind === 'gumdrop' && !c.ball ? Math.sin(c.rot) * 0.35 : c.rot; spaPut(spaSweet(c.kind, c.col, c.ball), x, y, s, turn);
}
function sprinkleDrawGob(g) {
  const pop = g.popT >= 0 ? g.popT / 0.35 : 0, sq = g.squash * 0.12, k = 1 + pop * 0.4; if (pop >= 1) return; if (g.vy > 200 && g.popT < 0) { ctx.globalAlpha = 0.14; for (let i = 1; i < 4; i++) { ctx.fillStyle = SPA_GOB[g.col % 3][0]; circle(g.x - g.vx * 0.018 * i, g.y - g.vy * 0.018 * i, g.r * (1 - i * 0.16)); ctx.fill(); } }
  ctx.save(); ctx.translate(g.x, g.y + g.r * sq * 0.5); ctx.scale((1 + sq) * k, (1 - sq) * k); ctx.globalAlpha = 1 - pop; const s = g.r * 2 + 6; spaPut(spaSp('gob' + g.r + g.col % 3, s, s, s / 2, s / 2, SPART.gob(g.r, g.col % 3), 1.5), 0, 0, 1, g.rot); blitSprite(spaSp('gobs' + g.r, s, s, s / 2, s / 2, SPART.gobshade(g.r), 1.5), 0, 0); ctx.restore(); ctx.globalAlpha = 1;
}
function sprinkleDrawPig(st) {
  const q = st.pin; if (!q) return; const a = q.a, k = q.hurt, dx = q.x - q.hx, dy = q.y - 100, l = Math.hypot(dx, dy); // its rope runs over a hook on the girder
  if (l > 34) { ctx.save(); ctx.translate(q.hx, 100); ctx.rotate(-Math.atan2(dx, dy)); ctx.beginPath(); ctx.rect(-8, 0, 16, l - 29); ctx.clip(); blitSprite(spaSp('rope', 12, 260, 6, 0, c => { Quill.line(c, [0, -4, 0, 262], 4.6, SPA_INK, { a: 0, b: 0, wob: 0.1 }); Quill.line(c, [0, -4, 0, 262], 3, '#c9a878', { a: 0, b: 0, wob: 0.1 }); const L = []; for (let y = 0; y < 260; y += 5) L.push([-1.5, y + 2.6, 1.5, y]); Quill.lines(c, L, 0.8, '#6a4a34', { wob: 0 }); }), 0, 0); ctx.restore(); } blitSprite(spaSp('hook', 20, 20, 10, 10, c => { CQ.metal(c, CQ.round(0, 0, 6), CQ.BRASS, { seed: 3 }); Quill.fill(c, CQ.round(0, 0.6, 2.4), '#2a2028'); }, 2), q.hx, 101);
  ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(-a * 1.3 + Math.sin(G.clock * 60) * 0.12 * k); ctx.scale(1 + k * 0.16, 1 - k * 0.14); blitSprite(spaSp('pig' + q.hp, 124, 96, 58, 48, SPART.pig(q.hp), 1.5), 0, 0); ctx.restore();
}
// the two giant jars: they stand in their cradles all round, tremble, tip over for the gumball flood, and come back up
function sprinkleDrawJars(st) {
  const f = st.flood, K = sprinkleLook(st), T0 = f ? f.t : 0, tip = clamp((T0 - 0.55) / 0.55, 0, 1), back = clamp((T0 - 8) / 1.2, 0, 1), e = (1 - (1 - tip) * (1 - tip)) * (1 - back * back * (3 - 2 * back)), jig = f && T0 < 7.6 ? Math.sin(T0 * 40) * (T0 < 0.55 ? 0.05 : 0.025) : 0;
  for (const s of [1, -1]) { ctx.save(); ctx.translate(s > 0 ? 0 : W, 158); ctx.scale(s, 1); blitSprite(spaSp('cradle' + K.iron, 80, 80, 6, 16, SPART.cradle(K)), 2, 0); ctx.translate(54, 0); ctx.rotate(e * 1.86 + jig); blitSprite(spaSp('jar', 104, 142, 52, 70, SPART.jar), 0, 0); ctx.restore(); }
}
// a soft shadow on the surface right below something falling (so you can see where it lands)
function sprinkleShadow(st, x, y, r, a) {
  const i = sprinkleSurfBelow(st, x, y + r); if (i < 0) return; const q = st.surf[i], d = q.y - y, k = clamp(1 - d / 360, 0.25, 1);
  ctx.fillStyle = 'rgba(38,18,38,' + (a * k * 1.3) + ')'; ctx.beginPath(); ctx.ellipse(x, q.y + 1, r * (0.5 + 0.6 * k), 3 + 2 * k, 0, 0, SPRINKLE_TAU); ctx.fill();
}
function sprinkleDrawWorld() {
  const st = G.mst; if (!st.surf || !st.shaker) return; const P = SPRINKLE, K = sprinkleLook(st), rain = st.twist === 'gumdrop';
  for (const s of [1, -1]) blitSprite(spaSp('col' + st.twist + s, 130, 440, 65, 20, SPART.column(K, s)), s > 0 ? 3 : W - 3, 74); sprinkleDrawJars(st);
  for (const q of st.surf) if (q.kind === 'tier') sprinkleDrawSurf(st, q); // (tier 0 first: the higher tiers stand on it)
  blitSprite(spaSp('girder' + st.twist, W, 34, 0, 8, SPART.girder(K)), 0, 80); // (its middle runs at y = 92)
  // falling candy drops past the tables (drawn behind them), and behind the players into their baskets
  for (const c of st.candy) if (!c.rest) sprinkleDrawCandy(c, c.x, c.y, 1);
  sprinkleDrawPig(st); sprinkleDrawFloor(st); for (const q of st.surf) if (q.kind !== 'tier') sprinkleDrawSurf(st, q); for (const [x, y, col] of K.lamps) Lumen.lamp(x, y, 170, col, 0.4);
  for (const c of st.candy) if (!c.rest && c.vy > -100) sprinkleShadow(st, c.x, c.y, c.r, c.kind === 'gold' ? 0.4 : 0.24); for (const g of st.gobs) if (g.popT < 0) sprinkleShadow(st, g.x, g.y, g.r, 0.34);
  // spilled candy resting on the floor and the tables (blinks before it melts away)
  for (const c of st.candy) { if (!c.rest || c.life < 1.5 && Math.floor(c.life * 8) % 2 === 0) continue; ctx.strokeStyle = `rgba(255,240,206,${0.4 + 0.25 * Math.sin(G.clock * 6 + c.id)})`; ctx.lineWidth = 2; circle(c.x, c.y, c.r + 5); ctx.stroke(); sprinkleDrawCandy(c, c.x, c.y + Math.sin(G.clock * 4 + c.id) * 1.2, 1); }
  // where a gobstopper is about to come down
  for (const w of st.warn) {
    const k = 1 - w.t / P.gobWarn, i = sprinkleSurfBelow(st, w.x, P.ceilY + 20), y1 = i >= 0 ? st.surf[i].y : P.floorY; ctx.strokeStyle = 'rgba(232,120,96,' + (0.35 + 0.45 * k) + ')'; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(w.x, P.ceilY + 12); ctx.lineTo(w.x, y1); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.ellipse(w.x, y1, w.mega ? 40 : 26, 6, 0, 0, 6.3); ctx.stroke(); spaPut(spaSp('warn', 40, 40, 20, 20, SPART.warn, 2), w.x, P.ceilY + 6, (w.mega ? 1.35 : 1) * (1 + 0.12 * Math.sin(G.clock * 18)));
  }
  if (rain) sprinkleDrawCloud(); else sprinkleDrawShaker(st);
}
// every round's place, for the painters in the background: its scene, its floor, tables and ironwork
function sprinklePictures() {
  const st = G.mst; if (!st.pl) return; CQ.ahead(Object.values(SPRINKLE_LOOKS).map(k => k.scene));
  try { for (const twist in SPRINKLE_LOOKS) { G.mst = Object.assign({}, st, { twist, surf: sprinkleLayout(twist) }); sprinkleDrawWorld(); } } finally { G.mst = st; }
}
function sprinkleDrawBasket(st, k) {
  const p = G.players[k], s = st.pl[k]; if (!p.alive) return; const top = p.y + p.h - p.h * p.sy, w = s.bw * (0.9 + 0.1 * p.sx), gold = s.gold > 0 ? 1 : 0;
  ctx.save(); ctx.translate(p.x + p.w / 2, top); ctx.rotate(s.tilt + (p.stun > 0 ? Math.sin(G.clock * 20) * 0.15 : clamp(p.vx * -0.0004, -0.1, 0.1)));
  // the heap peeking over the rim: it grows as the round goes on
  const n = s.basket.length, show = Math.min(n, 13); for (let i = 0; i < show; i++) { const kind = s.basket[n - show + i], row = i < 5 ? 0 : i < 9 ? 1 : i < 12 ? 2 : 3, cnt = [5, 4, 3, 1][row], j = i - [0, 5, 9, 12][row]; sprinkleDrawCandy({ kind, r: SPRINKLE_KINDS[kind].r, rot: i * 1.7, col: i + k, t: G.clock }, (j - (cnt - 1) / 2) * w * 0.2, -15 - row * 7, kind === 'sprinkle' ? 1 : 0.6); }
  ctx.scale(w / s.bw, 1); blitSprite(spaSp('basket' + k + s.bw + gold, s.bw + 24, 30, s.bw / 2 + 12, 22, SPART.basket(k, s.bw, gold), 2), 0, 0);
  if (gold) { sprinkleStar(-w / 2 + 2, -18, 3.4 + Math.sin(G.clock * 6), '#fff6da', G.clock); sprinkleStar(w / 2 - 1, -9, 2.6, '#fbe9b0', -G.clock); } if (s.magnet) { ctx.strokeStyle = 'rgba(240,206,120,' + (0.35 + 0.25 * Math.sin(G.clock * 6)) + ')'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(0, -16, SPRINKLE.magnetX * 0.6, Math.PI + 0.2, -0.2); ctx.stroke(); ctx.setLineDash([]); } ctx.restore();
}
