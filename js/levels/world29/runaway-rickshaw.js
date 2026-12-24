/* Pip & Bo - Level 29-3 Runaway Rickshaw (team, World 29 Ninja Dojo). */
'use strict';

/* ===== 29-3 Runaway Rickshaw (mode 'rickshaw', World 29 "Ninja Dojo", team, rebuilt Dec 2026) =====
   The brake rope snaps at the top of Market Hill, and a rickshaw full of dumplings races down through the whole town, seen
   from just behind it (STREET in street-view.js draws the streets, RIK in rickshaw-art.js and rickshaw-things.js paints them). One ride, no stops,
   no job swaps:
   PIP hangs on behind and steers: ◀ ▶ swing it across the street, ▲ hops, ▼ drags the feet, the action rings the bell.
     Go round the tall things (stalls, melon carts, barrels, stone lanterns), hop the low ones (crates, logs, holes in the
     bridge), ring the bell for whoever is walking there (geese, bakers with a tray, monks): they jump aside.
   BO stands on the roof with a sword: ◀ ▲ ▶ cut to that side, ▼ ducks. A crow ninja pops up, throws, and a ring closes
     round the side the star comes to: cut as it closes and the star goes back to him. Bamboo bars: duck, or cut them ▲.
     Six good cuts, and the action is a WHIRLWIND: every side at once for three seconds.
   TOGETHER: golden lanterns and gongs stand at the side. Pip steers close, Bo cuts or strikes as they pass. The loose cart
     has five baskets of dumplings; every crash, bonk or star that gets through costs one.
   The places: Market Hill (sunset) - Umbrella Alley (rain, slippery, rolling umbrellas) - the Cherry Steps (wind that pushes,
     torii, monks) - Moon Bridge: BIG CROW on his war cart. He throws volleys and drops barrels, then comes alongside with
     his fan: Bo beats the fan off twice, he reels, and Pip steers into him. Three bumps and he goes through the railing.
     The bridge goes on for ever until then (it takes both). - the Festival, all the way down, and the great leap over the
     castle wall into the feast.
   Every place in the street is { z along it, x across it }; the rickshaw is at st.z, st.x, st.y (height).
   MODES.rickshaw.plan(st, id) is the one place that says what to do next (prompts and the computer brain). */
(() => {
  const K = NINJA, TAU = Math.PI * 2; let PL, P; // (the art loads after the levels: setup takes RIK.PLACES and RIK.pic)
  const S = {
    v: [640, 710, 740, 740, 840], acc: 420, brake: 0.62, boost: 1.32, boostT: 1.5, steer: 540, grip: 7.5, wet: 4, half: 318, cw: 58,
    hop: 440, g: 1400, ramp: 600, lip: 170, lipT: 0.22, bellCd: 1, bellR: 1500, bellMin: 60,
    warn: 0.95, fly: 1.05, gap: 0.62, win: 0.27, perfect: 0.115, late: 0.09, winGold: 0.42, cutCd: 0.14, missCd: 0.26, meter: 6, whirl: 3,
    baskets: 5, inv: 1.3, stopT: 0.3, goldT: 25, idleWait: 25, tGold: 200, tSilver: 260, baoGold: 0.7, baoSilver: 0.45, spGold: 6, spSilver: 16,
  };
  const ZONE = { L: [-116, 92], R: [116, 92], T: [0, 212] }, DIRS = ['L', 'T', 'R'], KEYS = { L: 'left', T: 'jump', R: 'right' };

  /* ---------- the way down ---------- */
  // bends: [length, how hard (+ = right), how much it drops]. things: [z, what, x, ...]
  const COURSE = [
    { len: 21600, road: [[1500, 0, 0], [2300, 3, -70], [1900, -4, 40], [1500, 0, -80], [2500, -3, 30], [2200, 5, -70], [1700, 0, 60], [2400, 4, -70], [2300, -5, 20], [1700, 0, -50], [1600, 3, 0]], things: [
      [700, 'sign', 'Steer!'], [900, 'baos', 0, 3], [1800, 'stall', -200, 0], [1700, 'baos', 170, 4], [2800, 'cart', 170, 0], [2700, 'baos', -150, 4], [3500, 'sign', 'Slash!'], [4000, 'star', 'L'],
      [4700, 'sign', 'Hop!'], [5200, 'crates', 0, 0], [5100, 'arc', 0, 4], [5900, 'star', 'R'], [6500, 'sign', 'Ring!'], [7200, 'geese', 0], [7900, 'stall', 215, 1], [7950, 'stall', -245, 2], [7850, 'baos', -15, 3], [8700, 'star', 'T'],
      [9300, 'gold', -210], [10100, 'cart', -40, 1], [10050, 'baos', 215, 4], [10800, 'star', 'LR'], [11700, 'canal', 0, 330], [12950, 'bakers', 0], [13700, 'star', 'R'], [14350, 'barrels', -190], [14450, 'barrels', 130], [14300, 'baos', -40, 3],
      [15200, 'gong', 285], [15900, 'bar'], [16700, 'crates', -130, 1], [16750, 'stall', 220, 3], [16650, 'arc', -130, 4], [17500, 'star', 'TL'], [18250, 'geese', -80], [18900, 'stall', -190, 0], [19350, 'cart', 190, 0], [19800, 'stall', -190, 2], [18850, 'baos', 150, 3], [19300, 'baos', -110, 3], [19750, 'baos', 150, 3], [20700, 'carpet', 0]] },
    { len: 19200, road: [[1500, 0, 0], [2000, -6, -60], [1800, 6, 40], [1700, 0, -90], [2200, 5, 50], [2400, -6, -80], [1600, 0, 50], [2300, 6, -60], [2200, -4, 20], [1500, 0, 0]], things: [
      [900, 'star', 'L'], [1500, 'baos', -160, 4], [1600, 'brolly', 200, -1], [2500, 'star', 'R'], [3100, 'crates', 60, 1], [3000, 'arc', 60, 4], [3900, 'stall', -200, 1], [3850, 'baos', 130, 4], [4600, 'star', 'TR'], [5300, 'brolly', -240, 1], [5450, 'brolly', 240, -1], [6200, 'gold', 215], [6900, 'canal', 0, 380], [8300, 'star', 'LR'], [9000, 'bakers', 40],
      [9700, 'bar'], [10400, 'barrels', 0], [10300, 'baos', -190, 4], [11100, 'star', 'LT'], [11800, 'brolly', 260, -1], [11950, 'brolly', -260, 1], [12100, 'brolly', 260, -1], [12700, 'gong', -285], [13400, 'star', 'R'], [13900, 'log', 0], [13800, 'arc', 0, 4], [14600, 'cart', -190, 0], [14700, 'stall', 230, 2], [14550, 'baos', 20, 3], [15400, 'star', 'LRL'], [16500, 'geese', 60], [17100, 'gold', -205], [17800, 'star', 'TR'], [18300, 'carpet', 0]] },
    { len: 19200, road: [[1400, 0, 0], [2400, 3, -160], [1500, 0, 20], [2400, -4, -160], [1800, 0, 30], [2600, 5, -170], [1500, 0, 20], [2400, -4, -150], [3200, 0, -20]], things: [
      [800, 'baos', 0, 4], [1400, 'star', 'LR'], [2100, 'toro', -120], [2150, 'toro', 200], [2050, 'baos', 40, 3], [2900, 'monks', 0], [3500, 'bar'], [4200, 'star', 'T'], [4600, 'wind', 1, 1900], [4900, 'toro', 220], [4800, 'baos', -60, 5], [5700, 'toro', -60], [5700, 'baos', 190, 4], [6500, 'star', 'RT'], [7100, 'gold', 215], [7800, 'log', 0], [7700, 'arc', 0, 4], [8500, 'star', 'LTR'],
      [9400, 'monks', -60], [10000, 'wind', -1, 2100], [10200, 'toro', -210], [10300, 'baos', 40, 5], [11000, 'toro', 60], [11000, 'baos', -180, 4], [11600, 'bar'], [12300, 'gong', 285], [13000, 'star', 'LR'], [13600, 'crates', 0, 1], [13500, 'arc', 0, 4], [14300, 'monks', 60], [15000, 'star', 'TLT'], [16000, 'canal', 0, 420], [17500, 'gold', -205], [18100, 'carpet', 0]] },
    // the bridge: a run up, a stretch that repeats (LOOP) while Big Crow is there, and a run out
    { len: 31200, road: [[31200, 0, 0]], things: [[700, 'baos', 0, 4], [1500, 'hole', -170, 110], [1450, 'baos', 160, 3], [2300, 'hole', 150, 120], [2250, 'baos', -150, 3], [3000, 'star', 'LR'],
      [21000, 'hole', -160, 120], [20900, 'baos', 150, 4], [21800, 'hole', 160, 120], [21700, 'baos', -150, 4], [22600, 'carpet', 0], [23600, 'hole', 0, 130], [23500, 'arc', 0, 5], [24500, 'hole', -190, 110], [24500, 'hole', 190, 110], [24400, 'baos', 0, 5], [25500, 'carpet', 0], [26300, 'hole', 0, 130], [26200, 'arc', 0, 5], [27300, 'hole', -170, 120], [27200, 'baos', 150, 5], [28400, 'carpet', 0], [29300, 'baos', 0, 8]] },
    { len: 20400, road: [[1500, 0, 0], [2400, 5, -90], [1900, -5, 30], [2300, 4, -90], [1600, 0, 50], [2300, -6, -90], [2000, 5, 30], [2200, -4, -80], [4200, 0, -40]], things: [
      [700, 'baos', -120, 5], [1500, 'star', 'LR'], [2200, 'drum', 190], [2250, 'drum', -230], [2150, 'baos', -10, 4], [3000, 'dragon', 0], [3700, 'star', 'TR'], [4300, 'carpet', -120], [4350, 'baos', -120, 5], [5200, 'crates', -60, 0], [5100, 'arc', -60, 5], [5900, 'gold', 210], [6600, 'star', 'LTR'], [7400, 'stall', -200, 0], [7850, 'drum', 180], [7350, 'baos', 130, 3], [7800, 'baos', -110, 4], [8600, 'bar'], [9200, 'gong', -285], [9900, 'canal', 0, 440],
      [11300, 'star', 'RLR'], [12000, 'geese', 0], [12700, 'carpet', 120], [12750, 'baos', 120, 5], [13500, 'log', 0], [13400, 'arc', 0, 5], [14200, 'star', 'LRT'], [14900, 'dragon', 0], [15600, 'gold', -205], [16200, 'gold', 205], [16900, 'baos', 0, 8], [18200, 'carpet', 0], [18250, 'baos', 0, 6]] },
  ];
  const LOOP = 12000, KIND = {
    stall: { hw: 92, solid: 1 }, cart: { hw: 82, solid: 1 }, barrels: { hw: 62, solid: 1 }, toro: { hw: 34, solid: 1 }, drum: { hw: 76, solid: 1 }, brolly: { hw: 40, solid: 1 }, keg: { hw: 40, solid: 1 },
    crates: { hw: 104, low: 1, h: 42 }, log: { hw: 150, low: 1, h: 40 }, hole: { hole: 1, low: 1, h: 4 }, geese: { hw: 104, crowd: 1 }, bakers: { hw: 140, crowd: 1 }, monks: { hw: 150, crowd: 1 }, dragon: { hw: 210, crowd: 1 },
    gold: { cut: 1, reach: 205 }, gong: { cut: 1, reach: 275, hw: 78, solid: 1 },
  };
  const START = [0]; COURSE.forEach((c, i) => START.push(START[i] + c.len)); const BZ = START[3], L0 = BZ + 4800, END = START[5], N = Math.ceil((END + 6000) / 40);
  let canals = []; const inCanal = z => canals.some(([a, b]) => z > a && z < b);
  function build() {
    const cv = new Float32Array(N + 2), hy = new Float32Array(N + 2), items = [], stars = []; let z = 0, y = 0, id = 0; const add = (z, k, x = 0, o = {}) => items.push(Object.assign({ id: id++, z, k, x, hw: (KIND[k] || {}).hw || 0 }, o));
    COURSE.forEach((C, p) => { for (const [len, bend, drop] of C.road) { const a = Math.round(z / STREET.SEG), n = Math.round(len / STREET.SEG); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; cv[a + i] = bend * 1e-4 * Math.min(1, Math.sin(u * Math.PI) * 1.5); hy[a + i] = y + drop * K.smooth(u) + (p === 3 ? 0 : Math.sin(u * TAU * 2) * 9); } y += drop; z += len; } });
    for (let i = Math.round(z / STREET.SEG); i < hy.length; i++) hy[i] = y;
    COURSE.forEach((C, p) => {
      const Z = START[p]; for (const [dz, k, a, b] of C.things) { const z = Z + dz;
        if (k === 'star') stars.push({ z, seq: a }); else if (k === 'baos') for (let i = 0; i < b; i++) add(z + i * 95, 'bao', a, { y: 26 }); else if (k === 'arc') for (let i = 0; i < b; i++) { const u = (i + 0.5) / b; add(z - 110 + u * 440, 'bao', a, { y: 34 + 78 * Math.sin(u * Math.PI) }); }
        else if (k === 'canal') { add(z, 'ramp', 0, { len: 150 }); add(z + 150, 'canal', 0, { len: b }); for (let i = 0; i < 5; i++) { const u = (i + 0.6) / 5.4; add(z + 130 + u * (b + 170), 'bao', 0, { y: 70 + 150 * Math.sin(u * Math.PI) }); } }
        else if (k === 'sign') { for (const s of [-1, 1]) add(z, 'kanban', s * 390, { str: a }); } else if (k === 'wind') add(z, 'wind', 0, { dir: a, len: b }); else if (k === 'hole') add(z, 'hole', a, { hw: b, len: 150 }); else if (k === 'brolly') add(z, 'brolly', a, { vx: b * 150, i: id & 3, x0: a }); else if (k === 'carpet') add(z, 'carpet', a, { len: 420 });
        else if (k === 'gold') add(z, 'gold', a, { lx: a - Math.sign(a) * 56, side: Math.sign(a) }); else if (k === 'gong') add(z, 'gong', a, { lx: a }); else add(z, k, a, { i: b || 0 }); }
      // scenery
      const every = (step, off, fn, a = 0, b = C.len) => { for (let q = a + off; q < b - 60; q += step) fn(Z + q, Math.round((q - off) / step)); };
      if (p < 4) add(START[p + 1], 'gate', 0, { i: p }); if (p === 0) every(900, 500, (z, i) => add(z, 'string', 0, { y: 520, i: i % 3 === 2 ? 2 : 0 })); if (p === 1) every(760, 500, (z, i) => add(z, 'string', 0, { y: 500, i: 1 }));
      if (p === 2) { every(270, 130, (z, i) => { for (const s of [-1, 1]) if ((i * 7 + s) % 5) add(z + s * 60, 'tree', s * (560 + (i * 37) % 150), { i: (i + s + 3) % 3, big: 0.9 + (i % 4) * 0.12 }); }); every(540, 300, (z, i) => { for (const s of [-1, 1]) add(z, 'toroS', s * 440); }); every(330, 200, (z, i) => { for (const s of [-1, 1]) add(z + s * 90, 'azalea', s * (600 + (i * 53) % 120), { i: (i + s + 3) % 3 }); }); every(330, 400, z => add(z, 'torii'), 4300, 7200); every(330, 400, z => add(z, 'torii'), 9700, 12600); every(1500, 900, z => add(z, 'torii')); }
      if (p === 3) every(600, 300, (z, i) => { for (const s of [-1, 1]) add(z, 'lampS', s * 466, { i }); }); if (p === 3) every(1200, 500, (z, i) => { for (const s of [-1, 1]) add(z + s * 260, 'boat', s * (980 + (i * 233) % 620), { i: (i + s + 1) & 1 }); }); if (p === 4) { every(700, 400, (z, i) => add(z, 'string', 0, { y: 520, i: i & 1 ? 0 : 2 })); every(500, 260, (z, i) => { for (const s of [-1, 1]) add(z, 'flag', s * 424, { i: (i + s + 4) % 4 }); }); }
    });
    // people and things along the house fronts, the ends of the houses beyond a canal (nobody stands in the water, or behind a board)
    canals = items.filter(q => q.k === 'canal').map(q => [q.z - 20, q.z + q.len + 20]); for (const q of items.filter(q => q.k === 'canal' && placeAt(q.z) < 2)) for (const s of [-1, 1]) add(q.z + q.len + 30, 'gable', s * 470, { i: placeAt(q.z) });
    const taken = items.filter(q => ['kanban', 'gong', 'gate', 'ramp', 'gable', 'toroS', 'flag', 'torii'].includes(q.k)), R = Brush.rng(29); COURSE.forEach((C, p) => { if (p === 3) return; for (const s of [-1, 1]) for (let z = START[p] + 420 + R(0, 200), n = p; z < START[p + 1] - 300; z += R(...[[260, 520], [340, 640], [620, 1100], 0, [420, 760]][p]), n++) if (!inCanal(z - 60) && !inCanal(z + 60) && !taken.some(q => Math.abs(q.z - z) < 110 && (!q.x || q.x * s > 0))) { if (p < 2 && R() < 0.36) add(z, 'pot', s * 432, { i: R.int(0, 3) }); else add(z, 'side', s * R(418, 436), { i: p === 1 ? R.int(0, 3) : R.int(0, 7), wet: p === 1 ? 1 : 0 }); } });
    items.sort((a, b) => a.z - b.z || a.id - b.id); return { cv, hy, items, stars };
  }
  const placeAt = z => { for (let k = 4; k > 0; k--) if (z >= START[k]) return k; return 0; };
  const has = (st, k) => st.baskets > 0 || k;

  /* ---------- the start ---------- */
  function start(st) {
    const R = build(); st.road = R; st.items = R.items; st.evs = R.stars.map(q => Object.assign({}, q)); st.total = R.items.reduce((n, q) => n + (q.k === 'bao' ? 1 : q.k === 'gold' ? 5 : q.k === 'gong' ? 3 : 0), 0);
    Object.assign(st, { clock: 0, asked: null, ease: 0, state: 'top', z: 240, x: 0, y: 0, vy: 0, v: 0, vx: 0, tilt: 0, bump: 0, boost: 0, stop: 0, inv: 0, air: false, got: 0, baskets: S.baskets, gold: 0, sinceS: 0, place: -1, was: -1, mix: 1, bell: 0, bellT: -9, throwers: [], stars: [], debris: [], boss: null, fly: null, lipT: -9, brake: false, look: 0, wheel: 0, whirl: 0, meter: 0, camX: 0, wind: 0, pl: [{ act: 'none' }, { act: 'none' }], plT: 0, waiting: false });
    STREET.view(R, 240, 0); st.bo = { dir: 'R', face: 1, cutT: -9, cd: 0, duck: false, dizzy: 0, hop: 0 }; st.pip = { bellT: -9, turn: 0 };
  }
  // a floating word. Only one at a time in one place: a small one gives way to a bigger one that is still there
  function pop(st, x, y, s, col, size = 18) {
    y = Math.max(y, (st.boss ? 140 : 30) + size * 0.6); const w = (s, size) => s.length * size * (s === s.toUpperCase() ? 0.35 : 0.27), close = q => q.t < 1.3 && (st.boss && y < 250 && q.y < 250 || Math.abs(q.y - q.t * 30 - y) < (q.size + size) * 0.62 && Math.abs(q.x - x) < w(q.s, q.size) + w(s, size));   // (over Big Crow there is room for one word)
    if (st.pops.some(q => close(q) && q.size >= size && q.t < (q.size > size ? 1.1 : 0.5))) return; st.pops = st.pops.filter(q => !close(q)); K.pop(st, x, y, s, col, size);
  }
  const say = (st, X, s, col = '#ffffff', size = 26, dy = 0) => { const p = STREET.at(st.z, st.x + X, st.y + 210); if (p) pop(st, clamp(p.X, 120, W - 120), p.Y - 12 - size * 0.4 - dy, s, col, size); };
  const spot = (z, x, y) => STREET.at(z, x, y) || { X: W / 2, Y: H, s: 1, d: 440 };

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.road) return; K.track(st); st.waiting = 'go duel top'.includes(st.state) && G.time > 1 && K.idle(st, dt, S.idleWait); if (st.waiting || G.introT > 0) { K.tickFx(st, 0); return; }
    st.clock += dt; const t = st.clock, k = placeAt(st.z); if (k !== st.place) { st.was = st.place; st.place = k; st.turnWas = st.turn; st.turn = 0; st.mix = st.was < 0 ? 1 : 0; if (st.state !== 'fly') { HUD.chapter(PL[k].title, PL[k].sub); Music.cue({ amb: PL[k].amb }); if (st.was >= 0) { Sfx.play('rikGate'); st.boost = Math.max(st.boost, 0.8); } } } st.mix = Math.min(1, st.mix + dt / 1.2);
    st.inv = Math.max(0, st.inv - dt); st.boost = Math.max(0, st.boost - dt); st.bell = Math.max(0, st.bell - dt); st.gold = Math.max(0, st.gold - dt); st.whirl = Math.max(0, st.whirl - dt);
    if (st.state === 'top') { st.v = t < 1.5 ? 0 : Math.min(S.v[0], (t - 1.5) * 330); if (t >= 1.5 && !st.snap) { st.snap = 1; Sfx.play('rikTwang'); say(st, 0, 'TWANG!', '#ffe07a', 40); fxShake(0.3); } if (t > 3.2) st.state = 'go'; }
    if (st.state === 'fly') flying(st, dt); else { ride(st, dt); hands(st, dt); if (st.state !== 'top') { things(st, dt); crows(st, dt); } if (st.boss) duel(st, dt); loops(st); if (st.z >= END && st.state !== 'fly') leap(st); }
    if ((st.plT -= dt) <= 0) { st.plT = 1 / 40; st.pl = [planPip(st), planBo(st)]; }
    for (const q of st.debris) { q.t += dt; q.vy -= 1300 * dt; q.y += q.vy * dt; q.x += q.vx * dt; q.z += q.vz * dt; q.r += q.vr * dt; if (q.y < 0 && q.vy < 0) { q.y = 0; q.vy *= -0.5; q.vx *= 0.7; } } st.debris = st.debris.filter(q => q.t < 1.6 && q.z > st.z - 420);
    K.tickFx(st, dt);
  }
  function ride(st, dt) {
    const i = G.players[0].input, can = st.stop <= 0, dir = can ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, k = st.place, wet = k === 1; st.stop = Math.max(0, st.stop - dt); st.brake = !!i.down && !st.air && st.state !== 'top';
    let want = S.v[k] * (st.boost > 0 ? S.boost : 1) * (st.brake ? S.brake : 1); const sl = (STREET.num(st.road.hy, st.z + 80) - STREET.num(st.road.hy, st.z - 80)) / 160; want *= 1 - sl * 1.1; if (st.stop > 0) want = 60;
    if (st.state !== 'top') st.v = approach(st.v, want, dt * (st.v > want ? (st.stop > 0 ? 4000 : 700) : S.acc)); st.z += st.v * dt; st.wheel += st.v * dt * 0.02;
    const go = st.state === 'top' ? Math.min(1, st.v / 300) : 1; st.vx += (dir * S.steer * go * (st.brake ? 1.12 : 1) - st.vx) * Math.min(1, dt * (st.air ? 1.6 : wet ? S.wet : S.grip)); st.wind = 0; for (const q of near(st, -2400, 100)) if (q.k === 'wind' && st.z > q.z && st.z < q.z + q.len) st.wind = q.dir;
    const cv = STREET.num(st.road.cv, st.z); st.x += (st.vx - (st.air ? 0 : cv * st.v * st.v * 0.42) + st.wind * (st.air ? 170 : 105)) * dt; st.tilt += ((st.vx / S.steer) * 0.16 - cv * 260 - st.tilt) * Math.min(1, dt * 8);
    if (Math.abs(st.x) > S.half) { st.x = Math.sign(st.x) * S.half; if (Math.abs(st.vx) > 120 && st.clock - (st.scr || -9) > 0.25) { st.scr = st.clock; Sfx.play('rikScrape'); const p = spot(st.z, st.x + Math.sign(st.x) * 66, 30); FX.sparks(p.X, p.Y, 8, '#ffd24a', st.x > 0 ? 3.6 : -0.5, 0.6, 300); } st.vx *= -0.2; }
    // hop, ramps, coming down
    if (can && G.players[0].pendingJump && st.state !== 'top') { if (!st.air) { st.air = true; st.vy = S.hop; Sfx.play('rikHop'); st.stats.hops++; dust(st, 6); } st.lipT = st.clock; }
    if (st.air) { st.vy -= S.g * dt; st.y += st.vy * dt; if (st.y <= 0 && st.vy < 0) { const hard = st.vy < -520; st.y = 0; st.air = false; st.bump = hard ? 1 : 0.5; Sfx.play(hard ? 'rikSlam' : 'rikLand'); dust(st, hard ? 14 : 7); if (hard) { fxShake(0.16); rumble(0, 0.4, 0.4, 120); rumble(1, 0.4, 0.4, 120); } st.vy = 0; } }
    st.bump = Math.max(0, st.bump - dt * 3); if (!st.air && k === 2 && st.v > 300 && (st.rattle = (st.rattle || 0) + st.v * dt) > 100) { st.rattle -= 100; st.bump = Math.max(st.bump, 0.34); Sfx.play('rikStep', 1 + (st.z / 100 & 1) * 0.12); }
    st.camX += (st.x * 0.74 - st.camX) * Math.min(1, dt * 7);
  }
  const dust = (st, n) => { for (const s of [-1, 1]) { const p = spot(st.z - 10, st.x + s * 60, 0); if (st.place === 1) FX.splash(p.X, p.Y, n / 16); else FX.dust(p.X, p.Y, s, n >> 1); } };
  const near = (st, a, b) => { const L = st.items; let lo = 0, hi = L.length; const z0 = st.z + a; while (lo < hi) { const m = (lo + hi) >> 1; if (L[m].z < z0) lo = m + 1; else hi = m; } const out = []; for (; lo < L.length && L[lo].z <= st.z + b; lo++) out.push(L[lo]); return out; };

  /* ---------- the bell and the sword ---------- */
  const inT = (st, q) => (q.z - st.z) / Math.max(260, st.v);                                    // seconds until it is beside them
  const sideOf = (st, q) => { const d = q.lx - st.x; return Math.abs(d) < 52 ? 'T' : d < 0 ? 'L' : 'R'; }, inReach = (st, q) => Math.abs(q.lx - st.x) <= KIND[q.k].reach;
  function hands(st, dt) {
    const a = G.players[0], b = G.players[1], bo = st.bo, i = b.input; if (st.state === 'top') return;
    if (a.pendingAct && st.bell <= 0) { st.bell = S.bellCd; st.pip.bellT = st.clock; st.stats.bells++; Sfx.play('rikBell'); for (const q of near(st, 0, S.bellR)) if (KIND[q.k] && KIND[q.k].crowd && !q.off && !q.hit) { q.off = st.clock; q.dir = Math.sign(q.x - st.x) || (q.id & 1 ? 1 : -1); st.stats.rung++; Sfx.play(q.k === 'geese' ? 'rikHonk' : 'rikHey'); const p = spot(q.z, q.x, 120); pop(st, p.X, p.Y, { geese: 'HONK!', bakers: 'Whoa!', monks: 'Oh my!', dragon: 'Hup!' }[q.k], '#ffffff', 22); } }
    bo.cd = Math.max(0, bo.cd - dt); bo.dizzy = Math.max(0, bo.dizzy - dt); bo.duck = !!i.down && bo.dizzy <= 0;
    const press = { L: i.left && !bo.pl, R: i.right && !bo.pr, T: b.pendingJump }; bo.pl = !!i.left; bo.pr = !!i.right;
    if (b.pendingAct && st.meter >= S.meter && st.whirl <= 0) { st.meter = 0; st.whirl = S.whirl; st.stats.whirls++; Sfx.play('rikWhirl'); say(st, 0, 'WHIRLWIND!', '#9fe8ff', 36); }
    else if (b.pendingAct && bo.dizzy <= 0 && bo.cd <= 0) { const q = st.stars.filter(s => s.st === 'in').sort((u, v) => u.t - v.t)[0]; if (q && q.t < 0.5) press[q.zone] = true; else press[bo.face > 0 ? 'R' : 'L'] = true; } // (the action cuts at whatever comes next)
    if (st.whirl > 0) { for (const d of DIRS) cut(st, d, true); return; }
    if (bo.dizzy <= 0 && bo.cd <= 0) for (const d of DIRS) if (press[d]) { bo.cutT = st.clock; bo.dir = d; if (d !== 'T') bo.face = d === 'L' ? -1 : 1; bo.duck = false; bo.cd = cut(st, d) ? S.cutCd : S.missCd; Sfx.play('ninjaWhoosh', d === 'T' ? 1.3 : 1); st.stats.cuts++; break; }
  }
  function cut(st, d, whirl) {
    let n = 0; const win = (st.gold > 0 ? S.winGold : S.win) + 0.06 * st.ease;   // (each time they need help, an early cut counts a little sooner too)
    for (const s of st.stars) if (s.st === 'in' && s.zone === d && s.t <= (whirl ? 0.12 : win)) { n++; const good = !whirl && s.t <= S.perfect && s.t > -0.06; back(st, s, good); }
    for (const q of near(st, -70, 600)) {
      if (q.k === 'bar' && d === 'T' && !q.cut && !q.hit && inT(st, q) < (whirl ? 0.1 : 0.32) && inT(st, q) > -0.06) { q.cut = st.clock; n++; st.stats.bars++; Sfx.play('rikChop'); say(st, 0, 'CHOP!', '#d8ff9a', 30); fxShake(0.08); meter(st, 1); for (let i = 0; i < 6; i++) bit(st, q.z, -200 + i * 80, 190, ['#c8b84a', '#7fae5a'][i & 1]); }
      else if ((q.k === 'gold' || q.k === 'gong') && !q.cut && sideOf(st, q) === d && inReach(st, q) && inT(st, q) < (whirl ? 0.1 : 0.34) && inT(st, q) > -0.12) {
        q.cut = st.clock; n++; const p = spot(q.z, q.lx, q.k === 'gold' ? 170 : 120); if (q.k === 'gold') { st.got += 5; st.stats.golds++; Sfx.play('rikGold'); FX.hit(p.X, p.Y, { k: 0.9, col: '#ffe07a' }); pop(st, p.X, p.Y - 40, '+5', '#ffe07a', 38); for (let i = 0; i < 5; i++) bit(st, q.z, q.lx, 170, 'bao'); } else { st.got += 3; st.stats.gongs++; st.boost = S.boostT; Sfx.play('rikGong'); FX.hit(p.X, p.Y, { k: 1, col: '#ffd24a' }); FX.ring(p.X, p.Y, 130, '#ffe08a', 6, 0.6); pop(st, p.X, p.Y - 60, 'GONG! +3', '#ffe07a', 34); fxShake(0.18); } meter(st, 1);
      }
    }
    return n;
  }
  const meter = (st, n) => { if (st.whirl > 0) return; const m = st.meter; st.meter = Math.min(S.meter, st.meter + n); if (m < S.meter && st.meter === S.meter) Sfx.play('rikFull'); };
  const bit = (st, z, x, y, col) => st.debris.push({ z, x, y, vx: (Math.random() - 0.5) * 420, vy: 260 + Math.random() * 320, vz: st.v * (0.6 + Math.random() * 0.5), t: 0, r: 0, vr: (Math.random() - 0.5) * 14, col });
  function back(st, s, good) {
    const p = zoneAt(st, s.zone); if (good) st.stats.perfects++; st.stats.good++; meter(st, good ? 2 : 1); FX.hit(p.X, p.Y, { k: good ? 0.8 : 0.45, col: good ? '#ffe07a' : '#d8f0ff' }); if (good) { Sfx.play('rikPerfect'); pop(st, p.X, p.Y - 30, 'Perfect!', '#ffe07a', 28); } else Sfx.play('ninjaClang');
    if (s.kind === 'fan') { s.st = 'gone'; st.boss.beat++; return; } s.st = 'back'; s.t = 0; s.hot = good;
  }
  const zoneAt = (st, z) => spot(st.z + 6, st.x + ZONE[z][0], st.y + ZONE[z][1]);

  /* ---------- what goes wrong ---------- */
  function spill(st, word, id = 0) {
    st.stats.spills++; st.sinceS++; Sfx.play('rikSpill'); say(st, 0, word, '#ffb09a', 32); fxShake(0.24); rumble(0, 0.6, 0.6, 220); rumble(1, 0.6, 0.6, 220); st.look = 0.8;
    if (st.baskets > 0) { st.baskets--; st.debris.push({ z: st.z - 20, x: st.x, y: 100, vx: (st.stats.spills & 1 ? 1 : -1) * 190, vy: 420, vz: st.v * 0.72, t: 0, r: 0, vr: 7, col: 'basket' }); for (let i = 0; i < 4; i++) bit(st, st.z, st.x, 90, 'bao'); }
    if (st.sinceS >= 3 && st.gold <= 0) { st.sinceS = 0; st.gold = S.goldT; st.ease = Math.min(3, st.ease + 1); st.baskets = Math.min(S.baskets, st.baskets + 2); K.goldHelp(st, 'Fresh baskets, and a golden sword: cut a little early if you like!'); }
  }
  const BITS = { stall: ['#a8432f', '#a07048', '#e6d8b4'], cart: ['#5f7f46', '#c4603c', '#8a5f3e'], geese: ['#ece6d4', '#d8d4c4', '#f4eedc'], brolly: ['#a8432f', '#e6d8b4', '#6a4a34'], wood: ['#9a6a44', '#c09a64', '#6a4a34'] };
  function crash(st, q, word) {
    if (st.inv > 0 || st.whirl > 9) return; st.inv = S.inv; st.stop = S.stopT; q.hit = st.clock; q.hv = st.x > q.x ? -1 : 1; st.stats.crashes++; st.vx = (Math.sign(st.x - q.x) || 1) * 380; const p = spot(q.z, q.x, 60); FX.hit(p.X, p.Y, { k: 1.2, col: '#ffd98a' }); Sfx.play('rikCrash'); for (let i = 0; i < 9; i++) bit(st, q.z, q.x + (i - 4) * 16, 60, (BITS[q.k] || BITS.wood)[i % 3]); spill(st, word);
  }
  const WORDS = { stall: 'Sorry!!', cart: 'Fruit salad!', barrels: 'Pickles!', toro: 'Bonk!', drum: 'BOOM!', brolly: 'Fwump!', keg: 'Crack!', crates: 'Apples!', log: 'Clonk!', geese: 'Feathers!', bakers: 'Sorry, bakers!', monks: 'Pardon us!', dragon: 'Oof! Dragon!', gong: 'GONNNG!' };
  function things(st, dt) {
    for (const q of near(st, -700, 2600)) {
      if (q.k === 'brolly' && !q.hit && q.z - st.z < 1700) { q.x += q.vx * dt; q.roll = (q.roll || 0) + q.vx * dt / 50; if (Math.abs(q.x) > 330) q.vx = -Math.sign(q.x) * Math.abs(q.vx); }
      if (q.off) q.x += q.dir * 620 * dt * Math.max(0, 1 - (st.clock - q.off) / 0.75);
      const dz = q.z - st.z, D = KIND[q.k];
      if (q.k === 'bao') { if (!q.got && Math.abs(dz) < (st.whirl > 0 ? 130 : 46) && Math.abs(q.x - st.x) < (st.whirl > 0 ? 240 : 76) && Math.abs(q.y - st.y - 40) < 84) { q.got = st.clock; st.got++; st.combo = st.clock - (st.lastB || -9) < 0.5 ? Math.min(12, (st.combo || 0) + 1) : 0; st.lastB = st.clock; Sfx.play('rikBao', st.combo); const p = spot(q.z, q.x, q.y); FX.glint(p.X, p.Y, '#fff2b0'); FX.sparks(p.X, p.Y, 4, '#ffe08a', -1.57, 2, 160); } continue; }
      if (q.k === 'ramp') { if (!st.air && dz <= 0 && dz > -q.len) st.ramp = q; if (st.ramp === q && st.z >= q.z + q.len) { st.ramp = null; st.air = true; const lip = st.clock - st.lipT < S.lipT; st.vy = S.ramp + (lip ? S.lip : 0); st.y = 46; st.stats.jumps++; Sfx.play('rikRamp'); say(st, 0, lip ? 'SUPER JUMP!' : 'Wheeee!', lip ? '#ffe07a' : '#d9ffd0', lip ? 36 : 28); if (lip) { st.boost = 1; st.stats.lips++; } } continue; }
      if (q.k === 'canal') { if (dz <= 0 && -dz < q.len && st.y <= 2 && !st.air && !q.hit) { q.hit = st.clock; st.air = true; st.vy = 640; const p = spot(st.z, st.x, 0); FX.splash(p.X, p.Y, 3); Sfx.play('rikSplash'); if (st.inv <= 0) { st.inv = S.inv; spill(st, 'Splash!'); } } continue; }
      if (q.k === 'carpet') { if (!q.on && dz <= 0 && -dz < q.len && Math.abs(q.x - st.x) < 150 && !st.air) { q.on = 1; st.boost = S.boostT; Sfx.play('rikBoost'); say(st, 0, 'WHOOSH!', '#ffd24a', 30); st.stats.boosts++; } continue; }
      if (q.k === 'bar') { if (dz <= 8 && dz > -60 && !q.cut && !q.hit && !q.pass) { if (st.bo.duck) { q.pass = 1; st.stats.ducks++; Sfx.play('rikSwish'); } else if (st.whirl <= 0) { q.hit = st.clock; st.bo.dizzy = 0.9; if (st.inv <= 0) { st.inv = 0.8; Sfx.play('ninjaBonk'); spill(st, 'BONK!', 1); } } } continue; }
      if (!D || q.hit || q.off) continue; if (D.hole) { if (dz <= 0 && -dz < q.len && st.y < 6 && Math.abs(q.x - st.x) < q.hw - 6 && st.inv <= 0) { q.hit = st.clock; st.inv = S.inv; st.air = true; st.vy = 420; st.v *= 0.5; Sfx.play('rikCrash'); spill(st, 'Clunk!'); } continue; }
      if (!(D.solid || D.low || D.crowd)) continue; if (dz < 34 && dz > -34 && Math.abs(q.x - st.x) < q.hw + S.cw - 12) { if (D.low && st.y > D.h * 0.7) { if (!q.over) { q.over = 1; st.stats.hopped++; } continue; } if (st.y > 125) continue; crash(st, q, WORDS[q.k] || 'Crash!'); }
      else if (!q.phew && dz < -34 && dz > -120) { q.phew = 1; if (D.solid && st.y < 10 && Math.abs(q.x - st.x) < q.hw + S.cw + 20 && st.inv <= 0) { st.stats.close++; Sfx.play('rikPhew'); say(st, 0, 'Phew!', '#d9ffd0', 22); } }
    }
  }

  /* ---------- the Crows ---------- */
  const lateOf = st => S.late + (st.gold > 0 || st.boss ? 0.07 * st.ease : 0); // (each time they need help, a late cut counts a little longer)
  function crows(st, dt) {
    const lead = st.v * (S.warn + S.fly); for (const e of st.evs) if (!e.on && !st.boss && st.z > e.z - lead && st.z < e.z + 200) { e.on = 1; [...e.seq].forEach((zone, i) => send(st, zone, i * S.gap, i)); }
    for (const c of st.throwers) { c.t += dt; if (!c.thrown && c.t >= S.warn) { c.thrown = 1; Sfx.play('ninjaWhoosh', 0.8); st.stars.push({ zone: c.zone, t: S.fly, T: S.fly, st: 'in', c, n: st.stars.length }); st.stats.thrown++; } }
    st.throwers = st.throwers.filter(c => c.z > st.z - 380 && c.t < 6);
    for (const s of st.stars) {
      if (s.st === 'back') { s.t += dt; if (s.t > 0.34) { s.st = 'gone'; if (s.c) { s.c.dizzy = s.c.t; const p = spot(s.c.z, s.c.x, s.c.y + 60); FX.hit(p.X, p.Y, { k: 0.4 }); Sfx.play('ninjaBonk'); pop(st, p.X, p.Y - 30, ['Kraa!', 'Oof!', 'Kaw!'][s.n % 3], '#ffffff', 20); st.stats.bonks++; } else if (st.boss) bossHit(st, s); } continue; }
      if (s.st !== 'in') continue; s.t -= dt; if (st.whirl > 0 && s.t < 0.05) { back(st, s, false); continue; }
      if (s.t < -lateOf(st)) { s.st = 'gone'; st.stats.missed++; const p = zoneAt(st, s.zone); FX.hit(p.X, p.Y, { k: 0.7, col: '#ffb0a0' }); if (st.inv <= 0) { st.inv = 0.5; Sfx.play('rikHit'); spill(st, s.kind === 'fan' ? 'WHACK!' : 'Ouch!', 1); if (s.kind === 'fan') st.vx = (s.zone === 'L' ? 1 : -1) * 420; } }
    }
    st.stars = st.stars.filter(s => s.st !== 'gone');
  }
  // a crow stands on the eaves of the house there; over water, and where there are no houses, they come on kites
  function send(st, zone, wait, n) {
    const s = zone === 'L' ? -1 : zone === 'R' ? 1 : 0, z = st.z + st.v * (S.warn + S.fly + wait) + 430, k = placeAt(z), e = s ? RIK.eave(k, s > 0 ? 1 : 0, z) : null, roof = e !== null && placeAt(e.z) === k && !inCanal(e.z - 90) && !inCanal(e.z + 90);
    st.throwers.push({ zone, t: -wait, z: roof ? e.z : z, x: s * (roof ? 452 : k < 2 || k > 3 ? 300 : 460), y: roof ? e.y : s ? 230 : 330, kite: !roof, n });
  }

  /* ---------- Moon Bridge: Big Crow ---------- */
  function loops(st) {
    if (st.state === 'go' && !st.boss && !st.beaten && st.z > L0 - 900) { st.state = 'duel'; st.boss = { mode: 'in', t: 0, dz: -420, x: 190, hp: 3, beat: 0, arm: 0, n: 0, hurt: 0 }; Sfx.play('rikKraa'); }
    if (st.boss && st.z > L0 + LOOP) { const d = LOOP; st.z -= d; for (const q of st.items) if (q.dyn) q.z -= d; for (const c of st.throwers) c.z -= d; for (const q of st.debris) q.z -= d; st.items.sort((a, b) => a.z - b.z || a.id - b.id); }
  }
  const drop = (st, z, x) => { const q = { id: 90000 + st.items.length, dyn: 1, z, k: 'keg', x, hw: KIND.keg.hw, born: st.clock, roll: 0 }; let i = st.items.findIndex(o => o.z > z); if (i < 0) i = st.items.length; st.items.splice(i, 0, q); };
  function bossHit(st, s) { const b = st.boss; b.hurt = 1; b.hits = (b.hits || 0) + 1; Sfx.play('ninjaBonk'); const p = spot(st.z + b.dz, b.x, 230); FX.hit(p.X, p.Y, { k: 0.6 }); pop(st, p.X, p.Y - 40, ['Kraa!', 'My beak!', 'Oof!'][b.hits % 3], '#ffffff', 24); }
  function duel(st, dt) {
    const b = st.boss, go = m => { b.mode = m; b.t = 0; b.n = 0; }, lvl = 3 - b.hp; b.t += dt; b.hurt = Math.max(0, b.hurt - dt * 2); const at = (x, dz, r) => { b.x += (x - b.x) * Math.min(1, dt * r); b.dz += (dz - b.dz) * Math.min(1, dt * r); };
    if (b.mode === 'in') { at(Math.sin(b.t * 2) * 120, 640, 2.1); if (b.t > 0.5 && !b.said) { b.said = 1; const p = spot(st.z + 500, 0, 300); pop(st, W / 2, 210, 'KRAAA! MY DUMPLINGS!', '#ff9a80', 38); Sfx.play('rikKraa'); } if (b.t > 2.4) go('volley'); }
    else if (b.mode === 'volley') { // he throws, and drops barrels in the lane where they are
      at(Math.sin(st.clock * 1.5) * 210, 640, 3); const seqs = [['L', 'R', 'T'], ['R', 'L', 'T', 'R'], ['T', 'L', 'R', 'L', 'T']], seq = seqs[lvl], gap = 0.86 - lvl * 0.1; b.arm = b.t % gap < 0.3 ? 1 : 0;
      if (b.n < seq.length && b.t > 0.5 + b.n * gap) { st.stars.push({ zone: seq[b.n], t: S.fly * 0.95, T: S.fly * 0.95, st: 'in', from: [b.x, b.dz], n: b.n }); st.stats.thrown++; Sfx.play('ninjaWhoosh', 0.8); if (b.n % 2 === 0) drop(st, st.z + b.dz + 60, clamp(st.x + (b.n ? 60 : -30), -250, 250)); b.n++; }
      if (b.t > 0.5 + seq.length * gap + 1.5) { go('side'); b.side = (b.turns = (b.turns || 0) + 1) & 1 ? 1 : -1; b.beat = 0; Sfx.play('rikKraa'); }
    } else if (b.mode === 'side') { // alongside, with the fan
      const T = 0.95 - lvl * 0.12, x = clamp(st.x + b.side * 235, -330, 330); at(x, 24, b.t < 0.9 ? 3.4 : 9); if (Math.abs(st.x + b.side * 235) > 330) st.x -= b.side * 200 * dt; const k = Math.floor((b.t - 0.9) / (T + 0.45)); if (b.t > 0.9 && k < 2 && k >= b.n) { b.n = k + 1; st.stats.thrown++; st.stars.push({ zone: b.side > 0 ? 'R' : 'L', t: T, T, st: 'in', kind: 'fan', n: k }); }
      const f = st.stars.find(s => s.kind === 'fan' && s.st === 'in'); b.arm = f ? (f.t < 0.05 ? 2 : 1) : b.n && b.t < 0.9 + (T + 0.45) * 2 ? 2 : 0; if (b.n >= 2 && !f) { if (b.beat >= (st.gold > 0 ? 1 : 2)) { go('reel'); Sfx.play('rikFull'); } else { go('off'); st.ease = Math.min(3, st.ease + 1); pop(st, W / 2, 200, 'Kra kra kraaa!', '#ff9a80', 30); } }
    } else if (b.mode === 'reel') { // beaten off balance: steer into him
      b.arm = 3; at(clamp(b.x + Math.sin(b.t * 9) * 5, -340, 340), 24, 5); const d = Math.abs(b.x - st.x); if (d < 176 && !b.hitT) { b.hp--; b.hitT = 1; st.stats.bumps++; const p = spot(st.z + 20, (b.x + st.x) / 2, 80); FX.hit(p.X, p.Y, { k: 1.6, col: '#ffe07a' }); FX.boom(p.X, p.Y, 0.5); Sfx.play('rikBump'); fxShake(0.4); pop(st, W / 2, 190, b.hp ? ['', 'One more!', 'BUMP! Two more!'][b.hp] : 'THROUGH THE RAIL!', '#ffe07a', 42); b.kick = b.side * 900; go(b.hp ? 'flung' : 'out'); st.vx = -b.side * 260; } else if (b.t > 2.6) { b.hitT = 0; go('off'); }
    } else if (b.mode === 'flung' || b.mode === 'off') { b.hitT = 0; b.arm = b.mode === 'flung' ? 3 : 0; if (b.mode === 'flung' && b.t < 0.7) { b.x = clamp(b.x + b.side * 420 * dt, -350, 350); b.spin = b.t / 0.7 * TAU; if ((b.sp = (b.sp || 0) + dt) > 0.06) { b.sp = 0; const p = spot(st.z + b.dz, b.x + b.side * 120, 40); FX.sparks(p.X, p.Y, 6, '#ffd24a', b.side > 0 ? 3.4 : -0.3, 0.6, 340); } } else { b.spin = 0; at(0, 640, 2.6); } if (b.t > (b.mode === 'flung' ? 2.1 : 1.6)) go('volley'); }
    else if (b.mode === 'out') { b.arm = 3; b.spin = (b.spin || 0) + dt * 7; b.x += b.side * 620 * dt; b.y = Math.max(-900, (b.y || 0) + (b.vy === undefined ? (b.vy = 520) : (b.vy -= 1100 * dt)) * dt); if (b.t > 0.35 && !b.rail) { b.rail = st.z; Sfx.play('rikCrash'); for (let i = 0; i < 12; i++) bit(st, st.z + 40, b.side * 460, 50, '#c8402f'); } if (b.t > 1.5 && !b.wet) { b.wet = 1; Sfx.play('rikSplash'); pop(st, W / 2 + b.side * 260, 300, 'SPLOOSH!', '#bfe9ff', 44); fxShake(0.2); } if (b.t > 2.2) { st.beaten = st.clock; st.boss = null; st.state = 'go'; st.boost = 2; st.evs = st.evs.filter(e => e.z > st.z + 1500); const to = BZ + 19600; const d = to - st.z; st.z = to; for (const q of st.debris) q.z += d; } }
    if (b.mode === 'out') st.stars.length = 0;
  }

  /* ---------- the great leap ---------- */
  function leap(st) { const both = st.clock - st.lipT < 0.35 && st.clock - st.bo.hopT < 0.35; st.state = 'fly'; st.fly = { t: 0, both, x: st.x }; st.stats.time = G.time; if (both) { st.stats.leap = 1; } Sfx.play('rikRamp'); Sfx.play('rikCheer'); st.stars.length = 0; st.throwers.length = 0; pop(st, W / 2, 170, both ? 'TOGETHER!' : 'Wheeeee!', '#ffe07a', 46); }
  function flying(st, dt) {
    const f = st.fly, was = f.t; f.t += dt; const hit = q => was < q && f.t >= q; for (const q of [0.4, 0.9, 1.3, 1.8, 2.3, 2.7]) if (hit(q)) Sfx.play('rikBang'); if (hit(3.05)) { Sfx.play('rikSlam'); Sfx.play('rikCrash'); fxShake(0.4); }
    if (hit(3.7)) { f.feast = true; Sfx.play('rikFeast'); } if (f.t > 6.4 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; levelClear(); }
  }

  /* ---------- what to do now ---------- */
  function planPip(st) {
    const o = { act: 'none', x: st.x }; if (!'go duel'.includes(st.state)) return o; const v = Math.max(300, st.v), b = st.boss; o.act = 'steer';
    if (b && (b.mode === 'reel')) { o.act = 'bump'; o.x = b.x; return o; } if (b && b.mode === 'side') { o.x = clamp(st.x, -60, 60); if (Math.abs(st.x) < 70) o.x = st.x; }
    const L = near(st, -40, v * 1.75 + 120).filter(q => !q.hit && !q.off && !q.got && !q.cut && !q.on), bad = [], nice = [];
    for (const q of L) { const D = KIND[q.k], t = (q.z - st.z) / v; if (D && (D.solid || D.low || D.crowd)) bad.push({ q, D, t, x: q.vx ? drift(q, t) : q.x, hw: q.hw + S.cw - (D.hole ? 60 : 0) }); if (q.k === 'bao') nice.push([q.x, 50, 0.3, t]); if (q.k === 'carpet') nice.push([q.x, 100, 0.9, t]); if (q.k === 'gold') { nice.push([q.lx - 108, 46, 1.6, t], [q.lx + 108, 46, 1.6, t]); } if (q.k === 'gong') nice.push([q.lx - Math.sign(q.lx) * 200, 42, 1.4, t]); if (q.k === 'ramp') { o.lip = q; } }
    let best = 1e9; const x0 = o.x; for (let x = -300; x <= 300; x += 20) {
      let c = Math.abs(x - st.x) * 0.0011 + Math.abs(x - (st.aim || 0)) * 0.0006 + Math.abs(x) * 0.0002 + (b && b.mode === 'side' ? Math.abs(x - x0) * 0.004 : 0);
      for (const h of bad) { const d = Math.abs(x - h.x), k = 1 / (0.4 + Math.max(0, h.t)); if (d < h.hw + 16) c += (h.D.solid ? 9 : h.D.crowd ? (st.bell <= Math.max(0, h.t - 0.3) ? 0.5 : 7) : h.D.hole ? 1.8 : 0.9) * k * (d < h.hw ? 1 : 0.4); // and nothing in between that they would run into on the way over
        if (h.D.solid && h.t < 0.75 && (h.x - st.x) * (h.x - x) < 0 && Math.abs(x - st.x) / S.steer > h.t - 0.25) c += 5 * k; }
      for (const [nx, r, w, t] of nice) if (t > 0.05 && Math.abs(x - nx) < r && Math.abs(x - st.x) < S.steer * 0.8 * t + 40) c -= w * (1 - Math.abs(x - nx) / r * 0.4);
      if (c < best) { best = c; o.x = x; } }
    st.aim = o.x; const inWay = h => Math.abs(h.x - st.x) < h.hw + 6;
    for (const h of bad.sort((a, b) => a.t - b.t)) { if (!inWay(h) || h.t < -0.02) continue; if (h.D.crowd && !o.bell) { if (h.t < 1.5 && h.t > 0.05) { o.bell = true; o.what = h.q.k; } } else if (h.D.low && !o.low) { o.low = h; if (h.t < 0.26 && !st.air) o.hop = true; } else if (h.D.solid && !o.bad) o.bad = h; }
    if (o.lip) { const t = (o.lip.z + o.lip.len - st.z) / v; o.lipIn = t; if (t < 0.13 && t > -0.02 && !st.air) o.hop = true; } if (END - st.z < v * 0.16) o.hop = true; return o;
  }
  const drift = (q, t) => { let x = q.x + q.vx * t; const a = 330; for (let i = 0; i < 4; i++) { if (x > a) x = 2 * a - x; else if (x < -a) x = -2 * a - x; } return x; };
  function planBo(st) {
    const o = { act: 'none' }; if (!'go duel'.includes(st.state) || st.bo.dizzy > 0) return o; if (END - st.z < st.v * 0.16) return { act: 'leap' }; const L = []; for (const s of st.stars) if (s.st === 'in' && s.t > -lateOf(st)) L.push({ t: s.t, d: s.zone, s, act: 'cut' });
    for (const q of near(st, -30, st.v * 1.3)) { if (q.cut || q.hit || q.pass) continue; const t = inT(st, q); if (q.k === 'bar') L.push({ t, d: 'T', q, act: 'bar' }); if ((q.k === 'gold' || q.k === 'gong') && inReach(st, q)) L.push({ t: Math.max(0, t), d: sideOf(st, q), q, act: 'cut', nice: 1 }); }
    L.sort((a, b) => a.t - b.t); if (!L.length) return st.meter >= S.meter && st.throwers.length ? { act: 'whirl' } : o; if (st.meter >= S.meter && L.filter(q => q.s && q.t < 1).length >= 2) return Object.assign({ whirl: true }, L[0]); return L[0];
  }
  const plan = (st, id) => st.pl[id.id >= 0 ? id.id : id] || { act: 'none' };

  /* ---------- drawing ---------- */
  // Pictures come from RIK (rickshaw-art.js the streets, rickshaw-things.js what is on them). What has to be drawn anew in
  // every frame (light, water, rain, rings) goes through bare(): the pen would ink and hatch it differently each time.
  let demoing = false; const lamp = (x, y, r, col, a) => { if (!demoing) Lumen.lamp(x, y, r, col, a); }, bare = fn => Quill.bare(fn), INK = '#241a20';
  const alphaAt = d => clamp((d - 100) / 150, 0, 1), WARM = '#f0b060';
  // the sky and the land far below. From one place to the next they ride through a bank of haze: the old land is gone before the new one shows
  function skyPic(st, dy = 0, k = 1) {
    const V = STREET.V, was = st.was >= 0 && st.mix < 0.5, i = was ? st.was : Math.max(0, st.place), turn = -((was ? st.turnWas : st.turn) || 0), w = RIK.SW * k, off = ((-((turn * 260) % w + w) % w) + (W - w) / 2), y = V.hor - RIK.HZ * k + dy, s = RIK.sky(i), Q = PL[i];
    { const g = ctx.createLinearGradient(0, 0, 0, V.hor); g.addColorStop(0, Q.high || Q.deep); g.addColorStop(1, Q.fog); ctx.fillStyle = g; ctx.fillRect(0, 0, W, V.hor + 2); ctx.fillStyle = Q.deep; ctx.fillRect(0, V.hor, W, H - V.hor); }
    if (s) for (const d of [-w, 0, w]) if (off + d < W && off + d + w > 0) ctx.drawImage(s, off + d, y, w + 1, RIK.SH * k);
    if (st.was >= 0 && st.mix < 1) { const a = 1 - Math.abs(st.mix * 2 - 1); ctx.globalAlpha = Math.min(1, a * 1.25); ctx.fillStyle = qMix(PL[st.was].fog, PL[Math.max(0, st.place)].fog, st.mix); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
  // a flat shape lying on the street
  function flat(z0, z1, x0, x1, y = 0) { const V = STREET.V, far = V.z[STREET.N - 3], a = Math.max(z0, V.cz + 70), b = Math.min(z1, far); if (b <= a) return false; const n = Math.max(1, Math.ceil((b - a) / 90)), R = []; ctx.beginPath(); for (let i = 0; i <= n; i++) { const p = STREET.at(a + (b - a) * i / n, x0, y); ctx.lineTo(p.X, p.Y); R.push(STREET.at(a + (b - a) * i / n, x1, y)); } for (const p of R.reverse()) ctx.lineTo(p.X, p.Y); ctx.closePath(); return true; }
  // lines on it: [z, x, z, x, ...] each, y(z) how high it lies there
  function lines(list, w, col, y = () => 0) { ctx.strokeStyle = col; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; for (const L of list) { let s = 0, on = false; ctx.beginPath(); for (let i = 0; i < L.length; i += 2) { const p = STREET.at(L[i], L[i + 1], y(L[i])); if (!p) { on = false; continue; } if (on) ctx.lineTo(p.X, p.Y); else ctx.moveTo(p.X, p.Y); on = true; s = Math.max(s, p.s); } ctx.lineWidth = Math.max(0.5, w * Math.min(1.6, s)); ctx.stroke(); } }
  function each(st, q, p) {
    const t = st.clock, a = alphaAt(p.d); if (a <= 0) return; const s = p.s, put = (sp, x = 0, y = 0, k = 1, al = a) => STREET.put(sp, p.X + x * s, p.Y - y * s, s * k, p.clip, al), hop = q.hit ? st.clock - q.hit : -1, D = KIND[q.k];
    const mirror = (f, fn) => { if (f > 0) return fn(); ctx.save(); ctx.translate(p.X, 0); ctx.scale(-1, 1); ctx.translate(-p.X, 0); fn(); ctx.restore(); };
    if (hop >= 0 && D && !D.hole && !D.crowd) { // knocked flying
      if (hop > 0.9) return; const sp = P[q.k](q.i || 0); ctx.save(); ctx.translate(p.X + q.hv * hop * 500 * s, p.Y - (420 * hop - 700 * hop * hop) * s); ctx.rotate(q.hv * hop * 5); STREET.put(sp, 0, 40 * s, s, 1e9, a * (1 - hop)); ctx.restore(); return;
    }
    switch (q.k) {
      case 'stall': case 'cart': case 'barrels': case 'toro': case 'drum': case 'crates': case 'log': put(P[q.k](q.i || 0)); if (q.k === 'toro' && p.d < 1800) lamp(p.X, p.Y - 126 * s, 110 * s, WARM, 0.35); break;
      case 'gong': put(P.gong()); if (q.cut && t - q.cut < 1.4) bare(() => { const u = (t - q.cut) / 1.4; for (const k of [0, 0.3]) { ctx.globalAlpha = 0.5 * (1 - u) * a; ctx.strokeStyle = '#f0d890'; ctx.lineWidth = 3.4 * s; circle(p.X, p.Y - 124 * s, (66 + (u + k) * 90 + Math.sin(t * 50) * 2) * s); ctx.stroke(); } ctx.globalAlpha = 1; }); break;
      case 'toroS': put(P.toro()); if (p.d < 1500) lamp(p.X, p.Y - 126 * s, 110 * s, WARM, 0.35); break;
      case 'gold': mirror(-q.side, () => put(P.gold(q.cut ? 1 : 0))); if (!q.cut) lamp(p.X - q.side * 58 * s, p.Y - 178 * s, 150 * s, '#f0c45a', 0.6); break;
      case 'brolly': ctx.save(); ctx.translate(p.X, p.Y - 58 * s); ctx.rotate(q.roll || 0); STREET.put(P.brolly(q.i), 0, 58 * s, s, 1e9, a); ctx.restore(); break;
      case 'keg': { const u = clamp((t - q.born) / 0.5, 0, 1); STREET.put(P.keg(), p.X, p.Y - (1 - u) * 90 * s, s, p.clip, a); break; }
      case 'geese': case 'bakers': case 'monks': crowd(st, q, p, a); break; case 'dragon': dragon(st, q, p, a); break;
      case 'bao': if (!q.got) { const y = q.y + Math.sin(t * 4 + q.z * 0.01) * 5; bare(() => { ctx.fillStyle = `rgba(24,16,26,${0.26 * a})`; ctx.beginPath(); ctx.ellipse(p.X, p.Y, 16 * s, 4 * s, 0, 0, 6.3); ctx.fill(); }); put(P.bao(), 0, y); } break;
      case 'kanban': put(P.kanban(q.str)); break; case 'tree': put(P.tree(q.i), 0, 0, q.big, clamp((p.d - 60) / 110, 0, 1)); break; case 'flag': put(P.fan(q.i)); break; case 'azalea': put(P.azalea(q.i)); break;
      case 'side': put(P.side(q.i, q.wet), 0, q.i === 3 || q.i === 6 ? Math.abs(Math.sin(t * 6 + q.id)) * 7 : 0); break; case 'pot': put(P.pot(q.i)); break; case 'gable': mirror(q.x, () => put(P.gable(q.i))); break;
      case 'boat': { const y = -90 + Math.sin(t * 1.3 + q.id) * 5; put(P.boat(q.i), 0, y, 1.25); if (p.d < 2600) lamp(p.X, p.Y - (y + 90) * s, 170 * s, WARM, 0.4); break; }
      case 'string': put(P.string(q.i), 0, q.y); if (q.i < 2 && p.d < 1500) lamp(p.X, p.Y - (q.y - 80) * s, 220 * s, WARM, 0.26); break;
      case 'torii': put(P.torii(), 0, 0, 1.6, clamp((p.d - 60) / 100, 0, 1)); break; case 'gate': put(P.gate(q.i), 0, 0, 1, clamp((p.d - 50) / 90, 0, 1)); break;
      case 'lampS': mirror(q.x, () => put(P.lampS())); if (p.d < 1900) lamp(p.X - Math.sign(q.x) * 46 * s, p.Y - 152 * s, 140 * s, WARM, 0.5); break;
      case 'bar': put(P.bar(q.cut ? 1 : 0)); if (q.cut) { const u = t - q.cut; if (u < 0.8) for (const d of [-1, 1]) { ctx.save(); ctx.translate(p.X + d * (222 + u * 260) * s, p.Y - (196 - u * u * 700) * s); ctx.rotate(d * u * 2.4); STREET.put(P.barHalf(), 0, 0, s, 1e9, a * clamp((0.8 - u) / 0.2, 0, 1)); ctx.restore(); } } break;
    }
  }
  function crowd(st, q, p, a) {
    const t = st.clock, s = p.s, off = q.off ? t - q.off : -1, up = off >= 0 || q.hit || (q.z - st.z < 520), n = q.k === 'bakers' ? 2 : 4, w = q.k === 'geese' ? 58 : q.k === 'monks' ? 74 : 200; const y = off >= 0 && off < 0.6 ? Math.sin(off / 0.6 * Math.PI) * 74 : 0;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w + Math.sin(t * 2 + i) * 5, step = Math.abs(Math.sin(t * 7 + i * 1.7)) * 5; STREET.put(q.k === 'geese' ? P.goose(Math.floor(t * 7 + i) & 1, up ? 1 : 0) : q.k === 'monks' ? P.monk(up ? 1 : 0) : P.folk(i ? 2 : 1, true), p.X + x * s, p.Y - (y * (1 - i * 0.12) + step) * s, s, p.clip, a); }
    if (q.k === 'bakers') STREET.put(P.tray(), p.X, p.Y - (112 + y * 1.3) * s, s, p.clip, a);
  }
  function dragon(st, q, p, a) { // five dancers carry one long dragon on poles: at the bell it rears up into an arch
    const t = st.clock, s = p.s, off = q.off ? K.smooth((t - q.off) / 0.45) : 0, X = q.off ? q.x0 || 0 : q.x, n = 17; if (!q.off) q.x0 = q.x; const px = p.X - (q.x - X) * s, y = u => 128 + Math.sin(t * 5 + u * 4) * 12 + off * (300 * (1 - u * u)), at = u => [px + u * (230 + off * 120) * s, p.Y - y(u) * s];
    for (let i = 0; i < 5; i++) { const u = i / 2.5 * 0.88 - 0.7, [bx, by] = at(u), x = px + u * (230 + off * 120) * s, f = p.Y - Math.abs(Math.sin(t * 8 + i)) * 7 * s; bare(() => { ctx.lineCap = 'round'; for (const [w, col] of [[8, INK], [5, '#8a6240']]) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(x + 13 * s, f - 84 * s); ctx.lineTo(bx, by); ctx.stroke(); } ctx.globalAlpha = 1; }); STREET.put(P.folk(i, true), x, f, s, p.clip, a); }
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, [x, yy] = at(u), [x1, y1] = at(u + 0.05); ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.atan2(y1 - yy, x1 - x) * 0.8); STREET.put(P.dragonBody(), 0, 0, s * (0.62 + 0.38 * Math.min(1, i / 6)), 1e9, a); ctx.restore(); }
    const [hx, hy] = at(1); STREET.put(P.dragonHead(), hx + 20 * s, hy + 14 * s, s, 1e9, a);
  }
  // one of the gang: on the eaves of a house, or under a black kite where there are none
  const kited = c => c.zone === 'T' || c.kite;
  function crow(st, c) {
    const p = STREET.at(c.z, c.x, c.y); if (!p || c.t < 0) return; const u = Math.min(1, c.t / 0.22), a = alphaAt(p.d), dz = c.dizzy ? c.t - c.dizzy : -1, fly = kited(c), y = dz >= 0 ? 260 * dz - 900 * dz * dz : (fly ? 180 : -110) * (1 - u) * (fly ? 1 : 1), pose = dz >= 0 ? 2 : c.t > 0.3 && !c.thrown ? 1 : 0;
    if (fly) { const k = dz >= 0 ? 1 - dz * 1.4 : 1; if (k > 0) { const X = p.X + (dz >= 0 ? dz * 260 * p.s : 0), Y = p.Y - (188 + (dz >= 0 ? dz * 240 : y)) * p.s; if (dz < 0) bare(() => { ctx.strokeStyle = '#a98a56'; ctx.lineWidth = Math.max(0.8, 3 * p.s); ctx.globalAlpha = a; ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(X + d * 70 * p.s, Y + 10 * p.s); ctx.lineTo(X + d * 26 * p.s, Y + 108 * p.s); } ctx.stroke(); ctx.globalAlpha = 1; }); STREET.put(P.kiteS(), X, Y, p.s * 1.1, 1e9, a * k); } }
    ctx.save(); ctx.translate(p.X, p.Y - y * p.s); if (dz >= 0) ctx.rotate(dz * 6 * (c.x > 0 ? 1 : -1)); STREET.put(P.crow(pose), 0, 0, p.s * 1.35, 1e9, a * (dz > 1 ? clamp(2 - dz, 0, 1) : 1)); ctx.restore();
    if (!c.thrown && c.t > 0.1) { const k = 1 + 0.2 * Math.sin(st.clock * 16); text('!', p.X, p.Y - (fly ? 250 : 205) * p.s, Math.max(20, 60 * p.s) * k, '#ffe07a', 'center', 'body'); }
  }
  function starPos(st, s) { const z = ZONE[s.zone], to = { z: st.z + 10, x: st.x + z[0], y: st.y + z[1] }, c = s.c, b = st.boss, from = c ? { z: c.z, x: c.x + 40, y: c.y + 140 } : { z: st.z + (s.from ? s.from[1] : 600), x: s.from ? s.from[0] : 0, y: 200 }; if (s.st === 'back' && !c && b) { from.z = st.z + b.dz; from.x = b.x; } const u = s.st === 'back' ? 1 - s.t / 0.34 : 1 - s.t / s.T, e = Math.min(1.12, u); return { z: from.z + (to.z - from.z) * e, x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e + Math.sin(clamp(e, 0, 1) * Math.PI) * 60 }; }
  function drawStars(st) {
    for (const s of st.stars) { if (s.kind === 'fan') continue; const q = starPos(st, s), p = STREET.at(q.z, q.x, q.y); if (!p) continue; const r = Math.max(5, 27 * p.s); if (s.st === 'back') { const b = STREET.at(q.z - 130, q.x, q.y); if (b) bare(() => { ctx.strokeStyle = s.hot ? 'rgba(240,206,110,0.6)' : 'rgba(214,230,232,0.5)'; ctx.lineWidth = r * 0.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b.X, b.Y); ctx.lineTo(p.X, p.Y); ctx.stroke(); }); } NJA.star(p.X, p.Y, r, st.clock * 16, s.st === 'back' ? 1 : 0, s.hot ? 1 : 0); }
    bare(() => { for (const s of st.stars) if (s.st === 'in' && s.t < 0.95) { const p = zoneAt(st, s.zone), u = clamp(s.t / 0.95, 0, 1), hot = s.t <= S.perfect, ok = s.t <= S.win, col = hot ? '#ffd76a' : ok ? '#fbe9b4' : '#f6f0e0'; ctx.globalAlpha = clamp((0.95 - s.t) / 0.2, 0, 1); ctx.strokeStyle = 'rgba(24,16,26,0.6)'; ctx.lineWidth = 8.4; circle(p.X, p.Y, 26); ctx.stroke(); ctx.lineWidth = (ok ? 6 : 3.4) + 3; circle(p.X, p.Y, 26 + u * 74); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 4.2; circle(p.X, p.Y, 26); ctx.stroke(); ctx.lineWidth = ok ? 6 : 3.4; circle(p.X, p.Y, 26 + u * 74); ctx.stroke(); ctx.globalAlpha = 1; } });
  }
  // Pip from behind, holding on: the same body, hands and feet as in every level, in the festival coat
  function pipBack(st, x, y, s, lean) {
    const t = st.clock, A = heroArt(), k = A.skin[0], scared = st.look > 0 || st.air, still = reduceMotion ? 0.3 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(lean); for (const q of [-1, 1]) A.foot(q * 5.5 + (st.air ? q * 3 : -lean * 20), st.air ? 3 + Math.sin(t * 22 + q) * 2.5 : 0, st.air ? q * 0.5 : 0, k, q);
    ctx.translate(0, st.air ? -5.5 : -4); for (const q of [-1, 1]) A.limb(q * 9, -13, q * 15, -24, k, 3.6, 3); A.body(0, 22, 26, 1, k); blitSprite(P.coat(), 0, 0);
    bare(() => { // the headband, its knot and the two ends that fly
      const sp = clamp((st.v || 0) / 700, 0.2, 1.2), by = -21.4; ctx.lineCap = ctx.lineJoin = 'round'; for (let pass = 0; pass < 2; pass++) { ctx.strokeStyle = pass ? '#ecd9b6' : '#3d1a10'; ctx.lineWidth = pass ? 3 : 4.6; ctx.beginPath(); ctx.moveTo(-10.4, by + 0.6); ctx.quadraticCurveTo(0, by + 1.8, 10.4, by + 0.6); ctx.stroke(); for (let i = 0; i < 2; i++) { const w = Math.sin(t * 13 + i * 1.4) * 4 * still, q = i ? 1 : -1; ctx.lineWidth = pass ? 2.6 : 4.1; ctx.beginPath(); ctx.moveTo(q * 1.4, by + 1.4); ctx.bezierCurveTo(q * 6, by + w * 0.4, q * 8 - lean * 14, by + 6 + w, q * 11 - lean * 24, by + 1 + sp * 13 + w * 1.4); ctx.stroke(); } }
      ctx.fillStyle = '#ecd9b6'; ctx.strokeStyle = '#3d1a10'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(0, by + 1.6, 2.7, 2.2, 0, 0, 6.3); ctx.fill(); ctx.stroke();
    });
    ctx.save(); ctx.translate(0, -25.4); A.sprout({ sway: Math.sin(t * 9) * 0.16 * still - lean * 1.2 }, t, still); ctx.restore();
    if (scared && st.state !== 'top') bare(() => { ctx.strokeStyle = 'rgba(250,240,214,0.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 1.4; for (const q of [-1, 1]) { const r = 22 + (t * 60 + q * 9) % 9; ctx.beginPath(); ctx.moveTo(q * r * 0.7, -r * 0.9 - 8); ctx.lineTo(q * (r + 5) * 0.7, -(r + 5) * 0.9 - 8); ctx.stroke(); } }); ctx.restore();
  }
  const on = (sp, x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); blitSprite(sp, 0, 0); ctx.restore(); }; // (STREET.put drops what is off the screen, and these are placed on the cart)
  function rickshaw(st) {
    const t = st.clock, sh = spot(st.z, st.x, 0), p = spot(st.z, st.x, st.y), s = p.s, shake = st.v > 100 && !st.air ? Math.sin(t * 47) * 1.1 + Math.sin(t * 31) * 0.8 : 0, sq = st.bump * Math.sin(st.bump * 9) * 5; if (st.inv > 0 && st.inv < 1 && Math.sin(t * 40) > 0.6) ctx.globalAlpha = 0.7;
    bare(() => { ctx.fillStyle = 'rgba(18,12,22,' + clamp(0.46 - st.y * 0.0008, 0.14, 0.46) + ')'; ctx.beginPath(); ctx.ellipse(sh.X, sh.Y, 86 * s * clamp(1 - st.y * 0.0012, 0.5, 1), 15 * s, 0, 0, 6.3); ctx.fill(); });
    ctx.save(); ctx.translate(p.X, p.Y + (shake + sq) * s); ctx.rotate(st.tilt * 0.6 + (st.stop > 0 ? Math.sin(t * 40) * 0.05 : 0) + (st.air ? Math.sin(t * 5) * 0.03 : 0)); ctx.scale(s, s);
    // wheels, edge on: the light on the iron tyres runs round
    for (const k of [-1, 1]) { const lift = Math.max(0, -k * st.tilt) * 30, x = k * 66, wy = -36 - lift; on(P.rim(), x, wy, 1); bare(() => { ctx.strokeStyle = 'rgba(236,206,150,0.8)'; ctx.lineCap = 'round'; ctx.lineWidth = 1.5; const al = ctx.globalAlpha; for (let i = 0; i < 5; i++) { const a = ((st.wheel * 0.9 + i / 5) % 1) * 2 - 1, y = wy + a * 34, w = 11 * Math.sqrt(1 - a * a); ctx.globalAlpha = al * 0.75 * (1 - a * a); ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + 2 * a, x + w, y); ctx.stroke(); } ctx.globalAlpha = al; }); }
    on(P.rick(), 0, 0, 1); for (let i = 0; i < st.baskets; i++) { const r = i < 3 ? 0 : 1, n = r ? i - 3.5 : i - 1; on(P.steamer(), n * 37, -66 - r * 24 + Math.sin(t * 30 + i) * 0.7, 0.86); } if (st.baskets) bare(() => { for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; ctx.fillStyle = 'rgba(246,236,218,' + 0.2 * (1 - u) + ')'; circle(-24 + i * 24 + Math.sin(t * 3 + i) * 5, -112 - u * 30, 5 + u * 9); ctx.fill(); } });
    // the bell
    { const b = t - st.pip.bellT, a = b < 0.5 ? Math.sin(b * 50) * 0.5 * (1 - b / 0.5) : 0; ctx.save(); ctx.translate(52, -88); ctx.rotate(a); on(P.bell(), 0, 6, 1); ctx.restore(); if (b < 0.35) bare(() => { ctx.strokeStyle = 'rgba(240,216,144,' + (1 - b / 0.35) + ')'; ctx.lineWidth = 3; circle(52, -82, 12 + b * 120); ctx.stroke(); }); }
    pipBack(st, -st.tilt * 40, 2, 2.05, st.tilt * 1.1);
    // Bo on the roof
    const bo = st.bo, c = t - bo.cutT, sw = c < 0.24, f = bo.face, wh = st.whirl > 0, y = -128;
    if (wh) bare(() => { ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['rgba(176,208,220,0.7)', 'rgba(250,244,226,0.65)', 'rgba(238,206,120,0.6)'][i]; ctx.lineWidth = 6 - i; const a = t * (16 + i * 3) + i * 2; ctx.beginPath(); ctx.ellipse(0, y - 26 - i * 9, 92 - i * 12, 24 - i * 3, 0, a, a + 4.2); ctx.stroke(); } });
    const mood = bo.dizzy > 0 ? 'sad' : st.look > 0 || st.state === 'top' ? 'scared' : sw || wh ? 'fierce' : st.air ? 'wow' : 'fierce', up = bo.dir === 'T' && sw, u = clamp(c / 0.2, 0, 1), ang = sw ? (up ? -2.6 + u * 3 : -1.9 + u * 2.8) : -0.9 + Math.sin(t * 5) * 0.05;
    NJA.hero(1, 0, y, { s: 1.72, face: wh ? (Math.sin(t * 26) > 0 ? 1 : -1) : f, pose: bo.duck ? 'crouch' : 'none', squash: bo.duck ? 0.5 : 0, hands: bo.duck ? [[-8, -8], [9, -8]] : f > 0 ? [[-10, -12], [13, sw ? -16 : -13]] : [[-13, sw ? -16 : -13], [10, -12]], sword: ang, len: 26, mood, vx: 0, grounded: true, tails: 1, dizzy: bo.dizzy > 0, rot: st.tilt * 0.8 });
    if (sw) bare(() => { ctx.save(); ctx.translate(0, y - 26); if (up) ctx.rotate(-1.57); else ctx.scale(f, 1); ctx.globalAlpha = 1 - u; for (const [r, col] of [[0, 'rgba(250,240,206,0.85)'], [7, 'rgba(255,253,240,0.9)']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(6, 0, 92 - r * 0.5, -1.05 + r * 0.04, 1.05 - r * 0.04); ctx.arc(-14 + r, 0, 82, 0.8 - r * 0.03, -0.8 + r * 0.03, true); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; });
    ctx.restore(); ctx.globalAlpha = 1; if (demoing) return; if (st.brake && st.v > 200) { const q = spot(st.z - 26, st.x, 0); FX.sparks(q.X, q.Y, 1, '#e8b860', -1.57, 0.9, 200); }
    if (!st.air && st.v > 300 && Math.random() < 0.3) { const k = Math.random() < 0.5 ? -1 : 1, q = spot(st.z - 20, st.x + k * 64, 0); if (st.place === 1) FX.splash(q.X, q.Y, 0.2); else FX.smoke(q.X, q.Y, 1, ['rgba(214,184,146,0.45)', '', 'rgba(226,206,196,0.4)', 'rgba(196,206,206,0.28)', 'rgba(206,186,176,0.36)'][st.place], 8); }
    if (st.gold > 0) lamp(p.X, p.Y - 170 * s, 150, '#f0c45a', 0.4);
  }
  function bossDraw(st) {
    const b = st.boss; if (!b) return; const p = STREET.at(st.z + b.dz, b.x, b.y || 0); if (!p) return; const s = p.s, near = 'side reel'.includes(b.mode); ctx.save(); ctx.translate(p.X, p.Y + Math.sin(st.clock * 40) * 1.4 * s); const a = clamp((p.d - 60) / 120, 0, 1); if (b.mode === 'out') ctx.rotate(b.spin); else if (b.spin) { const u = b.spin / TAU, k = Math.sin(u * 9.4) * (1 - u); ctx.rotate(b.side * k * 0.3); ctx.scale(1 - 0.2 * Math.abs(k), 1 + 0.06 * Math.abs(k)); }   // (knocked aside: it skids and swings from wheel to wheel)
    if (b.mode === 'reel') ctx.rotate(Math.sin(b.t * 9) * 0.09); if (b.side > 0 && near) ctx.scale(-1, 1); STREET.put(P.boss(b.arm), 0, 0, s * 0.92, 1e9, a); ctx.restore();
    bare(() => { if (b.mode === 'reel') for (let i = 0; i < 4; i++) { const q = st.clock * 5 + i * 1.57; ctx.fillStyle = '#f0c850'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; flagStarPath(p.X + Math.cos(q) * 70 * s, p.Y - (390 + Math.sin(q) * 16) * s, 14 * s); ctx.fill(); ctx.stroke(); } if (b.hurt > 0) { const r = 100 * s * (0.4 + b.hurt * 0.6), g = ctx.createRadialGradient(p.X, p.Y - 220 * s, 0, p.X, p.Y - 220 * s, r); g.addColorStop(0, 'rgba(255,246,220,0.6)'); g.addColorStop(1, 'rgba(255,246,220,0)'); ctx.globalAlpha = b.hurt; ctx.fillStyle = g; circle(p.X, p.Y - 220 * s, r); ctx.fill(); ctx.globalAlpha = 1; } });
  }
  // what the air is full of
  const AIR = [['#f4dca0'], [], ['#e8b8bc', '#d9a0a8', '#f4e2da'], ['#d8e4b0'], ['#d8b04c', '#c9604a', '#6a9484', '#e6d8b8', '#c48a6a']];
  const air = st => bare(() => {
    const k = st.place, t = st.clock, n = [26, 90, 70, 26, 60][k], V = STREET.V, cols = AIR[k]; if (k === 1) { ctx.strokeStyle = 'rgba(206,222,226,0.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); }
    for (let i = 0; i < n; i++) { const h = q => K.hash(i * 7.3 + q), z = V.cz + 90 + ((h(1) * 1500 - st.z - t * 60) % 1500 + 1500) % 1500, fall = [12, 900, 90, 20, 110][k], y = 520 - ((h(2) * 520 + t * fall) % 520), x = (h(3) * 2 - 1) * 620 + Math.sin(t * 1.4 + i) * 30, p = STREET.at(z, x + (st.wind ? ((t * 520 * st.wind + h(4) * 900) % 900 - 450) : 0), y); if (!p) continue; const s = p.s;
      if (k === 1) { const b = STREET.at(z + 26, x, y + 74); if (b) { ctx.moveTo(p.X, p.Y); ctx.lineTo(b.X, b.Y); } } else if (k === 0 || k === 3) { ctx.globalAlpha = k ? 0.4 + 0.35 * Math.sin(t * 3 + i * 2) : 0.4; ctx.fillStyle = cols[0]; circle(p.X, p.Y, 1.3 + s); ctx.fill(); } else { const r = Math.min(2, s); ctx.fillStyle = cols[i % cols.length]; ctx.save(); ctx.translate(p.X, p.Y); ctx.rotate(t * 3 + i); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i * 1.7))); ctx.beginPath(); if (k === 2) { ctx.moveTo(-5.6 * r - 1, 0); ctx.quadraticCurveTo(-r, -4.4 * r - 1, 5.4 * r + 1, -0.8 * r); ctx.lineTo(4 * r, 0.2 * r); ctx.lineTo(5.4 * r + 1, 1.2 * r); ctx.quadraticCurveTo(-r, 4.4 * r + 1, -5.6 * r - 1, 0); } else ctx.rect(-4.6 * r, -2.6 * r, 9.2 * r, 5.2 * r); ctx.fill(); ctx.strokeStyle = 'rgba(60,30,30,0.35)'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.restore(); } }
    ctx.globalAlpha = 1; if (k === 1) ctx.stroke(); if (st.wind) { ctx.strokeStyle = 'rgba(250,242,228,0.42)'; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = (t * 1.3 + i * 0.137) % 1, y = 120 + (i * 97) % 330, x = st.wind > 0 ? -120 + u * (W + 240) : W + 120 - u * (W + 240), f = st.wind; ctx.lineWidth = 1.4 + (i % 3) * 0.6; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 60 * f, y - 14, x + 130 * f, y + Math.sin(i) * 10); if (i & 1) ctx.quadraticCurveTo(x + 168 * f, y + 14, x + 160 * f, y - 10); ctx.stroke(); } ctx.globalAlpha = 1; }
    if (st.boost > 0) { const a = Math.min(1, st.boost * 2), hx = V.X[60] || W / 2, hy = V.hor + 60; ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const q = i / 26 * TAU + i * 0.7, u = (t * 2.4 + K.hash(i)) % 1, r0 = 250 + u * 420, r1 = r0 + 60 + u * 90; ctx.strokeStyle = 'rgba(250,240,214,' + 0.36 * a * u + ')'; ctx.lineWidth = 1.2 + u * 3.2; ctx.beginPath(); ctx.moveTo(hx + Math.cos(q) * r0, hy + Math.sin(q) * r0 * 0.8); ctx.lineTo(hx + Math.cos(q) * r1, hy + Math.sin(q) * r1 * 0.8); ctx.stroke(); } }
  });
  const down = (y0, y1, ...cs) => { const g = ctx.createLinearGradient(0, y0, 0, Math.max(y0 + 1, y1)); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
  // the ground: carpets, broken boards, ramps, canals, and the lanterns' light on the wet stones
  function wet(st) {
    const V = STREET.V, t = st.clock, L = near(st, -900, 3600), cut = z => Math.max(z, V.cz + 70);
    if (st.place === 1 || placeAt(st.z + 2000) === 1) for (let i = 16; i > 0; i--) { const z = (Math.floor(V.cz / 380) + i) * 380; if (placeAt(z) !== 1) continue; for (const s of [-1, 1]) { const p = STREET.at(z, s * 330); if (!p || p.d < 90 || p.X < -200 || p.X > W + 200) continue; const sp = P.refl((i + s) & 1); ctx.save(); ctx.translate(p.X, p.Y); ctx.scale(1 + 0.12 * Math.sin(t * 5 + i * 2 + s), 0.8); STREET.put(sp, 0, 0, p.s, 1e9, clamp((p.d - 90) / 160, 0, 0.8)); ctx.restore(); } }
    bare(() => { for (let i = L.length - 1; i >= 0; i--) { const q = L[i], z1 = q.z + (q.len || 0);
      if (q.k === 'carpet') { // indigo cloth with a golden hem: arrows run along it
        const x = q.x; if (!flat(q.z, z1, x - 116, x + 116)) continue; ctx.fillStyle = 'rgba(18,12,22,0.35)'; ctx.fill(); flat(q.z + 4, z1 - 4, x - 110, x + 110); ctx.fillStyle = '#2f5a6a'; ctx.fill(); const W1 = []; for (let z = q.z + 24; z < z1; z += 24) W1.push([z, x - 90, z, x + 90]); lines(W1, 1.6, 'rgba(16,34,46,0.5)'); for (const d of [-1, 1]) { flat(q.z + 4, z1 - 4, x + d * 110, x + d * 90); ctx.fillStyle = '#c49a48'; ctx.fill(); lines([[q.z + 4, x + d * 110, z1 - 4, x + d * 110], [q.z + 4, x + d * 90, z1 - 4, x + d * 90]], 2.6, INK); const Z1 = [q.z + 4, x + d * 92]; for (let z = q.z + 24, k = 1; z < z1; z += 20, k++) Z1.push(z, x + d * (k & 1 ? 108 : 92)); lines([Z1], 1.8, '#6a4a1c'); }
        for (const z of [q.z + 4, z1 - 4]) { const f = []; for (let k = -10; k <= 10; k++) f.push([z, x + k * 11, z + (z < z1 - 10 ? -14 : 14), x + k * 11 + (k & 1) * 2]); lines(f, 3, '#d8c08a'); lines([[z, x - 110, z, x + 110]], 2.6, INK); }
        for (let k = 0; k < 4; k++) { const z = q.z + 20 + (k * 100 + t * 420) % (q.len - 120), e = Math.min(1, (z - q.z - 20) / 60, (z1 - 100 - z) / 60); ctx.globalAlpha = clamp(e, 0, 1); lines([[z, x - 58, z + 58, x, z, x + 58]], 13, '#e6cf9a'); ctx.globalAlpha = 1; }
      }
      if (q.k === 'hole') { // boards gone: black water far below, splintered ends round it
        if (!flat(q.z, z1, q.x - q.hw, q.x + q.hw)) continue; const a = STREET.at(cut(q.z), q.x), b = STREET.at(z1, q.x); if (!a || !b) continue; ctx.fillStyle = down(b.Y, a.Y, '#0c1a28', '#1f4a5c'); ctx.fill(); ctx.save(); ctx.clip(); const G1 = []; for (let k = 0; k < 6; k++) { const z = q.z + (k * 29 + t * 24) % q.len, x = q.x - q.hw + (k * 0.618 % 1) * q.hw * 1.7; G1.push([z, x, z + 1, x + 34]); } lines(G1, 2.4, 'rgba(196,220,214,0.5)'); if (flat(z1 - 18, z1, q.x - q.hw, q.x + q.hw)) { ctx.fillStyle = '#4a2f26'; ctx.fill(); } ctx.restore();
        const n = Math.round(q.hw / 13), J = [], hash = k => K.hash(q.id * 3.1 + k); for (const d of [-1, 1]) { const E = [q.z, q.x + d * q.hw]; for (let k = 0; k < 6; k++) { const z = q.z + k * q.len / 6, r = 10 + hash(k + d * 9) * 30; E.push(z + 4, q.x + d * (q.hw - r), z + q.len / 6 - 3, q.x + d * (q.hw - r * 0.3)); } E.push(z1, q.x + d * q.hw); ctx.beginPath(); for (let k = 0; k < E.length; k += 2) { const p = STREET.at(E[k], E[k + 1]); if (p) ctx.lineTo(p.X, p.Y); } ctx.closePath(); ctx.fillStyle = d > 0 ? '#9a6a50' : '#7d5140'; ctx.fill(); J.push(E); } for (let k = 0; k < n; k++) { const x = q.x - q.hw + (k + 0.5) * q.hw * 2 / n, r = 16 + hash(k) * 38, a1 = STREET.at(z1, x - 12), b1 = STREET.at(z1, x + 12), c1 = STREET.at(z1 - r, x + hash(k + 30) * 10 - 5); if (a1 && b1 && c1 && k & 1) { ctx.fillStyle = '#8a5a46'; ctx.beginPath(); ctx.moveTo(a1.X, a1.Y); ctx.lineTo(b1.X, b1.Y); ctx.lineTo(c1.X, c1.Y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * Math.min(1.4, c1.s); ctx.stroke(); } } lines(J, 2.6, INK); lines([[q.z, q.x - q.hw, q.z, q.x + q.hw], [z1, q.x - q.hw, z1, q.x + q.hw]], 3.4, INK);
      }
      if (q.k === 'canal') { // it runs on between the houses on both sides; stone banks
        const zf = Math.min(z1, V.z[STREET.N - 3]), a = STREET.at(cut(q.z), 0), b = STREET.at(zf, 0, -46); if (!a || !b || zf <= V.cz + 80) continue; const l = STREET.at(cut(q.z), -2400), r = STREET.at(cut(q.z), 2400), u = STREET.at(zf, -2400, -46), w = STREET.at(zf, 2400, -46), u0 = STREET.at(zf, -2400), w0 = STREET.at(zf, 2400), Q = PL[placeAt(q.z)], deep = placeAt(q.z) === 1 ? ['#4a6a74', '#1f3a48'] : placeAt(q.z) === 0 ? ['#a88a72', '#3a5058'] : ['#8a9a90', '#33525a'];
        ctx.beginPath(); ctx.moveTo(l.X, l.Y); ctx.lineTo(u.X, u.Y); ctx.lineTo(w.X, w.Y); ctx.lineTo(r.X, r.Y); ctx.closePath(); ctx.fillStyle = down(b.Y, a.Y, deep[0], deep[1]); ctx.fill(); const R1 = [], R2 = []; for (let k = 0; k < 34; k++) { const z = q.z + 14 + K.hash(k + 3) * (q.len - 24), x = ((K.hash(k) * 2400 + t * 34) % 2400) - 1200; (k % 3 ? R1 : R2).push([z, x, z + 2, x + 40, z, x + 60 + K.hash(k + 9) * 60]); } lines(R1, 2.2, rgbaOf(Q.fog, 0.6), () => -40); lines(R2, 2.6, 'rgba(246,232,200,0.6)', () => -40);
        ctx.beginPath(); ctx.moveTo(u.X, u.Y); ctx.lineTo(u0.X, u0.Y); ctx.lineTo(w0.X, w0.Y); ctx.lineTo(w.X, w.Y); ctx.closePath(); ctx.fillStyle = down(b.Y - 46 * b.s, b.Y, '#8a857a', '#4f4c4a'); ctx.fill(); const B = []; for (const y of [1, -22, -45]) { const p0 = STREET.at(zf, -1400, y), p1 = STREET.at(zf, 1400, y); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(0.6, 2 * b.s); ctx.beginPath(); ctx.moveTo(p0.X, p0.Y); ctx.lineTo(p1.X, p1.Y); ctx.stroke(); } ctx.beginPath(); for (let k = -30; k < 30; k++) for (const y of [0, 1]) { const p = STREET.at(zf, k * 44 + y * 22, -y * 23); ctx.moveTo(p.X, p.Y); ctx.lineTo(p.X, p.Y + 22 * p.s); } ctx.lineWidth = Math.max(0.5, 1.3 * b.s); ctx.stroke(); void B;
        if (flat(q.z - 16, q.z, -1400, 1400)) { ctx.fillStyle = '#9a948a'; ctx.fill(); } lines([[q.z, -1400, q.z, 1400], [q.z - 16, -1400, q.z - 16, 1400]], 2.2, INK); if (flat(zf, zf + 20, -1400, 1400)) { ctx.fillStyle = '#a09a8e'; ctx.fill(); } lines([[zf + 20, -1400, zf + 20, 1400]], 1.8, INK);
      }
      if (q.k === 'ramp') { // planks on a trestle, white arrows painted on
        const up = z => clamp((z - q.z) / q.len, 0, 1) * 46, b = STREET.at(z1, 0, 46); if (!b || b.d < 60) continue; const z0 = cut(q.z), l = STREET.at(z0, -330, up(z0)), r = STREET.at(z0, 330, up(z0)), u = STREET.at(z1, -330, 46), w = STREET.at(z1, 330, 46); if (!l || !r) continue; ctx.beginPath(); ctx.moveTo(l.X, l.Y); ctx.lineTo(u.X, u.Y); ctx.lineTo(w.X, w.Y); ctx.lineTo(r.X, r.Y); ctx.closePath(); ctx.fillStyle = down(u.Y, l.Y, '#c0925c', '#8a5c3c'); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
        const L1 = [], G1 = []; for (let x = -286; x < 330; x += 44) L1.push([z0, x, z1, x]); for (let k = 0; k < 40; k++) { const x = -322 + K.hash(k) * 640, z = q.z + K.hash(k + 50) * q.len * 0.7; G1.push([z, x, z + 34, x + 1]); } lines(L1, 2, 'rgba(36,26,32,0.75)', up); lines(G1, 1, 'rgba(70,42,28,0.6)', up); lines([[q.z + 12, -326, q.z + 12, 326], [z1 - 14, -326, z1 - 14, 326]], 5, '#5a3a28', up); for (let k = 0; k < 3; k++) { const z = q.z + 18 + k * 42; lines([[z, -92, z + 32, 0, z, 92]], 14, 'rgba(36,26,32,0.5)', up); lines([[z, -92, z + 32, 0, z, 92]], 9, Math.floor(t * 8) % 3 === k ? '#fff6dc' : '#ecd49a', up); }
      }
    } });
  }
  function debris(st, front) { for (const q of st.debris) { if ((q.z < st.z) !== front) continue; const p = STREET.at(q.z, q.x, q.y); if (!p || p.d < 40) continue; const a = clamp((1.6 - q.t) / 0.4, 0, 1) * clamp((p.d - 40) / 80, 0, 1); ctx.save(); ctx.translate(p.X, p.Y); ctx.rotate(q.r); if (q.col === 'basket') STREET.put(P.steamer(), 0, 10 * p.s, p.s * 1.1, 1e9, a); else if (q.col === 'bao') STREET.put(P.bao(), 0, 0, p.s * 0.9, 1e9, a); else bare(() => { const s = p.s; ctx.globalAlpha = a; ctx.fillStyle = q.col; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(0.7, 1.4 * s); ctx.beginPath(); ctx.moveTo(-10 * s, -3 * s); ctx.lineTo(-2 * s, -5 * s); ctx.lineTo(10 * s, -2 * s); ctx.lineTo(7 * s, 4 * s); ctx.lineTo(-8 * s, 4 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); }); ctx.restore(); } }
  function draw(st) {
    if (st.state === 'fly' && st.fly.feast) { feast(st); return; } const k = Math.max(0, st.place), b = Math.min(1, st.boost * 1.5), fl = st.fly; st.pull = (st.pull || 0) + (b - (st.pull || 0)) * 0.08; const see = [140, 134, 150, 180, 150][k]; st.eye = st.eye === undefined ? see : st.eye + (see - st.eye) * 0.03; // (how low the camera hangs: the bridge shows the moon)
    const cz = fl ? END - 6 : st.z; STREET.view(st.road, cz, fl ? st.camX * 0.6 : st.camX, { back: 440 + st.pull * 46, f: 520 - st.pull * 62, camH: 330 - (st.eye - 128) * 0.9 + st.y * 0.42 + st.pull * 10, hor: st.eye - st.bump * 5, roll: -st.tilt * 0.16 }); const V = STREET.V; { const z = st.z, d = z - (st.tz === undefined ? z : st.tz); if (Math.abs(d) < 400) st.turn = (st.turn || 0) + STREET.num(st.road.cv, z) * d; st.tz = z; }
    const places = PL.map((q, i) => (i === k || i === placeAt(st.z + 4400) || i === placeAt(st.z - 500) ? { road: RIK.road(i), wall: RIK.wall(i), side: PL[i].side, fog: PL[k].fog, veil: PL[k].veil } : null)), open = places.map(q => q && { ...q, wall: null }), place = z => { const i = placeAt(z), j = places[i] ? i : k; return inCanal(z) ? open[j] : places[j]; };
    if (fl) { leapDraw(st); air(st); return; }
    ctx.save(); ctx.translate(W / 2, H * 0.6); ctx.scale(1.035, 1.035); ctx.translate(-W / 2, -H * 0.6);
    const items = st.items;
    STREET.draw({ items, place, thick: k === 1 ? 2500 : 3300, sky() { bare(() => skyPic(st)); if (k === 4) works(st); if (!demoing) Lumen.mark(); }, wet: () => wet(st), each: (q, p) => { each(st, q, p); },
      rider: { z: st.z, draw() { for (const c of st.throwers) if (c.z > st.z) crow(st, c); if (st.boss && st.boss.dz >= 0) bossDraw(st); debris(st, false); drawStars(st); rickshaw(st); } } });
    if (st.boss && st.boss.dz < 0) bossDraw(st); debris(st, true); for (const c of st.throwers) if (c.z <= st.z) crow(st, c); air(st); ctx.restore();
    if (st.place === 1) { const u = st.clock % 5.3; if (u < 0.1 && !st.fl1) { st.fl1 = 1; Lumen.flash('#c8dce4', 0.45); Sfx.play('rikThunder'); } if (u > 1) st.fl1 = 0; }
  }
  const works = st => { const t = st.clock, V = STREET.V; for (let i = 0; i < 5; i++) { const per = 2.6 + i * 0.5, q = t + i * 0.9, u = (q % per) / 1.8, n = Math.floor(q / per), R = Brush.rng(n * 7 + i * 31 + 2); if (u < 1) NJA.firework(u, 80 + R(0, 1) * 800, 20 + R(0, 1) * (V.hor - 10), R(50, 105), R.pick(['#e8743a', '#f0c050', '#7ab8cc', '#e89a8a', '#a4c884', '#f2e2b4']), n + i); } };
  // off the end of the street and over the castle wall: they get small in front of the moon and come down on the cushions
  function leapDraw(st) {
    const f = st.fly, t = st.clock, u = clamp(f.t / 3.05, 0, 1), e = Math.sin(u * Math.PI), hz = 250 - e * 26; bare(() => skyPic(Object.assign(Object.create(st), { was: -1, turn: 0 }), hz - STREET.V.hor, 1.12)); works(st); if (!demoing) Lumen.mark(); STREET.put(P.court(), W / 2, hz + 66, 0.94 + u * 0.06);
    const from = spot(st.z, st.x, st.y), x0 = from.X, tx = W / 2, ty = hz + 142, at = q => { const v = 1 - Math.pow(1 - q, 1.6); return [x0 + (tx - x0) * v, 440 + (ty - 440) * v - Math.sin(Math.min(1, q) * Math.PI) * 250 * (1 - q * 0.35), 1.12 * (1 - v) + 0.3 * v]; };
    if (f.t < 3.05) { // buns behind them, then the two on the cart
      const [x, y, s] = at(u); bare(() => { ctx.fillStyle = 'rgba(24,16,26,' + 0.35 * u + ')'; ctx.beginPath(); ctx.ellipse(tx, ty + 8, 70 * s + 10, 12 * s + 3, 0, 0, 6.3); ctx.fill(); }); for (let i = 0; i < 12; i++) { const q = u - i * 0.03 - 0.03; if (q < 0) continue; const [bx, by, bs] = at(q); STREET.put(P.bao(), bx + Math.sin(i * 2.4 + t * 2) * 46 * bs, by - 30 * bs + Math.cos(i * 1.9) * 26 * bs, bs * 0.9); }
      ctx.save(); ctx.translate(x, y); ctx.scale(s / 1.18, s / 1.18); ctx.rotate(Math.sin(f.t * 3.1) * 0.16 + (f.both ? 0 : 0.05)); ctx.translate(-from.X, -from.Y); rickshaw(Object.assign(Object.create(st), { air: true, inv: 0, tilt: Math.sin(f.t * 4) * 0.08, brake: false, v: 0, bump: 0, gold: 0 })); ctx.restore();
    } else { const v = clamp((f.t - 3.05) / 0.65, 0, 1); for (let i = 0; i < 9; i++) { const sp = NJA.puff(i % 4, 'dust'), k = (0.5 + v * 0.9); ctx.save(); ctx.globalAlpha = 0.8 * (1 - v); ctx.translate(tx + (i - 4) * 34 * (0.5 + v), ty - 20 - Math.sin(i / 8 * Math.PI) * 40 * v); ctx.scale(k, k); blitSprite(sp, 0, 0); ctx.restore(); } for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 60 + (i * 37) % 120; ctx.save(); ctx.translate(tx + Math.cos(a) * v * r * 1.6, ty - Math.abs(Math.sin(a * 1.5)) * v * 190 + v * v * 160); ctx.rotate(v * 5 + i); ctx.scale(0.56, 0.56); blitSprite(P.cushion(i % 5), 0, 0); ctx.restore(); } }
    const w = clamp(f.t / 1.1, 0, 1); if (w < 1) STREET.put(P.wallTop(), W / 2, 372 + w * w * 330, 1 + w * 0.5);
  }
  function feast(st) {
    const f = st.fly, t = f.t - 3.7, c = clamp(t / 0.35, 0, 1); STREET.V.hor = 200; bare(() => skyPic(Object.assign(Object.create(st), { was: -1, turn: 0 }))); works(st); if (!demoing) Lumen.mark(); STREET.put(P.hall(), W / 2, H, 1); for (let i = 0; i < 6; i++) { const x = 90 + i * 156; NJA.lamp(x, 66 + (i & 1) * 14, 64, i & 1 ? '#e0a04a' : '#d9713e', 1, Math.sin(t * 2 + i) * 0.06); lamp(x, 100, 150, WARM, 0.45); }
    const by = i => Math.abs(Math.sin(t * 5.5 + i * 1.3)) * 9; [[110, 0], [214, 5], [740, 1], [850, 3]].forEach(([x, k], i) => STREET.put(P.folk(k, true), x, 404 - by(i), 1.18)); NJA.guard(318, 404 - by(6), { s: 1.55, face: 1, mood: 'happy', arms: 'up' }); NJA.guard(640, 404 - by(7), { s: 1.55, face: -1, mood: 'happy', arms: 'wide' }); STREET.put(P.boss(3), 905, 452, 0.52); for (const id of [0, 1]) NJA.hero(id, 434 + id * 92, 398 - Math.abs(Math.sin(t * 7 + id)) * 16, { s: 2.5, face: id ? -1 : 1, pose: 'cheer', mood: 'happy', grounded: true, tails: 0.4 });
    STREET.put(P.table(), W / 2, H + 6, 1); const n = Math.min(26, Math.round(st.got / 4)); for (let i = 0; i < n; i++) { const u = clamp((t - 0.25 - i * 0.045) / 0.4, 0, 1); if (u <= 0) continue; const x = 86 + (i * 0.618 % 1) * 788, y = 432 + (i * 7 % 3) * 11; STREET.put(P.bao(), x, y - (1 - u) * 330, 0.92 + 0.2 * Math.sin(u * Math.PI)); } NJA.cat(W / 2, 424, 1.25, { sit: true, face: 1 }); if (c < 1) bare(() => { ctx.fillStyle = 'rgba(250,236,206,' + (1 - c) + ')'; ctx.fillRect(0, 0, W, H); }); if (t > 0.4) bigText('Dinner is served!', W / 2, 176, 46, '#ffe07a', 1 + 0.3 * Math.max(0, 1 - (t - 0.4) / 0.2)); if (Math.random() < 0.3) FX.leaves(Math.random() * W, 20, 1, AIR[4]);
  }

  // the first streets in small, for the menus (js/previews/world29.js): t seconds into a ride that goes by itself
  let show = null; const DV = 700, DZ = 900, DX = [[900, 0], [1450, 165], [2050, 165], [2600, -150], [3100, -150], [3700, 0], [9000, 0]];
  function demo(t) {
    if (!PL) { PL = RIK.PLACES; P = RIK.pic; } if (!show) { const R = build(); show = { road: R, items: R.items.filter(q => q.z < 11000), throwers: [], stars: [], debris: [], bo: { dir: 'R', face: 1, cutT: -9, dizzy: 0 }, pip: { bellT: -9 }, place: 0, was: -1, mix: 1, state: 'go', v: DV, baskets: 5, stop: 0, inv: 0, wind: 0, look: 0, whirl: 0, gold: 0, boost: 0 }; }
    const st = show, z = DZ + DV * t; st.clock = t; st.z = z; st.wheel = z * 0.02; let k = 0; while (DX[k + 1][0] < z) k++; const u = (z - DX[k][0]) / (DX[k + 1][0] - DX[k][0]), dx = DX[k + 1][1] - DX[k][1]; st.x = DX[k][1] + dx * K.smooth(u); st.tilt = clamp(dx * 6 * u * (1 - u) / 2600, -0.16, 0.16) - STREET.num(st.road.cv, z) * 260; st.camX = st.x * 0.74;
    const h = (z - 5080) / 440; st.air = h > 0 && h < 1; st.y = st.air ? 72 * 4 * h * (1 - h) : 0; st.bump = h > 1 ? Math.max(0, 0.6 - (h - 1) * 2) : 0; st.look = st.air ? 1 : 0; for (const q of st.items) if (q.k === 'bao') q.got = q.z < z - 10 && Math.abs(q.x - st.x) < 90 ? 1 : 0;
    const T = 4000, c = (T - z) / DV, th = { zone: 'L', z: T + 430, x: -430, y: 330, n: 0, t: S.warn + S.fly - c }; if (c < 0.03) th.thrown = 1; if (c < -0.31) th.dizzy = th.t - (-0.31 - c); if (c < S.fly) th.thrown = 1; st.throwers = th.t > 0 && c > -1 ? [th] : []; st.stars = c < S.fly && c > 0.03 ? [{ zone: 'L', st: 'in', t: c, T: S.fly, c: th }] : c <= 0.03 && c > -0.31 ? [{ zone: 'L', st: 'back', t: 0.03 - c, c: th, hot: true }] : [];
    st.bo.dir = c < 0.03 ? 'L' : 'R'; st.bo.face = c < 0.6 && c > -1.2 ? -1 : 1; st.bo.cutT = c < 0.03 ? t - (0.03 - c) : -9; demoing = true; STREET.rough = 2.5; try { draw(st); } finally { demoing = false; STREET.rough = 1; } const at = ZONE.L; return { c, hop: h, spot: spot(z, st.x + at[0], at[1]) };
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    { const big = hudBig(), fs = big ? 20 : 14, s = fmtTime(G.time); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 28, h = big ? 40 : 28; pill(W - HUD.right, 12, w, h, 'right'); text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, st.waiting ? '#aab' : C.paper, 'right', 'body'); }
    HUD.count(0, (c, x, y) => { const sp = P.bunS(), k = _spriteScale * (sp.k || 1); c.drawImage(sp, x - sp.px / k, y - sp.py / k, sp.width / k, sp.height / k); }, st.got, st.total); const z = hudBig() ? 1.35 : 1, y = 12 + 34 * z;
    if ('go duel'.includes(st.state)) { pill(12, y, 72 * z, 26 * z, 'left'); text('Bell', 24 * z, y + 13.5 * z, 13 * z, st.bell > 0 ? '#8a8f9c' : C.paper, 'left', 'body'); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.2)'; circle(12 + 57 * z, y + 13 * z, 6 * z); ctx.stroke(); ctx.strokeStyle = PCOL[0]; ctx.beginPath(); ctx.arc(12 + 57 * z, y + 13 * z, 6 * z, -1.57, -1.57 + TAU * (1 - st.bell / S.bellCd)); ctx.stroke();
      const full = st.meter >= S.meter, w = 150 * z; pill(12 + 78 * z, y, w, 26 * z, 'left'); text('Whirl', 12 + 90 * z, y + 13.5 * z, 13 * z, full ? '#9fe8ff' : C.paper, 'left', 'body'); for (let i = 0; i < S.meter; i++) { ctx.fillStyle = st.whirl > 0 ? (i < st.whirl / S.whirl * S.meter ? '#9fe8ff' : 'rgba(255,255,255,0.18)') : i < st.meter ? (full && Math.sin(st.clock * 9) > 0 ? '#ffffff' : PCOL[1]) : 'rgba(255,255,255,0.18)'; circle(12 + (138 + i * 14.5) * z, y + 13 * z, 4.8 * z); ctx.fill(); } }
    if (st.boss && st.boss.mode !== 'in' && st.boss.mode !== 'out') { const w = 250, x = W / 2 - w / 2; pill(x - 14, 62, w + 28, 30); text('Big Crow', x + 4, 77.5, 14, C.paper, 'left', 'body'); for (let i = 0; i < 3; i++) { ctx.fillStyle = i < st.boss.hp ? '#ff6a4a' : 'rgba(255,255,255,0.18)'; rr(x + 90 + i * 54, 71, 46, 12, 5); ctx.fill(); } }
    if (st.waiting) K.drawMsg(st, { text: K.BREAK, col: '#ffffff', t: 1, life: 2 }, W - 150); else K.drawMsg(st, st.msg, W - 150); if (G.introT > 0 || st.waiting || !'go duel'.includes(st.state)) return;
    const p = spot(st.z, st.x, st.y), a = plan(st, 0), b = plan(st, 1), ask = (id, what, str) => { if (id) st.asked = { x: p.X, y: p.Y - 268, w: 38 + str.length * 5.4, at: st.clock }; HUD.prompt(id, what, str, { at: id ? [p.X, p.Y - 268] : [clamp(p.X + (p.X > W / 2 ? -190 : 190), 110, W - 110), p.Y - 34] }); }, last = END - st.z < st.v * 1.4;
    if (a.act === 'bump') ask(0, a.x > st.x ? 'right' : 'left', 'BUMP HIM!'); else if (last || (a.lip && a.lipIn < 0.75 && a.lipIn > -0.05)) ask(0, 'jump', last ? 'Leap, both!' : 'Hop at the edge!'); else if (a.low && a.low.t < 0.62 && !st.air && Math.abs(a.x - st.x) < 60) ask(0, 'jump', 'Hop!'); else if (a.bell && st.bell <= 0) ask(0, 'act', 'Ring!'); else if (a.bad && a.bad.t < 1.05 && Math.abs(a.x - st.x) > 30) ask(0, a.x > st.x ? 'right' : 'left', 'Steer!'); else if (st.place === 0 && st.z < 2600 && Math.abs(a.x - st.x) > 70) ask(0, a.x > st.x ? 'right' : 'left', 'Steer');
    if (last) ask(1, 'jump', 'Leap!'); else if (st.meter >= S.meter && st.whirl <= 0 && (st.throwers.length || st.boss)) ask(1, 'act', 'WHIRLWIND!'); else if (st.whirl <= 0 && b.act === 'bar' && b.t < 0.8) ask(1, b.t < 0.34 ? 'up' : 'down', b.t < 0.34 ? 'Cut it!' : 'Duck!'); else if (st.whirl <= 0 && b.act === 'cut' && b.t < 0.42) ask(1, KEYS[b.d], b.nice ? (b.q.k === 'gong' ? 'Gong!' : 'Cut it!') : 'Cut!');
  }

  MODES.rickshaw = {
    S, plan, demo, KIND, START, END, test: { build, spot, placeAt }, softOf: q => NJA.soft(q), pictures() { NJA.puffs(); RIK.all(); RIK.things(); },
    medals: { bronze: 'Ride the rickshaw down to the feast', goals: [
      { key: 'time', gold: S.tGold, silver: S.tSilver }, { key: 'bao', gold: S.baoGold, silver: S.baoSilver, more: true, pct: true, word: 'the dumplings' },
      { key: 'spills', gold: S.spGold, silver: S.spSilver, text: n => `At most ${n} baskets lost`, gap: (v, n) => { const d = Math.max(1, Math.ceil(v - n)); return `lose ${d} fewer basket${d === 1 ? '' : 's'}`; } } ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { bao: st.got / (st.total || 1), spills: s.spills } : {}; },
    setup(st, L) {
      PL = RIK.PLACES; P = RIK.pic; K.fx(st);
      st.stats = { spills: 0, crashes: 0, hops: 0, hopped: 0, bells: 0, rung: 0, cuts: 0, good: 0, perfects: 0, thrown: 0, missed: 0, bonks: 0, bars: 0, ducks: 0, golds: 0, gongs: 0, whirls: 0, boosts: 0, jumps: 0, lips: 0, bumps: 0, close: 0, leap: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st);
      const X = this.testX; if (X) { st.state = 'go'; st.clock = 4; st.snap = 1; st.z = X; st.v = 600; st.items = st.items.filter(q => q.z > X - 1000); st.evs = st.evs.filter(e => e.z > X + 1500); if (X > BZ + 19000) st.beaten = 1; }
    },
    step(dt) { const st = G.mst; if (G.players[1].pendingJump) st.bo.hopT = st.clock; tick(st, dt); for (const p of G.players) p.pendingJump = p.pendingAct = false; },
    backdrop() { const st = G.mst; return !!st.road; },
    draw() { const st = G.mst; if (!st.road) return; const q = PL[Math.max(0, st.mix < 0.5 && st.was >= 0 ? st.was : st.place)].look; Lumen.look(st.fly && st.fly.feast ? { deep: 0.1, bevel: 0.24, shadow: 0.2, vignette: 0.16, day: 0.94, dayCol: '#fdeede', sun: [480, 60], sunCol: '#f0cc9c', rays: 0, mist: 0, shadowTint: '#1c1428' } : q); draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.road) return; K.drawParts(st, 0); K.words(st, st.asked && st.clock - st.asked.at < 0.2 && st.asked); },
    hud() { const st = G.mst; if (st.road) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Dumplings', value: st.got + ' of ' + st.total }, { label: 'Stars sent back', value: s.good + ' of ' + s.thrown }, { label: 'Baskets lost', value: String(s.spills) }];
      if (!s.spills) out.push('★ Not one basket lost. The cook is crying with joy!'); if (s.perfects) out.push('Perfect cuts: ' + s.perfects); if (s.rung) out.push('Jumped aside at the bell: ' + s.rung); if (s.close) out.push('Close shaves: ' + s.close); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  NINJA.defs.rickshaw = { drawn: true,
    name: 'Runaway Rickshaw', recordName: 'Runaway Rickshaw 2', world: 28, kind: 'team', mode: 'rickshaw', ownStep: true, ownHUD: true, noFalls: true, act: { labels: ['bell', 'whirl'] },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> steer <kbd>W</kbd> hop <kbd>S</kbd> brake <kbd>F</kbd> ring the bell',
      bo: '<kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd> cut to that side <kbd>↓</kbd> duck <kbd>/</kbd> whirlwind when full',
      pad: 'stick steers and cuts, <span data-glyph="a"></span> hops or cuts up,',
    },
    tip: 'Pip steers, hops and rings the bell. Bo stands on the roof and cuts the stars back as the ring closes. Steer close to the golden lanterns so Bo can cut them down!',
    theme: { life: '', motes: '' }, loadScene: 'rkEve', switches: {}, signs: [], map: K.stubMap(),
  };

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    rikTwang() { this.tone(520, 0.5, 'sawtooth', 0.05, 90); this.tone(90, 0.4, 'square', 0.04, 60, 0.05); }, rikGate() { this.noise(0.5, { f: 400, to: 1800, vol: 0.09 }); }, rikHop() { this.tone(260, 0.16, 'sine', 0.05, 620); }, rikLand() { this.noise(0.09, { f: 500, to: 160, vol: 0.08 }); this.tone(120, 0.09, 'triangle', 0.05, 70); },
    rikSlam() { this.noise(0.28, { f: 700, to: 90, vol: 0.18 }); this.tone(80, 0.25, 'sine', 0.09, 40); }, rikStep(p) { this.tone(170 * p, 0.05, 'triangle', 0.03, 120); }, rikScrape() { this.noise(0.18, { f: 3200, to: 1800, vol: 0.05 }); },
    rikBell() { for (const d of [0, 0.13]) { this.tone(1760, 0.32, 'sine', 0.05, null, d); this.tone(2640, 0.24, 'sine', 0.028, null, d); this.tone(4400, 0.12, 'sine', 0.012, null, d); } }, rikHonk() { for (const d of [0, 0.12, 0.26]) this.tone(330 + d * 200, 0.1, 'sawtooth', 0.035, 240, d); }, rikHey() { this.tone(420, 0.12, 'triangle', 0.045, 640); this.tone(520, 0.14, 'triangle', 0.04, 760, 0.1); },
    rikWhirl() { this.noise(1, { f: 400, to: 2600, vol: 0.11 }); [440, 587, 740, 988].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.045, null, i * 0.07)); }, rikFull() { [660, 880, 1320].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.04, null, i * 0.06)); }, rikChop() { this.noise(0.14, { f: 2600, to: 500, vol: 0.14 }); this.tone(300, 0.1, 'square', 0.04, 140); },
    rikGold() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.045, null, i * 0.05)); }, rikGong() { this.tone(98, 1.6, 'sine', 0.11, 92); this.tone(196, 1.3, 'triangle', 0.05, 188); this.tone(412, 0.8, 'sine', 0.03, 400); this.noise(0.5, { f: 1200, to: 200, vol: 0.08 }); }, rikPerfect() { this.tone(1568, 0.2, 'triangle', 0.05, 2093); this.tone(784, 0.16, 'square', 0.03, 1568); this.noise(0.08, { f: 5000, to: 2400, vol: 0.08 }); },
    rikSpill() { this.tone(620, 0.09, 'triangle', 0.04, 420); this.tone(470, 0.12, 'triangle', 0.035, 260, 0.08); }, rikCrash() { this.noise(0.3, { f: 1800, to: 160, vol: 0.2 }); this.tone(140, 0.2, 'square', 0.05, 60); [420, 300, 520].forEach((f, i) => this.tone(f, 0.06, 'square', 0.02, f / 2, 0.06 + i * 0.07)); }, rikHit() { this.noise(0.12, { f: 2200, to: 400, vol: 0.14 }); this.tone(220, 0.14, 'square', 0.05, 90); },
    rikBao(n = 0) { const f = 740 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][n] / 12); this.tone(f, 0.07, 'triangle', 0.035); this.tone(f * 1.5, 0.1, 'triangle', 0.026, null, 0.04); }, rikRamp() { this.noise(0.7, { f: 500, to: 2200, vol: 0.12 }); this.tone(240, 0.6, 'triangle', 0.05, 960); }, rikSplash() { this.noise(0.5, { f: 1500, to: 260, vol: 0.18 }); this.tone(400, 0.2, 'sine', 0.04, 120); }, rikBoost() { this.noise(0.5, { f: 600, to: 3000, vol: 0.1 }); this.tone(330, 0.4, 'sawtooth', 0.03, 880); },
    rikSwish() { this.noise(0.14, { f: 1400, to: 700, vol: 0.06 }); }, rikPhew() { this.noise(0.2, { f: 1800, to: 900, vol: 0.05 }); this.tone(700, 0.08, 'sine', 0.02, 900); }, rikKraa() { this.tone(520, 0.42, 'sawtooth', 0.06, 250); this.tone(780, 0.34, 'square', 0.03, 330, 0.03); this.noise(0.36, { f: 1500, to: 600, vol: 0.08 }); }, rikBump() { this.noise(0.4, { f: 900, to: 80, vol: 0.24 }); this.tone(100, 0.35, 'sine', 0.12, 40); this.tone(660, 0.2, 'triangle', 0.05, 990, 0.08); },
    rikBang() { this.noise(0.5, { f: 900, to: 120, vol: 0.12 }); this.tone(1200, 0.3, 'sine', 0.02, 300, 0.05); }, rikCheer() { this.noise(1.4, { f: 900, to: 1300, vol: 0.09 }); [523, 659, 784].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.04, null, i * 0.08)); }, rikFeast() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.26, 'triangle', 0.05, null, i * 0.1)); this.noise(1.6, { f: 1000, to: 1300, vol: 0.08 }); }, rikThunder() { this.noise(1.6, { f: 260, to: 60, vol: 0.2 }); },
  });
})();
