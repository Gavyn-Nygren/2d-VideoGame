/* Pip & Bo - Level 14-2 Pterodactyl Express (team, World 14 Dino Valley; rebuilt Dec 2026). */
'use strict';

/* ===== 14-2 Pterodactyl Express (mode 'ptero') =====
   A storm has blown Petra's five chicks out of the nest. Pip flies her, Bo hangs from her feet on a vine, and the two of
   them fetch the little ones home: one long flight, no swaps.
     Pip   ◀ ▶ fly that way, ▲ or the action: a wingbeat, ▼ dive. A beat takes 0.45 s; one given just as the wings are up
           again (they glint) is a strong one. A beat given too soon is a weak one, so hammering the button sinks. Without
           a beat she glides down slowly.
     Bo    ◀ ▶ swing, ▲ ▼ climb up or down the vine, action: grab what is near / let it go (it flies on with the swing);
           with nothing near he KICKS. Everything about him is a real pendulum: braking flings him forward.
   The way (PTX holds every place and number):
     1 Morning Lake     long necks, melons for the hungry (optional), a waterfall shuts the cave: Bo holds the ring, Pip pulls
     2 Glow Cave        dark; crystals light up and ring as they pass; three walls of loose boulders for Bo to smash; the
                        first chick; a steam chimney throws them up into the ...
     3 Storm            thermals, gusts, lightning that shows where it will strike, rascals who dash at Petra (fly up a
                        little and Bo's kick meets them) and their king, who has the second chick
     4 Smoke Mountain   fire rocks and jets, a dive down a lava tunnel, three chicks on stones in the lava, then the
                        mountain wakes: up the crater with the lava rising, and out of the top
     5 Home             over the clouds at dusk with all five behind her, and down into the nest
   Knocks are never the end: they cost a few mangos and some time. Lava takes them back to the last safe spot at once.
   Everything lives in G.mst; names start with PTX, sounds with pt. */
const PTX = {
  // Petra
  g: 560, sink: 5, beat: 0.45, full: 305, best: 345, weak: 120, dive: 1250, diveV: 540, cruise: 262, acc: 560, coast: 150, r: 27, pivX: 3, pivY: 29,
  // the vine and Bo
  L0: 88, Lmin: 56, Lmax: 150, climb: 150, bg: 920, pump: 8, damp: 0.34, br: 14, grab: 50, kickR: 58, kickT: 0.3, kickCd: 0.42,
  water: 2400, lava: 2648, fall: [3872, 3992], ring: [3806, 1996], log: [3990, 1790],
  walls: [5060, 6320, 7540], chimney: [7925, 8335, 1010, 2215], thermals: [[9180, 9390, 700, 1235], [10750, 10965, 560, 1290]],
  bolts: [8930, 9900, 10260, 10560, 11520], rascals: [[9700, 1], [10380, 2]], king: [11560, 12420, 13180], jets: [14080, 14760, 15420], bombs: [13650, 15950],
  tunnel: [16150, 17500], lavaIn: 17560, chicks: [[17800, 2536], [18090, 2470], [18380, 2546]], shaft: [18500, 19000], top: 500, brim: 636, clouds: 1190, nest: 22420, nestY: 905,
  cks: [[300, 1930], [2050, 2160], [3600, 2060], [4560, 2060], [5850, 2060], [7000, 2060], [8620, 1000], [10120, 1000], [11600, 950], [13500, 980], [15850, 860], [17560, 2360]],
  mouths: [[1870, 2352, 'bronto'], [3330, 2352, 'bronto'], [5730, 2226, 'trike'], [13420, 1168, 'trike'], [14960, 1240, 'bronto2']],
  melons: [[1180, 2235], [2820, 2205], [5420, 1985], [13040, 1120], [14430, 1080]],
  floor: [[-900, 1958], [200, 1962], [392, 1960], [440, 1990], [462, 2110], [470, 2420], [540, 2560], [900, 2590], [1010, 2480], [1085, 2384], [1200, 2372], [1280, 2470], [1390, 2590], [2560, 2600], [2690, 2480], [2770, 2362], [2900, 2350], [3000, 2470], [3090, 2590],
    [3760, 2600], [3870, 2450], [3925, 2260], [4010, 2206], [4240, 2204], [4700, 2244], [5060, 2214], [5420, 2262], [5720, 2232], [5960, 2222], [6320, 2170], [6700, 2214], [7100, 2262], [7540, 2232], [7900, 2262], [8130, 2282], [8290, 2210], [8332, 2000], [8344, 1500], [8372, 1250], [8450, 1186], [8700, 1174], [9000, 1236], [9280, 1240], [9420, 1080], [9500, 930], [9620, 896], [9740, 980], [9850, 1180],
    [10200, 1302], [10640, 1300], [10900, 1290], [11000, 960], [11070, 780], [11200, 742], [11320, 840], [11420, 1100], [11700, 1290], [12300, 1316], [12900, 1300], [13220, 1212], [13500, 1164], [13800, 1172], [14200, 1262], [14700, 1244], [15300, 1300], [15640, 1200], [15880, 1040], [16060, 980], [16200, 1010], [16420, 1140],
    [16700, 1420], [16960, 1760], [17190, 2110], [17350, 2440], [17470, 2690], [17640, 2760], [18900, 2760], [19010, 2600], [19020, 2000], [19016, 1790], [18930, 1752], [18832, 1726], [18810, 1690], [18900, 1666], [19008, 1636], [19000, 1300], [19004, 1190], [18936, 1154], [18832, 1132], [18800, 1094], [18890, 1072], [19004, 1040], [19010, 760], [19040, 560], [19130, 512], [19300, 580], [19600, 860], [19900, 1300], [20100, 1700], [21760, 1700], [21880, 1300], [21960, 1010], [22060, 920], [22300, 902], [23500, 905]],
  roof: [[3986, 700], [3990, 1500], [4004, 1800], [4060, 1880], [4300, 1868], [4700, 1846], [5060, 1862], [5300, 1896], [5700, 1874], [6000, 1812], [6320, 1770], [6700, 1838], [7000, 1890], [7300, 1882], [7540, 1866], [7800, 1846], [7900, 1770], [7930, 1500], [7918, 1200], [7892, 1010], [7840, 960]],
  cone: [[16330, 806], [16420, 830], [16620, 1000], [16860, 1280], [17110, 1620], [17330, 1980], [17480, 2170], [17680, 2220], [18220, 2214], [18420, 2130], [18482, 2098], [18600, 2060], [18690, 2028], [18664, 1994], [18560, 1980], [18496, 1950], [18504, 1700], [18498, 1486], [18570, 1454], [18664, 1426], [18690, 1390], [18600, 1366], [18492, 1342], [18480, 1000], [18486, 700], [18450, 560], [18300, 516], [17800, 560], [17300, 624], [16800, 690], [16440, 742]],
  lumps: [[[17728, 2760], [17752, 2590], [17786, 2552], [17826, 2556], [17850, 2610], [17874, 2760]], [[18010, 2760], [18040, 2540], [18072, 2486], [18112, 2490], [18140, 2560], [18170, 2760]], [[18310, 2760], [18334, 2600], [18364, 2562], [18404, 2568], [18424, 2620], [18446, 2760]]],
  // the ground's colours, from place to place
  zone(x, y) { return x < 3900 ? 'lake' : x < 8360 && y > 1300 ? 'cave' : x < 13300 ? 'storm' : x < 16150 || y < 860 && x < 18200 ? 'red' : x < 19400 ? 'fire' : 'home'; },
  pals: {
    lake: { col: '#8a6a4c', deep: '#241c30', stone: '#b89670', rim: '#fff0c0', top: '#86c04c', top2: '#3f7f3c', cover: 11 }, cave: { col: '#34506a', deep: '#0b1424', stone: '#5a7d94', rim: '#a8f0f0', top: '#3f8f86', top2: '#1f4f58', cover: 8 },
    storm: { col: '#5a6176', deep: '#161c2e', stone: '#8c93a6', rim: '#dfe8ff', top: '#6f9a72', top2: '#37584e', cover: 10 }, red: { col: '#a0553c', deep: '#30151f', stone: '#cf8a5c', rim: '#ffe0a8', top: '#e0a060', top2: '#a45a38', cover: 8 },
    fire: { col: '#5a2a2e', deep: '#1c0a14', stone: '#8a4038', rim: '#ffb060', top: '', top2: '', cover: 0 }, home: { col: '#7a6a80', deep: '#241c38', stone: '#a898a8', rim: '#ffe2b8', top: '#8fb866', top2: '#4a7a58', cover: 11 },
  },
};
(() => {
  const LV = LEVELS.find(l => l.name === 'Pterodactyl Express');
  for (const k of ['rooms', 'ownHUD', 'signs', 'switches', 'legend', 'medals', 'map', 'roomWord']) delete LV[k];
  Object.assign(LV, Land.make(784, 100, m => { m.put(9, 63, '1'); m.put(10, 64, '2'); }), {
    drawn: true, big: true, ownStep: true, noFalls: true, recordName: 'Pterodactyl Express 3', act: { label: 'flap', labels: ['flap', 'grab'] }, scenes: ['dinovalley', 'dinocave', 'dinostorm', 'dinoplain', 'dinocrater', 'dinodusk'],
    cam: { zoom: 1.18, min: 0.6, look: 170, pad: [250, 150], y: 0.5, leash: false },
    theme: { scene: 'dinovalley', terrain: { base: 'forest' }, skyTop: '#2f8fd0', skyBot: '#fdf1cc', look: { day: 1, sun: [180, 120], sunCol: '#ffe6a8', rays: 0.26, haze: 0.06, hazeCol: '#dff0e0', shadowTint: '#24304a', lightTint: '#fff2d0', rim: 0.6, bloom: 0.34, vignette: 0.3, sat: 1.08 } },
    tip: 'Beat the wings when they are up. Brake, and Bo swings!',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> fly <kbd>F</kbd> flap <kbd>S</kbd> dive', bo: '<kbd>←</kbd><kbd>→</kbd> swing <kbd>↑</kbd><kbd>↓</kbd> climb the vine <kbd>/</kbd> grab, let go, kick' },
    signs: [], switches: {},
  });
})();

Object.assign(Sfx.extra, {
  ptFlap(k = 1) { this.noise(0.2, { f: 300 + 160 * k, to: 1100, vol: 0.05 + 0.03 * k }); this.tone(150 + 40 * k, 0.12, 'sine', 0.04, 90); },
  ptBest(n = 0) { this.noise(0.24, { f: 500, to: 1900, vol: 0.09 }); this.tone(523 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, n)] / 12), 0.14, 'triangle', 0.045); }, ptDive() { this.noise(0.6, { f: 1500, to: 300, vol: 0.06 }); },
  ptGrab() { this.tone(330, 0.07, 'triangle', 0.07, 520); this.noise(0.05, { f: 900, vol: 0.05 }); }, ptThrow() { this.noise(0.18, { f: 700, to: 2000, vol: 0.06 }); }, ptKick() { this.noise(0.12, { f: 500, to: 1700, vol: 0.07 }); this.tone(220, 0.08, 'triangle', 0.05, 330); },
  ptPow() { this.noise(0.18, { f: 1400, to: 200, vol: 0.16 }); this.tone(170, 0.2, 'square', 0.05, 60); }, ptBreak() { this.noise(0.34, { f: 900, to: 120, vol: 0.2 }); this.tone(90, 0.24, 'sine', 0.14, 45); }, ptBonk() { this.tone(200, 0.12, 'sine', 0.12, 110); this.noise(0.06, { f: 500, vol: 0.06 }); },
  ptCreak() { this.tone(110, 0.22, 'sawtooth', 0.03, 150); this.noise(0.1, { f: 400, vol: 0.04 }); }, ptGush() { this.noise(1.4, { f: 1600, to: 400, vol: 0.16 }); }, ptPeep() { this.tone(1180, 0.07, 'triangle', 0.05, 1560); this.tone(1400, 0.09, 'triangle', 0.045, 1800, 0.1); },
  ptJoin(n = 0) { [0, 4, 7, 12].forEach((s, i) => this.tone(587 * Math.pow(2, (s + n * 2) / 12), 0.12, 'triangle', 0.05, null, i * 0.07)); }, ptYum() { this.tone(260, 0.1, 'triangle', 0.08, 180); this.tone(392, 0.12, 'triangle', 0.06, 523, 0.14); },
  ptBell(n = 0) { const f = 523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][n % 9] / 12); this.tone(f, 0.7, 'sine', 0.05); this.tone(f * 2.01, 0.4, 'sine', 0.02); }, ptBats() { for (let i = 0; i < 5; i++) this.tone(2200 + i * 260, 0.05, 'triangle', 0.018, 2900, i * 0.05); },
  ptWarn() { this.tone(1500, 0.05, 'square', 0.016, 2100); this.noise(0.08, { f: 3200, vol: 0.03 }); }, ptZap() { this.noise(0.5, { f: 3600, to: 160, vol: 0.24 }); this.tone(70, 0.5, 'sawtooth', 0.09, 38); }, ptGust() { this.noise(1.5, { f: 380, to: 900, vol: 0.09 }); },
  ptCaw() { this.tone(760, 0.12, 'sawtooth', 0.04, 1050); this.tone(980, 0.16, 'sawtooth', 0.035, 560, 0.1); }, ptKing() { this.tone(240, 0.3, 'sawtooth', 0.07, 420); this.tone(360, 0.34, 'sawtooth', 0.055, 170, 0.18); }, ptRumble() { this.noise(1.3, { f: 120, to: 60, vol: 0.2 }); this.tone(52, 1.2, 'sine', 0.12, 40); },
  ptFire() { this.noise(0.3, { f: 700, to: 1500, vol: 0.05 }); }, ptBurn() { this.noise(0.6, { f: 2400, to: 300, vol: 0.12 }); }, ptBlast() { this.noise(1.8, { f: 500, to: 50, vol: 0.3 }); this.tone(60, 1.4, 'sine', 0.2, 30); },
});

/* ---------- the mode: rules ---------- */
MODES.ptero = {
  softOf(q, u) { DPEN.puffOf(q, u); },
  medals: { bronze: 'Bring all five chicks home', goals: [{ key: 'time', gold: 195, silver: 320 }, { key: 'mangos', gold: 80, silver: 40, more: true, word: 'mango' }, { key: 'knocks', gold: 5, silver: 14, word: 'knock' }] },
  medalValues() { const st = G.mst; return { mangos: Pickups.got, knocks: st.knocks }; },
  stats() { const st = G.mst; return [['Mangos', String(Pickups.got)], ['Friends fed', st.fed + ' of ' + PTX.mouths.length], ['Best run of strong beats', st.bestRun], ['Knocks', st.knocks]]; },
  music() { const st = G.mst, x = st && st.P ? st.P.x : 0; return { song: st && st.P && (x > 8500 && x < 13250 || x > 16150 && st.phase !== 'home' && st.phase !== 'land') ? 'pterostorm' : 'pteroride' }; },

  setup(st) {
    const E = PTX; DINO.erupt = 0.25;
    st.land = this.land(); const L = st.land, fy = x => L.y(x);
    Object.assign(st, {
      phase: 'fly', part: -1, t: 0, lock: 1.2, knocks: 0, fed: 0, smashed: 0, run: 0, bestRun: 0, ck: 0, inv: 0, reset: null, shake: 0, told: {}, saved: 0, wind: 0, warnW: 0, end: 0, beats: 0,
      P: { x: 300, y: 1933, vx: 0, vy: 0, face: 1, fs: 1, bt: 2, flap: 0.15, tip: 0.15, fold: 0, stun: 0, on: true, rot: 0, dv: 0 }, B: { x: 246, y: 1948, vx: 0, vy: 0, th: -0.9, om: 0, L: E.L0, Lt: E.L0, len: 40, px: 300, py: 1960, pvx: 0, pvy: 0, ax: 0, ay: 0, hold: null, kick: 0, cd: 0, on: true, skim: 0, dir: 1 },
      in: [{}, {}], trail: [], fell: [], T: [], rascals: [], bombs: [], bombT: 1, streaks: [],
      ring: { x: E.ring[0], y: E.ring[1], pull: 0, open: 0, held: false }, lava: { y: E.lava + 60, up: false, t: 0 }, more: 0, king: { m: 'away', hp: 3, x: 13000, y: 700, t: 0, side: 1, vx: 0, vy: 0, n: 0 }, surge: null,
      chicks: [0, 1, 2, 3, 4].map(i => ({ i, m: 'hid', x: 0, y: 0, t: 0, vx: 0, vy: 0 })),
      mouths: E.mouths.map(([x, y, k]) => ({ x, y, k, fed: 0, open: 0 })), bolts: E.bolts.map((x, i) => ({ x, t: i * 1.7 % 4.4, on: 0 })), jets: E.jets.map((x, i) => ({ x, t: i * 1.3, y: fy(x) })),
      walls: E.walls.map(x => { const y0 = fy(x) + 12, y1 = L.top(x), n = Math.ceil((y0 - y1) / 90); return { x, y0, R: Array.from({ length: n }, (_, k) => ({ r: 47, y: y0 - 47 - k * 90, vy: 0, s: (x + k * 7) % 13 })) }; }),
      gems: [], bats: [[4870, 0], [6060, 0], [6950, 0]].map(([x]) => ({ x, y: L.top(x) + 10, t: -1 })),
    });
    for (let i = 0; i < 21; i++) { const x = 4190 + i * 176 + (hash(i * 5) % 60), up = i % 3 === 1; if (st.walls.some(w => Math.abs(w.x - x) < 74)) continue; st.gems.push({ x, y: up ? L.top(x) - 5 : fy(x) + 6, up, s: 34 + hash(i * 3 + 1) % 24, col: ['#58b8bc', '#c9788f', '#7f93c9', '#d3ab55'][i % 4], lit: 0, i }); }
    for (const [i, [x, y]] of E.melons.entries()) this.thing(st, i % 2 ? 'papaya' : 'melon', x, y);
    for (const [x, y] of [[4860, 2000], [6090, 1960], [7290, 2030]]) this.thing(st, 'glow', x, y);
    // mangos: they show a good line to fly, and what a dive or a swoop can reach
    const M = (n, x0, y0, x1, y1, up) => Pickups.line('mango', n, x0, y0, x1, y1, up);
    M(4, 520, 1990, 760, 2210, -20); M(4, 900, 2290, 1090, 2220, -30); M(4, 1420, 2130, 1640, 2130, 60); M(6, 2080, 2374, 2470, 2374, 0); M(4, 2560, 2230, 2760, 2130, 0); M(4, 3050, 2160, 3270, 2160, 50); M(3, 4100, 2020, 4260, 2020, 0); M(4, 4520, 2040, 4760, 2060, -40); M(4, 5230, 2080, 5480, 2110, -30); M(4, 5560, 2060, 5900, 1980, 30); M(4, 6480, 1980, 6780, 2060, 0); M(4, 6890, 2110, 7200, 2110, -20);
    M(6, 8130, 1980, 8130, 1330, 0); M(4, 8560, 940, 8820, 1010, 0); M(5, 9290, 1140, 9290, 800, 0); M(4, 9560, 780, 9760, 800, 30); M(4, 10060, 1040, 10350, 1080, -30); M(5, 10855, 1180, 10855, 660, 0); M(4, 11080, 620, 11330, 640, 40); M(4, 13280, 1000, 13480, 960, 0); M(5, 13740, 960, 14040, 1040, -30); M(5, 14240, 1020, 14640, 1010, 60); M(4, 15000, 1010, 15300, 1060, 0); M(4, 15560, 1000, 15860, 850, 0);
    M(9, 16460, 1000, 17260, 2050, 0); M(2, 17930, 2360, 17980, 2360, 0); M(4, 18740, 2380, 18760, 2120, 0); M(4, 18820, 1960, 18800, 1790, 0); M(4, 18700, 1650, 18730, 1480, 0); M(4, 18840, 1360, 18810, 1180, 0); M(4, 18660, 1010, 18720, 760, 0); M(5, 19320, 420, 19720, 640, -50); M(6, 19960, 860, 20420, 900, -140); M(6, 20640, 760, 21080, 780, -150); M(6, 21280, 720, 21800, 740, 70);
    this.dress(st); this.place(st); Lumen.look({ day: 1 });
  },
  land() {
    if (this._land) return this._land; const E = PTX, z = (x, y) => E.pals[E.zone(x, y)], green = (leaf, trunk) => ({ leaf, trunk });
    this._land = DPEN.ground(Crag.make({
      key: 'ptero', floor: E.floor, roof: E.roof, rocks: [E.cone, ...E.lumps], wob: 7, zoom: 1.2, seed: 14, pal: z,
      // (what grows is World 14's own: js/levels/world14/dino-ground.js)
      get grow() {
        const G = DPEN.GROW, on = (k, o) => G[k].map(g => Object.assign({}, g, o));
        return [...on('lake', { from: -900, to: 3860, y1: 2390 }), { every: 260, up: 0.8, from: -900, to: 380, y1: 2000, box: 260, stand: true, behind: true, s: [150, 220], paint: (c, s, R) => QB.tree(c, 0, 8, s, { leaf: '#6d8a42', trunk: '#7a6048' }, R.int(1, 99), 'palm') },
          { every: 74, up: 0.7, from: 1040, to: 2960, y0: 2300, y1: 2398, box: 220, stand: true, behind: true, s: [120, 190], paint: (c, s, R) => (R() < 0.5 ? QB.tree(c, 0, 8, s, { leaf: '#6d8a42', trunk: '#7a6048' }, R.int(1, 99), 'palm') : R() < 0.5 ? DPEN.cycad(c, 0, 6, s * 0.55, { leaf: '#66803e' }, R.int(1, 99)) : DPEN.horsetail(c, 0, 5, s * 0.7, {}, R.int(1, 99))) },
          ...on('cave', { from: 4000, to: 8300, y0: 1600 }), ...on('drips', { from: 4000, to: 7880, y0: 1300 }), ...on('storm', { from: 8380, to: 13400, y1: 1400 }), ...on('red', { from: 13400, to: 18300, y1: 1330 }), ...on('teeth', { from: 16300, to: 18500, y0: 900 }), ...on('home', { from: 21980, to: 23500, y1: 960 })];
      },
    }), (x, y) => E.zone(x, y));
    // (the height of the ground at a place: that of the ground, not of a ledge above it)
    this._land.floor = this._land.floor.filter(p => !(p[0] > 18780 && p[0] < 18990 && p[1] < 1900 && p[1] > 1000)); return this._land;
  },
  thing(st, k, x, y) { const q = { k, m: 'hang', x, y, x0: x, y0: y, vx: 0, vy: 0, r: k === 'glow' ? 15 : 17, rot: 0, t: 0, len: 60 }; st.T.push(q); return q; },
  place(st) { const q = st.P, b = st.B, [p, o] = G.players; Object.assign(p, { x: q.x - 11, y: q.y - 40, vx: q.vx, vy: q.vy, grounded: true, face: q.face }); Object.assign(o, { x: b.x - 11, y: b.y - 13, vx: q.vx, vy: q.vy, grounded: true }); },
  word(s, x, y, col, size) { for (const w of G.particles) if (w.kind === 'word' && w.life > 0.12) w.life = 0.12; const V = Cam.view(), h = 12 + s.length * (size || 20) * 0.3, P = G.mst.P, v = P ? P.vx * 0.8 : 0; FX.word(s, clamp(x, V.x + h + Math.max(0, v) * 0.5, V.x + V.w - h + Math.min(0, v) * 0.5), y, col, size); const w = G.particles[G.particles.length - 1]; if (w && w.kind === 'word') w.vx = v; }, // (it flies along, or the picture leaves it behind)

  // ---------- Petra
  fly(st, dt) {
    const E = PTX, q = st.P, i = st.in[0], L = st.land, was = q.vx, auto = st.phase === 'land'; q.stun = Math.max(0, q.stun - dt); q.bt += dt; if (auto) return;
    const free = st.lock <= 0 && q.stun <= 0, x = free ? i.x : 0, dive = free && i.down && !q.on; q.diving = dive;
    if (free && i.flap) {
      const best = q.bt > E.beat * 0.84 && q.bt < E.beat + 0.2, early = q.bt < E.beat * 0.7, v = early ? E.weak : best ? E.best : E.full; st.beats++;
      if (best) { st.run++; st.bestRun = Math.max(st.bestRun, st.run); Sfx.play('ptBest', st.run - 1); FX.ring(q.x - 14 * q.face, q.y - 4, 44, '#fff3c0', 3, 0.26); if (st.run % 5 === 0) this.word(st.run + ' strong beats!', q.x, q.y - 86, '#ffe27a', 20); q.vx += q.face * (x ? 26 : 0); } else { if (!early || q.bt > 0.1) st.run = 0; Sfx.play('ptFlap', early ? 0.3 : 1); }
      q.vy = Math.min(q.vy, 30) * 0.3 - v - (q.on ? 70 : 0); q.bt = 0; q.on = false; if (!early) { for (const s of [-1, 1]) FX.dust(q.x + s * 26 - 10 * q.face, q.y + 20, s, 1); } if (st.ring.held) { st.ring.pull = Math.min(1, st.ring.pull + (early ? 0.05 : best ? 0.27 : 0.21)); Sfx.play('ptCreak'); Cam.kick(-3, 2); }
    }
    // wings: down fast, up again by the time of the next beat, then spread out for the glide
    const b = q.bt, want = q.stun > 0 ? Math.sin(st.t * 40) * 0.7 : b < 0.12 ? 1 - b / 0.12 * 2 : b < E.beat ? -1 + (b - 0.12) / (E.beat - 0.12) * 2 : b < E.beat + 0.22 ? 1 : 0.12 + Math.sin(st.t * 2.4) * 0.1;
    q.flap += (want - q.flap) * Math.min(1, dt * (b < 0.12 ? 50 : b < E.beat + 0.22 ? 26 : 5)); q.tip += (q.flap - q.tip) * Math.min(1, dt * 17); q.fold = approach(q.fold, dive || q.on ? 1 : 0, dt * (dive ? 6 : 5));
    // forces
    q.vy += (dive ? E.dive : E.g * (st.phase === 'rise' ? 0.72 : 1)) * dt; if (q.vy > 0 && !dive) { const k = q.vy * Math.min(1, E.sink * dt); if (q.vy > 180) q.vx += q.face * k * 0.55; q.vy -= k; } q.vy = Math.min(q.vy, E.diveV); if (dive && !q.dv) Sfx.play('ptDive'); q.dv = dive;
    const top = E.cruise * (dive ? 1.3 : 1); if (q.on) q.vx = approach(q.vx, 0, dt * 900); else if (x) { if (q.vx * x > top) q.vx = approach(q.vx, x * top, dt * 110); else q.vx = approach(q.vx, x * top, dt * E.acc * (q.vx * x < 0 ? 1.7 : 1)); } else q.vx = approach(q.vx, 0, dt * E.coast);
    q.vx = clamp(q.vx + st.fx * dt, -760, 760); if (st.fy) q.vy = approach(q.vy, st.fy, dt * 1700);
    if (x && !st.ring.held) q.face = x; q.fs = approach(q.fs, q.face, dt * 9);
    const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt; q.x = nx; q.y = ny;
    if (q.on && !L.hit(q.x, q.y + 5, E.r)) q.on = false;
    const h = L.push(q, E.r); if (h) {
      if (h.ny < -0.62) { if (q.vy > 200) { FX.dust(q.x, q.y + E.r, 0, 9); Sfx.play('land'); Cam.kick(0, 5); } if (q.vy >= -20 && b > 0.15) { q.on = true; q.vy = 0; } }
      else { const vn = q.vx * h.nx + q.vy * h.ny; if (vn < 0) { q.vx -= 1.4 * vn * h.nx; q.vy -= 1.4 * vn * h.ny; if (vn < -150) this.bonk(st, -h.nx, -h.ny); } }
    }
    // the lake, the ash above the mountain, the end of the world
    if (q.x < 3995 && q.y > E.water - 22) { q.y = E.water - 22; if (q.vy > 0) { FX.splash(q.x, E.water, 1.4); Sfx.play('splash'); Pools.wave(q.x, 190); q.vy = -170; } }
    const roof = q.x < 4000 ? 1560 : q.x < 8400 ? -1e9 : q.x < 13300 ? 420 : q.x < 16150 ? 520 + clamp((q.x - 14600) / 1500, 0, 1) * 270 : q.x < 18500 && q.y < 800 ? 800 : 60; if (q.y < roof) q.vy = Math.max(q.vy, 60 + (roof - q.y) * 3);
    if (q.x < 70) { q.x = 70; q.vx = Math.max(0, q.vx); } const lean = q.on ? 0 : clamp(q.vy / 620, -0.42, 0.85) * (dive ? 1 : 0.62); q.rot += (lean - q.rot) * Math.min(1, dt * 8);
    st.acc = (q.vx - was) / dt;
  },
  bonk(st, dx, dy) { const q = st.P; if (st.t - (st.bonkT || -9) < 0.35) return; st.bonkT = st.t; Sfx.play('ptBonk'); FX.hit(q.x + dx * 34, q.y + dy * 26, { k: 0.5 }); Cam.kick(dx * 6, dy * 6); st.run = 0; },
  hurt(st, why, dx = 0, dy = 0) {
    if (st.inv > 0 || st.reset || st.phase === 'burst' || st.phase === 'land') return false; const q = st.P; st.inv = 1.7; st.knocks++; st.run = 0; q.stun = 0.5; q.vx += dx; q.vy += dy; if (st.ring.held) this.drop(st);
    const n = Math.min(3, Pickups.got); Pickups.got -= n; for (let i = 0; i < n; i++) st.fell.push({ x: q.x, y: q.y, vx: (i - 1) * 130, vy: -260, t: 0 }); fxShake(0.35); st.shake = 0.7; this.word(why, q.x, q.y - 70, '#ffb0a0', 24); return true;
  },

  // ---------- Bo on the vine
  swing(st, dt) {
    const E = PTX, q = st.P, b = st.B, i = st.in[1], L = st.land, R = st.ring, free = st.lock <= 0 && !st.reset; b.kick = Math.max(0, b.kick - dt); b.cd = Math.max(0, b.cd - dt); b.ow = Math.max(0, (b.ow || 0) - dt); if (st.phase === 'land' && b.off) return;
    const px = q.x + E.pivX * q.fs, py = q.y + E.pivY, pvx = (px - b.px) / dt, pvy = (py - b.py) / dt, k = Math.min(1, dt * 30); if (st.cut) { b.pvx = pvx; b.pvy = pvy; st.cut = false; }
    b.ax += (clamp((pvx - b.pvx) / dt, -3200, 3200) - b.ax) * k; b.ay += (clamp((pvy - b.pvy) / dt, -3200, 1500) - b.ay) * k; b.px = px; b.py = py; b.pvx = pvx; b.pvy = pvy; const ox = b.x, oy = b.y;
    if (free) b.Lt = clamp(b.Lt + ((i.down ? 1 : 0) - (i.up ? 1 : 0)) * E.climb * dt, E.Lmin, E.Lmax + st.more); if (st.lava.up && b.Lt > 96) b.Lt -= 90 * dt; const L0 = b.L; b.L = approach(b.L, b.Lt, dt * 260);
    if (R.held) { // holding on to the ring: Petra is on the lead now
      b.x = R.x - R.pull * 46 + Math.sin(st.t * 50) * R.pull * 1.6; b.y = R.y + R.pull * 14 + 16; let dx = q.x - b.x, dy = q.y + E.pivY - b.y, d = Math.hypot(dx, dy) || 1; const far = R.far = Math.max(E.Lmax * 0.86, Math.min(R.far || d, d) - 170 * dt); if (d > far) { q.x -= dx * (1 - far / d); q.y -= dy * (1 - far / d); const vn = (q.vx * dx + q.vy * dy) / d; if (vn > 0) { q.vx -= vn * dx / d; q.vy -= vn * dy / d; } }
      b.len = Math.min(d, far); b.th = Math.atan2(b.x - px, b.y - py); b.om = 0; b.vx = b.vy = 0; b.on = false; b.skim = 0; if (free && i.act) this.drop(st); return;
    }
    if (q.on) { // she sits: he stands beside her
      const tx = q.x - 54 * q.face, gx = b.x + clamp(tx - b.x, -200 * dt, 200 * dt); const h = L.floor ? L.y(gx) - 15 : b.y; b.x = gx; b.y += clamp(h - b.y, -500 * dt, 500 * dt); b.on = true; b.th = Math.atan2(b.x - px, Math.max(4, b.y - py)); b.len = Math.hypot(b.x - px, b.y - py); b.om = 0; b.vx = (b.x - ox) / dt; b.vy = 0; this.hands(st, free && i.act, dt); return;
    }
    const g = Math.max(120, E.bg - b.ay), l = Math.max(30, b.len);
    b.om += (-(g / l) * Math.sin(b.th) - b.ax / l * Math.cos(b.th)) * dt; if (free) b.om += i.x * E.pump * Math.cos(b.th) * dt; if (st.fx < -100) b.om -= 3 * dt; b.om -= b.om * E.damp * dt; b.om -= 2 * (b.L - L0) / l * b.om; b.om = clamp(b.om, -9, 9);
    b.th += b.om * dt; if (Math.abs(b.th) > 1.5) { b.th = 1.5 * Math.sign(b.th); b.om *= -0.3; } b.len = b.len < b.L ? Math.min(b.L, b.len + 420 * dt) : Math.max(b.L, b.len - 420 * dt);
    let o = { x: px + Math.sin(b.th) * b.len, y: py + Math.cos(b.th) * b.len }; b.on = false; b.skim = Math.max(0, b.skim - dt * 4);
    const h = L.push(o, E.br); let slack = !!h; if (h) { if (h.ny < -0.6) { b.on = true; b.om *= Math.exp(-dt * 2); } else { const tx = Math.cos(b.th), ty = -Math.sin(b.th), vt = b.om * b.len * (tx * h.nx + ty * h.ny); if (vt < 0) { if (vt < -200) { Sfx.play('ptBonk'); FX.hit(o.x - h.nx * 14, o.y - h.ny * 14, { k: 0.35 }); } b.om *= -0.4; } } }
    if (o.x < 3995 && o.y > E.water - 6) { if (!b.skim && Math.abs(q.vx) + Math.abs(q.vy) > 90) { Sfx.play('splash'); FX.splash(o.x, E.water, 0.8); } o.y = E.water - 6; slack = true; b.skim = 1; b.om *= Math.exp(-dt * 3); if (Math.abs(q.vx) > 110) { if (Math.random() < dt * 60) FX.splash(o.x - q.face * 10, E.water, 0.12); Pools.wave(o.x, 26); } }
    if (slack) { const dx = o.x - px, dy = o.y - py, d = Math.hypot(dx, dy) || 1; b.th = Math.atan2(dx, Math.max(2, dy)); if (d > b.L + 1) { const s = 1 - b.L / d; q.x += dx * s; q.y += dy * s; b.len = b.L; } else b.len = Math.max(26, d); }
    b.x = o.x; b.y = o.y; b.vx += ((b.x - ox) / dt - b.vx) * Math.min(1, dt * 40); b.vy += ((b.y - oy) / dt - b.vy) * Math.min(1, dt * 40); if (Math.abs(b.vx) > 40) b.dir = Math.sign(b.vx);
    this.hands(st, free && i.act, dt);
  },
  // take hold, let go, or kick
  hands(st, press, dt) {
    const E = PTX, b = st.B, q = st.P, R = st.ring; if (b.hold) { const h = b.hold; h.x = b.x + Math.sin(b.th) * 10; h.y = b.y + 21; h.rot = -b.th * 0.6; h.vx = b.vx; h.vy = b.vy; }
    if (press) b.buf = 0.13; else b.buf = Math.max(0, (b.buf || 0) - dt); if (!b.buf) return;
    if (b.hold) { this.drop(st); b.buf = 0; return; }
    let best = null, bd = E.grab; for (const h of st.T) if (h.m !== 'gone' && h.m !== 'held' && !(h.let > st.t)) { const d = Math.hypot(h.x - b.x, h.y - b.y - 8); if (d < bd) { bd = d; best = h; } }
    if (!R.open && Math.hypot(R.x - b.x, R.y - b.y) < 62) { R.held = true; R.far = 0; b.buf = 0; Sfx.play('ptGrab'); FX.glint(R.x, R.y); this.word('Got it!', b.x, b.y + 46, '#c8f7a0', 20); return; }
    if (best) { best.m = 'held'; b.hold = best; b.buf = 0; Sfx.play('ptGrab'); FX.leaves(best.x, best.y, 4); return; }
    if (press && b.cd <= 0) { b.kick = E.kickT; b.cd = E.kickT + E.kickCd; b.buf = 0; Sfx.play('ptKick'); b.kd = Math.sign(st.in[1].x || (Math.abs(b.om) > 0.6 ? b.om : q.face)); b.om += b.kd * 1.1; }
  },
  drop(st) { const b = st.B; if (st.ring.held) { st.ring.held = false; b.cd = 0.3; return; } const h = b.hold; if (!h) return; b.hold = null; h.m = 'free'; h.t = 0; h.let = st.t + 0.5; h.vx = clamp(b.vx * 1.12, -620, 620); h.vy = clamp(b.vy, -420, 420); Sfx.play('ptThrow'); },
  // does something of Bo's reach (x, y)? 2 = a kick or a throw's worth of speed, 1 = he only touches it
  reach(st, x, y, r) { const b = st.B, d = Math.hypot(x - b.x, y - b.y); if (b.kick > 0 && d < PTX.kickR + r) return 2; if (d < PTX.br + r) return Math.hypot(b.vx, b.vy) > 1e9 ? 2 : 1; for (const h of st.T) if (h.m === 'free' && Math.hypot(h.x - x, h.y - y) < h.r + r + 4 && Math.hypot(h.vx, h.vy) > 140) { h.hitT = st.t; return 3; } return 0; },

  things(st, dt) {
    const E = PTX, L = st.land; for (const h of st.T) {
      if (h.m === 'gone') { h.t += dt; if (h.t > 4 && !Cam.see(h.x0, h.y0, 60) || h.t > 9) { Object.assign(h, { m: 'hang', x: h.x0, y: h.y0, vx: 0, vy: 0, t: 0 }); } continue; } if (h.m !== 'free') continue;
      h.t += dt; h.vy = Math.min(760, h.vy + 900 * dt); h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vx * dt * 0.02;
      const m = st.mouths.find(m => !m.fed && Math.hypot(m.x - h.x, m.y - 22 - h.y) < 66); if (m) { m.fed = st.t; st.fed++; h.m = 'gone'; h.t = 0; Sfx.play('ptYum'); Sfx.play('combo'); this.word('Yum!', m.x, m.y - 74, '#c8f7a0', 26); for (let i = 0; i < 5; i++) { FX.word('♥', m.x + (i - 2) * 22, m.y - 50 - (i % 2) * 18, '#ff8a9a', 18); } for (let i = 0; i < 5; i++) Pickups.add('mango', m.x - 76 + i * 38, m.y - 116 - Math.sin(i / 4 * Math.PI) * 40); continue; }
      if (h.x < 3995 && h.y > E.water) { FX.splash(h.x, E.water, 1); Sfx.play('splash'); h.m = 'gone'; h.t = 0; continue; }
      const c = L.push(h, h.r); if (c) { const vn = h.vx * c.nx + h.vy * c.ny; if (vn < -330) { FX.shards(h.x, h.y, 12, h.k === 'glow' ? ['#c8fff0', '#7ff0d8'] : h.k === 'melon' ? ['#ff6a5a', '#7fd36a', '#fff0d0'] : ['#ffb43d', '#ffe08a'], 260); Sfx.play('ptBonk'); h.m = 'gone'; h.t = 0; } else if (vn < 0) { h.vx -= 1.5 * vn * c.nx; h.vy -= 1.5 * vn * c.ny; h.vx *= 0.96; } }
      if (h.t > 6) { h.m = 'gone'; h.t = 0; }
    }
    for (const m of st.mouths) { const near = Math.hypot(st.B.x - m.x, st.B.y - m.y) < 420 && st.B.hold && st.B.hold.k !== 'glow'; m.open = approach(m.open, !m.fed && near ? 1 : 0, dt * 4); }
  },

  // ---------- the waterfall's gate and the walls of boulders
  gates(st, dt) {
    const E = PTX, R = st.ring, q = st.P, b = st.B; st.fx = 0; st.fy = 0;
    // whoever circles above the ring for long without coming down: Bo lets out more vine
    R.t = !R.open && !R.held && Math.abs(q.x - R.x) < 330 ? (R.t || 0) + dt : R.open ? 0 : R.t || 0; st.more = R.open || R.held ? Math.max(0, st.more - 300 * dt) : R.t > 9 ? Math.min(270, st.more + 70 * dt) : st.more;
    if (!R.open) {
      R.pull = Math.max(0, R.pull - dt * (R.held ? 0.09 : 0.5)); if (q.x > E.fall[0] - 34 && q.y > 1500 && q.x < 4000) { q.vx = Math.min(q.vx, -190); q.vy += 900 * dt; if (st.t - (st.wetT || -9) > 0.5) { st.wetT = st.t; Sfx.play('splash'); FX.splash(q.x + 26, q.y, 1.2); } }
      if (b.x > E.fall[0] - 14 && b.x < 4000 && !R.held) b.om = Math.min(b.om, -2.4);
      if (R.held && R.pull >= 0.995) { R.open = 0.001; R.held = false; b.cd = 0.4; q.vx -= 220; Sfx.play('ptBreak'); Sfx.play('ptGush'); this.word('POP!', E.log[0] - 90, E.log[1] - 30, '#ffe27a', 34); FX.shards(E.log[0] - 10, E.log[1], 18, ['#8a5a35', '#b5793f', '#6b7a86'], 380); FX.splash(E.log[0] - 20, E.log[1], 3); fxShake(0.5); st.shake = 1; st.logT = st.t; Cam.kick(-10, 0); }
    } else R.open = Math.min(1, R.open + dt * 0.9);
    if (st.logT !== undefined && st.logY !== 1 && st.t - st.logT > 1.02) { st.logY = 1; FX.splash(E.log[0] - 330, E.water, 3); Sfx.play('splash'); Pools.wave(E.log[0] - 330, 260); }
    for (const w of st.walls) {
      w.R.forEach((r, k) => { const ty = w.y0 - r.r - k * 90; if (r.y < ty) { r.vy += 1300 * dt; r.y += r.vy * dt; if (r.y >= ty) { r.y = ty; if (r.vy > 90) { Sfx.play('ptBonk'); FX.dust(w.x, ty + r.r, 0, 6); Cam.kick(0, 4); } r.vy = 0; } } });
      if (Math.abs(q.x - w.x) > 330) continue;
      for (const r of w.R) { const d = this.reach(st, w.x, r.y, r.r); const hard = d === 1 && Math.hypot(b.vx, b.vy) > 330; if (d > 1 || hard) { r.dead = 1; if (d === 3) for (const h of st.T) if (h.hitT === st.t) { h.vx *= -0.3; h.vy = -120; } this.smash(st, w, r); break; } if (d === 1) { const s = Math.sign(b.x - w.x) || -1; if (b.om * s < 0) { b.om *= -0.45; Sfx.play('ptBonk'); } b.th += s * 0.012; } }
      w.R = w.R.filter(r => !r.dead);
      for (const r of w.R) { const dx = q.x - w.x, dy = q.y - r.y, d = Math.hypot(dx, dy) || 1, m = E.r + r.r - 3; if (d < m) { q.x += dx / d * (m - d); q.y += dy / d * (m - d); const vn = (q.vx * dx + q.vy * dy) / d; if (vn < 0) { if (vn < -120) this.bonk(st, -dx / d, -dy / d); q.vx -= 1.55 * vn * dx / d; q.vy -= 1.2 * vn * dy / d; } } }
    }
    const last = st.walls[2], c = st.chicks[0]; if (c.m === 'hid' && last.R.length <= 2) { Object.assign(c, { m: 'pop', x: last.x + 40, y: last.y0 - 150, t: 0 }); }
    // steam, warm air
    const [a0, a1, a2, a3] = E.chimney; if (q.x > a0 && q.x < a1 && q.y > a2 - 60 && q.y < a3 + 40) { st.fy = -460; st.fx = ((a0 + a1) / 2 - q.x) * 3.2; if (!st.told.steam) { st.told.steam = 1; this.word('Hold on!', q.x, q.y - 70, '#ffffff', 28); Sfx.play('ptGush'); st.inv = 2; } }
    for (const [x0, x1, y0, y1] of E.thermals) if (q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1 + 20 && !q.diving) st.fy = -390;
    if (st.phase === 'rise' && q.x > E.shaft[0] - 40 && q.y > E.top) st.fy = 0;
  },
  smash(st, w, r) { const b = st.B; st.smashed++; b.kick = 0; b.om *= 0.45; b.om -= Math.sign(w.x - b.x) * 1.6; Sfx.play('ptBreak'); FX.shards(w.x, r.y, 20, ['#5f7f96', '#87a8bc', '#3a5872', '#a8f0f0'], 420); FX.hit(w.x - Math.sign(w.x - b.x) * 30, r.y, { k: 1 }); FX.dust(w.x, r.y + 20, 0, 10, 'rgba(170,200,220,0.7)'); fxShake(0.25); Cam.punch(0.03); this.word(['CRUNCH!', 'SMASH!', 'KA-BAM!'][st.smashed % 3], w.x, r.y - 40, '#ffe27a', 28); },
};

/* ---------- the storm, the rascals, the mountain, the way home ---------- */
Object.assign(MODES.ptero, {
  storm(st, dt) {
    const E = PTX, q = st.P, b = st.B, x = q.x, wild = x > 8560 && x < 11300 && q.y < 1330;
    // gusts: a warning, then a push backwards
    st.gust = wild ? (st.gust || 0) + dt : 0; const g = st.gust % 7; st.warnW = g > 3.6 && g < 4.7 ? 1 : 0; const blow = g >= 4.7 && g < 6.1 ? 1 : 0; if (blow && !st.blow) Sfx.play('ptGust'); st.blow = blow; st.wind += (blow - st.wind) * Math.min(1, dt * 4); if (st.wind > 0.05) st.fx -= 520 * st.wind * clamp((q.vx + 200) / 120, 0, 1); // (never blown back at more than a drift)
    for (const z of st.bolts) {
      if (Math.abs(z.x - x) > 1100 || !wild && x < 11300) continue; z.t += dt; const c = z.t % 4.4; z.on = Math.max(0, z.on - dt); if (c > 2.9 && c < 4.15 && Math.floor(c / 0.24) !== Math.floor((c - dt) / 0.24) && Cam.see(z.x, q.y, 0)) Sfx.play('ptWarn');
      if (c >= 4.15 && c - dt < 4.15) { z.on = 0.26; z.seed = Math.floor(st.t * 60); const y = st.land.y(z.x); if (Cam.see(z.x, q.y, 80)) { Sfx.play('ptZap'); Lumen.flash('#cfe0ff', 0.55); FX.sparks(z.x, y - 6, 18, '#dff0ff'); FX.ring(z.x, y - 6, 80, '#cfe0ff', 6, 0.3); fxShake(0.3); } if (Math.abs(q.x - z.x) < 46 || Math.abs(b.x - z.x) < 34) { if (this.hurt(st, 'ZAP!', (q.x < z.x ? -1 : 1) * 160, 60)) st.zap = 0.6; } }
    }
    st.zap = Math.max(0, (st.zap || 0) - dt);
    for (const [i, [rx, n]] of E.rascals.entries()) if (x > rx && !st.told['r' + i]) { st.told['r' + i] = 1; for (let k = 0; k < n; k++) this.rascal(st, k); }
    for (const r of st.rascals) this.foe(st, r, dt); st.rascals = st.rascals.filter(r => !r.gone);
    this.kingStep(st, dt);
  },
  rascal(st, k, side = 1) { st.rascals.push({ m: 'come', x: st.P.x + 700 * side + k * 90, y: st.P.y - 260, vx: 0, vy: 0, t: -k * 1.1, n: 0, side, k }); Sfx.play('ptCaw'); },
  // hover on one side, show where, dash through Petra's height, turn round
  foe(st, r, dt) {
    const q = st.P, b = st.B; r.t += dt;
    if (r.m === 'come') { const tx = q.x + 310 * r.side, ty = q.y - 24 + Math.sin(st.t * 3 + r.k * 2) * 22; r.vx += ((tx - r.x) * 3.4 - r.vx) * Math.min(1, dt * 5); r.vy += ((ty - r.y) * 3.4 - r.vy) * Math.min(1, dt * 5); if (r.t > 1.15 && Math.abs(tx - r.x) < 70 && Math.abs(ty - r.y) < 70) { r.m = 'aim'; r.t = 0; Sfx.play('ptCaw'); } }
    else if (r.m === 'aim') { r.vx = q.vx * 0.9; r.vy += ((q.y - r.y) * 5 - r.vy) * Math.min(1, dt * 8); if (r.t > 0.75) { r.m = 'dash'; r.t = 0; r.vy = 0; r.vx = -r.side * 640 + q.vx * 0.6; r.hit = false; } }
    else if (r.m === 'dash') { if (!r.hit && Math.hypot(r.x - q.x, r.y - q.y) < 44) { r.hit = true; if (this.hurt(st, 'Hey!', -r.side * 130, 40)) { r.full = 1; Sfx.play('ptBonk'); } } if (r.t > 1.05) { r.n++; r.t = 0; r.side *= -1; r.m = r.n > 3 ? 'leave' : 'come'; } }
    else if (r.m === 'leave') { r.vx = -r.side * 420; r.vy = -160; if (r.t > 3) r.gone = true; }
    else if (r.m === 'out') { r.vy += 900 * dt; if (r.t > 2.4) r.gone = true; }
    r.x += r.vx * dt; r.y += r.vy * dt;
    if (r.m !== 'out' && this.reach(st, r.x, r.y, 20) > 1) { r.m = 'out'; r.t = 0; r.vx = Math.sign(r.x - b.x || 1) * 420; r.vy = -380; st.beat = (st.beat || 0) + 1; this.pow(st, r.x, r.y); for (let i = 0; i < (r.full ? 5 : 2); i++) Pickups.add('mango', r.x + (i - 2) * 30, r.y - 50 - (i % 2) * 24); }
  },
  pow(st, x, y) { const b = st.B; Sfx.play('ptPow'); FX.hit(x, y, { k: 1.1 }); this.word(['POW!', 'BIFF!', 'BONK!'][(st.pows = (st.pows || 0) + 1) % 3], x, y - 40, '#ffe27a', 32); b.om *= -0.3; b.kick = 0; fxShake(0.3); Cam.punch(0.05); st.hitstop = 0.05; },
  kingStep(st, dt) {
    const E = PTX, k = st.king, q = st.P, [k0, k1, k2] = E.king; if (k.m === 'gone') return;
    if (k.m === 'away') { if (q.x > k0 + 260) { Object.assign(k, { m: 'come', t: -0.8, x: q.x + 900, y: q.y - 320, side: 1 }); Sfx.play('ptKing'); HUD.chapter('The Rascal King', 'He has a chick!'); st.chicks[1].m = 'held'; } return; }
    if (k.m !== 'flee' && q.x > k2 - 330) { q.x = Math.min(q.x, k2 - 200); if (q.vx > 0) q.vx *= Math.exp(-dt * 6); } if (k.m !== 'flee' && q.x < k0 - 120) { q.vx = Math.max(q.vx, 60); }
    k.t += dt; k.ow = Math.max(0, (k.ow || 0) - dt); const fast = 1 + (3 - k.hp) * 0.16;
    if (k.m === 'come') { const tx = clamp(q.x + 370 * k.side, k0 - 160, k2 + 60), ty = q.y - 30 + Math.sin(st.t * 2) * 18; k.vx += ((tx - k.x) * 3 - k.vx) * Math.min(1, dt * 4); k.vy += ((ty - k.y) * 3 - k.vy) * Math.min(1, dt * 4); if (k.t > 1.3 / fast && Math.abs(tx - k.x) < 110 && Math.abs(ty - k.y) < 80) { k.m = 'aim'; k.t = 0; Sfx.play('ptKing'); } }
    else if (k.m === 'aim') { k.vx = q.vx * 0.8 + k.side * 40; k.vy += ((q.y - k.y) * 5 - k.vy) * Math.min(1, dt * 7); if (k.t > 0.95 / fast) { k.m = 'dash'; k.t = 0; k.vy = 0; k.vx = -k.side * 640 * fast; k.hit = false; Sfx.play('ptGust'); } }
    else if (k.m === 'dash') { if (!k.hit && Math.hypot(k.x - q.x, k.y - q.y) < 64) { k.hit = true; this.hurt(st, 'Oof!', -k.side * 220, 60); } if (k.t > 1.15) { k.n++; k.t = 0; k.side *= -1; k.m = 'come'; } }
    else if (k.m === 'dizzy') { k.vx *= Math.exp(-dt * 2.4); k.vy += (60 - k.vy) * dt * 3; if (k.t > 1.35) { k.m = 'come'; k.t = 0; k.side = Math.sign(k.x - q.x) || 1; if (k.hp === 2) this.rascal(st, 0, -k.side); } }
    else if (k.m === 'flee') { k.vx = approach(k.vx, 700, dt * 500); k.vy -= 420 * dt; if (k.t > 3.4) k.m = 'gone'; }
    k.x += k.vx * dt; k.y += k.vy * dt; const c = st.chicks[1]; if (c.m === 'held') { c.x = k.x - 6; c.y = k.y + 50; }
    if (k.m !== 'dizzy' && k.m !== 'flee' && k.ow <= 0 && this.reach(st, k.x, k.y + 6, 38) > 1) {
      k.hp--; k.ow = 1.2; this.pow(st, k.x, k.y); k.vx = Math.sign(k.x - st.B.x || 1) * 420; k.vy = -200; k.t = 0; Sfx.play('ptKing');
      if (k.hp > 0) { k.m = 'dizzy'; if (k.hp === 2) FX.shards(k.x + 40, k.y - 60, 12, ['#f2e6c4', '#d9c48a'], 300); } else { k.m = 'flee'; Object.assign(c, { m: 'pop', t: 0 }); this.word('Bye-bye, king!', k.x, k.y - 90, '#c8f7a0', 30); Sfx.play('roundWin'); this.slow(st, 0.5); for (let i = 0; i < 8; i++) Pickups.add('mango', k.x - 140 + i * 40, k.y + 40 - Math.sin(i / 7 * Math.PI) * 70); Lumen.look({ day: 0.92, rays: 0.4, sun: [720, 120], sunCol: '#ffe2a0' }); }
    }
  },
  slow(st, secs) { st.slowT = secs; },
  chicksStep(st, dt) {
    const q = st.P, b = st.B; st.trail.unshift(q.x, q.y, q.face); if (st.trail.length > 900) st.trail.length = 900; let n = 0;
    for (const c of st.chicks) {
      c.t += dt; if (c.m === 'hid') { if (c.i > 1 && q.x > 16900) { const [x, y] = PTX.chicks[c.i - 2]; Object.assign(c, { m: 'wait', x, y: y - 13, t: c.i * 0.7 }); } continue; }
      if (c.m === 'pop') { c.y += (c.t < 0.4 ? -120 : 34) * dt; c.x += Math.sin(c.t * 5) * 30 * dt; if (c.t > 0.5 && (Math.hypot(c.x - b.x, c.y - b.y) < 62 || Math.hypot(c.x - q.x, c.y - q.y) < 70) || c.t > 2.6) this.join(st, c); }
      if (c.m === 'wait') { if (Math.sin(c.t * 2.4) > 0.97 && Math.random() < 0.1 && Cam.see(c.x, c.y, 0)) Sfx.play('ptPeep'); if (Math.hypot(c.x - b.x, c.y - b.y - 4) < 56 || Math.hypot(c.x - q.x, c.y - q.y) < 48) this.join(st, c); else if (st.lava.up && c.y > st.lava.y - 40) { c.late = true; this.join(st, c); } }
      if (c.m === 'nest') { n++; continue; }
      if (c.m === 'follow') { const k = Math.min(st.trail.length - 3, (n + 1) * 45), dir = st.trail[k + 2] || 1, tx = st.trail[k] - dir * (34 + n * 27), ty = st.trail[k + 1] - 30 + Math.sin(st.t * 3 + c.i * 1.7) * 9 + (n % 2) * 20; const m = Math.min(1, dt * 6.5); c.vx = (tx - c.x) * 6.5; c.x += (tx - c.x) * m; c.y += (ty - c.y) * m; n++; }
    }
  },
  join(st, c) { c.m = 'follow'; st.saved++; Sfx.play('ptJoin', st.saved - 1); Sfx.play('ptPeep'); FX.ring(c.x, c.y, 50, '#ffe9b0', 5, 0.4); FX.sparks(c.x, c.y, 10, '#ffe27a'); this.word(c.late ? 'Phew!' : st.saved === 5 ? 'That is all of them!' : 'Peep!', c.x, c.y - 40, '#fff3b0', 26); },

  // fire from the mountain
  fire(st, dt) {
    const E = PTX, q = st.P, b = st.B, L = st.land, x = q.x;
    for (const j of st.jets) { if (Math.abs(j.x - x) > 1000) continue; j.t += dt; const c = j.t % 3.7; j.warn = c > 1.4 && c < 2.3; j.on = c >= 2.3 && c < 3.6 ? Math.min(1, (c - 2.3) * 6, (3.6 - c) * 6) : 0; if (c >= 2.3 && c - dt < 2.3 && Cam.see(j.x, j.y - 100, 0)) Sfx.play('ptFire'); if (j.on > 0.5) { const top = j.y - 330; for (const [X, Y, r] of [[q.x, q.y, 22], [b.x, b.y, 12]]) if (Math.abs(X - j.x) < 26 + r && Y > top) this.hurt(st, 'Hot!', (q.x < j.x ? -1 : 1) * 170, -170); } }
    const zone = x > E.bombs[0] && x < E.bombs[1], up = st.phase === 'rise'; if (zone || up) { st.bombT -= dt; if (st.bombT <= 0) { st.bombT = up ? 1.7 : 1.35 + Math.random() * 0.5; const V = Cam.view(); if (up) st.bombs.push({ x: E.shaft[0] + 70 + Math.random() * 360, y: V.y - 60, vx: 0, vy: 250, r: 21, t: 0, s: st.bombs.length }); else { const tx = x + q.vx * 1.25 + (Math.random() - 0.4) * 190; st.bombs.push({ x: tx + 460, y: V.y - 90, vx: -330, vy: 430, r: 18, t: 0, s: st.bombs.length }); } } }
    for (const m of st.bombs) {
      m.t += dt; if (m.t < 0.5 && !m.off) { continue; } m.x += m.vx * dt; m.y += m.vy * dt; m.vy += (m.off ? 700 : 60) * dt;
      if (!m.off && this.reach(st, m.x, m.y, m.r) > 1) { m.off = true; m.vx = Math.sign(m.x - b.x || 1) * 520; m.vy = -330; Sfx.play('ptPow'); FX.hit(m.x, m.y, { k: 0.9 }); this.word('PING!', m.x, m.y - 30, '#ffe27a', 26); b.kick = 0; }
      if (!m.off && (Math.hypot(m.x - q.x, m.y - q.y) < m.r + 23 || Math.hypot(m.x - b.x, m.y - b.y) < m.r + 9)) { if (this.hurt(st, 'Ouch!', -120, 90)) { m.dead = true; FX.shards(m.x, m.y, 14, ['#ffb347', '#ff7a2c', '#5a2a2e'], 320); Sfx.play('ptBreak'); } }
      if (L.hit(m.x, m.y, m.r * 0.6) && m.t > 0.9) { m.dead = true; if (Cam.see(m.x, m.y, 60)) { FX.shards(m.x, m.y, 12, ['#ffb347', '#ff7a2c', '#5a2a2e'], 280); FX.flash(m.x, m.y, 46, '#ffb060', 0.12); Sfx.play('ptBonk'); } }
    }
    st.bombs = st.bombs.filter(m => !m.dead && m.t < 6);
    // the fire that comes down the tunnel behind them
    if (st.phase === 'fly' && x > E.tunnel[0] + 170 && q.y > 1000) { st.phase = 'dive'; st.surge = { x: E.tunnel[0] - 330 }; HUD.chapter('Dive!', 'The mountain is waking up'); Sfx.play('ptBlast'); fxShake(0.6); st.shake = 1; }
    if (st.surge && !st.surge.done) { const s = st.surge, d = x - s.x; s.x += clamp((d - 190) * 1.3, 70, 520) * dt; if (d < 70 && st.phase === 'dive') this.fail(st, 'Too hot!'); if (st.phase !== 'dive' && s.x > E.tunnel[1] - 260) s.done = st.t; }
    if (st.phase === 'dive' && x > E.lavaIn && q.y > 2150) { st.phase = 'lake'; st.ck = Math.max(st.ck, 11); HUD.chapter('The Fire Lake', 'Lower Bo to the chicks'); st.lakeT = 0; }
    const v = st.lava; if (st.phase === 'lake' || st.phase === 'rise') {
      if (x < E.tunnel[1] + 40) { q.x = E.tunnel[1] + 40; q.vx = Math.max(60, q.vx); } st.lakeT += dt; const got = st.chicks.filter(c => c.i > 1 && c.m === 'follow').length;
      if (st.phase === 'lake') { v.y = E.lava + Math.sin(st.t * 1.3) * 5; if (got === 3 || st.lakeT > 34) { st.phase = 'rise'; v.up = true; v.t = 0; st.bombT = 1.4; HUD.chapter('Up! Up! Up!', 'Beat those wings'); Sfx.play('ptBlast'); Sfx.play('ptRumble'); fxShake(0.8); st.shake = 1; Lumen.flash('#ff8a3a', 0.5); } }
      else { v.t += dt; const gap = v.y - q.y; if (v.t > 0.7) v.y -= clamp(92 + (gap - 330) * 0.55, 46, 330) * dt; if (Math.floor(v.t / 1.6) !== Math.floor((v.t - dt) / 1.6)) { Sfx.play('ptRumble'); fxShake(0.25); } }
      if (q.y + 24 > v.y) this.fail(st, 'Too hot!'); else if (b.y + 12 > v.y) { if (this.hurt(st, 'Hot feet!', 0, -300)) { b.Lt = PTX.Lmin; Sfx.play('ptBurn'); } q.vy = Math.min(q.vy, -60); }
    }
    if (st.phase === 'rise' && q.y < E.top + 60) { st.phase = 'burst'; st.end = 0; st.inv = 4; Object.assign(q, { vx: 560, vy: -640, stun: 0 }); Sfx.play('ptBlast'); Sfx.play('roundWin'); Lumen.flash('#ffd08a', 0.9); fxShake(1); st.shake = 1; FX.boom(q.x, q.y + 60, 3); this.word('WHOOOSH!', q.x, q.y - 90, '#ffe27a', 44); st.surge = null; st.bombs = []; this.slow(st, 0.9); st.told.out = 1; DINO.toScene('dinodusk'); this.look('home'); }
    if (st.phase === 'burst' || st.phase === 'home') st.lava.y += (E.brim - st.lava.y) * Math.min(1, dt * 5);
    // the blast carries them out to the right, and its hot wind lets nobody fly back into the crater
    if (st.phase === 'home' && q.x < 19260) { st.fx += clamp((19260 - q.x) / 150, 0, 1) * 900; if (q.x < 19070) { q.x = 19070; q.vx = Math.max(q.vx, 120); } }
    if (st.phase === 'burst') { st.end += dt; st.fx += 260; q.vx = Math.max(q.vx, 240); q.vy = Math.max(q.vy, -640); if (st.end > 1.5 && q.x > 19100) { st.phase = 'home'; HUD.chapter('Homeward', 'Over the clouds'); } }
    // the clouds are soft
    if (q.x > 19080 && q.x < 21950 && q.y > E.clouds - 26) { q.y = E.clouds - 26; if (q.vy > 0) { q.vy = -390; Sfx.play('egBoing'); FX.smoke(q.x, E.clouds, 9, 'rgba(255,236,214,0.85)', 20); } } if (b.x > 19080 && b.x < 21950 && b.y > E.clouds - 4 && Math.random() < dt * 30) FX.smoke(b.x, E.clouds, 1, 'rgba(255,236,214,0.7)', 12);
  },
  fail(st, why) { if (st.reset) return; st.knocks += 1; st.reset = { t: 0, done: false }; Sfx.play('ptBurn'); this.word(why, st.P.x, st.P.y - 60, '#ffb0a0', 30); FX.boom(st.P.x, st.P.y, 1); },
  goBack(st) {
    for (const w of G.particles) if (w.kind === 'word') w.life = 0; // (or the picture jumps back and leaves half a word at its edge)
    const E = PTX, q = st.P, b = st.B, [x, y] = st.phase === 'dive' ? [16290, 900] : st.phase === 'rise' ? [18600, 2360] : E.cks[st.ck]; Object.assign(q, { x, y, vx: 60, vy: -60, on: false, stun: 0, bt: 1, face: 1 }); Object.assign(b, { x, y: y + 118, th: 0, om: 0, L: E.L0, Lt: E.L0, len: E.L0, px: x, py: y + E.pivY, pvx: 0, pvy: 0, ax: 0, ay: 0 }); st.cut = true; st.inv = 1.6; st.bombs = []; st.trail.length = 0;
    if (st.surge) st.surge.x = E.tunnel[0] - 420; if (st.phase === 'rise') { st.lava.y = E.lava + 40; st.lava.t = 0; } for (const c of st.chicks) if (c.m === 'follow') { c.x = x - 60; c.y = y - 30; } this.place(st); Cam.reset();
  },

  // the nest
  landing(st, dt) {
    const E = PTX, q = st.P, b = st.B; if (st.phase === 'home' && q.x > E.nest - 460) { st.phase = 'land'; st.end = 0; st.from = [q.x, q.y]; b.Lt = 92; HUD.chapter('Home!', 'Five little ones, safe and sound'); Sfx.play('ptJoin', 3); }
    if (st.phase !== 'land') return; const t0 = st.end, t = (st.end += dt), was = s => t0 < s && t >= s, u = clamp(t / 1.9, 0, 1), e = u * u * (3 - 2 * u), hov = Math.sin(st.t * 3) * 5, X = st.from[0] + (E.nest - st.from[0]) * e, Y = st.from[1] + (E.nestY - 176 - st.from[1]) * e + hov; q.vx = (X - q.x) / dt; q.vy = (Y - q.y) / dt; q.x = X; q.y = Y; q.face = 1; q.fs = 1; q.on = false; q.rot *= 0.96;
    if (Math.floor(st.t / 0.46) !== Math.floor((st.t - dt) / 0.46)) { q.bt = 0; Sfx.play('ptFlap', 0.4); }
    st.chicks.forEach((c, i) => { if (was(1.5 + i * 0.34)) { c.m = 'drop'; c.t = 0; c.fx = c.x; c.fy = c.y; } if (c.m === 'drop') { const v = clamp(c.t / 0.5, 0, 1); c.x = c.fx + (E.nest - 68 + i * 34 - c.fx) * v; c.y = c.fy + (E.nestY - 20 - c.fy) * v - Math.sin(v * 3.14) * 50; if (v >= 1) { c.m = 'nest'; Sfx.play('ptBell', i * 2); FX.leaves(c.x, c.y + 8, 5); FX.word('♥', c.x, c.y - 24, '#ff8a9a', 22); } } });
    if (was(3.5)) { b.off = true; b.vy = -170; b.vx = 190; Sfx.play('ptThrow'); this.word('Wheee!', b.x, b.y - 30, '#ffffff', 22); } if (b.off) { b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > E.nestY + 40 || b.y > st.land.y(b.x) - 14) { b.y = Math.min(b.y, st.land.y(b.x) - 14); b.vx = 0; b.vy = 0; b.on = true; } }
    if (was(4.1)) { Sfx.play('ptJoin', 4); FX.ring(E.nest, E.nestY - 30, 170, '#ffe9b0', 8, 0.7); for (let i = 0; i < 3; i++) FX.sparks(E.nest - 90 + i * 90, E.nestY - 90, 14, ['#ffe27a', '#ff9f6b', '#8fe0f2'][i]); } if (t > 4 && Math.random() < dt * 6) FX.word('♥', E.nest + (Math.random() - 0.5) * 190, E.nestY - 60, '#ff8a9a', 18 + Math.random() * 10); if (t > 6) levelClear();
  },

  // ---------- every tick
  step(dt) {
    const st = G.mst, ps = G.players; if (!st.P) return; if (st.hitstop > 0) { st.hitstop -= dt; dt *= 0.15; } st.t += dt; st.lock = Math.max(0, st.lock - dt); st.inv = Math.max(0, st.inv - dt); st.shake *= Math.exp(-dt * 2.6); if (st.slowT > 0) st.slowT -= dt; if (!G.manual && !reduceMotion) G.slow = st.slowT > 0 ? 0.45 : 1;
    ps.forEach((p, k) => { const i = p.input, o = st.in[k], a = !!i.act, j = !!i.jump; o.x = (i.right ? 1 : 0) - (i.left ? 1 : 0); o.down = !!i.down; o.up = j; o.act = a && !o.a0; o.flap = o.act || j && !o.j0; o.a0 = a; o.j0 = j; p.pendingAct = p.pendingJump = false; p.jumpBuf = 0; });
    if (st.reset) { const r = st.reset; r.t += dt; if (r.t > 0.42 && !r.done) { r.done = true; this.goBack(st); } if (r.t > 0.9) st.reset = null; if (!(r.done)) { this.place(st); return; } }
    this.gates(st, dt); this.storm(st, dt); this.fly(st, dt); this.swing(st, dt); this.things(st, dt); this.chicksStep(st, dt); this.fire(st, dt); this.landing(st, dt); this.story(st, dt); this.place(st);
    const q = st.P, b = st.B; for (const m of Pickups.list) if (!m.by && (Math.abs(q.x - m.x) < 62 && Math.abs(q.y - m.y) < 40 || Math.hypot(b.x - m.x, b.y - m.y) < 36)) { m.by = ps[Math.abs(q.y - m.y) < 40 ? 0 : 1]; Pickups.got++; Sfx.play('coin'); FX.sparks(m.x, m.y, 6, '#ffc83a'); } Pickups.step(); Pools.step({ onIn: () => {} });
    for (const f of st.fell) { f.t += dt; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } st.fell = st.fell.filter(f => f.t < 1.2);
    for (const g of st.gems) { const d = Math.min(Math.hypot(g.x - b.x, g.y - b.y), Math.hypot(g.x - q.x, g.y - q.y)); if (!g.on && d < 190) { g.on = true; Sfx.play('ptBell', st.bell = (st.bell || 0) + 1); FX.sparks(g.x, g.y + (g.up ? g.s : -g.s) * 0.7, 7, g.col); } if (g.on) g.lit = Math.min(1, g.lit + dt * 3); }
    for (const a of st.bats) { if (a.t < 0 && Math.abs(a.x - q.x) < 250) { a.t = 0; Sfx.play('ptBats'); } if (a.t >= 0) a.t += dt; }
  },
  look(k) {
    Lumen.look({
      cave: { day: 0.7, dayCol: '#c8e0ff', sun: [600, 60], sunCol: '#b8fff0', rays: 0.2, haze: 0.1, hazeCol: '#3f8f9c', shadowTint: '#0a1630', lightTint: '#dffaf0', vignette: 0.44, bloom: 0.42 },
      storm: { day: 0.94, dayCol: '#dfe8ff', sun: [700, 60], sunCol: '#cfdcff', rays: 0.03, rim: 0.7, haze: 0.05, hazeCol: '#5f6f96', sat: 1.26, contrast: 1.14, shadowTint: '#141c34', lightTint: '#e8eeff', vignette: 0.44, bloom: 0.36 },
      red: { day: 1, dayCol: '#fff6ee', sun: [300, 372], sunCol: '#ffd07a', rays: 0.09, rim: 0.75, haze: 0.03, sat: 1.2, contrast: 1.12, hazeCol: '#f09a5a', shadowTint: '#3a1c3c', lightTint: '#ffdfa8', vignette: 0.34, bloom: 0.34 },
      fire: { day: 0.84, dayCol: '#ffdcc8', sun: [480, 620], sunCol: '#ff9a4a', rays: 0.05, rim: 0.7, haze: 0.04, hazeCol: '#c2452a', shadowTint: '#240a1a', lightTint: '#ffc890', vignette: 0.44, bloom: 0.4 },
      home: { day: 1, dayCol: '#fffaf4', sun: [660, 372], sunCol: '#fff0b8', rays: 0.09, rim: 0.7, haze: 0.02, sat: 1.22, contrast: 1.12, hazeCol: '#ffc8a0', shadowTint: '#3a2a58', lightTint: '#ffe8c0', vignette: 0.3, bloom: 0.34 },
    }[k]);
  },
  story(st, dt) {
    const E = PTX, q = st.P, x = q.x, C2 = Cam.cfg; for (let i = st.ck + 1; i < 11; i++) if (x > E.cks[i][0] && (st.phase === 'fly')) st.ck = i;
    // (the first title waits until she is out over the lake: over the nest it would lie on her and on the first hint)
    const at = [[860, 'Morning Lake', 'Five chicks are lost. Fetch them home!'], [4080, 'The Glow Cave', 'Brake, and Bo swings'], [8400, 'The Storm', 'Watch the sky'], [13360, 'Smoke Mountain', 'Something is burning']]; for (let i = st.part + 1; i < 4; i++) if (x >= at[i][0] && st.lock <= 0) { st.part = i; HUD.chapter(at[i][1], at[i][2]); }
    const go = (n, s, l) => { if (!st.told[n]) { st.told[n] = 1; DINO.toScene(s); this.look(l); } }; if (x > 3960) go('cave', 'dinocave', 'cave'); if (x > 7900 && q.y < 1480) go('storm', 'dinostorm', 'storm'); if (x > 13230) { go('red', 'dinoplain', 'red'); DINO.erupt = approach(DINO.erupt, 0.7, dt * 0.2); } if (x > 16240 && q.y > 1020) go('fire', 'dinocrater', 'fire');
    const z = st.phase === 'burst' ? 0.74 : st.phase === 'home' ? 0.92 : st.phase === 'land' ? 1.18 : st.phase === 'rise' ? 0.98 : st.phase === 'lake' ? 1.06 : st.phase === 'dive' ? 1 : st.king.m !== 'away' && st.king.m !== 'gone' && st.king.m !== 'flee' ? 0.92 : x > 8380 ? 0.98 : x > 3900 ? 1.18 : !st.ring.open && x > 3300 ? 1.08 : 1.1; C2.zoom += (z - C2.zoom) * Math.min(1, dt * 1.4);
    Cam.lead = st.phase === 'land' ? { x: E.nest, y: E.nestY - 60 } : st.phase === 'rise' ? { x: 18750, y: q.y - 90 } : st.phase === 'dive' ? { x: q.x + 130, y: q.y + 170 } : st.king.m === 'come' || st.king.m === 'aim' || st.king.m === 'dash' ? { x: clamp(st.king.x, q.x - 330, q.x + 330), y: q.y } : null;
  },
});

/* ---------- the pictures ---------- */
Object.assign(MODES.ptero, {
  sp: (key, w, h, ox, oy, paint, k) => artSprite('pt' + key, w, h, ox, oy, c => { const p = Quill.pure; Quill.pure = true; paint(Quill.raw(c)); Quill.pure = p; }, k || 1.5),
  dress(st) {
    const E = PTX, P = (l, x, y, box, key, paint, o) => Props.add(l, x, y, box, 'pt' + key, c => { const p = Quill.pure; Quill.pure = true; paint(Quill.raw(c)); Quill.pure = p; }, o); Pools.add({ x: 440, y: E.water, w: 3560, h: 220, kind: 'water' });
    P('back', 30, 1966, [-90, -120, 90, 30], 'stone', c => DPEN.petro(c));
    P('back', E.nest, E.nestY - 10, [-190, -70, 190, 90], 'nest0', c => DPEN.nest(c, 300, { part: -1 })); P('front', E.nest, E.nestY - 10, [-190, -50, 190, 110], 'nest1', c => DPEN.nest(c, 300, { part: 1 }));
    // the palms the fruit hangs from
    for (const [x, y] of E.melons) if (E.zone(x, y) !== 'cave') { const g = st.land.y(x + 40), red = x > 13000; P('back', x + 40, g + 8, [-210, y - g - 220, 170, 40], 'palm' + x, c => DPEN.fruitPalm(c, -34, y - g - 84, 116, red ? '#948f46' : '#6d8a42', x)); }
    // the crack the log sits in, overgrown, and the lip the river comes over
    const [lx, ly] = E.log; P('mid', lx + 16, ly, [-60, -80, 70, 90], 'crack', c => { for (const [x, y, s, k] of [[4, -30, 30, 1], [26, -40, 26, 2], [6, 46, 32, 4], [30, 56, 26, 5]]) QB.rock(c, x, y, s, { mid: '#5f7078', moss: y < 0 ? '#5f7f58' : undefined }, k); for (const [x, y, s, k] of [[-4, -30, 26, 3], [14, -46, 22, 4], [-2, 42, 20, 6], [18, 52, 24, 7]]) QB.fern(c, x, y, s, { leaf: k & 1 ? '#5f7f4c' : '#4f7050' }, k); });
    P('front', E.fall[1] - 30, 712, [-130, -50, 90, 40], 'lip', c => { for (const [x, y, s, k] of [[-104, 18, 34, 7], [58, 6, 44, 8], [30, 16, 30, 9]]) QB.rock(c, x, y, s, { mid: '#7d827d', moss: '#6d8a42' }, k); });
  },
  pictures() {
    const E = PTX, st = G.mst, fly = (x, y) => ({ P: Object.assign({}, st.P, { x, y, on: false }), B: Object.assign({}, st.B, { x: x - 40, y: y + 150, on: false }) });
    DINO.scout(this, G.level.def.scenes, see => {
      for (const hue of [0, 1, 2, 3, 4]) for (const peep of [0, 1]) DINO.chick(ctx, { hue, peep, flap: 0 }); for (let i = 0; i < 8; i++) this.sp('bat' + i, 48, 36, 24, 19, c => DPEN.bat(c, i ? (i - 4) / 3 : -0.4));
      see(Object.assign(fly(3700, 1900), { ring: Object.assign({}, st.ring, { open: 1 }), logT: -2 }), 3700, 1900); see(Object.assign(fly(3700, 1900), { ring: Object.assign({}, st.ring, { open: 1 }), logT: -2 }), 3700, 2300);
      const foe = (m, o) => Object.assign(fly(12800, 700), { rascals: [{ m: m === 'aim' ? 'aim' : m === 'dizzy' ? 'out' : 'dash', x: 12600, y: 640, side: 1, t: 0.2, k: 0 }], king: Object.assign({}, st.king, { m, x: 12900, y: 700 }, o) }); for (const m of ['come', 'aim', 'dizzy']) for (const hp of [3, 1]) see(foe(m, { hp }), 12800, 760);
      for (const mood of ['joy', 'wow', 'happy']) for (const col of ['#c9803e', '#6f8fc0']) DINO.trike(ctx, { mood, col }); for (const m of st.mouths) see(o => ({ mouths: o.mouths.map(q => Object.assign({}, q, { fed: 0.1, open: 1 })) }), m.x, m.y);
      const told = { out: 1, fire: 1 }, fire = { jets: st.jets.map(j => Object.assign({}, j, { warn: 1, on: 1 })), bombs: [0, 1, 2].map(s => ({ x: 14900 + s * 80, y: 800, vx: 100, vy: 200, t: 1, r: 18, s })) }; for (const j of st.jets) see(fire, j.x, j.y - 120); see(Object.assign({ surge: { x: 16900 } }, fly(17200, 1900)), 17000, 1900);
      see(Object.assign({ phase: 'rise', told }, fly(18750, 1500)), 18750, 1500); see(Object.assign({ phase: 'burst', end: 1.4, told }, fly(18900, 500)), 18750, 560); see(Object.assign({ phase: 'burst', end: 1.4, told }, fly(18900, 500)), 18750, 1000);
      for (const x of [19400, 20300, 21300, 21900]) see(Object.assign({ phase: 'home', told }, fly(x, 700)), x, 760); see(Object.assign({ phase: 'land', told, chicks: st.chicks.map((c, i) => Object.assign({}, c, { m: 'nest', x: E.nest - 60 + i * 30, y: E.nestY - 20 })) }, fly(E.nest, E.nestY - 40)), E.nest, E.nestY - 60);
    });
  },
  back() {
    const st = G.mst, t = G.clock, V = Cam.view(), E = PTX; if (!st.P) return;
    if (V.x < 4000) for (const [x, y, s, d, col, b] of [[760, 2590, 150, 1, '#7f9ac0', '#dbe4d8'], [1560, 2620, 216, -1, '#5fa88a', '#cfe3b4'], [2310, 2620, 180, 1, '#c98a5a', '#f1ddb0'], [3300, 2620, 226, -1, '#6f9f7c', '#dfe6b8']]) if (x + 420 > V.x && x - 420 < V.x + V.w) { ctx.save(); ctx.translate(x, y); if (d < 0) ctx.scale(-1, 1); DINO.bronto(ctx, s, { col, belly: b, t: t + x, headA: Math.sin(t * 0.7 + x) * 0.08, gaze: [0.4, 0.3], chew: true }); ctx.restore(); }
    // friends of Petra come along on the way home
    if (st.phase === 'home' || st.phase === 'land' || st.phase === 'burst' && st.end > 1) for (let i = 0; i < 9; i++) { const k = 0.5 + (i % 3) * 0.16, x = V.x + ((i * 171 + t * (26 + i * 5)) % (V.w + 260)) - 130, y = V.y + 60 + (i * 83) % 250 + Math.sin(t * 1.2 + i) * 12; ctx.save(); ctx.globalAlpha = 0.86; ctx.translate(x, y); ctx.scale(k, k); DINO.ptero(ctx, { flap: Math.sin(t * (5 - k * 2) + i), col: ['#c9708a', '#5f8fc0', '#7a9a6a'][i % 3] }); ctx.restore(); }
    // the far edge of the sea of clouds
    if (st.told.out && V.x + V.w > 19000 && V.x < 22000 && V.y + V.h > E.clouds - 180) for (let i = Math.floor((V.x - 340) / 270); i <= (V.x + V.w + 340) / 270; i++) { const x = i * 270 + 90 + Math.sin(t * 0.2 + i) * 10; if (x > 19200 && x < 21840) blitSprite(this.sp('cb' + ((i % 3) + 3) % 3, 620, 320, 310, 230, c => QB.cloud(c, 0, 0, 470, { lite: '#f6dcc4', mid: '#e3b09c', dark: '#a87f92' }, (((i % 3) + 3) % 3) + 11), 1), x, E.clouds - 8 + Math.sin(t * 0.6 + i) * 4); }
    Props.draw('back');
  },
  draw() {
    const st = G.mst; if (!st.P) return; DINO.fade(); const E = PTX, t = G.clock, V = Cam.view(), X0 = V.x, X1 = V.x + V.w, Y0 = V.y, Y1 = V.y + V.h, q = st.P, b = st.B, L = st.land; ctx.save();
    // the far wall of the crater: once they are out, the sky is behind it (painted ahead, while they still climb)
    if (st.phase === 'rise' || st.told.out && X0 < 19060 && X1 > 18460) { const cr = this.sp('crater', 640, 620, 320, 80, c => DPEN.crater(c, 620, 530, 6)); if (st.told.out) { ctx.fillStyle = '#4a1c16'; ctx.fillRect(18470, E.brim + 380, 570, 1700); blitSprite(cr, 18752, E.brim - 30); } }
    // the lava, behind the rock
    if (X1 > 17100 && X0 < 19100 && Y1 > st.lava.y - 40) { const y = st.lava.y, a = Math.max(X0 - 10, 17300), z = Math.min(X1 + 10, 19060); DPEN.pond(17300, 19060, y, 900, 'lava'); for (let i = 0; i < 9; i++) { const u = (t * 0.42 + i * 0.37) % 1, x = 17480 + (i * 397) % 1540; if (x < X0 - 60 || x > X1 + 60) continue; if (u < 0.3) DPEN.flame(x, y + 6, 22, 60 * Math.sin(u / 0.3 * 3.14), t, { seed: i }); QWater.foam(x + Math.sin(i + t) * 10, y - 8 - u * 150, 7 + u * 20, i, DPEN.ASH, 0.5 * (1 - u), u * 2 + i); } for (let x = Math.ceil(a / 230) * 230; x < z; x += 230) Lumen.lamp(x, y - 10, 300, '#ff8a3c', 0.85); Lumen.warp(a, y - 260, z - a, 260, 0.6, 'heat'); }
    // the fire that chases them down the tunnel: rolling smoke with flames in front of it
    if (st.surge && (!st.surge.done || st.t - st.surge.done < 1)) { const f = st.surge, fade = f.done ? 1 - (st.t - f.done) : 1; for (let k = 4; k >= 0; k--) for (let i = 0; i < 7; i++) { const x = f.x - 20 - k * 66 + Math.sin(t * 5 + i * 2 + k) * 14, y = L.y(x) - 10 - i * 46 + Math.sin(t * 6 + i + k * 2) * 10; QWater.foam(x, y, (74 - k * 4 + Math.sin(t * 7 + i * 3 + k) * 6) * 0.8, i + k, k > 2 ? DPEN.ASH : DPEN.FIRE, fade, t * (i & 1 ? 1.6 : -1.3) + i); } for (let i = 0; i < 7; i++) { const x = f.x + 14 + Math.sin(i * 3.1 + t * 4) * 10, y = L.y(x) + 6 - i * 44; DPEN.flame(x, y, 52, 100 + 22 * Math.sin(t * 9 + i * 2), t * 1.2, { turn: 1.25 - i * 0.05, seed: i * 3, a: fade }); } for (const d of [0, 1, 2]) Lumen.lamp(f.x + 20 - d * 90, L.y(f.x - d * 90) - 130, 420, '#ff9a4a', 1.1 * fade); }
    this.gateDraw(st, t); this.spring(st, t); L.draw(); Props.draw('mid');
    // steam in the chimney, warm air over the hills
    if (X1 > 7880 && X0 < 8380 && Y1 > 950) { const [a0, a1, a2, a3] = E.chimney, S = []; for (let i = 0; i < 26; i++) { const u = (t * 0.55 + i / 26) % 1, y = a3 + 30 - u * (a3 - a2 + 160); if (y < Y0 - 90 || y > Y1 + 90) continue; QWater.foam((a0 + a1) / 2 + Math.sin(i * 2.4 + u * 7) * 120, y, 24 + u * 40, i, DPEN.STEAM, 0.5 * Math.sin(u * 3.14), u * 1.4 + i); } for (let i = 0; i < 12; i++) { const u = (t * 1.3 + i * 0.29) % 1, y = a3 - u * (a3 - a2), x = a0 + 30 + (i * 61) % 350; if (y > Y0 - 90 && y < Y1 + 90) S.push([x, y + 74, x + 5, y + 36, x - 2, y]); } DPEN.gust(S, '#fbf8ea', 0.75, 2.6); }
    for (const [a, z, y0, y1] of E.thermals) if (z > X0 && a < X1) { const S = []; for (let i = 0; i < 12; i++) { const u = (t * 0.3 + i / 12) % 1, y = y1 - u * (y1 - y0), x = a + 16 + (i * 73) % (z - a - 32), w = Math.sin(u * 5 + i) * 12; S.push([x, y + 86, x + w, y + 44, x - w * 0.6, y]); } DPEN.gust(S, '#f7ecc4', 0.5, 2); DPEN.bare(c => { for (let i = 0; i < 16; i++) { const u = (t * 0.42 + i / 16) % 1, y = y1 - u * (y1 - y0), x = (a + z) / 2 + Math.sin(u * 9 + i * 2) * (z - a) * 0.4, sp = this.sp('blow' + i % 3, 34, 24, 4, 12, q => QB.leaf(q, 0, 0, 22, 0, ['#c9a24a', '#8f9a4e', '#b8743f'][i % 3])); c.save(); c.translate(x, y); c.rotate(t * 3 + i); blitSprite(sp, 0, 0); c.restore(); } }); }
    // crystals
    for (const g of st.gems) if (Cam.see(g.x, g.y, 140)) { ctx.save(); ctx.translate(g.x, g.y - (g.up ? 9 : 0)); if (g.up) ctx.scale(1, -1); ctx.globalAlpha = 0.62 + 0.38 * g.lit; const k = 1 + 0.12 * Math.sin(Math.min(1, g.lit) * 3.14); ctx.scale(k, k); blitSprite(this.sp('gem' + g.i, 130, 110, 65, 92, c => DPEN.crystal(c, 0, 0, g.s * 1.2, g.col, g.i + 4, g.up ? { stone: 0 } : {})), 0, 0); ctx.restore(); if (g.lit > 0) Lumen.lamp(g.x, g.y + (g.up ? 1 : -1) * g.s * 0.6, 210, g.col, 0.95 * g.lit * (0.9 + 0.1 * Math.sin(t * 2 + g.i))); }
    for (const a of st.bats) if (Math.abs(a.x - q.x) < 1100 && a.t < 4) for (let i = 0; i < 9; i++) { const u = Math.max(0, a.t - i * 0.06), x = a.x + (i - 4) * 17 + (a.t < 0 ? 0 : -u * (120 + i * 26)), y = a.y + (i % 3) * 7 + (a.t < 0 ? 6 : 60 * Math.sin(u * 3 + i) * Math.min(1, u * 2) + u * 36); ctx.save(); ctx.translate(x, y); if (a.t < 0) ctx.scale(0.5, -1); blitSprite(this.sp('bat' + (a.t < 0 ? 0 : Math.round(Math.sin(t * 22 + i) * 3) + 4), 48, 36, 24, 19, c => DPEN.bat(c, a.t < 0 ? -0.4 : Math.round(Math.sin(t * 22 + i) * 3) / 3)), 0, 0); ctx.restore(); }
    for (const w of st.walls) if (w.x + 60 > X0 && w.x - 60 < X1) for (const r of w.R) blitSprite(this.sp('rock' + r.s, 170, 150, 85, 75, c => DPEN.keystone(c, 53, r.s)), w.x + (r.s % 5 - 2) * 4, r.y);
    this.friends(st, t);
    // fruit
    for (const h of st.T) if (h.m !== 'gone' && h.m !== 'held' && Cam.see(h.x, h.y, 90)) this.fruit(st, h, t);
    this.fireDraw(st, t, V); Pickups.draw(); for (const f of st.fell) { ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = 1 - f.t / 1.2; PICKUP_ART.mango(ctx, t); ctx.restore(); }
    if (st.phase === 'land') for (const c of st.chicks) if (c.m === 'nest') this.chick(st, c, t);
    for (const c of st.chicks) if (c.m !== 'hid' && c.m !== 'held' && c.m !== 'nest') this.chick(st, c, t);
    this.crew(st, t); this.foes(st, t, V);
    if (st.logT !== undefined || X0 < 4000) this.water(st, t); ctx.restore(); for (const p of G.players) p.alive = false; // (the crew is painted above, not by the game)
  },
  // the log, the ring, the fall
  gateDraw(st, t) {
    const E = PTX, R = st.ring; if (!Cam.see(E.log[0], E.log[1] + 200, 700)) return; const shake = R.held ? Math.sin(t * 50) * R.pull * 2.4 : 0;
    let x = E.log[0] - 76 - R.pull * 46 + shake, y = E.log[1], a = 0; if (R.open) { const u = st.t - st.logT; if (u < 1.02) { x = E.log[0] - 122 - 250 * u; y = E.log[1] - 170 * u + 740 * u * u; a = -u * 5; } else { x = E.log[0] - 350 - (u - 1) * 6; y = E.water + 4 + Math.sin(t * 1.6) * 4; a = Math.sin(t * 1.1) * 0.04; } }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); blitSprite(this.sp('log', 290, 110, 145, 70, c => { c.translate(0, 21); c.scale(-1, 1); DPEN.log(c, 108, 42, 6, { air: true, col: '#7a5a42' }); }), 0, 0); ctx.restore(); if (R.open) return;
    const rx = R.x - R.pull * 46 + shake, ry = R.y + R.pull * 14 + (R.held ? 0 : Math.sin(t * 1.7) * 4), tx = x - 88, sw = Math.sin(t * 1.7) * (R.held ? 0 : 8); DPEN.rope([tx, y + 12, tx + sw, (y + ry) / 2, rx, ry - 17], 4.4, { leaf: 24, t, size: 13 }); DPEN.bare(c => { for (let i = 0; i < 3; i++) { Quill.line(c, [tx - 9 + i * 5, y - 20, tx - 13 + i * 5, y, tx - 7 + i * 5, y + 21], 5, '#28301d', { smooth: true, wob: 0, a: 0, b: 0 }); Quill.line(c, [tx - 9 + i * 5, y - 20, tx - 13 + i * 5, y, tx - 7 + i * 5, y + 21], 2.8, '#7f9148', { smooth: true, wob: 0, a: 0, b: 0 }); } });
    ctx.save(); ctx.translate(rx, ry); blitSprite(this.sp('ring', 80, 80, 40, 40, c => DPEN.loop(c)), 0, 0); ctx.restore();
  },
  // the water that shoots out of the crack once the log has gone
  spring(st, t) {
    const E = PTX, R = st.ring, V = Cam.view(), X0 = E.fall[1] + 42, Y0 = E.log[1] - 6; if (!R.open || V.x > X0 || V.x + V.w < X0 - 420) return;
    const at = (u, off) => { const dx = -372, dy = 1232 * u, l = Math.hypot(dx, dy); return [X0 - 372 * u - dy / l * off, Y0 + 616 * u * u + dx / l * off]; }; QWater.stream((s, off) => at(s / 700, off), s => 27 + 13 * s / 700, 0, 700 * Math.min(1, R.open * 1.6), t, QWater.FALL, { speed: 420 });
  },
  water(st, t) {
    const E = PTX, R = st.ring, V = Cam.view(), [a, z] = E.fall, m = (a + z) / 2, K = QWater.FALL; if (V.x + V.w > a - 460 && V.x < z + 60) {
      // the river that comes over the cliff; once the log is out it finds the shorter way through the rock
      const top = R.open ? (R.open < 1 ? Math.max(708, V.y - 20 + R.open * R.open * (E.water - V.y + 40)) : 9e9) : 708; if (top < E.water) { QWater.fall(m, top, E.water, z - a, t, K, {}); if (R.open) for (let i = 0; i < 8; i++) QWater.foam(m + (i - 3.5) * 16, top + 3 + Math.sin(i * 2 + t * 9) * 7, 17 + (i % 3) * 5, i, K, 1, i); }
      if (R.open > 0.6) QWater.splash(z - 326, E.water, 96, t, K, {});
    }
    Pools.draw();
  },
  friends(st, t) {
    for (const m of st.mouths) { if (!Cam.see(m.x, m.y, 170)) continue; const joy = m.fed && st.t - m.fed < 5, hop = joy ? Math.abs(Math.sin(t * 7)) * 10 : 0; ctx.save(); ctx.translate(m.x, m.y - hop);
      if (m.k === 'trike') { ctx.scale(1.15, 1.15); DINO.trike(ctx, { run: null, head: -0.16 - m.open * 0.3 + Math.sin(t * 2) * 0.05, mood: joy ? 'joy' : m.open > 0.5 ? 'wow' : 'happy', col: m.x > 9000 ? '#c9803e' : '#6f8fc0', gaze: [0.2, -0.7] }); } else { const lake = m.k === 'bronto'; ctx.translate(-26, lake ? 92 : 6); DINO.bronto(ctx, lake ? 66 : 52, { col: lake ? '#e0a35c' : '#8fae6a', belly: '#f6ead0', t: t + m.x, mood: joy ? 'joy' : 'happy', headA: -0.3 * m.open + Math.sin(t * 2.2) * 0.05, gaze: [0.2, -0.7], chew: joy }); } ctx.restore();
      if (!m.fed) { const y = m.y - 116 + Math.sin(t * 2.4 + m.x) * 4, k = 0.86 + 0.14 * m.open; ctx.save(); ctx.translate(m.x + 46, y); ctx.scale(k, k); blitSprite(this.sp('bub', 90, 100, 40, 38, c => DPEN.thought(c, q => DPEN.fruit(q, 'melon'))), 0, 0); ctx.restore(); } }
  },
  fruit(st, h, t) {
    if (h.m === 'hang') { const sw = Math.sin(t * 1.6 + h.x) * 5; if (h.k === 'glow' || PTX.zone(h.x, h.y) === 'cave') { const y0 = st.land.top(h.x) - 8; DPEN.rope([h.x - 3, y0, h.x + 7, y0 + (h.y - y0) * 0.35, h.x - 5, y0 + (h.y - y0) * 0.7, h.x + sw, h.y - 20], 3, { leaf: 20, t, col: '#5f8f6a' }); } else DPEN.rope([h.x + 2, h.y - 72, h.x + 1, h.y - 44, h.x + sw, h.y - 20], 2.6, {}); ctx.save(); ctx.translate(h.x + sw, h.y); } else { ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot); }
    blitSprite(this.sp('fr' + h.k, 64, 66, 32, 38, c => DPEN.fruit(c, h.k)), 0, 0); ctx.restore(); if (h.k === 'glow') Lumen.lamp(h.x, h.y, h.m === 'held' ? 330 : 220, '#a8ffd8', h.m === 'held' ? 1.25 : 0.8);
  },
  chick(st, c, t) {
    const fly = c.m === 'follow' || c.m === 'pop' || c.m === 'drop', hop = c.m === 'wait' || c.m === 'nest' ? Math.max(0, Math.sin(t * 6 + c.i)) * 5 : 0; if (!Cam.see(c.x, c.y, 50)) return; ctx.save(); ctx.translate(c.x, c.y - hop); const d = c.m === 'follow' ? (c.vx < -20 ? -1 : 1) : st.B.x < c.x ? -1 : 1; ctx.scale(d * 1.12, 1.12); if (fly) ctx.rotate(-0.12);
    DINO.chick(ctx, { hue: c.i, flap: fly ? Math.sin(t * 17 + c.i * 2) : c.m === 'wait' ? Math.max(0, Math.sin(t * 9 + c.i)) : 0.1, peep: Math.sin(t * 5 + c.i * 2) > 0.5, mood: c.m === 'nest' ? 'joy' : '', shut: Math.sin(t * 0.9 + c.i * 2) > 0.985 }); ctx.restore();
  },
  // Petra with Pip on her back, the vine, Bo
  crew(st, t) {
    const q = st.P, b = st.B, [p, o] = G.players, d = q.fs < 0 ? -1 : 1, blink = st.inv > 0 && st.inv < 1.2 && Math.floor(st.t * 14) % 2 && st.phase !== 'burst', fy = Math.max(0.28, Math.abs(q.fs)), th = b.th, px = q.x + 3 * q.fs, py = q.y + 29, sit = q.on ? 3 : 0, pan = st.phase === 'rise' || st.phase === 'dive' || st.stun > 0;
    // the vine
    if (!b.off) { const hx = b.x - Math.sin(th) * 24, hy = b.y - Math.cos(th) * 24 + (b.on ? 6 : 0), dd = Math.hypot(hx - px, hy - py), sag = b.on || q.on ? 18 : Math.max(0, b.L - 26 - dd) * 0.4 + 2, mx = (px + hx) / 2 - b.om * 3, my = (py + hy) / 2 + sag; DPEN.rope([px, py, (px + 2 * mx + hx) / 4, (py + 2 * my + hy) / 4, hx, hy], 3.7, { leaf: 21, t }); }
    if (blink) Lumen.lamp(q.x, q.y, 210, '#ffd0c0', 0.8); const rot = q.rot * d; ctx.save(); ctx.translate(q.x, q.y - sit); ctx.rotate(rot); if (st.zap > 0) ctx.translate(Math.sin(t * 90) * 3, 0);
    const o1 = { flap: q.flap, tip: q.tip, fold: q.fold, head: clamp(-q.vy / 1500, -0.2, 0.2) + Math.sin(t * 1.9) * 0.03, beak: q.bt < 0.12 ? 0.35 : q.stun > 0 ? 0.8 : st.ring.held ? 0.5 : 0, mood: q.stun > 0 ? 'hurt' : st.ring.held || pan ? 'strain' : st.phase === 'home' || st.phase === 'land' ? 'joy' : 'happy', gaze: q.diving ? [0.5, 0.5] : [0.5, 0], shut: Math.sin(t * 0.8) > 0.985 };
    ctx.save(); ctx.scale(d * fy, 1); DINO.petra(ctx, Object.assign(o1, { part: -1 })); ctx.restore();
    ctx.save(); ctx.scale(d * fy, 1); DINO.petra(ctx, Object.assign(o1, { part: 1 })); ctx.restore();
    const beat = q.bt < 0.16; drawPlayer(Object.assign({}, p, { alive: true, x: -7 * d - 11, y: -40, vx: 0, vy: 0, grounded: true, noShade: true, face: d, pose: 'sit', _poseT: undefined, tilt: (q.diving ? 0.4 : beat ? -0.16 : 0.05) * d, hands: [[9 * d, -11 - (beat ? 5 : 0)], [12 * d, -9 - (beat ? 5 : 0)]], mood: q.stun > 0 || st.phase === 'dive' ? 'scared' : st.phase === 'burst' || st.phase === 'home' || st.phase === 'land' ? 'happy' : st.phase === 'rise' || st.ring.held ? 'fierce' : q.diving ? 'wow' : 'happy', gaze: q.diving ? [d * 0.6, 0.6] : [d * 0.6, 0], sx: 1, sy: 1 }));
    DPEN.bare(c => { const v = [3 * d, -20 - (beat ? 5 : 0), 24 * d, -15, 44 * d, -20]; Quill.line(c, v, 3, '#2a1c17', { smooth: true, wob: 0, a: 0, b: 0 }); Quill.line(c, v, 1.5, '#a0714a', { smooth: true, wob: 0, a: 0, b: 0 }); });
    if (q.bt > PTX.beat * 0.86 && q.bt < PTX.beat + 0.2 && !q.on && st.phase !== 'land') { const k = 1 - Math.abs(q.bt - PTX.beat - 0.03) / 0.22; ctx.fillStyle = 'rgba(255,246,190,' + 0.9 * k + ')'; for (const [x, y] of [[11 * d, -72], [-26 * d, -88]]) { const r = 7 * k; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 2, m = i & 1 ? r * 0.35 : r * 1.5; ctx.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m); } ctx.fill(); } }
    ctx.restore(); if (st.zap > 0) { ctx.save(); for (let i = 0; i < 4; i++) DINO.bolt(ctx, q.x + Math.sin(i * 2 + t * 30) * 50, q.y - 40, q.x + Math.cos(i * 3 + t * 20) * 46, q.y + 40, Math.floor(t * 30) + i, 1); ctx.restore(); Lumen.lamp(q.x, q.y, 260, '#cfe0ff', 1); }
    if (st.told.cave && !st.told.storm || st.told.fire && !st.told.out) { const k = st.told.fire ? 0.4 : 1; Lumen.lamp(q.x + 14 * d, q.y - 26, 300, '#ffe0ac', 0.95 * k); Lumen.lamp(b.x, b.y - 6, 190, '#ffe8c8', 0.7 * k); }
    // Bo, and what he holds
    if (b.hold) this.fruit(st, b.hold, t); const kick = b.kick > 0 ? Math.sin((1 - b.kick / PTX.kickT) * 3.1416) : 0, kd = b.kd || 1, stand = b.on || q.on && !b.off, wave = b.off && b.on;
    drawPlayer(Object.assign({}, o, { alive: true, x: b.x - 11, y: b.y - 13, vx: stand ? b.vx : 0, vy: 0, grounded: stand, noShade: !stand, face: b.kick > 0 ? kd : stand && Math.abs(b.vx) > 20 ? Math.sign(b.vx) : d, pose: wave ? 'cheer' : b.off ? 'cheer' : stand ? '' : 'hang', _poseT: undefined, rot: stand || b.off ? 0 : -th * 0.86 - kick * kd * 1.15 - (b.skim > 0.5 ? 0.45 * d : 0), hands: null, tilt: 0, mood: q.stun > 0 || st.phase === 'rise' && st.lava.y - b.y < 130 ? 'scared' : b.kick > 0 ? 'fierce' : b.skim > 0.5 || st.phase === 'home' || st.phase === 'burst' || b.off ? 'happy' : Math.abs(b.om) > 3.4 ? 'wow' : 'happy', gaze: b.kick > 0 ? [kd, 0] : [d * 0.5, b.hold ? 0.6 : 0], sx: 1, sy: 1 }));
    if (kick > 0) DPEN.bare(c => { c.save(); c.translate(b.x, b.y); c.scale(kd, 1); const L = [0, 1, 2].map(i => { const q = []; for (let k = 0; k <= 8; k++) { const a = 1.25 - kick * 1.5 + (0.1 + kick * 1.15) * k / 8; q.push(-6 + Math.cos(a) * (44 + i * 9), -8 + Math.sin(a) * (44 + i * 9)); } return q; }); L.forEach((q, i) => Quill.line(c, q, 7 - i * 2, 'rgba(255,246,206,' + 0.9 * kick + ')', { smooth: true, wob: 0, a: 0.7, b: 0.2 })); c.restore(); });
    ctx.globalAlpha = 1; if (st.phase !== 'land') { const y = st.land.y(q.x); if (y - q.y < 420) { ctx.fillStyle = 'rgba(16,14,34,' + 0.24 * (1 - (y - q.y) / 420) + ')'; ctx.beginPath(); ctx.ellipse(q.x, y + 3, 56, 6, 0, 0, 6.3); ctx.fill(); } }
  },
  foes(st, t, V) {
    const flyer = (x, y, s, d, kind, o) => { ctx.save(); ctx.translate(x, y); if (o.spin) ctx.rotate(o.spin); ctx.scale(d * s, s); if (o.lean) ctx.rotate(o.lean); DINO.petra(ctx, Object.assign({ kind, part: -1 }, o)); DINO.petra(ctx, Object.assign({ kind, part: 1 }, o)); ctx.restore(); };
    // where he is about to dash: strokes of red wind with heads on them
    const lane = (x, y, side, h, k) => DPEN.bare(c => {
      const L = 620, g = c.createLinearGradient(x, 0, x - side * L, 0); g.addColorStop(0, 'rgba(190,56,40,' + 0.42 * k + ')'); g.addColorStop(0.6, 'rgba(190,56,40,' + 0.22 * k + ')'); g.addColorStop(1, 'rgba(190,56,40,0)'); c.fillStyle = g; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(x - side * L * i / 20, y - h * (0.34 + 0.16 * Math.sin(i * 0.5) + 0.04 * Math.sin(i * 2.3 + t * 20))); for (let i = 20; i >= 0; i--) c.lineTo(x - side * L * i / 20, y + h * (0.34 + 0.16 * Math.sin(i * 0.5) + 0.04 * Math.sin(i * 2.9 - t * 18))); c.fill();
      for (let i = 0; i < 5; i++) { const X = x - side * (70 + ((t * 420 + i * 96) % 480)), P = Quill.path(q => { q.moveTo(X - side * 11, y); q.lineTo(X + side * 8, y - 13); q.lineTo(X + side * 3, y); q.lineTo(X + side * 8, y + 13); q.closePath(); }); c.save(); c.globalAlpha *= k; Quill.fill(c, P, '#f6e2b8'); Quill.ink(c, P, 1.5, '#3a1814', { seed: i, wob: 0 }); c.restore(); }
    });
    for (const r of st.rascals) { if (r.m === 'aim') lane(r.x - r.side * 40, r.y, r.side, 34, Math.min(1, r.t * 4)); const f = r.m === 'dash' ? 0.3 : Math.sin(t * 15 + r.k); flyer(r.x, r.y, 0.56, r.m === 'leave' || r.m === 'dash' ? -r.side : -r.side, 'rascal', { flap: f, tip: Math.sin(t * 15 + r.k - 0.6), fold: r.m === 'dash' ? 0.7 : 0, beak: r.m === 'aim' || r.m === 'dash' ? 0.9 : 0.2, mood: r.m === 'out' ? 'hurt' : '', spin: r.m === 'out' ? r.t * 9 : 0, t }); if (r.full && r.m !== 'out') { ctx.save(); ctx.translate(r.x, r.y + 22); PICKUP_ART.mango(ctx, t); ctx.restore(); } }
    const k = st.king; if (k.m !== 'away' && k.m !== 'gone') { if (k.m === 'aim') lane(k.x - k.side * 80, k.y, k.side, 64, Math.min(1, k.t * 3)); const c = st.chicks[1]; if (c.m === 'held') { c.x = k.x - 6; c.y = k.y + 52; } const face = k.m === 'flee' ? 1 : k.m === 'dizzy' ? -k.side : -k.side; if (k.ow > 1) ctx.globalAlpha = 0.6; flyer(k.x, k.y, 1.22, face, k.hp > 2 ? 'king' : 'king2', { flap: k.m === 'dash' ? 0.25 : Math.sin(t * 7), tip: Math.sin(t * 7 - 0.6), fold: k.m === 'dash' ? 0.6 : 0, beak: k.m === 'aim' ? 1 : 0.2, mood: k.m === 'dizzy' ? 'hurt' : '', spin: k.m === 'dizzy' ? Math.sin(k.t * 9) * 0.3 : 0, t }); ctx.globalAlpha = 1; if (c.m === 'held') this.chick(st, c, t); if (k.m === 'dizzy') for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.57; ctx.fillStyle = '#ffe27a'; circle(k.x + 58 * face + Math.cos(a) * 30, k.y - 56 + Math.sin(a) * 8, 4); ctx.fill(); } }
    // lightning
    for (const z of st.bolts) { if (!Cam.see(z.x, V.y + V.h / 2, 90)) continue; const c = z.t % 4.4, y = st.land.y(z.x); if (c > 2.9 && c < 4.15 && st.king.m !== 'gone') { const u = (c - 2.9) / 1.25, fl = 0.5 + 0.5 * Math.sin(t * 38); DPEN.bare(c => { const g = c.createLinearGradient(z.x - 48, 0, z.x + 48, 0); g.addColorStop(0, 'rgba(190,214,255,0)'); g.addColorStop(0.5, 'rgba(214,230,255,' + (0.1 + 0.32 * u * fl) + ')'); g.addColorStop(1, 'rgba(190,214,255,0)'); c.fillStyle = g; c.fillRect(z.x - 48, V.y, 96, y - V.y); const Z = [], rw = 46 * (1.4 - u * 0.4), q = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283; q.push(z.x + Math.cos(a) * rw * (1 + 0.04 * Math.sin(a * 5 + t * 9)), y - 2 + Math.sin(a) * 9); } Z.push(q); for (let i = 0; i < 4; i++) { const Y = y - ((t * 500 + i * 160) % Math.max(100, y - V.y)); Z.push([z.x - 10, Y, z.x + 8, Y - 10, z.x - 6, Y - 18, z.x + 10, Y - 30]); } Quill.lines(c, Z, 4, 'rgba(28,38,70,' + 0.5 * u + ')', { wob: 0, each: true }); Quill.lines(c, Z, 2.2, 'rgba(236,242,255,' + 0.95 * u + ')', { wob: 0, each: true }); }); Lumen.lamp(z.x, y - 30, 190, '#cfe0ff', u * fl); } if (z.on > 0) { DINO.bolt(ctx, z.x + 40, V.y - 40, z.x, y, z.seed, 5 * Math.min(1, z.on * 8)); Lumen.lamp(z.x, y - 60, 480, '#dfeaff', 1.4); Lumen.lamp(z.x, y - 360, 420, '#dfeaff', 1.2); } }
  },
  fireDraw(st, t, V) {
    const L = st.land; for (const j of st.jets) {
      if (!Cam.see(j.x, j.y - 100, 260)) continue; blitSprite(this.sp('jet', 150, 80, 75, 50, c => DPEN.fireVent(c)), j.x, j.y + 6); if (j.warn) for (let i = 0; i < 6; i++) { const u = (t * 2.4 + i / 6) % 1; QWater.foam(j.x + Math.sin(i * 4) * 12, j.y - 18 - u * 60, 5 + u * 9, i, i & 1 ? DPEN.ASH : DPEN.FIRE, 1 - u, u * 3 + i); }
      if (j.on > 0) { const h = 330 * j.on; for (const [d, k, s] of [[-13, 0.72, 5], [14, 0.8, 9], [0, 1, 1]]) DPEN.flame(j.x + d, j.y - 14, 56, h * k * 0.96, t, { seed: j.x % 7 + s }); Lumen.lamp(j.x, j.y - 120, 330, '#ff9a4a', 1.1 * j.on); Lumen.lamp(j.x, j.y - 270, 260, '#ff9a4a', 0.9 * j.on); } else Lumen.lamp(j.x, j.y - 20, 130, '#ff9a4a', 0.6); }
    for (const m of st.bombs) {
      if (m.t < 0.5 && !m.off) { const l = Math.hypot(m.vx, m.vy), ux = m.vx / l, uy = m.vy / l, D = []; for (let k = 0; k < 24; k++) { const d = ((k * 32 + t * 220) % 768); D.push([m.x + ux * d, m.y + uy * d, m.x + ux * (d + 17), m.y + uy * (d + 17)]); } DPEN.bare(c => { const a = 0.6 + 0.4 * Math.sin(t * 30); Quill.lines(c, D, 6.6, 'rgba(70,20,16,' + 0.5 * a + ')', { wob: 0, each: true }); Quill.lines(c, D, 4, 'rgba(246,140,70,' + a + ')', { wob: 0, each: true }); }); continue; }
      const a = Math.atan2(m.vy, m.vx), k = m.r / 18; DPEN.flame(m.x + Math.cos(a) * 12, m.y + Math.sin(a) * 12, 46 * k, 104 * k, t * 1.4, { turn: a - 1.5708, seed: m.s }); ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(t * 6 + m.s); ctx.scale(k, k); blitSprite(this.sp('fire' + m.s % 3, 60, 60, 30, 30, c => DPEN.fireRock(c, 19, m.s % 3)), 0, 0); ctx.restore(); Lumen.lamp(m.x, m.y, 210, '#ff9a4a', 0.95); }
    // the mountain goes up
    if ((st.phase === 'burst' || st.phase === 'home') && V.x < 19300) {
      const u = st.phase === 'burst' ? Math.min(1, st.end * 3) : 1, X = 18752, y = Math.min(st.lava.y, PTX.brim + 30), h = 760 * u; for (let i = 0; i < 14; i++) { const v = (t * 0.2 + i / 14) % 1; QWater.foam(X + Math.sin(i * 2.3) * (90 + 240 * v), y - h * (0.35 + v * 0.95), 70 + v * 120, i, DPEN.ASH, Math.min(1, v * 5) * (1 - v) * 1.2 * u, i + t * 0.2); }
      DPEN.eruption(X, y + 16, h, 300, t); for (let i = 0; i < 22; i++) { const v = (t * 0.55 + i * 0.077) % 1, a = -1.57 + (((i * 37) % 41) / 41 - 0.5) * 2, r = 300 + (i * 53) % 460, bx = X + Math.cos(a) * r * v * 1.6, by = y - h * 0.8 + Math.sin(a) * r * v + 900 * v * v; ctx.save(); ctx.globalAlpha = Math.min(1, (1 - v) * 3); ctx.translate(bx, by); ctx.rotate(t * 3 + i); ctx.scale(0.4 + (i % 4) * 0.14, 0.4 + (i % 4) * 0.14); blitSprite(this.sp('fire' + i % 3, 60, 60, 30, 30, c => DPEN.fireRock(c, 19, i % 3)), 0, 0); ctx.restore(); }
      for (let i = 0; i < 4; i++) Lumen.lamp(X, y - 60 - i * 170, 460, '#ffa04a', 1.2 * u);
    }
  },
  drawTop() {
    for (const p of G.players) p.alive = true; const st = G.mst; if (!st.P) return; const E = PTX, V = Cam.view(), t = G.clock; Props.draw('front');
    // a sea of clouds
    if (st.told.out && V.x + V.w > 19000 && V.x < 22060 && V.y + V.h > E.clouds - 60) { ctx.fillStyle = '#f3bfae'; ctx.fillRect(Math.max(V.x, 19060), E.clouds + 70, Math.min(V.x + V.w, 21960) - Math.max(V.x, 19060), 900); for (const [dy, sp, a, k] of [[34, 210, 1, 0], [64, 250, 1, 1]]) for (let i = Math.floor((V.x - 300) / sp); i <= (V.x + V.w + 300) / sp; i++) { const x = i * sp + Math.sin(t * 0.3 + i) * 14; if (x < 19150 || x > 21900) continue; blitSprite(this.sp('cl' + (i + k) % 3, 580, 300, 290, 210, c => Brush.cloud(c, 0, 0, 400, { lite: '#fff4e0', mid: '#ffcdb2', dark: '#d49ab0' }, ((i + k) % 3) + 4), 1), x, E.clouds + dy + Math.sin(t * 0.8 + i * 1.7) * 5); } }
    // the wind you can see
    if (st.warnW || st.wind > 0.05) { const S = []; for (let i = 0; i < 22; i++) { const u = (t * (st.warnW ? 0.8 : 2) + i * 0.137) % 1, x = V.x + V.w * 1.1 - u * V.w * 1.3, y = V.y + (i * 97) % V.h, l = 90 + (i % 4) * 26, q = [x, y, x + l * 0.4, y - 7, x + l, y + 3]; if (i % 5 === 0) q.unshift(x + 10, y - 13, x - 3, y - 14, x - 9, y - 6); S.push(q); } DPEN.gust(S, '#eef4ff', st.warnW ? 0.45 : 0.85 * st.wind, 2.4); }
    if (st.reset) { const r = st.reset, k = r.t < 0.42 ? r.t / 0.42 : 1 - (r.t - 0.42) / 0.48, rad = Math.max(0, 1 - clamp(k, 0, 1)) * 760; ctx.save(); const dpr = canvas.width / W; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#1c0f16'; const cx = clamp(Cam.sx(st.P.x), 60, W - 60), cy = clamp(Cam.sy(st.P.y + 40), 60, H - 60); ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20); ctx.moveTo(cx + rad, cy); ctx.arc(cx, cy, rad, 0, 6.2832, true); ctx.fill('evenodd'); ctx.restore(); }
  },
  hud() {
    const st = G.mst; if (!st.P) return; const E = PTX, q = st.P, b = st.B, R = st.ring, T = st.told; HUD.count(0, c => PICKUP_ART.mango(c, 0), Pickups.got, 0); HUD.count(1, c => { c.save(); c.scale(0.62, 0.62); DINO.chick(c, { hue: 0, flap: 0.2 }); c.restore(); }, st.saved, 5); if (G.mode !== 'play' || st.reset || st.lock > 0 || st.phase === 'land') return;
    if (st.beats < 4 && q.x < 700) HUD.prompt(0, 'act', q.on ? 'Take off!' : 'Beat when the wings are up'); else if (q.x < 1100 && Math.abs(q.vx) < 60) HUD.prompt(0, 'right', 'Fly!');
    if (!R.open && q.x > 3350) { if (R.held) { HUD.prompt(0, 'act', 'Pull!'); HUD.meter(R.x - 40, R.y + 78, 74, R.pull); } else { HUD.point(R.x, R.y - 24, { id: 1, text: 'The ring' }); if (Math.abs(R.x - q.x) < 170 && q.y < R.y - 215) { HUD.prompt(0, 'down', 'Lower!'); if (st.more > 20 && b.L < E.Lmax + st.more - 20) HUD.prompt(1, 'down', 'More vine'); } if (Math.hypot(R.x - b.x, R.y - b.y) < 170) HUD.prompt(1, 'act', 'Grab it!'); } }
    const m = st.mouths[0]; if (!m.fed && q.x < 2300 && b.hold) HUD.point(m.x + 10, m.y - 60, { id: 1, text: 'Drop it here' }); else if (!m.fed && !b.hold && q.x < 1500 && st.fed === 0 && Math.hypot(st.T[0].x - b.x, st.T[0].y - b.y) < 190) HUD.prompt(1, 'act', 'Grab the melon');
    const w = st.walls.find(w => w.R.length > 1 && Math.abs(w.x - q.x) < 230); if (w && st.smashed < 4) HUD.prompt(1, 'act', 'Kick it down!');
    const r = st.rascals.find(r => r.m === 'aim') || (st.king.m === 'aim' ? st.king : null); if (r && (st.beat || 0) + (3 - st.king.hp) < 3) { HUD.prompt(0, 'act', 'Up a little!'); HUD.prompt(1, 'act', 'Kick!'); }
    if (st.phase === 'lake') { const c = st.chicks.filter(c => c.m === 'wait').sort((a, z) => Math.abs(a.x - q.x) - Math.abs(z.x - q.x))[0]; if (c) { HUD.point(c.x, c.y - 26, { text: 'Peep!' }); if (Math.abs(c.x - b.x) < 90 && b.L < 130) HUD.prompt(1, 'down', 'Lower!'); } }
    if (st.phase === 'dive' && !q.diving && q.x < 16900) HUD.prompt(0, 'down', 'Dive!'); if (st.phase === 'rise' && st.lava.t < 3) HUD.prompt(0, 'act', 'Up!');
  },
});

/* ---------- the music: a wide open flying tune, and its stormy sister ---------- */
SONGS.pteroride = {
  bpm: 132, vol: 0.24, root: 53, scale: 'major', form: ['A', 'A', 'B', 'A'],
  inst: { lead: 'flute', bass: 'upright', comp: 'strings', arp: 'marimba' }, oct: { arp: 1, lead: 1 },
  bass: '0 . 0 . 2 . 0 .', comp: 'x . . . x . . .', arp: '0 2 1 2 0 2 1 2',
  drums: { t: 'x.....x.x.......', z: 'x.x.x.x.x.x.x.x.', w: '....o.......o...' },
  sec: {
    A: { ch: [0, 4, 5, 3], lead: ['0 - 4 - - 5 4 2', '1 - 4 - - . 1 2', '4 - 7 - 5 4 2 -', '3 - 5 - 7 - 5 3'] },
    B: { ch: [3, 4, 2, 5], lead: ['7 - 5 3 5 - 7 -', '8 - 6 4 6 - 8 -', '9 - 6 4 2 - 4 6', '7 - - 9 7 - 5 4'] },
  },
};
SONGS.pterostorm = {
  bpm: 152, vol: 0.32, root: 50, scale: 'minor', form: ['A', 'A', 'B', 'C'],
  inst: { lead: 'brass', bass: 'tuba', arp: 'marimba', comp: 'strings' }, oct: { arp: 1 },
  bass: '0 0 . 0 0 . 0 2', arp: '0 1 2 1 0 1 2 3', comp: 'x . . x . . x .',
  drums: { T: 'x..x..x...x..x..', t: '......x.......xx', k: 'x...x...x...x...', z: 'x.xxx.xxx.xxx.xx' },
  sec: {
    A: { ch: [0, 5, 3, 4], lead: ['0 - - 2 4 - 2 0', '5 - - 4 2 - 0 -', '3 - 5 7 - 5 3 -', '4 - - 6 4 - - .'] },
    B: { ch: [5, 6, 0, 0], lead: ['7 - 5 7 9 - 7 -', '8 - 6 8 10 - 8 -', '9 - - 7 4 - 7 -', '9 - 11 - 9 - 7 4'] },
    C: { ch: [3, 4, 5, 6], lead: ['3 5 7 - 5 7 10 -', '4 6 8 - 6 8 11 -', '12 - 11 9 7 - 9 -', '8 - - - . . . .'] },
  },
};
MUSIC_BY_LEVEL['Pterodactyl Express'] = 'pteroride';
