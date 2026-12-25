/* Pip & Bo - Computer partner brain for 25-1 Defend the Heart (mode 'zombiefort'). */
'use strict';

(() => {
  /* How the computer plays Defend the Heart (MODES.zombiefort)
     Pip looks after the LEFT half of the fort and Bo the RIGHT half. Everything below is written for the left half;
     Bo uses the same plan in a mirror (column x becomes 47 - x, left becomes right). It reads what a person sees: the
     blocks and how cracked they are, the trees, the zombies, the coins and materials in the HUD. It uses the level's own
     helpers (MODES.zombiefort.target, cellAt, treeUp, upCost...) to know what a hold of the button does where it stands,
     and cpu-nav's map (navGraph) to walk and jump around the blocks.

     HOW IT PICKS A SPOT: for a block it wants (built, dug, fixed or upgraded) it looks at every spot it can walk to,
     facing either way, with and without ▼, and works out what a hold would do there (the same rules as the game:
     the column in front of your feet, the column below-front with ▼, a tree trunk chops first, a pad buys). It goes to
     the nearest spot that does the right thing, then holds; it lets go as soon as the hold would do anything else.
     It never takes a spot it couldn't walk back into the fort from.

     THE FORT (left half; the heart is at columns 23-24, the Guns pad at 21):
       - an outer wall column at x 16 and an inner one at x 17, rows 9-13 (5 tall: even leapers, who jump 4, can't hop
         it). Both go into the ground (the inner one 2 blocks, to row 15), so going under costs a zombie about as much
         as going through. To put the inner block at row 15 it digs a pit at x 18 first, stands in it, then fills it.
       - x 18 stays open: the "fix spot". Standing there facing the wall, a hold fixes (or upgrades) the inner column's
         three low blocks, which is where zombies dig in. Tree 18 grows there (it chops it first: a hold on a trunk
         chops instead of building).
       - the turrets hang on brackets on the OUTSIDE of the wall, x 15, rows 11, 10 and 9: they look down on whoever digs
         at its foot, and nobody can jump up under them. They go in from the top of the wall, facing out with ▼.
       - holes zombies dig in the fort floor (x 18-22, rows 14-16) get filled. Later on the inner tower grows by one.
       The top rows go in from the 3-tall inner column (a 3-tile jump from the fix spot): it holds ▼ + the button and jumps,
       which puts a block in the cell it stood in, and from the top it holds ▼ facing out to fill the outer column.
     THE WAY IN AND OUT is over the wall: heroes climb their own blocks (jump, and keep jump held). mapInfo() adds those
     climbs to cpu-nav's map and goTo() steers them, so nobody is ever locked out, or in.

     BUILD TIME (the first 5:00, and the 30 s breaks): it does the first of these jobs that it can reach:
       1. put up a turret it is carrying
       2. heal the heart at the heart pad when it is low and the team has the coins; fetch a crate from the supply plane
       3. chop the tree at the fix spot when it has grown back, then fix cracked blocks
       4. first build time only: chop its three trees, then mine two dirt-and-stone pits outside the wall (x 13-14, five
          deep in one corner) and two holes (x 10-11). The game always builds with the best material the team has, so the
          stone mined first goes into the inner column. The pits also slow zombies down.
       5. build the wall: inner column, outer column, floor holes, then the top rows. The top waits while a person is still
          outside on that side
       6. first build time only: a stepped shaft from the pit past gold and iron to the old farmer's chest. It never digs
          away the floor its own way home needs (leavesWay), and makes room overhead where a step needs it (kind 'up')
       7. buy a turret (15 coins) once its wall stands, while its three turret spots aren't all full
       8. upgrade the inner column's low blocks (dirt -> wood -> stone -> metal), keeping 15 coins for a turret
       9. buy the next gun at the Guns pad when there are coins to spare
      10. more wood and stone for repairs, while there is time to get back
       With a person it leaves half of all the coins to them (S.paid), and when its own list is done and the person's half
       has no wall, it builds the same wall there too, and helps to fix theirs. After that it uses what is left of the
       evening (spareTime): better blocks further out, wood, seams of ore and stone. Then it stands next to the heart holding ▼
       (ready), so two computers start the next wave early; with a person, it also goes there as soon as the person
       stands by the heart holding ▼.

     WAVES:
       - the heart below 40 HP and coins for it: heal it first (Pip when both are computers; Bo when it gets very low).
       - a zombie inside the fort, or on top of its wall: it picks a spot where its shot (straight, or 45° down with ▼) reaches the zombie with
         no block in the way and not too close, walks there and taps to shoot. Its own half first, then the other half.
       - otherwise, when its half has a turret: fix the wall while the turrets shoot the zombies digging at it (it
         stands at the fix spot and holds as soon as a zombie cracks a block), and put back dug-out inner blocks.
         Without a turret (the first waves) it lets them dig through and shoots them as they come in (a zombie at a
         wall that keeps getting fixed would never go, and the wave would never end).
       - the heart below 60 HP: heal it.
       - ready to fire for half a second and still no shot (a hair off the line, a step out of reach): another spot (S.miss).
       - otherwise it keeps watch on top of its wall and shoots at what comes over the fields (or inside the wall, x 20,
         while the top isn't built); when nothing comes on its own side, it goes and helps on the other.
       - a zombie right next to it (they hurt and knock you back): it backs off, unless it is healthy and facing it.
     A SHELTER: a person may close the heart in, roof and all (room() in the level). Shut out, the computer has its home
     outside (S.open), goes on building and fighting there and is ready where it stands; shut in with the person or in a
     wave it stays and guards (S.stay); shut in alone before a wave it breaks out.
     STUCK: the two walk through each other. watch() sees when it gets no further or turns to and fro; giveUp() then leaves
     that job and that spot alone for a while.
     THE WAY HOME: anywhere it can't walk to the heart from (down a hole, on a far tower, shut in a room), wayHome() looks
     for the quickest way over the whole farm: walking and climbing where the map says so, and besides that a step dug to
     the side or down, a shaft up through the earth, a pillar of blocks underfoot and, shut in, a block of the fort taken
     back. It does the first piece of work on that way and looks again. The zombies' lane is a way round, never a place to
     work. tools/w25/everywhere.js puts it on every spot of 46 messy farms. With a turret in its hands it can dig but not
     build: no short way home, and the turret goes up where it stands (setDown). Too few blocks for the pillar it needs:
     first it fetches enough of them outside (gather). The map also knows the jump across a gap to the face of a wall.
     On its way to a lookout it turns round when the way back from there is shut meanwhile.
     OUT OF ITS LINE OF FIRE: a zombie in the fort that no standing place reaches (a crow on top of the heart) it shoots in
     a jump (hopStep, tools/w25/crow.js); the last one or two of a wave that nobody gets at, it goes and looks for
     (tools/w25/last.js).
     THE PERSON'S SIDE: when no wall stands there any more (walled) and ours does, theirs comes before our turrets, stone and
     guns, from the edge or the floor of the hole if the ground is gone as well (tools/w25/mend.js).
     OUT OF REACH: a wall that leans over inward can't be climbed; stepTo() builds a pillar beside it, to the watch or a crate.
     It talks in short bubbles in 1-player mode only, each line now and then at most ("I'll build the wall on this
     side!", "I'll help build your wall too!", "Ready! Stand by the heart and hold down", "One got in!", "Turret up!").
     Team brains always play at full skill. It never changes level state: it only presses buttons. */
  const M = () => MODES.zombiefort;
  const TT = 30;
  // the left half's plan, in left-half columns (Bo mirrors them)
  const PLAN = {
    inner: [[17, 15], [17, 14], [17, 13], [17, 12], [17, 11]],
    outer: [[16, 13], [16, 12], [16, 11], [16, 14]],
    top: [[17, 10], [17, 9], [16, 10], [16, 9]],
    mine: [[13, 14], [13, 15], [13, 16], [14, 14], [14, 15], [14, 16], [14, 17], [14, 18], [13, 18], [11, 14], [11, 15], [11, 16], [11, 17],
      [10, 14], [10, 15], [10, 16]],
    // dug out for a moment so the inner column can go one block deeper (row 15), then filled again
    pit: [18, 14],
    // holes in the fort floor get filled (columns 18-22, rows 14-16)
    floor: [18, 22],
    trees: [12, 15, 18],
    turrets: [[15, 11], [15, 10], [15, 9]], spare: [[17, 8], [19, 13], [20, 13]], grow: [[17, 8]],
    // the tunnel to the chest (first evening); more stone for the breaks
    deep: [[12, 18], [11, 18], [10, 18], [10, 19], [10, 20], [10, 21]], chest: 8, attic: [10, 17], // (steps of 3 at most; the attic is dug out overhead, for room to jump back up)
    more: [[11, 21], [12, 21], [13, 21], [14, 21], [4, 21], [3, 21], [2, 21]],
    upgrade: [[17, 13], [17, 12], [17, 14], [17, 11]],
    mySlots: 3, // turret spots this player fills (the rest are spares, for a turret bought when a spot can't be reached)
    fixSpot: [18, 13], guard: [20, 13], watch: [16, 8], ready: 22, heal: 23,
    innerX: 17, // the inner wall column: a zombie past it is inside the fort
  };
  const isNat = c => !!c && c.by < 0 && (c.k === 'dirt' || c.k === 'stone');
  const isPl = c => !!c && c.by >= 0;
  const cellAt = (x, y) => M().cellAt(x, y), wallAt = (x, y) => M().wallAt(x, y); // (what is in a cell; what stands in a hero's way there: turrets don't)
  const zRect = z => M().zRect(z);
  const feetRow = p => Math.floor((p.y + p.h - 1) / TT);
  // a short bubble (1-player mode only), each line at most once every `every` seconds
  const say = (S, p, text, secs, every = 20) => {
    if (!S.human || (S.said[text] || -1e9) > G.time - every) return;
    if (!cpuOn(p.id) || !cpuSolo()) return;
    S.said[text] = G.time; cpuSay(p, text, secs);
  };

  /* ---------- mirror ---------- */
  const RX = (S, x) => (S.m > 0 ? x : ZF.cols - 1 - x);
  const RC = (S, c) => [RX(S, c[0]), c[1]];
  const mine = (S, x) => (S.m > 0 ? x < ZF.cols / 2 : x >= ZF.cols / 2); // a column on this player's half

  /* ---------- what a hold would do, for a player standing still in cell (tx, ty) facing f (a copy of zfTarget) ---------- */
  function fixInfo(st, x, y) {
    const c = cellAt(x, y), mod = M();
    if (!isPl(c)) return { op: null };
    if (c.hp < c.max - 0.01) return { op: 'fix', x, y, how: 'repair' };
    const cost = mod.payCost(st, c);
    if (cost && mod.canPay(st, cost)) return { op: 'fix', x, y, how: 'upgrade', to: ZF.kinds[c.k].next, cost };
    return { op: 'fix', x, y, how: 'fail' };
  }
  function predict(st, tx, ty, f, down) {
    const mod = M();
    if (down && ty === ZF.pads.row && (tx === ZF.pads.guns || tx === ZF.pads.turret || (tx >= ZF.heart.c0 && tx <= ZF.heart.c1))) return { op: 'buy' };
    const fx = tx + f;
    if (!down && ty === ZF.ground - 1) {
      if (st.trees.some(q => q.col === tx && mod.treeUp(q))) return { op: 'chop', x: tx, y: ty };
      const fc = cellAt(fx, ty), cracked = isPl(fc) && fc.hp < fc.max - 0.01;
      if (!cracked && st.trees.some(q => q.col === fx && mod.treeUp(q))) return { op: 'chop', x: fx, y: ty };
    }
    if (fx < 0 || fx >= ZF.cols || mod.isLane(fx)) return { op: null };
    if (down) {
      const c = cellAt(fx, ty + 1);
      if (c) return isNat(c) ? { op: 'dig', x: fx, y: ty + 1 } : isPl(c) ? { op: 'take', x: fx, y: ty + 1 } : { op: null };
      let y = ty + 1;
      while (y < ty + 3 && y + 1 < ZF.rows && !cellAt(fx, y + 1)) y++;
      while (y > ty + 1 && !ZFL.held(fx, y)) y--;
      return ZFL.held(fx, y) ? { op: 'place', x: fx, y } : { op: null };
    }
    if (isNat(cellAt(fx, ty))) return { op: 'dig', x: fx, y: ty };
    let gap = false; for (let y = ty; y >= ty - 2; y--) if (!cellAt(fx, y)) { if (ZFL.held(fx, y)) return { op: 'place', x: fx, y }; gap = true; }
    if (gap) return !cellAt(fx, ty + 1) && ZFL.held(fx, ty + 1) ? { op: 'place', x: fx, y: ty + 1 } : { op: null };
    for (let y = ty; y >= ty - 2; y--) { const c = cellAt(fx, y); if (isPl(c) && c.hp < c.max - 0.01) return fixInfo(st, fx, y); }
    for (let y = ty; y >= ty - 2; y--) { const c = cellAt(fx, y); if (isPl(c) && M().upCost(c)) return fixInfo(st, fx, y); }
    return fixInfo(st, fx, ty);
  }
  // could a block go in this cell (ignoring players: we plan to be elsewhere when it goes in)?
  function placeable(st, x, y) {
    if (x < 0 || x >= ZF.cols || y < ZF.ceilRow || y >= ZF.bedRow) return false;
    const mod = M();
    if (mod.isLane(x) || mod.inHeart(x, y) || mod.isPad(x, y) || cellAt(x, y) || !ZFL.held(x, y) || (y === ZF.heart.r0 - 1 && x >= ZF.heart.c0 && x <= ZF.heart.c1)) return false;
    if ((x === ZF.pads.guns || x === ZF.pads.turret) && y >= ZF.pads.row - 3 && y < ZF.pads.row) return false;
    if (y === ZF.ground - 1 && st.trees.some(t => t.col === x && mod.treeUp(t))) return false;
    for (const z of st.zs) {
      if (z.hp <= 0 || z.hid) continue;
      if (z.cx === x && z.cy === y) return false;
      if (z.act && z.act.type === 'move' && z.act.tx === x && z.act.ty === y) return false;
    }
    return true;
  }
  const materialLeft = st => st.res.iron + st.res.stone + st.res.wood + st.res.dirt > 0;
  // an empty cell in the fort's floor (a hole a zombie dug, or our own pit)
  function floorHole(S, x, y) {
    const lx = RX(S, x);
    return lx >= PLAN.floor[0] && lx <= PLAN.floor[1] && y >= ZF.ground && y <= ZF.ground + 2 && !cellAt(x, y);
  }
  const floorHoles = (S, st) => {
    const out = [];
    for (let y = ZF.ground; y <= ZF.ground + 2; y++) for (let lx = PLAN.floor[0]; lx <= PLAN.floor[1]; lx++) {
      const x = RX(S, lx);
      if (floorHole(S, x, y) && placeable(st, x, y)) out.push([lx, y]);
    }
    return out;
  };
  const pitWanted = S => !isPl(cellAt(RX(S, 17), 15));

  /* ---------- the walking map (cpu-nav) ---------- */
  // only the half we look after and the yard (the whole farm makes a big, slow map); all of it for somebody who has strayed,
  // or who finds no way home on the half (wide: until when)
  const HALF = [0, 1].map(k => ({ c0: k ? 13 : 1, c1: k ? 46 : 34, r0: 2, r1: 23, flow: true, brake: 1 })), ALL = { c0: 1, c1: 46, r0: 2, r1: 23, flow: true, brake: 1 }, far = [false, false], wide = [0, 0];
  function navArea(p) {
    const a = HALF[p.id], c = Math.floor((p.x + p.w / 2) / TT), room = far[p.id] ? 6 : 2; far[p.id] = G.time < wide[p.id] || (p.id ? c < a.c0 + room : c > a.c1 - room);
    return far[p.id] ? ALL : a;
  }
  function mapInfo(S, p) {
    const g = navGraph(p, navArea(p));
    if (!g.climbs) {
      // up a wall: from a cell beside it, to the top of it (a low one only where cpu-nav finds no jump, under a low roof)
      g.climbs = true;
      for (const a of g.cells) for (const d of [-1, 1]) {
        const x = a.tx + d; let r = a.ty, hang = false; const reach = a.ty - 2;
        while (r >= reach && !wallAt(x, r)) r--;
        if (r < reach) continue;
        while (r > 1 && wallAt(x, r)) r--;
        if (wallAt(x, r) || a.ty - r < 1) continue;
        for (let y = r; y <= a.ty; y++) if (wallAt(a.tx, y)) hang = true;
        const b = !hang && g.at.get(r * ZF.cols + x); if (b && (a.ty - r > 2 || !a.edges.some(e => e.to === b.i))) a.edges.push({ to: b.i, kind: 'climb', t: 0.7 + (a.ty - r) * TT / ZF.climbV });
      }
      // a jump across a gap of one or two cells to the face of a wall, and up it (dear: only where nothing else leads up)
      for (const a of g.cells) for (const d of [-1, 1]) for (const n of [1, 2]) {
        const x = a.tx + d * (n + 1); let foot = a.ty - 1; if (!wallAt(x, foot)) foot--; if (x < 1 || x > ZF.cols - 2 || !wallAt(x, foot)) continue;
        let r = foot; while (r > 1 && wallAt(x, r)) r--;
        let free = !wallAt(x, r); for (let k = 0; free && k <= n; k++) for (let y = k === n ? r : a.ty - 3; y <= a.ty - (k === n ? 1 : 0); y++) if (wallAt(a.tx + d * k, y)) free = false;
        const b = free && g.at.get(r * ZF.cols + x); if (b && !a.edges.some(e => e.to === b.i)) a.edges.push({ to: b.i, kind: 'climb', far: true, t: 3 + (a.ty - r) * TT / ZF.climbV });
      }
      // a jump up the wall beside it past a hole in that wall (a plain jump slips into the hole and starts again, for ever):
      // straight up first, and in at the foot of the block above the hole
      for (const a of g.cells) for (const e of a.edges) {
        const b = g.cells[e.to], x = b.tx; if (e.kind === 'climb' || e.kind === 'run' || Math.abs(x - a.tx) !== 1 || b.ty >= a.ty) continue;
        let foot = b.ty + 1, hole = false, hang = false; while (foot < a.ty && wallAt(x, foot + 1)) foot++; for (let y = foot + 1; y <= a.ty; y++) hole = hole || !wallAt(x, y); for (let y = b.ty; y <= a.ty; y++) hang = hang || !!wallAt(a.tx, y);
        if (hole && !hang && a.ty - foot <= 3) { e.kind = 'climb'; e.foot = foot; e.t = 0.9; }
      }
    }
    const here = p.grounded ? navFrom(g, p) : null; if (here) S.cell = [here.tx, here.ty];
    if (S.g !== g) {
      S.g = g; S.rev = g.cells.map(() => []); for (const a of g.cells) for (const e of a.edges) S.rev[e.to].push(a.i);
      S.heart = homeAt(S, g, RX(S, PLAN.heal), PLAN.guard[1]) || { back: new Uint8Array(g.cells.length), home: null }; // (before the heart: nobody can build there)
      findOpen(S, g);
    } else if (S.open && here && !S.open.back[here.i] && G.time > S.openT) findOpen(S, g);
    const at = S.open && !S.stay ? S.open : S.heart; S.back = at.back; S.home = at.home;
    return g;
  }
  // the cells from which the player can walk to (x, y), so that this can be home; and all those that can be reached from a cell
  function homeAt(S, g, x, y) {
    const home = g.at.get(y * ZF.cols + x), back = new Uint8Array(g.cells.length); if (!home) return null;
    const q = [home.i]; back[home.i] = 1; while (q.length) for (const v of S.rev[q.pop()]) if (!back[v]) { back[v] = 1; q.push(v); }
    return { back, home };
  }
  function reach(g, from) { const on = new Uint8Array(g.cells.length), q = [from.i]; on[from.i] = 1; while (q.length) for (const e of g.cells[q.pop()].edges) if (!on[e.to]) { on[e.to] = 1; q.push(e.to); } return on; }
  // Somebody may have closed the heart in, roof and all: then home is a place outside, for everybody who isn't in there. The
  // one with the most ground around it (how many places one can go to from there and come back from: a pit that everybody can
  // fall into has few), but rather one that can be reached from here, if it isn't just a hole. A closed room, such as an
  // attic under a second roof, is no home at all
  function findOpen(S, g) {
    S.open = null; S.openT = G.time + 1; if (!M().heartRoom()) return;
    const from = S.cell && g.at.get(S.cell[1] * ZF.cols + S.cell[0]), near = from && reach(g, from); let most = 0;
    for (const [x, y] of [RC(S, PLAN.guard), RC(S, PLAN.watch), ...g.cells.filter((q, i) => i % 7 === 0 || q === from).map(q => [q.tx, q.ty])]) {
      const h = !M().closed(x, y) && homeAt(S, g, x, y); if (!h) continue;
      let n = 0, up = 0; reach(g, h.home).forEach((on, i) => { if (on && h.back[i]) { n++; if (g.cells[i].ty < ZF.ground) up++; } });
      if (near && near[h.home.i] && up >= 10) n += 1000; if (n > most) { most = n; S.open = h; }
    }
  }
  // seconds from the player's cell to every map cell (Infinity where there is no way)
  function distFrom(g, from) {
    const n = g.cells.length, dist = new Float64Array(n).fill(Infinity), done = new Uint8Array(n);
    if (!from) return dist;
    dist[from.i] = 0;
    for (;;) {
      let u = -1, best = Infinity;
      for (let i = 0; i < n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0) break;
      done[u] = 1;
      for (const e of g.cells[u].edges) { const nd = dist[u] + e.t; if (nd < dist[e.to]) dist[e.to] = nd; }
    }
    return dist;
  }
  // the reachable standing cells we may use: reachable now, and with a way back home
  function stands(S, p, g, from, opts = {}) {
    const dist = distFrom(g, from), out = [];
    for (const c of g.cells) {
      const d = dist[c.i];
      if (d === Infinity || (!S.back[c.i] && !opts.anywhere) || M().isLane(c.tx)) continue; // (the zombies' lane is a way round, no place to work)
      if (S.bad && G.time < S.bad.until && c.tx === S.bad.tx && c.ty === S.bad.ty) continue;
      out.push({ c, d });
    }
    return out;
  }

  /* ---------- choosing a job ---------- */
  // the best pose (stand cell, face, ▼) from which a hold works on cell [x, y] with one of the ops in `ops`
  function poseFor(S, st, list, x, y, ok, air) {
    let best = null;
    for (const { c, d } of list) {
      if (Math.abs(c.tx - x) > 1 && !(air && c.tx === x)) continue;
      if (Math.abs(c.ty - y) > 3) continue;
      for (const f of [-1, 1]) for (const down of [false, true]) {
        const pr = predict(st, c.tx, c.ty, f, down);
        if (pr.x !== x || pr.y !== y || !ok(pr)) continue;
        if (pr.op === 'dig' && !leavesWay(S, c, x, y)) continue;
        const cost = d + (down ? 0.05 : 0);
        if (!best || cost < best.cost) best = { kind: 'work', tx: c.tx, ty: c.ty, f, down, cell: [x, y], op: pr.op, cost };
      }
      // a jump with ▼ and the button held: a block in the very cell it stood in (a pillar)
      if (air && c.tx === x && c.ty === y) {
        let clear = true;
        for (let yy = c.ty - 1; yy >= c.ty - 3; yy--) if (yy >= 0 && wallAt(x, yy)) { clear = false; break; }
        if (clear && placeable(st, x, y)) {
          const cost = d + 0.6;
          if (!best || cost < best.cost) best = { kind: 'air', tx: c.tx, ty: c.ty, cell: [x, y], op: 'place', cost };
        }
      }
    }
    return best;
  }
  // with the block at [x, y] dug out, whoever stands on it now drops: is there still a way home from cell c that doesn't need it?
  function leavesWay(S, c, x, y) {
    const g = S.g, n = g && g.at.get((y - 1) * ZF.cols + x); if (!n || !S.back || !S.back[c.i]) return true;
    if (n.i === c.i) return false;
    const home = S.home; if (!home) return true;
    const seen = new Uint8Array(g.cells.length), q = [c.i]; seen[c.i] = seen[n.i] = 1;
    while (q.length) { const u = q.pop(); if (u === home.i) return true; for (const e of g.cells[u].edges) if (!seen[e.to]) { seen[e.to] = 1; q.push(e.to); } }
    return false;
  }
  const blocked = (S, key) => (S.block[key] || 0) > G.time;
  function wallDone(S) {
    for (const c of [...PLAN.inner, ...PLAN.top]) if (!isPl(cellAt(...RC(S, c)))) return false;
    return true;
  }
  function turretsOnMySide(S, st) {
    let n = 0;
    st.cell.forEach((c, i) => { if (c && c.k === 'turret' && mine(S, i % ZF.cols)) n++; });
    return n;
  }
  const turretCount = st => st.cell.reduce((n, c) => n + (c && c.k === 'turret' ? 1 : 0), 0);

  // every cell round the wall where a turret does some good, the best first (own frame)
  const ANY = []; for (let y = 7; y <= 13; y++) for (const x of [15, 14, 18, 19, 13, 12, 16, 11, 20]) ANY.push([x, y]);
  // a crate from the supply plane has landed: fetch it while there is time to come back with it, out of a pit too (from there
  // it finds or digs its way home). A person beside it may have it, for a while; one on their side is theirs first as well.
  function crateJob(S, st, p, o, info, g, from) {
    if (st.phase === 'wave' || st.buildT < 7 || !st.crates.length) return null;
    const dist = distFrom(g, from), on = S.job && S.job.key; let best = null, high = [];
    for (const c of st.crates) {
      const cx = Math.floor(c.x / TT), key = 'crate' + cx; if (c.air || blocked(S, key)) continue;
      if (info.partnerCpu ? !mine(S, cx) : on !== key && ((o.alive && c.t < 30 && Math.abs(cpuCx(o) - c.x) < 150) || (c.t < (st.wave === 1 ? 18 : 8) && !mine(S, cx)))) continue;
      let hit = null; const by = g.cells.filter(q => Math.abs(q.tx - cx) <= 1 && Math.abs((q.ty + 1) * TT - c.y) < 31); for (const q of by) if (dist[q.i] < (hit ? hit.d : Infinity)) hit = { q, d: dist[q.i] };
      if (!hit && by.length && c.y < ZF.ground * TT + 1) high = by; // (out of reach, on top of a wall or behind it)
      if (!hit) { if (!far[p.id] && !(S.look > G.time) && st.buildT > 14) { S.look = G.time + 11; wide[p.id] = G.time + 3; } continue; } // (off its map: a look at the whole farm, now and then)
      if (st.buildT > hit.d + (S.back[hit.q.i] ? 6 : 18) && (!best || hit.d < best.d)) best = { d: hit.d, q: hit.q, c, key };
    }
    if (!best) return high.length ? stepTo(S, st, p, g, from, high, 8) : null;
    if (far[p.id]) wide[p.id] = G.time + 3;
    say(S, p, "I'll get the crate!", 1.8); return { kind: 'fetch', tx: best.q.tx, ty: best.q.ty, f: 0, key: best.key, x: clamp(best.c.x, best.q.tx * TT + 9, best.q.tx * TT + 21) };
  }

  // a turret in our hands: put it in a turret spot, or, with no bracket to be had, on top of the wall or on the ground inside
  // (it still shoots), and if not there either, anywhere outside the inner wall or beside it (in its hands it helps nobody,
  // and there is no building with full hands)
  function turretJob(S, st, list) {
    for (const cells of [PLAN.turrets, PLAN.spare.filter(c => c[1] === 13 || isPl(cellAt(...RC(S, [c[0], c[1] + 1])))), ANY]) for (const c of cells) {
      const [x, y] = RC(S, c), k = 'turret:' + x + ',' + y; if (!placeable(st, x, y) || blocked(S, k)) continue;
      const j = poseFor(S, st, list, x, y, pr => pr.op === 'place'); if (j) { j.key = k; return j; }
    }
    return null;
  }

  function buildJob(S, st, p, o, info, g, from) {
    const list = stands(S, p, g, from), help = !!S.helper;
    const any = (cells, ok, air, key) => {
      for (const c of cells) {
        const [x, y] = RC(S, c), k = key + ':' + x + ',' + y;
        if (blocked(S, k)) continue;
        const j = poseFor(S, st, list, x, y, pr => ok(pr, x, y), air);
        if (j) { j.key = k; return j; }
      }
      return null;
    };
    const carrying = st.carry[p.id];
    // 1. a turret in our hands
    if (carrying && !help) { const j = turretJob(S, st, list); if (j) return j; }
    if (help) {
      // helping a person: only the wall (no trees, pits, coins or turrets on their half)
      if (carrying || !materialLeft(st)) return null;
      const wantPl = (pr, x, y) => (pr.op === 'place' || pr.op === 'dig') && !isPl(cellAt(x, y));
      const missing = cs => cs.filter(c => !isPl(cellAt(...RC(S, c))));
      const low = [...PLAN.inner, ...PLAN.outer].every(c => c[1] > ZF.ground || isPl(cellAt(...RC(S, c))) || blocked(S, 'build:' + RC(S, c).join(',')));
      // (the ground at the foot of the wall is gone as well: from the edge of the hole on, or up from its floor. Not where the person stands)
      const foot = []; if (!walled(S)) for (let y = ZF.ground; y < ZF.ground + 6; y++) for (let lx = 19; lx > 13; lx--) { const x = RX(S, lx); if (placeable(st, x, y) && !(o.alive && Math.abs(cpuCx(o) - x * TT - TT / 2) < TT * 1.5 && feetRow(o) >= ZF.ground - 1)) foot.push([lx, y]); }
      return any(missing(PLAN.inner), wantPl, false, 'build') || any(missing(PLAN.outer), wantPl, false, 'build') || any(foot, pr => pr.op === 'place', false, 'floor') ||
        (low && !(o.alive && outside(S, o) && st.buildT > 15) ? any(missing(PLAN.top), wantPl, true, 'build') : null) || any(PLAN.inner.concat(PLAN.outer, PLAN.top).filter(c => { const q = cellAt(...RC(S, c)); return isPl(q) && q.hp < q.max - 0.01; }), pr => pr.op === 'fix' && pr.how === 'repair', false, 'fix');
    }
    // 2. heal the heart
    if (st.heart <= ZF.heartMax - ZF.repairHp && st.coins >= ZF.repairCost && (p.id === 0 || !info.partnerCpu || st.heart < 50)) {
      const j = padJob(S, list, RX(S, PLAN.heal), 'heal');
      if (j) return j;
    }
    { const j = crateJob(S, st, p, o, info, g, from); if (j) return j; }
    // the tree at the fix spot grew back: chop it (a hold there chops instead of fixing)
    {
      const x = RX(S, PLAN.fixSpot[0]), t = st.trees.find(q => q.col === x);
      if (t && M().treeUp(t) && !blocked(S, 'chop:' + x)) { const j = chopJob(S, list, x); if (j) return j; }
    }
    // 3. fix cracked blocks on our half (low ones first)
    const cracked = [];
    st.cell.forEach((c, i) => { const x = i % ZF.cols, y = (i / ZF.cols) | 0; if (isPl(c) && c.hp < c.max - 0.01 && mine(S, x)) cracked.push([x, y]); });
    cracked.sort((a, b) => b[1] - a[1]);
    for (const [x, y] of cracked) {
      const k = 'fix:' + x + ',' + y;
      if (blocked(S, k)) continue;
      const j = poseFor(S, st, list, x, y, pr => pr.op === 'fix' && pr.how === 'repair');
      if (j) { j.key = k; return j; }
    }
    const first = st.wave === 1, early = first && st.buildT > 70;
    // 4. first build time: chop our trees, then mine
    if (first) {
      for (const tc of PLAN.trees) {
        const x = RX(S, tc), t = st.trees.find(q => q.col === x);
        if (!t || !M().treeUp(t) || blocked(S, 'chop:' + x)) continue;
        if (st.buildT < 60 && x !== RX(S, PLAN.fixSpot[0])) continue;
        const j = chopJob(S, list, x);
        if (j) return j;
      }
      if (early) {
        const j = any(PLAN.mine.filter(c => isNat(cellAt(...RC(S, c)))), pr => pr.op === 'dig', false, 'mine');
        if (j) return j;
        // the pit at the fix spot, so the inner column can reach row 13
        const [px, py] = RC(S, PLAN.pit);
        if (pitWanted(S) && isNat(cellAt(px, py)) && isNat(cellAt(RX(S, 17), 15))) {
          const k = any([PLAN.pit], pr => pr.op === 'dig', false, 'mine');
          if (k) return k;
        }
      }
    }
    // 5. build the wall: inner column, outer column (from outside, while we can still get back in), the top
    if (materialLeft(st)) {
      const wantPl = (pr, x, y) => (pr.op === 'place' || pr.op === 'dig') && !isPl(cellAt(x, y));
      const missing = cs => cs.filter(c => !isPl(cellAt(...RC(S, c))));
      let j = any(missing(PLAN.inner), wantPl, false, 'build');
      if (j) return j;
      j = any(missing(PLAN.outer), wantPl, false, 'build');
      if (j) return j;
      j = any(floorHoles(S, st), pr => pr.op === 'place', false, 'floor');
      if (j) return j;
      // the top only once the low wall is up (it closes the wall), and the outer top from above
      const low = [...PLAN.inner, ...PLAN.outer].every(c => c[1] > ZF.ground || isPl(cellAt(...RC(S, c))) || blocked(S, 'build:' + RC(S, c).join(',')));
      if (low || !first) {
        j = any(missing(PLAN.top), wantPl, true, 'build');
        if (j) return j;
      }
    }
    // 6. the first evening: down the pit and on to the old farmer's chest
    if (first && st.buildT > 60) {
      const cx = RX(S, PLAN.chest), chest = st.chests.find(b => b.x === cx && !b.open);
      if (chest && !blocked(S, 'chest')) {
        const s = list.find(q => Math.abs(q.c.tx - cx) <= 1 && Math.abs(q.c.ty - chest.y) <= 0);
        if (s) { say(S, p, 'I see a chest down here!', 2); return { kind: 'fetch', tx: s.c.tx, ty: s.c.ty, f: 0, key: 'chest', x: clamp(cx * TT + 15, s.c.tx * TT + 9, s.c.tx * TT + 21) }; }
        const [ax, ay] = RC(S, PLAN.attic), u = isNat(cellAt(ax, ay)) && !cellAt(ax, ay + 1) && !blocked(S, 'rise:attic') && list.find(q => q.c.tx === ax && q.c.ty === ay + 1);
        if (u) return { kind: 'up', tx: ax, ty: ay + 1, cell: [ax, ay], op: 'dig', cost: u.d, key: 'rise:attic' };
        const j = any(PLAN.deep.filter(c => isNat(cellAt(...RC(S, c)))), pr => pr.op === 'dig', false, 'deep');
        if (j) { say(S, p, "I'll dig for something good", 2, 900); return j; }
      }
    }
    // 7. buy a turret once the wall is up
    const freeSpots = PLAN.turrets.slice(0, PLAN.mySlots).filter(c => { const [x, y] = RC(S, c); return placeable(st, x, y) && !blocked(S, 'turret:' + x + ',' + y); }).length;
    const carried = (st.carry[0] ? 1 : 0) + (st.carry[1] ? 1 : 0);
    if (freeSpots && wallDone(S) && st.coins >= ZF.turretCost && fair(S, st, ZF.turretCost) && turretCount(st) + carried < ZF.turretMax && !blocked(S, 'buyturret')) {
      const j = padJob(S, list, ZF.pads.turret, 'buyturret');
      if (j) return j;
    }
    // 8. upgrades of the inner column's low blocks (coins: keep enough for a turret while spots are free)
    const reserve = freeSpots && turretCount(st) + carried < ZF.turretMax ? ZF.turretCost : 0;
    { const j = upgradeJob(S, st, list, PLAN.upgrade, reserve, 0); if (j) return j; }
    // 9. a better gun when there are coins to spare
    const lv = st.gun[p.id];
    if (lv < ZF.guns.length - 1 && st.coins >= ZF.gunCost[lv + 1] + reserve && fair(S, st, ZF.gunCost[lv + 1]) && !blocked(S, 'gun')) {
      const j = padJob(S, list, ZF.pads.guns, 'gun');
      if (j) return j;
    }
    // all turret spots are full: the turret pad makes them better
    if (turretCount(st) + carried >= ZF.turretMax && st.cell.some(c => c && c.k === 'turret' && (c.lv || 0) < 2) && st.coins >= 50 && fair(S, st, 25) && !blocked(S, 'buyturret')) { const j = padJob(S, list, ZF.pads.turret, 'buyturret'); if (j) return j; }
    // coins that lie about unused late in a game: the rest of the wall gets harder, block by block, as long as the evening lasts
    if (!first && st.coins > 150) { const j = upgradeJob(S, st, list, PLAN.inner.concat(PLAN.outer, PLAN.top), 110, 3); if (j) return j; }
    // 10. the inner tower one higher, once there is plenty; then more wood and stone, as long as there is time to get home
    if (!first && st.res.wood + st.res.stone > 14 && st.buildT > 8) { const j = any(PLAN.grow.filter(c => !isPl(cellAt(...RC(S, c)))), (pr, x, y) => pr.op === 'place' && !isPl(cellAt(x, y)), true, 'build'); if (j) return j; }
    const away = first ? 60 : 13;
    if (st.buildT > away && (st.res.wood < 45 || st.res.stone < 40)) {
      if (st.res.wood < 45) for (const tc of PLAN.trees) { const x = RX(S, tc), t = st.trees.find(q => q.col === x); if (t && M().treeUp(t) && !blocked(S, 'chop:' + x)) { const j = chopJob(S, list, x); if (j) return j; } }
      if (st.res.stone < 40) { const j = any(PLAN.mine.concat(PLAN.more).filter(c => isNat(cellAt(...RC(S, c)))), pr => pr.op === 'dig', false, 'more'); if (j) return j; }
    }
    return null;
  }
  // the next of these blocks that can be made stronger (reserve: coins to keep, spare: how much of the material to leave)
  function upgradeJob(S, st, list, cells, reserve, spare) {
    for (const c of cells) {
      const [x, y] = RC(S, c), cell = cellAt(x, y), k = 'up:' + x + ',' + y;
      if (!isPl(cell) || blocked(S, k)) continue;
      const cost = M().payCost(st, cell);
      if (!cost || !M().canPay(st, cost)) continue;
      if (cost.coins ? st.coins - cost.coins < reserve || !fair(S, st, cost.coins) : Object.entries(cost).some(([m, n]) => st.res[m] - n < spare)) continue;
      const j = poseFor(S, st, list, x, y, pr => pr.op === 'fix' && pr.how === 'upgrade');
      if (j) { j.key = k; return j; }
    }
    return null;
  }
  /* The rest of the building time beside a person who isn't ready yet: no standing about by the heart. The outside and the
     top of the wall get stronger, the trees are cut as they grow back, and tunnels go out sideways after gold, iron and stone.
     A tunnel only ever takes a cell with earth over it and under it, so no step of the way home is dug away. */
  function spareTime(S, st, p, o, info, g, from) {
    const list = stands(S, p, g, from), soon = st.wave === 1 ? 35 : 12; if (st.buildT < soon || st.carry[p.id]) return null;
    const time = q => q.d < st.buildT - soon + 6, near = list.filter(time);
    let j = upgradeJob(S, st, near, PLAN.outer.concat(PLAN.top, PLAN.upgrade), 40, 3); if (j) return j;
    if (S.open) { // (the person's own shelter round the heart: stronger walls, from the bottom up)
      const own = []; for (let y = ZF.ground - 1; y > ZF.ceilRow; y--) for (let x = 0; x < ZF.cols; x++) { const c = cellAt(x, y); if (isPl(c) && c.k !== 'turret' && mine(S, x)) own.push([RX(S, x), y]); }
      j = upgradeJob(S, st, near, own, 40, 0); if (j) { say(S, p, "I'll make your shelter stronger!", 2.2, 60); return j; }
    }
    if (st.res.wood < 60) for (const tc of PLAN.trees) { const x = RX(S, tc), t = st.trees.find(q => q.col === x); if (t && M().treeUp(t) && !blocked(S, 'chop:' + x)) { j = chopJob(S, near, x); if (j) return j; } }
    let best = null;
    for (const { c, d } of near) {
      if (c.ty < ZF.ground || RX(S, c.tx) > 14) continue;
      for (const f of [-1, 1]) {
        const x = c.tx + f, y = c.ty, lx = RX(S, x), q = cellAt(x, y), k = 'seam:' + x + ',' + y; if (lx < 2 || lx > 14 || !isNat(q) || !cellAt(x, y - 1) || !cellAt(x, y + 1) || blocked(S, k)) continue;
        let v = q.ore ? 6 : q.k === 'stone' && st.res.stone < 70 ? 1.6 : 0; for (let n = 1; n < 7; n++) { const r = cellAt(x + f * n, y), l = RX(S, x + f * n); if (!r || l > 14 || l < 2) break; if (r.ore) { v += 4 / (n + 1); break; } if (!v && r.k === 'stone' && st.res.stone < 70) v = 1.2 / (n + 1); }
        if (v && (!best || v / (1 + d * 0.5) > best.v)) best = { v: v / (1 + d * 0.5), kind: 'work', tx: c.tx, ty: c.ty, f, down: false, cell: [x, y], op: 'dig', cost: d, key: k };
      }
    }
    if (best) say(S, p, best.v > 2 ? 'Something glitters down here!' : 'I’ll dig for more stone', 2, 60);
    return best;
  }
  // with a person: at most half of all the coins there have been are the computer's to spend
  const fair = (S, st, n) => !S.human || (S.paid || 0) + n <= (ZF.start.coins + st.stats.coins) * 0.5 || st.coins >= n + 90;
  // on the outer side of this half's wall
  const outside = (S, q) => RX(S, Math.floor(cpuCx(q) / TT)) < PLAN.innerX;
  function padJob(S, list, x, what) {
    const s = list.find(q => q.c.tx === x && q.c.ty === ZF.pads.row);
    return s ? { kind: 'buy', tx: x, ty: ZF.pads.row, f: 0, key: what, what } : null;
  }
  function chopJob(S, list, x) {
    const s = list.find(q => q.c.tx === x && q.c.ty === ZF.ground - 1);
    return s ? { kind: 'chop', tx: x, ty: s.c.ty, f: S.m, key: 'chop:' + x } : null;
  }

  /* ---------- shooting ---------- */
  const gunOf = (st, p) => ZF.guns[st.gun[p.id]];
  // would a shot from a player standing with feet at (cx, feet), facing f, straight or low, turn to zombie z and reach it?
  function shotHits(st, cx, feet, f, low, z, range) {
    if (z.hid) return false;
    const x0 = cx + f * 8, y0 = feet - 15, r = zRect(z), zy = ZFZ.mid(z), dx = (z.px - x0) * f, dy = zy - y0;
    if (dx < -6 || Math.hypot(dx, dy) > range || r.x > ZF.W || r.x + r.w < 0) return false;
    return Math.abs(Math.atan2(dy, Math.max(1, dx)) - (low ? Math.PI / 4 : 0)) < (low ? ZF.aimLow : ZF.aim) && ZFK.lineClear(x0, y0, z.px, zy);
  }
  const inFort = z => z.cx > PLAN.innerX && z.cx < ZF.cols - 1 - PLAN.innerX && z.cy <= ZF.ground;
  function shootJob(S, st, p, g, from, z) {
    const list = stands(S, p, g, from), gun = gunOf(st, p), range = M().rangeOf(gun), was = S.job && S.job.kind === 'shoot' ? S.job : null; // (where it was heading anyway counts a little more)
    let best = null;
    for (const { c, d } of list) {
      if (Math.abs(c.tx * TT + TT / 2 - z.px) > range) continue;
      const cx = c.tx * TT + TT / 2, feet = (c.ty + 1) * TT;
      for (const f of [-1, 1]) for (const low of [false, true]) {
        if (!shotHits(st, cx, feet, f, low, z, range) || (S.miss[c.tx + ',' + c.ty + ',' + f + low] || 0) > G.time) continue;
        const near = Math.abs(cx - z.px) < 55 && Math.abs(feet - z.py) < 45;
        const cost = d + (near ? 4 : 0) + (low ? 0.1 : 0) + (shotHits(st, cx - 5, feet, f, low, z, range) && shotHits(st, cx + 5, feet, f, low, z, range) ? 0 : 0.8) + Math.abs(cx - z.px) / 2000 - (was && was.tx === c.tx && was.ty === c.ty && was.f === f ? 0.6 : 0); // (rather where a step more or less makes no difference)
        if (!best || cost < best.cost) best = { kind: 'shoot', tx: c.tx, ty: c.ty, f, down: low, cost, z: z.id, key: 'shoot' };
      }
    }
    // (nowhere to hit one from that is in the fort, a crow on top of the heart, say: by jumping up and shooting in the air)
    if (!best && inFort(z)) for (const { c, d } of list) for (const f of [-1, 1]) {
      const cx = c.tx * TT + TT / 2, feet = (c.ty + 1) * TT; if (Math.abs(cx - z.px) > range || (S.miss[c.tx + ',' + c.ty + ',' + f + 'hop'] || 0) > G.time) continue;
      for (let h = 1; h < 4 && !wallAt(c.tx, c.ty - h); h++) if (shotHits(st, cx, feet - h * TT + 6, f, false, z, range) && shotHits(st, cx, feet - h * TT + 16, f, false, z, range)) { const cost = d + h * 0.1; if (!best || cost < best.cost) best = { kind: 'shoot', tx: c.tx, ty: c.ty, f, down: false, hop: true, cost, z: z.id, key: 'shoot' }; break; }
    }
    return best;
  }
  // up with a jump, and a shot as soon as the zombie is in line
  function hopStep(S, st, p, out) {
    const h = S.hop, z = st.zs.find(q => q.id === h.z && q.hp > 0); h.t += DT;
    if (p.grounded && h.t > 0.15) { if (!h.shot) S.miss[h.key] = G.time + 4; S.hop = null; S.planT = 0; return out; }
    out.jump = !h.shot; if (z && !h.shot && !p.grounded && st.cd[p.id] <= 0 && shotHits(st, cpuCx(p), cpuFeet(p), p.face, false, z, M().rangeOf(gunOf(st, p)))) { out.act = 'tap'; h.shot = true; }
    return out;
  }
  // a shot from right here would hit some zombie
  function shotFromHere(st, p) {
    if (!p.grounded) return null;
    const gun = gunOf(st, p), range = M().rangeOf(gun), cx = cpuCx(p), feet = cpuFeet(p);
    for (const low of [false, true]) for (const z of st.zs) if (z.hp > 0 && shotHits(st, cx, feet, p.face, low, z, range)) return { low };
    return null;
  }

  /* ---------- the brain ---------- */
  cpuBrain('zombiefort', {
    // (for bot tests: the planner's pieces)
    dbg: { buildJob: (...a) => buildJob(...a), waveJob: (...a) => waveJob(...a), predict: (...a) => predict(...a), mapInfo: (...a) => mapInfo(...a), stands: (...a) => stands(...a), wayHome: (...a) => wayHome(...a) },
    reset(S, p) { S.m = p.id === 0 ? 1 : -1; wide[p.id] = 0; S.job = null; S.planT = 0; S.block = {}; S.again = {}; S.miss = {}; S.missT = 0; S.air = S.shy = null; S.rel = 0; S.look = 0; S.jobT = 0; S.airTries = {}; S.said = {}; S.climb = S.hop = null; S.paid = 0; S.owe = 0; S.stX = S.stY = S.stT = S.dir = S.rest = S.rests = 0; S.restAt = S.shotAt = S.hitAt = -99; S.fails = S.escape = 0; S.turns = []; S.bad = null;
      // the partner's half, for helping a person build it (the same plan in the other mirror)
      S.help = { m: -S.m, block: S.block, airTries: S.airTries, helper: true };
    },
    // up on a tower, near the bars and cards at the top of the screen, a bubble hangs under the hero; the card of a new wave
    // has its place to itself
    bubblePos(p) {
      const st = G.mst, x = cpuCx(p), y = Cam.sy(p.y); if (!st || !st.cell) return null;
      if (st.phase === 'wave' && st.card && st.card.t < 3.9 && y > 120 && y < 320) return null;
      const bars = Math.abs(Cam.sx(x) - W / 2) > 300 ? 46 : st.bonus ? 192 : st.phase === 'build' ? 128 : 86, under = Cam.sy(p.y - 46) < bars;
      if (under) return { x, y: p.y + Math.max(0, bars + 6 - Cam.sy(p.y + p.h + 12)) / Cam.z, under };
      // (clear of the person's button hint too: above it)
      const b = CPU.bubbles[p.id], w = b ? 10 + b.text.length * 3.6 : 60; let top = p.y;
      for (const t of HUD.tags || []) if (Cam.sx(x - w) < t.x1 + 4 && Cam.sx(x + w) > t.x0 - 4 && Cam.sy(top - 46) < t.y1 + 4 && Cam.sy(top - 14) > t.y0 - 4) top -= (Cam.sy(top - 14) - t.y0 + 4) / Cam.z;
      return { x, y: top };
    },
    think(S, p, o, dt, info) {
      const out = {};
      const st = info.mst;
      if (!st || !st.cell || !M()) return out;
      if (S.m == null) this.reset(S, p);
      S.human = !info.partnerCpu;
      if (!p.alive || info.intro || st.phase === 'over' || st.idle) { S.job = S.air = S.climb = S.hop = null; return out; }
      if (!S.hello) { S.hello = true; say(S, p, "I'll build the wall on this side!", 2.4); }
      // shut in with the heart, and with the person too, or in a wave: a bunker, stay and guard it
      const room = p.grounded ? M().room(p) : null; if (p.grounded) S.stay = S.help.stay = !!room && M().withHeart(p) && (st.phase === 'wave' || (o.alive && M().withHeart(o)));
      const g = mapInfo(S, p);
      const from = p.grounded ? navFrom(g, p) : null;
      watch(S, p, dt);
      // a jump that puts a block under us, or a climb, is under way: finish it
      if (S.air) return airStep(S, st, p, out);
      if (S.climb) { climbStep(S, p, out); return out; }
      if (S.hop) return hopStep(S, st, p, out);
      // on its way to a place in the fort, and somebody shuts the way back from there, or bites the place away: not there, then
      if (S.job && /^(guard|shoot)$/.test(S.job.kind)) { const c = g.at.get(S.job.ty * ZF.cols + S.job.tx); if (!c || !S.back[c.i]) { S.job = null; S.planT = 0; } }
      S.planT -= dt; S.jobT += dt;
      if (S.rel > 0) { S.rel--; return out; } // let go of everything for a step (so the next hold starts fresh)
      // walled in on every side: out it goes
      if (p.grounded && !S.stay && room) say(S, p, "I'm walled in!", 1.8, 30);
      if (p.grounded && !S.stay && M().withHeart(p)) { // (alone with the heart, before a wave)
        S.job = null;
        if (!M().wayOut(p)) { if (S.stT > 0.7) { S.outDir = -(S.outDir || p.face); S.stT = 0; } out[(S.outDir || p.face) < 0 ? 'left' : 'right'] = true; return out; } // (to the nearest wall first)
        out.down = true; const tg = M().target(p); const h = st.hold[p.id]; out.act = p.input.down && (tg.op === 'take' || tg.op === 'dig') && !(h && (h.done || (h.op && h.op !== tg.op && h.op !== 'dig'))); return out;
      }
      // (in a wave, turned round four times on one spot in two seconds, for zombies come from all sides: it stands still for a moment and shoots at what comes)
      if (st.phase === 'wave' && S.turns.length > 3 && p.grounded && !S.climb && !(S.rest > 0)) { S.turns = []; S.rest = 0.6; }
      if (S.rest > 0) { S.rest -= dt; return idle(S, st, p, out); }
      const hold = st.hold[p.id];
      const busy = S.job && S.job.holding && hold && !(st.phase === 'wave' && hold.t > 1.2); // (in a wave it looks up from its work now and then)
      if ((S.planT <= 0 && !busy) || !S.job) {
        S.planT = 0.3;
        const nj = from ? choose(S, st, p, o, info, g, from) : S.job;
        if (nj && S.job && nj.key === S.job.key && nj.tx === S.job.tx && nj.ty === S.job.ty && nj.f === S.job.f) { S.job.hop = nj.hop; S.job.cost = nj.cost; S.job.cell = nj.cell; S.job.z = nj.z; S.job.down = nj.down; }
        else if (nj !== S.job) { S.job = nj; S.jobT = 0; again(S, nj); if (hold) { S.rel = 1; return out; } }
      }
      // standing somewhere off the walking map (on the partner's head, a block corner): step off toward the fort
      if (p.grounded && !from && (!S.job || p.onPartner)) {
        const [hx, hy] = S.open && S.home ? [S.home.tx, S.home.ty] : RC(S, PLAN.guard); Object.assign(out, cpuNav(S, p, hx * TT + TT / 2, (hy + 1) * TT, Object.assign({ tol: 6 }, navArea(p))));
        if (p.onPartner && !out.left && !out.right) out.right = S.m < 0, out.left = S.m > 0;
        return out;
      }
      const j = S.job;
      // danger: a zombie right next to us. Some steps back; then it turns round and shoots, and doesn't run up to the same crowd again at once
      const cx = cpuCx(p), near = st.zs.find(z => z.hp > 0 && Math.abs(z.px - cx) < 34 && Math.abs(z.py - cpuFeet(p)) < 34);
      if (!p.grounded || (j && j.what === 'heal' && st.heart < 40)) S.shy = null;
      else if (near && st.inv[p.id] <= 0) {
        const facing = Math.sign(near.px - cx) === p.face;
        if (facing && st.php[p.id] > 45 && st.cd[p.id] <= 0) { out.act = 'tap'; return out; }
        S.shy = { d: near.px < cx ? 1 : -1, back: G.time + 0.3, end: G.time + 1.3 };
      }
      const shy = S.shy && G.time < S.shy.end ? S.shy : null, fx = shy && Math.floor((cx + shy.d * 16) / TT);
      if (shy && ((near && st.inv[p.id] <= 0) || (G.time < shy.back && wallAt(Math.floor((cx + shy.d * 26) / TT), feetRow(p) + 1) && !wallAt(fx, feetRow(p))))) {
        out.left = shy.d < 0; out.right = shy.d > 0;
        if (wallAt(fx, feetRow(p))) out.jump = 'tap';
        return out;
      }
      if (!j) return idle(S, st, p, out);
      // it gets no further (somebody stands in the way), or turns to and fro on one spot: something else, somewhere else
      if ((S.stT > 1.4 && S.jobT > 1.4 && !j.holding && j.kind !== 'ready' && j.kind !== 'guard') || S.turns.length > 5) { giveUp(S, j); return out; }
      if (S.jobT > (j.kind === 'fetch' ? 16 : 9) && !j.holding) { S.block[j.key] = G.time + 12; S.job = null; return out; }
      doJob(S, st, p, o, info, g, j, out);
      if (shy && !S.climb && (shy.d > 0 ? out.left : out.right) && st.zs.some(z => z.hp > 0 && !z.hid && (cx - z.px) * shy.d > 0 && (cx - z.px) * shy.d < 110 && Math.abs(z.py - cpuFeet(p)) < 34)) {
        out.jump = false; if (p.face === -shy.d) { out.left = out.right = false; opportunistic(S, st, p, out); }
      }
      return out;
    },
  });

  // how long it has been on one spot, and how often it has turned round there in the last two seconds
  function watch(S, p, dt) {
    if (Math.abs(p.x - S.stX) > 3 || Math.abs(p.y - S.stY) > 3) { S.stX = p.x; S.stY = p.y; S.stT = 0; } else S.stT += dt;
    const d = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0); if (d && d !== S.dir) { if (S.dir) S.turns.push([G.time, p.x]); S.dir = d; }
    S.turns = S.turns.filter(q => G.time - q[0] < 2 && Math.abs(q[1] - p.x) < 30);
  }
  // the same piece of work on the way home for the fifth time in 15 s (put in, taken out, put in...): another way for a while
  function again(S, j) {
    if (!j || !/^(out|home|rise)/.test(j.key)) return;
    const k = j.key + '@' + j.cell, L = S.again[k] = (S.again[k] || []).filter(t => G.time - t < 15); L.push(G.time);
    if (L.length > 4) { S.block[j.key] = G.time + 20; S.again[k] = []; }
  }
  function giveUp(S, j) {
    // (the step it was at costs more from now on, so that it looks for another way)
    const c = S.g && S.nav && S.nav.cur, e = c && S.g.cells[c.from] && S.g.cells[c.from].edges.find(q => q.to === c.to); if (e) { e.t += 5; S.g.firstK = null; }
    S.block[j.key] = G.time + 8; S.bad = { tx: j.tx, ty: j.ty, until: G.time + 5 }; S.job = null; S.planT = 0; S.nav = null; S.turns = []; S.stT = 0;
    const again = G.time - S.restAt < 12; S.rests = again ? Math.min(4, S.rests * 1.6) : 0.4; S.restAt = G.time; S.rest = S.rests;
    S.fails = again ? S.fails + 1 : 1; if (S.fails >= 3) S.escape = G.time + 25;
  }
  // shut out (or fallen into a hole) with no way back: up, by a pillar of blocks where there is room over its head, or by
  // digging through the ceiling where there isn't; as near to the wall as it gets, and never up through the fort
  function homeJob(S, st, p, g, from, near) {
    const list = stands(S, p, g, from, { anywhere: true }).filter(q => !near || q.d < near), mat = materialLeft(st) && !st.carry[p.id]; let best = null;
    for (const { c, d } of list) {
      const x = c.tx, y = c.ty; let open = 0, earth = 0, fort = 0; for (let r = y - 1; r >= 0; r--) { const q = wallAt(x, r); if (!q) { if (!earth && !fort) open++; } else if (isNat(q)) earth++; else fort++; }
      if (fort || st.carry[p.id]) continue; // (with a turret in its hands: only make room for it)
      const cost = d + 0.8 * earth + 2 * Math.max(0, y - ZF.ground - 2) + 3 * Math.max(0, Math.abs(PLAN.innerX - 2 - RX(S, x)) - 1);
      if (best && cost >= best.cost) continue;
      if (open >= 3 && mat && placeable(st, x, y) && !blocked(S, 'home:' + x)) best = { kind: 'air', tx: x, ty: y, cell: [x, y], op: 'place', cost, key: 'home:' + x };
      else if (open < 4 && earth && !M().isLane(x) && !blocked(S, 'rise:' + x + ',' + y)) best = { kind: 'up', tx: x, ty: y, cell: [x, y - 1 - open], op: 'dig', cost, key: 'rise:' + x + ',' + y };
    }
    if (best) return best;
    for (const { c, d } of list) for (const f of [-1, 1]) { const pr = predict(st, c.tx, c.ty, f, false); if (pr.op === 'dig' && !blocked(S, 'out:' + pr.x + ',' + pr.y) && (!best || d < best.cost)) best = { kind: 'work', tx: c.tx, ty: c.ty, f, down: false, cell: [pr.x, pr.y], op: 'dig', cost: d, key: 'out:' + pr.x + ',' + pr.y }; }
    return best;
  }
  // The way home from anywhere: the quickest route over the whole farm out of what the walking map knows, and besides that a
  // step dug to the side or down, a shaft up through the earth, a pillar of blocks underfoot, and as the last resort a block
  // of the fort taken back. Gives the first thing to do on it that isn't walking; the rest is looked up again afterwards.
  // (goal: another place to get to than home. gentle: only by building steps, nothing is dug up or taken down for it)
  function wayHome(S, st, p, g, from, goal = S.back, gentle = false) {
    const W = ZF.cols, N = W * ZF.rows, cost = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), todo = new Array(N), done = new Uint8Array(N), used = new Int16Array(N), list = [];
    const full = !!st.carry[p.id], mats = full ? 0 : st.res.iron + st.res.stone + st.res.wood + st.res.dirt, room = M().room(p), shut = !!room, cave = shut && room.length >= 14;
    const open = (x, y) => x > 1 && x < W - 2 && y >= 0 && y < ZF.bedRow && !wallAt(x, y), foot = (x, y) => { while (y + 1 < ZF.bedRow && !wallAt(x, y + 1)) y++; return y; };
    const to = (u, x, y, c, job, need = 0) => { const v = y * W + x; if (cost[u] + c >= cost[v]) return; if (cost[v] === Infinity) list.push(v); cost[v] = cost[u] + c; prev[v] = u; todo[v] = job || null; used[v] = used[u] + need; }; // (used: the blocks this way takes up to there)
    const digs = c => (c.k === 'stone' ? 1.3 : 0.6), start = from.ty * W + from.tx; cost[start] = 0; list.push(start); let end = -1;
    while (list.length) {
      let b = 0; for (let i = 1; i < list.length; i++) if (cost[list[i]] < cost[list[b]]) b = i;
      const u = list[b], x = u % W, y = (u / W) | 0, n = g.at.get(u); list[b] = list[list.length - 1]; list.pop(); done[u] = 1;
      if (n && goal[n.i]) { end = u; break; }
      const real = !!n, lane = M().isLane(x), have = Math.max(0, mats - used[u]);
      if (real) for (const e of n.edges) { const q = g.cells[e.to]; to(u, q.tx, q.ty, e.t || 0.2); }
      for (const f of [-1, 1]) {
        const X = x + f, side = wallAt(X, y); if (X < 2 || X > W - 3) continue;
        if (!real) { // (a place there will be only after the work: how one gets on from there, roughly)
          if (!side) { const d = foot(X, y); to(u, X, d, 0.2 + 0.05 * (d - y)); }
          for (let h = 1, tall = !!side; h < 21 && open(x, y - h); h++) { if (open(X, y - h) && wallAt(X, y - h + 1) && (tall || h < 4)) { to(u, X, y - h, 0.4 + 0.17 * h); break; } tall = tall && !!wallAt(X, y - h); }
        }
        if (gentle || M().isLane(X)) continue;
        const key = 'out:' + X + ',' + y, ok = (q, down) => !real || (pr => pr.x === X && (pr.op === q))(predict(st, x, y, f, down));
        if (isNat(side)) { if (!blocked(S, key) && ok('dig', false)) to(u, X, foot(X, y), digs(side) + 0.3, { kind: 'work', f, down: false, cell: [X, y], op: 'dig', key }); }
        else if (side && side.k !== 'bed' && shut && !blocked(S, key)) to(u, X, foot(X, y), 3, { kind: 'work', f, down: true, cell: [X, y], op: 'take', key, wall: true });
        else if (!side) {
          const q = cellAt(X, y + 1), k = 'out:' + X + ',' + (y + 1); if (!q || q.k === 'bed' || q.k === 'turret' || blocked(S, k) || !ok(isNat(q) ? 'dig' : 'take', true)) continue;
          to(u, X, foot(X, y + 1), isNat(q) ? digs(q) + 0.5 : 4, { kind: 'work', f, down: true, cell: [X, y + 1], op: isNat(q) ? 'dig' : 'take', key: k });
        }
      }
      // shut in, with a block of the fort right overhead (and none in front, that one would go first)
      const lid = 'out:' + x + ',' + (y - 1), f0 = gentle ? 0 : !wallAt(x - 1, y) ? -1 : !wallAt(x + 1, y) ? 1 : cave && y >= ZF.ground && isNat(wallAt(x - 1, y)) ? -1 : cave && y >= ZF.ground && isNat(wallAt(x + 1, y)) ? 1 : 0, over = f0 && shut && wallAt(x, y - 1);
      if (over && !isNat(over) && over.k !== 'bed' && !blocked(S, lid) && !(M().isPad(x, y) || M().inHeart(x, y))) {
        const job = { kind: 'work', f: f0, down: true, cell: [x, y - 1], op: 'take', key: lid }; to(u, x, y - 1, 3.5, job); for (const f of [-1, 1]) if (open(x + f, y - 1)) to(u, x + f, foot(x + f, y - 1), 3.5, job);
      }
      // up: earth overhead, at most three rows away
      let r = y - 1; while (r > y - 4 && open(x, r)) r--;
      if (!gentle && !lane && isNat(cellAt(x, r)) && !blocked(S, 'rise:' + x + ',' + y)) {
        const job = { kind: 'up', cell: [x, r], op: 'dig', key: 'rise:' + x + ',' + y }; let c = 1, gap = 0, dug = 0;
        for (; r >= 0 && gap < 4; r--) {
          const q = cellAt(x, r); if (wallAt(x, r) && !isNat(q)) break; if (wallAt(x, r)) { c += digs(q); dug++; gap = 0; if (!full && y - r <= have + dug) to(u, x, r, c + 0.9 * (y - r) + 0.4, job, y - r - dug); continue; }
          gap++; c += 0.15; if (!full && y - r <= have + dug) to(u, x, r, c + 0.9 * (y - r) + 0.4, job, y - r - dug); // (it drops back, and piles blocks up the shaft)
          for (const f of [-1, 1]) if (open(x + f, r)) to(u, x + f, foot(x + f, r), c + 0.3, job);
        }
      }
      // ... or room there, and something to build with
      // (a tree on that spot goes first)
      const tree = st.trees.some(t => t.col === x && t.row === y && M().treeUp(t)), hkey = (tree ? 'chop:' : 'home:') + x;
      if (open(x, y - 1) && !blocked(S, hkey) && (tree ? !lane : placeable(st, x, y))) {
        const job = tree ? { kind: 'chop', f: S.m, key: hkey } : { kind: 'air', cell: [x, y], op: 'place', key: hkey };
        for (let h = 1, n = have + (tree ? 1 : 0); h < 14 && open(x, y - h); h++) if (h <= n) to(u, x, y - h, 0.9 * h + (tree ? 2.4 : 0.4), job, h - (tree ? 1 : 0));
          else if (!full && !gentle && !shut && !tree) to(u, x, y - h, 0.9 * h + 0.4 + 1.5 * (h - n) + 3, SHORT, h); // (too few blocks for that: some earth or wood first)
      }
    }
    if (end < 0) return null;
    let job = null, at = -1; for (let v = end; v !== start; v = prev[v]) if (todo[v]) { job = todo[v]; at = prev[v]; }
    if (job === SHORT) return gather(S, st, p, g, from);
    return job && Object.assign({ tx: at % W, ty: (at / W) | 0, f: 0, cost: cost[end] }, job);
  }
  // shut out with too little to build a step from: the nearest earth, stone or tree outside the fort
  const SHORT = {};
  function gather(S, st, p, g, from) {
    let best = null; const take = j => { if (!best || j.cost < best.cost) best = j; };
    for (const { c, d } of stands(S, p, g, from, { anywhere: true })) {
      const tree = st.trees.find(t => t.col === c.tx && t.row === c.ty && M().treeUp(t)); if (tree && !blocked(S, 'chop:' + c.tx)) take({ kind: 'chop', tx: c.tx, ty: c.ty, f: S.m, cost: d + 0.4, key: 'chop:' + c.tx });
      if (!tree) for (const f of [-1, 1]) for (const down of [false, true]) {
        const pr = predict(st, c.tx, c.ty, f, down), k = 'out:' + pr.x + ',' + pr.y; if (pr.op !== 'dig' || M().isLane(pr.x) || (pr.x > 14 && pr.x < ZF.cols - 15) || blocked(S, k)) continue;
        take({ kind: 'work', tx: c.tx, ty: c.ty, f, down, cell: [pr.x, pr.y], op: 'dig', cost: d + (cellAt(pr.x, pr.y).k === 'stone' ? 1.3 : 0.6) + (down ? 0.3 : 0), key: k });
      }
    }
    if (best) say(S, p, 'I need some blocks to get back in!', 1.8, 30);
    return best;
  }
  // no short way home with a turret in its hands (it can dig, but not build a step): the turret goes up here, as near to
  // the wall as may be, where it shoots as well, and the hands are free
  function setDown(S, st, p, g, from) {
    let best = null;
    for (const { c, d } of stands(S, p, g, from, { anywhere: true })) for (const f of [-1, 1]) for (const down of [false, true]) {
      const pr = predict(st, c.tx, c.ty, f, down), k = 'turret:' + pr.x + ',' + pr.y; if (pr.op !== 'place' || !placeable(st, pr.x, pr.y) || blocked(S, k)) continue;
      const cost = d + 0.3 * Math.abs(RX(S, pr.x) - PLAN.innerX) + 0.6 * Math.max(0, pr.y - ZF.ground + 1); if (!best || cost < best.cost) best = { kind: 'work', tx: c.tx, ty: c.ty, f, down, cell: [pr.x, pr.y], op: 'place', cost, key: k };
    }
    if (best) say(S, p, "I'll put the turret up here!", 1.8, 20);
    return best;
  }
  // the places on top of this half's wall, for the watch, the usual one first: a wall may have grown higher, or lost its top
  const tops = (S, cells) => cells.filter(c => { const x = RX(S, c.tx); return x > 13 && x < 19 && c.ty < 11 && isPl(cellAt(c.tx, c.ty + 1)); }).map(c => [c, Math.abs(RX(S, c.tx) - PLAN.watch[0]) + 0.6 * Math.abs(c.ty - PLAN.watch[1])]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
  // no way up there, for the wall leans over too far (somebody has built on): blocks underfoot beside it until there is one
  function stepTo(S, st, p, g, from, cells, spare) {
    if (st.carry[p.id] || st.buildT < 9 || !cells.length) return null;
    const dist = distFrom(g, from), goal = new Uint8Array(g.cells.length); for (const c of cells) { if (dist[c.i] < Infinity) return null; if (S.back[c.i]) goal[c.i] = 1; }
    const j = wayHome(S, st, p, g, from, goal, true); if (!j || j.cost > st.buildT - spare) return null;
    say(S, p, "I'll build a step to get up there!", 2, 60); return j;
  }
  // does a wall shut this half: a column of blocks at least three high, on firm ground, anywhere between the lane and the heart?
  function walled(S) {
    for (let lx = 3; lx < 20; lx++) { let y = ZF.ground; while (y > ZF.ground - 4 && ZFK.zSolid(RX(S, lx), y)) y--; if (y === ZF.ground - 4) return true; }
    return false;
  }
  function choose(S, st, p, o, info, g, from) {
    if (S.job && S.job.kind === 'fetch' && S.job.key !== 'chest') { const j = crateJob(S, st, p, o, info, g, from); if (j) return j; }
    if (!S.back[from.i]) { const w = wayHome(S, st, p, g, from), full = st.carry[p.id], j = full && !(w && w.cost < 8) ? far[p.id] && (setDown(S, st, p, g, from) || w || homeJob(S, st, p, g, from)) : w || homeJob(S, st, p, g, from); if (j) return j; if (!far[p.id]) { wide[p.id] = G.time + 12; S.planT = 0; return null; } S.back = new Uint8Array(g.cells.length).fill(1); } // (no way home for now: it does what it can from where it can get to)
    // in a tunnel with the way out blocked by somebody who won't move: straight up from here
    if (S.escape > G.time) { const j = from.ty >= ZF.ground && homeJob(S, st, p, g, from, 0.4); if (j) return j; S.escape = 0; }
    if (st.phase === 'wave') return waveJob(S, st, p, o, info, g, from);
    // a person stands by the heart holding ▼: join them
    if (S.human && o.alive && o.input.down && Math.abs(cpuCx(o) - M().HX) < 2.2 * TT && feetRow(o) === ZF.pads.row) {
      // (the heart gets well first, while there are coins for it: both work at the same spot)
      const list = stands(S, p, g, from), k = st.heart <= ZF.heartMax - ZF.repairHp && st.coins >= ZF.repairCost && st.buildT > 3 && !blocked(S, 'heal') ? padJob(S, list, RX(S, PLAN.heal), 'heal') : null; return k || readyJob(S, list);
    }
    const lend = () => {
      mapInfo(S.help, p);
      const k = buildJob(S.help, st, p, o, info, g, from);
      if (k) { k.frame = S.help; say(S, p, k.key.startsWith('fix') ? "I'll patch up your side!" : "I'll help build your wall too!", 2.2, 200); }
      return k;
    };
    // with a person: our wall stands and theirs is gone. Theirs goes up again before anything else (they have the first
    // seconds of the break for it), and is made thick before our half gets turrets, stone and better guns
    const help = S.human && !S.open && !S.stay && !st.carry[p.id];
    if (help && walled(S) && !walled(S.help) && st.buildT > 2.5 && st.buildT < (st.wave === 1 ? 70 : ZF.breakT - 5)) { S.owe = st.wave; const k = lend(); if (k) return k; }
    const owe = help && S.owe === st.wave && st.buildT > 2.5, j = buildJob(S, st, p, o, info, g, from);
    if (j && !(owe && /^(more|up|gun|buyturret)/.test(j.key))) return j;
    // when our half is done, help with the rest of theirs
    if (owe || (S.human && st.buildT > (st.wave === 1 ? 25 : 9) && !st.carry[p.id])) { const k = lend(); if (k) return k; }
    if (j) return j;
    { const k = stepTo(S, st, p, g, from, tops(S, g.cells), 4); if (k) return k; }
    if (S.human) { const k = spareTime(S, st, p, o, info, g, from); if (k) return k; }
    return readyJob(S, stands(S, p, g, from));
  }
  // the place [x, y], or the nearest one to it that can be reached (somebody has put a wall there)
  function standBy(S, list, x, y) {
    let best = null, bd = Infinity; for (const { c } of list) { const d = Math.abs(c.tx - x) + 1.5 * Math.abs(c.ty - y); if (d < bd) { bd = d; best = c; } }
    return best ? { tx: best.tx, ty: best.ty } : { tx: x, ty: y };
  }
  const readyJob = (S, list) => Object.assign({ kind: 'ready', f: -S.m, key: 'ready' }, standBy(S, list, RX(S, PLAN.ready), ZF.pads.row));
  function waveJob(S, st, p, o, info, g, from) {
    // the heart is getting low: heal it at the heart pad (Pip first when both are computers; Bo joins when it's very
    // low). Below 40 HP this comes before shooting.
    const healAt = p.id === 0 || !info.partnerCpu ? 60 : 30;
    const healNow = st.coins >= ZF.repairCost && st.heart < healAt && !blocked(S, 'heal');
    // the heart blast is full and there are enough of them near (or the heart is in trouble): one of us sets it off
    if (st.charge >= M().blastNeed(st) && (p.id === 0 || !info.partnerCpu) && !blocked(S, 'blast')) {
      const close = st.zs.filter(z => z.hp > 0 && !z.hid && Math.abs(z.px - M().HX) < 300).length;
      if (close >= 5 || (close && st.heart < 60) || st.zs.some(z => z.boss && !z.hid && Math.abs(z.px - M().HX) < 260)) { const j = padJob(S, stands(S, p, g, from), RX(S, PLAN.heal), 'blast'); if (j) { say(S, p, 'Heart blast!', 1.4); return j; } }
    }
    if (healNow && st.heart < 40) { const j = padJob(S, stands(S, p, g, from), RX(S, PLAN.heal), 'heal'); if (j) return j; }
    // zombies inside the fort: ours first, then the partner's half when they can't
    const inside = st.zs.filter(z => z.hp > 0 && inFort(z));
    const ours = inside.filter(z => mine(S, z.cx));
    const theirs = inside.filter(z => !mine(S, z.cx));
    const targets = ours.length ? ours : theirs;
    // ... or the ones on top of a wall, about to climb in: from below, not by climbing up into their arms
    if (!targets.length) targets.push(...st.zs.filter(z => z.hp > 0 && !z.hid && z.cy < ZF.ground - 3 && !inFort(z) && z.cx >= PLAN.innerX - 1 && z.cx <= ZF.cols - PLAN.innerX));
    if (targets.length) {
      // nearest the heart first
      targets.sort((a, b) => Math.abs(a.px - M().HX) - Math.abs(b.px - M().HX));
      for (const z of targets.slice(0, 3)) { const j = shootJob(S, st, p, g, from, z); if (j) { if (ours.length) say(S, p, 'One got in!', 1.4); S.shotAt = G.time; return j; } }
    }
    const list = stands(S, p, g, from);
    // fix the wall while the turrets shoot the diggers
    if (turretsOnMySide(S, st) > 0) {
      const cracked = [];
      st.cell.forEach((c, i) => { const x = i % ZF.cols, y = (i / ZF.cols) | 0; if (isPl(c) && c.hp < c.max - 0.01 && mine(S, x) && RX(S, x) >= PLAN.innerX - 3 && c.k !== 'turret') cracked.push([x, y, c.hp / c.max]); });
      cracked.sort((a, b) => a[2] - b[2]);
      const fx = RX(S, PLAN.fixSpot[0]), tree = st.trees.find(q => q.col === fx);
      if (cracked.length && tree && M().treeUp(tree)) { const j = chopJob(S, list, fx); if (j) return j; }
      for (const [x, y] of cracked) {
        const j = poseFor(S, st, list, x, y, pr => pr.op === 'fix' && pr.how === 'repair');
        if (j) { j.key = 'fix:' + x + ',' + y; return j; }
      }
      // a dug-out block of the inner column: put it back (no zombie in the way)
      for (const c of st.carry[p.id] ? [] : PLAN.inner) {
        const [x, y] = RC(S, c), k = 'build:' + x + ',' + y;
        if (isPl(cellAt(x, y)) || !placeable(st, x, y) || !materialLeft(st) || blocked(S, k)) continue;
        const j = poseFor(S, st, list, x, y, pr => pr.op === 'place');
        if (j) { j.key = k; return j; }
      }
    }
    if (st.carry[p.id]) { const j = turretJob(S, st, list); if (j) return j; }
    if (healNow) { const j = padJob(S, list, RX(S, PLAN.heal), 'heal'); if (j) return j; }
    // only one or two are left and nobody gets at them (the worm in a pit full of blocks on the other side, say): out to where
    // a shot reaches them. While he is in the ground it waits there for him
    if (st.restT > 20 && st.zs.length < 3) { wide[p.id] = G.time + 3; for (const z of st.zs) { // (and the whole farm on the map for it)
      const j = z.hp > 0 && shootJob(S, st, p, g, from, z.hid ? Object.assign({}, z, { hid: false, px: z.goal || z.px }) : z); if (!j) continue;
      if (z.hid) { j.kind = 'guard'; j.key = 'last'; } return j;
    } }
    // keep watch: on top of the wall; over there when nothing comes on this side and the other has its hands full
    const load = m => st.zs.filter(z => z.hp > 0 && !z.hid && (z.px - M().HX) * m < 0).length, F = !load(S.m) && load(-S.m) > 2 && S.help ? S.help : S;
    // (a shot only just now from a step beside it: stay there a moment, for crows fly in and out again)
    const [wx, wy] = RC(S, PLAN.watch); if (G.time - S.shotAt < 2.2 && from.ty === wy && from.tx !== wx && Math.abs(from.tx - wx) < 3) return { kind: 'guard', tx: from.tx, ty: wy, f: -S.m, key: 'watch' + from.tx };
    if (st.inv[p.id] > 0) S.hitAt = G.time;
    if (G.time - S.hitAt > 4) for (const [W, c] of [[F, PLAN.watch], [S, PLAN.watch]]) { const [x, y] = RC(W, c); if (isPl(cellAt(x, y + 1)) && !blocked(S, 'watch' + x) && list.some(q => q.c.tx === x && q.c.ty === y)) return { kind: 'guard', tx: x, ty: y, f: -W.m, key: 'watch' + x };
      const t = tops(W, list.map(q => q.c)).find(q => !blocked(S, 'watch' + q.tx)); if (t) return { kind: 'guard', tx: t.tx, ty: t.ty, f: -W.m, key: 'watch' + t.tx }; }
    return Object.assign({ kind: 'guard', f: -S.m, key: 'guard' }, standBy(S, list, ...RC(S, PLAN.guard)));
  }

  // the first move of the shortest way from cell i to `goal`
  function firstStep(g, i, goal) {
    if (!goal || goal.i === i) return null;
    if (g.firstK !== i + ':' + goal.i) { const w = navPath(g, i, goal.i); g.firstK = i + ':' + goal.i; g.firstE = w && w.path[0] ? g.cells[i].edges.find(e => e.to === w.path[0].to && e.kind === w.path[0].kind) || null : null; }
    return g.firstE;
  }
  // up a wall: into it, with the jump held, until it stands on top. Where the foot of the wall is open (a hole, or a turret
  // out on its bracket) it jumps on the spot first, and goes in once its feet are over the gap; to a wall further off (far) at once
  function climbStep(S, p, out) {
    const c = S.climb, far = Math.abs(c.tx - c.fx) > 1, gap = far || c.foot != null || !wallAt(c.tx, c.fy), x = c.fx * TT + TT / 2; c.t += DT; out.down = out.act = false;
    if (c.t > 5) { S.climb = null; return; }
    if (!c.t1) {
      if (!p.grounded || Math.floor(cpuCx(p) / TT) !== c.fx || feetRow(p) !== c.fy) { S.climb = null; return; }
      if (CPU.last[p.id].jump || (gap && !navStopOn(out, p, x, 4, { brake: 1 })) || (gap && Math.abs(p.vx) > 25)) return; // (a jump is a fresh press)
      c.t1 = c.t;
    }
    let r = c.foot != null ? c.foot : c.fy; while (r > c.fy - 4 && !wallAt(c.tx, r)) r--;
    const over = !gap || far || cpuFeet(p) <= (r + 1) * TT - 1; out.left = over && c.d < 0; out.right = over && c.d > 0; out.jump = true;
    if (cpuFeet(p) < (c.ty + 1) * TT - 1 && wallAt(c.tx, c.ty - 1)) out.jump = false; // (in under a low roof: not past the opening)
    if (p.grounded && c.t - c.t1 > 0.15) S.climb = null;
  }
  // go to a cell and face a way; returns true once there, standing still, facing it
  function goTo(S, p, j, out, tol = 4) {
    const x = j.x || j.tx * TT + TT / 2, feet = (j.ty + 1) * TT;
    const here = p.grounded && Math.floor(cpuCx(p) / TT) === j.tx && feetRow(p) === j.ty;
    const off = (cpuCx(p) - x) * (j.f || 1);
    if (here && (j.kind === 'work' ? off <= 4 && off > -12 || (S.stT > 0.4 && Math.abs(off) < 13) : Math.abs(off) <= tol)) { // (at work: anywhere in the cell from which the hold reaches the one in front)
      if (Math.abs(p.vx) > 30) { if (Math.abs(p.vx) > 120) { out.left = p.vx > 0; out.right = p.vx < 0; } return false; } // (slowly: just let go, a press the other way would turn it round)
      if (j.f && p.face !== j.f) { out.left = j.f < 0; out.right = j.f > 0; return false; }
      return true;
    }
    if (p.grounded && !S.climb) { const g = navGraph(p, navArea(p)), a = navFrom(g, p), e = a && firstStep(g, a.i, navGoal(g, x, feet)); if (e && e.kind === 'climb') { if (Math.floor(cpuCx(p) / TT) !== a.tx) { cpuSteer(out, p, a.tx * TT + TT / 2, 3); return false; } /* (on the very edge of the block beside it: onto it first) */ const b = g.cells[e.to]; S.climb = { d: Math.sign(b.tx - a.tx), tx: b.tx, ty: b.ty, fx: a.tx, fy: a.ty, foot: e.foot, t: 0, t1: 0 }; } }
    if (S.climb) { climbStep(S, p, out); return false; }
    const nv = cpuNav(S, p, x, feet, Object.assign({ tol }, navArea(p)));
    Object.assign(out, nv);
    out.down = false; if (!p.grounded && G.mst.climb[p.id] > 0.3) out.jump = false; // (not up a wall it only brushed against)
    // two computers walking into each other: Bo waits while Pip hops over (else both hop at once, for ever)
    const o = other(p), dir = out.right ? 1 : out.left ? -1 : 0;
    if (p.id === 1 && cpuOn(o.id) && o.alive && dir && p.grounded && Math.abs(cpuFeet(o) - cpuFeet(p)) < 40) {
      const gap = (cpuCx(o) - cpuCx(p)) * dir;
      if (gap > 0 && gap < 60 && (o.input.left || o.input.right) && (o.input.right ? 1 : -1) === -dir) { out.left = out.right = false; out.jump = false; }
    }
    return false;
  }
  function doJob(S, st, p, o, info, g, j, out) {
    const k = p.id;
    if (j.kind === 'fetch') { goTo(S, p, j, out, 3); return out; }
    if (j.kind === 'ready' || j.kind === 'guard') {
      const at = goTo(S, p, j, out, 13);
      if (at) {
        if (j.kind === 'ready') {
          out.down = true;
          if (S.human && !(o.input.down && Math.abs(cpuCx(o) - M().HX) < 2.2 * TT)) say(S, p, 'Ready! Stand by the heart and hold down', 2.6, 45);
        }
        S.jobT = 0;
      }
      if (st.phase === 'wave') opportunistic(S, st, p, out);
      return out;
    }
    if (j.kind === 'shoot') {
      const z = st.zs.find(q => q.id === j.z && q.hp > 0);
      if (!z) { S.job = null; S.planT = 0; return out; }
      const at = goTo(S, p, j, out, 5);
      if (at) {
        out.down = !!j.down;
        S.jobT = 0;
        if (st.cd[k] > 0) { S.missT = 0; return out; }
        if (j.hop) { if (!CPU.last[k].jump && !p.input.down) S.hop = { z: z.id, t: 0, key: j.tx + ',' + j.ty + ',' + j.f + 'hop' }; return out; }
        if (p.input.down === !!j.down && shotHits(st, cpuCx(p), cpuFeet(p), p.face, !!j.down, z, gunOf(st, p).reach || 2000)) out.act = 'tap'; else S.planT = 0;
        // (ready to fire, and still no shot: just off the line from here, or a step too far away. Another spot)
        S.missT += DT; if (S.missT > 0.5) { S.missT = 0; S.miss[j.tx + ',' + j.ty + ',' + j.f + !!j.down] = G.time + 4; S.job = null; }
      } else opportunistic(S, st, p, out);
      return out;
    }
    if (j.kind === 'air') {
      if (!placeable(st, j.cell[0], j.cell[1])) { S.job = null; S.planT = 0; return out; }
      const at = goTo(S, p, Object.assign({}, j, { f: 0 }), out, 2);
      if (at && CPU.last[k].act) return out; // (let go first)
      if (at && !CPU.last[k].jump) {
        S.air = { t0: G.time, r: j.cell[1], x: j.cell[0], key: j.key, tries: (S.airTries[j.key] || 0) + 1, wait: wallAt(j.cell[0], j.cell[1] - 2) ? ZF.holdBuild - 0.09 : 0 }; // (a low roof cuts the jump short: only just before the hold is due)
        S.airTries[j.key] = S.air.tries;
        if (S.air.tries > 4) { S.block[j.key] = G.time + 20; S.airTries[j.key] = 0; }
        out.act = true; out.down = true; out.jump = !S.air.wait;
      }
      return out;
    }
    // up through the ceiling: the button and jump held
    if (j.kind === 'up') {
      if (!isNat(cellAt(j.cell[0], j.cell[1]))) { // (through: on to the next one, and out at the top, both keys held)
        let r = j.cell[1]; while (r >= 0 && !wallAt(j.tx, r)) r--;
        if (r >= 0 && isNat(cellAt(j.tx, r)) && !p.grounded) j.cell = [j.tx, r]; else if (r < 0 && st.shaft[k]) { S.jobT = 0; out.act = out.jump = true; return out; } else { S.job = null; S.planT = 0; return out; }
      }
      if ((p.grounded || Math.abs(cpuCx(p) - j.tx * TT - TT / 2) > 14) && !goTo(S, p, Object.assign({}, j, { f: 0 }), out, 7)) return out; // (in the air too, on a jump to that place)
      if (j.ver !== st.ver) { j.ver = st.ver; j.t0 = G.time; } if (G.time - j.t0 > 3) { S.block[j.key] = G.time + 12; S.job = null; return out; }
      const h = st.hold[k]; if (h && h.op && h.op !== 'dig') { S.rel = 1; return out; } // (that hold is on something else)
      S.jobT = 0; out.act = out.jump = true; return out;
    }
    // work / chop / buy: stand there, face, then hold
    const at = goTo(S, p, j, out, j.kind === 'buy' ? 13 : j.kind === 'chop' ? 11 : 2.5); // (a pad works anywhere on it, a trunk 16 px either side)
    if (!at) { j.holding = false; return out; }
    S.jobT = 0;
    // a hold that gets nothing done (a block that won't go in, a zombie in the way): give up on it for a while
    const sig = st.ver + ':' + st.res.dirt + ':' + st.res.wood + ':' + st.res.stone + ':' + st.res.iron + ':' + st.coins + ':' + st.trees.map(t => t.wood).join('') + ':' + st.carry[k];
    if (sig !== S.sig || !j.holding) { S.sig = sig; S.sigT = G.time; }
    if (j.holding && G.time - S.sigT > 1.6) { S.rel = 2; S.block[j.key] = G.time + 6; S.job = null; S.planT = 0; return out; }
    if (j.kind === 'buy') {
      // buying is ▼ + hold on the pad
      out.down = true;
      if (!p.input.down) return out;
      const h = st.hold[k];
      if (j.c0 == null) j.c0 = st.coins;
      if (h && h.done) { S.paid += Math.max(0, j.c0 - st.coins); S.rel = 1; S.job = null; S.planT = 0; S.block[j.key] = G.time + (j.what === 'blast' || st.carry[k] ? 1.5 : 0.05); return out; } // (one thing after the other is bought without a walk in between)
      out.act = true; j.holding = true;
      if (h && h.t > 1.2) { S.block[j.key] = G.time + 6; S.job = null; S.rel = 2; }
      return out;
    }
    if (j.c0 == null) j.c0 = st.coins;
    // (shut in on a stall or at the heart, the game wants it right up against the wall: see wayOut)
    if (j.wall && M().room(p) && !M().wayOut(p)) { out.left = j.f < 0; out.right = j.f > 0; return out; }
    out.down = !!j.down;
    if (p.input.down !== !!j.down) return out; // (the game reads ▼ from the last step)
    const h = st.hold[k], tg = M().target(p, h && h.op); // (a dig that is under way goes on down)
    const good = j.kind === 'chop' ? tg.op === 'chop' : goodTarget(j.frame || S, st, j, tg, k);
    if (!good) {
      // done (or the hold would do something we don't want): let go and choose again
      if (j.key.startsWith('up:')) S.paid += Math.max(0, j.c0 - st.coins);
      if (j.key.startsWith('turret') && (cellAt(j.cell[0], j.cell[1]) || {}).k === 'turret') say(S, p, 'Turret up!', 1.6);
      if (h) S.rel = 1;
      S.job = null; S.planT = 0;
      if (!j.holding) S.block[j.key] = G.time + 3;
      return out;
    }
    if (h && h.op && h.op !== tg.op) { S.rel = 1; return out; } // a hold keeps its first kind of job: start a new one
    if (h && h.t > 6 && !h.op) { S.rel = 1; S.block[j.key] = G.time + 5; S.job = null; return out; }
    out.act = true; j.holding = true;
    return out;
  }
  // is the live target of a hold one we want for this job?
  function goodTarget(S, st, j, tg, pid) {
    if (!tg || !tg.op) return false;
    const c = cellAt(tg.x, tg.y);
    if (j.op === 'fix' || tg.op === 'fix') {
      if (tg.op !== 'fix' || !isPl(c)) return false;
      if (c.hp < c.max - 0.01) return true;
      const cost = M().payCost(st, c);
      if (!cost || !M().canPay(st, cost) || st.phase === 'wave') return false;
      // upgrades: only the planned ones
      return j.key.startsWith('up:') && tg.x === j.cell[0] && tg.y === j.cell[1];
    }
    if (st.carry[pid] && !((tg.op === 'dig' || tg.op === 'take') && j.key.startsWith('out'))) return tg.op === 'place' && j.key.startsWith('turret') && tg.x === j.cell[0] && tg.y === j.cell[1];
    const inPlan = (cells) => cells.some(q => RX(S, q[0]) === tg.x && q[1] === tg.y);
    if (tg.op === 'dig') {
      if (!isNat(c)) return false;
      if (j.key.startsWith('home') || j.key.startsWith('out') || j.key.startsWith('seam')) return tg.x === j.cell[0] && tg.y === j.cell[1];
      return inPlan(PLAN.deep) || inPlan(PLAN.more) || inPlan(PLAN.mine) || inPlan(PLAN.inner) || inPlan(PLAN.outer) || inPlan(PLAN.top) || (inPlan([PLAN.pit]) && pitWanted(S));
    }
    if (j.key.startsWith('home') || j.key.startsWith('out')) return tg.x === j.cell[0] && tg.y === j.cell[1];
    if (tg.op === 'place') return (tg.x === j.cell[0] && tg.y === j.cell[1]) || inPlan(PLAN.inner) || inPlan(PLAN.outer) || inPlan(PLAN.top) || floorHole(S, tg.x, tg.y);
    return false;
  }
  // a pillar jump under way: ▼, the button and jump held until the block is in (the game puts it in the lowest free cell)
  function airStep(S, st, p, out) {
    const a = S.air, t = G.time - a.t0;
    if (p.grounded && t > 0.12 + a.wait) { if (cellAt(a.x, a.r)) S.airTries[a.key] = 0; S.air = null; S.rel = 2; S.planT = 0; return {}; }
    if (t > 1.5) { S.air = null; S.rel = 2; return {}; }
    out.jump = t >= a.wait; out.down = true; out.act = !cellAt(a.x, a.r);
    if (out.act && t > ZF.holdBuild - 0.05 && !p.grounded) { const tg = M().target(p); if (tg.op === 'place' && (tg.x !== a.x || tg.y !== a.r)) out.act = false; } // (not there!)
    return out;
  }
  // nothing planned: stand still
  function idle(S, st, p, out) { if (st.phase === 'wave') opportunistic(S, st, p, out); return out; }
  // a zombie in the line of fire from right here: shoot (straight or low)
  function opportunistic(S, st, p, out) {
    if (st.cd[p.id] > 0 || !p.grounded || out.left || out.right) return;
    const s = shotFromHere(st, p);
    if (!s) return;
    if (p.input.down !== s.low) { out.down = s.low; return; }
    out.down = s.low; out.act = 'tap';
  }
})();
