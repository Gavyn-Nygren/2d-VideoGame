/* Pip & Bo - 20-1 Volcano Dragon: the way up Dragon Peak and down again (Dec 2026).

   VDW() builds it once: one long world, x to the right, y down.
     f(x)      the height of the land (or, on the way down, of the lava river)        slope(x)   its angle
     lavas     [x0, x1, y]  pools and rivers you fall into (a "hot foot" and you are shot back out)
     tees      where Pip is hit from      rings   fire rings { x, y, a, v }      candles   [x, y]
     ramps     [lip, landing]  jumps on the way down      items   { k: 'rock' | 'spike' | 'geyser', x }
     gates     the three finish lines of the race
   The parts by x are in VDX. */
'use strict';

const VDX = { cart: 620, bold: 3500, bridge: [3562, 4420], lift: 4768, liftW: 192, cliff: 4968, liftTop: 2510, tub: 5600, bank: 7420, chain: 8668, winch: 9125, gong: [10290, 1466], guard: 9910, door: 10490, table: 10960, bed: 11240, tail: 11530, slide: 11760, g1: 19700, g2: 27300, g3: 34700, lip: 34940, pond: [35330, 35960], cake: 36560, end: 37400 };

let _vdw = null;
const VDW = () => _vdw || (_vdw = vdCourse());
function vdCourse() {
  const Q = {}, X = VDX;
  // up: the outline by hand
  const up = [[-800, 4540], [-300, 4580], [0, 4600], [300, 4604], [700, 4598], [1100, 4602], [1380, 4574], [1560, 4500], [1780, 4486], [1960, 4440], [2160, 4336], [2400, 4262], [2560, 4176], [2800, 4110], [3000, 4010], [3180, 3944], [3340, 3900], [3480, 3890], [3558, 3890], [3566, 4640], [4412, 4640], [4422, 3880], [4560, 3874], [4964, 3870], [4972, 2512], [5100, 2505], [5320, 2520], [5594, 2540],
    [5602, 2660], [5800, 2668], [5986, 2664], [5994, 3160], [6252, 3160], [6260, 2668], [6420, 2662], [6600, 2668], [6608, 3160], [6872, 3160], [6880, 2664], [7000, 2660], [7140, 2666], [7148, 3160], [7412, 3160], [7420, 2562], [7560, 2552], [7716, 2550], [7724, 3240], [8552, 3240], [8560, 2440], [8760, 2436], [8962, 2438], [8970, 1832], [9100, 1828], [9400, 1822], [9900, 1826], [10440, 1820], [10700, 1826], [11000, 1830], [11400, 1826], [11640, 1830]];
  // down: a steep river with waves and jumps in it. Everything here is measured from the start of its leg
  const legs = [
    { a: 11640, b: X.g1, m: 0.25, hills: [[500, 260, 26], [2050, 420, 40], [3950, 380, 46], [6100, 460, 52]], ramps: [[1500, 230, 50], [3250, 250, 62], [5150, 240, 50], [7050, 270, 70]], rocks: [760, 2480, 2610, 4080, 4700, 6091, 6200], spikes: [], geysers: [] },
    { a: X.g1, b: X.g2, m: 0.2, hills: [[600, 300, 30], [2400, 420, 44], [5200, 460, 50], [6500, 300, 36]], ramps: [[1700, 230, 56], [4200, 250, 60], [6050, 230, 50]], rocks: [1060, 3260, 7384], spikes: [600, 2600, 2840, 3800, 5260, 5560, 6960], geysers: [] },
    { a: X.g2, b: 36020, m: 0.26, hills: [[420, 260, 30], [2100, 420, 56], [3700, 420, 50], [5500, 420, 54], [6900, 360, 30]], ramps: [[1300, 260, 70], [2950, 280, 84], [4600, 270, 70], [6250, 280, 80]], rocks: [700, 2140, 3780, 5500], spikes: [], geysers: [2520, 4150, 5820] },
  ];
  Q.ramps = []; Q.items = []; const down = []; let y0 = 1830;
  for (const L of legs) {
    // (every 40 px, and right at the edges of each jump: its lip is a lip)
    const D = L.ramps.flatMap(([c, g]) => [c, c + 7, c + g - 7, c + g]), xs = [...Array(Math.ceil((L.b - L.a) / 40)).keys()].map(i => i * 40).filter(d => !D.some(e => Math.abs(e - d) < 14)).concat(D).sort((p, q) => p - q);
    for (const d of xs) {
      const x = L.a + d; let y = y0 + d * L.m * Math.min(1, 0.25 + d / 700); if (L !== legs[0]) y = y0 + d * L.m;
      for (const [c, w, h] of L.hills) if (Math.abs(d - c) < w) y -= h * (0.5 + 0.5 * Math.cos((d - c) / w * Math.PI));
      for (const [c, g, dr] of L.ramps) { if (d > c - 210 && d <= c) { const u = (d - c + 210) / 210; y -= 58 * u * u; } else if (d > c && d < c + g) y += 120 + dr * 0.5; if (d >= c + g) y += dr; }
      if (!(L === legs[2] && x > X.lip)) down.push([x, y]);
    }
    for (const [c, g] of L.ramps) Q.ramps.push([L.a + c, L.a + c + g]);
    for (const [k, l] of [['rock', L.rocks], ['spike', L.spikes], ['geyser', L.geysers]]) for (const c of l) Q.items.push({ k, x: L.a + c });
    const e = down[down.length - 1]; y0 = e[1] + (L.b - e[0]) * L.m;
  }
  Q.items.sort((a, b) => a.x - b.x); // the words over the buttons and the computer look for the first one ahead
  const last = down[down.length - 1], yl = last[1]; for (let i = 1; i <= 6; i++) { const q = down[down.length - 7 + i]; q[1] -= 62 * (i / 6) ** 2; }
  Q.home = yl + 190; Q.ramps.push([X.lip, X.pond[0]]);
  down.push([X.lip + 8, yl + 420], [X.pond[1] - 8, yl + 420], [X.pond[1], Q.home], [36200, Q.home - 8], [36700, Q.home], [37200, Q.home - 6], [38200, Q.home - 20]);
  // a table of heights every 6 px: round between the points and never past them (a cliff stays a cliff)
  const S = 6, x0 = -800, n = Math.ceil((38200 - x0) / S), tab = new Float32Array(n + 1), P = [...up, ...down.slice(1)], sl = P.map((p, k) => (k < P.length - 1 ? (P[k + 1][1] - p[1]) / Math.max(1, P[k + 1][0] - p[0]) : 0)), tg = P.map((p, k) => { const a = sl[k - 1], b = sl[k]; return !k || k === P.length - 1 || a * b <= 0 ? 0 : 2 * a * b / (a + b); });
  let i = 0; for (let k = 0; k <= n; k++) { const x = x0 + k * S; while (i < P.length - 2 && P[i + 1][0] < x) i++; const a = P[i], b = P[i + 1], h = Math.max(1, b[0] - a[0]), u = clamp((x - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u; tab[k] = (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * tg[i] + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * h * tg[i + 1]; }
  Q.f = x => { const q = clamp((x - x0) / S, 0, n - 1), k = Math.floor(q); return tab[k] + (tab[k + 1] - tab[k]) * (q - k); };
  Q.slope = x => Math.atan2(Q.f(x + 7) - Q.f(x - 7), 14); Q.up = up; Q.down = down;
  Q.lavas = [[3566, 4412, 4420], [5994, 6252, 2740], [6608, 6872, 2740], [7148, 7412, 2740], [7724, 8552, 2960]];
  Q.tees = [{ x: 7620, ring: [0] }, { x: 8780, ring: [1] }, { x: 9240, ring: [2] }];
  Q.rings = [{ x: 8060, y: 2230, a: -0.12, v: 1010 }, { x: 8838, y: 2150, a: -1.36, v: 1060 }, { x: 9560, y: 1560, a: -0.62, v: 1080 }];
  Q.gates = [X.g1, X.g2, X.g3];
  // candles: they fell off the cake on his way home, and lie all along the race
  const C = Q.candles = [], line = (n, xa, xb, h, arc = 0, base) => { for (let k = 0; k < n; k++) { const u = n > 1 ? k / (n - 1) : 0.5, x = xa + (xb - xa) * u; C.push([x, (base === undefined ? Q.f(x) : base) - h - Math.sin(u * Math.PI) * arc]); } };
  line(3, 860, 1160, 26); line(3, 1660, 1860, 26, 50); line(4, 2080, 2560, 26); line(3, 2720, 3000, 84); line(3, 3700, 4280, 30, 40, 3910); for (const [x, y] of [[4800, 3560], [4930, 3330], [4800, 3060], [4930, 2820]]) C.push([x, y]);
  line(3, 5120, 5420, 26, 40); line(2, 5720, 5830, 90); line(2, 6340, 6440, 90); line(2, 6940, 7010, 90); line(3, 7480, 7580, 26); line(3, 7860, 8300, 0, 60, 2290); C.push([8878, 1962], [9064, 1690]); line(3, 9320, 9480, 26); line(3, 9680, 10000, 0, 40, 1400); line(3, 10560, 10780, 26);
  Q.ramps.forEach(([a, b], k) => { const m = k === Q.ramps.length - 1 ? 7 : 4; for (let j = 0; j < m; j++) { const u = (j + 0.6) / m; C.push([a - 20 + (b - a + 60) * u, Q.f(a - 4) - 66 - Math.sin(u * Math.PI) * (k === Q.ramps.length - 1 ? 110 : 46)]); } });
  for (const it of Q.items) if (it.k === 'rock' && (it.x | 0) % 3 === 0) line(1, it.x, it.x, 104); Q.max = C.length;
  return Q;
}
