/* Pip & Bo - 6-3 Train Tracks: where everything stands in the small world on the table. MINIS.list = all that stands { x, y, key,
   box, paint, live }, drawn from the back to the front together with the trains and the heroes (train-art.js); live(t, x, y)
   paints what moves on it. MINIS.flat = what lies flat, under the rails. What the things look like is in train-tiny.js. */
'use strict';

const MINIS = {
  list: null, flat: null,
  put(x, y, key, box, paint, live) { this.list.push({ x, y, key, box, paint, live }); },
  pic(q) { YP.pic('mini' + q.key, q.box, q.paint, q.x, q.y); },
  tree(x, y, s, kind, pal, seed) { this.put(x, y, 'tr' + kind + pal.id + seed + '-' + s, [-s * 0.6, -s * 1.16, s * 0.6, 10], c => QB.tree(c, 0, 0, s, pal, seed, kind)); },
  folk(x, y, seed, wave) { this.list.push({ x, y, man: seed, wave, box: [-10, -24, 11, 4] }); },
  man(seed, up, x, y) { YP.pic('mman' + seed + up, [-11, -25, 12, 4], c => TINY.man(c, seed, up), x, y); },
  drawFolk(q, t) { const up = q.wave && Math.sin(t * 7 + q.man) > 0 ? 1 : 0, hop = q.wave ? Math.abs(Math.sin(t * 6 + q.man * 1.7)) * 3 : 0; this.man(q.man % 24, up, q.x, q.y - hop); },
  lamp(x, y, night) { this.put(x, y, 'lamp' + (night ? 1 : 0), [-9, -45, 9, 5], c => TINY.lamp(c, night), night ? (t, X, Y) => Lumen.lamp(X, Y - 31, 84, '#ffcf7a', 0.55) : null); },

  build() {
    this.list = []; this.flat = []; const R = Brush.rng(2024), P = (x, y, key, box, f, live) => this.put(x, y, key, box, f, live);
    const pals = { spring: { id: 's', leaf: '#7f9a4c' }, dark: { id: 'd', leaf: '#5c7a48' }, bloom: { id: 'b', leaf: '#d6a0a0' }, lime: { id: 'l', leaf: '#a0a752' }, aut1: { id: 'a', leaf: '#b56a33' }, aut2: { id: 'u', leaf: '#9a4a2c' }, aut3: { id: 'g', leaf: '#bd923f' }, pine: { id: 'p', leaf: '#4f6f50' }, snow: { id: 'w', leaf: '#5a7774', snow: '#f4f4f0' } };
    // trees wherever there is room: not on the line, a road, in the water, in front of a door
    const clear = (x, y, m) => { for (const id in RLYS) for (let i = 0; i < RLYS[id].xy.length; i += 6) { const q = RLYS[id].xy[i]; if (Math.abs(q[0] - x) < m && Math.abs(q[1] - y) < m) return false; } for (const q of GROUNDA.roads) for (const p of q) if (rlyDist(x, y, p[0], p[1]) < 34) return false; for (const q of GROUNDA.paths) for (const p of q) if (rlyDist(x, y, p[0], p[1]) < 24) return false; for (const [a, b, rx, ry] of RLY_SOLID) if (Math.abs(x - a) < rx + 26 && Math.abs(y - b) < ry + 60) return false; for (const q of RLY_THINGS) if (rlyDist(x, y, q[2], q[3]) < 74) return false; for (const q of RLY_TICKETS) if (rlyDist(x, y, q[0], q[1]) < 34) return false; for (const id in RLYS) if (RLYS[id].j && rlyDist(x, y, RLYS[id].j.lever[0], RLYS[id].j.lever[1] + 14) < 62) return false; for (const [a, b] of [[120, 560], [690, 640], [2510, 250], [4350, 640], [6070, 580], [5610, 640], [6180, 640], [5420, 170], [5130, 158], [4340, 200], [1008, 170], [742, 210], [880, 158], [610, 176]]) if (Math.abs(x - a) < 48 && y > b - 14 && y < b + 74) return false; return !rlyWet(x - 36, y) && !rlyWet(x + 36, y) && !rlyWet(x, y); };
    GROUNDA.build(); const spots = [];
    for (let i = 0; i < 1500 && spots.length < 250; i++) { const x = R(20, 6270), y = R() < 0.4 ? R(108, 170) : R() < 0.4 ? R(600, 652) : R(150, 640); if (!clear(x, y, 46) || (x > 1340 && x < 1770 && y < 400) || (x > 200 && x < 540 && y > 540) || (x > 3300 && x < 4000 && y < 470)) continue; const [ix, iy, irx, iry] = RLY.ice; if (Math.abs(x - ix) < irx + 20 && Math.abs(y - iy) < iry + 20) continue; if (spots.some(q => rlyDist(q[0], q[1], x, y) < 38)) continue; spots.push([x, y]); }
    // (no crown in front of the signs at a fork, see boards in train-art.js)
    const signs = []; for (const id in RLYS) if (RLYS[id].j) for (const k of ['good', 'bad']) { const p = rlyAt(RLYS[RLYS[id].j[k]], 92); signs.push([p.x + 4, p.y + (Math.sin(p.a) < 0 ? -20 : 52)]); }
    spots.forEach(([x, y], i) => { if (signs.some(([a, b]) => Math.abs(x - a) < 68 && y > b - 8 && y < b + 92)) return; const z = GROUNDA.zone(x), sd = 1 + i % 5, s = [54, 62, 72, 82][i * 7 % 4]; if (z === 'snow' || x > 4640) this.tree(x, y, s + 4, 'pine', pals.snow, sd); else if (z === 'mount') this.tree(x, y, s, i % 4 ? 'oak' : 'pine', i % 4 ? [pals.aut1, pals.aut2, pals.aut3][i % 3] : pals.pine, sd); else if (z === 'river') this.tree(x, y, s, i % 3 ? 'oak' : 'pine', i % 3 ? [pals.dark, pals.lime, pals.spring][i % 7 % 3] : pals.pine, sd); else this.tree(x, y, s, 'oak', i % 7 === 0 ? pals.bloom : [pals.spring, pals.lime, pals.dark][i % 3], sd); });

    /* the meadow */
    const homes = (id, L, f, live) => { for (const [x, y, o] of L) { const w = o.w || 46, m = w * 0.78 + 8; P(x, y, id + x, [-m, -(o.gab ? (o.h || 36) + (o.rh || 28) + 18 : w * 1.34), m, 12], c => f(c, o), live); } }, home = (c, o) => TINY.home(c, o);
    P(250, 250, 'depot', [-108, -130, 108, 16], c => TINY.depot(c));
    homes('home', [[420, 222, { roof: '#5f7486', seed: 2 }], [610, 176, { roof: '#9c4f3b', wall: '#e2cfc0', w: 52, seed: 3 }], [742, 210, { roof: '#6d7747', w: 42, seed: 6, gab: 1, rh: 28 }], [880, 158, { roof: '#a5683a', wall: '#d5d6c8', w: 54, seed: 8 }], [530, 262, { roof: '#74566a', w: 40, seed: 9 }], [1690, 420, { roof: '#9c4f3b', w: 48, wall: '#e6d0a8', seed: 12 }], [66, 230, { roof: '#6d7747', w: 44, seed: 13 }], [120, 560, { roof: '#9c4f3b', wall: '#dcd9b8', w: 52, seed: 14 }], [690, 640, { roof: '#5f7486', w: 44, seed: 15, gab: 1, rh: 26 }]], home);
    P(1008, 170, 'church', [-44, -140, 46, 12], c => TINY.church(c)); P(1108, 330, 'mill', [-40, -120, 40, 12], c => TINY.mill(c), (t, x, y) => YP.live(() => YP.put(YP.sp('msails', [-60, -60, 60, 60], c => TINY.sails(c)), x, y - 88, t * 0.7)));
    this.flat.push({ x: 1112, y: 203, key: 'mud', box: [-94, -38, 94, 38], paint: c => TINY.mud(c) });
    // the farm
    P(1582, 486, 'barn', [-68, -114, 68, 12], c => TINY.barn(c)); P(1660, 480, 'silo', [-24, -104, 24, 8], c => TINY.silo(c));
    for (const [x, y] of [[1296, 414], [1330, 420], [1316, 402], [520, 486], [546, 498], [470, 512]]) P(x, y, 'bale', [-17, -23, 17, 6], c => TINY.bale(c));
    P(1452, 196, 'scare', [-26, -54, 26, 6], c => TINY.scare(c));
    for (const [x, y, k] of [[1660, 640, 0], [1720, 628, 1], [1600, 652, 2], [1120, 262, 3], [1170, 296, 4], [1064, 286, 5], [520, 320, 6]]) P(x, y, 'cow' + k % 2, [-20, -28, 24, 5], c => TINY.cow(c, k % 2));

    /* the river */
    P(2010, 176, 'fall', [-150, -176, 150, 18], c => TINY.fallRock(c), (t, x, y) => this.fall(t, x, y));
    homes('harb', [[2736, 346, { w: 56, wall: '#cfd8d2', roof: '#4f7084', seed: 21, door: '#a5463a' }], [2930, 344, { w: 46, h: 48, wall: '#dcb796', roof: '#97503a', seed: 22, gab: 1, rh: 28 }]], (c, o) => TINY.harbour(c, o)); homes('home', [[2510, 250, { w: 42, wall: '#ddd09c', roof: '#5f7a5a', seed: 23 }]], home);
    P(3048, 612, 'light', [-40, -154, 40, 14], c => TINY.light(c)); P(2620, 574, 'pier', [-14, -22, 104, 24], c => TINY.pier(c));
    for (const [x, y, col] of [[2560, 560, '#b85c4a'], [2996, 548, '#cf9a3a'], [2520, 610, '#4f8090']]) P(x, y, 'para' + x, [-30, -58, 30, 9], c => TINY.para(c, col));
    for (const [x, y, col] of [[2372, 604, '#b9793a'], [2428, 622, '#64855c']]) P(x, y, 'tent' + x, [-36, -38, 36, 9], c => TINY.tent(c, col)); P(2400, 648, 'fire', [-14, -10, 14, 7], c => TINY.logs(c), (t, x, y) => { BEAST.flame(x, y - 2, 15, t); Lumen.lamp(x, y - 8, 70, '#ff9a4a', 0.6); });
    P(1822, 292, 'mush', [-34, -34, 36, 8], c => TINY.mush(c));

    /* the mountain, the castle, the gorge */
    P(3652, 462, 'mountain', [-346, -462, 350, 26], c => TINY.mountain(c), (t, x, y) => this.mountLive(t, x, y));
    P(4180, 462, 'castle', [-136, -212, 136, 14], c => TINY.castle(c), (t, x, y) => { for (const [dx, dy, col] of [[-82, -150, '#a5463a'], [82, -150, '#c79a3c'], [0, -203, '#a5463a']]) this.flag(x + dx, y + dy, 24, col, t + dx); });
    homes('home', [[3060, 120, { w: 44, wall: '#a5835c', roof: '#5f4638', seed: 31, lit: 1 }], [4340, 200, { w: 40, h: 34, rh: 44, gab: 1, wall: '#8d8296', roof: '#4d4260', seed: 32, lit: 0.7 }], [4350, 640, { w: 48, wall: '#b39a70', roof: '#6d4a3c', seed: 33, lit: 0.6 }]], home);

    /* the snow */
    P(4800, 118, 'portal', [-98, -124, 98, 14], c => TINY.portal(c)); P(6230, 196, 'snowst', [-98, -112, 98, 16], c => TINY.snowst(c), (t, x, y) => Lumen.lamp(x, y - 30, 120, '#ffce82', 0.5));
    homes('chalet', [[6070, 580, { w: 56, seed: 42, wall: '#a87a50', roof: '#7a4640' }], [5610, 640, { w: 46, seed: 43, wall: '#b98f64', roof: '#4f6076' }], [5420, 170, { w: 44, seed: 44, wall: '#a87a50', roof: '#5f5470', gab: 1, rh: 30 }], [6180, 640, { w: 44, seed: 45, wall: '#c2a07a', roof: '#567468' }], [5130, 158, { w: 40, seed: 46, wall: '#b0845a', roof: '#7a4640' }]].map(q => (Object.assign(q[2], { lit: 0.5 }), q)), (c, o) => TINY.chalet(c, o), (t, X, Y) => Lumen.lamp(X, Y - 14, 66, '#ffce82', 0.4));
    P(4884, 640, 'igloo', [-38, -34, 40, 8], c => TINY.igloo(c)); for (const [x, y, k] of [[4960, 630, 0], [5480, 560, 1], [6000, 340, 2]]) P(x, y, 'snowman' + k, [-20, -52, 20, 6], c => TINY.snowman(c, k));
    this.lift = [[5330, 646], [5318, 536], [5350, 356], [5392, 128]]; for (const [x, y] of this.lift) P(x, y, 'pylon', [-15, -62, 15, 5], c => TINY.pylon(c));

    /* the workbench */
    const tin = (x, y, key, col, o = {}) => P(x, y, key, [-54, -112, 54, 22], c => TINY.tin(c, col, o));
    tin(6700, 352, 'pot1', '#b2483a'); tin(6980, 270, 'pot2', '#41749f', { w: 34, h: 54, brush: 1 }); tin(7480, 442, 'pot3', '#cf9a3a', { w: 34, h: 50 });
    P(7260, 566, 'glue', [-54, -140, 50, 22], c => TINY.glue(c)); for (const [x, y, k] of [[7740, 584, 0], [6440, 180, 1], [7110, 190, 2]]) P(x, y, 'white' + k, [-60, -94, 78, 12], c => TINY.white(c, k));
    P(6890, 640, 'pencil', [-140, -22, 130, 20], c => TINY.pencil(c)); P(7660, 196, 'brush', [-122, -34, 130, 28], c => TINY.brush(c)); P(7180, 300, 'reel', [-34, -46, 52, 18], c => TINY.reel(c)); P(7600, 110, 'lampb', [-66, -142, 60, 28], c => TINY.deskLamp(c));

    /* the town at the end */
    P(8590, 210, 'city', [-392, -254, 126, 8], c => TINY.city(c));
    P(8500, 372, 'central', [-190, -274, 190, 16], c => TINY.central(c), (t, x, y) => { Lumen.lamp(x, y - 60, 230, '#ffcf82', 0.8); for (const [dx, dy, col] of [[-150, -196, '#a5463a'], [150, -196, '#c79a3c'], [0, -266, '#4f8090']]) this.flag(x + dx, y + dy, 22, col, t + dx); YP.live(() => Quill.lines(ctx, [[x, y - 206, x + Math.sin(t * 0.4) * 9, y - 206 - Math.cos(t * 0.4) * 9], [x, y - 206, x + Math.sin(t * 3) * 14, y - 206 - Math.cos(t * 3) * 14]], 2.4, YP.ink, { wob: 0, a: 0, b: 0.4 })); });
    for (const x of [8232, 8330, 8430, 8570, 8672]) { this.lamp(x, 524, true); this.lamp(x + 30 > 8690 ? 8690 : x + 30, 630, true); }
    for (const [x, y] of [[330, 312], [560, 316], [860, 306], [1540, 640], [2656, 538]]) this.lamp(x, y, false); for (const [x, y] of [[4060, 470], [4300, 470], [5000, 380], [5330, 470], [5900, 560], [6120, 500], [6290, 250], [5650, 330]]) this.lamp(x, y, true);

    for (const [x, y, d] of [[52, 350, -1], [6338, 432, 1], [8590, 440, 1]]) P(x, y + 12, 'stop' + d, [-22, -58, 22, 12], c => { c.translate(0, -12); c.scale(d, 1); TINY.stop(c); });
    // people: at the stations, in the fields, on the beach, on skis; the whole town at the end
    const crowd = (x0, x1, y0, y1, n, wave, s) => { const S = Brush.rng(s); for (let i = 0; i < n; i++) this.folk(S(x0, x1), S(y0, y1), S.int(0, 23), wave); };
    crowd(168, 332, 251, 256, 7, true, 1); crowd(520, 660, 322, 330, 3, false, 2); crowd(1490, 1630, 630, 640, 7, true, 3); crowd(2760, 2900, 534, 548, 8, true, 4); crowd(2500, 2600, 540, 570, 4, false, 5); crowd(2350, 2440, 634, 650, 4, false, 6); crowd(4130, 4280, 604, 618, 7, true, 7); crowd(5470, 5570, 580, 640, 5, false, 8); crowd(6140, 6290, 204, 211, 7, true, 9); crowd(6200, 6292, 468, 480, 6, true, 10); crowd(8260, 8690, 392, 410, 26, true, 11); crowd(8250, 8690, 476, 530, 40, true, 12); crowd(8250, 8690, 620, 650, 18, true, 13); crowd(1360, 1520, 150, 230, 3, false, 14); crowd(2050, 2080, 600, 640, 2, false, 15);
    this.list.sort((a, b) => a.y - b.y);
  },

  /* ---------- what moves on them ---------- */
  mountLive(t, x, y) { // a cable car up to the hut, two goats
    const a = [x + 306, y - 62], b = [x - 12, y - 292], u = 0.5 - 0.5 * Math.cos(t * 0.32), at = v => [rlyMix(a[0], b[0], v), rlyMix(a[1], b[1], v) + 30 * Math.sin(v * 3.1416)]; YP.live(() => { const L = []; for (let i = 0; i <= 12; i++) L.push(...at(i / 12)); Quill.line(ctx, L, 1.7, 'rgba(36,27,31,0.9)', { smooth: true, wob: 0, a: 0, b: 0 });
      for (const [v, col, k] of [[u, '#a5463a', 0], [1 - u, '#c79a3c', 1]]) { const [px, py] = at(v); YP.put(YP.sp('gondel' + k, [-12, -4, 12, 26], c => { TINY.post(c, 0, 0, 0, 8, 1.2, '#4a4a4e'); YP.e(c, 0, 0, 2, 2, YP.ink); YP.form(c, YP.box(-9.4, 8, 18.8, 15, 3), col, { w: 1.3, size: [2, 6] }); for (const x2 of [-4.6, 4.6]) QB.pane(c, x2, 13.4, 6.4, 6, '#b7c9c6', '#4a4a4e', k + 2); Quill.line(c, [-8.6, 19, 8.6, 19], 1.1, 'rgba(255,238,200,0.6)', { wob: 0 }); }), px, py, Math.sin(t * 1.4 + k) * 0.05); }
      for (const [gx, gy, s] of [[-140, -114, 1], [60, -174, -1]]) YP.put(YP.sp('mgoat', [-13, -26, 15, 4], c => TINY.goat(c)), x + gx, y + gy - Math.max(0, Math.sin(t * 1.3 + gx)) * 2, 0, s, 1); });
  },
  flag(x, y, w, col, t) { YP.live(() => { const top = [], low = []; for (let i = 0; i <= 6; i++) { const v = Math.sin(t * 6 - i * 0.9) * i * 0.45; top.push(x + i / 6 * w, y - 24 + v); low.unshift(x + i / 6 * w, y - 13 + v); } Quill.line(ctx, [x, y, x, y - 26], 2.6, YP.ink, { wob: 0, a: 0, b: 0 }); ctx.beginPath(); top.concat(low).forEach((v, i, a) => { if (i & 1) return; ctx[i ? 'lineTo' : 'moveTo'](v, a[i + 1]); }); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.strokeStyle = YP.ink; ctx.stroke(); Quill.line(ctx, [top[4], top[5] + 1, low[8], low[9] - 1], 0.8, 'rgba(36,27,31,0.5)', { wob: 0 }); }); },
  fall(t, x, y) { YP.live(() => QWater.fall(x, y - 128, y + 8, 46, t, { deep: '#42798c', mid: '#79aab0', lite: '#b9d3cd', foam: '#eef2e4', line: '#2f5d74' })); },
};
