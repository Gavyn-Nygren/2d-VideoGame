/* Pip & Bo - 16-2 Gumball Machine Puzzle (rebuilt Dec 2026, team): shrunk and shut in two clear candy shells, Pip and Bo roll
   right through a giant gumball machine, from the glass globe at the top to the little flap at the bottom.
   They roll, hop and slam (the action: straight down, hard). The way: the globe that drains; a seesaw and a big button; the
   sorter (two flaps, one each, eight gumballs into their own bins); the cogs and a hamster wheel that drives a lift; the
   great marble run with a jawbreaker behind them; two bellows that blow a bubble, and the ride up on it; the crank, and out.
   Own rules (ownStep): a hero is a ball (q.x, q.y its middle, radius GMACH.r) in a state q.s: roll, rail (in a glass tube),
   fly (thrown along an arc), wheel, bub (on the bubble), flat. The course is gmachCourse(): rails and walls as lines, all of
   them two sided. st.dyn holds what moves this tick. How it looks: gumball-machine-art.js. Every global is prefixed gmach / GMACH. */
'use strict';

const GMACH = { W: 9100, H: 3840, r: 24, g: 1500, acc: 900, run: 330, jump: 560, slam: 980 };
const GMACH_BIN = [['#ff4f6f', 'heart'], ['#ffc52e', 'star'], ['#4fce6a', 'leaf'], ['#2fa8ff', 'drop']];

/* ---------- the course ---------- */
function gmachSmooth(P, step = 20) { // a soft line through the points
  const L = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; L.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } L.push(P[P.length - 1]); return L;
}
const gmachArc = (x, y, r, a0, a1) => { const L = [], n = Math.ceil(Math.abs(a1 - a0) / 8); for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; L.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return L; };
function gmachCourse() {
  const S = [], add = (k, p, o) => { const s = Object.assign({ k, p, i: S.length }, o); S.push(s); return s; }, rail = (p, o) => add('rail', gmachSmooth(p), o), deck = (p, o) => add('deck', p, o), wall = (p, o) => add('wall', p, o);
  // out of the globe, down to the seesaw
  rail([[1480, 1400], [1444, 1486], [1360, 1526], [1230, 1540], [1090, 1506], [960, 1556], [860, 1562], [760, 1562]], { c: 0 }); wall([[1484, 1300], [1484, 1410]]); wall([[760, 1562], [760, 1722]]); wall([[762, 1300], [762, 1500]], { post: 1 });
  wall([[400, 1440], [400, 1800]]); deck([[230, 1440], [400, 1440]]); wall([[230, 1440], [230, 1792]]);
  // the chute to the sorter, the sorter's floor with its two bowls
  rail([[100, 1300], [96, 1500], [104, 1660], [140, 1790], [230, 1876], [400, 1936], [560, 1980], [680, 1968], [800, 2050], [900, 2140], [1010, 2186], [1100, 2190]], { c: 1 });
  const bowl = x => [[x - 90, 2190], [x - 68, 2199], [x - 36, 2212], [x, 2217], [x + 36, 2212], [x + 68, 2199], [x + 90, 2190]]; deck([[1100, 2190], ...bowl(1190), ...bowl(1810), [2130, 2190]]);
  // the cogs over the gum, the wheel and the lift
  wall([[2130, 2190], [2130, 2640]]); add('goo', [[2130, 2640], [2990, 2640]]); wall([[2990, 2640], [2990, 2190]]); deck([[2990, 2190], [3200, 2190]]); wall([[3200, 2190], [3200, 2262]]); deck([[3200, 2262], [3400, 2262]]); wall([[3400, 2262], [3400, 1480]]); wall([[3200, 2050], [3200, 1290]]); deck([[3400, 1480], [3760, 1480]]);
  // the marble run
  rail([[3760, 1480], [3900, 1506], [4100, 1600], [4300, 1640], [4470, 1612], [4640, 1660], [4900, 1760], [5080, 1776], [5250, 1732]], { c: 2 }); rail([[5410, 1800], [5600, 1860], [5800, 1888], [5990, 1890]], { c: 2 });
  rail([[6262, 1700], [6262, 1900], ...gmachArc(6090, 2000, 172, 0, 90), [5900, 2180], [5700, 2230], [5500, 2330], [5300, 2372], [5150, 2344], [5000, 2400], [4800, 2444], [4600, 2460], [4400, 2430]], { c: 3 }); rail([[4240, 2500], [4130, 2540], [4040, 2560]], { c: 3 });
  rail([[3768, 2420], [3768, 2600], ...gmachArc(3940, 2680, 172, 180, 90), [4150, 2862], [4350, 2930], [4600, 3060], [4800, 3104], [4960, 3074], [5150, 3160], [5400, 3290], [5650, 3360], [5900, 3390], [6100, 3440], [6240, 3436], [6340, 3406]], { c: 4 });
  // the vat, the shaft over it, the crank room
  wall([[6460, 1960], [6460, 3160], [6360, 3240], [6360, 3290]]); wall([[6360, 3440], [6360, 3560]]); add('gum', [[6330, 3560], [7160, 3560]]); wall([[7160, 3560], [7160, 1960]]);
  const tips = [[1, 6780, 3020], [-1, 6840, 2700], [1, 6750, 2390], [-1, 6900, 2160]].map(([d, x, y]) => ({ d, x, y })); for (const t of tips) wall([[t.d > 0 ? 6460 : 7160, t.y - 70], [t.x, t.y], [t.d > 0 ? 6460 : 7160, t.y + 70]], { tip: t.d });
  deck([[6360, 1800], [6690, 1800]]); deck([[6930, 1800], [7560, 1800]]); wall([[6360, 1800], [6360, 1300]]); wall([[7560, 1800], [7560, 1700]], { flap: 1 });
  deck([[8180, 2440], [9060, 2440]]); wall([[9060, 2440], [9060, 1800]]);
  // glass tubes: [name, points]
  const tube = P => gmachSmooth(P, 16), T = {
    neck: tube([[1600, 1150], [1600, 1240], [1560, 1330], [1470, 1370], [1410, 1420]]), goo: tube([[2560, 2620], [2300, 2700], [2060, 2620], [2040, 2300], [2060, 2140]]),
    up: tube([[3080, 2166], [3080, 1960], [3080, 1500], [3096, 1350], [3180, 1280], [3330, 1270], [3440, 1310], [3484, 1400]]), loop: [...tube([[4900, 2398], [4850, 2411], [4796, 2418]]), ...gmachArc(4790, 2312, 106, 96, 442), ...tube([[4770, 2419], [4700, 2427], [4620, 2434]])],
    out: tube([[7250, 1776], [7500, 1780], [7680, 1840], [7770, 2010], [7840, 2210], [7980, 2330], [8160, 2360], [8330, 2390]]),
  };
  // where the middle of the jawbreaker goes (radius 112)
  const jaw = gmachSmooth([[3470, 1366], [3760, 1368], [3900, 1392], [4100, 1486], [4300, 1528], [4470, 1500], [4640, 1548], [4900, 1648], [5080, 1664], [5250, 1622], [5410, 1684], [5600, 1748], [5800, 1776], [6000, 1778], [6110, 1830], [6148, 1960], [6120, 2040], [6060, 2058], [5900, 2068], [5700, 2120], [5500, 2220], [5300, 2260], [5150, 2232], [5000, 2288], [4800, 2332], [4600, 2348], [4400, 2320], [4240, 2386], [4040, 2446], [3930, 2500], [3882, 2600], [3888, 2690], [3950, 2738], [4150, 2750], [4350, 2820], [4600, 2950], [4800, 2992], [4960, 2962], [5150, 3050], [5400, 3180], [5650, 3248], [5900, 3280], [6100, 3328], [6230, 3326]], 24);
  // golden gumballs
  const N = [], g = (x, y, v = 1) => N.push({ x, y, v, i: N.length }), arc = (x0, y0, x1, y1, h, n) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; g(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 4 * h * u * (1 - u)); } };
  for (const [x, y] of [[1180, 830], [1240, 800], [1300, 830], [1760, 820], [1830, 790], [1900, 830], [1960, 860], [1600, 800]]) g(x, y); g(1980, 760, 5); arc(1300, 1500, 1120, 1470, 30, 5); arc(1060, 1480, 900, 1520, 50, 5); g(330, 1330, 5);
  arc(130, 1560, 180, 1780, 0, 4); arc(330, 1880, 560, 1936, 8, 5); arc(660, 1930, 900, 2090, 60, 6); for (let i = 0; i < 5; i++) g(1420 + i * 40, 2150);
  arc(2200, 2150, 2380, 2150, 60, 4); arc(2480, 2130, 2660, 2130, 60, 4); arc(2760, 2150, 2940, 2150, 60, 4); for (let i = 0; i < 12; i++) g(3300 + (Math.floor(i / 3) & 1 ? 56 : -56), 2110 - i * 48); g(3300, 1500, 5);
  arc(3820, 1450, 4060, 1540, 0, 5); arc(4400, 1590, 4640, 1610, 70, 6); arc(5230, 1690, 5430, 1760, 80, 6); g(5330, 1600, 5); arc(5600, 1830, 5900, 1860, 0, 6); arc(5850, 2150, 5560, 2250, 0, 6); arc(5240, 2320, 5000, 2350, 70, 6); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.4; g(4790 + Math.cos(a) * 106, 2312 + Math.sin(a) * 106); } arc(4430, 2390, 4210, 2450, 80, 6);
  arc(4100, 2822, 4400, 2910, 0, 6); arc(4880, 3040, 5160, 3110, 70, 6); arc(5300, 3200, 5700, 3330, 0, 8); g(5500, 3190, 5);
  for (const [y, x] of [[3180, 6980], [2860, 6600], [2560, 7000], [2270, 6620]]) for (let i = 0; i < 5; i++) g(x + (i - 2) * 34, y - Math.sin(i / 4 * 3.14) * 34, i === 2 ? 5 : 1); for (let i = 0; i < 6; i++) g(6500 + i * 34, 1770); for (let i = 0; i < 6; i++) g(7010 + i * 30, 1770);
  // buckets of lines, 160 px wide
  const B = new Map(), put = (s, a, b) => { const e = { s, x0: a[0], y0: a[1], x1: b[0], y1: b[1] }; for (let i = Math.floor((Math.min(a[0], b[0]) - 30) / 160); i <= Math.floor((Math.max(a[0], b[0]) + 30) / 160); i++) { if (!B.has(i)) B.set(i, []); B.get(i).push(e); } }; for (const s of S) for (let i = 0; i < s.p.length - 1; i++) put(s, s.p[i], s.p[i + 1]);
  const Jl = [0]; for (let i = 1; i < jaw.length; i++) Jl.push(Jl[i - 1] + Math.hypot(jaw[i][0] - jaw[i - 1][0], jaw[i][1] - jaw[i - 1][1]));
  // springs and arrows sit on the rail under them
  const seat = (x, y) => { let best = y, d = 1e9; for (const r of S) if (r.k === 'rail') for (let i = 0; i < r.p.length - 1; i++) { const [a, b] = [r.p[i], r.p[i + 1]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const v = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if (Math.abs(v - y) < d) { d = Math.abs(v - y); best = v; } } } return best; };
  const flats = S.filter(s => s.k === 'deck' && s.p.every(q => q[1] === s.p[0][1])).map(s => [s.p[0][0], s.p[s.p.length - 1][0], s.p[0][1]]);
  return { S, B, T, flats, tips, jaw, Jl, JL: Jl[Jl.length - 1], N, total: N.reduce((a, n) => a + n.v, 0), cogs: [[2290, 2330, 138, 0.9], [2571, 2300, 138, -0.9], [2852, 2330, 138, 0.9]], jets: [[1990, 1, 0], [1780, -1, 1.5], [1600, 1, 0.7]],
    drops: [[4180, 1626], [4760, 1706], [5700, 1874], [5620, 2258], [4600, 2460], [4260, 2884], [4700, 3090], [5560, 3338]].map(([x, y]) => [x, seat(x, y)]), boost: [[3800, 1484, 1], [5450, 1816, 1], [5960, 2170, -1], [4180, 2524, -1], [4060, 2852, 1], [5060, 3110, 1]].map(([x, y, d]) => [x, seat(x, y), d]) };
}
const gmachHeap = (st, x) => { const k = st.sink, d = Math.abs(x - 1600), w = d < 66 ? 1 : 0, y0 = 930 + 15 * Math.cos(x * 0.0698) - Math.max(0, d - 420) * 0.36, y1 = 1120 - (d - 60) * 0.72 + 9 * Math.cos(x * 0.0698); return y0 + (y1 - y0) * k * k * (3 - 2 * k) + (w && k > 0.35 ? 400 : 0); };

/* ---------- sound ---------- */
Object.assign(Sfx, {
  gmachHop(p) { this.tone(300 * p, 0.12, 'sine', 0.05, 480 * p); }, gmachClack(v = 1, p = 1) { this.tone(1500 * p, 0.03, 'triangle', 0.05 * v, 900); this.noise(0.03, { f: 3200, to: 1500, vol: 0.05 * v }); }, gmachSlam() { this.tone(130, 0.22, 'sine', 0.2, 48); this.noise(0.12, { f: 900, to: 160, vol: 0.13 }); },
  gmachCoin() { this.tone(1250, 0.5, 'triangle', 0.07, 1180); this.tone(1870, 0.4, 'sine', 0.05, 1800, 0.02); this.noise(0.18, { f: 500, to: 120, vol: 0.16 }); }, gmachCrank() { for (let i = 0; i < 4; i++) { this.tone(180 + i * 14, 0.06, 'square', 0.04, 120, i * 0.13); this.noise(0.05, { f: 1200, to: 500, vol: 0.07 }); } }, gmachPour() { this.noise(1.5, { f: 2600, to: 1500, vol: 0.1 }); for (let i = 0; i < 16; i++) this.tone(900 + (i * 377 % 900), 0.03, 'triangle', 0.03, 700, i * 0.07); },
  gmachBoing(p = 1) { this.tone(180 * p, 0.3, 'sine', 0.12, 620 * p); this.tone(360 * p, 0.24, 'triangle', 0.04, 1100 * p, 0.03); }, gmachTube(p = 1) { this.noise(0.8, { f: 500, to: 2600, vol: 0.09 }); this.tone(240 * p, 0.7, 'sine', 0.06, 780 * p); }, gmachFlap(p = 1) { this.tone(520 * p, 0.05, 'square', 0.03, 380 * p); }, gmachYes(n = 0) { [0, 4, 7].forEach((s, i) => this.tone(523 * Math.pow(2, (s + n) / 12), 0.1, 'triangle', 0.06, null, i * 0.05)); }, gmachNo() { this.tone(280, 0.18, 'triangle', 0.07, 170); this.tone(220, 0.22, 'triangle', 0.06, 130, 0.12); },
  gmachSplat() { this.noise(0.3, { f: 500, to: 120, vol: 0.16 }); this.tone(120, 0.3, 'sine', 0.12, 60); }, gmachSteam() { this.noise(0.6, { f: 4200, to: 1800, vol: 0.09 }); }, gmachCrack() { this.noise(0.5, { f: 2200, to: 120, vol: 0.24 }); this.tone(64, 0.7, 'sine', 0.24, 34); }, gmachRoll(k) { this.noise(0.2, { f: 160 + 80 * k, to: 90, vol: 0.05 + 0.09 * k }); this.tone(52, 0.2, 'sine', 0.05 + 0.08 * k, 46); },
  gmachPump(n) { this.noise(0.35, { f: 300, to: 1300, vol: 0.12 }); this.tone(160 + n * 26, 0.3, 'sine', 0.09, 260 + n * 40); }, gmachPop() { this.noise(0.1, { f: 3400, to: 500, vol: 0.24 }); this.tone(420, 0.12, 'square', 0.08, 90); }, gmachGold(p = 1) { this.tone(1180 * p, 0.05, 'triangle', 0.045, 1760 * p); }, gmachFizz() { this.noise(0.5, { f: 5200, to: 2600, vol: 0.05 }); },
});
SONGS.gumworks = {
  bpm: 132, vol: 0.20, root: 53, scale: 'major', swing: 0.12, form: ['A', 'A2', 'B', 'A', 'C', 'B'],
  inst: { lead: 'vibes', bass: 'bass', arp: 'musicbox', comp: 'pizz', pad: 'softpad' }, oct: { lead: 1 },
  bass: '0 . 0 . 4 . 2 .', comp: '. x . x . x x .', arp: '0 4 2 4 0 5 2 5 0 4 2 4 1 4 2 4',
  drums: { k: 'x...x...x...x...', w: '..x..x....x..x..', z: 'x.xxx.x.x.xxx.x.', s: '....o.......o..o' },
  sec: {
    A: { ch: [0, 3, 4, 0], lead: ['4 . 7 4 5 . 4 2', '5 . 7 9 7 - 5 .', '8 . 6 8 6 4 6 -', '7 5 4 2 4 - . .'] },
    A2: { ch: [0, 5, 3, 4], lead: ['7 . 9 7 11 - 9 7', '9 . 7 5 7 - 5 .', '10 9 7 5 7 - 9 -', '8 . 9 8 6 - 4 .'] },
    B: { ch: [5, 3, 0, 4], lead: ['9 - 7 9 12 - 9 -', '10 - 9 7 10 - 7 -', '11 9 7 4 7 - 9 -', '8 - 11 - 13 - 11 -'], drums: { k: 'x...x..xx...x..x', c: '....x.......x...', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [1, 4, 0, 5], lead: ['8 . 5 8 10 . 8 5', '6 . 8 11 8 - 6 .', '4 7 4 7 9 - 7 -', '5 7 9 7 5 - . .'] },
  },
};

(() => { // the level's own entry (js/levels/level-list.js keeps only its name)
  const LV = LEVELS.find(l => l.name === 'Gumball Machine Puzzle'); if (!LV) return;
  Object.assign(LV, {
    scenes: ['w16shop', 'w16pipes', 'w16brass', 'w16run', 'w16gum'], drawn: true, kind: 'team', mode: 'gumball', ownStep: true, big: true, recordName: 'Gumball Machine Puzzle 2', noFalls: true, music: 'gumworks',
    cam: { zoom: 1.2, min: 0.5, look: 0, pad: [100, 100] }, theme: { scene: 'w16shop', stoneLook: 'none', life: '', motes: '' }, act: { label: 'slam' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> roll <kbd>W</kbd> hop <kbd>F</kbd> slam', bo: '<kbd>←</kbd><kbd>→</kbd> roll <kbd>↑</kbd> hop <kbd>/</kbd> slam' },
    tip: 'Shrunk, and shut in candy shells! Roll, hop and slam your way down through the giant gumball machine, and out of the little flap.',
    switches: {}, signs: [], map: Array.from({ length: GMACH.H / 30 }, (_, y) => (y === 29 ? '.'.repeat(43) + '1..2'.padEnd(Math.ceil(GMACH.W / 30) - 43, '.') : '.'.repeat(Math.ceil(GMACH.W / 30)))),
  });
})();

/* ---------- the rules ---------- */
const gmachP = k => (k ? 0.84 : 1.12), gmachDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function gmachFly(q, x, y, h, T, then) { Object.assign(q, { s: 'fly', f: { x0: q.x, y0: q.y, x, y, h, T, t: 0, then }, on: 0, slam: 0, seat: null }); }
function gmachRail(st, q, n, v, o = {}) { const P = st.C.T[n], L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); Object.assign(q, { s: 'rail', rl: Object.assign({ P, L, n, u: 0, v, d: 0 }, o), on: 0, slam: 0, seat: null, stun: 0 }); if (!o.quiet) Sfx.play('gmachTube', gmachP(q.k)); }
function gmachSpill(st, q, n) { n = Math.min(n, st.gold); st.gold -= n; for (let i = 0; i < n; i++) st.bits.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 420, vy: -260 - Math.random() * 260, t: 0 }); }
function gmachOuch(st, q, word, vx, vy) { if (q.safe > 0) return false; q.stun = 0.5; q.safe = 1.5; q.vx = vx; q.vy = vy; q.on = 0; st.ouch++; Sfx.play('gmachNo'); FX.hit(q.x, q.y, { k: 0.6 }); if (word) FX.word(word, q.x, q.y - 50, '#ffffff', 24); gmachSpill(st, q, 3); rumble(q.k, 0.6, 0.4, 160); return true; }
// gumballs that lie about and roll: they only listen to the lines
function gmachDrop(st, x, y, n, dx = 60, vy = 0) { for (let i = 0; i < n; i++) { if (st.G.length > 70) st.G.shift(); st.G.push({ x: x + (Math.random() - 0.5) * dx, y: y - i * 9, vx: (Math.random() - 0.5) * 120, vy, r: 10 + Math.random() * 5, c: Math.floor(Math.random() * 7), a: Math.random() * 6, t: 0 }); } }
// push a circle out of the lines near it. Gives the best footing: [nx, ny]
function gmachHit(st, b, r, e0, body) {
  let foot = null; const test = (x0, y0, x1, y1, D, s) => {
    const ex = x1 - x0, ey = y1 - y0, u = clamp(((b.x - x0) * ex + (b.y - y0) * ey) / (ex * ex + ey * ey || 1), 0, 1), cx = x0 + ex * u, cy = y0 + ey * u, dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy); if (d >= r || d < 0.01) return;
    const nx = dx / d, ny = dy / d, wx = D ? D.vx || 0 : 0, wy = D ? D.vy || 0 : 0, vn = (b.vx - wx) * nx + (b.vy - wy) * ny; b.x += nx * (r - d); b.y += ny * (r - d); if (vn < 0) { const e = s && s.k === 'gum' ? 0.45 : vn < -190 ? e0 : 0; b.vx -= nx * vn * (1 + e); b.vy -= ny * vn * (1 + e); if (body) body.bump = Math.max(body.bump || 0, -vn); }
    if (!foot || ny < foot[1]) foot = [nx, ny, D, s];
  };
  for (let n = 0; n < 2; n++) { const L = st.C.B.get(Math.floor(b.x / 160)); if (L) for (const e of L) { if (e.y0 > b.y + 60 && e.y1 > b.y + 60 || e.y0 < b.y - 60 && e.y1 < b.y - 60) continue; if (e.s.off) continue; test(e.x0, e.y0, e.x1, e.y1, null, e.s); } for (const d of st.dyn) if (b.x > Math.min(d.x0, d.x1) - 40 && b.x < Math.max(d.x0, d.x1) + 40) test(d.x0, d.y0, d.x1, d.y1, d, null); }
  if (b.x > 2130 && b.x < 3000 && b.y > 2100) for (const [i, [cx, cy, R, w]] of st.C.cogs.entries()) { const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy); if (d < R + r) { const nx = dx / d, ny = dy / d; b.x = cx + nx * (R + r); b.y = cy + ny * (R + r); const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= nx * vn; b.vy -= ny * vn; } const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, a = clamp(w * R * 1.05 - vt, -9, 9); if (body) { b.vx += tx * a; b.vy += ty * a; b.cog = b.cog === undefined || b.cog === i ? i : 9; } if (!foot || ny < foot[1]) foot = [nx, ny, null, null]; } }
  if (b.x > 960 && b.x < 2240 && b.y < 1220 && st.sink < 2) { // the heap in the globe
    const y = gmachHeap(st, b.x), y2 = gmachHeap(st, b.x + 6); if (b.y > y - r && y - b.y > -200) { const m = (y2 - y) / 6, l = Math.hypot(1, m), nx = m / l, ny = -1 / l; b.y = y - r; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= nx * vn; b.vy -= ny * vn; } if (!foot || ny < foot[1]) foot = [nx, ny, null, null]; }
    const d = Math.hypot(b.x - 1600, b.y - 640), R = 616 - r; if (d > R && b.y < 1060) { const nx = (1600 - b.x) / d, ny = (640 - b.y) / d; b.x = 1600 - nx * R; b.y = 640 - ny * R; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= nx * vn * 1.3; b.vy -= ny * vn * 1.3; } }
    if (b.y > 1080) { if (b.x < 1540 + r) { b.x = 1540 + r; b.vx = Math.max(0, b.vx); } if (b.x > 1660 - r) { b.x = 1660 - r; b.vx = Math.min(0, b.vx); } }
  }
  return foot;
}
function gmachRoll(st, q, inp, hop, act, dt) {
  const free = q.stun <= 0, dx = free ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0, sp = Math.hypot(q.vx, q.vy); if (dx) q.face = dx;
  if (q.on > 0) { // along the ground it touches
    let tx = -q.ny, ty = q.nx; if (Math.abs(tx) > 0.25 ? tx < 0 : ty < 0) { tx = -tx; ty = -ty; } const steep = Math.abs(tx) <= 0.25, v = q.vx * tx + q.vy * ty, d = steep ? Math.sign(v) * (dx ? 1 : 0) : dx; if (d && v * d < GMACH.run) { q.vx += tx * d * GMACH.acc * dt * (v * d < 0 ? 1.7 : 1); q.vy += ty * d * GMACH.acc * dt * (v * d < 0 ? 1.7 : 1); }
    const k = Math.exp(-dt * (dx ? 0.12 : 1.1)); q.vx *= k; q.vy *= k; if (hop && free) { q.vy = Math.min(q.vy, 0) - GMACH.jump; q.vx += q.nx * 90; q.on = 0; q.air = 0; q.sq = 0.7; Sfx.play('gmachHop', gmachP(q.k)); }
    else if (act && free) { q.vy = -340; q.on = 0; q.slam = -0.13; Sfx.play('gmachHop', gmachP(q.k) * 1.2); }
  } else { if (dx && q.vx * dx < 300) q.vx += dx * 560 * dt; if (act && free && !q.slam) q.slam = 0.001; }
  if (q.slam < 0) { q.slam += dt; if (q.slam >= 0) q.slam = 0.001; } if (q.slam > 0) { q.slam += dt; q.vx *= Math.exp(-dt * 5); q.vy = Math.max(q.vy, GMACH.slam); if (q.slam < 0.01) Sfx.play('gmachTube', 1.6); }
  q.vy += GMACH.g * dt; const cap = 720; if (sp > cap && q.slam <= 0) { q.vx *= cap / sp; q.vy *= cap / sp; } q.x += q.vx * dt; q.y += q.vy * dt; q.bump = 0; q.land = 0; q.cog = undefined;
  let f = gmachHit(st, q, GMACH.r, 0.18, q); const w = st.saw; if (!w.up && q.x > 400 && q.x < 762 && q.y > 1500 && q.y < w.y + 90) { // (the plank never presses one of them through the floor of the pit)
    const y = w.y - 34 + Math.sin(w.a) * clamp(q.x - 580, -158, 158) / Math.cos(w.a) - GMACH.r / Math.cos(w.a); if (q.y > y + 1) { q.y = y; q.vy = Math.min(q.vy, 0); if (!f || f[1] > -0.5) f = [Math.sin(w.a), -Math.cos(w.a), st.dyn.find(d => d.id === 'saw') || null, null]; } }
  q.foot = f; q.on = Math.max(0, q.on - dt); q.air += dt;
  if (f) { q.nx = f[0]; q.ny = f[1]; if (q.ny < 0.35) { if (q.slam > 0) gmachSlammed(st, q); if (q.air > 0.16 && q.bump > 110) { q.sq = clamp(q.bump / 700, 0.2, 1); Sfx.play('gmachClack', clamp(q.bump / 500, 0.3, 1), gmachP(q.k)); q.land = q.bump; if (q.bump > 300) FX.dust(q.x, q.y + 22, 0, 4, 'rgba(255,240,250,0.7)'); } q.on = 0.07; q.air = 0; q.ax = q.x; q.ay = q.y; } else if (q.bump > 220) { Sfx.play('gmachClack', 0.8, gmachP(q.k)); q.sq = 0.5; } }
  q.rot += (q.on > 0 ? (q.vx * -q.ny + q.vy * q.nx) : q.vx) / GMACH.r * dt;
}
function gmachSlammed(st, q) { // the slam lands: what was under it
  q.slam = 0; q.sq = 1; q.vy = -120; Sfx.play('gmachSlam'); fxShake(0.12); FX.ring(q.x, q.y + 20, 60, '#ffffff', 5, 0.28); FX.dust(q.x, q.y + 22, 0, 8, 'rgba(255,240,250,0.8)'); rumble(q.k, 0.5, 0.3, 90); st.slams++;
  for (const b of st.G) { const d = Math.hypot(b.x - q.x, b.y - q.y); if (d < 150) { b.vy -= 420 * (1 - d / 170); b.vx += Math.sign(b.x - q.x) * 180; b.t = 0; } }
  const o = st.q[1 - q.k], w = st.saw; if (!w.up && q.foot && q.foot[2] && q.foot[2].id === 'saw' && Math.abs(q.x - 580) > 40) { const s = Math.sign(q.x - 580); w.a = w.to = s * 0.2; w.kick = 1; if (o.foot && o.foot[2] && o.foot[2].id === 'saw' && (o.x - 580) * s < -40 && o.s === 'roll') { Sfx.play('gmachBoing', 1.1); FX.word('BOING!', 580, 1630, '#ffe27a', 32); st.boings++; if (s > 0) gmachFly(o, 330, 1416, 150, 0.85); else gmachFly(o, 800, 1538, 150, 0.8); } }
  if (!w.btn && Math.abs(q.x - 318) < 60 && Math.abs(q.y - 1416) < 30) { w.btn = 1; Sfx.play('gmachCrank'); HUD.say('The seesaw goes up like a lift!', 2.4); }
  if (st.jaw.s === 'no' && Math.abs(q.x - 3590) < 62 && Math.abs(q.y - 1456) < 30) { st.jaw.btn = 1; Sfx.play('gmachCrank'); if (o.s !== 'rail' && o.x < 3420) gmachRail(st, o, 'up', 760, { end: [90, 0] }); }
  const B = st.vat; if (B.s === 'pump') for (const s of [0, 1]) if (Math.abs(q.x - (s ? 7060 : 6560)) < 84 && q.y > 3440) { if (B.side === s) gmachPump(st, 1, s); else { Sfx.play('gmachNo'); FX.word('Other one!', q.x, q.y - 60, '#ffd0e4', 20); } }
}
function gmachPump(st, k, s) { const B = st.vat; B.n += k; B.side = 1 - s; B.kick = 1; Sfx.play('gmachPump', B.n); FX.smoke(6810, 3500, 5, 'rgba(255,190,225,0.8)', 12); if (B.n >= 7) { B.s = 'go'; B.t = 0; Sfx.play('gmachBoing', 0.7); FX.word('HOP ON!', 6810, 3560 - B.R, '#ffffff', 34); for (const q of st.q) gmachFly(q, 6810 + (q.k ? 46 : -46), 3560 - 2 * B.R - 44, 90, 0.8, 'bub'); } }
function gmachTick(st, dt) {
  const C0 = st.C, Q = st.q, ps = G.players, w = st.saw, O = st.sort, F = st.lift, J = st.jaw, B = st.vat, K = st.crank; st.t += dt; const t = st.t;
  // the coin drops, the crank turns, the globe drains
  if (t > 0.9 && !st.coin) { st.coin = 0.001; Sfx.play('gmachCoin'); fxShake(0.3); FX.word('CLINK!', 1600, 420, '#ffe27a', 40); } if (st.coin) st.coin += dt; if (t > 2 && !st.open) { st.open = 1; Sfx.play('gmachCrank'); Sfx.play('gmachPour'); HUD.chapter('The Globe', 'Somebody wants a gumball'); fxShake(0.2); } if (st.open && st.sink < 1) st.sink = Math.min(1, st.sink + dt / 2.7);
  // what moves: the seesaw on its piston, doors, the lift, the bellows
  const D = st.dyn = [], on = (q, id) => q.s === 'roll' && q.foot && q.foot[2] && q.foot[2].id === id; let sum = 0; for (const q of Q) if (on(q, 'saw') && Math.abs(q.x - 580) > 12) sum += Math.sign(q.x - 580); if (w.btn) w.to = 0; else if (sum) w.to = Math.sign(sum) * 0.2; w.a += clamp(w.to - w.a, -2.4 * dt, 2.4 * dt); w.kick = Math.max(0, w.kick - dt * 3);
  const ride = w.btn && !w.up && Q.some(q => q.s === 'roll' && q.x > 404 && q.x < 750 && q.y > w.y - 110 && q.y < w.y); const pv = ride ? -190 : 0; w.y += pv * dt; if (w.btn && w.y <= 1474) { w.y = 1474; if (!w.up) { w.up = 1; Sfx.play('gmachSlam'); HUD.chapter('Down the Chute'); } } if (ride && Math.floor(t * 9) !== Math.floor((t - dt) * 9)) Sfx.play('gmachFlap', 0.6);
  if (st.t > 0) { D.push({ id: 'pist', x0: 402, y0: w.y, x1: 760, y1: w.y, vy: pv }); const c = Math.cos(w.a) * 158, s = Math.sin(w.a) * 158; D.push({ id: 'saw', x0: 580 - c, y0: w.y - 34 - s, x1: 580 + c, y1: w.y - 34 + s, vy: pv }); if (!w.up) D.push({ id: 'shut', x0: 238, y0: 1290, x1: 238, y1: 1440 }); }
  if (O.gate < 1) D.push({ id: 'door', x0: 1985, y0: 1830 - O.gate * 330, x1: 1985, y1: 2190 - O.gate * 330 }); if (O.s === 'open' && O.gate < 1) O.gate = Math.min(1, O.gate + dt * 1.6);
  D.push({ id: 'lift', x0: 3203, y0: F.y, x1: 3397, y1: F.y, vy: -F.v }); if (J.s === 'no' || J.s === 'drop') D.push({ id: 'gate', x0: 3764, y0: 1240, x1: 3764, y1: 1480 });
  for (const s of [0, 1]) { const to = B.s === 'pump' && B.side === s ? 3496 : 3546, v = clamp((to - B.y[s]) / dt, -240, 320); B.y[s] += v * dt; const x = s ? 7060 : 6560; D.push({ id: 'bel' + s, x0: x - 74, y0: B.y[s], x1: x + 74, y1: B.y[s], vy: v }); D.push({ x0: x - 74, y0: B.y[s], x1: x - 74, y1: 3560 }, { x0: x + 74, y0: B.y[s], x1: x + 74, y1: 3560 }); } if (st.hatch) D.push({ id: 'hatch', x0: 6690, y0: 1800, x1: 6930, y1: 1800 });
  // the two of them
  for (const q of Q) {
    const p = ps[q.k], inp = p.input, o = Q[1 - q.k], hop = p.pendingJump > 0 || (inp.up && !q.wasUp), act = p.pendingAct > 0; p.pendingJump = 0; p.pendingAct = 0; q.wasUp = inp.up; q.stun = Math.max(0, q.stun - dt); q.safe = Math.max(0, q.safe - dt); q.sq *= Math.exp(-dt * 7); q.dx = q.stun > 0 ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0); q.st += dt;
    if (q.s === 'roll') {
      gmachRoll(st, q, inp, hop, act, dt); q.seat = null;
      if (q.y > 1112 && q.y < 1300 && q.x > 1530 && q.x < 1670) gmachRail(st, q, 'neck', 560, { end: [-300, 90] });
      else if (q.foot && q.foot[3] && q.foot[3].k === 'goo') { q.s = 'stuck'; q.st = 0; q.vx = q.vy = 0; st.ouch++; Sfx.play('gmachSplat'); FX.splash(q.x, q.y + 10, 1.4, '#ff8fc4'); FX.word('SPLAT!', q.x, q.y - 50, '#ffd0e4', 24); gmachSpill(st, q, 2); }
      else if (q.cog === 9 && q.x < 2571) { q.vy = -640; q.vx = (q.dx || 1) * 210; q.on = 0; q.sq = 1; Sfx.play('gmachBoing', 1.3); FX.word('Squish!', q.x, q.y - 40, '#ffe27a', 20); }
      // the hamster wheel under the lift, the crank at the top
      if (q.on > 0 && !F.top && Math.abs(q.x - 3080) < 14 && q.y > 2100 && o.x > 3206 && o.x < 3396 && o.s === 'roll') Object.assign(q, { s: 'wheel', st: 0, x: 3080, y: 2166, vx: 0, vy: 0 });
      if (q.on > 0 && K.s === 'turn' && Math.abs(q.x - 7250) < 26 && q.y > 1700) Object.assign(q, { s: 'crank', st: 0, vx: 0, vy: 0 });
      // springs, arrows and the loop of the marble run
      if (q.x > 3700 && q.x < 6360 && q.y < 3500) { for (const [x, y] of C0.drops) if (Math.abs(q.x - x) < 40 && Math.abs(q.y - y) < 44 && q.vy > -120) { q.vy = -500; q.y -= 4; q.on = 0; q.sq = 1; q.slam = 0; Sfx.play('gmachBoing', 1.2 + gmachP(q.k) * 0.2); st.bump[x] = 1; } for (const [x, y, d] of C0.boost) if (q.on > 0 && Math.abs(q.x - x) < 46 && Math.abs(q.y - y) < 60 && q.vx * d < 590) { if (q.vx * d < 480) { Sfx.play('gmachTube', 1.4); FX.sparks(q.x, q.y + 16, 8, '#ffe27a', d > 0 ? 3.14 : 0, 0.6, 300); } q.vx = d * 620; } if (Math.abs(q.x - 4890) < 12 && q.y > 2300 && q.y < 2460 && q.vx < -300) gmachRail(st, q, 'loop', 720, { end: [-600, -30] }); }
    } else if (q.s === 'rail') {
      const R = q.rl; R.u += R.v * dt; if (R.acc) R.v = Math.min(R.acc, R.v + 300 * dt); let i = R.d; while (i < R.L.length - 2 && R.L[i + 1] < R.u) i++; R.d = i; const u = clamp((R.u - R.L[i]) / (R.L[i + 1] - R.L[i] || 1), 0, 1), x = R.P[i][0] + (R.P[i + 1][0] - R.P[i][0]) * u, y = R.P[i][1] + (R.P[i + 1][1] - R.P[i][1]) * u; q.vx = (x - q.x) / dt; q.vy = (y - q.y) / dt; q.x = x; q.y = y; q.rot += R.v / GMACH.r * dt * Math.sign(q.vx || 1);
      if (R.u >= R.L[R.L.length - 1]) { q.s = 'roll'; q.vx = R.end ? R.end[0] : q.vx; q.vy = R.end ? R.end[1] : q.vy; q.air = 0.3; q.st = 0; }
    } else if (q.s === 'fly') {
      const f = q.f; f.t += dt; const u = Math.min(1, f.t / f.T), x = f.x0 + (f.x - f.x0) * u, y = f.y0 + (f.y - f.y0) * u - 4 * f.h * u * (1 - u); q.vx = (x - q.x) / dt; q.vy = (y - q.y) / dt; q.x = x; q.y = y; q.rot += dt * 7; if (u >= 1) { q.s = f.then || 'roll'; q.st = 0; q.vx = clamp(q.vx, -260, 260); q.vy = 0; q.air = 0.3; q.sq = 0.8; Sfx.play('gmachClack', 0.8, gmachP(q.k)); }
    } else if (q.s === 'stuck') { if (q.st > 0.45) gmachRail(st, q, 'goo', 900, { end: [60, -160] }); }
    else if (q.s === 'flat') { q.vx = q.vy = 0; if (q.st > 0.5) { const u = gmachPath(C0, J.u + 470); q.safe = 1.6; gmachFly(q, u[0], u[1] + 84, 90, 0.6); } }
    else if (q.s === 'wheel') { q.rot += q.dx * 9 * dt; q.vx = q.dx * 220; if (F.top || !(o.x > 3200 && o.x < 3420) || hop && !q.dx) { if (o.s === 'roll' || o.s === 'fly') { q.s = 'roll'; q.vy = hop ? -400 : 0; q.vx = hop ? -160 : 0; if (F.top && !hop) { q.s = 'wheel'; } } } }
    else if (q.s === 'crank') { q.rot += (K.v * 5 + q.dx * 2) * dt; q.vx = q.dx * 220; const tx = 7250 + (Q[1 - q.k].s === 'crank' ? (q.k ? 27 : -27) : 0), a = (tx - 7250) / 150; q.x += (tx + (K.v - q.dx * 0.6) * 5 - q.x) * Math.min(1, dt * 8); q.y = 1640 + Math.sqrt(136 * 136 - Math.pow(q.x - 7250, 2)); if (hop && K.v < 0.3) q.sq = 0.6; }
    if (!Number.isFinite(q.x + q.y) || q.y > 3780) { q.x = o.x; q.y = o.y - 60; q.vx = q.vy = 0; q.s = 'roll'; }
    // golden gumballs
    const far = q.s === 'bub' ? 66 : 42; for (const n of C0.N) if (!n.got && Math.abs(n.x - q.x) < far && Math.abs(n.y - q.y) < far) { n.got = 1; st.gold += n.v; st.run = Math.min(12, t - st.runT < 0.6 ? st.run + 1 : 0); st.runT = t; Sfx.play('gmachGold', 1 + st.run * 0.05); FX.glint(n.x, n.y, '#ffe27a', n.v > 1 ? 16 : 9); if (n.v > 1) { FX.sparks(n.x, n.y, 10, '#ffd447'); FX.word('+5', n.x, n.y - 20, '#ffe27a', 22); } }
    p.x = q.x - 11; p.y = q.y - 12; p.vx = q.vx; p.vy = q.vy;
  }
  // they nudge each other when both are slow
  { const [a, b] = Q, d = gmachDist(a, b); if (a.s === 'roll' && b.s === 'roll' && d < 44 && d > 0.1 && Math.abs(a.vx - b.vx) < 260 && a.y > 1300) { const e = (44 - d) * Math.min(1, dt * 9) * (a.x < b.x || a.x === b.x && a.k < b.k ? -1 : 1); a.x += e; b.x -= e; } }
  gmachSort(st, dt); gmachLift(st, dt); gmachChase(st, dt); gmachVat(st, dt); gmachCrank(st, dt);
  // loose gumballs
  const V = Cam.view(); st.half = !st.half; if (st.half) { const h = dt * 2; for (let i = st.G.length - 1; i >= 0; i--) { const b = st.G[i]; b.t += h; if (b.x < V.x - 500 || b.x > V.x + V.w + 500 || b.y > V.y + V.h + 500 || b.y > 3700) { if (b.t > 3) st.G.splice(i, 1); continue; } b.vy += 1400 * h; b.vx *= Math.exp(-h * 0.5); b.x += b.vx * h; b.y += b.vy * h; b.a += b.vx / b.r * h; if (b.py < b.y) for (const [x0, x1, y] of C0.flats) if (b.py <= y && b.y > y - b.r && b.x > x0 && b.x < x1) { b.y = y - b.r; b.vy = Math.min(b.vy, -b.vy * 0.3); } /* (a heap must not press one through a floor) */ const f = gmachHit(st, b, b.r, 0.35, null); b.py = b.y; if (f && f[3] && f[3].k === 'goo' || b.t > 0.8 && b.y > 2262 && b.y < 2420 && (Math.abs(b.x - 2430) < 34 || Math.abs(b.x - 2711) < 34)) { st.G.splice(i, 1); continue; } for (const q of Q) { const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy), m = b.r + 26; if (d < m && d > 0.1) { b.x = q.x + dx / d * m; b.y = q.y + dy / d * m; b.vx += dx / d * 90 + q.vx * 0.3; b.vy += dy / d * 90 - 40; } } for (let j = i - 1; j >= Math.max(0, i - 24); j--) { const e = st.G[j], dx = b.x - e.x, dy = b.y - e.y, m = b.r + e.r; if (Math.abs(dx) < m && Math.abs(dy) < m) { const d = Math.hypot(dx, dy) || 1; if (d < m) { const s = (m - d) / 2 / d; b.x += dx * s; b.y += dy * s; e.x -= dx * s; e.y -= dy * s; const v = ((b.vx - e.vx) * dx + (b.vy - e.vy) * dy) / d; if (v < 0) { b.vx -= dx / d * v * 0.6; b.vy -= dy / d * v * 0.6; e.vx += dx / d * v * 0.6; e.vy += dy / d * v * 0.6; } } } } } }
  for (let i = st.bits.length - 1; i >= 0; i--) { const b = st.bits[i]; b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > 1.2) st.bits.splice(i, 1); } for (const k in st.bump) st.bump[k] *= Math.exp(-dt * 6);
  // one who is left far behind is sucked up and blown to the other
  const ch = J.s === 'run' || J.s === 'drop'; const [a, b] = Q, far = gmachDist(a, b) > 1250 || !w.up && Math.max(a.y, b.y) > 1860, lost = gmachDist(a, b) > 650 && Math.floor(gmachOrder(a)) !== Math.floor(gmachOrder(b)); // (lost: a part behind the other, without being that far away. It takes 12 seconds then)
  if (!ch && a.s === 'roll' && b.s === 'roll' && (far || lost)) { st.apart += dt * (far ? 1 : 0.3); if (st.apart > 3.5) { const back = gmachOrder(a) < gmachOrder(b) ? a : b, on2 = back === a ? b : a; Sfx.play('gmachTube'); FX.word('Whoosh!', back.x, back.y - 40, '#dff6ff', 24); gmachFly(back, on2.x, on2.y - 10, 260, 0.9); st.apart = 0; } } else st.apart = 0;
  gmachCam(st);
}
// how far along somebody is, roughly
const gmachOrder = q => (q.y < 1300 && q.x < 2300 ? 0 : q.x < 2060 ? (q.y < 1800 ? 1 : 2) : q.x < 3440 ? 3 : q.x < 6360 ? 4 + gmachLane(q) * 0.1 : q.x < 7200 && q.y > 1900 ? 5 : 6), gmachLane = q => (q.y < 2000 ? 0 : q.y < 2700 ? 1 : 2);
function gmachPath(C0, u) { u = clamp(u, 0, C0.JL - 1); let i = 0, j = C0.Jl.length - 1; while (j - i > 1) { const m = (i + j) >> 1; if (C0.Jl[m] <= u) i = m; else j = m; } const k = (u - C0.Jl[i]) / (C0.Jl[j] - C0.Jl[i]); return [C0.jaw[i][0] + (C0.jaw[j][0] - C0.jaw[i][0]) * k, C0.jaw[i][1] + (C0.jaw[j][1] - C0.jaw[i][1]) * k]; }
function gmachSort(st, dt) { // two flaps, eight gumballs, four bins
  const O = st.sort, Q = st.q; for (const q of Q) if (q.s === 'roll' && O.s !== 'open') for (const s of [0, 1]) if (Math.abs(q.x - (s ? 1810 : 1190)) < 86 && q.y > 2120) { q.seat = s; if (q.dx && q.dx !== O.f[s] && O.s === 'run') { O.f[s] = q.dx; O.kick[s] = 1; Sfx.play('gmachFlap', s ? 1.3 : 1); } }
  for (const s of [0, 1]) { O.kick[s] *= Math.exp(-dt * 8); O.fa[s] += (O.f[s] - O.fa[s]) * Math.min(1, dt * 16); }
  if (O.s === 'wait') { if (Q.every(q => q.x > 1060 && q.x < 1980 && q.y > 2060 && q.s === 'roll')) { O.s = 'run'; O.next = 1.4; HUD.chapter('The Sorter', 'One flap each'); Sfx.play('gmachCrank'); } return; }
  if (O.s !== 'run') return; O.next -= dt; const fly = O.b.length;
  if (O.next <= 0 && O.n + fly < 8 && fly < 3) { if (!O.q.length) O.q.push(Math.floor(Math.random() * 4)); O.b.push({ c: O.q.shift(), t: 0 }); O.next = 3.2 - 0.17 * (O.n + fly); Sfx.play('gmachClack', 1, 0.8); }
  for (let i = O.b.length - 1; i >= 0; i--) { const b = O.b[i], was = b.t; b.t += dt; if (was < 0.95 && b.t >= 0.95) { b.a = O.f[0]; Sfx.play('gmachClack', 0.6); } if (was < 1.75 && b.t >= 1.75) { b.b = O.f[1]; Sfx.play('gmachClack', 0.6, 1.2); }
    if (b.t > 2.45) { const n = (b.a > 0 ? 2 : 0) + (b.b > 0 ? 1 : 0), x = 1290 + n * 140; O.b.splice(i, 1); O.puff[n] = 1; if (n === b.c) { O.bad = 0; O.n++; O.bin[n]++; Sfx.play('gmachYes', O.n); FX.word(['Yum!', 'Nice!', 'Yes!', 'Yum!'][n], x, 1970, GMACH_BIN[n][0], 24); FX.sparks(x, 2010, 10, GMACH_BIN[n][0]); st.gold += 1; if (O.n >= 8) { O.s = 'open'; O.t = 0; Sfx.play('gmachPour'); FX.word('SORTED!', 1500, 1900, '#ffe27a', 44); fxShake(0.3); for (let k = 0; k < 4; k++) gmachDrop(st, 1290 + k * 140, 2010, 9, 60, 60); HUD.chapter('The Cogs', 'Mind the gap'); } } else { O.miss++; O.bad = (O.bad || 0) + 1; O.q.splice(Math.min(1, O.q.length), 0, O.bad > 1 ? (O.f[0] > 0 ? 2 : 0) + (O.f[1] > 0 ? 1 : 0) : b.c); /* (after two in a row one comes that fits the flaps as they are) */ Sfx.play('gmachNo'); FX.word('Wrong bin!', x, 1970, '#ffffff', 22); } } }
  for (let i = 0; i < 4; i++) O.puff[i] *= Math.exp(-dt * 4);
}
function gmachLift(st, dt) {
  const F = st.lift, Q = st.q, run = Q.find(q => q.s === 'wheel'), r = Q.find(q => q.s === 'roll' && q.x > 3200 && q.x < 3400 && q.y < F.y && q.y > F.y - 170); F.kick = Math.max(0, F.kick - dt); if (F.top) { F.v = 0; return; }
  const want = F.kick > 0 ? -430 : run && r ? (run.dx ? run.dx * 172 : -34) : -120; F.v += (want - F.v) * Math.min(1, dt * 7); const y0 = F.y, pit = Q.find(q => q.s === 'roll' && q.x > 3200 && q.x < 3400 && q.y > Math.max(2196, F.y)); F.y = clamp(F.y - F.v * dt, 1480, pit ? Math.max(2110, F.y) : 2190); if (pit) { F.pit = (F.pit || 0) + dt; if (F.pit > 0.5) { F.pit = 0; Sfx.play('gmachBoing', 1.2); FX.word('Out you hop!', pit.x, 2170, '#ffe27a', 22); gmachFly(pit, 3158, 2160, 90, 0.5); } } else F.pit = 0; // (nobody stays under it)
  if (F.y === y0) F.v = 0; F.a += (F.v / 60) * dt; if (!run) F.best = 1e9; else if (F.y < (F.best || 1e9) - 4) { F.best = F.y; F.slack = 0; } else F.slack = (F.slack || 0) + dt; // (slack: how long the lift hasn't come any higher)
  if (run && r && !F.told) { F.told = 1; HUD.chapter('The Hamster Lift', 'Stop for the steam'); } if (run && run.dx && Math.floor(st.t * 7) !== Math.floor((st.t - dt) * 7)) Sfx.play('gmachFlap', 0.7 + (2190 - F.y) / 1000);
  for (const [y, d, ph] of st.C.jets) { const on = gmachJet(st.t, ph), was = gmachJet(st.t - dt, ph); if (on > 0 && was <= 0 && Q.some(q => Math.abs(q.y - y) < 500 && q.x > 2900 && q.x < 3500)) Sfx.play('gmachSteam'); if (on > 0.15 && r && Math.abs(r.y - y) < 34 && r.safe <= 0) { gmachOuch(st, r, 'PSSST!', d * 160, -60); F.kick = 0.3; } }
  if (F.y <= 1480) { F.top = 1; Sfx.play('gmachSlam'); fxShake(0.15); }
}
const gmachJet = (t, ph) => { const u = ((t + ph) % 3 + 3) % 3; return u < 1.35 ? Math.min(1, u * 6, (1.35 - u) * 8) : 0; };
function gmachChase(st, dt) {
  const J = st.jaw, C0 = st.C, Q = st.q; J.t += dt; if (J.s === 'no') { if (J.btn && Q.every(q => q.x > 3400 && q.y < 1500 && q.s === 'roll')) { J.hold = (J.hold || 0) + dt; if (J.hold > 0.55) { J.s = 'drop'; J.t = 0; J.x = 3470; J.y = 700; J.vy = 0; Sfx.play('gmachCrack'); fxShake(0.5); FX.word('CRACK!', 3470, 1240, '#ffffff', 40); } } return; }
  const beat = Math.floor(st.t * 5) !== Math.floor((st.t - dt) * 5);
  if (J.s === 'drop') { J.vy += 1700 * dt; J.y += J.vy * dt; for (const q of Q) if (q.x < 3600 && q.s === 'roll') q.vx = Math.max(q.vx, 260); if (J.y >= 1366) { J.y = 1366; J.s = 'run'; J.u = 0; J.v = 0; J.t = 0; Sfx.play('gmachSlam'); Sfx.play('gmachCrack'); fxShake(0.8); FX.dust(3470, 1478, 0, 20, 'rgba(255,240,250,0.85)'); HUD.chapter('Jawbreaker!', 'Roll! Roll! Roll!'); gmachDrop(st, 3470, 1300, 10, 160, -200); } return; }
  if (J.s !== 'run') return; let low = 1e9; for (const q of Q) { if (q.x > 6350) { q.pu = C0.JL + 400; } else if (q.s !== 'flat') { let bi = q.pi || 0, bd = 1e9; const scan = (a, b) => { for (let i = Math.max(0, a); i < Math.min(C0.jaw.length, b); i++) { const d = Math.hypot(C0.jaw[i][0] - q.x, C0.jaw[i][1] + 86 - q.y); if (d < bd) { bd = d; bi = i; } } }; scan(bi - 8, bi + 26); if (bd > 230) scan(0, C0.jaw.length); q.pi = bi; q.pu = C0.Jl[bi]; } low = Math.min(low, q.pu); }
  const gap = low - J.u, to = clamp(265 + (gap - 300) * 1.15, 215, 640); J.v += (to - J.v) * Math.min(1, dt * 2.2); J.u += J.v * dt; const [x, y] = gmachPath(C0, J.u); J.a += (x - J.x) / 112; J.x = x; J.y = y; if (beat) Sfx.play('gmachRoll', clamp(1 - gap / 900, 0, 1)); if (gap < 420) fxShake(0.02);
  for (const q of Q) if (q.s === 'roll' && q.safe <= 0 && Math.hypot(q.x - J.x, q.y - J.y) < 128) { q.s = 'flat'; q.st = 0; st.ouch++; Sfx.play('gmachSplat'); FX.word('SQUASH!', q.x, q.y - 60, '#ffffff', 34); fxShake(0.35); gmachSpill(st, q, 4); rumble(q.k, 1, 0.7, 260); }
  for (const g of st.G) if (Math.hypot(g.x - J.x, g.y - J.y) < 118) { g.vx = (g.x - J.x) * 5; g.vy = -320; g.y -= 6; }
  if (J.u >= C0.JL - 2) { J.s = 'stuck'; J.t = 0; Sfx.play('gmachCrack'); Sfx.play('gmachSlam'); fxShake(1); Cam.punch(0.06); FX.word('THUNK!', 6400, 3180, '#ffffff', 46); FX.shards(6370, 3340, 22, ['#ffd0e4', '#ff7ab8', '#ffffff', '#8fd8ff'], 420); for (const q of Q) if (q.x < 6470) { q.x = 6480; q.vx = 420; q.vy = -300; q.s = 'roll'; } }
}
function gmachVat(st, dt) {
  const B = st.vat, Q = st.q, J = st.jaw; B.t += dt; B.kick *= Math.exp(-dt * 6); B.R += (30 + B.n * 13 - B.R) * Math.min(1, dt * 7);
  if (B.s === 'no') { if (Q.every(q => q.x > 6380 && q.y > 3000 && q.x < 7160) && J.s === 'stuck') { B.s = 'pump'; B.t = 0; HUD.chapter('The Bubble Vat', 'Slam the high side, in turns'); } return; }
  if (B.s === 'pump') { for (const q of Q) if (q.land > 0) { const s = q.x > 6810 ? 1 : 0; if (q.land > 330 && Math.abs(q.x - (s ? 7060 : 6560)) < 80 && B.side === s && B.kick < 0.2) gmachPump(st, 0.5, s); } if (B.n > 0 && B.kick < 0.05) B.n = Math.max(0, B.n - 0.16 * dt); return; }
  if (B.s === 'go') { B.x = 6810; B.y0 = 3560 - B.R; if (Q.every(q => q.s === 'bub')) { B.s = 'rise'; B.vx = 0; B.vy = 0; B.hit = 0; HUD.chapter('Bubble Ride', 'Lean the same way'); } return gmachSeat(st); }
  if (B.s === 'rise') {
    B.hit = Math.max(0, B.hit - dt); const lean = Q[0].dx + Q[1].dx; B.vx += (lean * 104 - B.vx) * Math.min(1, dt * 2.1); B.vy += ((B.hit > 0.75 ? 70 : -114) - B.vy) * Math.min(1, dt * 3); B.x += B.vx * dt; B.y0 += B.vy * dt; const R = 121; if (B.x < 6460 + R) { B.x = 6460 + R; B.vx = Math.max(0, B.vx); } if (B.x > 7160 - R) { B.x = 7160 - R; B.vx = Math.min(0, B.vx); } B.y0 = Math.min(B.y0, 3560 - R);
    for (const tp of st.C.tips) { const x0 = tp.d > 0 ? 6460 : 7160; for (const e of [-70, 70]) { const ex = tp.x - x0, ey = -e, u = clamp(((B.x - x0) * ex + (B.y0 - tp.y - e) * ey) / (ex * ex + ey * ey), 0, 1), dx = B.x - (x0 + ex * u), dy = B.y0 - (tp.y + e + ey * u), d = Math.hypot(dx, dy); if (d < R && d > 0.1) { B.x += dx / d * (R - d); B.y0 += dy / d * (R - d); if (B.hit <= 0) { B.hit = 1.1; B.vx = tp.d * 190; st.ouch++; Sfx.play('gmachFizz'); Sfx.play('gmachBoing', 1.5); FX.word('Pssshh!', B.x, B.y0 - 170, '#ffffff', 28); gmachSpill(st, Q[0], 3); FX.sparks(tp.x, tp.y, 10, '#dff6ff'); } } } }
    gmachSeat(st); if (B.y0 < 2010) { B.s = 'pop'; B.t = 0; Sfx.play('gmachPop'); Sfx.play('gmachBoing', 1.4); fxShake(0.4); hitStop(0.06); FX.ring(B.x, B.y0, 190, '#ffb0d8', 12, 0.4); FX.ring(B.x, B.y0, 130, '#ffffff', 6, 0.3); FX.shards(B.x, B.y0, 26, ['#ff9acb', '#ffd0e6', '#ff6fb4'], 460); FX.word('POP!', B.x, B.y0 - 90, '#ffffff', 60); for (const q of Q) gmachFly(q, 6990 + q.k * 60, 1776, 210, 0.95); }
    return;
  }
  if (B.s === 'pop' && !st.hatch && Q.every(q => q.s === 'roll' && q.y < 1800)) { st.hatch = 1; st.crank.s = 'turn'; HUD.chapter('The Crank', 'Run together!'); Sfx.play('gmachSlam'); }
}
function gmachSeat(st) { const B = st.vat, R = B.s === 'rise' ? 121 : B.R; for (const q of st.q) if (q.s === 'bub') { const d = q.k ? 46 : -46, dip = Math.sin(st.t * 5 + q.k * 2) * 2; q.x = B.x + d; q.y = B.y0 - Math.sqrt(Math.max(0, R * R - d * d)) - 16 + dip; q.vx = B.vx || 0; q.vy = B.vy || 0; q.rot += q.dx * DT * 3; } }
function gmachCrank(st, dt) {
  const K = st.crank, Q = st.q; if (K.s === 'no') return; K.t += dt;
  if (K.s === 'turn') { const I = Q.filter(q => q.s === 'crank'), sum = I.reduce((a, q) => a + q.dx, 0), to = I.length === 2 ? (Math.abs(sum) === 2 ? sum * 1.5 : sum * 0.3) : sum * 0.12; K.v += (to - K.v) * Math.min(1, dt * 2.4); if (Math.abs(K.a) < 0.4 && K.v < 0) K.v = 0; K.a = Math.max(0, K.a + K.v * dt); const n = Math.floor(K.a / 6.2832); if (n > K.n) { K.n = n; Sfx.play('gmachCoin'); Sfx.play('gmachPour'); fxShake(0.35); FX.word(['CLUNK!', 'CLUNK!', 'JACKPOT!'][n - 1] || 'CLUNK!', 7250, 1420, '#ffe27a', 40 + n * 6); gmachDrop(st, 7250, 1300, 12, 500, 100); } if (K.v > 0.4 && Math.floor(K.a * 3) !== Math.floor((K.a - K.v * dt) * 3)) Sfx.play('gmachFlap', 0.8 + K.a * 0.05); if (K.n >= 3) { K.s = 'flood'; K.t = 0; K.u = -760; Sfx.play('gmachPour'); Sfx.play('gmachCrack'); fxShake(0.7); HUD.chapter('Out Through the Flap!'); } return; }
  if (K.s === 'flood') { K.u += (K.t < 0.9 ? 700 : 560) * dt; for (const q of Q) if (q.s === 'crank' && K.t > 0.75 + q.k * 0.12) gmachRail(st, q, 'out', 420, { acc: 700, end: [330, -260], quiet: q.k }); if (Q.some(q => q.x > 8100)) { if (!K.door) { K.door = 0.01; Sfx.play('gmachSlam'); Sfx.play('door'); fxShake(0.3); gmachDrop(st, 8260, 2360, 26, 120, -200); FX.sparks(8200, 2340, 16, '#fff2b0'); } } if (Q.every(q => q.x > 8300 && q.s === 'roll')) { K.s = 'out'; K.t = 0; st.won = 1; Sfx.play('gmachYes', 5); FX.word('FREE!', 8620, 2160, '#ffe27a', 56); } }
  if (K.door && K.door < 1) K.door = Math.min(1, K.door + dt * 4); if (K.s === 'out') { if (Math.floor(K.t * 12) !== Math.floor((K.t - dt) * 12) && K.t < 1.4) { const x = 8300 + Math.random() * 640; FX.sparks(x, 2060 + Math.random() * 120, 6, CQ.GUM[Math.floor(Math.random() * 7)]); } if (K.t > 1.9 && !st.done) { st.done = 1; levelClear(); } }
}
function gmachCam(st, snap) {
  const [a, b] = st.q, J = st.jaw, B = st.vat, K = st.crank, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; let w = 830, cx = mx, cy = my - 36, r = 3.4;
  if (a.y < 1250 && a.x < 2300 && b.y < 1250 && b.x < 2300) { w = 1260 - 260 * clamp(st.t / 5, 0, 1); cx = 1600 + (mx - 1600) * 0.45; cy = 700 + 220 * st.sink; r = 2.2; }
  else if (st.sort.s === 'run' || st.sort.s === 'open' && st.sort.t < 0 || (st.sort.s === 'wait' && mx > 1050 && my > 2050)) { w = 1150; cx = 1500; cy = 1914; r = 2.4; }
  else if (mx > 2950 && mx < 3440 && my > 1470 && !(J.s === 'run')) { w = Math.max(840, (Math.abs(a.y - b.y) + 330) * W / H); cx = 3250; }
  else if (J.s === 'drop') { w = 1040; cx = 3620; cy = 1330; }
  else if (J.s === 'run') { const lead = [a, b].reduce((p, q) => (q.pu < (p.pu || 1e9) ? q : p), a), vx = clamp((a.vx + b.vx) * 0.25, -200, 200); w = 1040; cx = mx + vx - (Math.sign(vx) || 1) * 60; cy = my - 30; r = 4.4; if (mx > 6330) { cx = 6810; cy = 3380; } }
  else if (B.s === 'pump' || B.s === 'go' || (J.s === 'stuck' && B.s === 'no')) { w = 1000; cx = 6810; cy = 3370; r = 2.6; }
  else if (B.s === 'rise') { w = 1040; cx = 6810; cy = B.y0 - 150; r = 5; } else if (B.s === 'pop' && K.s === 'no') { w = 1000; cx = 6960; cy = 1740; r = 2.6; }
  else if (K.s === 'turn') { w = 900; cx = 7220; cy = 1580; } else if (K.s === 'flood') { w = 1040; cx = mx + (K.t > 0.9 ? 120 : 0); cy = my - 50; r = 5; } else if (K.s === 'out') { w = 980 - 120 * clamp(K.t, 0, 1); cx = 8620; cy = 2250; }
  w = clamp(Math.max(w, Math.abs(a.x - b.x) + 420, (Math.abs(a.y - b.y) + 300) * W / H), 820, 1650); const k = snap ? 1 : 1 - Math.exp(-DT * r), c = st.cam || (st.cam = { x: cx, y: cy, w }); c.x += (cx - c.x) * k; c.y += (cy - c.y) * k; c.w += (w - c.w) * (snap ? 1 : 1 - Math.exp(-DT * 1.7)); const h = c.w * H / W; Cam.show(clamp(c.x - c.w / 2, 0, GMACH.W - c.w), clamp(c.y - h / 2, 0, GMACH.H - h), c.w, h, 0.4); if (snap) { const q = Cam.want(); Cam.cx = q.cx; Cam.cy = q.cy; Cam._z = q.z; Cam.place(); }
}

MODES.gumball = {
  medals: { bronze: 'Roll all the way through the machine', goals: [{ key: 'gold', gold: 120, silver: 80, more: true, word: 'golden gumball' }, { key: 'time', gold: 190, silver: 310 }, { key: 'ouch', gold: 5, silver: 14, word: 'bump' }] },
  medalValues() { const s = G.mst; return { gold: s.gold, ouch: s.ouch }; },
  stats() { const s = G.mst; return [['Golden gumballs', String(s.gold)], ['Slams', String(s.slams)], ['Sorted wrong', String(s.sort.miss)], ['Bumps and squashes', String(s.ouch)]]; },
  setup(st, L) {
    for (const row of L.grid) row.fill('.'); const C0 = gmachCourse(); const R = Brush.rng(7 + Math.floor(Math.random() * 90)), bag = [0, 1, 2, 3, 0, 1, 2, 3]; for (let i = 7; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } for (let i = 1; i < 7; i++) if (bag[i] === bag[i - 1]) [bag[i], bag[i + 1]] = [bag[i + 1], bag[i]];
    Object.assign(st, { C: C0, t: 0, sink: 0, gold: 0, slams: 0, boings: 0, ouch: 0, bits: [], G: [], bump: {}, dyn: [], run: 0, runT: 0, apart: 0, won: 0, done: 0, hatch: 0, cam: null, saw: { a: 0, to: 0, y: 1720, kick: 0 }, sort: { s: 'wait', f: [-1, -1], fa: [-1, -1], kick: [0, 0], q: bag, b: [], n: 0, miss: 0, next: 0, bin: [0, 0, 0, 0], puff: [0, 0, 0, 0], gate: 0, t: 0 }, lift: { y: 2190, v: 0, a: 0, kick: 0 }, jaw: { s: 'no', t: 0, a: 0, x: 3470, y: 700, u: 0, v: 0 }, vat: { s: 'no', n: 0, side: 0, R: 30, y: [3546, 3546], t: 0, kick: 0, x: 6810, y0: 3530 }, crank: { s: 'no', a: 0, v: 0, n: 0, t: 0 } });
    st.q = [0, 1].map(k => ({ k, x: k ? 1400 : 1310, y: 890, vx: 0, vy: 0, s: 'roll', st: 0, on: 0, air: 0, nx: 0, ny: -1, rot: 0, face: 1, sq: 0, slam: 0, stun: 0, safe: 0, dx: 0, seat: null, foot: null, pu: 0, pi: 0, ax: 1310, ay: 890 }));
    for (const p of G.players) Object.assign(p, { alive: false, respawnT: Infinity }); gmachCam(st, true);
  },
  step(dt) { gmachTick(G.mst, dt); },
  test: { GMACH, BIN: GMACH_BIN, jet: gmachJet, heap: gmachHeap, order: gmachOrder },
  pictures() { CQ.ahead(G.level.def.scenes); gmachSp('coin', 250, 250, 125, 125, GMART.coin); },
  backdrop() { return gmachBack(G.mst); },
  draw() { gmachDraw(G.mst); },
  drawTop() { gmachFront(G.mst); },
  hud() { gmachHud(G.mst); },
};

/* ---------- what it says ---------- */
function gmachHud(st) {
  const Q = st.q, O = st.sort, w = st.saw, F = st.lift, J = st.jaw, B = st.vat, K = st.crank, at = q => ({ at: [q.x, q.y - 34] }); HUD.count(0, () => gmachBlit(gmachGold(), 0, 0, 0.72), st.gold, 0); if (G.mode !== 'play' || st.won) return;
  const zone = q => q.x < 1000 && q.y > 1300 && q.y < 1760, a = Q[0], b = Q[1];
  if (!w.up && Q.some(zone)) { // the seesaw: one on the low end, one slams the high one
    const L = Q.find(q => q.x < 560 && q.x > 404 && q.y > 1560 && q.on > 0), sh = Q.find(q => q.x < 404 && q.y < 1450); if (w.btn) HUD.point(580, w.y - 80, { text: 'Both up' }); else if (sh) { HUD.point(318, 1390, { text: 'Slam it' }); if (Math.abs(sh.x - 318) < 70) HUD.prompt(sh.k, 'act', 'Slam!', at(sh)); } else if (L) { HUD.point(700, w.y - 110, { id: 1 - L.k, text: 'Slam here' }); const m = Q[1 - L.k]; if (m.x < 900 && m.x > 600) HUD.prompt(m.k, 'act', 'Slam!', at(m)); } else HUD.point(460, w.y - 70, { text: 'One here' }); }
  if (w.up && O.s === 'wait') { const up = Q.filter(q => q.x > 210 && q.x < 1000 && q.y > 1280 && q.y < 1500); if (up.length) HUD.point(172, 1360, up.length === 1 ? { id: up[0].k, text: 'Down here' } : { text: 'Down here' }); } // (the way on goes back to the left)
  if (O.s === 'wait' && Q.some(q => q.x > 1060 && q.y > 2000) && Q.some(q => q.x < 1060 && q.y > 1500)) HUD.point(1190, 2130); if (O.s === 'run') for (const s of [0, 1]) if (!Q.some(q => q.seat === s)) HUD.point(s ? 1810 : 1190, 2120, { text: 'One here' }); else { const q = Q.find(m => m.seat === s); if (O.n < 2) HUD.prompt(q.k, ['left', 'right'], 'Flip', at(q)); }
  if (!F.top && Q.some(q => q.x > 2990 && q.x < 3400 && q.y > 1500)) { const r = Q.find(q => q.x > 3206 && q.x < 3400), g = Q.find(q => q.s === 'wheel'); if (!r) HUD.point(3300, 2130, { text: 'One here' }); else if (!g) HUD.point(3080, 2040, { id: 1 - r.k, text: 'Run in here' }); else if (F.y > 2100 || F.slack > 1.2 && !st.C.jets.some(([y, , ph]) => r.y > y && r.y < y + 90 && gmachJet(st.t, ph) > 0)) HUD.prompt(g.k, 'right', 'Run!', at(g)); } // (again for whoever has stopped for the steam and doesn't go on)
  if (F.top && !J.btn) { HUD.point(3590, 1420, { text: 'Slam it' }); const q = Q.find(m => Math.abs(m.x - 3590) < 80); if (q) HUD.prompt(q.k, 'act', 'Slam!', at(q)); }
  if (B.s === 'pump') { const x = B.side ? 7060 : 6560; const q = Q.find(m => Math.abs(m.x - x) < 90 && m.y > 3300); HUD.point(x, B.y[B.side] - 76, q && B.n < 4 ? undefined : { text: 'Slam' }); if (q && B.n < 4) HUD.prompt(q.k, 'act', 'Slam!', at(q)); HUD.meter(6810, 3590, 150, B.n / 7, '#ff9acb'); }
  if (B.s === 'rise' && B.t < 9) for (const q of Q) HUD.prompt(q.k, ['left', 'right'], 'Lean', at(q)); if (K.s === 'turn') { const I = Q.filter(q => q.s === 'crank'); if (I.length < 2) HUD.point(7250, 1700, { text: 'Both in here' }); else for (const q of I) if (K.n < 1) HUD.prompt(q.k, 'right', 'Run!', at(q)); HUD.meter(7250, 1270, 180, K.a / 18.85, '#ffd447'); }
}
