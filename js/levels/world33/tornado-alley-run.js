/* Pip & Bo - 33-1 Tornado Alley Run (rebuilt Dec 2026): the storm bus races home with the biggest tornado of the year on its
   tail, and what it needs is INSIDE that tornado.
   One long chase, fixed jobs: Pip drives (left / right = slower / faster, jump = the bus hops, action = turbo: it goes through
   anything made of planks), Bo is on the roof (runs about, jumps over what hangs across the road, action = swings a stop
   sign: junk flies off, a log pile bursts) and stands under the animals that fall out of the sky, to catch them.

   The road is a height line (AL.road(x), px); everything on it stands in AL.EV by its x. Places: the Farm, the Corn, the
   Trestle, Main Street, (the tornado gets them) Inside, Over the clouds, Home. The barn, the tunnel and the covered bridge
   hide the change from one place to the next.
   st.flow: 'road' | 'up' (sucked in) | 'eye' (inside: Bo bats six probes to the wall while Pip steers round the wrecks) |
   'sky' (over the clouds) | 'road' again | 'end'. The tornado is their health: st.gap px behind them; every knock costs some
   of it, and at 120 it has them: they are dropped at the last checkpoint.
   Paintings: alley-art.js (the bus, things), alley-places.js (backdrops, the inside), TAG (twister-art.js), FUNNEL.
   Computer partner: js/cpu/levels/world33/tornado-alley-run.js. Sounds: tr... below. */
'use strict';

const AL = {
  R: 880, cols: 1680, rows: 40, eye: { x: 38000, y: 620 }, G: 1750, hop: 760, roof: 111,
  // how high the land is (px over R), eased from one to the next
  H: [[0, 0], [1500, 0], [2600, 70], [3600, 14], [5200, 96], [6400, 24], [7300, 24], [8600, 60], [10300, 60], [11100, 0], [12500, 104], [13500, 34], [15000, 84], [16500, 40], [17700, 40], [27600, 40], [28600, 0], [36800, 0], [39000, 60], [40500, 60], [41700, 140], [42700, 44], [44600, 128], [46000, 34], [46900, 60], [48200, 24], [51000, 24]],
  PARTS: [[0, 'farm', 455], [9500, 'corn', 480], [18800, 'rail', 495], [28300, 'main', 505], [39000, 'home', 525]],
  IN: [[8700, 10300, 'barn'], [17900, 19700, 'rock'], [27500, 29100, 'bridge']],
  gaps: [[6900, 7130], [15200, 15440], [20500, 20700], [22900, 23130], [25300, 25520], [26704, 27060], [33300, 33520], [42900, 43130], [47304, 47890]],
  deck: [19700, 26704],
  cps: [420, 2700, 5650, 7500, 10500, 13000, 15700, 19780, 21400, 23350, 25650, 29150, 31500, 33750, 40300, 43300, 45000, 46250],
  EV: [
    // the farm
    [1050, 'sign', 'hop'], [1700, 'o', 'hay', 1.45], [2350, 'j', 'mailbox'], [3100, 'o', 'hay', 1.5], [3650, 'j', 'hay'], [3750, 'sign', 'jump'], [4250, 's', 'wash'], [4600, 'sign', 'turbo'], [4800, 'a', 'pig'], [5250, 'g', 'gate'], [5800, 'j', 'tyre'], [6250, 'o', 'tractor', 0.86], [6500, 'sign', 'gap'], [7550, 'a', 'hen'], [7900, 'j', 'fence', 2], [8300, 's', 'branch'],
    [8700, 'g', 'barn'], [9200, 'o', 'hay', 1.5], [9650, 'j', 'pumpkin'], [10000, 'a', 'horse'],
    // the corn
    [10950, 'o', 'cow', 1], [11450, 'j', 'scarecrow'], [11900, 'a', 'sheep'], [12350, 'o', 'tractor', 0.9], [12950, 'p', 'pile'], [13700, 'w', 'twin'], [14900, 'sign', 'gap'], [15950, 'g', 'gate'], [16350, 'j', 'crate', 2], [16850, 's', 'banner'], [17250, 'a', 'dog'], [17650, 'o', 'cow', 1],
    [18350, 'o', 'crate', 1.3], [18850, 'j', 'barrel'], [19350, 'o', 'handcar', 1],
    // the trestle
    [20220, 'sign', 'gap'], [21050, 'j', 'barrel'], [21450, 's', 'light'], [21800, 'a', 'cat'], [22250, 'g', 'boxcar'], [22680, 'sign', 'gap'], [23450, 'j', 'luggage'], [24000, 'p', 'pile'], [24550, 'o', 'handcar', 1], [24900, 'a', 'cow'], [25900, 'j', 'plank', 2], [26540, 'r', 0],
    [27900, 'o', 'barrel', 1.4], [28350, 'j', 'crate'], [28750, 'o', 'crate', 1.3],
    // main street
    [29700, 's', 'light'], [30150, 'o', 'car', 0.92], [30600, 'j', 'chair', 2], [30950, 'a', 'duck'], [31450, 'g', 'gate'], [31900, 'o', 'pickup', 0.92], [32350, 'j', 'bath'], [32750, 's', 'banner'], [33080, 'sign', 'gap'], [33950, 'a', 'granny'], [34350, 'j', 'phone'], [35100, 'g', 'house'], [35900, 'o', 'postbox', 1.3],
    // home
    [40950, 'j', 'cow', 1], [41450, 'o', 'hay', 1.5], [41900, 'j', 'boxcar'], [42350, 's', 'branch'], [42650, 'sign', 'gap'], [43700, 'p', 'pile'], [44300, 'g', 'gate'], [44750, 'j', 'rowboat', 2], [45300, 'o', 'tractor', 0.86], [45800, 's', 'wash'], [46250, 'j', 'house'], [46700, 'sign', 'turbo'], [47136, 'r', 1],
  ],
  // weather balloons: from x to x, how high over the road they hang, how much higher in the middle, how many
  SO: [[2850, 3350, 60, 110, 5], [3950, 4500, 150, 74, 5], [6780, 7250, 60, 120, 5], [9050, 9350, 90, 90, 3], [10700, 11200, 60, 110, 4], [13750, 14350, 260, 170, 7], [15080, 15560, 60, 120, 5], [16620, 17060, 150, 74, 4], [18200, 18500, 90, 90, 3], [20370, 20830, 60, 120, 5], [21250, 21650, 150, 74, 4], [22780, 23250, 60, 120, 5], [25180, 25640, 60, 120, 4], [26640, 27120, 150, 80, 5], [29500, 29900, 150, 74, 4], [31720, 32080, 60, 120, 4], [32550, 32950, 150, 74, 4], [33180, 33640, 60, 120, 4], [41250, 41650, 60, 120, 4], [42780, 43250, 60, 120, 5], [45600, 46000, 150, 74, 4], [47300, 47900, 190, 150, 9]],
  part(x) { let p = 0; for (let i = 0; i < this.PARTS.length; i++) if (x >= this.PARTS[i][0]) p = i; return p; },
  land(x) { const H = this.H; let i = 1; while (i < H.length - 1 && x > H[i][0]) i++; const [a, p] = H[i - 1], [b, q] = H[i], u = clamp((x - a) / (b - a), 0, 1), flat = x > 17600 && x < 36900 ? 0.12 : 1; return this.R - (p + (q - p) * (u * u * (3 - 2 * u))) + (Math.sin(x / 410) * 15 + Math.sin(x / 173 + 1) * 6) * flat; },
  ramp(x) { return x >= 26540 && x < 26704 ? (x - 26540) * 0.42 : x >= 47136 && x < 47304 ? (x - 47136) * 0.42 : 0; },
  road(x) { return this.land(x) + 14 - this.ramp(x); },
  gap(x) { return this.gaps.find(g => x > g[0] && x < g[1]) || null; },
};
const AL_LAND = { map: [...Array(26).fill('.'.repeat(AL.cols)), '.'.repeat(13) + '12' + '.'.repeat(AL.cols - 15), ...Array(AL.rows - 27).fill('.'.repeat(AL.cols))] };

defineOutfit('w33chase', {
  pip: [['rainhat', { col: '#3fae8c' }], ['neckerchief', { col: '#fff2d0', dots: '#d8402c' }]],
  bo: [['vest', { col: '#c8f03c', buttons: '#5a6a1a' }], ['hardhat', { col: '#fff6e4', lamp: true }]],
});

Object.assign(Sfx.extra, {
  trHop() { this.tone(170, 0.16, 'square', 0.045, 420); this.noise(0.12, { f: 900, to: 2200, vol: 0.06 }); },
  trLand(k) { this.noise(0.16, { f: 420, to: 120, vol: 0.09 * (k || 1) }); this.tone(92, 0.14, 'sine', 0.08 * (k || 1), 50); for (let i = 0; i < 3; i++) this.tone(600 + i * 170, 0.04, 'square', 0.012, 300, 0.03 + i * 0.03); },
  trTurbo() { this.noise(0.9, { f: 300, to: 2600, vol: 0.2 }); this.tone(80, 0.8, 'sawtooth', 0.07, 240); this.tone(160, 0.6, 'square', 0.02, 520); },
  trReady() { this.tone(660, 0.06, 'triangle', 0.035, 990); this.tone(990, 0.09, 'triangle', 0.03, 1320, 0.06); },
  trSmash() { this.noise(0.32, { f: 2200, to: 220, vol: 0.24 }); for (let i = 0; i < 5; i++) this.tone(200 + Math.random() * 380, 0.06, 'square', 0.034, 120, i * 0.03); this.tone(70, 0.3, 'sine', 0.1, 36); },
  trDent() { this.tone(180, 0.16, 'square', 0.06, 70); this.tone(1250, 0.1, 'triangle', 0.035, 420); this.noise(0.18, { f: 1400, to: 200, vol: 0.18 }); },
  trSwing() { this.noise(0.13, { f: 700, to: 3000, vol: 0.07 }); },
  trBat(p) { const k = p || 1; this.tone(1180 * k, 0.22, 'triangle', 0.09, 880 * k); this.tone(2360 * k, 0.1, 'sine', 0.04); this.noise(0.07, { f: 3600, to: 900, vol: 0.16 }); },
  trCatch() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.05, null, i * 0.05)); },
  trWhirl() { this.tone(240, 0.9, 'sine', 0.06, 1100); this.noise(0.9, { f: 500, to: 3000, vol: 0.12 }); },
  trRoar(k) { const q = k || 0.5; this.noise(1.7, { f: 150 + q * 130, to: 90, vol: 0.06 + q * 0.1 }); this.tone(46 + q * 14, 1.5, 'sawtooth', 0.012 + q * 0.02, 40); },
  trSuck() { this.noise(2.1, { f: 200, to: 3400, vol: 0.24 }); this.tone(60, 1.9, 'sawtooth', 0.08, 460); },
  trProbe(n) { const f = 392 * Math.pow(2, [0, 2, 4, 7, 9, 12][n || 0] / 12); this.tone(f, 0.5, 'triangle', 0.08); this.tone(f * 2, 0.7, 'sine', 0.05, null, 0.04); this.tone(f * 3, 0.5, 'sine', 0.02, null, 0.1); },
  trOut() { [392, 494, 587, 784, 988, 1175].forEach((f, i) => this.tone(f, 1.1 - i * 0.1, 'triangle', 0.05, null, i * 0.08)); this.noise(1.2, { f: 600, to: 4600, vol: 0.12 }); },
  trBarn() { this.tone(96, 0.8, 'sawtooth', 0.07, 40); this.noise(1, { f: 700, to: 130, vol: 0.24 }); for (let i = 0; i < 7; i++) this.tone(240 - i * 16, 0.06, 'square', 0.035, 110, i * 0.09); },
  trTrain() { for (const d of [0, 0.42]) for (const f of [311, 392, 466]) this.tone(f, d ? 0.7 : 0.3, 'square', 0.026, f * 0.985, d); },
  trSkid() { this.noise(0.9, { f: 2600, to: 1100, vol: 0.12 }); this.tone(900, 0.8, 'sawtooth', 0.02, 420); },
  trHonk() { for (const d of [0, 0.2]) { this.tone(349, 0.14, 'square', 0.035, null, d); this.tone(440, 0.14, 'square', 0.03, null, d); } },
  trPop() { this.tone(300, 0.6, 'sine', 0.07, 60); this.noise(1.6, { f: 1400, to: 120, vol: 0.16 }); },
});

MODES.tornadorun = {
  medals: { bronze: 'Get the storm bus home', goals: [{ key: 'sondes', gold: 72, silver: 45, more: true, word: 'weather balloon' }, { key: 'saved', gold: 8, silver: 5, more: true, word: 'rescue' }, { key: 'dents', gold: 8, silver: 24, word: 'dent' }] },
  medalValues() { const s = G.mst; return { sondes: s.got, saved: s.saved.length, dents: s.dents + G.falls * 3 }; },
  stats() { const s = G.mst; return [['Weather balloons', s.got + ' of ' + this.total()], ['Rescued', s.saved.length + ' of 9'], ['Dents', s.dents + (G.falls ? ', and ' + G.falls + ' drops' : '')]]; },

  setup(st) {
    ALLEY.scenes(); const R = AL.road.bind(AL);
    Object.assign(st, {
      flow: 'road', t: 0, part: -1, cp: 0, tries: 0, got: 0, saved: [], dents: 0, bats: 0, gap: 390, tx: 0, told: {}, slip: { hop: 0, bat: 0, jump: 0, pet: 0 }, win: 0, lost: null, veil: 0, slowT: 0, wide: 0, roarT: 0, boltT: 3, bolts: [], air: [], eye: null, sky: null, ripN: 0, look: '',
      b: { x: AL.cps[0], y: R(AL.cps[0]), vx: 40, vy: 0, on: true, rot: 0, rv: 0, sq: 0, sv: 0, spin: 0, turbo: 0, cd: 0, twirl: 0, air: 0 },
      o: { rx: -60, y: 0, vy: 0, on: true, run: 0, sw: 0, cd: 0, stun: 0, hurtT: 0 },
      ev: AL.EV.map(([x, t, k, n], i) => ({ i, x, t, k, n, w: 0, h: 0, done: false, y: 0, fall: 0, v: null })), so: [], land: [], train: null, die: 0, fans: [],
    });
    for (const e of st.ev) if (e.t === 'o') { const q = TAG.K[e.k]; e.w = q.w * e.n; e.h = q.h * e.n; }
    for (const [a, b, h, up, n] of AL.SO) for (let i = 0; i < n; i++) { const u = i / (n - 1), x = a + (b - a) * u; st.so.push({ x, y: AL.land(x) + 14 - h - Math.sin(u * Math.PI) * up, by: 0 }); }
    st.land = this.dress(); st.o.y = st.b.y - AL.roof; this.seat(st, 0);
  },
  // what stands beside the road, and gets torn out: fences, trees, barns, a whole street
  dress() {
    const out = [], R = Brush.rng(77), inside = x => AL.IN.some(q => x > q[0] - 90 && x < q[1] + 90), over = x => AL.gaps.some(g => x > g[0] - 50 && x < g[1] + 50) || inside(x), put = (x, k, s = 1, o = {}) => { if (!over(x)) out.push(Object.assign({ x, k, s, dy: -4, rip: 0, v: 0, a: R(0, 6.28) }, o)); };
    put(760, 'barn', 1.15, { dy: -12 }); put(1010, 'silo', 1.05, { dy: -12 }); put(250, 'house', 1.1, { dy: -12 });
    for (let x = 1240; x < 8600; x += R(150, 250)) { const k = R.pick(['fence', 'fence', 'mailbox', 'hay', 'bush', 'tree', 'windmill', 'outhouse', 'tree', 'pumpkin', 'cow', 'fence', 'shed', 'sheep']); put(x, k, ['tree', 'windmill', 'shed'].includes(k) ? 1.15 : 1, { dy: ['tree', 'windmill', 'shed'].includes(k) ? -12 : -6, v: R.int(0, 3) }); }
    for (const [x, k] of [[3400, 'barn'], [3640, 'silo'], [5950, 'house'], [7720, 'barn']]) put(x, k, 1.1, { dy: -14 });
    for (let x = 10560; x < 17800; x += 64) put(x + R(-14, 14), 'corn', R(0.95, 1.2), { dy: -8, v: 0 }); for (const x of [11700, 14500, 16100]) put(x, 'windmill', 1.2, { dy: -16 }); for (const x of [12700, 15800, 17300]) put(x, 'scarecrow', 1.2, { dy: -4 });
    for (let x = 29260, i = 0; x < 36500; i++) { const k = ['shop', 'lamp', 'house', 'cinema', 'lamp', 'shop', 'tree', 'lamp', 'house', 'watertower'][i % 10], w = TAG.K[k].w * 1.16; put(x + w / 2, k, 1.16, { dy: -15, v: i % 4 }); x += w + 26; if (i % 2 === 0) put(x - 10, R.pick(['hydrant', 'postbox', 'bin', 'bench', 'phone', 'bike']), 1.05, { dy: -5 }); }
    for (let x = 40420; x < 48300; x += R(140, 230)) { const k = R.pick(['fence', 'bush', 'tree', 'fence', 'mailbox', 'sheep', 'tree', 'windmill', 'hay', 'cow']); put(x, k, 1.12, { dy: ['tree', 'windmill'].includes(k) ? -12 : -6, v: R.int(0, 3), keep: true }); } for (const [x, k] of [[41100, 'house'], [43900, 'barn'], [44120, 'silo'], [46480, 'house']]) put(x, k, 1.1, { dy: -14, keep: true });
    return out.sort((a, b) => a.x - b.x);
  },

  total: () => AL.SO.reduce((n, q) => n + q[4], 12),   // (and twelve over the clouds)
  // ---------- small helpers
  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  // a spot of the bus (its own px, up is negative) -> the level
  at(st, lx, ly) { const b = st.b, c = Math.cos(b.rot), s = Math.sin(b.rot); return [b.x + lx * c - ly * s, b.y + lx * s + ly * c]; },
  deckY(st) { return this.at(st, st.o.rx, -AL.roof)[1]; },
  // from where to where something hangs over the road, and the next one Bo comes to
  hangs(e) { const w = { light: [-124, -34], wash: [-62, 62], branch: [-140, -30] }[e.k] || [-64, 64]; return [e.x + w[0], e.x + w[1]]; },
  nextHang(st, s) { const bx = this.boAt(st)[0]; return st.ev.find(e => e.t === 's' && !e.done && this.hangs(e)[1] > bx && this.hangs(e)[0] - bx < s * st.b.vx); },
  boAt(st) { const [x] = this.at(st, st.o.rx, -AL.roof); return [x, st.o.y - 22]; },
  hurt(st, cost, x, y, k = 1) { st.gap -= cost * (st.tries > 1 ? 0.55 : 1); st.dents++; Sfx.play('trDent'); FX.hit(x, y, { k, col: '#ffe2a0' }); Cam.kick(-9 * k, 5); hitStop(0.05); },
  stunBo(st, s = 0.8, vx = -170) { const o = st.o; o.stun = s; o.run = vx; o.vy = st.b.vy - 260; o.on = false; Sfx.play('bonk'); },

  // ---------- the bus
  drive(st, dt) {
    const b = st.b, p = G.players[0], inp = st.lost || st.win ? {} : p.input, end = b.x > 48250, top = AL.PARTS[AL.part(b.x)][2] + (inp.right ? 62 : inp.left ? -120 : 0) + (b.turbo > 0 ? 265 : 0), want = end ? Math.max(0, (49010 - b.x) * 0.72) : top;
    b.vx += clamp(want - b.vx, -520 * dt * (end ? 2 : 1), (b.turbo > 0 ? 1500 : 300) * dt); const x0 = b.x; b.x += b.vx * dt;
    if (p.pendingAct) { p.pendingAct = false; if (b.cd <= 0 && !end) { b.turbo = 1.15; b.cd = 3.6; Sfx.play('trTurbo'); Cam.punch(0.05); FX.smoke(b.x - 170, b.y - 44, 10, 'rgba(255,220,180,0.8)', 14); } }
    if (b.turbo > 0) { b.turbo -= dt; if (Math.random() < dt * 60) FX.sparks(b.x - 180, b.y - 44, 1, '#ffb84a', 3.14, 0.5, 300); } if (b.cd > 0 && (b.cd -= dt) <= 0) Sfx.play('trReady');
    if (p.pendingJump) { p.pendingJump = false; b.want = 0.14; } if (b.want > 0) { b.want -= dt; if ((b.on || b.air < 0.09 + Math.min(3, st.tries) * 0.045) && !end && !b.hopped) { b.vy = -AL.hop; b.on = false; b.hopped = true; b.want = 0; b.sv = -9; Sfx.play('trHop'); FX.dust(b.x - 90, b.y, -1, 8); FX.dust(b.x + 80, b.y, 0, 6); } }
    // on the road or in the air
    const g = AL.gap(b.x), r = AL.road(b.x), rampEnd = AL.ramp(x0) > 40 && !AL.ramp(b.x);
    if (p.input.left || p.input.right || b.want > 0) st.busy = 14; else st.busy = Math.max(0, (st.busy || 0) - dt);
    if (b.on && g && b.x > g[0] + 20 && st.tries > 2 && st.busy > 0 && !rampEnd) b.want = 0.1;   // (the third time over, it hops by itself, but not for someone who isn't there)
    if (b.on) {
      if (rampEnd) { const big = b.x > 40000; b.on = false; b.vy = big ? -850 : -640; b.hopped = true; Sfx.play('stormBoing'); FX.word(big ? 'Hold on!' : 'Whoa!', b.x, b.y - 190, '#ffe08a', big ? 34 : 26); if (big) st.slowT = 1; }
      else if (g && b.x > g[0] + 26 && b.x < g[1] - 60) { b.on = false; b.vy = 60; }
      else { const vy = (r - b.y) / dt; b.vy = clamp(vy, -420, 420); b.y = r; b.air = 0; b.hopped = false; }
    }
    if (!b.on) {
      b.air += dt; b.vy += AL.G * dt; const y0 = b.y; b.y += b.vy * dt; void y0;
      const hole = g && b.x < g[1] - 62 && b.x > g[0] + 10; if (!hole && b.vy > 0 && b.y >= r && b.y < r + (g ? 60 : 150)) { const k = clamp(b.vy / 760, 0.4, 1.6); b.y = r; b.on = true; st.drop = false; b.hopped = false; b.sv = 10 * k; b.air = 0; b.twirl = 0; Sfx.play('trLand', k); FX.dust(b.x - 90, r, -1, 7); FX.dust(b.x + 80, r, 1, 7); Cam.kick(0, 7 * k); if (k > 1.1) fxShake(0.3); }
      else if (b.y > r + 60) { // (its nose against the far bank: down between the two sides)
        const q = g || AL.gap(b.x - 120) || AL.gap(b.x + 60); if (q) { const m = (q[0] + q[1]) / 2 + 14; if (!b.hit) { b.hit = 1; Sfx.play('stormThud'); Cam.kick(8, 0); FX.dust(q[1], b.y - 40, -1, 8); } b.vx *= Math.exp(-dt * 9); b.x += (Math.min(b.x, m) - b.x) * Math.min(1, dt * 14); }
        if (b.y > r + 170 && !st.lost) { FX.splash ? GALE.splash(b.x, r + 118, 1.6) : 0; this.lose(st, true); }
      }
    }
    // it leans with the road, noses down in the air, and rocks on its springs
    const a = b.on ? Math.atan2(AL.road(b.x + 70) - AL.road(b.x - 80), 150) : b.hit ? 0.5 : clamp(b.vy / 2600, -0.2, 0.26); b.rot += (clamp(a, -0.42, 0.5) - b.rot) * Math.min(1, dt * (b.on ? 16 : 4)); if (b.twirl > 0) b.twirl = Math.max(0, b.twirl - dt / 1.15);
    b.sv += (-b.sq * 260 - b.sv * 11) * dt; b.sq = clamp(b.sq + b.sv * dt, -0.7, 1); b.spin += b.vx * dt / 20;
  },
  lose(st, fell) { if (st.lost || st.win) return; st.lost = { t: fell ? 0.12 : 0, y: st.b.y, x: fell ? st.b.x : 0 }; G.falls++; st.tries++; Sfx.play(fell ? 'stormSplash' : 'trSuck'); if (!fell) fxShake(0.5); G.players.forEach(p => { p.pendingJump = p.pendingAct = false; }); },
  // the tornado has them: up, round and round, and dropped where the road was still good
  losing(st, dt) {
    const L = st.lost, b = st.b, o = st.o; L.t += dt; b.vx = L.x ? 0 : b.vx * Math.exp(-dt * 2); b.x += b.vx * dt; b.vy = 0; b.on = false; b.y -= (L.t < 0.2 ? -120 : L.x ? 860 : 560) * dt; b.rot += dt * (L.x && b.y > AL.road(L.x) - 60 ? 1.5 : 9); o.on = true; o.y = this.at(st, o.rx, -AL.roof)[1]; st.gap = Math.max(20, st.gap - 500 * dt); st.veil = clamp((L.t - 0.55) / 0.35, 0, 1);
    if (L.t > 1.05) this.restart(st, st.cp);
  },
  restart(st, i) {
    const b = st.b, x = AL.cps[i]; Object.assign(b, { x, y: AL.road(x) - 330, vx: 380, vy: 320, on: false, rot: -0.1, rv: 0, turbo: 0, cd: 0, twirl: 0, air: 1, want: 0, hopped: true }); Object.assign(st.o, { stun: 0, sw: 0, on: true, vy: 0, run: 0 }); b.hit = 0; st.o.y = this.deckY(st); st.gap = 390; st.tx = x - 390; st.lost = null; st.air = []; st.veil = 1; st.drop = false;
    for (const e of st.ev) if (e.x > x - 60) { e.done = false; e.v = null; e.fall = 0; e.thrown = false; e.sure = false; } for (const q of st.land) if (q.x > x - 300) q.rip = 0; if (st.train && x < 20800) st.train = null;
    // (out of the storm's eye: its box and its nearness are let go first, or the first pictures of the road show another place)
    Cam.lock(null); if (Cam.cfg.zoom > 0.98) Cam.cfg.zoom = Cam.cfg.min = Cam._z = 0.85; Cam.cx = x + 120; Cam.cy = AL.road(x) - 150; Cam.lx = 200; Cam.place(); G.players.forEach((p, k) => { Cam.foot[k] = AL.road(x); });
  },

  // ---------- Bo, on the roof
  roof(st, dt) {
    const o = st.o, b = st.b, p = G.players[1], inp = o.stun > 0 || st.lost ? {} : p.input, float = st.sky ? 0.32 : 1; if (o.stun > 0) o.stun -= dt; if (o.sw > 0) o.sw -= dt; if (o.cd > 0) o.cd -= dt;
    const v = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 205; o.run += (v - o.run) * Math.min(1, dt * (o.stun > 0 ? 3 : 16)); if (v) p.face = Math.sign(v); o.rx = clamp(o.rx + o.run * dt, -128, 14); const was = o.deck === undefined ? this.deckY(st) : o.deck, dy = this.deckY(st), dv = clamp((dy - was) / dt, -1200, 1200); o.deck = dy;
    if (p.pendingJump) { p.pendingJump = false; o.want = 0.12; } if (o.want > 0) { o.want -= dt; if (o.on && o.stun <= 0) { o.on = false; o.vy = st.sky ? dv * 0.6 - 190 : Math.min(dv, 0) * 0.75 - 620; o.want = 0; Sfx.play('jump', 1); } }
    if (o.on) { o.y = dy; o.vy = dv; } else { if (o.vy < -200 && !inp.jump && o.stun <= 0 && !st.sky && !this.nextHang(st, 0.6)) o.vy += 1500 * dt; o.vy += 1700 * float * dt; o.y += o.vy * dt; if (st.sky && o.y < AL.eye.y - 96) { if (o.vy < 0) o.vy -= o.vy * Math.min(1, dt * 10); if (o.y < AL.eye.y - 142) { o.y = AL.eye.y - 142; o.vy = Math.max(0, o.vy); } } /* (he stays in the picture, sign and all) */ if (o.y >= dy && o.vy >= dv - 60) { o.y = dy; if (!o.on) Sfx.play('land'); o.on = true; } }
    if (p.pendingAct) { p.pendingAct = false; if (o.cd <= 0 && o.stun <= 0) { o.wait = this.coming(st); if (!o.wait) this.swing(o); } }
    if (o.wait) { const q = o.wait; if (q.bat || q.gone || o.stun > 0 || !(st.eye ? st.eye.orb === q : st.air.includes(q))) o.wait = null; else if (this.near(st, q) < 78) { o.wait = null; this.swing(o); } }
  },
  swing(o) { o.sw = 0.24; o.cd = 0.36; Sfx.play('trSwing'); },
  near(st, q) { const [x, y] = this.boAt(st); return Math.hypot(q.x - x, q.y - y); },
  // (pressed a moment too early, the swing waits with the sign raised for what is about to come down here)
  coming(st) { if (st.eye) { const q = st.eye.orb; return q && q.t > 0.8 && Math.abs(q.x - this.boAt(st)[0]) < 74 && this.near(st, q) > 78 ? q : null; } return st.air.find(q => q.kind === 'junk' && !q.bat && q.t / q.T > 0.56 && this.near(st, q) > 78 && Math.abs(q.rx - st.o.rx) < 74) || null; },
  // throw something at the roof
  toss(st, k, kind, o = {}) { const pet = kind === 'pet', big = k === 'house' || k === 'boxcar' || k === 'cow'; const q = Object.assign({ k, kind, t: 0, T: pet ? 2.5 : 1.75, x0: -330 - Math.random() * 90, y0: -560, rx: clamp(pet ? (st.o.rx > -56 ? -112 : 0) + Math.random() * 20 - 10 : st.o.rx + (Math.random() - 0.5) * 60, -120, 6), rot: 0, vr: pet ? 1.2 : 5 + Math.random() * 3, s: pet ? 1.15 : big ? 0.72 : 1.25, x: 0, y: 0, bat: 0 }, o); st.air.push(q); return q; },
  junk(st, dt) {
    const o = st.o, b = st.b, [bx, by] = this.boAt(st), R = -AL.roof - 16;
    for (const q of st.air) {
      q.t += dt; q.rot += q.vr * dt;
      if (q.bat) { q.bat += dt; if (q.pile) { const u = Math.min(1, q.bat / 0.42), X = q.pile.x - 10, Y = AL.road(X) - 60; q.x = q.sx + (X - q.sx) * u; q.y = q.sy + (Y - q.sy) * u - Math.sin(u * 3.14) * 70; if (u >= 1) { this.burst(st, q.pile); q.gone = true; } } else { q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.bat > 1.6) q.gone = true; } continue; }
      const u = Math.min(1, q.t / q.T), w = q.kind === 'pet' ? u : u * u * 0.45 + u * 0.55; [q.x, q.y] = this.at(st, 0, 0); q.x += q.x0 + (q.rx - q.x0) * w + (q.kind === 'pet' ? Math.sin(q.t * 3) * 30 * (1 - u) : 0); q.y += q.y0 + (R - q.y0) * u * (q.kind === 'pet' ? 1 : u * 0.6 + 0.4) - (q.kind === 'pet' ? 0 : Math.sin(u * 3.14) * 70);
      const d = Math.hypot(q.x - bx, q.y - by);
      if (q.kind === 'pet') {
        if (o.sw > 0.05 && d < 70 && u > 0.7) { Object.assign(q, { t: 0, T: 1.4, x0: q.x - b.x, y0: q.y - b.y, rx: clamp(o.rx + 40, -118, 4) }); o.sw = 0; FX.word('Oops!', q.x, q.y - 40, '#ffffff', 18); Sfx.play('stormBoing'); continue; }
        if (u > 0.82 && Math.abs(q.x - bx) < 38 && Math.abs(q.y - by) < 52 && o.stun <= 0) { q.gone = true; q.ev.sure = true; st.slip.pet--; if (!q.ev.in) { q.ev.in = true; st.saved.push(q.k); } FX.word(q.k === 'granny' ? 'Why, thank you!' : 'Got you!', bx, by - 60, '#ffe08a', 24); FX.ring(bx, by, 60, '#fff2b0', 5, 0.4); FX.sparks(bx, by - 10, 14, '#ffe08a'); Sfx.play('trCatch'); const v = TAG.K[q.k] && TAG.K[q.k].say; if (v) Sfx.play(v); Cam.punch(0.03); continue; }
        if (u >= 1) { if (!q.again) { Object.assign(q, { again: true, t: 0, T: 1.15, x0: q.x - b.x, y0: R - 20, up: 1, rx: clamp(q.rx + (q.rx > -56 ? -74 : 74), -118, 4) }); q.y0 = R - 200; q.t = 0; Sfx.play('stormBoing'); FX.dust(q.x, q.y, 0, 5, 'rgba(255,255,255,0.7)'); } else { q.kind = 'gone'; st.slip.pet = 2; Object.assign(q, { bat: 0.01, vx: b.vx * 0.5, vy: -430, brolly: true }); FX.word('Whoops!', q.x, q.y - 40, '#ffffff', 18); } }
      } else {
        if (o.sw > 0.02 && u > 0.6 && d < (q.s < 1 ? 104 : 86)) {
          st.bats++; st.slip.bat--; Object.assign(q, { bat: 0.01, sx: q.x, sy: q.y, vx: b.vx + 520 + Math.random() * 260, vy: -560 - Math.random() * 180, vr: 14, pile: st.ev.find(e => e.t === 'p' && !e.done && e.x > b.x && e.x - b.x < 900) || null }); if (q.k === 'cow') { q.vy = -760; Sfx.play('stormMoo'); }
          FX.hit(q.x, q.y, { k: 0.75, col: '#fff2b0', dir: -0.6 }); FX.word(q.pile ? 'At the logs!' : ['Smack!', 'Home run!', 'Bonk!', 'Out of here!'][st.bats % 4], q.x, q.y - 46, '#ffe08a', 23); Sfx.play('trBat', 0.9 + (st.bats % 5) * 0.06); hitStop(0.06); Cam.punch(0.035); continue;
        }
        if (u >= 1) { st.slip.bat = 3; if (o.stun > 0) FX.dust(q.x, q.y, 0, 5); /* (the second of a pair glances off: one slip, one dent) */ else this.hurt(st, 62, q.x, q.y, 0.8); if (Math.abs(q.rx - o.rx) < 44 && o.y > this.deckY(st) - 40) this.stunBo(st); b.sv += 5; Object.assign(q, { bat: 0.01, vx: b.vx * 0.4, vy: -300, pile: null }); }
      }
    }
    st.air = st.air.filter(q => !q.gone);
  },
  burst(st, e) { e.done = true; const y = AL.road(e.x); Sfx.play('trSmash'); FX.boom(e.x, y - 50, 1.1); FX.shards(e.x, y - 50, 26, ['#e8c48c', '#8a5a30', '#b88450'], 460); fxShake(0.35); hitStop(0.06); FX.word('Road clear!', e.x, y - 150, '#9affb0', 24); },

  // ---------- what stands on the road
  road(st, dt) {
    const b = st.b, o = st.o, bx = this.boAt(st)[0], F = b.x + 122;
    for (const e of st.ev) {
      if (e.v) { e.v.vy += 1300 * dt; e.v.x += e.v.vx * dt; e.v.y += e.v.vy * dt; e.v.r += e.v.vr * dt; e.v.t += dt; const g0 = AL.road(e.v.x); if (e.v.vy > 0 && e.v.y > g0 && e.v.y < g0 + 40 && !AL.gap(e.v.x)) { e.v.y = g0; e.v.vy *= -0.38; e.v.vx *= 0.7; e.v.vr *= 0.6; if (e.v.vy < -60) FX.dust(e.v.x, g0, 0, 4); } /* (it tumbles along the road, not through it) */ if (e.v.t > 2.4) e.v = null; }
      if (e.done || e.x < b.x - 700 || e.x > b.x + 2300) continue; const d = e.x - b.x, ry = AL.road(e.x);
      if (e.t === 'j' || e.t === 'a') { const T = e.t === 'a' ? 2.5 : 1.75; if (d < b.vx * T && d > -200) { e.done = true; if (e.t === 'a') { if (!e.sure) { const q = this.toss(st, e.k, 'pet'); q.ev = e; if (TAG.K[e.k] && TAG.K[e.k].say) Sfx.play(TAG.K[e.k].say); } } else { this.toss(st, e.k, 'junk'); if (e.n === 2) this.toss(st, e.k, 'junk', { T: 2.35, rx: st.o.rx > -56 ? -100 : -10 }); } } }
      else if (e.t === 'o') { if (Math.abs(d) < 88 + e.w * 0.42 && b.y > ry - e.h * 0.74 && !b.on && b.y < ry - e.h * 0.3) { e.done = true; st.slip.hop--; b.vy = Math.min(b.vy, -330); b.sv += 5; Sfx.play('stormBoing'); FX.word('Phew!', b.x + 150, b.y - 96, '#ffffff', 22); FX.dust(b.x - d * 0.4, b.y, 0, 7); e.v = { x: e.x, y: ry, vx: 120, vy: -260, r: 0, vr: 3, t: 0 }; if (e.k === 'cow') Sfx.play('stormMoo'); }   // (the wheels just touch it: no dent)
        else if (Math.abs(d) < 88 + e.w * 0.42 && b.y > ry - e.h * 0.74) { e.done = true; st.slip.hop = 2; this.hurt(st, 92, e.x, ry - e.h * 0.5, 1.1); b.vx *= 0.52; b.sv += 6; e.v = { x: e.x, y: ry, vx: 330 + Math.random() * 160, vy: -620, r: 0, vr: 6, t: 0 }; if (e.k === 'cow') Sfx.play('stormMoo'); else FX.shards(e.x, ry - 30, 12, ['#e8c06a', '#8a5a30', '#c8c8d0'], 320); } else if (d < -120 && !e.over) { e.over = true; st.slip.hop--; } }
      else if (e.t === 'g') {
        if ((e.k === 'boxcar' || e.k === 'house') && !e.fall && d < 1150) { e.fall = 0.01; Sfx.play('stormWhoosh'); if (e.k === 'house') st.wide = 1.8; } if (e.fall > 0 && e.fall < 1) { e.fall = Math.min(1, e.fall + dt / 0.8); if (e.fall >= 1) { Sfx.play('trBarn'); fxShake(0.6); Cam.kick(0, 14); for (const s of [-1, 1]) FX.dust(e.x + s * 120 + (e.k === 'house' ? 235 : 0), ry, s, 14); } }
        if (F > e.x - 6 && d > -60) { e.done = true; const t = b.turbo > 0; Sfx.play('trSmash'); FX.shards(e.x + 10, ry - 70, t ? 30 : 16, e.k === 'gate' ? ['#d8402c', '#fff2d8', '#c08a50'] : e.k === 'boxcar' ? ['#a8483a', '#7a5434', '#d88a6a'] : ['#c8402c', '#fff2dc', '#8a5630'], t ? 640 : 380); FX.smoke(e.x, ry - 60, 9, 'rgba(230,214,190,0.8)', 16); if (t) { hitStop(0.05); Cam.punch(0.06); st.gap += 34; FX.word('Crash!', e.x, ry - 180, '#ffe08a', 28); } else { b.vx *= 0.34; this.hurt(st, 96, e.x, ry - 60, 1.2); } }
      } else if (e.t === 'p') { if (!e.thrown && d < b.vx * 1.75 + 400) { e.thrown = true; this.toss(st, 'tyre', 'junk', { s: 1.5, rx: clamp(st.o.rx, -100, -10) }); } if (F > e.x - 40 && d > -60) { e.done = true; b.vx *= 0.3; this.hurt(st, 120, e.x - 20, ry - 60, 1.4); FX.shards(e.x, ry - 50, 22, ['#e8c48c', '#8a5a30', '#b88450'], 380); } }
      else if (e.t === 's') { const [x0, x1] = this.hangs(e); if (bx > x0 && bx < x1 && !e.hit) { const over = ry - o.y; if (over < (o.on ? 148 : 126) && over > 90 && o.stun <= 0) { e.hit = true; e.done = true; st.slip.jump = 2; this.hurt(st, 40, bx, o.y - 20, 0.7); this.stunBo(st, 0.7, -260); if (e.k === 'wash') FX.word('My laundry!', bx, o.y - 80, '#ffffff', 20); } } else if (bx > x1 + 10) { e.done = true; st.slip.jump--; } }
      else if (e.t === 'w') { if (d < 14) { e.done = true; b.on = false; b.vy = -1060; b.hopped = true; b.twirl = 1; b.air = 0; Sfx.play('trWhirl'); FX.word('Wheeee!', b.x, b.y - 200, '#ffffff', 32); if (o.on) o.vy = -900; } }
      else if (e.t === 'r') { if (d < -200) e.done = true; }
      else if (e.t === 'sign' && d < -700) e.done = true;
    }
    // balloons pop when the bus or Bo gets there
    const [hx, hy] = this.boAt(st); for (const q of st.so) if (!q.by && q.x < b.x + 180 && q.x > b.x - 210) { if ((q.x > b.x - 156 && q.x < b.x + 132 && q.y > b.y - 128 && q.y < b.y + 8) || Math.hypot(q.x - hx, q.y - hy) < 42) this.pop(st, q); }
    // weather
    if ((st.boltT -= dt) < 0) { st.boltT = 3.4 + Math.random() * 4; if (st.part < 4) { st.bolts.push({ x: b.x + 200 + Math.random() * 700, t: 0, s: Math.floor(Math.random() * 9) }); Lumen.flash('#dfeaff', 0.3); Sfx.play('stormThunder'); } } for (const q of st.bolts) q.t += dt; st.bolts = st.bolts.filter(q => q.t < 0.5);
  },
  pop(st, q) { q.by = 1; st.got++; st.combo = G.time - (st.popT || -9) < 0.8 ? Math.min(8, (st.combo || 0) + 1) : 0; st.popT = G.time; Pickups._c = st.combo; Sfx.play('coin'); FX.glint(q.x, q.y); FX.shards(q.x, q.y, 4, ['#ff7a64', '#fff2e4'], 150); FX.word('+1', q.x, q.y - 14, C.gold, 15); },

  // the tornado keeps its distance: that is how they are doing
  chase(st, dt) {
    const b = st.b; st.gap = Math.min(st.gap + (b.x > 47300 ? 160 : b.turbo > 0 ? 70 : 24) * dt, b.x > 47300 ? 900 : 400); const want = b.x - Math.max(60, st.gap); st.tx += clamp(want - st.tx, -300 * dt, 760 * dt); if (b.x - st.tx > 900) st.tx = b.x - 900; if (st.gap < 122 && !st.die) this.lose(st);
    for (const q of st.land) if (!q.rip && !q.keep && q.x < st.tx + 175 && q.x > st.tx - 500) { q.rip = 0.001; const big = TAG.K[q.k] && TAG.K[q.k].m > 9; if (big) { Sfx.play('trBarn'); fxShake(0.25); FX.dust(q.x, AL.road(q.x), 0, 10); FX.shards(q.x, AL.road(q.x) - 60, 14, ['#c8402c', '#fff2dc', '#8a5630'], 420); } } else if (q.rip) q.rip += dt;
    if ((st.roarT -= dt) < 0 && !st.die) { st.roarT = 1.5; Sfx.play('trRoar', clamp(1.25 - st.gap / 400, 0.2, 1)); } if (st.gap < 210 && Math.random() < dt * 4) fxShake(0.12);
    // the freight train on the other line, picked up one wagon after the other
    if (b.x > 20650 && b.x < 27600 && !st.train) { st.train = { x: b.x + 520, t: 0, up: [] }; Sfx.play('trTrain'); } const n = st.train; if (n) { n.t += dt; n.x += (b.vx - 34) * dt; for (let i = 0; i < 9; i++) { const X = n.x - 205 - i * 118; if (!n.up[i] && X < st.tx + 210) { n.up[i] = 0.001; Sfx.play('ttSnap'); } if (n.up[i]) n.up[i] += dt; } }
  },

  // ---------- up into it
  sucked(st, dt) {
    const b = st.b, L = st.flowT; b.vx *= Math.exp(-dt * 0.5); b.x += b.vx * dt * 0.7; st.gap = Math.max(-20, st.gap - 330 * dt); st.tx = b.x - st.gap; b.on = false; if (L > 1) { b.vy = -120 - (L - 1) * 420; b.y += b.vy * dt; b.rot += dt * (0.8 + (L - 1) * 2.4); } else { b.y = AL.road(b.x) - Math.max(0, L - 0.4) * 60; b.rot = Math.sin(L * 30) * 0.05; }
    b.spin += 9 * dt; for (const q of st.land) if (!q.rip && Math.abs(q.x - b.x) < 700) q.rip = 0.001; else if (q.rip) q.rip += dt; st.veil = clamp((L - 2.2) / 0.5, 0, 1);
    if (L > 2.75) { const E = AL.eye; st.flow = 'eye'; st.flowT = 0; st.air = []; Object.assign(b, { x: E.x, y: E.y + 190, vx: 0, vy: -260, rot: -0.5, twirl: 0, turbo: 0, cd: 0 }); st.o.y = this.deckY(st); st.o.deck = undefined; st.o.on = true; st.o.stun = 0; st.eye = { n: 0, orb: null, orbT: 1.2, lit: [], rise: 0, out: 0, k: 0, zap: 0, w: [['car', -150, 0, 1.05], ['rowboat', 10, 2.1, 1.12], ['cow', 128, 4.2, 0.98], ['boxcar', -40, 5.4, 1.2]].map(([k, y, a, sp]) => ({ k, y, a, sp, cd: 0, r: a })) }; Cam.cx = E.x; Cam.cy = E.y; Cam.place(); HUD.chapter('Inside!', 'Bo: bat the probes to the wall'); Sfx.play('trWhirl'); }
  },
  NODES: [[-330, -150], [318, -96], [-392, 20], [380, 72], [-236, -214], [236, -205]],
  inside(st, dt) {
    const b = st.b, E = AL.eye, y = st.eye, p = G.players[0], inp = b.twirl > 0 ? {} : p.input, ax = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), ay = (inp.down ? 1 : 0) - (inp.up || inp.jump ? 1 : 0); y.rise += (y.out ? 900 : 60) * dt; p.pendingJump = false;
    b.vx += (ax * 330 - b.vx * 1) * Math.min(1, dt * 4.2); b.vy += (ay * 300 + Math.sin(st.t * 2.1) * 26 - b.vy) * Math.min(1, dt * 4.2); b.x += b.vx * dt; b.y += b.vy * dt; const X = E.x + 250, Y0 = E.y - 14, Y1 = E.y + 215; if (Math.abs(b.x - E.x) > 250) { b.x = clamp(b.x, E.x - 250, X); b.vx = 0; } if (!y.out) { if (b.y < Y0) { b.y = Y0; b.vy = Math.max(0, b.vy); } if (b.y > Y1) { b.y = Y1; b.vy = Math.min(0, b.vy); } }
    b.rot += (clamp(b.vx / 1500, -0.2, 0.2) + Math.sin(st.t * 1.7) * 0.06 - b.rot) * Math.min(1, dt * 5); if (b.twirl > 0) b.twirl = Math.max(0, b.twirl - dt / 0.7); b.spin += dt * 7; b.on = false; b.sq = 0; if (b.cd > 0) b.cd -= dt; if (b.turbo > 0) b.turbo -= dt; if (y.zap > 0) y.zap -= dt;
    // wrecks go round: behind them first, small and grey, then right past their noses
    for (const w of y.w) { w.a += w.sp * dt; w.r += dt * 1.6; if (w.cd > 0) w.cd -= dt; const z = Math.sin(w.a); w.x = E.x - Math.cos(w.a) * 545; w.z = z; w.Y = E.y + w.y + z * 30; if (z > 0.62 && w.cd <= 0 && !y.out && Math.abs(w.x - b.x) < 128 && w.Y > b.y - 122 && w.Y - 40 < b.y) { w.cd = 1.5; b.twirl = 1; b.vy = w.y > b.y - E.y - 60 ? -300 : 300; st.dents++; Sfx.play('trDent'); FX.hit(w.x, w.Y - 30, { k: 1 }); Cam.kick(10, 6); this.stunBo(st, 0.45, 80); if (y.orb) { y.orb = null; y.orbT = 1; } } }
    // a probe pops out of the hatch, Bo sends it to the wall
    const o = st.o; if (!y.orb && !y.out && y.n < 6 && (y.orbT -= dt) < 0) { y.orb = { rx: -115 + Math.random() * 110, h: 0, v: -330, t: 0 }; Sfx.play('ifPop', 1.4); }
    const q = y.orb; if (q) { q.t += dt; q.v = Math.min(q.v + 400 * dt, 190 - Math.min(4, y.miss || 0) * 30); q.h += q.v * dt;   // (it floats down, slower after every miss)
      const [ox, oy] = this.at(st, q.rx, -AL.roof - 14 + q.h); q.x = ox; q.y = oy; const [bx, by] = this.boAt(st); if (o.sw > 0.02 && Math.hypot(ox - bx, oy - by) < 84) { const N = this.NODES[y.n]; y.lit.push({ x: N[0], y: N[1], sx: ox - E.x, sy: oy - E.y, t: 0 }); y.n++; y.orb = null; y.orbT = 0.55; FX.hit(ox, oy, { k: 0.7, col: '#b8f4ff' }); FX.word(6 - y.n ? String(6 - y.n) + ' to go' : 'All six!', bx, by - 60, '#c8f8ff', 24); Sfx.play('trBat', 1.2); hitStop(0.05); } else if (q.h > 4 && q.v > 0) { y.orb = null; y.orbT = 0.5; y.miss = (y.miss || 0) + 1; Sfx.play('stormBoing'); } }
    for (const l of y.lit) { const was = l.t; l.t += dt; if (was < 0.5 && l.t >= 0.5) { Sfx.play('trProbe', y.lit.indexOf(l)); Lumen.flash('#c8f4ff', 0.22); y.zap = 0.45; FX.ring(E.x + l.x, E.y + l.y, 90, '#aef4ff', 6, 0.5); FX.sparks(E.x + l.x, E.y + l.y, 18, '#c8f8ff'); fxShake(0.15); } }
    // all six sing: turbo, and out at the top
    if (y.n >= 6 && !y.out && y.lit[5].t > 0.8 && p.pendingAct) { y.out = 0.01; b.turbo = 2; Sfx.play('trTurbo'); Sfx.play('trOut'); Cam.punch(0.1); fxShake(0.4); } p.pendingAct = false;
    if (y.out) { y.out += dt; y.k = Math.min(1, y.k + dt / 1.5); b.vy = -140 - y.out * 330; b.x += (E.x - b.x) * Math.min(1, dt * 3); st.veil = clamp((y.out - 1.05) / 0.45, 0, 1); if (y.out > 1.55) this.above(st); }
  },
  above(st) { const E = AL.eye, b = st.b; st.flow = 'sky'; st.flowT = 0; st.sky = { t: 0, so: [] }; st.eye = null; Object.assign(b, { x: E.x - 150, y: E.y + 400, vx: 60, vy: 0, rot: -0.35, twirl: 0, turbo: 0.6, cd: 0 }); for (let i = 0; i < 12; i++) { const a = Math.PI * (0.06 + 0.88 * i / 11), q = { x: E.x - Math.cos(a) * 245 + 20, y: E.y + 118 - Math.sin(a) * 260, by: 0, sky: true }; st.sky.so.push(q); } st.so.push(...st.sky.so); st.o.y = this.deckY(st); st.o.deck = undefined; Cam.cx = E.x; Cam.cy = E.y; Cam.place(); Sfx.play('trOut'); },
  aloft(st, dt) {
    const b = st.b, E = AL.eye, s = st.sky, p = G.players[0], inp = p.input; s.t += dt; const u = s.t, y0 = b.y, x0 = b.x; b.y = E.y + 430 - 420 * u + 97 * u * u; b.x = clamp(b.x + (62 + ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 130) * dt, E.x - 300, E.x + 300); b.vx = (b.x - x0) / dt; b.vy = (b.y - y0) / dt; b.rot += (clamp(b.vy / 1500, -0.3, 0.42) - b.rot) * Math.min(1, dt * 3); b.spin += dt * 3; if (b.turbo > 0) b.turbo -= dt; G.players.forEach(q => { q.pendingAct = false; }); p.pendingJump = false;
    const [hx, hy] = this.boAt(st); for (const q of s.so) if (!q.by && ((Math.abs(q.x - b.x) < 150 && q.y > b.y - 140 && q.y < b.y + 20) || Math.hypot(q.x - hx, q.y - hy) < 46)) this.pop(st, q);
    st.veil = u > 4 ? clamp((u - 4) / 0.5, 0, 1) : clamp(1 - u / 0.4, 0, 1);
    if (u > 4.6) { st.flow = 'road'; st.sky = null; for (const q of s.so) if (!q.by) q.by = 2; st.cp = AL.cps.indexOf(40300); this.restart(st, st.cp); b.y = AL.road(b.x) - 620; b.vy = 260; st.drop = true; st.gap = 400; st.tries = 0; HUD.chapter('Home!', 'It is raining everything'); Sfx.play('trHonk'); }
  },

  // ---------- the tick
  step(dt) {
    const st = G.mst, b = st.b; st.t += dt; if (st.veil > 0 && !st.lost && (st.flow === 'road' || (st.flow === 'eye' && !st.eye.out))) st.veil = Math.max(0, st.veil - dt * 2.6); if (st.wide > 0) st.wide -= dt; st.flowT = (st.flowT || 0) + dt;
    if (st.flow === 'road') {
      if (st.lost) this.losing(st, dt);
      else {
        this.drive(st, dt); this.roof(st, dt); this.junk(st, dt); this.road(st, dt); this.chase(st, dt);
        const n = AL.cps[st.cp + 1]; if (n && b.x > n && !(n > 39000 && b.x < 39000)) { st.cp++; st.tries = 0; }
        if (b.x > 36450 && b.x < 39000) { st.flow = 'up'; st.flowT = 0; Sfx.play('trSuck'); fxShake(0.5); st.wide = 2.6; FX.word('It’s got us!', b.x, b.y - 210, '#ffffff', 32); G.players.forEach(p => { p.pendingJump = p.pendingAct = false; }); }
        if (b.x > 47900 && !st.die) { st.die = 0.01; Sfx.play('trPop'); st.wide = 3.4; } if (st.die) st.die += dt; if (b.x > 48300 && this.say(st, 'skid')) Sfx.play('trSkid');
        if (b.x > 48985 || (b.x > 48800 && b.vx < 40)) { if (!st.win) { st.win = 0.01; Sfx.play('stormCheer'); Sfx.play('trHonk'); confetti(b.x, b.y - 150, 60); } } if (st.win && (st.win += dt) > 1.5) { G.players.forEach(p => { p.pendingAct = p.pendingJump = false; }); levelClear(); return; }
      }
    } else { if (st.flow === 'up') this.sucked(st, dt); else if (st.flow === 'eye') { this.inside(st, dt); this.roof(st, dt); } else if (st.flow === 'sky') { this.aloft(st, dt); this.roof(st, dt); } if (st.flow === 'up') { st.o.on = true; st.o.y = this.deckY(st); st.o.deck = undefined; } }
    this.events(st, dt); this.seat(st, dt); if (!G.manual) G.slow = st.slowT > 0 ? 0.45 : st.sky && st.sky.t > 1.4 && st.sky.t < 2.6 ? 0.6 : 1; if (st.slowT > 0) st.slowT -= dt * 1.4;
  },
  idle(dt) { const st = G.mst; if (st.b) this.seat(st, dt); },
  // chapters, light, the camera
  events(st) {
    const x = st.b.x, k = st.flow === 'road' || st.flow === 'up' ? AL.part(x) : -1; if (k >= 0 && k !== st.part) { st.part = k; const N = [['Tornado Alley', 'Keep ahead of it!'], ['Into the corn', 'The road is gone'], ['The long trestle', 'Mind the holes'], ['Main Street', 'Look out above'], null][k]; if (N) HUD.chapter(...N); }
    const L = st.flow === 'eye' ? 'eye' : st.flow === 'sky' ? 'above' : AL.PARTS[Math.max(0, k)][1]; if (st.look !== L) { st.look = L; Lumen.look(ALLEY.LOOK[L].light); }
    const f = Cam.cfg; f.leash = false; if (st.flow === 'eye' || st.flow === 'sky') { const E = AL.eye; f.zoom = f.min = 1; Cam.lock({ x: E.x - W / 2, y: E.y - H / 2, w: W, h: H }); } else { Cam.lock(null); const z = st.b.x > 48200 ? 0.98 : st.wide > 0 ? 0.62 : 0.85; f.zoom += (z - f.zoom) * 0.02; f.min = f.zoom; f.look = st.b.x > 48200 ? 30 : 142; Cam.lead = st.drop ? { x: st.b.x + 60, y: AL.road(st.b.x) } : st.b.x > 48500 ? { x: Math.min(49430, st.b.x + 700), y: AL.R - 60 } : null; f.y = 0.66; }
  },
  // the engine's two heroes sit where the drawing puts them (the camera, the HUD and the arrows go by them)
  seat(st) {
    const b = st.b, o = st.o, [p, q] = G.players, a = this.at(st, 57, -46), c = this.at(st, o.rx, -AL.roof); Object.assign(p, { x: a[0] - 11, y: a[1] - 26, vx: b.vx, vy: b.vy, grounded: b.on, alive: true, hide: true, jumping: false, stun: 0, face: 1 }); st.hideMarks = true; Object.assign(q, { x: c[0] - 11, y: o.y - 26, vx: b.vx, vy: o.vy, grounded: o.on && b.on, alive: true, hide: true, jumping: false, stun: 0 });
  },
};

/* ---------- drawing ---------- */
Object.assign(MODES.tornadorun, {
  // the tornado in each place
  TOR: { farm: { pal: 'storm', foot: 104, top: 760, lean: 230, dust: 'rgba(150,130,92,0.9)' }, corn: { pal: 'pip', foot: 112, top: 780, lean: 240, dust: 'rgba(196,140,84,0.9)' }, rail: { pal: 'bo', foot: 96, top: 760, lean: 230, dust: 'rgba(186,204,214,0.85)' }, main: { pal: 'night', foot: 124, top: 860, lean: 250, dust: 'rgba(120,112,140,0.9)' }, home: { pal: 'pip', foot: 70, top: 420, lean: 200, dust: 'rgba(220,180,130,0.85)' } },
  H: 780,
  place(st) { return AL.PARTS[Math.max(0, st.part)][1]; },
  backdrop() {
    const st = G.mst, t = G.clock; if (st.flow === 'eye') { ALLEY.eye(t, st.eye.k, st.eye.rise); return true; }
    if (st.flow === 'sky') { Backdrop.draw('w33above'); this.hole(st, t); return true; }
    const V = Cam.view(), was = Cam.y; Cam.y = Cam.mapH() - H / Cam.z - (26 + (AL.R - 60 - (V.y + V.h * 0.7)) * 0.3); Backdrop.draw(ALLEY.LOOK[this.place(st)].scene); Cam.y = was;
    for (const q of st.bolts) { const X = Cam.sx(q.x) * 0.9; if (q.t < 0.34 && (q.t * 20 | 0) % 3 !== 1) this.bolt(X, -10, 330 + q.s * 4, q.s, 1 - q.t * 2); }
    return true;
  },
  softOf(q, u) { GALE.soft(q, u); },
  // a bolt on the screen, from the cloud down to the far fields
  bolt(x, y, h, seed, a) { ctx.globalAlpha *= clamp(a * 1.4, 0, 1); GALE.put(ALLEY.bolt(seed % 4), x, y, h / 340, 0, h / 340 * (seed & 4 ? -1 : 1)); ctx.globalAlpha = 1; },
  // the mouth of the tornado from above, in the sea of clouds
  hole(st, t) { const u = st.sky.t, k = clamp(1.15 - u * 0.12, 0.4, 1), s = GALE.swirl('bo'), X = W / 2 - 60 - u * 24, Y = 474 + u * 12; ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.27); const g = ctx.createRadialGradient(0, 0, 40, 0, 0, 400 * k); g.addColorStop(0, 'rgba(60,44,96,0.9)'); g.addColorStop(0.6, 'rgba(120,96,130,0.6)'); g.addColorStop(1, 'rgba(240,190,170,0)'); ctx.fillStyle = g; circle(0, 0, 400 * k); ctx.fill(); ctx.save(); ctx.rotate(t * 2.2); GALE.put(s, 0, 0, 330 * k / 119); ctx.restore(); ctx.restore(); const K = GALE.dust('#e2c4bc'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * 1.6, z = Math.sin(a); ctx.globalAlpha = 0.9; GALE.put(GALE.puff(i % 5, K), X + Math.cos(a) * 335 * k, Y + z * 90 * k + 14, (0.9 + z * 0.35) * k * 1.5, 0, (i & 1 ? 1 : -1) * (0.9 + z * 0.35) * k * 1.5); } ctx.globalAlpha = 1; },

  // what only comes up later, for the background painters: whatever flies, each part's lid of cloud, the twisters, the eye, the sky above
  pictures() {
    const st = G.mst, air = new Set(['plank', 'tin', 'tyre', 'hen', 'crate', 'chair', 'sheep', 'mailbox', 'pumpkin', 'duck', 'bike', 'fence', 'car0', 'car1', 'rowboat', 'cow', 'boxcar0', 'boxcar1', 'boxcar2', 'bath', 'house', 'hay', 'tree']), add = (k, v) => { if (TAG.K[k] && k !== 'corn') air.add(k + (v || 0) % (TAG.K[k].v || 1)); };
    for (const q of st.land) add(q.k, q.v); for (const e of st.ev) add(e.k, 0); for (const q of air) { const [, k, v] = /^([a-z]+)(\d*)$/.exec(q); for (const up of [true, false]) TAG.sprite(k, +v || 0, up); }
    ALLEY.ready(); ALLEY.track(); for (const n of ['farm', 'corn', 'rail', 'main', 'home']) ALLEY.lid(n); TAG.sprite('engine'); FUNNEL.ready('storm', true); FUNNEL.ready('bo'); GALE.folk.all(); for (let i = 0; i < 8; i++) GALE.scrap(i);
    const dust = Object.values(this.TOR).map(o => o.dust).concat('rgba(230,214,190,0.85)', '#d9dcd8', '#e2c4bc'); for (const c of dust) for (let i = 0; i < 5; i++) GALE.puff(i, GALE.dust(c)); GALE.softs(dust.concat('rgba(255,220,180,0.8)', 'rgba(183,185,178,0.75)', 'rgba(110,100,112,0.65)', 'rgba(70,62,78,0.7)')); ALLEY.eye(0, 1, 0);
    GALE.scout(this, ['w33corn', 'w33rail', 'w33main', 'w33home', 'w33above'], see => see({ b: Object.assign({}, st.b, { x: 48900 }) }, 49240, AL.land(49240) - 160));
  },

  back() {
    const st = G.mst; if (st.flow === 'eye' || st.flow === 'sky') return; const V = Cam.view();
    if (st.train && V.x + V.w > 20000 && V.x < 27000) this.freight(st);
    for (const [a, b, kind] of AL.IN) if (V.x < b + 60 && V.x + V.w > a - 60) { const y = AL.land((a + b) / 2) + 34, x0 = kind === 'barn' ? Math.max(a, st.tx + 70) : a; if (x0 < b) ALLEY.tile(kind, x0, b, y); }
  },
  freight(st) {
    const n = st.train, y = x => AL.land(x) - 92, V = Cam.view(); ctx.save(); for (let x = Math.floor(V.x / 260) * 260; x < V.x + V.w + 200; x += 260) if (x > 20000 && x < 26500 && x > st.tx - 60) ALLEY.put('pier', x, y(x) + 16, { s: 0.62 }); const a = Math.max(19700, V.x - 20, st.tx - 40), b = Math.min(26900, V.x + V.w + 20), sp = ALLEY.track(); for (let x = Math.floor(a / 130) * 130; x < b; x += 130) blitSprite(sp, x, y(x));
    for (let i = 8; i >= 0; i--) { const X = n.x - 205 - i * 118, u = n.up[i] || 0; if (u > 3) continue; if (!u) TAG.draw('boxcar', X, y(X), { s: 0.8, v: i % 3 }); else { const p = this.orbit(st, { x: X, a: i * 0.7, dy: -90 }, u); TAG.draw('boxcar', p.x, p.y, { s: 0.8 * p.s, rot: p.rot * 0.6, v: i % 3 }); } } if (n.x < 27100) { TAG.draw('engine', n.x - 70, y(n.x), { s: 0.8 }); const K = GALE.dust('#d9dcd8'); for (let i = 0; i < 7; i++) { const u = (n.t * 0.9 + i / 7) % 1; ctx.globalAlpha = 0.9 * (1 - u * u); GALE.put(GALE.puff(i % 5, K), n.x - 14 - u * 250, y(n.x) - 88 - u * 52, 0.3 + u * 0.75, 0); } } ctx.restore();
  },
  // where something that was torn off is, u seconds later: round and round and up
  orbit(st, q, u) { const o = this.TOR[this.place(st)], y0 = AL.road(st.tx), v = clamp(u * 0.3, 0, 1), P = FUNNEL.at(v * 0.86, st.tx, y0, this.H, G.clock, o), a = (q.a || 0) + 2.2 - u * (5.4 - v * 2), R = P.r * 1.16 + 40 * (1 - v), k = clamp(u / 0.55, 0, 1), e = k * k * (3 - 2 * k), X = P.x + Math.cos(a) * R, Y = P.y + Math.sin(a) * R * 0.24 - 20; return { x: q.x + (X - q.x) * e, y: AL.land(q.x) + (q.dy || 0) + (Y - AL.land(q.x)) * e, s: 1 - v * 0.42, rot: u * 3.4 * (q.a > 3 ? 1 : -1) * e, front: Math.sin(a) > 0, a: clamp((1 - v) * 5, 0, 1) }; },

  /* the land: the road is a band along the top of it, seen a little from above */
  lands(st) {
    if (st.slopes) return st.slopes; const out = [], cuts = [...AL.gaps, AL.deck].sort((a, b) => a[0] - b[0]), segs = []; let x = -Infinity; for (const [a, b] of cuts) { if (a > x) segs.push([x, a]); x = Math.max(x, b); } segs.push([x, Infinity]);
    // (the sky changes in the middle of a tunnel, where nobody sees it; the ground at the way in, where a floor may change)
    const from = AL.PARTS.map(([a]) => (AL.IN.find(q => q[0] < a && q[1] > a) || [a])[0]); AL.PARTS.forEach(([, name], i) => { const a = from[i], b = i < from.length - 1 ? from[i + 1] : Infinity, L = ALLEY.LOOK[name];
      for (const [p, q] of segs) if (q > a && p < b) out.push(Slope.make({ f: X => AL.land(X), x0: p, x1: q, from: a - (i ? 0 : 9e5), to: b, look: L.land, depth: 330, deco: ALLEY.road(p, q, name), id: 'al' + out.length })); });
    return (st.slopes = out);
  },
  // the broken ends of the land on both sides of every gap, and of the canyon
  banks(st, V) { const put = (x, s) => { if (x > V.x - 60 && x < V.x + V.w + 60) ALLEY.edge(x, AL.land(x), s, AL.PARTS[AL.part(x)][1]); }; for (const [a, b] of AL.gaps) { if (a < AL.deck[0] || a > AL.deck[1]) put(a, 1); if (b < AL.deck[0] || b > AL.deck[1]) put(b, -1); } put(AL.deck[0], 1); },
  deckDraw(st) {
    const V = Cam.view(), [a, b] = AL.deck; if (V.x > b || V.x + V.w < a) return; const x0 = Math.max(a, V.x - 60), x1 = Math.min(b, V.x + V.w + 60);
    for (let x = Math.ceil((x0 - 100) / 240) * 240; x < x1 + 100; x += 240) if (x > a - 20 && x < b && !AL.gap(x)) { const u = st.tx - 20 - x, fall = u > 0 ? u * u * 0.004 : 0; if (fall < 700) ALLEY.put('pier', x, AL.land(x) + 30 + fall, { rot: fall ? -fall * 0.0006 : 0 }); }
    for (let k = Math.floor(x0 / 30); k * 30 < x1; k++) { const x = k * 30; if (x < a || x > b - 20 || AL.gap(x + 15)) continue; const u = st.tx + 110 - x - (hash(k, 3) % 60), y = AL.land(x); if (u <= 0) ALLEY.put('deck', x, y); else { const T2 = u / 500; if (T2 < 1) ALLEY.put('deck', x - T2 * 40, y + T2 * T2 * 620 - T2 * (hash(k, 9) % 130), { rot: T2 * ((hash(k, 5) % 7) - 3) }); } }
    for (const g of AL.gaps) if (g[0] > a && g[0] < b) for (const [x, s] of [[g[0], 1], [g[1], -1]]) if (x > V.x - 90 && x < V.x + V.w + 90 && x < b - 20) ALLEY.stump(x, AL.land(x), s);
  },
  water(st) {
    const V = Cam.view(), t = G.clock; for (const g of AL.gaps) if (!(g[0] > 19000 && g[0] < 26000) && g[1] + 40 > V.x && g[0] - 40 < V.x + V.w) {
      const y = AL.land(g[0]) + 118, town = g[0] === 33300, K = GALE.K[town ? 'town' : 'creek'], X = (g[0] + g[1]) / 2; GALE.water(g[0] - 40, g[1] + 40, x => y + Math.sin(x * 0.05 + t * 3) * 4 + Math.sin(x * 0.11 - t * 4) * 2, V.y + V.h + 20, t, K, { flow: 90, size: 8 });
      if (town) { const h = 170 + 16 * Math.sin(t * 5); ctx.save(); ctx.translate(0, y * 2); ctx.scale(1, -1); QWater.fall(X, y, y + h, 34, t, K, { splash: false }); ctx.restore(); for (let i = 0; i < 9; i++) QWater.foam(X + (i - 4) * 9 + Math.sin(t * 9 + i * 2) * 3, y - h + Math.abs(i - 4) * 8 + Math.sin(t * 11 + i) * 5, 15 - Math.abs(i - 4) * 1.4, i, K, 1, Math.sin(t * 4 + i) * 0.3); GALE.spray(X, y - h + 10, 90, 60, t, K, 22); QWater.splash(X, y, 70, t, K); }   // (a water pipe that burst)
    }
  },
  // the whole tornado: cloud over it, the turning tube, what flies round it
  tornado(st, t) {
    const V = Cam.view(), name = this.place(st), o = this.TOR[name], d = st.die, x = st.tx, y = AL.road(x); if (x + 900 < V.x || d > 4.5) return; ctx.save();
    for (const [a, b, kind] of AL.IN) if (kind !== 'barn' && x > a - 700 && x < b + 100 && V.x < b + 30 && V.x + V.w > a) { ctx.beginPath(); ctx.rect(V.x - 50, V.y - 50, Math.max(0, a - V.x + 40), V.h + 100); ctx.rect(b, V.y - 50, Math.max(0, V.x + V.w + 50 - b), V.h + 100); ctx.clip(); }
    const k = d ? clamp(1 - d / 3.6, 0, 1) : 1, grow = st.part === 0 && st.b.x < 2000 ? clamp((st.t - 0.4) / 2.2, 0, 1) : 1, foot = o.foot * (0.3 + 0.7 * k) * (0.25 + 0.75 * grow), top = o.top * (0.35 + 0.65 * k), lift = grow < 1 ? (1 - grow) * (1 - grow) * this.H * 0.9 : d ? (1 - k) * 260 : 0, F = Object.assign({}, o, { foot, top, snake: d ? 60 + d * 20 : 22, spin: 1.35, wide: true });
    // the lid of cloud it hangs from
    if (V.y < y - this.H + 260) { const sp = ALLEY.lid(name), cx = x + o.lean, cy = y - this.H; for (const [e, m, dx] of [[-1, 0.92, 60], [1, 1, 0]]) { ctx.globalAlpha = k * (e < 0 ? 0.85 : 1); GALE.put(sp, cx + dx * Math.sin(t * 0.7) + 14 * Math.sin(t * 0.9 * e), cy + 8 - (e < 0 ? 46 : 0), m, 0, e * m * (1 + 0.03 * Math.sin(t * 1.3))); } ctx.globalAlpha = 1; }
    for (const q of st.land) if (q.rip) { const p = this.orbit(st, q, q.rip); if (p.a > 0 && !p.front) this.thing(q, p); }
    ctx.save(); if (lift) { ctx.beginPath(); ctx.rect(V.x - 60, V.y - 60, V.w + 120, y - lift - V.y + 60); ctx.clip(); } ctx.globalAlpha = k; FUNNEL.bits(x, y, this.H, t, Object.assign({}, F, { n: 26, s: 1.7 })); FUNNEL.draw(x, y, this.H, t, F); FUNNEL.bits(x, y, this.H, t, Object.assign({}, F, { n: 26, s: 2, front: true })); ctx.restore();
    if (grow > 0.7 && k > 0.2) { ctx.globalAlpha = k; FUNNEL.skirt(x, y + 14, foot * 1.5, t, { col: o.dust, n: 15, k: 1.5 }); }
    ctx.restore();
    // (a tunnel's mouth stands in front of it until it has come out: otherwise it ends in a straight line in the middle of the rock)
    for (const [a, b, kind] of AL.IN) if (kind !== 'barn' && x > a - 700 && x < b + 100) for (const X of [a, b]) if (X > V.x - 100 && X < V.x + V.w + 100) ALLEY.put('mouth-' + kind, X, AL.land(X) + 8);
  },
  thing(q, p) { if (q.k === 'corn') { if (Math.floor(q.x / 64) % 3 === 0) ALLEY.put('corn', p.x, p.y, { s: q.s * p.s * 0.62, rot: p.rot, a: p.a }); } else TAG.draw(q.k, p.x, p.y, { s: q.s * p.s, rot: p.rot, v: q.v % (TAG.K[q.k].v || 1), a: p.a }); },

  draw() {
    const st = G.mst, t = G.clock, V = Cam.view(), b = st.b, see = (x, m = 260) => x > V.x - m && x < V.x + V.w + m;
    if (st.flow === 'eye') return this.drawEye(st, t); if (st.flow === 'sky') return this.drawSky(st, t);
    this.water(st); for (const s of this.lands(st)) if (s.x1 > V.x - 60 && s.x0 < V.x + V.w + 60 && s.to > V.x - 20 && s.from < V.x + V.w + 20) s.draw(); this.banks(st, V); this.deckDraw(st);
    for (const [a, c] of AL.IN) if (V.x < c && V.x + V.w > a) { ctx.save(); ctx.beginPath(); ctx.rect(a, V.y - 9, c - a, V.h + 40); ctx.clip(); const y = AL.land((a + c) / 2) + 54; ALLEY.row(ALLEY.sprite('under'), a, V.x, Math.min(c, V.x + V.w), y, true); ctx.restore(); for (const [x, s] of [[a, -1], [c, 1]]) if (see(x)) ALLEY.quoin(x, y, s); }
    for (const [a, c, kind] of AL.IN) for (const x of [a, c]) if (see(x, 100) && !(kind === 'barn' && x < st.tx + 70)) ALLEY.put('mouth-' + kind, x, AL.land(x) + 8);
    for (const q of st.land) if (!q.rip && see(q.x)) { const near = q.x - st.tx < 420 ? clamp(1 - (q.x - st.tx - 175) / 245, 0, 1) : 0, y = AL.land(q.x) + q.dy, sh = near ? Math.sin(t * 34 + q.x) * 0.06 * near - near * 0.08 : q.k === 'corn' || q.k === 'tree' || q.k === 'bush' ? Math.sin(t * 5 + q.x * 0.01) * 0.035 - 0.03 : 0; ctx.save(); ctx.translate(q.x, y); if (sh) ctx.rotate(sh); if (q.k === 'corn') ALLEY.put('corn', 0, 0, { s: q.s }); else TAG.draw(q.k, 0, 0, { s: q.s, v: q.v % (TAG.K[q.k].v || 1) }); ctx.restore(); const Q = TAG.K[q.k]; if (Q && Q.lamp && st.part === 3) Lumen.lamp(q.x, y + (Q.lampY || -50) * q.s, 110, Q.lamp, 0.55); }
    this.tornado(st, t);
    for (const e of st.ev) if (see(e.x, 520)) this.stand(st, e, t);
    // lanterns in the barn, the tunnel and the bridge
    for (const [a, c, kind] of AL.IN) if (V.x < c && V.x + V.w > a) { const L = kind === 'barn' ? [150, 390] : kind === 'rock' ? [40, 250] : [105, 315], y = AL.land((a + c) / 2) + 34 - 192; for (let x = a + Math.max(0, Math.floor((V.x - a) / 420)) * 420; x < Math.min(c, V.x + V.w); x += 419) for (const d of L) if (x + d < c && x + d > st.tx + 70) Lumen.lamp(x + d, y, 210, '#ffcf80', 0.95); }
    for (const q of st.so) if (!q.by && see(q.x, 30)) { ctx.save(); ctx.translate(q.x, q.y + Math.sin(t * 2.6 + q.x) * 4); ctx.scale(1.35, 1.35); ctx.rotate(Math.sin(t * 2 + q.x) * 0.12 - 0.1); PICKUP_ART.sonde(ctx, t + q.x); ctx.restore(); }
    if (st.b.x > 47000) this.finish(st, t);
    this.bus(st, t); for (const q of st.air) this.flying(st, q, t);
  },
  // everything of AL.EV that stands on the road or over it
  stand(st, e, t) {
    const y = AL.road(e.x), put = (k, o) => ALLEY.put(k, e.x, y - 8, o);
    if (e.v) { const v = e.v; TAG.draw(e.k, v.x, v.y, { s: e.n, rot: v.r }); return; } if (e.t === 'sign') { if (e.x > st.tx + 100) ALLEY.put('sign-' + e.k, e.x, AL.land(e.x) - 3, { s: 1.12, rot: Math.sin(t * 6 + e.x) * 0.03 }); return; }
    if (e.t === 'r') { ALLEY.put('ramp', e.x, AL.land(e.x) + 12); return; } if (e.t === 's') { if (e.x > st.tx + 140) put(e.k, { rot: 0 }); return; }
    if (e.t === 'w' && !e.done) { const o = { pal: 'bo', foot: 30, top: 210, lean: 30, snake: 34, spin: 1.9 }; ctx.save(); ctx.globalAlpha = 0.8; FUNNEL.draw(e.x, y, 640, t, o); ctx.globalAlpha = 1; FUNNEL.skirt(e.x, y + 4, 54, t, { col: 'rgba(230,214,190,0.85)', n: 10, k: 1 }); FUNNEL.bits(e.x, y, 640, t, Object.assign({ n: 14, front: true, s: 1.4 }, o)); ctx.restore(); return; }
    if (e.k === 'house' && e.fall > 0) { const f = e.fall < 1 ? (1 - e.fall) * (1 - e.fall) * 900 : 0, X = e.x + 235; if (f) { ctx.fillStyle = 'rgba(20,14,34,0.4)'; ctx.beginPath(); ctx.ellipse(X, y, 240 * (1 - f / 1100), 14, 0, 0, 6.3); ctx.fill(); } if (X > st.tx + 180) { ALLEY.put('house', X, y + 4 - f, { rot: f ? Math.sin(f * 0.01) * 0.1 : 0 }); if (!e.done) ALLEY.put('housewall', e.x, y + 4 - f); if (st.b.x < X + 118) ALLEY.put('housewall', X + 235, y + 4 - f); if (!f) { Lumen.lamp(X + 90, y - 98, 170, '#ffdf9a', 0.8); Lumen.lamp(X - 60, y - 186, 140, '#ffdf9a', 0.6); } } return; }
    if (e.done) return;
    if (e.t === 'o') { ctx.fillStyle = 'rgba(20,14,34,0.32)'; ctx.beginPath(); ctx.ellipse(e.x, y + 1, e.w * 0.5, 7, 0, 0, 6.3); ctx.fill(); const cow = e.k === 'cow', r = e.k === 'hay' || e.k === 'barrel' ? Math.sin(t * 2 + e.x) * 0.05 : 0; TAG.draw(e.k, e.x, y - (cow ? Math.abs(Math.sin(t * 6)) * 3 : 0) + 3, { s: e.n, rot: r, flip: cow }); }
    else if (e.t === 'g') { if (e.k === 'gate') put('gate', { s: 1.08 }); else if (e.k === 'boxcar' && e.fall) TAG.draw('boxcar', e.x + 70, y + 3 - (e.fall < 1 ? (1 - e.fall) ** 2 * 900 : 0), { s: 1.35, rot: e.fall < 1 ? (1 - e.fall) * 2 : 0.02 }); else if (e.k === 'barn') ALLEY.put('bdoor', e.x, y + 8); }
    else if (e.t === 'p') { put('pile', { s: 1.1 }); ALLEY.ring(e.x + 8, y - 60, 31 + 4 * Math.sin(t * 8), 1, '#ffd45a', t, 0.65 + 0.35 * Math.sin(t * 8)); }
  },
  // a thing on its way to the roof, and the mark where it comes down
  flying(st, q, t) {
    const b = st.b, pet = q.kind === 'pet', u = q.t / q.T; ctx.save(); if (q.brolly) ALLEY.put('brolly', q.x, q.y - 40, { s: 1.3 });
    if (!q.bat && u > (pet ? 0.2 : 0.36)) { const [x, y] = this.at(st, q.rx, -AL.roof - 2), k = clamp((u - 0.3) * 3, 0, 1), r = 30 - 13 * u, p = 0.5 + 0.5 * Math.sin(t * 16); ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot); ALLEY.ring(0, 0, r, 0.3, pet ? '#8fe0a0' : p > 0.4 ? '#f0604a' : '#ffd45a', 0, k); if (pet) { ctx.globalAlpha = k; GALE.put(ALLEY.heart(), 0, -44 - p * 6, 1); } ctx.restore(); }
    if (!q.bat && !pet) { const S = []; for (let i = 0; i < 3; i++) { const e = (i - 1) * 13; S.push([q.x - 12 + e * 0.6, q.y - 20 - e * 0.5, q.x - 44 + e * 0.8, q.y - 54 - e * 0.7]); } Quill.lines(ctx, S, 4, 'rgba(255,250,236,0.42)', { a: 0.1, b: 0.9, wob: 0, seed: 1 }); } ctx.globalAlpha = 1;
    const own = ALLEY.P[q.k] && !TAG.K[q.k], rot = pet ? Math.sin(q.t * 5) * 0.5 : q.brolly ? 0.1 : q.rot, h = own ? 18 : TAG.K[q.k].h * q.s / 2; if (own) ALLEY.put(q.k, q.x, q.y + 14, { s: q.s, rot }); else TAG.draw(q.k, q.x, q.y + h, { s: q.s, rot }); ctx.restore();
  },
  bus(st, t) { for (const p of G.players) p.hide = false; this.busDraw(st, t); for (const p of G.players) p.hide = true; },
  busDraw(st, t) {
    const b = st.b, o = st.o, L = st.lost, tw = b.twirl > 0 ? (1 - b.twirl) * 6.283 : 0, rot = b.rot + (tw ? tw * (1 - (1 - b.twirl) * 0) : 0), fear = st.gap < 230 || st.flow === 'up' || L, calm = st.flow === 'sky', [p] = G.players;
    if (st.flow === 'road' && !L) { const y = AL.gap(b.x) ? null : AL.road(b.x); if (y !== null) { const h = clamp(1 - (y - b.y) / 260, 0.15, 1); ctx.fillStyle = `rgba(18,12,30,${0.42 * h})`; ctx.beginPath(); ctx.ellipse(b.x - 5, y + 3, 142 * (0.7 + 0.3 * h), 10 * h, b.on ? b.rot : 0, 0, 6.3); ctx.fill(); } }
    // what the wheels throw up
    if (st.flow === 'road' && b.on && b.vx > 60 && !AL.gap(b.x)) { const K = GALE.dust(this.TOR[this.place(st)].dust), v = clamp(b.vx / 480, 0, 1.2); for (const [d, m] of [[-104, 1], [66, 0.55]]) for (let i = 0; i < 6; i++) { const u = (t * 2.1 + i / 6 + d) % 1, X = b.x + d - u * 150 * v; ctx.globalAlpha = 0.8 * (1 - u) * v; GALE.put(GALE.puff(i % 5, K), X, AL.road(X) + 3, (0.12 + u * 0.4) * m); } ctx.globalAlpha = 1; }
    // the light of the headlamp
    if (!calm) { const [x, y] = this.at(st, 124, -41); ctx.save(); ctx.translate(x, y); ctx.rotate(rot + 0.04); const g = ctx.createLinearGradient(0, 0, 330, 0), a = st.part === 0 || st.part === 4 ? 0.2 : 0.36; g.addColorStop(0, `rgba(255,246,204,${a})`); g.addColorStop(1, 'rgba(255,246,204,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(330, -52); ctx.lineTo(330, 62); ctx.lineTo(0, 6); ctx.fill(); ctx.restore(); Lumen.lamp(x + 46, y + 4, 180, '#fff0c0', 0.6); } if (b.turbo > 0) { const [x, y] = this.at(st, -178, -43); Lumen.lamp(x, y, 190, '#ff9a4a', 1.1); }
    const spin = rot - b.rot, hurt = st.dents > 11 ? 3 : st.dents > 6 ? 2 : st.dents > 2 ? 1 : 0; ctx.save(); if (spin) { ctx.translate(b.x, b.y - 60); ctx.rotate(spin); ctx.translate(-b.x, -(b.y - 60)); }
    ALLEY.bus(b.x, b.y, { rot: b.rot, squash: b.sq, up: b.sq * 7, drop: b.on ? Math.sin(b.x * 0.07) * 0.8 : 5, spin: b.spin, hurt, turbo: b.turbo > 0 ? clamp(b.turbo * 3, 0, 1) : 0, ready: b.cd <= 0, t, wind: 16, saved: st.saved, steer: Math.sin(t * 3) * 0.1, shake: fear ? 1 : 0, pip: { mood: st.win ? 'happy' : calm ? 'wow' : L ? 'scared' : b.turbo > 0 ? 'fierce' : fear ? 'scared' : !b.on ? 'wow' : 'fierce', gaze: calm ? [0.2, -0.8] : fear && Math.sin(t * 2.2) > 0.4 ? [-1, 0] : [1, 0], hands: st.win ? null : [[12, -14], [14, -19]], pose: 'sit', vx: 0 } });
    // Bo, with a stop sign for a bat
    const [x] = this.at(st, o.rx, -AL.roof), y = o.y + (o.on ? b.sq * 7 : 0), f = G.players[1].face || 1, sw = o.sw > 0 ? 1 - o.sw / 0.24 : o.wait ? 0 : -1, e = sw < 0 ? 0 : 1 - (1 - sw) ** 3, A = sw < 0 ? (o.on ? -0.55 : -0.2) : -2.5 + e * 4.5; const stun = o.stun > 0 || L;
    const bat = () => { ctx.save(); ctx.translate(x + (sw >= 0 ? Math.sin(A) * 12 * f : 15 * f), y - 19); ctx.rotate((sw >= 0 ? A : A + Math.sin(t * 4) * 0.05) * f + b.rot); if (sw >= 0) { const S = [74, 66, 57, 48].map((r, i) => { const q = []; for (let k = 0; k <= 8; k++) { const a = -1.57 - f * (1.9 - i * 0.16) * (1 - k / 8) + 0.1 * f; q.push(Math.cos(a) * r, Math.sin(a) * r); } return q; }); Quill.lines(ctx, S, i => 6 - i, rgbaOf('#fff4d2', 0.75 * (1 - sw)), { a: 0.8, b: 0.1, wob: 0, seed: 1 }); } ALLEY.put('bat', 0, 0, { s: 1.24 }); ctx.restore(); };
    if (!st.win && sw < 0) bat();
    Lens.hero(1, x, y, { s: 1.42, face: f, vx: Math.abs(o.run) > 20 ? o.run : 0, vy: o.on ? 0 : o.vy - b.vy, air: !o.on, stun: o.stun > 0, rot: b.rot * 0.7, mood: st.win ? 'happy' : calm ? 'wow' : fear ? 'scared' : sw >= 0 ? 'fierce' : '', hands: st.win || stun ? null : sw >= 0 ? [[Math.sin(A) * 9 * f, -14 - Math.cos(A) * 6], [Math.sin(A) * 13 * f, -15 - Math.cos(A) * 9]] : [[8 * f, -10], [11 * f, -14]], pose: st.win ? 'cheer' : stun && L ? 'hang' : '' });
    if (!st.win && sw >= 0) bat();
    ctx.restore();
  },
  // Twister Diner, where the road ends
  finish(st, t) {
    const x = 49240, y = AL.land(x) - 6; ALLEY.put('diner', x + 300, y - 6); Lumen.lamp(x + 300, y - 180, 260, '#ffd890', 0.6); for (const [k, d, v] of [['pickup', -470, 0], ['car', -350, 1]]) TAG.draw(k, x + d, AL.land(x + d) - 19, { s: 0.8, v }); /* (parked on the grass beyond the road: the bus has to get past) */ for (let i = 0; i < 11; i++) GALE.folk(i, x - 60 + i * 42 + (i % 2) * 12, y + 6 + (i % 3) * 3, t); ALLEY.put('welcome', x - 6, y);
  },
  drawEye(st, t) {
    const y = st.eye, E = AL.eye, wreck = front => { for (const w of [...y.w].sort((a, b) => a.z - b.z)) { if (w.z > 0.35 !== front || w.x === undefined) continue; const s = (0.42 + (w.z + 1) * 0.42) * (w.k === 'cow' ? 1.5 : 1.12); TAG.draw(w.k, w.x, w.Y + 10, { s, rot: Math.sin(w.r) * 0.5 + w.r * 0.25, a: w.z < 0 ? 0.6 + 0.4 * (w.z + 1) : 1 }); } };
    // small stuff goes round too
    const bits = front => { for (let i = 0; i < 44; i++) { const h = hash(i, 13), a = t * (1.2 + h % 7 * 0.13) + h, z = Math.sin(a); if (z > 0 !== front) continue; const X = E.x - Math.cos(a) * (430 + h % 170), Y = E.y - 270 + ((h * 7 + y.rise * (0.8 + h % 3 * 0.2) + t * 20) % 600) + z * 20, k = ['plank', 'tin', 'tyre', 'hen', 'crate', 'chair', 'sheep', 'mailbox', 'pumpkin', 'duck', 'bike'][h % 11]; TAG.draw(k, X, Y, { s: 0.5 + (z + 1) * 0.42, rot: t * (1 + h % 3) + h, a: z < 0 ? 0.55 : 0.95 }); } };
    bits(false); wreck(false);
    // the probes on the wall, and the sparks between them
    y.lit.forEach((l, i) => { const u = Math.min(1, l.t / 0.5), X = E.x + l.sx + (l.x - l.sx) * u, Y = E.y + l.sy + (l.y - l.sy) * u - Math.sin(u * 3.14) * 60, s = 1.5 - u * 0.4, q = 0.5 + 0.5 * Math.sin(t * 6 + i); if (u >= 1) { ctx.globalAlpha = 0.35 + q * 0.25; ctx.drawImage(softPuff('rgba(150,240,255,0.9)'), X - 46, Y - 46, 92, 92); ctx.globalAlpha = 1; } ALLEY.put('probe', X, Y, { s, rot: t * 2 }); Lumen.lamp(X, Y, 200, '#8aeaff', 0.7 + q * 0.3); });
    const on = y.lit.filter(l => l.t > 0.5); if (on.length > 1 && (y.zap > 0 || y.n >= 6)) for (let i = 0; i < on.length; i++) { if ((t * 9 + i | 0) % 3 === 0 && y.zap <= 0) continue; const a = on[i], b = on[(i + 1) % on.length]; const q = []; for (let k = 0; k <= 9; k++) { const u = k / 9, j = k % 9 ? 16 : 0; q.push(E.x + a.x + (b.x - a.x) * u + Math.sin(k * 7 + (t * 20 | 0) * 3) * j, E.y + a.y + (b.y - a.y) * u + Math.cos(k * 5 + (t * 20 | 0) * 2) * j); } Quill.lines(Quill.raw(ctx), [q], 8, 'rgba(140,220,250,0.3)', { a: 0, b: 0, wob: 0 }); Quill.lines(Quill.raw(ctx), [q], 3, '#effcff', { a: 0, b: 0, wob: 0 }); }
    // where the next one goes
    if (y.n < 6) { const N = this.NODES[y.n], q = 0.5 + 0.5 * Math.sin(t * 7); ALLEY.ring(E.x + N[0], E.y + N[1], 28 + q * 4, 1, '#c8f2fa', t * 1.4, 0.55 + q * 0.4); }
    this.bus(st, t); const q = y.orb; if (q && q.x) { ctx.drawImage(softPuff('rgba(170,244,255,0.9)'), q.x - 34, q.y - 34, 68, 68); ALLEY.put('probe', q.x, q.y, { s: 1.25, rot: t * 5 }); Lumen.lamp(q.x, q.y, 150, '#8aeaff', 0.9); }
    wreck(true); bits(true);
  },
  drawSky(st, t) {
    const s = st.sky, E = AL.eye, u = s.t; [['cow', -330, 40, 1.1], ['house', 330, -110, 0.8], ['boxcar', -240, -170, 0.72], ['hay', 210, 110, 1.3], ['bath', -90, -205, 1.2], ['sheep', 300, 60, 1.2], ['car', -400, -90, 0.7], ['bike', 90, -210, 1.1], ['tree', 410, 20, 0.66], ['hen', -160, 90, 1.2]].forEach(([k, x, y, z], i) => TAG.draw(k, E.x + x * (0.8 + u * 0.06), E.y + y + 200 * (1 - Math.min(1, u * 1.2)) ** 2 - 30 * Math.sin(u * 0.8 + i) + Math.max(0, u - 2.8) ** 2 * 90, { s: z, rot: Math.sin(t * 0.7 + i * 2) * 0.4 + i }));
    for (const q of s.so) if (!q.by) { ctx.save(); ctx.translate(q.x, q.y + Math.sin(t * 2 + q.x) * 4); ctx.scale(1.4, 1.4); PICKUP_ART.sonde(ctx, t + q.x); ctx.restore(); }
    this.bus(st, t);
  },

  drawTop() {
    const st = G.mst, t = G.clock, V = Cam.view(), road = st.flow === 'road' || st.flow === 'up', inn = AL.IN.some(q => V.x + V.w * 0.4 > q[0] && V.x + V.w * 0.4 < q[1]);
    if (road) {
      // the near half of what goes round the tornado, its dust, and the corn on this side of the road
      const o = this.TOR[this.place(st)]; if (st.tx + 700 > V.x && !st.die && !(inn && st.part)) { for (const q of st.land) if (q.rip) { const p = this.orbit(st, q, q.rip); if (p.a > 0 && p.front) this.thing(q, p); } if (st.t > 1.8 || st.part) FUNNEL.skirt(st.tx - 16, AL.road(st.tx) + 14, o.foot * 1.3, t, { col: o.dust, n: 13, k: 1.15, front: true }); }
      for (let k = Math.floor((V.x - 80) / 74); k * 74 < V.x + V.w + 80; k++) { const x = k * 74 + hash(k, 8) % 26; if (x > 10480 && x < 17780 && !AL.gap(x) && x > st.tx + 60) ALLEY.put('corn', x, AL.land(x) + 162, { s: 0.86 + (hash(k, 2) % 20) / 100, rot: Math.sin(t * 5 + x * 0.01) * 0.04 }); }
    }
    if (road && !inn) {
      const f = st.part < 4 ? 1 : 0, wild = f * (0.6 + 0.4 * clamp((460 - st.gap) / 300, 0, 1));
      // rain, straw on the wind, and now and then something big close to the lens
      if (f) { ctx.save(); ctx.strokeStyle = st.part === 2 ? 'rgba(220,238,248,0.42)' : 'rgba(224,236,240,0.26)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < (st.part === 2 ? 150 : 90); i++) { const v = 0.8 + (i * 0.618 % 1) * 0.8, x = V.x + (((i * 0.7549 % 1 * V.w - t * 640 * v) % V.w) + V.w) % V.w, y = V.y + ((i * 0.5698 % 1 * V.h + t * 1150 * v) % V.h); ctx.moveTo(x, y); ctx.lineTo(x + 15 * v, y - 27 * v); } ctx.stroke(); ctx.restore(); }
      const kinds = [[0, 6, 4], [0, 1, 0], [4, 2, 5], [5, 2, 3], [6, 6, 1]][Math.max(0, st.part)]; for (let i = 0; i < 30; i++) { const v = 0.6 + (i % 7) * 0.12, x = V.x + (((i * 211 - t * (st.part === 4 ? 160 : 520) * v) % (V.w + 80)) + V.w + 80) % (V.w + 80) - 40, y = V.y + ((i * 149 + Math.sin(t * 1.6 + i) * 46) % V.h + V.h) % V.h, z = 0.42 + (i % 5) * 0.07; GALE.put(GALE.scrap(kinds[i % 3]), x, y, z * Math.cos(t * 5 * v + i), t * 4 * v + i, z); }
      if (wild) for (let i = 0; i < 3; i++) { const T0 = 3.4 + i * 1.3, u = ((t + i * 1.7) % T0) / 0.62, n = Math.floor((t + i * 1.7) / T0), k = ['plank', 'tin', 'fence', 'tyre', 'crate', 'chair'][hash(n, i) % 6]; if (u < 1) { const y = V.y + V.h * (hash(n, i + 4) % 2 ? 0.13 : 0.93) - u * 60; TAG.draw(k, V.x - 160 + u * (V.w + 320), y, { s: 3.1, rot: u * 9, a: 0.5 }); } }
    }
    if (st.flow === 'sky' || st.part === 4 && road) for (let i = 0; i < 14; i++) { const h = hash(i, 9), x = V.x + ((h * 13 + t * 20) % V.w), y = V.y + ((h * 7 - t * 30 * (0.5 + h % 5 * 0.1)) % V.h + V.h) % V.h; ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 3 + i); ctx.fillStyle = '#fff6d0'; circle(x, y, 1.6 + h % 3 * 0.6); ctx.fill(); ctx.globalAlpha = 1; }
    if (st.veil > 0) { ctx.globalAlpha = st.veil; ctx.fillStyle = st.flow === 'sky' || st.eye && st.eye.out || (st.part === 4 && !st.lost) ? '#fff4dc' : { farm: '#6a6a52', corn: '#8a5a48', rail: '#7a8c96', main: '#4a4668', home: '#e8cfa8' }[this.place(st)]; ctx.fillRect(V.x - 20, V.y - 20, V.w + 40, V.h + 40); ctx.globalAlpha = 1; }
  },

  hud() {
    const st = G.mst, b = st.b; HUD.count(0, c => { c.save(); c.scale(0.8, 0.8); PICKUP_ART.sonde(c, 0); c.restore(); }, st.got, this.total()); HUD.count(1, c => { c.save(); c.translate(0, 9); c.scale(0.9, 0.9); ALLEY.icon(c, 'h-pig'); c.restore(); }, st.saved.length, 9); if (G.mode !== 'play' || st.win || st.lost) return;
    const pip = [this.at(st, 57, -46)[0], this.at(st, 57, -112)[1]], P = (id, w, s) => HUD.prompt(id, w, s, id ? {} : { at: pip }), slow = st.tries > 0, slip = st.slip;   // (after a slip the button shows again for the next two)
    if (st.flow === 'eye') { const y = st.eye; if (y.n >= 6 && !y.out && y.lit[5].t > 0.8) P(0, 'act', 'Turbo!'); else if (st.flowT < 6) HUD.prompt(0, ['left', 'right', 'up', 'down'], 'Steer', { at: this.at(st, 128, -62) }); /* (over the bonnet: over the cab it lay on Bo) */ const q = y.orb; if (q && q.t > 0.5 && (y.n < 3 || y.miss > 1)) { const dx = q.x - this.boAt(st)[0]; if (Math.abs(dx) > 56) P(1, dx > 0 ? 'right' : 'left', 'Under it!'); else if (q.t > 0.8) P(1, 'act', 'Bat it!'); } return; } if (st.flow !== 'road') return;
    const next = (k, d) => st.ev.find(e => e.t === k && !e.done && e.x > b.x + 40 && e.x - b.x < d), seen = k => (st.told['n' + k] || 0) < 2 || slow, o = next('o', 420), g = next('g', 520), s = this.nextHang(st, 0.46), gp = AL.gaps.find(q => q[0] > b.x && q[0] - b.x < 250 && !(q[0] === 26704 || q[0] === 47304)), pile = next('p', 700);
    if (g && b.cd <= 0 && b.turbo <= 0) P(0, 'act', 'Turbo!'); else if ((o || gp) && b.on && (b.x < (gp ? 21000 : 13000) || slow || slip.hop > 0)) P(0, 'jump', gp ? 'Hop over!' : 'Hop'); else if (b.x > 46750 && b.x < 47250 && b.turbo <= 0) P(0, 'act', 'Turbo!');
    const q = st.air.find(a => !a.bat), up = s && (b.x < 17500 || slow || slip.jump > 0), due = q && q.kind === 'junk' && q.t / q.T > 0.62 && Math.abs(q.rx - st.o.rx) < 62; if (up && !due) P(1, 'jump', 'Jump!'); else if (q && q.kind === 'pet') { if (st.saved.length < 3 || slip.pet > 0) { const [x, y] = this.at(st, q.rx, -AL.roof - 56); HUD.point(x, y, { id: 1, text: 'Catch!' }); } } else if (q && q.t / q.T > 0.3 && Math.abs(q.rx - st.o.rx) > 62 && (b.x < 17500 || slow || pile || slip.bat > 0)) P(1, q.rx > st.o.rx ? 'right' : 'left', 'Under it!'); else if (q && q.t / q.T > 0.62 && (b.x < 17500 || slow || pile || slip.bat > 0)) P(1, 'act', pile ? 'Hit the logs!' : 'Swing!'); void seen;
    // what is coming, at the edge of the picture
    const V = Cam.view(), R = V.x + V.w; for (const e of st.ev) if (!e.done && 'ogpsw'.includes(e.t) && e.x > R + 10 && e.x < R + 460) { this.warn(e.t === 'g' ? 'turbo' : e.t === 's' ? 'jump' : e.t === 'p' ? 'bat' : 'hop', Cam.sy(AL.road(e.x) - (e.t === 's' ? 140 : 40)), (e.x - R) / 460); } for (const p of AL.gaps) if (p[0] > R + 10 && p[0] < R + 460) this.warn('gap', Cam.sy(AL.road(p[0] - 10) - 30), (p[0] - R) / 460);
  },
  warn(k, y, u) { const s = 1 + 0.1 * Math.sin(G.clock * 14); ctx.save(); ctx.translate(W - 34, clamp(y, 90, H - 60)); ctx.scale(s, s); ctx.globalAlpha = clamp((1 - u) * 4, 0, 1); ctx.save(); ctx.rotate(0.785); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#26242c'; ctx.lineWidth = 3; rr(-16, -16, 32, 32, 5); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.fillStyle = ctx.strokeStyle = '#26242c'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); if (k === 'turbo') { ctx.fillStyle = '#d8302a'; ctx.moveTo(0, -13); ctx.quadraticCurveTo(10, -1, 7, 6); ctx.quadraticCurveTo(0, 15, -7, 6); ctx.quadraticCurveTo(-9, 0, -4, -4); ctx.quadraticCurveTo(-3, 0, 0, -1); ctx.quadraticCurveTo(-3, -8, 0, -13); ctx.fill(); } else if (k === 'jump') { ctx.moveTo(-10, -7); ctx.lineTo(10, -7); ctx.moveTo(0, 10); ctx.lineTo(0, 0); ctx.moveTo(-5, 4); ctx.lineTo(0, -1); ctx.lineTo(5, 4); ctx.stroke(); } else if (k === 'bat') { circle(0, 0, 8); ctx.stroke(); circle(0, 0, 2.4); ctx.fill(); } else if (k === 'gap') { ctx.moveTo(-13, 5); ctx.lineTo(-5, 5); ctx.lineTo(-4, 10); ctx.moveTo(13, 5); ctx.lineTo(5, 5); ctx.lineTo(4, 10); ctx.moveTo(-8, -1); ctx.quadraticCurveTo(0, -13, 7, -2); ctx.stroke(); } else { ctx.moveTo(-10, 6); ctx.quadraticCurveTo(0, -15, 9, 1); ctx.moveTo(9, -6); ctx.lineTo(9, 2); ctx.lineTo(2, 1); ctx.stroke(); } ctx.restore(); },
});

STORMCHASE.defs.tornadorun = Object.assign({
  name: 'Tornado Alley Run', world: 32, kind: 'team', mode: 'tornadorun', recordName: 'Tornado Alley Run 2', drawn: true, big: true, ownStep: true, noFalls: true, outfit: 'w33chase',
  scenes: ['w33farm', 'w33corn', 'w33rail', 'w33main', 'w33above', 'w33home'],
  cam: { zoom: 0.85, min: 0.85, look: 142, pad: [60, 60], y: 0.66, leash: false },
  theme: { look: { dayCol: '#fff4d8', sun: [860, 250], sunCol: '#ffe08a', haze: 0.03, shadowTint: '#1a2434', lightTint: '#fff0c8', sat: 1.12, vignette: 0.28, shadow: 0.36 } },
  act: { label: 'turbo', labels: ['turbo', 'bat'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> slower, faster <kbd>W</kbd> hop <kbd>F</kbd> turbo, smashes wood', bo: '<kbd>←</kbd><kbd>→</kbd> run on the roof <kbd>↑</kbd> jump <kbd>/</kbd> swing the stop sign' },
  tip: 'Pip drives and Bo keeps the roof clear. Bat the junk, catch the animals, and stay ahead of the tornado!',
  medals: MODES.tornadorun.medals, switches: {}, signs: [],
}, AL_LAND);
