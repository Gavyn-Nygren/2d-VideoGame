/* Pip & Bo - Level 38-3 Air Vent Crawl (team, World 38 Operation Midnight). */
'use strict';

/* ===== 38-3 Air Vent Crawl (mode 'spyvents', team, a scrolling maze through the walls of the tower) =====
   Act three: the alarm is howling, so out through the ducts with one torch and the diamond. Rebuilt in Dec 2026: the tower
   is cut open like a doll's house (rooms from spy-art.js: offices, a kitchen, the boiler hall ...) and the steel ducts run
   through it; only the inside of the ducts is dark. The four stretches flow on without a card (flowRooms).
   A side view on a grid of S.Z px cells (world y grows DOWN, like the screen). Ducts are one cell high, shafts one cell
   wide; agents move like on rails (a turn is taken a few px early). The mode owns the tick, the picture and the HUD.
   FIXED JOBS the whole level (Gavyn: no swaps):
   - PIP, LIGHT: the torch shines the way he last pressed. ACTION HELD = cover it with a hand. At a junction the right
     branch shows a small arrow, but only inside the torch cone.
   - BO, HACKER: carries the briefcase (a little slower). ACTION at a panel (a vent door, a fan box, a shaft hatch, or the
     far side of a door to shut it again) opens the wrist screen: S.arrows[k] arrows to press in order. They can only be
     read while the torch cone is on the panel. A wrong press buzzes, makes a little Noise and starts the pattern again.
   THE DUCTS: floor grates over lit rooms (torchlight through a grate while the guard below is under it makes him look up:
   Noise jumps), thin metal (crawling at full speed booms: tap to creep), fans (hack the fan box for S.fanStop s, or a fan
   on the failing circuit stops by itself for S.failStop s after each strobe), steam vents (a hiss S.hiss s, then a burst),
   drop shafts (hold down to brake, or land with a boom on metal), squeezes (the case won't fit with Bo: ACTION pushes it
   through; Pip catches it on the far side, else it slides down a side chute), dead ends, reels.
   THE SNIFFER (stretch 2 on; two in stretch 4): a robot with one red eye that follows the pair a little slower than a crawl
   (faster with high Noise). A shut vent door stops it for S.cutT s. If it reaches an agent: back to the checkpoint. NOISE
   full: a broom bangs the duct: back to the checkpoint.
   THE FURNACE RUN (the peak, end of stretch 3): the boiler blows and a wall of fire comes up the ducts behind them. Both
   sprint (S.fire.run), Pip's torch finds the arrows, a wrong turn is a dead end. The fire (st.fire: d = cells reached, by
   grid distance from L.fire) hurries when it's far behind and eases when it's close, and is slower after each try. It has a
   checkpoint of its own at the start.
   THE PLUNGE (the finish, end of stretch 4): the last hatch drops them down the tower's laundry chute (st.state 'plunge',
   st.pl): S.pl.len px of free fall. LEFT / RIGHT steer round pipes, beams and fans; two Sniffers dive after them. A bump
   throws a hero up towards the nets at the top; next to the partner they pull each other back down. Then the boathouse.
   GOLD HELP (3 bad events in a stretch, both playing): a gold torch: guards react 50% slower, patterns stay readable
   S.goldRead s after the cone leaves them, and the Sniffer is 20% slower.
   MODES.spyvents.plan(st) is what each agent should do now: the prompts and the computer brain read it. */
(() => {
  const K = SPY, TAU = Math.PI * 2;
  const S = {
    Z: 40, crawl: 128, crawlH: 114, creep: 38, ramp: 0.35, boomV: 78, climb: 110, fall: 270, brake: 90, turn: 11, leash: 520,
    cone: 200, coneA: 0.5, strobeEvery: 4, strobeT: 0.3, arrows: [3, 4, 4, 4], closeArrows: 2,
    noiseGrate: 55, noiseBoom: 25, noiseYow: 15, noiseWrong: 12, noiseRat: 10, drain: 9, goldGuard: 0.5, goldRead: 3,
    fanStop: 5, failStop: 2.2, steamPer: 3.2, steamOn: 0.8, hiss: 0.6, snifV: 78, snifFast: 32, goldSnif: 0.8, cutT: 6,
    catchR: 22, heardT: 1.5, idleWait: 12, goldT: 285, silverT: 460, reels: 30, goldReels: 25,
    fire: { run: 184, wait: 1.1, v: 3.9, ease: 0.9 },
    pl: { len: 5400, half: 215, v: 390, ax: 1900, vx: 330, r: 14, lift: 78, back: 26, pull: 90, top: -178, eye: 205, warn: 1 },
  };
  const Z = S.Z, cx = c => c * Z + Z / 2, cy = r => r * Z + Z / 2;
  const DIRS = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] };

  /* ---------- the four stretches: carved from solid metal ---------- */
  function build(k) {
    const L = { k, g: [], rooms: [], panels: [], fans: [], steams: [], squeezes: [], reels: [], steps: [], arrows: [], doors: [], hatches: [], snif: [], cps: [] };
    const cols = [50, 53, 86, 47][k], rows = [13, 12, 14, 15][k];
    for (let r = 0; r < rows; r++) L.g.push(Array(cols).fill('#'));
    L.cols = cols; L.rows = rows;
    const set = (c, r, ch) => { L.g[r][c] = ch; };
    const h = (r, c0, c1) => { for (let c = c0; c <= c1; c++) if (L.g[r][c] === '#') set(c, r, '.'); };
    const v = (c, r0, r1) => { for (let r = r0; r <= r1; r++) if (L.g[r][c] === '#') set(c, r, '.'); };
    const room = (c0, c1, r0, r1, o = {}) => L.rooms.push({ c0, c1, r0, r1, xa: cx(c0) + 6, xb: cx(c1) - 6, v: o.v || 32, ph: o.ph || 0, prop: o.prop || 'torch', say: o.say });
    const grate = (c, r) => set(c, r, 'g');
    const metal = (r, c0, c1) => { for (let c = c0; c <= c1; c++) set(c, r, 'm'); };
    const steam = (c, r, ph) => { set(c, r, 's'); L.steams.push({ c, r, ph: ph || 0 }); };
    // (a brave one, down a wrong turn, is no step of the route: nobody is sent there)
    const reel = (c, r, brave) => { L.reels.push({ c, r }); if (!brave) L.steps.push({ t: 'reel', i: L.reels.length - 1, c, r }); };
    const cp = (c, r) => L.cps.push({ c, r });
    const go = (c, r) => L.steps.push({ t: 'go', c, r });
    const arrow = (c, r, d) => L.arrows.push({ c, r, d });
    // a panel: the hacker stands at (hc, hr), the light at (lc, lr) shining `ld` onto the panel point (px, py)
    const panel = (kind, target, hc, hr, ld, n, extra) => {
      const [dx, dy] = DIRS[ld], p = { id: L.panels.length, kind, target, hc, hr, lc: hc - dx, lr: hr - dy, ld, n,
        px: cx(hc) + dx * Z / 2, py: cy(hr) + dy * Z / 2, done: false, seq: [] };
      Object.assign(p, extra || {}); L.panels.push(p); return p;
    };
    const door = (c, r, from) => {
      set(c, r, 'D'); const d = { id: L.doors.length, c, r, open: false, cut: 0, broken: false }; L.doors.push(d);
      const [dx, dy] = DIRS[from];
      const p = panel('door', d.id, c - dx, r - dy, from, S.arrows[k]);
      L.steps.push({ t: 'hack', p: p.id });
      // the far-side panel to shut it again behind you (only worth it with a Sniffer close behind)
      const back = { r: 'l', l: 'r', d: 'u', u: 'd' }[from];
      const q = panel('close', d.id, c + dx, r + dy, back, S.closeArrows, { optional: true });
      L.steps.push({ t: 'close', p: q.id });
      return d;
    };
    const hatch = (c, r) => {
      set(c, r, 'H'); const d = { id: L.doors.length, c, r, open: false, cut: 0, broken: false, hatch: true }; L.doors.push(d);
      const p = panel('door', d.id, c, r - 1, 'd', S.arrows[k]);
      L.steps.push({ t: 'hack', p: p.id });
      return d;
    };
    // a fan: hacked at its box (stops S.fanStop s), or on the failing circuit (stops after each strobe)
    const fan = (c, r, from, failing) => {
      set(c, r, 'f'); const f = { id: L.fans.length, c, r, failing: !!failing, stopT: 0, ang: 0 }; L.fans.push(f);
      const [dx, dy] = DIRS[from];
      if (failing) L.steps.push({ t: 'fan', f: f.id, wc: c - dx, wr: r - dy, ac: c + dx, ar: r + dy });
      else { const p = panel('fan', f.id, c - dx, r - dy, from, S.arrows[k]); L.steps.push({ t: 'hack', p: p.id }); L.steps.push({ t: 'go', c: c + dx, r: r + dy, rush: f.id }); }
      return f;
    };
    // a squeeze: the light goes through first and catches the case; else it slides to the chute cell
    const squeeze = (c, r, chute) => {
      set(c, r, 'q'); const q = { id: L.squeezes.length, c, r, bc: c - 1, ac: c + 1, chute };
      L.squeezes.push(q); L.steps.push({ t: 'squeeze', q: q.id });
    };
    const drop = (c, r0, r1) => { for (let r = r0; r <= r1; r++) set(c, r, 'v'); };
    if (k === 0) {
      // Above the Vault: learn the torch, cover it at the grates, one junction, one door
      h(4, 1, 20); L.start = [2, 4];
      grate(7, 4); room(5, 9, 5, 7, { v: 26 });
      v(11, 2, 4); h(2, 11, 14);
      grate(15, 4); room(13, 17, 5, 7, { v: 30, ph: 2, say: true });
      reel(14, 2);
      // the junction at col 20: up to a webbed dead end, right over the break room, down is the way
      v(20, 1, 8); h(1, 20, 24); set(23, 1, 'w'); h(4, 20, 23); grate(22, 4); room(21, 24, 5, 7, { v: 22, ph: 1, prop: 'cup' });
      arrow(20, 4, 'd');
      reel(24, 1); reel(23, 4);
      go(20, 8);
      h(8, 20, 42); cp(25, 8);
      go(25, 8);
      v(29, 8, 10); h(10, 29, 32);
      reel(32, 10);
      door(34, 8, 'r');
      grate(38, 8); room(36, 40, 9, 11, { v: 28 });
      v(42, 5, 8); h(5, 42, 48); v(44, 2, 5);
      go(42, 5);
      reel(44, 2);
      L.exit = [48, 5];
    } else if (k === 1) {
      // The Office Ducts: thin metal, steam, the first fan, and the Sniffer arrives
      h(3, 1, 18); L.start = [2, 3];
      metal(3, 6, 9);
      reel(9, 3);
      steam(12, 3, 0.4);
      v(15, 1, 3); h(1, 15, 18);
      reel(18, 1);
      v(18, 3, 7); h(7, 18, 46);
      arrow(18, 3, 'd');
      fan(24, 7, 'r');
      v(26, 5, 7); h(5, 26, 29);
      cp(27, 7);
      reel(29, 5);
      grate(31, 7); room(29, 33, 8, 10, { v: 30, say: true });
      v(35, 7, 9); h(9, 35, 38); set(37, 9, 'n');
      reel(38, 9);
      steam(38, 7, 1.6); metal(7, 40, 41);
      door(43, 7, 'r');
      v(46, 4, 10); set(46, 9, 'w'); h(4, 46, 51);
      arrow(46, 7, 'u');
      reel(46, 10);
      go(46, 4);
      L.exit = [51, 4];
      L.snif = [{ c: 1, r: 3, after: 25, at: 4 }];
    } else if (k === 2) {
      // The Machine Floor: fans on the failing circuit, squeezes, a long drop onto metal, 5-arrow hacks
      h(3, 1, 20); L.start = [2, 3];
      fan(7, 3, 'r', true);
      v(10, 1, 3); h(1, 10, 12);
      reel(12, 1);
      v(11, 3, 5);
      squeeze(13, 3, [11, 5]);
      drop(20, 4, 8); h(9, 17, 46); metal(9, 19, 21);
      go(20, 9);
      reel(17, 9);
      v(23, 9, 11);
      reel(23, 11);
      cp(24, 9);
      door(28, 9, 'r');
      v(30, 6, 9); h(6, 30, 33); set(33, 6, 'w');
      fan(32, 9, 'r', true);
      grate(35, 9); room(33, 37, 10, 12, { v: 34, say: true });
      v(37, 7, 9);
      squeeze(38, 9, [37, 7]);
      steam(42, 9, 0.8);
      v(44, 9, 11);
      reel(44, 11);
      v(46, 5, 9); h(5, 46, 58); v(48, 3, 5);
      go(46, 5);
      reel(48, 3);
      // the Furnace Run: along, down, along, all the way up, out. The wrong way on is a dead end
      cp(48, 5);
      go(50, 5); L.fire = { c: 46, r: 9, at: 50 };
      v(58, 5, 9); h(5, 58, 62); reel(61, 5, true); arrow(58, 5, 'd');
      go(58, 9);
      h(9, 58, 68); reel(63, 9);
      v(68, 1, 9); h(9, 68, 72); set(72, 9, 'w'); arrow(68, 9, 'u');
      reel(68, 5);
      go(68, 1);
      h(1, 68, 84); reel(76, 1);
      L.exit = [84, 1]; L.slam = 82;
      L.snif = [{ c: 1, r: 3, after: 20, at: 6 }];
    } else {
      // The Long Drop: two Sniffers, everything, then three shaft hatches on the way down to the boathouse
      h(2, 1, 16); L.start = [2, 2];
      grate(6, 2); room(4, 8, 3, 5, { v: 30, say: true });
      metal(2, 10, 12); v(12, 1, 2);
      reel(12, 1);
      steam(14, 2, 0.2);
      v(16, 2, 6); h(6, 16, 44);
      fan(20, 6, 'r');
      v(22, 4, 6);
      reel(22, 4);
      cp(24, 6);
      v(28, 4, 6);
      reel(28, 4);
      grate(30, 6); room(29, 31, 7, 9, { v: 24 });
      v(32, 4, 6);
      squeeze(33, 6, [32, 4]);
      v(35, 6, 8);
      reel(35, 8);
      fan(37, 6, 'r', true);
      reel(44, 6);
      go(40, 6);
      v(40, 6, 14);
      hatch(40, 8); hatch(40, 10); hatch(40, 12);
      L.exit = [40, 14];
      L.snif = [{ c: 1, r: 2, after: 17, at: 4 }, { c: 1, r: 2, after: 17, at: 16 }];
    }
    L.steps.push({ t: 'exit', c: L.exit[0], r: L.exit[1] });
    // where each step is (for the checkpoint's step: the first step at or past it)
    for (const s of L.steps) s.at = s.c != null ? s.c : s.p != null ? L.panels[s.p].hc : s.f != null ? s.wc : s.q != null ? L.squeezes[s.q].bc : 0;
    for (const q of L.cps) q.step = L.steps.findIndex(s => s.at >= q.c);
    return L;
  }

  /* ---------- the grid ---------- */
  const chAt = (st, c, r) => (r < 0 || c < 0 || r >= st.L.rows || c >= st.L.cols) ? '#' : st.L.g[r][c];
  const cellOf = (x, y) => ({ c: Math.floor(x / Z), r: Math.floor(y / Z) });
  function doorAt(st, c, r) { for (const d of st.L.doors) if (d.c === c && d.r === r) return d; return null; }
  function fanAt(st, c, r) { for (const f of st.L.fans) if (f.c === c && f.r === r) return f; return null; }
  const fanSpin = (st, f) => f.stopT <= 0;
  // can agent a (or the Sniffer: a = null) be in cell (c, r)?
  function passable(st, c, r, a) {
    const ch = chAt(st, c, r);
    if (ch === '#') return false;
    if (ch === 'D' || ch === 'H') { const d = doorAt(st, c, r); return d.open || d.broken; }
    if (ch === 'f') return !fanSpin(st, fanAt(st, c, r));
    if (ch === 'q' && a && st.caseOn === a.id) return false;
    return true;
  }
  // grid distances from (c, r) over passable cells (BFS; the brain and the Sniffer use it)
  function bfs(st, c0, r0, a, opts) {
    const L = st.L, D = new Int32Array(L.cols * L.rows).fill(-1), q = [c0 + r0 * L.cols];
    D[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const id = q[i], c = id % L.cols, r = (id / L.cols) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dx, nr = r + dy;
        if (nc < 0 || nr < 0 || nc >= L.cols || nr >= L.rows) continue;
        const nid = nc + nr * L.cols;
        if (D[nid] >= 0) continue;
        if (!passable(st, nc, nr, a) && !(opts && opts.thru && opts.thru(nc, nr))) continue;
        // drop shafts are one way (down). Distances run back from the target (how far each cell is from getting
        // there), so the step that's refused is climbing up out of a shaft cell into this one; opts.fwd for the other way
        if (opts && opts.fwd ? dy < 0 && chAt(st, c, r) === 'v' : dy > 0 && chAt(st, nc, nr) === 'v') continue;
        D[nid] = D[id] + 1; q.push(nid);
      }
    }
    return D;
  }

  /* ---------- state ---------- */
  function room(st, def, k) {
    st.k = k; st.L = build(k);
    st.lightId = 0; st.hackId = 1;
    st.rc = { bad: 0 }; st.gold = false; st.cp = null; st.cpN = 0; st.cpTries = 0; st.pl = null; st.shut = 0; st.open = 1; st.segStart = G.time; st.state = 'go'; st.endT = 0;
    st.got = st.L.reels.map(() => false);
    for (const p of st.L.panels) p.seq = Array.from({ length: p.n }, () => 'lrud'[Math.floor(Math.random() * 4)]);
    place(st, false);
    K.fx(st);
    K.actLabels(['cover', 'hack'], 'hack');
    Lens.cut(1.5, st.ag[0].x - st.camX + 60, st.ag[0].y - st.camY);
    if (k === 0) st.radioDue = 0.5;
  }
  function place(st, atCp) {
    const L = st.L, cp = atCp && st.cp, at = cp ? [cp.c, cp.r] : L.start, step = cp ? cp.step : 0;
    st.ag = [0, 1].map(id => {
      const off = id === st.lightId ? 0 : -1;
      const c = passable(st, at[0] + off, at[1], null) ? at[0] + off : at[0];
      return { id, x: cx(c), y: cy(at[1]), dir: [1, 0], td: [1, 0], cover: false, holdT: 0, v: 0, boomT: 0, step, prevA: false, prevK: {}, inT: 0, web: 0, yowT: 0, fallV: 0, ratT: 0, scare: 0, go: 0 };
    });
    st.fire = L.fire ? { on: false, t: 0, d: 0, D: null } : null;
    st.T = 0; st.noise = 0; st.quietT = 0; st.hack = null; st.caseOn = st.hackId; st.caseAt = null;
    for (const f of L.fans) f.stopT = 0;
    // things past the checkpoint reset; doors and hatches before it stay open
    for (const d of L.doors) if (!cp || d.c > cp.c || (d.c === cp.c && d.r > cp.r)) { d.open = false; d.cut = 0; d.broken = false; }
    for (const p of L.panels) { const d = p.kind === 'door' || p.kind === 'close' ? L.doors[p.target] : null; if (!cp || (d ? d.c > cp.c : p.hc > cp.c)) p.done = false; }
    const back = cp ? backCell(st, cp.c, cp.r, 12) : null;
    st.snif = L.snif.map(s => ({ x: cx(cp ? back[0] : s.c), y: cy(cp ? back[1] : s.r), at: cp ? 6 + 2 * Math.min(4, st.cpTries || 0) + (s.at - L.snif[0].at) : s.at, after: cp ? null : s.after, cpx: cp ? cx(cp.c) : 0, cpy: cp ? cy(cp.r) : 0, grace: 6 + 3 * Math.min(4, st.cpTries || 0), armT: null, on: false, cutT: 0, eye: 0 }));
    st.camX = clamp(st.ag[0].x - W / 2, 0, L.cols * Z - W); st.camY = clamp(st.ag[0].y - H / 2, 0, Math.max(0, L.rows * Z - H));
    st.litT = {};
  }
  // (restarts from the stretch's start count too, so the Sniffer slows down for a team that keeps being caught there)
  function restart(st) {
    const key = (st.cp ? st.cp.c + ',' + st.cp.r : 'start') + ',' + st.k + (st.pl ? 'p' : ''); st.cpTries = st.cpKey === key ? (st.cpTries || 0) + 1 : 1; st.cpKey = key; st.open = 1;
    if (st.pl) { plunge(st, true); return; }
    place(st, true); st.state = 'go'; Lens.cut(1.5, st.ag[0].x - st.camX, st.ag[0].y - st.camY);
  }

  /* ---------- light ---------- */
  const strobeOn = st => (st.T % S.strobeEvery) < S.strobeT;
  const strobeSince = st => st.T % S.strobeEvery;
  // is (x, y) inside the uncovered torch cone? (with a line of sight down the ducts)
  function inCone(st, x, y, lt) {
    lt = lt || st.ag[st.lightId];
    if (lt.cover) return false;
    const dx = x - lt.x, dy = y - lt.y, d = Math.hypot(dx, dy);
    if (d > S.cone) return false;
    if (d > 8) { const cos = (dx * lt.td[0] + dy * lt.td[1]) / d; if (cos < Math.cos(S.coneA)) return false; }
    for (let s = 6; s < d - 4; s += 8) { const c = cellOf(lt.x + dx * s / d, lt.y + dy * s / d); if (chAt(st, c.c, c.r) === '#') return false; }
    return true;
  }
  // a room's Zero: walking back and forth below its grates
  function zeroX(rm, T) {
    const span = rm.xb - rm.xa, per = 2 * span / rm.v + 3, u = ((T + rm.ph * 2.1) % per + per) % per;
    if (u < 1.5) return rm.xa;
    if (u < 1.5 + span / rm.v) return rm.xa + (u - 1.5) * rm.v;
    if (u < 3 + span / rm.v) return rm.xb;
    return rm.xb - (u - 3 - span / rm.v) * rm.v;
  }
  function grates(st) {
    const out = [];
    st.L.g.forEach((row, r) => row.forEach((ch, c) => { if (ch === 'g') out.push({ c, r, x: cx(c), y: cy(r) }); }));
    return out;
  }
  const roomUnder = (st, g) => st.L.rooms.find(rm => g.c >= rm.c0 && g.c <= rm.c1 && rm.r0 === g.r + 1);
  // would the cone light a grate with its Zero underneath (now, or within `ahead` s)?
  function grateRisk(st, lt, ahead) {
    for (const g of st.grates) {
      if (!inCone(st, g.x, g.y, Object.assign({}, lt, { cover: false }))) continue;
      const rm = roomUnder(st, g); if (!rm) continue;
      for (let t = 0; t <= ahead; t += 0.1) if (Math.abs(zeroX(rm, st.T + t) - g.x) < 30) return g;
    }
    return null;
  }
  function steamPhase(sv, T) { const u = ((T + sv.ph) % S.steamPer + S.steamPer) % S.steamPer; return u < S.steamOn ? 'on' : u > S.steamPer - S.hiss ? 'hiss' : 'off'; }
  const steamAt = (st, c, r) => st.L.steams.find(s => s.c === c && s.r === r);

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.L) return;
    K.track(st);
    st.waiting = st.state === 'go' && K.idle(st, dt, S.idleWait);
    const live = G.introT <= 0 && !st.waiting && st.state === 'go';
    st.clock += dt; if (G.introT <= 0) st.open = Math.max(0, st.open - dt * 2.2);
    if (live) {
      st.T += dt;
      if (st.radioDue != null && (st.radioDue -= dt) <= 0) { st.radioDue = null; K.control(st, K.STORY.spyvents); }
      st.made = 0;
      fans(st, dt);
      for (const a of st.ag) agent(st, a, dt);
      hackStep(st);
      lights(st, dt);
      caseStep(st);
      pickups(st);
      if (st.state === 'go') fireStep(st, dt);
      if (st.state === 'go') sniffers(st, dt);
      progress(st);
      if (st.made > 0) st.quietT = 0; else { st.quietT += dt; if (st.quietT > 0.6) st.noise = Math.max(0, st.noise - S.drain * dt); }
      if (st.noise >= 100) heard(st);
      if (st.state === 'go') {
        const E = st.L.exit, near = a => { const c = cellOf(a.x, a.y); return Math.abs(c.c - E[0]) <= 1 && c.r === E[1] || (c.c === E[0] && Math.abs(c.r - E[1]) <= 1); };
        if (st.ag.every(near)) st.k === 3 ? plunge(st) : through(st);
      }
    } else if (st.state === 'heard' || st.state === 'caught') { st.endT += dt; st.shut = clamp((st.endT - S.heardT + 0.45) / 0.45, 0, 1); if (st.endT > S.heardT) { st.shut = 0; restart(st); } }
    else if (st.state === 'end') { st.endT += dt; st.shut = clamp((st.endT - 0.9) / 0.6, 0, 1); if (st.endT > 1.55) nextRoom(); }
    else if (st.state === 'plunge') plungeStep(st, dt);
    else if (st.state === 'splash') { st.endT += dt; if (st.endT > 2.9 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; levelClear(); } }
    K.tickControl(st, dt);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    for (const a of st.ag) { if (a.web > 0) a.web -= dt * 0.15; if (a.yowT > 0) a.yowT -= dt; a.go += Math.abs(a.x - (a.px || a.x)) + Math.abs(a.y - (a.py || a.y)); a.px = a.x; a.py = a.y; }
    camera(st, dt);
    K.tickFx(st, dt);
    mirrorOut(st);
  }
  // out of a stretch: the way out swings open; behind the Furnace Run a steel door comes down in front of the fire
  function through(st) {
    st.state = 'end'; st.endT = 0; st.stats.roomT[st.k] = G.time - st.segStart; Sfx.play('spySting');
    if (st.fire && st.fire.on) { st.fire.shut = true; Sfx.play('spyventsHatchClang'); Sfx.play('spyventsBoiler'); Lens.kick(26, 0); Lens.punch(0.08); const x = cx(st.L.slam), y = cy(st.L.exit[1]); A().fx(st, x, y, (X, Y) => { FX.hit(X, Y, { k: 1.6, col: '#ffb060', dir: 0 }); FX.smoke(X, Y, 10, 'rgba(60,50,50,0.7)', 14); }); word(st, x, y - 30, 'CLANG!', '#ffe0a0', 26); }
  }
  function wants(id) {
    const i = G.players[id].input;
    return { x: (i.right ? 1 : 0) - (i.left ? 1 : 0), y: (i.down ? 1 : 0) - ((i.jump || i.up) ? 1 : 0), act: !!i.act, k: { l: !!i.left, r: !!i.right, u: !!(i.jump || i.up), d: !!i.down } };
  }
  const partnerOf = (st, a) => st.ag[1 - a.id];
  // (paint) a word, or any effect, at a spot of the ducts
  const A = () => SPY.art, word = (st, x, y, t, col, size) => A().word(st, x, y, t, col, size);
  function makeNoise(st, n, x, y, why) {
    if (st.fire && st.fire.on) return; // (nobody hears a thing over the fire)
    st.noise = Math.min(100, st.noise + n); st.made += n;
    if (why) word(st, x, y - 24, why, '#ffd0c8', 20);
  }
  function bad(st) { st.rc.bad++; if (!st.gold && st.rc.bad >= 3 && K.both(st)) { st.gold = true; K.goldHelp(st, 'Gold torch! Guards are slower to notice, and the Sniffer is slower.'); } }
  function agent(st, a, dt) {
    const w = wants(a.id), isLight = a.id === st.lightId;
    // the wrist screen takes the arrows while it's open
    if (st.hack && st.hack.who === a.id) {
      for (const d of 'lrud') { if (w.k[d] && !a.prevK[d]) hackPress(st, d); }
      a.prevK = Object.assign({}, w.k);
      if (w.act && !a.prevA) { st.hack = null; Sfx.play('spyventsScreenOff'); }
      a.prevA = w.act; a.holdT = 0; return;
    }
    a.prevK = Object.assign({}, w.k);
    if (isLight) { const was = a.cover; a.cover = w.act; if (a.cover !== was) Sfx.play(a.cover ? 'spyventsTorchCover' : 'spyventsTorchClick'); }
    else {
      if (w.act && !a.prevA) hackerAct(st, a);
    }
    a.prevA = w.act;
    if (w.x || w.y) { a.td = w.y ? [0, w.y] : [w.x, 0]; }
    const c = cellOf(a.x, a.y), ch = chAt(st, c.c, c.r);
    // a drop shaft: fall (hold ▼ to brake)
    if (ch === 'v' && Math.abs(a.x - cx(c.c)) < 2) {
      a.x = cx(c.c);
      const v = w.y > 0 ? S.brake : S.fall; a.fallV = v; a.dir = [0, 1]; a.holdT = 0;
      const ny = a.y + v * dt, nr = cellOf(a.x, ny).r;
      if (nr === c.r || chAt(st, c.c, nr) === 'v') { a.y = ny; return; }
      // landing in the cell below the shaft
      if (!passable(st, c.c, nr, a)) { a.y = Math.min(ny, cy(c.r)); return; }
      a.y = cy(nr); A().fx(st, a.x, a.y + 16, (X, Y) => { FX.dust(X, Y, 0, 8, 'rgba(190,200,205,0.6)'); }); if (v > 150) Lens.kick(0, 8);
      if (chAt(st, c.c, nr) === 'm' && v > 150) { makeNoise(st, S.noiseBoom, a.x, a.y, 'BOOM!'); Sfx.play('spyventsMetalBoom'); st.stats.booms++; bad(st); }
      else Sfx.play('spyventsLandSoft');
      a.fallV = 0;
      return;
    }
    if (!w.x && !w.y) { a.holdT = 0; a.v = 0; return; }
    a.holdT += dt;
    const hot = st.fire && st.fire.on, full = hot ? S.fire.run : isLight ? S.crawl : S.crawlH, sp = S.creep + (full - S.creep) * Math.min(1, a.holdT / (hot ? 0.12 : S.ramp));
    a.v = sp;
    let step = sp * dt;
    const o = partnerOf(st, a);
    const tryAxis = (dx, dy) => {
      const cc = cellOf(a.x, a.y), mx = cx(cc.c), my = cy(cc.r);
      if (dx) {
        if (Math.abs(a.y - my) > 0.5) return false;
        const nx = a.x + dx * step, beyond = (nx - mx) * dx > 0;
        if (beyond && !passable(st, cc.c + dx, cc.r, a)) { if ((a.x - mx) * dx < 0) { a.x = mx; return true; } bump(st, a, cc.c + dx, cc.r); return false; }
        if (Math.hypot(nx - o.x, a.y - o.y) > S.leash && Math.hypot(nx - o.x, a.y - o.y) > Math.hypot(a.x - o.x, a.y - o.y)) { a.leashT = (a.leashT || 0) + dt; return false; }
        a.x = nx; return true;
      }
      if (Math.abs(a.x - mx) > 0.5) return false;
      const ny = a.y + dy * step, beyond = (ny - my) * dy > 0;
      if (dy < 0 && chAt(st, cc.c, cc.r - 1) === 'v' && beyond) return false;
      if (beyond && !passable(st, cc.c, cc.r + dy, a)) { if ((a.y - my) * dy < 0) { a.y = my; return true; } bump(st, a, cc.c, cc.r + dy); return false; }
      if (Math.hypot(a.x - o.x, ny - o.y) > S.leash && Math.hypot(a.x - o.x, ny - o.y) > Math.hypot(a.x - o.x, a.y - o.y)) { a.leashT = (a.leashT || 0) + dt; return false; }
      a.y = ny; return true;
    };
    // line up for a turn a few px early, then go
    const cc = cellOf(a.x, a.y), mx = cx(cc.c), my = cy(cc.r);
    let moved = false;
    const px0 = a.x, py0 = a.y;
    if (w.y) {
      if (Math.abs(a.x - mx) <= S.turn && (passable(st, cc.c, cc.r + w.y, a) || (a.y - my) * w.y < 0)) { a.x = mx; moved = tryAxis(0, w.y); }
      else if (!w.x && Math.abs(a.x - mx) > 0.5 && Math.abs(a.x - mx) <= Z / 2) { const d = Math.sign(mx - a.x); if (Math.abs(a.x - mx) < step) a.x = mx; else a.x += d * step; moved = true; }
    }
    if (!moved && w.x) {
      if (Math.abs(a.y - my) <= S.turn) { a.y = my; moved = tryAxis(w.x, 0); }
      else if (Math.abs(a.y - my) <= Z / 2) { const d = Math.sign(my - a.y); if (Math.abs(a.y - my) < step) a.y = my; else a.y += d * step; moved = true; }
    }
    if (!moved) return;
    a.leashT = 0;
    // the way it really went (a held diagonal used to read as "up" at every cell's middle, so a steam burst there
    // hopped the agent back into the solid metal above the duct)
    { const mx2 = a.x - px0, my2 = a.y - py0; if (Math.abs(my2) > Math.abs(mx2)) a.dir = [0, Math.sign(my2)]; else if (mx2) a.dir = [Math.sign(mx2), 0]; }
    // what's underfoot
    const now = cellOf(a.x, a.y), ch2 = chAt(st, now.c, now.r);
    if (ch2 === 'm') {
      a.boomT -= dt;
      if (sp > S.boomV && a.boomT <= 0) { a.boomT = 0.6; makeNoise(st, S.noiseBoom, a.x, a.y, 'BOOM!'); Lens.kick(0, 7); A().fx(st, a.x, a.y + 16, (X, Y) => FX.ring(X, Y, 46, 'rgba(255,220,200,0.8)', 3, 0.35)); Sfx.play('spyventsMetalBoom'); st.stats.booms++; bad(st); }
      else if (G.time - (a.dentT || 0) > 0.45) { a.dentT = G.time; Sfx.play('spyventsMetalCreak'); }
    } else if (G.time - (a.scuffT || 0) > 0.32) { a.scuffT = G.time; Sfx.play('spyventsCrawlScuff'); }
    if (ch2 === 'w' && a.web <= 0.2) { a.web = 1; Sfx.play('spyventsCobweb'); }
    if (ch2 === 'n') { if (G.time - a.ratT > 3) { a.ratT = G.time; makeNoise(st, S.noiseRat, a.x, a.y, 'Squeak!'); Sfx.play('spyventsRatSqueak'); } }
    const sv = steamAt(st, now.c, now.r);
    if (sv && steamPhase(sv, st.T) === 'on' && a.yowT <= 0) yow(st, a);
  }
  function yow(st, a) {
    a.yowT = 1.2;
    // a hop back one cell the way it came (never into solid metal: else it just stays put)
    const c0 = cellOf(a.x, a.y), bc = c0.c - a.dir[0], br = c0.r - a.dir[1], c = passable(st, bc, br, a) ? { c: bc, r: br } : c0;
    a.x = cx(c.c); a.y = cy(c.r);
    A().fx(st, a.x, a.y, (X, Y) => FX.smoke(X, Y, 8, 'rgba(235,245,250,0.85)', 12)); Lens.kick(0, -6);
    makeNoise(st, S.noiseYow, a.x, a.y, 'Yow!'); Sfx.play('spyventsSteamYow'); st.stats.yows++; bad(st);
  }
  function bump(st, a, c, r) { if (G.time - (a.bumpT || 0) > 0.8) { a.bumpT = G.time; if (chAt(st, c, r) === 'f') Sfx.play('spyventsFanThwack'); } }
  function hackerAct(st, a) {
    // push the briefcase through a squeeze
    for (const q of st.L.squeezes) if (st.caseOn === a.id && cellOf(a.x, a.y).c === q.bc && cellOf(a.x, a.y).r === q.r && Math.abs(a.x - cx(q.bc)) < 10) {
      const lt = st.ag[st.lightId];
      if (Math.hypot(lt.x - cx(q.ac), lt.y - cy(q.r)) < 30) { st.caseOn = lt.id; Sfx.play('spyventsCaseCatch'); word(st, lt.x, lt.y - 26, 'Got it!', '#8fe3b0', 20); }
      else { st.caseOn = null; st.caseAt = { x: cx(q.chute[0]), y: cy(q.chute[1]) }; Sfx.play('spyventsCaseSlide'); word(st, a.x, a.y - 26, 'Oops!', '#ffd0c8', 22); st.stats.chutes++; }
      return;
    }
    // a panel
    for (const p of st.L.panels) if (!p.done && cellOf(a.x, a.y).c === p.hc && cellOf(a.x, a.y).r === p.hr && Math.hypot(a.x - cx(p.hc), a.y - cy(p.hr)) < 12) {
      if (p.kind === 'close' && !doorAt(st, st.L.doors[p.target].c, st.L.doors[p.target].r).open) continue;
      st.hack = { who: a.id, p: p.id, i: 0 }; Sfx.play('spyventsScreenOn'); return;
    }
  }
  const readable = (st, p) => inCone(st, p.px, p.py) || (st.gold && st.T - (st.litT[p.id] || -99) < S.goldRead);
  function hackPress(st, d) {
    const h = st.hack, p = st.L.panels[h.p];
    if (p.seq[h.i] === d) {
      h.i++; Sfx.play('spyventsKeyClick');
      if (h.i >= p.seq.length) {
        p.done = true; st.hack = null; Sfx.play('spyventsAccessGranted'); st.stats.hacks++;
        if (p.kind === 'door') { const dd = st.L.doors[p.target]; dd.open = true; dd.openT = st.clock; Sfx.play(dd.hatch ? 'spyventsHatchClang' : 'spyventsDoorSlide'); A().fx(st, cx(dd.c), cy(dd.r), (X, Y) => { FX.sparks(X, Y, 12, '#9dffc0'); FX.ring(X, Y, 40, 'rgba(120,255,170,0.8)', 3, 0.4); }); Lens.punch(0.03); }
        if (p.kind === 'close') { const dd = st.L.doors[p.target]; dd.open = false; dd.cut = 0; Sfx.play('spyventsDoorSlide'); word(st, cx(dd.c), cy(dd.r) - 26, 'Shut!', '#8fe3b0', 20); }
        if (p.kind === 'fan') { const f = st.L.fans[p.target]; f.stopT = S.fanStop; p.done = false; Sfx.play('spyventsFanWhine'); }
      }
    } else { h.i = 0; Sfx.play('spyventsWrongBuzz'); makeNoise(st, S.noiseWrong, cx(p.hc), cy(p.hr), 'Bzzt!'); st.stats.wrong++; }
  }
  function fans(st, dt) {
    for (const f of st.L.fans) {
      if (f.failing && strobeSince(st) < dt * 1.5 && st.T > 0.5) { f.stopT = S.failStop; Sfx.play('spyventsFanWhine'); }
      // a hacked fan stays stopped while one of us is through and the other isn't (both must get through)
      const split = !f.failing && f.stopT > 0 && f.stopT < 1 && Math.sign(st.ag[0].x - cx(f.c)) !== Math.sign(st.ag[1].x - cx(f.c));
      if (split) f.stopT = 1;
      if (f.stopT > 0) { f.stopT -= dt; if (f.stopT <= 0) { // spinning again: push anyone in it out to the nearer side
        for (const a of st.ag) { const c = cellOf(a.x, a.y); if (c.c === f.c && c.r === f.r) { const side = a.x < cx(f.c) ? -1 : 1; a.x = cx(f.c + side); } }
        Sfx.play('spyventsFanSpinUp'); } }
      f.ang += (f.stopT > 0 ? 0.6 : 14) * dt;
    }
  }
  function hackStep(st) { if (st.hack) { const p = st.L.panels[st.hack.p], a = st.ag[st.hack.who]; if (Math.hypot(a.x - cx(p.hc), a.y - cy(p.hr)) > 14) st.hack = null; } }
  function lights(st, dt) {
    const lt = st.ag[st.lightId];
    for (const p of st.L.panels) if (inCone(st, p.px, p.py)) st.litT[p.id] = st.T;
    // a lit grate with a Zero under it: he looks up, Noise jumps
    st.looking = [];
    for (const g of st.grates) {
      if (!inCone(st, g.x, g.y, lt)) continue;
      const rm = roomUnder(st, g); if (!rm) continue;
      if (Math.abs(zeroX(rm, st.T) - g.x) < 30) {
        makeNoise(st, S.noiseGrate * (st.gold ? S.goldGuard : 1) * dt);
        st.looking.push(rm);
        if (G.time - (rm.heyT || 0) > 1.6) { rm.heyT = G.time; Sfx.play('spyHey'); word(st, g.x, g.y + 40, 'Huh?', '#ffd0c8', 20); }
      }
    }
    // Count Zero on the tannoy, now and then, up through a grate on screen
    st.tannoy = (st.tannoy || 8) - dt;
    if (st.tannoy <= 0) {
      st.tannoy = 14 + Math.random() * 8;
      const vis = st.grates.filter(g => g.x > st.camX && g.x < st.camX + W && g.y > st.camY && g.y < st.camY + H);
      if (vis.length) { const g = vis[Math.floor(Math.random() * vis.length)]; word(st, g.x, g.y + 60, ['FIND THEM!', 'CHECK THE VENTS!', 'MY DIAMOND!'][Math.floor(Math.random() * 3)], '#ffb0a0', 20); Sfx.play('spyventsTannoy'); }
    }
  }
  function caseStep(st) {
    const hk = st.ag[st.hackId];
    if (st.caseOn === st.lightId && Math.hypot(hk.x - st.ag[st.lightId].x, hk.y - st.ag[st.lightId].y) < 30) { const c = cellOf(hk.x, hk.y); if (chAt(st, c.c, c.r) !== 'q') st.caseOn = hk.id; }
    if (st.caseOn == null && st.caseAt && Math.hypot(hk.x - st.caseAt.x, hk.y - st.caseAt.y) < 20) { st.caseOn = hk.id; st.caseAt = null; Sfx.play('spyventsCaseCatch'); }
  }
  function pickups(st) {
    st.L.reels.forEach((e, i) => {
      if (st.got[i]) return;
      for (const a of st.ag) if (Math.hypot(a.x - cx(e.c), a.y - cy(e.r)) < 18) {
        st.got[i] = true; st.reels++; st.reelGot[st.k] = (st.reelGot[st.k] || 0) + 1;
        Sfx.play('spyIntel'); A().fx(st, cx(e.c), cy(e.r), (X, Y) => { FX.glint(X, Y, '#fff1c0'); FX.sparks(X, Y, 8, '#ffe08a'); }); word(st, cx(e.c), cy(e.r) - 20, '+1', '#fff1c0', 20);
        break;
      }
    });
  }
  function sniffers(st, dt) {
    if (!st.snif.length || st.fire && st.fire.on) return;
    let D = null;
    for (const s of st.snif) {
      // it comes in S.at s after both are past column `after`
      if (s.armT == null) {
        // after a restart it comes in once both have moved off the checkpoint (or after a grace that grows with each try)
        const go = s.after == null ? st.T > s.grace || st.ag.every(a => Math.hypot(a.x - s.cpx, a.y - s.cpy) > Z * 2.5) : st.ag.every(a => a.x >= cx(s.after));
        if (go) s.armT = st.T; else continue;
      }
      if (!s.on) { if (st.T - s.armT >= s.at) { s.on = true; Sfx.play('spyventsSnifferBeep'); if (!st.met) { st.met = true; HUD.say('Something is in the ducts behind you...', 3); } } else continue; }
      s.eye += dt;
      const sc = cellOf(s.x, s.y), mx = cx(sc.c), my = cy(sc.r);
      // cutting through a shut door
      if (s.cutting) {
        const d = s.cutting; d.cut += dt; if (Math.floor(d.cut * 5) !== Math.floor((d.cut - dt) * 5)) Sfx.play('spyventsSnifferCut');
        if (Math.random() < 0.3) A().fx(st, cx(d.c) - 8, cy(d.r), (X, Y) => FX.sparks(X, Y, 2, '#ffd070'));
        if (d.cut >= S.cutT) { d.broken = true; s.cutting = null; Sfx.play('spyventsDoorSlide'); A().fx(st, cx(d.c), cy(d.r), (X, Y) => FX.hit(X, Y, { k: 0.8, col: '#ffb060' })); }
        continue;
      }
      if (!D) { D = st.ag.map(a => { const c = cellOf(a.x, a.y); return bfs(st, c.c, c.r, null, { thru: (c2, r2) => { const ch = chAt(st, c2, r2); return ch === 'D' || ch === 'H' || ch === 'f'; } }); }); }
      const id = sc.c + sc.r * st.L.cols;
      const dist = D.map(d => d[id] < 0 ? 1e9 : d[id]), tgt = dist[0] <= dist[1] ? 0 : 1, Dm = D[tgt];
      // to the neighbour cell that's one closer (once lined up with the middle of this one)
      let best = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (sc.c + dx) + (sc.r + dy) * st.L.cols; if (Dm[n] >= 0 && Dm[n] < Dm[id]) best = [dx, dy]; }
      const a = st.ag[tgt];
      let tx = a.x, ty = a.y;
      if (best && Dm[id] > 0) { tx = cx(sc.c + best[0]); ty = cy(sc.r + best[1]); const ch = chAt(st, sc.c + best[0], sc.r + best[1]);
        if ((ch === 'D' || ch === 'H') && !passable(st, sc.c + best[0], sc.r + best[1], null) && Math.hypot(s.x - mx, s.y - my) < 3) { s.cutting = doorAt(st, sc.c + best[0], sc.r + best[1]); continue; }
        if (ch === 'f' && !passable(st, sc.c + best[0], sc.r + best[1], null) && Math.hypot(s.x - mx, s.y - my) < 3) continue;
        // keep to the rails: first line up on the cell's middle
        if (best[0] && Math.abs(s.y - my) > 1) { tx = s.x; ty = my; } else if (best[1] && Math.abs(s.x - mx) > 1) { tx = mx; ty = s.y; }
      }
      // each catch at the same checkpoint slows it a little (down to 60%), so a team that keeps getting caught gets through
      const v = (S.snifV + (st.noise > 50 ? S.snifFast : 0)) * (st.gold ? S.goldSnif : 1) * Math.max(0.6, 1 - 0.1 * (st.cpTries || 0));
      const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
      if (d > 0.01) { const m = Math.min(d, v * dt); s.x += dx / d * m; s.y += dy / d * m; s.face = Math.sign(dx) || s.face || 1; }
      if (Math.floor(s.eye * 4) !== Math.floor((s.eye - dt) * 4) && Math.hypot(s.x - st.camX - W / 2, s.y - st.camY - H / 2) < 700) Sfx.play('spyventsSnifferTick');
      for (const q of st.ag) if (Math.hypot(q.x - s.x, q.y - s.y) < S.catchR) { caught(st, q); return; }
    }
  }
  function heard(st) { if (st.state !== 'go') return; st.state = 'heard'; st.endT = 0; st.stats.heard++; bad(st); st.hack = null; Sfx.play('spyventsBroomBang'); Sfx.play('spyGrumble'); const a = st.ag[0]; Lens.kick(0, -16); word(st, a.x, a.y - 34, 'HEARD!', '#ffd0c8', 32); A().fx(st, a.x, a.y + 20, (X, Y) => FX.hit(X, Y, { k: 1, col: '#ffd070', dir: -Math.PI / 2 })); }
  function caught(st, a) { if (st.state !== 'go') return; st.state = 'caught'; st.endT = 0; st.stats.caught++; bad(st); st.hack = null; Sfx.play('spyventsSnifferNet'); a = a || st.ag[0]; a.net = true; Lens.punch(0.12); word(st, a.x, a.y - 34, 'CAUGHT!', '#ffd0c8', 32); A().fx(st, a.x, a.y, (X, Y) => FX.hit(X, Y, { k: 0.8, col: '#ff8070' })); }

  /* ---------- the Furnace Run ---------- */
  // how far (x, y) is from the boiler along the ducts, in cells
  function fireDist(st, x, y) {
    const D = st.fire.D, n = st.L.cols, c = cellOf(x, y), d = D[c.c + c.r * n]; if (d < 0) return 99;
    const ox = x - cx(c.c), oy = y - cy(c.r), h = Math.abs(ox) > Math.abs(oy), q = h ? D[c.c + Math.sign(ox) + c.r * n] : D[c.c + (c.r + Math.sign(oy)) * n];
    return q >= 0 ? d + (q - d) * Math.max(Math.abs(ox), Math.abs(oy)) / Z : d;
  }
  function fireStep(st, dt) {
    const f = st.fire, F = st.L.fire; if (!f) return;
    if (!f.on) {
      if (!st.ag.every(a => a.x >= cx(F.at) - 10)) return;
      f.on = true; f.t = 0; f.d = 0; f.D = bfs(st, F.c, F.r, null, { fwd: true, thru: (c, r) => 'DHf'.includes(chAt(st, c, r)) }); st.hack = null; st.noise = 0;
      Sfx.play('spyventsBoiler'); Lens.kick(18, 10); Lumen.flash('#ff8a3c', 0.5); word(st, st.ag[0].x, st.ag[0].y - 32, 'RUN!', '#ffd070', 36);
    }
    f.t += dt;
    const near = Math.min(...st.ag.map(a => fireDist(st, a.x, a.y))) - f.d; f.near = near;
    if (f.t > S.fire.wait) f.d += dt * S.fire.v * Math.pow(S.fire.ease, Math.min(4, st.cpTries || 0)) * (near > 7 ? 1.6 : near > 5 ? 1.2 : near < 2.6 ? 0.76 : 1);
    if (Math.floor(f.t * 3) !== Math.floor((f.t - dt) * 3)) { Sfx.play('spyventsFireRoar'); Lens.kick(Math.sin(f.t * 40) * 5, Math.cos(f.t * 31) * 4); }
    for (const q of st.snif) if (q.on && !q.gone && fireDist(st, q.x, q.y) < f.d + 0.5) { q.gone = true; q.on = false; q.armT = 1e9; A().fx(st, q.x, q.y, (X, Y) => FX.boom(X, Y, 0.9)); Sfx.play('spyventsSnifferBeep'); }
    for (const a of st.ag) if (fireDist(st, a.x, a.y) - f.d < 0.3) {
      st.state = 'caught'; st.endT = 0; st.stats.burnt++; a.sooty = true; Sfx.play('spyventsSteamYow'); Sfx.play('spyventsBoiler'); Lens.punch(0.12); word(st, a.x, a.y - 34, 'TOO HOT!', '#ffd070', 32); A().fx(st, a.x, a.y, (X, Y) => { FX.boom(X, Y, 0.7); }); return;
    }
  }

  /* ---------- the Plunge ---------- */
  // what sticks out into the laundry chute: [depth, kind, ...]. solid(row, t) gives the closed bits of its width at time t
  const HALF = S.pl.half, ROWS = [
    [640, 'plank', -HALF, -8], [960, 'plank', 8, HALF], [1270, 'gap', 0, 78], [1680, 'pipe', -92, 92], [2010, 'sheet', -165, 25], [2330, 'fan', 62, 1.6, 96], [2700, 'plank', -HALF, 46], [3010, 'plank', -46, HALF],
    [3340, 'fans', 50, 118], [3700, 'gap', -90, 72], [4010, 'sheet', -40, 165], [4330, 'pipe', -112, 112], [4650, 'gap', 90, 72], [5000, 'fan', 66, 2.1, 100],
  ].map(q => ({ d: q[0], kind: q[1], a: q[2], b: q[3], c: q[4] }));
  const FILMS = [[-110, 800], [110, 1120], [0, 1430], [-150, 2160], [140, 2850], [-150, 3170], [0, 3340], [-90, 3850], [0, 4160], [90, 4480], [-150, 4820], [0, 5230]].filter((_, i) => i % 2 === 0);
  const HUNTS = [[1150, 0, 0], [1950, 1, 1], [2750, 0, 1], [3500, 1, 0], [4250, 0, 0], [4250, 1, 1]]; // [depth, which Sniffer, after whom]
  const fanX = (q, t) => q.kind === 'fan' ? Math.sin(t * q.b) * q.c : 0;
  function solid(q, t) {
    if (q.kind === 'gap') return [[-HALF, q.a - q.b], [q.a + q.b, HALF]];
    if (q.kind === 'fan') { const x = fanX(q, t); return [[x - q.a, x + q.a]]; }
    if (q.kind === 'fans') return [[-q.b - q.a, -q.b + q.a], [q.b - q.a, q.b + q.a]];
    return [[q.a, q.b]];
  }
  function plunge(st, again) {
    if (!again) { st.stats.roomT[3] = G.time - st.segStart; Sfx.play('spyventsHatchClang'); st.cpTries = 0; st.films = FILMS.map(() => false); }
    st.state = 'plunge'; st.endT = 0; st.hack = null; st.snif = []; st.noise = 0; st.camX = st.camY = 0; st.chuteT = 0;
    st.pl = { y: 0, t: 0, v: 90, hit: ROWS.map(() => null), a: [-66, 66].map(x => ({ x, vx: 0, up: -40, push: 0, hurt: 0, safe: 1, sock: 0, rot: 0 })), h: [-120, 120].map(x => ({ x, y: S.pl.top - 90, st: 'off', t: 0, who: 0 })), next: 0 };
    Lens.cut(1.15, W / 2, 250);
  }
  function plungeStep(st, dt) {
    const P = st.pl, Q = S.pl;
    if (P.caught) { st.endT += dt; st.shut = clamp((st.endT - 0.9) / 0.45, 0, 1); if (st.endT > 1.4) { st.shut = 0; restart(st); } return; }
    P.t += dt; P.v += (Q.v - P.v) * Math.min(1, dt * 1.8); P.y += P.v * dt;
    P.a.forEach((a, id) => {
      const w = wants(id), o = P.a[1 - id]; a.hurt = Math.max(0, a.hurt - dt); a.safe = Math.max(0, a.safe - dt); a.sock = Math.max(0, a.sock - dt);
      a.vx = clamp(a.vx + w.x * Q.ax * (a.hurt > 0.25 ? 0.3 : 1) * dt, -Q.vx, Q.vx); if (!w.x) a.vx *= Math.exp(-dt * 7);
      a.x += a.vx * dt; if (Math.abs(a.x) > Q.half - Q.r) { a.x = Math.sign(a.x) * (Q.half - Q.r); a.vx *= -0.3; }
      const m = Math.min(a.push, 420 * dt); a.push -= m; a.up -= m;
      if (a.push <= 0) a.up = Math.min(0, a.up + Q.back * dt + (Math.abs(a.x - o.x) < 58 && o.up > a.up + 6 ? Q.pull * dt : 0));
      a.held = Math.abs(a.x - o.x) < 58 && Math.abs(a.up - o.up) < 60;
      // what's in the way
      const y = P.y + a.up;
      ROWS.forEach((q, i) => {
        if (P.hit[i] && P.hit[i][id] || Math.abs(q.d - y) > Q.r + 9) return;
        for (const [x0, x1] of solid(q, P.t)) if (a.x > x0 - Q.r + 3 && a.x < x1 + Q.r - 3) {
          (P.hit[i] = P.hit[i] || [0, 0])[id] = P.t + 0.001; P.hit[i].x = a.x;
          if (q.kind === 'sheet') { a.sock = 1.1; a.push += Q.lift * 0.35; Sfx.play('spyventsCobweb'); st.stats.bumps++; plFx(st, a, (X, Y) => FX.smoke(X, Y, 6, 'rgba(255,255,255,0.8)', 10)); }
          else bump2(st, a, q.kind === 'plank' || q.kind === 'gap' ? 'CRACK!' : 'BONK!', a.x < (x0 + x1) / 2 ? -1 : 1, q.kind);
          break;
        }
      });
      FILMS.forEach(([x, d], i) => { if (!st.films[i] && Math.abs(d - y) < 26 && Math.abs(x - a.x) < 30) { st.films[i] = true; st.reels++; Sfx.play('spyIntel'); plFx(st, a, (X, Y) => { FX.glint(X, Y, '#fff1c0'); FX.word('+1', X, Y - 24, '#fff1c0', 22); }); } });
      if (a.up < Q.top && !P.caught) { P.caught = id + 1; st.endT = 0; st.stats.caught++; bad(st); Sfx.play('spyventsSnifferNet'); Lens.punch(0.1); plFx(st, a, (X, Y) => FX.word('NETTED!', X, Y + 40, '#ffd0c8', 32)); }
    });
    // the Sniffers: one red beam finds you (it stops following a moment before), then it dives
    while (P.next < HUNTS.length && P.y > HUNTS[P.next][0]) { const [, i, who] = HUNTS[P.next++], h = P.h[i]; Object.assign(h, { st: 'aim', t: 0, who, x: P.a[who].x + (who ? -90 : 90) }); Sfx.play('spyventsSnifferBeep'); }
    for (const h of P.h) {
      h.t += dt; const a = P.a[h.who];
      if (h.st === 'aim') { h.y += (Q.top + 22 - h.y) * Math.min(1, dt * 5); if (h.t < Q.warn * 0.68) h.x += clamp(a.x - h.x, -230 * dt, 230 * dt); if (h.t > Q.warn) { h.st = 'dive'; h.t = 0; Sfx.play('spyventsFanSpinUp'); } }
      else if (h.st === 'dive') { h.y += 820 * dt; P.a.forEach(b => { if (!b.safe && Math.abs(b.x - h.x) < 27 && Math.abs(b.up - h.y) < 24) bump2(st, b, 'BONK!', Math.sign(b.x - h.x) || 1, 'snif'); }); if (h.y > 330) { h.st = P.next >= HUNTS.length ? 'wreck' : 'off'; h.y = Q.top - 90; h.t = 0; if (h.st === 'wreck') { Sfx.play('spyventsBoiler'); Lens.kick(0, 12); } } }
      else h.y = Q.top - 90;
    }
    if (Math.floor(P.t * 2.5) !== Math.floor((P.t - dt) * 2.5)) Sfx.play('spyventsWhoosh');
    if (P.y > Q.len) { st.state = 'splash'; st.endT = 0; Lens.cut(1.12, W / 2, 300); Sfx.play('spyventsWhoosh'); }
  }
  const plFx = (st, a, fn) => Lens.fx(W / 2 + a.x, S.pl.eye + a.up, fn);
  function bump2(st, a, txt, dir, kind) {
    if (a.safe > 0) return;
    a.push += S.pl.lift; a.hurt = 0.55; a.safe = 0.75; a.vx = dir * 250; st.stats.bumps++; Lens.kick(dir * 5, -13); Lens.punch(0.05); hitStop(0.05);
    Sfx.play(kind === 'plank' || kind === 'gap' ? 'spyventsPlank' : 'spyventsMetalBoom');
    plFx(st, a, (X, Y) => { FX.hit(X, Y + 14, { k: 0.9, col: '#ffe0a0', dir: -Math.PI / 2 }); if (kind === 'plank' || kind === 'gap') FX.shards(X, Y + 12, 12, ['#a8743e', '#7a5028', '#d8a868'], 260); FX.word(txt, X, Y - 30, '#ffffff', 24); });
  }
  // (the computer) where to be for what comes next
  function plungeAim(st, id) {
    const P = st.pl, a = P.a[id], y = P.y + a.up, lane = id ? 1 : -1, R = 26, T = n => (n - y) / P.v;
    for (const h of P.h) if ((h.st === 'aim' && h.t > 0.5 && h.who === id || h.st === 'dive' && h.y < a.up + 20) && Math.abs(h.x - a.x) < 50) return clamp(h.x + (a.x >= h.x ? 1 : -1) * (Math.abs(h.x) > 120 && Math.sign(h.x) === Math.sign(a.x - h.x || 1) ? -62 : 62), -HALF + 20, HALF - 20);
    for (const q of ROWS) {
      const t = T(q.d); if (t < -0.06 || t > 0.95) continue;
      const S0 = solid(q, P.t + t), ok = x => Math.abs(x) <= HALF - 16 && !S0.some(([x0, x1]) => x > x0 - R && x < x1 + R); let best = null;
      for (let x = -HALF + 16; x <= HALF - 16; x += 8) if (ok(x)) { const c = Math.abs(x - a.x) + Math.abs(x - lane * 60) * 0.35; if (!best || c < best[1]) best = [x, c]; }
      if (best) return best[0];
    }
    let f = null; FILMS.forEach(([x, d], i) => { const t = T(d); if (!st.films[i] && t > 0 && t < 0.9 && (id === (x > 0 ? 1 : 0)) && (!f || t < f[1])) f = [x, t]; });
    return f ? f[0] : lane * 66;
  }

  // each agent's step on the route, and the checkpoint
  function progress(st) {
    const R = st.L.steps;
    for (const a of st.ag) {
      let n = a.step;
      while (n < R.length - 1 && stepDone(st, a, R[n], n)) n++;
      a.step = n;
    }
    const cp = st.L.cps[st.cpN];
    if (cp && st.ag.every(a => a.step >= cp.step && cellOf(a.x, a.y).c >= cp.c - 1)) {
      st.cp = cp; st.cpN++; st.cpTries = 0; Sfx.play('spyventsCheckpoint'); word(st, cx(cp.c), cy(cp.r) - 26, 'Checkpoint', '#8fe3b0', 20);
    }
  }
  const atCell = (a, c, r, tol = 12) => Math.hypot(a.x - cx(c), a.y - cy(r)) < tol;
  // where a step happens (the cells a person would be standing in when they have got that far)
  function stepCells(st, s) {
    const L = st.L;
    if (s.t === 'hack' || s.t === 'close') { const p = L.panels[s.p]; return [[p.hc, p.hr], [p.lc, p.lr]]; }
    if (s.t === 'fan') return [[s.wc, s.wr]];
    if (s.t === 'squeeze') { const q = L.squeezes[s.q]; return [[q.bc, q.r]]; }
    return [[s.c, s.r]];
  }
  // in the Furnace Run a reel that lies behind is behind
  const atPast = (st, a, s) => fireDist(st, a.x, a.y) > st.fire.D[s.c + s.r * st.L.cols] + 0.6;
  function stepDone(st, a, s, n) {
    const L = st.L;
    if (s.t === 'go') return atCell(a, s.c, s.r, 16) || (s.rush != null && atCell(a, s.c, s.r, 30));
    // (a side trip for a reel is skipped when a Sniffer is within 320 px)
    if (s.t === 'reel') {
      if (st.got[s.i] || st.fire && st.fire.on && atPast(st, a, s) || st.snif.some(q => q.on && st.ag.some(b => Math.hypot(b.x - q.x, b.y - q.y) < 320))) return true;
      // reels are optional. A person who crawls on past the side duct has skipped it (their step used to wait on the
      // reel for ever: no checkpoint, no prompts, and the computer waiting at the side duct for them to come back);
      // the computer gives one up when the leash holds it back from it (its person is too far ahead)
      if (cpuOn(a.id)) return a.leashT > 1.2;
      let m = n + 1; while (m < L.steps.length - 1 && L.steps[m].t === 'reel') m++;
      return stepCells(st, L.steps[m]).some(([c, r]) => atCell(a, c, r, 20));
    }
    if (s.t === 'hack') { const p = L.panels[s.p]; if (p.kind === 'fan') return L.fans[p.target].stopT > 0; return p.done; }
    if (s.t === 'close') { const p = L.panels[s.p], d = L.doors[p.target]; return p.done || d.broken || (bothPast(st, p) && !snifNear(st, d)); }
    if (s.t === 'fan') return a.x > cx(s.ac) - 4 && cellOf(a.x, a.y).r === s.ar;
    if (s.t === 'squeeze') { const q = L.squeezes[s.q]; const hk = st.ag[st.hackId]; return st.caseOn === hk.id && cellOf(hk.x, hk.y).c >= q.ac; }
    return false;
  }
  // shutting a door behind us is only worth it with a Sniffer within 300 px of the door (and both through it)
  const snifNear = (st, d) => st.snif.some(s => s.on && Math.hypot(s.x - cx(d.c), s.y - cy(d.r)) < 300 && (s.x < cx(d.c) || s.y < cy(d.r)));
  const bothPast = (st, p) => { const d = st.L.doors[p.target]; return st.ag.every(a => (a.x - cx(d.c)) * (p.hc - d.c) + (a.y - cy(d.r)) * (p.hr - d.r) > Z * 0.6); };
  // a cell about n steps back toward the start from (c, r): where a Sniffer comes back in after a restart
  function backCell(st, c, r, n) {
    const L = st.L, D = bfs(st, L.start[0], L.start[1], null, { fwd: true, thru: (c2, r2) => '.DHfgmsvwnq'.includes(chAt(st, c2, r2)) });
    for (let i = 0; i < n; i++) {
      let best = null;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const id = (c + dx) + (r + dy) * L.cols; if (c + dx >= 0 && r + dy >= 0 && c + dx < L.cols && r + dy < L.rows && D[id] >= 0 && D[id] < D[c + r * L.cols]) best = [c + dx, r + dy]; }
      if (!best) break; [c, r] = best;
    }
    return [c, r];
  }

  /* ---------- camera and the engine bodies ---------- */
  function camera(st, dt) {
    if (st.state === 'plunge') { const P = st.pl, m = (P.a[0].x + P.a[1].x) / 2; Lens.to(dt, 1.16 + 0.05 * Math.sin(P.t * 0.9), W / 2 + m * 0.5, 262, 2); return; }
    if (st.state === 'splash') { Lens.to(dt, st.endT > 0.7 ? 1.32 : 1.1, st.endT > 0.7 ? 470 : W / 2, st.endT > 0.7 ? 360 : 290, 1.6); return; }
    const mx = (st.ag[0].x + st.ag[1].x) / 2, my = (st.ag[0].y + st.ag[1].y) / 2, L = st.L, hot = st.fire && st.fire.on;
    st.camX = K.lerp(st.camX, clamp(mx - W / 2, 0, Math.max(0, L.cols * Z - W)), clamp(dt * 6, 0, 1));
    st.camY = K.lerp(st.camY, clamp(my - H / 2, -60, Math.max(0, L.rows * Z - H + 60)), clamp(dt * 6, 0, 1));
    const p = st.ag.map(a => [a.x - st.camX + a.td[0] * 46, a.y - st.camY + a.td[1] * 30]); for (const s of st.snif) if (s.on && !s.gone && st.ag.some(a => Math.hypot(a.x - s.x, a.y - s.y) < 260)) p.push([s.x - st.camX, s.y - st.camY]); if (hot) p.push([Math.min(st.ag[0].x, st.ag[1].x) - st.camX - 120, my - st.camY]);
    const f = Lens.fit(p, 1.04, st.hack ? 1.85 : hot ? 1.5 : 1.66, 165, 120); Lens.to(dt, f.z, f.x, f.y, hot ? 3.6 : 1.9);
  }
  function mirrorOut(st) {
    const prog = (st.k + Math.min(1, (st.ag[0].x + st.ag[1].x) / 2 / (st.L.cols * Z))) / 4;
    st.spyLook = st.ag.map(a => ({ dust: prog, web: a.web }));
    for (const a of st.ag) st.pl ? K.place(a.id, Lens.sx(W / 2 + st.pl.a[a.id].x), Lens.sy(S.pl.eye + st.pl.a[a.id].up)) : K.place(a.id, Lens.sx(a.x - st.camX), Lens.sy(a.y - st.camY + 16));
    st.run = st.ag.map(a => ({ x: a.x, y: a.y }));
  }

  /* ---------- what to do next (the prompts, the HUD and the computer brain read this) ---------- */
  function plan(st) {
    if (st.planMemo && st.planMemo.n === G.tickN && st.planMemo.k === st.k) return st.planMemo.p;
    const p = planNow(st);
    st.planMemo = { n: G.tickN, k: st.k, p };
    return p;
  }
  function planNow(st) {
    const L = st.L, R = L.steps, out = { steps: R, ag: [], light: st.lightId, hack: st.hackId };
    for (const a of st.ag) {
      const s = R[Math.min(a.step, R.length - 1)], isLight = a.id === st.lightId;
      const P = { step: a.step, kind: s.t, to: null, face: null, cover: false, hack: null, act: false, why: 'go', wait: false };
      // a wrist screen is open: whatever step the light agent is on, the hacker needs the torch on that panel
      if (isLight && st.hack && !(s.t === 'hack' && s.p === st.hack.p)) { const p = L.panels[st.hack.p]; P.panel = p.id; P.to = [p.lc, p.lr]; P.face = DIRS[p.ld]; P.why = 'shine'; }
      else if (s.t === 'go' || s.t === 'reel' || s.t === 'exit') { P.to = [s.c, s.r]; P.why = s.t; }
      else if (s.t === 'hack') {
        const p = L.panels[s.p];
        P.panel = p.id;
        if (isLight) { P.to = [p.lc, p.lr]; P.face = DIRS[p.ld]; P.why = 'shine'; }
        else { P.to = [p.hc, p.hr]; P.why = 'hack'; P.hack = p.id; }
      } else if (s.t === 'close') {
        const p = L.panels[s.p];
        P.panel = p.id;
        if (!bothPast(st, p)) { P.to = isLight ? [p.lc, p.lr] : [p.hc, p.hr]; P.why = 'go'; }
        else if (isLight) { P.to = [p.lc, p.lr]; P.face = DIRS[p.ld]; P.why = 'shine'; }
        else { P.to = [p.hc, p.hr]; P.why = 'close'; P.hack = p.id; }
      } else if (s.t === 'fan') {
        const f = L.fans[s.f], other = partnerOf(st, a);
        // go while there's still time to get through before it spins again (from the waiting cell, at a crawl)
        const need = 2 * Z / (isLight ? S.crawl : S.crawlH) + 0.35, fresh = f.stopT > need;
        const otherReady = atCell(other, s.wc, s.wr, 30) || other.x > cx(s.wc) || other.step > a.step;
        if (a.x < cx(s.wc) + 2 && !(fresh && otherReady)) { P.to = [s.wc, s.wr]; P.why = 'waitFan'; P.wait = true; }
        else { P.to = [s.ac, s.ar]; P.why = 'rush'; }
        P.fan = f.id;
      } else if (s.t === 'squeeze') {
        const q = L.squeezes[s.q];
        if (isLight) { P.to = [q.ac, q.r]; P.why = 'catch'; if (st.caseOn == null && st.caseAt) { P.to = [q.ac, q.r]; } }
        else {
          if (st.caseOn === a.id) {
            P.to = [q.bc, q.r]; P.why = 'push';
            const lt = st.ag[st.lightId];
            if (atCell(a, q.bc, q.r, 8) && Math.hypot(lt.x - cx(q.ac), lt.y - cy(q.r)) < 28) P.act = 'tap'; else if (atCell(a, q.bc, q.r, 8)) P.wait = true;
          } else if (st.caseOn == null && st.caseAt) { P.to = [Math.floor(st.caseAt.x / Z), Math.floor(st.caseAt.y / Z)]; P.why = 'fetch'; }
          else { P.to = [q.ac, q.r]; P.why = 'go'; }
        }
      }
      out.ag[a.id] = P;
    }
    return out;
  }

  /* ---------- drawing: the tower cut open, the ducts through it ---------- */
  // the rooms of a stretch: floors of three rows with a steel slab (one row) under each. The guards' rooms are given
  const FLOORS = [[1, 5, 9], [0, 4, 8], [2, 6, 10], [3, 7, 11]], KINDS = [
    ['gallery', 'archive', 'lounge', 'hats', 'office', 'gallery', 'server'], ['office', 'screens', 'server', 'kitchen', 'office', 'target', 'archive'],
    ['gears', 'boiler', 'server', 'gears', 'laundry', 'boiler', 'gears'], ['laundry', 'cellar', 'kitchen', 'boiler', 'laundry', 'hats', 'cellar']];
  const _plan = [];
  function roomPlan(L) {
    if (_plan[L.k]) return _plan[L.k];
    const out = [], R = Brush.rng(L.k * 31 + 5), F = FLOORS[L.k]; let n = 0, last = '';
    for (let f = F[0] - 4; f < L.rows + 2; f += 4) {
      const given = L.rooms.filter(r => r.r0 === f).sort((a, b) => a.c0 - b.c0); let c = -1;
      const add = (a, b, g) => { let kind = KINDS[L.k][n++ % 7]; if (kind === last) kind = KINDS[L.k][n++ % 7]; last = kind; const lit = !!g || R() < 0.42; out.push({ x: a * Z, y: f * Z, w: (b - a) * Z, h: 3 * Z, kind, lit, seed: n, g, f, man: !g && lit && R() < 0.6 ? R(0.3, 1) : 0, red: !lit && R() < 0.7 }); };
      const fill = to => { while (c < to) { let w = R.int(5, 9); if (to - c - w < 4) w = to - c; add(c, c + w); c += w; } };
      for (const g of given) { fill(g.c0); add(g.c0, g.c1 + 1, g); c = g.c1 + 1; }
      fill(L.cols + 1);
    }
    return _plan[L.k] = out;
  }
  function paintRooms(c, L, xa, xb) {
    const a = A(), R = Brush.rng(L.k * 7 + 3), top = -80, bot = L.rows * Z + 80; c.fillStyle = '#11171c'; c.fillRect(xa, top, xb - xa, bot - top);
    for (const r of roomPlan(L)) { if (r.x > xb || r.x + r.w < xa) continue; a.room(c, r.x + 5, r.y, r.w - 10, r.h, r.kind, r.seed, { lit: r.lit });
      // the wall between two rooms, a steel stud with a trim
      c.fillStyle = a.lg(c, r.x - 6, 0, r.x + 6, 0, ['#46545e', '#2a343c', '#151b20']); c.fillRect(r.x - 6, r.y, 12, r.h); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(r.x - 5, r.y, 1, r.h); c.fillStyle = '#0c1014'; for (let q = r.y + 10; q < r.y + r.h; q += 20) { circleOn(c, r.x, q, 1.6); c.fill(); } }
    // the slabs: a girder with pipes and cables lying in it
    for (let f = FLOORS[L.k][0] - 1 - 4; f < L.rows + 2; f += 4) { const y = f * Z; if (y < top - Z) continue;
      c.fillStyle = a.lg(c, 0, y, 0, y + Z, ['#0d1216', '#182026', '#0d1216']); c.fillRect(xa, y, xb - xa, Z); a.pipe(c, -60, y + 14, L.cols * Z + 60, y + 14, 7, ['#7a5a3a', '#4f7a86', '#a5643a', '#5b7a5a'][(f + L.k + 8) % 4]); a.pipe(c, -60, y + 25, L.cols * Z + 60, y + 25, 5, '#6b7780');
      c.strokeStyle = 'rgba(210,90,70,0.8)'; c.lineWidth = 1.4; c.beginPath(); for (let q = -40; q < L.cols * Z + 60; q += 80) { c.moveTo(q, y + 8); c.quadraticCurveTo(q + 40, y + 36, q + 80, y + 8); } c.stroke();
      for (let q = -80 + (f % 3) * 20; q < L.cols * Z + 80; q += 80) { c.fillStyle = '#27313a'; c.beginPath(); c.moveTo(q - 4, y + 6); c.lineTo(q + 4, y + 6); c.lineTo(q + 40, y + Z - 6); c.lineTo(q + 32, y + Z - 6); c.closePath(); c.fill(); }
      for (const [q, h, c1, c2] of [[y, 7, '#8a98a3', '#3c4851'], [y + Z - 7, 7, '#5d6a75', '#232b32']]) { c.fillStyle = a.lg(c, 0, q, 0, q + h, [c1, c2]); c.fillRect(xa, q, xb - xa, h); c.fillStyle = 'rgba(0,0,0,0.35)'; for (let u = Math.floor(xa / 20) * 20; u < xb; u += 20) { circleOn(c, u + 6, q + 3.6, 1.2); c.fill(); } } }
  }
  function paintDucts(c, L, xa, xb) {
    const a = A(), at = (q, r) => (r < 0 || q < 0 || r >= L.rows || q >= L.cols) ? '#' : L.g[r][q], c0 = Math.max(0, Math.floor(xa / Z) - 1), c1 = Math.min(L.cols - 1, Math.ceil(xb / Z) + 1), E = 7, lg = a.lg;
    const each = fn => { for (let r = 0; r < L.rows; r++) for (let q = c0; q <= c1; q++) if (at(q, r) !== '#') fn(q, r, q * Z, r * Z, at(q, r)); }, seed = (q, r) => (q * 31 + r * 17) % 97;
    // hangers, up to the slab above
    each((q, r, x, y) => { if (at(q, r - 1) === '#' && (q + r) % 4 === 1) { let k = r; while ((k - FLOORS[L.k][0] + 41) % 4 !== 0 && r - k < 4) k--; if (k < r) { c.strokeStyle = '#0c1014'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x + 20, k * Z + Z); c.lineTo(x + 20, y); c.stroke(); c.strokeStyle = '#8d9aa5'; c.lineWidth = 1.6; c.stroke(); } } });
    // the casing: galvanised sheet, lit from above, with a dark line round it
    c.fillStyle = '#0a0e12'; each((q, r, x, y) => c.fillRect(x - E - 1.4, y - E - 1.4, Z + E * 2 + 2.8, Z + E * 2 + 2.8));
    c.fillStyle = '#73828d'; each((q, r, x, y) => c.fillRect(x - E, y - E, Z + E * 2, Z + E * 2));
    each((q, r, x, y) => {
      const u = at(q, r - 1) === '#', d = at(q, r + 1) === '#', l = at(q - 1, r) === '#', e = at(q + 1, r) === '#', xl = x - (l ? E : 0), xr = x + Z + (e ? E : 0);
      if (u) { c.fillStyle = lg(c, 0, y - E, 0, y, ['#d9e4ea', '#9dabb5', '#5e6c77']); c.fillRect(xl, y - E, xr - xl, E); } if (d) { c.fillStyle = lg(c, 0, y + Z, 0, y + Z + E, ['#8b99a4', '#56636e', '#2c353d']); c.fillRect(xl, y + Z, xr - xl, E); }
      if (l) { c.fillStyle = lg(c, x - E, 0, x, 0, ['#b9c6ce', '#7f8d98']); c.fillRect(x - E, y - (u ? E : 0), E, Z + (u ? E : 0) + (d ? E : 0)); } if (e) { c.fillStyle = lg(c, x + Z, 0, x + Z + E, 0, ['#6e7c87', '#3b4650']); c.fillRect(x + Z, y - (u ? E : 0), E, Z + (u ? E : 0) + (d ? E : 0)); }
      const S0 = Brush.rng(seed(q, r)); for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,0.14)'; if (u) c.fillRect(x + S0(0, 34), y - E + S0(1, 5), S0(3, 9), 0.8); if (d) c.fillRect(x + S0(0, 34), y + Z + S0(1, 5), S0(3, 9), 0.8); }
      if (S0() < 0.2 && d) { c.fillStyle = 'rgba(140,80,36,0.5)'; c.fillRect(x + S0(4, 30), y + Z, S0(2, 7), E); }
    });
    // the inside
    each((q, r, x, y, ch) => {
      const u = at(q, r - 1) === '#', d = at(q, r + 1) === '#', l = at(q - 1, r) === '#', e = at(q + 1, r) === '#', S0 = Brush.rng(seed(q, r) + 200); c.fillStyle = '#4a5963'; c.fillRect(x - 0.4, y - 0.4, Z + 0.8, Z + 0.8);
      c.fillStyle = lg(c, 0, y, 0, y + Z, u && d ? ['#2b363e', '#5b6b76', '#66757f', '#46535d'] : ['#4c5a64', '#4c5a64']); c.fillRect(x - 0.4, y - 0.4, Z + 0.8, Z + 0.8);
      if (!u || !d) { c.fillStyle = lg(c, x, 0, x + Z, 0, l || e ? ['#38444d', '#5c6b76', '#37434c'] : ['#4c5a64', '#4c5a64']); c.fillRect(x - 0.4, y - 0.4, Z + 0.8, Z + 0.8); }
      for (let i = 0; i < 9; i++) { c.fillStyle = S0() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)'; c.fillRect(x + S0(0, 30), y + S0(2, 38), S0(4, 12), 1); }
      if ((l || e || (q + r) % 2) && u && d) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x, y, 1.4, Z); c.fillStyle = 'rgba(255,255,255,0.13)'; c.fillRect(x + 1.4, y, 1, Z); for (let v = 5; v < Z; v += 10) { c.fillStyle = '#8796a1'; circleOn(c, x + 5, y + v, 1.2); c.fill(); c.fillStyle = 'rgba(0,0,0,0.4)'; circleOn(c, x + 5.5, y + v + 0.8, 0.8); c.fill(); } }
      if (!u || !d) for (let v = 4; v < Z; v += 12) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x + 8, y + v + 2, Z - 16, 1.4); c.fillStyle = 'rgba(200,215,225,0.35)'; c.fillRect(x + 8, y + v, Z - 16, 2); }
      if (u) { c.fillStyle = lg(c, 0, y, 0, y + 9, ['rgba(4,8,12,0.75)', 'rgba(4,8,12,0)']); c.fillRect(x, y, Z, 9); } if (d && ch !== 'g') { c.fillStyle = 'rgba(180,160,120,0.16)'; c.fillRect(x, y + Z - 4, Z, 4); c.fillStyle = 'rgba(230,240,245,0.35)'; c.fillRect(x, y + Z - 1.4, Z, 1.4); }
      if (l) { c.fillStyle = lg(c, x, 0, x + 8, 0, ['rgba(4,8,12,0.6)', 'rgba(4,8,12,0)']); c.fillRect(x, y, 8, Z); } if (e) { c.fillStyle = lg(c, x + Z, 0, x + Z - 8, 0, ['rgba(4,8,12,0.6)', 'rgba(4,8,12,0)']); c.fillRect(x + Z - 8, y, 8, Z); }
      if (S0() < 0.07 && u && d) { c.fillStyle = 'rgba(240,200,90,0.4)'; c.font = '700 9px sans-serif'; c.textAlign = 'center'; c.fillText(['A-7', '◂ 0', 'B-12', 'AIR 3'][S0.int(0, 3)], x + 22, y + 24); }
      if (ch === 'm') { c.fillStyle = lg(c, 0, y + Z - 9, 0, y + Z + E, ['#e0a06a', '#a4643a', '#5a3018']); c.beginPath(); c.moveTo(x, y + Z + E); c.lineTo(x, y + Z - 5); c.quadraticCurveTo(x + 7, y + Z - 9, x + 13, y + Z - 3); c.quadraticCurveTo(x + 20, y + Z + 3, x + 27, y + Z - 4); c.quadraticCurveTo(x + 34, y + Z - 10, x + Z, y + Z - 5); c.lineTo(x + Z, y + Z + E); c.closePath(); c.fill(); c.strokeStyle = 'rgba(40,16,8,0.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 12, y + Z - 3); c.lineTo(x + 16, y + Z + 3); c.lineTo(x + 14, y + Z + E); c.moveTo(x + 27, y + Z - 4); c.lineTo(x + 24, y + Z + 4); c.stroke(); }
      if (ch === 'g') { c.clearRect(x + 3, y + Z - 1, Z - 6, E + 2.4); c.fillStyle = '#141a1f'; c.fillRect(x + 1, y + Z - 1, 3, E + 2); c.fillRect(x + Z - 4, y + Z - 1, 3, E + 2); for (let i = 5; i < Z - 3; i += 5.4) { c.fillStyle = '#c6d2da'; c.fillRect(x + i, y + Z - 1, 2.2, E + 1); c.fillStyle = '#39444d'; c.fillRect(x + i + 1.5, y + Z - 1, 0.9, E + 1); } c.fillStyle = '#e4ecf0'; c.fillRect(x + 2, y + Z - 2, Z - 4, 1.8); }
      if (ch === 'w') { c.strokeStyle = 'rgba(235,240,245,0.55)'; c.lineWidth = 0.8; for (const [ox, oy, sx, sy] of [[x + Z, y, -1, 1], [x, y, 1, 1]]) { for (let i = 0; i < 5; i++) { const b = i / 4 * 1.57; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + sx * Math.cos(b) * 25, oy + sy * Math.sin(b) * 25); c.stroke(); } for (const z0 of [8, 15, 22]) { c.beginPath(); for (let i = 0; i < 5; i++) { const b = i / 4 * 1.57; i ? c.quadraticCurveTo(ox + sx * Math.cos(b - 0.2) * z0 * 0.8, oy + sy * Math.sin(b - 0.2) * z0 * 0.8, ox + sx * Math.cos(b) * z0, oy + sy * Math.sin(b) * z0) : c.moveTo(ox + sx * z0, oy); } c.stroke(); } } c.fillStyle = '#14100c'; circleOn(c, x + 26, y + 17, 2.6); c.fill(); c.strokeStyle = '#14100c'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 21, y + 13 + i * 2.4); c.lineTo(x + 31, y + 13 + i * 2.4); c.stroke(); } c.beginPath(); c.moveTo(x + 26, y); c.lineTo(x + 26, y + 15); c.stroke(); }
      if (ch === 'n') { c.fillStyle = '#5a4424'; c.beginPath(); c.ellipse(x + 20, y + Z - 4, 17, 8, 0, 0, TAU); c.fill(); for (let i = 0; i < 40; i++) { c.strokeStyle = S0.pick(['#a8874a', '#7d6234', '#c9a868', '#d8d0c0']); c.lineWidth = 1; const b = x + S0(3, 36), v = y + Z - S0(1, 11); c.beginPath(); c.moveTo(b, v); c.lineTo(b + S0(-8, 8), v + S0(-3, 3)); c.stroke(); } }
      if (ch === 'q') { for (const [Y, h] of [[y, 11], [y + Z - 9, 9]]) { c.fillStyle = lg(c, 0, Y, 0, Y + h, ['#8494a0', '#39454e']); c.beginPath(); c.moveTo(x - 6, Y === y ? y : y + Z); c.lineTo(x + 4, Y === y ? Y + h : Y); c.lineTo(x + Z - 4, Y === y ? Y + h : Y); c.lineTo(x + Z + 6, Y === y ? y : y + Z); c.closePath(); c.fill(); } c.fillStyle = '#e3b03c'; for (let i = 5; i < Z - 6; i += 9) { c.beginPath(); c.moveTo(x + i, y + 9); c.lineTo(x + i + 4, y + 9); c.lineTo(x + i + 7, y + 5); c.lineTo(x + i + 3, y + 5); c.closePath(); c.fill(); } }
      if (ch === 's') { c.fillStyle = '#20282e'; c.beginPath(); c.moveTo(x + 10, y + Z); c.lineTo(x + 13, y + Z - 7); c.lineTo(x + 27, y + Z - 7); c.lineTo(x + 30, y + Z); c.closePath(); c.fill(); c.fillStyle = '#c4502e'; c.fillRect(x + 13, y + Z - 8, 14, 2.4); a.pipe(c, x + 20, y + Z + 1, x + 20, y + Z + E + 12, 8, '#a5643a'); }
      if (ch === 'v') for (let v = 4; v < Z; v += 18) { c.fillStyle = 'rgba(240,180,60,0.5)'; c.beginPath(); c.moveTo(x + 10, y + v); c.lineTo(x + 20, y + v + 8); c.lineTo(x + 30, y + v); c.lineTo(x + 30, y + v + 5); c.lineTo(x + 20, y + v + 13); c.lineTo(x + 10, y + v + 5); c.closePath(); c.fill(); }
    });
    // collars where the sheets are bolted together
    each((q, r, x, y) => { if ((q + r * 2) % 4) return; const h = at(q, r - 1) === '#' && at(q, r + 1) === '#' && at(q - 1, r) !== '#', v = at(q - 1, r) === '#' && at(q + 1, r) === '#' && at(q, r - 1) !== '#';
      if (h) for (const Y of [y - E - 3, y + Z]) { c.fillStyle = '#0a0e12'; c.fillRect(x - 5, Y - 1, 10, E + 5); c.fillStyle = lg(c, x - 4, 0, x + 4, 0, ['#d6e1e8', '#8c9aa5', '#55626d']); c.fillRect(x - 4, Y, 8, E + 3); c.fillStyle = '#2b343c'; circleOn(c, x, Y + 5, 1.4); c.fill(); }
      if (v) for (const X of [x - E - 3, x + Z]) { c.fillStyle = '#0a0e12'; c.fillRect(X - 1, y - 5, E + 5, 10); c.fillStyle = lg(c, 0, y - 4, 0, y + 4, ['#d6e1e8', '#8c9aa5', '#55626d']); c.fillRect(X, y - 4, E + 3, 8); c.fillStyle = '#2b343c'; circleOn(c, X + 5, y, 1.4); c.fill(); } });
  }

  // ----- the backdrop hook: the rooms and who is in them
  function backdrop(st) {
    ctx.save(); Lens.apply();
    if (st.state === 'plunge') chuteBack(st); else if (st.state === 'splash') { ctx.fillStyle = '#0d2733'; ctx.fillRect(-40, -40, W + 80, H + 80); Lens.pic('38boathouse', 0, 0, [-60, -60, W + 60, H + 60], c => A().boathouse(c), 1.3); }
    else {
      const L = st.L, V = Lens.view(), t = st.clock; Lens.strip('38v' + st.k, -st.camX, -st.camY, L.rows * Z + 80, L.cols * Z, 480, (c, xa, xb) => paintRooms(c, L, xa, xb), { top: -80, k: 1.7 });
      let lamps = 0; const hot = st.fire && st.fire.on;
      for (const r of roomPlan(L)) {
        const x = r.x - st.camX, y = r.y - st.camY; if (x > V.x + V.w || x + r.w < V.x || y > V.y + V.h || y + r.h < V.y) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(x + 5, y, r.w - 10, r.h); ctx.clip();
        if (r.g) { const rm = r.g, zx = zeroX(rm, st.T), look = st.looking && st.looking.includes(rm), moving = Math.abs(zeroX(rm, st.T + 0.1) - zx) > 0.5; A().goon(zx - st.camX, y + r.h - 6, { s: 1.12, t: t + rm.ph, pose: hot ? 'startle' : look ? 'look' : moving ? 'walk' : 'stand', up: look ? 1 : st.noise > 45 ? 0.7 : 0, face: Math.sign(zeroX(rm, st.T + 0.1) - zeroX(rm, st.T - 0.1)) || 1, torch: rm.prop === 'torch' && !look, broom: rm.prop !== 'torch' && !look }); if (look) text('!', zx - st.camX + 20, y + 34, 24, '#ffd36b', 'center'); }
        else if (r.man) { // the alarm has them running up and down
          const span = r.w - 60, per = span / (r.man > 0.65 ? 110 : 55), u = (t + r.seed * 1.7) % (per * 2 + 2), m = u < per ? u / per : u < per + 1 ? 1 : u < per * 2 + 1 ? 1 - (u - per - 1) / per : 0, go = u % (per + 1) < per; A().goon(x + 30 + span * m, y + r.h - 6, { s: 1.12, t: t + r.seed, pose: hot ? 'startle' : go ? (r.man > 0.65 ? 'run' : 'walk') : 'stand', face: u < per + 1 ? 1 : -1 }); }
        if (r.red) A().beacon(x + r.w / 2, y + 7, t + r.seed, 0.9);
        ctx.restore();
        if (r.lit) for (const [lx, ly, rad, col, k] of A().lamps(r.kind, x + 5, y, r.w - 10, r.h)) if (lamps < 13) { lamps++; Lumen.lamp(lx, ly + 34, rad, col, k * 0.7); }
      }
      if (st.k === 1) storm(st, V);
    }
    ctx.restore(); return true;
  }
  // stretch 2: a storm outside the office windows
  function storm(st, V) { const u = st.clock % 7.3; if (u < 0.32 && !reduceMotion) { ctx.fillStyle = 'rgba(190,225,255,' + (u < 0.1 || u > 0.18 ? 0.16 : 0.05) + ')'; ctx.fillRect(V.x, V.y, V.w, V.h); if (u < 0.02) Lumen.flash('#bcd8ff', 0.25); } }

  // the light of the torch: a fan of rays that stop at the steel
  function rays(st, lt) {
    const an = Math.atan2(lt.td[1], lt.td[0]), out = [];
    for (let i = 0; i <= 26; i++) { const q = an + (i / 13 - 1) * S.coneA, c = Math.cos(q), s = Math.sin(q); let d = 8; while (d < S.cone && chAt(st, Math.floor((lt.x + c * d) / Z), Math.floor((lt.y + s * d) / Z)) !== '#') d += 5; out.push([lt.x + c * d - st.camX, lt.y + s * d - st.camY]); }
    return out;
  }
  const cellsPath = (st, V, g = 0) => { const L = st.L; ctx.beginPath(); for (let r = Math.max(0, Math.floor((V.y + st.camY) / Z)); r <= Math.min(L.rows - 1, Math.floor((V.y + V.h + st.camY) / Z)); r++) for (let c = Math.max(0, Math.floor((V.x + st.camX) / Z)); c <= Math.min(L.cols - 1, Math.floor((V.x + V.w + st.camX) / Z)); c++) if (L.g[r][c] !== '#') ctx.rect(c * Z - st.camX - g, r * Z - st.camY - g, Z + g * 2 + 0.3, Z + g * 2 + 0.3); };

  function draw(st) {
    const t = G.clock, L = st.L, ox = st.camX, oy = st.camY, V = Lens.view(), lt = st.ag[st.lightId], hk = st.ag[st.hackId];
    Lens.strip('38d' + st.k, -ox, -oy, L.rows * Z + 20, L.cols * Z, 480, (c, xa, xb) => paintDucts(c, L, xa, xb), { top: -20, k: 1.8 });
    const see = (x, y, m = 60) => x > V.x - m && x < V.x + V.w + m && y > V.y - m && y < V.y + V.h + m;
    // the way out: a grille standing open on daylight-bright rooms beyond
    { const x = cx(L.exit[0]) - ox, y = cy(L.exit[1]) - oy; if (see(x, y) && st.k < 3) { const g = ctx.createLinearGradient(x + 20, 0, x - 60, 0); g.addColorStop(0, 'rgba(255,236,180,0.85)'); g.addColorStop(1, 'rgba(255,236,180,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 20, 80, 40); ctx.strokeStyle = '#dfe8ee'; ctx.lineWidth = 2; ctx.strokeRect(x + 14, y - 18, 5, 36); for (let i = -14; i < 18; i += 5) { ctx.beginPath(); ctx.moveTo(x + 14, y + i); ctx.lineTo(x + 19, y + i); ctx.stroke(); } Lumen.lamp(x + 10, y, 120, '#ffe6a8', 0.8); } }
    for (const s of L.steams) { const x = cx(s.c) - ox, y = cy(s.r) - oy; if (!see(x, y)) continue; const ph = steamPhase(s, st.T); if (ph === 'off') continue; const on = ph === 'on'; for (let i = 0; i < (on ? 9 : 3); i++) { const u = (t * (on ? 3.4 : 1.4) + i * 0.37) % 1, r = (on ? 5 : 2) + u * (on ? 13 : 5); ctx.fillStyle = 'rgba(232,242,247,' + (on ? 0.75 : 0.35) * (1 - u) + ')'; circle(x + Math.sin(i * 7 + t * 9) * 5 * u, y + 13 - u * (on ? 34 : 14), r); ctx.fill(); } }
    for (const d of L.doors) { const x = cx(d.c) - ox, y = cy(d.r) - oy; if (see(x, y)) drawDoor(st, d, x, y, t); }
    for (const f of L.fans) { const x = cx(f.c) - ox, y = cy(f.r) - oy; if (see(x, y)) drawFan(st, f, x, y, t); }
    for (const p of L.panels) { if (p.kind === 'close' && !L.doors[p.target].open) continue; const x = p.px - ox - DIRS[p.ld][0] * 5, y = p.py - oy - DIRS[p.ld][1] * 5; if (!see(x, y)) continue; const b = st.hack && st.hack.p === p.id, blink = p.done ? '#4fe08a' : Math.sin(t * 7) > 0 ? '#ffb23c' : '#a85a1c'; ctx.fillStyle = '#0a0e12'; rr(x - 8, y - 11, 16, 22, 3); ctx.fill(); ctx.fillStyle = p.kind === 'fan' ? '#8a6a24' : '#3e4c56'; rr(x - 6.6, y - 9.6, 13.2, 19.2, 2.4); ctx.fill(); ctx.fillStyle = b ? '#7dffb0' : '#12301f'; ctx.fillRect(x - 4.4, y - 7, 8.8, 6); ctx.fillStyle = blink; circle(x, y + 5, 2.2); ctx.fill(); if (!p.done) Lumen.lamp(x, y + 4, 34, blink, 0.5); }
    L.reels.forEach((e, i) => { if (!st.got[i] && see(cx(e.c) - ox, cy(e.r) - oy)) K.intel('reel', cx(e.c) - ox, cy(e.r) - oy + 2, 1.05, t); });
    if (st.caseAt) K.briefcase(st.caseAt.x - ox, st.caseAt.y - oy + 18, 0.9);
    if (L.slam) { const x = cx(L.slam) - ox, y = cy(L.exit[1]) - oy, k = st.fire.shut ? clamp(st.endT * 9, 0, 1) : 0; ctx.fillStyle = '#0a0e12'; ctx.fillRect(x - 8, y - 27, 16, 8 + 40 * k); ctx.fillStyle = '#7d8b96'; ctx.fillRect(x - 6, y - 26, 12, 6 + 40 * k); ctx.fillStyle = '#e3b03c'; for (let q = 0; q < 6 + 36 * k; q += 9) ctx.fillRect(x - 6, y - 24 + q, 12, 3); }
    for (const s of st.snif) if (!s.gone && (s.on || (s.armT != null && st.T - s.armT > s.at - 3)) && see(s.x - ox, s.y - oy)) A().sniffer(s.x - ox, s.y - oy + 19, { s: 0.92, face: s.face || 1, t: st.clock, mad: st.ag.some(a => Math.hypot(a.x - s.x, a.y - s.y) < 170) ? 1 : 0, cut: !!s.cutting, rot: 0 });
    for (const a of st.ag) drawAgent(st, a, t);
    // it's dark in there
    ctx.save(); cellsPath(st, V); ctx.clip(); darkness(st, V); torch(st, t); ctx.restore();
    if (st.fire && st.fire.on) drawFire(st, V, t);
    for (const g of st.grates) { const x = g.x - ox, y = g.y - oy; if (!see(x, y, 100)) continue; const q = ctx.createLinearGradient(0, y + 20, 0, y - 20); q.addColorStop(0, 'rgba(255,228,160,0.6)'); q.addColorStop(1, 'rgba(255,228,160,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x - 16, y + 20); ctx.lineTo(x + 16, y + 20); ctx.lineTo(x + 24, y - 20); ctx.lineTo(x - 24, y - 20); ctx.closePath(); ctx.fill(); Lumen.lamp(x, y + 10, 60, '#ffe0a0', 0.55);
      if (inCone(st, g.x, g.y)) { const c = st.looking && st.looking.length ? '255,120,90' : '255,240,190', b = ctx.createLinearGradient(0, y + 24, 0, y + 140); b.addColorStop(0, 'rgba(' + c + ',0.5)'); b.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(x - 16, y + 26); ctx.lineTo(x + 16, y + 26); ctx.lineTo(x + 34 + lt.td[0] * 22, y + 140); ctx.lineTo(x - 34 + lt.td[0] * 22, y + 140); ctx.closePath(); ctx.fill(); } }
    // what only the torch shows
    for (const ar of L.arrows) if (inCone(st, cx(ar.c), cy(ar.r))) { const [dx, dy] = DIRS[ar.d], b = Math.sin(t * 7) * 3, x = cx(ar.c) - ox + dx * b, y = cy(ar.r) - oy + dy * b; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(2, -11); ctx.lineTo(2, -4.6); ctx.lineTo(-13, -4.6); ctx.lineTo(-13, 4.6); ctx.lineTo(2, 4.6); ctx.lineTo(2, 11); ctx.closePath(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(6,30,16,0.8)'; ctx.stroke(); ctx.fillStyle = '#7dffb0'; ctx.fill(); ctx.restore(); Lumen.lamp(x, y, 46, '#5dff9a', 0.7); }
    for (const s of st.snif) if (s.on && !s.gone) { const x = s.x - ox + 8 * (s.face || 1), y = s.y - oy + 1, pu = 0.75 + 0.25 * Math.sin(t * 8); if (see(x, y)) { const q = ctx.createRadialGradient(x, y, 1, x, y, 26); q.addColorStop(0, 'rgba(255,90,60,' + 0.85 * pu + ')'); q.addColorStop(0.3, 'rgba(255,50,40,0.35)'); q.addColorStop(1, 'rgba(255,40,40,0)'); ctx.fillStyle = q; circle(x, y, 26); ctx.fill(); Lumen.lamp(x + 14 * (s.face || 1), y, 92, '#ff3a2a', 1.1 * pu); } }
    if (strobeOn(st)) { ctx.fillStyle = 'rgba(255,40,40,0.16)'; ctx.fillRect(V.x, V.y, V.w, V.h); }
  }
  const darkCv = {};
  function darkness(st, V) {
    const k = 0.5, g = darkCv.g || (darkCv.g = Object.assign(document.createElement('canvas'), { width: W * k, height: H * k }).getContext('2d')), ox = st.camX, oy = st.camY, lt = st.ag[st.lightId], hk = st.ag[st.hackId];
    g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); const hot = st.fire && st.fire.on; g.fillStyle = st.k === 2 ? 'rgba(14,10,14,0.72)' : 'rgba(4,12,24,0.72)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(0,0,0,' + a + ')'); q.addColorStop(0.5, 'rgba(0,0,0,' + a * 0.6 + ')'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const q of st.grates) hole(q.x - ox, q.y - oy + 12, 62, 0.8);
    const lx = lt.x - ox, ly = lt.y - oy;
    if (!lt.cover) { const q = g.createRadialGradient(lx, ly, 4, lx, ly, S.cone * 1.06); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.7, 'rgba(0,0,0,0.92)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(lx - lt.td[0] * 6, ly - lt.td[1] * 6); for (const [x, y] of st.rays = rays(st, lt)) g.lineTo(x, y); g.closePath(); g.fill(); hole(lx, ly, 58, 0.85); } else { st.rays = null; hole(lx, ly, 44, 0.6); }
    hole(hk.x - ox, hk.y - oy, st.hack ? 66 : 50, st.hack ? 0.85 : 0.7);
    if (st.caseAt) hole(st.caseAt.x - ox, st.caseAt.y - oy, 40, 0.8);
    for (const s of st.snif) if (s.on) hole(s.x - ox, s.y - oy, 44, 0.75);
    for (const p of st.L.panels) if (!p.done) hole(p.px - ox, p.py - oy, 30, 0.6);
    if (st.k < 3) hole(cx(st.L.exit[0]) - ox, cy(st.L.exit[1]) - oy, 90, 0.9);
    if (strobeOn(st)) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, 0, W, H); } if (hot) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, W, H); }
    ctx.drawImage(g.canvas, 0, 0, W, H);
  }
  function torch(st, t) {
    const lt = st.ag[st.lightId], lx = lt.x - st.camX, ly = lt.y - st.camY, w = st.gold ? '255,206,80' : '255,234,170';
    if (st.rays) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const q = ctx.createRadialGradient(lx, ly, 6, lx, ly, S.cone); q.addColorStop(0, 'rgba(' + w + ',0.26)'); q.addColorStop(0.5, 'rgba(' + w + ',0.16)'); q.addColorStop(1, 'rgba(' + w + ',0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(lx, ly); for (const [x, y] of st.rays) ctx.lineTo(x, y); ctx.closePath(); ctx.fill(); ctx.clip();
      for (let i = 0; i < 16; i++) { const d = 26 + (i * 37 % 160), a = Math.atan2(lt.td[1], lt.td[0]) + Math.sin(i * 5 + t * 0.4) * 0.3; ctx.fillStyle = 'rgba(255,246,214,' + 0.5 * (1 - d / 200) + ')'; circle(lx + Math.cos(a) * d + Math.sin(t + i) * 4, ly + Math.sin(a) * d + Math.sin(t * 0.7 + i * 2) * 6, 0.9); ctx.fill(); } ctx.restore();
      Lumen.lamp(lx + lt.td[0] * 74, ly + lt.td[1] * 74, 116, st.gold ? '#ffcf5a' : '#ffe2a8', 0.55); }
    if (st.hack) { const hk = st.ag[st.hackId]; Lumen.lamp(hk.x - st.camX, hk.y - st.camY, 60, '#5dff9a', 0.7); }
  }
  // the fire: every duct cell it has reached is full of tongues that lick along the duct, and its front rolls
  const TONGUE = ['#c42a14', '#f4601c', '#ffab2e', '#fff0a8'];
  const flame = (i, x, y, rot, s) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); Lens.pic('38flame' + i, 0, 0, [-30, -22, 48, 22], c => { for (let k = 0; k < 4; k++) { const q = 1 - k * 0.24, w = i * 3 - 3; c.globalAlpha = [0.75, 0.9, 0.95, 0.95][k]; c.fillStyle = TONGUE[k]; c.beginPath(); c.moveTo(46 * q, w * q); c.bezierCurveTo(24 * q, -8 * q + w, 18 * q, -20 * q, -8 * q, -19 * q); c.bezierCurveTo(-32 * q, -18 * q, -32 * q, 18 * q, -8 * q, 19 * q); c.bezierCurveTo(12 * q, 20 * q, 14 * q, 8 * q - w, 46 * q, w * q); c.fill(); } }, 1.8); ctx.restore(); };
  function drawFire(st, V, t) {
    const f = st.fire, L = st.L, n = L.cols, ox = st.camX, oy = st.camY; let lamps = 0;
    ctx.save(); cellsPath(st, V, 2); ctx.clip();
    for (let r = 0; r < L.rows; r++) for (let c = Math.max(0, Math.floor((V.x + ox) / Z) - 1); c < Math.min(n, Math.ceil((V.x + V.w + ox) / Z) + 1); c++) {
      const d = f.D[c + r * n]; if (d < 0 || d > f.d + 0.9) continue; const x = cx(c) - ox, y = cy(r) - oy, k = clamp(f.d + 0.9 - d, 0, 1), deep = clamp((f.d - d - 1) / 7, 0, 1);
      if (d > f.d - 9 && Math.round(d) % 2 === 0 && lamps < 6) { lamps++; Lumen.lamp(x, y, 210, '#ff7a2a', 1.1 - deep * 0.5); }
      if (d > f.d - 0.3) continue; ctx.fillStyle = Brush.mix('#d8451a', '#4a120e', deep); ctx.fillRect(x - 20.5, y - 20.5, 41, 41);
    }
    for (let r = 0; r < L.rows; r++) for (let c = Math.max(0, Math.floor((V.x + ox) / Z) - 1); c < Math.min(n, Math.ceil((V.x + V.w + ox) / Z) + 1); c++) {
      const d = f.D[c + r * n]; if (d < 0 || d > f.d + 0.6) continue; const deep = clamp((f.d - d - 1) / 7, 0, 1); let fx = 0, fy = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = c + dx >= 0 && r + dy >= 0 && c + dx < n && r + dy < L.rows ? f.D[c + dx + (r + dy) * n] : -1; if (q > d) { fx = dx; fy = dy; } }
      const rot = Math.atan2(fy, fx || (fy ? 0 : 1)), m = deep > 0.6 ? 2 : 4; for (let i = 0; i < m; i++) { const u = (t * (1.9 + i * 0.35) + c * 0.37 + r * 0.61 + i * 0.27) % 1, off = Math.sin(c * 5 + r * 3 + i * 2.4 + t * 3) * 11, al = (u - 0.5) * 46; ctx.globalAlpha = Math.sin(u * Math.PI) * (1 - deep * 0.55); flame((c + i) % 3, cx(c) - ox + fx * al - fy * off, cy(r) - oy + fy * al + fx * off, rot + Math.sin(t * 9 + i * 2 + c) * 0.24, 0.62 + 0.2 * Math.sin(i * 3 + c)); } ctx.globalAlpha = 1;
      if (deep > 0.3) { ctx.fillStyle = 'rgba(24,10,12,' + 0.5 * deep + ')'; const u = (t * 0.7 + c * 0.3) % 1; circle(cx(c) - ox + fx * (u - 0.5) * 40, cy(r) - oy - 8 + Math.sin(t * 2 + c) * 5, 13); ctx.fill(); }
    }
    // tongues that lick ahead, and embers
    ctx.globalCompositeOperation = 'lighter'; for (const a of st.ag) { const x = a.x - ox - a.dir[0] * 70, y = a.y - oy - a.dir[1] * 70; for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i * 0.17) % 1; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#ffc060'; circle(x + a.dir[0] * u * 150 + Math.sin(i * 9 + t * 5) * 14, y + a.dir[1] * u * 150 + Math.cos(i * 7 + t * 4) * 14, 1.5); ctx.fill(); } }
    ctx.restore(); ctx.globalAlpha = 1;
    if (f.near != null) { const a = clamp(1 - f.near / 9, 0, 1) * 0.3; const g = ctx.createRadialGradient(Lens.x, Lens.y, V.h * 0.3, Lens.x, Lens.y, V.w * 0.6); g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(1, 'rgba(255,90,20,' + a * (0.8 + 0.2 * Math.sin(t * 20)) + ')'); ctx.fillStyle = g; ctx.fillRect(V.x, V.y, V.w, V.h); }
  }
  function drawDoor(st, d, x, y, t) {
    const k = d.broken ? 1 : d.open ? clamp((st.clock - (d.openT || -9)) * 5, 0, 1) : 0; ctx.save(); ctx.translate(x, y); if (d.hatch) ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#0a0e12'; ctx.fillRect(-9, -26, 18, 7); ctx.fillRect(-9, 19, 18, 7); ctx.fillStyle = '#93a2ad'; ctx.fillRect(-8, -25, 16, 5); ctx.fillRect(-8, 20, 16, 5);
    if (!d.broken) for (const s of [-1, 1]) { ctx.save(); ctx.translate(0, s * 17 * k); ctx.beginPath(); ctx.rect(-8, s < 0 ? -20 : 0, 16, 20 - 17 * k + (s < 0 ? 0 : 0)); if (k > 0) ctx.clip(); ctx.fillStyle = '#0a0e12'; ctx.fillRect(-7.4, s < 0 ? -20 : 0, 14.8, 20); const g = ctx.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#aebbc5'); g.addColorStop(0.5, '#6d7b86'); g.addColorStop(1, '#414c55'); ctx.fillStyle = g; ctx.fillRect(-6, s < 0 ? -20 : 0.7, 12, 19.3); ctx.fillStyle = '#e3b03c'; ctx.beginPath(); ctx.moveTo(-6, s * 3); ctx.lineTo(6, s * 9); ctx.lineTo(6, s * 14); ctx.lineTo(-6, s * 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
    else { ctx.strokeStyle = '#6d7b86'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-3, -20); ctx.lineTo(-8, -10); ctx.moveTo(2, 20); ctx.lineTo(8, 9); ctx.stroke(); }
    if (d.cut > 0 && !d.broken) { ctx.strokeStyle = '#ffd070'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 13, -1.57, -1.57 + TAU * d.cut / S.cutT); ctx.stroke(); Lumen.lamp(0, 0, 60, '#ffb050', 1); }
    ctx.restore();
  }
  function drawFan(st, f, x, y, t) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#0a0e12'; circle(0, 0, 21); ctx.fill(); ctx.strokeStyle = '#8796a1'; ctx.lineWidth = 2.4; circle(0, 0, 19); ctx.stroke(); const on = f.stopT <= 0;
    if (on) { ctx.fillStyle = 'rgba(180,200,212,0.16)'; circle(0, 0, 17); ctx.fill(); }
    for (let j = on ? 2 : 0; j >= 0; j--) { ctx.save(); ctx.rotate(f.ang - j * 0.32); ctx.globalAlpha = j ? 0.22 : 1; for (let k = 0; k < 5; k++) { ctx.rotate(TAU / 5); ctx.fillStyle = '#c3d0d9'; ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(9, -9, 6, -17); ctx.quadraticCurveTo(-3, -17, -3, -3); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(20,30,40,0.4)'; ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(-3, -10, -2.4, -16.6); ctx.lineTo(1.4, -17); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    ctx.fillStyle = '#5a6771'; circle(0, 0, 4.6); ctx.fill(); ctx.fillStyle = '#dbe4ea'; circle(-1, -1.2, 1.6); ctx.fill();
    if (f.failing) { const l = on ? '#ff5a3a' : '#5dff9a'; ctx.fillStyle = l; circle(-15, -24, 2.6); ctx.fill(); Lumen.lamp(-15, -24, 40, l, 0.8); if (Math.random() < 0.05) A().fx(st, x + st.camX, y + st.camY - 20, (X, Y) => FX.sparks(X, Y, 2, '#ffe08a')); }
    ctx.restore(); if (f.stopT > 0) HUD.meter(x, y - 31, 38, f.stopT / (f.failing ? S.failStop : S.fanStop), '#8fe3b0');
    // the draught
    if (on) for (let i = 0; i < 4; i++) { const u = (t * 1.6 + i * 0.25) % 1; ctx.strokeStyle = 'rgba(220,235,245,' + 0.3 * (1 - u) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 24 - u * 34, y - 12 + i * 8); ctx.lineTo(x - 34 - u * 40, y - 12 + i * 8); ctx.stroke(); }
  }
  function drawAgent(st, a, t) {
    // (both in one spot: drawn side by side, so that neither hides the other)
    const oa = st.ag[1 - a.id], gap = 23 - Math.hypot(a.x - oa.x, a.y - oa.y), sd = (Math.abs(a.x - oa.x) + Math.abs(a.y - oa.y) > 3 ? Math.sign(a.x - oa.x || a.y - oa.y) : a.id ? -1 : 1) * Math.max(0, gap) / 2, up = !!a.dir[1] && !!oa.dir[1];
    const x = a.x - st.camX + (up ? 0 : sd), y = a.y - st.camY + 19 + (up ? sd : 0), light = a.id === st.lightId, hot = st.fire && st.fire.on, vert = !!a.dir[1], sh = vert && chAt(st, cellOf(a.x, a.y).c, cellOf(a.x, a.y).r + a.dir[1]) !== '#', f = a.td[0] || (a.dir[0] || (a.id ? -1 : 1)), q = a.go / 9, m = Math.sin(q), fall = a.fallV > 150;
    const danger = hot || st.snif.some(s => s.on && Math.hypot(s.x - a.x, s.y - a.y) < 170), hack = st.hack && st.hack.who === a.id, has = st.caseOn === a.id;
    const o = { s: 0.95, face: f, mood: fall || danger ? 'scared' : hack ? 'fierce' : '', gaze: hack ? [f * 0.7, -0.2] : [a.td[0], a.td[1] || 0.1] };
    if (sh) { o.pose = fall ? 'hang' : 'climb'; o.air = true; } else { o.pose = 'crouch'; o.sy = 0.84; o.sx = 1.12; o.rot = f * 0.13; o.hands = hack ? [[f * 13, -13 + Math.sin(t * 22)], [f * 9, -9]] : [[f * (13 + m * 5), -1.5 - Math.max(0, m) * 3], [f * (7 - m * 5), -1.5 - Math.max(0, -m) * 3]]; o.vx = 0; }
    if (hot && !sh) { o.sy = 0.92; o.rot = f * 0.22; }
    if (has && !sh) K.briefcase(x - f * 9, y - 18 - Math.abs(m), 0.62, { rot: -f * 0.25 });
    Lens.hero(a.id, x, y - (sh ? 6 : 0), o);
    if (has && sh) K.briefcase(x - f * 9, y - 12, 0.6, { rot: 0.2 });
    if (light) { ctx.save(); ctx.translate(x + a.td[0] * 13, y - 17 + a.td[1] * 13); ctx.rotate(Math.atan2(a.td[1], a.td[0])); ctx.fillStyle = '#0a0e12'; rr(-6, -4, 14, 8, 2); ctx.fill(); ctx.fillStyle = st.gold ? '#ffd36b' : '#c9d4dc'; rr(-5, -3, 10, 6, 1.6); ctx.fill(); ctx.fillStyle = a.cover ? '#ff8a4a' : '#fffbe0'; ctx.fillRect(4.6, -3.6, 3, 7.2); if (a.cover) { ctx.fillStyle = '#ff7f48'; circle(8, 0, 4.6); ctx.fill(); ctx.strokeStyle = '#8a2f16'; ctx.lineWidth = 1; ctx.stroke(); } ctx.restore(); }
    else { ctx.fillStyle = hack ? '#5dff9a' : '#2f9a68'; rr(x + f * 7 - 3, y - 13, 6, 4.4, 1); ctx.fill(); }
    if (a.web > 0.1) { ctx.strokeStyle = 'rgba(240,245,250,' + 0.7 * a.web + ')'; ctx.lineWidth = 0.9; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 10, y - 26 + i * 5); ctx.quadraticCurveTo(x, y - 20 + i * 5, x + 10, y - 27 + i * 5); ctx.stroke(); } }
    if (a.sooty) { ctx.fillStyle = 'rgba(20,14,12,0.45)'; circle(x - 4, y - 18, 5); ctx.fill(); circle(x + 6, y - 10, 4); ctx.fill(); }
    if (a.net) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1; for (let i = -16; i <= 16; i += 6) { ctx.beginPath(); ctx.moveTo(x + i, y - 34); ctx.lineTo(x + i * 1.2, y); ctx.moveTo(x - 17, y - 17 + i); ctx.lineTo(x + 17, y - 17 + i); ctx.stroke(); } }
    if (hot) { ctx.fillStyle = 'rgba(190,225,255,0.9)'; for (let i = 0; i < 2; i++) { const u = (t * 2.4 + i * 0.5) % 1; circle(x - f * (6 + u * 14), y - 26 - Math.sin(u * 3.1) * 9, 1.7 * (1 - u * 0.5)); ctx.fill(); } }
  }

  /* ---------- drawing: the plunge and the boathouse ---------- */
  const SIDE = ['laundry', 'office', 'kitchen', 'gallery', 'archive', 'lounge', 'server', 'boiler', 'hats', 'gears', 'target', 'cellar'], FH = 170;
  function chuteBack(st) {
    const P = st.pl, V = Lens.view(), cxm = W / 2, wl = cxm - HALF - 14, n0 = Math.floor((P.y - 260) / FH); ctx.fillStyle = '#11181d'; ctx.fillRect(V.x, V.y, V.w, V.h);
    for (let n = n0; n < n0 + 5; n++) {
      const y = n * FH - P.y + S.pl.eye; if (y > V.y + V.h || y + FH < V.y) continue;
      for (const s of [0, 1]) {
        const i = ((n * 5 + s * 7) % 12 + 12) % 12, x = s ? cxm + HALF + 14 : -60, w = wl + 60;
        Lens.pic('38side' + i + s, x, y, [0, 0, w, FH], c => { A().room(c, 0, 0, w, 138, SIDE[i], i + 3); c.fillStyle = A().lg(c, 0, 138, 0, FH, ['#6a7884', '#1d252c']); c.fillRect(0, 138, w, FH - 138); A().pipe(c, 0, 153, w, 153, 8, '#7a5a3a'); }, 1.3);
        if ((n + s) % 2 === 0 || i % 5 === 0) { const gx = x + w * (0.3 + 0.4 * K.hash(n * 3 + s)), near = Math.abs(y + 60 - S.pl.eye) < 230; A().goon(gx, y + 132, { s: 1.2, t: st.clock + n, pose: near ? 'startle' : 'stand', face: s ? -1 : 1, sock: near && n % 3 === 0 }); }
        if (y > -FH && y < H) Lumen.lamp(x + w / 2, y + 60, 170, '#ffdca0', 0.4);
      }
      // the back of the chute: riveted plates and a lit hatch on every floor
      Lens.pic('38chute' + (((n % 3) + 3) % 3), cxm - HALF, y, [0, 0, HALF * 2, FH + 0.6], c => { const q = ((n % 3) + 3) % 3, a = A(); a.steel(c, 0, 0, HALF * 2, FH + 1, ['#5f7480', '#586b77', '#64737c'][q], q + 3, { plate: 107, off: 1 }); c.fillStyle = a.lg(c, 0, 0, HALF * 2, 0, ['rgba(4,8,14,0.75)', 'rgba(4,8,14,0.1)', 'rgba(4,8,14,0)', 'rgba(4,8,14,0.1)', 'rgba(4,8,14,0.75)']); c.fillRect(0, 0, HALF * 2, FH + 1); a.box(c, HALF - 46, 26, 92, 74, 6, '#33424c'); c.fillStyle = a.lg(c, 0, 32, 0, 94, ['#ffe2a0', '#d98a3c']); rrOn(c, HALF - 40, 32, 80, 62, 4); c.fill(); c.fillStyle = '#2b3740'; for (let i = 0; i < 5; i++) c.fillRect(HALF - 40, 40 + i * 12, 80, 4); c.fillStyle = 'rgba(255,230,170,0.85)'; c.font = '700 26px sans-serif'; c.textAlign = 'center'; c.fillText(['▼', '0', '▼'][q], HALF, 140); }, 1.3);
    }
  }
  function drawPlunge(st) {
    const P = st.pl, t = P.t, V = Lens.view(), cxm = W / 2, Y = d => d - P.y + S.pl.eye, on = y => y > V.y - 90 && y < V.y + V.h + 90;
    // the tube's own sides
    for (const s of [-1, 1]) { const x = cxm + s * (HALF + 7), g = ctx.createLinearGradient(x - 11, 0, x + 11, 0); g.addColorStop(0, '#d2dde4'); g.addColorStop(0.5, '#7d8b96'); g.addColorStop(1, '#333d45'); ctx.fillStyle = '#0a0e12'; ctx.fillRect(x - 12, V.y, 24, V.h); ctx.fillStyle = g; ctx.fillRect(x - 10, V.y, 20, V.h); for (let q = -((P.y) % 85); q < V.y + V.h + 85; q += 85) { ctx.fillStyle = '#0a0e12'; ctx.fillRect(x - 16, q - 8, 32, 16); ctx.fillStyle = g; ctx.fillRect(x - 14.5, q - 6.5, 29, 13); ctx.fillStyle = '#2b343c'; circle(x - 9, q, 1.8); ctx.fill(); circle(x + 9, q, 1.8); ctx.fill(); } }
    // washing that falls with you
    for (let i = 0; i < 12; i++) { const y = ((i * 97 - P.y * (0.25 + (i % 4) * 0.12)) % 640 + 640) % 640 - 50, x = cxm + Math.sin(i * 2.4 + t * 0.9) * (HALF - 30); ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + i % 3) + i); ctx.globalAlpha = 0.85; ctx.fillStyle = ['#f3efe4', '#d8573f', '#8fb8cc', '#23272e', '#e9b44c'][i % 5]; if (i % 3 === 0) { rr(-3, -8, 6, 12, 2); ctx.fill(); rr(-3, 1, 11, 5, 2.4); ctx.fill(); } else if (i % 3 === 1) { ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(6, -8); ctx.lineTo(12, -2); ctx.lineTo(8, 2); ctx.lineTo(6, 0); ctx.lineTo(6, 10); ctx.lineTo(-6, 10); ctx.lineTo(-6, 0); ctx.lineTo(-8, 2); ctx.lineTo(-12, -2); ctx.closePath(); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, -7); ctx.lineTo(8, 9); ctx.lineTo(2, 9); ctx.lineTo(0, -1); ctx.lineTo(-2, 9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    ROWS.forEach((q, i) => { const y = Y(q.d); if (on(y)) drawRow(q, y, t, P.hit[i], cxm, st); });
    FILMS.forEach(([x, d], i) => { const y = Y(d); if (!st.films[i] && on(y)) { K.intel('reel', cxm + x, y, 1.35, G.clock); Lumen.lamp(cxm + x, y, 50, '#fff1c0', 0.6); } });
    // speed
    ctx.strokeStyle = 'rgba(225,240,250,0.22)'; ctx.lineWidth = 1.4; for (let i = 0; i < 18; i++) { const x = cxm - HALF + 14 + (i * 83 % (HALF * 2 - 28)), y = ((i * 151 - P.y * 2.4) % 760 + 760) % 760 - 110; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60 + i * 3 % 50); ctx.stroke(); }
    // the Sniffers and their beams
    for (const h of P.h) { if (h.st === 'off' || h.st === 'wreck') continue; const x = cxm + h.x, y = S.pl.eye + h.y; if (h.st === 'aim') { const lock = h.t > S.pl.warn * 0.68, k = lock ? 0.75 : 0.35 + 0.15 * Math.sin(t * 20); const g = ctx.createLinearGradient(0, y, 0, y + 420); g.addColorStop(0, 'rgba(255,60,45,' + k + ')'); g.addColorStop(1, 'rgba(255,60,45,0)'); ctx.fillStyle = g; const w = lock ? 16 : 24; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.lineTo(x + w, y + 420); ctx.lineTo(x - w, y + 420); ctx.closePath(); ctx.fill(); } A().sniffer(x, y + 14, { s: 1.15, face: h.who ? -1 : 1, t: st.clock, mad: 1, dive: true, rot: h.st === 'dive' ? 0.2 : 0 }); Lumen.lamp(x, y, 120, '#ff4030', 1); }
    P.a.forEach((a, id) => { const o = P.a[1 - id], x = cxm + a.x, y = S.pl.eye + a.up + 18, wob = Math.sin(t * 11 + id * 2), spin = a.hurt > 0 ? (0.55 - a.hurt) * 11 * (a.vx < 0 ? -1 : 1) : a.vx / 700 + wob * 0.06, tgt = st.pl.h.some(h => h.st === 'aim' && h.who === id);
      if (id === st.hackId) K.briefcase(x - 19, y - 14 + wob * 2, 0.85, { rot: 0.4 + wob * 0.2 });
      Lens.hero(id, x, y, { s: 1.42, air: true, vy: 500, vx: a.vx * 0.3, face: a.vx < -30 ? -1 : a.vx > 30 ? 1 : id ? -1 : 1, rot: spin, mood: a.hurt > 0 ? 'sad' : tgt ? 'scared' : t < 1.4 ? 'scared' : 'wow', gaze: tgt ? [0, -1] : [0, 0.8], hands: a.held && a.hurt <= 0 ? [[-13, -22 + wob * 2], [13, -22 - wob * 2]].map((q, k) => (k ? o.x > a.x : o.x < a.x) ? [clamp((o.x - a.x) / 2.8, -24, 24), -14] : q) : [[-15 - wob, -24 + wob * 3], [15 - wob, -24 - wob * 3]] });
      if (a.sock > 0) { ctx.save(); ctx.translate(x, y - 30); ctx.scale(1.25, 1.25); ctx.rotate(wob * 0.1); ctx.fillStyle = '#f6f2e8'; ctx.beginPath(); ctx.moveTo(-17, -8); ctx.quadraticCurveTo(0, -18, 17, -8); ctx.lineTo(20, 17 + wob * 3); ctx.quadraticCurveTo(8, 10, 0, 18 - wob * 3); ctx.quadraticCurveTo(-10, 10, -20, 16); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#23272e'; circle(-5, -1, 2.4); ctx.fill(); circle(5, -1, 2.4); ctx.fill(); ctx.restore(); }
      Lumen.lamp(x, y - 14, 84, id ? '#a6cbff' : '#ffcf9a', 0.4); });
    if (P.y > S.pl.len - 700) { const y = Y(S.pl.len + 130); const g = ctx.createLinearGradient(0, y - 420, 0, y); g.addColorStop(0, 'rgba(120,230,240,0)'); g.addColorStop(1, 'rgba(150,240,245,0.9)'); ctx.fillStyle = g; ctx.fillRect(cxm - HALF, y - 420, HALF * 2, 560); }
  }
  function drawRow(q, y, t, hit, x0, st) {
    const a = A(), L0 = x0 - HALF, bar = (xa, xb, key, paint) => Lens.pic('38row' + key + Math.round(xb - xa), x0 + xa, y, [-8, -26, xb - xa + 8, 30], c => paint(c, xb - xa), 1.3);
    if (q.kind === 'plank' || q.kind === 'gap') for (const [xa, xb] of solid(q, t)) {
      const wood = q.kind === 'plank', left = xa <= -HALF + 1, w = xb - xa, cut = hit && hit.x > xa - 20 && hit.x < xb + 20 ? hit.x : null;
      const paint = (c, w2) => { if (wood) { Brush.boards(c, 0, -10, w2, 20, '#a8743e', Math.round(w2), { row: 10, nails: 1 }); c.fillStyle = 'rgba(255,240,200,0.4)'; c.fillRect(0, -10, w2, 1.6); c.fillStyle = 'rgba(30,14,4,0.45)'; c.fillRect(0, 7, w2, 3); } else { a.box(c, 0, -9, w2, 18, 2, '#7d8b96'); c.fillStyle = '#e3b03c'; for (let u = 6; u < w2 - 12; u += 22) { c.beginPath(); c.moveTo(u, 8); c.lineTo(u + 10, 8); c.lineTo(u + 18, -8); c.lineTo(u + 8, -8); c.closePath(); c.fill(); } } c.fillStyle = '#0a0e12'; c.fillRect(left ? w2 - 4 : 0, -12, 4, 24); };
      if (cut === null) bar(xa, xb, q.kind + (left ? 'l' : 'r'), paint);
      else for (const s of [-1, 1]) { const e0 = s < 0 ? xa : cut + 22, e1 = s < 0 ? cut - 22 : xb; if (e1 - e0 < 6) continue; ctx.save(); ctx.translate(x0 + (s < 0 ? e0 : e1), y); ctx.rotate(-s * 0.35 * Math.min(1, (t - Math.max(hit[0], hit[1])) * 6)); ctx.beginPath(); ctx.rect(s < 0 ? 0 : e0 - e1, -14, e1 - e0, 28); ctx.clip(); Lens.pic('38row' + q.kind + (left ? 'l' : 'r') + Math.round(w), s < 0 ? xa - e0 : xa - e1, 0, [-8, -26, w + 8, 30], c => paint(c, w), 1.3); ctx.restore(); }
    } else if (q.kind === 'pipe') bar(q.a, q.b, 'box', (c, w) => { a.box(c, 0, -18, w, 40, 5, '#7b6a4a'); c.fillStyle = '#151a1e'; rrOn(c, 12, -10, w - 24, 24, 3); c.fill(); for (let i = 16; i < w - 14; i += 8) { c.fillStyle = a.lg(c, 0, -10, 0, 14, ['#e9d6a0', '#7b6a4a']); c.fillRect(i, -10, 4, 24); } c.fillStyle = '#d8573f'; c.font = '700 10px sans-serif'; c.textAlign = 'center'; for (const u of [6, w - 6]) { circleOn(c, u, -12, 2); c.fill(); circleOn(c, u, 16, 2); c.fill(); } });
    else if (q.kind === 'sheet') { const xa = L0, xb = x0 + HALF, sag = 10; ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(xa, y - 12); ctx.quadraticCurveTo(x0, y - 12 + sag, xb, y - 12); ctx.stroke(); if (!hit) for (let u = q.a; u < q.b - 20; u += 48) { const w = 44, sw = Math.sin(t * 5 + u) * 4, top = y - 11 + sag * (1 - Math.pow((u + 22) / HALF, 2)) * 0.5; ctx.fillStyle = ['#f6f2e8', '#cfe2ec', '#f2d9cf', '#f6f2e8'][Math.abs(Math.round(u / 48)) % 4]; ctx.beginPath(); ctx.moveTo(x0 + u, top); ctx.lineTo(x0 + u + w, top); ctx.quadraticCurveTo(x0 + u + w + sw, top - 26, x0 + u + w - 4 + sw, top - 52); ctx.quadraticCurveTo(x0 + u + w / 2 + sw, top - 44, x0 + u + 4 + sw, top - 54); ctx.quadraticCurveTo(x0 + u - 2 + sw, top - 24, x0 + u, top); ctx.fill(); ctx.strokeStyle = 'rgba(60,80,100,0.25)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 + u + 14, top - 4); ctx.quadraticCurveTo(x0 + u + 16 + sw, top - 24, x0 + u + 13 + sw, top - 42); ctx.moveTo(x0 + u + 30, top - 4); ctx.quadraticCurveTo(x0 + u + 28 + sw, top - 24, x0 + u + 31 + sw, top - 42); ctx.stroke(); ctx.fillStyle = '#c98a4a'; ctx.fillRect(x0 + u + 4, top - 3, 3, 8); ctx.fillRect(x0 + u + w - 7, top - 3, 3, 8); } }
    else { // the fans run on a rail
      ctx.fillStyle = '#0a0e12'; ctx.fillRect(L0, y - 5, HALF * 2, 10); ctx.fillStyle = '#8b99a4'; ctx.fillRect(L0, y - 3.6, HALF * 2, 3); ctx.fillStyle = '#4a565f'; ctx.fillRect(L0, y - 0.6, HALF * 2, 4);
      for (const [xa, xb] of solid(q, t)) { const r = (xb - xa) / 2, x = x0 + (xa + xb) / 2; ctx.save(); ctx.translate(x, y); ctx.scale(r / 21, r / 21 * 0.62); ctx.fillStyle = 'rgba(8,12,16,0.75)'; circle(0, 0, 21); ctx.fill(); for (let j = 2; j >= 0; j--) { ctx.save(); ctx.rotate(t * 17 - j * 0.3); ctx.globalAlpha = j ? 0.25 : 1; for (let k = 0; k < 6; k++) { ctx.rotate(TAU / 6); const g = ctx.createLinearGradient(0, -18, 0, 0); g.addColorStop(0, '#f2f7fa'); g.addColorStop(1, '#6d7b86'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(10, -9, 7, -19); ctx.quadraticCurveTo(-2, -19, -3, -3); ctx.closePath(); ctx.fill(); } ctx.restore(); } ctx.strokeStyle = '#e3b03c'; ctx.lineWidth = 2.4; circle(0, 0, 20.4); ctx.stroke(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#15191d'; ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#c4362e'; circle(0, 0, 4.6); ctx.fill(); ctx.restore(); }
    }
  }
  function drawSplash(st) {
    const t = st.endT, sea = 424; Lumen.lamp(690, 150, 240, '#ffd08a', 0.9); Lumen.lamp(250, 150, 200, '#ffd08a', 0.7); Lumen.warp(-20, sea, W + 40, H - sea, 2.4, 'water');
    [0, 1].forEach(id => {
      const x = 392 + id * 84, t0 = 0.42 + id * 0.12, u = t - t0; const key = 'sp' + id;
      if (u < 0) { const y = -60 + (sea + 60) * Math.pow(Math.max(0, t / t0), 1.5); Lens.hero(id, x, y, { s: 1.5, air: true, vy: 600, rot: Math.sin(t * 9 + id) * 0.4, mood: 'wow', hands: [[-14, -30], [14, -30]] }); return; }
      if (!st[key]) { st[key] = true; Sfx.play('spyventsBoatThump'); Lens.kick(0, 16); Lens.fx(x, sea, (X, Y) => { FX.splash(X, Y, 2.2, '#bff2f4'); FX.ring(X, Y, 90, 'rgba(220,255,255,0.8)', 4, 0.6); }); if (id) Sfx.play('spyCheer'); }
      const up = clamp((u - 0.35) * 2.6, 0, 1), y = sea + 34 - 30 * (1 - Math.pow(1 - up, 3)) + Math.sin(t * 3.4 + id) * 3; if (u < 0.35) return;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 60, 0, 120, sea + 6 + Math.sin(t * 3 + id) * 2); ctx.clip(); Lens.hero(id, x, y, { s: 1.5, air: true, pose: u > 1 ? 'cheer' : 'swim', mood: u > 0.8 ? 'happy' : 'wow', face: id ? -1 : 1 }); if (id && u > 0.9) K.briefcase(x - 4, y - 64 + Math.sin(t * 7) * 3, 1, { gold: 2 });
      if (!id) { ctx.save(); ctx.translate(x + 2, y - 46); ctx.rotate(-0.25); ctx.fillStyle = '#f3efe4'; rr(-7, -20, 10, 17, 3); ctx.fill(); rr(-7, -8, 19, 8, 4); ctx.fill(); ctx.fillStyle = '#d8573f'; ctx.fillRect(-7, -17, 10, 3); ctx.fillRect(-7, -11, 10, 3); ctx.restore(); } ctx.restore();
      ctx.strokeStyle = 'rgba(220,255,255,0.6)'; ctx.lineWidth = 2; for (const q of [0, 0.5]) { const v = (t * 0.8 + q + id * 0.2) % 1; ctx.globalAlpha = 1 - v; ctx.beginPath(); ctx.ellipse(x, sea + 6, 26 + v * 60, 4 + v * 8, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
    });
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    Lens.time(st.waiting);
    HUD.count(0, c => { c.fillStyle = '#c8d0d6'; circleOn(c, 0, 0, 8); c.fill(); c.fillStyle = '#3a434a'; for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.4; circleOn(c, Math.cos(a) * 4.2, Math.sin(a) * 4.2, 1.9); c.fill(); } }, st.reels, S.reels);
    if (st.state === 'go' && !(st.fire && st.fire.on)) A().noise(st.noise / 100, 'ear', st.made > 0 || st.looking && st.looking.length > 0);
    if (st.waiting) HUD.say(K.BREAK, 0.4);
    if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W); K.drawControl(st);
    const mid = st.pl && st.state !== 'splash' ? [W / 2, S.pl.eye] : [(st.ag[0].x + st.ag[1].x) / 2 - st.camX, (st.ag[0].y + st.ag[1].y) / 2 - st.camY], k = Math.max(st.shut, st.open);
    if (st.hack && st.state === 'go') drawScreen(st, G.clock);
    if (k > 0 && !(st.state === 'splash')) Lens.iris(k, Lens.sx(mid[0]), Lens.sy(mid[1]));
    if (st.state === 'plunge' && st.pl.t < 2.6 && st.open <= 0.2) for (const id of [0, 1]) HUD.prompt(id, ['left', 'right'], 'Steer!', { at: [Lens.sx(W / 2 + st.pl.a[id].x), Lens.sy(S.pl.eye + st.pl.a[id].up - 24)] });
    if (st.state !== 'go') return;
    const pl = plan(st);
    for (const a of st.ag) {
      const Pa = pl.ag[a.id], c = cellOf(a.x, a.y), say = (w, s) => A().prompt(st, a.id, a.x, a.y - 14, w, s), ahead2 = chAt(st, c.c + a.td[0], c.r);
      if (st.fire && st.fire.on) { if (st.fire.t < 1.4) say(['right'], 'Run!'); continue; }
      if (a.id === st.lightId) {
        if (!a.cover && grateRisk(st, a, 0)) { say('act', 'Cover it!'); continue; }
        if (Pa.why === 'shine' && st.hack && !readable(st, st.L.panels[st.hack.p])) { const d = DIRS[st.L.panels[st.hack.p].ld]; say(d[0] > 0 ? 'right' : d[0] < 0 ? 'left' : d[1] > 0 ? 'down' : 'jump', 'Light!'); continue; }
      } else if (!st.hack) {
        if ((Pa.why === 'hack' || Pa.why === 'close') && atCell(a, Pa.to[0], Pa.to[1], 14)) { say('act', Pa.why === 'close' ? 'Shut it' : 'Hack'); continue; }
        if (Pa.why === 'push' && !Pa.wait && atCell(a, Pa.to[0], Pa.to[1], 14)) { say('act', 'Push it'); continue; }
      }
      if (chAt(st, c.c, c.r) === 'v') say('down', 'Brake'); else if ((chAt(st, c.c, c.r) === 'm' || ahead2 === 'm') && (st.stats.booms < 3 || st.k < 2)) say(a.td[0] < 0 ? 'left' : 'right', 'Tap!');
    }
  }
  // the wrist screen: what the panel wants, in green light over Bo
  function drawScreen(st, t) {
    const h = st.hack, p = st.L.panels[h.p], hk = st.ag[h.who], lit = readable(st, p), n = p.seq.length, big = hudBig() ? 1.25 : 1, c = 40 * big, w = 16 + n * (c + 4), hh = c + 14, x = clamp(Lens.sx(hk.x - st.camX) - w / 2, 8, W - w - 8), y = clamp(Lens.sy(hk.y - st.camY) - 52 - hh, 62, H - 130);
    ctx.save(); ctx.fillStyle = 'rgba(93,255,154,0.16)'; ctx.beginPath(); ctx.moveTo(Lens.sx(hk.x - st.camX), Lens.sy(hk.y - st.camY)); ctx.lineTo(x + 6, y + hh); ctx.lineTo(x + w - 6, y + hh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(6,22,16,0.9)'; rr(x, y, w, hh, 9); ctx.fill(); ctx.strokeStyle = '#4fe08a'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = 'rgba(93,255,154,0.05)'; for (let q = y + 4; q < y + hh - 3; q += 4) ctx.fillRect(x + 3, q, w - 6, 1.4);
    for (let i = 0; i < n; i++) {
      const gx = x + 10 + i * (c + 4) + c / 2, gy = y + hh / 2, now = i === h.i, done = i < h.i, pop = now && lit ? 1 + 0.06 * Math.sin(t * 10) : 1; ctx.save(); ctx.translate(gx, gy); ctx.scale(pop, pop);
      ctx.fillStyle = done ? 'rgba(79,224,138,0.9)' : now && lit ? 'rgba(125,255,176,0.26)' : 'rgba(125,255,176,0.08)'; rr(-c / 2, -c / 2, c, c, 7); ctx.fill(); if (now) { ctx.strokeStyle = '#eafff2'; ctx.lineWidth = 2; ctx.stroke(); }
      if (done || lit) { ctx.rotate({ r: 0, d: 1.571, l: 3.1416, u: -1.571 }[p.seq[i]]); ctx.scale(c / 40, c / 40); ctx.fillStyle = done ? '#0b2a1a' : now ? '#ffffff' : '#7dffb0'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(0, -12); ctx.lineTo(0, -5); ctx.lineTo(-12, -5); ctx.lineTo(-12, 5); ctx.lineTo(0, 5); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); } else { ctx.fillStyle = 'rgba(125,255,176,0.4)'; circle(0, 0, 4); ctx.fill(); } ctx.restore();
    } ctx.restore();
  }

  const medal = t => K.medal(t <= S.goldT, t <= S.silverT);
  MODES.spyvents = {
    S, Z, plan, medal, build, bfs, passable, chAt, cellOf, inCone, grateRisk, zeroX, steamPhase, steamAt, readable, strobeSince, cx, cy, DIRS, plungeAim, fireDist, ROWS, solid,
    medals: { bronze: 'Get the diamond down to the boathouse', goals: [{ key: 'time', gold: S.goldT, silver: S.silverT }, { key: 'heard', gold: 0, silver: 3, text: n => (n === 0 ? 'Never heard or caught' : 'Heard or caught ' + n + ' times at most'), gap: (v, n) => Math.ceil(v - n) + ' fewer times heard or caught' }, { key: 'reels', gold: S.goldReels, silver: 16, more: true, word: 'Microfilm reel' }] },
    medalValues() { const st = G.mst; return { heard: st.stats.heard + st.stats.caught + st.stats.burnt, reels: st.reels }; },
    music() { const st = G.mst; if (!st || !st.snif) return null; if (st.state === 'plunge' || st.state === 'splash' || st.fire && st.fire.on) return { song: 'spychase' }; const near = st.snif.some(s => s.on && st.ag.some(a => Math.hypot(a.x - s.x, a.y - s.y) < 250)); return { song: near ? 'spychase' : 'spysneakLow' }; },
    setup(st, L) {
      st.stats = { heard: 0, caught: 0, burnt: 0, bumps: 0, hacks: 0, wrong: 0, booms: 0, yows: 0, chutes: 0, helps: 0, roomT: [] };
      st.reels = 0; st.reelGot = []; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0;
      room(st, L.def, 0); st.grates = grates(st);
    },
    room(k, L) { const st = G.mst; st.inT = [G.time, G.time]; st.personT = G.time; room(st, L.def, k); st.grates = grates(st); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; return st.L ? backdrop(st) : false; },
    draw() { const st = G.mst; if (!st.L) return; Lens.flow(st.camX, st.camY); ctx.save(); Lens.apply(); if (st.state === 'plunge') drawPlunge(st); else if (st.state === 'splash') drawSplash(st); else draw(st); ctx.restore(); K.hide(st); },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.L) hud(st); },
    stats() {
      const st = G.mst, s = st.stats;
      if (!s) return [];
      const out = [
        { label: 'Heard', value: String(s.heard) },
        { label: 'Caught', value: String(s.caught + s.burnt) },
        { label: 'Intel', value: st.reels + ' of ' + S.reels },
      ];
      out.push('Doors hacked: ' + s.hacks + '. Bumps in the laundry chute: ' + s.bumps + '. Down into the boathouse with the diamond!');
      const hl = K.helpLine(s.helps); if (hl) out.push(hl);
      return out;
    },
  };

  /* ---------- the level ---------- */
  SPY.defs.spyvents = {
    name: 'Air Vent Crawl', world: 37, kind: 'team', mode: 'spyvents', outfit: 'spyvents', ownStep: true, ownHUD: true, noFalls: true, roomWord: 'Stretch', flowRooms: true, noTiles: true, recordName: 'Air Vent Crawl 2',
    theme: { look: { day: 0.9, dayCol: '#e6eefa', rays: 0, haze: 0, soft: 0.12, shadow: 0.6, rim: 0.3, bevel: 0.25, deep: 0.12, bloom: 0.36, vignette: 0.4, shadowTint: '#0c1a34', lightTint: '#fff0d4', sat: 1.12, contrast: 1.06 } },
    jobs: {
      light: { title: 'Light', act: 'cover', legend: '<kbd>A</kbd><kbd>D</kbd> crawl <kbd>W</kbd><kbd>S</kbd> climb',
        howTo: ['Your torch shows the way. Hold cover when a guard is under a grate.'] },
      hacker: { title: 'Hacker', act: 'hack', legend: '<kbd>A</kbd><kbd>D</kbd> crawl <kbd>W</kbd><kbd>S</kbd> climb',
        howTo: ['Press the action at a door, then the arrows in order.', 'You can only read them in the torch light.'] },
    },
    job: ['light', 'hacker'],
    tip: 'Shine the torch on the panel so your partner can read it. Cover it over the grates.',
    howTo: [
      'Crawl gently on dented metal. Noise brings the guards, and the Sniffer.',
    ],
    act: { label: 'cover' },
    map: K.stubMap(),
    rooms: [
      { title: 'Above the Vault', sub: 'Quietly. They are right below you' },
      { title: 'The Office Ducts', sub: 'Something else is crawling in here' },
      { title: 'The Machine Floor', sub: 'Mind the fans. And the old boiler' },
      { title: 'The Long Drop', sub: 'Three hatches to the laundry chute' },
    ],
  };

  /* ---------- sounds ---------- */
  Sfx.extra.spyventsCrawlScuff = function () { this.noise(0.06, { type: 'bandpass', f: 900, q: 2, vol: 0.008 }); };
  Sfx.extra.spyventsMetalCreak = function () { this.tone(320, 0.08, 'triangle', 0.008, 280); };
  Sfx.extra.spyventsMetalBoom = function () { this.tone(80, 0.6, 'sine', 0.07, 55); this.tone(160, 0.4, 'triangle', 0.03, 120); this.noise(0.3, { type: 'lowpass', f: 400, vol: 0.04 }); };
  Sfx.extra.spyventsTorchClick = function () { this.tone(2200, 0.02, 'square', 0.012); };
  Sfx.extra.spyventsTorchCover = function () { this.noise(0.05, { f: 1200, q: 1, vol: 0.01 }); };
  Sfx.extra.spyventsScreenOn = function () { this.tone(1800, 0.05, 'sine', 0.015); this.tone(2400, 0.06, 'sine', 0.012, null, 0.05); };
  Sfx.extra.spyventsScreenOff = function () { this.tone(1600, 0.06, 'sine', 0.012, 900); };
  Sfx.extra.spyventsKeyClick = function () { this.tone(2600, 0.025, 'square', 0.01); };
  Sfx.extra.spyventsWrongBuzz = function () { this.tone(140, 0.25, 'square', 0.03, 120); };
  Sfx.extra.spyventsAccessGranted = function () { [1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.08, 'sine', 0.025, null, i * 0.06)); };
  Sfx.extra.spyventsDoorSlide = function () { this.noise(0.35, { type: 'bandpass', f: 600, q: 1.5, vol: 0.03, a: 0.05 }); this.tone(200, 0.3, 'sawtooth', 0.01, 140); };
  Sfx.extra.spyventsHatchClang = function () { this.tone(220, 0.5, 'triangle', 0.04, 200); this.tone(330, 0.4, 'triangle', 0.02, 300); this.noise(0.1, { type: 'highpass', f: 2000, vol: 0.02 }); };
  Sfx.extra.spyventsFanWhine = function () { this.tone(400, 0.6, 'sawtooth', 0.012, 120); };
  Sfx.extra.spyventsFanSpinUp = function () { this.tone(120, 0.5, 'sawtooth', 0.012, 380); };
  Sfx.extra.spyventsFanThwack = function () { this.noise(0.05, { type: 'bandpass', f: 1500, q: 3, vol: 0.03 }); };
  Sfx.extra.spyventsSteamYow = function () { this.noise(0.4, { type: 'highpass', f: 2500, vol: 0.04, a: 0.02 }); this.tone(700, 0.18, 'square', 0.025, 1100); };
  Sfx.extra.spyventsSteamHiss = function () { this.noise(0.5, { type: 'highpass', f: 4000, vol: 0.015, a: 0.2 }); };
  Sfx.extra.spyventsCobweb = function () { this.noise(0.15, { f: 3000, q: 1, vol: 0.008 }); };
  Sfx.extra.spyventsRatSqueak = function () { this.tone(2400, 0.06, 'sine', 0.025, 3000); this.tone(2600, 0.05, 'sine', 0.02, 3200, 0.1); };
  Sfx.extra.spyventsCaseSlide = function () { this.noise(0.6, { type: 'bandpass', f: 800, q: 2, vol: 0.03, a: 0.05 }); this.tone(300, 0.6, 'triangle', 0.012, 120); };
  Sfx.extra.spyventsCaseCatch = function () { this.tone(500, 0.06, 'sine', 0.03, 300); };
  Sfx.extra.spyventsLandSoft = function () { this.noise(0.08, { type: 'lowpass', f: 500, vol: 0.02 }); };
  Sfx.extra.spyventsSnifferTick = function () { this.tone(3000, 0.015, 'square', 0.005); };
  Sfx.extra.spyventsSnifferBeep = function () { this.tone(1400, 0.1, 'square', 0.025); this.tone(1100, 0.15, 'square', 0.02, null, 0.12); };
  Sfx.extra.spyventsSnifferCut = function () { this.noise(0.1, { type: 'highpass', f: 3500, vol: 0.02 }); this.tone(1800, 0.08, 'sawtooth', 0.008); };
  Sfx.extra.spyventsSnifferNet = function () { this.noise(0.3, { f: 1200, q: 0.8, vol: 0.04 }); [880, 1175, 1568].forEach((f, i) => this.tone(f, 0.1, 'square', 0.025, null, 0.25 + i * 0.08)); };
  Sfx.extra.spyventsBroomBang = function () { for (let i = 0; i < 3; i++) { this.tone(70, 0.25, 'sine', 0.07, 45, i * 0.22); this.noise(0.15, { type: 'lowpass', f: 300, vol: 0.05, delay: i * 0.22 }); } };
  Sfx.extra.spyventsTannoy = function () { this.noise(0.5, { type: 'bandpass', f: 1200, q: 4, vol: 0.02, a: 0.05 }); this.tone(240, 0.4, 'sawtooth', 0.012, 200); };
  Sfx.extra.spyventsBoiler = function () { this.tone(70, 1.1, 'sine', 0.09, 32); this.noise(1.2, { type: 'lowpass', f: 420, vol: 0.09, a: 0.02 }); this.noise(0.25, { type: 'highpass', f: 1800, vol: 0.03 }); };
  Sfx.extra.spyventsFireRoar = function () { this.noise(0.5, { type: 'bandpass', f: 260, q: 0.7, vol: 0.05, a: 0.12 }); this.noise(0.3, { type: 'highpass', f: 2600, vol: 0.012, a: 0.1 }); };
  Sfx.extra.spyventsWhoosh = function () { this.noise(0.6, { type: 'bandpass', f: 700, q: 0.8, vol: 0.02, a: 0.25 }); };
  Sfx.extra.spyventsPlank = function () { this.noise(0.12, { type: 'bandpass', f: 900, q: 1.2, vol: 0.07 }); this.tone(190, 0.12, 'square', 0.03, 90); this.noise(0.2, { type: 'highpass', f: 2200, vol: 0.02, delay: 0.04 }); };
  Sfx.extra.spyventsCheckpoint = function () { this.tone(660, 0.12, 'triangle', 0.03); this.tone(990, 0.16, 'triangle', 0.03, null, 0.1); };
  Sfx.extra.spyventsBoatThump = function () { this.tone(90, 0.3, 'sine', 0.07, 60); this.noise(0.4, { type: 'lowpass', f: 800, vol: 0.04 }); };
})();
