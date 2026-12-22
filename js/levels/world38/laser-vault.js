/* Pip & Bo - Level 38-2 Laser Vault Heist (team, World 38 Operation Midnight). */
'use strict';

/* ===== 38-2 Laser Vault Heist (mode 'spyvault', team, scrolls sideways, player-paced; rebuilt Dec 2026) =====
   Act two: Count Zero's halls. Every beam is visible and lights the room. Side view; world x grows to the right, world y is
   height above the polished floor (screen y = FY - y). Four halls (gallery, coin room, hall of mirrors, diamond room)
   painted by SPY.halls (vault-art.js), seen through the Lens. The two stay within S.leash px of each other. The mode owns
   the tick, the picture and the HUD (ownStep + ownHUD + noFalls).
   JOBS stay the same all level:
   - PIP, the MIRROR: walks and jumps. ACTION HELD = raise the brass mirror: a beam that meets it stops there and bounces
     off the way it's tilted (up / down while holding: forward, up-forward, up, up-back, back; it starts at up). While it's
     up Pip is safe from beams, walks at half speed and can't jump.
   - BO, the RUNNER: faster. Up jump, down duck and crawl, down while running = slide (S.slideT s, under waist and head
     beams, S.slideCD s cooldown). ACTION = grab a case, press a button, hold a lever.
   BEAMS are rays from emitters (traced each step: they stop at the floor, the ceiling, a shut door, a lens, or an agent,
   and bounce off the hand mirror and the fixed wall mirrors): still beams (ankle: jump; waist and head: duck, slide, or
   walk through behind the raised mirror), upright beams (only the mirror stops them: Bo goes under the caught beam),
   sweepers (go when it's up), blinkers (on S.blinkOn s, off S.blinkOff s, a rising hum first), curtains (powered by one
   upright source beam: dead while it's caught), moving grids (light the lens to power it down), lens doors (open while
   their lenses are lit), pressure floors (a tile sinks S.tileT s after you stand on it and a trap beam fires). A far-side
   button latches a curtain, grid or door off (and its source beam with it), so Pip can follow.
   ZAP: touching a beam frizzes hair and ears, hops the agent back S.hop px, fills the shared ALARM by a third and starts the
   SHUTTER, a steel wall behind the pair that rumbles forward for S.shutT s. If it reaches an agent, or the Alarm fills,
   it's a LOCKDOWN: a second later they're back at the last checkpoint (L.cps).
   EVENTS: a giant COIN breaks loose at the end of the Coin Room and rolls after them (L.coin; st.coin). The candles go out
   in the Hall of Mirrors and only the lasers light it (st.dark). In the Diamond Room THE EYE (st.eye, stage n = 0..3)
   comes down: it takes turns to aim at Pip and at Bo (wind S.eyeWind s, the line locks S.eyeLock s before the shot, fire
   S.eyeFire s, rest S.eyeRest s). Bo holds the lever that lifts the lid off a lens, Pip bounces the Eye's own beam into it
   for S.lensT s; three lenses, then the Eye itself. The vault opens like a flower; Pip lifts the glass while Bo swaps the
   Sunrise Diamond for a snow globe (both hold the action, S.swapT s). The cat wakes up and pats the big red button: THE
   RUN (state 'run', L.run): both run, jump and slide down the service corridor (hazards RUN) with steel shutters slamming
   behind them (st.wave), and leap into the air vent where 38-3 begins.
   COLLECTABLES: 20 keycards and gems in display cases (5 a hall; Bo grabs them).
   GOLD HELP (3 Zaps in a hall, both playing): a gold mirror: a bigger catch area, the blinkers hum earlier, the shutter
   and the Eye are slower, for the rest of the hall.
   MODES.spyvault.plan(st) is what each agent should do now: the prompts and the computer brain read it. */
(() => {
  const K = SPY, TAU = Math.PI * 2, COL = SPY.COL;
  const S = {
    run: 175, walk: 150, slow: 75, crawl: 80, slideV: 280, slideT: 0.5, slideCD: 1.0, grav: 1500, jumpV: 500, leash: 520,
    hStand: 46, hDuck: 24, hSlide: 16, hw: 9, mirH: 70, mirW: 12, goldMirW: 18, hop: 40, zapInv: 1.0, frizz: 2,
    alarmZap: 34, drain: 2.2, shutT: 6, shutV: 80, goldShut: 0.7, blinkOn: 1.5, blinkOff: 1.0, hum: 0.4, goldHum: 0.8,
    tileT: 0.4, trapT: 1.0, swapT: 1.2, lockT: 1.0, idleWait: 12, goldT: 215, silverT: 345, loot: 20,
    coinV: 128, coinR: 118, eyeWind: 1.25, eyeLock: 0.4, eyeFire: 1.05, eyeRest: 0.55, lensT: 0.5, eyeY: 206, runV: 222, waveV: 188, tripT: 0.55,
  };
  const CH = 280, FY = 440;
  const A = () => SPY.art, word = (st, x, y, t, col, size) => A().word(st, x, y, t, col, size);
  const TILT = [0, 45, 90, 135, 180].map(d => d * Math.PI / 180);

  /* ---------- the four stretches ---------- */
  // every beam is an emitter: { x, y, ang (0 = right, PI/2 = up), kind 'still' | 'sweep' | 'blink' | 'trap', len, ... }
  function build(k) {
    const L = { k, em: [], rcv: [], wm: [], doors: [], curt: [], grids: [], btns: [], cases: [], tiles: [], steps: [], cps: [], len: 2400 };
    const em = o => { o.id = L.em.length; o.kind = o.kind || 'still'; o.len = o.len || 3000; L.em.push(o); return o; };
    const rcv = (x, y) => { const r = { id: L.rcv.length, x, y, r: 11 }; L.rcv.push(r); return r; };
    const flat = (x0, x1, y) => em({ x: x0, y, ang: 0, len: x1 - x0, post: [x0, x1] });       // a still beam between two posts
    const upright = x => em({ x, y: CH - 2, ang: -Math.PI / 2, up: true });                     // a still beam from the ceiling
    const caseAt = (x, kind) => { L.cases.push({ x, kind: kind || (L.cases.length % 2 ? 'gem' : 'card') }); L.steps.push({ t: 'case', x, i: L.cases.length - 1 }); };
    const pose = (x0, x1, p, ems) => L.steps.push({ t: 'pose', x0, x1, pose: p, ems });
    const timed = (x0, x1, wx, ems) => L.steps.push({ t: 'time', x0, x1, wx, ems });
    const cp = (x, o) => { L.cps.push(Object.assign({ x, step: L.steps.length, i: L.cps.length }, o)); };
    // hold: the mirror stands at `spot` with `tilt`; the runner waits at `wait`, then crosses to x1 (and the button)
    const hold = o => L.steps.push(Object.assign({ t: 'hold' }, o));
    const btn = (x, does) => { const b = { id: L.btns.length, x, does, n: 0 }; L.btns.push(b); return b; };
    if (k === 0) {
      // The Gallery: still beams, one curtain, the first receiver door
      caseAt(300);
      const a = flat(470, 540, 10); pose(470, 540, 'jump', [a.id]);
      const b = flat(700, 800, 30); pose(700, 800, 'duck', [b.id]);
      caseAt(900);
      const c = flat(1000, 1090, 42); pose(1000, 1090, 'duck', [c.id]);
      cp(1190);
      // the curtain: an upright source beam into its power box, five bars beyond it
      const src = upright(1330); const cu = { id: 0, x0: 1380, x1: 1440, src: src.id, off: false }; L.curt.push(cu); src.feeds = { curt: 0 };
      const b1 = btn(1520, { latch: 'curt', id: 0 });
      hold({ spot: 1330, tilt: 2, wait: 1270, x1: 1520, feed: src.id, target: { curt: 0 }, btn: b1.id });
      caseAt(1480);
      // the receiver door: an upright feed, bounced up-forward into a lens on the ceiling
      const f2 = upright(1700); const r1 = rcv(1700 + (CH - S.mirH), CH - 1);
      L.doors.push({ id: 0, x: 1960, rcv: [r1.id], open: false, latched: false });
      const b2 = btn(2000, { latch: 'door', id: 0 });
      hold({ spot: 1700, tilt: 1, wait: 1640, x1: 2000, feed: f2.id, target: { door: 0 }, btn: b2.id });
      caseAt(2060);
      const d = flat(2160, 2230, 42); pose(2160, 2230, 'duck', [d.id]);
      caseAt(2300);
      L.len = 2450;
    } else if (k === 1) {
      // The Coin Room: sweepers, blinkers, a wall mirror to turn
      caseAt(280);
      const s1 = em({ x: 560, y: CH - 2, ang: -Math.PI / 2, kind: 'sweep', len: 250, per: 4.4, ph: 0 }); timed(420, 700, 360, [s1.id]);
      const k1 = em({ x: 820, y: CH - 2, ang: -Math.PI / 2, kind: 'blink', ph: 0, up: true }); timed(808, 832, 770, [k1.id]);
      caseAt(900);
      const k2 = em({ x: 1000, y: CH - 2, ang: -Math.PI / 2, kind: 'blink', ph: 1.25, up: true }); timed(988, 1012, 950, [k2.id]);
      cp(1100);
      caseAt(1200);
      // a beam high on the wall hits the wall mirror: notch 0 sends it straight down (an upright beam across the hall),
      // notch 1 up-forward into the door's lens
      em({ x: 1160, y: 200, ang: 0, wall: true });
      const W1 = { id: 0, x: 1400, y: 200, notch: [-90, 45].map(d => d * Math.PI / 180), n: 0 }; L.wm.push(W1);
      const r1 = rcv(1400 + (CH - 200), CH - 1);
      L.doors.push({ id: 0, x: 1560, rcv: [r1.id], open: false, latched: false });
      const b1 = btn(1330, { turn: 0 });
      L.steps.push({ t: 'turn', btn: b1.id, wm: 0, want: 1, x: 1330 });
      caseAt(1640);
      // an upright beam: the mirror catches it and the runner goes under
      const g1 = upright(1800); hold({ spot: 1800, tilt: 2, wait: 1740, x1: 1830, feed: g1.id, target: null });
      const s2 = em({ x: 2040, y: CH - 2, ang: -Math.PI / 2, kind: 'sweep', len: 250, per: 4.0, ph: 1.3 }); timed(1900, 2180, 1880, [s2.id]);
      caseAt(2270);
      // the giant coin breaks loose and rolls after them, all the way to the door
      cp(2400, { coin: true }); L.coin = { at: 2440, end: 3560 };
      for (const [x, y] of [[2660, 10], [2900, 10], [3090, 34], [3330, 10]]) { const q = flat(x, x + 50, y); pose(x, x + 50, y > 20 ? 'duck' : 'jump', [q.id]); }
      L.len = 3620;
    } else if (k === 2) {
      // The Hall of Mirrors: pressure floors, a moving grid (a long bounce off two wall mirrors), a two-lens door
      caseAt(260);
      const t1 = em({ x: 392, y: 28, ang: 0, len: 216, kind: 'trap', post: [392, 608] });
      for (let i = 0; i < 5; i++) L.tiles.push({ x0: 400 + i * 40, x1: 440 + i * 40, trap: t1.id });
      L.steps.push({ t: 'tiles', x0: 400, x1: 600 });
      caseAt(690);
      // the grid's lens: hand mirror (up-back) -> wall mirror 1 (right, high) -> wall mirror 2 (up) -> the lens
      const f1 = upright(800);
      L.wm.push({ id: 0, x: 800 - (210 - S.mirH), y: 210, notch: [0], n: 0, fixed: true });
      L.wm.push({ id: 1, x: 1300, y: 210, notch: [Math.PI / 2], n: 0, fixed: true });
      const rg = rcv(1300, CH - 1);
      L.grids.push({ id: 0, xa: 910, xb: 1150, w: 100, per: 6, rcv: rg.id, off: false, latched: false });
      const b1 = btn(1240, { latch: 'grid', id: 0 });
      hold({ spot: 800, tilt: 3, wait: 740, x1: 1240, feed: f1.id, target: { grid: 0 }, btn: b1.id, zone: [850, 1210] });
      caseAt(1275);
      cp(1330); L.lightsAt = 1335; // (the candles go out until the door is open)
      // the two-lens door: one lens from the hand mirror, one from a wall mirror the runner turns
      em({ x: 1380, y: 160, ang: 0, wall: true });
      L.wm.push({ id: 2, x: 1560, y: 160, notch: [Math.PI / 2, Math.PI / 4], n: 0 });
      const rB = rcv(1560 + (CH - 160), CH - 1);
      const f2 = upright(1430); const rA = rcv(1430 + (CH - S.mirH), CH - 1);
      L.doors.push({ id: 0, x: 1730, rcv: [rA.id, rB.id], open: false, latched: false });
      const b2 = btn(1405, { turn: 2 });
      L.steps.push({ t: 'turn', btn: b2.id, wm: 2, want: 1, x: 1405 });
      const b3 = btn(1770, { latch: 'door', id: 0 });
      hold({ spot: 1430, tilt: 1, wait: 1390, x1: 1770, feed: f2.id, target: { door: 0 }, btn: b3.id });
      caseAt(1800);
      const t2 = em({ x: 1872, y: 28, ang: 0, len: 176, kind: 'trap', post: [1872, 2048] });
      for (let i = 0; i < 4; i++) L.tiles.push({ x0: 1880 + i * 40, x1: 1920 + i * 40, trap: t2.id });
      L.steps.push({ t: 'tiles', x0: 1880, x1: 2040 });
      caseAt(2120);
      L.len = 2280;
    } else {
      // The Diamond Room
      caseAt(250);
      const a = flat(400, 480, 30); pose(400, 480, 'duck', [a.id]);
      caseAt(545);
      const b = flat(600, 660, 10); pose(600, 660, 'jump', [b.id]);
      caseAt(740);
      const s1 = em({ x: 900, y: CH - 2, ang: -Math.PI / 2, kind: 'sweep', len: 250, per: 4.2, ph: 0.4 }); timed(760, 1040, 720, [s1.id]);
      cp(1110);
      caseAt(1080); caseAt(1160);
      L.eye = { x0: 1230, x1: 1880, lens: [[1440, 236], [1760, 236], [1600, 266]], lever: [1735, 1400, 1310, 1735] };
      for (const [x, y] of L.eye.lens) Object.assign(rcv(x, y), { r: 24, big: true, lid: 1 });
      Object.assign(rcv(1600, S.eyeY), { r: 36, eye: true, lid: 1 });
      L.eye.em = em({ x: 1600, y: S.eyeY, ang: -Math.PI / 2, kind: 'eye', len: 3000 }).id;
      L.dia = { ped: 1600, cat: 1815, btn: 1868 };
      L.steps.push({ t: 'eye' }); L.steps.push({ t: 'swap' }); L.steps.push({ t: 'run' });
      L.run = { x0: 1960, end: 5890, cps: [1960, 3240, 4600] };
      L.len = 6200;
    }
    if (k < 3) L.steps.push({ t: 'end', x: L.len - 60 });
    return L;
  }

  /* ---------- state ---------- */
  function room(st, def, k) {
    st.k = k; st.L = build(k);
    st.mirId = 0; st.runId = 1; // (fixed jobs)
    st.rc = { zaps: 0 }; st.gold = false; st.cp = null; st.coin = null; st.dark = 0; st.wave = null; st.runCp = 0; st.slow = 0; st.segStart = G.time; st.state = 'go'; st.endT = 0;
    st.got = st.L.cases.map(() => false);
    st.dia = st.L.dia ? { open: 0, up: 0, swap: 0, lift: 0, swapped: false, cat: 0 } : null;
    st.eye = st.L.eye ? { on: false, down: 0, n: 0, hold: 0, ph: 'rest', t: 0, tgt: 1, x: 1600, y: CH + 90, tx: 1600, ty: 30, hurt: 0, dead: 0, blink: 0 } : null;
    place(st, false);
    K.fx(st);
    K.actLabels(['mirror', 'grab'], 'grab'); st.irisIn = 0; st.irisOut = 1;
    if (k === 0) st.radioDue = 0.5;
  }
  function place(st, atCp) {
    const L = st.L, x0 = atCp && st.cp ? st.cp.x : 90;
    st.ag = [0, 1].map(id => ({ id, x: x0 + (id === st.runId ? 40 : 0), y: 0, vy: 0, vx: 0, ground: true, face: 1, duck: false, slideT: 0, slideCD: 0,
      mirror: false, tilt: 2, inv: 0, frizz: 0, step: atCp && st.cp ? st.cp.step : 0, prevUp: false, prevDown: false, prevAct: false, onTile: -1, tileT: 0, walkT: 0, trip: 0, flat: 0, lever: false }));
    st.T = 0; st.alarm = 0; st.coin = null; st.shut = null; st.trap = {}; st.sunk = {};
    if (!atCp || !st.cp) {
      for (const c of L.curt) c.off = false;
      for (const d of L.doors) { d.latched = false; d.open = false; }
      for (const g of L.grids) { g.latched = false; g.off = false; }
      for (const w of L.wm) w.n = 0;
      for (const e of L.em) e.dead = false;
    } else {
      // things past the checkpoint reset; things before it stay done
      for (const c of L.curt) if (c.x0 > st.cp.x) c.off = false;
      for (const d of L.doors) if (d.x > st.cp.x) { d.latched = false; d.open = false; }
      for (const g of L.grids) if (g.xa > st.cp.x) { g.latched = false; g.off = false; }
      for (const w of L.wm) if (w.x > st.cp.x && !w.fixed) w.n = 0;
      for (const e of L.em) if (e.x > st.cp.x) e.dead = false;
    }
    if (st.dia && !st.dia.swapped) { st.dia.swap = 0; st.dia.lift = 0; }
    if (st.eye && !st.eye.dead) Object.assign(st.eye, { hold: 0, ph: 'rest', t: 0, tgt: 1 });
    for (const q of L.rcv) if (q.lid != null) q.lid = 1;
    if (st.eye) L.em[L.eye.em].on = false;
    st.camX = clamp(x0 - 300, 0, L.len - W); frame(st, 0, true);
    st.prevMir = [false, false];
    trace(st);
  }

  /* ---------- the beams ---------- */
  function emOn(st, e, T) {
    if (e.dead) return false;
    if (e.kind === 'blink') { const c = (T + e.ph) % (S.blinkOn + S.blinkOff); return c < S.blinkOn; }
    if (e.kind === 'trap') return (st.trap[e.id] || 0) > 0;
    if (e.kind === 'eye') return !!e.on;
    if (e.feeds && e.feeds.curt != null && st.L.curt[e.feeds.curt].off) return false;
    return true;
  }
  // how far into the hum before a blinker comes on (0 = not humming)
  function humOf(st, e, T) {
    if (e.kind !== 'blink') return 0;
    const c = (T + e.ph) % (S.blinkOn + S.blinkOff), hum = st.gold ? S.goldHum : S.hum;
    const left = S.blinkOn + S.blinkOff - c;
    return c >= S.blinkOn && left < hum ? 1 - left / hum : 0;
  }
  function emAng(e, T) {
    if (e.kind === 'sweep') return -Math.PI / 2 + (Math.PI / 2) * Math.cos(TAU * (T / e.per) + e.ph);
    return e.ang;
  }
  const boxOf = (st, a) => {
    if (a.mirror) { const w = st.gold ? S.goldMirW : S.mirW; return { x0: a.x - w, x1: a.x + w, y0: a.y, y1: a.y + S.mirH, mir: true }; }
    const h = a.slideT > 0 ? S.hSlide : a.duck ? S.hDuck : S.hStand;
    return { x0: a.x - S.hw, x1: a.x + S.hw, y0: a.y, y1: a.y + h };
  };
  // the ray from (ox, oy) along angle ang: the nearest thing it meets. ag: the agents' boxes (null to skip)
  function cast(st, ox, oy, ang, maxL, boxes, skip) {
    const dx = Math.cos(ang), dy = Math.sin(ang), L = st.L;
    let best = maxL, hit = { t: 'air' };
    const consider = (t, h) => { if (t > 0.5 && t < best) { best = t; hit = h; } };
    if (dy < -1e-6) consider((0 - oy) / dy, { t: 'floor' });
    if (dy > 1e-6) consider((CH - oy) / dy, { t: 'ceil' });
    if (Math.abs(dx) > 1e-6) {
      for (const d of L.doors) if (!d.open) { const t = (d.x - ox) / dx, y = oy + dy * t; if (y >= 0 && y <= CH) consider(t, { t: 'door' }); }
      for (const wx of [0, L.len]) { const t = (wx - ox) / dx; consider(t, { t: 'wall' }); }
    }
    const circ = (cx, cy, r, h) => {
      const fx = ox - cx, fy = oy - cy, b = fx * dx + fy * dy, c = fx * fx + fy * fy - r * r, disc = b * b - c;
      if (disc >= 0) { const t = -b - Math.sqrt(disc); consider(t, h); }
    };
    for (const r of L.rcv) if (!(r.eye && st.eye.n < 3)) circ(r.x, r.y, r.r, { t: 'rcv', id: r.id });
    for (const w of L.wm) if (skip !== 'wm' + w.id) circ(w.x, w.y, 9, { t: 'wm', id: w.id });
    for (const c of L.curt) { const e = L.em[c.src]; if (e.feeds) circ(e.x, 6, 7, { t: 'power', id: c.id }); }
    if (boxes) for (const bx of boxes) {
      if (!bx || skip === 'a' + bx.id) continue;
      // ray against an axis box (slab method)
      let t0 = -1e9, t1 = 1e9;
      for (const [o, d, lo, hi] of [[ox, dx, bx.x0, bx.x1], [oy, dy, bx.y0, bx.y1]]) {
        if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { t0 = 1e9; break; } continue; }
        let a = (lo - o) / d, b = (hi - o) / d; if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, b);
      }
      if (t0 <= t1 && t1 > 0.5) consider(Math.max(t0, 0.6), { t: 'ag', id: bx.id, mir: bx.mir });
    }
    return { t: best, x: ox + dx * best, y: oy + dy * best, hit };
  }
  // traces every beam: the polylines to draw, which lenses are lit, which agents a beam reaches, which curtains are fed
  function traceAt(st, T, boxes) {
    const L = st.L, out = { lines: [], lit: new Set(), hits: [], fed: new Set(), caught: new Set() };
    for (const e of L.em) {
      if (!emOn(st, e, T)) continue;
      let ox = e.x, oy = e.y, ang = emAng(e, T), len = e.len, skip = null;
      const pts = [[ox, oy]]; let won = false, turn = 0; // (won: it lands in a lens. turn: the first point after a mirror)
      for (let bounce = 0; bounce < 6; bounce++) {
        const r = cast(st, ox, oy, ang, len, boxes, skip);
        pts.push([r.x, r.y]);
        const h = r.hit;
        if (h.t === 'rcv') { const q = L.rcv[h.id]; if (!(q.lid > 0.4)) { out.lit.add(h.id); won = true; } break; }
        if (h.t === 'power') { out.fed.add(h.id); break; }
        if (h.t === 'wm') { const w = L.wm[h.id]; ox = w.x; oy = w.y; pts[pts.length - 1] = [ox, oy]; ang = w.notch[w.n]; skip = 'wm' + w.id; len = 3000; turn = turn || pts.length - 1; continue; }
        if (h.t === 'ag') {
          if (h.mir) {
            const a = st.ag[h.id]; out.caught.add(e.id);
            turn = turn || pts.length - 1; ox = r.x; oy = r.y; ang = a.face > 0 ? TILT[a.tilt] : Math.PI - TILT[a.tilt]; skip = 'a' + h.id; len = 3000;
            out.flash = out.flash || []; out.flash.push(h.id);
            continue;
          }
          out.hits.push({ id: h.id, em: e.id });
          break;
        }
        break;
      }
      out.lines.push({ e: e.id, pts, hum: 0, won, turn });
    }
    // humming blinkers (drawn faint)
    for (const e of L.em) if (!emOn(st, e, T) && humOf(st, e, T) > 0) {
      const r = cast(st, e.x, e.y, emAng(e, T), e.len, null, null);
      out.lines.push({ e: e.id, pts: [[e.x, e.y], [r.x, r.y]], hum: humOf(st, e, T) });
    }
    return out;
  }
  const liveBoxes = st => st.ag.map(a => a.inv > 0 && !a.mirror ? null : Object.assign(boxOf(st, a), { id: a.id }));
  function trace(st) {
    st.tr = traceAt(st, st.T, liveBoxes(st));
    const L = st.L;
    for (const d of L.doors) d.open = d.latched || d.rcv.every(r => st.tr.lit.has(r));
    // a door that opened changes the rays: trace once more so beams pass the open door this step
    st.tr = traceAt(st, st.T, liveBoxes(st));
    for (const c of L.curt) c.on = !c.off && st.tr.fed.has(c.id);
    for (const g of L.grids) g.off = g.latched || st.tr.lit.has(g.rcv);
  }
  // the moving grids' x now
  const gridX = (g, T) => g.xa + (g.xb - g.xa) * (0.5 - 0.5 * Math.cos(TAU * T / g.per));
  // the curtains, grids and trap tiles that would zap a box at time T (bars, not rays)
  function barHit(st, b, T, gridT) {
    const L = st.L;
    for (const c of L.curt) if (c.on && b.x1 > c.x0 && b.x0 < c.x1) return 'curtain';
    for (const g of L.grids) if (!g.off) { const gx = gridX(g, gridT == null ? T : gridT); if (b.x1 > gx - g.w / 2 && b.x0 < gx + g.w / 2) return 'grid'; }
    return null;
  }

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.L) return;
    K.track(st);
    st.waiting = st.state === 'go' && K.idle(st, dt, S.idleWait);
    const go = st.state === 'go' || st.state === 'run', live = G.introT <= 0 && !st.waiting && go;
    st.clock += dt; if (st.irisOut > 0 && G.introT <= 0) st.irisOut = Math.max(0, st.irisOut - dt * 2.2);
    if (live) {
      st.T += dt;
      if (st.radioDue != null && (st.radioDue -= dt) <= 0) { st.radioDue = null; K.control(st, K.STORY.spyvault); }
      const slow = st.slow > 0 ? 0.35 : 1; if (st.slow > 0) st.slow -= dt;
      for (const a of st.ag) agent(st, a, dt * slow);
      if (st.state === 'run') runStep(st, dt * slow);
      else {
        tiles(st, dt);
        if (st.eye) eyeStep(st, dt);
        trace(st);
        zaps(st);
        buttons(st);
        progress(st);
        shutter(st, dt);
        if (st.L.coin) coinStep(st, dt);
        if (st.dia) diamond(st, dt);
        st.alarm = Math.max(0, st.alarm - S.drain * dt);
        if (st.alarm >= 100) lockdown(st);
        if (st.state === 'go' && st.k < 3 && st.ag.every(a => a.x >= st.L.len - 90)) { st.state = 'end'; st.endT = 0; st.stats.roomT[st.k] = G.time - st.segStart; Sfx.play('spySting'); if (st.coin) coinJam(st); }
      }
    } else if (st.state === 'lock') {
      st.endT += dt; for (const s of st.slams || []) { const was = s.t; s.t += dt * 5; if (was < 1 && s.t >= 1) Sfx.play('spyvaultShutterSlam'); } st.irisIn = clamp((st.endT - 0.45) / 0.45, 0, 1);
      if (st.endT > S.lockT) { place(st, true); st.state = 'go'; st.irisIn = 0; st.irisOut = 1; st.slams = null; }
    } else if (st.state === 'end') {
      st.endT += dt; for (const a of st.ag) { a.mirror = false; a.duck = false; a.slideT = 0; a.face = 1; a.vx = 190; a.x += 190 * dt; if (!a.ground) { a.vy -= S.grav * dt; a.y = Math.max(0, a.y + a.vy * dt); a.ground = a.y <= 0; } }
      st.irisIn = clamp((st.endT - 0.5) / 0.6, 0, 1); if (st.coin) { const c = st.coin, e = st.L.len - 170; if (c.x < e) { c.x = Math.min(e, c.x + 420 * dt); c.rot += 420 * dt / S.coinR; if (c.x >= e) { Sfx.play('spyvaultCoinJam'); Lens.kick(16, 6); } } else c.jam += dt; }
      if (st.endT > 1.25) nextRoom();
    } else if (st.state === 'cat') catStep(st, dt);
    else if (st.state === 'leap') leapStep(st, dt);
    K.tickControl(st, dt);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    for (const a of st.ag) { if (a.frizz > 0) a.frizz -= dt; if (a.inv > 0) a.inv -= dt; }
    if (st.k === 2) { const on = st.L.lightsAt && st.state === 'go' && st.ag.some(a => a.x > st.L.lightsAt) && !st.L.doors[0].open && !st.L.doors[0].latched; if (on && !st.darkOn) { st.darkOn = true; Sfx.play('spyvaultPuff'); } else if (!on && st.darkOn) { st.darkOn = false; Sfx.play('spyvaultBlinkHum'); } st.dark += (on ? dt : -dt) * 0.9; st.dark = clamp(st.dark, 0, 1); }
    camera(st, dt);
    K.tickFx(st, dt);
    mirrorOut(st);
  }
  function wants(id) {
    const i = G.players[id].input;
    return { x: (i.right ? 1 : 0) - (i.left ? 1 : 0), up: !!(i.jump || i.up), down: !!i.down, act: !!i.act };
  }
  const partnerOf = (st, a) => st.ag[1 - a.id];
  function agent(st, a, dt) {
    const w = wants(a.id), o = partnerOf(st, a), isMir = a.id === st.mirId;
    const upP = w.up && !a.prevUp, downP = w.down && !a.prevDown;
    a.prevUp = w.up; a.prevDown = w.down;
    if (a.slideCD > 0) a.slideCD -= dt;
    let vx = 0;
    if (st.state === 'run' || a.flat > 0) { runAgent(st, a, w, upP, downP, dt); return; }
    if (isMir) {
      const was = a.mirror;
      a.mirror = w.act && a.ground;
      if (a.mirror && !was) { a.tilt = 2; a.face = 1; Sfx.play('spyvaultMirrorUp'); } // (the mirror always goes up facing into the vault, so the tilt names mean what they say)
      if (a.mirror) {
        if (upP) { a.tilt = Math.min(4, a.tilt + 1); Sfx.play('spyvaultMirrorTilt'); }
        if (downP) { a.tilt = Math.max(0, a.tilt - 1); Sfx.play('spyvaultMirrorTilt'); }
        vx = w.x * S.slow;
      } else {
        vx = w.x * S.walk;
        if (w.x) a.face = w.x;
        if (upP && a.ground) { a.vy = S.jumpV; a.ground = false; Sfx.play('spyvaultJump'); }
      }
      a.duck = false;
    } else {
      a.mirror = false;
      if (a.slideT > 0) { a.slideT -= dt; vx = a.face * S.slideV; if (a.slideT <= 0) { a.slideCD = S.slideCD; a.duck = w.down && a.ground; } } // (a slide that ends under a beam stays low while duck is held)
      else {
        a.duck = w.down && a.ground;
        if (w.x) a.face = w.x;
        if (downP && a.ground && w.x && a.slideCD <= 0) { a.slideT = S.slideT; a.duck = false; vx = a.face * S.slideV; Sfx.play('spyvaultSlide'); }
        else vx = w.x * (a.duck ? S.crawl : S.run);
        if (upP && a.ground && !a.duck) { a.vy = S.jumpV; a.ground = false; Sfx.play('spyvaultJump'); }
      }
      // grab or press
      if (w.act && !a.prevAct) runnerAct(st, a);
    }
    a.prevAct = w.act;
    // move along x: leash, the hall's ends, shut doors
    let nx = a.x + vx * dt;
    if (Math.abs(nx - o.x) > S.leash && Math.abs(nx - o.x) > Math.abs(a.x - o.x)) { nx = a.x; if (G.time - (a.leashT || 0) > 1.5) { a.leashT = G.time; word(st, a.x, FY - 84, 'Wait for ' + NAMES[o.id] + '!', '#ffffff', 16); } }
    nx = clamp(nx, st.eye && st.eye.on ? st.L.eye.x0 : 20, st.L.eye ? st.L.eye.x1 : st.L.len - 20);
    for (const d of st.L.doors) if (!d.open) {
      if (a.x <= d.x - S.hw && nx > d.x - S.hw) nx = d.x - S.hw;
      if (a.x >= d.x + S.hw && nx < d.x + S.hw) nx = d.x + S.hw;
    }
    a.vx = (nx - a.x) / dt; a.x = nx;
    if (Math.abs(a.vx) > 5 && a.ground) { a.walkT += dt; if (a.walkT > 0.28) { a.walkT = 0; Sfx.play(a.slideT > 0 ? 'spyvaultSlide' : 'spyvaultStepTap'); } }
    // up and down
    if (!a.ground) { a.vy -= S.grav * dt; a.y += a.vy * dt; if (a.y <= 0) { a.y = 0; a.vy = 0; a.ground = true; } }
  }
  function runnerAct(st, a) {
    const L = st.L;
    // a case
    for (let i = 0; i < L.cases.length; i++) if (!st.got[i] && Math.abs(a.x - L.cases[i].x) < 24) {
      st.got[i] = true; st.loot++; st.lootGot[st.k] = (st.lootGot[st.k] || 0) + 1; st.stats.cards++;
      Sfx.play('spyIntel'); Sfx.play('spyvaultCaseOpen');
      A().fx(st, L.cases[i].x, FY - 52, (X, Y) => { FX.glint(X, Y, '#fff6c8', 16); FX.sparks(X, Y, 9, '#ffe9a0'); FX.ring(X, Y, 30, '#fff1c0', 3); });
      return;
    }
    // a button
    for (const b of L.btns) if (Math.abs(a.x - b.x) < 22) {
      const d = b.does;
      if (d.turn != null) { const wm = L.wm[d.turn]; wm.n = (wm.n + 1) % wm.notch.length; Sfx.play('spyvaultMirrorTurn'); A().fx(st, wm.x, FY - wm.y, (X, Y) => FX.ring(X, Y, 26, '#fff1c0', 3)); }
      else if (!b.done) {
        b.done = true; st.doneT = G.time; Sfx.play('spyvaultButtonClunk');
        if (d.latch === 'curt') { L.curt[d.id].off = true; L.em[L.curt[d.id].src].dead = true; }
        if (d.latch === 'door') { L.doors[d.id].latched = true; for (const s of L.steps) if (s.target && s.target.door === d.id) L.em[s.feed].dead = true; }
        if (d.latch === 'grid') { L.grids[d.id].latched = true; for (const s of L.steps) if (s.target && s.target.grid === d.id) L.em[s.feed].dead = true; }
        st.stats.latched++;
        A().fx(st, b.x, FY - 8, (X, Y) => { FX.ring(X, Y, 40, '#8fe3b0', 4); FX.sparks(X, Y, 8, '#8fe3b0'); }); Lens.punch(0.03);
      }
      return;
    }
  }
  function buttons(st) {
    // a fresh catch: the mirror flashes and a ping
    for (const a of st.ag) {
      const c = st.tr.flash && st.tr.flash.includes(a.id);
      if (c && !st.prevMir[a.id]) { Sfx.play('spyvaultMirrorPing'); st.stats.bent++; }
      st.prevMir[a.id] = c;
    }
    const lit = st.tr.lit.size;
    if (lit > (st.litN || 0)) { Sfx.play('spyvaultReceiverChime'); st.stats.lit += lit - (st.litN || 0); }
    st.litN = lit;
    for (const d of st.L.doors) { if (d.open !== d.was) Sfx.play(d.open ? 'spyvaultDoorOpen' : 'spyvaultDoorShut'); d.was = d.open; }
  }
  function tiles(st, dt) {
    for (const id in st.trap) if (st.trap[id] > 0) st.trap[id] -= dt;
    for (const a of st.ag) {
      let on = -1;
      if (a.ground && a.slideT <= 0) st.L.tiles.forEach((tl, i) => { if (a.x > tl.x0 && a.x < tl.x1) on = i; });
      if (on !== a.onTile) { a.onTile = on; a.tileT = 0; }
      if (on >= 0) {
        a.tileT += dt;
        if (a.tileT > S.tileT && !st.sunk[on]) {
          const tl = st.L.tiles[on]; st.sunk[on] = 1.2; st.trap[tl.trap] = S.trapT;
          Sfx.play('spyvaultTileSink'); Sfx.play('spyvaultSweepWhirr');
        }
      }
    }
    for (const i in st.sunk) if (st.sunk[i] > 0) st.sunk[i] -= dt;
  }
  function zaps(st) {
    if (st.state !== 'go') return;
    const hitIds = new Set(st.tr.hits.map(h => h.id));
    for (const a of st.ag) if (a.inv <= 0 && !hitIds.has(a.id) && barHit(st, boxOf(st, a), st.T)) hitIds.add(a.id);
    for (const id of hitIds) zap(st, st.ag[id]);
  }
  function zap(st, a) {
    if (a.inv > 0) return;
    a.inv = S.zapInv; a.frizz = S.frizz; a.mirror = false; a.slideT = 0; a.lever = false;
    let hx = Math.max(20, a.x - S.hop);
    for (const d of st.L.doors) if (!d.open && a.x >= d.x + S.hw && hx < d.x + S.hw) hx = d.x + S.hw; // (never knocked back through a shut door)
    a.x = hx; a.vy = 220; a.ground = false; a.y = Math.max(a.y, 1);
    st.alarm = Math.min(100, st.alarm + S.alarmZap); st.stats.zaps++; st.rc.zaps++;
    Sfx.play('spyvaultZapBuzz'); Sfx.play('spyvaultShutterRumble');
    A().fx(st, a.x, FY - 26 - a.y, (X, Y) => { FX.flash(X, Y, 60, '#ffd0c8'); FX.sparks(X, Y, 16, '#ff8a7a'); FX.ring(X, Y, 44, '#ff5a4a', 4); FX.word('Zap!', X, Y - 40, '#ffd0c8', 24); }); Lens.kick(-7, 4); rumble(a.id, 0.7, 160);
    const minX = Math.min(st.ag[0].x, st.ag[1].x);
    if (st.coin || st.eye && st.eye.on) { /* (these have their own danger) */ }
    else if (!st.shut) st.shut = { x: Math.max(0, Math.min(st.camX - 20, minX - 260)), t: 0 }; else st.shut.t = 0;
    if (!st.gold && st.rc.zaps >= 3 && K.both(st)) { st.gold = true; K.goldHelp(st, 'Gold mirror! Bigger, and the shutter is slower.'); }
  }
  function shutter(st, dt) {
    const sh = st.shut;
    if (!sh || st.state !== 'go') return;
    sh.t += dt;
    if (sh.t < S.shutT) {
      sh.x += S.shutV * (st.gold ? S.goldShut : 1) * dt;
      if (st.ag.some(a => a.x - S.hw <= sh.x)) lockdown(st);
    } else { sh.x -= 260 * dt; if (sh.x < st.camX - 80) st.shut = null; }
  }
  function lockdown(st) {
    if (st.state !== 'go') return;
    st.state = 'lock'; st.endT = 0; st.stats.locks++; st.shut = null;
    Sfx.play('spyAlarm'); Sfx.play('spyvaultShutterSlam'); Lens.kick(0, 14); K.msg(st, '', '#ffffff', 0.01);
    st.slams = [0, 1, 2, 3, 4].map(i => ({ x: (i + 0.5) * W / 5 + st.camX, t: -i * 0.05 })); // steel comes down all over the hall
  }
  // each agent's step on the route, and the checkpoint
  function progress(st) {
    const L = st.L, R = L.steps;
    for (const a of st.ag) {
      let n = a.step;
      while (n < R.length - 1 && stepDone(st, a, R[n])) n++;
      a.step = n;
    }
    for (const c of L.cps) if ((!st.cp || st.cp.i < c.i) && st.ag.every(a => a.x >= c.x - 10 && a.step >= c.step)) { st.cp = c; Sfx.play('spyvaultCheckpoint'); A().fx(st, c.x, FY - 60, (X, Y) => { FX.ring(X, Y, 70, '#8fe3b0', 5); FX.word('Checkpoint', X, Y - 50, '#8fe3b0', 18); }); }
  }
  function stepDone(st, a, s) {
    const isRun = a.id === st.runId, o = partnerOf(st, a);
    if (s.t === 'case') return isRun ? st.got[s.i] || a.x > s.x + 60 : a.x > s.x - 40;
    if (s.t === 'pose' || s.t === 'time' || s.t === 'tiles') return a.x > s.x1 + 14 && !a.mirror;
    if (s.t === 'turn') return st.L.wm[s.wm].n === s.want;
    if (s.t === 'hold') {
      const b = s.btn != null ? st.L.btns[s.btn] : null;
      if (isRun) return b ? b.done : a.x > s.x1 + 14;
      return (b ? b.done : o.x > s.x1 + 14) && a.x > (b ? s.spot + 20 : s.x1 + 14) && !a.mirror;
    }
    if (s.t === 'eye') return st.eye.dead > 0 && st.dia.up >= 1;
    if (s.t === 'swap') return st.dia.swapped;
    return false;
  }

  /* ---------- the giant coin (Coin Room) ---------- */
  function coinStep(st, dt) {
    const L = st.L, c = st.coin;
    if (!c) {
      if (st.cp && st.cp.coin && st.ag.every(a => a.x > L.coin.at)) { st.shut = null; st.coin = { x: Math.min(st.ag[0].x, st.ag[1].x) - 330, rot: 0, t: 0, jam: 0 }; Sfx.play('spyvaultCoinLoose'); HUD.chapter('Run!', ''); for (const p of G.players) rumble(p.id, 0.5, 500); }
      return;
    }
    c.t += dt; const back = Math.min(st.ag[0].x, st.ag[1].x), gap = back - c.x, v = (c.t < 0.6 ? c.t / 0.6 : 1) * clamp(S.coinV + (gap - 230) * 0.3, S.coinV * 0.86, 200) * (st.gold ? 0.9 : 1);
    c.x += v * dt; c.rot += v * dt / S.coinR; c.boom = (c.boom || 0) + v * dt;
    if (c.boom > 74) { c.boom = 0; Sfx.play('spyvaultCoinRoll'); Lens.kick(0, 4); A().fx(st, c.x, FY, (X, Y) => { FX.dust(X, Y, -1, 4, 'rgba(255,214,120,0.5)'); FX.shards(X + 40, Y - 4, 3, ['#ffd860', '#d99a2a', '#fff0a8'], 220); }); }
    for (const a of st.ag) if (a.x < c.x + S.coinR * 0.55 && !a.flat) { // rolled flat: a second later they're back at the start of the chase
      a.flat = 1; a.mirror = false; st.stats.flat++; Sfx.play('spyvaultSquash'); Lens.kick(0, 10); hitStop(0.07); A().fx(st, a.x, FY - 10, (X, Y) => { FX.word('Splat!', X, Y - 60, '#ffe9a0', 28); FX.dust(X, Y, 0, 9); }); lockdown(st);
    }
  }
  function coinJam(st) { st.coin.x = Math.max(st.coin.x, st.L.len - 330); }

  /* ---------- the Diamond Room: the Eye ---------- */
  function eyeStep(st, dt) {
    const E = st.eye, L = st.L, q = L.eye, e = L.em[q.em], pl = st.ag[0], bo = st.ag[1];
    if (E.dead > 0) { E.dead += dt; e.on = false; bo.lever = false; return; }
    if (!E.on) { if (st.ag.every(a => a.x > q.x0 + 30)) { E.on = true; E.t = 0; E.ph = 'in'; st.shut = null; Sfx.play('spyvaultEyeIn'); HUD.chapter('The Eye', ''); } else return; }
    if (E.ph === 'in') { E.t += dt; E.down = 1 - Math.pow(1 - clamp(E.t / 1.2, 0, 1), 3); if (E.t >= 1.3) { E.ph = 'rest'; E.t = 0; E.tgt = 1; Sfx.play('spyvaultEyeBlink'); Lens.kick(0, 7); } }
    E.blink = Math.max(0, E.blink - dt * 4); E.hurt = Math.max(0, E.hurt - dt * 2.4);
    // it slides along its rail to look at whoever it is after
    const tg = st.ag[E.tgt], over = E.n >= 3 && E.tgt === 0, wantX = clamp(tg.x + (over ? 0 : (tg.x < 1555 ? 150 : -150)), 1330, 1800); if (E.ph !== 'fire' && E.ph !== 'in') E.x += clamp(wantX - E.x, -1, 1) * Math.min(Math.abs(wantX - E.x), dt * 240);
    E.y = CH + 90 - (CH + 90 - S.eyeY) * E.down + Math.sin(st.clock * 1.9) * 3 * E.down;
    // the lever: Bo holds it, the lid of the lit lens (at the end the Eye's own) goes up
    const lx = q.lever[E.n], w = G.players[1].input; bo.lever = !!w.act && Math.abs(bo.x - lx) < 24 && bo.ground && bo.inv <= 0 && bo.slideT <= 0;
    if (bo.lever !== E.was) { Sfx.play(bo.lever ? 'spyvaultLever' : 'spyvaultDoorShut'); E.was = bo.lever; }
    for (const r of L.rcv) if (r.lid != null) { const open = bo.lever && r.id === E.n; r.lid = clamp(r.lid + (open ? -dt * 5 : dt * 4), 0, 1); if (r.eye) { r.x = E.x; r.y = E.y; } }
    e.x = E.x; e.y = E.y; e.on = false;
    if (E.ph === 'in') return;
    const k = (st.gold ? 1.25 : 1) * (E.n >= 3 ? 1.1 : 1 - E.n * 0.07); E.t += dt;
    if (E.ph === 'rest') { if (E.t > S.eyeRest) { E.ph = 'wind'; E.t = 0; E.tgt = 1 - E.tgt; Sfx.play('spyvaultEyeWind'); } }
    else if (E.ph === 'wind') {
      if (E.t < S.eyeWind * k - S.eyeLock) { E.tx = tg.x; E.ty = 34; } else if (!E.locked) { E.locked = true; Sfx.play('spyvaultEyeLock'); }
      if (E.t > S.eyeWind * k) { E.ph = 'fire'; E.t = 0; E.locked = false; Sfx.play('spyvaultEyeFire'); Lens.kick(0, 6); Lens.punch(0.03); }
    } else if (E.ph === 'fire') { e.on = true; if (E.t > S.eyeFire * (E.n >= 3 ? 1.6 : 1)) { E.ph = 'rest'; E.t = 0; E.blink = 1; } }
    e.ang = Math.atan2(E.ty - E.y, E.tx - E.x);
    // the beam in the lens
    if (st.tr.lit.has(E.n)) {
      E.hold += dt; const r = L.rcv[E.n]; if (Math.random() < 0.5) A().fx(st, r.x, FY - r.y, (X, Y) => FX.sparks(X, Y, 2, r.eye ? '#ffd36b' : '#8fffbf'));
      if (E.hold >= (E.n >= 3 ? S.lensT * 1.7 : S.lensT)) lensDone(st, r);
    } else E.hold = Math.max(0, E.hold - dt * 0.2);
  }
  function lensDone(st, r) {
    const E = st.eye; E.n++; E.hold = 0; E.hurt = 1; E.ph = 'rest'; E.t = -0.5; E.tgt = 0; st.L.em[st.L.eye.em].on = false; Lens.punch(0.08); hitStop(0.06); Lumen.flash('#ffe9b0', 0.4); st.stats.lit++;
    A().fx(st, r.x, FY - r.y, (X, Y) => { FX.ring(X, Y, 90, '#8fffbf', 7); FX.sparks(X, Y, 24, '#c9ffe0'); });
    if (E.n < 4) { Sfx.play('spyvaultCageOpen'); Sfx.play('spyvaultPetal'); return; }
    // the Eye bursts
    E.dead = 0.001; st.slow = 0.7; Sfx.play('spyvaultEyeBurst'); Lens.kick(0, 26); hitStop(0.12); Lumen.flash('#ffd0a0', 0.55); for (const p of G.players) rumble(p.id, 1, 500);
    A().fx(st, E.x, FY - E.y, (X, Y) => { FX.boom(X, Y, 1.7); FX.shards(X, Y, 30, ['#8b99a4', '#dfe9ee', '#ff5a4a', '#3a444c'], 460); FX.ring(X, Y, 200, '#ffd0a0', 9); });
  }

  /* ---------- the Sunrise Diamond, the cat, the leap ---------- */
  const lifting = (st, a) => Math.abs(a.x - st.L.dia.ped) < 46 && !!G.players[a.id].input.act && a.ground;
  function diamond(st, dt) {
    const D = st.dia, dd = st.L.dia, E = st.eye, goal = E.dead > 0 ? 1 : E.n * 0.17;
    D.open += clamp(goal - D.open, -dt, dt * 0.8);
    if (E.dead > 0.9) { const was = D.up; D.up = Math.min(1, D.up + dt * 0.9); if (!was) Sfx.play('spyvaultReveal'); }
    if (D.up < 1 || D.swapped) return;
    const p = lifting(st, st.ag[0]), b = lifting(st, st.ag[1]); D.lift = clamp(D.lift + (p ? dt * 4 : -dt * 5), 0, 1); D.pulled = b;
    if (p && b && D.lift > 0.8) {
      D.swap += dt; if (Math.floor(D.swap * 6) !== Math.floor((D.swap - dt) * 6)) Sfx.play('spyvaultNeedle');
      if (D.swap >= S.swapT) { D.swapped = true; st.state = 'cat'; st.endT = 0; D.cat = 0; st.stats.roomT[st.k] = G.time - st.segStart; Sfx.play('spyvaultSwapDone'); A().fx(st, dd.ped, FY - 74, (X, Y) => { FX.ring(X, Y, 80, '#ffe9a0', 6); FX.glint(X, Y, '#fff6c8', 40); FX.sparks(X, Y, 20, '#ffe9a0'); }); }
    } else if (D.swap > 0) { D.swap = 0; Sfx.play('spyvaultNeedleReset'); }
  }
  function catStep(st, dt) {
    const D = st.dia, at = t => D.cat < t && D.cat + dt >= t; if (at(0.7)) Sfx.play('spyvaultCatYawn');
    if (at(2.2)) { D.button = true; Sfx.play('spyvaultBigButton'); Lens.kick(0, 5); A().fx(st, st.L.dia.btn, FY - 44, (X, Y) => FX.ring(X, Y, 50, '#ff5a4a', 5)); }
    if (at(2.45)) { Sfx.play('spyAlarm'); HUD.chapter('Everybody out!', ''); }
    if (at(2.6)) Sfx.play('spyvaultDoorOpen');
    D.cat += dt; for (const a of st.ag) { a.mirror = false; a.duck = false; a.vx = 0; }
    if (D.cat > 2.75) { st.state = 'run'; st.runCp = 0; st.alarm = 100; startRun(st, true); }
  }

  /* ---------- the run: both of them run, jump and slide; the shutters come down behind them ---------- */
  // [x, what]: 'low' a beam at the ankles (jump) · 'mid' a beam at the waist (slide) · 'crate' (jump) · 'pipe' a fallen pipe at
  // head height (slide) · 'net' a guard with his net held high (slide under) · 'dive' a guard who dives across the floor (jump)
  const RUN = [[2240, 'crate'], [2470, 'mid'], [2680, 'low'], [2900, 'net'], [3130, 'crate'], [3440, 'pipe'], [3640, 'low'], [3800, 'low'], [4030, 'dive'], [4270, 'mid'], [4480, 'crate'], [4760, 'dive'], [4960, 'net'], [5130, 'low'], [5290, 'pipe'], [5480, 'crate'], [5640, 'mid']];
  const HAZ = { low: [-14, 14, 0, 12], mid: [-22, 22, 28, 90], crate: [-17, 17, 0, 27], pipe: [-20, 20, 29, 96], net: [-20, 20, 28, 96], dive: [-32, 26, 0, 20] };
  const needs = w => w === 'mid' || w === 'pipe' || w === 'net' ? 'slide' : 'jump';
  function startRun(st, first) {
    const x0 = first ? null : st.L.run.cps[st.runCp]; st.run2 = { t: 0, haz: RUN.map(([x, w]) => ({ x, w, hit: 0, by: [0, 0] })), gates: [] };
    if (!first) st.ag.forEach((a, i) => { Object.assign(a, { x: x0 + 40 + i * 34, y: 0, vy: 0, ground: true, slideT: 0, slideCD: 0, trip: 0, duck: false, mirror: false, face: 1, flat: 0 }); st.camX = clamp(x0 - 300, 0, st.L.len - W); });
    st.wave = Math.min(st.ag[0].x, st.ag[1].x) - (first ? 420 : 330); if (!first) frame(st, 0, true);
  }
  function runAgent(st, a, w, upP, downP, dt) {
    a.duck = false; a.mirror = false; a.prevAct = w.act;
    if (a.flat > 0) { a.vx = 0; return; }
    if (a.slideCD > 0) a.slideCD -= dt; if (a.trip > 0) a.trip -= dt;
    if (w.x) a.face = w.x;
    let v = w.x * S.runV * (a.trip > 0 ? 0.42 : 1);
    if (a.slideT > 0) { a.slideT -= dt; v = a.face * S.slideV * 0.94; if (a.slideT <= 0) { a.slideCD = 0.12; if (w.down && a.ground) a.duck = true; } }
    else if (w.down && a.ground) { if (downP && w.x && a.slideCD <= 0) { a.slideT = 0.62; v = a.face * S.slideV * 0.94; Sfx.play('spyvaultSlide'); } else { a.duck = true; v = w.x * S.crawl * 1.5; } }
    if (upP && a.ground && a.slideT <= 0) { a.vy = S.jumpV; a.ground = false; a.duck = false; Sfx.play('spyvaultJump'); }
    // the one behind catches up a little, so that nobody is left alone
    const o = partnerOf(st, a); if (o.x - a.x > 110 && v > 0) v *= 1.12; if (a.x - o.x > 300 && v > 0) v *= 0.8;
    a.vx = v; a.x = clamp(a.x + v * dt, 1240, st.L.len - 20);
    if (Math.abs(v) > 5 && a.ground) { a.walkT += dt; if (a.walkT > 0.17) { a.walkT = 0; if (a.slideT <= 0) Sfx.play('spyvaultStepTap'); A().fx(st, a.x - a.face * 8, FY - 2, (X, Y) => FX.dust(X, Y, -a.face, a.slideT > 0 ? 3 : 1)); } }
    if (!a.ground) { a.vy -= S.grav * dt; a.y += a.vy * dt; if (a.y <= 0) { a.y = 0; a.vy = 0; a.ground = true; } }
  }
  function runStep(st, dt) {
    const R = st.run2, L = st.L, back = Math.min(st.ag[0].x, st.ag[1].x), gap = back - st.wave; R.t += dt;
    st.wave += dt * (R.t < 0.5 ? 120 : clamp(S.waveV + (gap - 215) * 0.6, S.waveV * 0.85, 330) * (st.gold ? 0.92 : 1));
    // a shutter comes down every 170 px as the wave passes
    const g0 = Math.floor(st.wave / 170); if (g0 !== R.g0) { R.g0 = g0; if (g0 * 170 > 1900) { R.gates.push({ x: g0 * 170, t: 0 }); if (R.gates.length > 7) R.gates.shift(); Sfx.play('spyvaultShutterSlam'); Lens.kick(0, 5); A().fx(st, g0 * 170, FY, (X, Y) => { FX.dust(X, Y, 1, 6); FX.sparks(X, Y, 8, '#ffcf8a'); }); } }
    for (const g of R.gates) g.t += dt;
    for (const z of R.haz) {
      if (z.hit > 0) z.hit += dt; const [x0, x1, y0, y1] = HAZ[z.w]; if (z.w === 'dive' && back > z.x - 420) z.go = (z.go || 0) + dt;
      for (const a of st.ag) {
        const h = a.slideT > 0 ? S.hSlide : a.duck ? S.hDuck : S.hStand; if (a.x + 7 < z.x + x0 || a.x - 7 > z.x + x1) continue;
        if (a.y < y1 && a.y + h > y0 && !z.by[a.id] && a.inv <= 0) {
          z.by[a.id] = 1; a.trip = S.tripT; st.stats.trips++; const beam = z.w === 'low' || z.w === 'mid'; if (z.w === 'crate') z.hit = 0.001; if (beam) { a.frizz = S.frizz; Sfx.play('spyvaultZapBuzz'); } else Sfx.play('spyvaultTrip');
          Lens.kick(-6, 4); rumble(a.id, 0.6, 140); A().fx(st, a.x, FY - 20 - a.y, (X, Y) => { FX.hit(X, Y, { k: 0.8, col: beam ? '#ff8a7a' : '#ffe0a0' }); if (z.w === 'crate') FX.shards(X, Y, 14, ['#a8743e', '#7a5028', '#d8a868'], 300); FX.word(beam ? 'Zap!' : 'Oof!', X, Y - 40, '#ffffff', 20); });
        }
      }
    }
    if (st.runCp < 2 && back > L.run.cps[st.runCp + 1]) { st.runCp++; Sfx.play('spyvaultCheckpoint'); }
    if (st.ag.some(a => a.x < st.wave + 10)) { st.stats.locks++; Sfx.play('spyvaultShutterSlam'); st.state = 'lock2'; st.endT = 0; Lens.kick(-14, 8); return; }
    if (st.ag.every(a => a.x > L.run.end - 170)) { st.state = 'leap'; st.endT = 0; Sfx.play('spyvaultVentPop'); for (const a of st.ag) { a.lx = a.x; a.slideT = 0; a.duck = false; a.y = 0; a.ground = true; } }
  }
  // a run up the fallen shelf and a leap into the open vent, slowly at the top; the last shutter comes down on nothing
  function leapStep(st, dt) {
    const x1 = st.L.run.end, sl = st.endT > 0.62 && st.endT < 1.5 && !reduceMotion ? 0.45 : 1; st.endT += dt * sl; st.wave += (x1 - 130 - st.wave) * dt * 3;
    for (const a of st.ag) { const u = st.endT - a.id * 0.24, up = clamp(u / 0.55, 0, 1), f = clamp((u - 0.55) / 0.6, 0, 1); a.face = 1; a.vx = f > 0 ? 0 : 200; a.x = f > 0 ? x1 - 60 + 78 * f : a.lx + (x1 - 60 - a.lx) * up; a.y = f > 0 ? 70 + 178 * f + Math.sin(f * Math.PI) * 26 : Math.max(0, (a.x - (x1 - 150)) * 0.78); a.air = f > 0; a.gone = f >= 1; if (f > 0 && !a.leapt) { a.leapt = true; Sfx.play('spyvaultJump'); if (a.id === 0) Lens.punch(0.06); } }
    if (st.endT > 1.7 && !st.lastSlam) { st.lastSlam = true; Sfx.play('spyvaultShutterSlam'); Lens.kick(0, 12); }
    st.irisIn = clamp((st.endT - 1.9) / 0.6, 0, 1);
    if (st.endT > 1.75 && !st.cleared) { st.cleared = true; G.level.goal = { x: Lens.sx(x1 - st.camX), y: Lens.sy(200) }; levelClear(); }
  }

  /* ---------- camera and the engine bodies ---------- */
  function frame(st, dt, cut) {
    const a = st.ag, mid = (a[0].x + a[1].x) / 2, run = st.state === 'run' || st.state === 'leap', wantX = clamp(mid - W / 2 + (run ? 120 : 60), 0, st.L.len - W);
    if (cut) st.camX = wantX; else st.camX = K.lerp(st.camX, wantX, clamp(dt * (run ? 7 : 3.4), 0, 1));
    const p = a.map(q => [q.x - st.camX + (run ? 60 : q.face * 40), FY - 40 - q.y * 0.6]), E = st.eye; let z1 = 1.5, z0 = 1.02;
    for (const q of a) if (q.mirror) p.push([q.x - st.camX, 210]);
    if (st.coin) { p.push([st.coin.x + 40 - st.camX, 330]); z1 = 1.3; } else if (st.shut) p.push([Math.max(st.shut.x, st.camX) - st.camX, 330]);
    if (E && E.on && E.dead < 1) { p.push([E.x - st.camX, 200], [1430 - st.camX, 300], [1770 - st.camX, 300]); z1 = 1.25; }
    if (E && E.dead >= 1 && !run) { p.length = 0; p.push([1600 - st.camX, 300], [mid - st.camX, 390]); z1 = 1.62; }
    if (st.state === 'cat' && st.dia.cat > 0.4) { p.length = 0; p.push([1790 - st.camX, 390], [1860 - st.camX, 390]); z1 = 1.75; }
    if (run) { p.push([Math.max(40, st.wave - st.camX + 120), 330], [mid - st.camX + 250, 300]); z1 = 1.28; }
    if (st.state === 'leap') { p.length = 0; p.push([st.L.run.end - 40 - st.camX, 260], [mid - st.camX, 330]); z1 = 1.5; }
    if (st.state === 'end') z1 = 1.35;
    const f = Lens.fit(p, z0, z1, 190, 130); f.y = Math.min(f.y, st.state === 'cat' ? 380 : 338); if (cut) Lens.cut(f.z, f.x, f.y); else Lens.to(dt, f.z, f.x, f.y, run || st.state === 'cat' ? 2.8 : 1.7);
  }
  function camera(st, dt) {
    if (st.state === 'lock2') { st.endT += dt; st.irisIn = clamp((st.endT - 0.35) / 0.4, 0, 1); if (st.endT > 0.85) { st.state = 'run'; startRun(st, false); st.irisIn = 0; st.irisOut = 1; } }
    frame(st, dt);
  }
  function mirrorOut(st) {
    st.spyLook = st.ag.map(a => ({ frizz: a.frizz > 0 }));
    for (const a of st.ag) K.place(a.id, Lens.sx(a.x - st.camX), Lens.sy(FY - a.y));
    st.run = st.ag.map(a => ({ x: a.x, y: a.y, grounded: a.ground }));
  }

  /* ---------- what to do next (the prompts, the HUD and the computer brain read this) ---------- */
  function plan(st) {
    if (st.planMemo && st.planMemo.n === G.tickN && st.planMemo.k === st.k) return st.planMemo.p;
    const p = planNow(st);
    st.planMemo = { n: G.tickN, k: st.k, p };
    return p;
  }
  // will agent a be zapped walking from its x to x1 at speed v (pose: stand / duck), starting in `delay` s?
  function pathClear(st, a, x1, v, pose, delay, horizon) {
    const dir = Math.sign(x1 - a.x) || 1, dur = Math.min(horizon || 4, Math.abs(x1 - a.x) / v + 0.35);
    for (let t = 0; t <= dur + delay; t += 0.025) {
      const x = t < delay ? a.x : a.x + dir * Math.min(Math.abs(x1 - a.x) + 10, (t - delay) * v);
      const h = pose === 'duck' ? S.hDuck : S.hStand;
      const b = { x0: x - S.hw - 7, x1: x + S.hw + 7, y0: 0, y1: h + 5, id: a.id };
      const boxes = st.ag.map(q => q.id === a.id ? b : Object.assign(boxOf(st, q), { id: q.id }));
      const tr = traceAt(st, st.T + t, boxes);
      if (tr.hits.some(hh => hh.id === a.id)) return false;
      if (barHit(st, b, st.T + t)) return false;
    }
    return true;
  }
  // would lowering the mirror now zap anybody?
  function safeToLower(st, a) {
    const boxes = st.ag.map(q => Object.assign(q.id === a.id ? boxOf(st, Object.assign({}, q, { mirror: false })) : boxOf(st, q), { id: q.id }));
    for (const T of [st.T, st.T + 0.3]) { const tr = traceAt(st, T, boxes); if (tr.hits.length) return false; }
    return true;
  }
  function planNow(st) {
    const R = st.L.steps, out = { steps: R, ag: [], mir: st.mirId, run: st.runId };
    for (const a of st.ag) {
      const s = st.state === 'run' ? R[R.length - 1] : R[Math.min(a.step, R.length - 1)], isRun = a.id === st.runId, o = partnerOf(st, a);
      const P = { step: a.step, kind: s.t, to: null, pose: 'stand', mirror: false, tilt: null, act: false, why: 'go', jumpAt: null, wait: false, face: 1, hold: false };
      if (s.t === 'case') { P.to = s.x; if (isRun && Math.abs(a.x - s.x) < 14 && !st.got[s.i]) P.act = 'tap'; P.why = isRun ? 'case' : 'go'; }
      else if (s.t === 'end') P.to = s.x + (isRun ? 12 : -12);
      else if (s.t === 'pose') {
        P.to = s.x1 + 20;
        if (s.pose === 'jump') { P.jumpAt = (s.x0 + s.x1) / 2 - (isRun ? S.run : S.walk) * (S.jumpV / S.grav); P.why = 'jump'; }
        else if (isRun) { P.why = 'duck'; if (a.x > s.x0 - 26 && a.x < s.x1 + 14) P.pose = 'duck'; }
        else { P.why = 'shield'; if (a.x > s.x0 - 24 && a.x < s.x1 + 14) { P.mirror = true; P.tilt = 2; } else if (a.x >= s.x1 + 14 && a.mirror) P.mirror = !safeToLower(st, a); }
      } else if (s.t === 'time') {
        P.to = s.x1 + 20; P.why = 'time'; P.wx = s.wx;
      } else if (s.t === 'tiles') {
        P.to = s.x1 + 20; P.why = 'tiles';
        if (a.x < s.x0 - 4 && Object.values(st.trap).some(v => v > 0)) { P.to = s.x0 - 24; P.wait = true; }
      } else if (s.t === 'turn') {
        if (isRun) { P.to = s.x; P.why = 'turn'; if (Math.abs(a.x - s.x) < 12 && st.L.wm[s.wm].n !== s.want) P.act = 'tap'; }
        else { P.to = s.x - 60; P.why = 'wait'; P.wait = true; }
      } else if (s.t === 'hold') {
        const b = s.btn != null ? st.L.btns[s.btn] : null, open = holdOpen(st, s);
        P.target = s.target; P.spot = s.spot;
        if (isRun) {
          if (b && b.done) P.to = s.x1 + 20;
          else if (!open) { P.to = s.wait; P.why = 'waitOpen'; P.wait = true; }
          else { P.to = b ? b.x : s.x1 + 20; P.why = b ? 'button' : 'under'; if (b && Math.abs(a.x - b.x) < 12) P.act = 'tap'; }
        } else {
          const done = b ? b.done : o.x > s.x1 + 14;
          P.hold = true;
          if (!done || (st.doneT != null && G.time - st.doneT < 0.4)) {
            P.to = s.spot; P.why = 'hold';
            if (Math.abs(a.x - s.spot) < 18 || a.mirror) { P.mirror = true; P.tilt = s.tilt; }
          } else if (!b && a.x < s.x1 + 14) { P.to = s.x1 + 20; P.mirror = a.mirror || Math.abs(a.x - s.spot) < 14; P.tilt = s.tilt; P.why = 'through'; }
          else { P.to = s.x1 + 30; P.mirror = a.mirror && !safeToLower(st, a); P.tilt = s.tilt; P.why = 'follow'; }
          // never lower while the person is inside the path of that beam
          if (!P.mirror && a.mirror && !safeToLower(st, a)) P.mirror = true;
        }
      } else if (s.t === 'eye') {
        const E = st.eye, q = st.L.eye, n = Math.min(E.n, 3), hot = E.on && !E.dead && E.tgt === a.id && (E.ph === 'fire' || E.ph === 'wind' && E.t > S.eyeWind * 0.45);
        if (E.dead > 0 || !E.on) { P.to = E.dead > 0 ? st.L.dia.ped + (isRun ? 26 : -26) : q.x0 + (isRun ? 120 : 60); P.why = 'go'; }
        else if (isRun) {
          P.to = q.lever[n]; P.spot = P.to; P.why = 'lever'; if (Math.abs(a.x - P.to) < 14) P.act = true;
          if (hot && Math.abs(a.x - E.tx) < 40) { P.why = 'dodge'; P.act = false; const d = a.x > q.x1 - 70 ? -1 : a.x < q.x0 + 70 ? 1 : Math.sign(a.x - E.tx) || (E.x > a.x ? -1 : 1); P.to = clamp(E.tx + d * 74, q.x0 + 8, q.x1 - 8); P.dodge = E.ph === 'fire' || E.t > S.eyeWind * (st.gold ? 1.25 : 1) * (n >= 3 ? 1.1 : 1 - n * 0.07) - S.eyeLock; if (!P.dodge) { P.to = q.lever[n]; P.act = Math.abs(a.x - P.to) < 14; } }
          else if (E.ph === 'fire' && E.tgt === 1 && (E.tx - a.x) * (P.to - a.x) > 0 && Math.abs(P.to - a.x) > Math.abs(E.tx - a.x) - 30) { P.to = a.x; P.why = 'dodge'; }
        } else { P.to = n < 3 ? q.lens[n][0] : 1600; P.spot = P.to; P.why = 'aim'; P.target = n; if (hot || Math.abs(a.x - P.to) < 8 || a.mirror && E.ph === 'fire') { P.mirror = true; P.tilt = 2; } }
      } else if (s.t === 'swap') {
        P.to = st.L.dia.ped + (isRun ? 24 : -24); P.why = 'swap'; if (Math.abs(a.x - P.to) < 14) { P.act = true; P.mirror = false; }
      } else if (s.t === 'run') {
        P.to = st.L.len; P.why = 'run';
        if (st.state === 'run') for (const z of st.run2.haz) { const d = z.x - a.x; if (d < -40 || z.hit) continue; P.next = needs(z.w); P.nextD = d + HAZ[z.w][0]; break; }
      }
      out.ag[a.id] = P;
    }
    return out;
  }
  function holdOpen(st, s) {
    const L = st.L;
    if (!s.target) { const m = st.ag[st.mirId]; return m.mirror && st.tr.caught.has(s.feed) && Math.abs(m.x - s.spot) < 10 && m.tilt === s.tilt; }
    if (s.target.curt != null) return !L.curt[s.target.curt].on;
    if (s.target.door != null) return L.doors[s.target.door].open;
    if (s.target.grid != null) return L.grids[s.target.grid].off;
    return true;
  }

  /* ---------- drawing: the halls ---------- */
  const HALLS = ['gallery', 'coins', 'mirrors', 'diamond'], TOP = 160, RED = '#ff3f3a', GOLD = '#ffc24a', GREEN = '#5dff9a', NEXT = ['#c99a3c', '#3f6fae', '#2f8f9a', '#39434a'];
  const pics = () => SPY.halls.props, put = (key, x, y, box, fn, k) => Lens.pic('38p' + key, x, y, box, fn, k);
  function backdrop(st) {
    const L = st.L, ox = st.camX, V = Lens.view(), t = st.clock, Hs = SPY.halls;
    ctx.save(); Lens.apply(); ctx.fillStyle = '#0b1620'; ctx.fillRect(V.x - 2, V.y - 2, V.w + 4, V.h + 4);
    if (st.k === 0) { // the city outside the tall windows, with a searchlight looking for them
      const g = ctx.createLinearGradient(0, 150, 0, 400); g.addColorStop(0, '#0c2440'); g.addColorStop(0.6, '#2c5f7c'); g.addColorStop(1, '#7fb0b0'); ctx.fillStyle = g; ctx.fillRect(V.x, 150, V.w, 260);
      const px = ox * 0.12; ctx.fillStyle = '#fdf4da'; circle(700 - px, 228, 21); ctx.fill(); ctx.fillStyle = 'rgba(210,200,170,0.6)'; circle(693 - px, 223, 5); ctx.fill(); circle(707 - px, 235, 3.4); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [q, s] of [[260, 0.5], [820, 0.37]]) { const a = -1.57 + Math.sin(t * s + q) * 0.6, x = q - px, l = ctx.createLinearGradient(x, 400, x + Math.cos(a) * 280, 400 + Math.sin(a) * 280); l.addColorStop(0, 'rgba(190,230,255,0.5)'); l.addColorStop(1, 'rgba(190,230,255,0)'); ctx.fillStyle = l; ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x + Math.cos(a - 0.07) * 280, 400 + Math.sin(a - 0.07) * 280); ctx.lineTo(x + Math.cos(a + 0.07) * 280, 400 + Math.sin(a + 0.07) * 280); ctx.fill(); } ctx.restore();
      Lens.pic('38city', -(ox * 0.2) % 1200, 0, [0, 170, 1200, 420], c => A().city(c, 1200, 420, 420, { tall: 180, lit: 0.42, seed: 5 }), 1.4); Lens.pic('38city', 1200 - (ox * 0.2) % 1200, 0, [0, 170, 1200, 420], c => A().city(c, 1200, 420, 420, { tall: 180, lit: 0.42, seed: 5 }), 1.4);
    } else if (st.k === 2) { // the looking-glasses: the hall over again, a little darker, with them in it
      const g = ctx.createLinearGradient(0, 180, 0, 400); g.addColorStop(0, '#14284c'); g.addColorStop(0.55, '#4a78a8'); g.addColorStop(1, '#1b2e52'); ctx.fillStyle = g; ctx.fillRect(V.x, 160, V.w, 250);
      ctx.fillStyle = '#7f9ac0'; for (let x = Math.floor(ox / 150) * 150; x < ox + W + 150; x += 150) { ctx.fillRect(x - ox * 0.98, 190, 14, 200); ctx.fillStyle = 'rgba(255,214,130,' + 0.9 * (1 - st.dark) + ')'; circle(x - ox * 0.98 + 7, 268, 4); ctx.fill(); ctx.fillStyle = '#7f9ac0'; }
      ctx.save(); ctx.translate(-ox, 0); for (const a of st.ag) heroAt(st, a, a.x + 10, FY - 50 - a.y * 0.8, 0.96); ctx.globalAlpha = 0.6; for (const ln of st.tr.lines) for (let i = 0; i < ln.pts.length - 1; i++) { const [x0, y0] = ln.pts[i], [x1, y1] = ln.pts[i + 1]; ctx.strokeStyle = colOf(ln, i); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 10, FY - 50 - y0 * 0.8); ctx.lineTo(x1 + 10, FY - 50 - y1 * 0.8); ctx.stroke(); } ctx.restore();
      ctx.fillStyle = 'rgba(16,34,70,0.3)'; ctx.fillRect(V.x, 160, V.w, 250);
    }
    Lens.strip('38h' + st.k, -ox, 0, 560, L.len + 20, 400, (c, xa, xb) => Hs[HALLS[st.k]](c, xa, xb, L.len), { top: -40, k: 1.55 });
    ctx.restore(); return true;
  }
  const colOf = (ln, i) => ln.turn && i >= ln.turn ? (ln.won ? GREEN : GOLD) : RED;
  const seen = (V, x, m = 60) => x > V.x - m && x < V.x + V.w + m;

  function draw(st) {
    const t = G.clock, L = st.L, ox = st.camX, v = Lens.view(), V = { x: v.x + ox, y: v.y, w: v.w, h: v.h }, P = pics();
    ctx.save(); ctx.translate(-ox, 0);
    if (st.dia) drawFlower(st, t, P);
    if (st.k < 3) { const x = L.len - 44; if (seen(V, x, 120)) { put('dw' + st.k, x, FY, [-70, -236, 78, 12], P.doorway(NEXT[st.k])); Lumen.lamp(x, FY - 70, 150, '#ffe6b0', 0.8); } }
    // floor plates
    L.tiles.forEach((tl, i) => {
      const x = tl.x0, w = tl.x1 - tl.x0, sunk = st.sunk[i] > 0, near = st.ag.some(a => a.onTile === i); if (!seen(V, x)) return;
      ctx.fillStyle = '#07090d'; ctx.fillRect(x, FY - 1, w, 12); const g = ctx.createLinearGradient(0, FY - 1, 0, FY + 9); g.addColorStop(0, sunk ? '#3a1418' : '#59646e'); g.addColorStop(1, '#20272d'); ctx.fillStyle = g; ctx.fillRect(x + 1.5, FY - (sunk ? -3 : 3), w - 3, 9); ctx.fillStyle = sunk || near ? '#ff5a4a' : '#a8323a'; ctx.fillRect(x + 6, FY + (sunk ? 5 : -1), w - 12, 2.4); if (sunk || near) Lumen.lamp(x + w / 2, FY - 4, 50, '#ff4a3a', 0.8);
    });
    // turrets, posts, sockets
    for (const e of L.em) {
      if (e.kind === 'eye') continue;
      if (e.post) { for (const x of e.post) if (seen(V, x)) put('post' + e.y, x, FY, [-13, -e.y - 12, 14, 5], P.post(e.y)); continue; }
      if (!seen(V, e.x)) continue; const y = FY - e.y, a = emAng(e, st.T), hot = emOn(st, e, st.T) || humOf(st, e, st.T) > 0;
      ctx.save(); ctx.translate(e.x, e.wall ? y : TOP + 16); ctx.rotate(Math.PI / 2 - a - Math.PI); if (e.wall) ctx.translate(0, -4); put('tur' + (hot ? 1 : 0) + (e.kind === 'blink' ? 'b' : ''), 0, 0, [-17, -20, 17, 8], P.turret(hot ? (e.kind === 'blink' ? '#ffb23c' : '#ff5a4a') : '#4a2020')); ctx.restore();
      if (e.feeds) { put('pow', e.x, FY, [-19, -18, 19, 2], P.power); if (L.curt[e.feeds.curt].on) Lumen.lamp(e.x, FY - 10, 50, RED, 0.8); }
    }
    for (const r of L.rcv) if (!r.eye && seen(V, r.x)) {
      const on = st.tr.lit.has(r.id), y = FY - r.y + (r.big ? 0 : 6), E = st.eye, now = r.big && E && E.on && !E.dead && E.n === r.id; put('lens' + (on ? 1 : 0) + (r.big ? 'b' : ''), r.x, y, r.big ? [-92, -92, 92, 92] : [-48, -48, 48, 48], P.lens(on || r.big && r.id < (E ? E.n : 0), r.big ? 21 : 12));
      if (on) Lumen.lamp(r.x, y, 120, GREEN, 0.7);
      if (r.big) { const o = 1 - r.lid; for (const s of [1, -1]) { ctx.save(); ctx.translate(r.x, y - s * o * 23); ctx.scale(1, s * (1 - o * 0.72)); if (!(E && r.id < E.n)) put('lid', 0, 0, [-24, -25, 24, 2], P.lid(22)); ctx.restore(); } if (now) { ctx.strokeStyle = GREEN; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 6); ctx.lineWidth = 2.4; circle(r.x, y, 31 + Math.sin(t * 6) * 2); ctx.stroke(); ctx.globalAlpha = 1; if (E.hold > 0) { ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(r.x, y, 34, -1.57, -1.57 + TAU * Math.min(1, E.hold / S.lensT)); ctx.stroke(); } } }
    }
    for (const w of L.wm) { if (!seen(V, w.x)) continue; const y = FY - w.y, A1 = w.notch[w.n], inn = w.fixed && w.id === 1 ? Math.PI : w.id === 0 && w.fixed ? -Math.PI / 4 : Math.PI, n = (A1 + inn) / 2 + (Math.abs(A1 - inn) > Math.PI ? Math.PI : 0); w.turn = w.turn === undefined ? n : w.turn + (n - w.turn) * 0.16; ctx.save(); ctx.translate(w.x, y); put('gim', 0, 0, [-24, -4, 24, 40], P.gimbal); ctx.rotate(Math.PI / 2 - w.turn); put('glass', 0, 0, [-20, -8, 20, 8], P.glass()); ctx.restore(); }
    // doors that slide up into the ceiling
    for (const d of L.doors) { if (!seen(V, d.x)) continue; d.anim = K.lerp(d.anim || 0, d.open ? 1 : 0, 0.16); ctx.save(); ctx.beginPath(); ctx.rect(d.x - 30, TOP, 60, FY - TOP); ctx.clip(); put('gate', d.x, FY - d.anim * (CH - 14), [-22, -CH, 28, 2], P.gate(26, CH)); ctx.restore(); A().box(ctx, d.x - 24, TOP - 6, 48, 16, 2, '#6e7d88'); d.rcv.forEach((q, i) => { const on = st.tr.lit.has(q) || d.latched; ctx.fillStyle = on ? GREEN : '#8a2a2e'; circle(d.x + (i - (d.rcv.length - 1) / 2) * 15, TOP + 2, 4.4); ctx.fill(); if (on) Lumen.lamp(d.x, TOP + 4, 44, GREEN, 0.7); }); }
    for (const b of L.btns) if (seen(V, b.x)) { const turn = b.does.turn != null; put('btn' + (b.done ? 1 : 0) + (turn ? 't' : ''), b.x, FY, [-17, -16, 17, 2], P.button(!!b.done, b.done ? '#4fbf7a' : turn ? '#e0a63c' : '#e8303a')); if (!b.done) Lumen.lamp(b.x, FY - 10, 46, turn ? '#ffc24a' : '#ff5a4a', 0.6); }
    L.cases.forEach((c, i) => { if (!seen(V, c.x)) return; if (!st.got[i]) { K.intel(c.kind, c.x, FY - 55, 0.95, t); Lumen.lamp(c.x, FY - 55, 56, '#ffe9a0', 0.6); } put('case', c.x, FY, [-26, -78, 26, 5], P.plinth); });
    // walls of light: the rails of a curtain, the crane of a moving cage
    for (const c of L.curt) if (seen(V, c.x0, 100)) for (const y of [TOP + 1, FY - 6]) A().box(ctx, c.x0 - 9, y, c.x1 - c.x0 + 18, 6, 2, '#53616b');
    for (const g of L.grids) if (seen(V, g.xa, 400)) { const x = gridX(g, st.T); A().box(ctx, g.xa - g.w / 2, TOP + 2, g.xb - g.xa + g.w, 6, 2, '#53616b'); A().box(ctx, x - g.w / 2 - 6, TOP + 6, g.w + 12, 12, 3, '#8697a2'); for (const s of [-1, 1]) { ctx.fillStyle = '#20272d'; circle(x + s * g.w * 0.36, TOP + 6, 5); ctx.fill(); ctx.fillStyle = '#dfe9ee'; circle(x + s * g.w * 0.36, TOP + 6, 2); ctx.fill(); } }
    if (st.dia) drawTreasure(st, t, P);
    // where the mirror has to stand: a ring of light on the floor
    if (st.state === 'go') { const pl = plan(st), q = pl.ag[0], b = pl.ag[1]; for (const [z, c, on] of [[q, '#ffd36b', q.spot != null && (q.why === 'hold' || q.why === 'aim')], [b, GREEN, b.why === 'lever' || b.why === 'dodge' && b.spot != null]]) if (on && seen(V, z.spot)) { const at = Math.abs(st.ag[z === q ? 0 : 1].x - z.spot) < 14, u = (t * 0.9) % 1; ctx.strokeStyle = c; for (const [r, a] of [[16, 0.9], [16 + u * 16, (1 - u) * 0.8]]) { ctx.globalAlpha = a * (at ? 0.5 : 1); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(z.spot, FY + 3, r, r * 0.26, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; } }
    if (st.state === 'run' || st.state === 'leap' || st.state === 'lock2' || st.state === 'cat') drawRun(st, t, P, V);
    if (st.coin) { const c = st.coin; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(c.x + 8, FY + 2, 70, 7, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.translate(c.x, FY - S.coinR + 1); ctx.rotate(c.rot + (c.jam > 0 ? Math.sin(c.jam * 26) * 0.05 * Math.exp(-c.jam * 3) : 0)); put('coin', 0, 0, [-119, -119, 119, 119], P.coin, 1.4); ctx.restore(); Lumen.lamp(c.x, FY - 120, 200, '#ffd36b', 0.7); }
    // their pictures in the polish, then the two of them
    ctx.save(); ctx.beginPath(); ctx.rect(V.x, FY, V.w, H); ctx.clip(); ctx.globalAlpha = 0.26; ctx.translate(0, FY * 2); ctx.scale(1, -1); for (const a of st.ag) if (!a.gone) heroAt(st, a, a.x, FY - a.y, 1.22); ctx.restore(); ctx.globalAlpha = 1;
    for (const a of st.ag) if (!a.gone) drawAgent(st, a, t);
    if (st.shut) { const sh = st.shut, w = sh.x - V.x + 40; if (w > 0) { for (let x = sh.x - 230; x > V.x - 230; x -= 230) put('slat', x, TOP, [0, 0, 231, 280], P.slats(230, 280)); put('slat', sh.x - 230, TOP, [0, 0, 231, 280], P.slats(230, 280)); } P.chevrons(ctx, sh.x - 16, TOP, 16, FY - TOP); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(sh.x, TOP, 6, FY - TOP); A().beacon(sh.x - 8, TOP + 12, t, 0.8); Lumen.lamp(sh.x + 10, TOP + 60, 170, '#ff4a3a', 1); }
    if (st.eye && st.eye.on) drawEye(st, t, P);
    if (st.slams) for (const s of st.slams) { const u = clamp(s.t, 0, 1); ctx.save(); ctx.beginPath(); ctx.rect(s.x - W / 10 - 1, TOP, W / 5 + 2, 290); ctx.clip(); put('slat', s.x - 115, TOP - 284 + 284 * u * u, [0, 0, 231, 280], P.slats(230, 280)); P.chevrons(ctx, s.x - 115, TOP - 14 + 284 * u * u, 231, 13); ctx.restore(); }
    ctx.restore();
    darkness(st, v);
    ctx.save(); ctx.translate(-ox, 0); beams(st, t, V); ctx.restore();
    const al = st.alarm / 100, red = st.state === 'cat' && st.dia.button || st.state === 'run' || st.state === 'leap' ? 0.6 : al > 0.5 ? al - 0.4 : 0; if (red > 0) { ctx.fillStyle = 'rgba(255,40,36,' + red * (reduceMotion ? 0.12 : 0.1 + 0.09 * Math.sin(t * 7)) + ')'; ctx.fillRect(v.x - 4, v.y - 4, v.w + 8, v.h + 8); }
  }

  // night in the halls: the lamps, the two of them and above all the lasers make the light
  const dk = {};
  function darkness(st, V) {
    const k = 0.5, g = dk.g || (dk.g = Object.assign(document.createElement('canvas'), { width: W * k, height: H * k }).getContext('2d')), ox = st.camX, run = st.state === 'run' || st.state === 'leap' || st.state === 'lock2', base = run ? 0.5 : [0.34, 0.3, 0.32 + 0.52 * st.dark, 0.4][st.k];
    g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = ['rgba(18,6,26,', 'rgba(4,16,22,', 'rgba(4,8,26,', 'rgba(2,14,24,'][st.k] + base + ')'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { x -= ox; if (x < V.x - r || x > V.x + V.w + r) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(0,0,0,' + a + ')'); q.addColorStop(0.5, 'rgba(0,0,0,' + a * 0.55 + ')'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }, x0 = Math.floor((ox - 300) / 780) * 780;
    for (const a of st.ag) if (!a.gone) hole(a.x, FY - 30 - a.y, 120, 0.85);
    if (st.k === 0) for (let x = x0; x < ox + W + 200; x += 780) for (const [q, y, r, a] of [[147, 290, 170, 0.8], [378, 260, 130, 0.7], [605, 240, 90, 0.7], [693, 250, 80, 0.6]]) { hole(x + q, y, r, a); if (q !== 147) Lumen.lamp(x + q - ox, y - 40, 120, '#ffdca0', 0.45); else Lumen.lamp(x + q - ox, y + 60, 170, '#9fd0f0', 0.4); }
    else if (st.k === 1) for (let x = Math.floor((ox - 300) / 640) * 640; x < ox + W + 200; x += 640) { for (const q of [30, 350]) { hole(x + q, 290, 130, 0.75); Lumen.lamp(x + q - ox, 290, 130, '#ffc860', 0.4); } hole(x + 520, 390, 170, 0.6); hole(x + 517, 250, 90, 0.7); Lumen.lamp(x + 517 - ox, 250, 90, '#7fffe0', 0.4); }
    else if (st.k === 2) { if (st.dark < 1) for (let x = Math.floor((ox - 100) / 300) * 300; x < ox + W + 100; x += 300) { hole(x, 275, 120, 0.8 * (1 - st.dark)); Lumen.lamp(x - ox, 268, 140, '#ffcf80', 0.6 * (1 - st.dark)); } }
    else if (!run) { for (const x of [140, 420, 700, 980, 1220]) { hole(x, 246, 100, 0.8); Lumen.lamp(x - ox, 246, 110, '#ffd48a', 0.45); } hole(1600, 300, 200 + 150 * st.dia.open, 0.35 + 0.6 * st.dia.open); }
    if (st.eye && st.eye.on && !st.eye.dead) hole(st.eye.x, FY - st.eye.y, 100, 0.8);
    if (run) for (let x = Math.floor((ox - 100) / 460) * 460 + 80; x < ox + W + 200; x += 460) if (x > 1900) { hole(x, 200, 150, 0.6); Lumen.lamp(x - ox, 175, 200, '#ff4a3a', 0.9 + 0.4 * Math.sin(st.clock * 4.8 + x)); }
    if (st.k < 3) hole(st.L.len - 44, FY - 80, 150, 0.8);
    g.lineCap = 'round'; g.lineJoin = 'round'; for (const ln of st.tr.lines) { if (ln.hum || run) continue; const f = st.L.em[ln.e].kind === 'eye' ? 1.8 : 1; for (const [w, a] of [[170, 0.13], [110, 0.16], [60, 0.24], [24, 0.3]]) { g.strokeStyle = 'rgba(0,0,0,' + a + ')'; g.lineWidth = w * f; g.beginPath(); ln.pts.forEach(([x, y], i) => i ? g.lineTo(x - ox, FY - y) : g.moveTo(x - ox, FY - y)); g.stroke(); } }
    if (st.coin) hole(st.coin.x, 330, 170, 0.8);
    ctx.drawImage(g.canvas, 0, 0, W, H);
  }

  /* ---------- drawing: light ---------- */
  let lampN = 0;
  function ray(x0, y0, x1, y1, col, w, a, o = {}) {
    const t = G.clock, l = Math.hypot(x1 - x0, y1 - y0); if (l < 1) return; const f = 0.92 + 0.08 * Math.sin(t * 47 + x0), line = (q, c, al) => { ctx.strokeStyle = c; ctx.globalAlpha = al * a * f; ctx.lineWidth = q * w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = w > 2 ? 0.6 : 1; line(20, col, 0.05 * gl); line(11, col, 0.1 * gl); line(6, col, 0.26 * gl); ctx.globalCompositeOperation = 'source-over'; line(2.9, col, 1); line(1.2, '#fff4ea', 0.95);
    // dust that hangs in the beam
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < l / 46; i++) { const u = ((i * 0.618 + t * 0.05) % 1) * l, q = Math.sin(i * 7.3 + t * 1.4) * 5 * w; ctx.globalAlpha = (0.35 + 0.35 * Math.sin(t * 3 + i * 2)) * a; circle(x0 + (x1 - x0) * u / l - (y1 - y0) / l * q, y0 + (y1 - y0) * u / l + (x1 - x0) / l * q, 0.9); ctx.fill(); } ctx.globalAlpha = 1;
    // and its picture in the floor
    ctx.beginPath(); ctx.rect(Math.min(x0, x1) - 30, FY + 1, Math.abs(x1 - x0) + 60, 110); ctx.clip(); y0 = FY * 2 - y0; y1 = FY * 2 - y1; ctx.globalCompositeOperation = 'lighter'; line(9, col, 0.1); line(2.4, col, 0.32); ctx.restore(); ctx.globalAlpha = 1;
    if (o.lamp !== false && a > 0.6) for (let i = 0, n = Math.min(3, Math.ceil(l / 170)); i < n && lampN < 13; i++) { lampN++; const u = (i + 0.5) / n; Lumen.lamp(x0 + (x1 - x0) * u, FY * 2 - y0 + (y0 - y1) * u, 120, col, 0.42 * Math.min(1.5, w)); }
  }
  function spark(x, y, col, w = 1) {
    const t = G.clock, g = ctx.createRadialGradient(x, y, 0, x, y, 26 * w); g.addColorStop(0, '#ffffff'); g.addColorStop(0.2, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85; ctx.fillStyle = g; circle(x, y, 26 * w); ctx.fill(); ctx.strokeStyle = '#fff4d8'; ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const a = i * 1.57 + t * 9 + Math.sin(t * 31 + i) * 0.8, r = (9 + 6 * Math.sin(t * 43 + i * 2)) * w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); } ctx.restore();
    if (lampN < 16) { lampN++; Lumen.lamp(x, y, 100, col, 0.7); }
  }
  function beams(st, t, V) {
    const L = st.L; lampN = 0;
    if (st.state !== 'run' && st.state !== 'leap' && st.state !== 'lock2') for (const ln of st.tr.lines) {
      const n = ln.pts.length, big = L.em[ln.e].kind === 'eye' ? 2.7 : 1;
      if (Math.max(...ln.pts.map(p => p[0])) < V.x - 40 || Math.min(...ln.pts.map(p => p[0])) > V.x + V.w + 40) continue;
      for (let i = 0; i < n - 1; i++) { const [x0, y0] = ln.pts[i], [x1, y1] = ln.pts[i + 1]; if (ln.hum) { ctx.save(); ctx.setLineDash([3, 9]); ctx.lineDashOffset = -t * 60; ctx.globalAlpha = 0.3 + 0.6 * ln.hum; ctx.strokeStyle = '#ffb23c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, FY - y0); ctx.lineTo(x1, FY - y1); ctx.stroke(); ctx.restore(); } else { ray(x0, FY - y0, x1, FY - y1, colOf(ln, i), big, 1); if (i < n - 2) spark(x1, FY - y1, GOLD, big > 1 ? 0.95 : 0.8); } }
      if (!ln.hum) { const [x, y] = ln.pts[n - 1]; if (y < CH - 3 || ln.won) spark(x, FY - y, ln.won ? GREEN : colOf(ln, n - 2), (ln.won ? 1.1 : 0.8) * (big > 1 ? 1.2 : 1)); if (big > 1 && Math.random() < 0.6) A().fx(st, x, FY - y, (X, Y) => FX.sparks(X, Y, 2, '#ffb08a')); }
    }
    for (const c of L.curt) if (seen(V, c.x0, 90)) for (let x = c.x0; x <= c.x1; x += 15) c.on ? ray(x, TOP + 7, x, FY - 6, RED, 1, 1, { lamp: x === c.x0 }) : ray(x, TOP + 7, x, FY - 6, RED, 0.5, 0.14);
    for (const g of L.grids) { const x = gridX(g, st.T); if (!seen(V, x, 120)) continue; const a = g.off ? 0.14 : 1; for (const q of [-0.5, 0, 0.5]) ray(x + q * g.w, TOP + 18, x + q * g.w, FY, RED, 0.9, a, { lamp: !q }); for (const y of [32, 74, 120, 176, 232]) ray(x - g.w / 2, FY - y, x + g.w / 2, FY - y, RED, 0.7, a, { lamp: false }); }
    if (st.state === 'run' || st.state === 'lock2' || st.state === 'leap') for (const z of st.run2.haz) { if (!seen(V, z.x)) continue; if (z.w === 'low') ray(z.x - 15, FY - 10, z.x + 15, FY - 10, RED, 1.1, 1); else if (z.w === 'mid') for (const y of [32, 50, 68]) ray(z.x - 20, FY - y, z.x + 20, FY - y, RED, 1, 1, { lamp: y === 50 }); }
    if (st.eye && st.eye.on && !st.eye.dead) aimLine(st, t);
  }

  /* ---------- drawing: the Diamond Room ---------- */
  function drawFlower(st, t, P) {
    const D = st.dia, o = D.open, x = 1600, y = 300; if (x < st.camX - 300 || x > st.camX + W + 300) return;
    if (o > 0.01) { // the light inside gets out
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.12, r = 120 + o * 190, g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, 'rgba(255,214,120,' + 0.4 * o + ')'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 0.13) * r, y + Math.sin(a - 0.13) * r); ctx.lineTo(x + Math.cos(a + 0.13) * r, y + Math.sin(a + 0.13) * r); ctx.fill(); } ctx.restore(); Lumen.lamp(x, y, 160 + 160 * o, '#ffce7a', 0.6 * o);
      if (D.up <= 0) { ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 3); ctx.scale(1.25, 1.25); put('dia', 0, 0, [-27, -18, 27, 29], P.diamond, 2); ctx.restore(); }
    }
    for (let i = 0; i < 8; i++) { const q = clamp(o * 1.25 - (i % 2) * 0.25, 0, 1), e = q * q * (3 - 2 * q); ctx.save(); ctx.translate(x, y); ctx.rotate(i * TAU / 8 + e * 0.35); ctx.translate(e * 104, 0); ctx.scale(1 - e * 0.58, 1 - e * 0.18); put('petal', 0, 0, [-1, -48, 124, 48], P.petal); ctx.restore(); }
    if (o < 0.5) { ctx.fillStyle = '#5e3a0a'; circle(x, y, 15 * (1 - o * 2)); ctx.fill(); ctx.fillStyle = '#ffd36b'; circle(x, y, 11.5 * (1 - o * 2)); ctx.fill(); }
  }
  function drawTreasure(st, t, P) {
    const D = st.dia, dd = st.L.dia, E = st.eye, x = dd.ped, u = D.up, e = u * u * (3 - 2 * u);
    // the lid levers and the wire from the live one to its lens
    if (E.on && !E.dead) { const q = st.L.eye, n = Math.min(E.n, 3), lx = q.lever[n], tx = n < 3 ? q.lens[n][0] : E.x, ty = n < 3 ? FY - q.lens[n][1] - 28 : TOP + 8, held = st.ag[1].lever; ctx.lineJoin = 'round'; for (const [w, c] of [[6, '#10161b'], [3, held ? GREEN : '#4a7a5e']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(lx, FY - 8); ctx.lineTo(lx, TOP + 12); ctx.lineTo(tx, TOP + 12); ctx.lineTo(tx, ty); ctx.stroke(); } const l1 = FY - TOP - 20, l2 = Math.abs(tx - lx); if (held) for (let i = 0; i < 6; i++) { const d = ((t * 420 + i * 90) % (l1 + l2)); ctx.fillStyle = '#eafff2'; circle(d < l1 ? lx : lx + Math.sign(tx - lx) * (d - l1), d < l1 ? FY - 8 - d : TOP + 12, 3.6); ctx.fill(); } }
    new Set(st.L.eye.lever).forEach(lx => { const now = E.on && !E.dead && lx === st.L.eye.lever[Math.min(E.n, 3)], a = now && st.ag[1].lever ? 0.75 : -0.6; put('lever', lx, FY, [-19, -16, 19, 2], P.lever); ctx.save(); ctx.translate(lx, FY - 10); ctx.rotate(a); ctx.fillStyle = '#10161b'; ctx.fillRect(-3, -34, 6, 34); ctx.fillStyle = '#b9c7ce'; ctx.fillRect(-1.8, -33, 3.6, 33); ctx.fillStyle = now ? GREEN : '#5a3a3a'; circle(0, -35, 6.4); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; circle(-2, -37, 2); ctx.fill(); ctx.restore(); if (now) Lumen.lamp(lx, FY - 40, 70, GREEN, 0.9); });
    // the pillar comes up through the floor with the diamond under glass
    if (u > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(x - 60, 100, 120, FY - 94); ctx.clip(); put('pil', x, FY + (1 - e) * 60, [-36, -50, 36, 8], P.pillar); ctx.restore();
      const gy = FY - 58, u2 = D.swapped ? 1 : clamp(D.swap / S.swapT, 0, 1), dy = 300 + (gy - 12 - 300) * e; if (!D.swapped) { ctx.save(); ctx.translate(x + u2 * 22, dy - Math.sin(u2 * Math.PI) * 14); ctx.scale(1.25 - e * 0.35, 1.25 - e * 0.35); put('dia', 0, 0, [-27, -18, 27, 29], P.diamond, 2); ctx.restore(); Lumen.lamp(x, dy, 120, '#ffd07a', 0.45); for (let i = 0; i < 3; i++) { const a = t * 1.7 + i * 2.1; ctx.fillStyle = '#fff6d8'; const X = x + Math.cos(a) * 27, Y = dy + Math.sin(a * 1.3) * 18, r = 2.6 + 2 * Math.sin(t * 6 + i * 2); if (r > 1) { ctx.beginPath(); ctx.moveTo(X, Y - r * 2); ctx.lineTo(X + r * 0.5, Y); ctx.lineTo(X, Y + r * 2); ctx.lineTo(X - r * 0.5, Y); ctx.fill(); } } }
      if (u2 > 0.02) { ctx.save(); ctx.translate(x - (1 - u2) * 26, gy - 9 - Math.sin(u2 * Math.PI) * 10); put('globe', 0, 0, [-16, -16, 16, 23], P.globe, 2); ctx.restore(); }
      if (e > 0.6) put('dome', x - (D.swapped ? 26 : 0), FY - 46 - D.lift * 44 + (D.swapped ? D.lift * 44 : 0), [-32, -70, 32, 4], P.dome); if (D.swap > 0 && !D.swapped) HUD.meter(x, FY - 176, 66, u2, C.gold);
    }
    // the cat, who has slept through it all
    const c = st.state === 'cat' ? D.cat : D.button ? 9 : 0, k = clamp((c - 0.25) / 1.1, 0, 1), paw = clamp((c - 1.75) / 0.45, 0, 1); put('cush', dd.cat, FY, [-46, -34, 46, 8], P.cushion); SPY.halls.cat(ctx, dd.cat + k * 12, FY - 26, t, k, paw * (c > 2.7 ? 0 : 1)); put('alm' + (D.button ? 1 : 0), dd.btn, FY, [-15, -56, 15, 3], P.alarm(!!D.button)); if (k < 0.2) for (let i = 0; i < 2; i++) { const q = (t * 0.45 + i * 0.5) % 1; ctx.globalAlpha = Math.sin(q * 3.1); text('z', dd.cat + 26 + q * 12, FY - 50 - q * 24, 11 + q * 6, '#ffffff', 'center'); ctx.globalAlpha = 1; }
    // steel at both ends of the room
    st.gateL = K.lerp(st.gateL || 0, E.on ? 1 : 0, 0.2); if (st.gateL > 0.01) { ctx.save(); ctx.beginPath(); ctx.rect(1170, TOP, 60, 290); ctx.clip(); put('gate', 1198, FY - (1 - st.gateL) * 282, [-22, -CH, 28, 2], P.gate(26, CH)); ctx.restore(); }
    st.gateR = K.lerp(st.gateR || 0, D.button ? 1 : 0, 0.12); ctx.save(); ctx.beginPath(); ctx.rect(1870, TOP, 60, 290); ctx.clip(); put('gate', 1902, FY - st.gateR * 268, [-22, -CH, 28, 2], P.gate(26, CH)); ctx.restore();
  }
  function drawEye(st, t, P) {
    const E = st.eye; A().box(ctx, 1230, TOP - 4, 652, 12, 3, '#6e7d88'); ctx.fillStyle = '#20272d'; for (let x = 1244; x < 1880; x += 34) { circle(x, TOP + 2, 2.6); ctx.fill(); }
    const x = E.x, y = FY - E.y; if (E.dead > 0) { if (E.dead < 3) { ctx.save(); ctx.translate(x, TOP + 6); ctx.strokeStyle = '#2f3a43'; ctx.lineWidth = 5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 9, 0); ctx.quadraticCurveTo(s * 20, 30, s * 9 + Math.sin(t * 5 + s) * 6, 52); ctx.stroke(); } ctx.restore(); if (Math.random() < 0.3) A().fx(st, x + 9, TOP + 58, (X, Y) => FX.sparks(X, Y, 3, '#ffd08a')); } return; }
    // the arm it hangs on
    A().box(ctx, x - 26, TOP - 8, 52, 20, 4, '#e3b03c'); P.chevrons(ctx, x - 22, TOP + 2, 44, 6); ctx.strokeStyle = '#0a0d11'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(x, TOP + 10); ctx.lineTo(x, y - 40); ctx.stroke(); ctx.strokeStyle = '#8697a2'; ctx.lineWidth = 10; ctx.setLineDash([7, 3]); ctx.stroke(); ctx.setLineDash([]);
    const a = Math.atan2(FY - E.ty - y, E.tx - x), tg = st.ag[E.tgt], wind = E.ph === 'wind' ? clamp(E.t / S.eyeWind, 0, 1) : E.ph === 'fire' ? 1 : 0, sh = (wind * 2 + E.hurt * 7) * (reduceMotion ? 0.2 : 1), jx = Math.sin(t * 71) * sh, jy = Math.cos(t * 57) * sh, la = E.ph === 'rest' ? Math.atan2(FY - 34 - y, tg.x - x) : a;
    if (wind > 0) { const g = ctx.createRadialGradient(x, y, 8, x, y, 60 + 60 * wind); g.addColorStop(0, 'rgba(255,90,60,' + 0.6 * wind + ')'); g.addColorStop(1, 'rgba(255,40,30,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; circle(x, y, 120); ctx.fill(); ctx.restore(); } Lumen.lamp(x + Math.cos(la) * 30, y + Math.sin(la) * 30, 120 + 70 * wind, '#ff4a34', 0.7 + 0.4 * wind);
    ctx.save(); ctx.translate(x + jx, y + jy); put('eye' + Math.min(3, E.n), 0, 0, [-50, -50, 50, 50], P.eye(Math.min(3, E.n)));
    ctx.save(); circle(0, 0, 24.5); ctx.clip(); ctx.translate(Math.cos(la) * 7, Math.sin(la) * 7); put('iris', 0, 0, [-23, -23, 23, 23], P.iris); ctx.restore();
    const r = st.L.rcv[3], c = Math.max(E.n >= 3 ? 0.2 + 0.52 * r.lid : 0.16 + 0.12 * wind, E.blink > 0 ? Math.sin(E.blink * Math.PI) : 0, E.hurt > 0.3 ? 0.9 : 0); ctx.save(); circle(0, 0, 29); ctx.clip(); for (const s of [-1, 1]) { ctx.save(); ctx.scale(1, s); const g = ctx.createLinearGradient(0, -29, 0, -29 + 29 * c); g.addColorStop(0, '#6e7d88'); g.addColorStop(1, '#dfe9ee'); ctx.fillStyle = '#0a0d11'; ctx.fillRect(-30, -30, 60, 31 * c + 2.6); ctx.fillStyle = g; ctx.fillRect(-30, -30, 60, 30 * c); ctx.restore(); } ctx.restore();
    // angry steel brows, and the target on it when its own lid is up
    ctx.save(); ctx.rotate((la - 1.57) * 0.2); ctx.fillStyle = '#0a0d11'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 40, -40 + wind * 5); ctx.lineTo(s * 6, -27 + wind * 8); ctx.lineTo(s * 8, -36 + wind * 8); ctx.lineTo(s * 38, -50 + wind * 4); ctx.fill(); } ctx.restore();
    if (E.n >= 3) { const o = 1 - r.lid; ctx.strokeStyle = GREEN; ctx.globalAlpha = 0.45 + 0.4 * o; ctx.lineWidth = 3; circle(0, 0, 52 + Math.sin(t * 7) * 2); ctx.stroke(); ctx.globalAlpha = 1; if (E.hold > 0) { ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 56, -1.57, -1.57 + TAU * Math.min(1, E.hold / (S.lensT * 1.7))); ctx.stroke(); } if (Math.random() < 0.12) A().fx(st, x + 30, y - 20, (X, Y) => { FX.smoke(X, Y, 1, 'rgba(60,60,66,0.6)', 9); FX.sparks(X, Y, 3, '#ffd08a'); }); }
    ctx.restore();
  }
  // the thin line that follows somebody, then stands still: get out of it, or get the mirror up
  function aimLine(st, t) {
    const E = st.eye; if (E.ph !== 'wind') return; const x = E.tx, y = FY - E.ty, u = clamp(E.t / S.eyeWind, 0, 1), lock = E.locked, col = lock ? '#ffffff' : '#ff8a7a', r = lock ? 15 : 46 - 28 * u;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lock ? 2.4 : 1.3; ctx.globalAlpha = lock ? 0.95 : 0.4 + 0.5 * u; if (!lock) { ctx.setLineDash([5, 7]); ctx.lineDashOffset = -t * 90; } ctx.beginPath(); ctx.moveTo(E.x, FY - E.y); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.translate(x, y); ctx.rotate(lock ? 0 : t * 2.4); ctx.lineWidth = 3; circle(0, 0, r); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(r - 7, 0); ctx.lineTo(r + 7, 0); ctx.stroke(); } ctx.restore();
  }

  /* ---------- drawing: the run ---------- */
  function drawRun(st, t, P, V) {
    const L = st.L, R = st.run2, end = L.run.end; for (let x = Math.floor((V.x - 100) / 460) * 460 + 80; x < V.x + V.w + 200; x += 460) if (x > 1900 && (st.state !== 'cat' || st.dia.button)) A().beacon(x, TOP + 8, t + x, 0.9);
    if (seen(V, end, 320)) { put('vent' + (st.state === 'leap' ? 1 : 0), end + 18, TOP + 4, [-50, -50, 50, 44], P.vent(st.state === 'leap')); Lumen.lamp(end + 18, TOP + 20, 120, '#8fd0ff', 1); put('ramp', end - 150, FY, [-20, -110, 240, 8], P.ramp); if (st.state === 'run') { const u = (t * 1.6) % 1; ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (let i = 0; i < 3; i++) { ctx.globalAlpha = clamp(1.4 - Math.abs(u * 3 - i), 0.15, 1); const x = end - 96 + i * 34, y = 296 - i * 27; ctx.beginPath(); ctx.moveTo(x - 9, y + 8); ctx.lineTo(x + 6, y - 6); ctx.moveTo(x - 6, y - 7); ctx.lineTo(x + 7, y - 7); ctx.lineTo(x + 7, y + 6); ctx.stroke(); } ctx.globalAlpha = 1; } }
    if (!R) return;
    for (const z of R.haz) {
      if (!seen(V, z.x, 320)) continue; const x = z.x;
      if (z.w === 'low' || z.w === 'mid') { const h = z.w === 'low' ? 10 : 68, q = z.w === 'low' ? 15 : 20; for (const s of [-1, 1]) put('rp' + h, x + s * q, FY, [-13, -h - 12, 14, 5], P.post(h)); }
      else if (z.w === 'crate') { if (!z.hit) put('crate', x, FY, [-19, -36, 19, 4], c => Brush.crate(c, 0, 1, 33, { wood: '#b9844c' }, 3)); else if (z.hit < 0.5) { ctx.globalAlpha = 1 - z.hit * 2; for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(x + (i - 2) * 14 + z.hit * 90 * (i - 1), FY - 8 - Math.sin(z.hit * 6) * 26); ctx.rotate(z.hit * 9 + i); ctx.fillStyle = i % 2 ? '#b9844c' : '#8a5a30'; ctx.fillRect(-12, -3, 24, 6); ctx.restore(); } ctx.globalAlpha = 1; } }
      else if (z.w === 'pipe') { put('pipe', x, FY - 14, [-160, -310, 160, 6], P.pipe); if (Math.random() < 0.4) A().fx(st, x - 137, FY - 66, (X, Y) => FX.smoke(X, Y, 1, 'rgba(230,240,245,0.55)', 9)); }
      else if (z.w === 'net') { const d = x - st.ag[1].x, out = z.by[0] || z.by[1] || d < -30; A().goon(x + 44, FY - 2, { s: 1.3, face: -1, t, pose: d < 260 && !out ? 'stand' : out ? 'startle' : 'walk', net: !out }); }
      else { const u = clamp((z.go || 0) / 0.5, 0, 1), e = u * u * (3 - 2 * u); ctx.save(); ctx.translate(x + 40 - e * 26, FY - 4 - Math.sin(e * Math.PI) * 24); ctx.rotate(-e * 1.42); A().goon(0, 0, { s: 1.15, face: -1, t, pose: u > 0 && u < 1 ? 'startle' : u >= 1 ? 'fist' : 'run' }); ctx.restore(); if (u >= 1 && !z.boom) { z.boom = 1; Sfx.play('spyvaultTrip'); A().fx(st, x - 10, FY, (X, Y) => FX.dust(X, Y, -1, 7)); } }
    }
    for (const g of R.gates) { if (!seen(V, g.x, 40)) continue; const u = Math.min(1, g.t * 5); ctx.save(); ctx.beginPath(); ctx.rect(g.x - 30, TOP, 64, 290); ctx.clip(); put('gate', g.x, FY - (1 - u * u) * 280, [-22, -CH, 28, 2], P.gate(26, CH)); ctx.restore(); }
    if (st.lastSlam) { st.lsT = Math.min(1, (st.lsT || 0) + 0.09); ctx.save(); ctx.beginPath(); ctx.rect(end - 230, TOP, 64, 290); ctx.clip(); put('gate', end - 200, FY - (1 - st.lsT) * 280, [-22, -CH, 28, 2], P.gate(26, CH)); ctx.restore(); }
  }

  /* ---------- drawing: Pip and Bo ---------- */
  function heroAt(st, a, x, y, s) {
    const f = a.face, o = { s, face: f, vx: a.vx, vy: a.vy, air: !a.ground || a.air, mood: a.frizz > 1 ? 'dizzy' : st.coin || st.state === 'run' && a.trip <= 0 && a.x - st.wave < 230 ? 'scared' : a.mirror ? 'fierce' : '' };
    const D = st.dia, lift = D && D.up >= 1 && !D.swapped && lifting(st, a);
    if (a.flat > 0 && st.coin) { o.sy = 0.16; o.sx = 1.9; o.mood = 'dizzy'; o.vx = 0; }
    else if (a.slideT > 0) { o.sy = 0.72; o.sx = 1.2; o.rot = -0.95 * f; o.air = true; o.hands = [[-f * 12, -14], [-f * 13, -6]]; y += 3; }
    else if (a.duck) { o.pose = 'crouch'; o.sy = 0.66; o.sx = 1.16; o.vx = 0; }
    else if (lift) { o.vx = 0; o.face = Math.sign(D && st.L.dia.ped - a.x) || f; o.hands = a.id === 0 ? [[o.face * 13, -20 - D.lift * 14], [o.face * 8, -18 - D.lift * 15]] : [[o.face * 16, -24], [o.face * 13, -20]]; }
    else if (a.mirror) { o.pose = 'carry'; o.gaze = [0.2 * f, -0.9]; }
    else if (a.lever) { o.hands = [[f * 12, -17], [f * 9, -14]]; o.rot = -0.14 * f; o.mood = 'fierce'; o.vx = 0; }
    if (a.air) { o.pose = 'hang'; o.rot = 0.2; } if (a.trip > 0) { o.rot = 0.55 * f * Math.min(1, a.trip * 3); o.mood = 'dizzy'; }
    Lens.hero(a.id, x, y, o); return lift;
  }
  function drawAgent(st, a, t) {
    const x = a.x, y = FY - a.y, f = a.face, D = st.dia; ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(x, FY + 1.5, 17 - Math.min(9, a.y * 0.08), 3.6, 0, 0, TAU); ctx.fill();
    if (D && D.swapped && a.id === 1) K.briefcase(x - f * 13, y - 14 - Math.abs(Math.sin(t * 14)) * (Math.abs(a.vx) > 40 ? 3 : 0), 0.72, { rot: -f * 0.2 });
    if (a.id === 0 && !a.mirror && !(D && D.up >= 1)) { ctx.save(); ctx.translate(x - f * 11, y - 19); ctx.rotate(f * 1.1); put('glass', 0, 0, [-20, -8, 20, 8], pics().glass()); ctx.restore(); } // (on the back while it isn't used)
    if (a.inv > 0 && Math.floor(t * 16) % 2) ctx.globalAlpha = 0.55; const lift = heroAt(st, a, x, y, 1.22); ctx.globalAlpha = 1;
    if (a.frizz > 0 && Math.random() < 0.14) A().fx(st, x, y - 48, (X, Y) => FX.smoke(X, Y, 1, 'rgba(120,120,130,0.55)', 7));
    if (a.mirror && !lift) {
      const an = f > 0 ? TILT[a.tilt] : Math.PI - TILT[a.tilt], caught = st.tr.flash && st.tr.flash.includes(a.id), n = (an + Math.PI / 2) / 2, my = y - S.mirH + 4, k = st.gold ? 1.5 : 1.18; a.look = a.look === undefined ? n : a.look + (n - a.look) * 0.3;
      ctx.strokeStyle = '#5e3a0a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + f * 2, y - 44); ctx.lineTo(x, my + 5); ctx.stroke(); ctx.strokeStyle = '#ffd87a'; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(x, my); ctx.rotate(Math.PI / 2 - a.look); put('glassb' + (st.gold ? 1 : 0), 0, 0, [-30, -12, 30, 12], pics().glass(k)); ctx.restore(); if (caught) Lumen.lamp(x, my, 80, '#fff0c0', 0.55);
      if (!caught) for (let i = 0; i < 6; i++) { const u = ((t * 0.9 + i / 6) % 1); ctx.globalAlpha = Math.sin(u * 3.14) * 0.85; ctx.fillStyle = '#ffe9a0'; circle(x + Math.cos(an) * (18 + u * 92), my - Math.sin(an) * (18 + u * 92), 2.4 - u); ctx.fill(); } ctx.globalAlpha = 1;
    }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    Lens.time(st.waiting);
    HUD.count(0, c => { c.fillStyle = '#5e3a0a'; c.beginPath(); c.moveTo(-9, -3); c.lineTo(-5, -8); c.lineTo(5, -8); c.lineTo(9, -3); c.lineTo(0, 9); c.fill(); c.fillStyle = '#ffd36b'; c.beginPath(); c.moveTo(-7, -3); c.lineTo(-4, -6.6); c.lineTo(4, -6.6); c.lineTo(7, -3); c.lineTo(0, 7); c.fill(); c.fillStyle = '#fff6d2'; c.beginPath(); c.moveTo(-3, -3); c.lineTo(0, -6.6); c.lineTo(3, -3); c.lineTo(0, 7); c.fill(); }, st.loot, S.loot);
    if (st.state === 'go') A().noise(st.alarm / 100, 'bell', !!st.shut || st.alarm > 66);
    if (st.waiting) HUD.say(K.BREAK, 0.4);
    if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W); K.drawControl(st);
    const mid = (st.ag[0].x + st.ag[1].x) / 2 - st.camX, k = Math.max(st.irisIn, st.irisOut), up = st.state === 'leap' ? 170 : FY - 50; if (k > 0) Lens.iris(k, Lens.sx(st.state === 'leap' ? st.L.run.end + 18 - st.camX : mid), Lens.sy(up));
    if (st.state !== 'go' && st.state !== 'run' || k > 0.4) return;
    const pl = plan(st), run = st.state === 'run';
    for (const a of st.ag) {
      const q = pl.ag[a.id], over = a.id && Math.abs(st.ag[0].x - a.x) < 105 ? 34 : 0, say = (w, s) => A().prompt(st, a.id, a.x, FY - a.y - (a.mirror ? 76 : 40) - over, w, s);
      if (run) { if (q.next && q.nextD > 0 && q.nextD < 190 && st.run2.haz.filter(z => z.x < a.x).length < 5) say(q.next === 'jump' ? 'jump' : 'down', q.next === 'jump' ? 'Jump' : 'Slide'); else if (st.run2.t < 1.2) say('right', 'Run!'); continue; }
      if (q.why === 'jump' && a.x > q.jumpAt - 90 && a.x < q.jumpAt + 50) { say('jump', 'Jump'); continue; }
      if (q.why === 'swap') { if (Math.abs(a.x - st.L.dia.ped) < 46) say('act', a.id ? 'Swap' : 'Lift'); continue; }
      if (a.id === 0) {
        if (q.why === 'hold' || q.why === 'aim') { const E = st.eye; if (E && E.on && !E.dead && E.tgt === 0 && E.ph === 'wind' && !a.mirror) say('act', 'Mirror!'); else if (Math.abs(a.x - q.spot) < 16 && !a.mirror) say('act', 'Mirror'); else if (a.mirror && q.tilt != null && a.tilt !== q.tilt) say(q.tilt > a.tilt ? 'jump' : 'down', 'Tilt'); }
        else if (q.why === 'shield' && !a.mirror && a.x > q.to - 200 && q.mirror) say('act', 'Mirror');
      } else if (q.why === 'duck' && a.x > q.to - 190 && !a.duck && a.slideT <= 0) say('down', 'Slide');
      else if (q.why === 'dodge' && st.eye.tgt === 1 && Math.abs(a.x - st.eye.tx) < 44) say(['left', 'right'], 'Dodge!');
      else if (q.why === 'button' && Math.abs(a.x - q.to) < 60) say('act', 'Press'); else if (q.why === 'turn' && Math.abs(a.x - q.to) < 60) say('act', 'Turn it'); else if (q.why === 'lever' && Math.abs(a.x - q.to) < 60 && !a.lever) say('act', 'Hold'); else if (q.why === 'case' && Math.abs(a.x - q.to) < 44 && st.loot < 4) say('act', 'Grab');
    }
  }

  const medal = t => K.medal(t <= S.goldT, t <= S.silverT);
  MODES.spyvault = {
    S, CH, TILT, HAZ, RUN, plan, medal, build, pathClear, safeToLower, traceAt, boxOf, gridX, emOn, holdOpen, needs,
    medals: { bronze: 'Escape with the Sunrise Diamond', goals: [{ key: 'time', gold: S.goldT, silver: S.silverT }, { key: 'zaps', gold: 0, silver: 6, text: n => (n === 0 ? 'Never zapped or tripped' : 'Zapped or tripped ' + n + ' times at most'), gap: (v, n) => Math.ceil(v - n) + ' fewer zaps and trips' }, { key: 'loot', gold: S.loot, silver: 14, more: true, text: n => 'At least ' + n + ' keycards and gems', gap: (v, n) => Math.ceil(n - v) + ' more keycards and gems' }] },
    medalValues() { const st = G.mst; return { zaps: st.stats.zaps + st.stats.trips + st.stats.flat, loot: st.loot }; },
    music() { const st = G.mst; if (!st || !st.L) return null; return st.coin && st.state !== 'end' || st.eye && st.eye.on && !st.eye.dead || st.state === 'run' || st.state === 'leap' || st.state === 'lock2' || st.state === 'cat' && st.dia.button ? { song: 'spychase' } : { song: 'spysneak' }; },
    setup(st, L) {
      st.stats = { zaps: 0, trips: 0, flat: 0, locks: 0, bent: 0, lit: 0, cards: 0, latched: 0, helps: 0, roomT: [] };
      st.loot = 0; st.lootGot = []; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0;
      room(st, L.def, 0);
    },
    room(k, L) { const st = G.mst; st.inT = [G.time, G.time]; st.personT = G.time; room(st, L.def, k); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; return st.L ? backdrop(st) : false; },
    draw() { const st = G.mst; if (!st.L) return; Lens.flow(st.camX, 0); ctx.save(); Lens.apply(); draw(st); ctx.restore(); K.hide(st); },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.L) hud(st); },
    stats() {
      const st = G.mst, s = st.stats;
      if (!s) return [];
      const out = [
        { label: 'Zaps', value: String(s.zaps) },
        { label: 'Lockdowns', value: String(s.locks) },
        { label: 'Keycards', value: st.loot + ' of ' + S.loot },
      ];
      out.push('Beams bent: ' + s.bent + '. Lenses lit: ' + s.lit + '. The Sunrise Diamond is in the briefcase!');
      const hl = K.helpLine(s.helps); if (hl) out.push(hl);
      return out;
    },
  };

  /* ---------- the level ---------- */
  SPY.defs.spyvault = {
    name: 'Laser Vault Heist', world: 37, kind: 'team', mode: 'spyvault', outfit: 'spyvault', ownStep: true, ownHUD: true, noFalls: true, roomWord: 'Hall', flowRooms: true, noTiles: true, recordName: 'Laser Vault Heist 2',
    theme: { look: { day: 0.94, dayCol: '#f2f0ff', rays: 0, haze: 0, soft: 0.14, shadow: 0.45, rim: 0.3, bevel: 0.2, deep: 0.1, bloom: 0.34, vignette: 0.36, shadowTint: '#141434', lightTint: '#fff0d6', sat: 1.12, contrast: 1.06 } },
    jobs: {
      mirror: { title: 'Mirror', act: 'mirror', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> hold to raise the mirror',
        howTo: ['Hold the mirror up in a beam: it stops and bounces.', 'With the mirror up, ▲ ▼ tilt where the beam goes.'] },
      runner: { title: 'Runner', act: 'grab', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>S</kbd> duck, slide',
        howTo: ['Jump, duck and slide through the gaps.', 'Press the buttons, hold the levers, grab the loot.'] },
    },
    job: ['mirror', 'runner'],
    tip: 'The mirror stops a beam and bends it. Light the green lenses to open the way.',
    howTo: [
      'Every zap sends the steel shutter after you. Keep moving.',
    ],
    act: { label: 'mirror' },
    map: K.stubMap(),
    rooms: [
      { title: 'The Gallery', sub: 'Look, but don\'t touch' },
      { title: 'The Coin Room', sub: 'He counts it every night' },
      { title: 'The Hall of Mirrors', sub: 'Somebody has left a window open' },
      { title: 'The Sunrise Diamond', sub: 'Don\'t wake the cat' },
    ],
  };

  /* ---------- sounds ---------- */
  Sfx.extra.spyvaultMirrorUp = function () { this.tone(1200, 0.08, 'sine', 0.03, 1600); };
  Sfx.extra.spyvaultMirrorTilt = function () { this.tone(900, 0.04, 'square', 0.015, 1000); };
  Sfx.extra.spyvaultMirrorPing = function () { this.tone(2600, 0.25, 'sine', 0.03, 2400); this.tone(3900, 0.18, 'sine', 0.012, 3600, 0.02); };
  Sfx.extra.spyvaultMirrorTurn = function () { this.tone(400, 0.06, 'square', 0.03, 300); this.noise(0.05, { f: 1800, q: 3, vol: 0.02 }); };
  Sfx.extra.spyvaultReceiverChime = function () { this.tone(1320, 0.18, 'sine', 0.035); this.tone(1980, 0.22, 'sine', 0.025, null, 0.08); };
  Sfx.extra.spyvaultDoorOpen = function () { this.noise(0.5, { type: 'lowpass', f: 500, vol: 0.04, a: 0.1 }); this.tone(140, 0.4, 'sawtooth', 0.015, 220); };
  Sfx.extra.spyvaultDoorShut = function () { this.noise(0.3, { type: 'lowpass', f: 400, vol: 0.04 }); this.tone(120, 0.15, 'sine', 0.04, 70, 0.25); };
  Sfx.extra.spyvaultButtonClunk = function () { this.tone(220, 0.08, 'square', 0.04, 140); this.noise(0.06, { type: 'lowpass', f: 900, vol: 0.03 }); };
  Sfx.extra.spyvaultZapBuzz = function () { this.tone(120, 0.35, 'sawtooth', 0.05, 90); this.tone(240, 0.3, 'square', 0.02, 180); this.noise(0.3, { type: 'highpass', f: 3000, vol: 0.025 }); };
  Sfx.extra.spyvaultShutterRumble = function () { this.noise(1.2, { type: 'lowpass', f: 180, vol: 0.05, a: 0.2 }); this.tone(55, 1.0, 'sawtooth', 0.015, 50); };
  Sfx.extra.spyvaultShutterSlam = function () { this.noise(0.25, { type: 'lowpass', f: 300, vol: 0.07 }); this.tone(70, 0.3, 'sine', 0.06, 40); };
  Sfx.extra.spyvaultSlide = function () { this.noise(0.25, { f: 2200, q: 2, vol: 0.02, a: 0.02 }); };
  Sfx.extra.spyvaultStepTap = function () { this.tone(1800, 0.02, 'sine', 0.006, 1500); };
  Sfx.extra.spyvaultJump = function () { this.tone(500, 0.08, 'sine', 0.02, 800); };
  Sfx.extra.spyvaultTileSink = function () { this.tone(160, 0.2, 'sine', 0.04, 90); this.noise(0.1, { type: 'lowpass', f: 600, vol: 0.03 }); };
  Sfx.extra.spyvaultSweepWhirr = function () { this.tone(300, 0.6, 'sawtooth', 0.012, 900); };
  Sfx.extra.spyvaultBlinkHum = function () { this.tone(110, 0.4, 'sine', 0.012, 220); };
  Sfx.extra.spyvaultCaseOpen = function () { this.tone(1400, 0.05, 'sine', 0.02, 1700); this.noise(0.08, { type: 'highpass', f: 5000, vol: 0.012 }); };
  Sfx.extra.spyvaultCheckpoint = function () { this.tone(660, 0.12, 'triangle', 0.03); this.tone(990, 0.16, 'triangle', 0.03, null, 0.1); };
  Sfx.extra.spyvaultCageOpen = function () { this.tone(700, 0.15, 'sine', 0.03, 1100); this.tone(1050, 0.2, 'sine', 0.025, 1500, 0.1); };
  Sfx.extra.spyvaultNeedle = function () { this.tone(2200, 0.03, 'sine', 0.008, 2000); };
  Sfx.extra.spyvaultNeedleReset = function () { this.tone(600, 0.15, 'square', 0.02, 300); };
  Sfx.extra.spyvaultSwapDone = function () { this.tone(880, 0.2, 'sine', 0.035); this.tone(1320, 0.25, 'sine', 0.03, null, 0.1); this.tone(1760, 0.35, 'sine', 0.025, null, 0.2); };
  Sfx.extra.spyvaultCatYawn = function () { this.tone(700, 0.5, 'sine', 0.025, 380); this.tone(520, 0.2, 'sine', 0.015, 700, 0.5); };
  Sfx.extra.spyvaultBigButton = function () { this.tone(180, 0.1, 'square', 0.05, 120); };
  Sfx.extra.spyvaultVentPop = function () { this.noise(0.15, { type: 'lowpass', f: 1200, vol: 0.05 }); this.tone(300, 0.1, 'square', 0.03, 600); };
  Sfx.extra.spyvaultPuff = function () { for (let i = 0; i < 6; i++) this.noise(0.18, { type: 'bandpass', f: 700 - i * 60, q: 0.8, vol: 0.03, a: 0.03, delay: i * 0.13 }); this.tone(320, 0.9, 'sine', 0.018, 120, 0.1); };
  Sfx.extra.spyvaultCoinLoose = function () { this.noise(0.5, { type: 'lowpass', f: 700, vol: 0.08 }); this.tone(90, 0.8, 'sine', 0.08, 48); [1568, 2093, 1760, 2349, 1975].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.018, null, 0.08 + i * 0.07)); };
  Sfx.extra.spyvaultCoinRoll = function () { this.tone(66, 0.2, 'sine', 0.05, 50); this.noise(0.14, { type: 'lowpass', f: 320, vol: 0.035 }); this.tone(1480 + Math.random() * 500, 0.08, 'sine', 0.007); };
  Sfx.extra.spyvaultCoinJam = function () { this.tone(70, 0.5, 'sine', 0.09, 40); this.noise(0.3, { type: 'lowpass', f: 600, vol: 0.08 }); for (let i = 0; i < 9; i++) this.tone(900 + i * 14, 0.12, 'triangle', 0.03 * (1 - i / 10), null, 0.12 + i * 0.09 * (1 - i * 0.05)); };
  Sfx.extra.spyvaultSquash = function () { this.tone(240, 0.22, 'sine', 0.07, 60); this.noise(0.12, { type: 'lowpass', f: 500, vol: 0.05 }); this.tone(700, 0.14, 'sine', 0.025, 1100, 0.16); };
  Sfx.extra.spyvaultEyeIn = function () { this.tone(48, 1.3, 'sawtooth', 0.03, 64); this.noise(1.2, { type: 'bandpass', f: 340, q: 1.2, vol: 0.04, a: 0.2 }); this.tone(196, 0.5, 'square', 0.018, 185, 1.1); this.tone(139, 0.7, 'square', 0.02, 131, 1.35); };
  Sfx.extra.spyvaultEyeBlink = function () { this.tone(1200, 0.04, 'square', 0.014, 700); this.tone(900, 0.05, 'square', 0.014, 500, 0.08); };
  Sfx.extra.spyvaultEyeWind = function () { this.tone(180, 1.1, 'sawtooth', 0.012, 900); this.tone(182, 1.1, 'sine', 0.02, 910); };
  Sfx.extra.spyvaultEyeLock = function () { this.tone(1500, 0.05, 'square', 0.025); this.tone(1500, 0.05, 'square', 0.025, null, 0.1); this.tone(1900, 0.12, 'square', 0.025, null, 0.2); };
  Sfx.extra.spyvaultEyeFire = function () { this.tone(1400, 0.9, 'sawtooth', 0.03, 130); this.tone(92, 0.9, 'square', 0.035, 70); this.noise(0.8, { type: 'bandpass', f: 1900, q: 0.8, vol: 0.035 }); };
  Sfx.extra.spyvaultEyeBurst = function () { this.tone(110, 1.2, 'sine', 0.12, 28); this.noise(1.1, { type: 'lowpass', f: 1100, vol: 0.11 }); this.noise(0.3, { type: 'highpass', f: 2400, vol: 0.05 }); this.tone(1800, 0.9, 'sawtooth', 0.018, 90); for (let i = 0; i < 6; i++) this.tone(1200 + Math.random() * 1600, 0.1, 'triangle', 0.018, null, 0.3 + i * 0.11); };
  Sfx.extra.spyvaultLever = function () { this.tone(150, 0.07, 'square', 0.04, 100); this.noise(0.16, { type: 'bandpass', f: 1200, q: 2, vol: 0.03, delay: 0.03 }); };
  Sfx.extra.spyvaultPetal = function () { this.noise(0.7, { type: 'bandpass', f: 460, q: 1.4, vol: 0.05, a: 0.08 }); this.tone(98, 0.6, 'triangle', 0.04, 147); };
  Sfx.extra.spyvaultReveal = function () { [523, 659, 784, 988, 1319].forEach((f, i) => { this.tone(f, 1.1, 'sine', 0.022, null, i * 0.12); this.tone(f * 2, 0.6, 'triangle', 0.007, null, i * 0.12); }); };
  Sfx.extra.spyvaultTrip = function () { this.tone(170, 0.12, 'square', 0.035, 90); this.noise(0.16, { type: 'bandpass', f: 900, q: 1, vol: 0.05 }); };
})();
