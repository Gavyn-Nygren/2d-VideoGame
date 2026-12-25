/* Pip & Bo - Level 38-4 Speedboat Getaway (team, World 38 Operation Midnight). Rebuilt Dec 2026.

   ===== mode 'spyboat' =====
   Act four: the escape. One chase without a cut, seen from behind Count Zero's own speedboat, painted by js/levels/world38/sea-art.js
   (SPY.sea, a small painter's 3D; its header says how spots work). A spot on the course: d = px along it, u = px to the side of the
   middle C(d), y = px over the water. The boat always runs; z = d - st.d is how far ahead a thing is.
     PIP DRIVES     left / right; ACTION = nitro (R.cans at most, from the blue cans): faster, ploughs through crates and logs,
                    shoves jet skis aside. Steering into a jet ski beside the boat rams it too
     BO FIRES       the arrows move the sight over the screen, ACTION (held: again and again) sends a firework rocket. The sight
                    holds on to the nearest thing it can hit (targets(), lock()) and stays with it
   The hull takes R.hull knocks (R.safe s of mercy after each); then back to the last checkpoint (CP) with a whole one.
   The course (script()): 0 the boathouse and the Old Town's canals, 1 the docks and right through the hold of a freighter, 2 the river
   with a helicopter and the closing Grand Bridge, 3 the storm outside, where the course ends and Count Zero's submarine comes up
   (boss(): three windows, then the mouth, then over the wreck), sunrise and the seaplane (dawn(), endStep()).
   MODES.spyboat.plan(st) = what each of them should do now: the prompts and the brain read it. */
'use strict';

(() => {
  const K = SPY, A = () => K.art, Q = () => K.sea, TAU = Math.PI * 2, L01 = v => clamp(v, 0, 1), rnd = (a, b) => a + Math.random() * (b - a), ease = v => v * v * (3 - 2 * v), lerp = K.lerp, sm = (d, a, b) => ease(L01((d - a) / (b - a)));
  const R = { v: 1010, jet: 1640, jetT: 1.4, side: 2750, drag: 4.6, grav: 1500, hull: 5, safe: 1.2, hw: 84, aim: 700, fire: 0.3, cans: 3, idleWait: 20, goldT: 210, silverT: 300, back: 1.35, sea: 820 }, play = (n, ...a) => Sfx.play('spyboat' + n, ...a);
  const PART = [{ d: 0, n: 'The Old Town', s: 'Pip drives, Bo has the fireworks' }, { d: 31000, n: 'The Docks', s: 'Something big is in the way' }, { d: 66800, n: 'The Grand Bridge', s: 'It is closing' }, { d: 99000, n: 'The Open Sea', s: 'Something big is under you' }];
  const CP = [{ d: 0 }, { d: 15600 }, { d: 31300 }, { d: 46000 }, { d: 67400 }, { d: 82000 }, { d: 100400 }, { d: 109400 }], GATE = 30600, SHIP = 62000, OUT = 66400, BRIDGE = 96000, LAST = 110000;

  /* ---------- the water ---------- */
  const keys = (k, d) => { let i = 1; while (i < k.length - 1 && d > k[i][0]) i++; const a = k[i - 1], b = k[i]; return lerp(a[1], b[1], L01((d - a[0]) / (b[0] - a[0]))); };
  const CT = [0]; for (let i = 1; i < 1300; i++) { const d = i * 100, e = sm(d, 2400, 6000) * L01(1 - sm(d, 28300, 30000) + sm(d, 31800, 34500) - sm(d, 58000, 60500) + sm(d, 68500, 72000) - sm(d, 90500, 93500)); CT.push(CT[i - 1] + 100 * e * (0.15 * Math.cos(d / 4300) + 0.14 * Math.cos(d / 1900 + 2))); }
  const C = d => { const q = clamp(d / 100, 0, CT.length - 2), i = Math.floor(q); return lerp(CT[i], CT[i + 1], q - i); }, SL = d => (C(d + 60) - C(d - 60)) / 120;
  const LIMK = [[0, 280], [1500, 280], [2100, 360], [29300, 360], [30300, 190], [30900, 190], [31700, 640], [60000, 640], [61700, 200], [62200, 200], [62800, 300], [66300, 300], [66900, 300], [67200, 420], [68400, 760], [93300, 760], [95000, 330], [96300, 330], [97900, 760], [101000, R.sea]], LIM = d => keys(LIMK, d); // how far to the side the boat may go
  const WIDK = [[0, 330], [1500, 330], [1700, 360], [30600, 360], [30800, 640], [62000, 640], [66360, 760]], WID = d => keys(WIDK, d); // where the walls stand
  const AMP = st => (st.dawn ? 0 : 0.9 * sm(st.d, 98500, 103500) * (st.sub && st.sub.st !== 'fight' ? 1 : st.sub ? 0.7 : 1));
  const wave = (st, X, d) => (st.amp > 0.01 ? st.amp * (74 * Math.sin(d / 285 + st.T * 1.1 + X * 0.0012) + 20 * Math.sin(d / 137 - X * 0.004 + st.T * 1.7)) : 0), waterAt = (st, d, u) => wave(st, C(d) + u, d);

  /* ---------- the course ---------- */
  // w = half its width, h = how high; soft = nitro goes through, hp = rockets it takes, bang = goes off
  const SP = { pole: { w: 14, h: 150 }, gondola: { w: 62, h: 60 }, crate: { w: 52, h: 86, soft: 1, hp: 1 }, barrel: { w: 38, h: 70, hp: 1, bang: 1 }, mine: { w: 46, h: 62, hp: 1, bang: 1 }, logs: { w: 136, h: 84, soft: 1, hp: 1 }, buoy: { w: 36, h: 100 }, rock: { w: 124, h: 200 }, spout: { w: 84, h: 900 }, box: { w: 138, h: 146, hp: 1 }, can: { w: 70, h: 160, pick: 1 }, bottle: { w: 66, h: 130, pick: 1 } };
  let BOTTLES = 0;
  function script() {
    const I = [], add = (k, d, u = 0, o) => { const it = Object.assign({ k, d, u, id: I.length }, o); if (SP[k] && SP[k].hp) it.hp = SP[k].hp; I.push(it); return it; }, line = (d, u, n = 3, du = 0, y = 0, gap = 190) => { for (let i = 0; i < n; i++) add('bottle', d + i * gap, u + du * i, { y: typeof y === 'function' ? y(i) : y }); };
    const row = (d, us, k = 'crate') => us.forEach(u => add(k, d, u)), ramp = (d, u, len, o) => add('ramp', d, u, Object.assign({ len, hw: 150, H: 120, v: 620, vj: 760 }, o)), full = [-275, -165, -55, 55, 165, 275];
    // 0 the old town
    row(2500, [-310, 310], 'pole'); line(2700, 0, 3); add('gondola', 3500, -215); add('gondola', 3900, 205); row(3500, [320], 'pole'); add('arch', 4500, 0, { goon: 1 }); add('ski', 5300, 1); row(6300, [-310, 310], 'pole'); add('can', 7100, 150); line(7500, 150, 2, -80);
    row(8300, full); line(8700, 0, 3); add('arch', 9900, 0, { goon: 1 }); add('gondola', 10500, 210); add('ski', 10700, -1); add('ski', 10900, 1, { wait: 1.2 }); add('chain', 13300, 0, { locks: [{ u: 0, y: 66, hp: 1 }] }); line(13700, -120, 3, 60);
    add('gondola', 14500, -190); add('gondola', 15000, 190); add('gondola', 15500, -170); add('cp', 15600);
    add('can', 16500, -140); line(17150, 0, 2); ramp(17600, 0, 430); add('low', 18330, 0); line(18150, 0, 3, 0, i => [215, 265, 210][i], 260); add('ski', 19300, -1); add('ski', 19500, 1, { wait: 1.4 }); add('barrel', 21200, -120); add('barrel', 21700, 140); add('barrel', 22200, 10); add('arch', 23200, 0, { goon: 1 }); row(24200, full); add('can', 24500, 0); row(24800, [-275, -165, 165, 275]);
    add('foe', 25200, 1); add('gondola', 26000, 200); line(26600, -140, 3); add('gondola', 27600, -200); add('gate', GATE, 0, { locks: [{ u: -262, y: 176, hp: 1 }, { u: 262, y: 176, hp: 1 }] }); line(30200, 0, 2);
    // 1 the docks
    add('cp', 31300); add('say', 35000, 0, { text: 'That freighter is not going to move. Go through it.' }); row(33200, [-190, 190], 'buoy'); line(33300, 0, 3); row(34300, [-20, 330], 'buoy'); line(34400, 160, 2); row(35300, [-360, 60], 'buoy'); line(35400, -150, 2); add('box', 37000, 60, { side: 1, amp: 300, ph: 0 }); add('can', 37500, -250);
    add('ski', 38000, -1); add('ski', 38200, 1, { wait: 1.2 }); row(40300, [-420, -60, 330], 'logs'); line(40300, 140, 1); row(41300, [-240, 130, 480], 'logs'); line(41300, -60, 1); add('box', 43000, -150, { side: -1, amp: 280, ph: 1 }); add('box', 44100, 160, { side: 1, amp: 280, ph: 2.6 }); add('foe', 44700, -1); add('cp', 46000);
    line(46700, 200, 3, -70); row(49500, [-520, -410, -300, -190, -80, 190, 300, 410, 520]); add('barrel', 49500, 56); add('can', 50300, 60); add('foe', 50600, 1); add('ski', 51200, -1); row(53000, [-300, 90, 420], 'buoy'); add('box', 54300, 0, { side: -1, amp: 340, ph: 0.6 }); add('can', 55400, 0);
    line(55800, 0, 2); ramp(56300, 0, 460, { hw: 210 }); row(57060, [-580, -290, 0, 290, 580], 'logs'); line(56900, 0, 3, 0, i => [215, 262, 210][i], 260); row(59200, [-430, 430], 'buoy'); row(59900, [-380, 380], 'buoy'); row(60600, [-330, 330], 'buoy'); row(61200, [-280, 280], 'buoy');
    add('ship', SHIP, 0, { locks: [{ u: -104, y: 150, hp: 2 }, { u: 104, y: 150, hp: 2 }] }); for (let d = SHIP + 60; d <= OUT; d += 434) add('ring', d); row(63300, [-240, -130, -20]); line(63200, 140, 2); row(64200, [20, 130, 240]); line(64100, -140, 2); row(65000, [-240, -130, 130, 240]); add('barrel', 65000, 0); add('can', 65500, 0); ramp(66130, 0, 760, { hw: 300, H: 130, v: 620, vj: 700, iron: 1 }); // (half of it lies outside: the eye is out of the hold before the boat takes off)
    // 2 the river
    line(67440, 0, 3, 0, i => [210, 120, 0][i], 330); add('cp', 67400); add('say', 70600, 0, { text: 'Helicopter! And they are closing the Grand Bridge.' }); add('heli', 69000); row(70400, [-430, -150, 330], 'mine'); line(70400, 90, 2); row(71700, [-330, 60, 450], 'mine'); line(71700, -130, 2); row(73000, [-520, -240, 40, 320], 'mine'); add('can', 73000, 180); add('can', 75200, -300); add('foe', 74300, 1); add('ski', 76000, -1); line(76200, -300, 3, 90); row(78000, [-350, 0, 350], 'logs'); add('ski', 79200, 1); add('ski', 79400, -1, { wait: 1.2 });
    add('cp', 82000); row(83000, [-420, -140, 140, 420], 'buoy'); line(83000, 0, 1); line(83000, 280, 1); add('foe', 83600, -1); add('foe', 84600, 1); ramp(86000, -330, 430); line(86750, -330, 3, 0, i => [215, 262, 210][i], 260); ramp(86000, 330, 430); line(86750, 330, 3, 0, i => [215, 262, 210][i], 260); row(87300, [-60, 60, 600, -600], 'mine'); add('ski', 88200, 1); add('ski', 88300, -1, { wait: 1 }); row(90400, [-500, -250, 0, 250, 500], 'mine');
    add('can', 92300, 0); add('can', 92900, 0); add('can', 93500, 0); ramp(94740, 0, 620, { hw: 330, H: 150, v: 600, vj: 930, big: 1 }); add('flood', BRIDGE, 0); add('bridge', BRIDGE + 40, 0);
    // 3 the open sea
    add('cp', 100400); line(100900, 0, 3, 80); row(102400, [-420, 330], 'rock'); line(102400, -60, 2); add('spout', 103700, -80, { amp: 420, ph: 0, sp: 0.8 }); line(103900, 420, 2); add('light', 105600, 1250); row(105000, [-560, 420], 'rock'); add('can', 105000, -90); row(106300, [-240, 200], 'rock'); line(106300, 520, 2); add('ski', 106700, -1); add('spout', 107500, 220, { amp: 330, ph: 2, sp: 1 }); add('spout', 108300, -260, { amp: 330, ph: 0.5, sp: 1.1 }); line(108900, 0, 2); add('cp', 109400);
    I.sort((a, b) => a.d - b.d); let n = 0; for (const it of I) if (it.k === 'bottle') it.n = n++; BOTTLES = Math.max(BOTTLES, n); return I;
  }
  script(); BOTTLES += 5; // (and five more on the way to the seaplane)

  /* ---------- a run ---------- */
  function room(st, def) { void def; st.T = 0; st.cp = 0; st.seen = {}; st.got = {}; st.gold = st.goldUsed = false; st.bad = 0; st.dawn = 0; K.fx(st); st.aim = { x: 480, y: 210, vx: 0, vy: 0 }; place(st); st.state = 'start'; st.sT = 0; st.iris = 0; Lens.free = false; Lens.cut(1, 480, 270); cam(st, 0, true); }
  function place(st) { // at the last checkpoint with a whole boat
    const d = CP[st.cp].d, b = st.sub; if (b && b.st) st.subWas = b.st === 'dead' ? { ph: 3, eye: [0, 0, 0], mhp: 1 } : { ph: b.ph + (b.st === 'dive' || b.st === 'under' ? 1 : 0), eye: b.eye, mhp: Math.max(1, b.mhp) };
    Object.assign(st, { d, cd: d, u: 0, vu: 0, v: R.v * 0.8, y: 0, vy: 0, air: false, ramp: null, hull: R.hull + (st.gold ? 3 : 0), cans: st.cp ? Math.max(1, Math.min(2, st.cans || 0)) : 1, jet: 0, safe: st.T ? 1.4 : 0, hurt: 0, cheer: 0, steer: 0, roll: 0, spin: 0, cool: 0, kick: 0, shots: [], foes: [], tors: [], bits: [], trail: [], heli: null, sub: null, wreck: null, plane: null, slow: 0, flash: 0, bend: 0, auto: false, lockOn: null, tail: 0, bolt: 4 });
    st.items = script(); for (const it of st.items) if (it.d <= d + 40 || it.k === 'bottle' && st.got[it.n]) it.done = true; if (st.cp === CP.length - 1) st.subIn = 1.2; else st.subIn = null; st.nextId = st.items.length;
  }
  function room0(st) { st.stats = { hits: 0, sunk: 0, wrecks: 0, rams: 0, jumps: 0, helps: 0, shots: 0, roomT: [], why: [] }; st.bottles = 0; }
  const scr = (st, d, u, y) => { const q = Q(), z = Math.max(-300, d - q.V.d); return [q.x(C(d) + u, z), q.y(y + waterAt(st, d, u), z), q.s(z)]; };
  const fx = (st, d, u, y, fn) => { const [x, Y, s] = scr(st, d, u, y); fn(Lens.sx(x), Lens.sy(Y), s); }, word = (st, d, u, y, s, col = '#ffffff', size = 22) => fx(st, d, u, y, (X, Y) => FX.word(s, X, Y, col, size));
  const bit = (st, o) => { st.bits.push(Object.assign({ t: 0, T: 1, vd: 0, vu: 0, vy: 0, rot: 0, vr: 0, y: 0, s: 1 }, o)); if (st.bits.length > 120) st.bits.shift(); };
  const COLS = [['#ff5a7a', '#ffd25a', '#fff2c0'], ['#5ae0ff', '#c8f4ff', '#ffe08a'], ['#8aff9a', '#ffe95a', '#ffffff'], ['#ff9a4a', '#ff5a5a', '#ffe9a0'], ['#ff8ae0', '#8ab4ff', '#ffffff']];
  function burst(st, d, u, y, r = 150, vd = 0) { bit(st, { k: 'burst', d, u, y, r, vd, T: 0.75, cols: COLS[(Math.random() * 5) | 0], seed: Math.random() * 6 }); play('Crackle', r / 150); }
  function splash(st, d, u, k = 1, vd = 0) { bit(st, { k: 'splash', d, u, r: 90 * k, T: 0.62, vd, seed: Math.random() * 9 }); }
  function planks(st, d, u, y, n, col, vd = st.v * 0.5) { for (let i = 0; i < n; i++) bit(st, { k: 'plank', d, u: u + rnd(-60, 60), y: y + rnd(-10, 50), vd: vd + rnd(-200, 500), vu: rnd(-420, 420), vy: rnd(260, 760), vr: rnd(-9, 9), rot: rnd(0, 6), w: rnd(26, 64), T: 1.6, col }); }
  const goon = (st, d, u, y, vd) => { bit(st, { k: 'goon', d, u, y: y + 30, vd: vd + rnd(100, 260), vu: rnd(-260, 260), vy: rnd(620, 860), vr: rnd(-5, 5), T: 2.4 }); if (Math.random() < 0.5) Sfx.play('spyHey'); };
  function jolt(k) { if (!reduceMotion) { Lens.kick(rnd(-1, 1) * 16 * k, 14 * k); Lens.punch(0.03 * k); } }
  function wreckAt(st, d, u, y, vd, big) { st.stats.wrecks++; burst(st, d, u, y + 50, big ? 230 : 150, vd); if (big) burst(st, d, u + rnd(-60, 60), y + 130, 160, vd); planks(st, d, u, y + 20, big ? 8 : 4, '#2a3048', vd); splash(st, d, u, big ? 1.5 : 1, vd); goon(st, d, u, y, vd); bit(st, { k: 'hat', d, u, y: y + 60, vd: vd + 100, vu: rnd(-90, 90), vy: 700, vr: 7, T: 2 }); jolt(big ? 1 : 0.6); play('ChaserCrash'); }
  function hurt(st, n, why, d = st.d, u = st.u) {
    if (st.safe > 0 || st.state !== 'go') return; st.hull -= n; st.safe = R.safe; st.hurt = 0.75; st.stats.hits += n; st.stats.why.push(why + '@' + Math.round(st.d)); st.v *= 0.72; st.jet = 0; play('BumpThud'); play('ChaserCrash'); jolt(1.2); planks(st, st.d + 40, st.u, 40, 5, '#d83a3a'); fx(st, d, u, 40, (X, Y) => FX.hit(X, Y, { k: 1.1, col: '#ffb070' })); splash(st, st.d + 30, st.u, 1.1, st.v * 0.6);
    if (st.hull <= 0) sink(st);
  }
  function sink(st) { st.state = 'sunk'; st.sT = 0; st.stats.sunk++; st.bad++; play('CaughtSplash'); splash(st, st.d + 20, st.u, 2.4, 100); if (st.bad >= 2 && !st.gold && !st.goldUsed) { st.gold = st.goldUsed = true; K.goldHelp(st, 'A stronger hull: 3 more knocks from here on.'); } }
  function goJet(st) { st.cans--; st.jet = R.jetT; play('BoostRoar'); play('Jet'); jolt(0.5); st.fov = 1; }

  /* ---------- Pip: the boat ---------- */
  function drive(st, dt) {
    const p = G.players[0], i = p.input, act = i.act, edge = p.pendingAct || act && !st.wasAct; st.wasAct = act; let dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); const go = st.state === 'go' || st.state === 'start';
    if (st.auto) dir = clamp(-(st.u + st.vu * 0.3) / 60, -1, 1); if (!go) dir = 0; if (edge && st.state === 'go' && !st.auto && st.jet <= 0) { if (st.cans > 0) goJet(st); else play('Empty'); }
    const lim = Math.max(20, LIM(st.d) - R.hw), air = st.air; st.vu += (dir * R.side * (air ? 0.55 : 1) - st.vu * R.drag) * dt; const c2 = (SL(st.d + 100) - SL(st.d - 100)) / 200; st.vu -= c2 * st.v * st.v * 2.2 * dt; st.u += st.vu * dt;
    if (Math.abs(st.u) > lim) { const s = Math.sign(st.u), hard = Math.abs(st.vu) > 260 && LIM(st.d) - lim < 90; st.u = s * lim; if (st.vu * s > 0) { st.vu *= hard ? -0.42 : 0; if (hard && st.d < BRIDGE && !st.air) { st.v = Math.min(st.v, 820); play('BumpThud'); fx(st, st.d, st.u + s * 100, 30, (X, Y) => FX.sparks(X, Y, 12, '#ffd76a')); jolt(0.4); } } }
    if (st.jet > 0) st.jet -= dt; const tv = st.state === 'start' ? 0 : st.jet > 0 ? R.jet : st.air && st.v > R.v ? st.v : R.v; if (st.state !== 'start') st.v += (tv - st.v) * Math.min(1, dt * (tv > st.v ? 3.4 : 1.5)); const od = st.d; st.d += st.v * dt; st.steer += (dir - st.steer) * Math.min(1, dt * 9);
    // up the ramps, over the waves, through the air
    const wy = waterAt(st, st.d, st.u); let on = null; for (const r of st.items) if (r.k === 'ramp' && st.d >= r.d && od < r.d + r.len && Math.abs(st.u - r.u) < r.hw + 20 && (st.y < r.H * (st.d - r.d) / r.len + 40 || st.ramp === r)) on = r;
    if (on && st.d < on.d + on.len) { st.y = Math.max(st.y, wy + on.H * (st.d - on.d) / on.len); st.vy = 0; if (!st.ramp) { play('RampLaunch'); jolt(0.4); } st.ramp = on; st.air = false; st.bend += (0.1 - st.bend) * Math.min(1, dt * 8); }
    else if (st.ramp) { st.vy = st.jet > 0 ? st.ramp.vj : st.ramp.v; if (st.ramp.big && st.jet > 0) st.slow = 1.1; if (st.ramp.last) st.slow = 1.5; st.air = true; st.airT = 0; st.ramp = null; st.stats.jumps++; st.cheer = 1.1; play('Whoosh'); st.y += st.vy * dt; }
    else { const free = st.y + st.vy * dt - R.grav * dt * dt / 2; if (st.air || free > wy + 1.5) { if (!st.air) st.airT = 0; st.air = true; st.airT += dt; st.vy -= R.grav * dt; st.y += st.vy * dt; if (st.y <= wy) { st.air = false; const hit = -st.vy; st.y = wy; st.vy = 0; if (st.airT > 0.22) { play('LandSplash'); for (const q of [-150, 150]) splash(st, st.d + 40, st.u + q, L01(hit / 700) * 0.55 + 0.4, st.v * 0.9); jolt(L01(hit / 800)); } } } else { st.vy = clamp((wy - st.y) / dt, -600, 460); st.y = wy; } st.bend += (clamp(st.vy / 2600, -0.16, 0.16) - st.bend) * Math.min(1, dt * 7); }
    st.roll += (st.steer * 0.17 + clamp(st.vu / 5200, -0.1, 0.1) + (st.hurt > 0 ? Math.sin(st.T * 34) * 0.12 * st.hurt : 0) - st.roll) * Math.min(1, dt * 10); if (st.safe > 0) st.safe -= dt; if (st.hurt > 0) st.hurt -= dt; if (st.cheer > 0) st.cheer -= dt;
    const T = st.trail; if (!T.length || st.d - T[T.length - 1].d > 34) T.push({ d: st.d, u: st.u, a: st.air || st.ramp ? 0 : 1, j: st.jet > 0 ? 1 : 0 }); while (T.length && T[0].d < st.d - 900) T.shift();
    st.eng = (st.eng || 0) - dt; if (st.eng <= 0) { st.eng = 0.2; engV.v = st.v * 0.7; engV.boost = st.jet > 0; play('Engine'); } return od;
  }

  /* ---------- Bo: the sight and the rockets ---------- */
  function targets(st) { // what a rocket can hit now: { ref, kind, d, u, y, r }
    const out = [], add = (ref, kind, d, u, y, r) => { const z = d - st.d; if (z > 30 && z < 3500) out.push({ ref, kind, d, u, y, r, z }); };
    for (const it of st.items) { if (it.done && it.k !== 'arch' || it.d < st.d || it.d > st.d + 3600) continue; const sp = SP[it.k]; if (it.k === 'box') { if (!it.cut) add(it, 'box', it.d, it.uu || it.u, 236, 60); } else if (sp && sp.hp) add(it, 'item', it.d, it.u, (it.y || 0) + sp.h * 0.5, sp.w); else if (it.locks) for (const l of it.locks) { if (l.hp > 0) add(l, 'lock', it.d - 6, l.u, l.y, 56); } if (it.man && !it.man.gone) add(it.man, 'man', it.d - 4, it.man.u, 366, 58); }
    for (const f of st.foes) if (!f.dead) add(f, 'foe', st.d + f.z, f.u, f.k === 'ski' ? 60 : 80, f.k === 'ski' ? 70 : 120); for (const q of st.tors) add(q, 'tor', q.d, q.u, 26, 50); const H = st.heli, s = st.sub; if (H && H.hp > 0 && H.t > 1.4) add(H, 'heli', st.d + H.z, H.u, H.y, 130);
    if (s && s.st === 'fight' && s.shut <= 0 && s.eye[s.hot] > 0) add(s, 'eye', st.d + s.z - 8, s.u + (s.hot - 1) * 250 * s.k, s.y + 190 * s.k, 74 * s.k); if (s && s.st === 'mouth' && s.open > 0.45) add(s, 'mouth', st.d + s.z - 8, s.u, s.y + 50 * s.k, 190 * s.k); return out;
  }
  function lock(st) { let best = null, bd = 1e9; const a = st.aim; for (const q of st.tg) { const [x, y, s] = scr(st, q.d, q.u, q.y); q.x = x; q.Y = y; q.R = q.r * s; if (x < 6 || x > 954 || y < 6 || y > 520) continue; const m = Math.hypot(x - a.x, y - a.y) - q.R * 0.6 - (q.ref === st.lockOn ? 16 : 0); if (m < 46 && m < bd) { bd = m; best = q; } } return best; }
  function gun(st, dt) {
    const i = G.players[1].input, a = st.aim, wx = (i.right ? 1 : 0) - (i.left ? 1 : 0), wy = (i.down ? 1 : 0) - (i.jump || i.up ? 1 : 0), n = Math.hypot(wx, wy) || 1; st.tg = targets(st); a.vx += (wx / n * R.aim - a.vx) * Math.min(1, dt * 13); a.vy += (wy / n * R.aim - a.vy) * Math.min(1, dt * 13); a.x = clamp(a.x + a.vx * dt, 30, 930); a.y = clamp(a.y + a.vy * dt, 40, 450);
    const q = st.lockQ = lock(st); st.lockOn = q ? q.ref : null; if (q && !wx && !wy) { a.x += (q.x - a.x) * Math.min(1, dt * 11); a.y += (q.Y - a.y) * Math.min(1, dt * 11); } st.cool -= dt; st.kick = Math.max(0, st.kick - dt * 5);
    if ((i.act || G.players[1].pendingAct) && st.cool <= 0 && st.state === 'go') { st.cool = R.fire; st.kick = 1; st.stats.shots++; play('Rocket'); let z = 1500, u = 0, y = 0; if (!q) { const V = Q().V; if (a.y > V.hor + 26) z = clamp(V.D * V.H / (a.y - V.hor) - V.D, 200, 2600); else y = V.H + (V.hor - a.y) * (V.D + z) / V.D; const d = V.d + z; u = (a.x - 480) * (V.D + z) / V.D + V.x + V.yaw * z - C(d); st.shots.push({ t: 0, T: 0.18 + z / 5200, d, u, y, free: true, x0: st.gx || 560, y0: st.gy || 330 }); } else st.shots.push({ t: 0, T: 0.13 + q.z / 6500, q, d: q.d, u: q.u, y: q.y, x0: st.gx || 560, y0: st.gy || 330 }); }
    for (const s of st.shots) { s.t += dt; if (s.q) { const l = st.tg.find(e => e.ref === s.q.ref && e.kind === s.q.kind); if (l) Object.assign(s, { d: l.d, u: l.u, y: l.y }); } if (s.t >= s.T && !s.done) { s.done = true; land(st, s); } } st.shots = st.shots.filter(s => !s.done);
  }
  function land(st, s) { const vd = s.q && (s.q.kind === 'foe' || s.q.kind === 'eye' || s.q.kind === 'mouth' || s.q.kind === 'heli') ? st.v : 0; if (s.q && st.tg.some(e => e.ref === s.q.ref && e.kind === s.q.kind)) { struck(st, s.q.kind, s.q.ref, s, true); return; } burst(st, s.d, s.u, Math.max(20, s.y), 130, vd); if (s.y < 60) { splash(st, s.d, s.u, 0.9); blast(st, s.d, s.u, 130); } }
  function blast(st, d, u, r) { for (const q of st.tg) if (q.kind !== 'lock' && q.kind !== 'eye' && q.kind !== 'mouth' && q.y < 200 && Math.abs(q.d - d) < r * 1.7 && Math.abs(q.u - u) < r + q.r * 0.4) struck(st, q.kind, q.ref, q, false); }
  function struck(st, kind, o, s, direct) {
    const { d, u, y } = s; if (kind === 'item') { if (o.done) return; o.hp--; if (o.hp > 0) { burst(st, d, u, y, 110); return; } pop(st, o, direct); return; }
    if (kind === 'lock') { if (o.hp <= 0) return; o.hp--; burst(st, d, u, y, 90); play(o.hp > 0 ? 'ClawClank' : 'Lock'); if (o.hp <= 0) { bit(st, { k: 'plank', d, u, y, vy: 500, vu: rnd(-200, 200), vr: 8, w: 40, T: 1.2, col: '#e0ac48' }); st.cheer = Math.max(st.cheer, 0.4); } return; }
    if (kind === 'box') { if (o.cut) return; o.cut = true; o.cutT = st.T; o.fy = 0; o.fv = 0; burst(st, d, u, y, 130); play('NetWhump'); return; }
    if (kind === 'man') { if (o.gone) return; o.gone = true; burst(st, d, u, y, 120); goon(st, d - 10, u, 320, -200); st.stats.wrecks++; play('ZeroShout'); return; }
    if (kind === 'tor') { if (o.gone) return; o.gone = true; burst(st, d, u, 40, 130); splash(st, d, u, 1); return; }
    if (kind === 'foe') { if (o.dead) return; o.hp--; burst(st, d, u, y, o.hp > 0 ? 110 : 150, st.v); if (o.hp <= 0) { o.dead = true; wreckAt(st, st.d + o.z, o.u, 0, st.v * 0.9, o.k === 'foe'); if (o.k === 'foe') gift(st, st.d + o.z + 200, o.u); } else { o.flinch = 0.4; planks(st, d, u, 40, 2, '#2a3048', st.v); } return; }
    if (kind === 'heli') { if (o.hp <= 0) return; o.hp--; burst(st, d, u, y, 130, st.v); o.flinch = 0.4; if (o.hp <= 0) { o.fall = 0; play('ChaserSpin'); st.stats.wrecks++; st.cheer = 1; K.control(st, 'One helicopter less. Charge it to Zero.'); } return; }
    if (kind === 'eye' || kind === 'mouth') bossHit(st, kind, d, u, y);
  }
  function pop(st, it, direct) { if (it.done) return; it.done = true; const sp = SP[it.k], y = (it.y || 0) + sp.h * 0.5; burst(st, it.d, it.u, y, sp.bang ? 190 : 130); if (it.k === 'crate') { planks(st, it.d, it.u, 20, 5, '#b88a54', 0); play('CrateSmash'); } if (it.k === 'logs') planks(st, it.d, it.u, 20, 7, '#8a5a3a', 0); splash(st, it.d, it.u, sp.bang ? 1.3 : 0.8); if (sp.bang) { play('MineBoom'); blast(st, it.d, it.u, 190); } else if (direct) blast(st, it.d, it.u, 74); }
  function gift(st, d, u) { spawn(st, st.cans < 2 && Math.random() < 0.7 ? 'can' : 'can', d, clamp(u, -LIM(d) + 130, LIM(d) - 130)); }
  function spawn(st, k, d, u, o) { const it = Object.assign({ k, d, u, id: st.nextId++ }, o); if (SP[k] && SP[k].hp) it.hp = SP[k].hp; st.items.push(it); return it; }

  /* ---------- what lies on the water ---------- */
  function course(st, od, dt) {
    const d = st.d, wy = waterAt(st, d, st.u), h = st.y - wy;
    for (const it of st.items) {
      const z = it.d - d; if (z > 4200 || z < -900) continue; if (it.vy !== undefined && it.y > 0) { it.vy -= 1500 * dt; it.y = Math.max(0, it.y + it.vy * dt); if (it.y === 0) splash(st, it.d, it.u, 0.7); }
      if (it.k === 'box') { it.uu = it.u + Math.sin(st.T * 2 + it.ph) * it.amp; it.lean = Math.cos(st.T * 2 + it.ph) * 0.16; if (it.cut && !it.done) { it.fv += 1700 * dt; it.fy -= it.fv * dt; if (it.fy < -60) { it.done = true; splash(st, it.d, it.cu, 2.2); play('MineBoom'); } } if (!it.cut) it.cu = it.uu; }
      if (it.k === 'spout') { it.uu = it.u + Math.sin(st.T * it.sp + it.ph) * it.amp; if (z > 0 && z < 2600 && Math.random() < dt * 3) play('Whoosh'); }
      if (it.k === 'arch' && it.goon) archMan(st, it, z, dt); if (it.locks) { const open = it.locks.every(l => l.hp <= 0); if (open && !it.open) { it.open = 0.01; play(it.k === 'chain' ? 'ChainDrop' : 'GateGrind'); if (z > 0) st.cheer = Math.max(st.cheer, 0.7); } if (it.open) it.open = Math.min(1, it.open + dt * (it.k === 'chain' ? 3.4 : 1.9)); }
      if (it.done || od >= it.d || d < it.d) continue; // from here on: what the boat reaches in this step
      const sp = SP[it.k], du = Math.abs(st.u - (it.uu || it.u));
      if (sp && sp.pick) { if (du < sp.w + R.hw && h < (it.y || 0) + sp.h && h + 150 > (it.y || 0)) take(st, it); continue; }
      if (it.k === 'cp') { it.done = true; const n = CP.findIndex(c => c.d === it.d); if (n > st.cp) { st.cp = n; st.stats.roomT.push(G.time); st.bad = Math.max(0, st.bad - 1); if (st.hull < R.hull) st.hull = Math.min(R.hull, st.hull + 2); if (n === CP.length - 1) st.subIn = 0.6; } continue; }
      if (it.k === 'say') { it.done = true; K.control(st, it.text); continue; } if (it.k === 'ski') { it.done = true; st.foes.push({ k: 'ski', z: -430 - (it.wait || 0) * 200, u: st.u + it.u * 260, side: it.u, t: -(it.wait || 0), st: 'in', hp: 1, n: 0, roll: 0 }); play('SkiWhine'); continue; }
      if (it.k === 'foe') { it.done = true; st.foes.push({ k: 'foe', z: -480, u: st.u + it.u * 280, side: it.u, t: 0, st: 'in', hp: 3, thr: 2, roll: 0, ph: rnd(0, 6) }); play('ChaserRoar'); continue; } if (it.k === 'heli') { it.done = true; st.heli = { t: 0, z: 1050, u: 500, y: 700, hp: 7, drop: 2.6, face: -1, flinch: 0 }; play('Heli'); continue; }
      if (it.k === 'chain') { it.done = !!it.open; if (!it.open && h < 90) { it.open = 0.01; it.locks[0].hp = 0; hurt(st, 1, 'chain'); play('ChainDrop'); } continue; }
      if (it.k === 'low') { it.done = true; if (h < 100) { it.smash = 1; planks(st, it.d, st.u, 60, 12, '#a87a50'); play('DoorsCrash'); hurt(st, 1, 'low'); } else { word(st, d, st.u, 260, 'Whee!', '#ffe9a0', 24); } continue; }
      if (it.k === 'gate' || it.k === 'ship') { it.done = true; if (!it.open || it.open < 0.3) { it.open = 1; it.smash = 1; for (const l of it.locks) l.hp = 0; planks(st, it.d, st.u, 90, 12, '#6a7a84'); play('DoorsCrash'); hurt(st, 2, it.k); } else play('Whoosh'); continue; }
      if (it.k === 'flood') { it.done = true; if (h < 176) { it.smash = 1; planks(st, it.d, st.u, 90, 12, '#5a6c84'); play('GateShut'); hurt(st, 2, 'flood'); } else { word(st, d, st.u, 300, 'YES!', '#ffe9a0', 34); Sfx.play('spyCheer'); } continue; }
      if (!sp) continue; const bot = it.k === 'box' ? (it.cut ? it.fy : 10) : it.y || 0; if (du > sp.w + R.hw * 0.8 || h > bot + sp.h || h + 110 < bot) continue; if (it.cut) continue;
      if (sp.soft && st.jet > 0) { pop(st, it, false); st.stats.rams++; jolt(0.5); continue; } if (sp.soft || sp.bang) pop(st, it, false); hurt(st, 1, it.k, it.d, it.u); if (!sp.soft && !sp.bang) { const s = Math.sign(st.u - (it.uu || it.u)) || 1; st.vu = s * 520; } if (it.k === 'spout') { st.air = true; st.airT = 0; st.vy = 640; }
    }
    if (st.items.length > 700) st.items = st.items.filter(i => i.d > d - 1200);
  }
  function take(st, it) { it.done = true; if (it.k === 'can') { st.cans = Math.min(R.cans, st.cans + 1); play('CrateGrab'); fx(st, st.d, st.u, 90, (X, Y) => { FX.ring(X, Y, 80, '#8af0ff', 5, 0.3); FX.word('Nitro +1', X, Y - 30, '#a8f4ff', 20); }); } else { st.bottles++; if (it.n !== undefined) st.got[it.n] = true; Sfx.play('spyIntel'); fx(st, st.d, it.u, 60, (X, Y) => { FX.glint(X, Y, '#c8ffe4', 26); FX.ring(X, Y, 44, '#8affc8', 4, 0.26); }); } }
  function archMan(st, it, z, dt) { // he runs to where the boat is heading, lifts the barrel, lets go
    const m = it.man || (it.man = { u: 0, st: 'run', t: 0 }); if (m.gone || z < 0 || z > 3400) return; m.t += dt; if (m.st === 'run') { const w = clamp(st.u, -230, 230) - m.u; m.vx = clamp(w * 5, -330, 330); m.u += m.vx * dt; if (z < 1750) { m.st = 'hold'; m.t = 0; } } else if (m.st === 'hold') { m.vx = 0; if (z < 1080) { m.st = 'done'; spawn(st, 'barrel', it.d - 70, m.u, { y: 300, vy: 60 }); Sfx.play('spyGrumble'); } }
  }

  /* ---------- who comes after them ---------- */
  function foes(st, dt) {
    for (const f of st.foes) {
      f.t += dt; if (f.t < 0) continue; const L = LIM(st.d + Math.max(0, f.z)) - 60, slow = Math.min(st.v, R.v * 1.15); f.flinch = Math.max(0, (f.flinch || 0) - dt); const ou = f.u; f.z -= (st.v - slow) * dt * 0.8;
      if (f.k === 'ski') skiStep(st, f, dt, L); else foeStep(st, f, dt, L); f.u = clamp(f.u, -L, L); f.roll += (clamp((f.u - ou) / dt / 1500, -0.45, 0.45) - f.roll) * Math.min(1, dt * 10);
      if (!f.dead) for (const it of st.items) { const d = st.d + f.z; if (it.done || Math.abs(it.d - d) > 30) continue; const solid = it.k === 'low' || it.k === 'flood' || it.locks && !it.open, sp = SP[it.k]; if (solid || sp && !sp.pick && it.k !== 'box' && Math.abs(it.u - f.u) < sp.w + 50) { f.dead = true; st.stats.wrecks--; wreckAt(st, d, f.u, 0, 200, f.k === 'foe'); if (sp && (sp.soft || sp.bang)) pop(st, it, false); break; } }
    }
    st.foes = st.foes.filter(f => !f.dead && f.z < 3000 && f.z > -900);
  }
  function skiStep(st, f, dt, L) {
    const gap = 235, tight = L < 330; if (f.st === 'in') { if (Math.abs(st.u + f.side * gap) > L + 20) f.side *= -1; const tu = clamp(st.u + f.side * gap, -L, L); f.z += (60 - f.z) * Math.min(1, dt * 2.6); f.u += (tu - f.u) * Math.min(1, dt * 3.4); if (f.t > 1.5) { f.st = 'side'; f.t = 0; } }
    else if (f.st === 'side') { const tu = clamp(st.u + f.side * gap, -L, L); f.z += (44 - f.z) * Math.min(1, dt * 3); f.u += clamp(tu - f.u, -420 * dt, 420 * dt); if (f.t > (f.n ? 0.9 : 1.3) && !tight) { f.st = 'tell'; f.t = 0; play('SkiWhine'); } if (tight && f.t > 2.5) { f.st = 'away'; f.t = 0; } }
    else if (f.st === 'tell') { f.u += f.side * 60 * dt; f.z += (20 - f.z) * Math.min(1, dt * 4); if (f.t > 0.6) { f.st = 'ram'; f.t = 0; f.n++; } } else if (f.st === 'ram') { f.u -= f.side * 1000 * dt; if (f.t > 0.62) { f.side *= -1; f.st = f.n > 1 ? 'away' : 'side'; f.t = 0; } }
    else { f.z += (500 + f.t * 700) * dt; f.u += Math.sin(f.t * 3) * 60 * dt; }
    const du = st.u - f.u, wy = waterAt(st, st.d, st.u); if (Math.abs(du) < 142 && Math.abs(f.z) < 130 && st.y - wy < 70 && f.st !== 'in') { const shove = st.vu * -Math.sign(du); if (shove > 150 && f.st !== 'ram' || st.jet > 0 || shove > 420) { f.dead = true; st.stats.rams++; wreckAt(st, st.d + 60, f.u, 0, st.v * 0.8); word(st, st.d, f.u, 150, 'Bash!', '#ffe08a', 26); st.vu *= -0.3; f.u -= Math.sign(du) * 80; } else if (f.st === 'ram' || f.st === 'tell') { hurt(st, 1, 'ski', st.d, f.u); st.vu += Math.sign(du) * 380; f.side = -Math.sign(du); f.st = 'away'; f.t = 0; } }
  }
  function foeStep(st, f, dt, L) {
    if (f.st === 'in') { f.z += (430 + f.t * 160) * dt; const tu = st.u + f.side * 300; if (f.z < 260) f.u += (clamp(tu, -L, L) - f.u) * Math.min(1, dt * 3); if (Math.abs(f.u - st.u) < 190 && Math.abs(f.z) < 150) f.u += Math.sign(f.u - st.u || f.side) * 500 * dt; if (f.z > 820) { f.st = 'run'; f.t = 0; } return; }
    f.z += ((f.t > 15 ? 2600 : 900) - f.z) * Math.min(1, dt * 0.9); let tu = Math.sin(f.t * 0.9 + f.ph) * Math.min(L, 420) * 0.8; const d = st.d + f.z; for (const it of st.items) { const sp = SP[it.k]; if (!it.done && sp && !sp.pick && it.d > d && it.d < d + 900 && Math.abs(it.u - f.u) < sp.w + 110) tu = it.u + Math.sign(f.u - it.u || 1) * (sp.w + 180); if (!it.done && (it.locks && !it.open || it.k === 'low') && it.d > d && it.d < d + 500) f.t = Math.max(f.t, 16); }
    f.u += clamp(clamp(tu, -L, L) - f.u, -330 * dt, 330 * dt); f.thr -= dt; f.throw = f.thr < 0.45; if (f.thr <= 0 && f.t < 14) { f.thr = 2.1; spawn(st, 'barrel', d - 60, f.u, { y: 90, vy: 420 }); play('Oil'); Sfx.play('spyGrumble'); }
  }
  function heli(st, dt) {
    const h = st.heli; if (!h) return; h.t += dt; h.flinch = Math.max(0, h.flinch - dt); if (h.hp <= 0) { h.fall += dt; h.y -= (60 + h.fall * 420) * dt; h.u += Math.sin(h.fall * 7) * 260 * dt; h.z += 160 * dt; h.spin = h.fall * 9; if (Math.random() < dt * 14) bit(st, { k: 'smoke', d: st.d + h.z, u: h.u, y: h.y, vd: st.v * 0.8, vy: 90, r: 46, T: 0.9 }); if (h.y < 20) { wreckAt(st, st.d + h.z, h.u, 0, st.v * 0.4, true); st.stats.wrecks--; goon(st, st.d + h.z, h.u, 60, st.v * 0.5); st.heli = null; } return; }
    const off = st.d > 81000; h.y += ((off ? 1500 : 330) - h.y) * Math.min(1, dt * (off ? 0.8 : 1.9)); if (off && h.y > 1200) { st.heli = null; return; } h.z += (980 - h.z) * dt; const tu = Math.sin(h.t * 0.75) * 430, ou = h.u; h.u += (tu - h.u) * Math.min(1, dt * 2); h.face = h.u > ou ? 1 : -1; h.tilt = clamp((h.u - ou) / dt / 2600, -0.2, 0.2) * h.face; h.beat = (h.beat || 0) - dt; if (h.beat <= 0) { h.beat = 1.05; play('Heli'); }
    if (!off && h.t > 1.6) { h.drop -= dt; h.gun = h.drop < 0.5 ? 1 : 0; if (h.drop <= 0) { h.drop = 1.55; spawn(st, 'mine', st.d + h.z - 20, clamp(h.u, -600, 600), { y: h.y - 60, vy: -40 }); play('GadgetClick'); } }
  }
  function torpedoes(st, dt) { for (const q of st.tors) { q.t += dt; q.d -= (q.v - st.v * 0) * dt; q.u += q.vu * dt; if (q.home) q.vu += (clamp((st.u - q.u) * 1.6, -330, 330) - q.vu) * Math.min(1, dt * 1.6) * (q.d - st.d > 420 ? 1 : 0); const z = q.d - st.d; if (z < 30 && z > -120 && Math.abs(st.u - q.u) < 34 + R.hw * 0.86 && st.y - waterAt(st, st.d, st.u) < 80 && !q.gone) { q.gone = true; burst(st, st.d + 40, q.u, 40, 170); hurt(st, 1, 'torpedo', st.d, q.u); } } st.tors = st.tors.filter(q => !q.gone && q.d > st.d - 420); }

  /* ---------- Count Zero's submarine ---------- */
  // (what it has lost it has lost: after a sinking the fight goes on where it was)
  function bossIn(st) { const w = st.subWas || { ph: 0, eye: [3, 3, 3], mhp: 5 }; st.sub = { st: 'rise', t: 0, z: 1500, u: 0, y: -520, k: 1.5, ph: w.ph, eye: w.eye.slice(), hot: [1, 0, 2][w.ph % 3], shut: 0, atk: 1.5, n: 0, open: 0, mhp: w.mhp, shake: 0, sway: 0 }; play('SubRoar'); for (let i = 0; i < 5; i++) splash(st, st.d + 1500 + i * 60, (i - 2) * 190, 3, st.v); jolt(1.4); }
  function subTo(s, k) { s.st = k; s.t = 0; }
  function boss(st, dt) {
    if (st.subIn != null) { st.subIn -= dt; if (st.subIn <= 0) { st.subIn = null; bossIn(st); K.control(st, st.subWas ? 'Still afloat? Not for long. Again!' : 'That is a submarine. Zero has a submarine!'); } } const s = st.sub; if (!s) return; s.t += dt; s.shake = Math.max(0, s.shake - dt * 2); s.shut = Math.max(0, s.shut - dt); s.sway += dt; s.vd = st.v;
    const w = Math.sin(s.sway * 0.8) * 250; if (s.st !== 'dead' && s.st !== 'mouth') s.u += (w - s.u) * Math.min(1, dt * 1.4);
    if (s.st === 'rise') { s.y = lerp(-520, 0, ease(L01(s.t / 1.3))); s.z += (1080 - s.ph * 90 - s.z) * Math.min(1, dt * 2); if (s.t > 1.5) { subTo(s, s.ph > 2 ? 'mouth' : 'fight'); s.atk = 1; if (s.ph > 2) { K.control(st, 'It opens its mouth. Feed it.'); s.z = 1000; } } }
    else if (s.st === 'fight') { s.atk -= dt; s.warn = s.atk < 0.45; if (s.atk <= 0) { attack(st, s); } }
    else if (s.st === 'dive') { s.y = lerp(0, -560, ease(L01(s.t / 1.1))); if (s.t > 1.1) { subTo(s, 'under'); field(st, s); } } else if (s.st === 'under') { s.y = -560; if (s.t > 4.6) { subTo(s, 'rise'); s.ph++; s.hot = [1, 0, 2][s.ph % 3]; s.z = 1500; play('SubRoar'); for (let i = 0; i < 5; i++) splash(st, st.d + 1450 + i * 40, s.u + (i - 2) * 190, 3, st.v); jolt(1); } }
    else if (s.st === 'mouth') { const c = s.t % 2.9; s.open += ((c < 1.9 ? 1 : 0) - s.open) * Math.min(1, dt * 8); if (c < 1.9) { s.z -= 118 * dt; st.vu += clamp((s.u - st.u) * 1.7, -760, 760) * dt; } else if (s.snap !== Math.floor(s.t / 2.9)) { s.snap = Math.floor(s.t / 2.9); play('Teeth'); jolt(0.5); } s.u += (Math.sin(s.sway * 0.9) * 180 - s.u) * dt; s.atk -= dt; if (s.atk <= 0) { s.atk = 1.15; s.n++; spawn(st, s.n % 2 ? 'barrel' : 'crate', st.d + s.z - 120, clamp(s.u + (s.n % 3 - 1) * 260, -650, 650), { y: 150, vy: 380 }); play('Oil'); } if (s.z < 330) { hurt(st, 2, 'bite'); s.z = 760; play('Teeth'); } }
    else if (s.st === 'dead') deadSub(st, s, dt);
  }
  function attack(st, s) {
    const go = (du, vu, o) => st.tors.push(Object.assign({ d: st.d + s.z - 160, u: s.u, vu: 0, v: 250, t: 0, tu: du }, o, { vu })); play('Torpedo'); s.n++; const T = (s.z - 160) / (st.v + 0), aim = (st.u - s.u) / Math.max(0.6, (s.z - 160) / 1260);
    if (s.ph === 0) { s.atk = 1.75; for (const q of s.n % 2 ? [-1, 1] : [0]) go(0, clamp(aim + q * 330, -760, 760)); } else if (s.ph === 1) { s.atk = 2.1; const hole = clamp(Math.round((st.u - s.u) / 300) + (s.n % 2 ? 1 : -1), -2, 2); for (let q = -2; q <= 2; q++) if (q !== hole) go(0, q * 300 / Math.max(0.6, (s.z - 160) / 1260)); } else { s.atk = 1.2; go(0, (s.n % 2 ? 1 : -1) * 420, { home: true }); } void T;
  }
  function field(st, s) { const d = st.d + 2500; const rows = [[[-360, 0, 360], [-560, -170, 190, 560], [0, -420, 420]], [[-200, 200, 620], [-620, 0, 400], [-300, 120]], [[0, 460, -460], [-240, 240], [-560, 60, 600]]][s.ph % 3]; rows.forEach((r, i) => r.forEach(u => spawn(st, i === 1 && s.ph === 1 ? 'mine' : 'rock', d + i * 900, u))); spawn(st, 'can', d + 450, [180, -100, -240][s.ph % 3]); }
  function bossHit(st, kind, d, u, y) {
    const s = st.sub; s.shake = 1; burst(st, d - 30, u, y, 170, st.v); jolt(0.4); if (kind === 'mouth') { s.mhp--; play('MineBoom'); if (s.mhp <= 0) { subTo(s, 'dead'); s.open = 1; s.bang = 0; play('SubRoar'); st.tors = []; } return; }
    s.eye[s.hot]--; s.shut = s.eye[s.hot] > 0 ? 0.55 : 0; play('ClawClank'); if (s.eye[s.hot] <= 0) { burst(st, d - 40, u, y, 260, st.v); planks(st, d - 40, u, y, 8, '#c8e8f0', st.v * 0.8); play('MineBoom'); play('SubRoar'); jolt(1.2); st.cheer = 1; subTo(s, 'dive'); st.tors = st.tors.filter(q => q.d - st.d < 500); if (s.ph === 0) K.control(st, 'One window out. Two to go.'); }
  }
  function deadSub(st, s, dt) { // it runs ahead, on fire, stops and goes down by the bow: the way out leads over its back
    s.bang -= dt; if (s.bang <= 0 && s.t < 6) { s.bang = 0.22; burst(st, st.d + s.z - 30, s.u + rnd(-420, 420), s.y + rnd(40, 420), rnd(130, 260), s.wd ? 0 : st.v); if (Math.random() < 0.4) play('MineBoom'); }
    if (!s.wd) { s.z += 1050 * dt; s.u += (0 - s.u) * Math.min(1, dt * 2); if (s.t > 1.9) { s.wd = st.d + s.z; spawn(st, 'ramp', s.wd - 1180, 0, { len: 640, hw: 330, H: 160, v: 1060, vj: 1060, last: 1 }); st.over = s.wd; st.cans = Math.max(st.cans, 1); for (const it of st.items) if (SP[it.k] && it.d > st.d + 300) it.done = true; } } else { s.z = s.wd - st.d; s.y = lerp(0, -330, ease(L01((s.t - 1.9) / 1.6))); if (st.d > s.wd - 1800) st.u += (clamp(st.u, -210, 210) - st.u) * Math.min(1, dt * 3); if (st.d > s.wd - 40 && !st.dawn) dawn(st); }
  }
  function dawn(st) { st.dawn = st.d; st.dT = 0; st.flash = 1; st.tors = []; st.foes = []; play('MineBoom'); play('FinalSting'); const D = st.d + 8200; st.plane = { d: D, y: 0, z: 0, t: 0 }; for (let i = 0; i < 5; i++) spawn(st, 'bottle', st.d + 3000 + i * 420, Math.sin(i * 1.1) * 260, { n: BOTTLES + i }); K.control(st, 'There she is. Straight up the ramp, agents!'); for (let i = 0; i < 6; i++) burst(st, st.d + 200 + i * 60, rnd(-400, 400), rnd(200, 600), 260, 300); }

  /* ---------- the end: up the ramp into the seaplane ---------- */
  function endStep(st, dt) {
    st.sT += dt; const P = st.plane, z = P.d - st.d; if (st.state === 'end') { if (z > 0) { st.v += ((z < 700 ? 560 : 900) - st.v) * Math.min(1, dt * 2); st.d += st.v * dt; st.u += (0 - st.u) * Math.min(1, dt * 4); st.steer *= 1 - dt * 4; st.y = 66 * L01((900 - z) / 800); if (z < 900 && !st.upR) { st.upR = true; play('RampLaunch'); } st.roll *= 1 - dt * 5; } else if (!st.inP) { st.inP = true; st.v = 0; P.t = 0; play('LandSplash'); Sfx.play('spyCheer'); play('Drone'); jolt(0.6); }
      if (st.inP) { P.t += dt; const u = Math.max(0, P.t - 0.9); P.z += u * 620 * dt; P.y = u * u * 74; if (P.t > 1.1 && !st.said) { st.said = true; K.control(st, K.STORY.last); } if (P.t > 4.3 && !st.cleared) { st.cleared = true; G.slow = 1; G.level.goal = { x: W / 2, y: 300 }; levelClear(); } } }
  }

  /* ---------- every step ---------- */
  function tick(st, dt) {
    if (!st.items) return; K.track(st); st.waiting = st.state === 'go' && K.idle(st, dt, R.idleWait); const live = G.introT <= 0 && !st.waiting; st.clock += dt; if (!G.manual) G.slow = st.slow > 0 ? 0.42 : 1; if (st.slow > 0) st.slow -= dt;
    if (live) {
      st.T += dt; st.amp = AMP(st); if (st.state === 'start') startStep(st, dt);
      else if (st.state === 'go') { const od = drive(st, dt); parts(st); course(st, od, dt); foes(st, dt); heli(st, dt); torpedoes(st, dt); boss(st, dt); gun(st, dt); if (st.dawn) { st.dT += dt; if (st.d > st.plane.d - 2700) st.auto = true; if (st.d > st.plane.d - 1750) { st.state = 'end'; st.sT = 0; st.jet = 0; } } thunder(st, dt); }
      else if (st.state === 'sunk') { st.sT += dt; st.v *= Math.exp(-dt * 3); st.d += st.v * dt; st.spin += dt * 7; st.y = -st.sT * 60; st.shots = []; if (st.sT > R.back) { place(st); st.state = 'go'; st.iris = 1; cam(st, 0, true); } } else if (st.state === 'end') endStep(st, dt);
      for (const b of st.bits) { b.t += dt; b.d += b.vd * dt; b.u += b.vu * dt; b.rot += b.vr * dt; if (b.k !== 'burst' && b.k !== 'splash' && b.k !== 'smoke') { b.vy -= 1300 * dt; b.vd *= 1 - dt * 0.8; } b.y += b.vy * dt; if (b.y < 0 && b.vy < 0 && (b.k === 'goon' || b.k === 'plank' && !b.wet) && !b.wet) { b.wet = true; if (b.k === 'goon' || Math.random() < 0.3) splash(st, b.d, b.u, b.k === 'goon' ? 0.9 : 0.35); b.t = b.T; } } st.bits = st.bits.filter(b => b.t < b.T);
    }
    if (st.iris > 0) st.iris -= dt * 2.6; if (st.flash > 0) st.flash -= dt * 0.9; K.tickControl(st, dt); cam(st, dt); st.pl = plan(st); for (const p of G.players) p.pendingJump = p.pendingAct = false; K.tickFx(st, dt); const [bx, by] = boatAt(st); K.place(0, bx - 60, by - 60); K.place(1, bx + 60, by - 60);
  }
  function startStep(st, dt) { // the engine catches, the doors do not
    const t = st.sT; st.sT += dt; const on = (n, at, fn) => { if (t >= at && !st.seen[n]) { st.seen[n] = true; fn(); } }; on('radio', 0.1, () => K.control(st, K.STORY.spyboat, 3.6)); on('rev', 0.15, () => { play('ChaserRoar'); play('Engine'); }); on('roar', 0.9, () => { play('BoostRoar'); play('Jet'); jolt(0.6); st.jet = 1.7; }); if (t > 0.9) { st.v += (R.jet - st.v) * Math.min(1, dt * 3.2); drive0(st, dt); } else { st.v = 0; drive0(st, dt); }
    if (st.d > 1500 && !st.seen.door) { st.seen.door = true; planks(st, 1500, -90, 60, 13, '#8a5a3c', 900); planks(st, 1500, 90, 60, 13, '#8a5a3c', 900); splash(st, 1760, -150, 1.4, 900); splash(st, 1760, 150, 1.4, 900); play('DoorsCrash'); jolt(1.5); st.slow = 0.55; st.cheer = 1.3; for (const s of [-1, 1]) goon(st, 1500, s * 170, 40, 500); fx(st, 1500, 0, 120, (X, Y) => FX.flash(X, Y, 220, '#ffe9b8', 0.16)); } if (st.d > 1750) { st.state = 'go'; st.personT = G.time; }
  }
  function drive0(st, dt) { const j = st.jet; drive(st, dt); if (st.v < 40 && j <= 0) st.d += 0; }
  function parts(st) { let k = 0; while (k < 3 && st.d >= PART[k + 1].d) k++; st.k = k; if (!st.seen['p' + k] && st.d > PART[k].d + (k ? 200 : 4300)) { st.seen['p' + k] = true; HUD.chapter(PART[k].n, PART[k].s); if (k) Sfx.play('spySting'); } }
  function thunder(st, dt) { if (st.amp < 0.3) return; st.bolt -= dt; if (st.bolt <= 0) { st.bolt = rnd(4.5, 8); st.boltT = 0.5; st.boltX = rnd(140, 820); play('Thunder'); } if (st.boltT > 0) st.boltT -= dt; }
  const boatAt = st => { const [x, y] = scr(st, st.d, st.u, 0), q = Q(), z = st.d - q.V.d; return [x, q.y(st.y, Math.max(-300, z))]; };
  // the eye follows the bend it has just come through, or the wall on the inside of a bend would stand between it and the boat
  const back = z => { const V = Q().V, k = clamp(-z / 300, 0, 1), e = k * k * (3 - 2 * k); return V.yaw * z * (1 - e) + (C(V.d + z) - C(V.d)) * e; };
  function cam(st, dt, cut) { // V: the painter's camera, a little behind the boat
    const V = Q().V, end = st.state === 'end'; if (end) { const stop = st.plane.d - 640 + st.plane.z * 0.45; st.cd = Math.min(st.d, Math.max(st.cd, lerp(st.cd, stop, Math.min(1, dt * 2)))); } else st.cd = st.d; const f = cut ? 1 : Math.min(1, dt * 5), j = st.jet > 0 ? 1 : 0; st.fov = cut ? 0 : (st.fov || 0) + (j - (st.fov || 0)) * Math.min(1, dt * 4); const cy = st.y; st.cy = cut || st.cy === undefined ? cy : st.cy + (cy - st.cy) * Math.min(1, dt * (st.air ? 6 : 9)); st.cu = cut || st.cu === undefined ? st.u : st.cu + (st.u - st.cu) * Math.min(1, dt * 6);
    V.d = st.cd; V.x = C(st.cd) + st.cu * 0.74; V.back = back; const yw = SL(st.cd + 260); V.yaw = cut || V.yaw === undefined ? yw : V.yaw + (yw - V.yaw) * f; V.D = 520 - 84 * st.fov; V.H = 236 + st.cy * 0.72; { const eye = V.d - V.D; if (V.d > SHIP && eye < OUT + 200) V.H = Math.min(V.H, 278 + Math.max(0, eye - OUT + 100) * 0.5); } // (never over the roof of the hold)
    st.tip = cut ? 0 : (st.tip || 0) + ((st.sub && st.sub.y > -500 && st.sub.st !== 'dead' ? 42 : 0) - (st.tip || 0)) * Math.min(1, dt * 1.6); V.hor = 196 + st.tip + st.cy * 0.1 - (st.bend || 0) * 60; st.cr = cut ? 0 : (st.cr || 0) + (-st.steer * 0.022 - V.yaw * 0.05 - (st.cr || 0)) * Math.min(1, dt * 4);
    if (end) { const u = L01(st.sT / 2); V.H = 236 + 40 * u; if (st.inP) { V.hor = 196 + st.plane.y * 0.12; } Lens.to(dt, 1 + (st.inP ? 0.1 : 0), 480, 250, 1); } else Lens.to(dt, 1 + 0.035 * st.fov, 480, 262, 2.5);
  }

  /* ---------- what each of them should do now ---------- */
  function plan(st) {
    if (st.state !== 'go') { st.po = null; return [{ id: 0, u: st.u, dir: 0 }, { id: 1 }]; } if (st.po && st.T - st.poT < 0.05 && st.T >= st.poT) return st.po; st.poT = st.T; const a = { id: 0, u: 0, dir: 0, act: false, why: '' }, b = { id: 1, q: null, why: '' };
    // Pip: the clearest run through what comes in the next two seconds
    const v = Math.max(500, st.v), H = [], lim = Math.max(10, LIM(st.d + v * 0.5) - R.hw - 6); let wall = null, must = null;
    for (const it of st.items) {
      const z = it.d - st.d; if (it.done || z < -30 || z > v * 2.1) { if (it.k !== 'ramp' || it.done || z > v * 2.4 || z < -200) continue; } const sp = SP[it.k], t = Math.max(0, z / v);
      if (it.k === 'ramp') { if (z > -100) { H.push({ t, u: it.u, w: it.hw - 50, g: it.last || it.big || st.items.some(o => !o.done && (o.k === 'low' || o.k === 'logs') && o.d > it.d && o.d < it.d + 1100) ? 900 : 60 }); if (it.big && z < 760) must = 'bridge'; } continue; }
      if (!sp) continue; if (sp.pick) { if ((it.y || 0) < 150) H.push({ t, u: it.u, w: sp.w + 30, g: it.k === 'can' ? (st.cans < 3 ? 80 : 16) : 34 }); continue; } if (it.k === 'box' || it.k === 'spout') { if (!it.cut) H.push({ t, u: it.u + Math.sin((st.T + t) * (it.sp || 2) + it.ph) * it.amp, w: sp.w + R.hw + 40, c: 800 }); continue; } H.push({ t, u: it.u, w: sp.w + R.hw * 0.8 + 22, c: 1000, soft: sp.soft });
    }
    for (const q of st.tors) { const z = q.d - st.d, t = z / (v + q.v); if (z > -20) H.push({ t, u: q.u + q.vu * t, w: 34 + R.hw + 26, c: 1000 }); }
    if (st.sub && st.sub.st === 'mouth') H.push({ t: 0.8, u: st.sub.u, w: 170, c: 30 });
    let best = 0, bs = 1e9; const N = 26, move = 540, uAt = (c, t) => st.u + clamp(c - st.u, -move * Math.max(0, t - 0.05), move * Math.max(0, t - 0.05)); for (let i = 0; i <= N; i++) { const c = -lim + 2 * lim * i / N; let s = Math.abs(c - st.u) * 0.05 + Math.abs(c) * 0.012 + (st.pu !== undefined && Math.abs(c - st.pu) < 30 ? (st.T - st.puT < 0.45 ? -220 : -40) : 0); for (const h of H) { const d = Math.abs(uAt(c, h.t) - h.u); if (h.c) { if (d < h.w) s += h.c / Math.pow(0.18 + h.t, 1.4); } else if (d < h.w) s -= h.g / (0.7 + h.t); } if (s < bs) { bs = s; best = c; } }
    if (st.pu === undefined || Math.abs(best - st.pu) > 60) st.puT = st.T; // (a new way is tried for a moment before it thinks again)
    st.pu = a.u = best; const near = H.filter(h => h.c && h.t < 0.95 && Math.abs(uAt(best, h.t) - h.u) < h.w); if (near.length && near.every(h => h.soft)) wall = near[0]; const e = best - st.u - st.vu * 0.17, w = st.pdir || 0; a.dir = st.pdir = Math.abs(e) > 30 ? Math.sign(e) : w && e * w > 6 ? w : 0; a.why = a.dir && H.some(h => h.c && h.t < 1.2 && Math.abs(st.u - h.u) < h.w) ? 'dodge' : '';
    if (st.jet <= 0.25 && st.cans > 0) { if (wall && wall.t < 0.75) { a.act = true; a.why = 'wall'; } else if (must) { a.act = true; a.why = 'bridge'; } else if (st.cans >= (st.d > 88000 && st.d < BRIDGE ? 9 : 3) && !st.air && !H.some(h => h.c && h.t < 1.8 && Math.abs(best - h.u) < h.w + 30)) { a.act = true; a.why = 'speed'; } }
    const f = st.foes.find(q => q.k === 'ski' && (q.st === 'side' || q.st === 'tell') && q.t >= 0); if (f && !wall && !H.some(h => h.c && h.t < 0.7 && Math.abs(f.u - h.u) < h.w + 40)) { a.ram = Math.sign(f.u - st.u); if (f.st === 'tell' || f.t > 0.5) { a.dir = a.ram; a.why = 'ram'; } } if (st.sub && st.sub.st === 'mouth' && !a.why && Math.abs(st.u) < 200) a.why = 'pull';
    // Bo: the most urgent thing a rocket can hit
    let top = -1e9; for (const q of st.tg || []) { const t = q.z / v, path = Math.abs(q.u - st.u) < q.r + R.hw + 40; let p; if (q.kind === 'lock') p = 1000 - q.z * 0.1; else if (q.kind === 'tor') p = path ? 900 : 330; else if (q.kind === 'eye' || q.kind === 'mouth') p = 740; else if (q.kind === 'foe') p = q.ref.k === 'ski' ? (q.ref.st === 'tell' ? 860 : 560) : 450; else if (q.kind === 'man') p = q.z < 2700 ? 520 : 100; else if (q.kind === 'box') p = q.z < 2500 ? 580 : 60; else if (q.kind === 'heli') p = 440; else p = (path ? 640 : 120) - q.z * 0.12; if (t < 0.12) p -= 500; if (q.x !== undefined) p -= Math.hypot(q.x - st.aim.x, q.Y - st.aim.y) * 0.22; if (q.ref === st.lockOn) p += 50; if (st.shots.some(s => s.q && s.q.ref === q.ref) && (q.ref.hp || 1) <= 1 && q.kind !== 'eye') p -= 600; if (p > top) { top = p; b.q = q; } }
    if (b.q) b.why = b.q.kind; return st.po = [a, b];
  }

  /* ---------- drawing: speedboat-view.js ---------- */
  let made = null; const view = () => made || (made = K.boatView({ C, WID, waterAt, wave, scr, boatAt, SHIP, OUT, GATE, R })); // (made when it is first needed: the pen kit loads after this file)

  /* ---------- HUD ---------- */
  function sight(st) {
    const a = st.aim, q = st.lockQ, t = st.clock, x = Lens.sx(a.x), y = Lens.sy(a.y), r = q ? clamp(q.R * 0.9, 20, 90) : 24, c = q ? '#ffe08a' : '#ffffff'; ctx.save(); ctx.translate(x, y); st.sr = (st.sr || 24) + (r - (st.sr || 24)) * 0.3; const R1 = st.sr; for (const [w, col] of [[7, 'rgba(8,12,24,0.65)'], [3.2, c]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const g = i * Math.PI / 2 + (q ? t * 1.6 : 0); ctx.beginPath(); ctx.arc(0, 0, R1, g + 0.32, g + Math.PI / 2 - 0.32); ctx.stroke(); } if (!q) { ctx.beginPath(); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(u * 14, v * 14); ctx.lineTo(u * 34, v * 34); } ctx.stroke(); } } ctx.fillStyle = PCOL[1]; ctx.strokeStyle = 'rgba(8,12,24,0.8)'; ctx.lineWidth = 2; circle(0, 0, 4.6); ctx.stroke(); ctx.fill(); ctx.restore();
  }
  function hud(st) {
    if (st.flash > 0) { ctx.fillStyle = 'rgba(255,246,220,' + (reduceMotion ? 0.3 : 0.9 * L01(st.flash * 1.2 - 0.2)).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); } Lens.time(st.waiting); HUD.count(0, () => K.intel('bottle', 0, 0, 0.8, 0), st.bottles, BOTTLES); if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W); K.drawControl(st, H - (hudBig() ? 64 : 54)); if (st.waiting) HUD.say(K.BREAK, 0.4); if (st.iris > 0) Lens.iris(st.iris, 480, 330);
    if (st.state === 'sunk') { const k = L01((st.sT - 0.75) / 0.55); if (k > 0) { const [x, y] = boatAt(st); Lens.iris(k, x, y - 40); } return; } if (st.state === 'end') { if (st.plane.t > 3.4) { const z = st.plane.d + st.plane.z - st.cd; Lens.iris(L01((st.plane.t - 3.4) / 0.8), Lens.sx(Q().x(C(st.plane.d), z)), Lens.sy(Q().y(st.plane.y + 150, z))); } return; } if (st.state !== 'go') return;
    const n = Math.max(R.hull, st.hull), x0 = 480 - (n * 21 + 14 + R.cans * 17) / 2; for (let i = 0; i < n; i++) { const x = x0 + i * 21, on = i < st.hull; ctx.fillStyle = 'rgba(16,18,24,0.72)'; rr(x, 14, 19, 12, 4); ctx.fill(); ctx.fillStyle = on ? (i >= R.hull ? '#ffe08a' : st.hull <= 1 && Math.sin(st.clock * 10) > 0 ? '#ffffff' : '#ff6a4a') : 'rgba(255,255,255,0.14)'; rr(x + 2, 16, 15, 8, 3); ctx.fill(); } for (let i = 0; i < R.cans; i++) { const x = x0 + n * 21 + 14 + i * 17, on = i < st.cans; ctx.fillStyle = 'rgba(16,18,24,0.72)'; rr(x, 11, 15, 19, 5); ctx.fill(); ctx.fillStyle = on ? '#5ae0ff' : 'rgba(255,255,255,0.14)'; rr(x + 2, 13, 11, 15, 3.5); ctx.fill(); if (on) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x + 9, 14.5); ctx.lineTo(x + 4.6, 21.4); ctx.lineTo(x + 7.2, 21.4); ctx.lineTo(x + 6, 27); ctx.lineTo(x + 10.6, 19.6); ctx.lineTo(x + 8, 19.6); ctx.closePath(); ctx.fill(); } }
    sight(st); if (G.introT > 0 || st.waiting || !st.pl) return; const [a, b] = st.pl, [bx, by] = boatAt(st), px = Lens.sx(bx - 52), py = Lens.sy(by - 168), say = (id, w, s, x, y) => HUD.prompt(id, w, s, { at: [x, y] });
    if (a.why === 'bridge' || a.why === 'wall') say(0, 'act', 'Nitro!', px, py); else if (a.why === 'ram' && st.stats.rams < 3) say(0, a.dir > 0 ? 'right' : 'left', 'Ram it!', px, py); else if (a.why === 'dodge' && st.d < 14000 || a.why === 'dodge' && st.stats.hits > 2) say(0, a.dir > 0 ? 'right' : 'left', 'Dodge', px, py); else if (a.why === 'pull' && st.sub && st.sub.t < 6) say(0, st.sub.u > st.u ? 'left' : 'right', 'Steer away!', px, py); else if (a.why === 'speed' && st.stats.why.length < 9) say(0, 'act', 'Nitro', px, py);
    // (the submarine's red window is pointed out in its first round, and later on when nothing has hit it for 5 s)
    const sb = st.sub, hp = sb ? sb.ph * 100 + sb.mhp + sb.eye.reduce((n, e) => n - e, 50) : 0; if (hp !== st.subHp) { st.subHp = hp; st.subT = st.clock; }
    const q = b.q; if (q && q.x !== undefined && (st.stats.shots < 8 || q.kind === 'lock' || q.kind === 'mouth' || q.kind === 'eye' && sb && (sb.ph === 0 || st.clock - st.subT > 5)) && !K.quiet(1)) { const on = st.lockOn === q.ref; say(1, on ? 'act' : Math.abs(q.x - st.aim.x) > Math.abs(q.Y - st.aim.y) ? (q.x > st.aim.x ? 'right' : 'left') : q.Y > st.aim.y ? 'down' : 'jump', on ? 'Fire!' : q.kind === 'lock' ? 'The lock!' : q.kind === 'eye' ? 'The red window!' : q.kind === 'mouth' ? 'Into the mouth!' : 'Aim', Lens.sx(q.x), q.Y < 190 ? Lens.sy(q.Y) + Math.min(80, q.R) + 46 : Lens.sy(q.Y) - Math.min(70, q.R) - 16); }
  }

  // puts the boat at checkpoint n, on its way (the card on the world page, tests)
  function at(st, n) { st.cp = n; place(st); st.state = 'go'; st.v = R.v; st.safe = 0; for (let k = 0; k < 4; k++) st.seen['p' + k] = true; st.seen.door = true; st.radio = null; cam(st, 0, true); }

  MODES.spyboat = {
    at, R, S: R, plan, C, LIM, CP, script, lock, waterAt,
    medals: { bronze: 'Get the diamond to the seaplane', goals: [{ key: 'time', gold: R.goldT, silver: R.silverT }, { key: 'hits', gold: 5, silver: 11, text: n => 'At most ' + n + ' knocks to the hull', gap: (v, n) => Math.ceil(v - n) + ' fewer knocks' }, { key: 'bottles', gold: 44, silver: 24, more: true, text: n => 'At least ' + n + ' of the ' + BOTTLES + ' bottles', gap: (v, n) => Math.ceil(n - v) + ' more bottles' }] },
    medalValues() { const st = G.mst; return { hits: st.stats.hits, bottles: st.bottles }; },
    music() { const st = G.mst; return { song: st && st.d > 98000 ? 'spychaseUp' : 'spychase' }; },
    setup(st, L) { room0(st); st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0; for (const row of L.grid) row.fill('.'); room(st, L.def); },
    step(dt) { tick(G.mst, dt); }, backdrop() { const st = G.mst; return st.items ? view().backdrop(st) : false; }, draw() { const st = G.mst; if (!st.items) return; view().draw(st); K.hide(st); }, pictures() { view().pictures(); }, drawTop() { K.unhide(G.mst); }, hud() { const st = G.mst; if (st.items) hud(st); },
    stats() { const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Bottles', value: st.bottles + ' of ' + BOTTLES }, { label: 'Knocks to the hull', value: String(s.hits) }, { label: 'Wrecked', value: String(s.wrecks) }]; out.push('Rockets fired: ' + s.shots + '. Rammed: ' + s.rams + '. Submarines sunk: 1.'); out.push(K.STORY.last); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out; },
  };

  /* ---------- the level ---------- */
  SPY.defs.spyboat = {
    name: 'Speedboat Getaway', world: 37, kind: 'team', mode: 'spyboat', drawn: true, loadScene: 'spynight', outfit: 'spyboat', ownStep: true, ownHUD: true, noFalls: true, noTiles: true, recordName: 'Speedboat Getaway 2',
    theme: { look: { day: 0.96, dayCol: '#f4f0ff', rays: 0, haze: 0, soft: 0.1, shadow: 0.3, rim: 0.3, bevel: 0.16, deep: 0.06, bloom: 0.34, vignette: 0.26, shadowTint: '#141638', lightTint: '#fff0d6', sat: 1.12, contrast: 1.05 } },
    jobs: {
      driver: { title: 'Driver', act: 'nitro', legend: '<kbd>A</kbd><kbd>D</kbd> steer', howTo: ['Dodge what floats. Steer into jet skis to ram them.', 'Nitro goes through crates and over the big gaps. Blue cans refill it.'] },
      gunner: { title: 'Fireworks', act: 'fire', legend: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> aim', howTo: ['Hold to fire. The sight sticks to what it can hit.', 'Shoot locks to open the way.'] },
    },
    job: ['driver', 'gunner'],
    tip: 'Five knocks and the boat goes down.',
    act: { label: 'nitro' }, map: K.stubMap(),
  };

  /* ---------- sounds ---------- */
  const engV = { v: 400, boost: false }, X = Sfx.extra, N = (s, d, type, f, vol, o) => s.noise(d, Object.assign({ type, f, vol }, o || {})), def = (n, fn) => { X['spyboat' + n] = fn; };
  def('Engine', function () { const o = engV, v = o.v || 400, f = 50 + v * 0.09; this.tone(f, 0.24, 'sawtooth', o.boost ? 0.012 : 0.007, f * 1.04); N(this, 0.2, 'lowpass', 400 + v, 0.006); });
  def('Empty', function () { this.tone(300, 0.12, 'square', 0.02, 220); });
  def('Oil', function () { this.tone(220, 0.1, 'sine', 0.04, 140); N(this, 0.1, 'lowpass', 500, 0.05); });
  def('BoostRoar', function () { this.tone(90, 1.2, 'sawtooth', 0.04, 260); N(this, 1.2, 'lowpass', 1200, 0.06, { a: 0.05 }); });
  def('Jet', function () { N(this, 0.9, 'bandpass', 900, 0.1, { q: 0.6 }); this.tone(220, 0.8, 'triangle', 0.03, 720); });
  def('Rocket', function () { N(this, 0.22, 'bandpass', 1500, 0.09, { q: 0.7 }); this.tone(420, 0.26, 'triangle', 0.035, 1250); });
  def('Crackle', function (k) { k = k || 1; this.tone(150, 0.24, 'sine', 0.12 * Math.min(1.3, k), 48); N(this, 0.18, 'lowpass', 1100, 0.12); for (let i = 0; i < 5; i++) N(this, 0.03, 'highpass', 3200 + i * 400, 0.045, { delay: 0.08 + i * 0.05 + Math.random() * 0.03 }); });
  def('CrateGrab', function () { [784, 988, 1175].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.03, null, i * 0.06)); });
  def('CrateSmash', function () { N(this, 0.16, 'bandpass', 900, 0.14, { q: 0.7 }); this.tone(170, 0.12, 'square', 0.03, 80); });
  def('MineBoom', function () { this.tone(60, 0.8, 'sine', 0.12, 35); N(this, 0.8, 'lowpass', 600, 0.1); });
  def('RampLaunch', function () { this.tone(140, 0.5, 'sawtooth', 0.03, 320); N(this, 0.3, 'highpass', 1500, 0.03); });
  def('Whoosh', function () { N(this, 0.6, 'bandpass', 600, 0.1, { q: 0.7 }); this.tone(260, 0.6, 'sine', 0.03, 640); });
  def('LandSplash', function () { N(this, 0.6, 'lowpass', 1400, 0.1, { a: 0.01 }); this.tone(90, 0.3, 'sine', 0.06, 55); });
  def('ChaserSpin', function () { for (let i = 0; i < 4; i++) this.tone(600 - i * 80, 0.12, 'triangle', 0.025, 400 - i * 60, i * 0.1); N(this, 0.4, 'highpass', 2000, 0.02); });
  def('ChaserCrash', function () { N(this, 0.6, 'lowpass', 1000, 0.09); this.tone(80, 0.4, 'square', 0.03, 50); });
  def('ChaserRoar', function () { this.tone(70, 0.8, 'sawtooth', 0.025, 110); });
  def('SkiWhine', function () { this.tone(320, 0.7, 'sawtooth', 0.016, 560); });
  def('ZeroShout', function () { this.tone(200, 0.2, 'sawtooth', 0.02, 160); this.tone(170, 0.25, 'sawtooth', 0.02, 130, 0.2); });
  def('BumpThud', function () { this.tone(70, 0.3, 'sine', 0.1, 45); N(this, 0.15, 'lowpass', 500, 0.07); });
  def('DoorsCrash', function () { N(this, 0.6, 'bandpass', 700, 0.14, { q: 0.8 }); this.tone(100, 0.4, 'square', 0.04, 60); for (let i = 0; i < 5; i++) N(this, 0.06, 'highpass', 1500, 0.05, { delay: 0.05 + i * 0.06 }); });
  def('GadgetClick', function () { this.tone(1600, 0.03, 'square', 0.015); this.tone(1100, 0.03, 'square', 0.01, null, 0.03); });
  def('NetWhump', function () { this.tone(90, 0.3, 'sine', 0.06, 60); N(this, 0.3, 'bandpass', 900, 0.05, { q: 0.8 }); });
  def('ClawClank', function () { this.tone(400, 0.3, 'square', 0.03, 300); this.tone(620, 0.25, 'triangle', 0.03, 500, 0.05); });
  def('Lock', function () { this.tone(900, 0.1, 'square', 0.03, 500); this.tone(1340, 0.3, 'triangle', 0.05, 1200, 0.03); N(this, 0.1, 'highpass', 2400, 0.12); });
  def('ChainDrop', function () { for (let i = 0; i < 8; i++) this.tone(700 - i * 50, 0.05, 'square', 0.018, 420, i * 0.05); N(this, 0.4, 'lowpass', 900, 0.06, { delay: 0.3 }); });
  def('GateGrind', function () { N(this, 0.7, 'bandpass', 300, 0.08, { q: 2, a: 0.05 }); this.tone(70, 0.7, 'sawtooth', 0.03, 60); });
  def('GateShut', function () { this.tone(60, 0.6, 'square', 0.04, 40); N(this, 0.4, 'lowpass', 400, 0.08); });
  def('Heli', function () { for (let i = 0; i < 9; i++) N(this, 0.1, 'lowpass', 240, 0.045, { delay: i * 0.115 }); });
  def('Torpedo', function () { N(this, 0.4, 'lowpass', 800, 0.08); this.tone(520, 0.4, 'sine', 0.03, 180); });
  def('SubRoar', function () { this.tone(74, 1.5, 'sawtooth', 0.07, 42); this.tone(111, 1.3, 'sawtooth', 0.035, 60, 0.05); N(this, 1.6, 'lowpass', 500, 0.13); });
  def('Teeth', function () { N(this, 0.09, 'highpass', 1200, 0.16); this.tone(180, 0.16, 'square', 0.05, 90); this.tone(1200, 0.1, 'triangle', 0.03, 700, 0.02); });
  def('Thunder', function () { N(this, 0.25, 'highpass', 900, 0.07); N(this, 2.2, 'lowpass', 260, 0.14, { delay: 0.12, a: 0.05 }); });
  def('Drone', function () { this.tone(110, 3.4, 'sawtooth', 0.02, 150); this.tone(220, 3.4, 'triangle', 0.012, 290); N(this, 3, 'lowpass', 500, 0.04, { a: 0.4 }); });
  def('CaughtSplash', function () { N(this, 0.8, 'lowpass', 1200, 0.1); [440, 349, 262].forEach((f, i) => this.tone(f, 0.18, 'square', 0.025, null, 0.3 + i * 0.12)); });
  def('FinalSting', function () { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.045, null, i * 0.12)); });
})();
