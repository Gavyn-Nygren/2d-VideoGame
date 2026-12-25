/* Pip & Bo - Level 39-2 Sleeping Golem (team, World 39 Crystal Caverns). */
'use strict';

/* ===== 39-2 Sleeping Golem (mode 'cavegolem', team, the giant is the level, Gavyn's pick; made new Dec 2026) =====
   At the bottom of the mine sleeps the guardian of the caverns, a giant of standing stones, with four dark thorns stuck in
   it. Pip and Bo climb it, once, from its toes to its crown, and pull them out. No jobs, no swaps: both run, jump, hold on
   and pull. One adventure in one go:
     climb   it sleeps like a mountain. A mushroom throws them on its knee; they run along its arm to its folded hands, ride
             its belly up as it breathes in, and let its snore lift them past its nose to the shoulder: the first thorn
     wake    it opens its eyes, roars and stands up with them on its shoulder
     ride    it stamps off through the hall. Along its shoulders and out on its stretched arm to the thorn in its hand, while it
             stamps, swats at them, blows at them and the roof comes down in lumps
     carry   that one helped. It lifts them to its face, has a good look at them, and opens its chest: the third is in its heart
     heart   inside. The stones jump each time the heart beats: jump WITH the beat and it throws them up to the next rib. The
             thorn comes out, and the light shoots them up through its neck, out of the top of its head
     crown   the last thorn, on a head that lurches. Five heaves
     calm    the thorn breaks into light, its eyes turn teal, the hall lights up, its hand keeps a falling rock off them
   THE BODY: pose(st) works out where every stone is (st.T: name -> { x, y, a }) from a few numbers: rise (0 sitting .. 1 standing),
   br (breath -1..1), awake, the step, the tilt, and where its wrists want to be (st.want -> st.wr; elbows by ik()). SURF are the
   edges to run on, each fixed to a stone, so whoever stands there is carried along. They are one-way: up through, down on.
   World coordinates: x = 0 its middle, y = 0 the floor, up is negative. The Lens is the camera.
   BOTH: left, right, jump; hold down = lie flat and HOLD ON (a stamp, a swat and a blow pass over); the action at a thorn = heave.
   A HEAVE counts when both press within S.heaveWin: the thorn comes out one notch (3, 4, 4 and 5 notches). An awake giant feels
   each one: the thorn burns red until it has stamped, swatted or beaten once more. A thorn that has been pulled at for long
   enough (q.pt, q.lone) also gives a notch to one alone, so a friend who doesn't join in can't stop the level.
   PATIENCE for whoever is slow or lost: the time allowed for a jump on the beat grows (win(st)), after four beats missed on one
   rib the next beat throws the hero up by itself, a mushroom does the same on the fourth bounce, and crabs give up after 3 pinches.
   After 40 s in one place it keeps still for longer and longer between two troubles (st.gap, up to 4.5 s).
   TROUBLE (ride and crown), one at a time, always announced (S.tell): a stamp (whoever is not holding on or in the air is
   thrown), a swat of the right hand along the shoulders or over the head, a blow along the arm, lumps of roof (a light where
   they land: step aside), and crystal crabs that pinch (land on one: gems). Falling off is a TUMBLE: a glowing spore floats the
   hero back up to the friend. GOLD HELP after 3 tumbles or 9 knocks, both playing: everything is announced earlier.
   MODES.cavegolem.plan(st, id) says what to press now (the prompts and the brain read it). The picture is in golem-art.js
   (CAVE.golemArt). Sounds are Sfx.extra.cavegolem*. */
(() => {
  const K = CAVE, TAU = Math.PI * 2, lerp = K.lerp;
  const S = {
    run: 262, grav: 1550, jumpV: 690, maxFall: 980, sit: -150, stand: -980, L: 400,
    breath: 3.8, wind: -400, boing: 1130, shroom: 830,
    tell: 0.9, goldTell: 0.45, stomp: 2.5, swat: 2.7, blow: 3.0, rocks: 2.4, rockT: 1.0,
    beat: 1.9, beatWin: 0.36, beatV: 990, heaveWin: 0.5, near: 125, spore: 1.7, idleWait: 14, goldT: 170, silverT: 270,
  };
  const NAMES = ['The Sleeping Mountain', 'It Is Awake', 'The Long Arm', 'Its Heart', 'The Crown'];
  const RX = 9000; // the heart room stands this far to the right of everything
  const RIBS = [0, 1, 2, 3, 4, 5].map(i => [[300, -222], [402, -452], [322, -684]][i >> 1]), ROOM = 552; // its ribs: how far from the middle, how high; how far off its walls are

  /* ---------- the body ---------- */
  const flat = (x, y) => { let a = Math.atan2(y, x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; return a; };
  // shoulder, wrist -> elbow, bent outwards or down (s = -1 its left as we see it, 1 its right)
  function ik(sx, sy, wx, wy, s) { const dx = wx - sx, dy = wy - sy, d = Math.max(60, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, S.L * S.L - d * d / 4)), nx = -dy / d, ny = dx / d, k = nx * s * 0.6 + ny * 0.8 > 0 ? 1 : -1; return [sx + dx / 2 + nx * h * k, sy + dy / 2 + ny * h * k]; }
  function pose(st) {
    const r = st.rise, w = st.walk, u = st.stepU, n = st.stepN & 1 ? 1 : -1, bk = lerp(1, 0.4, st.awake), b = st.br * bk, H = lerp(S.sit, S.stand, K.smooth(r)) - w * 34 * Math.sin(Math.PI * u) + st.dip, roll = st.tilt + w * n * 0.018 * Math.sin(Math.PI * u), co = Math.cos(roll), si = Math.sin(roll);
    const T = st.T || (st.T = {}), tor = (x, y, a = 0) => ({ x: x * co - y * si, y: H + x * si + y * co, a: roll + a });
    T.ground = { x: 0, y: 0, a: 0 }; T.pel = tor(0, 0); T.belly = tor(0, -355 - 36 * b); T.chest = tor(0, -500 - 13 * b); T.collar = tor(0, -745 - 8 * b);
    T.head = tor(st.hx, -960 - 9 * b + (1 - st.awake) * 46, st.ha); T.lap = tor(0, -170 - 6 * b); { const q = st.pound || 0; T.room = { x: RX, y: 0, a: 0 }; T.hrt = { x: RX, y: -560 - q * 9, a: 0 }; for (let i = 0; i < 6; i++) T['rb' + i] = { x: RX + (i & 1 ? 1 : -1) * RIBS[i][0], y: RIBS[i][1] - q * 12, a: (i & 1 ? 1 : -1) * 0.05 }; }
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, sh = tor(s * 350, -760 - 8 * b); T['sh' + i] = sh;
      let wx = st.wr[i].x, wy = st.wr[i].y; const a0 = tor(s * 338, -712), d = Math.hypot(wx - a0.x, wy - a0.y), m = S.L * 1.97; if (d > m) { wx = a0.x + (wx - a0.x) * m / d; wy = a0.y + (wy - a0.y) * m / d; }
      const [ex, ey] = ik(a0.x, a0.y, wx, wy, s); T['el' + i] = { x: ex, y: ey, a: 0 }; T['wr' + i] = { x: wx, y: wy, a: 0 };
      T['up' + i] = { x: (a0.x + ex) / 2, y: (a0.y + ey) / 2, a: flat(ex - a0.x, ey - a0.y) }; T['fo' + i] = { x: (ex + wx) / 2, y: (ey + wy) / 2, a: flat(wx - ex, wy - ey), dir: Math.atan2(wy - ey, wx - ex) };
      const f = T['fo' + i].dir + (i ? Math.PI - T['fo' + i].dir - 0.12 : 0.12 - T['fo' + i].dir) * (1 - Math.min(1, r * 3)); T['ha' + i] = { x: wx + Math.cos(f) * 112, y: wy + Math.sin(f) * 112 + 66 * (1 - Math.min(1, r * 3)), a: Math.abs(T['fo' + i].a) < 0.7 ? T['fo' + i].a * 0.5 : 0, dir: f };
      // legs: folded, or standing and stamping
      const lift = w * (n === s ? Math.sin(Math.PI * u) : 0), hip = tor(s * 150, 10); T['hip' + i] = hip; T['kn' + i] = { x: lerp(s * 560, s * 215, r), y: lerp(-330, -520 - lift * 90, K.smooth(r)), a: 0 }; T['ft' + i] = { x: lerp(s * 262, s * 215, r), y: -62 - lift * 120, a: 0 };
    }
    return T;
  }
  const P2 = (T, x, y) => { const c = Math.cos(T.a), s = Math.sin(T.a); return [T.x + x * c - y * s, T.y + x * s + y * c]; };
  const L2 = (T, x, y) => { const c = Math.cos(T.a), s = Math.sin(T.a), dx = x - T.x, dy = y - T.y; return [dx * c + dy * s, -dx * s + dy * c]; };

  /* ---------- the edges to run on ---------- */
  const seated = st => st.rise < 0.02, mir = p => p.map(([x, y]) => [-x, y]).reverse(), SH = [[-150, -26], [-80, -80], [30, -98], [120, -66], [168, -14]];
  const neck = st => st.phase !== 'crown' && st.phase !== 'calm';
  const SURF = {
    ground: { p: 'ground', pts: [[-1750, 0], [1750, 0]], on: st => st.rise < 0.3 },
    kn0: { p: 'kn0', pts: [[-118, -66], [-60, -92], [64, -92], [118, -66]], on: seated }, kn1: { p: 'kn1', pts: [[-118, -66], [-64, -92], [60, -92], [118, -66]], on: seated },
    lap: { p: 'lap', pts: [[-196, -62], [-120, -84], [120, -84], [196, -62]], on: seated },
    fo0: { p: 'fo0', pts: [[-205, -74], [150, -74]], on: st => Math.abs(st.T.fo0.a) < 0.95 && st.phase !== 'wake' }, fo1: { p: 'fo1', pts: [[-150, -74], [205, -74]], on: st => seated(st) },
    belly: { p: 'belly', pts: [[-175, 4], [-110, -14], [110, -14], [175, 4]], on: seated }, chest: { p: 'chest', pts: [[-235, 0], [235, 0]], on: seated },
    collar: { p: 'collar', pts: [[-216, -36], [-120, 8], [120, 8], [216, -36]], on: neck }, sh0: { p: 'sh0', pts: mir(SH), on: neck }, sh1: { p: 'sh1', pts: SH, on: neck },
    up0: { p: 'up0', pts: [[-150, -78], [205, -78]], on: st => st.phase === 'ride' && Math.abs(st.T.up0.a) < 0.8 },
    ha0: { p: 'ha0', pts: [[-236, -92], [-150, -120], [60, -124], [112, -98]], on: st => st.phase === 'ride' },
    head: { p: 'head', pts: [[-212, -134], [-152, -206], [-54, -242], [54, -242], [152, -206], [212, -134]], on: st => st.phase === 'crown' || st.phase === 'calm' },
  };
  const inside = st => st.phase === 'heart' || st.phase === 'blast'; SURF.room = { p: 'room', pts: [[-ROOM + 10, 0], [ROOM - 10, 0]], on: inside }; SURF.htop = { p: 'hrt', pts: [[-128, -168], [-70, -196], [70, -196], [128, -168]], on: inside };
  for (let i = 0; i < 6; i++) { const out = ROOM - 12 - RIBS[i][0]; SURF['rb' + i] = { p: 'rb' + i, pts: i & 1 ? [[-122, 0], [out, 0]] : [[-out, 0], [122, 0]], on: inside }; } // (from its tip to the wall)
  for (const n in SURF) SURF[n].n = n;
  // where a run goes on past an end of an edge: [edge, end] (0 = its left end)
  function link(st, n, end) {
    const L = { collar: ['sh0', 'sh1'], sh0: [st.phase === 'ride' ? 'up0' : null, 'collar'], sh1: ['collar', null], up0: [null, 'sh0'], fo0: [st.phase === 'ride' ? 'ha0' : null, seated(st) ? 'lap' : null], ha0: [null, 'fo0'], lap: ['fo0', 'fo1'], fo1: ['lap', null] }[n];
    const q = L && L[end]; return q && SURF[q].on(st) ? SURF[q] : null;
  }
  const yAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return pts[pts.length - 1][1]; };
  const spot = (st, n, lx, up = 0) => { const s = SURF[n]; return P2(st.T[s.p], lx, yAt(s.pts, lx) - up); };

  /* ---------- gems, thorns, crabs ---------- */
  // [edge, along it, how high, part: 0 asleep, 1 awake, 2 the head]
  const GEMS = [['ground', -1180, 40], ['ground', -1110, 40], ['ground', -1040, 40], ['ground', -830, 210], ['ground', -812, 300], ['ground', -770, 390], ['kn0', -70, 40], ['kn0', 0, 40], ['fo0', -120, 40], ['fo0', -40, 40], ['fo0', 40, 40], ['lap', -90, 120], ['lap', 90, 120], ['belly', -80, 110], ['belly', 80, 110],
    ['chest', 0, 90], ['chest', -24, 140], ['chest', 24, 190], ['collar', 0, 40], ['collar', -150, 40], ['collar', 150, 40], ['sh0', -40, 50], ['sh1', -60, 40], ['sh1', 120, 50],
    ['collar', 90, 40, 1], ['collar', -90, 40, 1], ['sh0', 60, 40, 1], ['sh0', -10, 40, 1], ['sh0', -90, 40, 1], ['up0', 120, 40, 1], ['up0', 40, 40, 1], ['up0', -40, 40, 1], ['up0', -190, 120, 1], ['fo0', 178, 120, 1], ['fo0', 80, 40, 1], ['fo0', 0, 40, 1], ['fo0', -80, 40, 1], ['ha0', -170, 44, 1], ['ha0', 60, 44, 1],
    ['room', -180, 40, 2], ['room', 180, 40, 2], ['room', 0, 120, 2], ['rb0', 0, 40, 2], ['rb1', 0, 40, 2], ['rb0', -40, 150, 2], ['rb1', 40, 150, 2], ['rb2', 0, 40, 2], ['rb3', 0, 40, 2], ['rb2', 20, 160, 2], ['rb3', -20, 160, 2], ['rb4', 40, 40, 2], ['rb5', -40, 40, 2],
    ['head', -140, 44, 3], ['head', 140, 44, 3], ['head', -80, 120, 3], ['head', 80, 120, 3]];
  const THORNS = [{ on: 'sh1', lx: 26, n: 3 }, { on: 'ha0', lx: -66, n: 4 }, { on: 'htop', lx: 0, n: 4 }, { on: 'head', lx: 0, n: 5 }];

  function start(st) {
    Object.assign(st, { clock: 0, t: 0, phase: 'climb', rise: 0, walk: 0, stepU: 0, stepN: 0, br: -1, brT: 0, awake: 0, calm: 1, tilt: 0, dip: 0, hx: 0, ha: 0.05, open: 0.1, blink: 0, look: [0, 0.4], wx: 0, wv: 0, want: [{ x: -170, y: -330 }, { x: 170, y: -330 }], ev: null, evN: 0, rocks: [], fly: [], words: 0, light: 0, k: 0, gold: false, nGem: 0, shield: 0, chest: 0, beatT: 0, beatN: 0, pound: 0, flash: 0, rain: 0, cleared: false });
    st.wr = st.want.map(q => Object.assign({}, q)); st.fk = [-1, -1]; st.hk = [-1, -1]; st.gems = GEMS.map((g, i) => ({ on: g[0], lx: g[1], up: g[2], part: g[3] || 0, col: i % 7, got: false })); st.th = THORNS.map(q => Object.assign({ got: 0, out: false, sh: 0, cd: 0, beat: 0 }, q));
    st.crabs = [['fo0', -30, 0], ['chest', 150, 0], ['kn1', 0, 0], ['sh0', 20, 1], ['fo0', 40, 1], ['rb2', 0, 2], ['rb5', 0, 2]].map(([on, lx, part]) => ({ on, x0: lx, lx, part, d: 1, t: 0, dead: false }));
    pose(st); st.h = [0, 1].map(id => ({ id, x: -1420 - id * 70, y: 0, vx: 0, vy: 0, s: 'ground', lx: -1420 - id * 70, face: 1, hold: 0, stun: 0, pull: 0, st: 'run', t: 0, sq: 0, mood: '', moodT: 0, last: 'ground', lastX: -1300, inv: 0, boing: false, cy: 0 }));
    K.fx(st); K.actLabels(['heave', 'heave'], 'heave'); cam(st, 9, true); mirror(st); HUD.chapter(NAMES[0], 'Shh! Four thorns to pull');
  }
  const fx = (x, y, fn) => Lens.fx(x, y, fn), say = (st, x, y, s, col = '#ffffff', size = 26) => fx(x, y, (X, Y) => FX.word(s, X, Y, col, size)), clear = () => { for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } };
  const free = st => !['calm'].includes(st.phase) || st.t < 0.4, mood = (h, m, t = 1) => { h.mood = m; h.moodT = t; };
  const thorn = st => (st.phase === 'climb' ? st.th[0] : st.phase === 'ride' ? st.th[1] : st.phase === 'heart' ? st.th[2] : st.phase === 'crown' ? st.th[3] : null), atThorn = (h, q) => q && h.st === 'run' && h.s === q.on && Math.abs(h.lx - q.lx) < S.near;

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    K.track(st); st.waiting = ['climb', 'ride', 'heart', 'crown'].includes(st.phase) && K.idle(st, dt, S.idleWait); if (st.waiting) { clear(); cam(st, dt); mirror(st); K.tickFx(st, dt); return; }
    st.clock += dt; if (G.introT <= 0) st.t += dt; giant(st, dt); pose(st); if (st.rain > 0 && (st.rain -= dt) <= 0) rain(st, 12, 1100);
    for (const h of st.h) hero(st, h, dt); heave(st, dt); gems(st); crabs(st, dt); rocks(st, dt);
    for (const f of st.fly) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 1500 * dt; f.a += f.w * dt; } st.fly = st.fly.filter(f => f.t < 2.6);
    clear(); cam(st, dt); mirror(st); K.tickFx(st, dt); K.tickOfx(st, dt);
  }

  /* ---------- the giant ---------- */
  function go(st, ph) { st.phase = ph; st.t = 0; st.ev = null; st.evN = 0; st.gap = 0; }
  const roar = (st, k = 1) => { Sfx.play('cavegolemRoar'); Lens.kick(0, 10 * k); Lens.punch(0.05 * k); G.shake = Math.max(G.shake || 0, 0.45 * k); };
  function giant(st, dt) {
    const T = st.clock, ph = st.phase; let want = st.want, rate = 3.2, tilt = 0, hx = 0, ha = 0, open = 0.06, look = [0, 0.3], calm = st.calm, wk = 0;
    // breath: in quicker than out
    const old = st.brT; st.brT = (st.brT + dt / (st.awake > 0.5 ? S.breath * 0.7 : S.breath)) % 1; const u = st.brT; st.inhale = u < 0.46; if (!(ph === 'carry' && st.t > 6.5) && ph !== 'blast') st.flash = Math.max(0, st.flash - dt * 1.8); st.br = st.inhale ? -Math.cos(u / 0.46 * Math.PI) : Math.cos((u - 0.46) / 0.54 * Math.PI);
    if (ph === 'climb') { ha = 0.05 + Math.sin(T * 0.5) * 0.012; open = 0.12 + 0.3 * (st.inhale ? Math.sin(u / 0.46 * Math.PI) : 0); if (u < old) Sfx.play('cavegolemSnore'); want[0] = { x: -170, y: -330 }; want[1] = { x: 170, y: -330 }; }
    else if (ph === 'wake') {
      const t = st.t; look = [0.8, 0.9]; if (t > 1.1 && !st.w1) { st.w1 = true; Sfx.play('caveGolemGroan'); Lens.kick(0, 5); HUD.say('Uh oh...', 1.6); } st.awake = clamp((t - 1.1) / 0.9, 0, 1); calm = t > 1.1 ? 0 : 1; if (t > 2.1) { open = t < 3.5 ? 1 : 0.2; look = t < 3.5 ? [0, -0.6] : [0.7, 0.6]; ha = t < 3.5 ? -0.05 : 0.02; }
      if (t > 2.1 && !st.w2) { st.w2 = true; roar(st, 1.2); HUD.chapter(NAMES[1], 'Hold on!'); rain(st, 14, 1500); } st.rise = clamp((t - 2.6) / 3.6, 0, 1); G.shake = Math.max(G.shake || 0, t > 2.6 && t < 6.2 ? 0.12 : 0);
      want[0] = { x: -620, y: lerp(-150, st.T.sh0.y + 560, clamp((t - 2.6) / 2, 0, 1)) }; want[1] = { x: 620, y: lerp(-150, st.T.sh1.y + 560, clamp((t - 2.6) / 2, 0, 1)) }; if (t > 6 && !st.w3) { st.w3 = true; Sfx.play('cavegolemStomp'); Lens.kick(0, 16); st.dip = 34; rain(st, 10, 1300); }
      if (t > 6.7) { go(st, 'ride'); st.k = 1; HUD.chapter(NAMES[2], 'To the thorn in its hand'); }
    }
    else if (ph === 'ride' || ph === 'crown') {
      const q = trouble(st, dt), c = ph === 'crown', far = st.h.filter(h => h.x < -520).length, mx = (st.h[0].x + st.h[1].x) / 2; wk = q.kind === 'stomp' ? 1 : 0; const Sy = st.T.sh0.y;
      want[0] = c ? { x: -600, y: Sy + 380 + Math.sin(T * 2) * 60 } : { x: -1120, y: Sy + 40 + Math.sin(T * 0.8) * 60 }; want[1] = { x: 640, y: Sy + 480 + Math.sin(T * 1.7) * 60 }; look = [clamp(mx / 500, -1, 1), c ? -0.8 : 0.5]; ha = c ? 0 : clamp(mx / 6000, -0.08, 0.08); if (c) tilt = Math.sin(T * 1.15) * 0.05;
      if (q.kind === 'swat') { const a = q.tell, y = c ? st.T.head.y - 392 : st.T.sh1.y - 236, k = clamp((q.t - a) / 0.62, 0, 1); rate = q.t < a ? 6 : 16; want[1] = q.t < a ? { x: 560, y: y - 150 } : q.t < a + 0.9 ? { x: lerp(560, -470, k), y: y + Math.sin(k * Math.PI) * (c ? -14 : 80) } : want[1]; look = [0.6, 0.2]; }
      if (q.kind === 'blow') { const a = q.tell; hx = -46; ha = -0.1; look = [-1, 0.5]; open = q.t < a ? 0.7 * q.t / a : q.t < a + 1.15 ? 0.34 : 0.1; if (q.t > a && q.t < a + 1.15 && Math.random() < dt * 30) K.art.fx.dust(st, st.T.head.x - 120, st.T.head.y + 130, { n: 1, r: 26, col: '#e6e8d8', v: 260, w: 40 }); }
      if (q.kind === 'rocks' && q.t < 0.5) open = 0.8;
    }
    else if (inside(st)) heartRoom(st, dt);
    else if (ph === 'carry') carry(st, dt, v => { look = v.look; ha = v.ha; open = v.open; rate = v.rate; tilt = v.tilt || 0; });
    else { // calm
      const t = st.t; calm = clamp(t / 1.6, 0, 1); look = [0, t < 3 ? -0.9 : -0.6]; open = t < 1.4 ? 0.5 * (1 - t / 1.4) : t > 4.4 ? 0.22 : 0.05; ha = Math.sin(T * 0.9) * 0.02; const y = st.T.head.y; want[0] = { x: -560, y: y + 620 }; want[1] = t > 1.7 && t < 3.9 ? { x: 350, y: y - 420 } : { x: 600, y: y + 640 }; rate = 7; st.shield = approach(st.shield, t > 1.7 && t < 3.8 ? 1 : 0, dt * 3);
      if (t > 1.5 && !st.c1) { st.c1 = true; st.slab = { x: 40, y: y - 1000, vy: 60, a: 0.3, done: false }; Sfx.play('cavegolemRoofTinkle'); HUD.say('Look out!', 1.2); }
      if (st.slab && !st.slab.done) { st.slab.vy += 900 * dt; st.slab.y += st.slab.vy * dt; if (st.slab.y > y - 520) { st.slab.done = true; Sfx.play('cavegolemStomp'); Lens.kick(0, 14); Lens.punch(0.06); st.dip = 20; for (let i = 0; i < 16; i++) lump(st, 40 + (i - 8) * 26, y - 530, 1); K.art.fx.boom(st, 40, y - 520, 1.7, ['#9aa08c', '#7d8574', '#5e6a62'], '#cfd0bc'); } }
      if (t > 3.2 && !st.c2) { st.c2 = true; Sfx.play('caveGolemSigh'); HUD.chapter('A Giant Friend', ''); } if (t > 4.6 && !st.c3) { st.c3 = true; Sfx.play('caveCheer'); for (const h of st.h) mood(h, 'happy', 9); } if (t > 7 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; levelClear(); }
      st.light = clamp((t - 0.2) / 1.8, 0, 1);
    }
    for (const i of [0, 1]) { const q = st.wr[i], k = Math.min(1, dt * rate); q.x += (want[i].x - q.x) * k; q.y += (want[i].y - q.y) * k; }
    // which side of a forearm and a hand is up: they turn over when the arm swings across
    for (const i of [0, 1]) { const c = Math.cos(st.T['fo' + i].dir), g = Math.cos(st.T['ha' + i].dir); if (Math.abs(c) > 0.25) st.fk[i] = approach(st.fk[i], (i ? 1 : -1) * Math.sign(c), dt * 7); if (Math.abs(g) > 0.25) st.hk[i] = approach(st.hk[i], -Math.sign(g), dt * 7); }
    if (ph === 'climb') st.awake = 0; st.calm = approach(st.calm, ph === 'climb' ? 1 : ph === 'ride' || ph === 'wake' ? 0 : ph === 'calm' ? calm : ph === 'carry' ? st.cCalm : ph === 'heart' ? 0.35 : ph === 'blast' ? 1 : 0.12, dt * 1.6);
    st.tilt = lerp(st.tilt, tilt, Math.min(1, dt * 3)); st.hx = lerp(st.hx, hx, Math.min(1, dt * 5)); st.ha = lerp(st.ha, ha, Math.min(1, dt * 4)); st.open = lerp(st.open, open, Math.min(1, dt * 9)); st.look = [lerp(st.look[0], look[0], Math.min(1, dt * 5)), lerp(st.look[1], look[1], Math.min(1, dt * 5))]; st.dip *= Math.exp(-dt * 6);
    st.walk = approach(st.walk, wk, dt * 4); st.wv = lerp(st.wv, wk * 150, Math.min(1, dt * 3)); st.wx += st.wv * dt; st.blink = st.awake > 0.9 ? (T % 3.7 < 0.13 ? 1 : 0) : 1 - st.awake;
  }
  // it holds them up to its face, has a look, and opens its chest
  function carry(st, dt, set) {
    const t = st.t, y = st.T.head.y, cy = st.T.chest.y; st.cCalm = t < 0.9 ? 0.1 : 0.55; const v = { look: [-0.9, 0.7], ha: 0, open: 0.06, rate: 3.4 }; st.chest = clamp((t - 4.4) / 0.9, 0, 1);
    if (t < 1) st.want[0] = { x: -980, y: y + 330 }; else if (t < 3.9) { st.want[0] = { x: -560, y: y + 170 }; v.look = [-0.7, 0.55]; v.ha = -0.05 - 0.05 * Math.sin(t * 1.4); } else { st.want[0] = { x: -480, y: cy + 90 }; v.look = [-0.3, 1]; v.ha = -0.03; }
    if (t > 0.2 && !st.v0) { st.v0 = true; HUD.say('It has us!', 1.6); Sfx.play('caveGolemGroan'); for (const h of st.h) mood(h, 'scared', 1.9); } if (t > 2 && !st.v1) { st.v1 = true; HUD.say('It is looking at us...', 1.8); for (const h of st.h) mood(h, 'wow', 2); Sfx.play('caveCrystalRing'); }
    if (t > 4.3 && !st.v2) { st.v2 = true; Sfx.play('cavegolemWallCrack'); Lens.kick(0, 5); HUD.say('It wants to show us something', 2); for (let i = 0; i < 9; i++) lump(st, (Math.random() - 0.5) * 330, cy + (Math.random() - 0.6) * 220); }
    if (t > 6) for (const h of st.h) if (h.st === 'held') { h.st = 'leap'; h.t = -h.id * 0.12; h.fx = h.x; h.fy = h.y; Sfx.play('cavegolemJump'); } if (t > 6.55) st.flash = Math.min(1, st.flash + dt * 4);
    if (t > 6.95) { go(st, 'heart'); st.chest = 0; st.beatT = S.beat * 0.4; for (const h of st.h) Object.assign(h, { st: 'run', s: null, x: RX + (h.id ? 70 : -70), y: -330, vx: 0, vy: 0, last: 'room', lastX: h.id ? 70 : -70, inv: 1, mood: 'wow', moodT: 1.6 }); st.cut = true; HUD.chapter(NAMES[3], 'Jump with the beat'); } set(v);
  }
  // inside: every beat lifts the ribs. A jump close to it goes twice as high
  function heartRoom(st, dt) {
    const per = S.beat * (st.gold ? 1.15 : 1), q = st.th[2]; st.pound = Math.max(0, st.pound - dt * 3.4); st.beatT += dt;
    if (st.beatT >= per) { st.beatT -= per; st.beatN++; st.pound = 1; Sfx.play('cavegolemBeat'); Lens.kick(0, -4); for (const h of st.h) if (h.st === 'run' && st.phase === 'heart') { if (h.s && h.s !== 'htop' && !h.hold) { h.low = h.lowS === h.s ? (h.low || 0) + 1 : 0; h.lowS = h.s; const up = h.low >= 4 && upRib(st, h); if (up && Math.abs(st.T[up].x - h.x) < 230) { h.low = 0; beatJump(st, h); say(st, h.x, h.y - 80, 'Up you go!', '#c9fff4', 24); } else h.hop = true; } else if (!h.s && h.jt !== undefined && st.clock - h.jt < win(st) && h.vy < 0) beatJump(st, h); } }
    if (st.phase === 'heart') { if (q.hot > 0) { const e = st.ev || (st.ev = { kind: 'beat', t: 0, tell: 0.75 + (st.gold ? S.goldTell : 0), hit: false }); e.t += dt; if (e.t >= e.tell && !e.hit) { e.hit = true; q.hot = 0; st.pound = 1; st.stats.stomps++; Sfx.play('cavegolemPound'); Lens.kick(0, -14); Lens.punch(0.05); const [x, y] = spot(st, 'htop', 0); K.art.fx.ring(st, x, y + 130, { r: 330, col: '#f0a080' }); for (const h of st.h) if (h.st === 'run' && (h.s === 'htop' || (h.s && /^rb[45]$/.test(h.s)))) { if (h.hold) mood(h, 'focus', 0.5); else knock(st, h, (h.x < x ? -1 : 1) * 330, -430, 'Ba-dum!'); } } if (e.t > e.tell + 0.4) st.ev = null; } else if (st.ev && (st.ev.t += dt) > st.ev.tell + 0.4) st.ev = null; }
    else { // the light takes them up and out
      const t = st.t; for (const h of st.h) { h.s = null; h.st = 'blast'; const k = clamp((t - 0.7) / 0.9, 0, 1); h.x = lerp(h.x, RX + (h.id ? 40 : -40), Math.min(1, dt * 4)); h.y = (h.by === undefined ? (h.by = h.y) : h.by) - 40 * Math.min(1, t) - k * k * 1500; h.mood = 'wow'; } if (t > 0.7 && !st.b1) { st.b1 = true; Sfx.play('cavegolemWhoosh'); Lens.punch(0.08); } if (t > 1.25) st.flash = Math.min(1, st.flash + dt * 6);
      if (t > 1.75) { go(st, 'crown'); st.k = 3; st.cut = true; for (const h of st.h) Object.assign(h, { st: 'run', s: null, x: st.T.head.x + (h.id ? 70 : -70), y: st.T.head.y - 250, vx: h.id ? 60 : -60, vy: -760, boing: true, last: 'head', lastX: h.id ? 70 : -70, inv: 1.4, mood: 'happy', moodT: 1.2 }); roar(st, 0.9); K.art.fx.boom(st, st.T.head.x, st.T.head.y - 250, 1.2, [K.art.GEM.teal, K.art.GEM.ice, '#9aa08c'], '#dfe3cc'); HUD.chapter(NAMES[4], 'One more thorn!', { y: 448 }); st.rain = 0.2; }
    }
  }
  const win = st => S.beatWin + clamp((st.t - 20) * 0.04, 0, 0.7); // (how close to the beat a jump has to be: the longer they are in here, the less it matters)
  // the next rib up on this side. (Whoever has stood under it for four beats without catching one is thrown up by the fifth)
  const upRib = (st, h) => { const k = h.s === 'room' ? 0 : h.s && h.s[0] === 'r' ? (+h.s[2] >> 1) + 1 : 9; return k < 3 ? 'rb' + (k * 2 + (h.x > RX ? 1 : 0)) : k < 4 ? 'hrt' : null; };
  function beatJump(st, h) { h.s = null; h.vy = -S.beatV; h.boing = true; h.jt = undefined; h.big = st.clock; st.stats.beats++; Sfx.play('caveBoing'); mood(h, 'happy', 0.6); K.art.fx.ring(st, h.x, h.y, { r: 84, col: '#f6d9a8' }); K.art.fx.dust(st, h.x, h.y, { n: 3, r: 18, col: '#e6dcc0' }); }
  // loose stone, only to look at. (rain: from over the edge of the picture, one after the other, never a row that hangs there)
  const lump = (st, x, y, up = 0) => st.fly.push({ x, y, vx: (Math.random() - 0.5) * (up ? 900 : 160), vy: up ? -Math.random() * 420 : Math.random() * 60, a: Math.random() * 6, w: (Math.random() - 0.5) * 8, t: 0, s: 14 + Math.random() * 30, k: Math.floor(Math.random() * 4) });

  const rain = (st, n, w) => { const v = Lens.view(), x = clamp(v.x + v.w / 2, -400, 400); for (let i = 0; i < n; i++) lump(st, x + ((i + Math.random()) / n - 0.5) * Math.min(w, v.w), v.y - 40 - Math.random() * 520); };

  /* ---------- the trouble it makes ---------- */
  const CALM = { kind: 'calm', t: 0, tell: 9 }; // (no trouble just now)
  function trouble(st, dt) {
    const c = st.phase === 'crown', Q = thorn(st); if (!st.ev && st.gap > 0 && !(Q && Q.hot)) { st.gap -= dt; return CALM; } if (!st.ev) {
      const n = st.evN++, onArm = st.h.filter(h => h.x < -470 && h.st !== 'spore').length, alt = n >> 1 & 1; let kind = n % 2 === 0 ? 'stomp' : c ? (alt ? 'rocks' : 'swat') : onArm ? (alt ? 'rocks' : 'blow') : alt ? 'rocks' : 'swat'; if (n === 0 && !c) kind = 'stomp';
      st.ev = { kind, t: 0, tell: (kind === 'rocks' ? 0.2 : S.tell) + (st.gold ? S.goldTell : 0), hit: false }; if (kind === 'stomp') { st.stepN++; st.stepU = 0; Sfx.play('cavegolemStompTell'); } if (kind === 'swat') Sfx.play('cavegolemScratchTell'); if (kind === 'blow') Sfx.play('cavegolemInhale');
    }
    const q = st.ev, D = S[q.kind] + (st.gold ? S.goldTell : 0), a = q.tell; q.t += dt;
    if (q.kind === 'stomp') {
      st.stepU = q.t < a ? q.t / a * 0.999 : 1; if (q.t >= a && !q.hit) { q.hit = true; st.stepU = 1; st.dip = 46; st.stats.stomps++; Sfx.play('cavegolemStomp'); Lens.kick(0, 18); G.shake = Math.max(G.shake || 0, 0.35); rain(st, 5, 1500);
        for (const h of st.h) if (h.st === 'run' && h.s && !h.hold) { knock(st, h, (Math.random() - 0.5) * 260, -430, 'Whoa!'); } else if (h.hold) { mood(h, 'focus', 0.5); K.art.fx.dust(st, h.x, h.y, { n: 3, r: 20, col: '#cfd0bc', w: 40 }); } }
    } else if (q.kind === 'swat') {
      if (q.t >= a && !q.hit) { q.hit = true; Sfx.play('cavegolemScratch'); } if (q.t > a && q.t < a + 0.75) { const w = st.T.ha1; for (const h of st.h) if (h.st === 'run' && !h.hold && h.inv <= 0 && Math.abs(h.x - w.x) < 120 && h.y - w.y < 235 && h.y - w.y > -90) knock(st, h, -430, -360, 'Swat!'); }
    } else if (q.kind === 'blow') {
      if (q.t >= a && !q.hit) { q.hit = true; Sfx.play('cavegolemBlow'); } q.on = q.t > a && q.t < a + 1.15; if (q.on) for (const h of st.h) if (h.st === 'run' && h.x < -430) { if (h.hold) mood(h, 'focus', 0.3); else if (h.s) { knock(st, h, -330, -300, 'Whoosh!'); } else h.vx -= 900 * dt; }
    } else if (!q.hit && q.t >= a) {
      q.hit = true; Sfx.play('cavegolemRoofTinkle'); G.shake = Math.max(G.shake || 0, 0.15); const E = st.phase === 'crown' ? ['head'] : null;
      for (const h of st.h) if (h.st === 'run') drop(st, h.s || h.last, h.lx, 0); for (let i = 0; i < 2; i++) { const n = E ? 'head' : st.h[i].s || st.h[i].last, p = SURF[n].pts; drop(st, n, lerp(p[0][0], p[p.length - 1][0], 0.12 + Math.random() * 0.76), 0.35 + i * 0.2); }
    }
    if (Q && Q.hot && q.hit && q.t > a + (q.kind === 'stomp' ? 0.25 : q.kind === 'rocks' ? S.rockT : 0.95)) Q.hot = 0; if (q.t > D) { st.ev = null; st.gap = clamp((st.t - 40) / 8, 0, 4.5); } return q;
  }
  function drop(st, on, lx, wait) { if (!SURF[on].on(st)) return; const p = SURF[on].pts; st.rocks.push({ on, lx: clamp(lx, p[0][0] + 10, p[p.length - 1][0] - 10), t: -wait, v: Math.floor(Math.random() * 4) }); }
  function rocks(st, dt) {
    const D = S.rockT + (st.gold ? S.goldTell : 0); for (const q of st.rocks) {
      q.t += dt; if (q.t < D || q.done) continue; q.done = true; const [x, y] = spot(st, q.on, q.lx); Sfx.play('cavegolemRoofHit'); Lens.kick(0, 5); K.art.fx.boom(st, x, y - 10, 0.8, ['#9aa08c', '#7d8574', '#c2c4ae'], '#cfd0bc');
      for (const h of st.h) if (h.st === 'run' && h.inv <= 0 && Math.abs(h.x - x) < 54 && h.y - y < 24 && h.y - y > -90) { h.stun = 0.75; knock(st, h, (h.x < x ? -1 : 1) * 190, -260, 'Bonk!'); mood(h, 'dizzy', 0.9); Sfx.play('cavegolemBonk'); }
    } st.rocks = st.rocks.filter(q => !q.done);
  }
  function knock(st, h, vx, vy, word) {
    if (h.inv > 0) return; h.s = null; h.vx = vx; h.vy = vy; h.stun = Math.max(h.stun, 0.4); h.inv = 1.1; h.pull = 0; h.hold = 0; mood(h, 'wow', 0.8); st.stats.knocks++; Sfx.play('cavegolemBonk'); say(st, h.x, h.y - 80, word, '#ffd0a0', 28); help(st);
  }
  const help = st => { if (!st.gold && K.both(st) && (st.stats.tumbles >= 3 || st.stats.knocks >= 9)) { st.gold = true; st.stats.helps++; K.goldHelp(st, 'Gold help: you see its next move earlier'); } };

  /* ---------- the heroes ---------- */
  function hero(st, h, dt) {
    const p = G.players[h.id], i = G.introT > 0 || h.stun > 0 || !free(st) || (st.phase === 'climb' && st.t < 1.2) ? NO_INPUT : p.input, ph = st.phase; h.t += dt; h.stun = Math.max(0, h.stun - dt); h.inv = Math.max(0, h.inv - dt); h.pull = Math.max(0, h.pull - dt); h.sq = Math.max(0, h.sq - dt * 5); if (h.moodT > 0 && (h.moodT -= dt) <= 0) h.mood = '';
    if (h.st === 'held') { const T = st.T.ha0, k = Math.min(1, h.t / 0.5), x = T.x + (h.id ? 46 : -34), y = T.y - 122; if (k < 1) { h.x = lerp(h.x, x, k); h.y = lerp(h.y, y, k); } else { h.x = x; h.y = y; } h.face = 1; return; }
    if (h.st === 'leap') { const u = clamp(h.t / 0.6, 0, 1), T = st.T.chest; h.x = lerp(h.fx, T.x, u); h.y = lerp(h.fy, T.y - 100, u) - Math.sin(u * Math.PI) * 90; h.face = 1; return; } if (h.st === 'blast') return;
    if (h.st === 'spore') { const u = clamp(h.t / S.spore, 0, 1), [x, y] = home(st, h); h.x = lerp(h.fx, x, K.smooth(u)) + Math.sin(h.t * 5) * 14 * (1 - u); h.y = lerp(h.fy, y - 120, K.smooth(u)); if (u >= 1) { h.st = 'run'; h.s = null; h.vx = 0; h.vy = 0; h.inv = 1.2; } return; }
    const lr = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (lr && h.pull <= 0) h.face = lr;
    if (h.s) { // on an edge: carried with its stone
      let s = SURF[h.s]; if (!s.on(st)) { h.s = null; h.vy = -60; h.vx = 0; }
      else {
        const wake = ph === 'wake' && st.t > 1.1; h.hold = i.down || wake ? Math.min(1, h.hold + dt * 9) || 0.01 : 0; if (h.hold > 0 && h.hold - dt * 9 <= 0.02 && i.down) Sfx.play('cavegolemLand'); if (i.act) h.hold = h.hold > 0 && i.down ? h.hold : wake ? h.hold : 0;
        const T = st.T[s.p]; h.vx = h.hold || h.pull > 0 ? 0 : approach(h.vx, lr * S.run, 2600 * dt); h.lx += h.vx * dt * Math.cos(T.a); const a = s.pts[0][0], b = s.pts[s.pts.length - 1][0];
        if (h.lx < a || h.lx > b) { const e = h.lx < a ? 0 : 1, n = link(st, h.s, e), wall = h.s[0] === 'r' && h.s !== 'room' && (h.s[2] & 1) === e; if (wall || h.s === 'room' || (e ? h.vx < 0 : h.vx > 0)) h.lx = clamp(h.lx, a, b); else if (n) { h.s = n.n; h.lx = e ? n.pts[0][0] + 2 : n.pts[n.pts.length - 1][0] - 2; s = n; } else if (h.s === 'ground') h.lx = clamp(h.lx, a, b); else { h.last = h.s; h.lastX = clamp(h.lx, a + 30, b - 30); const [x, y] = P2(T, clamp(h.lx, a - 3, b + 3), e ? s.pts[s.pts.length - 1][1] : s.pts[0][1]); h.x = x; h.y = y; h.s = null; h.vy = 0; h.cy = 0.09; } }
        if (h.s) { const [x, y] = spot(st, h.s, h.lx); h.x = x; h.y = y; h.vy = 0; h.on = h.onS === h.s ? (h.on || 0) + dt : 0; h.onS = h.s; if (h.s !== 'ground') h.bn = 0; h.last = h.s; h.lastX = h.lx; h.boing = false; }
        // the snore: whoever stands under its nose goes up with the breath in
        if (h.s === 'chest' && ph === 'climb' && Math.abs(h.lx) < 112 && st.inhale && st.brT > 0.06 && st.brT < 0.26) { h.s = null; h.vy = -120; h.wind = true; Sfx.play('cavegolemWind'); mood(h, 'wow', 1.4); }
        if (h.s && p.pendingJump && !h.hold && h.pull <= 0 && i !== NO_INPUT) { if (ph === 'heart' && h.s !== 'htop' && st.beatN && st.beatT < win(st)) beatJump(st, h); else jump(st, h); } if (h.hop) { h.hop = false; if (h.s) { h.s = null; h.vy = -250; h.jt = st.clock; h.hopT = st.clock; } }
      }
    }
    if (!h.s) { // in the air
      h.hold = 0; h.cy = Math.max(0, h.cy - dt); if (p.pendingJump && h.cy > 0 && i !== NO_INPUT) { h.cy = 0; jump(st, h); }
      const ox = h.x, oy = h.y, inW = h.wind && ph === 'climb' && Math.abs(h.x) < 150 && h.y > st.T.collar.y - 74; if (inW && (st.inhale || h.vy < -60)) h.vy = lerp(h.vy, S.wind, Math.min(1, dt * 6)); else { if (h.wind && !inW) h.wind = false; h.vy = Math.min(S.maxFall, h.vy + S.grav * dt * (h.vy < 0 && !i.jump && !h.boing && h.stun <= 0 ? 1.25 : 1)); }
      if (h.aim && h.boing) h.vx = clamp((h.aim - h.x) * 3, -300, 300); else if (h.stun <= 0) h.vx = approach(h.vx, lr * S.run, (lr ? 1500 : 700) * dt); h.x += h.vx * dt; h.y += h.vy * dt; if (seated(st)) h.x = clamp(h.x, -1740, 1740); if (ph === 'heart') { h.x = clamp(h.x, RX - 540, RX + 540); if (h.hopT && st.clock - h.hopT < S.beatWin && p.pendingJump && i !== NO_INPUT) { h.hopT = 0; beatJump(st, h); } }
      if (h.vy > 0) {
        if (seated(st)) for (const s of [-1, 1]) if (Math.abs(h.x - s * S.shroom) < 104 && h.y > -98 && oy <= -80) { h.y = -98; h.vy = -S.boing; h.boing = true; st['sm' + (s > 0 ? 1 : 0)] = st.clock; h.vx = lr * S.run * 0.7; h.bn = (h.bn || 0) + 1; h.aim = h.bn >= 4 ? s * 566 : 0; if (h.aim) { h.bn = 0; say(st, h.x, h.y - 90, 'Over you go!', '#c9fff4', 24); } Sfx.play('caveBoing'); K.art.fx.ring(st, h.x, -90, { r: 90 }); K.art.fx.dust(st, h.x, -92, { n: 4, r: 20, col: '#e6dcc0' }); return; }
        for (const n in SURF) { const s = SURF[n]; if (!s.on(st)) continue; const T = st.T[s.p], [x1, y1] = L2(T, h.x, h.y), [, y0] = L2(T, ox, oy), a = s.pts[0][0], b = s.pts[s.pts.length - 1][0]; if (x1 < a - 8 || x1 > b + 8) continue; const y = yAt(s.pts, clamp(x1, a, b)); if (y1 >= y && y0 <= y + 14 + Math.abs(h.vx) * dt) { h.s = n; h.lx = clamp(x1, a, b); h.sq = clamp(h.vy / 900, 0, 1); h.wind = false; if (h.vy > 260) { Sfx.play('cavegolemLand'); K.art.fx.dust(st, h.x, h.y, { n: 3, r: 16, col: '#cfd0bc', w: 26 }); } h.vy = 0; const [X, Y] = spot(st, n, h.lx); h.x = X; h.y = Y; break; } }
      }
      const low = ph === 'heart' ? 500 : ph === 'crown' || ph === 'calm' ? st.T.head.y + 170 : st.rise > 0.5 ? st.T.collar.y + 460 : 400; if (h.y > low) tumble(st, h);
    }
  }
  function jump(st, h) { h.s = null; h.vy = -S.jumpV; h.boing = false; h.cy = 0; h.jt = st.clock; Sfx.play('cavegolemJump'); K.art.fx.dust(st, h.x, h.y, { n: 2, r: 14, col: '#cfd0bc', w: 18 }); }
  // where a spore takes a hero: to the friend, or to the last good spot
  function home(st, h) { const o = st.h[1 - h.id], n = o.st === 'run' && o.s && o.s !== 'ground' && SURF[o.s].on(st) ? o.s : SURF[h.last] && SURF[h.last].on(st) ? h.last : st.phase === 'crown' ? 'head' : st.phase === 'heart' ? 'room' : 'collar', p = SURF[n].pts; return spot(st, n, clamp(n === o.s ? o.lx + (o.lx > 0 ? -60 : 60) : h.lastX, p[0][0] + 40, p[p.length - 1][0] - 40)); }
  function tumble(st, h) { h.st = 'spore'; h.t = 0; const v = Lens.view(); h.fx = clamp(h.x, v.x + 80, v.x + v.w - 80); h.fy = Math.min(h.y, v.y + v.h + 60); h.s = null; h.stun = 0; h.hold = 0; st.stats.tumbles++; Sfx.play('cavegolemTumble'); mood(h, 'scared', 1.4); help(st); }

  // both at once: one notch
  function heave(st, dt) {
    const q = thorn(st); if (!q || q.out) return; q.cd = Math.max(0, q.cd - dt); q.sh = Math.max(0, q.sh - dt * 3); const near = st.h.map(h => atThorn(h, q)); q.near = near; q.beat = near[0] && near[1] && q.cd <= 0 && !q.hot ? q.beat + dt : 0;
    for (const h of st.h) { if (!near[h.id] || h.stun > 0 || q.cd > 0 || q.hot > 0 || h.pull > 0 || G.introT > 0 || !K.press(st, h.id)) continue; h.pull = S.heaveWin; h.hold = 0; h.vx = 0; h.face = h.lx < q.lx ? 1 : -1; q.sh = Math.max(q.sh, 0.4); Sfx.play('cavegolemHeaveGrunt', h.id); K.ofx(st, h.id).dust = 1; if (!near[1 - h.id] && st.clock - (st.sayT || -9) > 5) { st.sayT = st.clock; say(st, h.x, h.y - 84, 'Together!', '#c9fff4', 24); } }
    // both at once: one notch. (If the friend is near but never pulls, or never gets there, the thorn gives in to the one who does)
    const pulls = st.h[0].pull > 0 || st.h[1].pull > 0; if (pulls) q.pt = st.clock; if (st.clock - (q.pt === undefined ? -9 : q.pt) < 2.6 || near[0] !== near[1]) { const a = st.h[near[0] ? 0 : 1], b = st.h[1 - a.id]; if ((near[0] || near[1]) && Math.abs(a.x - b.x) < 560 && b.y - a.y < 800) q.lone = (q.lone || 0) + dt; }
    const slow = pulls && q.lone > (q.kind1 ? 3.4 : near[0] && near[1] ? 6 : st.phase === 'heart' ? 24 : 12); if (slow) { q.kind1 = true; q.lone = 0; } else if (st.h[0].pull > 0 && st.h[1].pull > 0) q.lone = 0;
    if ((slow || st.h[0].pull > 0 && st.h[1].pull > 0) && !q.hot && q.cd <= 0) {
      q.got++; q.cd = 0.62; q.sh = 1; for (const h of st.h) { h.pull = 0.34; h.sq = 0.5; } const [x, y] = spot(st, q.on, q.lx, 60); Sfx.play('cavegolemHeave'); Lens.punch(0.05); Lens.kick(0, -8); K.art.fx.ring(st, x, y, { r: 100, col: '#f3c08a' }); K.art.fx.bits(st, x, y, { n: 9, cols: ['#5b2a30', '#8f9080', '#c98a5c'], v: 300, s: 8 });
      if (st.phase !== 'climb' && q.got < q.n) { q.hot = 1; q.near2 = 0; if (st.phase !== 'heart') { st.ev = null; q.wait = true; } }
      if (q.got < q.n) { say(st, x, Math.max(y - 190, Lens.view().y + 70), q.got === q.n - 1 ? 'Nearly!' : ['Heave!', 'Ho!', 'And heave!'][(q.got - 1) % 3], '#ffe08a', 28); if (st.awake > 0.5) { Sfx.play('cavegolemFlinch'); st.dip = -16; } } else out(st, q, x, y);
    }
  }
  function out(st, q, x, y) {
    q.out = true; q.outT = st.clock; st.stats.thorns++; Sfx.play('cavegolemShardOut'); Lens.punch(0.1);  say(st, x, y - 110, st.phase === 'crown' ? 'It is out!' : 'Got it!', '#fff2b0', 44); K.art.fx.boom(st, x, y, 1.3, ['#5b2a30', '#8a3530', '#e8b257'], '#d9d3bc');
    for (const h of st.h) { mood(h, 'happy', 1.2); h.pull = 0; if (h.s === q.on) { h.s = null; h.vy = -380; h.vx = (h.lx < q.lx ? -1 : 1) * 60; h.stun = 0.25; } }
    if (st.phase === 'climb') go(st, 'wake'); else if (st.phase === 'ride') { go(st, 'carry'); for (const h of st.h) { h.st = 'held'; h.t = 0; h.s = null; h.vx = h.vy = 0; h.hold = 0; } } else if (st.phase === 'heart') { go(st, 'blast'); st.flash = 0.2; for (const h of st.h) h.by = undefined; Sfx.play('caveSting'); } else { go(st, 'calm'); st.rocks = []; Sfx.play('caveSting'); }
  }
  const partOf = st => (st.phase === 'climb' ? 0 : st.phase === 'ride' ? 1 : st.phase === 'heart' ? 2 : st.phase === 'crown' || st.phase === 'calm' ? 3 : -1);
  function gems(st) { const k = partOf(st); for (const g of st.gems) { if (g.got || g.part !== k) continue; const [x, y] = spot(st, g.on, g.lx, g.up); g.x = x; g.y = y; for (const h of st.h) if (h.st === 'run' && Math.abs(h.x - x) < 40 && Math.abs(h.y - 24 - y) < 46) { g.got = true; st.nGem++; Sfx.play('caveGem', 1 + (st.nGem % 8) * 0.06); K.art.fx.bits(st, x, y, { n: 4, cols: [K.art.GEMS[g.col], '#fbf4dc'], v: 190, s: 6, g: 500 }); break; } } }
  function crabs(st, dt) {
    const k = partOf(st); for (const c of st.crabs) {
      if (c.dead || c.part !== k || !SURF[c.on].on(st)) continue; c.t += dt; c.lx += c.d * 46 * dt; if (Math.abs(c.lx - c.x0) > 62) { c.d = c.lx > c.x0 ? -1 : 1; } const [x, y] = spot(st, c.on, c.lx); c.x = x; c.y = y;
      for (const h of st.h) { if (h.st !== 'run' || Math.abs(h.x - x) > 42 || h.y - y > 20 || h.y - y < -64) continue; if (!h.s && h.vy > 40 && h.y < y - 8) { c.dead = true; h.vy = -470; st.stats.crabs++; st.nGem += 3; Sfx.play('cavegolemMitePop'); say(st, x, y - 60, '+3', '#ffe08a', 26); K.art.fx.hit(st, x, y - 16, { r: 46 }); K.art.fx.bits(st, x, y - 16, { n: 9, cols: ['#c0664c', K.art.GEM.amber, '#e8c9a4'], v: 280, s: 8 }); break; } else if (h.inv <= 0 && h.stun <= 0) { Sfx.play('cavegolemMitePinch'); knock(st, h, Math.sign(h.x - x || 1) * 210, -240, 'Ouch!'); if ((c.pin = (c.pin || 0) + 1) >= 3) { c.dead = true; K.art.fx.dust(st, x, y - 10, { n: 6, r: 20, col: '#cfd0bc', w: 30 }); } } }
    }
  }

  /* ---------- what to press now ----------
     plan(st, id): { left, right, jump, hold, act, why }: why names the prompt: hold, dodge, pull, up (jump), snore (stand under its nose) */
  function plan(st, id) {
    const o = want(st, id), h = st.h[id], d = o.right ? 1 : o.left ? -1 : 0; // (nobody walks in under a stone that is about to land, nor round the corner under one on the next edge)
    if (h.s && d && o.why !== 'dodge' && st.rocks.some(z => { if (z.t <= -0.1) return false; if (z.on === h.s) return Math.abs(z.lx - h.lx - d * 26) < 78; const [x, y] = spot(st, z.on, z.lx); return (x - h.x) * d > 0 && Math.hypot(x - h.x - d * 26, y - h.y) < 118; })) { o.left = o.right = o.jump = false; o.why = 'dodge'; }
    return o;
  }
  function want(st, id) {
    const h = st.h[id], o = {}, q = thorn(st), T = st.T, e = st.ev, to = (x, m = 12) => { if (h.x < x - m) o.right = true; else if (h.x > x + m) o.left = true; else return true; return false; }; if (h.st !== 'run' || h.stun > 0 || !free(st) || st.phase === 'carry' || st.phase === 'blast') return o;
    if (st.phase === 'wake') { if (st.t > 1.1) { o.hold = true; o.why = 'hold'; } return o; }
    // trouble first
    if (e && h.s) { const a = e.tell; if (e.kind === 'stomp' && e.t > a - 0.5 && e.t < a + 0.1) o.hold = true; if (e.kind === 'swat' && e.t > a - 0.25 && e.t < a + 0.72 && h.x > -640) o.hold = true; if (e.kind === 'blow' && e.t > a - 0.25 && e.t < a + 1.2 && h.x < -380) o.hold = true; if (e.kind === 'beat' && e.t > a - 0.3 && e.t < a + 0.1 && (h.s === 'htop' || h.s === 'rb4' || h.s === 'rb5')) o.hold = true; if (o.hold) { o.why = 'hold'; return o; } }
    if (h.s) { const near = st.rocks.filter(z => z.on === h.s && z.t > -0.1), hit = x => near.some(z => Math.abs(z.lx - x) < 70); if (hit(h.lx)) { const p = SURF[h.s].pts, a = link(st, h.s, 0) ? -1e4 : p[0][0] + 16, b = link(st, h.s, 1) ? 1e4 : p[p.length - 1][0] - 16; let to = null; for (const z of near) for (const x of [z.lx - 74, z.lx + 74]) if (x > a && x < b && !hit(x) && (to === null || Math.abs(x - h.lx) < Math.abs(to - h.lx))) to = x; if (to !== null) { o[to > h.lx ? 'right' : 'left'] = true; o.why = 'dodge'; return o; } } }
    if (q && !q.out && h.s === q.on) { const side = id ? 1 : -1, [x] = spot(st, q.on, q.lx + side * 62); if (Math.abs(h.lx - q.lx) < S.near - 20 && (Math.abs(h.x - x) < 26 || (q.near && q.near[0] && q.near[1]))) { o.why = 'pull'; if (st.h[1 - id].pull > 0.06 || (!q.hot && (q.beat > 0.22 || q.near && !q.near[1 - id]) && !(e && !q.got && e.t > e.tell - 0.75 && e.t < e.tell + 0.2 && e.kind !== 'rocks'))) o.act = true; return o; } to(x); return o; }
    const s = h.s, sg = h.x < 0 ? -1 : 1, up = () => { o.jump = true; o.why = 'up'; };
    if (st.phase === 'climb') {
      if (!s) { const l = h.last; if (h.wind || l === 'chest') to(id ? 40 : -40, 14); else if (l === 'ground') to(h.boing && h.vy < 500 && h.y < -330 ? sg * 560 : sg * S.shroom, 16); else if (l === 'kn0' || l === 'kn1') to(sg * 350, 16); else to(id ? 50 : -50, 20); return o; }
      if (s === 'ground') { const t = (h.x < 200 ? -1 : 1) * S.shroom, d = Math.abs(h.x - t); to(t, 30); if (d < 150) up(); }
      else if (s === 'kn0' || s === 'kn1') { const f = s === 'kn0' ? 1 : -1; o[f > 0 ? 'right' : 'left'] = true; if (h.lx * f > 60) up(); }
      else if (s === 'fo0' || s === 'fo1') o[s === 'fo0' ? 'right' : 'left'] = true;
      else if (s === 'lap') { if (to(id ? 40 : -40, 95)) { up(); o.jump = st.br < 0.1; } } else if (s === 'belly') { if (to(id ? 40 : -40, 95)) { up(); o.jump = st.br > 0.25; } }
      else if (s === 'chest') { to(id ? 30 : -30, 60); o.why = 'snore'; } else o.right = true;
    } else if (st.phase === 'ride') {
      if (!s) { if (h.last === 'up0') to(P2(T.fo0, 60, 0)[0], 20); else o.left = true; return o; } o.left = true; if (s === 'up0' && h.lx < -112) up();
    } else if (st.phase === 'heart') { // up the ribs on its own side, on the beat
      const f = id ? 1 : -1, own = h.x < RX - 30 ? -1 : h.x > RX + 30 ? 1 : f, R = k => 'rb' + (k * 2 + (own > 0 ? 1 : 0)), k = !s ? -1 : s === 'room' ? 0 : s[0] === 'r' ? (+s[2] >> 1) + 1 : -1, go2 = k >= 0 && k < 3 ? R(k) : null, beat = st.beatN && st.beatT < 0.14;
      if (!s) { const l = h.last === 'room' ? 0 : h.last[0] === 'r' ? (+h.last[2] >> 1) + 1 : 3, up2 = h.vy < -340 || h.big && st.clock - h.big < 1; to(l < 3 ? (up2 ? T[R(l)].x : T[R(Math.max(0, l - 1))].x) : RX + f * 62, 14); return o; }
      if (go2) { const n = T[go2], x = s === 'room' ? n.x - own * 20 : n.x; to(clamp(x, T[SURF[s].p].x + SURF[s].pts[0][0] + 24, T[SURF[s].p].x + SURF[s].pts[SURF[s].pts.length - 1][0] - 24), 16); o.why = 'beat'; if (beat) o.jump = true; } else if (s !== 'htop') { const d = -own; o[d > 0 ? 'right' : 'left'] = true; if (h.lx * d > 60) up(); } else to(RX + f * 62, 14);
    } else if (st.phase === 'crown' && !s) to(T.head.x + (id ? 60 : -60), 20); else if (st.phase === 'crown') to(T.head.x + (id ? 60 : -60), 20);
    // a crab in the way: over it
    if (s) { const d = o.right ? 1 : o.left ? -1 : 0, c = st.crabs.find(z => !z.dead && z.part === partOf(st) && z.on === s && (z.lx - h.lx) * d > 0 && Math.abs(z.lx - h.lx) < 112); if (d && c) up(); } else { const c = st.crabs.find(z => !z.dead && z.part === partOf(st) && z.x !== undefined && Math.abs(z.x - h.x) < 130 && z.y > h.y); if (c && h.vy > -200) { o.left = o.right = false; to(c.x, 8); } }
    return o;
  }

  /* ---------- the camera ---------- */
  function cam(st, dt, now) {
    if (st.cut) { st.cut = false; now = true; }
    const [a, b] = st.h, T = st.T, t = st.t, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ph = st.phase; let z = 0.9, x = mx, y = my - 60, r = 3;
    const fit = (z0, z1, pad, more = []) => { const f = Lens.fit([[a.x, a.y - 30], [b.x, b.y - 30], ...more], z0, z1, pad, pad * 0.62); z = f.z; x = f.x; y = f.y; };
    if (ph === 'climb') { if (t < 2.4 || G.introT > 0) { z = 0.335; x = -150; y = -690; r = 1.6; if (t > 1.5) { z = 0.85; x = mx + 160; y = my - 190; r = 2.4; } } else { const q = st.h.some(h => h.s === 'ground') ? 0.82 : 1; fit(0.5, q, 250); y -= 70; x += (0 - x) * 0.12 + (a.s === 'ground' ? 90 : 0); if (st.h.every(h => atThorn(h, st.th[0]))) { z = 1.08; x = 190; y = T.sh1.y - 130; } } }
    else if (ph === 'wake') { z = t < 1.2 ? 1.05 : t < 2.7 ? 0.86 : t < 4 ? 0.42 : 0.26; x = t < 2.7 ? 150 : 0; y = t < 1.2 ? T.head.y - 10 : t < 2.7 ? T.head.y + 40 : t < 4 ? T.head.y + 420 : -1130; r = t < 2.5 ? 3 : 2.2; if (t > 6) { z = 0.7; y = T.sh1.y - 80; } }
    else if (ph === 'ride') { fit(0.5, 0.86, 260, [[T.head.x * 0.5 + mx * 0.5 + 90, T.head.y + 90]]); y -= 10; }
    else if (ph === 'carry') { z = t < 1 ? 0.8 : t < 4 ? 0.88 : t < 6 ? 0.86 : 1.6; x = t < 1 ? T.ha0.x : t < 4 ? -270 : t < 6 ? -190 : T.chest.x; y = t < 1 ? T.ha0.y - 60 : t < 4 ? T.head.y + 40 : T.chest.y - (t < 6 ? 60 : 120); r = 2.6; }
    else if (ph === 'heart') { fit(0.66, 0.84, 280, [[RX, -480]]); x = lerp(x, RX, 0.6); y = Math.min(y, -330); } else if (ph === 'blast') { z = 0.8; x = RX; y = Math.max(-900, Math.min(-560, my - 60)); }
    else if (ph === 'crown') { fit(0.7, 0.92, 260, [[0, T.head.y + 40]]); y = T.head.y - 150; } else { z = t < 1.6 ? 0.8 : t < 4.4 ? 0.66 : 0.94; x = 0; y = t < 4.4 ? T.head.y - 160 : T.head.y - 110; r = 2; }
    // whatever the picture looks at: nobody who can move is left outside it (somebody still on the ground, the friend high up at a thorn)
    if (ph === 'climb' && t >= 2.4 || ph === 'wake' && (t > 6 || Math.hypot(a.x - b.x, a.y - b.y) > 300) || ph === 'ride' || ph === 'heart' || ph === 'crown') {
      const q = thorn(st), at = q && !q.out && st.h.some(h => h.s === q.on), y0 = Math.min(a.y, b.y, at ? spot(st, q.on, q.lx, 176)[1] : 1e9) - 84, y1 = Math.max(a.y, b.y) + 42, x0 = Math.min(a.x, b.x) - 70, x1 = Math.max(a.x, b.x) + 70; z = Math.max(0.36, Math.min(z, H / (y1 - y0), W / (x1 - x0)));
      y = clamp(y, y1 - H / 2 / z, Math.max(y1 - H / 2 / z, y0 + H / 2 / z)); x = clamp(x, x1 - W / 2 / z, Math.max(x1 - W / 2 / z, x0 + W / 2 / z));
    }
    if (now) { Lens.free = true; Lens.cut(z, x, y); Lens.free = true; st.cz = z; st.cx = x; st.cy = y; return; }
    const k = Math.min(1, dt * r); st.cx = lerp(st.cx, x, k); st.cy = lerp(st.cy, y, k); st.cz = lerp(st.cz, z, k); Lens.free = true; Lens.to(dt, st.cz, st.cx, st.cy, 1e4);
  }
  const mirror = st => { for (const h of st.h) K.place(h.id, Lens.sx(h.x), Lens.sy(h.y - 26)); };

  MODES.cavegolem = {
    S, plan, pose, SURF, RIBS, spot, P2, L2, thorn, atThorn, partOf, NAMES,
    medals: { bronze: 'Pull out all four thorns', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'falls', gold: 1, silver: 5, word: 'Tumble' },
      { key: 'gems', gold: 0.75, silver: 0.45, more: true, pct: true, word: 'the gems' },
    ] },
    medalValues() { const st = G.mst; return { falls: st.stats ? st.stats.tumbles : 0, gems: Math.min(1, st.nGem / GEMS.length) }; },
    setup(st, L) { st.stats = { tumbles: 0, knocks: 0, stomps: 0, thorns: 0, crabs: 0, beats: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st); },
    opening(st) { cam(st, 9, true); }, pictures() { K.golemArt.pictures(); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { return true; },   // (the caves are painted in draw(): without this the shared hills are painted and drawn under them, unseen)
    draw() { const st = G.mst; if (st.h) K.golemArt.draw(st); K.hide(st); },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.h) K.golemArt.hud(st); },
    music() { const st = G.mst; return { song: { climb: 'cavegolem0', wake: st.t > 2 ? 'cavechase1' : 'cavegolem0', ride: 'cavechase2', carry: 'cavegolem1', heart: 'cavegolem2', blast: 'cavegolem2', crown: 'cavechase3', calm: 'cavegolem3' }[st.phase || 'climb'] }; },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Gems', value: String(st.nGem) }, { label: 'Tumbles', value: String(s.tumbles) }, { label: 'Stamps lived through', value: String(s.stomps) }, { label: 'Crabs popped', value: String(s.crabs) }, { label: 'Jumps on the beat', value: String(s.beats) }];
      out.push('It says thank you. It takes about a minute to say it.'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  K.defs.cavegolem = {
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> hold on', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> hold on' },
    howTo: ['Climb the sleeping giant. Ride its belly up as it breathes in, then let its snore lift you.', 'At a thorn, both press heave at the same moment.', 'When it stamps, swats or blows, hold on flat and it passes over you.', 'Inside, jump as the heart beats and it throws you up.'],
    drawn: true, loadScene: 'c39hall', name: 'Sleeping Golem', recordName: 'Sleeping Golem 2', world: 38, kind: 'team', mode: 'cavegolem', outfit: 'cavegolem', music: 'cavegolem0', amb: 'caveCavern',
    ownStep: true, ownHUD: true, noFalls: true, tip: 'Climb the giant and pull the thorns out together. Hold on when it stamps!',
    act: { label: 'heave', labels: ['heave', 'heave'] }, map: K.stubMap(), theme: { look: { sunOff: true } },
  };

  /* ---------- sounds ---------- */
  Sfx.extra.cavegolemBeat = function () { this.tone(62, 0.22, 'sine', 0.13, 44); this.tone(54, 0.3, 'sine', 0.11, 36, 0.2); };
  Sfx.extra.cavegolemPound = function () { this.tone(70, 0.5, 'sine', 0.2, 34); this.noise(0.5, { type: 'lowpass', f: 600, to: 120, vol: 0.1 }); };
  Sfx.extra.cavegolemWhoosh = function () { this.noise(1.1, { type: 'bandpass', f: 400, to: 2600, q: 0.9, vol: 0.1, a: 0.1 }); this.tone(261, 1, 'triangle', 0.04, 1046); this.tone(392, 1, 'sine', 0.03, 1568, 0.08); };
  Sfx.extra.cavegolemRoar = function () { this.tone(74, 1.5, 'sawtooth', 0.09, 46); this.tone(111, 1.2, 'square', 0.03, 66, 0.05); this.noise(1.5, { type: 'bandpass', f: 420, to: 130, q: 0.8, vol: 0.12, a: 0.08 }); };
  Sfx.extra.cavegolemSnore = function () { this.noise(1.5, { type: 'bandpass', f: 180, to: 420, q: 2, vol: 0.05, a: 0.5 }); this.tone(58, 1.3, 'sawtooth', 0.02, 78, 0.1); this.noise(1.4, { type: 'lowpass', f: 700, to: 180, vol: 0.03, a: 0.3, delay: 1.9 }); };
  Sfx.extra.cavegolemWind = function () { this.noise(1.1, { type: 'bandpass', f: 500, to: 1700, q: 1.2, vol: 0.05, a: 0.2 }); this.tone(392, 0.8, 'sine', 0.02, 784); };
  Sfx.extra.cavegolemInhale = function () { this.noise(0.9, { type: 'bandpass', f: 300, to: 1300, q: 1.6, vol: 0.06, a: 0.5 }); this.tone(90, 0.8, 'sawtooth', 0.02, 150); };
  Sfx.extra.cavegolemBlow = function () { this.noise(1.25, { type: 'bandpass', f: 1300, to: 420, q: 0.7, vol: 0.14, a: 0.05 }); };
  Sfx.extra.cavegolemStomp = function () { this.tone(46, 0.7, 'sine', 0.18, 28); this.noise(0.6, { type: 'lowpass', f: 300, to: 60, vol: 0.14 }); this.tone(2400, 0.4, 'triangle', 0.008, 2600, 0.05); };
  Sfx.extra.cavegolemStompTell = function () { this.tone(70, 0.9, 'sawtooth', 0.03, 120); this.noise(0.8, { type: 'lowpass', f: 200, to: 500, vol: 0.03, a: 0.5 }); };
  Sfx.extra.cavegolemJump = function () { this.tone(320, 0.1, 'triangle', 0.02, 540); };
  Sfx.extra.cavegolemLand = function () { this.noise(0.06, { type: 'lowpass', f: 700, vol: 0.03 }); };
  Sfx.extra.cavegolemPull = function () { this.tone(180, 0.35, 'sawtooth', 0.016, 150); this.noise(0.3, { f: 900, q: 3, vol: 0.02 }); };
  Sfx.extra.cavegolemFlinch = function () { this.tone(110, 0.4, 'sawtooth', 0.05, 70); this.noise(0.3, { type: 'lowpass', f: 600, vol: 0.06 }); };
  Sfx.extra.cavegolemHeaveGrunt = function (id) { this.tone(id ? 300 : 240, 0.12, 'triangle', 0.025, id ? 220 : 180); };
  Sfx.extra.cavegolemHeave = function () { this.tone(200, 0.25, 'square', 0.04, 500); this.noise(0.4, { f: 600, to: 2400, q: 1, vol: 0.05 }); };
  Sfx.extra.cavegolemShardOut = function () { this.noise(0.12, { type: 'highpass', f: 2500, vol: 0.06 }); this.tone(1200, 0.08, 'square', 0.03, 300); this.tone(1568, 0.6, 'sine', 0.03, null, 0.1); };
  Sfx.extra.cavegolemTumble = function () { this.tone(500, 0.3, 'triangle', 0.03, 200); };
  Sfx.extra.cavegolemScratchTell = function () { this.tone(140, 1.2, 'sawtooth', 0.02, 220); this.noise(1.2, { type: 'lowpass', f: 300, to: 900, vol: 0.025, a: 0.8 }); };
  Sfx.extra.cavegolemScratch = function () { this.noise(0.8, { f: 400, to: 1600, q: 1, vol: 0.08 }); this.tone(90, 0.7, 'sawtooth', 0.04, 70); };
  Sfx.extra.cavegolemRoofTinkle = function () { for (let k = 0; k < 5; k++) this.tone(2600 + Math.random() * 1400, 0.12, 'sine', 0.014, null, k * 0.09); };
  Sfx.extra.cavegolemRoofHit = function () { this.tone(1900, 0.2, 'triangle', 0.03, 900); this.noise(0.15, { type: 'highpass', f: 2200, vol: 0.04 }); };
  Sfx.extra.cavegolemBonk = function () { this.tone(1400, 0.2, 'triangle', 0.025, 2000); this.tone(1800, 0.25, 'triangle', 0.015, 2400, 0.08); };
  Sfx.extra.cavegolemMitePinch = function () { this.tone(2400, 0.04, 'square', 0.02, 1800); this.tone(2600, 0.04, 'square', 0.02, 2000, 0.06); };
  Sfx.extra.cavegolemMitePop = function () { this.tone(900, 0.08, 'square', 0.03, 1800); this.tone(2400, 0.2, 'sine', 0.02, null, 0.05); };
  Sfx.extra.cavegolemWallCrack = function () { this.noise(0.5, { type: 'bandpass', f: 1200, to: 300, q: 1.5, vol: 0.1 }); this.tone(70, 0.8, 'sine', 0.1, 40, 0.1); };
})();
