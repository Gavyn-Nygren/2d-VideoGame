/* Pip & Bo - 11-2 Tandem Velodrome (rebuilt Dec 2026, team, fixed jobs): one bike, two seats, one race of about three minutes.
   It starts under the lamps of the velodrome, bursts out of its gate into the town in the evening sun, bumps down the old
   town's stairs at dusk, flies over an opening drawbridge by moonlight, winds through the lantern park and comes back for the
   last lap in the hall.
   Pip sits in front: steers up and down the road and hops (action) over holes, logs and ropes. In every bend the bike is
   pushed outwards, so Pip always has something to hold. Left alone it ends up against the rail and stops there.
   Bo sits behind: presses left and right in turn on the drum beat (the ring closing on the pedals), which gives the
   power, tucks (down) on the way downhill, and opens a bottle of lemonade (action) when one is full: its foam drives them on
   (b.turbo). No pedalling, no speed.
   Stars, good beats and riding close behind a rival fill the bottles. Five rival tandems: a place, not a time, is scored.
   Own step on js/levels/world11/games-kit.js. Seen from the side and a little above: x along the road, d across it
   (0 = far kerb, 1 = near kerb), z up. tdmY(x, d) gives the picture. What is drawn: tandem-velodrome-view.js. Brain: js/cpu/levels/world11/tandem-velodrome.js */
'use strict';

const TDM = { RH: 190, Y0: 1500, fin: 69000, end: 72000, gap: [48600, 49180], cruise: 470, G: 1500, dip: 2.7, // (dip: how long a dive into the river takes)
  parts: [
    { x: 0, title: 'The Velodrome', sub: 'Bo pedals on the beat, Pip steers' }, { x: 10600, title: 'Evening in Town', sub: 'Out of the gate and up the hill' }, { x: 26200, title: 'Old Town', sub: 'Mind the melons. And the stairs' },
    { x: 38600, title: 'The Harbour', sub: 'The bridge is opening. Save a bottle!' }, { x: 50700, title: 'Lantern Park', sub: 'Quiet, please. Geese' }, { x: 60600, title: 'The Last Lap', sub: 'Everything you have' } ],
  hills: [[9700, 10500, 70], [11300, 12000, -70], [14100, 15300, 330], [15500, 16500, -310], [18500, 19300, 190], [19480, 20300, -230], [22500, 23700, 300], [23880, 25200, -300],
    [26900, 27600, 130], [29000, 30250, -400], [33000, 34100, 250], [35200, 36050, -270], [41300, 42000, 90], [42200, 42800, -90], [47250, 48600, 130], [49180, 50300, -130], [51800, 53100, -230], [54400, 55500, 170], [56500, 57700, -160], [59700, 60500, 50]],
  bends: [[1900, 4000, 1], [5600, 7700, 1], [12300, 13500, -0.8], [16800, 18200, 0.9], [20700, 22100, -1], [27400, 28700, 0.9], [30600, 32300, -1], [34300, 35100, 0.8], [36300, 38000, -0.9], [39500, 41100, 0.8], [43500, 45600, -0.9], [50900, 51700, 0.9], [53300, 54300, -1], [55600, 56500, 0.9], [57900, 59500, -1], [61500, 63700, 1], [65000, 67100, 1]],
  stairs: [[29000, 30250], [35200, 36050]],
  teams: [
    { name: 'Lizards', col: '#8fd14f', skin: '#7cc94a', kind: 1, v: 368 }, { name: 'Rabbits', col: '#ff7fb0', skin: '#f4e6f0', kind: 3, v: 392 }, { name: 'Toucans', col: '#19b3a6', skin: '#2f3560', kind: 0, v: 410 },
    { name: 'Pandas', col: '#9b7fe6', skin: '#fbfaf6', kind: 2, v: 424 }, { name: 'Foxes', col: '#ffb03a', skin: '#ee7a3a', kind: 4, v: 438 } ] };
const tdmPart = x => { let i = 0; while (i + 1 < TDM.parts.length && x >= TDM.parts[i + 1].x) i++; return i; };
const tdmOrd = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
// how high the road is (a table: it is asked for hundreds of times a picture; the leaves of the drawbridge tilt up), how it bends
const TDM_H = (() => { const n = Math.ceil((TDM.end + 3000) / 20) + 2, a = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 20; let y = TDM.Y0; for (const [p, q, h] of TDM.hills) { const u = clamp((x - p) / (q - p), 0, 1); y -= h * u * u * (3 - 2 * u); } y -= 70 * clamp((x - TDM.gap[0] + 440) / 440, 0, 1) * clamp((TDM.gap[1] + 440 - x) / 440, 0, 1); a[i] = y; } return a; })();
const tdmHill = x => { const u = clamp(x / 20, 0, TDM_H.length - 2), i = u | 0; return TDM_H[i] + (TDM_H[i + 1] - TDM_H[i]) * (u - i); };
const tdmSlope = x => (tdmHill(x + 20) - tdmHill(x - 20)) / 40;
const tdmBend = x => { let b = 0; for (const [p, q, k] of TDM.bends) if (x > p - 300 && x < q + 300) b += k * clamp((x - p + 300) / 600, 0, 1) * clamp((q + 300 - x) / 600, 0, 1); return b; };
// the picture: in a bend the road ahead and behind curls away
const tdmCurl = x => { const st = G.mst, b = st && st.curl; if (!b) return 0; const u = (x - Cam.cx) / 560; return -b * u * u * 74; };
const tdmY = (x, d) => tdmHill(x) + tdmCurl(x) + d * TDM.RH;
const tdmLane = i => 0.13 + i * 0.247;
const TDM_SEA = tdmHill(43000) + 247; // where the water of the harbour stands in the picture

(() => {
  const LV = LEVELS.find(l => l.name === 'Tandem Velodrome'); for (const k of ['rooms', 'jobSwap', 'jobOf', 'ownHUD', 'legend', 'roomWord']) delete LV[k];
  Object.assign(LV, {
    big: true, cam: { zoom: 0.95, min: 0.4, leash: false }, map: GAMES.field(40, 24), noTiles: true, loadScene: 'summergames', recordName: 'Tandem Velodrome 2', act: { label: 'fizz', labels: ['hop', 'fizz'] }, drawn: true,
    theme: { look: { day: 0.96, dayCol: '#f6e4c8', bloom: 0.26, vignette: 0.2, soft: 0 } },
    tip: 'One bike, two seats. Out of the velodrome, through the town and back: catch all five!', howTo: ['Stars, a steady beat and riding close behind a rival fill the bottles.'],
    jobs: {
      pilot: { title: 'Front seat', act: 'hop', legend: '<kbd>W</kbd><kbd>S</kbd> steer <kbd>F</kbd> hop', howTo: ['Bends push you to the rail. Steer against it.'] },
      legs: { title: 'Back seat', act: 'fizz', legend: '<kbd>A</kbd><kbd>D</kbd> pedal in turn <kbd>S</kbd> tuck downhill <kbd>F</kbd> fizz', howTo: ['Press when the ring meets the pedals.'] },
    },
    job: ['pilot', 'legs'],
  });
})();
Object.assign(Sfx.extra, {
  tdmBeat(k) { this.tone(k ? 92 : 118, 0.09, 'sine', 0.1, 55); this.noise(0.03, { f: 900, to: 300, vol: 0.025 }); }, tdmPed(n) { this.tone(300 * Math.pow(2, Math.min(12, n || 0) / 12), 0.06, 'triangle', 0.045); this.noise(0.03, { f: 3200, vol: 0.02 }); },
  tdmStar(n) { this.tone(880 * Math.pow(2, Math.min(12, n || 0) / 12), 0.09, 'triangle', 0.06); }, tdmFull() { [660, 880, 1320].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.06, null, i * 0.06)); }, tdmTurbo() { this.noise(0.8, { f: 400, to: 3600, vol: 0.13 }); this.tone(110, 0.7, 'sawtooth', 0.05, 440); },
  tdmSteam() { this.noise(0.9, { f: 5200, to: 2600, vol: 0.05, q: 0.7 }); this.noise(0.12, { f: 700, to: 300, vol: 0.06 }); },
  tdmBonk() { this.noise(0.2, { f: 1200, to: 200, vol: 0.14 }); this.tone(180, 0.18, 'square', 0.06, 70); }, tdmHonk() { this.tone(392, 0.18, 'square', 0.035); this.tone(494, 0.18, 'square', 0.035); this.tone(392, 0.26, 'square', 0.035, null, 0.24); this.tone(494, 0.26, 'square', 0.035, null, 0.24); }, tdmTram() { for (let i = 0; i < 4; i++) this.tone(1480, 0.12, 'sine', 0.05, 1470, i * 0.13); },
  tdmBell() { this.tone(1760, 0.3, 'sine', 0.05); this.tone(2217, 0.26, 'sine', 0.04, null, 0.05); }, tdmGoose() { this.tone(330, 0.13, 'sawtooth', 0.045, 260); this.tone(350, 0.18, 'sawtooth', 0.045, 250, 0.18); }, tdmHen() { this.tone(700, 0.07, 'square', 0.03, 900); this.tone(880, 0.12, 'square', 0.03, 600, 0.09); }, tdmSkid() { this.noise(0.25, { f: 2600, to: 1500, vol: 0.05, q: 3 }); },
  tdmStairs() { this.noise(0.05, { f: 500, to: 160, vol: 0.09 }); }, tdmCrowd() { this.noise(1.6, { f: 900, to: 1300, vol: 0.09, q: 0.6 }); }, tdmHorn() { this.tone(130, 1.1, 'sawtooth', 0.05, 124); this.tone(196, 1.1, 'sawtooth', 0.04, 190); },
});

// ----- what lies on the road. Rows about 500 px apart; one lane is always free, it wanders, and the stars show the way
const tdmBuild = () => {
  const it = [], add = o => { it.push(o); return o; }, R = Brush.rng(412);
  // low things can be hopped (h), others must be steered round; t0 = when a moving one wakes up
  const K = { cone: { w: 9, h: 26 }, hole: { w: 34, h: 10 }, cart: { w: 46, h: 90 }, wall: { w: 30, h: 70 }, melon: { w: 20, h: 40 }, hen: { w: 13, h: 24, soft: 1 }, barrel: { w: 22, h: 44 }, crate: { w: 30, h: 60 }, log: { w: 18, h: 26 }, goose: { w: 20, h: 46 }, gosling: { w: 11, h: 20 }, taxi: { w: 66, h: 90 }, tram: { w: 230, h: 200 }, bin: { w: 16, h: 60 }, rope: { w: 12, h: 16 }, box: { w: 24, h: 40 }, wet: { w: 60, h: 3, slip: 1 }, ramp: { w: 60, h: 0, ramp: 1 } };
  const put = (k, x, d, o) => add(Object.assign({ k, x, d, dw: 0.075, v: 0, vd: 0 }, K[k], o)), star = (x, d, z = 0) => add({ k: 'star', x, d, z }), fizz = (x, d) => add({ k: 'fizz', x, d, z: 0 });
  let lane = 2; const wander = (lo, hi) => { const n = clamp(lane + R.pick([-1, -1, 0, 1, 1]), lo, hi); lane = n === lane && R() < 0.6 ? clamp(lane + (lane > lo ? -1 : 1), lo, hi) : n; return lane; };
  // rows from a to b: n things of these kinds in lanes that are not free
  const rows = (a, b, gap, n, kinds, lo = 0, hi = 3) => {
    for (let x = a; x < b; x += gap * R(0.86, 1.14)) {
      const was = lane, f = wander(lo, hi), all = [0, 1, 2, 3].filter(q => q >= lo && q <= hi && q !== f).sort(() => R() - 0.5), m = R() < n % 1 ? Math.ceil(n) : Math.floor(n); for (let i = 0; i < Math.min(m, all.length); i++) { const k = R.pick(kinds); put(k, x + R(-26, 26), tdmLane(all[i]) + R(-0.02, 0.02), { art: R.int(0, 9) }); }
      const c = R.int(3, 4); for (let i = 0; i < c; i++) star(x - 70 + i * 62, tdmLane(f)); if (was !== f) for (let i = 1; i < 3; i++) star(x - gap * 0.5 + i * 62 - 60, tdmLane(was + (f - was) * i / 3));
    }
  };
  const jump = (x, l, n = 5) => { put('ramp', x, tdmLane(l)); for (let i = 0; i < n; i++) { const u = (i + 1) / (n + 1); star(x + 50 + u * 330, tdmLane(l), 34 + 4 * 74 * u * (1 - u)); } };
  // the velodrome: only the rivals, then a few cones and bottles
  for (let i = 0; i < 5; i++) star(1500 + i * 70, tdmLane(2)); for (let i = 0; i < 5; i++) star(2300 + i * 70, tdmLane(1)); for (let i = 0; i < 6; i++) star(3300 + i * 70, tdmLane(3 - (i > 2 ? 1 : 0))); rows(4300, 9200, 640, 1.4, ['cone', 'box', 'cone']); fizz(5300, tdmLane(1)); jump(9350, 1);
  // the city: road works, taxis, trams on the far rails, a hop over every open manhole
  rows(11500, 13900, 560, 1.7, ['wall', 'hole', 'cone', 'taxi'], 0, 3); jump(13950, 2, 4); rows(14700, 16800, 520, 1.6, ['cone', 'hole', 'bin'], 0, 3); fizz(16100, tdmLane(2)); lane = 2; put('tram', 18100, tdmLane(0) - 0.02, { v: -250, at: 900, dw: 0.13 }); rows(17000, 18500, 540, 1.5, ['wall', 'hole', 'taxi'], 1, 3); jump(18850, 2, 5);
  rows(19500, 22400, 520, 1.8, ['hole', 'wall', 'cone', 'taxi', 'bin'], 0, 3); lane = 2; put('tram', 24100, tdmLane(0) - 0.02, { v: -300, at: 1000, dw: 0.13 }); rows(22700, 24400, 540, 1.6, ['hole', 'cone', 'bin'], 1, 3); fizz(22900, tdmLane(3)); jump(25250, 1, 5);
  // the old town: market carts, hens, melons rolling across, two flights of stairs
  rows(26800, 28800, 520, 1.7, ['cart', 'box', 'hen'], 0, 3); for (let i = 0; i < 6; i++) star(29150 + i * 160, tdmLane(1 + (i >> 1) % 2)); for (const [x, s] of [[30700, 1], [31150, -1], [31600, 1], [32100, 1], [32450, -1]]) put('melon', x, s > 0 ? -0.15 : 1.15, { vd: s * 0.52, at: 780, sp: 0 }); for (let i = 0; i < 9; i++) star(30600 + i * 210, tdmLane([2, 2, 1, 1, 2, 3, 3, 2, 2][i])); rows(32700, 35000, 500, 1.8, ['cart', 'hen', 'box', 'bin'], 0, 3); fizz(33700, tdmLane(1)); jump(35120, 2, 6);
  for (const [x, s] of [[36500, -1], [36850, 1], [37250, 1]]) put('melon', x, s > 0 ? -0.15 : 1.15, { vd: s * 0.6, at: 780 }); rows(37500, 38300, 460, 2, ['cart', 'hen', 'box'], 0, 3);
  // the harbour: crates coming down from the cranes, barrels rolling at you, ropes; then the bridge
  rows(39000, 41200, 520, 1.6, ['rope', 'crate', 'box', 'wet'], 0, 3); for (const [x, l] of [[41700, 1], [42300, 2], [42900, 0], [43300, 3]]) put('barrel', x, tdmLane(l), { v: -170, at: 800 }); jump(42050, 3, 5); for (const [x, l] of [[43900, 2], [44300, 1], [44700, 3], [45150, 2], [45500, 0]]) put('crate', x, tdmLane(l), { drop: 1, at: 640 }); for (let i = 0; i < 9; i++) star(43850 + i * 210, tdmLane([1, 1, 2, 2, 2, 1, 1, 3, 3][i]));
  rows(45900, 47000, 520, 1.6, ['rope', 'crate', 'wet'], 0, 3); fizz(47200, tdmLane(1)); fizz(47200, tdmLane(2)); for (let i = 0; i < 6; i++) star(47450 + i * 90, tdmLane(1.5)); for (let i = 0; i < 7; i++) { const u = (i + 1) / 8; star(TDM.gap[0] + u * 620, 0.5, 14 + 600 * u * (1 - u)); }
  // the park: logs to hop, puddles, and a goose who has the right of way
  rows(51300, 52000, 500, 1.4, ['log', 'wet'], 0, 3); for (const [x, s] of [[52700, 1], [55100, -1], [58300, 1]]) for (let i = 0; i < 5; i++) put(i ? 'gosling' : 'goose', x - i * 7, (s > 0 ? -0.05 : 1.05) - s * (i ? 0.05 + i * 0.075 : 0), { vd: s * 0.2, at: 760, art: i, face: s, dw: i ? 0.045 : 0.06 }); rows(53100, 54700, 500, 1.7, ['log', 'wet', 'bin', 'log'], 0, 3); jump(56450, 1, 6); fizz(55700, tdmLane(2)); rows(56950, 58000, 480, 1.8, ['log', 'bin', 'wet'], 0, 3); rows(58900, 60200, 480, 1.7, ['log', 'wet', 'bin'], 0, 3);
  // the last lap: bottles for whoever still has the legs
  rows(61300, 67400, 620, 1.3, ['cone', 'box', 'cone'], 0, 3); jump(63900, 2, 6); fizz(62600, tdmLane(1)); fizz(65600, tdmLane(2));
  const clean = []; for (const q of it) { if (q.x > TDM.gap[0] - 60 && q.x < TDM.gap[1] + 120 && q.k !== 'star') continue; if (q.w && !q.at && clean.some(o => o.w && !o.at && Math.abs(o.x - q.x) < o.w + q.w + 30 && Math.abs(o.d - q.d) < 0.22)) continue; clean.push(q); } // (no two things in one spot)
  return clean.sort((a, b) => a.x - b.x);
};
// where a thing on the road is, s seconds from now
const tdmAt = (q, s = 0) => [q.x + (q.on || !q.at ? q.v : 0) * s, q.d + (q.on ? q.vd : 0) * s];
// how much trouble lies ahead for a bike at x going v that moves to lane d (and gets there at 0.75 a second)
const tdmRisk = (st, x, d0, d, v, secs, z = 0) => { let r = 0; for (const q of st.items) { if (q.x < x - 260) continue; if (q.x > x + 1500) break; if (q.got || q.k === 'star' || q.k === 'fizz' || q.ramp) continue; const rel = v - (q.on || !q.at ? q.v : 0), T = (q.x - x) / Math.max(60, rel); if (T < -0.3 || T > secs) continue; const w = (q.w + 62) / Math.max(120, rel); for (const s of [T - w, T, T + w]) { if (s < -0.02) continue; const e = d0 + clamp(d - d0, -0.75 * s, 0.75 * s), D = tdmAt(q, s)[1]; if (Math.abs(e - D) < q.dw + 0.075) { r += (q.soft || q.slip ? 0.25 : q.h < 32 ? 0.8 : 1.6) * (1.4 - s / secs); break; } } } return r; };

MODES.tandem = {
  medals: { bronze: 'Finish the race', goals: [{ key: 'place', gold: 1, silver: 3, text: n => (n === 1 ? 'Win the race' : 'Finish in the top 3'), show: v => tdmOrd(v), gap: v => 'You came ' + tdmOrd(v) }] },
  medalValues() { return { place: G.mst.place || 6 }; },
  stats() { const st = G.mst; return [{ label: 'Place', value: tdmOrd(st.place || 6) + ' of 6' }, { label: 'Stars', value: String(st.stars) }, { label: 'On the beat', value: Math.round(100 * st.good / Math.max(1, st.beats)) + '%' }, { label: 'Bottles', value: String(st.turbos) }, { label: 'Top speed', value: Math.round(st.top / 9) + ' km/h' }]; },
  setup(st) {
    GAMES.hide(); Object.assign(st, { T: 0, part: -1, items: tdmBuild(), stars: 0, good: 0, beats: 0, turbos: 0, top: 0, place: 0, end: 0, curl: 0, combo: 0, hens: 0, slow: 0, bnk: 0 });
    st.b = { x: 330, d: 0.62, vd: 0, v: 0, z: 0, vz: 0, y: 0, rail: 0, safe: 0, crash: 0, slip: 0, turbo: 0, fuel: 0.34, draft: 0, a: 0, cr: 0, up: [0, 0], uv: [0, 0], fall: 0, tuck: 0 };
    st.p = { pw: 0, foot: -1, ph: 0, last: -9, n: 0, run: 0, word: 0, was: [0, 0], q: 0, P: 0.5 };
    st.riv = TDM.teams.map((t, i) => ({ i, t, x: 470 + i * 118, d: tdmLane([1, 3, 0, 2, 1][i]), td: tdmLane([1, 3, 0, 2, 1][i]), v: 0, z: 0, vz: 0, cr: i, spin: 0, next: i * 0.2, bob: 0, done: 0, boost: 0 }));
    this.cam(st, Infinity);
  },
  // a word over the bike, one at a time: a small one waits its turn and is left out, a loud one (loud) always comes
  say(str, x, y, col, size, loud) { const st = G.mst; if (!loud && st.T < (st.quiet || 0)) return; st.quiet = st.T + (loud ? 0.9 : 0.6); FX.word(str, x, y, col, size); },
  rank(st) { const b = st.b; let n = 1; for (const r of st.riv) if (r.done || r.x > b.x) n++; return n; },
  fuel(st, k) { const b = st.b, was = Math.floor(b.fuel * 3 + 1e-6); b.fuel = Math.min(1, b.fuel + k); if (Math.floor(b.fuel * 3 + 1e-6) > was) { Sfx.play('tdmFull'); b.pop = 1; } },

  step(dt) {
    const st = G.mst, b = st.b, k = tdmPart(b.x); st.T += dt; if (k !== st.part) { st.part = k; const q = TDM.parts[k]; HUD.chapter(q.title, q.sub); if (k) { Sfx.play('tdmCrowd'); Cam.punch(0.03); } if (k === 3) Sfx.play('tdmHorn'); }
    if (st.whale && !(st.b.fall > TDM.dip - 1.75)) { const w = st.whale; w.jet = Math.max(0, w.jet - dt * 0.9); if (w.jet < 0.5) w.u -= dt * 0.8; if (w.u <= 0) st.whale = null; }
    if (st.slow && st.T > st.slow) { G.slow = 1; st.slow = 0; }
    this.legs(st, dt); this.ride(st, dt); for (const r of st.riv) this.rival(st, r, dt); this.meet(st, dt); this.rubs(st, dt);
    const n = this.rank(st); if (!st.end) { if (st.pos && n < st.pos && st.T > 3 && !b.fall) { this.say(tdmOrd(n) + '!', b.x, b.y - 176, n === 1 ? '#ffcf5a' : '#ffffff', n === 1 ? 44 : 32, 1); Sfx.play('tdmFull'); if (n === 1) { FX.ring(b.x, b.y - 40, 130, '#ffcf5a', 7, 0.5); Sfx.play('tdmCrowd'); } } st.pos = n; }
    if (b.x > TDM.fin && !st.end) { st.end = 0.001; st.place = n; b.turbo = 0; FX.word(n === 1 ? 'YOU WIN!' : tdmOrd(n) + ' place!', b.x + 60, b.y - 190, '#ffcf5a', 54); Lumen.flash('#fff0c0', 0.4); Sfx.play('tdmCrowd'); Sfx.play('tdmFull'); if (!G.manual) { G.slow = 0.4; st.slow = st.T + 0.5; } }
    if (st.end) { st.end += dt; b.v = Math.max(0, b.v - dt * 190); if (st.end % 0.2 < dt) confetti(b.x - 300 + Math.random() * 600, b.y - 330); if (st.end > 4.2) levelClear(); }
    const c = tdmBend(b.x); st.curl += (c - st.curl) * Math.min(1, dt * 1.6); st.top = Math.max(st.top, b.v);
    G.players.forEach((p, i) => { p.pendingJump = p.pendingAct = false; p.vx = p.vy = 0; p.grounded = true; GAMES.at(i, b.x + (i ? -26 : 20), b.y - b.z - 30); }); this.cam(st, 5);
  },

  // ----- Bo: the pedals. A press on the beat, with the other foot than last time, keeps the power up
  legs(st, dt) {
    const b = st.b, q = st.p, i = G.players[1].input, sl = tdmSlope(b.x), P = st.part === 5 ? 0.44 : sl < -0.09 ? 0.58 : 0.5; q.P += (P - q.P) * Math.min(1, dt * 4); const w = q.ph; q.ph += dt / q.P; if (Math.floor(q.ph) > Math.floor(w)) { Sfx.play('tdmBeat', Math.floor(q.ph) & 1); st.kick = 1; } st.kick = Math.max(0, (st.kick || 0) - dt * 5); q.word = Math.max(0, q.word - dt); q.pop = Math.max(0, (q.pop || 0) - dt * 4);
    q.pw = Math.max(0, q.pw - dt * (0.07 + 0.18 * q.pw)); b.tuck = approach(b.tuck, i.down && b.crash <= 0 ? 1 : 0, dt * 6); if (b.fall > 0 || st.end) { q.was = [i.left, i.right]; return; }
    for (const s of [0, 1]) {
      const on = s ? i.right : i.left, new1 = on && !q.was[s]; q.was[s] = on; if (!new1 || b.crash > 0) continue;
      const e = Math.abs(q.ph - Math.round(q.ph)) * q.P, n = Math.round(q.ph), same = q.foot === s; q.pop = 1; q.at = st.T; if (n === q.last) continue; q.last = n; st.beats++;
      const good = !same && e < 0.15, perf = !same && e < 0.075; q.foot = s; q.run = good ? q.run + 1 : 0; q.pw = Math.min(1, q.pw + (perf ? 0.17 : good ? 0.135 : same ? 0.05 : 0.1)); if (good) { st.good++; Sfx.play('tdmPed', Math.min(12, q.run)); this.fuel(st, perf ? 0.007 : 0.004); }
      const say = same ? 'Other foot!' : perf ? (q.run % 8 === 0 && q.run ? q.run + ' in a row!' : q.word <= 0 && q.run < 6 ? 'Perfect!' : '') : good ? '' : q.word <= 0 ? 'Off beat' : ''; if (say) { this.say(say, b.x - 40, b.y - 150, same ? '#ffb0a0' : perf ? '#ffe08a' : '#e6dcc4', q.run % 8 === 0 && perf ? 24 : 17); q.word = 1.1; }
    }
    if (G.players[1].pendingAct && b.turbo <= 0 && b.crash <= 0) { if (b.fuel >= 0.3333 - 1e-6) { b.fuel -= 0.3333; b.turbo = 1.25; st.turbos++; this.say('FIZZ!', b.x - 20, b.y - 160, '#f6e7b0', 34, 1); FX.ring(b.x - 60, b.y - 30, 110, '#f6e7b0', 7, 0.35); FX.sparks(b.x - 70, b.y - 20, 22, '#f6e7b0', 3.14, 0.7, 420); Sfx.play('tdmTurbo'); Cam.punch(-0.04); fxShake(0.3); rumble(1, 0.4, 0.6, 200); } else { this.say('No bottle yet', b.x - 30, b.y - 150, '#e6dcc4', 18); } }
  },

  // ----- Pip: the handlebars. Everything the bike does
  ride(st, dt) {
    const b = st.b, i = G.players[0].input, sl = tdmSlope(b.x), g = TDM; b.safe = Math.max(0, b.safe - dt); b.slip = Math.max(0, b.slip - dt); b.turbo = Math.max(0, b.turbo - dt); b.pop = Math.max(0, (b.pop || 0) - dt * 3);
    for (const k of [0, 1]) if (b.up[k] > 0 || b.uv[k] > 0) { b.uv[k] -= 1500 * dt; b.up[k] = Math.max(0, b.up[k] + b.uv[k] * dt); if (!b.up[k]) b.uv[k] = 0; }
    if (b.fall > 0) { this.river(st, b, dt); return; }
    const air = b.z > 0.5, pow = Math.max(Math.pow(st.p.pw, 0.62), st.T - (st.p.at || -9) < 1.2 ? 0.56 : 0);   // (off the beat they still get along, so a slow pair is not on the road twice as long)
    let want = g.cruise * pow + (b.draft > 0 ? 45 : 0), k = 1.15; if (b.turbo > 0) { want = 700; k = 3.2; } if (b.crash > 0) { b.crash -= dt; want = 40; k = 3; } if (st.end) want = Math.max(0, b.v - 100);
    if (!air) b.v += ((want - b.v) * k + sl * (sl > 0 ? 820 * (1 + b.tuck * 0.55) : 420)) * dt; b.v = clamp(b.v, 0, 780); if (b.v < 6 && want < 1) b.v = 0; if (b.v < 90 && st.T - (st.p.at || -9) < 1.2 && !air && !(b.crash > 0) && !st.end) b.v = Math.min(90, b.v + 260 * dt);   // (whoever pedals at all gets up every hill)
    // sideways: the bars against the bend
    const c = tdmBend(b.x), grip = b.slip > 0 ? 0.25 : air ? 0.45 : 1, in1 = st.end ? 0 : (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0), aim = in1 * 0.62 * Math.min(1, b.v / 130 + 0.25); b.vd += (aim - b.vd) * Math.min(1, dt * 9 * grip); if (!st.end) b.d += (b.vd + (air ? 0 : c * 0.3 * clamp(b.v / 430, 0, 1.25))) * dt; else b.d += (0.5 - b.d) * dt * 1.4;
    if (b.d < 0.03 || b.d > 0.97) { const s = b.d < 0.5 ? -1 : 1; b.d = clamp(b.d, 0.03, 0.97); if (in1 * s >= 0 && !air) { b.rail += dt; b.v -= Math.max(0, b.v - 230) * Math.min(1, dt * (b.rail > 0.5 ? 4 : 1.6)); if (st.T % 0.06 < dt && b.v > 40) FX.sparks(b.x + 40, tdmY(b.x, b.d) - 6, 2, '#ffd76a', 3.4, 0.6, 260); if (b.rail > 0.3 && !b.said) { b.said = 1; Sfx.play('tdmSkid'); } } } else { b.rail = 0; if (b.d > 0.12 && b.d < 0.88) b.said = 0; }
    // up in the air: a hop, a ramp or the crest of a hill
    if (G.players[0].pendingAct && !air && b.crash <= 0 && !st.end) { b.vz = 440; b.z = 1; b.hop = 1; Sfx.play('jump'); FX.dust(b.x - 30, tdmY(b.x, b.d), -1, 5); }
    const x0 = b.x; b.x += b.v * dt; const y0 = tdmHill(x0), y1 = tdmHill(b.x); if (b.z > 0 || b.vz > 0) { b.vz -= g.G * dt; b.z += b.vz * dt + (y1 - y0); if (b.z <= 0) this.down(st, b); } else { const s1 = tdmSlope(b.x), d = (s1 - (b.sl0 || 0)) * b.v; b.sl0 = s1; if (d / dt > g.G * 1.02 && b.v > 430) { b.z = 0.6; b.vz = 20 + b.v * 0.12; } }
    if (!(b.z > 0)) b.sl0 = tdmSlope(b.x); else b.air = (b.air || 0) + dt;
    // the bridge
    if (x0 <= g.gap[0] && b.x > g.gap[0]) { const ok = b.turbo > 0 || b.v > 590; if (ok) { b.z = Math.max(b.z, 2); b.vz = 700; b.v = 700; b.big = 1; this.say('FLY!', b.x + 60, b.y - 170, '#ffcf5a', 56, 1); Sfx.play('tdmTurbo'); Sfx.play('tdmCrowd'); if (!G.manual) { G.slow = 0.45; st.slow = st.T + 0.62; } } else { b.z = 1; b.vz = 120; } }
    if (b.x > g.gap[0] && b.x < g.gap[1] && b.z <= 0 && !b.fall) { b.fall = TDM.dip; b.v = 0; b.turbo = 0; b.fx = b.x; this.say('Aaaah!', b.x, b.y - 150, '#ffffff', 34, 1); Sfx.play('fall'); }
    if (sl < -0.05 || sl > 0.05) for (const [p, q] of g.stairs) if (b.x > p && b.x < q && !air) { const n = Math.floor(b.x / 42); if (n !== b.step) { b.step = n; b.jolt = 1; Sfx.play('tdmStairs'); if (n % 4 === 0) fxShake(0.12); } } b.jolt = Math.max(0, (b.jolt || 0) - dt * 9);
    b.a += (Math.atan(air ? clamp(-b.vz / 1500, -0.35, 0.4) + sl * 0.4 : sl) - b.a) * Math.min(1, dt * 12); b.cr += (st.p.pw > 0.02 && !air ? b.v * 0.0135 : b.v * 0.002) * dt; b.wh = (b.wh || 0) + b.v * dt / 24; b.y = tdmY(b.x, b.d); if (b.v > 300 && !air && Math.random() < dt * 14) FX.dust(b.x - 60, b.y, -1, 1);
    if (b.turbo > 0 && Math.random() < dt * 60) FX.sparks(b.x - 72, b.y - b.z - 22, 1, Math.random() < 0.5 ? '#f6e7b0' : '#ffffff', 3.14, 0.3, 300);
  },
  // they missed the other side: down into the river, up again on the nose of the whale who lives there, and over on its spout
  river(st, b, dt) {
    const was = TDM.dip - b.fall, g = TDM.gap, y0 = tdmY(b.fx, b.d), zs = y0 - TDM_SEA - 95, on = u => was < u && was + dt >= u; b.fall -= dt; const T = was + dt, X = clamp(b.fx, g[0] + 130, g[1] - 130), w = st.whale;
    if (T < 1) { b.z = zs * T * T; b.x = b.fx + (X - b.fx) * T; b.roll = T * 1.3; }
    else if (T < 1.75) { const u = clamp((T - 1.25) / 0.5, 0, 1); b.z = zs + Math.sin(T * 9) * 5 + 175 * u; b.roll = Math.sin(T * 7) * 0.1; if (!w) st.whale = { x: X, u: 0, jet: 0 }; else { w.u = u; w.go = 1; } }
    else { const u = clamp((T - 1.75) / 0.95, 0, 1); b.x = X + (g[1] + 90 - X) * u; b.z = (zs + 175) * (1 - u) + 860 * u * (1 - u); b.roll = u * 6.283; }
    if (on(1)) { FX.splash(b.fx, TDM_SEA + 95, 4, '#d8e6e2'); this.say('SPLASH!', b.x, TDM_SEA - 60, '#dcebe6', 44, 1); Sfx.play('splash'); fxShake(0.6); } if (on(1.75)) { st.whale.jet = 1; this.say('Fwoosh!', b.x, TDM_SEA - 200, '#dcebe6', 34, 1); Sfx.play('sjBoing'); FX.splash(b.x, TDM_SEA - 80, 3, '#e8f0ec'); fxShake(0.3); }
    if (b.fall <= 0) { b.fall = 0; b.roll = 0; b.x = g[1] + 90; b.z = 0; b.vz = 330; b.z = 2; b.v = 300; b.safe = 2; Sfx.play('land'); FX.dust(b.x, tdmY(b.x, b.d), 0, 12); } b.y = tdmY(b.x, b.d);
  },
  down(st, b) { const hard = b.vz < -520, x = b.x; b.z = 0; b.vz = 0; if (x > TDM.gap[0] && x < TDM.gap[1]) return; Sfx.play('land'); FX.dust(x, tdmY(x, b.d), 0, hard ? 12 : 5); if (hard) { fxShake(0.3); Cam.punch(0.02); } if (b.big) { b.big = 0; this.say('WE MADE IT!', x, b.y - 170, '#ffcf5a', 40, 1); FX.boom(x, b.y, 0.3); st.combo = 0; this.fuel(st, 0.34); } b.air = 0; b.hop = 0; },
  crash(st, word, q) {
    const b = st.b; if (b.safe > 0 || b.fall > 0 || st.end) return; b.crash = 0.65; b.safe = 2.1; b.v *= 0.3; b.turbo = 0; st.p.pw *= 0.65; st.hits = (st.hits || 0) + 1; st.p.run = 0; st.combo = 0; b.uv = [430, 370]; b.up = [1, 1]; const y = b.y - 34; FX.hit(b.x + 60, y, { k: 1.1, col: '#ffffff', dir: 3.14 }); this.say(word, b.x + 30, y - 130, '#ffffff', 34, 1); FX.shards(b.x + 60, y, 8, ['#ffcf5a', '#ff7f48', '#639cff'], 300); Sfx.play('tdmBonk'); fxShake(0.5); rumble(0, 0.6, 0.6, 220); rumble(1, 0.6, 0.6, 220); if (q) q.hit = st.T;
  },

  // ----- the road and what is on it
  meet(st, dt) {
    const b = st.b; for (const q of st.items) {
      if (q.x < b.x - 1300) continue; if (q.x > b.x + 1500) break; if (q.at && !q.on && q.x - b.x < q.at && b.x > q.x - 2200) { q.on = 1; q.t0 = st.T; Sfx.play(q.k === 'tram' ? 'tdmTram' : q.k === 'goose' ? 'tdmGoose' : q.k === 'melon' ? 'tdmStairs' : q.k === 'crate' ? 'whoosh' : 'tdmStairs'); }
      if (q.v && (q.on || !q.at)) q.x += q.v * dt; if (q.on && q.vd) { q.d += q.vd * dt; const m = q.k === 'melon'; if (q.vd > 0 ? q.d > (m ? 1.28 : 1.4) : q.d < (m ? -0.1 : -0.34)) q.vd = 0; } if (q.k === 'taxi' && !q.honk && q.x - b.x < 420 && q.x > b.x) { q.honk = 1; Sfx.play('tdmSteam'); } if (q.drop && q.on && !q.land && st.T - q.t0 > 0.62) { q.land = 1; FX.dust(q.x, tdmY(q.x, q.d), 0, 14); Sfx.play('land'); fxShake(0.25); }
      if (q.got || q.gone || b.fall > 0) continue; const dx = q.x - b.x, dd = Math.abs(q.d - b.d);
      if (q.k === 'star' || q.k === 'fizz') { if (Math.abs(dx) < (q.k === 'fizz' ? 72 : 64) && dd < 0.13 && Math.abs(q.z - b.z) < 62) { q.got = st.T; const y = tdmY(q.x, q.d) - q.z - 40; if (q.k === 'star') { st.combo = st.T - (st.lastC || -9) < 1 ? st.combo + 1 : 0; st.lastC = st.T; st.stars++; this.fuel(st, 0.012); Sfx.play('tdmStar', st.combo); FX.glint(q.x, y); if (st.combo && st.combo % 10 === 9) this.say('Star line!', b.x, b.y - 150, '#ffe08a', 22); } else { this.fuel(st, 0.3334); FX.ring(q.x, y, 70, '#f6e7b0', 6, 0.35); FX.bubbles(q.x, y, 14); this.say('Lemonade!', q.x, y - 40, '#f6e7b0', 24, 1); } } continue; }
      if (dx < -q.w - 60 || dx > q.w + 58 || dd > q.dw + 0.05) continue; if (q.drop && !q.land) { if (q.on && st.T - q.t0 < 0.42) continue; if (!q.on) continue; }
      if (q.ramp) { if (dx < 0 && dx > -40 && b.z < 6) { b.vz = 610; b.z = 2; b.v = Math.max(b.v, 380); this.say('Wheee!', b.x, b.y - 160, '#ffe08a', 26); Sfx.play('whoosh'); G.players.forEach(p => { p.trick = st.T; }); } continue; }
      if (b.z > q.h * 0.72) { if (!q.over && q.h < 32 && dx < 0) { q.over = 1; if (!q.soft && !q.slip) { this.fuel(st, 0.04); } } continue; }
      if (q.slip) { if (!q.used) { q.used = 1; b.slip = 0.6; FX.splash(b.x + 30, b.y, 1.4); Sfx.play('splash'); } continue; }
      if (q.soft) { q.got = st.T; st.hens++; FX.leaves(b.x + 40, b.y - 30, 12, ['#ffffff', '#ffe9c8', '#ffb45a']); this.say('Bawk!', q.x, b.y - 150, '#ffffff', 24); Sfx.play('tdmHen'); this.fuel(st, 0.05); continue; }
      if (b.safe > 0) continue; const w = { cone: 'Bonk!', hole: 'Clonk!', melon: 'SPLAT!', barrel: 'Bong!', crate: 'CRASH!', goose: 'HONK!', gosling: 'Honk!', tram: 'DING DING!', taxi: 'Clank!', bin: 'Clatter!', cart: 'Crunch!', log: 'Bonk!' }[q.k] || 'Crash!'; this.crash(st, w, q); if (q.k === 'melon') { q.gone = 1; FX.shards(q.x, b.y - 20, 22, ['#ff5a5a', '#ff8a7a', '#3f9a4a', '#ffffff'], 380); } if (q.k === 'cone' || q.k === 'box') { q.fly = st.T; q.gone = 1; } if (q.k === 'goose') { Sfx.play('tdmGoose'); q.mad = st.T; } if (q.k === 'taxi') Sfx.play('tdmSteam'); if (q.k === 'crate' || q.k === 'cart') FX.shards(q.x, b.y - 40, 16, ['#c98f4f', '#8a5a35', '#ffd98a'], 340);
    }
  },
  // close to the others: draughts, bumps, elbows
  rubs(st, dt) {
    const b = st.b; let dr = 0; if (b.fall > 0) return; for (const r of st.riv) { const dx = r.x - b.x, dd = r.d - b.d, near = Math.abs(dd); if (r.done && st.end) continue; if (dx > 110 && dx < 380 && near < 0.13 && b.z < 30) dr = 1; if (Math.abs(dx) > 138 || near > 0.13 || Math.abs(r.z - b.z) > 40 || r.spin > 0) continue;
      if (dx > 84 && b.v > r.v + 12) { if (b.turbo > 0) { this.spin(st, r); continue; } b.v = Math.max(120, r.v - 40); r.v += 70; if (!(st.bumpT > st.T - 0.6)) { st.bumpT = st.T; FX.hit(b.x + 72, b.y - 26, { k: 0.45, col: '#ffffff' }); this.say('Bump!', b.x + 60, b.y - 150, '#ffffff', 20); Sfx.play('cuHit', 0.7); r.td = clamp(r.d + (r.d > 0.5 ? -0.3 : 0.3), 0.1, 0.9); r.next = 1; } }
      else if (Math.abs(dx) < 100) { const s = dd >= 0 ? 1 : -1; if (b.turbo > 0) { this.spin(st, r); continue; } r.d = clamp(r.d + s * dt * 0.7, 0.05, 0.95); b.d = clamp(b.d - s * dt * 0.25, 0.04, 0.96); r.td = clamp(r.d + s * 0.12, 0.08, 0.92); if (st.T % 0.12 < dt) FX.sparks((r.x + b.x) / 2, (r.y + b.y) / 2 - 30, 2, '#ffd76a'); } }
    b.draft = dr ? Math.min(1, (b.draft || 0) + dt * 2) : Math.max(0, (b.draft || 0) - dt * 3); if (dr && b.draft > 0.5) { this.fuel(st, 0.07 * dt); if (!(st.drT > st.T - 6) && st.T > 5) { st.drT = st.T; this.say('Slipstream!', b.x, b.y - 150, '#f6e7b0', 24); } }
  },
  spin(st, r) { r.spin = 1.1; r.v *= 0.45; this.say('Whoops!', r.x, r.y - 150, '#ffffff', 24); FX.ring(r.x, r.y - 30, 80, '#f6e7b0', 5, 0.3); Sfx.play('tdmSkid'); Sfx.play('cuHit'); this.fuel(st, 0.08); },

  // ----- the other five
  rival(st, r, dt) {
    const b = st.b, t = r.t; r.next -= dt; r.spin = Math.max(0, r.spin - dt); r.boost = Math.max(0, r.boost - dt); if (st.T < 1.1) { r.y = tdmY(r.x, r.d); return; }
    // each team has its place in the story: it stays ahead until its part of the race, then it can be caught, then it hangs on behind
    const g = r.x - b.x, sl = tdmSlope(r.x), turn = [0, 1, 2, 3, 5][r.i], P = TDM.parts[turn], L = (turn < 5 ? TDM.parts[turn + 1].x : TDM.fin) - P.x, mine = b.x > P.x + L * [0.25, 0.35, 0.3, 0.3, 0.42][r.i], want = mine ? -250 - r.i * 55 : 170 + r.i * 125 + Math.sin(st.T * 0.5 + r.i * 2) * 50; let v = t.v + clamp((want - g) * 0.7, mine ? -34 : -95, mine ? 150 : 235) - clamp((g - 620) * 0.2, 0, 64) + sl * (sl > 0 ? 330 : 200); if (r.boost > 0) v += 150; if (r.spin > 0) v = 130; if (r.done) { v = Math.max(0, 190 + r.i * 66 - (st.T - r.done) * 130); r.td = 0.1 + r.i * 0.2; }
    r.v += (v - r.v) * Math.min(1, dt * 1.6); if (r.next <= 0 && !r.done) { r.next = 0.35 + Math.random() * 0.3; let best = 1e9; for (let l = 0; l < 5; l++) { const d = 0.1 + l * 0.2; let c = tdmRisk(st, r.x, r.d, d, r.v, 1.5) * 3 + Math.abs(d - r.d) * 0.7 + Math.random() * 0.25; for (const o of st.riv) if (o !== r && Math.abs(o.x - r.x) < 200) c += Math.max(0, 0.16 - Math.abs(o.d - d)) * 6; if (g < 0 && g > -330 && Math.abs(b.d - d) < 0.15) c += 0.6; if (r.i === 0 && g > 110 && g < 420) c += Math.abs(b.d - d) * 0.9; if (c < best) { best = c; r.td = d; } } }
    r.d += clamp((r.td - r.d) * 3, -0.62, 0.62) * dt; const x0 = r.x; r.x += r.v * dt; if (g < -1000 && !r.done) r.x = b.x - 1000; const dy = tdmHill(r.x) - tdmHill(x0);
    if (x0 <= TDM.gap[0] && r.x > TDM.gap[0]) { r.vz = 600; r.z = 2; r.v = 690; }
    if (r.z > 0 || r.vz > 0) { r.vz -= TDM.G * dt; r.z += r.vz * dt + dy; if (r.x > TDM.gap[0] && r.x < TDM.gap[1]) { r.z = Math.max(r.z, 3); r.v = Math.max(r.v, 640); } if (r.z <= 0) { r.z = 0; r.vz = 0; FX.dust(r.x, tdmY(r.x, r.d), 0, 4); } }
    else for (const q of st.items) { if (q.x < r.x - 100) continue; if (q.x > r.x + 220) break; if (q.got || q.gone || q.k === 'star' || q.k === 'fizz' || q.soft || q.slip) continue; const dx = q.x - r.x; if (Math.abs(q.d - r.d) > q.dw + 0.05 || (q.drop && !q.land)) continue; if (q.ramp) { if (dx < 0 && dx > -40) { r.vz = 560; r.z = 2; } continue; } if (q.h < 32 && dx > 40 && dx < q.w + 100) { r.vz = 420; r.z = 1; break; } if (Math.abs(dx) < q.w + 50 && r.spin <= 0 && q.h >= 32) { r.spin = 0.9; r.v *= 0.4; r.next = 0; r.td = r.d + (r.d > 0.5 ? -0.3 : 0.3); if (Math.abs(g) < 700) Sfx.play('tdmBonk'); if (q.k === 'melon') { q.gone = 1; FX.shards(q.x, r.y - 20, 18, ['#ff5a5a', '#3f9a4a', '#ffffff'], 320); } break; } }
    if (!r.done && r.x > TDM.fin) r.done = st.T; r.cr += r.v * 0.0135 * dt; r.wh = (r.wh || 0) + r.v * dt / 24; r.y = tdmY(r.x, r.d); r.a = (r.a || 0) + (Math.atan(r.z > 0 ? clamp(-r.vz / 1500, -0.3, 0.35) : sl) - (r.a || 0)) * Math.min(1, dt * 10);
  },

  cam(st, k) {
    Cam.box = { x: 0, y: 0, w: TDM.end + 900, h: TDM.Y0 + 900 }; const b = st.b, e = st.end > 0, big = b.big || b.fall > 0 ? 1 : 0, z = e ? 1.12 : big ? 0.84 : 0.98 - clamp((b.v - 420) / 300, 0, 1) * 0.09, gy = tdmHill(b.x + (e ? 0 : 130)) * 0.7 + tdmHill(b.x + 420) * (e ? 0 : 0.3) + (e ? tdmHill(b.x) * 0.3 : 0);
    GAMES.look(b.x + (e ? 40 : 175 + b.v * 0.1), gy - 4 - clamp(b.z, 0, 260) * 0.25 - (big ? 50 : 0) + (b.fall > 0 ? 320 : 0), z, k);
  },
};
