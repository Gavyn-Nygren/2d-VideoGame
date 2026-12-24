/* Pip & Bo - Level 36-2 Backlot Tram Runaway (team, World 36 Movie Studio, mode 'tramrun'). Rebuilt December 2026.

   The brake of the studio tour comes off in Bo's hand, and the rails end behind the station. So Pip sits on the front bumper
   and lays the track himself, right under the wheels, while Bo hauls up what they have just used behind the last car and
   throws it forward over the heads of the tourists. In that way they go through five films that are being shot: a western,
   the moon, a jungle with a robot dinosaur that has got loose (it bites the last car, whirls the tram round its head and
   throws it into the next film), a little cardboard city, a pirate lagoon; then the tank bursts and they surf home.
   Pip   up / down bend the track (hold up long enough: a loop), action = off the rails: the tram jumps, and flies for as
         long as it is held; where he lets go the rails go on. Left / right: slower, faster.
   Bo    left / right along the roof, up = jump, action at the very back = haul up track (hold it), anywhere else = throw
         all of it forward to the box. He bumps off who lands on the roof by running into them (they throw track away),
         catches hats, and jumps when the dinosaur snaps: land on its nose.
   Out of track: the tram falls, slides along the ground and slows down; track gets it going again. Standing still = a cut.
   Tables: TR.SETS, LN (a good line, with the stars on it), O (what is in the way), RID (who lands when), CPS (where a cut winds
   back to). The path is a row of points 8 px apart (st.Q: x, y, angle, kind 0 rail / 1 air / 2 ground / 9 hauled up, speed);
   every car just follows it. Paintings: tram-art.js (FILM). Computer: js/cpu/levels/world36/backlot-tram-runaway.js. */
'use strict';

const TR = (() => {
  const G0 = 2400, SETS = [
    { k: 'west', a: -9e9, b: 7200, fg: 900, bg: 1500, scene: 'w36west' }, { k: 'moon', a: 7200, b: 13800, fg: 330, bg: 640, scene: 'w36moon' }, { k: 'jung', a: 13800, b: 20600, fg: 900, bg: 1500, scene: 'w36jung' },
    { k: 'mini', a: 20600, b: 27200, fg: 900, bg: 1500, scene: 'w36mini' }, { k: 'lagoon', a: 27200, b: 33600, fg: 900, bg: 1500, scene: 'w36sea' }, { k: 'day', a: 33600, b: 9e9, fg: 900, bg: 1500, scene: 'w36day' }];
  const smooth = u => u * u * (3 - 2 * u), hump = (x, a, b, h) => (x > a && x < b ? h * Math.sin((x - a) / (b - a) * Math.PI) ** 2 : 0);
  // how high the ground is over G0
  const up = x => {
    if (x < 7200) { if (x > 4250 && x < 5250) { const d = Math.min(x - 4250, 5250 - x); return -760 * smooth(clamp(d / 170, 0, 1)); } return hump(x, 1500, 2150, 46) + hump(x, 2700, 3300, 60) + hump(x, 3500, 4250, 84) + hump(x, 5250, 6000, 70) + hump(x, 6700, 7200, 40); }
    if (x < 13800) return -hump(x, 8800, 9500, 90) - hump(x, 11400, 12200, 130) + hump(x, 10700, 11400, 40);
    if (x < 20600) return hump(x, 14000, 14700, 50) - hump(x, 15350, 16100, 70) + hump(x, 16500, 17300, 60) - hump(x, 18550, 19200, 80);
    return 0;
  };
  // the line: [x, how high, what comes after it]: * stars, L a loop here, F jump off the rails here
  const LN = [
    [-9000, 8], [1150, 8], [1600, 84, '*'], [2050, 290, '*'], [2380, 200, '*'], [2700, 130], [3080, 170, '*'], [3420, 90], [3760, 130, '*'], [4180, 330, 'F'], [4900, 230, '*'], [5230, 170], [5540, 260, '*'], [5960, 330], [6330, 60, '*'], [6780, 70], [7060, 250, '*'],
    [7400, 250], [7720, 200, '*'], [8060, 370, '*'], [8480, 420, '*'], [8900, 220], [9120, 220, 'L'], [9500, 220], [9880, 110, '*'], [10720, 110], [11140, 60, '*'], [11500, 190], [11900, 420, '*'], [12360, 210, '*'], [12860, 450, '*'], [13080, 430, 'F'], [13700, 280],
    [13960, 260], [14340, 120, '*'], [14800, 90, '*'], [15240, 90], [15760, 180, '*'], [16300, 440, '*'], [16900, 180], [17300, 190, 'L'], [17760, 190], [18300, 80, '*'], [18820, 390, '*'], [19340, 190, '*'], [19760, 330, '*'], [20150, 330], [20600, 500],
    [21240, 380, '*'], [21620, 230, '*'], [21990, 330, '*'], [22420, 150], [22900, 60, '*'], [23400, 60], [23800, 250, '*'], [24150, 200, 'L'], [24620, 210], [24960, 430, '*'], [25400, 250, '*'], [25760, 300, '*'], [26900, 300], [27160, 280],
    [27400, 250, '*'], [27760, 150, '*'], [28240, 310, '*'], [28460, 350, '*'], [28900, 290], [29350, 130, '*'], [29820, 430, '*'], [30320, 160, '*'], [30840, 430, '*'], [31260, 210, 'L'], [31740, 210], [32180, 320, '*'], [32420, 330], [32820, 190, '*'], [33160, 330, 'F'], [33600, 250], [90000, 200]];
  const line = x => { let i = 1; while (LN[i][0] < x) i++; const [a, h] = LN[i - 1], [b, q] = LN[i]; return h + (q - h) * smooth((x - a) / (b - a)); };
  // f = stars for a fake, r = real; w half its width, h its height, c = hangs in the air (h0 the height of its middle)
  const T = {
    cact0: { f: 1, w: 46, h: 190 }, cact1: { f: 1, w: 46, h: 150 }, cact2: { f: 1, w: 46, h: 220 }, saloon: { f: 3, w: 165, h: 370 }, wtank: { f: 2, w: 60, h: 225 }, wagon: { f: 1, w: 100, h: 158 }, mill: { f: 2, w: 40, h: 370 },
    planet0: { f: 2, w: 74, h: 70, c: 1 }, planet1: { f: 2, w: 60, h: 60, c: 1 }, planet2: { f: 2, w: 80, h: 76, c: 1 }, ufo: { f: 2, w: 110, h: 44, c: 1 }, lander: { f: 2, w: 70, h: 180 },
    face: { f: 3, w: 140, h: 310 }, sail: { f: 2, w: 60, h: 130, c: 1 }, isle: { f: 2, w: 60, h: 270 }, tank: { f: 1, w: 54, h: 60 },
    sky0: { f: 1, w: 72, h: 330 }, sky1: { f: 1, w: 62, h: 410 }, sky2: { f: 1, w: 86, h: 270 }, sky3: { f: 1, w: 58, h: 470 }, sky4: { f: 1, w: 76, h: 360 }, sky5: { f: 1, w: 90, h: 300 },
    swing: { r: 1, w: 62, h: 62, c: 1 }, gate: { r: 1, w: 34 }, hang: { r: 1, w: 58 }, stand: { r: 1, w: 46 }, rocket: { r: 1, w: 40 }, tent: { r: 1, w: 40 }, zilla: { w: 90, h: 300 },
  };
  const O = [], put = (x, t, h0 = 0, o) => O.push(Object.assign({ x, t, h0 }, T[t], o));
  put(1700, 'cact1'); put(1960, 'cact0'); put(2380, 'saloon'); put(3080, 'wtank'); put(3440, 'wagon'); put(3700, 'swing', 470, { amp: 120, ph: 0 }); put(5540, 'mill'); put(5960, 'gate', 0, { lo: 230, hi: 590 }); put(6330, 'cact0'); put(6480, 'cact1'); put(6640, 'cact2'); put(6780, 'swing', 400, { amp: 90, ph: 1 });
  put(8080, 'planet0', 440); put(8480, 'ufo', 480); put(9120, 'planet1', 408); put(9960, 'rocket', 0, { at: 400 }); put(10300, 'rocket', 0, { at: 430 }); put(10640, 'rocket', 0, { at: 460 }); put(11150, 'lander'); put(11900, 'planet2', 480); put(12380, 'hang', 470); put(12880, 'stand', 330);
  put(15000, 'face'); put(15760, 'swing', 430, { amp: 150, ph: 0.6 }); put(16300, 'stand', 320); put(16900, 'hang', 440); put(18320, 'face'); put(18820, 'swing', 170, { amp: 100, ph: 0 }); put(19340, 'hang', 440);
  put(21260, 'sky1'); put(21620, 'sky4'); put(22000, 'sky3'); put(22720, 'zilla', 0, { k: 0 }); put(23000, 'tank'); put(23160, 'tank'); put(23320, 'tank'); put(23800, 'hang', 500); put(24150, 'planet1', 385, { bal: 1 }); put(24960, 'stand', 310); put(25420, 'sky0'); [4, 2, 5, 0, 1, 2, 3].forEach((k, i) => put(25760 + i * 200, 'sky' + k, 0, { dom: i })); put(26560, 'zilla', 0, { k: 1 });
  put(28230, 'sail', 400); put(28440, 'sail', 450); put(28650, 'sail', 390); put(29370, 'isle'); put(29820, 'tent', 300); put(30320, 'hang', 430); put(30840, 'tent', 310); put(32180, 'sail', 390); put(32390, 'sail', 440); put(32820, 'isle'); put(33060, 'tent', 200);
  O.sort((a, b) => a.x - b.x);
  const CR = [2560, 4060, 5960, 8760, 10480, 12620, 14560, 16620, 18080, 21820, 23560, 25160, 28030, 30080, 31000, 32600];
  // who lands on the roof: [when the front is at x, who, how far from the front]
  const RID = [[2300, 'rac', 250], [3560, 'rac', 330], [3700, 'rac', 180], [5400, 'rac', 260], [6400, 'rac', 200], [6440, 'rac', 390], [7900, 'ali', 280], [8600, 'ali', 200], [10000, 'ali', 340], [10060, 'ali', 220], [11300, 'ali', 260], [12500, 'ali', 180], [12560, 'ali', 350], [14250, 'mon', 250], [15400, 'mon', 180], [15440, 'mon', 300], [16500, 'mon', 230], [17900, 'mon', 180], [17950, 'mon', 280], [19000, 'mon', 230], [21300, 'toy', 200], [21400, 'toy', 340], [22300, 'toy', 260], [23200, 'toy', 180], [23260, 'toy', 320], [24750, 'toy', 270], [25300, 'toy', 200], [27800, 'ball', 260], [28700, 'ball', 340], [29500, 'ball', 200], [29800, 'ball', 330], [30600, 'ball', 250], [31800, 'ball', 210], [32300, 'ball', 340]];
  return { G0, SETS, up, line, LN, O, CR, RID, smooth, DS: 8, R: 190, PIECE: 160, LEAD: 60, CAR: 160, LEN: 480, ROOF: 122, S: 0.8, WALLS: [7200, 13800, 20600, 27200, 33600], REX: [14500, 20150], STOP: 38000, SURF: [34500, 35080, 35620], CPS: [320, 3300, 7340, 10780, 13900, 17150, 20900, 24000, 27340, 30500], gy: x => G0 - up(x), set: x => SETS.findIndex(s => x < s.b) };
})();

defineOutfit('w36tram', {
  pip: [['overalls', { col: '#2f9a68' }], ['neckerchief', { col: '#fff2d0' }], ['hardhat', { col: '#ffd447' }]],
  bo: [['vest', { col: '#8a3a5a', trim: '#ffd447' }], ['bowtie', { col: '#ffd447' }], ['captain', { col: '#fffaf0', band: '#8a3a5a' }]],
});

Object.assign(Sfx.extra, {
  trClack(k = 1) { this.tone(880, 0.04, 'square', 0.014 * k, 700); this.noise(0.05, { f: 2600, to: 1100, vol: 0.05 * k }); this.tone(170, 0.06, 'triangle', 0.045 * k, 120); },
  trHaul(n) { this.tone(300 + n * 46, 0.08, 'square', 0.025, 420 + n * 50); this.noise(0.07, { f: 1800, to: 3200, vol: 0.08 }); },
  trThrow() { this.noise(0.3, { f: 700, to: 3000, vol: 0.12 }); this.tone(240, 0.26, 'triangle', 0.07, 760); },
  trBox(n = 1) { for (let i = 0; i < Math.min(6, n); i++) { this.tone(520 + i * 90, 0.09, 'square', 0.022, 480 + i * 90, i * 0.045); this.noise(0.05, { f: 2400, to: 900, vol: 0.09 }, i * 0.045); } },
  trHop() { this.tone(170, 0.24, 'triangle', 0.1, 560); this.noise(0.22, { f: 500, to: 2200, vol: 0.1 }); },
  trWee(k = 1) { for (let i = 0; i < 4; i++) this.tone((620 + i * 97) * k, 0.55, 'triangle', 0.018, (980 + i * 110) * k, i * 0.03); },
  trOoh() { for (let i = 0; i < 4; i++) this.tone(520 + i * 83, 0.4, 'triangle', 0.018, 300 + i * 40, i * 0.02); },
  trLoop() { [392, 494, 587, 784, 988].forEach((f, i) => { this.tone(f, 0.16, 'triangle', 0.06, null, i * 0.07); this.tone(f * 2, 0.1, 'square', 0.012, null, i * 0.07); }); },
  trScrape() { this.noise(0.2, { f: 2600, to: 1500, vol: 0.11 }); this.tone(140, 0.18, 'sawtooth', 0.03, 110); },
  trKick(k = 1) { this.tone(300 * k, 0.16, 'square', 0.04, 900 * k); this.noise(0.1, { f: 1400, to: 300, vol: 0.14 }); this.tone(900 * k, 0.24, 'triangle', 0.03, 380, 0.05); },
  trRoar() { this.noise(0.9, { f: 480, to: 120, vol: 0.32 }); this.tone(110, 0.9, 'sawtooth', 0.09, 58); this.tone(164, 0.8, 'square', 0.04, 80); },
  trSnap() { this.noise(0.08, { f: 3200, to: 700, vol: 0.32 }); this.tone(130, 0.14, 'square', 0.1, 60); this.tone(1500, 0.08, 'triangle', 0.05, 900); },
  trRocket() { this.noise(1.6, { f: 200, to: 1500, vol: 0.24 }); this.tone(60, 1.5, 'sawtooth', 0.05, 220); },
  trFuse() { this.noise(0.12, { f: 5200, to: 4200, vol: 0.05 }); },
  trBoom() { this.noise(0.6, { f: 900, to: 60, vol: 0.4 }); this.tone(70, 0.5, 'sine', 0.24, 30); },
  trPing() { this.tone(1760, 0.5, 'triangle', 0.09, 1740); this.tone(2640, 0.4, 'sine', 0.05, 2600, 0.01); this.noise(0.05, { f: 4000, to: 2000, vol: 0.14 }); },
  trBrake() { this.noise(0.24, { f: 3400, to: 2700, vol: 0.09 }); this.tone(1240, 0.22, 'sawtooth', 0.018, 1050); },
  trBell() { for (const d of [0, 0.22]) { this.tone(1046, 0.4, 'triangle', 0.07, 1040, d); this.tone(2093, 0.24, 'sine', 0.03, 2080, d); } },
  trPiano() { for (let i = 0; i < 12; i++) this.tone([262, 330, 392, 523, 466, 349][(Math.random() * 6) | 0] * (1 + (i & 1)), 0.1, 'triangle', 0.05, null, i * 0.045); },
  trFall() { this.noise(0.7, { f: 500, to: 60, vol: 0.3 }); this.tone(66, 0.5, 'square', 0.07, 34); for (let i = 0; i < 6; i++) this.noise(0.08, { f: 1600, to: 500, vol: 0.1 }, 0.1 + i * 0.07); },
});

/* ---------- the rules ---------- */
MODES.tramrun = {
  slate: 'TRAM RUNAWAY',
  medals: { bronze: 'Bring the tourists home', goals: [{ key: 'stars', gold: 300, silver: 180, more: true, word: 'star' }, { key: 'crashes', gold: 4, silver: 9, word: 'crash', plural: 'crashes' }] },
  medalValues() { const s = G.mst; return { stars: s.got, crashes: s.crashes }; },
  stats() { const s = G.mst; return [['Stars', '' + s.got], ['Loops', '' + s.loops], ['Track thrown', '' + s.thrown], ['Crashes', '' + s.crashes], ['Takes', '' + (G.falls + 1)]]; },

  setup(st) {
    FILM.scenes(); FILM.chaseScenes(); FILM.tramScenes();
    Object.assign(st, {
      t: 0, flow: 'start', got: 0, crashes: 0, loops: 0, thrown: 0, kicks: 0, told: {}, cp: 0, tries: 0, cut: 0, veil: 0, veilCol: '#120e18', slowT: 0, cam: null, look: '', part: -1, bits: [], bumpT: 0, streak: 0, stT: 0, airT: 0, thrill: 0, eng: 0, fl: [], wave: 0, brake: 0, end: 0, mix: 0,
      ob: TR.O.map((o, i) => Object.assign({}, o, { i, hit: 0, bump: 0, k0: 0, go: 0 })), so: this.strew(), cr: TR.CR.map(x => ({ x, h: TR.line(x) + 60, got: 0 })), rid: TR.RID.map(() => 0), riders: [], hats: [], hatT: 6, fly: [], toss: [], holes: [],
      box: 8, b: { d: 60, h: 0, vh: 0, vd: 0, carry: 0, T: 0, stun: 0, face: 1, run: 0, land: 0, buf: 0 }, rex: { on: 0, x: 0, y: 0, T: 3, dizzy: 0, gap: 260, jaw: 0 },
    });
    this.lay(st, 320); st.v = 0; this.seat(st);
  },
  // a straight piece of track up to x, with the tram at the end of it
  lay(st, x) {
    const Q = st.Q = { x: [], y: [], a: [], k: [], v: [] }, h = TR.line(x), n = 400; for (let i = 0; i <= n; i++) { const X = x - (n - i) * TR.DS; Q.x.push(X); Q.y.push(x < 1100 ? TR.gy(X) - 8 : TR.G0 - h); Q.a.push(0); Q.k.push(0); Q.v.push(300); }
    st.S = n * TR.DS; st.HS = st.S; const X = x < 1100 ? 1160 : x; st.hd = { x, y: x < 1100 ? TR.gy(x) - 8 : TR.G0 - h, a: 0, cv: 0, m: 'rail', vx: 0, vy: 0, held: false, turn: 0 }; if (x < 1100) while (st.hd.x < X) this.add(st, { z: 0, act: false }, true); st.v = 300;
  },
  strew() {
    if (!this._so) {
      const S = [], push = (x, h, t = '') => S.push({ x, y: TR.G0 - h, t }); for (let i = 1; i < TR.LN.length; i++) { const [a, , k] = TR.LN[i - 1], [b] = TR.LN[i]; if (a < 1000) continue; if (k === '*') { const n = Math.max(3, Math.round((b - a) / 110)); for (let j = 0; j < n; j++) { const x = a + (b - a) * (j + 0.5) / n; push(x, TR.line(x) + 62); } } if (k === 'L') { const R = TR.R - 34, h = TR.LN[i - 1][1] + TR.R; for (let j = 0; j < 10; j++) { const q = 1.57 - (j + 0.6) / 10 * 6.283; push(a + Math.cos(q) * R, h - Math.sin(q) * R, 'L'); } } if (k === 'F') { const s = TR.SETS[TR.set(a)], h = TR.LN[i - 1][1]; for (let j = 1; j < 7; j++) { const u = j / 7 * (s.fg < 500 ? 1.9 : 1.2); push(a + 330 * u + 30, h + 60 + 400 * u - s.fg * u * u / 2); } } }
      TR.SURF.forEach((x, i) => { for (let j = -3; j < 4; j++) { push(x + j * 74, 175 + 62 + 128 - j * j * 9); if (j % 2) push(x + j * 74, 175 + 62 + 200 - j * j * 9 + (i & 1) * 20); } });
      this._so = S;
    }
    return this._so.map(q => Object.assign({ got: 0 }, q));
  },

  seat(st) { const [x, y] = this.at(st, st.S), b = this.roof(st, st.b.d, st.b.h); G.players.forEach((p, i) => Object.assign(p, { x: (i ? b[0] : x) - PW / 2, y: (i ? b[1] : y) - PH, vx: st.v, vy: 0, grounded: true, alive: true, hide: true, stun: 0, face: 1 })); st.hideMarks = true; },
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  // words that pop up: clear of the edges, the title and the counters
  cry(text, x, y, col, size) { FILM.pop(text, x, y, col, size, this.tips(G.mst)); },
  tips(st) { if (st.flow !== 'drive' && st.flow !== 'surf') return []; const [nx, ny] = this.at(st, st.S), b = st.b, on = [[nx + 20, ny - 130]]; if (st.flow === 'drive') { on.push(this.roof(st, b.d, b.h + (b.carry ? 96 + b.carry * 12 : 92)), this.roof(st, TR.LEN - 40, 60)); for (const r of st.riders) if (!r.off) on.push(this.roof(st, r.d, r.k === 'toy' ? 130 : 86)); } return on; },
  slow(st, k, secs) { st.slowT = secs * k; G.slow = reduceMotion ? 1 : k; },
  bits(st, ...a) { MODES.takeone.bits(st, ...a); },
  tick(st, X, Y) { st.streak = st.t - st.stT < 2.2 ? st.streak + 1 : 1; st.stT = st.t; Sfx.play('sfClear', (st.streak - 1) % 8); if (st.streak % 6 === 0) this.cry(['What a mess!', 'Beautiful!', 'On your left!', 'Keep rolling!'][(st.streak / 6 | 0) % 4], X, Y - 150, '#ffe27a', 28); },
  star(st, x, y, n = 1) { st.got += n; for (let i = 0; i < n; i++) st.bits.push({ k: 'star', x, y, vx: st.v + (i - (n - 1) / 2) * 120, vy: -380 - i * 40, r: 0, vr: 3, s: 0.9, t: 0, i, end: 0.7, fl: 1e6 }); },

  /* ---------- the track ---------- */
  at(st, s) { const Q = st.Q, u = clamp(s / TR.DS, 0, Q.x.length - 1.001), i = u | 0, f = u - i; return [Q.x[i] + (Q.x[i + 1] - Q.x[i]) * f, Q.y[i] + (Q.y[i + 1] - Q.y[i]) * f, Q.a[i] + (Q.a[i + 1] - Q.a[i]) * f]; },
  kind(st, s) { return st.Q.k[clamp(Math.round(s / TR.DS), 0, st.Q.k.length - 1)]; },
  // car i (0 the front): the middle of its rails, and how it lies
  car(st, i) {
    if (st.whirl) { const w = st.whirl, r = TR.LEN - 72 - i * TR.CAR + 40, a = w.a + (2 - i) * w.lag * -0.2; const p = [w.x + Math.cos(a) * r, w.y + Math.sin(a) * r, a + w.lag * -0.16]; if (!(st.mix > 0)) return p; const q = this.car0(st, i), u = TR.smooth(1 - st.mix); let d = q[2] - p[2]; d -= Math.round(d / 6.283) * 6.283; return [p[0] + st.wx + (q[0] - p[0] - st.wx) * u, p[1] + (q[1] - p[1]) * u, p[2] + d * u]; } return this.car0(st, i);
  },
  car0(st, i) { const d = 72 + i * TR.CAR, a = this.at(st, st.S - d + 46), b = this.at(st, st.S - d - 46); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], a[0] - b[0])]; },
  // a place on the roof, d behind the front and h above it
  roof(st, d, h) { const i = clamp(Math.floor(d / TR.CAR), 0, 2), [x, y, a] = this.car(st, i), lx = 72 + i * TR.CAR - d + 6, ly = -TR.ROOF - h; return [x + Math.cos(a) * lx - Math.sin(a) * ly, y + Math.sin(a) * lx + Math.cos(a) * ly, a]; },
  // one more point of the way, as Pip has it in hand
  add(st, inp, still) {
    const H = st.hd, Q = st.Q, ds = TR.DS, set = TR.SETS[TR.set(H.x)], fly = inp.act && !still; let k = 0, v = 0;
    if (fly && !H.held && (H.m === 'rail' || H.m === 'slide' && st.v > 130)) { const w = Math.max(300, st.v); H.vx = Math.cos(H.a) * w; H.vy = Math.sin(H.a) * w - (set.fg < 500 ? 230 : 400) * Math.max(0, Math.cos(H.a)); H.m = 'air'; st.hop = 1; } H.held = fly;
    if (H.m === 'air' && (!fly && st.box > 0.1)) { H.m = 'rail'; H.cv = 0; H.a = Math.atan2(H.vy, H.vx); H.turn = 0; } if (H.m === 'rail' && st.box <= 0 && !still) { H.m = 'air'; H.vx = Math.cos(H.a) * Math.max(st.v, 160); H.vy = Math.sin(H.a) * Math.max(st.v, 160); if (this.say(st, 'out', 4)) { Sfx.play('trOoh'); this.cry('No track!', H.x, H.y - 170, '#ffffff', 30); } } if (H.m === 'slide' && st.box > 0.5 && !fly) { H.m = 'rail'; H.cv = 0; }
    if (H.m === 'rail') {
      const loop = Math.abs(H.a) > 1.75; let c = inp.z < 0 ? -1 : inp.z > 0 && !loop ? 1 : loop ? -1 : -clamp(H.a * 3, -1, 1); const top = TR.G0 - H.y - 1080; if (top > 0 && !loop) c = H.a < 0.1 ? Math.max(c, 1) : c; if (c > 0 && H.a > 1.35) c = 0; H.cv += (c - H.cv) * 0.22; H.a += H.cv * ds / TR.R; if (H.a < -6.283) { H.a += 6.283; for (let i = Q.a.length - 1; i >= 0 && i > Q.a.length - 400; i--) Q.a[i] += 6.283; st.looped = 1; }
      H.x += Math.cos(H.a) * ds; H.y += Math.sin(H.a) * ds; st.box = Math.max(0, st.box - (still ? 0 : ds / TR.PIECE)); if (Math.floor(Q.x.length / 5) !== Math.floor((Q.x.length - 1) / 5) && !still) Sfx.play('trClack');
    } else if (H.m === 'air') { const w = Math.hypot(H.vx, H.vy), dt = ds / Math.max(120, w); H.vy = Math.min(720, H.vy + set.fg * dt); H.vx += (Math.max(230, Math.min(H.vx, 420)) - H.vx) * dt * 2; H.x += H.vx * dt; H.y += H.vy * dt; H.a = Math.atan2(H.vy, H.vx); if (H.y < TR.G0 - 1150) H.vy = Math.max(0, H.vy); k = 1; v = Math.hypot(H.vx, H.vy); }
    const g = TR.gy(H.x) - 8;
    if (H.m === 'slide') { const sl = x => Math.atan2(TR.gy(x + 8) - TR.gy(x - 8), 16); H.x += ds * Math.cos(sl(H.x)); H.y = TR.gy(H.x) - 8; H.a = sl(H.x); k = 2; }
    else if (H.y > g) { const sl = Math.atan2(TR.gy(H.x + 12) - TR.gy(H.x - 12), 24); if (H.m === 'air') { const hard = H.vy > 420; if (sl < -0.9) while (H.y > TR.gy(H.x) - 8) H.x--; /* (into a wall: it stays at the height where it hit) */ else H.y = g; H.a = sl; H.cv = 0; H.m = st.box > 0.5 && !fly ? 'rail' : 'slide'; if (H.m === 'slide') k = 2; st.thud = hard ? 2 : 1; } else { H.y = g; if (Math.abs(H.a) < 1.7) { H.a += (sl - H.a) * 0.45; H.cv = 0; } } }
    Q.x.push(H.x); Q.y.push(H.y); Q.a.push(H.a); Q.k.push(k); Q.v.push(v); st.HS += ds;
  },
  // Bo's end of it: the last piece of track behind the tram that is still lying there
  // rails that nothing holds any more, neither a trestle nor the track the tram is on, fall down
  loose(st) {
    const Q = st.Q, K = Q.k, tail = Math.floor((st.S - TR.LEN) / TR.DS); for (let i = Math.max(1, tail - 420), a = -1, held = true; i <= tail; i++) {
      if (!K[i]) { if (a < 0) { a = i; held = i === Math.max(1, tail - 420); } if (i % 18 === 0 && Math.abs(Q.a[i]) <= 1.05) held = true; continue; } if (a < 0) continue; const n = i - a; if (!held && (n < 12 || tail - i > 90)) for (let j = a; j < i; j++) { K[j] = 9; if ((j - a) % 14 === 6 || n < 7 && j === a) st.bits.push({ k: 'rail', x: Q.x[j], y: Q.y[j], vx: (j & 1 ? 30 : -30), vy: 0, r: Q.a[j], vr: j & 2 ? 1.6 : -1.6, s: 1, t: 0, i: 0, end: 1.2, fl: 1e6 }); } a = -1;
    }
  },
  last(st, take) { const K = st.Q.k; let i = Math.floor((st.S - TR.LEN - 20) / TR.DS); for (let n = 0; n < 460 && i > 20; n++, i--) if (K[i] === 0 && K[i - 10] === 0) { if (take) for (let j = 0; j < 20; j++) if (K[i - j] === 0) K[i - j] = 9; return i; } return -1; },
  input(st, id) { const i = G.players[id].input, live = !st.cut && (id === 0 || st.b.stun <= 0) && st.flow !== 'start'; return { x: live ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, z: live ? (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0) : 0, act: live && i.act }; },

  ride(st, dt) {
    const inp = st.inp = this.input(st, 0), Q = st.Q, k = this.kind(st, st.S), a = this.at(st, st.S)[2], loop = Math.abs(a) > 1.2;
    if (k === 1) { const v = Q.v[Math.round(st.S / TR.DS)] || st.v; st.v += (v - st.v) * Math.min(1, dt * 8); st.airT += dt; if (st.airT > 0.5) { st.airT -= 0.5; const b = this.at(st, st.S - 60); this.star(st, b[0], b[1] - 100); Sfx.play('sfStar', st.air = ((st.air || 0) + 1) % 6); if (this.say(st, 'air', 3)) this.cry('Air time!', b[0] + 60, b[1] - 210, '#ffe27a', 30); } }
    else { st.airT = 0; const slow = st.box < 2.5 && st.box + st.b.carry < 4 ? 0.8 : 1; if (k === 2) { st.v = Math.max(0, st.v - (85 + Math.max(0, -Math.sin(a) - 0.5) * 1800) * dt); /* (up a wall it soon stops) */ if (st.box >= 0.6) st.v = Math.max(st.v, 120); /* (with track aboard it never stands still: only what rolls gets new rails) */ if (Math.random() < dt * 40) FX.sparks(...this.at(st, st.S - Math.random() * TR.LEN).slice(0, 2), 2, '#ffd890', Math.PI, 0.6, 320); if (this.say(st, 'scr', 0.16)) Sfx.play('trScrape'); if (st.v < 34 && st.box < 0.6) return this.cutTake(st, 'Out of track!'); } else { const want = (loop ? 460 : 320 + inp.x * 62 + Math.sin(a) * 90) * slow; st.v += (want - st.v) * Math.min(1, dt * (st.v < 120 ? 1.4 : 2.4)); } }
    st.S += st.v * dt; while (st.HS < st.S + TR.LEAD) this.add(st, inp);
    if (st.hop) { st.hop = 0; Sfx.play('trHop'); Sfx.play('trWee'); } if (st.thud) { const [x, y] = this.at(st, st.S), hard = st.thud === 2; st.thud = 0; Sfx.play('chLand', hard ? 1.2 : 0.6); FX.dust(x, y, 1, hard ? 14 : 6, 'rgba(255,240,214,0.8)'); Cam.kick(0, hard ? 12 : 5); if (hard) { st.v *= 0.8; st.b.stun = Math.max(st.b.stun, 0.3); Sfx.play('trOoh'); fxShake(0.24); } }
    if (st.looped) { st.looped = 0; st.loops++; const [x, y] = this.at(st, st.S); this.star(st, x, y - 60, 5); Sfx.play('trLoop'); Sfx.play('trWee', 1.2); this.cry(st.loops % 3 ? 'LOOP!' : 'AGAIN! AGAIN!', x - 60, y - 260, '#ffe27a', 50); Cam.punch(0.05); }
    st.thrill += ((k === 1 || loop || a > 0.45 ? 1 : 0) - st.thrill) * Math.min(1, dt * 5); if (a > 0.6 && k === 0 && this.say(st, 'wee', 5)) Sfx.play('trWee');
  },

  /* ---------- Bo on the roof ---------- */
  roofer(st, dt) {
    const b = st.b, p = G.players[1], inp = this.input(st, 1), tap = p.pendingAct && b.stun <= 0 && st.flow !== 'start', jmp = p.pendingJump && b.stun <= 0; b.stun = Math.max(0, b.stun - dt); b.land = Math.max(0, b.land - dt * 5); b.buf = jmp ? 0.12 : Math.max(0, b.buf - dt); b.T = Math.max(0, b.T - dt);
    const back = b.d > TR.LEN - 92, haul = back && inp.act && b.h === 0 && b.carry < 6 && !inp.x && st.flow === 'drive'; b.vd += ((haul ? 0 : -inp.x * 400) - b.vd) * Math.min(1, dt * (b.h > 0 ? 7 : 14)); b.d = clamp(b.d + b.vd * dt, 16, TR.LEN - 12); if (inp.x) b.face = inp.x; b.run += Math.abs(b.vd) * dt;
    const i = Math.round((st.S - b.d) / TR.DS), cv = st.whirl ? 0 : (st.Q.a[Math.min(st.Q.a.length - 1, i + 3)] - st.Q.a[Math.max(0, i - 3)]) / (6 * TR.DS), g = clamp(TR.SETS[TR.set(st.hd.x)].bg - st.v * st.v * cv, 240, 2200); if (b.h <= 0 && b.buf > 0) { b.vh = 560; b.h = 0.1; b.buf = 0; Sfx.play('jump'); } if (b.h > 0) { b.vh -= g * dt; b.h += b.vh * dt; if (b.h <= 0) { b.h = 0; b.land = 1; if (b.vh < -300) Sfx.play('land'); b.vh = 0; } }
    b.haul = 0; if (haul) { b.haul = 1; b.face = -1; if (b.T <= 0) { const q = this.last(st, true); if (q >= 0) { b.carry++; b.T = 0.2; st.fly.push({ x: st.Q.x[q - 10], y: st.Q.y[q - 10], a: st.Q.a[q - 10], t: 0 }); Sfx.play('trHaul', b.carry); if (b.carry === 6 && this.say(st, 'full', 30)) this.cry('That’s all he can carry!', ...this.roof(st, b.d - 60, 130).slice(0, 2), '#ffffff', 24); } else { b.T = 0.3; if (this.say(st, 'none', 4)) this.cry('Nothing left back here', ...this.roof(st, b.d, 120).slice(0, 2), '#ffffff', 22); } } }
    else if (tap && b.carry && !back) this.throw(st); if (b.carry && b.d < 100 && b.h < 40) { st.box = Math.min(24, st.box + b.carry); st.thrown += b.carry; Sfx.play('trBox', b.carry); b.carry = 0; }
    for (const q of st.toss) { q.t += dt; if (q.t >= q.T && !q.done) { q.done = 1; st.box = Math.min(24, st.box + q.n); st.thrown += q.n; Sfx.play('trBox', q.n); st.boxPop = 1; } } st.toss = st.toss.filter(q => !q.done); for (const q of st.fly) q.t += dt; st.fly = st.fly.filter(q => q.t < 0.24); st.boxPop = Math.max(0, (st.boxPop || 0) - dt * 4);
    // hats that blow off
    if (st.flow === 'drive' && (st.hatT -= dt) < 0) { st.hatT = 3.4 + Math.random() * 2.4; if (!st.riders.length) st.hats.push({ d: 110 + Math.random() * 90, h: 20, k: (Math.random() * 4) | 0, t: 0 }); }
    for (const q of st.hats) { q.t += dt; q.d += (70 + q.t * 16) * dt; q.h += (clamp(118 + Math.sin(q.t * 3) * 22, 0, 190) - q.h) * dt * 2.4; if (!q.got && Math.abs(q.d - b.d) < 44 && Math.abs(q.h - b.h - 46) < 56) { q.got = 1; const [x, y] = this.roof(st, q.d, q.h); this.star(st, x, y, 2); this.tick(st, x, y); FX.glint(x, y); if (this.say(st, 'hat', 12)) this.cry('My hat!', x, y - 60, '#ffffff', 26); } } st.hats = st.hats.filter(q => !q.got && q.d < TR.LEN + 260);
  },
  // the same stretch lost three times: the guests lend a hand and pass rails forward along the seats
  lend(st, dt) {
    if (st.tries < 3 || st.flow !== 'drive' || st.cut || st.box > 6 || st.b.carry || st.toss.length || (st.lendT = (st.lendT || 0) - dt) > 0) return; st.lendT = st.tries > 4 ? 0.75 : 1.3; if (this.last(st, true) < 0) return;
    const d = 200, [x, y] = this.roof(st, d, 40); st.toss.push({ n: 2, d, t: 0, T: 0.4, x, y }); Sfx.play('trThrow'); if (this.say(st, 'lend', 9)) this.cry('Pass it along!', ...this.roof(st, 250, 150).slice(0, 2), '#ffffff', 26);
  },
  throw(st) { const b = st.b, [x, y] = this.roof(st, b.d, b.h + 60), T = 0.3 + b.d / 900; st.toss.push({ n: b.carry, d: b.d, t: 0, T, x, y }); b.carry = 0; Sfx.play('trThrow'); },

  // who lands on the roof, and what they do there
  guests(st, dt) {
    const b = st.b, [nx] = this.at(st, st.S); TR.RID.forEach(([x, k, d], i) => { if (!st.rid[i] && nx > x) { st.rid[i] = 1; if (nx < x + 500) { st.riders.push({ k, d, t: 0, T: 1.1, on: 0, fx: (i & 1 ? 1 : -1) * 260 }); if (k === 'ball') Sfx.play('trBoom'); else if (this.say(st, 'r' + k)) this.cry({ rac: 'Bandits!', ali: 'Hitch-hikers!', mon: 'Monkeys!', toy: 'Toy planes!' }[k], ...this.roof(st, d, 260).slice(0, 2), '#ffffff', 34); } } });
    for (const r of st.riders) {
      r.t += dt; if (r.off) { r.off += dt; continue; } const land = 0.85; if (r.t < land) continue; if (!r.on) { r.on = 1; Sfx.play('chLand', 0.5); }
      const [x, y] = this.roof(st, r.d, 30), fly = r.k === 'toy', near = Math.abs(r.d - b.d) < 42 && (fly ? b.h > 14 && b.h < 150 : b.h < 62) && b.stun <= 0; if (near) { r.off = 0.01; r.dir = b.vd < 0 ? 1 : -1; r.ox = x; r.oy = y; st.kicks++; this.star(st, x, y, r.k === 'ball' ? 2 : 1); this.tick(st, x, y); Sfx.play('trKick', { rac: 0.9, ali: 1.5, mon: 1.2, toy: 1.1, ball: 0.6 }[r.k]); FX.hit(x, y, { k: 0.8, col: '#fff0b0' }); hitStop(0.03); continue; }
      if (r.k === 'ball') { if (this.say(st, 'fuse', 0.12)) Sfx.play('trFuse'); if (r.t > 4.2) { r.off = 9; Sfx.play('trBoom'); FX.boom(x, y, 1.1); fxShake(0.35); st.box = Math.max(0, st.box - 3); st.crashes++; this.bits(st, [['plank', 5]], x, y, st.v); if (Math.abs(b.d - r.d) < 150) { b.stun = 0.7; b.carry = 0; } } }
      else if ((r.T -= dt) < 0) { r.T = 1.6; if (st.box > 1) { st.box -= 1; r.steal = 0.5; st.bits.push({ k: 'rail', x, y: y - 40, vx: st.v * 0.3 - 160, vy: -360, r: 0, vr: 9, s: 1, t: 0, i: 0, end: 1.4, fl: 1e6 }); Sfx.play('trThrow'); if (this.say(st, 'steal', 9)) this.cry('Hey, our track!', x, y - 110, '#ffffff', 26); } } r.steal = Math.max(0, (r.steal || 0) - dt);
    }
    st.riders = st.riders.filter(r => !(r.off > 1.5));
  },

  // the robot dinosaur
  dino(st, dt) {
    const R = st.rex, [nx] = this.at(st, st.S), b = st.b; if (!R.on) { if (nx > TR.REX[0] && nx < TR.REX[1] && st.flow === 'drive') { const q = this.at(st, st.S - TR.LEN); Object.assign(R, { on: 1, x: q[0] - 900, y: TR.gy(q[0]) - 260, T: 3.4, dizzy: 0, gap: 330, jaw: 0, truck: q[0] - 1000 }); Sfx.play('trRoar'); this.cry('It’s got loose!', nx - 200, this.at(st, st.S)[1] - 260, '#ffffff', 36); } return; } if (R.on === 2) return;
    // (while the tram goes round a loop it waits beside it)
    const loop = st.v > 0 && [20, TR.LEN / 2, TR.LEN + 60].some(d => Math.abs(this.at(st, st.S - d)[2]) > 0.95 && this.kind(st, st.S - d) !== 1); if (loop) { R.T = Math.max(R.T, 1.3); R.wait = R.wait || [Math.min(R.x + 60, this.at(st, st.S - TR.LEN)[0] - 380), TR.gy(R.x) - 330]; } else R.wait = 0;
    const q = R.wait || this.roof(st, TR.LEN - 6, 10), k = R.dizzy > 0; R.dizzy = Math.max(0, R.dizzy - dt); if (!k) R.T -= dt; const tele = R.T < 0.95 && R.T > 0, bite = R.T <= 0 && R.T > -0.3; R.jaw += ((k ? 0.25 : tele ? 1 : bite ? 0 : 0.3 + 0.2 * Math.sin(st.t * 5)) - R.jaw) * Math.min(1, dt * (bite ? 40 : 9)); const gap = loop ? 0 : k ? 430 : bite ? 96 : tele ? 280 : 330, ty = q[1] + (k ? 160 : -10) + Math.sin(st.t * 3) * 14; R.x += (q[0] - gap - R.x) * Math.min(1, dt * (bite ? 26 : 5)) + (loop ? 0 : st.v * dt * 0.8); R.y += (ty - R.y) * Math.min(1, dt * (bite ? 20 : 5)); R.truck += (R.x - 250 - R.truck) * Math.min(1, dt * 4) + (loop ? 0 : st.v * dt * 0.8);
    if (tele && !R.warn) { R.warn = 1; Sfx.play('trRoar'); } if (R.T <= 0 && !R.bit) { R.bit = 1; Sfx.play('trSnap'); fxShake(0.2); Cam.kick(6, 0); if (b.d > TR.LEN - 150) { if (b.h > 18) { R.dizzy = 4.2; b.vh = 700; b.h = Math.max(b.h, 30); this.star(st, R.x + 100, R.y - 80, 3); this.cry('BONK!', R.x + 130, R.y - 150, '#ffe27a', 44); FX.hit(R.x + 100, R.y - 70, { k: 1.4, col: '#ffe08a' }); Sfx.play('sfBoing'); hitStop(0.07); this.slow(st, 0.4, 0.3); } else { b.stun = 0.8; b.vd = -700; b.d = Math.max(60, b.d - 40); b.h = 1; b.vh = 420; if (b.carry) this.bits(st, [['plank', b.carry]], q[0], q[1] - 60, 0); b.carry = 0; st.crashes++; Sfx.play('trOoh'); this.cry('CHOMP!', q[0], q[1] - 120, '#ffffff', 40); } } }
    if (R.T < -0.35) { R.T = 3.1 + Math.random() * 0.8; R.warn = R.bit = 0; }
    if (nx > TR.REX[1]) this.grab(st);
  },
  // it has the last car in its teeth: once round its head, and away
  grab(st) { const R = st.rex, tail = this.car0(st, 2); R.on = 2; st.flow = 'whirl'; st.end = 0; st.whirl = { x: tail[0] - 100, y: tail[1], a: tail[2], lag: 0, a0: tail[2], x0: tail[0] - 100, y0: tail[1] }; st.b.stun = 0; st.b.carry = 0; st.riders = []; Sfx.play('trSnap'); Sfx.play('trRoar'); this.cry('GOTCHA!', tail[0], tail[1] - 260, '#ffffff', 48); hitStop(0.12); fxShake(0.6); this.slow(st, 0.4, 0.6); },
  whirl(st, dt) {
    const w = st.whirl, e = st.end += dt, R = st.rex, cy = TR.gy(w.x0) - 640, u = TR.smooth(clamp(e / 0.9, 0, 1)); w.y = w.y0 + (cy - w.y0) * u; w.x = w.x0 + u * 40; const q = clamp((e - 0.55) / 2.3, 0, 1), was = w.a; w.a = w.a0 + (-0.15 * Math.sin(clamp(e / 0.55, 0, 1) * 3.14)) - (6.283 + 5.35 + w.a0) * q * q * (1.6 - 0.6 * q); w.lag += (clamp((was - w.a) / Math.max(dt, 1e-3) / 9, 0, 1.1) - w.lag) * Math.min(1, dt * 6); R.x = w.x - 60; R.y = w.y - 20; R.jaw = 0.1; R.truck += (w.x - 200 - R.truck) * dt * 3; st.thrill = 1;
    if (e > 0.7 && this.say(st, 'wh', 0.42)) { Sfx.play('trThrow'); Sfx.play('trWee', 1 + q * 0.3); } st.v = 300;
    if (q >= 1) {   // it lets go: a new path that starts as a long throw
      const f = this.car(st, 0), X = f[0] + 60, Y = f[1], sp = 760, a = -0.62, Q = st.Q = { x: [], y: [], a: [], k: [], v: [] }, n = 400; st.wx = 0; for (let i = 0; i < n; i++) { const t = -(n - i) * TR.DS / sp; Q.x.push(X + Math.cos(a) * sp * t); Q.y.push(Y + Math.sin(a) * sp * t + 450 * t * t); Q.a.push(Math.atan2(Math.sin(a) * sp + 900 * t, Math.cos(a) * sp)); Q.k.push(1); Q.v.push(sp); }
      st.S = n * TR.DS - 8; st.HS = n * TR.DS; st.v = sp; Object.assign(st.hd, { x: X, y: Y, a, cv: 0, m: 'air', vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, held: false }); st.box = Math.max(st.box, 10); while (st.hd.x < TR.WALLS[2] + 330) { const H = st.hd, d = TR.DS / Math.hypot(H.vx, H.vy); H.vy += 900 * d; H.x += H.vx * d; H.y += H.vy * d; H.a = Math.atan2(H.vy, H.vx); Q.x.push(H.x); Q.y.push(H.y); Q.a.push(H.a); Q.k.push(1); Q.v.push(sp); st.HS += TR.DS; } st.hd.vx = 420; st.hd.vy = Math.min(st.hd.vy, 200); st.mix = 1; st.flow = 'drive'; Sfx.play('sfSwing'); Sfx.play('trWee', 1.4); Sfx.play('trRoar'); this.cry('WHEEEEE!', X, Y - 180, '#ffe27a', 60); this.slow(st, 0.5, 0.5);
    }
  },

  /* ---------- what is in the way ---------- */
  // where a thing is now: [x0, x1, y0, y1] of every part of it that can be hit
  boxes(st, o) {
    const g = TR.gy(o.x), G0 = TR.G0; if (o.t === 'gate') return [[o.x - o.w, o.x + o.w, G0 - o.lo, g + 90], [o.x - o.w, o.x + o.w, G0 - 1400, G0 - o.hi]]; if (o.t === 'hang') return [[o.x - o.w, o.x + o.w, G0 - 1400, G0 - o.h0]]; if (o.t === 'stand') return [[o.x - o.w, o.x + o.w, G0 - o.h0, g + 90]]; if (o.t === 'tent') { const y = G0 - this.tentH(st, o); return [[o.x - o.w, o.x + o.w, y, g + 90]]; }
    if (o.t === 'rocket') { const y = G0 - this.rockH(o); return [[o.x - o.w, o.x + o.w, y - 310, y]]; } if (o.t === 'swing') { const [x, y] = this.swingAt(st, o); return [[x - o.w, x + o.w, y - o.h, y + o.h]]; } if (o.c) { const y = G0 - o.h0 + (o.t === 'ufo' ? Math.sin(st.t * 2) * 16 : 0); return [[o.x - o.w, o.x + o.w, y - o.h, y + o.h]]; } return [[o.x - o.w, o.x + o.w, g - o.h, g + 40]];
  },
  swingAt(st, o) { const q = Math.sin(st.t * 1.7 + o.ph) * o.amp / 640; return [o.x + Math.sin(q) * 640, TR.G0 - o.h0 - 640 + Math.cos(q) * 640]; },
  rockH(o) { const t = Math.max(0, o.go - 0.7); return -20 + (o.at - 60) / 4.4 * t * t; },
  tentH(st, o) { return o.h0 * (0.86 + 0.14 * Math.sin(st.t * 1.9 + o.x)); },
  things(st, dt) {
    const [nx, ny, a] = this.at(st, st.S - 20), P = [0, 62, 118].map(h => [nx + Math.sin(a) * h, ny - Math.cos(a) * h]); st.bumpT = Math.max(0, st.bumpT - dt);
    for (const o of st.ob) {
      if (o.x < nx - 900) continue; if (o.x > nx + 1500) break; if (o.hit) { o.hit += dt; continue; } o.bump = Math.max(0, o.bump - dt); if (o.t === 'rocket' && o.x - nx < 900) { if (!o.go) o.go = 0.001; if (o.go < 0.6 && o.go + dt >= 0.6) Sfx.play('trRocket'); o.go += dt; }
      if (o.dom !== undefined) { const f = st.ob.find(q => q.dom === 0); if (o.dom === 0 && nx > o.x - 260 && !st.domT) { st.domT = 0.001; this.cry('Oh no.', o.x + 100, TR.G0 - 480, '#ffffff', 34); } if (st.domT > o.dom * 0.3 + 0.1) { o.hit = 0.001; Sfx.play('trFall'); this.star(st, o.x + 60, TR.G0 - o.h * 0.7, 2); fxShake(0.18); } void f; continue; }
      if (o.t === 'zilla') { if (o.x - nx < 420) { o.hit = 0.001; Sfx.play('trOoh'); this.cry(['My lunch!', 'Not in the script!'][o.k], o.x, TR.G0 - 400, '#ffffff', 30); this.star(st, o.x, TR.G0 - 250, 2); } continue; }
      if (Math.abs(o.x - nx) > 260) continue; let hit = false; for (const [x0, x1, y0, y1] of this.boxes(st, o)) if (P.some(([x, y]) => x > x0 - 14 && x < x1 + 14 && y > y0 && y < y1)) hit = true; if (!hit) continue;
      if (o.f) { o.hit = 0.001; o.cy = clamp(ny - 60, TR.gy(o.x) - (o.h || 100) + 30, TR.gy(o.x) - 40); this.smash(st, o, P[1]); } else if (!o.bumped) { o.bumped = 1; o.bump = 0.8; this.crash(st, P[1]); }
    }
    if (st.domT) st.domT += dt;
    for (const s of st.so) { if (s.got) continue; const dx = s.x - nx; if (dx > 200 || dx < -760) continue; let g = P.some(([x, y]) => Math.hypot(s.x - x, s.y - y) < 74); if (!g) { const b = this.roof(st, st.b.d, st.b.h + 30); g = Math.hypot(s.x - b[0], s.y - b[1]) < 66; } if (g) { s.got = 0.01; st.got++; Sfx.play('sfStar', st.got % 6); FX.glint(s.x, s.y); } }
    for (const q of st.cr) if (!q.got && Math.abs(q.x - nx) < 90 && Math.abs(TR.G0 - q.h - (ny - 60)) < 130) { q.got = 0.01; st.box = Math.min(24, st.box + 5); st.boxPop = 1; Sfx.play('trBox', 5); this.cry('+5 track!', q.x, TR.G0 - q.h - 100, '#ffe27a', 30); this.bits(st, [['plank', 4]], q.x, TR.G0 - q.h, st.v * 0.6); }
    TR.WALLS.forEach((x, i) => { if (nx > x - 10 && !st.holes[i] && nx < x + 400) { st.holes[i] = [ny - 58, a, 0.001]; Sfx.play('chRip'); Sfx.play('sfCrash'); fxShake(0.6); this.slow(st, 0.34, 0.45); Cam.punch(0.08); this.cry(['KA-BLAM!', 'CRASH!', 'SMAAASH!', 'KA-BOOM!', 'SPLOOOSH!'][i], x + 90, ny - 260, '#ffe27a', 54); this.bits(st, [['paper', 20], ['plank', 8]], x, ny - 50, st.v * 0.7, -360, 90); if (i === 4) this.flood(st); } else if (st.holes[i]) st.holes[i][2] += dt; });
  },
  smash(st, o, [x, y]) {
    const t = o.t, vx = st.v * 0.75, S = (l, h = -300, w = 60) => this.bits(st, l, x + 40, y, vx, h, w); this.star(st, x, y - 20, o.f); this.tick(st, x, y); hitStop(0.03); Cam.kick(6, 3); FX.smoke(x + 30, y, 4, 'rgba(214,196,166,0.4)', 15); if (o.f > 1) { fxShake(0.24); Cam.punch(0.03); }
    if (t.startsWith('cact')) { Sfx.play('chCard'); S([['card', 6], ['paper', 4]]); } else if (t === 'saloon') { Sfx.play('chCard'); Sfx.play('chRip'); Sfx.play('trPiano'); S([['plank', 16], ['card', 6], ['bottle', 5]], -420, 110); this.cry('My piano!', o.x + 120, y - 160, '#ffffff', 28); this.slow(st, 0.4, 0.3); } else if (t === 'wtank') { Sfx.play('sfSplash'); S([['plank', 9]]); FILM.splash(x, y, 3.6, '#e4f2ea', true); } else if (t === 'wagon') { Sfx.play('chFruit'); S([['plank', 6], ['pump', 5], ['cloth', 3]]); } else if (t === 'mill') { Sfx.play('chCard'); Sfx.play('chClank'); S([['plank', 10], ['bolt', 4]], -420); } else if (t.startsWith('planet')) { Sfx.play('chRip'); S([['paper', 14], ['card', 5]], -260, 80); FX.ring(o.x, TR.G0 - o.h0, 160, '#ffe9b0'); } else if (t === 'ufo') { Sfx.play('chClank'); S([['bolt', 6], ['cap', 5], ['card', 4]]); this.cry('Bleep?!', x + 60, y - 130, '#c8ffb0', 28); } else if (t === 'lander') { Sfx.play('chCard'); Sfx.play('chClank'); S([['card', 9], ['bolt', 5]], -420); } else if (t === 'face') { Sfx.play('chCard'); Sfx.play('trFall'); S([['brick', 16], ['quill', 5]], -400, 120); this.cry('CRUMBLE!', x + 90, y - 190, '#e8ffc8', 38); this.slow(st, 0.4, 0.3); } else if (t === 'sail') { Sfx.play('sfCloth'); Sfx.play('chRip'); S([['cloth', 9]]); } else if (t === 'isle') { Sfx.play('chCard'); S([['card', 7], ['orange', 5], ['cap', 4]]); } else if (t === 'tank') { Sfx.play('chClank'); S([['bolt', 5], ['cap', 5], ['paper', 6]]); } else { Sfx.play('chCard'); Sfx.play('chChina'); S([['card', 10], ['glass', 8], ['box', 5]], -340, 80); }
  },
  crash(st, [x, y]) { if (st.bumpT > 0) return; st.bumpT = 1; st.crashes++; st.streak = 0; const n = Math.min(3, Math.floor(st.box)); st.box -= n; st.v *= 0.5; st.b.stun = Math.max(st.b.stun, 0.5); st.b.vh = 260; st.b.h = Math.max(st.b.h, 1); Sfx.play('chCrash'); Sfx.play('trOoh'); FX.hit(x + 30, y, { k: 1.4, col: '#ffe08a' }); this.cry(['That one’s real!', 'Bonk!', 'Clang!', 'Ouch!'][st.crashes % 4], x, y - 170, '#ffffff', 30); for (let i = 0; i < n; i++) st.bits.push({ k: 'rail', x, y, vx: (Math.random() - 0.3) * 500, vy: -300 - Math.random() * 260, r: 0, vr: 9, s: 1, t: 0, i: 0, end: 1.4, fl: 1e6 }); this.bits(st, [['bolt', 6]], x, y, 0); Cam.kick(-14, 8); fxShake(0.5); hitStop(0.08); },

  /* ---------- cut! ---------- */
  cutTake(st, word) { if (st.cut || st.flow !== 'drive') return; st.cut = 0.01; G.falls++; st.tries++; Sfx.play('sfCut'); if (word) this.cry(word, this.at(st, st.S)[0], this.at(st, st.S)[1] - 240, '#ffffff', 34); fxShake(0.3); G.slow = 1; st.slowT = 0; },
  rewind(st) {
    const X = TR.CPS[st.cp]; this.lay(st, X); st.cut = 0; st.box = 12; st.streak = 0; st.bits = []; st.riders = []; st.hats = []; st.toss = []; st.fly = []; st.whirl = null; st.mix = 0; st.domT = X < 25700 ? 0 : st.domT; Object.assign(st.b, { d: 60, h: 0, vh: 0, vd: 0, carry: 0, stun: 0 }); st.rex.on = 0; st.flow = 'drive'; TR.RID.forEach(([x], i) => { if (x > X) st.rid[i] = 0; }); for (const o of st.ob) if (o.x > X + 200) Object.assign(o, { hit: 0, bumped: 0, bump: 0, go: 0 }); for (const s of st.so) if (s.x > X + 200 && s.got) { s.got = 0; st.got--; } for (const q of st.cr) if (q.x > X + 100) q.got = 0; TR.WALLS.forEach((x, i) => { if (x > X) st.holes[i] = 0; }); st.cam = null; st.veil = 1; this.seat(st);
  },

  /* ---------- home on the wave ---------- */
  flood(st) { st.flow = 'surf'; st.sj = 0; st.splash = 0; st.wave = 0.01; st.end = 0; st.riders = []; st.hats = []; st.b.carry = 0; Sfx.play('sfSplash'); Sfx.play('trBoom'); const [x, y] = this.at(st, st.S); for (let i = 0; i < 5; i++) FILM.splash(x + i * 40, y + i * 20, 4, '#d8efe6'); },
  surf(st, dt) {
    st.wave += dt; const [nx] = this.at(st, st.S), b = st.b, left = TR.STOP - nx, press = [0, 1].map(i => !!G.players[i].input.act && !st.over), near = nx > TR.STOP - 2300, prof = Math.sqrt(Math.max(0, 2 * 62 * left)) + 4; st.press = press; st.near = near && !st.over; if (st.near && press[0] && press[1]) st.brake = Math.min(1, st.brake + dt * 1.2); else st.brake = Math.max(0, st.brake - dt * 0.8);
    const want = near ? (st.brake > 0.3 ? Math.min(460, prof * (1.1 - st.brake * 0.1)) : left > 420 ? 400 : 60) : 460; st.v += (want - st.v) * Math.min(1, dt * (near ? 3.4 : 2)); if (left < 260 && st.brake <= 0.3) st.v = Math.min(st.v, Math.max(0, left - 120)); if (st.brake > 0.1 && st.v > 20 && this.say(st, 'brk', 0.2)) { Sfx.play('trBrake'); FX.sparks(...this.at(st, st.S - 100).slice(0, 2), 5, '#ffe0a0', Math.PI, 0.6, 380); }
    st.S += st.v * dt; const H = st.hd; if (G.players[0].pendingAct && !near && !st.sj) { st.sj = -640; Sfx.play('trHop'); Sfx.play('trWee', 1.1); FILM.splash(nx, this.at(st, st.S)[1], 2.6); } while (st.HS < st.S + TR.LEAD) { const u = clamp((TR.STOP - H.x) / 900, 0, 1), y0 = TR.G0 - 8 - 170 * TR.smooth(u) - Math.sin(H.x / 190) * 26 * u; H.x += TR.DS; if (st.sj) { const d = TR.DS / Math.max(200, st.v); st.sj += 1150 * d; H.y += st.sj * d; if (st.sj > 0 && H.y >= y0) { H.y = y0; st.sj = 0; st.splash = nx + TR.LEAD; } } else H.y += clamp(y0 - H.y, -5, 5); const Q = st.Q, n = Q.x.length; H.a = Math.atan2(H.y - Q.y[n - 1], TR.DS); Q.x.push(H.x); Q.y.push(H.y); Q.a.push(H.a); Q.k.push(1); Q.v.push(st.v); st.HS += TR.DS; } st.thrill += ((left > 700 ? 1 : 0) - st.thrill) * dt * 4; b.d += (60 - b.d) * Math.min(1, dt * 2.4) * (near ? 1 : 0);
    if (st.splash && nx > st.splash) { st.splash = 0; Sfx.play('sfSplash'); Cam.kick(0, 10); for (let i = 0; i < 3; i++) FILM.splash(nx - i * 60, TR.G0 - 180, 3); }
    if (left < 14 && !st.over) { st.over = 0.01; st.v = 0; Sfx.play('trBell'); } if (st.over) { st.over += dt; st.v = 0; const Q = st.Q, n = Q.y.length; for (let i = Math.max(0, n - 90); i < n; i++) Q.y[i] += (TR.G0 - 8 - Q.y[i]) * Math.min(1, dt * 3.4); if (st.over < 1.1 && Math.random() < 0.3) FX.splash(TR.STOP - Math.random() * 560, TR.G0 - 10, 1, '#d8fff8'); if (st.over > 0.9 && this.say(st, 'ting')) { Sfx.play('trPing'); this.cry('ting!', TR.STOP + 96, TR.G0 - 150, '#ffffff', 26); } if (st.over > 1.8 && this.say(st, 'agn')) { Sfx.play('sfWrap'); Sfx.play('vikingCheer'); this.cry('AGAIN!', TR.STOP - 260, TR.G0 - 330, '#ffe27a', 64); confetti(TR.STOP - 420, TR.G0 - 320, 70); confetti(TR.STOP + 120, TR.G0 - 320, 70); st.thrill = 1; } if (st.over > 1.8) st.thrill = 1; if (st.over > 4.6) { G.players.forEach(p => { p.pendingAct = p.pendingJump = false; }); levelClear(); } }
  },

  /* ---------- one tick ---------- */
  step(dt) {
    const st = G.mst; st.t += dt; if (st.slowT > 0 && (st.slowT -= dt) <= 0) G.slow = 1; if (st.veil > 0 && !st.cut) st.veil = Math.max(0, st.veil - dt * 2.6); if (st.mix > 0) { st.mix = Math.max(0, st.mix - dt * 2.4); st.wx += st.v * dt * 0.8; if (!st.mix) st.whirl = null; }
    for (const q of st.bits) { q.t += dt; q.vy += (q.g === undefined ? 1250 : q.g) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; } st.bits = st.bits.filter(q => q.t < q.end);
    if (st.cut) { st.cut += dt; st.veilCol = '#120e18'; if (st.cut > 0.5) st.veil = Math.min(1, st.veil + dt * 5); if (st.cut > 0.95) this.rewind(st); this.film(st, dt); this.seat(st); return; }
    if ((st.lose = (st.lose || 0) - dt) <= 0) { st.lose = 0.25; this.loose(st); }
    if (st.flow === 'start') { st.end += dt; if (st.end > 1.1 && this.say(st, 'ping')) { Sfx.play('trPing'); const [x, y] = this.roof(st, 60, 70); this.cry('PING!', x, y - 60, '#ffffff', 34); st.bits.push({ k: 'lever', x, y, vx: 90, vy: -520, r: 0, vr: 8, s: 1, t: 0, i: 0, end: 1.6, fl: 1e6 }); } if (st.end > 1.7) { st.v += (300 - st.v) * dt * 1.1; st.S += st.v * dt; if (st.S > st.HS - TR.LEAD) { st.flow = 'drive'; st.end = 0; this.cry('No more rails?!', this.at(st, st.S)[0] + 60, TR.G0 - 330, '#ffffff', 34); } } this.roofer(st, dt); }
    else if (st.flow === 'whirl') { this.whirl(st, dt); this.roofer(st, dt); } else if (st.flow === 'surf') { this.surf(st, dt); if (G.mode !== 'play') return; this.roofer(st, dt); this.things(st, dt); }
    else { this.ride(st, dt); if (!st.cut) { this.roofer(st, dt); this.lend(st, dt); this.guests(st, dt); this.dino(st, dt); if (st.flow === 'drive') this.things(st, dt); const nx = this.at(st, st.S)[0]; TR.CPS.forEach((x, i) => { if (i > st.cp && nx > x) { st.cp = i; st.tries = 0; } }); if (st.v > 100 && (st.eng -= dt) < 0) { st.eng = 0.3; Sfx.play('chEngine', 0.7 + st.v / 1500); } } }
    setActWords(st.flow === 'surf' ? [st.near ? 'brake' : 'hop', 'brake'] : ['fly', st.b.d > TR.LEN - 92 ? 'haul' : 'throw']); this.places(st); this.film(st, dt); this.seat(st); for (const p of G.players) p.pendingAct = p.pendingJump = false;
  },
  places(st) { const L = TR.SETS[TR.set(this.at(st, st.S)[0] + 60)].k; if (st.look !== L) { st.look = L; Lumen.look(Object.assign({ soft: 0, deep: 0, bevel: 0.3, shadow: 0.36, haze: 0 }, FILM.LIGHT[L] || {})); } },
  film(st, dt) {
    const f = Cam.cfg, [nx, ny] = this.at(st, st.S); const [, ty] = this.at(st, st.S - TR.LEN), my = st.flow === 'drive' ? clamp(ny * 0.62 + ty * 0.38, ny - 150, ny + 150) : ny; let z = 0.7, x = nx - 40, y = my - 96; if (st.flow === 'whirl') { z = 0.58; x = st.whirl.x + 130; y = st.whirl.y + 10; } else if (st.mix > 0) z = 0.6; else if (st.flow === 'surf') { z = st.over ? 0.86 : 0.7; x = st.over ? TR.STOP - 90 : nx; y = st.over ? TR.G0 - 190 : ny - 90; } else if (st.flow === 'start') { x = nx + 60; z = 0.78; }
    const C = st.cam || (st.cam = { x, y, z, p: nx }), q = st.flow === 'whirl' || st.over ? 2.4 : 3.2, lead = st.flow === 'drive' || st.flow === 'surf' ? 210 : 40; C.x += (x + lead - C.x) * Math.min(1, dt * q); if (st.flow === 'drive' && C.x < nx + 40) C.x += (nx + 40 - C.x) * Math.min(1, dt * 7); C.y += (y - C.y) * Math.min(1, dt * 3.4); C.z += (z - C.z) * Math.min(1, dt * 1.8); const low = Math.max(TR.gy(C.x) + 230, st.flow === 'drive' && ny < ty ? ty + 170 : 0) - H / C.z / 2; /* (never above a tram that slowly climbs out of the canyon) */ C.yy = Math.min(C.y, low); f.zoom = f.min = C.z; f.leash = false; Cam.cx = C.x; Cam.cy = C.yy; Cam._z = C.z; Cam.lx = 0; Cam.place(); FILM.ride(FILM.tags(this.tips(st)));
  },

  // what each of them should do now: the prompts and the computer read it
  plan(st, id) {
    const out = { z: 0, x: 0, act: false, jump: false, k: '' }; if (st.flow === 'surf') { if (!id && !st.near) { const x = st.hd.x; out.act = !st.sj && TR.SURF.some(q => x > q - 300 && x < q - 180); out.k = 'hop'; } else { out.act = !!st.near; out.k = 'brake'; } return out; } if (st.flow !== 'drive') return out; const H = st.hd;
    if (id === 0) {
      const X = H.x, i = TR.LN.findIndex(q => q[0] > X), [ax, , k] = TR.LN[i - 1], [bx] = TR.LN[i]; if (k === 'L' && X < ax + 420 && st.ln !== ax && (st.box > 5 || H.turn)) { if (!H.turn) st.ln0 = st.loops; if (Math.abs(H.a) > 5.9 || st.loops > st.ln0) { st.ln = ax; H.turn = 0; return out; } /* (once round is enough, also for somebody who lets go late) */ H.turn = 1; out.z = -1; out.k = 'loop'; return out; } if (H.a < -1.75) { out.z = -1; return out; }
      if (k === 'F' && st.lf !== ax) { const ty = TR.G0 - TR.line(X); if (H.m === 'air' && (H.vy > 60 && H.y > ty - 30 || X > bx - 60)) st.lf = ax; else { out.act = true; out.k = 'fly'; return out; } }
      const d = 150, ty = TR.G0 - TR.line(X + d), w = clamp(Math.atan2(ty - H.y, d), -1.2, 1.1), e = w - H.a; out.z = e > 0.09 ? 1 : e < -0.09 ? -1 : 0; out.k = 'line'; return out;
    }
    const b = st.b, R = st.rex, tot = st.box + b.carry + st.toss.reduce((a, q) => a + q.n, 0), snap = R.on === 1 && !R.dizzy && R.T < 0.95, to = d => { const e = b.d - d; out.x = e > 12 ? 1 : e < -12 ? -1 : 0; };
    if (snap && b.d > TR.LEN - 160) { if (R.T < 0.2) out.jump = true; return out; }
    if (b.carry >= 6 || b.carry && (st.box < 2 || this.last(st) < 0)) { if (b.d < TR.LEN - 100) { out.act = true; out.k = 'throw'; } else to(TR.LEN - 130); return out; }
    const r = st.riders.filter(q => !q.off && q.t > 0.5).sort((p, q) => Math.abs(p.d - b.d) - Math.abs(q.d - b.d))[0]; if (r && (tot > 2.5 || r.d > 300)) { to(r.d); out.k = 'bump'; if (r.k === 'toy' && Math.abs(r.d - b.d) < 70) out.jump = true; return out; }
    if (tot < 18 && this.last(st) > 0) { if (b.d > TR.LEN - 60) { out.act = true; out.k = 'haul'; } else to(TR.LEN - 40); return out; } if (b.carry) { if (b.d < TR.LEN - 100) out.act = true; else to(TR.LEN - 130); return out; }
    const h = st.hats[0]; if (h) { to(h.d + 20); if (Math.abs(h.d + 10 - b.d) < 40) out.jump = true; } return out;
  },
};

/* ---------- the pictures (tram-art.js, tram-places.js, tram-scenes.js) ---------- */
Object.assign(MODES.tramrun, {
  // what stands about: [picture, x, size, how far back (0 at the track, 1 the far edge of the floor), 1 = the other way round]
  DECOR: [
    ['station', 330, 1, 0.62], ['peep0', -60, 1.5, 0.2], ['peep3', 10, 1.5, 0.3], ['peep5', 640, 1.5, 0.2], ['peep6', 700, 1.5, 0.3], ['op', 1330, 1.7, 0.2, 1], ['boss', 1440, 1.6, 0.3, 1], ['cact2', 1090, 0.7, 1], ['b1', 1980, 0.9, 1], ['cact2', 1540, 0.62, 0.9], ['b0', 2840, 1, 1], ['wagon', 2760, 0.8, 0.7], ['b1', 3600, 0.9, 1], ['cact0', 3270, 0.72, 0.8], ['op', 3560, 1.6, 0.3], ['lamp', 3640, 1.7, 0.4], ['cact1', 4060, 0.7, 0.9], ['cact2', 5360, 0.7, 0.9], ['b1', 5700, 1.05, 1], ['mill', 5790, 0.62, 0.9], ['peep1', 6130, 1.5, 0.2], ['peep4', 6190, 1.5, 0.2], ['b0', 6440, 0.86, 1], ['cact1', 6980, 0.9, 0.7], ['sparky', 6900, 1.6, 0.2],
    ['dome0', 7580, 1, 0.8], ['moonie', 7800, 1.5, 0.3], ['moonie', 7880, 1.5, 0.4, 1], ['dome1', 8300, 1, 0.85], ['moonie', 8920, 1.5, 0.2], ['dome0', 9420, 0.8, 0.95], ['camera', 9650, 1.6, 0.3], ['op', 9730, 1.6, 0.2, 1], ['dome1', 10140, 0.8, 0.95], ['dome0', 11020, 1.1, 0.8], ['moonie', 11420, 1.5, 0.3], ['dome1', 12140, 1, 0.8], ['moonie', 12500, 1.5, 0.2, 1], ['lamp', 12620, 1.7, 0.3], ['dome0', 13160, 1, 0.9], ['boss', 13400, 1.6, 0.3, 1], ['slate', 13490, 1.6, 0.2],
    ['jtree0', 14080, 1, 0.95], ['jtree1', 14460, 1.15, 0.8], ['fern0', 14240, 1.2, 0.45], ['arch', 14720, 1, 0.86], ['jtree0', 15300, 1.05, 0.9, 1], ['op', 15440, 1.6, 0.3], ['fern1', 15580, 1.2, 0.4], ['jtree1', 15960, 1.15, 0.8], ['fern2', 16130, 1.1, 0.5], ['arch', 16600, 1, 0.9], ['fern0', 16800, 1.2, 0.4], ['jtree0', 17120, 1.15, 0.85], ['jtree1', 17520, 1, 0.95, 1], ['peep2', 17640, 1.5, 0.2], ['peep7', 17710, 1.5, 0.2], ['jtree0', 18080, 1.15, 0.8], ['fern1', 18560, 1.3, 0.4], ['arch', 19020, 1.05, 0.88], ['jtree1', 19620, 1.1, 0.8], ['fern2', 19820, 1.2, 0.4], ['boss', 20010, 1.6, 0.3, 1], ['jtree0', 20240, 1.15, 0.9],
    ['sky2', 20880, 0.62, 0.92], ['sky4', 21030, 0.7, 0.84], ['sky0', 21450, 0.62, 0.92], ['sky5', 21820, 0.7, 0.84], ['sky1', 22190, 0.6, 0.92], ['sky2', 22470, 0.7, 0.84], ['op', 22560, 1.7, 0.1], ['sky3', 22900, 0.6, 0.92], ['sky0', 23240, 0.7, 0.84], ['sky5', 23540, 0.66, 0.92], ['boss', 23650, 1.6, 0.1, 1], ['sky4', 23980, 0.6, 0.92], ['sky1', 24370, 0.66, 0.84], ['sky2', 24680, 0.7, 0.92], ['sky5', 25180, 0.7, 0.84], ['sky3', 25600, 0.55, 0.92],
    ['isle', 27680, 0.56, 1], ['pirate', 29140, 0.62, 0.9], ['pirate', 30080, 0.7, 0.8, 1], ['isle', 30600, 0.66, 1], ['pirate', 31480, 0.62, 0.9], ['isle', 33280, 0.6, 1],
    ['lampp', 34000, 1.4, 0.5], ['palm', 34280, 1.2, 0.7], ['bus', 34700, 1.2, 0.6], ['lampp', 35100, 1.4, 0.5], ['palm', 35420, 1.3, 0.7], ['taxi', 35760, 1.3, 0.5], ['lampp', 36200, 1.4, 0.5], ['palm', 36420, 1.2, 0.7], ['limo', 36800, 1.2, 0.5], ['lampp', 37300, 1.4, 0.5], ['palm', 37480, 1.2, 0.7], ['station', 38420, 1, 0.62], ['palm', 38940, 1.3, 0.6],
  ],
  // the ships in the lagoon: [picture, x, how high its deck is, where its masts stand (its sails are fakes in TR.O)]
  SHIPS: [['hull0', 28440, 104, [28230, 28440, 28650]], ['hull1', 32290, 54, [32180, 32390]]],
  // who and what stands between us and the floor
  FRONT: { west: ['cact1', 'op', 'cact0', 'lamp', 'camera'], moon: ['camera', 'op', 'lamp', 'sparky'], jung: ['fern0', 'op', 'fern1', 'fern2', 'camera'], mini: ['op', 'lamp', 'camera', 'sparky'], lagoon: [], day: ['fan2', 'fan5', 'camera', 'fan7'] },

  /* ----- ready before it is needed ----- */
  softOf(q, u) { FILM.puffOf(q, u); },
  pictures() {
    FILM.puffs();
    const st = G.mst, S = k => FILM.sprite(k), n = (k, m) => { for (let i = 0; i < m; i++) S(k + i); }; for (const k of G.level.def.scenes) Backdrop.get(k);
    for (let i = 0; i < 6; i++) this.floorPiece(TR.SETS[0], i); for (const i of [1, 2, 3, 5]) for (let k = 0; k < 3; k++) this.floorPiece(TR.SETS[i], Math.floor(TR.SETS[i].a / 360) + k); for (let i = 0; i < 3; i++) FILM.sea(i);
    n('tcB', 3); n('tcF', 3); for (let i = 0; i < 8; i++) for (const m of 'ab') { S('fan' + i + m); S('peep' + i + m); } for (const k of ['tboot', 'sleep', 'rail1', 'rbox', 'rcrate', 'lever', 'star', 'buffer', 'gorge', 'ball', 'wring', 'breaker', 'sboard', 'tea', 'pballoon', 'millw', 'gpan', 'stband', 'redlamp0', 'redlamp1', 'lmast', 'lbank', 'crball', 'crmast', 'crjib', 'crfoot', 'scaf', 'scafT', 'rpad', 'rexT', 'rexJ', 'rexlorry', 'rexjoint', 'tband', 'smast', 'syard', 'zilla0', 'zilla1']) S(k);
    n('leg', 6); n('legf', 6); n('hat', 4); n('tw', 5); n('tws', 5); S('sill'); n('jet', 8); n('hfoam', 2); for (const k of ['rac', 'ali', 'mon', 'toy']) n(k, 2); for (const [k] of this.SHIPS) S(k); for (const [k, , , , f] of this.DECOR) if (!k.startsWith('peep')) S(FILM.face(k, f)); for (const k in this.FRONT) for (const q of this.FRONT[k]) if (!q.startsWith('fan')) { S(q); S(FILM.face(q, true)); } for (const [k] of this.SWEPT) S(k); for (const o of st.ob) if (FILM.P[this.key(o)]) S(this.key(o)); for (const k of FILM.bitKeys) S(k); SeaPen.armPic();
    // what flies through the skies, the edge of the great wave, and the clapperboard
    for (let i = 0; i < 16; i++) { for (const col of ['#b9412f', '#3c6690', '#c98a35']) JK.parrot(0, 0, i * 0.035, col, '#dba93c', 0.8); SeaPen.flock(i * 0.12, 6, 130, 24); } for (let i = 0; i < 6; i++) QWater.foam(0, 0, 14, i, this.HEM, 0); S('fclap'); S('fclapA');
  },
  HEM: { deep: '#5f97a0', mid: '#a9cfca', lite: '#dcebe0', foam: '#f7f6ea', line: '#2b5560' },   // (the colours of that edge)
  opening(st) { st.cam = null; this.film(st, 0); this.places(st); },
  // where the name tags go (js/render.js): over their heads, or under the tram if the card is in the way
  tagSpot(id) { const st = G.mst, [x, y] = this.at(st, st.S), b = this.roof(st, st.b.d, st.b.h); return id ? { x: b[0] - PW / 2, y: b[1] - 66, h: y - b[1] + 74 } : { x: x + 20 - PW / 2, y: y - 76, h: 84 }; },
  key(o) { return o.bal ? 'pballoon' : o.t === 'face' ? 'stoneface' : o.t === 'zilla' ? 'zilla0' : o.t; },

  backdrop() {
    const V = Cam.view(), was = Cam.y, over = Math.max(0, TR.G0 + 200 - (Cam.y + H / Cam.z)); TR.SETS.forEach(s => { const a = Math.max(V.x - 20, s.a), b = Math.min(V.x + V.w + 20, s.b); if (a >= b) return; ctx.save(); ctx.beginPath(); ctx.rect((a - V.x) * Cam.z, -20, (b - a) * Cam.z, H + 40); ctx.clip(); Cam.y = Cam.mapH() - H / Cam.z - Math.min(420, over * 0.34 + 30); Backdrop.draw(s.scene); ctx.restore(); Cam.y = was; }); return true;
  },
  draw() {
    const st = G.mst, t = G.clock, V = Cam.view(), sea = V.x + V.w > TR.SETS[4].a && V.x < TR.SETS[4].b; ctx.lineCap = ctx.lineJoin = 'round'; this.land(st, V); if (sea) this.sea(t, V, 0); this.decor(st, t, V); if (sea) { this.ships(t, V); this.sea(t, V, 1); for (const [k, x] of this.SHIPS) if (x > V.x - 800 && x < V.x + V.w + 800) FILM.put('hfoam' + k.slice(-1), x, TR.G0 - 14 + Math.sin(t * 0.8 + x) * 3); this.sea(t, V, 2); } Lumen.mark(); this.walls(st, t, V);
    for (const o of st.ob) if (o.x > V.x - 900 && o.x < V.x + V.w + 700) this.thing(st, o, t, V); this.dinoPic(st, t, 0); this.legs(st, V); this.tracks(st, V); this.stars(st, t, V); this.tram(st, t); this.dinoPic(st, t, 1);
    if (st.flow === 'surf') { if (V.x + V.w > TR.STOP) this.tea(st, t); this.waves(st, t, V); } this.front(st, t, V); for (const q of st.bits) this.bit(q);
  },
  bit(q) { if (q.k === 'rail') { FILM.put('rail1', q.x, q.y, { rot: q.r, s: 0.7, a: clamp((q.end - q.t) / 0.3, 0, 1) }); return; } if (q.k === 'lever') return FILM.put('lever', q.x, q.y, { rot: q.r, s: 1.2 }); MODES.takeone.bit(q); },

  /* ----- the ground ----- */
  // the painted floor of one film, seen a little from above: f = its far edge
  floor(s) {
    const M = this._floor || (this._floor = {}); if (M[s.k]) return M[s.k]; const west = s.k === 'west', gy = x => (west && x > 4250 && x < 5250 ? TR.G0 : TR.gy(x)), far = x => gy(x) * 0.7 + TR.G0 * 0.3 - 62, HI = TR.G0 + 440, low = { west: '#8c4d36', moon: '#4a3830', jung: '#2c3a24', mini: '#5c4436', day: '#6c5442' }[s.k];
    const q = M[s.k] = Slope.make({ f: far, x0: -2400, x1: s.b > 41000 ? 41000 : (Math.floor(s.b / 360) + 1) * 360, depth: x => (west && x > 3500 && x < 5900 ? 1160 : 500), id: 'tr' + s.k }); q.far = far; q.low = low;
    q.paint = (c, a, b, lo, hi) => { if (hi > HI) { c.fillStyle = low; c.fillRect(a, HI - 4, b - a, hi - HI + 8); for (let i = Math.floor(a / 120) - 1; i * 120 < b + 120; i++) Quill.dabs(c, [i * 120, HI, 120, hi - HI], [low, qMix(low, '#fff0cc', 0.2), qMix(low, '#241826', 0.3)], 20, { size: [50, 160], ang: 0, turn: 0.06, a: 0.3, seed: i * 3 + 7 }); } FILM.ground[s.k](c, a, b, HI, far, gy); };
    return q;
  },
  floorPiece(s, i) { return Slope.piece(this.floor(s), i, Math.min(Pictures.finest, Math.max(1, canvas.width / W * Math.max(1, Cam.art()))), true); },
  land(st, V) {
    const c = Quill.raw(ctx), L = V.x - 6, R = V.x + V.w + 6, B = V.y + V.h + 20; for (const s of TR.SETS) {
      const a = Math.max(L, s.a), b = Math.min(R, s.b); if (a >= b || s.k === 'lagoon') continue; const q = this.floor(s), cut = a > L || b < R; if (cut) { c.save(); c.beginPath(); c.rect(a, V.y - 20, b - a, V.h + 60); c.clip(); }
      c.fillStyle = q.low; c.beginPath(); c.moveTo(a, B); for (let x = a; x < b + 24; x += 24) c.lineTo(x, q.far(x) + 14); c.lineTo(b, B); c.closePath(); c.fill(); { const l = a > L ? a + 20 : V.x, r = b < R ? b - 21 : V.x + V.w; q.draw({ x: l, y: V.y, w: Math.max(0, r - l), h: V.h }); } if (cut) c.restore();   // (only the pieces of this set)
    }
    if (!Quill.scouting && st.cam) { const i = Math.floor(R / 360); for (let k = 1; k < 8; k++) { const s = TR.SETS[TR.set((i + k) * 360 + 180)]; if (s.k !== 'lagoon' && i + k < 112) this.floorPiece(s, i + k); } }
    if (R > 3900 && L < 5600) { FILM.put('gorge', 4750, TR.G0 - 62); const t = G.clock, Q = []; for (let i = 0; i < 12; i++) { const u = (t * (0.06 + (i % 4) * 0.012) + i * 0.29) % 1, x = 4490 + u * 480, y = TR.G0 + 530 + (i * 47) % 150; Q.push([x, y, x + 16 + i % 3 * 8, y - 2, x + 34 + i % 3 * 16, y]); } Quill.lines(c, Q, 2.4, 'rgba(244,250,236,0.7)', { smooth: true, wob: 0 }); }
  },
  // the lagoon: three strips of painted water, one before the other
  sea(t, V, k) {
    const s = TR.SETS[4], a = Math.max(V.x - 4, s.a), b = Math.min(V.x + V.w + 4, s.b), c = Quill.raw(ctx), y = TR.G0 + [-70, -26, 44][k] + Math.sin(t * 0.9 + k * 2) * 3, off = t * [10, 18, 30][k]; c.save(); c.beginPath(); c.rect(a, V.y - 20, b - a, V.h + 60); c.clip(); for (let i = Math.floor((a + off) / 960); i * 960 - off < b; i++) blitSprite(FILM.sea(k), i * 960 - off, y); c.restore();
  },
  ships(t, V) {
    for (const [k, x, d, M] of this.SHIPS) { if (x < V.x - 800 || x > V.x + V.w + 800) continue; const y = TR.G0 - 6 + Math.sin(t * 0.8 + x) * 3; for (const m of M) FILM.put('smast', m, y - d); FILM.put(k, x, y); }
  },
  // who works or stands there and what is built there, the far ones first
  decor(st, t, V) {
    const L = V.x - 460, R = V.x + V.w + 460, D = this._dec || (this._dec = [...this.DECOR].sort((a, b) => b[3] - a[3])); for (const [k, x, s, z, f] of D) {
      if (x < L || x > R) continue; const set = TR.set(x); let y = (TR.gy(x) - 4) * (1 - z * 0.3) + TR.G0 * z * 0.3 - z * 56 + 4, n = k, rot = 0; if (set === 4) { y = TR.G0 - 58 + Math.sin(t * 1.1 + x) * (k === 'pirate' ? 4 : 0); rot = k === 'pirate' ? Math.sin(t * 0.9 + x) * 0.02 : 0; }
      if (k.startsWith('peep')) { n = k + (Math.sin(t * 9 + x) > 0 ? 'a' : 'b'); y -= Math.abs(Math.sin(t * 7 + x)) * 9; } if (k === 'moonie') y -= Math.abs(Math.sin(t * 1.4 + x)) * 46; FILM.put(n, x, y, { s, flip: !!f, rot }); if (k === 'isle') FILM.put('wring', x, y + 6, { s: 1.7 * s }); if (k === 'mill') FILM.put('millw', x, y - 330 * s, { s, rot: t * 1.6 }); if (k === 'lamp' || k === 'lampp') Lumen.lamp(x, y - 150 * s, 130, '#fff0c0', 0.6); if (k.startsWith('dome')) Lumen.lamp(x, y - 60 * s, 200, '#ffd890', 0.4);
    }
    if (L < 1500) { const u = clamp((this.at(st, st.S)[0] - 1180) / 260, 0, 1); FILM.put('buffer', 1246 + u * 60, TR.gy(1240) - 4 + u * 6, { s: 1.4, rot: u * 1.45 }); }
  },
  front(st, t, V) {
    const c = Quill.raw(ctx), L = V.x - 300, R = V.x + V.w + 300, y0 = V.y + V.h; if (st.flow !== 'surf') for (let i = Math.floor(L / 700); i * 700 < R; i++) {
      const x = i * 700 + hash(i, 4) % 260, s = TR.SETS[TR.set(x)], F = this.FRONT[s.k]; if (!F.length || Math.abs(x - s.b) < 200 || Math.abs(x - s.a) < 200 || x > 4100 && x < 5400 && s.k === 'west') continue; const k = F[((i % F.length) + F.length) % F.length], y = Math.max(TR.gy(x) + 262, y0 + 60), X = x - (V.x + V.w / 2 - x) * 0.35; if (y - y0 > 230) continue;
      if (k.startsWith('fan')) for (let q = 0; q < 3; q++) FILM.put('fan' + (+k[3] + q) % 8 + (Math.sin(t * 9 + q * 2) > 0 ? 'a' : 'b'), X + q * 74, y + 10 - Math.abs(Math.sin(t * 7 + q)) * 14, { s: 1.9 }); else FILM.put(k, X, y + 20, { s: { cact0: 1.05, cact1: 1.15, fern0: 1.5, fern1: 1.5, fern2: 1.6, lamp: 1.5 }[k] || 1.8, flip: !!(i & 1) });
    }
    const S = TR.SETS[4], a = Math.max(V.x - 4, S.a), b = Math.min(V.x + V.w + 4, S.b); if (a >= b || st.flow === 'surf') return; const off = V.x * 0.3 + t * 60, y = Math.max(y0 - 34, TR.G0 + 190) + Math.sin(t * 1.3) * 7; c.save(); c.beginPath(); c.rect(a, y0 - 160, b - a, 220); c.clip(); for (let i = Math.floor((a + off) / 960); i * 960 - off < b; i++) blitSprite(FILM.sea(1), i * 960 - off, y); c.restore();
  },

  /* ----- a wall of plywood between two films, and the hole they leave in it ----- */
  walls(st, t, V) {
    const c = Quill.raw(ctx); TR.WALLS.forEach((x, i) => {
      if (x < V.x - 260 || x > V.x + V.w + 260) return; const g = TR.gy(x) + (i === 3 ? 30 : 8), top = V.y - 40, h = st.holes[i], cut = h && h[0], col = (y0, y1) => { for (let k = Math.ceil((g - y0) / 240); k > 0; k--) if (g - k * 240 < y1) FILM.put('tw' + i, x, g - k * 240); };
      for (let y = g - 6; y < V.y + V.h + 20; y += 160) FILM.put('sill', x, y); // (their floors meet at a sill)
      if (!cut) { col(top, g); FILM.put('tws' + i, x, g - 640); return; }
      // (the torn ends: splinters of the boards, and a flap of the paper that covered them)
      const J = (y, s) => { const z = []; for (let k = 0; k <= 9; k++) z.push([x - 50 + k * 12, y + s * (((k * 7) % 5) * 9 + (k & 1 ? 12 : 0))]); return z; };
      for (const [y, s] of [[cut - 172, 1], [cut + 158, -1]]) { const z = J(y, s); c.save(); c.beginPath(); for (const q of z) c.lineTo(...q); c.lineTo(x + 64, s > 0 ? top : g + 6); c.lineTo(x - 54, s > 0 ? top : g + 6); c.closePath(); c.clip(); if (s > 0) col(top, y + 60); else col(y - 60, g); c.restore(); const E = z.slice(1, 9).map(q => [clamp(q[0], x - 36, x + 30), q[1]]).flat(); Quill.line(c, E, 7, '#f0dcb4', { a: 0.2, b: 0.2, seed: i, wob: 0 }); Quill.line(c, E, 1.6, '#3a2520', { a: 0, b: 0, seed: i, wob: 0 }); }
      if (cut - 240 > g - 600) FILM.put('tws' + i, x, g - 640); for (let k = 0; k < 3; k++) { const y = cut - 150 + k * 128, q = Math.sin(t * 9 + k * 2) * 8 / (1 + h[2]), P = Quill.path(p => { p.moveTo(x - 24, y - 14); p.lineTo(x + 20 + k * 6, y - 6 + q); p.lineTo(x + 46 + k * 9, y + 16 + q * 1.6); p.lineTo(x + 6, y + 13 + q); p.closePath(); }); Quill.fill(c, P, '#f0e4c8'); Quill.ink(c, P, 1.5, '#4a3630', { seed: k }); }
    });
  },

  /* ----- the track ----- */
  // the trestles grow down to the ground as soon as the rails lie there
  legs(st, V) {
    const Q = st.Q, c = Quill.raw(ctx), n = Q.x.length, L = V.x - 90, R = V.x + V.w + 90; for (let i = Math.ceil(Math.max(0, st.S / TR.DS - 260) / 18) * 18; i < n; i += 18) {
      if (Q.k[i] || Q.x[i] < L || Q.x[i] > R || Math.abs(Q.a[i]) > 1.05) continue; const x = Q.x[i], y = Q.y[i] + 6, set = TR.set(x), g = set === 4 ? TR.G0 + 66 + hash(i, 3) % 24 : TR.gy(x), full = g - y; if (full < 20) continue; const u = clamp((n - i) / 15, 0.12, 1), l = full * (1 - (1 - u) ** 2), k = Math.max(1, full / 850);
      c.save(); c.beginPath(); c.rect(x - 90 * k, y - 14, 180 * k, l + 14); c.clip(); FILM.put('leg' + set, x, y, { sy: k }); c.restore(); if (u < 1) continue; if (set === 4) FILM.put('wring', x, g - 2, { s: 0.5 + full * 0.0015 }); else for (const s of [-1, 1]) FILM.put('legf' + set, x + s * (9 + full / k * 0.07), g + 2, { flip: s < 0 });
    }
  },
  tracks(st, V) {
    const Q = st.Q, c = Quill.raw(ctx), n = Q.x.length, L = V.x - 40, R = V.x + V.w + 40, i0 = Math.max(2, Math.floor(st.S / TR.DS) - 420), on = i => !Q.k[i] && Q.x[i] > L && Q.x[i] < R; c.lineJoin = 'round';
    const rail = (w, col, o) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); let up = true; for (let i = i0; i < n; i++) { if (!on(i)) { up = true; continue; } const X = Q.x[i] - Math.sin(Q.a[i]) * o, Y = Q.y[i] + Math.cos(Q.a[i]) * o; c[up ? 'moveTo' : 'lineTo'](X, Y); up = false; } c.stroke(); };
    c.lineCap = 'butt'; rail(4.6, '#2a1c1a', -1.6); rail(2.4, '#7d7672', -1.8); for (let i = Math.ceil(i0 / 3) * 3; i < n; i += 3) if (on(i)) FILM.put('sleep', Q.x[i], Q.y[i], { rot: Q.a[i] }); rail(7.6, '#2a1c1a', 2.4); rail(2.2, '#6d6663', 4); rail(3.2, '#b0a89e', 1.2); rail(1.1, '#f6eeda', 0.2); c.lineCap = 'round';
  },
  stars(st, t, V) {
    for (const s of st.so) { if (s.x < V.x - 60) continue; if (s.x > V.x + V.w + 60 && s.t !== 'L') break; if (s.got) continue; FILM.put('star', s.x, s.y + Math.sin(t * 3 + s.x * 0.01) * 5, { s: 0.86, rot: Math.sin(t * 1.9 + s.x) * 0.16 }); Lumen.lamp(s.x, s.y, 46, '#ffe08a', 0.35); }
    for (const q of st.cr) if (!q.got && q.x > V.x - 140 && q.x < V.x + V.w + 140) { FILM.put('rcrate', q.x, TR.G0 - q.h + Math.sin(t * 2 + q.x) * 9, { rot: Math.sin(t * 1.4 + q.x) * 0.05 }); Lumen.lamp(q.x, TR.G0 - q.h, 90, '#ffe08a', 0.3); }
  },

  /* ----- what is in the way ----- */
  // a fake that has broken in two: the top flies off, the stump stays where it was
  halves(o, k, x, y, cy, gone) {
    const c = Quill.raw(ctx), t = o.hit, zig = up => { c.beginPath(); c.moveTo(x - 300, up ? y - 900 : y + 400); for (let i = 0; i <= 24; i++) c.lineTo(x - 300 + i * 25, cy + ((i * 7) % 5 - 2) * 9); c.lineTo(x + 300, up ? y - 900 : y + 400); c.closePath(); c.clip(); };
    if (!gone) { c.save(); zig(false); FILM.put(k, x, y); c.restore(); } if (t < 1.6) { c.save(); c.translate(x + 330 * t, cy - 240 * t + 640 * t * t); c.rotate(1.3 * t); c.translate(-x, -cy); zig(true); FILM.put(k, x, y); c.restore(); }
  },
  wires(c, L) { Quill.lines(c, L, 1.8, 'rgba(36,28,34,0.8)', { a: 0, b: 0, wob: 0 }); },
  thing(st, o, t, V) {
    const c = Quill.raw(ctx), put = FILM.put, g = TR.gy(o.x) - 2, G0 = TR.G0, x = o.x, k = o.t, shake = o.bump > 0 ? Math.sin(st.t * 60) * 7 * o.bump : 0, X = x + shake;
    const col = (key, X0, y0, y1, up, h = 240) => { if (up) for (let y = y1 - h; y > y0 - h; y -= h) put(key, X0, y); else { c.save(); c.beginPath(); c.rect(X0 - 90, y0 - 6, 180, y1 - y0 + 6); c.clip(); for (let y = y0; y < y1; y += h) put(key, X0, y); c.restore(); } };
    if (o.dom !== undefined && o.hit) { const u = Math.min(1, o.hit / 0.34); if (o.hit < 3) put(k, x + 60, g, { rot: 1.42 * u * u }); if (o.hit < 0.4 && o.hit > 0.3 && Math.random() < 0.5) FX.dust(x + 200, g, 1, 5, 'rgba(226,210,186,0.6)'); return; }
    if (k === 'zilla') { const h = o.hit; put('zilla' + (h ? 1 : 0), x + h * 240, g + Math.max(0, h) * -330 + 560 * h * h * (h > 0 ? 1 : 0) + (h > 1.4 ? 900 : 0), { rot: h ? h * 0.5 : Math.sin(t * 5) * 0.03 }); return; }
    // a wrecking ball on the rope of a crane
    if (k === 'swing') { const [bx, by] = this.swingAt(st, o), py = G0 - o.h0 - 640, a = Math.atan2(bx - x, by - py), m = x + 210; put('crfoot', m, g + 4); for (let y = g - 14 - 240; y > py - 240; y -= 240) if (y < V.y + V.h) put('crmast', m, Math.max(y, py + 20)); put('crjib', x, py); const q = [bx - Math.sin(a) * 98, by - Math.cos(a) * 98]; Quill.line(c, [x, py + 8, ...q], 5, '#2a1c1a', { a: 0, b: 0, wob: 0 }); Quill.line(c, [x, py + 8, ...q], 2.2, '#a89a84', { a: 0, b: 0, wob: 0 }); put('crball', bx + shake, by, { rot: -a }); return; }
    // a steel gate that is stuck half open: a shutter below, one above, between them the way through
    if (k === 'gate') { const y = G0 - o.lo, y2 = G0 - o.hi, on = Math.sin(t * 8) > 0 ? 1 : 0; for (const s of [-1, 1]) col('lmast', x + s * 62, V.y - 20, g, 1); col('gpan', X, y, g + 4); col('gpan', X, V.y - 20, y2, 1); put('stband', X, y + 6); put('stband', X, y2 - 8); for (const Y of [y + 48, y2 - 52]) { put('redlamp' + on, X, Y); Lumen.lamp(x, Y, 80, '#ff6a4a', on ? 0.8 : 0.1); } return; }
    // a tower of lamps: only its mast comes down to the floor
    if (k === 'hang') { const y = G0 - o.h0, sw = X + Math.sin(t * 1.3 + x) * 2; col('lmast', x, y - 60, g + 4); put('crfoot', x, g + 5, { s: 0.62 }); for (let Y = y - 64; Y > V.y - 80; Y -= 96) { put('lbank', sw, Y); Lumen.lamp(x, Y, 130, '#fff2c8', 0.4); } put('stband', sw, y - 6); return; }
    // a scaffold with a cameraman on top
    if (k === 'stand') { const y = G0 - o.h0, n = Math.max(1, Math.round((g - y - 34) / 66)), h = (g + 2 - y - 34) / n; for (let i = n - 1; i >= 0; i--) put('scaf', X, y + 34 + i * h, { sy: h / 66 }); put('scafT', X, y); put('op', X, y - 14, { s: 1.15, flip: true, rot: o.bump > 0 ? 0.2 : 0 }); return; }
    if (k === 'rocket') {
      const T = o.go - 0.7, y = G0 - this.rockH(o); if (T < 6) put('rpad', x, g + 4); if (y < V.y - 60) return; if (o.go > 0.05 && T < 3) for (let i = 0; i < 2; i++) FX.smoke(x + (Math.random() - 0.5) * 70, T > 0 ? y + 60 : g, 1, 'rgba(206,196,184,0.4)', 14);
      if (T > 0) { const f = (Math.floor(t * 15) + (x | 0)) % 8; put('jet' + f, x + shake, y + 16, { rot: Math.PI, s: 1.25 }); Lumen.lamp(x, y + 60, 260, '#ffb46a', 1); } put('rocket', x + (o.go > 0 && T < 0 ? Math.sin(t * 60) * 3 : 0) + shake, y - (T < 0 ? 18 : 0)); return;
    }
    // an arm of the kraken: this one belongs to nobody in the props department
    if (k === 'tent') { const y = G0 - this.tentH(st, o), y1 = G0 + 78, y2 = y + 58, sw = q => Math.sin(q * 4 - st.t * 1.6 + x) * 16 * q * (1 - q) * 4; const P = u => { if (u < 0.72) { const v = u / 0.72; return [X + sw(v), y1 + (y2 - y1) * v]; } const a = (u - 0.72) / 0.28 * 4.3, r = 34 - a * 5; return [X - 34 + Math.cos(a) * r, y2 - Math.sin(a) * r * 1.15]; }; SeaPen.arm(P, 86, 26, -1, { n: 34 }); const m = P(0.36); put('tband', m[0], m[1], { s: 0.92, rot: Math.atan2(P(0.4)[0] - P(0.32)[0], P(0.32)[1] - P(0.4)[1]) }); put('wring', x, G0 + 74, { s: 1.25 }); return; }
    // the fakes
    const sail = k === 'sail', key = this.key(o), y = o.c ? G0 - o.h0 + (k === 'ufo' ? Math.sin(st.t * 2) * 16 : o.bal ? Math.sin(st.t * 1.1) * 6 : 0) : g + (k === 'isle' ? 24 : 2), cy = o.cy || 0; if (sail) put('syard', x, y - 138); if (k === 'mill' && !o.hit) { put(key, x, y); put('millw', x, y - 330, { rot: t * 1.6 }); return; }
    if (o.c && !o.hit && !sail) this.wires(c, o.bal ? [[x - 34, y + 50, x - 96, g], [x + 34, y + 50, x + 96, g], [x - 34, y + 50, x - 20, g + 8], [x + 34, y + 50, x + 24, g + 8]] : [[x - 40, V.y - 20, x - 30, y - o.h + 24], [x + 40, V.y - 20, x + 30, y - o.h + 24]]);
    if (o.hit) { if (o.hit < 6) this.halves(o, key, x, y, o.c ? y : cy, o.c && !sail); } else { put(key, x, y, { rot: sail ? Math.sin(t * 1.6 + x) * 0.02 : k === 'ufo' ? Math.sin(t * 3) * 0.06 : o.bal ? Math.sin(t * 1.3) * 0.04 : 0 }); if (k === 'ufo') Lumen.lamp(x, y + 30, 170, '#d8f0b0', 0.5); if (k.startsWith('sky')) Lumen.lamp(x, y - o.h * 0.5, 120, '#ffe0a0', 0.25); }
    if (k === 'isle') put('wring', x, y + 14, { s: 1.5 });
  },

  /* ----- the robot dinosaur: a head on the scissor arm of a lorry ----- */
  dinoPic(st, t, near) {
    const R = st.rex, c = Quill.raw(ctx); if (!R.on || Math.abs(R.truck - Cam.view().x) > 4200) return; if (near) { this.jaws(st, t); return; } if (R.on === 2 && st.flow !== 'whirl') { R.x += (R.truck + 300 - R.x) * 0.02; R.y += (TR.gy(R.truck) - 380 - R.y) * 0.02; }
    const s = 1.4, g = TR.gy(R.truck), run = Math.sin(st.t * 30) * 1.4, rock = st.flow === 'whirl' ? Math.sin(st.t * 9) * 0.07 : 0, bx = R.truck - 54 * s, by = g - 108 * s, hx = R.x - 78, hy = R.y + 62, n = 7, dx = (hx - bx) / n, dy = (hy - by) / n, l = Math.hypot(dx, dy) || 1, w = clamp(5200 / l, 16, 52), nx = -dy / l * w, ny = dx / l * w, A = [], B = [];
    for (let i = 0; i < n; i++) { const a = [bx + dx * i, by + dy * i], b = [bx + dx * (i + 1), by + dy * (i + 1)]; A.push([a[0] + nx, a[1] + ny, b[0] - nx, b[1] - ny]); B.push([a[0] - nx, a[1] - ny, b[0] + nx, b[1] + ny]); }
    FILM.put('rexlorry', R.truck, g + 6 + run, { s, rot: rock }); for (const q of [B, A]) { Quill.lines(c, q, 14, '#2a1c1a', { a: 0, b: 0, wob: 0 }); Quill.lines(c, q, 9.4, q === A ? '#c08a34' : '#94682a', { a: 0, b: 0, wob: 0 }); Quill.lines(c, q.map(e => [e[0], e[1] - 2.6, e[2], e[3] - 2.6]), 1.8, 'rgba(255,240,200,0.6)', { a: 0, b: 0, wob: 0 }); } for (let i = 0; i <= n; i++) for (const e of [-1, 1]) FILM.put('rexjoint', bx + dx * i + nx * e, by + dy * i + ny * e, { s: 1.15 });
    if (st.flow === 'drive' && Math.random() < 0.3) FX.dust(R.truck - 220, g, -1, 2, 'rgba(190,176,134,0.5)');
  },
  jaws(st, t) {
    const R = st.rex, c = Quill.raw(ctx); let a = 0; if (st.whirl && st.flow === 'whirl') a = st.whirl.a; const diz = R.dizzy > 0, sh = diz ? Math.sin(st.t * 9) * 0.22 : 0; c.save(); c.translate(R.x, R.y); c.rotate(a + sh); c.scale(1.5, 1.5); c.save(); c.rotate(0.12 + R.jaw * 0.5); FILM.put('rexJ', 0, 12); c.restore(); c.save(); c.rotate(-R.jaw * 0.34); FILM.put('rexT', 0, 0); c.restore(); c.restore();
    if (diz) for (let i = 0; i < 4; i++) { const q = t * 5 + i * 1.57; FILM.put('star', R.x + 30 + Math.cos(q) * 90, R.y - 180 + Math.sin(q) * 24, { s: 0.6, rot: q }); } else if (R.jaw > 0.7) Lumen.lamp(R.x + 90, R.y, 200, '#ff8a5a', 0.5);
  },

  /* ----- the tram and everybody on it ----- */
  tram(st, t) {
    const c = Quill.raw(ctx), s = TR.S, C = [0, 1, 2].map(i => this.car(st, i)), shake = i => (st.flow === 'drive' && this.kind(st, st.S - i * TR.CAR - 70) !== 1 ? Math.sin(st.t * 38 + i * 2) * 0.9 : 0), joy = st.thrill;
    for (let i = 0; i < 2; i++) { const a = C[i], b = C[i + 1], at = (q, d) => [q[0] + Math.cos(q[2]) * d + Math.sin(q[2]) * 24, q[1] + Math.sin(q[2]) * d - Math.cos(q[2]) * 24], L = [...at(a, -74), ...at(b, 74)]; Quill.line(c, L, 11, '#2a1c1a', { a: 0, b: 0, wob: 0 }); Quill.line(c, L, 6, '#77706c', { a: 0, b: 0, wob: 0 }); Quill.line(c, L.map((v, k) => v - (k & 1 ? 1.6 : 0)), 1.6, '#d8cfc0', { a: 0, b: 0, wob: 0 }); }
    for (let i = 2; i >= 0; i--) {
      const [x, y, a] = C[i]; c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); for (const q of [-60, 60]) FILM.put('tboot', q, 0); c.translate(0, shake(i)); FILM.put('tcB' + i, 0, 0);
      (i ? [-44, 4, 52] : [-44, 4]).forEach((q, k) => { const n = (i * 3 + k) % 8, up = joy > 0.35; FILM.put('fan' + n + (up && Math.sin(t * 7 + n * 1.9) > -0.5 ? 'a' : 'b'), q, -60 - (up ? Math.abs(Math.sin(t * 8 + n)) * 5 : 0), { s: 0.9 }); }); FILM.put('tcF' + i, 0, 0); c.restore(); if (st.look === 'moon' || st.look === 'jung') Lumen.lamp(x, y - 80, 100, '#ffdf9a', 0.3);
    }
    { const [x, y, a] = this.at(st, st.S); if (!st.whirl) Lumen.lamp(x + Math.cos(a) * 60 + Math.sin(a) * 96, y - 96 * Math.cos(a) + Math.sin(a) * 60, 120, '#fff2c0', st.look === 'moon' ? 0.42 : st.look === 'mini' ? 0.3 : 0.1); } this.roofPics(st, t); this.pipPic(st, t); this.boPic(st, t);
  },
  // the box with the spare track, who landed on the roof, hats and track in the air
  pile(n, x, y, a, s = 0.62) { const c = Quill.raw(ctx); c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < n; i++) FILM.put('rail1', (i % 2) * 5 - 2, -i * 12, { s }); c.restore(); },
  roofPics(st, t) {
    const c = Quill.raw(ctx); { const [x, y, a] = this.roof(st, 30, 0), n = Math.min(24, Math.ceil(st.box)), p = 1 + (st.boxPop || 0) * 0.2; c.save(); c.translate(x, y); c.rotate(a); c.scale(p, p); for (let i = 0; i < n; i++) { const r = i / 6 | 0, q = i % 6; FILM.put('rail1', -19 + q * 7.4 + r * 1.4, -34 - r * 9, { s: 0.3, rot: -1.42 + q * 0.05 + r * 0.03 }); } FILM.put('rbox', 0, 0, { s: 0.74 }); c.restore(); }
    for (const r of st.riders) {
      let [x, y, a] = this.roof(st, r.d, 0); if (r.off) { const u = r.off; if (r.k === 'ball' && u > 8) continue; x = r.ox + st.v * u * 0.7 + r.dir * 360 * u; y = r.oy - 460 * u + 1000 * u * u; a = u * 11 * r.dir; } else if (r.t < 0.85) { const u = r.t / 0.85; x += r.fx * (1 - u) * 1.6; y -= Math.sin((1 - u) * 1.57) * 620; a = (1 - u) * 5; } else if (r.k === 'toy') y -= 64 + Math.sin(t * 5 + r.d) * 13;
      const u = r.off ? 0 : clamp((r.t - 0.85) * 5, 0, 1), sq = r.off || r.t < 0.85 || r.k === 'toy' ? 1 : 1 - Math.sin(u * 3.14) * 0.3; FILM.put(r.k === 'ball' ? 'ball' : r.k + (r.steal > 0 ? 1 : 0), x, y, { s: 1.15, rot: a, sy: sq, flip: r.k !== 'toy' && r.d > st.b.d });
      if (r.k === 'ball' && !r.off) { const f = [x + Math.sin(a) * 66 + 12, y - 66]; FX.sparks(f[0], f[1], 1, '#ffd87a', 1.6, -1.57, 160); Lumen.lamp(f[0], f[1], 70, '#ffb45a', 0.9); if (r.t > 2.8 && Math.sin(r.t * 24) > 0) Lumen.lamp(x, y - 28, 90, '#ff5a3a', 1); }
    }
    for (const q of st.hats) { const [x, y] = this.roof(st, q.d, q.h); FILM.put('hat' + q.k, x, y, { s: 1.1, rot: Math.sin(q.t * 6) * 0.6 }); Lumen.lamp(x, y, 40, '#fff0b0', 0.3); }
    for (const q of st.toss) { const u = clamp(q.t / q.T, 0, 1), [x, y] = this.roof(st, 30, 30); this.pile(q.n, q.x + st.v * q.t * (1 - u) + (x - q.x - st.v * q.t * (1 - u)) * u, q.y + (y - q.y) * u - Math.sin(u * 3.14) * (90 + q.d * 0.22), u * 6.28 * (q.d > 200 ? 2 : 1)); } for (const q of st.fly) { const u = q.t / 0.24, [x, y] = this.roof(st, st.b.d + 14, 60); FILM.put('rail1', q.x + (x - q.x) * u, q.y + (y - q.y) * u - Math.sin(u * 3.14) * 40, { rot: q.a * (1 - u) - u * 1.2, s: 0.8 }); }
  },
  // Pip on the ledge in front of the first car
  pipPic(st, t) {
    const p = G.players[0], C = this.car(st, 0), a = C[2], x = C[0] + Math.cos(a) * 94 + Math.sin(a) * 11, y = C[1] + Math.sin(a) * 94 - Math.cos(a) * 11, k = this.kind(st, st.S), won = st.over > 1.8, surf = st.flow === 'surf', ph = (st.HS / 80) % 1, air = k === 1 && !surf || st.flow === 'whirl', lay = st.flow === 'drive' && !air && st.box > 0.05 && !st.cut; let hands = [[10, -17], [16, -14]], mood = 'fierce', rot = 0.2; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (lay) { const q = ph < 0.5 ? ph * 2 : 2 - ph * 2; hands = [[11, -20 + q * 9], [18, -18 + q * 10]]; rot = 0.12 + q * 0.22; FILM.put('rail1', 44, -34 + q * 26, { rot: -0.7 + q * 0.75, s: 0.55 }); if (st.box < 3) mood = 'scared'; } else if (air) { hands = [[-14, -31], [14, -31]]; mood = 'wow'; rot = -0.06; }
    else if (surf) { hands = won ? [[-14, -32], [14, -32]] : [[-14, -24], [15, -25]]; mood = won ? 'happy' : 'wow'; rot = 0; if (st.press && st.press[0]) { hands = [[8, -10], [13, -9]]; rot = -0.25; mood = 'fierce'; } } else if (st.flow === 'start') { mood = st.end > 1.1 ? 'wow' : 'happy'; hands = st.end > 1.1 ? [[-13, -29], [13, -29]] : [[9, -14], [14, -13]]; rot = 0; } else { mood = 'scared'; hands = [[-12, -27], [15, -27]]; }
    p.hide = false; Lens.hero(0, 0, -(won ? Math.abs(Math.sin(t * 8)) * 12 : 0), { s: 1.95, face: 1, vx: 0, vy: 0, air: false, hands, mood, rot, gaze: lay ? [8, 6] : undefined }); p.hide = true; ctx.restore();
  },
  boPic(st, t) {
    const b = st.b, p = G.players[1], [x, y, a] = this.roof(st, b.d, b.h), air = b.h > 0, won = st.over > 1.8; let hands, mood = 'happy', face = b.face, rot = 0; if (b.carry) hands = [[-11, -34], [11, -34]]; if (b.haul) { const q = Math.sin(st.t * 28) * 3; hands = [[-15, -11 + q], [-10, -14 + q]]; face = -1; mood = 'fierce'; rot = -0.16; } if (st.box < 2 && !b.carry && st.flow === 'drive') mood = 'scared'; if (air && !b.carry) { hands = [[-15, -27], [15, -27]]; mood = 'wow'; } if (st.flow === 'whirl') { hands = [[-15, -30], [14, -31]]; mood = 'scared'; rot = Math.sin(t * 15) * 0.2; }
    if (st.flow === 'start') { hands = st.end < 1.1 ? [[8, -14 - Math.sin(t * 24) * 3], [13, -15 - Math.sin(t * 24) * 3]] : st.end < 1.9 ? [[8, -26], [13, -27]] : [[-13, -29], [13, -29]]; mood = st.end < 1.1 ? 'fierce' : 'wow'; face = 1; } if (won) hands = [[-14, -32], [14, -32]]; else if (st.flow === 'surf') { mood = 'wow'; hands = st.press && st.press[1] ? [[8, -11], [13, -10]] : [[-15, -24], [15, -25]]; if (st.press && st.press[1]) { rot = -0.3; mood = 'fierce'; } } if (b.stun > 0) rot += Math.sin(st.t * 26) * 0.4;
    ctx.save(); ctx.translate(x, y - (won ? Math.abs(Math.sin(t * 8 + 1)) * 14 : 0)); ctx.rotate(a); if (st.flow === 'start' && st.end < 1.1) FILM.put('lever', 24, 0, { rot: 0.3 + Math.sin(t * 24) * 0.05, s: 1.1 }); if (st.flow === 'surf' && st.near) FILM.put('lever', 24, 0, { rot: 0.4 - st.brake * 0.9, s: 1.2 });
    p.hide = false; Lens.hero(1, 0, 0, { s: 1.95, face, vx: air ? 0 : -b.vd * 1.1, vy: air ? -b.vh : 0, air, hands, mood, rot, stun: b.stun > 0.05, sy: 1 - b.land * 0.12, sx: 1 + b.land * 0.1 }); p.hide = true; if (b.carry) this.pile(b.carry, 0, -74, Math.sin(t * 9) * 0.05 + clamp(b.vd / 3000, -0.14, 0.14), 0.66); ctx.restore();
  },

  /* ----- home on the wave ----- */
  // what the lagoon brought along: [picture, x from the bumper, how deep in the wave, size, 1 = leaps, 2 = rides on a raft]
  SWEPT: [['fish1', -470, 40, 1.5, 1], ['pirate', -650, 60, 0.4], ['op', -400, 122, 1.4, 2], ['fish0', -250, 70, 1.3, 1], ['zilla1', -545, 154, 0.6, 2], ['shark', -170, 118, 0.7], ['sparky', -30, 118, 1.4, 2], ['fish2', 20, 60, 1.2, 1]],
  tea(st, t) { const x = TR.STOP + 152, y = TR.G0 - 4, h = st.over > 1.8 ? Math.abs(Math.sin(t * 6)) * 6 : 0; if (x > Cam.view().x + Cam.view().w + 200) return; FILM.put('boss', x + 128, y - 6 - h, { s: 1.6, flip: true }); FILM.put('tea', x, y, { s: 1.4, flip: true }); for (const [k, dx] of [['peep0', 236], ['peep3', 296], ['peep6', 372]]) FILM.put(k + (Math.sin(t * 9 + dx) > 0 ? 'a' : 'b'), x + dx, y - 14 - Math.abs(Math.sin(t * 7 + dx)) * 9, { s: 1.5 }); },
  waves(st, t, V) {
    const c = Quill.raw(ctx), [nx] = this.at(st, st.S), X0 = TR.WALLS[4], u = clamp((TR.STOP - nx) / 900, 0, 1), k = TR.smooth(u), f = nx + 150 + (1 - u) * 60, L = Math.max(V.x - 40, X0 - 20), R = Math.min(V.x + V.w + 40, f - 40), dry = st.over > 2, drain = st.over ? Math.exp(-st.over * 2.4) : 1; if (R < L) return;
    const top = x => TR.G0 - 10 - 16 * drain - ((150 * TR.smooth(clamp((TR.STOP - x) / 900, 0, 1)) * drain * (u < 0.3 ? 1 : 0) || 150 * k) + Math.sin(x / 120 + t * 5) * 14 * u) * clamp((f - x) / 130 + 0.7 * u, 0, 1) - Math.sin(x / 47 - t * 6) * 4 * u;
    // the painted water, a slice every 16 px, so that it follows the shape of the wave
    const strip = (i, top1, off, X1) => { const sp = FILM.sea(i), q = _spriteScale * sp.k, h = sp.height / q; for (let j = Math.floor((L + off) / 16); j * 16 - off < X1; j++) { const x = j * 16 - off, y = top1(x), src = ((j % 60) + 60) % 60 * 16 + 1, w = Math.min(17, X1 - x); c.save(); c.transform(1, (top1(x + 16) - y) / 16, 0, 1, x, y); c.drawImage(sp, src * q, 0, w * q, sp.height, 0, 0, w, h); c.restore(); } };
    // (it runs out to a torn edge in front, on the ground)
    const edge = (X1, y0) => { c.beginPath(); c.moveTo(L - 20, V.y - 40); c.lineTo(X1, V.y - 40); for (let y = y0; y < V.y + V.h + 60; y += 12) c.lineTo(X1 - (y - y0) * 0.62 - Quill.n1(7, y * 0.05 + t * 1.5) * 16, y); c.lineTo(L - 20, V.y + V.h + 60); c.closePath(); c.clip(); };
    const hem = (X1, y0, K) => { for (let i = 0, y = y0; y < V.y + V.h + 30; y += 17, i++) QWater.foam(X1 - (y - y0) * 0.62 - 8 + Math.sin(t * 3 + i * 2.1) * 7, y, 13 + (i * 7) % 9, i, K, 0.95, i); }, K = this.HEM;
    if (!dry) {
      const yb = u > 0.03 ? TR.G0 + 8 : top(R) + 10; c.globalAlpha = st.over ? clamp(1.9 - st.over, 0, 1) : 1; c.save(); edge(R, yb); strip(2, top, t * 90, R + 4); c.restore(); if (R < V.x + V.w + 20) hem(R, yb, K); if (u > 0.03) { const y = top(f - 130); FILM.put('breaker', f - 40, y + 8, { s: 0.3 + 0.62 * k }); }
      if (u > 0.03) for (let i = 0; i < 20; i++) { const q = (t * 1.9 + i * 0.37) % 1, low = i % 2, s = 0.3 + 0.62 * k, x = low ? f - 30 + (i * 31) % 130 * s : f - 40 + (90 + (i * 23) % 80) * s, y = low ? TR.G0 + 4 - (i * 17) % 40 * k : top(f - 130) + (-40 + (i * 29) % 90) * s; QWater.foam(x + q * 26, y - q * (low ? 36 : -20), (13 + (i * 7) % 13) * (1 - q * 0.4) * (0.5 + 0.5 * k), i, K, 1 - q * q, i); }
      c.globalAlpha = 1; if (u > 0.03 && Math.random() < 0.3) FX.splash(f + 60, TR.G0 - 20, 1.1, '#e8fffb');
    }
    if (st.wave > 0.8) for (const [n, dx, dy, s, how] of this.SWEPT) {
      const x = nx + dx + Math.sin((dry ? 0 : t) * 1.3 + dx) * 24, leap = how === 1; if (x < X0 + 60) continue; const y = Math.min(top(x) + dy + Math.sin((dry ? 0 : t) * 2.4 + dx) * 9, TR.G0 + 120) + (1 - u) * 20, h = leap ? Math.max(0, Math.sin(t * 2.6 + dx)) * 190 * u : 0; if (leap && h < 4 && !dry) continue; const rot = dry ? (leap || n === 'shark' ? Math.sin(t * 13 + dx) * 0.2 : 0) : leap ? -Math.cos(t * 2.6 + dx) * 0.9 : Math.sin(t * 2 + dx) * 0.1;
      if (how === 2) { FILM.put('sboard', x, y + 4, { rot, s: 1 }); if (!dry) FILM.put('wring', x, y + 24, { s: 1.7 }); } else if (!leap && !dry) FILM.put('wring', x, y + 2, { s: n === 'pirate' ? 2.6 : 1.4 }); const flop = dry && leap ? Math.abs(Math.sin(t * 6 + dx)) * 16 : 0; if (dry && (leap || n === 'shark')) FPEN.shadow(c, x, y + (leap ? 22 : 40) * s, (leap ? 34 : 130) * s - flop, leap ? 6 : 12, 0.6); /* (left on the street: they flop about) */ FILM.put(n, x, y - h - flop - (how === 2 ? 3 : 6), { s, rot: leap ? rot : rot * 0.8 });
    }
    if (!st.over) { const y0 = Math.max(TR.G0 + 112, V.y + V.h - 74), low = x => y0 + Math.sin(x / 150 + t * 4) * 9 + (1 - k) * 90 + 170 * TR.smooth(clamp((x - f + 330) / 340, 0, 1)); strip(1, low, t * 170, R + 10); }
  },

  drawTop() {
    const st = G.mst, t = G.clock, V = Cam.view(), c = Quill.raw(ctx); if (st.v > 200 && !st.cut && st.flow !== 'whirl') { const L = []; for (let i = 0; i < 12; i++) { const v = 0.8 + (i * 0.618 % 1) * 0.9, x = V.x + (((i * 0.7549 % 1 * V.w - t * 1300 * v) % V.w) + V.w) % V.w, y = V.y + (i * 0.5698 % 1) * V.h * 0.8; L.push([x, y, x + 84 * v, y]); } Quill.lines(c, L, 2.2, `rgba(255,248,232,${0.26 * clamp(st.v / 420, 0, 1.3)})`, { a: 0.7, b: 0.3, wob: 0 }); }
    if (st.veil > 0) { c.globalAlpha = st.veil; c.fillStyle = st.veilCol; c.fillRect(V.x - 900, V.y - 900, V.w + 1800, V.h + 1800); c.globalAlpha = 1; } if (st.cut) MODES.stuntfall.clap(st, V);
  },
  hud() {
    const st = G.mst; HUD.count(0, c => { FILM.star(c, '#7a4410', null, 13); FILM.star(c, '#ffd447', null, 10.5); }, st.got); const n = Math.ceil(st.box), low = n < 3 && st.flow === 'drive' && Math.sin(G.clock * 12) > 0; HUD.count(1, c => { for (let i = -1; i < 2; i++) TAG.B(c, -2.2 + i * 6.4, -8, 4.4, 16, '#c88a4c', '#3a2010', 1, 1); for (const y of [-4, 4]) TAG.L(c, [-9.5, y, 9.5, y], low ? '#ff6a4a' : '#dfe6f0', 3); }, n); if (G.mode !== 'play' || st.cut) return;
    const [nx, ny] = this.at(st, st.S), pa = [nx + 20, Math.max(ny - 130, Cam.view().y + 94)] /* (straight up the picture ends right above him) */, b = st.b, [bx, by] = this.roof(st, b.d, b.h + (b.carry ? 96 + b.carry * 12 : 92) + (G.introT > 0 ? 24 : 0)), P = (id, w, s) => HUD.prompt(id, w, s, { at: id ? [bx, by] : pa }), help = st.tries > 1, X = nx;
    if (st.flow === 'surf') { if (st.near) { for (const id of [0, 1]) if (!st.press[id]) P(id, 'act', 'Hold: brake!'); } else if (!st.sj && nx < TR.SURF[2] - 120) P(0, 'act', 'Hop on the wave!'); return; } if (st.flow !== 'drive') return; const H = st.hd;
    if (X < 1900 || help && Math.abs(H.a) < 0.1) { const q = this.plan(st, 0); if (q.z) P(0, q.z < 0 ? 'up' : 'down', 'Bend the track'); } const near = x => X > x - 420 && X < x + 300; if (near(4180) && H.m === 'rail' || near(13080) && H.m === 'rail') P(0, 'act', 'Hold: fly!'); if ((near(9120) || near(17300)) && this.plan(st, 0).k === 'loop') P(0, 'up', 'Hold: loop!'); if (H.m !== 'rail' && st.box < 0.6 && !st.whirl) HUD.point(pa[0], pa[1], { id: 0, text: 'No track!' });
    const q = this.plan(st, 1), R = st.rex; if (R.on === 1 && !R.dizzy && R.T < 0.95 && R.T > -0.2 && b.d > TR.LEN - 170) P(1, 'jump', 'Jump!'); else if (b.carry > 2 && b.d < TR.LEN - 92) { if (st.thrown < 24 || help) P(1, 'act', 'Throw it to Pip'); } else if (b.carry >= 6 && b.d >= TR.LEN - 92 && st.thrown < 24) P(1, 'right', 'Go forward'); else if (b.d > TR.LEN - 92 && b.carry < 6 && (st.thrown < 18 || help)) P(1, 'act', 'Hold: haul up track'); else if (st.box + b.carry < 7 && b.carry < 3) { const [x, y] = this.roof(st, TR.LEN - 40, 60); HUD.point(x, y, { id: 1, text: 'Fetch track!' }); } else if (q.k === 'bump' && st.kicks < 3) { const r = st.riders.find(r => !r.off && r.t > 0.6); if (r) { const [x, y] = this.roof(st, r.d, r.k === 'toy' ? 130 : 86); HUD.point(x, y, { id: 1, text: 'Bump it off!' }); } }
  },
});

STUDIO.defs.tramrun = {
  name: 'Backlot Tram Runaway', drawn: true, noTiles: true, recordName: 'Backlot Tram Runaway 2', world: 35, kind: 'team', mode: 'tramrun', big: true, ownStep: true, noFalls: true, outfit: 'w36tram',
  scenes: ['w36west', 'w36moon', 'w36jung', 'w36mini', 'w36sea', 'w36day'],
  cam: { zoom: 0.7, min: 0.7, look: 0, pad: [60, 60], y: 0.5, leash: false },
  act: { label: 'act', labels: ['fly', 'throw'] },
  legend: { pip: '<kbd>W</kbd><kbd>S</kbd> bend the track <kbd>A</kbd><kbd>D</kbd> speed', bo: '<kbd>←</kbd><kbd>→</kbd> run on the roof <kbd>↑</kbd> jump', pad: 'stick moves,' },
  tip: 'Pip lays the track, Bo fetches it: haul it up behind the last car, then throw it forward over the tourists.',
  medals: MODES.tramrun.medals, switches: {}, signs: [],
  map: [...Array(78).fill('.'.repeat(1330)), '.'.repeat(8) + '12' + '.'.repeat(1320), ...Array(24).fill('.'.repeat(1330))],
};
