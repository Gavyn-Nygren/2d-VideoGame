/* Pip & Bo - 25-1 Defend the Heart: the country round the farm and the sky over it, drawn with the pen (Dec 2026).

   Everything is painted once in plain daylight and then lit by the hour: AV.draw(st, K) lays the sky of the look K (ZFS.look),
   then four strips of country, each a picture of its own that slides and grows a little less than the farm does, then the yard,
   which stands still in the level's own space.
     strips    y = 0 is the farm's ground line, x = 0 the middle of the barn. par: how far one slides with the camera,
               grow: how much of the camera's zoom it takes
     pic()     a kept picture, painted in the background (js/painters.js) at q times the sharpness of the screen
     lit()     the same picture in the light of the hour. One of them is lit anew per frame, so a dawn costs next to nothing
   The sun goes from left to right over the farm by day, the moon by night. */
'use strict';

const AV = (() => {
  const kept = new Map(), tints = new Map(), FALL = ['#c07a35', '#c8923c', '#a84c2e', '#8f4129', '#c9a045', '#8a8748', '#a0602e']; KEPT.push(kept, tints); let turn = -1;
  function pic(id, x0, y0, x1, y1, q, paint, later) {
    const res = Math.max(1, Math.min(Pictures.finest, canvas.width / W)) * q, key = 'av|' + id + '|' + res.toFixed(3), was = kept.get(key); if (was) return was;
    const w = Math.ceil((x1 - x0) * res), h = Math.ceil((y1 - y0) * res), make = () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), u = Quill.pure, a = Quill.air; c.scale(res, res); c.translate(-x0, -y0); c.lineCap = c.lineJoin = 'round'; Quill.pure = true; try { Quill.whole(() => paint(c)); } finally { Quill.pure = u; Quill.air = a; } return cv; };
    let cv = Quill._whole ? false : Painters.ask(key, make, null, !!later, w * h); if (cv === true || !cv && Quill.later()) return null; if (!cv) cv = make();
    const p = { key, cv: Pictures.still(cv), x0, y0, w: x1 - x0, h: y1 - y0 }; kept.set(key, p); return p;
  }
  // the picture p in the light `hour` (a word for it): wash(o, w, h) paints over it, in game px of the picture
  function lit(p, hour, wash) {
    let t = tints.get(p.key); if (t && (t.hour === hour || turn === Pictures.frame)) return t.cv; if (t) turn = Pictures.frame; else { t = { cv: document.createElement('canvas') }; t.cv.width = p.cv.width; t.cv.height = p.cv.height; tints.set(p.key, t); }
    const o = t.cv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'copy'; o.drawImage(p.cv, 0, 0); o.globalCompositeOperation = 'source-over'; o.setTransform(p.cv.width / p.w, 0, 0, p.cv.height / p.h, 0, 0); wash(o, p.w, p.h); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'destination-in'; o.drawImage(p.cv, 0, 0); t.hour = hour; return t.cv;
  }
  const put = (cv, p, x, y, z = 1) => ctx.drawImage(cv, x + p.x0 * z, y + p.y0 * z, p.w * z, p.h * z);

  /* ---------- the country: x0 .. x1 wide, painted from y0 down to 34 px under the farm's ground line ---------- */
  const wood = (c, f, x0, x1, n, s0, s1, seed, deep = 5) => { const R = Brush.rng(seed), L = []; for (let i = 0; i < n; i++) L.push([x0 + (i + R(0, 0.9)) / n * (x1 - x0), R(s0, s1), R.pick(FALL), R.int(1, 60), R()]); L.sort((a, b) => a[1] - b[1]); for (const [x, s, leaf, sd, k] of L) { const kind = k < 0.2 ? 'pine' : k < 0.3 ? 'dead' : k < 0.46 ? 'poplar' : 'oak'; QB.tree(c, x, f(x) + deep, s, { leaf: kind === 'pine' ? '#556b52' : leaf, trunk: '#5a4636' }, sd, kind); } };
  // a field seen at a slant, its furrows running to one point far away
  const field = (c, x0, x1, ya, yb, col, seed) => { const P = AP.soft(x0, yb, x0 + (x1 - x0) * 0.2, ya, x1 - (x1 - x0) * 0.12, ya - 1, x1, yb - 2, (x0 + x1) / 2, yb + 3), R = Brush.rng(seed), L = [], vx = (x0 + x1) / 2 + R(-60, 60); Quill.fill(c, P, QB.T(col)); AP.inside(c, P, d => { for (let x = x0 - 90; x < x1 + 90; x += 6.5) L.push([x, yb + 4, x + (vx - x) * 0.34, ya - 3]); Quill.lines(d, L, 1.1, rgbaOf(AP.ink(col), 0.5), { a: 0, b: 0.4, seed }); Quill.dabs(d, [x0, ya, x1 - x0, yb - ya], [qMix(col, '#f4e0a8', 0.4), qMix(col, '#4a3524', 0.4)], 18, { size: [20, 60], a: 0.24, turn: 0.1, seed }); }); Quill.ink(c, P, 0.8, rgbaOf(AP.ink(col), 0.6), { seed }); };
  const hill = (c, L, f, o) => { c.save(); c.translate(L.x0, 0); QB.hill(c, L.x1 - L.x0, 38, x => f(x + L.x0), o); c.restore(); };
  // poles with a wire along a lane, one of them leaning
  const poles = (c, f, list, h) => { const T0 = list.map(([x, a]) => [x + a * h, f(x) - h * 0.93]); for (const [x, a] of list) { QB.beam(c, x, f(x) + 3, x + a * h, f(x) - h, 2.6, '#6a5340', x & 31); QB.beam(c, x + a * h - 9, f(x) - h * 0.92, x + a * h + 9, f(x) - h * 0.94, 2, '#6a5340', x & 15); } for (const d of [-7, 7]) for (let i = 1; i < T0.length; i++) { const [ax, ay] = T0[i - 1], [bx, by] = T0[i]; Quill.line(c, [ax + d, ay, (ax + bx) / 2 + d, (ay + by) / 2 + 9, bx + d, by], 0.7, 'rgba(48,40,38,0.75)', { smooth: true, a: 0, b: 0, seed: i }); } };
  const church = (c, x, y, s) => { const wall = '#cfc6b2', roof = '#6f5148', ink = AP.ink(wall), N = AP.box(x - s * 0.3, y - s * 0.34, s * 0.62, s * 0.36), R0 = AP.poly(x - s * 0.36, y - s * 0.32, x - s * 0.24, y - s * 0.6, x + s * 0.26, y - s * 0.6, x + s * 0.38, y - s * 0.32), B = AP.box(x - s * 0.46, y - s * 0.86, s * 0.22, s * 0.88), S = AP.poly(x - s * 0.5, y - s * 0.84, x - s * 0.35, y - s * 1.42, x - s * 0.2, y - s * 0.84); for (const [P, col] of [[N, wall], [R0, roof], [B, qMix(wall, '#fff4dc', 0.25)], [S, roof]]) Quill.form(c, P, hexOf(col), { w: 0.9, ink }); for (const d of [-0.12, 0.05, 0.2]) { c.fillStyle = '#4a4038'; c.fillRect(x + s * d - s * 0.025, y - s * 0.24, s * 0.05, s * 0.14); } c.fillStyle = '#3c3430'; c.fillRect(x - s * 0.39, y - s * 0.76, s * 0.08, s * 0.12); Quill.lines(c, [[x - s * 0.35, y - s * 1.42, x - s * 0.35, y - s * 1.56], [x - s * 0.39, y - s * 1.51, x - s * 0.31, y - s * 1.51]], 0.9, ink, { a: 0, b: 0 }); };
  const at = (c, x, y, k, fn) => { c.save(); c.translate(x, y); if (k !== 1) c.scale(k, k); fn(); c.restore(); };
  const F = { get far() { return line('far', 41, 1300, -62, 22, 3); }, get mid() { return line('mid', 17, 1400, -36, 13, 3); }, get near() { return line('near', 29, 1500, -13, 7, 4); } }, lines = {}, line = (k, ...a) => lines[k] || (lines[k] = Brush.ridge(...a));
  const LAND = [
    { id: 'range', x0: -580, x1: 580, y0: -230, par: 0.03, grow: 0.35, up: 0.9, q: 0.7, air: 0.7, haze: 1, paint(c) {
      c.save(); c.translate(-580, 0); QB.range(c, 1160, 40, { base: -84, amp: 118, n: 5, col: '#8e93a6', lite: '#b6aeb0', dark: '#727b94', haze: '#a7a6a6', snow: 0, seed: 12 }); c.restore(); Quill.air = 0.62; const f = Brush.ridge(7, 1160, -84, 12, 4); hill(c, this, f, { top: '#969a86', bot: '#8d9280', rim: '#c4bda0', seed: 6 }); wood(c, f, -580, 580, 80, 9, 17, 5, 2); } },
    { id: 'far', x0: -620, x1: 620, y0: -190, par: 0.08, grow: 0.45, up: 0.94, q: 0.85, air: 0.45, haze: 0.72, paint(c) {
      const f = F.far; hill(c, this, f, { top: '#b0a062', bot: '#878550', rim: '#dcc888', tex: 'field', seed: 4 });
      for (const [a, b, d, h, col] of [[-600, -500, 12, 18, '#b9964a'], [-470, -390, 26, 20, '#8f8c4c'], [-160, -60, 10, 20, '#a8783e'], [-40, 90, 18, 20, '#bda257'], [170, 280, 12, 22, '#8a8a4c'], [330, 470, 18, 22, '#b48744'], [500, 600, 10, 20, '#a89a50']]) { const y = Math.max(f(a), f(b)) + d; field(c, a, b, y, y + h, col, d + a); }
      wood(c, f, -620, -400, 13, 22, 40, 3, 2); wood(c, f, -190, 210, 20, 20, 36, 8, 2); wood(c, f, 430, 620, 12, 24, 42, 14, 2);
      for (const [x, s, k] of TOWN) QB.house(c, x, f(x) + 5, s, { roof: ['#8f4f3e', '#75584a', '#7d463a'][k % 3], wall: '#d8cbb2', shutter: '#6d7a70' }, k); church(c, -286, f(-286) + 5, 34); wood(c, x => f(x) + 12, -400, -200, 9, 12, 22, 31, 3); } },
    { id: 'mid', x0: -670, x1: 670, y0: -190, par: 0.16, grow: 0.6, up: 0.97, q: 0.95, air: 0.26, haze: 0.44, paint(c) {
      const f = F.mid; wood(c, f, -670, -460, 8, 50, 78, 5, 6); wood(c, f, -120, 90, 7, 46, 70, 9, 6); wood(c, f, 250, 420, 6, 52, 82, 21, 6); wood(c, f, 560, 670, 4, 50, 76, 2, 6);
      hill(c, this, f, { top: '#9c9250', bot: '#6d7444', rim: '#d2be78', tex: 'grass', seed: 8 }); poles(c, x => f(x) + 6, [[-600, 0], [-430, 0.02], [-250, -0.05], [-70, 0.01], [110, 0.03], [290, -0.02], [470, 0.09], [650, 0]], 74);
      for (const [x, r] of [[-372, 10], [-340, 8], [-318, 9], [196, 9], [226, 11], [500, 10], [532, 8]]) at(c, x, f(x) + 17, 1, () => AP.hay(c, r, x & 15)); QB.fence(c, -250, 130, x => f(x) + 15, 15, '#80664a', 3); QB.fence(c, 330, 480, x => f(x) + 16, 15, '#80664a', 6); } },
    { id: 'near', x0: -760, x1: 760, y0: -230, par: 0.3, grow: 0.8, up: 1, q: 1, air: 0.13, haze: 0.2, paint(c) {
      const f = F.near; wood(c, f, -760, -520, 5, 100, 150, 4, 7); wood(c, f, 250, 330, 2, 96, 120, 17, 7); wood(c, f, 640, 760, 3, 110, 150, 12, 7); QB.tree(c, -262, f(-262) + 6, 116, { leaf: '#b8692f', trunk: '#5a4636' }, 7, 'oak'); QB.tree(c, 214, f(214) + 6, 104, { leaf: '#8a8748', trunk: '#5a4636' }, 15, 'poplar');
      QB.house(c, -412, f(-412) + 9, 92, { roof: '#7d463a', wall: '#cdbd9c', shutter: '#5f7068' }, 11); QB.windmill(c, 470, f(470) + 8, 150, { wall: '#c9bda2', roof: '#7d463a' }, 0.5); QB.house(c, 560, f(560) + 9, 74, { roof: '#75584a', wall: '#d2c3a4', shutter: '#6d6a50' }, 12);
      hill(c, this, f, { top: '#8b8447', bot: '#5f673c', rim: '#c8b46c', tex: 'grass', seed: 5 }); QB.fence(c, -500, -300, x => f(x) + 13, 21, '#765c42', 5); QB.fence(c, 380, 640, x => f(x) + 13, 21, '#765c42', 7); } },
  ];
  const TOWN = [[-372, 25, 1], [-338, 21, 2], [-246, 28, 3], [-214, 23, 4], [246, 24, 6], [282, 29, 7], [316, 21, 8]];
  // lit windows after dark: [strip, x, y over its hill, reach, strength]
  const PANES = [...TOWN.flatMap(([x, s, k]) => (k % 2 ? [[1, x - s * 0.29, 5 - s * 0.4, 8, 0.8], [1, x + s * 0.29, 5 - s * 0.4, 8, 0.8]] : [[1, x + s * 0.29, 5 - s * 0.4, 8, 0.9]])), [1, -277, -3, 7, 0.5], [3, -412 - 27, 9 - 37, 26, 1], [3, -412 + 27, 9 - 37, 26, 1], [3, 560 + 21.6, 9 - 30, 22, 0.9]];

  /* ---------- the yard, in the level's own space ---------- */
  const DRY = [['#6b6a38', '#7b763e'], ['#8f8446', '#a2924e'], ['#b8a35c', '#a58a48']], low = x => ZF.surf[clamp(Math.floor(x / T), 0, ZF.cols - 1)] * T + 5;
  const YARD = [
    { id: 'yard0', x0: -60, x1: 490, paint(c) {
      QB.tree(c, 120, 398, 176, { trunk: '#584a42' }, 7, 'dead'); at(c, 46, 366, 0.96, () => AP.crypt(c));
      AP.ironFence(c, 124, 278, x => (x < 180 ? 396 : 425), [190, 246]); for (const [x, s, k, w, y] of [[116, 34, 3, 'AGNES', 397], [150, 28, 1, '', 398], [178, 23, 4, 'REX', 398]]) at(c, x, y, 1, () => AP.grave(c, s, k, w)); at(c, 212, 426, 0.72, () => AP.openGrave(c, 1)); at(c, 262, 426, 1, () => AP.grave(c, 33, 2, 'OOPS')); at(c, -12, 368, 1, () => AP.grave(c, 30, 0, 'R.I.P.'));
      QB.fence(c, 290, 486, () => 425, 38, '#7d6349', 3); at(c, 438, 425, 1, () => AP.pump(c));
      AP.vine(c, 296, 400, 424, 4); for (const [x, r, sd] of [[318, 13, 2], [392, 11, 7], [345, 19, 5], [376, 15, 9]]) at(c, x, 426, 1, () => AP.pumpkin(c, r, sd, sd === 5 ? { face: 1, lit: 1 } : {}));
      QB.grass(c, -60, 92, () => 367, 15, DRY, 3); QB.grass(c, 90, 182, () => 397, 15, DRY, 5); QB.grass(c, 180, 490, () => 427, 13, DRY, 4); } },
    { id: 'yard1', x0: 490, x1: 1016, paint(c) { at(c, 962, 425, 1, () => AP.silo(c)); at(c, 720, 425, 1, () => AP.barn(c)); QB.bush(c, 916, 427, 27, { leaf: '#a0602e' }, 2); QB.grass(c, 490, 560, () => 427, 13, DRY, 14); QB.grass(c, 880, 1016, () => 427, 13, DRY, 15); } },
    { id: 'yard2', x0: 1016, x1: 1510, paint(c) {
      QB.fence(c, 1020, 1178, () => 425, 38, '#7d6349', 9); at(c, 1066, 426, 1, () => AP.hay(c, 25, 4)); at(c, 1036, 427, 1, () => AP.bale(c, -17, 1, 34, 19, 5)); at(c, 1132, 426, 1, () => AP.tractor(c));
      const R = Brush.rng(33); for (let row = 0; row < 2; row++) for (let i = 0; i < 24; i++) { const x = 1196 + i * 13 + row * 6 + R(-2, 2); if (row && x > 1202 && x < 1262) continue; at(c, x, low(x) + row * 2 - 1, 1, () => AP.corn(c, R(84, 118) - row * 12, i * 2 + row + 1)); }
      at(c, 1232, 427, 1, () => AP.scarecrow(c)); at(c, 1302, 397, 1, () => AP.board(c, [['KEEP OUT', 12], ['(please)', 8.5]], 68, 36)); at(c, 1400, 366, 1, () => AP.truck(c)); at(c, 1186, 428, 1, () => AP.pumpkin(c, 12, 3, {}));
      QB.grass(c, 1016, 1262, () => 427, 13, DRY, 6); QB.grass(c, 1258, 1352, () => 397, 15, DRY, 7); QB.grass(c, 1348, 1510, () => 367, 15, DRY, 8); } },
  ];
  const wheel = () => pic('wheel', -52, -52, 52, 52, 1.15, c => AP.sails(c)), PUMP = [438, 189], cock = () => pic('cock', -30, -46, 30, 6, 1.4, c => AP.cock(c)), RIDGE = [720, 149];

  /* ---------- the sky ---------- */
  const air = () => pic('air', 0, 0, W, H, 0.7, c => { const R = Brush.rng(5); for (let i = 0; i < 210; i++) { const y = R(-10, H * 0.9), l = R(140, 440), x = R(-80, W); c.save(); c.translate(x, y); c.rotate(R(-0.08, 0.05)); c.globalAlpha = R(0.04, 0.15); c.drawImage(Quill.stamp(R() < 0.6 ? '#fff6e2' : '#1c2a4a', R.int(1, 4)), -l / 2, -l * 0.06, l, l * R(0.07, 0.15)); c.restore(); } });
  const stars = () => pic('stars', 0, 0, W, 400, 1, c => { const R = Brush.rng(9); for (let i = 0; i < 230; i++) { const x = R(0, W), y = R(0, 390), r = R() < 0.1 ? R(1.1, 1.8) : R(0.4, 0.95); c.fillStyle = 'rgba(255,248,228,' + R(0.4, 0.95) * (1 - y / 430) + ')'; c.beginPath(); if (r > 1.05) { for (let k = 0; k < 8; k++) { const a = k * 0.785, q = k & 1 ? r * 0.45 : r * 2; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } } else c.arc(x, y, r, 0, 6.3); c.fill(); } });
  const orb = (name, r, col, moon) => pic('orb' + name, -r * 5, -r * 5, r * 5, r * 5, 1, c => { QB.orb(c, 0, 0, r, col, moon); c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(0, 0, r, 0, 0, r * 5); g.addColorStop(0, '#000'); g.addColorStop(0.5, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-r * 5, -r * 5, r * 10, r * 10); });
  const ORBS = { gold: [34, '#f0c878'], sunset: [44, '#f09650'], dawn: [38, '#f2bd8c'], day: [31, '#f4e2b0'], night: [34, '#e8ecf4', true], blood: [46, '#e8845c', true] };
  // hour 0..6 (ZFS.hour): the sun comes up on the left at 3.6 and goes down on the right at 1.6, the moon takes the night
  const SUN = [[3.55, 90, 452], [4, 170, 316], [5, 318, 104], [6, 742, 176], [7, 800, 312], [7.6, 838, 452]], MOON = [[2.1, 96, 452], [3, 226, 104], [3.35, 560, 84], [3.75, 850, 452]];
  const along = (L, h) => { if (h < L[0][0] || h > L[L.length - 1][0]) return null; let i = 1; while (h > L[i][0]) i++; const [a, x, y] = L[i - 1], [b, X, Y] = L[i], u = (h - a) / (b - a); return [x + (X - x) * u, y + (Y - y) * (i === 1 ? Math.sin(u * 1.571) : i === L.length - 1 ? 1 - Math.cos(u * 1.571) : u)]; };
  const CLOUDS = [[60, 112, 250, 3, 5], [330, 70, 150, 5, 3.6], [560, 150, 290, 8, 5.4], [1020, 104, 230, 14, 4.8], [830, 208, 140, 4, 3], [250, 206, 170, 6, 3.4]];
  const cloud = ([, , w, sd], i) => pic('cloud' + i, -w * 0.62, -w * 0.52, w * 0.62, w * 0.1, 0.8, c => QB.cloud(c, 0, 0, w, { lite: '#fdf6e8', mid: '#dcd9dc', dark: '#a7acbd' }, sd));
  const bank = () => pic('bank', -40, -60, W + 40, 190, 0.6, c => { for (const [x, y, w, sd] of [[90, 74, 420, 2], [420, 50, 460, 5], [760, 78, 440, 8], [980, 60, 360, 12], [250, 120, 330, 15], [610, 128, 360, 18], [880, 140, 300, 21]]) QB.cloud(c, x, y, w, { lite: '#b4bbc2', mid: '#87919c', dark: '#5a6672' }, sd, { foot: false }); });

  // K: a look (ZFS.look), st: the level. Everything in it goes behind the play
  function sky(st, K) {
    const t = reduceMotion ? 0 : G.clock, h = (((st.hour || 0) % 6) + 6) % 6, g = ctx.createLinearGradient(0, 0, 0, Math.max(200, Math.min(H, K.gy))); K.sky.forEach((col, i) => g.addColorStop([0, 0.36, 0.72, 1][i], col)); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    const S = K.stars > 0.02 && stars(); if (S) { ctx.globalAlpha = K.stars * (0.86 + 0.08 * Math.sin(t * 1.7)); put(S.cv, S, 0, (K.gy - 330) * 0.1); ctx.globalAlpha = 1; }
    const A = air(); if (A) put(A.cv, A, 0, 0); const dy = (K.gy - 330) * 0.35;
    const m = along(MOON, h), s = along(SUN, h < 2 ? h + 6 : h), one = (name, p, a) => { const [r, col, moon] = ORBS[name], o = a > 0.02 && orb(name, r, col, moon); if (o) { ctx.globalAlpha = a; put(o.cv, o, p[0], p[1] + dy); ctx.globalAlpha = 1; } };
    if (m) one(K.red ? 'blood' : 'night', m, K.storm ? 0 : 1);
    if (s) { const q = h < 2 ? h + 6 : h, L = ['dawn', 'day', 'gold', 'sunset'], u = clamp(q - 4, 0, 3), i = Math.min(2, Math.floor(u)); one(L[i], s, 1); one(L[i + 1], s, u - i); }
    ctx.globalAlpha = 1 - 0.35 * K.stars; CLOUDS.forEach((d, i) => { const p = cloud(d, i); if (!p) return; const span = W + 460, x = ((d[0] + t * d[4]) % span + span) % span - 230; put(lit(p, K.key, (o, w, hh) => { o.fillStyle = rgbaOf(K.sky[2], 0.34); o.fillRect(0, 0, w, hh); o.fillStyle = rgbaOf(K.shade[0], Math.min(0.86, K.shade[1] * 1.35)); o.fillRect(0, 0, w, hh); }), p, x, d[1] + (K.gy - 330) * 0.16); }); ctx.globalAlpha = 1;
    if (K.storm > 0.02) { const p = bank(); if (p) { ctx.globalAlpha = K.storm; put(lit(p, K.key, (o, w, hh) => { o.fillStyle = rgbaOf(K.shade[0], 0.42); o.fillRect(0, 0, w, hh); }), p, Math.sin(t * 0.05) * 30, (K.gy - 330) * 0.1); ctx.globalAlpha = 1; } }
  }
  // night on a painted thing: most of it takes the light away, a little lies over it like air
  const shade = (o, w, h, K, k) => { if (K.shade[1] <= 0.01) return; o.globalCompositeOperation = 'multiply'; o.fillStyle = tMix('#ffffff', K.shade[0], Math.min(1, K.shade[1] * k * 1.25)); o.fillRect(0, 0, w, h); o.globalCompositeOperation = 'source-over'; o.fillStyle = rgbaOf(K.shade[0], K.shade[1] * k * 0.34); o.fillRect(0, 0, w, h); };
  const wash = (K, far, k) => (o, w, h) => { shade(o, w, h, K, k); const a = K.fog * far * 1.5, g = o.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgbaOf(K.haze, a * 0.7)); g.addColorStop(1, rgbaOf(K.haze, Math.min(0.9, a * 1.3))); o.fillStyle = g; o.fillRect(0, 0, w, h); };
  function land(st, K) {
    const V = Cam.view(), z = Cam.z, cx = V.x + V.w / 2 - 720;
    LAND.forEach((L, i) => {
      const k = 1 + (z - 1) * L.grow, x = W / 2 - cx * L.par * k, y = 330 + (K.gy - 330) * L.up, p = pic(L.id, L.x0, L.y0, L.x1, 34, L.q, c => { Quill.air = L.air; L.paint(c); }); if (!p) return;
      put(lit(p, K.key, wash(K, L.haze, 1)), p, x, y, k); if (K.lit > 0.05) for (const [n, X, Y, r, a] of PANES) if (n === i) { const f = F[L.id](X), q = glow('#ffc26a'); ctx.globalAlpha = K.lit * a; ctx.drawImage(q, x + (X - r) * k, y + (f + Y - r) * k, r * 2 * k, r * 2 * k); ctx.globalAlpha = 1; }
      if (y + 34 * k < H) { ctx.fillStyle = tMix(tMix('#6a6a42', K.shade[0], K.shade[1]), K.haze, Math.min(0.9, K.fog * L.haze * 1.9)); ctx.fillRect(-20, y + 33 * k, W + 40, H + 20 - y - 33 * k); }
    });
  }
  const glows = wipeable({}), glow = col => { let g = glows[col]; if (!g) { g = glows[col] = document.createElement('canvas'); g.width = g.height = 128; const o = g.getContext('2d'), q = o.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, rgbaOf(col, 0.95)); q.addColorStop(0.2, rgbaOf(col, 0.5)); q.addColorStop(0.5, rgbaOf(col, 0.15)); q.addColorStop(1, rgbaOf(col, 0)); o.fillStyle = q; o.fillRect(0, 0, 128, 128); Pictures.still(g); } return g; };
  // the yard. gust: how hard the wind drives the pump
  function yard(st, K, gust) {
    const V = Cam.view(), z = Cam.z, t = reduceMotion ? 0 : G.clock, X = x => (x - V.x) * z, Y = y => (y - V.y) * z, w = wash(K, 0.1, 0.8);
    const W0 = wheel(); if (W0 && Cam.see(PUMP[0], PUMP[1], 60)) { ctx.save(); ctx.translate(X(PUMP[0]), Y(PUMP[1])); ctx.rotate(t * gust); put(lit(W0, K.key, (o, a, b) => shade(o, a, b, K, 0.8)), W0, 0, 0, z); ctx.restore(); }
    // the weathercock on the barn's ridge swings with the gusts and never quite comes to rest
    const C0 = cock(); if (C0 && Cam.see(RIDGE[0], RIDGE[1], 50)) { ctx.save(); ctx.translate(X(RIDGE[0]), Y(RIDGE[1])); ctx.scale(Math.cos(0.45 + 0.5 * Math.sin(t * 0.31) + 0.22 * Math.sin(t * 1.7) * (0.4 + gust)), 1); put(lit(C0, K.key, (o, a, b) => shade(o, a, b, K, 0.8)), C0, 0, 0, z); ctx.restore(); }
    for (const q of YARD) { const p = pic(q.id, q.x0, 40, q.x1, 440, 1.12, c => { Quill.air = 0.1; q.paint(c); }); if (p && q.x1 > V.x && q.x0 < V.x + V.w) put(lit(p, K.key, w), p, X(0), Y(0), z); }
  }
  // the whole view once, for the painters: what only shows later in a night or a storm is asked for as well
  function all() { air(); stars(); CLOUDS.forEach(cloud); for (const n in ORBS) orb(n, ...ORBS[n]); wheel(); cock(); bank(); }
  return { pic, lit, put, sky, land, yard, all, glow, FALL, YARD, LAND, low, PUMP, RIDGE };
})();
