/* Pip & Bo - 19-4 Quick-Draw Showdown: the seven places it is fought in, and how the duel is drawn (Dec 2026). The painters are
   in quick-draw-art.js, the rules in quick-draw-showdown.js.

   QDP.<place> = { key, light(st)  for Lumen.look,  far: [set, look, camera offset, up]  the land behind (WestVista),
     back(st, t, V)  what is behind the street (before Lumen.mark),  mid(st, t, V)  the ground and what stands on it,
     fore(st, t, V)  in front of the duelists,  caller: [x, y]  who shouts,  bell: [x, y],
     noise: { caw: [x, y], ... }  where each trick sound comes from,  dark: 0..1 }
   All in the level's coordinates: the ground is QD.GY, the middle QD.CX. */
'use strict';

const qdS = (key, w, h, ox, oy, paint, k = 1.4) => artSprite('qd' + key, w, h, ox, oy, paint, k);
const qdAt = (key, w, h, ox, oy, paint, x, y, k) => blitSprite(qdS(key, w, h, ox, oy, paint, k), x, y);
const QD_FONT = '"Lilita One", "Arial Rounded MT Bold", sans-serif';

// the light over the land in the places that have their own: a sun that is nearly down behind the corral, a moon over the train
Object.assign(WestVista.LOOK, {
  qdNoon: Object.assign({}, WestVista.LOOK.noon, { sun: [706, 176, 27, '#f6d58a'] }),
  qdGold: Object.assign({}, WestVista.LOOK.gold, { sun: [250, 268, 40, '#f5c264'] }),
  qdLow: Object.assign({}, WestVista.LOOK.gold, { sky: [[0, '#3f4a72'], [0.26, '#84667f'], [0.48, '#c97a66'], [0.66, '#eaa058'], [0.84, '#f2c474'], [1, '#d99058']], sun: [480, 372, 58, '#ffcf78'], cloud: { lite: '#ffd29a', mid: '#cf8a78', dark: '#6b5070' }, wash: '#dba98c', haze: '#e29a68', fog: 0.38 }),
  qdMoon: Object.assign({}, WestVista.LOOK.night, { moon: [716, 104, 32, '#e9e2cc'] }),
  qdMidnight: Object.assign({}, WestVista.LOOK.night, { moon: [250, 176, 34, '#e9e2cc'] }),
});
// the street's colours: far edge, sunlit, middle, near the eye, the pen, what catches the light
const QD_PAL = {
  noon: { far: '#c79a68', lit: '#e2ba88', mid: '#cfa272', dark: '#a87850', ink: '#4a2c20', hi: '#f2d8a8' }, gold: { far: '#b98754', lit: '#deb076', mid: '#c4915f', dark: '#966440', ink: '#42261e', hi: '#f4d198' },
  dusk: { far: '#9a6a54', lit: '#c08a68', mid: '#a8755a', dark: '#70483e', ink: '#33201f', hi: '#dea882' }, night: { far: '#726269', lit: '#96837e', mid: '#7f6c6c', dark: '#4e424a', ink: '#221a22', hi: '#b8a8a0' },
};

// what the crowd does: ducks while it is tense, cheers when a hat flies
const qdCrowd = st => (st.ph === 'wait' || st.ph === 'draw' ? 0 : st.ph === 'shot' ? 0.4 : ['hit', 'foul', 'over', 'fin'].includes(st.ph) ? 1 : 0.55);
const qdSince = (st, k, secs) => (st.vis[k] !== undefined && st.t - st.vis[k] < secs ? 1 - (st.t - st.vis[k]) / secs : 0);
const QDT = {
  one(t, x, y, s, o) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); West.folk(ctx, t, o); ctx.restore(); },
  // people behind something (a barrel, a fence): they come up out of their hiding place
  folk(st, t, list, s = 1.35) { const q = qdCrowd(st); for (const [x, y, k] of list) { const n = 'f' + k + x, h = st.vis[n] = approach(st.vis[n] === undefined ? 0.6 : st.vis[n], q, 0.05); this.one(t + k, x, y + 9 * (1 - Math.min(1, h * 2)), s, { k, up: h > 0.9 ? 1 : 0, look: clamp((QD.CX - x) / 200, -1, 1) }); } },
  // people who stand there and watch
  crowd(st, t, list, s = 1.35) { const q = qdCrowd(st); for (const [x, y, k] of list) this.one(t + k, x, y - (q > 0.9 ? Math.abs(Math.sin(t * 7 + k)) * 5 : 0), s, { k, up: q > 0.9 ? 1 : 0, look: clamp((QD.CX - x) / 200, -1, 1) }); },
  fronts(list) { for (const [x, y, w, h, k, name] of list) qdAt('Fr' + name + w, w + 50, h + 56, w / 2 + 25, h + 42, c => West.front(c, w, h, k, name), x, y); },
  lamp(x, y, r = 170, k = 0.9) { blitSprite(artSprite('weLan', 28, 42, 14, 4, q => West.lantern(q), 1.4), x, y); Lumen.lamp(x, y + 21, r, '#ffc870', k); },
  // the Mayor of the Gulch: top hat, sash. arm = how high he waves
  mayor(st, t, x, y, s = 1.15) {
    const arm = st.banner < 1.2 ? 1 : qdSince(st, 'word', 1) > 0 ? 0.6 : 0.15, b = Math.sin(t * 2.6 + 3.4); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); West.folk(ctx, t, { k: 2, up: arm, look: 0 });
    blitSprite(qdS('Sash', 30, 30, 15, 25, c => QDA.sash(c), 1.8), 0, 0); ctx.translate(0, -21 - b * 0.35); ctx.rotate(b * 0.03); blitSprite(qdS('TopHat', 32, 32, 16, 37, c => QDA.topHat(c), 1.8), 0, 0); ctx.restore();
  },
  bell(st, x, y, s = 1, key = 'bell') { const b = qdSince(st, key, 1.6); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin((1 - b) * 40) * 0.5 * b); ctx.scale(s, s); blitSprite(qdS('Bell', 56, 60, 28, 7, c => QDA.bell(c)), 0, 0); ctx.restore(); },
  crow(st, x, y, s = 1) { const k = qdSince(st, 'caw', 0.7) > 0 ? 1 : 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(qdS('Crow' + k, 66, 44, 32, 38, c => QDA.crow(c, k), 1.5), 0, 0); ctx.restore(); },
  owl(st, t, x, y, s = 1) { const k = qdSince(st, 'hoot', 0.8) > 0 || Math.sin(t * 0.8) > 0.975 ? 1 : 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); blitSprite(qdS('Owl' + k, 34, 42, 17, 38, c => QDA.owl(c, k), 1.6), 0, 0); ctx.restore(); },
  street(key, y, P) { for (let i = 0; i < 3; i++) qdAt('Str' + key + i, 542, 332, 1, 1, c => QDA.street(c, i, P), i * 540, y, 1.3); },
  walk(y) { for (let i = 0; i < 3; i++) qdAt('Walk', 542, 28, 1, 2, c => QDA.walk(c), i * 540, y); },
  barrels(list) { for (const [x, y] of list) qdAt('Barrel', 64, 76, 32, 68, c => QB.barrel(c, 0, 0, 58, {}), x, y); },
  crate(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); qdAt('Crate', 70, 66, 35, 56, c => QB.crate(c, 0, 0, 50, {}), 0, 0); ctx.restore(); },
  horse(x, y, k, f = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(f * 1.2, 1.2); qdAt('Horse' + k, 156, 122, 74, 108, c => QDA.horse(c, k), 0, 0, 1.6); ctx.restore(); },
  hitch(x, y) { ctx.save(); ctx.translate(x, y); ctx.scale(1.2, 1.2); qdAt('Hitch', 132, 66, 66, 54, c => QDA.hitch(c), 0, 0, 1.6); ctx.restore(); },
};

const QDP = {
  /* ----- Main Street, noon ----- */
  main: {
    key: 'main', dark: 0, caller: [QD.CX, QD.GY - 268], bell: [QD.CX + 234, QD.GY - 262], noise: { caw: [530, 356], clonk: [566, 468], doors: [810, 520] }, pal: QD_PAL.noon, shadow: [0.12, 0.2], far: ['west', 'qdNoon', 0, 90],
    light: () => Object.assign({}, WEST_LIGHT.noon, { soft: 0.12 }),
    back(st, t) {
      const y = QD.GY - 52, CX = QD.CX; QDT.fronts([[196, y, 262, 250, 0, 'GENERAL STORE'], [452, y, 182, 208, 3, 'BARBER'], [1184, y, 204, 226, 2, 'BANK'], [1430, y, 250, 240, 4, 'HATS & BOOTS']]); qdAt('Saloon', 470, 416, 235, 404, c => QDA.saloon(c), CX, y);
      const q = qdSince(st, 'doors', 1.2), sw = Math.sin((1.2 - q * 1.2) * 13) * q; for (const s of [-1, 1]) { ctx.save(); ctx.translate(CX + s * 45, y); ctx.scale(-s * (1 - Math.abs(sw) * 0.6), 1); blitSprite(qdS('Leaf', 54, 88, 6, 86, c => QDA.leaf(c)), 0, 0); ctx.restore(); }
      QDT.mayor(st, t, CX + 17, y - 183, 1.2); qdAt('Rail', 430, 54, 215, 46, c => QDA.rail(c), CX, y - 170);
      // the bell hangs from the saloon's corner, the sign of the mug from the other
      ctx.save(); ctx.translate(CX + 206, y - 226); ctx.scale(-1, 1); qdAt('Arm', 58, 40, 49, 12, c => QDA.bracket(c), 0, 0); ctx.restore(); QDT.bell(st, CX + 206 + 27, y - 219, 0.95); qdAt('Arm', 58, 40, 49, 12, c => QDA.bracket(c), CX - 210, y - 126);
      const cl = qdSince(st, 'clonk', 1.2); ctx.save(); ctx.translate(CX - 239, y - 122); ctx.rotate(Math.sin((1 - cl) * 30) * 0.7 * cl); qdAt('MugSign', 54, 54, 24, 5, c => QDA.mugSign(c), 0, 0, 1.6); ctx.restore(); QDT.crow(st, 530, y - 213, 0.95); QDT.walk(y - 1);
    },
    mid(st, t) {
      QDT.street('noon', QD.GY - 34, this.pal); QDT.horse(318, 604, 0); QDT.hitch(352, 607); QDT.crowd(st, t, [[250, 598, 1], [430, 596, 5], [1284, 598, 0], [1354, 596, 4]]); QDT.folk(st, t, [[548, 598, 6], [604, 598, 3], [1018, 598, 3], [1076, 598, 5]]); QDT.barrels([[556, 604], [1022, 604], [1078, 606]]); QDT.crate(606, 606); qdAt('Trough', 140, 56, 70, 42, c => QDA.trough(c), 462, 606); QDT.horse(1220, 604, 1, -1); QDT.hitch(1186, 607);
    },
    fore(st, t, V) { qdNear(V, [[-520, 'cactus', 210], [560, 'cactus', 170], [-700, 'wheel', 0]]); },
  },
  /* ----- the railway station, late sun ----- */
  station: {
    key: 'station', dark: 0, caller: [636, QD.GY - 170], bell: [706, QD.GY - 200], noise: { caw: [932, 330], toot: [1330, 380], steam: [1180, 470] }, pal: QD_PAL.gold, shadow: [-1.3, 0.62], far: ['west', 'qdGold', 900, 90],
    light: () => Object.assign({}, WEST_LIGHT.gold, { sun: [250, 178], soft: 0.14 }),
    back(st, t) {
      const y = QD.GY - 52; West.rails(() => y + 4, 800, 1640); for (const [x, k] of [[1530, 1], [110, 2]]) qdAt('wePole' + k, 80, 226, 40, 214, c => West.pole(c), x, y + 4); West.wires(110 - 700, y + 10, 110, y + 4, t); West.wires(110, y + 4, 330, y + 14, t); West.wires(1530, y + 4, 2150, y + 4, t); qdAt('Station', 560, 280, 280, 264, c => HCart.station(c, 'TUMBLE CREEK'), 520, y + 6); QDT.lamp(520 - 183, y - 121, 150, 0.6); qdAt('Buffer', 60, 60, 32, 50, c => QDA.buffer(c), 796, y + 4); qdAt('Tank', 200, 240, 80, 228, c => West.tank(c), 924, y + 6); QDT.crow(st, 926, y - 214, 0.95);
      const s = qdSince(st, 'steam', 1), w = qdSince(st, 'toot', 0.8); West.engine(1452 + Math.sin(t * 30) * 0.4 * (s + w), y + 2, 0, 0, t); if (Math.random() < 0.05 + s * 0.8) FX.smoke(1160 + _fxR(-20, 60), y - 20, 1, 'rgba(244,236,222,0.7)', 14 + 10 * s); if (Math.random() < 0.05 + w) FX.smoke(1386, y - 206, 1, 'rgba(226,216,204,0.7)', 18);
      QDT.mayor(st, t, 636, y - 14, 1.35); QDT.bell(st, 706, y - 128, 0.8);
    },
    mid(st, t) { QDT.street('gold', QD.GY - 38, this.pal); QDT.crowd(st, t, [[404, 596, 3], [868, 596, 1], [1010, 596, 4]]); QDT.folk(st, t, [[336, 598, 0], [820, 598, 6], [1058, 598, 5]]); QDT.crate(340, 604); QDT.barrels([[832, 604], [1052, 604]]); for (const [x, y] of [[1096, 604], [1122, 606], [1109, 588]]) { ctx.save(); ctx.translate(x, y - 16); ctx.rotate(x * 0.01 % 0.3); blitSprite(artSprite('weSack', 44, 44, 22, 22, c => West.sack(c), 1.4), 0, 0); ctx.restore(); } },
    fore(st, t, V) { qdNear(V, [[-560, 'wheel', 0], [600, 'cactus', 190]]); },
  },
  /* ----- inside the saloon ----- */
  saloon: {
    key: 'saloon', dark: 0.5, caller: [QD.CX, QD.GY - 190], bell: [QD.CX, 200], pal: null, shadow: [0, 0.14], far: null,
    light: () => ({ day: 0.82, dayCol: '#ffe2c0', sun: [480, -60], sunCol: '#ffcf90', rays: 0, mist: 0, haze: 0, shadowTint: '#2a1416', vignette: 0.42, soft: 0.1, caustics: 0, bloom: 0.3 }),
    back(st, t) {
      const y0 = QD.GY - 40; for (let i = 0; i < 3; i++) qdAt('Room' + i, 542, 904, 1, 2, c => QDA.room(c, i, y0), i * 540, 0, 1.2); for (const x of [250, 1370]) Lumen.lamp(x, y0 - 200, 190, '#f0a068', 0.5);
      // the barkeep tosses; somebody plays the piano
      const q = qdSince(st, 'toss', 0.4), X = st.vis.tossX || QD.CX, bx = st.vis.bx = approach(st.vis.bx === undefined ? QD.CX : st.vis.bx, X, 6); QDT.one(t, bx, QD.GY - 74 - q * 8, 2, { k: 6, up: q > 0 ? 1 : 0.1, look: 0 }); QDT.one(t * 2.4, 440, QD.GY - 60, 1.7, { k: 3, up: 0.12 + 0.1 * Math.sin(t * 13), look: 0.5 }); qdAt('Piano', 176, 128, 88, 116, c => QDA.piano(c), 440, QD.GY - 24);
    },
    mid(st, t) {
      QDT.crowd(st, t, [[1190, 606, 1], [1272, 606, 5], [250, 612, 0], [1350, 612, 4]], 1.5); for (const [x, y] of [[1232, 622], [292, 628]]) qdAt('Table', 120, 86, 60, 72, c => QDA.table(c), x, y); for (const [x, y] of [[1316, 630], [224, 632]]) qdAt('Stool', 44, 44, 22, 36, c => QDA.stool(c), x, y); qdAt('Bar', 500, 92, 250, 76, c => QDA.bar(c), QD.CX, QD.GY - 22);
      // two lamps on the beam, and the brass hoop everything flies through
      const [rx, ry] = QD.ring, sw = Math.sin(t * 1.1) * 0.01, any = st.items.some(q => q.in && !q.gone), hang = (x, h) => qdAt('Chain' + h, 12, h + 4, 6, 0, c => QDA.chain(c, h), x, 186); for (const s of [-1, 1]) { hang(rx + s * 230, 78); QDT.lamp(rx + s * 230, 262, 330, 1); } Lumen.lamp(rx, ry - 30, 260, '#ffd9a0', 0.7);
      ctx.save(); ctx.translate(rx, 176); ctx.rotate(sw); ctx.translate(-rx, -176); for (const s of [-1, 1]) hang(rx + s * 27, ry - 186 - 38); if (any) Quill.bare(() => { ctx.fillStyle = 'rgba(255,224,130,0.32)'; circle(rx, ry, 42); ctx.fill(); }); qdAt('Hoop', 112, 112, 56, 56, c => QDA.hoop(c), rx, ry, 1.6); if (any) Quill.bare(() => { ctx.strokeStyle = 'rgba(255,240,176,0.85)'; ctx.lineWidth = 6; circle(rx, ry, 45); ctx.stroke(); }); ctx.restore();
      for (const q of st.items) { if (q.gone) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.kind === 'pie' ? Math.sin(q.t * 6) * 0.3 : q.t * q.w); if (q.kind === 'pie') qdAt('Pie', 64, 44, 32, 24, c => QDA.pie(c), 0, 0, 1.8); else if (q.kind === 'mug') qdAt('Mug', 54, 56, 23, 32, c => QDA.mug(c), 0, 0, 1.8); else { const col = q.kind === 'gold' ? '#e8b83c' : ['#5f9a68', '#c07038', '#5a8cae', '#a8564c'][q.col]; ctx.scale(1.2, 1.2); qdAt('Bot' + col, 28, 58, 14, 32, c => QDA.bottle(c, col), 0, 0, 1.8); if (q.kind === 'gold') Lumen.lamp(q.x, q.y, 110, '#ffd447', 0.8); } ctx.restore(); }
      Quill.bare(() => { for (const P of st.pl) { ctx.setLineDash([5, 9]); ctx.lineDashOffset = -t * 26; ctx.strokeStyle = rgbaOf(PCOL[P.k], 0.5); ctx.lineWidth = 2.4; const m = MODES.quickdraw.muzzle(P); ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(rx - P.face * 46, ry + 14); ctx.stroke(); ctx.setLineDash([]); } });
    },
    fore() {},
  },
  /* ----- the corral, sundown ----- */
  corral: {
    key: 'corral', dark: 0.1, caller: [QD.CX, 420], bell: [QD.CX, 300], pal: QD_PAL.dusk, shadow: [0.0, 0.7], far: ['west', 'qdLow', 2100, 90],
    light: () => Object.assign({}, WEST_LIGHT.gold, { day: 0.96, dayCol: '#ffdcc0', sun: [480, 282], sunCol: '#ffab64', rays: 0.34, soft: 0.2, shadowTint: '#2f1a30', vignette: 0.34 }),
    back(st, t) {
      const y = QD.GY - 40; for (let i = 0; i < 3; i++) qdAt('Strdusk' + i, 542, 332, 1, 1, c => QDA.street(c, i, this.pal), i * 540, y - 22, 1.3); qdAt('Barn', 320, 326, 160, 312, c => QDA.barn(c), 1270, y - 4); qdAt('Pump', 110, 206, 50, 196, c => West.pump(c), 372, y - 4); West.fan(372, y - 200, t); for (const [x, k, s] of [[590, 0, 1], [694, 1, -1], [1010, 2, -1]]) { ctx.save(); ctx.translate(x + Math.sin(t * 0.3 + x) * 8, y - 6); ctx.scale(s * 0.95, 0.95); blitSprite(artSprite('hcCow' + k, 150, 104, 64, 92, c => West.cow(c, k), 1.3), 0, 0); ctx.restore(); }
      const cheer = Math.max(qdSince(st, 'cheer', 1), qdCrowd(st) > 0.9 ? 1 : 0); for (const [x, k] of [[470, 1], [524, 6], [574, 3], [760, 2], [856, 5], [1040, 4], [1092, 0], [1146, 3]]) QDT.one(t + k, x, y - 2 - Math.abs(Math.sin(t * 7 + k)) * 9 * cheer, 1.7, { k, up: cheer > 0 ? 1 : 0, look: clamp((QD.CX - x) / 200, -1, 1) });
    },
    mid(st, t) {
      const y = QD.GY - 34; for (let i = 0; i < 6; i++) qdAt('Fence', 290, 90, 10, 74, c => QDA.fence(c), i * 270, y + 2); QDT.street('dusk', y + 4, this.pal);
      for (const [x, yy] of [[300, 616], [386, 624], [342, 572], [1290, 616], [1376, 626]]) qdAt('Bale', 104, 68, 52, 56, c => QDA.bale(c), x, yy, 1.5);
      const sh = Math.sin(t * 60) * 3 * st.mid.shake; if (st.mid.lo > 0) { QDT.barrels([[QD.CX + sh, QD.GY + 2]]); if (st.mid.lo === 1) qdAt('Crack', 30, 60, 15, 54, c => { const r = Quill.raw(c); Quill.lines(r, [[-10, -46, -1, -30, -7, -20, 6, -6], [-1, -30, 9, -36], [-7, -20, -13, -14]], 2.4, '#241614', { b: 0.6 }); Quill.lines(r, [[-8, -45, 1, -30, -5, -20, 7, -7]], 0.9, 'rgba(255,220,170,0.7)', {}); }, QD.CX + sh, QD.GY + 2, 1.8); } if (st.mid.hi > 0) QDT.crate(QD.CX + sh, QD.GY - (st.mid.lo > 0 ? 55 : 0), 0.86);
      for (const w of st.weeds) { ctx.save(); ctx.translate(w.x, QD.GY - 24 - Math.abs(Math.sin(w.x * 0.03)) * 9); ctx.rotate(w.x / 22); blitSprite(artSprite('thWeed', 64, 64, 32, 32, a => THA.weed(a), 1.4), 0, 0); ctx.restore(); }
    },
    fore(st, t, V) { qdNear(V, [[-560, 'post', 0], [590, 'post', 0]]); },
  },
  /* ----- Bandit Alley, dusk ----- */
  alley: {
    key: 'alley', dark: 0.55, caller: [QD.CX, 300], bell: [QD.CX, 200], pal: QD_PAL.dusk, shadow: [0, 0.2], far: ['west', 'dusk', 400, 60],
    light: () => Object.assign({}, WEST_LIGHT.dusk, { day: 0.92, dayCol: '#f0d4cc', soft: 0.06, rays: 0.1, vignette: 0.34 }),
    back(st, t) {
      const G0 = QD.GY, y = G0 - 34; QDT.fronts([[190, y, 268, 250, 5, 'STABLES'], [1430, y, 268, 256, 0, 'TAILOR']]); this.cuts(st, t, 'roof'); qdAt('Alley', 900, 400, 450, 380, c => QDA.alley(c), QD.CX, G0, 1.3);
      for (const [x, yy, k] of QD_SLOTS) if (k === 'win' || k === 'door') { const c = st.cuts.find(q => !q.gone && MODES.quickdraw.slotAt(q.slot)[0] === QD.CX + x && MODES.quickdraw.slotAt(q.slot)[1] === G0 + yy); if (c) Lumen.lamp(QD.CX + x, G0 + yy - 50, 130, '#fff0d0', 0.8); } this.cuts(st, t, 'win'); this.cuts(st, t, 'door');
      for (const x of [-94, 94]) { ctx.save(); ctx.translate(QD.CX + x, G0 - 160); ctx.scale(x < 0 ? 1 : -1, 1); qdAt('Arm', 58, 40, 49, 12, c => QDA.bracket(c), 0, 0); ctx.restore(); QDT.lamp(QD.CX + x + (x < 0 ? -28 : 28), G0 - 157, 230, 0.9); } for (const x of [-300, 300]) Lumen.lamp(QD.CX + x, G0 - 120, 190, '#ffc890', 0.3); QDT.walk(y);
    },
    // the cardboard comes up from its sill, wobbles, and spins away when hit
    cuts(st, t, kind) {
      for (const c of st.cuts) {
        const s = QD_SLOTS[c.slot]; if (s[2] !== kind) continue; const [x, y] = MODES.quickdraw.slotAt(c.slot), up = c.gone && c.away ? 1 - c.gone / 0.2 : Math.min(1, c.t / 0.13), hit = c.gone && !c.away ? c.gone / 0.7 : 0, k = c.t < 0.3 ? 1 + 0.1 * Math.sin(c.t * 40) * (1 - c.t / 0.3) : 1;
        ctx.save(); if (!hit) { ctx.beginPath(); if (kind === 'barrel') { ctx.rect(x - 60, y - 170, 120, 156); ctx.ellipse(x, y - 14, 17, 4, 0, 0, 6.3); } else { const h = kind === 'roof' ? 170 : qdOpen(s[1], kind); ctx.rect(x - (kind === 'door' ? 52 : 44), y - h, kind === 'door' ? 104 : 88, h); } ctx.clip(); }
        ctx.translate(x, y + (1 - up) * 100); if (hit) { ctx.translate((c.dir || 1) * hit * 30, -hit * 10); ctx.globalAlpha = Math.min(1, (1 - hit) * 2.4); ctx.scale(Math.cos(hit * 16), 1 - hit * 0.2); } ctx.scale(k, k); ctx.rotate(Math.sin(t * 5 + c.id) * 0.03); if (c.kind === 'gold') Lumen.lamp(x, y - 48, 90, '#ffd070', 0.7); blitSprite(qdS('Cut' + c.kind, 80, 116, 40, 100, q => QDA.cut(q, c.kind), 1.6), 0, 0); ctx.restore();
      }
    },
    mid(st, t) { QDT.street('dusk', QD.GY - 16, this.pal); for (const [x, y, k] of QD_SLOTS) if (k === 'barrel') qdAt('Keg', 64, 76, 32, 68, c => QDA.keg(c), QD.CX + x, QD.GY + y + 44); this.cuts(st, t, 'barrel'); },
    fore(st, t, V) { qdNear(V, [[-640, 'post', 0], [650, 'post', 0]]); },
  },
  /* ----- on top of the Night Express ----- */
  train: {
    key: 'train', dark: 0.7, caller: [QD.CX + 4, QD.GY - 52], bell: [QD.CX, 380], noise: { hoot: [CXN(-100), 560], toot: [1180, 460] }, pal: QD_PAL.night, shadow: [0, 0.12], far: ['gulch', 'qdMoon', 0, 0],
    light: () => Object.assign({}, WEST_LIGHT.night, { day: 0.9, sun: [716, 104], soft: 0.3 }), RY: QD.GY + 193,
    // the land rushes by: trees and poles beside the line, then the line itself
    back(st, t, V) {
      const s = st.scroll * 1.5, y = this.RY + 2, inn = this.inn(st) > 0.6; if (!inn) {
        for (let i = Math.floor((V.x + s) / 340) - 1; i * 340 - s < V.x + V.w + 260; i++) { const h = hash(i, 9), x = i * 340 - s + (h % 170), n = (h >>> 5) % 3; if (h % 5 === 0) qdAt('Boulder', 280, 200, 140, 176, c => QB.rock(Quill.raw(c), 0, 0, 210, { mid: '#7d6660' }, 3), x, y); else qdAt('Pine' + n, 230, 440, 115, 420, c => QB.tree(Quill.raw(c), 0, 0, 400 - n * 46, { leaf: '#3f5e5a', trunk: '#54423e' }, n + 2, 'pine'), x, y, 1); }
        for (let i = Math.floor((V.x + s) / 1054) - 1; i * 1054 - s < V.x + V.w + 1100; i++) { ctx.save(); ctx.translate(i * 1054 - s, y); ctx.scale(1.7, 1.7); qdAt('wePole1', 80, 226, 40, 214, c => West.pole(c), 0, 0, 1.6); West.wires(0, 0, 620, 0, t); ctx.restore(); }
      }
      const r = st.scroll * 2, off = r % 1620; for (let i = 0; i < 6; i++) { const x = i * 540 - off; if (x < V.x + V.w + 4 && x > V.x - 545) qdAt('Strnight' + i % 3, 542, 332, 1, 1, c => QDA.street(c, i % 3, this.pal), x, y - 6, 1.3); } if (V.y + V.h > y - 20) { ctx.save(); ctx.translate(-(r % 26000), 0); West.rails(() => y - 2, V.x + r % 26000 - 30, V.x + V.w + r % 26000 + 30); ctx.restore(); }
    },
    inn(st) { if (!st.tunnel) return 0; const T = st.ph === 'wait' ? st.T : 99; return st.ph === 'wait' || st.ph === 'draw' || st.ph === 'shot' || st.ph === 'clash' || st.ph === 'hit' || st.ph === 'foul' ? T - st.tunnel : 0; },
    mid(st, t, V) {
      // a tunnel: its mouth sweeps in from the right, then rock and passing lamps
      const q = this.inn(st); if (q > 0 || st.vis.tun > 0) {
        const u = st.vis.tun = q > 0 ? Math.min(1, q / 0.5) : Math.max(0, (st.vis.tun || 0) - 0.03), out = q <= 0, x0 = out ? V.x - 60 : V.x + V.w - (V.w + 120) * u, x1 = out ? V.x + (V.w + 120) * u : V.x + V.w + 60, s = st.scroll * 2.2, edge = (x, k) => { const L = []; for (let i = 0; i <= 18; i++) L.push(x + Quill.n1(k, i * 1.3) * 20 + Quill.n1(k + 5, i * 3.1) * 7, V.y - 20 + (V.h + 40) * i / 18); return L; }, A = edge(x0, 3), B = edge(x1, 8);
        ctx.save(); ctx.beginPath(); for (let i = 0; i < A.length; i += 2) ctx.lineTo(A[i], A[i + 1]); for (let i = B.length - 2; i >= 0; i -= 2) ctx.lineTo(B[i], B[i + 1]); ctx.closePath(); ctx.clip(); const s2 = s % 960; ctx.save(); ctx.translate(-s2, 0); West.cave(V.x - 900, V.x + V.w + 1900, () => V.y - 40, () => V.y + V.h + 200, { x: V.x + s2, y: V.y, w: V.w, h: V.h }); ctx.restore();
        for (let i = Math.floor((V.x + s) / 520) - 1; i * 520 - s < V.x + V.w + 300; i++) { const x = i * 520 - s; ctx.save(); ctx.translate(x, this.RY); ctx.scale(1.5, 1.5); blitSprite(artSprite('thProp', 260, 340, 130, 326, c => THA.timbers(c), 1.4), 0, 0); ctx.restore(); QDT.lamp(x + 60, this.RY - 430, 320, 1.1); } ctx.restore();
        for (const L of [A, B]) if (L[0] > V.x - 40 && L[0] < V.x + V.w + 40) { Quill.line(ctx, L.map((v, i) => (i & 1 ? v : v + (L === A ? -3 : 3))), 6, 'rgba(236,206,170,0.5)', { a: 0, b: 0 }); Quill.line(ctx, L, 3.4, '#1c1214', { a: 0, b: 0 }); }
      }
      for (const b of st.beams) { const x = MODES.quickdraw.beamX(st, b); if (x > V.x - 160 && x < V.x + V.w + 60) blitSprite(artSprite('thGate', 90, 330, 45, 80, c => THA.portal(c), 1.2), x + 9, QD.GY - QD.beam - 14); }
      // the conductor stands between the cars with his flag
      const sw = k => Math.sin(st.scroll * 0.02 + k * 2) * 1.1, say = qdSince(st, 'word', 1) > 0 || st.banner < 1.2; qdAt('Gap', 60, 104, 30, 2, c => QDA.gap(c), QD.CX, QD.GY + 2); QDT.one(t, QD.CX, QD.GY + 37, 1.5, { k: 2, up: say ? 1 : 0, look: 0 });
      for (let i = -2; i < 2; i++) { const k = (i + 2) % 2, x = QD.CX + (i * 2 + 1) * 296, y = QD.GY + 3 + sw(i); if (x + 300 < V.x || x - 300 > V.x + V.w) continue; qdAt('Under', 560, 36, 280, -152, c => QDA.under(c, 262), x, y); for (const d of [-190, 190]) { for (const e of [-26, 26]) { ctx.save(); ctx.translate(x + d + e, QD.GY + 172); ctx.rotate(st.scroll / 19); blitSprite(artSprite('thWheel', 44, 44, 22, 22, c => THA.wheel(c), 1.36), 0, 0); ctx.restore(); } blitSprite(artSprite('thBogie', 104, 38, 52, 25, c => THA.bogie(c), 1.36), x + d, QD.GY + 172); } qdAt('Car' + k, 580, 196, 290, 32, c => QDA.car(c, k), x, y, 1.3); }
      if (qdSince(st, 'hoot', 1.4) > 0 || st.def.kinds.includes('hoot')) QDT.owl(st, t, CXN(-100), QD.GY - 23 + sw(-1), 0.95);
      if (Math.random() < 0.3) FX.smoke(V.x + V.w + 10, QD.GY - _fxR(150, 260), 1, 'rgba(200,204,226,0.3)', 26); for (const p of G.particles) if (p.kind === 'soft' && p.col === 'rgba(200,204,226,0.3)') p.vx = -620; Lumen.lamp(QD.CX, QD.GY - 90, 420, '#ffe2b8', 0.34);
    },
    fore(st, t, V) {
      for (const b of st.beams) { const x = MODES.quickdraw.beamX(st, b); if (x < V.x - 160) continue; if (x > V.x + V.w + 30) { if (b.warn) { const X = V.x + V.w - 36, on = Math.sin(t * 22) > 0 ? 1 : 0; qdAt('Signal' + on, 44, 44, 22, 22, c => QDA.signal(c, on), X, QD.GY - 66, 1.6); if (on) Lumen.lamp(X, QD.GY - 66, 190, '#ff5a46', 1); } continue; }
        blitSprite(artSprite('thPost', 50, 236, 25, 4, c => THA.gatePost(c), 1.2), x + 4, QD.GY - QD.beam - 22); blitSprite(artSprite('thBeam', 120, 90, 60, 74, c => THA.beamFront(c), 1.4), x, QD.GY - QD.beam - 8); Lumen.lamp(x, QD.GY - QD.beam, 160, '#ffb050', 0.9); }
      if (!reduceMotion) Quill.bare(() => { ctx.strokeStyle = 'rgba(214,220,236,0.16)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const h = hash(i, 3), x = V.x + V.w - ((st.scroll * 2.4 + h % 900) % (V.w + 200)), y = QD.GY - 120 + (h >>> 7) % 210; /* (the wind along the roofs, not across the stars) */ ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70 + h % 60, y); ctx.stroke(); } });
    },
  },
  /* ----- the clock square, midnight ----- */
  square: {
    key: 'square', dark: 0.7, caller: [QD.CX - 60, QD.GY - 104], bell: [QD.CX, 200], clock: [QD.CX, 388], noise: { hoot: [1076, 336], caw: [512, 346] }, pal: QD_PAL.night, shadow: [0, 0.2], far: ['west', 'qdMidnight', 1300, 90],
    light: () => Object.assign({}, WEST_LIGHT.night, { day: 0.86, sun: [250, 86], soft: 0.1 }),
    back(st, t) {
      const y = QD.GY - 52; QDT.fronts([[172, y, 250, 246, 2, 'POST OFFICE'], [420, y, 214, 214, 5, 'BLACKSMITH'], [634, y, 182, 236, 0, 'BOOKS'], [992, y, 186, 224, 4, 'CANDY'], [1206, y, 214, 244, 1, 'MUSIC HALL'], [1456, y, 250, 236, 2, 'TOWN HALL']]); for (const x of [172, 420, 634, 992, 1206, 1456]) { Lumen.lamp(x - 50, y - 130, 110, '#ffb860', 0.55); Lumen.lamp(x + 50, y - 50, 110, '#ffb860', 0.55); }
      const [cx, cy] = this.clock; qdAt('Tower', 210, 560, 105, 546, c => QDA.tower(c), QD.CX, y); const b = qdSince(st, 'bong', 1.2) || qdSince(st, 'bell', 1.4); ctx.save(); ctx.translate(QD.CX, y - 386); ctx.rotate(Math.sin((1 - b) * 26) * 0.5 * b); ctx.scale(1.4, 1.4); qdAt('Bell', 56, 60, 28, 7, c => QDA.bell(c), 0, 0); ctx.restore(); if (b > 0) Lumen.lamp(QD.CX, y - 350, 260 * b, '#ffd98a', 1.2 * b);
      ctx.save(); ctx.translate(cx, cy); qdAt('Face', 144, 144, 72, 72, c => QDA.face(c), 0, 0, 1.7); const near = st.def.k === 'midnight' && st.ph === 'wait' ? -0.06 : 0; for (const [a, l, w] of [[near * 0.4, 27, 6], [near, 43, 4]]) { ctx.save(); ctx.rotate(a); qdAt('Hand' + l, 24, 66, 12, 52, c => QDA.clockHand(c, l, w), 0, 0, 2); ctx.restore(); } qdAt('Pin', 14, 14, 7, 7, c => QB.ball(Quill.raw(c), 0, 0, 5, '#c79a45', 3), 0, 0, 2); ctx.restore(); Lumen.lamp(cx, cy, 240, '#ffe6b0', 0.9);
      if (st.def.k === 'midnight' && st.ph === 'wait' && st.struck > 0 && st.struck < 9) { const k = 1 + 0.7 * qdSince(st, 'bong', 0.3); ctx.save(); ctx.translate(cx, cy + 92); ctx.scale(k, k); qdAt('Count', 58, 58, 29, 29, c => { const r = Quill.raw(c); Quill.form(r, WPen.disc(0, 0, 23), '#4a332b', { w: 2, ang: 1.5 }); r.strokeStyle = '#e0b45c'; r.lineWidth = 2.4; r.beginPath(); r.arc(0, 0, 18.6, 0, 6.3); r.stroke(); }, 0, 0, 2); text(String(st.struck), 0, 1, 26, '#ffe9b0', 'center'); ctx.restore(); }
      QDT.owl(st, t, 1070, y - 229, 0.95); QDT.crow(st, 512, y - 219, 0.95); QDT.walk(y - 1);
    },
    mid(st, t) {
      QDT.street('night', QD.GY - 34, this.pal); QDT.mayor(st, t, QD.CX - 62, QD.GY - 28, 1.4); QDT.crowd(st, t, [[330, 598, 4], [1290, 598, 0], [908, 594, 5], [560, 598, 0]]); QDT.folk(st, t, [[480, 598, 1], [1112, 598, 3]]); QDT.barrels([[484, 604], [1116, 604], [306, 606]]);
      for (const s of [-1, 1]) { const x = QD.CX + s * 164; ctx.save(); ctx.translate(x, QD.GY - 22); ctx.scale(s, 1); qdAt('LampPost', 60, 164, 24, 152, c => QDA.lampPost(c), 0, 0); ctx.restore(); QDT.lamp(x + s * 17, QD.GY - 158, 270, 1); }
    },
    fore(st, t, V) { qdNear(V, [[-560, 'post', 0], [600, 'cactus', 180]]); },
  },
};
function CXN(d) { return QD.CX + d; }

// big dark shapes right in front of the camera, sliding faster than the street
function qdNear(V, list) {
  for (const [d, k, z] of list) { const x = V.x + V.w / 2 + (QD.CX + d * 1.2 - V.x - V.w / 2) * 1.35, y = V.y + V.h + 30; if (x < V.x - 260 || x > V.x + V.w + 260) continue; if (k === 'wheel') qdAt('Near' + k, 250, 250, 125, 125, c => QDA.near(c, k, z), x, y - 30, 1); else qdAt('Near' + k + z, 260, 330, 130, 312, c => QDA.near(c, k, z), x, y, 1); }
}

/* ---------- drawing ---------- */
Object.assign(MODES.quickdraw, {
  // the painters get the next place ready while this one is fought in. (toCome: all seven, for their list)
  toCome(st) {
    if (this._list === G.level) return; this._list = G.level; const was = [st.def, st.P, st.vis, st.t], V = Cam.view(); st.t = 1;
    for (const r of QD_ROUNDS) { st.def = r; st.P = QDP[r.place]; st.vis = { tun: 0.5 }; for (const k of ['back', 'mid', 'fore']) try { st.P[k](st, 1, V); } catch (e) { console.warn('painter: ' + r.place + ' ' + k + ': ' + e.message); } if (st.P.far) WestVista.soon([st.P.far.slice(0, 2)]); }
    [st.def, st.P, st.vis, st.t] = was;
  },
  back() { const st = G.mst; if (!st.P) return; if (WestVista.listing()) this.toCome(st); const n = QD_ROUNDS.indexOf(st.def), list = [st.P.far, n >= 0 && n + 1 < QD_ROUNDS.length && QDP[QD_ROUNDS[n + 1].place].far].filter(Boolean); WestVista.soon(list.map(f => [f[0], f[1]])); },
  backdrop() {
    const st = G.mst; if (!st.P) return true; const f = st.P.far, up = clamp((500 - Cam.cy) * 0.6, -40, 260); if (!f) { ctx.fillStyle = '#2a1512'; ctx.fillRect(-20, -20, W + 40, H + 40); return true; }
    ctx.save(); ctx.translate(0, -f[3]); WestVista.draw([f[0], f[1]], null, 0, st.P.key === 'train' ? st.scroll * 1.2 : Cam.cx * 0.6 + f[2], st.P.key === 'train' ? up * 0.5 : up); ctx.restore(); return true;
  },
  hero(st, k, t, o = {}) {
    const P = st.pl[k], f = P.face, s = o.s || QD.S, y = o.y === undefined ? QD.GY - P.y : o.y, x = o.x === undefined ? P.x + (P.stun > 0.4 && st.ph === 'hit' ? (P.kickBack || 0) * qdEase(st.T * 4) * 14 : 0) : o.x, near = f > 0 ? 1 : 0, g = qdEase(P.gun), itch = st.ph === 'wait' && !P.out ? Math.sin(t * 23 + k) * (0.5 + 0.7 * Math.max(0, Math.sin(t * 2.3 + k * 2))) : 0, two = st.def.kind !== 'duel', rest = [f * 13.6, -8 + itch], up = [f * (17 - P.kick * 5), -17.5 + P.duck * 5 - P.aim * 5 + P.kick * 1.5], h = [0, 0]; h[near] = [rest[0] + (up[0] - rest[0]) * g, rest[1] + (up[1] - rest[1]) * g]; h[1 - near] = two && P.gun > 0.5 ? [f * 9, -13 + P.duck * 4 - P.aim * 3] : [-f * 13, -7.6 + Math.sin(t * 3 + k) * 0.4];
    const sy = 1 - 0.34 * P.duck, sx = 1 + 0.12 * P.duck, walk = Math.abs(P.vx) > 20 && !P.out, cheer = st.ph === 'over' && st.winner === k; st.outfit = (P.lucky && P.hats > st.def.hats ? 'qdL' : 'qd') + Math.min(4, P.hats);
    const mood = P.mood || (P.stun > 0 ? '' : cheer ? 'happy' : 'fierce'); Lens.hero(k, x, y - (cheer ? Math.abs(Math.sin(t * 9)) * 8 : 0), { s, face: f, vx: walk ? P.vx * 0.5 : 0, mood: mood === 'dizzy' ? '' : mood, air: P.y > 2, stun: P.stun > 0 && mood !== 'wow', sx, sy, pose: P.sit ? 'sit' : '', hands: walk || (P.stun > 0 && !P.out) ? null : h, gaze: o.gaze || [f * 0.9, -P.aim * 0.6] });
    if (P.pie && st.t - P.pie < 1.6) { const u = st.t - P.pie; ctx.save(); ctx.translate(x, y + u * 8); ctx.scale(s * (1 - u * 0.3), s * (1 - u * 0.3)); ctx.globalAlpha = Math.min(1, (1.6 - u) * 3); qdAt('Splat', 40, 40, 20, 40, c => QDA.splat(c), 0, 0, 3); ctx.restore(); }
    if (walk || o.bare) return; ctx.save(); const q = h[near]; ctx.translate(x + q[0] * s * sx, y + (q[1] - 4) * s * sy - (cheer ? Math.abs(Math.sin(t * 9)) * 8 : 0)); ctx.scale(f * s, s); ctx.rotate(P.twirl > 0 ? t * 26 : (1 - g) * 1.35 - P.aim * g - P.kick * 0.5); qdAt((o.near ? 'GunB' : 'Gun') + k, 34, 20, 8, 11, c => QDA.gun(c, k), 0, 0, o.near ? 9 : 3.4); if (P.cool <= 0.05 && !(P.out && st.def.kind === 'duel')) { ctx.save(); ctx.translate(22, -4.4); ctx.scale(0.42, 0.42); qdAt(o.near ? 'CorkB' : 'Cork', 24, 16, 12, 8, c => QDA.cork(c), 0, 0, o.near ? 4 : 2); ctx.restore(); } ctx.restore();
  },
  // the light from above leaves a soft patch, a low sun the hero's whole shape
  shade(st, P) { const [kx, ky] = st.P.shadow, n = P.hats, s = QD.S; Quill.bare(() => {
    if (ky < 0.3) { ctx.save(); ctx.translate(P.x + kx * 30 * s, QD.GY + 4); ctx.scale(1, 0.26); const r = 27 * s, g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r); g.addColorStop(0, 'rgba(34,18,26,0.42)'); g.addColorStop(0.55, 'rgba(34,18,26,0.26)'); g.addColorStop(1, 'rgba(34,18,26,0)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); return; }
    ctx.save(); ctx.translate(P.x, QD.GY + 2); ctx.transform(1, 0, kx, -ky, 0, 0); const top = 32 + 8.4 * n, g = ctx.createLinearGradient(0, 0, 0, -top * s); g.addColorStop(0, 'rgba(34,18,26,0.44)'); g.addColorStop(1, 'rgba(34,18,26,0.17)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-9 * s, 0); ctx.bezierCurveTo(-15 * s, -6 * s, -13 * s, -20 * s, -9 * s, -28 * s); ctx.lineTo(9 * s, -28 * s); ctx.bezierCurveTo(13 * s, -20 * s, 15 * s, -6 * s, 9 * s, 0); ctx.lineTo(3 * s, 0); ctx.lineTo(0, -2.6 * s); ctx.lineTo(-3 * s, 0); ctx.closePath();
    for (let i = 0; i < n; i++) { const y = -(27.4 + 8.4 * i) * s; ctx.moveTo(-18 * s, y - 3.4 * s); ctx.quadraticCurveTo(-12 * s, y + 3 * s, 0, y + 3 * s); ctx.quadraticCurveTo(12 * s, y + 3 * s, 18 * s, y - 3.4 * s); ctx.quadraticCurveTo(12 * s, y - 1.4 * s, 8.6 * s, y - 1.6 * s); ctx.lineTo(7 * s, y - 10 * s); ctx.quadraticCurveTo(3.4 * s, y - 13 * s, 0, y - 10.6 * s); ctx.quadraticCurveTo(-3.4 * s, y - 13 * s, -7 * s, y - 10 * s); ctx.lineTo(-8.6 * s, y - 1.6 * s); ctx.quadraticCurveTo(-12 * s, y - 1.4 * s, -18 * s, y - 3.4 * s); ctx.closePath(); } ctx.fill('nonzero'); ctx.restore(); }); },
  draw() {
    const st = G.mst, t = reduceMotion ? 0 : st.t, V = Cam.view(); if (!st.P) return; st.P.back(st, t, V); Lumen.mark(); st.P.mid(st, t, V);
    for (const h of st.hats) { ctx.save(); ctx.translate(h.x, h.y); if (h.y > QD.GY - 60) Quill.bare(() => { ctx.fillStyle = 'rgba(34,18,26,0.3)'; ctx.beginPath(); ctx.ellipse(0, QD.GY + h.dy - h.y + 3, 26, 5, 0, 0, 6.3); ctx.fill(); }); ctx.rotate(h.rot); ctx.scale(QD.S, QD.S); qdAt(`Hat${h.k}${h.i}`, 40, 24, 20, 17, c => QDA.hat(c, ...QD_HATS[h.k][Math.min(3, h.i)]), 0, 0, 3); ctx.restore(); }
    for (const P of st.pl) this.shade(st, P); for (const P of st.pl) { this.hero(st, P.k, t); if (st.P.dark) Lumen.lamp(P.x, QD.GY - P.y - 50, 160, '#ffeccc', 0.5 + 0.4 * st.P.dark + 0.4 * (st.vis.tun || 0)); }
    const cork = () => qdAt('Cork', 24, 16, 12, 8, a => QDA.cork(a), 0, 0, 2); for (const c of st.corks) {
      if (c.line) { Quill.bare(() => { ctx.strokeStyle = rgbaOf('#fff2d0', 1 - c.t / c.life); ctx.lineWidth = 4 * (1 - c.t / c.life) + 1; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x1, c.y1); ctx.stroke(); }); const u = Math.min(1, c.t / 0.06); ctx.save(); ctx.translate(c.x + (c.x1 - c.x) * u, c.y + (c.y1 - c.y) * u); ctx.rotate(Math.atan2(c.y1 - c.y, c.x1 - c.x)); cork(); ctx.restore(); continue; }
      const f = c.vx > 0 ? 1 : -1; if (c.live || c.main) { const L = c.main ? 130 : 74, col = PCOL[c.k]; Quill.bare(() => { for (const [dy, w, l, a] of [[0, 9, 1, 0.6], [-6, 2.4, 0.8, 0.85], [6, 2, 0.6, 0.8]]) { const g = ctx.createLinearGradient(c.x - f * L * l, 0, c.x, 0); g.addColorStop(0, rgbaOf(col, 0)); g.addColorStop(1, rgbaOf(tMix(col, '#fff6e0', dy ? 0.7 : 0.35), a)); ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(c.x - f * L * l, c.y + dy); ctx.lineTo(c.x - f * 10, c.y + dy * 0.8); ctx.stroke(); } }); if (st.P.dark) Lumen.lamp(c.x, c.y, 90, col, 0.7); }
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(f * 1.5, 1.5); ctx.rotate(c.loose ? c.t * 14 : Math.sin(c.t * 60) * 0.05); cork(); ctx.restore();
    }
    st.P.fore(st, t, V);
  },
  drawTop() {
    const st = G.mst, V = Cam.view(), t = st.t; if (!st.P) return; const INK = '#2a1b18';
    // what somebody shouts, and what goes bump
    if (st.say) {
      const q = st.say, k = Math.min(1, q.t / 0.09), a = clamp((1.15 - q.t) / 0.2, 0, 1), x = clamp(q.x, V.x + 110, V.x + V.w - 110), y = Math.max(V.y + 74, q.y - 46); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(k * (1 + 0.14 * Math.sin(Math.min(1, q.t / 0.2) * 3.14)), k); ctx.font = `30px ${QD_FONT}`; const w = ctx.measureText(q.str).width / 2 + 24;
      Quill.bare(() => { const P = WPen.soft(-w, -14, -w * 0.7, -27, 0, -29, w * 0.72, -26, w, -10, w - 2, 12, w * 0.66, 24, 0, 25, -w * 0.7, 24, -w, 12), T0 = Quill.path(g => { g.moveTo(-11, 20); g.quadraticCurveTo(-4, 36, clamp(q.x - x, -60, 60), 47); g.quadraticCurveTo(12, 36, 14, 20); g.closePath(); }); ctx.save(); ctx.translate(-2, 3); Quill.fill(ctx, P, 'rgba(20,12,12,0.35)'); ctx.restore(); Quill.fill(ctx, T0, '#f6ecd2'); Quill.ink(ctx, T0, 2.6, INK, { seed: 4 }); Quill.fill(ctx, P, '#f6ecd2'); Quill.ink(ctx, P, 2.8, INK, { seed: 2 }); ctx.fillStyle = '#f6ecd2'; ctx.fillRect(-9, 16, 21, 8); }); text(q.str, 0, -1, 30, '#4a2420', 'center'); ctx.restore();
    }
    for (const q of st.sounds) { const x = clamp(q.x, V.x + 90, V.x + V.w - 90), y = Math.max(V.y + 60, q.y - 30 - q.t * 24); ctx.save(); ctx.globalAlpha = clamp((1.4 - q.t) / 0.4, 0, 1); ctx.translate(x, y); ctx.rotate(-0.08); const k = Math.min(1, q.t / 0.08); ctx.scale(k, k); Quill.bare(() => { ctx.font = `32px ${QD_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.strokeText(q.str, 0, 0); ctx.fillStyle = '#f4ead0'; ctx.fillText(q.str, 0, 0); }); ctx.restore(); }
    // how quick that was, and points
    for (const P of st.pl) { if (P.ms && P.msT < 1.6) { const a = clamp((1.6 - P.msT) / 0.3, 0, 1); ctx.save(); ctx.globalAlpha = a; text(P.ms, clamp(P.x, V.x + 48, V.x + V.w - 48), Math.min(QD.GY + 26, V.y + V.h - 16), 20, '#fff2c8', 'center'); ctx.restore(); }
      if ((st.def.kind === 'toss' || st.def.kind === 'bandits') && st.ph !== 'set') this.tally(P, st.def.kind === 'toss' ? QD.bottles : QD.bandits, st.def.kind); }
    if (st.def.kind === 'bandits' && st.ph === 'play') Quill.bare(() => { for (const P of st.pl) { const c = PCOL[P.k], r = 21 + 9 * Math.max(0, P.cool / QD.shot), x = P.cx, y = P.cy; ctx.globalAlpha = P.stun > 0 ? 0.35 : 1; for (const [w, col] of [[9, INK], [6, '#fff6e0'], [3.4, c]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; circle(x, y, r); ctx.stroke(); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + (P.k ? 0.7854 : 0); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8)); ctx.lineTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)); ctx.stroke(); } } ctx.fillStyle = c; circle(x, y, 3.4); ctx.fill(); ctx.globalAlpha = 1; } });
    void t;
  },
  tally(P, n, kind) {
    const w = n * 19 + 14, x = clamp(P.x, Cam.x + w / 2 + 8, Cam.x + W / Cam.z - w / 2 - 8), y = QD.GY + 27; Quill.bare(() => Quill.tag(x - w / 2, y - 14, w, 28)); for (let i = 0; i < n; i++) { const X = x - w / 2 + 16.5 + i * 19, on = i < P.pts; ctx.save(); ctx.translate(X, y); if (on) { if (kind === 'toss') { ctx.scale(0.4, 0.4); qdAt('BotT', 28, 58, 14, 32, c => QDA.bottle(c, '#e8b83c'), 0, 2, 1.8); } else { ctx.scale(0.66, 0.66); ctx.translate(0, 5); qdAt('HatT', 40, 24, 20, 17, c => QDA.hat(c, '#d2724f', '#f6e2ae'), 0, 0, 2); } } else Quill.bare(() => { ctx.fillStyle = 'rgba(244,230,200,0.28)'; circle(0, 0, 4); ctx.fill(); }); ctx.restore(); }
  },
  hud() {
    const st = G.mst; if (!st.P || !st.pl) return; if (st.ph === 'set') { for (const p of G.players) p.alive = true; drawNameTags(1); for (const p of G.players) p.alive = false; } if (st.flash > 0) Quill.bare(() => { ctx.fillStyle = `rgba(255,246,214,${0.5 * st.flash * st.flash})`; ctx.fillRect(-20, -20, W + 40, H + 40); });
    if (st.ph === 'wait') this.closeUp(st);
    if (st.banner < 1.1 && (st.ph !== 'hit' || st.banner < 0.5)) Quill.bare(() => {
      const u = st.banner, k = 1 + 0.9 * Math.pow(1 - Math.min(1, u / 0.12), 2), a = clamp((1.1 - u) / 0.25, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 148); ctx.fillStyle = 'rgba(255,222,120,0.5)'; for (let i = 0; i < 18; i++) { ctx.save(); ctx.rotate(i * 0.349 + u * 0.4); ctx.beginPath(); ctx.moveTo(-5, -60); ctx.lineTo(0, -230 - 40 * (i % 2)); ctx.lineTo(5, -60); ctx.fill(); ctx.restore(); }
      ctx.scale(k, k); ctx.rotate(-0.03); ctx.font = `136px ${QD_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; for (const [w, col, dy] of [[28, '#2a1512', 6], [15, '#f6ecd2', 0], [4, '#6b2a1c', 0]]) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.strokeText('DRAW!', 0, dy); } const g = ctx.createLinearGradient(0, -56, 0, 56); g.addColorStop(0, '#ffeea0'); g.addColorStop(0.5, '#f4c03a'); g.addColorStop(1, '#d87c1c'); ctx.fillStyle = g; ctx.fillText('DRAW!', 0, 0); ctx.restore();
    });
    if (st.ph === 'draw') for (const k of [0, 1]) if (st.stat.react[k].length < 2) HUD.prompt(k, 'act');
    if (st.def.k === 'train' && st.ph === 'wait') for (const b of st.beams) if (b.warn) for (const P of st.pl) { const d = this.beamX(st, b) - P.x; if (d > 0 && d < 330 && P.duck < 0.5) HUD.prompt(P.k, 'down'); }
    if (st.def.kind === 'hats' && st.ph === 'play') for (const c of st.corks) if (c.live) { const P = st.pl[1 - c.k], d = (P.x - c.x) * Math.sign(c.vx); if (d > 0 && d < 300 && st.rt < 14) HUD.prompt(P.k, c.low ? 'jump' : 'down'); }
    if (st.def.kind === 'toss' && st.ph === 'play' && st.rt < 7) for (const q of st.items) if (q.in && q.kind !== 'pie') for (const k of [0, 1]) HUD.prompt(k, 'act');
  },
  // the stare: two strips of film across the picture, eyes or itchy hands
  closeUp(st) {
    const T = st.eyes; if (T < 0 || T > 1.3) return; const e = T < 0.16 ? qdEase(T / 0.16) : T > 1.12 ? 1 - qdEase((T - 1.12) / 0.18) : 1, hands = st.eyeKind === 'hands', night = st.P.dark > 0.5;
    for (const k of [0, 1]) {
      const y = k ? 292 : 138, h = 118, x = (k ? W + 20 : -20) + (k ? 1 : -1) * (1 - e) * (W * 0.7), w = W * 0.66 * (k ? -1 : 1), slant = 30, P = st.pl[k], f = k ? -1 : 1, B = WPen.poly(x, y, x + w + (k ? slant : 0), y, x + w + (k ? 0 : -slant), y + h, x, y + h);
      ctx.save(); ctx.save(); B.on(ctx); ctx.clip(); Quill.bare(() => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, night ? '#25304f' : '#d98f4c'); g.addColorStop(1, night ? '#5a5672' : '#f2cc8a'); ctx.fillStyle = g; ctx.fillRect(-20, y, W + 40, h); const L = [], M = []; for (let i = 0; i < 26; i++) { const X = ((i * 97 + T * 300 * -f) % (W + 160) + W + 160) % (W + 160) - 120, Y = y + 3 + (i * 37) % (h - 6); (i % 2 ? L : M).push([X, Y, X + 90 + (i * 53) % 90, Y]); } Quill.lines(ctx, L, 2.6, night ? 'rgba(190,200,230,0.3)' : 'rgba(255,244,212,0.5)', { a: 0.3, b: 0.3 }); Quill.lines(ctx, M, 1.6, night ? 'rgba(16,18,36,0.5)' : 'rgba(110,56,30,0.4)', { a: 0.3, b: 0.3 }); });
      const s = (hands ? 8.6 : 10) + T * 0.9, X = k ? W * 0.72 : W * 0.28; const keep = [P.stun, P.kick]; this.hero(st, k, st.t, { s, x: X - (hands ? f * 9 * s : 0), y: y + h / 2 + (hands ? 8.4 : 21.5) * s, gaze: [f, 0.1], bare: !hands, near: hands }); [P.stun, P.kick] = keep;
      Quill.bare(() => { if (!hands && T > 0.4) { const u = (T - 0.4) / 0.9, dx = X - f * 8.4 * s, dy = y + h * 0.3 + u * h * 0.6, D = Quill.path(g => { g.moveTo(dx, dy - 15); g.quadraticCurveTo(dx + 10, dy + 2, dx, dy + 7); g.quadraticCurveTo(dx - 10, dy + 2, dx, dy - 15); g.closePath(); }); Quill.fill(ctx, D, '#d4e8ea'); Quill.ink(ctx, D, 1.6, '#3a4a58', {}); } });
      ctx.restore(); Quill.bare(() => { Quill.ink(ctx, B, 9, '#1c1312', { seed: 3 + k, even: true }); Quill.ink(ctx, B, 3.6, PCOL[k], { seed: 3 + k, even: true }); }); ctx.restore();
    }
  },
});
