/* Pip & Bo - Level 38-3 Air Vent Crawl (team, World 38 Operation Midnight). */
'use strict';

/* ===== 38-3 Air Vent Crawl (mode 'spyvents', team, a scrolling maze through the walls of the tower) =====
   Act three: the alarm is howling, so out through the ducts with one torch and the diamond. Rebuilt in Dec 2026: the tower
   is cut open like a doll's house (offices, a kitchen, the boiler hall ...) and the steel ducts run through it; only the inside
   of the ducts is dark. The picture is in air-vents-view.js. The four stretches flow on without a card (flowRooms).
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
    Z: 40, crawl: 128, crawlH: 114, creep: 38, ramp: 0.35, boomV: 78, climb: 110, fall: 270, brake: 90, turn: 11, leash: 520, room: 38,
    cone: 200, coneA: 0.5, strobeEvery: 4, strobeT: 0.3, arrows: [3, 4, 4, 4], closeArrows: 2,
    noiseGrate: 55, noiseBoom: 25, noiseYow: 15, noiseWrong: 12, noiseRat: 10, drain: 9, goldGuard: 0.5, goldRead: 3,
    fanStop: 5, failStop: 2.2, steamPer: 3.2, steamOn: 0.8, hiss: 0.6, snifV: 78, snifFast: 32, goldSnif: 0.8, cutT: 6,
    catchR: 22, heardT: 1.5, idleWait: 20, goldT: 285, silverT: 460, reels: 30, goldReels: 25,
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
    st.rc = { bad: 0 }; st.gold = false; st.cp = null; st.cpN = 0; st.cpTries = 0; st.pl = null; st.shut = 0; st.open = k ? 1 : 0; st.segStart = G.time; st.state = 'go'; st.endT = 0;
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
    st.snif = L.snif.map(s => ({ x: cx(cp ? back[0] : s.c), y: cy(cp ? back[1] : s.r), at: cp ? 6 + 2 * Math.min(4, st.cpTries || 0) + (s.at - L.snif[0].at) : s.at + 4 * Math.min(4, st.cpTries || 0), after: cp ? null : s.after, cpx: cp ? cx(cp.c) : 0, cpy: cp ? cy(cp.r) : 0, grace: 6 + 3 * Math.min(4, st.cpTries || 0), armT: null, on: false, cutT: 0, eye: 0 }));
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
  // the leash holds back whoever is ahead, never the one who comes after along the way: where the way first leads down and away
  // from a partner who has run on, it used to stop the one behind for good (in the Furnace Run, with the fire at their heels)
  function comesAfter(st, a, o, dx, dy) {
    const c = cellOf(a.x, a.y), n = (c.c + dx) + (c.r + dy) * st.L.cols, i = c.c + c.r * st.L.cols;
    if (st.fire && st.fire.on) return fireDist(st, a.x, a.y) < fireDist(st, o.x, o.y) && st.fire.D[n] > st.fire.D[i];
    const P = plan(st).ag[a.id]; if (a.step > o.step || !P || !P.to) return false;
    const D = bfs(st, P.to[0], P.to[1], a), b = cellOf(o.x, o.y), d = D[b.c + b.r * st.L.cols];
    return D[n] >= 0 && D[n] < D[i] && (a.step < o.step || d >= 0 && d < D[i]);
  }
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
      for (const d of 'lrud') if (st.hack && w.k[d] && !a.prevK[d]) hackPress(st, d); // (two arrows at once: the first may finish it)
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
    // (nobody crawls over the other's back: who comes up close behind in the same duct goes slower until there is room)
    const o = partnerOf(st, a), [ux, uy] = a.dir, gap = (o.x - a.x) * ux + (o.y - a.y) * uy, trail = !hot && o.v > 0 && o.dir[0] === ux && o.dir[1] === uy && Math.abs((o.x - a.x) * uy) + Math.abs((o.y - a.y) * ux) < 6 && (gap > 0 || gap === 0 && !isLight) && gap < S.room;
    a.v = sp;
    let step = sp * dt * (trail ? 0.55 + 0.4 * gap / S.room : 1);
    const tryAxis = (dx, dy) => {
      const cc = cellOf(a.x, a.y), mx = cx(cc.c), my = cy(cc.r);
      if (dx) {
        if (Math.abs(a.y - my) > 0.5) return false;
        const nx = a.x + dx * step, beyond = (nx - mx) * dx > 0;
        if (beyond && !passable(st, cc.c + dx, cc.r, a)) { if ((a.x - mx) * dx < 0) { a.x = mx; return true; } bump(st, a, cc.c + dx, cc.r); return false; }
        if (Math.hypot(nx - o.x, a.y - o.y) > S.leash && Math.hypot(nx - o.x, a.y - o.y) > Math.hypot(a.x - o.x, a.y - o.y) && !comesAfter(st, a, o, dx, 0)) { a.leashT = (a.leashT || 0) + dt; return false; }
        a.x = nx; return true;
      }
      if (Math.abs(a.x - mx) > 0.5) return false;
      const ny = a.y + dy * step, beyond = (ny - my) * dy > 0;
      if (dy < 0 && chAt(st, cc.c, cc.r - 1) === 'v' && beyond) return false;
      if (dy > 0 && beyond && ch !== 'v' && chAt(st, cc.c, cc.r + 1) === 'v' && caseBehind(st, cc.c)) { a.y = my; if (!(st.waitT > G.time)) { st.waitT = G.time + 1.5; word(st, a.x, a.y - 26, 'The briefcase first!', '#ffd0c8', 20); } return false; }
      if (beyond && !passable(st, cc.c, cc.r + dy, a)) { if ((a.y - my) * dy < 0) { a.y = my; return true; } bump(st, a, cc.c, cc.r + dy); return false; }
      if (Math.hypot(a.x - o.x, ny - o.y) > S.leash && Math.hypot(a.x - o.x, ny - o.y) > Math.hypot(a.x - o.x, a.y - o.y) && !comesAfter(st, a, o, 0, dy)) { a.leashT = (a.leashT || 0) + dt; return false; }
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
    // (at a run nobody stops on the spot: whoever ran one cell past a turning, or asks for it one cell early, is brought to it)
    if (!moved && hot && !!w.x !== !!w.y) for (const s of [-1, 1]) {
      const [ox, oy] = w.y ? [s, 0] : [0, s]; if (passable(st, cc.c + (w.x || 0), cc.r + (w.y || 0), a) || !passable(st, cc.c + ox, cc.r + oy, a) || !passable(st, cc.c + ox + (w.x || 0), cc.r + oy + (w.y || 0), a)) continue;
      if (w.y) a.y = my; else a.x = mx; moved = tryAxis(ox, oy); break;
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
  // who catches the briefcase has to be all the way through: caught in the tight spot, it could be carried back, and nobody would get it out again
  const catches = (q, lt) => cellOf(lt.x, lt.y).c >= q.ac && Math.hypot(lt.x - cx(q.ac), lt.y - cy(q.r)) < 30;
  // nobody comes back up a drop shaft: it stays shut to both as long as the briefcase hasn't been through the tight spot before it
  function caseBehind(st, c) {
    const h = st.caseOn != null ? cellOf(st.ag[st.caseOn].x, st.ag[st.caseOn].y).c : st.caseAt ? cellOf(st.caseAt.x, st.caseAt.y).c : 1e9;
    return st.L.squeezes.some(q => q.ac <= c && h < q.ac);
  }
  function hackerAct(st, a) {
    // push the briefcase through a squeeze
    for (const q of st.L.squeezes) if (st.caseOn === a.id && cellOf(a.x, a.y).c === q.bc && cellOf(a.x, a.y).r === q.r && Math.abs(a.x - cx(q.bc)) < 10) {
      const lt = st.ag[st.lightId];
      if (catches(q, lt)) { st.caseOn = lt.id; Sfx.play('spyventsCaseCatch'); word(st, lt.x, lt.y - 26, 'Got it!', '#8fe3b0', 20); }
      else { st.caseOn = null; st.caseAt = { x: cx(q.chute[0]), y: cy(q.chute[1]) }; Sfx.play('spyventsCaseSlide'); word(st, a.x, a.y - 26, 'Oops!', '#ffd0c8', 22); st.stats.chutes++; }
      return;
    }
    // a panel
    for (const p of st.L.panels) if (!p.done && cellOf(a.x, a.y).c === p.hc && cellOf(a.x, a.y).r === p.hr && Math.hypot(a.x - cx(p.hc), a.y - cy(p.hr)) < 20) {
      if (p.kind === 'close' && !doorAt(st, st.L.doors[p.target].c, st.L.doors[p.target].r).open) continue;
      // (a door is never shut in the partner's face: nothing on their side opens it again)
      if (p.kind === 'close' && !bothPast(st, p)) { if (!(st.waitT > G.time)) { st.waitT = G.time + 1.5; word(st, a.x, a.y - 26, 'Wait for ' + ['Pip', 'Bo'][1 - a.id] + '!', '#ffd0c8', 20); } continue; }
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
        // whoever crawled back before it has the way through it to do again
        const n = st.L.steps.findIndex(q => q.t === 'hack' && st.L.panels[q.p].kind === 'fan' && st.L.panels[q.p].target === f.id);
        if (n >= 0) { const p = st.L.panels[st.L.steps[n].p], D = bfs(st, p.hc, p.hr); for (const a of st.ag) { const c = cellOf(a.x, a.y); if (a.step > n && D[c.c + c.r * st.L.cols] >= 0) a.step = n; } }
        Sfx.play('spyventsFanSpinUp'); } }
      f.ang += (f.stopT > 0 ? 0.6 : 14) * dt;
    }
  }
  function hackStep(st) { if (st.hack) { const p = st.L.panels[st.hack.p], a = st.ag[st.hack.who]; if (Math.hypot(a.x - cx(p.hc), a.y - cy(p.hr)) > 24 || p.kind === 'close' && !bothPast(st, p)) st.hack = null; } }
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
    // (slower with every try, so that even the clumsiest pair gets out; from the fourth on it no longer catches up either)
    const n = st.cpTries || 0; if (f.t > S.fire.wait) f.d += dt * S.fire.v * Math.pow(S.fire.ease, Math.min(10, n)) * (near > 7 ? (n > 3 ? 1 : 1.6) : near > 5 ? (n > 3 ? 1 : 1.2) : near < 2.6 ? 0.76 : 1);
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
    { const [a, b] = P.a, d = b.x - a.x; if (Math.abs(d) < 44 && Math.abs(b.up - a.up) < 46) { const m = (44 - Math.abs(d)) * Math.min(1, dt * 7) / 2 * (d < 0 || !d && b.vx < a.vx ? -1 : 1); a.x -= m; b.x += m; } } // (side by side, never one inside the other)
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
    a.push += S.pl.lift * Math.max(0.5, 1 - 0.12 * (st.cpTries || 0)); a.bumps = (a.bumps || 0) + 1; a.hurt = 0.55; // (thrown up less far after every try)
    a.safe = 0.75; a.vx = dir * 250; st.stats.bumps++; Lens.kick(dir * 5, -13); Lens.punch(0.05); hitStop(0.05);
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
        const need = (2 * Z + clamp(cx(s.wc) - a.x, 0, Z)) / (isLight ? S.crawl : S.crawlH) + 0.35, fresh = f.stopT > need;
        // (ready: at the fan, or in line one cell behind whoever is)
        const otherReady = atCell(other, s.wc, s.wr, Z + 6) || other.x > cx(s.wc) || other.step > a.step;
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
            if (atCell(a, q.bc, q.r, 8) && catches(q, lt)) P.act = 'tap'; else if (!catches(q, lt)) P.wait = true; // (no "Push it" while nobody stands there to catch it)
          } else if (st.caseOn == null && st.caseAt) { P.to = [Math.floor(st.caseAt.x / Z), Math.floor(st.caseAt.y / Z)]; P.why = 'fetch'; }
          // (through, and over to whoever caught the case, however far they crawled on with it)
          else { const lt = st.ag[st.lightId], c = cellOf(lt.x, lt.y); P.to = st.caseOn === lt.id && cellOf(a.x, a.y).c >= q.ac ? [c.c, c.r] : [q.ac, q.r]; P.why = 'go'; }
        }
      }
      out.ag[a.id] = P;
    }
    return out;
  }

  /* ---------- the picture: air-vents-view.js (made when it is first needed, after all of the art scripts are in) ---------- */
  let made = null;
  const view = () => made || (made = K.ventsView({ S, HALF, ROWS, FILMS, DIRS, build, solid, chAt, cellOf, cx, cy, zeroX, steamPhase, inCone, strobeOn }));

  /* ---------- HUD ---------- */
  // the next step of agent a's way to a cell: l r u d, or nothing when it is there
  function wayTo(st, a, c, r) {
    const D = bfs(st, c, r, a), n = cellOf(a.x, a.y), i = n.c + n.r * st.L.cols; if (n.c === c && n.r === r) return Math.abs(a.x - cx(c)) < 12 ? '' : a.x < cx(c) ? 'r' : 'l';
    for (const k of ['l', 'r', 'u', 'd']) { const j = i + DIRS[k][0] + DIRS[k][1] * st.L.cols; if (D[j] >= 0 && D[j] < D[i]) return k; } return '';
  }
  function hud(st) {
    Lens.time(st.waiting);
    HUD.count(0, () => K.intel('reel', 0, 0, 0.62, 0), st.reels, S.reels);
    if (st.state === 'go' && !(st.fire && st.fire.on)) A().noise(st.noise / 100, 'ear', st.made > 0 || st.looking && st.looking.length > 0);
    if (st.waiting) HUD.say(K.BREAK, 0.4);
    if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W); K.drawControl(st);
    const mid = st.pl && st.state !== 'splash' ? [W / 2, S.pl.eye] : [(st.ag[0].x + st.ag[1].x) / 2 - st.camX, (st.ag[0].y + st.ag[1].y) / 2 - st.camY], k = Math.max(st.shut, st.open);
    if (st.hack && st.state === 'go') drawScreen(st, G.clock);
    if (k > 0 && !(st.state === 'splash')) Lens.iris(k, Lens.sx(mid[0]), Lens.sy(mid[1]));
    if (st.state === 'plunge' && st.open <= 0.2 && !st.pl.caught) for (const id of [0, 1]) {
      // (both ways at first; whoever keeps bumping into things, or was netted before, is told which way is free)
      const a = st.pl.a[id], d = plungeAim(st, id) - a.x, at = { at: [Lens.sx(W / 2 + a.x), Lens.sy(S.pl.eye + a.up - 24)] };
      if (st.pl.t < 2.6 && !st.cpTries) HUD.prompt(id, ['left', 'right'], 'Steer!', at); else if ((st.cpTries || a.bumps > 1) && Math.abs(d) > 26) HUD.prompt(id, d > 0 ? 'right' : 'left', 'This way!', at);
    }
    if (st.state !== 'go') return;
    const pl = plan(st);
    for (const a of st.ag) {
      const Pa = pl.ag[a.id], c = cellOf(a.x, a.y), say = (w, s) => A().prompt(st, a.id, a.x, a.y - 14, w, s), ahead2 = chAt(st, c.c + a.td[0], c.r);
      if (st.fire && st.fire.on) { if (st.fire.t < 1.4) say(['right'], 'Run!'); continue; }
      if (a.id === st.lightId) {
        if (!a.cover && grateRisk(st, a, 0)) { say('act', 'Cover it!'); continue; }
        // (Bo is at the tight spot with the briefcase, and nobody stands behind it to take it)
        if (Pa.why === 'catch' && st.caseOn === st.hackId) {
          const hk = st.ag[st.hackId], q = st.L.squeezes.find(z => z.ac === Pa.to[0] && z.r === Pa.to[1]);
          if (q && !catches(q, a) && Math.hypot(hk.x - cx(q.bc), hk.y - cy(q.r)) < 90) { const d = wayTo(st, a, q.ac, q.r); if (d) { say({ l: 'left', r: 'right', u: 'jump', d: 'down' }[d], 'Catch it!'); continue; } }
        }
        if (Pa.why === 'shine' && st.hack && !readable(st, st.L.panels[st.hack.p])) { const d = DIRS[st.L.panels[st.hack.p].ld]; say(d[0] > 0 ? 'right' : d[0] < 0 ? 'left' : d[1] > 0 ? 'down' : 'jump', 'Light!'); continue; }
      } else if (!st.hack) {
        if ((Pa.why === 'hack' || Pa.why === 'close') && atCell(a, Pa.to[0], Pa.to[1], 20)) { say('act', Pa.why === 'close' ? 'Shut it' : 'Hack'); continue; }
        if (Pa.why === 'push' && !Pa.wait && atCell(a, Pa.to[0], Pa.to[1], 14)) { say('act', 'Push it'); continue; }
      }
      if (chAt(st, c.c, c.r) === 'v') say('down', 'Brake'); else if ((chAt(st, c.c, c.r) === 'm' || ahead2 === 'm') && (st.stats.booms > 0 || st.k < 2)) say(a.td[0] < 0 ? 'left' : 'right', 'Tap!');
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
  // puts the two into floor k at its checkpoint n, -1 = its start (the card on the world page, tests)
  function at(st, k, n) { room(st, null, k); st.grates = grates(st); st.cp = st.L.cps[n] || null; st.cpN = st.cp ? n + 1 : 0; if (st.cp) place(st, true); st.radio = st.radioDue = null; Lens.cut(1.5, st.ag[0].x - st.camX, st.ag[0].y - st.camY); }

  MODES.spyvents = {
    at, S, Z, plan, medal, build, bfs, passable, chAt, cellOf, inCone, grateRisk, zeroX, steamPhase, steamAt, readable, strobeSince, cx, cy, DIRS, plungeAim, fireDist, ROWS, solid,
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
    backdrop() { const st = G.mst; return st.L ? view().backdrop(st) : false; },
    draw() { const st = G.mst; if (!st.L) return; view().draw(st); K.hide(st); },
    pictures() { view().pictures(); },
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
    name: 'Air Vent Crawl', world: 37, drawn: true, loadScene: 'spynight', kind: 'team', mode: 'spyvents', outfit: 'spyvents', ownStep: true, ownHUD: true, noFalls: true, roomWord: 'Stretch', flowRooms: true, noTiles: true, recordName: 'Air Vent Crawl 2',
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
