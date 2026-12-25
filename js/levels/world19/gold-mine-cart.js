/* Pip & Bo - 19-3 Gold Mine Cart (mode 'minecart'), rebuilt Dec 2026: one ride down through the Lucky Strike mine and out
   the other side of the mountain, with the biggest nugget in the West on board.

   Pip stands at the front of the cart with a pickaxe, Bo sits at the back with the points lever and the brake, the whole way.
     Pip  ▲ hop the whole cart (hold: higher), ▼ duck, action: swing the pick (rock piles, boards, gold in the walls, buckets)
     Bo   ▲ ▼ take the track that goes up / down at the next points (hold or tap), action: the brake
   The mine has three levels of track, GM.D apart, and points between them. Everything shows from afar: the way the cart will
   take is lit on the rails, gold lies where gold lies, and a track that ends has a red lamp and a stack of hay.
   The way (GMW, built once by gmCourse()): the yard and the plunge, Lantern Gallery, the Stamp Mill (brake for the hammers),
   Crystal Hall (all three levels), Echo Falls, the lift shaft (Bo lowers, Pip digs), the giant nugget (both together), the
   cave-in (it is right behind you), the trestle at sunset with its last leap, and the assay office's scales.
   Tracks: T = [{ k (level -1 0 1), a, b, end } or { link, f, t, a, b }]; GMW.y(tr, x) is the rail's height. raw(x) is level 0's.
   st.car = { x, y, v, vx, vy, rot, air, tr }; st.trail is where it has been: the gold wagon follows it, and so does the cart
   when it bounces off the hay and rolls back to the points. plan(st, lead) is what a good crew does: prompts and brain use it.
   The painters are in gold-mine-art.js, the drawing in gold-mine-draw.js. */
'use strict';

const GM = { D: 158, R: 300, g: 1500, vh: 575, brake: 620, front: 58, back: 56, tail: 116, pipX: 24, boX: -26, floor: 15, swing: 0.34, top: 640 };
const GM_X = { mouth: 1900, shaft: 28300, lode: 29700, out: 39600, lip: 43200, land: 44260, end: 45760 };
const GM_SHAFT = { d: 1780, l: -200, r: 150 };

/* ---------- the way ---------- */
function gmCourse() {
  const N = [[-900, 1200], [640, 1200], [1150, 1176], [1900, 1230], [2240, 1240], [3180, 1700], [3900, 1690], [4700, 1730], [5600, 1712], [6500, 1768], [7400, 1750], [8300, 1800], [9000, 1790], [9700, 1840], [10600, 1836], [11600, 1862], [12600, 1850], [13600, 1896], [14700, 1880], [15060, 1900], [15800, 2180], [16500, 2170], [17200, 2230], [18000, 2196],
    [18800, 2262], [19700, 2230], [20600, 2300], [21500, 2280], [22500, 2350], [23400, 2400], [24300, 2380], [25200, 2440], [26100, 2420], [27200, 2480], [27800, 2500], [28299, 2500], [28301, 2500 + GM_SHAFT.d], [29200, 4280], [30100, 4280], [30900, 4330], [31700, 4310], [32600, 4390], [33500, 4370], [34500, 4470], [35400, 4440], [36300, 4530], [37200, 4500], [38200, 4590], [39100, 4560],
    [39700, 4600], [40700, 4640], [41600, 4620], [42760, 4690], [GM_X.lip, 4560, 'lip'], [GM_X.land, 4700, 'land'], [44900, 4920], [45500, 4930], [47600, 4930]];
  const at = x => { let a = 0, b = N.length - 1; if (x <= N[0][0]) return 0; if (x >= N[b][0]) return b - 1; while (b - a > 1) { const m = (a + b) >> 1; if (N[m][0] <= x) a = m; else b = m; } return a; };
  const raw = x => { const i = at(x), A = N[i], B = N[i + 1], u = clamp((x - A[0]) / (B[0] - A[0]), 0, 1), d = B[1] - A[1]; if (B[2] === 'lip') return A[1] + d * u * u; if (B[2] === 'land') return A[1] + d * u; if (A[2] === 'land') return A[1] + d * (1 - (1 - u) * (1 - u)); return A[1] + d * (1 - Math.cos(u * Math.PI)) / 2; };
  const D = GM.D, R = GM.R, T = [], Q = { N, raw, T, gold: [], things: [], stamps: [], bats: [], folk: [] }, S = u => u * u * (3 - 2 * u);
  Q.y = (t, x) => raw(x) + D * (t.link ? t.f + (t.t - t.f) * S(clamp((x - t.a) / (t.b - t.a), 0, 1)) : t.k);
  // (at the lift shaft the way drops 1780 px within two: there only the side away from the drop counts, or the cart stands on its nose)
  Q.slope = (t, x) => { const y = Q.y(t, x), a = Q.y(t, x + 5) - y, b = y - Q.y(t, x - 5); return Math.atan2(Math.abs(a) > 60 ? b * 2 : Math.abs(b) > 60 ? a * 2 : a + b, 10); };
  const lane = (k, a, b, end = '') => T.push({ k, a, b, end, i: T.length }), link = (x, f, t, r = R) => T.push({ link: true, f, t, a: x, b: x + r, i: T.length });
  Q.on = (k, x) => T.find(t => !t.link && t.k === k && x >= t.a - 1 && x <= t.b + 1);
  // level 0, then the ways up and down from it
  lane(0, -900, 1080); lane(0, 1212, 7120, 'hay'); link(4150, 0, -1); lane(-1, 4450, 5700); link(5700, -1, 0); link(6180, 0, 1); lane(1, 6480, 7420); lane(1, 7556, 7980); link(7980, 1, 0); lane(0, 8280, 13560, 'hay');
  link(10800, 0, -1); lane(-1, 11100, 12700); link(12700, -1, 0); link(13120, 0, 1); lane(1, 13420, 14640); link(14640, 1, 0); lane(0, 14940, 17000); lane(0, 17170, 19880);
  link(16360, 0, -1); lane(-1, 16660, 17560); lane(-1, 17740, 18620); link(18620, -1, 0); link(17960, 0, 1); lane(1, 18260, 19940); link(19940, 1, 0); link(19260, 0, -1); lane(-1, 19560, 21240); link(21240, -1, 0); lane(0, 20060, 22260, 'hay'); link(20640, 0, 1); link(21700, 0, 1); lane(1, 20940, 22620); link(22620, 1, 0);
  lane(0, 22920, 27220, 'hay'); link(24260, 0, 1); lane(1, 24560, 25080); lane(1, 25230, 26020); link(26020, 1, 0); link(26500, 0, -1); lane(-1, 26800, 27500); link(27500, -1, 0); lane(0, 27800, 30860);
  lane(0, 31060, 34840); link(31560, 0, -1); lane(-1, 31860, 32560); lane(-1, 32760, 33440); link(33440, -1, 0); link(34160, 0, 1); lane(1, 34460, 35960); link(35960, 1, 0); lane(0, 36260, 37480); link(36860, 0, -1); lane(-1, 37160, 38560); lane(0, 37700, 39240); link(38560, -1, 0); lane(0, 39450, 40360); lane(0, 40580, 41560); link(41040, 0, 1); lane(1, 41340, 42240); link(42240, 1, 0); lane(0, 42540, GM_X.lip); lane(0, GM_X.land, 47600);
  for (const t of T) if (t.link) { t.to = Q.on(t.t, t.b); const f = Q.on(t.f, t.a); if (f) (f.outs || (f.outs = [])).push(t); t.must = !!f && f.b <= t.a + 1; } else t.outs = t.outs || []; for (const t of T) if (t.outs) t.outs.sort((p, q) => p.a - q.a);

  /* what lies on it. gold: rows (k, x, n, step), rows on a ramp, arcs over a hop */
  const nug = (tr, x, h, big) => Q.gold.push({ x, y: Q.y(tr, x) - h, tr, n: big ? 5 : 1, big, i: Q.gold.length }), row = (k, x, n, s = 46, h = 44) => { for (let i = 0; i < n; i++) nug(Q.on(k, x + i * s) || Q.on(k, x), x + i * s, h); }, ramp = (x, f, t, n = 5) => { const l = T.find(q => q.link && q.a === x && q.f === f && q.t === t); for (let i = 0; i < n; i++) nug(l, x + 50 + i * (R - 90) / (n - 1), 44); };
  const arc = (k, x0, x1, n = 5, h = 92) => { const t0 = Q.on(k, x0) || Q.on(k, x0 - 60); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; nug(t0, x0 + (x1 - x0) * u, 44 + h * 4 * u * (1 - u)); } }, put = (k, kind, x, o) => { const t = Q.on(k, x) || Q.on(k, x - 200) || Q.on(k, x + 200); Q.things.push(Object.assign({ kind, x, k, y: Q.y(t, x), i: Q.things.length }, o)); };
  row(0, 560, 5); arc(0, 1000, 1290, 5, 84); put(0, 'rock', 1590); row(0, 2420, 11, 60); // the yard, the plunge
  put(0, 'vein', 3480); put(0, 'beam', 3840); row(-1, 4500, 8); put(-1, 'vein', 5080); arc(-1, 5270, 5560, 5); ramp(4150, 0, -1); put(0, 'rock', 4760); row(0, 5120, 3); // Lantern Gallery
  ramp(6180, 0, 1); row(1, 6540, 6); put(1, 'rock', 7010); put(1, 'vein', 7240); arc(1, 7340, 7640, 5); row(0, 8330, 5); put(0, 'boards', 8720); put(0, 'vein', 9010); put(0, 'beam', 9300); put(0, 'rock', 9600); row(0, 9760, 4);
  Q.stamps.push(...[[0, 10260, 0], [-1, 11560, 0.4], [-1, 12180, 1.7], [1, 13900, 0], [1, 14360, 1.3]].map(([k, x, ph]) => ({ k, x, ph, y: Q.y(Q.on(k, x), x) }))); // the Stamp Mill
  ramp(10800, 0, -1); for (const x of [11330, 11860, 12420]) put(-1, 'bucket', x); row(-1, 11150, 3); row(-1, 11680, 3); row(-1, 11940, 3); row(-1, 12280, 2); put(-1, 'rock', 12600); put(0, 'rock', 11440); put(0, 'beam', 11900); put(0, 'rock', 12360); row(0, 11560, 3); ramp(13120, 0, 1); row(1, 13470, 7); row(1, 14040, 4); put(1, 'vein', 14540); row(0, 15180, 8, 70); put(0, 'boards', 15960);
  ramp(16360, 0, -1); row(-1, 16700, 7); arc(-1, 17500, 17800, 5); put(-1, 'gem', 18060); row(-1, 18180, 7); arc(0, 16940, 17230, 4); put(0, 'rock', 17480); row(0, 17560, 4); ramp(17960, 0, 1); put(1, 'gem', 18560); row(1, 18660, 5); put(1, 'rock', 19060); row(1, 19160, 7); put(1, 'gem', 19640); put(0, 'beam', 18500); row(0, 19000, 4); // Crystal Hall
  ramp(19260, 0, -1); row(-1, 19620, 5); put(-1, 'gem', 20020); row(-1, 20140, 6); put(-1, 'rock', 20620); put(-1, 'gem', 20800); row(-1, 20880, 6); arc(0, 19820, 20120, 4); put(0, 'gem', 20420); row(1, 21000, 6); put(1, 'rock', 21420); row(1, 21520, 4); ramp(21700, 0, 1); put(1, 'gem', 22200); row(1, 22300, 6); put(0, 'boards', 23060); put(0, 'vein', 23300);
  Q.bats.push({ x: 15560, k: 0 }, { x: 19420, k: -1, also: [0, 1] }, { x: 23000, k: 0 }); for (const x of [23800, 24960, 25500]) put(0, 'fall', x); // Echo Falls
  ramp(24260, 0, 1); row(1, 24600, 6); arc(1, 25000, 25310, 5); put(1, 'fall', 25540); row(1, 25640, 6); row(0, 24600, 3); put(0, 'rock', 25260); row(0, 26140, 3); put(0, 'fall', 26380); ramp(26500, 0, -1); put(-1, 'vein', 27060); row(-1, 27120, 6); row(0, 27820, 3); put(0, 'boards', 28010);
  row(0, 28640, 8); row(0, 29180, 4);
  put(0, 'drop', 30460); arc(0, 30780, 31130, 5); put(0, 'drop', 31340); ramp(31560, 0, -1); row(-1, 31880, 6); arc(-1, 32480, 32830, 5); put(-1, 'drop', 33060); row(-1, 33120, 6); put(0, 'drop', 32000); put(0, 'drop', 32420); put(0, 'drop', 32900); row(0, 33760, 4); // the cave-in
  ramp(34160, 0, 1); row(1, 34520, 5); put(1, 'beam', 34880); put(1, 'drop', 35240); row(1, 35340, 6); put(1, 'beam', 35760); put(0, 'drop', 34560); put(0, 'drop', 36460); ramp(36860, 0, -1); row(-1, 37200, 6); put(-1, 'drop', 37620); row(-1, 37720, 5); put(-1, 'beam', 38100); row(-1, 38180, 6); put(0, 'drop', 37260); put(0, 'drop', 38120); put(0, 'beam', 38500); arc(0, 39170, 39520, 5);
  row(0, 39840, 6, 60); arc(0, 40280, 40660, 5); ramp(41040, 0, 1); row(1, 41400, 5, 56); put(1, 'rock', 41800); row(1, 41880, 5, 56); row(0, 42640, 7, 60); for (let i = 0; i < 12; i++) { const u = (i + 0.7) / 12.4, x = GM_X.lip + 40 + u * (GM_X.land - GM_X.lip - 80); Q.gold.push({ x, y: 4560 - 44 - 250 * 4 * u * (1 - u) + u * 130, tr: Q.on(0, 43000), n: 1, sky: 1, i: Q.gold.length }); } row(0, 44420, 6, 60);
  Q.veins = [[230, 1], [520, -1], [1010, 1], [1250, -1], [1500, 1]].map(([d, s]) => ({ d, s })); Q.jam = 760; // the shaft: gold in its walls, and somebody's floor in the way

  /* the best way through: how much gold each choice leads to. Marks every set of points with best: -1 up, 0 on, 1 down */
  const sum = (t, a, b) => Q.gold.reduce((s, g) => (g.tr === t && g.x >= a && g.x < b ? s + g.n : s), 0) + (t.link ? 0 : Q.things.reduce((s, q) => (q.k === t.k && q.x >= a && q.x < b ? s + (GM_GOLD[q.kind] || 0) : s), 0)), memo = new Map();
  const val = (t, x) => {
    if (!t) return -99; const key = t.i + '|' + Math.round(x); if (memo.has(key)) return memo.get(key); let v; if (t.link) v = sum(t, t.a, t.b) + val(t.to, t.b); else {
      const L = t.outs.find(l => l.a >= x); if (L) { const all = t.outs.filter(l => Math.abs(l.a - L.a) < 2); let best = L.must && all.length === 1 ? -999 : t.b > L.a + 1 ? val(t, L.a + 3) : -999, dir = 0; for (const l of all) { const w = val(l, l.a); if (w > best) { best = w; dir = Math.sign(l.t - l.f); } } for (const l of all) l.best = dir; v = sum(t, x, L.a) + best; }
      else { const n = T.find(q => !q.link && q.k === t.k && q.a > t.b && q.a - t.b < 1200), g = Q.gold.reduce((s, q) => (q.tr === t && q.x >= x ? s + q.n : s), 0) + Q.things.reduce((s, q) => (q.k === t.k && q.x >= x && q.x <= t.b ? s + (GM_GOLD[q.kind] || 0) : s), 0); v = t.end === 'hay' ? -60 : n && Math.abs(t.b - GM_X.lip) < 2 || n && n.a - t.b < 330 ? g + val(n, n.a) : g + (Q.on(t.k + 1, t.b + 120) ? val(Q.on(t.k + 1, t.b + 120), t.b + 120) - 8 : 0); } }
    memo.set(key, v); return v;
  };
  Q.max = Math.round(val(T[0], 0)) + Q.veins.length * GM_GOLD.vein;

  /* the places */
  Q.places = [[-900, 'The Lucky Strike Mine', 'Bring home the gold'], [3240, 'Lantern Gallery'], [9900, 'The Stamp Mill', 'Mind the hammers'], [16000, 'Crystal Hall'], [23560, 'Echo Falls'], [28240, 'The Deep Shaft', 'Bo lowers, Pip digs'], [28900, 'The Mother Lode'], [39640, 'The Old Trestle'], [44700, 'Nugget Town']];
  Q.cruise = x => { const L = [[-900, 0], [200, 250], [1300, 320], [3200, 330], [9700, 330], [15000, 360], [16200, 400], [22600, 400], [23500, 350], [27600, 330], [28300, 260], [30100, 470], [31500, 500], [34500, 520], [39000, 540], [40600, 540], [42700, 620], [44300, 520], [45000, 420], [47000, 400]]; let i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; return L[i][1] + (L[i + 1][1] - L[i][1]) * clamp((x - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1); };
  Q.back = [30040, 34040, 36400];                  // where the ride goes on after the cave-in caught it
  gmLand(Q); return Q;
}
const GM_GOLD = { vein: 5, bucket: 5, gem: 6 };
let _gmw = null;
const GMW = () => _gmw || (_gmw = gmCourse());

(() => {
  const LV = LEVELS.find(l => l.name === 'Gold Mine Cart');
  for (const k of ['map', 'rooms', 'jobs', 'jobOf', 'jobSwap', 'legend', 'tip', 'roomWord', 'howTo']) delete LV[k];
  Object.assign(LV, {
    mode: 'minecart', outfit: 'goldminers', ownStep: true, ownHUD: true, noFalls: true, noTiles: true, big: true, drawn: true, loadScene: 'w19gold', recordName: 'Gold Mine Cart 2', cam: { zoom: 0.98, min: 0.6, leash: false }, act: { label: 'pick', labels: ['pick', 'brake'] },
    get map() { const r = '.'.repeat(1600), L = Array(176).fill(r); L[39] = '..12' + '.'.repeat(1596); return L; },
    legend: { pip: '<kbd>W</kbd> hop <kbd>S</kbd> duck <kbd>F</kbd> swing the pick', bo: '<kbd>↑</kbd> take the upper track <kbd>↓</kbd> take the lower track <kbd>/</kbd> hold to brake' },
    howTo: ['Bo picks the track: gold up there? Go up!', 'Pip hops gaps, ducks beams and smashes rocks.', 'Brake for the big hammers.'],
    tip: 'Look ahead and call it out. A red lamp means the track ends.',
  });
})();
// a digger's hat with a light on it: Pip's is straw with a candle, Bo's is tin with a lamp
defineOutfitPart('gmhat', { layer: 'head', lift: 8, draw(c, o) { const g = c.g, f = c.face >= 0 ? 1 : -1, t = c.t || 0, k = Math.sin(t * 17) * 0.7; g.save(); g.translate(0, 0.4); g.rotate(f * 0.05); g.fillStyle = '#1c1a36'; g.beginPath(); g.ellipse(0, -24.6, o.tin ? 13.4 : 16, 3.4, 0, 0, 6.3); g.fill(); g.fillStyle = o.col; g.beginPath(); g.ellipse(0, -25, o.tin ? 12.2 : 14.8, 2.3, 0, 0, 6.3); g.fill(); g.beginPath(); if (o.tin) { g.moveTo(-9.4, -25); g.bezierCurveTo(-9.6, -35, 9.6, -35, 9.4, -25); } else { g.moveTo(-9, -25); g.quadraticCurveTo(-9.4, -34, -4, -33.4); g.quadraticCurveTo(0, -30.4, 4, -33.6); g.quadraticCurveTo(9.6, -34, 9, -25); } g.closePath(); ofFillStroke(g, o.col, '#1c1a36', 1.3); g.fillStyle = o.band; g.fillRect(-9, -27.6, 18, 2.4); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(f * 3, -30.6, 2.6, 1.2, -0.3 * f, 0, 6.3); g.fill(); const x = f * 9.4; const l = g.createRadialGradient(x, -31, 0.5, x, -31, 10); l.addColorStop(0, 'rgba(255,230,150,0.75)'); l.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = l; g.fillRect(x - 10, -41, 20, 20); if (o.tin) { ofCircle(g, x - f, -29, 3.4); ofFillStroke(g, '#d8a84a', '#1c1a36', 1.1); ofCircle(g, x - f * 0.4, -29, 2); g.fillStyle = '#fff4c0'; g.fill(); } else { g.fillStyle = '#fff4dc'; g.fillRect(x - 1.7, -31, 3.4, 6); g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(x - 1.8, -31); g.quadraticCurveTo(x - 1.2, -35, x + k, -37); g.quadraticCurveTo(x + 1.6, -34, x + 1.8, -31); g.fill(); g.fillStyle = '#fff6b8'; ofCircle(g, x, -31.8, 1); g.fill(); } g.restore(); } });
defineOutfit('goldminers', { pip: [['gmhat', { col: '#d8c08a', band: '#9c4236' }], ['overalls', { col: '#46606c' }], ['neckerchief', { col: '#b8483c', dots: '#f4e6cc' }]], bo: [['gmhat', { col: '#c2c8d4', band: '#5a6070', tin: true }], ['neckerchief', { col: '#ffd23f' }], ['belt', { col: '#5a3418', buckle: '#ffd23f' }]] });
Object.assign(Sfx.extra, {
  gmClack() { this.noise(0.035, { f: 1500, to: 600, vol: 0.02 }); this.noise(0.035, { f: 1300, to: 500, vol: 0.016, at: 0.07 }); },
  gmPick() { this.noise(0.07, { f: 1500, to: 3400, vol: 0.035 }); },
  gmSmash() { this.noise(0.22, { f: 900, to: 160, vol: 0.13 }); this.tone(130, 0.14, 'triangle', 0.09, 60); this.noise(0.05, { f: 3800, to: 2000, vol: 0.04 }); },
  gmDing(k = 0) { const f = [784, 880, 988, 1175, 1319, 1568][k % 6]; this.tone(f, 0.09, 'triangle', 0.035); this.tone(f * 2, 0.12, 'sine', 0.018, null, 0.02); },
  gmVein() { this.tone(1568, 0.16, 'triangle', 0.05); this.tone(2093, 0.26, 'triangle', 0.045, null, 0.06); this.noise(0.1, { f: 2600, to: 900, vol: 0.06 }); },
  gmGem(k = 0) { for (const [i, f] of [523, 659, 784, 1047].entries()) this.tone(f * [1, 1.122, 1.335, 1.5][k % 4], 0.7, 'sine', 0.035, null, i * 0.05); },
  gmHop() { this.tone(210, 0.16, 'triangle', 0.05, 380); this.noise(0.08, { f: 600, to: 1400, vol: 0.03 }); },
  gmLand() { this.noise(0.13, { f: 460, to: 130, vol: 0.1 }); this.tone(95, 0.13, 'triangle', 0.08, 55); },
  gmPoints() { this.tone(330, 0.05, 'square', 0.022, 250); this.noise(0.05, { f: 2400, to: 900, vol: 0.045 }); },
  gmBrake() { this.noise(0.12, { f: 4200, to: 3300, vol: 0.02 }); },
  gmBonk() { this.tone(150, 0.12, 'triangle', 0.09, 70); this.noise(0.1, { f: 600, to: 200, vol: 0.07 }); },
  gmHay() { this.noise(0.4, { f: 1500, to: 500, vol: 0.1 }); this.tone(180, 0.3, 'triangle', 0.06, 90); },
  gmBoing() { this.tone(140, 0.5, 'triangle', 0.09, 520); this.tone(210, 0.4, 'sine', 0.05, 780, 0.05); },
  gmStamp() { this.tone(72, 0.24, 'triangle', 0.15, 38); this.noise(0.16, { f: 380, to: 90, vol: 0.12 }); this.tone(640, 0.09, 'square', 0.012, 480); },
  gmBats() { for (let i = 0; i < 6; i++) this.tone(2300 + (i * 577) % 900, 0.05, 'triangle', 0.016, 1900, i * 0.06); this.noise(0.4, { f: 900, to: 1700, vol: 0.03 }); },
  gmSplash() { this.noise(0.5, { f: 2200, to: 500, vol: 0.09 }); },
  gmRope() { this.noise(0.05, { f: 700, to: 400, vol: 0.02 }); this.tone(220, 0.04, 'triangle', 0.016, 190); },
  gmCrack() { this.noise(0.16, { f: 2600, to: 300, vol: 0.14 }); this.tone(90, 0.3, 'triangle', 0.1, 45); },
  gmRumble() { this.noise(1.3, { f: 150, to: 70, vol: 0.18 }); this.tone(46, 1.2, 'triangle', 0.09, 34); },
  gmBig() { for (const [i, f] of [262, 330, 392, 523, 659].entries()) this.tone(f, 0.9, 'triangle', 0.05, null, i * 0.07); this.tone(65, 0.6, 'triangle', 0.16, 38); },
  gmTweet() { this.tone(2700, 0.06, 'sine', 0.02, 3300); this.tone(3000, 0.07, 'sine', 0.02, 2500, 0.08); },
  gmYeehaw() { for (const f of [392, 494, 587]) this.tone(f, 0.8, 'square', 0.014, f * 1.02); this.noise(0.9, { f: 500, to: 1700, vol: 0.05 }); },
});

MODES.minecart = {
  medals: { bronze: 'Bring the big nugget home', goals: [{ key: 'time', gold: 220, silver: 340 }, { key: 'oops', gold: 6, silver: 16, word: 'bump', words: 'bumps' }, { key: 'gold', gold: 0.6, more: true, pct: true, word: 'the gold' }] },
  medalValues: () => ({ oops: G.mst.oops, gold: Math.min(1, G.mst.got / GMW().max) }),
  setup(st) {
    const Q = GMW(), x = this.testX || 150; Object.assign(st, { t: 0, oops: 0, got: 0, shown: 0, phase: 'ride', pt: 0, place: 0, aim: 0, aimT: 0, d: 0, trail: [], bits: [], fire: [], slowT: 0, wet: 0, wheel: 0, clack: 0, ding: 0, dingT: 0, look: '', nug: 0, cp: 0, seen: {}, bird: 0, cave: { on: false, x: 0, v: 0, back: 0 },
      car: { x, y: Q.raw(x), v: 0, vx: 0, vy: 0, rot: 0, air: false, airT: 0, bob: 0, sq: 0, tr: Q.on(0, x), way: null }, wag: { x: x - GM.tail, y: Q.raw(x), rot: 0 }, who: [0, 1].map(k => ({ k, duck: 0, br: 0, swing: 0, cool: 0, stun: 0, mood: '', moodT: 0, pull: 0, face: 1 })),
      gold: Q.gold.map(() => 0), th: Q.things.map(() => ({ done: 0, hp: 1, fall: 0 })), stamps: Q.stamps.map(() => ({ down: false, hit: 0 })), bats: Q.bats.map(() => ({ x: 0, t: 0, hit: 0 })), sh: { d: 0, v: 0, jam: 2, veins: Q.veins.map(() => 0), bump: 0 }, lode: { pick: 0, crank: 0, t: 0, fall: 0 }, bent: {}, folkT: 0 });
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); const c = st.car; if (this.testX) { c.v = 340; while (Q.places[st.place + 1] && Q.places[st.place + 1][0] < x) st.place++; if (x > 30000) { st.nug = 1; this.quake(st); } if (x > GM_X.out) st.cave.on = false; }
    this.lay(st, x); this.camera(st, 0, true); this.mirror(st);
  },
  // the trail behind a cart that has just been put down at x
  lay(st, x, from) { const Q = GMW(), c = st.car, t0 = c.tr; st.trail = []; for (let X = x - 900; X <= x; X += 8) { const t = from !== undefined && X < from ? null : Q.on(t0 && !t0.link ? t0.k : 0, X) || t0, y = t ? Q.y(t, Math.max(X, from === undefined ? X : from)) : Q.y(t0, from); st.trail.push({ d: X - x, x: X, y, r: t ? Q.slope(t, X) : 0, t: t || t0 }); } st.d = 0; this.wagon(st); },
  sample(st, d) { const L = st.trail; let a = 0, b = L.length - 1; if (b < 1) return { x: st.car.x, y: st.car.y, r: 0, t: st.car.tr }; if (d >= L[b].d) return L[b]; if (d <= L[0].d) return L[0]; while (b - a > 1) { const m = (a + b) >> 1; if (L[m].d <= d) a = m; else b = m; } const p = L[a], q = L[b], u = (d - p.d) / Math.max(0.001, q.d - p.d); return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, r: p.r + (q.r - p.r) * u, t: p.t }; },
  mark(st, dx, dy) { const c = st.car, L = st.trail; st.d += Math.hypot(dx, dy); if (!L.length || st.d - L[L.length - 1].d > 7) { L.push({ d: st.d, x: c.x, y: c.y, r: c.rot, t: c.air ? null : c.tr }); if (L.length > 420) L.splice(0, 60); } },
  wagon(st) { if (st.phase === 'shaft') { Object.assign(st.wag, { x: st.car.x - GM.tail, y: st.car.y, rot: 0 }); return; } const w = this.sample(st, st.d - GM.tail); Object.assign(st.wag, { x: w.x, y: w.y, rot: w.r }); },
  cruise(x) { return GMW().cruise(x); },
  stampH(s, t) { const q = (t + s.ph) % 2.9; return q < 1.8 ? 0 : q < 1.9 ? (q - 1.8) * 10 : q < 2.35 ? 1 : 1 - (q - 2.35) / 0.55; },
  stampOpen(s, a, b) { const q = (((G.mst.t + a + s.ph) % 2.9) + 2.9) % 2.9; return q + (b - a) < 1.8 || q > 2.76; }, // is the hammer up from a to b seconds from now?
  // the next set of points on the cart's own track: { a, all, best, must }
  points(c) { const t = c.tr; if (!t) return null; if (t.link) return t.to ? this.points({ tr: t.to, x: t.b }) : null; const L = t.outs.find(l => l.a > c.x - 2); return L ? { a: L.a, all: t.outs.filter(l => Math.abs(l.a - L.a) < 2), best: L.best, must: t.b <= L.a + 1, t } : null; },
  // what a good crew does right now (lead: seconds earlier, for the prompts)
  plan(st, lead = 0) {
    const Q = GMW(), c = st.car, v = Math.max(c.v, 60), o = { aim: 0, brake: false, hop: false, pick: false, duck: false, down: false, dig: false, turn: false, why: '' }; if (st.phase === 'shaft') { const s = st.sh, n = Q.veins.findIndex((q, i) => st.sh.veins[i] < 2 && q.d > s.d - 40); const near = n >= 0 && Math.abs(Q.veins[n].d - s.d) < 34, jam = s.jam > 0 && s.d > Q.jam - 6; o.pick = near || jam; o.down = !near && !jam; o.why = jam ? 'jam' : near ? 'gold' : ''; return o; }
    if (st.phase === 'lode') { o.pick = o.brake = st.lode.t > 1.2 && !st.lode.fall; return o; } if (st.phase !== 'ride') return o; const reach = v * lead;
    const P = this.points(c); if (P && !P.must && P.a - c.x < v * (1.1 + lead) + 60) o.aim = P.best; const same = q => Math.abs(q.y - c.y) < 70;
    Q.stamps.forEach(s => { const d = s.x - 46 - (c.x + GM.front); if (d < -6 || d > 520 || !same(s)) return; const stop = c.v * c.v / (2 * GM.brake), gone = 104 + GM.front + GM.back, t1 = c.v > 120 ? d / v : Math.sqrt(2 * Math.max(0, d) / 640), t2 = c.v > 120 ? (d + gone) / v : Math.sqrt(2 * (d + gone) / 560); if (!this.stampOpen(s, t1 - 0.04, t2 + 0.06) && d < stop + 60 + reach) { o.brake = true; o.why = 'stamp'; } });
    if (c.x > GM_X.end - c.v * c.v / (2 * GM.brake) - 50 - reach * 0.6) { o.brake = c.v > 24 || c.x > GM_X.end - 70; o.why = 'end'; } if (c.air) { if (c.vy < 0) o.hop = true; } // hold the button: a full hop
    const t = c.tr; if (!c.air && t && !t.link && !t.end && t.b - c.x < v * 0.085 + 22 + reach && t.b - c.x > -8 && !t.outs.some(l => l.a >= c.x && l.must)) o.hop = !(t.b - c.x > GM.front && t.outs.some(l => l.a > c.x && l.best && l.a < t.b));
    Q.things.forEach((q, i) => {
      const s = st.th[i]; if (s.done || q.x < c.x - 80 || q.x > c.x + 700) return; const dx = q.x - c.x, up = q.kind === 'vein' || q.kind === 'bucket' || q.kind === 'gem'; if (Math.abs(q.y - c.y) > (c.air ? 130 : 70)) return;
      if (up) { if (dx < 96 + v * 0.05 + reach && dx > 0) o.pick = true; } else if (q.kind === 'beam' || q.kind === 'fall') { if (dx - GM.pipX < v * 0.2 + 16 + reach && dx - GM.pipX > -34) o.duck = true; } else if (dx - GM.front < 44 + v * 0.13 + reach && dx > 20) o.pick = true;
    });
    st.bats.forEach(b => { if (b.t && !b.hit && b.x - c.x - GM.pipX < (v + 240) * (0.24 + lead) && b.x - c.x > -120) o.duck = true; }); return o;
  },
  oopsie(st, w, x, y, n = 0, col = '#ffe08a') { st.oops++; FX.word(w, x, y, col, 28); fxShake(0.14); if (n) this.spill(st, n); },
  spill(st, n) { n = Math.min(n, st.got); st.got -= n; for (let i = 0; i < Math.min(8, n); i++) st.bits.push({ x: st.wag.x, y: st.wag.y - 46, vx: _fxR(-190, 160), vy: _fxR(-420, -200), t: 0, off: 1 }); },
  take(st, n, x, y) { st.got += n; const m = Math.min(10, n); for (let i = 0; i < m; i++) st.bits.push({ x: x + _fxR(-14, 14), y: y + _fxR(-14, 14), x0: x, y0: y, t: -i * 0.035, k: _fxR(60, 130) }); st.ding = st.dingT > 0 ? st.ding + 1 : 0; st.dingT = 0.5; Sfx.play('gmDing', st.ding); },
  mood(st, m, s = 1) { for (const w of st.who) { w.mood = m; w.moodT = s; } },

  step(dt) {
    const st = G.mst, Q = GMW(), c = st.car, ps = G.players, a = st.who[0], b = st.who[1]; st.t += dt; st.pt += dt; if (st.slowT > 0) { st.slowT -= dt; if (st.slowT <= 0) G.slow = 1; } st.dingT -= dt; st.wet = Math.max(0, st.wet - dt); st.aimT -= dt;
    let jump = false, pick = false, crank = false; const free = st.phase === 'ride' || st.phase === 'shaft' || st.phase === 'lode';
    for (const p of ps) { const w = st.who[p.id], act = p.pendingAct, j = p.pendingJump; p.pendingAct = p.pendingJump = false; w.stun = Math.max(0, w.stun - dt); w.moodT -= dt; if (w.moodT <= 0) w.mood = ''; w.cool -= dt; w.pull = Math.max(0, w.pull - dt * 4); if (!free || w.stun > 0) continue; if (p.id === 0) { if (j) st.buf = 0.13; if (act) pick = true; } else { if (act) crank = true; if (p.input.up || p.input.jump || j) { st.aim = -1; st.aimT = 0.55; } else if (p.input.down) { st.aim = 1; st.aimT = 0.55; } } }
    if (st.aimT <= 0) st.aim = 0; if (st.aim !== st.aim0) { st.aim0 = st.aim; b.pull = 1; if (st.phase === 'ride') Sfx.play('gmPoints'); }
    st.buf = Math.max(0, (st.buf || 0) - dt); jump = st.buf > 0; const I = ps[0].input, J = ps[1].input; a.duck = approach(a.duck, st.phase === 'ride' && I.down && a.stun <= 0 ? 1 : 0, dt * 9); b.br = approach(b.br, st.phase === 'ride' && J.act && b.stun <= 0 ? 1 : 0, dt * (J.act ? 7 : 9));
    if (a.swing > 0) a.swing = Math.max(0, a.swing - dt); if (pick && a.swing <= 0 && a.cool <= 0 && a.duck < 0.6) { a.swing = GM.swing; a.cool = GM.swing + 0.05; a.hit = false; Sfx.play('gmPick'); }
    c.bob *= Math.exp(-dt * 7); c.sq = approach(c.sq, 0, dt * 1.6);
    const F = { ride: 'ride', back: 'rollBack', boing: 'boing', shaft: 'shaft', lode: 'lodeStep', caught: 'caughtStep', won: 'wonStep' }[st.phase]; this[F](st, dt, { jump, hold: I.jump || I.up, crank });
    this.wagon(st); this.things(st, dt); this.cavein(st, dt); this.bitsStep(st, dt); st.wheel += (st.phase === 'back' ? -st.bv : c.air ? c.v : st.phase === 'ride' || st.phase === 'won' ? c.v : 0) * dt;
    if (c.x > GM_X.out + 100 && c.x < GM_X.lip) { // the old trestle falls down behind them, but never the run-up to a hole they still have to jump
      const h = Q.T.find(t => !t.link && !t.end && !t.outs.some(l => l.must) && t.b > c.x - 340 && t.b < c.x + 420 && !Q.T.some(u => u.a <= t.b + 1 && u.b > t.b + 1 && Math.abs(Q.y(u, t.b) - Q.y(t, t.b)) < 4)); st.brk = Math.max(st.brk || 0, Math.min(c.x - 340, h && !(c.x > h.b + 200 && !c.air && st.phase === 'ride') ? h.b - 440 : 1e9)); }
    const pl = Q.places[st.place + 1]; if (pl && c.x > pl[0]) { st.place++; HUD.chapter(pl[1], pl[2] || ''); } if (!st.named && st.t > 0.05) { st.named = true; HUD.chapter(Q.places[st.place][1], Q.places[st.place][2] || ''); }
    this.camera(st, dt, false); this.mirror(st);
  },
  mirror(st) { for (const p of G.players) { const c = st.car; p.x = c.x + (p.id ? GM.boX : GM.pipX) - p.w / 2; p.y = c.y - (p.id ? 33 : 37) - p.h; p.vx = c.vx; } },
  go(st, ph) { st.phase = ph; st.pt = 0; },

  ride(st, dt, q) {
    const Q = GMW(), c = st.car, br = st.who[1].br, x0 = c.x;
    if (!c.air) {
      const t = c.tr, a = Q.slope(t, c.x), want = this.cruise(c.x) + 330 * Math.sin(a); if (br > 0.1) c.v = Math.max(0, c.v - GM.brake * br * dt); else c.v = approach(c.v, Math.max(120, want), (c.v < want ? (c.v < 220 ? 620 : 330) : 210) * dt);
      if (st.pt < 1.2 && st.t < 2 && !this.testX) c.v = Math.min(c.v, 120 * Math.max(0, st.t - 0.8)); c.vx = c.v * Math.cos(a); c.vy = c.v * Math.sin(a); let x = c.x + c.vx * dt, n = t;
      // points: the lever decides, unless there is only one way
      if (!t.link) { const L = t.outs.find(l => l.a > c.x - 0.01 && l.a <= x); if (L) { const all = t.outs.filter(l => Math.abs(l.a - L.a) < 2), on = t.b > L.a + 1, w = all.find(l => Math.sign(l.t - l.f) === st.aim) || (on ? null : all[0]); if (w) { n = w; Sfx.play('gmPoints'); FX.sparks(x, c.y, 8, '#ffe08a', -1.57, 1, 240); c.bob = 0.8; } } } if (n.link && x >= n.b) n = n.to; c.tr = n;
      if (q.jump) { this.hop(st, a); }
      else if (!n.link && x > n.b - (n.end ? GM.front + 18 : 0)) { if (n.end) return this.hay(st, n); c.air = true; c.airT = 0; c.coy = 0.07; c.vy = Math.min(c.vy, 60); c.x = x; if (Math.abs(n.b - GM_X.lip) < 2) this.leap(st, false); }
      else { const y = Q.y(n, x); c.x = x; c.y = y; c.rot += clamp(Q.slope(n, x) - c.rot, -dt * 9, dt * 9); if (br > 0.2 && c.v > 40) { st.brS = (st.brS || 0) - dt; if (st.brS <= 0) { st.brS = 0.1; Sfx.play('gmBrake'); } for (const s of [-30, 30]) if (Math.random() < dt * 60) FX.sparks(c.x + s, c.y - 2, 1, Math.random() < 0.5 ? '#ffe08a' : '#ff9a4a', 3.6, 0.5, 120 + c.v * 0.5); } }
      st.clack += c.v * dt; if (st.clack > 150) { st.clack = 0; if (c.v > 60) Sfx.play('gmClack'); } if (c.v > 440 && Math.random() < dt * 26) FX.sparks(c.x - 30, c.y - 2, 1, '#ffd76a', 3.4, 0.4, 260);
    } else {
      c.airT += dt; if (c.coy > 0) { c.coy -= dt; if (q.jump) { this.hop(st, 0); } } if (c.vy < -180 && !q.hold && c.hop && !c.big) c.vy *= Math.exp(-dt * 11); const y0 = c.y, g = c.g || GM.g; c.vy += g * dt; c.x += c.vx * dt; c.y += c.vy * dt; const tip = c.big ? clamp(c.vy / 1500, -0.35, 0.3) : clamp(c.vy / 2600, -0.2, 0.24); c.rot += clamp(tip - c.rot, -dt * 2.4, dt * 2.4);
      // points passed in the air still count
      for (const t of Q.T) if (t.link && t.a > x0 && t.a <= c.x && Math.sign(t.t - t.f) === st.aim && Math.abs(Q.y(t, t.a) - c.y) < 170) c.way = t;
      let best = null; for (const t of Q.T) { if (c.x < t.a || c.x > t.b) continue; if (c.way && c.x < c.way.b && t !== c.way && !t.link) continue; const y = Q.y(t, c.x), py = Q.y(t, c.x - c.vx * dt); if (c.y >= y && y0 <= py + 3 && (!best || y < best.y)) best = { t, y }; }
      if (best) this.land(st, best.t, best.y); else { const low = Math.max(...[-1, 0, 1].map(k => (Q.on(k, c.x) ? Q.raw(c.x) + k * GM.D : -1e9))), pit = Q.raw(c.x) + (Q.on(1, c.x - 340) || Q.on(1, c.x + 340) ? GM.D : 0) + 96; if (c.y > Math.max(low + 100, pit)) this.net(st); }
    }
    this.mark(st, c.x - x0, 0); if (c.x > GM_X.shaft - 4 && st.sh.d === 0 && c.x < GM_X.shaft + 60) { Object.assign(c, { x: GM_X.shaft - 2, y: Q.raw(GM_X.shaft - 10), v: 0, vx: 0, rot: 0, air: false }); st.sh.d = 0.01; this.go(st, 'shaft'); Sfx.play('gmLand'); fxShake(0.12); }
    if (c.x > GM_X.lode && !st.nug) { c.x = GM_X.lode; c.v = 0; c.vx = 0; c.air = false; c.y = Q.raw(c.x); c.rot = 0; this.go(st, 'lode'); Sfx.play('gmLand'); this.mood(st, 'wow', 2); }
    if (c.x > GM_X.end - 100 && c.v < 12 && !c.air && c.x < GM_X.end + 260) this.win(st, 'Perfect stop!'); else if (c.x > GM_X.end + 290) { c.x = GM_X.end + 290; c.v = 0; this.oopsie(st, 'FWUMP!', c.x + 60, c.y - 100); FX.leaves(c.x + 90, c.y - 40, 40, ['#ffe08a', '#e8b84a', '#c8923a']); Sfx.play('gmHay'); this.win(st, ''); }
  },
  hop(st, a) { const c = st.car; st.buf = 0; if (!c.air) c.vx = Math.max(c.v * Math.cos(a), 90); Object.assign(c, { air: true, airT: 0, hop: true, coy: 0, vy: -GM.vh + Math.max(0, c.v * Math.sin(a)) * 0.25 + Math.min(0, c.v * Math.sin(a)) * 0.3, g: 0, big: false, way: null }); if (c.x > GM_X.lip - 260 && c.x < GM_X.lip + 80) { this.leap(st, true); return; } Sfx.play('gmHop'); FX.dust(c.x - 30, c.y, 0, 4); },
  // the last leap: with a hop in it, it carries all the way over
  leap(st, hop) { const c = st.car, Q = GMW(), dx = GM_X.land + 150 - c.x, g = 620; if (!hop) { c.g = GM.g; for (const w of st.who) { w.mood = 'scared'; w.moodT = 2; } return; } const vx = Math.max(560, c.v), T = dx / vx, dy = Q.raw(GM_X.land + 150) - c.y; Object.assign(c, { air: true, airT: 0, big: true, g, vx, vy: dy / T - g * T / 2, hop: true }); G.slow = 0.62; st.slowT = 1.9; FX.word('YEEHAW!', c.x + 40, c.y - 150, C.gold, 46); Sfx.play('gmYeehaw'); this.mood(st, 'joy', 3); FX.sparks(c.x, c.y, 26, '#ffd76a', 3.4, 0.7, 420); },
  land(st, t, y) {
    const Q = GMW(), c = st.car, a = Q.slope(t, c.x), hard = c.vy, big = c.big; Object.assign(c, { air: false, y, tr: t, vy: 0, hop: false, big: false, way: null, g: 0, v: Math.max(140, c.vx * Math.cos(a) + hard * Math.sin(a) * 0.6) }); c.v = Math.min(c.v, GM.top); c.rot = a + clamp(c.rot - a, -0.2, 0.2); if (c.airT < 0.12) return; c.bob = 1.4; c.sq = Math.min(0.3, hard / 2600); Sfx.play('gmLand'); FX.dust(c.x - 30, y, 0, 5); FX.dust(c.x + 34, y, 0, 5); fxShake(clamp(hard / 5200, 0.04, big ? 0.3 : 0.18)); for (const k of [0, 1]) rumble(k, 0.4, 0.4, 100);
    if (big) { FX.hit(c.x, y, { k: 1.6, col: '#ffe0a0' }); Cam.punch(0.06); st.slowT = 0.01; } if (hard > 720 && !big) { c.v *= 0.72; this.oopsie(st, 'THUMP!', c.x, y - 110, 2, '#ffffff'); this.mood(st, 'wow', 0.8); Sfx.play('gmBonk'); }
  },
  // a track that ends: hay, a bounce, and back to the points
  hay(st, t) { const c = st.car, Q = GMW(); this.oopsie(st, 'BOING!', c.x + 60, c.y - 100, 0, '#ffffff'); FX.leaves(c.x + 74, c.y - 34, 30, ['#ffe08a', '#e8b84a', '#c8923a']); Sfx.play('gmHay'); this.mood(st, 'wow', 1.2); const L = [...t.outs].reverse().find(l => l.a < c.x); this.rollTo(st, (L ? L.a : c.x - 500) - 250); void Q; },
  rollTo(st, x) { const L = st.trail; let i = L.length - 1; while (i > 14 && (L[i].x > x || !L[i].t)) i--; st.to = L[i].d; st.bv = 420; this.go(st, 'back'); },
  rollBack(st, dt) { const c = st.car, left = st.d - st.to; st.bv = left > 130 ? approach(st.bv, 520, 700 * dt) : approach(st.bv, 90, 1500 * dt); st.d -= st.bv * dt; const q = this.sample(st, st.d); Object.assign(c, { x: q.x, y: q.y, rot: q.r, vx: -st.bv }); while (st.trail.length > 2 && st.trail[st.trail.length - 2].d > st.d) st.trail.pop(); if (Math.random() < dt * 20) FX.sparks(c.x + 30, c.y - 2, 1, '#ffd76a', 0.2, 0.4, 220); if (st.d <= st.to) { c.tr = q.t || GMW().on(0, c.x); c.y = GMW().y(c.tr, c.x); c.v = 60; c.air = false; c.way = null; this.go(st, 'ride'); } },
  // into the rope net, and out of it again
  net(st) { const c = st.car, L = st.trail; let i = L.length - 1; const want = Math.max(c.x - 360, (st.brk || 0) + 40); while (i > 14 && (L[i].x > want || !L[i].t || (L[i].t.outs || []).some(l => l.a > L[i].x && l.a < L[i].x + 200 && !l.must))) i--; const q = L[i]; st.bo = { x0: c.x, y0: c.y, x1: q.x, y1: q.y, t: q.t, d: q.d, r: q.r }; this.go(st, 'boing'); Sfx.play('gmBoing'); this.oopsie(st, 'Boing!', c.x, c.y - 90, 3, '#ffffff'); this.mood(st, 'scared', 1.6); if (st.slowT > 0) { st.slowT = 0.01; } },
  boing(st, dt) { const c = st.car, B = st.bo, T = 1.15, u = clamp((st.pt - 0.16) / T, 0, 1), dip = st.pt < 0.16 ? Math.sin(st.pt / 0.16 * Math.PI) * 26 : 0; c.x = B.x0 + (B.x1 - B.x0) * u; c.y = B.y0 + (B.y1 - B.y0) * u - 300 * 4 * u * (1 - u) + dip; c.rot = -6.283 * u + B.r * u; c.vx = 0; c.air = true; if (u >= 1) { while (st.trail.length > 2 && st.trail[st.trail.length - 1].d > B.d) st.trail.pop(); st.d = B.d; Object.assign(c, { rot: B.r, air: false, tr: B.t, y: GMW().y(B.t, B.x1), v: clamp(this.cruise(B.x1) * 0.8, 230, 420), hop: false, big: false, way: null, bob: 1.6, sq: 0.25 }); Sfx.play('gmLand'); FX.dust(c.x, c.y, 0, 9); fxShake(0.12); this.go(st, 'ride'); } },

  // down the shaft: Bo works the rope, Pip digs on both sides
  shaft(st, dt, q) {
    const Q = GMW(), s = st.sh, c = st.car, J = G.players[1].input, a = st.who[0]; let want = J.down ? 340 : J.up || J.jump ? -170 : 0; if (s.d >= GM_SHAFT.d - 90) want = Math.min(want, 150); if (st.pt < 0.5) want = 0; s.v = approach(s.v, want, dt * 1300); let d = s.d + s.v * dt; if (s.jam > 0 && d > Q.jam) { if (s.v > 60) { s.bump = 1; Sfx.play('gmBonk'); fxShake(0.1); FX.dust(c.x, c.y + 14, 0, 8); } d = Q.jam; s.v = 0; } d = Math.max(0.01, d); s.bump *= Math.exp(-dt * 6); s.rope = (s.rope || 0) + Math.abs(s.v) * dt; if (s.rope > 46) { s.rope = 0; Sfx.play('gmRope'); }
    s.d = d; c.y = Q.raw(GM_X.shaft - 10) + d; const near = Q.veins.reduce((b, v, i) => (st.sh.veins[i] < 2 && Math.abs(v.d - d) < (b ? Math.abs(b.d - d) : 90) ? v : b), null), jam = s.jam > 0 && d > Q.jam - 30; a.face = near && !jam ? near.s : 1; st.near = near;
    if (a.swing > 0 && a.swing < GM.swing * 0.62 && !a.hit) { if (jam) { a.hit = true; s.jam--; Sfx.play('gmSmash'); FX.shards(c.x + 30, c.y + 16, 16, ['#8a5a3c', '#c88a54', '#5a3426'], 300); fxShake(0.14); hitStop(0.04); if (!s.jam) FX.word('CRASH!', c.x + 20, c.y - 90, '#ffffff', 28); } else if (near) { const i = Q.veins.indexOf(near), x = c.x + (near.s > 0 ? GM_SHAFT.r - 12 : GM_SHAFT.l + 12), y = Q.raw(GM_X.shaft - 10) + near.d - 60; a.hit = true; st.sh.veins[i]++; Sfx.play('gmVein'); FX.hit(x, y, { k: 0.7, col: '#ffe08a' }); FX.shards(x, y, 8, ['#ffd447', '#c98a28', '#8a5a3c'], 260); this.take(st, st.sh.veins[i] < 2 ? 3 : 2, x, y); hitStop(0.03); } }
    if (d >= GM_SHAFT.d) { s.d = GM_SHAFT.d; c.x = GM_X.shaft + 4; c.tr = Q.on(0, c.x); c.y = Q.raw(c.x); c.v = 120; this.lay(st, c.x, c.x - 1); for (const p of st.trail) { p.y = c.y; p.r = 0; } this.go(st, 'ride'); Sfx.play('gmLand'); fxShake(0.12); FX.dust(c.x, c.y + 10, 0, 14); }
  },
  // the giant nugget: the pick and the winch, both at once
  lodeStep(st, dt, q) {
    const L = st.lode, c = st.car, a = st.who[0], b = st.who[1], X = c.x - GM.tail, Y = c.y - 232; L.t += dt; c.v = c.vx = 0; a.face = L.fall ? 1 : -1; if (L.t < 1.1) return; L.jolt = Math.max(0, (L.jolt || 0) - dt * 5);
    if (!L.fall) {
      if (a.swing > 0 && a.swing < GM.swing * 0.62 && !a.hit) { a.hit = true; if (L.pick < 7) L.pick++; L.jolt = 1; Sfx.play('gmSmash'); FX.sparks(X + 58, Y + 30, 12, '#ffe08a', 0.4, 1, 330); FX.shards(X + 50, Y + 34, 7, ['#ffd447', '#c98a28', '#8a5a3c'], 240); fxShake(0.05 + L.pick * 0.012); } if (q.crank && b.cool <= 0) { b.cool = 0.2; b.pull = 1; if (L.crank < 7) L.crank++; L.jolt = Math.max(L.jolt, 0.6); Sfx.play('gmRope'); Sfx.play('gmPoints'); if (Math.random() < 0.6) FX.dust(X + _fxR(-50, 50), Y - 40, 0, 2); }
      if (L.pick >= 7 && L.crank >= 7) { L.fall = 0.001; Sfx.play('gmCrack'); G.slow = 0.6; st.slowT = 0.7; this.mood(st, 'wow', 2); } return;
    }
    L.fall += dt; if (L.fall > 0.42 && !st.nug) { st.nug = 1; Sfx.play('gmBig'); FX.hit(X, c.y - 60, { k: 1.8, col: '#ffe08a' }); FX.sparks(X, c.y - 50, 40, '#ffd76a', null, 0, 520); fxShake(0.35); hitStop(0.09); FX.word('THE BIG ONE!', X + 40, c.y - 200, C.gold, 44); c.bob = 2; this.mood(st, 'joy', 2.2); } if (L.fall > 1.9 && !L.hush) { L.hush = true; Sfx.play('gmTweet'); Sfx.play('gmRumble'); fxShake(0.2); st.bird = 3; this.mood(st, 'scared', 3); FX.word('Uh-oh...', c.x + 6, c.y - 120, '#ffffff', 26); } if (L.hush && Math.random() < dt * 34) { const x = c.x + _fxR(-520, 560); FX.shards(x, c.y - _fxR(260, 330), 2, ['#8a5a3c', '#5a3426', '#b07848'], 80); FX.dust(x, c.y - 250, 0, 2); } if (L.fall > 3.2) { this.quake(st); c.v = 260; this.go(st, 'ride'); }
  },
  quake(st) { const c = st.car; st.cave = { on: true, x: c.x - 900, v: 420, back: 0 }; HUD.chapter('Cave-in!', 'Go, go, go!'); Sfx.play('gmCrack'); Sfx.play('gmRumble'); fxShake(0.4); Lumen.flash('#ffd9a0', 0.4); this.mood(st, 'scared', 3); },
  // the mountain comes down behind the cart; it is never far, and two mistakes in a row are one too many
  cavein(st, dt) {
    const C0 = st.cave, c = st.car; if (!C0.on) return; if (st.phase === 'caught') return; const gap = c.x - GM.tail - 60 - C0.x; if (st.phase === 'boing') C0.v = approach(C0.v, gap > 260 ? 260 : 40, 1400 * dt); else C0.v = approach(C0.v, clamp(c.v + (gap - 230) * 0.62, 330, gap > 700 ? 760 : 585), dt * 900); C0.x += C0.v * dt; C0.rum = (C0.rum || 0) - dt; if (C0.rum < 0) { C0.rum = 0.95; Sfx.play('gmRumble'); fxShake(clamp(0.16 - gap / 6000, 0.05, 0.14)); }
    if (Math.random() < dt * 30) { const x = c.x + _fxR(-200, 700); FX.shards(x, c.y - _fxR(230, 420), 1, ['#8a5a3c', '#5a3426', '#b07848'], 60); } if (C0.x > GM_X.out - 40) { C0.on = false; C0.done = true; Sfx.play('gmCrack'); Sfx.play('gmRumble'); fxShake(0.4); const y = GMW().raw(GM_X.out); FX.smoke(GM_X.out, y - 80, 34, 'rgba(226,170,120,0.8)', 46); FX.shards(GM_X.out, y - 100, 40, ['#8a5a3c', '#5a3426', '#c88a54'], 520); return; }
    if (gap < -10 && st.phase === 'ride') { this.oopsie(st, 'CRUNCH!', c.x, c.y - 120, 4, '#ffffff'); this.go(st, 'caught'); Sfx.play('gmCrack'); Sfx.play('gmBonk'); fxShake(0.5); this.mood(st, 'scared', 3); }
  },
  caughtStep(st, dt) { const c = st.car, Q = GMW(); c.v = 0; c.vx = 0; if (st.pt < 0.9) { st.cave.x += 260 * dt; c.rot += dt * 0.5; FX.smoke(c.x + _fxR(-60, 60), c.y - 40, 1, 'rgba(180,120,90,0.8)', 26); return; } if (!st.cSet) { st.cSet = true; let x = Q.back[0]; for (const b of Q.back) if (b < c.x) x = b; Object.assign(c, { x, tr: Q.on(0, x), y: Q.raw(x), rot: 0, air: false, v: 0, hop: false, big: false, way: null, g: 0 }); this.lay(st, x); Object.assign(st.cave, { x: x - 1150, v: 420 }); Q.things.forEach((q, i) => { if (q.x > x && !GM_GOLD[q.kind]) Object.assign(st.th[i], { done: 0, hp: 1, fall: 0, bonk: 0 }); }); this.camera(st, 0, true); } if (st.pt > 1.5) { st.cSet = false; c.v = 300; this.go(st, 'ride'); this.mood(st, 'fierce', 1.5); FX.word('Out of the rubble!', c.x, c.y - 120, '#ffe08a', 22); } },

  // everything on and beside the track
  things(st, dt) {
    const Q = GMW(), c = st.car, a = st.who[0], on = st.phase === 'ride', hot = a.swing > 0 && a.swing < GM.swing * 0.8;
    if (on || st.phase === 'back') Q.gold.forEach((g, i) => { if (st.gold[i] || Math.abs(g.x - c.x) > 130) return; const dx = g.x - c.x, dy = g.y - (c.y - 48); if (Math.abs(dx) < 72 && dy > -84 && dy < 52) { st.gold[i] = 1; this.take(st, g.n, g.x, g.y); FX.glint(g.x, g.y); } });
    for (let i = 0; i < Q.things.length; i++) {
      const q = Q.things[i], s = st.th[i]; if (q.x < c.x - 1100 || q.x > c.x + 1300) continue; if (s.done) { s.done += dt; continue; } if (s.bonk) s.bonk += dt; if (q.kind === 'drop' && !s.fall && st.cave.on && q.x - c.x < 600 + c.v * 0.3) s.fall = 0.001; if (s.fall) { const f0 = s.fall; s.fall += dt; if (f0 < 0.55 && s.fall >= 0.55) { Sfx.play('gmLand'); FX.dust(q.x, q.y, 0, 8); fxShake(0.05); } } if (!on) continue; const dx = q.x - c.x, lvl = Math.abs(q.y - c.y), big = q.kind === 'boards';
      if (q.kind === 'vein' || q.kind === 'bucket' || q.kind === 'gem') { if (hot && !a.hit && dx > -30 && dx < 104 && lvl < 120) { a.hit = true; s.done = 0.001; const y = q.y - 124; if (q.kind === 'gem') { Sfx.play('gmGem', i); FX.shards(q.x, y, 14, ['#bff4ff', '#6fd8f0', '#ffffff'], 320); } else { Sfx.play('gmVein'); FX.shards(q.x, y, 10, ['#ffd447', '#c98a28', '#8a5a3c'], 280); } FX.hit(q.x, y, { k: 0.8, col: q.kind === 'gem' ? '#c8f8ff' : '#ffe08a' }); this.take(st, GM_GOLD[q.kind], q.x, y); a.mood = 'happy'; a.moodT = 0.7; rumble(0, 0.4, 0.3, 80); } continue; }
      if (q.kind === 'beam' || q.kind === 'fall') { const hx = dx - GM.pipX; if (Math.abs(hx) < 12 && lvl < 90 && !s.hit) { s.hit = 1; if (q.kind === 'fall') { Sfx.play('gmSplash'); FX.splash(q.x, c.y - 70, 1.6, '#dff6ff'); if (a.duck < 0.45) { st.wet = 2.4; c.v *= 0.6; this.oopsie(st, 'SPLOOSH!', q.x, c.y - 120, 0, '#d6f6ff'); a.mood = 'dizzy'; a.moodT = 1; } } else if (a.duck < 0.45) { a.stun = 0.7; a.mood = 'dizzy'; a.moodT = 1.1; s.bonk = 0.001; c.v *= 0.8; this.oopsie(st, 'Bonk!', q.x, c.y - 116, 2); Sfx.play('gmBonk'); FX.hit(q.x, c.y - 84, { k: 0.6, col: '#ffffff' }); rumble(0, 0.6, 0.6, 180); } } continue; }
      // rocks and boards: smash them, or run into them
      if (q.kind === 'drop' && (!s.fall || s.fall < 0.4)) continue; const h = big ? 118 : 46, close = dx - GM.front; if (hot && !a.hit && close < 62 && dx > 10 && lvl < 90) { a.hit = true; this.smash(st, q, s, true); } else if (close < 16 && dx > -40 && c.y > q.y - h + 6 && c.y < q.y + 60) { this.smash(st, q, s, false); c.v = Math.min(c.v, st.cave.on ? c.v * 0.42 : 90); a.stun = 0.4; this.mood(st, 'dizzy', 0.9); this.oopsie(st, big ? 'CRASH!' : 'CRUNCH!', q.x, q.y - 110, 3, '#ffffff'); Sfx.play('gmBonk'); c.bob = 2; for (const k of [0, 1]) rumble(k, 0.7, 0.7, 200); }
    }
    Q.stamps.forEach((s, i) => { const o = st.stamps[i], h = this.stampH(s, st.t), near = Math.abs(s.x - c.x) < 900; o.hit = Math.max(0, o.hit - dt); if (h > 0.96 && !o.down) { o.down = true; if (near) { Sfx.play('gmStamp'); fxShake(0.07); FX.dust(s.x - 30, s.y, -1, 4); FX.dust(s.x + 30, s.y, 1, 4); if (Math.abs(st.wag.x - s.x) < 70 && Math.abs(st.wag.y - s.y) < 60) { FX.word('CLONK!', s.x, s.y - 120, C.gold, 24); FX.sparks(s.x, s.y - 66, 14, '#ffe08a'); } } } if (h < 0.5) o.down = false; if (!on || h < 0.4 || o.hit > 0 || Math.abs(c.y - s.y) > 60 || c.x + GM.front < s.x - 42 || c.x - GM.back > s.x + 42) return; o.hit = 1.2; c.sq = 0.62; for (const w of st.who) w.stun = 0.6; this.mood(st, 'dizzy', 1.4); this.oopsie(st, 'SQUASH!', c.x, c.y - 130, 3, '#ffffff'); Sfx.play('gmBonk'); FX.hit(s.x, s.y - 60, { k: 1, col: '#ffffff' }); hitStop(0.06); if (c.x < s.x) { this.rollTo(st, c.x - 190); } else c.v = 300; });
    st.bats.forEach((b, i) => { const q = Q.bats[i]; if (!b.t) { if (c.x > q.x - 760) { b.t = 0.01; b.x = q.x + 260; Sfx.play('gmBats'); } return; } b.t += dt; b.x -= 240 * dt; if (on && !b.hit && Math.abs(b.x - c.x - GM.pipX) < 20) { b.hit = 1; if (a.duck < 0.45) { a.stun = 0.3; a.mood = 'scared'; a.moodT = 1; this.oopsie(st, 'Eeek!', c.x + 20, c.y - 120, 2, '#ffffff'); Sfx.play('gmBats'); } } });
  },
  smash(st, q, s, good) { s.done = 0.001; const col = q.kind === 'boards' ? ['#8a5a3c', '#c88a54', '#5a3426'] : ['#a8745a', '#7a4a3c', '#d8a47c', '#5a3430']; Sfx.play('gmSmash'); FX.shards(q.x, q.y - 26, good ? 20 : 12, col, good ? 380 : 260); if (q.kind === 'boards') FX.shards(q.x, q.y - 80, 14, col, 380); FX.smoke(q.x, q.y - 24, 6, 'rgba(236,200,160,0.75)', 14); if (good) { hitStop(0.035); fxShake(0.09); FX.hit(q.x, q.y - 30, { k: 0.6, col: '#ffe9c0' }); rumble(0, 0.5, 0.4, 100); if (Math.random() < 0.5) this.take(st, 0, q.x, q.y - 30); } },
  bitsStep(st, dt) { for (const b of st.bits) { b.t += dt; if (b.off) { b.vy += 1200 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } } st.bits = st.bits.filter(b => b.t < (b.off ? 0.9 : 0.5)); st.shown += (st.got - st.shown) * Math.min(1, dt * 5); st.bird = Math.max(0, st.bird - dt); },

  win(st, w) { if (st.phase === 'won') return; this.go(st, 'won'); G.slow = 1; st.slowT = 0; if (w) FX.word(w, st.car.x, st.car.y - 140, C.gold, 34); Sfx.play('roundWin'); this.mood(st, 'joy', 99); },
  wonStep(st, dt) {
    const c = st.car; c.v = Math.max(0, c.v - 500 * dt); c.vx = c.v; c.x += c.v * dt; for (const w of st.who) w.duck = 0; if (st.pt > 0.7 && !st.tipd) { st.tipd = 1; Sfx.play('gmBig'); fxShake(0.2); HUD.say('The richest cart in the West!', 4); } if (st.pt > 1.25 && !st.boom) { st.boom = 1; Sfx.play('gmLand'); fxShake(0.25); FX.hit(GM_X.end + 114, c.y - 130, { k: 1.4, col: '#ffe08a' }); confetti(c.x, c.y - 200, 60); }
    if (st.pt > 1.2 && Math.random() < dt * 4) st.fire.push({ x: c.x + _fxR(-520, 520), y: c.y - _fxR(330, 520), t: 0, col: ['#ff7a5a', '#5fe0c8', '#ffd447', '#ff8fd0', '#8fb8ff'][Math.floor(Math.random() * 5)], s: Math.random() }); for (const f of st.fire) { f.t += dt; if (f.t - dt < 0.45 && f.t >= 0.45) Sfx.play('ktBang'); } st.fire = st.fire.filter(f => f.t < 2); if (st.pt > 5.4) levelClear();
  },

  opening(st) { this.camera(st, 0, true); },
  camera(st, dt, snap) {
    const c = st.car, Q = GMW(), x = c.x, S = (a, b) => clamp((x - a) / (b - a), 0, 1), hall = (a, b, k) => Math.min(S(a - 500, a + 300), 1 - S(b - 500, b + 300)) * k; let z = 0.98 - 0.05 * S(2200, 3000) - hall(4100, 8300, 0.05) - hall(10700, 14700, 0.06) - hall(16200, 22700, 0.13) - hall(24200, 27600, 0.05), look = 250 + c.v * 0.18, up = 0.2, k = 0, rate = 3.2;
    // with other levels near, the picture settles between them
    for (const t of Q.T) if (!t.link && t.k && x > t.a - 700 && x < t.b + 200) k += t.k * Math.min(clamp((x - t.a + 700) / 600, 0, 1), clamp((t.b + 200 - x) / 500, 0, 1)) * 0.5; const own = (c.y - Q.raw(x)) / GM.D; let y = Q.raw(x < GM_X.shaft ? Math.min(x + 120, GM_X.shaft - 10) : x + 120) + GM.D * (c.air ? clamp(own, -1.4, 1.4) * 0.55 + k * 0.3 : clamp(own, -1.2, 1.2) * 0.62 + k * 0.3);
    if (st.cave.on) { const n = clamp((1150 - (c.x - st.cave.x)) / 300, 0, 1); z = Math.min(z, 0.94 - 0.19 * n); look = 250 - 180 * n + c.v * 0.06; } if (x > GM_X.out - 200) { z = 0.84 - 0.06 * S(42400, 43100); look = 190; up = 0.06; } if (c.big) { z = 0.6; look = 250; y = c.y + 90; rate = 2.4; } if (x > 44700) { z = 1; look = 130; up = 0.14; } if (st.phase === 'won') { z = 1.06; look = 90; up = 0.16; }
    if (st.phase === 'shaft') { z = 1.02; look = -20; y = c.y + 60 * clamp(st.sh.v / 340, -1, 1); up = 0.06; rate = 5; } else if (x > GM_X.shaft - 700 && x < GM_X.shaft) look *= 1 - S(GM_X.shaft - 700, GM_X.shaft - 100); if (st.phase === 'lode') { const L = st.lode; z = L.hush ? 0.92 : 1.14; look = L.hush ? 60 : -60; y = c.y - (L.hush ? 0 : 40); up = 0.1; } if (st.phase === 'boing') y = Math.min(y, c.y + 60);
    y -= up * H / z; const X = x + look; if (snap) { Cam.cx = X; Cam.cy = y; Cam._z = z; } else { Cam.cx += (X - Cam.cx) * Math.min(1, dt * rate) + (st.phase === 'ride' ? c.vx * dt * 0.9 : 0); Cam.cy += (y - Cam.cy) * Math.min(1, dt * (c.big ? 5 : 4.4)); Cam._z += (z - Cam._z) * Math.min(1, dt * 1.7); }
    Cam.box = { x: -640, y: 200, w: 48300, h: 5080 }; Cam.place(); if (st.phase === 'ride' && !st.cave.on) { const a = Cam.x + 60 / Cam.z, b = c.x - GM.tail - 60; if (b < a) { Cam.cx -= a - b; Cam.place(); } }
  },
};
