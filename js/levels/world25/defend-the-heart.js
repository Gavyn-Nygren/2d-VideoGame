/* Pip & Bo - 25-1 Defend the Heart (rebuilt Dec 2026; mode 'zombiefort', team, World 25 Zombie Acres). Gavyn's idea and
   rules (Nov 2026):
   "One level based on zombie survival. The 2 players defend themselves from zombies coming from each side, in waves
   that get harder. Upgrade weapons and base throughout. A 5 minute grace period to build the base. Protect something
   in the center of your base or you lose. Incentives to build wide and tall. Zombies jump over a wall that's too short,
   their pathing tries to skip as many blocks as possible, and they dig up, down, left and right to reach the heart."
   And: 15-20 minutes on average; ENDLESS waves that get harder until you lose however good you are; not overly cartoony
   (some animated violence is fine, silly guns are fun too); building should feel natural; Terraria-like trees to chop
   (they don't block your path) and stone below the dirt; players must know every block tier and its durability; zombies
   knock you back and damage you; a short respawn near the centre of the base.

   THE FARM (zf-data.js: ZF) is 48 x 26 cells and the camera (camera() below) keeps both players, and in a wave the
   nearest trouble, in the picture. Dirt on top, stone under it with gold, iron and gems in it, three hollows, two of
   them with a chest, then bedrock. The Heart (ZF.heartMax HP) stands in the yard in front of the barn.
   - BLOCKS (shown on screen in build time and on the build cursor): Dirt 2 HP, Wood 5, Stone 10, Metal 20, Crystal 40,
     Turret 10; bedrock can't be dug.
   - ONE BUTTON, two uses: TAP the action to shoot the way you face (a shot turns by itself to a zombie in front, aim();
     hold down while tapping to shoot down at 45 degrees). HOLD it (ZF.holdBuild s) to work; it repeats every ZF.buildRep
     s, and one hold keeps doing the kind of job it started with, so holding never undoes itself. What a hold does (target()):
       - at a tree trunk: chop it (+1 wood a chop; it grows back after ZF.regrow s)
       - holding down on a pad: buy (Guns: YOUR next gun; Turret: a turret in your hands, placed like a block; by the
         heart: the HEART BLAST when it is full in a wave, else +ZF.repairHp HP)
       - on the ground: the column in front of your body, from your feet up 2 cells. Natural ground at your feet is dug
         (stone takes ZF.stoneHits hits); otherwise a block goes in the lowest empty cell, of your strongest material
         (iron, stone, wood, dirt). When all three are full, the hold fixes the lowest cracked block (free), else upgrades
         the lowest: dirt, wood, stone, metal (1 of the material, or coins when out of it), crystal and turret levels (coins).
         An upgrade paid in coins ends the hold.
       - holding down: the column below-front, 3 deep: digs, takes back one of your blocks, or fills a hole from the bottom
       - in the air: the cell under your feet (jump and hold to build a tower under you)
       - jump held under natural ground: digs upwards and climbs the shaft it makes, out at the top (shaft()), so nobody is
         ever stuck in a hole. A hero who is walled in all round, in a hole or in a closed room of any size, breaks out with down and
         the action at a wall (room(), shutIn(), wayOut())
     The two pass each other, and a turret on its bracket is in nobody's way (only the zombies have to knock it down).
     CLIMBING: jump at any wall, built or earth, and keep holding jump: up you go (ZF.climbV). The way in and out of a fort
     or a pit.
     Materials and coins are shared. Nothing can be built in the zombie lanes, on the pads or the 3 cells above them, in
     the heart or right on top of it, or above row ZF.ceilRow.
   - NOTHING FLOATS (zf-fall.js): a block needs a neighbour to hold it, and what loses its hold comes down in one piece.
     At an edge a hold builds a plank out at the height you stand on. A turret stands on a block, or a bracket holds it to
     a wall's side; shots fly past the team's own turrets. The old stones under the heart and the stalls can't be dug,
     nor the spur of bedrock they stand on; zombies climb its sides, so not even a pit all round keeps them out for ever.
   - ZOMBIES (zf-zombies.js) come from both edges, a new kind nearly every wave, a boss every ZF.bossEvery waves.
   - PLAYERS have ZF.playerHp; a hit hurts and knocks you back; at 0 you are back on your pad after ZF.respawn s.
   - FLOW: build time (5:00: a whole evening, the sun goes down with the clock), then a wave every night; between them a
     whole day passes in ZF.breakT s. Both by the heart holding down (still, not the action) start the next wave early. A
     plane drops a crate now and then. After each wave a FORT BONUS pays for how wide and how tall the fort is.
   - THE END: the heart at 0. It bursts, takes every zombie with it, and the sun comes up over the farm. Then the results:
     waves survived (best kept as 'zfwave:<recordName>'). Medals: ZF.medal waves.
   - When no person has pressed anything for ZF.idleAfter s, the zombies wait.
   MODES.zombiefort exposes helpers the computer brain reads. State in G.mst. Files: zf-data (numbers), zf-grid (ZFK: cells,
   ways), zf-zombies (ZFZ), this one (ZFG: players, building, waves), zf-scene / zf-tiles / zf-cast / zf-draw (paint). */
'use strict';

const ZFG = (() => {
  const K = ZFK, H0 = ZF.heart, { CO, RO, idx, cellAt, wallAt, setCell, mk, inHeart, isPad, isLane, HX, HY, playerBlock, natural } = K, held = ZFL.held;
  const recKey = () => 'zfwave:' + recordName(G.levelIndex);
  const fx = (st, o) => st.fx.push(o);

  /* ---------- prices ---------- */
  // what the next level of a block costs: { wood: 1 } ... or { coins: n }; null when it is the best there is
  function upCost(c) {
    if (c.k === 'turret') { const n = ZF.turrets[(c.lv || 0) + 1]; return n ? { coins: n.cost } : null; }
    const nx = ZF.kinds[c.k] && ZF.kinds[c.k].next; if (!nx) return null;
    return nx === 'crystal' ? { coins: ZF.kinds.crystal.coins } : nx === 'metal' ? { iron: 1 } : { [nx]: 1 };
  }
  // the coin price of an upgrade when the team is out of the material
  const coinAlt = c => { const nx = ZF.kinds[c.k] && ZF.kinds[c.k].next; return nx === 'metal' ? { coins: ZF.kinds.metal.coins } : ZF.upCoins[nx] ? { coins: ZF.upCoins[nx] } : null; };
  const canPay = (st, c) => Object.entries(c).every(([k, n]) => (k === 'coins' ? st.coins : st.res[k]) >= n);
  const pay = (st, c) => { for (const [k, n] of Object.entries(c)) { if (k === 'coins') st.coins -= n; else st.res[k] -= n; } };
  // what an upgrade will actually cost now: the material if you have it, else coins
  const payCost = (st, cell) => { const c = upCost(cell); if (!c) return null; const a = coinAlt(cell); return !canPay(st, c) && a && canPay(st, a) ? a : c; };
  const costWords = c => Object.entries(c).map(([k, n]) => n + ' ' + k).join(', ');

  /* ---------- trees ---------- */
  // a tree stands only while the ground under it is still there and the trunk cell is open; dig that ground away and it falls
  const treeUp = t => t.wood > 0 && !cellAt(t.col, t.row) && !!cellAt(t.col, t.row + 1);
  function topple(st, t) {
    const x = t.col * T + 15, near = G.players.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
    st.res.wood += t.wood; st.stats.wood[near.id] += t.wood; st.got(near.id, 'wood', t.wood, x, t.row * T);
    t.wood = 0; t.regrowT = ZF.regrow; t.fall = 0.9; t.fallDir = t.col < H0.c0 ? -1 : 1; fx(st, { k: 'chop', x, y: t.row * T + 20, f: t.fallDir, tree: t }); Sfx.play('zombiefortTimber');
  }
  function treesTick(st, dt) {
    for (const t of st.trees) {
      t.shake = Math.max(0, t.shake - dt); if (t.fall > 0) t.fall = Math.max(0, t.fall - dt); if (t.grow < 1) t.grow = Math.min(1, t.grow + dt / 1.5);
      if (t.wood > 0) { if (!cellAt(t.col, t.row + 1) && !cellAt(t.col, t.row)) topple(st, t); continue; }
      t.regrowT -= dt;
      if (t.regrowT <= 0 && !cellAt(t.col, t.row) && cellAt(t.col, t.row + 1)) { t.wood = ZF.treeWood; t.grow = 0; }
    }
  }

  /* ---------- players: work ---------- */
  // the closed room round cell `at`, as the list of its free cells: walls, earth or a roof on every side, so there is no way
  // out without taking a block away; null when it leads to the open sky
  function closed(at) {
    const r = [at], seen = new Set(r);
    for (let i = 0; i < r.length; i++) {
      const x = r[i] % CO, y = (r[i] / CO) | 0; if (y <= ZF.ceilRow || x < 1 || x >= CO - 1) return null;
      for (const n of [x - 1 + y * CO, x + 1 + y * CO, x + (y - 1) * CO, x + (y + 1) * CO]) if (!seen.has(n) && !wallAt(n % CO, (n / CO) | 0)) { seen.add(n); r.push(n); }
    }
    return r;
  }
  // the one a hero stands in, and the one the heart stands in (looked up again when he has moved on or a block has changed)
  const rooms = [{}, {}, {}], heartCell = H0.r1 * CO + H0.c0;
  function roomOf(k, at) {
    const st = G.mst, q = rooms[k]; if (q.st !== st || q.at !== at || q.ver !== st.ver) rooms[k] = { st, at, ver: st.ver, r: closed(at) };
    return rooms[k].r;
  }
  const room = p => roomOf(p.id, Math.floor((p.y + p.h - 1) / T) * CO + Math.floor((p.x + p.w / 2) / T)), heartRoom = () => roomOf(2, heartCell);
  // walled in
  const shutIn = p => !!room(p);
  // is this hero shut in together with the heart?
  const withHeart = p => { const r = heartRoom() && room(p); return !!r && r.includes(heartCell); };
  // (earth only in a small hole; in a wide cave jump and the action lead up through it)
  // ... and the block to take away then: the one in front, or the one overhead
  function wayOut(p) {
    const cx = p.x + p.w / 2, col = Math.floor(cx / T), feet = Math.floor((p.y + p.h - 1) / T), fx = p.face > 0 ? Math.ceil((p.x + p.w - 0.01) / T) : Math.floor((p.x + 0.01) / T) - 1;
    // (on a stall or at the heart, where the same hold buys: only right up against the wall)
    if (feet === ZF.pads.row && (isPad(col, feet) || inHeart(col, feet)) && (p.face > 0 ? fx * T - p.x - p.w : p.x - (fx + 1) * T) > 3) return null;
    for (const [x, y] of [[fx, feet], [col, feet - 1]]) { const c = wallAt(x, y); if (playerBlock(c)) return { op: 'take', x, y, out: true }; if (natural(c) && !isLane(x) && (room(p).length < 14 || room(p)[0] < ZF.ground * CO)) return { op: 'dig', x, y, out: true }; }
    return null;
  }
  // what a hold of the action would do right now: { op: 'place'|'dig'|'take'|'fix'|'buy'|'chop'|null, x, y, ... }
  // (op null may carry `why`, said when the hold comes due; lock: the kind of job a running hold started with)
  const cracked = c => playerBlock(c) && c.hp < c.max - 0.01;
  function target(p, lock) {
    if (!p.alive) return { op: null };
    const st = G.mst, cxp = p.x + p.w / 2, col = Math.floor(cxp / T), feet = Math.floor((p.y + p.h - 1) / T), f = p.face;
    const free = p.grounded && p.input.down && shutIn(p) && wayOut(p); if (free) return free;
    if (p.grounded && p.input.down && feet === ZF.pads.row) {
      if (col === ZF.pads.guns) return { op: 'buy', what: 'gun', x: col, y: feet };
      if (col === ZF.pads.turret) return { op: 'buy', what: 'turret', x: col, y: feet };
      if (col >= H0.c0 && col <= H0.c1) return { op: 'buy', what: 'heart', x: col, y: feet };
    }
    // with jump held, below the ground with earth overhead: dig up (far: a hop away still, see shaft())
    if (p.input.jump && !p.input.down) {
      const y = Math.floor((p.y - 6) / T), h = st.hold[p.id], c = y >= 0 && y < feet ? cellAt(col, y) : null; if (natural(c) && !isLane(col)) return { op: 'dig', x: col, y, up: true };
      if (feet >= ZF.ground && !isLane(col) && (!lock || lock === 'dig')) for (let r = y; r >= Math.max(0, y - 3); r--) { const q = wallAt(col, r); if (q) { if (natural(q)) return { op: 'dig', x: col, y: r, up: true, far: true }; break; } }
      if (h && h.up) return { op: null };
    }
    // the cell column just in front of your body (not the one you overlap)
    const fx = f > 0 ? Math.ceil((p.x + p.w - 0.01) / T) : Math.floor((p.x + 0.01) / T) - 1; // (0.01: the same inset moveX/moveY use)
    if (p.grounded && !p.input.down) {
      // a tree you stand at, or one right in front of you (unless the block in front needs fixing)
      let t = st.trees.find(q => q.row === feet && treeUp(q) && Math.abs(cxp - (q.col * T + T / 2)) < 16);
      if (!t && !cracked(cellAt(fx, feet))) t = st.trees.find(q => q.row === feet && treeUp(q) && q.col === fx);
      if (t) return { op: 'chop', tree: t, x: t.col, y: feet };
    }
    // in the air: a block under your feet, or one lower when there is nothing yet to hold it; holding down, the lowest
    // that is free, up to 3 below (so jump, down and hold builds a tower under you)
    if (!p.grounded && p.input.down) { let y = feet + 1; if (y >= RO || cellAt(col, y)) return { op: null }; while (y < feet + 3 && y + 1 < RO && !cellAt(col, y + 1)) y++; while (y > feet && !held(col, y)) y--; return y > feet ? { op: 'place', x: col, y, under: true } : { op: null }; }
    if (!p.grounded) { for (const y of [feet + 1, feet + 2]) if (y < RO && !cellAt(col, y) && held(col, y)) return { op: 'place', x: col, y, under: true }; return { op: null }; }
    if (fx < 0 || fx >= CO || isLane(fx)) return { op: null, why: 'The zombies’ side!' };
    if (p.input.down) {
      // the column below-front, 3 deep: dig natural ground out (a dig hold goes on down), take back one of your
      // blocks, or fill a hole from the bottom up
      if (lock === 'dig') for (let y = feet + 1; y <= feet + 3 && y < RO; y++) { const c = cellAt(fx, y); if (!c) continue; if (natural(c)) return { op: 'dig', x: fx, y }; break; }
      const c1 = cellAt(fx, feet + 1);
      if (c1) return natural(c1) ? { op: 'dig', x: fx, y: feet + 1 } : c1.k === 'bed' ? { op: null, why: 'Too hard to dig!' } : { op: 'take', x: fx, y: feet + 1 };
      let y = feet + 1;
      while (y < feet + 3 && y + 1 < RO && !cellAt(fx, y + 1)) y++;
      while (y > feet + 1 && !held(fx, y)) y--;
      return held(fx, y) ? { op: 'place', x: fx, y } : { op: null, why: 'Nothing to hold it!' };
    }
    if (natural(cellAt(fx, feet))) return { op: 'dig', x: fx, y: feet };
    // the lowest empty cell that has something to hold it; at an edge, a plank out at the height you stand on
    let gap = false; for (let y = feet; y >= feet - 2; y--) if (!cellAt(fx, y)) { if (held(fx, y)) return { op: 'place', x: fx, y }; gap = true; }
    if (gap) return !cellAt(fx, feet + 1) && held(fx, feet + 1) ? { op: 'place', x: fx, y: feet + 1 } : { op: null, why: 'Nothing to hold it!' };
    // the wall in front is full: fix the lowest cracked block first, then upgrade the lowest one that can be
    for (let y = feet; y >= feet - 2; y--) if (cracked(cellAt(fx, y))) return { op: 'fix', x: fx, y };
    for (let y = feet; y >= feet - 2; y--) { const c = cellAt(fx, y); if (playerBlock(c) && upCost(c)) return { op: 'fix', x: fx, y }; }
    return { op: 'fix', x: fx, y: feet };
  }
  // the material a new block is made of: the strongest the team has (a turret in your hands goes first)
  const material = (st, p) => (st.carry[p.id] ? 'turret' : st.res.iron > 0 ? 'metal' : st.res.stone > 0 ? 'stone' : st.res.wood > 0 ? 'wood' : st.res.dirt > 0 ? 'dirt' : null);
  const resOf = k => (k === 'metal' ? 'iron' : k);
  // can a block go in this cell? null, or a short reason
  function canPlace(x, y, m) {
    if (x < 0 || x >= CO || y < ZF.ceilRow || y >= ZF.bedRow) return 'Too high!';
    if (isLane(x)) return 'The zombies’ side!';
    if (inHeart(x, y) || isPad(x, y) || (x >= H0.c0 && x <= H0.c1 && y === H0.r0 - 1) || G.mst.chests.some(b => b.x === x && Math.floor(b.y) === y)) return 'Not there!';
    if ((x === ZF.pads.guns || x === ZF.pads.turret) && y >= ZF.pads.row - 3 && y < ZF.pads.row) return 'Keep the pad clear!';
    if (cellAt(x, y)) return 'Full!';
    if (!held(x, y)) return 'Nothing to hold it!';
    // a pad always keeps one side you can jump out over: the walls next to it are not both taller than 3
    for (const pc of [ZF.pads.guns, ZF.pads.turret]) {
      if (Math.abs(x - pc) !== 1 || y > ZF.pads.row - 3 || y < ZF.pads.row - 4) continue;
      const ox = 2 * pc - x;
      if (cellAt(ox, ZF.pads.row - 3) || cellAt(ox, ZF.pads.row - 4)) return 'Keep the pad clear!';
    }
    if (G.mst.trees.some(t => t.col === x && t.row === y && treeUp(t))) return 'Chop the tree first!';
    const rx = x * T, ry = y * T;
    if (m !== 'turret') for (const q of G.players) if (q.alive && rectHit(q, rx + 0.01, ry + 0.01, T - 0.02, T - 0.02)) return 'In the way!'; // (0.01, as moveX/moveY: a block never goes in overlapping a body)
    for (const z of G.mst.zs) {
      if (z.hp <= 0 || z.hid) continue;
      if (!z.boss && z.kind !== 'crow') { if (z.cx === x && z.cy === y) return 'Zombie!'; if (z.act && z.act.type === 'move' && z.act.tx === x && z.act.ty === y) return 'Zombie!'; }
      const r = ZFZ.rect(z);
      if (rx + 2 < r.x + r.w && rx + T - 2 > r.x && ry + 2 < r.y + r.h && ry + T - 2 > r.y) return 'Zombie!';
    }
    return null;
  }
  function doHold(st, p, tg, op) {
    const s = st.stats, k = p.id;
    if (tg.op !== op || tg.far) return false;
    st.swing[k] = 1;
    if (op === 'chop') {
      const t = tg.tree;
      if (!treeUp(t)) return false;
      t.wood--; t.shake = 0.3; st.res.wood++; s.wood[k]++; st.got(k, 'wood', 1, t.col * T + 15, t.row * T);
      fx(st, { k: 'chop', x: t.col * T + 15, y: t.row * T + 12, f: p.face, tree: t });
      Sfx.play('zombiefortChop', k);
      if (t.wood <= 0) { t.regrowT = ZF.regrow; t.fall = 0.9; t.fallDir = p.face; news(st, 'Timber! It grows back in ' + ZF.regrow + ' s'); Sfx.play('zombiefortTimber'); }
      return true;
    }
    if (op === 'dig') {
      const c = cellAt(tg.x, tg.y);
      if (!natural(c) || isLane(tg.x)) return false;
      if (c.k === 'stone' && ++c.mine < ZF.stoneHits) { c.hit = 0.2; Sfx.play('zombiefortMine', k); fx(st, { k: 'chip', x: tg.x, y: tg.y, kind: 'stone', f: -p.face }); return true; }
      setCell(tg.x, tg.y, null);
      st.res[c.k]++; s.dug[k]++; st.got(k, c.k, 1, tg.x * T + 15, tg.y * T + 8);
      fx(st, { k: 'break', x: tg.x, y: tg.y, kind: c.k, dig: true });
      if (c.ore) {
        const g = ZF.oreGives[c.ore]; ZFE.gleam(tg.x * T + 15, tg.y * T + 12, 14);
        if (g.coins) { st.coins += g.coins; s.coins += g.coins; st.got(k, 'coins', g.coins, tg.x * T + 15, tg.y * T - 10); }
        if (g.iron) { st.res.iron += g.iron; st.got(k, 'iron', g.iron, tg.x * T + 15, tg.y * T - 10); }
        if (g.gem) { st.charge = Math.min(blastNeed(st), st.charge + 8); news(st, 'A heart gem! It fills the heart blast'); for (let i = 0; i < 6; i++) st.sparks.push({ x: tg.x * T + 15, y: tg.y * T + 15, t: -i * 0.07, vx: 0, vy: -90 }); }
        Sfx.play('zombiefortOre', k);
      } else Sfx.play(c.k === 'stone' ? 'zombiefortMine' : 'zombiefortDig', k);
      return true;
    }
    if (op === 'take') {
      const c = cellAt(tg.x, tg.y);
      if (!playerBlock(c)) return false;
      if (c.k === 'turret') {
        if (st.carry[k]) { say(st, p, 'Your hands are full!'); return false; }
        st.carry[k] = { lv: c.lv || 0 };
      } else st.res[c.k === 'crystal' ? 'iron' : resOf(c.k)]++;
      setCell(tg.x, tg.y, null);
      fx(st, { k: 'break', x: tg.x, y: tg.y, kind: c.k, dig: true });
      Sfx.play('zombiefortDig', k);
      return 'stop'; // one block back per hold
    }
    if (op === 'place') {
      const why = canPlace(tg.x, tg.y, material(st, p));
      if (why) { if (why !== 'In the way!' || !tg.under) say(st, p, why); return false; }
      const m = material(st, p);
      if (!m) { say(st, p, 'Nothing to build with! Dig or chop'); return false; }
      const c = mk(m, k); c.born = G.clock;
      if (m === 'turret') { c.lv = st.carry[k].lv || 0; st.carry[k] = null; c.cd = 0.5; news(st, NAMES[k] + ' set up a turret!'); }
      else st.res[resOf(m)]--;
      setCell(tg.x, tg.y, c);
      s.built[k]++;
      fx(st, { k: 'place', x: tg.x, y: tg.y, kind: m });
      Sfx.play(m === 'metal' || m === 'turret' ? 'zombiefortClank' : 'zombiefortPlace', k);
      return true;
    }
    if (op === 'fix') {
      const c = cellAt(tg.x, tg.y);
      if (!playerBlock(c)) return false;
      if (cracked(c)) { c.hp = c.max; st.ver++; Sfx.play('zombiefortHammer', k); s.fixed[k]++; fx(st, { k: 'fix', x: tg.x, y: tg.y }); return true; }
      const cost = payCost(st, c);
      if (!cost) { say(st, p, c.k === 'turret' ? 'The best turret there is!' : 'Crystal is the strongest!'); return false; }
      if (!canPay(st, cost)) { const a = coinAlt(c); say(st, p, 'Upgrade: ' + costWords(upCost(c)) + (a ? ' or ' + costWords(a) : '')); return false; }
      pay(st, cost);
      if (c.k === 'turret') { c.lv = (c.lv || 0) + 1; st.touched.push(idx(tg.x, tg.y)); news(st, 'Turret level ' + (c.lv + 1) + '!'); }
      else { c.k = ZF.kinds[c.k].next; c.hp = c.max = ZF.kinds[c.k].hp; c.mine = 0; st.ver++; st.touched.push(idx(tg.x, tg.y)); }
      c.born = G.clock; s.upgraded[k]++; fx(st, { k: 'up', x: tg.x, y: tg.y, kind: c.k }); Sfx.play('zombiefortUp', k);
      return cost.coins ? 'stop' : true; // an upgrade that cost coins ends the hold, so one hold can't spend them all
    }
    if (op === 'buy') return buy(st, p, tg.what);
    return false;
  }
  function buy(st, p, what) {
    const k = p.id, s = st.stats;
    if (what === 'gun') {
      const lv = st.gun[k];
      if (lv >= ZF.guns.length - 1) { say(st, p, 'You have the best gun!'); return false; }
      const cost = ZF.gunCost[lv + 1];
      if (st.coins < cost) { say(st, p, ZF.guns[lv + 1].name + ' costs ' + cost + ' coins'); return false; }
      st.coins -= cost; st.gun[k] = lv + 1; st.newGun[k] = 1.4;
      news(st, NAMES[k] + ' got the ' + ZF.guns[lv + 1].name + '!');
    } else if (what === 'turret') {
      if (st.carry[k]) { say(st, p, 'Place your turret first'); return false; }
      if (turretCount(st) + (st.carry[0] ? 1 : 0) + (st.carry[1] ? 1 : 0) >= ZF.turretMax) return betterTurret(st, p);
      if (st.coins < ZF.turretCost) { say(st, p, 'A turret costs ' + ZF.turretCost + ' coins'); return false; }
      st.coins -= ZF.turretCost; st.carry[k] = { lv: 0 };
      news(st, NAMES[k] + ' has a turret. Place it like a block');
    } else {
      if (st.phase === 'wave' && st.charge >= blastNeed(st)) { blast(st, p); return true; }
      if (st.heart >= ZF.heartMax - 0.5) { say(st, p, 'The heart is full!'); return false; }
      if (st.coins < ZF.repairCost) { say(st, p, 'Healing costs ' + ZF.repairCost + ' coins'); return false; }
      st.coins -= ZF.repairCost; st.heart = Math.min(ZF.heartMax, st.heart + ZF.repairHp); st.heartWarned = st.heart < 40;
      news(st, 'The heart is healed: +' + ZF.repairHp + ' HP'); ZFE.ring(HX, HY - 44, 60, '#eba9b8', 0.5, 4);
    }
    s.bought[k]++;
    Sfx.play('zombiefortBuy', k);
    burst(p.x + p.w / 2, p.y, C.gold, 12);
    return true;
  }
  // all the turrets there may be are up: the pad makes the weakest one better
  function betterTurret(st, p) {
    let i = -1; st.cell.forEach((c, k) => { if (c && c.k === 'turret' && (c.lv || 0) < ZF.turrets.length - 1 && (i < 0 || (c.lv || 0) < (st.cell[i].lv || 0))) i = k; });
    if (i < 0) { say(st, p, 'All turrets are the best!'); return false; }
    const c = st.cell[i], cost = ZF.turrets[(c.lv || 0) + 1].cost;
    if (st.coins < cost) { say(st, p, 'A better turret costs ' + cost + ' coins'); return false; }
    st.coins -= cost; c.lv = (c.lv || 0) + 1; c.born = G.clock; st.touched.push(i); st.stats.upgraded[p.id]++; fx(st, { k: 'up', x: i % CO, y: (i / CO) | 0, kind: 'turret' });
    news(st, 'Turret level ' + (c.lv + 1) + '!'); Sfx.play('zombiefortUp', p.id); return true;
  }
  const turretCount = st => st.cell.reduce((n, c) => n + (c && c.k === 'turret' ? 1 : 0), 0);
  function say(st, p, s) { const b = st.say[p.id]; if (b && b.s === s && b.t < 1) return; st.say[p.id] = { s, t: 0 }; Sfx.play('zombiefortNo', p.id); }
  function news(st, s) { st.news = { s, t: 0 }; }
  // the little "+3" where something was earned. Several of a kind on one spot become one number that grows; another kind goes above
  function pop(st, x, y, n, what = 'coins') {
    const at = q => q.y - 26 * (1 - Math.pow(1 - q.t, 2)), near = st.pops.filter(q => q.t < 0.8 && Math.abs(q.x - x) < 44), same = near.find(q => q.what === what && Math.abs(at(q) - y) < 40);
    if (same) { same.n += n; same.s = '+' + same.n; same.y = at(same); same.t = 0; return; }
    for (let k = 0; k < 5; k++) { const q = near.find(o => Math.abs(at(o) - y) < 16); if (!q) break; y = at(q) - 17; } st.pops.push({ x, y, t: 0, n, s: '+' + n, what });
  }

  // heroes climb: in the air, against a wall of blocks or earth, for as long as the jump is held. No pit is a trap
  function climb(st, p) {
    const k = p.id, d = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), was = st.climb[k]; st.climb[k] = 0;
    if (!p.alive || p.grounded || !d || !p.input.jump || p.stun > 0) return;
    const x = Math.floor((d > 0 ? p.x + p.w + 2 : p.x - 2) / T), on = y => !!wallAt(x, Math.floor(y / T));
    if (!on(p.y + p.h - 1) && !on(p.y + 5)) return;
    if (p.vy > -ZF.climbV) p.vy = -ZF.climbV; st.climb[k] = was + DT; if (was > 0.25) st.did[k].climb = true;
  }
  // up through the earth, jump and the action held (h.up): a hop to the ceiling, then up behind the pick, braced against
  // the sides of the shaft it makes, and out at the top with a jump to the side (the way pressed, else towards the heart)
  function shaft(st, p) {
    const k = p.id, h = st.hold[k], e = st.exit[k], was = st.shaft[k], steer = p.input.left || p.input.right; st.shaft[k] = 0;
    if (e) { if ((e.t -= DT) <= 0 || (p.grounded && e.t < 0.4) || p.stun > 0) st.exit[k] = null; else if (!steer) p.vx = e.d * 130; }
    if (!h || !h.up || h.done || !p.input.jump || p.input.down || p.stun > 0) return;
    const cx = p.x + p.w / 2, col = Math.floor(cx / T), head = Math.floor((p.y - 6) / T), rows = [Math.floor((p.y + 2) / T), Math.floor((p.y + p.h - 1) / T)], off = col * T + T / 2 - cx, roof = wallAt(col, head);
    if (!steer) p.x += clamp(off, -70 * DT, 70 * DT);   // (under the middle of the hole)
    if (natural(roof) || (!roof && rows.some(y => wallAt(col - 1, y) || wallAt(col + 1, y)))) { if (p.vy > -ZF.climbV) p.vy = -ZF.climbV; st.shaft[k] = was + DT; return; }
    let r = head; while (r > head - 4 && r > 0 && !wallAt(col, r)) r--;
    if (natural(wallAt(col, r))) { if (p.grounded) p.pendingJump = true; else if (was > 0) p.vy = -PHYS.jumpV; return; }   // (a cave: hop on to its ceiling)
    if (was > 0) { const d = steer ? (p.input.right ? 1 : -1) : Math.sign(HX - cx) || 1, free = q => !wallAt(col + q, rows[1]); p.vy = -430; st.exit[k] = { t: 0.5, d: free(d) || steer ? d : -d }; h.done = true; }
  }

  /* ---------- the heart: blast, hits, the end ---------- */
  const blastNeed = st => ZF.blast.need + st.blasts * ZF.blast.more;
  function blast(st, p) {
    st.blasts++; st.charge = 0; st.blast = { r: 0, hit: new Set(), by: p.id };
    fxShake(0.35); hitStop(0.09); Cam.punch(0.08); Lumen.flash('#ffc0d8', 0.5); Sfx.play('zombiefortBlast'); news(st, 'Heart blast!');
  }
  function blastTick(st, dt) {
    const b = st.blast; if (!b) return;
    b.r += dt * 760;
    for (const z of st.zs) if (z.hp > 0 && !b.hit.has(z.id) && !z.hid && Math.hypot(z.px - HX, ZFZ.mid(z) - HY + 34) < b.r) {
      b.hit.add(z.id); ZFZ.hurt(st, z, (z.boss ? 1.6 : 1) * ZF.blast.dmg * st.spec.hpK, b.by, z.px > HX ? 0 : Math.PI, 1.8); if (!z.boss) z.stagger = ZF.blast.stun;
    }
    if (b.r > ZF.blast.r) st.blast = null;
  }
  function heartHit(st, dmg, z) {
    if (st.phase !== 'wave') return;
    // (in the first waves it holds out for a while, however many are at it: time to run and help)
    if (st.wave <= ZF.toughHeart.waves) { dmg = Math.min(dmg, st.bite); st.bite -= dmg; if (dmg <= 0) return; }
    st.heart = Math.max(0, st.heart - dmg); st.heartBy = z || st.heartBy;
    if (st.heartFlash <= 0) st.heartFlash = 0.3; // a blink now and then while it's being hit, not solid white
    if ((st.heartSfx -= DT) <= 0) { st.heartSfx = 0.5; Sfx.play('zombiefortHeart'); ZFE.bits(HX, HY - 44, 'crystal', 1, 120, 0, { s: 0.6, life: 4 }); }
    if (!st.heartWarned && st.heart < 40) { st.heartWarned = true; news(st, 'The heart is in danger!'); }
    if (st.heart <= 0) gameOver(st);
  }

  /* ---------- shooting ---------- */
  // where a shot from (x, y) facing f would go: the angle (in front, down is +) and the zombie it turns to, if any
  function aim(x, y, f, low, range) {
    const st = G.mst, base = low ? Math.PI / 4 : 0, wide = low ? ZF.aimLow : ZF.aim; let best = null, bs = Infinity;
    for (const z of st.zs) {
      if (z.hp <= 0 || z.hid) continue;
      const zy = ZFZ.mid(z), dx = (z.px - x) * f, dy = zy - y, d = Math.hypot(dx, dy);
      if (dx < -6 || d > range + 14) continue;
      const a = Math.atan2(dy, Math.max(1, dx)), off = Math.abs(a - base);
      if (off > wide) continue;
      const s = d + off * 150;
      if (s < bs && K.lineClear(x, y, z.px, zy)) { bs = s; best = { a, z, d }; }
    }
    return best || { a: base, z: null };
  }
  const muzzle = p => ({ x: p.x + p.w / 2 + p.face * 8, y: p.y + 11 });
  const rangeOf = g => (g.reach || (g.kind === 'chicken' ? 420 : g.v * g.life));
  function fire(st, p, inBurst) {
    const k = p.id, g = ZF.guns[st.gun[k]], f = p.face, low = p.input.down, m = muzzle(p), t = aim(m.x, m.y, f, low, rangeOf(g)), n = g.pellets || 1;
    st.aimA[k] = t.a; st.recoil[k] = 1; st.lastShot[k] = G.clock; st.muz[k] = { t: 0.07, a: t.a };
    if (g.kind === 'storm') zap(st, p, g, m, t);
    else if (g.kind === 'chicken') st.chicks.push({ x: m.x, y: m.y, vx: g.v * f * Math.cos(t.a), vy: -190 + Math.sin(t.a) * 300, f, t: 0, by: k });
    else for (let i = 0; i < n; i++) {
      const a = t.a + (n > 1 ? (i / (n - 1) - 0.5) * g.spread : 0) + (g.jitter ? (Math.random() - 0.5) * g.jitter : 0);
      st.shots.push({ x: m.x + f * 6, y: m.y, vx: Math.cos(a) * g.v * f, vy: Math.sin(a) * g.v, dmg: g.dmg, kind: g.kind, splash: g.splash || 0, pierce: !!g.pierce, life: g.life, by: k, hit: [] });
    }
    if (!inBurst) { st.cd[k] = g.cd; st.stats.shots[k]++; if (g.burst) st.burst[k] = { n: g.burst - 1, t: g.gap }; }
    fx(st, { k: 'muzzle', id: k, x: m.x + f * 14 * Math.cos(t.a), y: m.y + 14 * Math.sin(t.a), a: f > 0 ? t.a : Math.PI - t.a, kind: g.kind });
    Sfx.play(g.kind === 'rocket' ? 'zombiefortRocket' : g.kind === 'laser' ? 'zombiefortLaser' : g.kind === 'pellet' ? 'zombiefortShotgun' : g.kind === 'storm' ? 'zombiefortZap' : g.kind === 'chicken' ? 'zombiefortCluck' : 'zombiefortShoot', k);
  }
  function zap(st, p, g, m, t) { // lightning: to the first zombie, then from one to the next
    const pts = [[m.x + p.face * 12, m.y]], done = new Set(); let z = t.z, dmg = g.dmg;
    if (!z) pts.push([m.x + p.face * Math.cos(t.a) * 150, m.y + Math.sin(t.a) * 150]);
    for (let i = 0; z && i < g.chain; i++) {
      done.add(z.id); const x = z.px, y = ZFZ.mid(z); pts.push([x, y]); ZFZ.hurt(st, z, dmg, p.id, p.face > 0 ? 0 : Math.PI, 0.6); dmg *= 0.86;
      let nx = null, nd = g.hop; for (const q of st.zs) if (q.hp > 0 && !q.hid && !done.has(q.id)) { const d = Math.hypot(q.px - x, ZFZ.mid(q) - y); if (d < nd && K.lineClear(x, y, q.px, ZFZ.mid(q))) { nd = d; nx = q; } }
      z = nx;
    }
    st.bolts.push({ pts, t: 0 });
  }
  function shotsTick(st, dt) {
    for (let i = st.shots.length - 1; i >= 0; i--) {
      const d = st.shots[i];
      d.life -= dt;
      if (d.homing) { const z = st.zs.find(q => q.id === d.homing && q.hp > 0 && !q.hid); if (z) { const a = Math.atan2(ZFZ.mid(z) - d.y, z.px - d.x), sp = Math.hypot(d.vx, d.vy); d.vx = Math.cos(a) * sp; d.vy = Math.sin(a) * sp; } }
      if (d.kind === 'rocket' && Math.random() < dt * 60) ZFE.puff(d.x, d.y, 1, 'smoke', 6);
      const nx = d.x + d.vx * dt, ny = d.y + d.vy * dt, ang = Math.atan2(d.vy, d.vx);
      let gone = d.life <= 0 || nx < -20 || nx > ZF.W + 20 || ny > ZF.H || ny < -200;
      if (gone && d.splash && d.life <= 0) splash(st, d, d.x, d.y);
      const wall = !gone && !d.ghost && cellAt(Math.floor(nx / T), Math.floor(ny / T));
      if (wall && wall.k !== 'turret') { gone = true; fx(st, { k: 'wall', x: nx, y: ny, a: ang, kind: d.kind }); if (d.splash) splash(st, d, nx, ny); }
      d.x = nx; d.y = ny;
      if (!gone) for (const z of st.zs) {
        if (z.hp <= 0 || z.hid || d.hit.includes(z.id)) continue;
        const r = ZFZ.rect(z);
        if (d.x > r.x - 5 && d.x < r.x + r.w + 5 && d.y > r.y - 5 && d.y < r.y + r.h + 5) {
          d.hit.push(z.id);
          if (d.splash) splash(st, d, d.x, d.y); else ZFZ.hurt(st, z, d.dmg, d.by, ang, d.kind === 'pellet' ? 0.7 : 0.5);
          if (!d.pierce) { gone = true; break; }
        }
      }
      if (gone) st.shots.splice(i, 1);
    }
  }
  function splash(st, d, x, y) {
    if (d.splashed) return; d.splashed = true; let n = 0;
    for (const z of st.zs) if (z.hp > 0 && !z.hid && Math.hypot(z.px - x, ZFZ.mid(z) - y) < d.splash + (z.boss ? 30 : 12)) { ZFZ.hurt(st, z, d.dmg, d.by, Math.atan2(ZFZ.mid(z) - y - 10, z.px - x), 1.5); if (z.hp <= 0) n++; }
    ZFE.burst(x, y, d.splash / 95); fx(st, { k: 'scorch', x, y }); Sfx.play('zombiefortBoom');
    if (n > 3) FX.word(n + ' at once!', x, y - 40, '#f3cf86', 22);
  }
  // the chicken cannon's chickens run along the ground at the nearest zombie, hop up blocks, and go off
  function chicksTick(st, dt) {
    for (let i = st.chicks.length - 1; i >= 0; i--) {
      const c = st.chicks[i]; c.t += dt; c.vy += 1200 * dt;
      let near = null, nd = 260; for (const z of st.zs) if (z.hp > 0 && !z.hid) { const d = Math.hypot(z.px - c.x, ZFZ.mid(z) - c.y); if (d < nd) { nd = d; near = z; } }
      const solid = (x, y) => K.zSolid(Math.floor(x / T), Math.floor(y / T)), on = solid(c.x, c.y + 11);
      if (on && c.vy >= 0) { c.vy = 0; c.y = Math.floor((c.y + 11) / T) * T - 10; if (near) c.f = near.px > c.x ? 1 : -1; c.vx = c.f * 250; if (solid(c.x + c.f * 14, c.y) || (near && ZFZ.mid(near) < c.y - 34 && Math.random() < dt * 6)) c.vy = -520; }
      const nx = c.x + c.vx * dt; if (!solid(nx + c.f * 8, c.y)) c.x = nx; c.y += c.vy * dt; if (c.vy < 0 && solid(c.x, c.y - 10)) c.vy = 0;
      if (nd < 28 || c.t > 4.2 || c.x < -10 || c.x > ZF.W + 10) { st.chicks.splice(i, 1); const g = ZF.guns[6]; splash(st, { splash: g.splash, dmg: g.dmg, by: c.by }, c.x, c.y); fx(st, { k: 'feathers', x: c.x, y: c.y }); }
    }
  }
  function turretsTick(st, dt) {
    for (let i = 0; i < st.cell.length; i++) {
      const c = st.cell[i];
      if (!c || c.k !== 'turret') continue;
      const L = ZF.turrets[c.lv || 0]; c.cd = (c.cd || 0) - dt; c.rec = Math.max(0, (c.rec || 0) - dt * 6);
      const tx = i % CO, ty = (i / CO) | 0, x = tx * T + T / 2, y = ty * T + 8; let best = null, bd = ZF.turretRange;
      if (c.cd > 0.2) continue;
      for (const z of st.zs) { if (z.hp <= 0 || z.hid) continue; const d = Math.hypot(z.px - x, ZFZ.mid(z) - y); if (d < bd && K.lineClear(x, y, z.px, ZFZ.mid(z), true, tx, ty)) { bd = d; best = z; } }
      if (!best) continue;
      c.aim = Math.atan2(ZFZ.mid(best) - y, best.px - x);
      if (c.cd > 0) continue;
      c.cd = L.cd; c.rec = 1;
      st.shots.push({ x: x + Math.cos(c.aim) * 16, y: y + Math.sin(c.aim) * 16, vx: Math.cos(c.aim) * 760, vy: Math.sin(c.aim) * 760, dmg: L.dmg, kind: c.lv > 1 ? 'tplasma' : 'tbullet', life: 0.7, by: -1, hit: [], ghost: true, homing: best.id });
      fx(st, { k: 'muzzle', id: -1, x: x + Math.cos(c.aim) * 20, y: y + Math.sin(c.aim) * 20, a: c.aim, kind: 'turret' });
      Sfx.play('zombiefortTurret');
    }
  }
  // damage and knock-back; from: the x it came from
  function hurtPlayer(st, p, dmg, from, k = 1) {
    const i = p.id;
    if (!p.alive || st.inv[i] > 0 || st.phase === 'over') return;
    st.php[i] = Math.max(0, st.php[i] - Math.round(dmg)); st.inv[i] = ZF.invuln; st.calm[i] = 0; st.hurtFlash[i] = 0.3;
    knock(p, (p.x + p.w / 2 < from ? -1 : 1) * ZF.knockV * k, -280, 0.25, 0.35);
    rumble(i, 0.6, 0.4, 140); ZFE.nick(p.x + p.w / 2, p.y + p.h / 2, Math.random() * 6.3, 1.2, '#d98a72');
    Sfx.play('zombiefortOuch', i);
    st.stats.hits[i]++;
    if (st.php[i] <= 0) down(st, p);
  }
  function down(st, p) {
    const k = p.id;
    st.stats.downs[k]++;
    burst(p.x + p.w / 2, p.y + p.h / 2, PCOL[k], 14);
    p.alive = false; p.respawnT = ZF.respawn;
    st.downAt[k] = { x: p.x + p.w / 2, y: p.y + p.h };
    news(st, NAMES[k] + ' is down! Back in ' + ZF.respawn + ' s');
    Sfx.play('zombiefortKO', k);
  }

  /* ---------- crates from the sky, chests in the ground ---------- */
  function giveLoot(st, p, what, x, y) {
    const k = p.id, coins = n => { st.coins += n; st.stats.coins += n; st.got(k, 'coins', n, x, y); };
    if (what === 'turret') { if (!st.carry[k]) { st.carry[k] = { lv: 1 }; news(st, 'A twin turret! Place it like a block'); } else { coins(30); news(st, '30 coins!'); } }
    if (what === 'iron') { st.res.iron += 8; st.got(k, 'iron', 8, x, y); news(st, 'Iron! It builds metal walls'); }
    if (what === 'coins') { coins(25); news(st, '25 coins!'); }
    if (what === 'stone') { st.res.stone += 15; st.got(k, 'stone', 15, x, y); news(st, '15 stone!'); }
    if (what === 'medkit') { st.heart = Math.min(ZF.heartMax, st.heart + 40); st.php = [ZF.playerHp, ZF.playerHp]; st.charge = Math.min(blastNeed(st), st.charge + 10); news(st, 'Medicine: everyone feels better'); }
    ZFE.ring(x, y - 10, 54, '#f0cf86', 0.4); for (let i = 0; i < 4; i++) ZFE.gleam(x - 24 + i * 16, y - 18 - (i % 2) * 16, 11); ZFE.sparks(x, y - 14, 8, '#f0cf86', -1.57, 1.2, 240); Sfx.play('zombiefortLoot', k);
  }
  // the pilot aims beside the fort, left and right in turn: on level ground or on the wall, not into a deep pit or across one,
  // where a crate lay for the rest of the game
  const DROPAT = [13, 34, 10, 37, 30, 17, 12, 35];
  function dropCol(n) {
    const at = DROPAT[n % DROPAT.length], left = at < ZF.cols / 2, top = x => { let y = 2; while (y < ZF.bedRow && !K.zSolid(x, y)) y++; return y; }; let best = left ? 17 : 30;
    for (let k = 0; k < 9; k++) {
      const x = left ? 17 - k : 30 + k, y = top(x), c = cellAt(x, y); if (y > ZF.ground + 2) break; // (a pit: nothing beyond it)
      if (!(c && c.k === 'turret') && y > 5 && Math.abs(x - at) < Math.abs(best - at)) best = x;
    }
    return best;
  }
  function callPlane(st) { const n = st.dropN++, dir = n % 2 ? -1 : 1; let loot = ZF.loot[n % ZF.loot.length]; if (loot === 'coins' && st.coins > 150) loot = 'stone'; /* (a team with plenty of coins is short of stone) */ st.plane = { x: dir > 0 ? -160 : ZF.W + 160, dir, at: dropCol(n) * T + 15, loot, t: 0 }; Sfx.play('zombiefortPlane'); news(st, 'A supply plane!'); }
  function skyTick(st, dt) {
    const a = st.plane;
    if (a) { a.t += dt; a.x += a.dir * 250 * dt; if (!a.done && (a.x - a.at) * a.dir > 0) { a.done = true; st.crates.push({ x: a.at, y: 84, loot: a.loot, air: true, t: 0 }); } if (a.x < -260 || a.x > ZF.W + 260) st.plane = null; }
    for (let i = st.crates.length - 1; i >= 0; i--) {
      const c = st.crates[i]; c.t += dt; const col = Math.floor(c.x / T), below = K.zSolid(col, Math.floor((c.y + 1) / T));
      if (c.air) { c.y += 78 * dt; if (below) { c.y = Math.floor((c.y + 1) / T) * T; c.air = false; ZFE.puff(c.x, c.y - 3, 6, 'dust', 10, { wide: 20 }); Sfx.play('zombiefortThud'); } }
      else { if (!below) c.y += 300 * dt; else c.y = Math.floor((c.y + 1) / T) * T; while (cellAt(col, Math.floor((c.y - 2) / T))) c.y -= T; }
      for (const p of G.players) if (p.alive && Math.abs(p.x + p.w / 2 - c.x) < 28 && Math.abs(p.y + p.h - c.y) < 32) { st.crates.splice(i, 1); giveLoot(st, p, c.loot, c.x, c.y); fx(st, { k: 'crate', x: c.x, y: c.y }); break; }
    }
    for (const b of st.chests) {
      if (!cellAt(b.x, Math.floor(b.y) + 1) || b.y % 1) { b.v = (b.v || 0) + 40 * dt; const y = b.y + b.v * dt, r = Math.floor(b.y); if (cellAt(b.x, r + 1) || (cellAt(b.x, r + 2) && y >= r + 1)) { b.y = cellAt(b.x, r + 1) ? r : r + 1; b.v = 0; Sfx.play('zombiefortThud'); } else b.y = y; } // (somebody dug the ground away)
      if (b.open) { b.t += dt; continue; }
      for (const p of G.players) if (p.alive && Math.abs(p.x + p.w / 2 - (b.x * T + 15)) < 30 && Math.abs(p.y + p.h - (b.y + 1) * T) < 34) {
        b.open = true; b.t = 0; const x = b.x * T + 15, y = (b.y + 1) * T; st.stats.chests++;
        if (b.coins) { st.coins += b.coins; st.stats.coins += b.coins; st.got(p.id, 'coins', b.coins, x, y - 30); }
        if (b.iron) { st.res.iron += b.iron; st.got(p.id, 'iron', b.iron, x, y - 46); }
        if (b.gem) st.charge = Math.min(blastNeed(st), st.charge + 12);
        if (b.turret) giveLoot(st, p, 'turret', x, y); else { burst(x, y - 14, C.gold, 18); Sfx.play('zombiefortLoot', p.id); news(st, 'The old farmer’s treasure!'); }
        break;
      }
    }
  }

  /* ---------- waves ---------- */
  function planWave(st) {
    const spec = st.spec = zfWaveSpec(st.wave), rest = [];
    for (const [k, n] of Object.entries(spec.mix)) for (let i = 0; i < n; i++) rest.push(k);
    let s = st.wave * 7919 + 13;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    if (spec.fresh) { const i = rest.indexOf(spec.fresh); if (i > 0) [rest[0], rest[i]] = [rest[i], rest[0]]; } // the new kind leads the way
    let t = 1.2, side = st.wave % 2 ? -1 : 1;
    st.queue = rest.map((k, i) => {
      if (i % 3 === 0) side = -side;
      const e = { kind: k, side, under: k === 'digger' && i % 2 === 1, t };
      t += spec.gap * (0.6 + rnd() * 0.8);
      return e;
    });
    spec.bosses.forEach((k, i) => st.queue.push({ kind: k, side: i ? -side : side, t: Math.min(5, t * 0.3) + i * 6 }));
    st.queue.sort((a, b) => a.t - b.t);
    st.waveTotal = st.queue.length;
  }
  function startWave(st) {
    st.phase = 'wave'; st.waveT = 0; st.readyT = 0; st.restT = 0;
    planWave(st);
    const c = ZF.card[st.spec.bosses[0] || st.spec.fresh];
    st.card = { title: 'Wave ' + st.wave, sub: c ? c[0] : '', tip: c ? c[1] : '', boss: !!st.spec.bosses.length, t: 0 };
    Sfx.play(st.spec.bosses.length ? 'zombiefortBossIn' : 'zombiefortWave'); st.news = st.bonus = null;   // (one card at a time)
  }
  function fortSize(st) {
    let minX = Infinity, maxX = -Infinity, tall = 0;
    for (let x = 0; x < CO; x++) {
      let h = 0, run = 0;
      for (let y = ZF.surf[x] - 1; y >= 0; y--) { if (playerBlock(cellAt(x, y))) { run++; h = Math.max(h, run); } else run = 0; }
      if (h) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); tall = Math.max(tall, h); }
    }
    return { wide: maxX >= minX ? maxX - minX + 1 : 0, tall };
  }
  function waveCleared(st) {
    const f = fortSize(st), bonus = Math.min(30, Math.floor(f.wide / 2) + f.tall * 2) + 4;
    st.coins += bonus; st.stats.coins += bonus;
    if (f.wide * 100 + f.tall > st.stats.bestFort.wide * 100 + st.stats.bestFort.tall) st.stats.bestFort = f;
    st.stats.waves = st.wave; st.bonus = { f, bonus, t: 0 };
    st.wave++; st.phase = 'build'; st.buildT = ZF.breakT; st.heartWarned = st.heart < 40; st.dropDue = st.wave % 2 === 1;
    Sfx.play('zombiefortClear');
  }
  function gameOver(st) {
    if (st.phase === 'over') return;
    st.phase = 'over'; st.overT = 0; st.show = null;
    st.stats.waves = st.wave - 1;
    const best = store.get(recKey());
    st.best = best; st.newBest = best == null || st.stats.waves > best;
    if (st.newBest) store.set(recKey(), st.stats.waves);
    st.news = null; hitStop(0.12); fxShake(0.4);
    Sfx.play('zombiefortLose');
  }
  // the last thing the heart does: it bursts and takes them all with it
  function overTick(st, dt) {
    st.overT += dt; const t = st.overT;
    for (const z of st.zs) z.t += dt;
    if (!st.burstDone && t > 1.7) { st.burstDone = true; st.blast = { r: 0, hit: new Set(), by: 0, last: true }; ZFE.burst(HX, HY - 40, 2); ZFE.bits(HX, HY - 44, 'crystal', 24, 420, 0, { life: 20 }); Lumen.flash('#ffd0e0', 0.8); fxShake(0.5); Sfx.play('zombiefortBlast'); }
    if (st.blast) { const b = st.blast; b.r += dt * 620; for (const z of st.zs) if (z.hp > 0 && Math.abs(z.px - HX) < b.r) { z.hid = false; z.hp = 0; st.ghosts.push({ x: z.px, y: z.py, face: z.face, kind: z.kind, look: z.look, id: z.id, t: 0, vx: (z.px > HX ? 1 : -1) * 260, vy: -260, rot: 0, vr: (z.px > HX ? 1 : -1) * 7, floor: 0, boss: z.boss }); } st.zs = st.zs.filter(z => z.hp > 0); if (b.r > ZF.W) st.blast = null; }
    if (t > ZF.overT && !st.ended) { st.ended = true; levelClear(); }
  }

  /* ---------- the camera ---------- */
  // both players and the ground they stand on; in a wave the heart and the nearest zombies too; or a place to show
  function camera(st, dt) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; const put = (x, y, mx, up, dn) => { x0 = Math.min(x0, x - mx); x1 = Math.max(x1, x + mx); y0 = Math.min(y0, y - up); y1 = Math.max(y1, y + dn); };
    if (st.show && (st.show.t -= dt) <= 0) st.show = null;
    if (st.show) { const s = st.show; Cam.shot = { x: s.x, y: s.y, w: s.w, h: s.h, t: 1 }; st.view = null; return; }
    const wave = st.phase === 'wave';
    for (const p of G.players) { const a = p.alive ? p : G.spawnPts[p.id], y = (p.alive ? Math.max(p.y, Cam.foot[p.id] - 26) : a.y) + 26; put(a.x + 11, y, wave ? 250 : 270, 190, 120); }
    if (wave || st.phase === 'over') put(HX, HY, 300, 230, 110);
    if (wave) for (const s of [-1, 1]) {
      const near = st.zs.filter(z => z.hp > 0 && (z.px - HX) * s > 0).sort((a, b) => Math.abs(a.px - HX) - Math.abs(b.px - HX)).slice(0, 2);
      for (const z of near) if (Math.abs(z.px - HX) < (z.boss ? 640 : 470)) put(z.px, z.py, 70, z.boss ? 170 : 90, 40);
    }
    const V = st.view || (st.view = [x0, y0, x1, y1]), k = Math.min(1, dt * 2.4); [x0, y0, x1, y1].forEach((v, i) => { V[i] += (v - V[i]) * k; });
    Cam.shot = { x: V[0], y: V[1], w: V[2] - V[0], h: V[3] - V[1], t: 1 };
  }

  /* ---------- the mode ---------- */
  MODES.zombiefort = {
    medals: { bronze: 'Defend the heart (any stand counts)', goals: [{ key: 'waves', gold: ZF.medal.gold, silver: ZF.medal.silver, more: true, word: 'wave' }] },
    medalValues() { const s = G.mst.stats; return { waves: s ? s.waves : 0 }; },
    setup(st, L) {
      K.build(st, L);
      st.trees = ZF.trees.map((col, i) => ({ col, row: ZF.surf[col] - 1, wood: ZF.treeWood, regrowT: 0, shake: 0, fall: 0, grow: 1, look: i }));
      st.chests = ZF.chests.map(b => Object.assign({ open: false, t: 0 }, b));
      st.phase = 'build'; st.wave = 1; st.buildT = ZF.grace; st.readyT = 0; st.waveT = 0; st.spec = zfWaveSpec(1); st.waveTotal = 0;
      st.heart = ZF.heartMax; st.bite = 0; st.heartFlash = 0; st.heartSfx = 0; st.digSfx = 0; st.heartWarned = false; st.charge = 0; st.blasts = 0; st.blast = null;
      st.res = { dirt: ZF.start.dirt, wood: ZF.start.wood, stone: ZF.start.stone, iron: ZF.start.iron }; st.coins = ZF.start.coins;
      st.gun = [0, 0]; st.carry = [null, null]; st.burst = [null, null]; st.newGun = [0, 0];
      st.php = [ZF.playerHp, ZF.playerHp]; st.inv = [0, 0]; st.calm = [9, 9]; st.hurtFlash = [0, 0]; st.downAt = [null, null];
      for (const k of ['zs', 'queue', 'shots', 'pops', 'ghosts', 'goo', 'eggs', 'chicks', 'bolts', 'sparks', 'crates', 'fx', 'bits', 'falls', 'air']) st[k] = []; st.told = false;
      st.zid = 1; st.plane = null; st.dropN = 0; st.dropDue = false; st.show = null; st.view = null; st.card = null; st.bonus = null; st.bossDown = 0;
      st.hold = [null, null]; st.latch = [false, false]; st.cd = [0, 0]; st.say = [null, null]; st.news = null;
      st.swing = [0, 0]; st.climb = [0, 0]; st.shaft = [0, 0]; st.exit = [null, null]; st.recoil = [0, 0]; st.aimA = [0, 0]; st.lastShot = [-9, -9]; st.muz = [null, null];
      st.idle = false; st.overT = 0; st.ended = false; st.burstDone = false; st.playT = 0; st.did = [{}, {}];
      st.best = null; st.newBest = false;
      st.stats = { downed: [0, 0], built: [0, 0], dug: [0, 0], wood: [0, 0], fixed: [0, 0], upgraded: [0, 0], bought: [0, 0], shots: [0, 0],
        hits: [0, 0], downs: [0, 0], turret: 0, coins: 0, waves: 0, bosses: 0, chests: 0, lost: 0, bestFort: { wide: 0, tall: 0 }, playT: 0 };
      st.got = (k, what, n, x, y) => pop(st, x, y, n, what);
      G.spawnPts = [0, 1].map(k => ({ x: (k ? ZF.pads.turret : ZF.pads.guns) * T + (T - PW) / 2, y: (ZF.pads.row + 1) * T - PH }));
      st.show = { x: 160, y: 40, w: 1120, h: 630, t: 0.4 };
    },
    step(dt) {
      const st = G.mst, ps = G.players;
      if (st.ended) return;
      camera(st, dt);
      // the wait: no person pressed anything for a while
      const humans = ps.filter(p => !cpuOn(p.id)), wasIdle = st.idle;
      st.idle = humans.length > 0 && humans.every(p => (CPU.idle[p.id] || 0) >= ZF.idleAfter) && (st.phase === 'wave' || st.phase === 'build');
      if (wasIdle && !st.idle) news(st, 'The zombies are moving again!');
      for (const k of [0, 1]) {
        const b = st.say[k]; if (b && (b.t += dt) > 1.6) st.say[k] = null;
        st.hurtFlash[k] = Math.max(0, st.hurtFlash[k] - dt); st.swing[k] = Math.max(0, st.swing[k] - dt * 4.5); st.recoil[k] = Math.max(0, st.recoil[k] - dt * 7); st.newGun[k] = Math.max(0, st.newGun[k] - dt);
        const m = st.muz[k]; if (m && (m.t -= dt) <= 0) st.muz[k] = null;
      }
      if (st.news && (st.news.t += dt) > ZF.newsLife) st.news = null;
      if (st.card && (st.card.t += dt) > 4) st.card = null;
      if (st.bonus && (st.bonus.t += dt) > 5) st.bonus = null;
      const age = (l, max) => { for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt) > max) l.splice(i, 1); };
      age(st.pops, 1); age(st.bolts, 0.22);
      st.heartFlash = Math.max(0, st.heartFlash - dt);
      if (st.phase === 'over') return overTick(st, dt);
      if (st.idle || G.introT > 0) return;
      st.playT += dt; st.stats.playT += dt;
      treesTick(st, dt); ZFL.tick(st, dt); skyTick(st, dt); blastTick(st, dt);
      // players: health, cooldowns, shooting, holding to work or buy
      for (const p of ps) {
        const k = p.id;
        st.cd[k] = Math.max(0, st.cd[k] - dt);
        st.inv[k] = Math.max(0, st.inv[k] - dt);
        if (!p.alive) { st.hold[k] = null; st.burst[k] = null; continue; }
        st.calm[k] += dt; climb(st, p); shaft(st, p);
        if (st.calm[k] > ZF.regenAfter) st.php[k] = Math.min(ZF.playerHp, st.php[k] + ZF.regen * dt);
        const b = st.burst[k]; if (b && (b.t -= dt) <= 0) { b.t = ZF.guns[1].gap; if (ZF.guns[st.gun[k]].burst) fire(st, p, true); if (--b.n <= 0) st.burst[k] = null; }
        if (p.pendingAct && st.cd[k] <= 0) { p.pendingAct = false; fire(st, p); st.did[k].tap = true; }
        if (st.latch[k] && !p.input.act) st.latch[k] = false; // (a hold carried through a respawn does nothing)
        if (p.input.act && !st.latch[k]) {
          const h = st.hold[k] || (st.hold[k] = { t: 0, next: 0, op: null, done: false });
          h.t += dt;
          const tg = target(p, h.op), need = tg.op === 'buy' ? ZF.holdBuy : ZF.holdBuild;
          if (h.t >= need && !h.done && h.t >= h.next) {
            if (!h.op) { h.op = tg.op; h.up = !!tg.up; }
            if (tg.out && h.op === 'dig') h.op = tg.op; // (breaking out: through the earth and on through a block of the fort)
            if (h.op) {
              const ok = doHold(st, p, tg, h.op);
              if (ok) { st.did[k][h.op] = true; if (tg.up) st.did[k].up = true; if (tg.out) st.did[k].out = true; }
              if (h.op === 'buy' || ok === 'stop') h.done = true;
              h.next = h.t + (ok ? (h.op === 'chop' ? ZF.chopRep : ZF.buildRep) : 0.12);
            } else if (tg.why) { say(st, p, tg.why); h.next = h.t + 0.5; }
          }
        } else st.hold[k] = null;
      }
      // zombies touching players
      for (const p of ps) {
        if (!p.alive || st.inv[p.id] > 0) continue;
        for (const z of st.zs) {
          if (z.hp <= 0 || z.stagger > 0 || z.hid || (z.boss && z.st === 'dazed')) continue;
          const r = ZFZ.rect(z);
          if (rectHit(p, r.x + 3, r.y + 3, r.w - 6, r.h - 3)) { hurtPlayer(st, p, ZF.zombies[z.kind].hit * Math.sqrt(st.spec.dpsK), z.px, z.boss ? 1.5 : 1); break; }
        }
      }
      if (st.phase === 'build') {
        const was = st.buildT; st.buildT -= dt;
        if (st.wave === 1) { for (const d of ZF.drops) if (was > d && st.buildT <= d) callPlane(st); for (const [s, w] of [[60, 'One minute of light left'], [20, 'They are waking up...']]) if (was > s && st.buildT <= s) { news(st, w); Sfx.play('zombiefortBell'); } }
        else if (st.dropDue && st.buildT < ZF.breakT - 4) { st.dropDue = false; callPlane(st); }
        // ready early: both stand still by the heart holding down (not the action: that's digging or healing)
        const atHeart = p => p.alive && p.grounded && p.input.down && !p.input.act && !p.input.left && !p.input.right &&
          Math.abs(p.x + p.w / 2 - HX) < 2.2 * T && Math.floor((p.y + p.h - 1) / T) === ZF.pads.row;
        // (somebody has shut themselves in with the heart: a computer outside is ready where it stands, holding down)
        const outside = p => cpuOn(p.id) && p.alive && p.grounded && p.input.down && !p.input.act && !p.input.left && !p.input.right && !withHeart(p) && ps.some(q => q !== p && q.alive && withHeart(q));
        if (ps.every(p => atHeart(p) || outside(p))) { st.readyT += dt; if (st.readyT >= ZF.readyHold) st.buildT = 0; } else st.readyT = 0;
        if (st.buildT <= 0) startWave(st);
      } else if (st.phase === 'wave') {
        st.waveT += dt; st.bite = Math.min(10, st.bite + (ZF.toughHeart.hp + ZF.toughHeart.more * st.wave) * dt);
        while (st.queue.length && st.queue[0].t <= st.waveT) {
          const e = st.queue.shift(), z = ZFZ.spawn(st, e.kind, e.side, e.under);
          if (z.boss) { st.show = { x: clamp(z.px - 330, 0, ZF.W - 660), y: 140, w: 660, h: 371, t: 1.6 }; }
        }
        // the last ones of a wave get restless: a wave always ends
        if (st.queue.length) st.restT = 0; else if ((st.restT += dt) > 55) { st.restT -= 8; for (const z of st.zs) { z.dig *= 1.2; z.digK *= 1.2; z.speed = Math.min(3, z.speed * 1.06); } }
        K.fieldsFresh(st, dt);
        for (const z of st.zs.slice()) if (z.hp > 0) { ZFZ.tick(st, z, dt); if (st.phase !== 'wave') return; }
        ZFZ.gooTick(st, dt); ZFZ.eggTick(st, dt);
        if (st.phase !== 'wave') return;
        turretsTick(st, dt);
      }
      shotsTick(st, dt); chicksTick(st, dt);
      st.zs = st.zs.filter(z => z.hp > 0);
      if (st.phase === 'wave' && !st.queue.length && !st.zs.length) waveCleared(st);
    },
    onRespawn(p) { const st = G.mst; st.latch[p.id] = true; st.inv[p.id] = 1.5; st.php[p.id] = ZF.playerHp; st.calm[p.id] = 9; },
    stats() {
      const st = G.mst, s = st.stats;
      if (!s) return [];
      const words = s.waves >= ZF.medal.gold ? 'An amazing stand! ' : s.waves >= ZF.medal.silver ? 'A strong fort and a long fight! ' : 'Build wider and taller next time! ';
      const rec = st.newBest ? 'New best!' : 'Best: ' + st.best + ' waves';
      return [
        { label: 'Waves survived', value: String(s.waves) },
        { label: 'Zombies stopped', values: s.downed.slice() },
        { label: 'Blocks built', values: s.built.slice() },
        words + rec + ' · Time ' + fmtTime(s.playT) + ' · Biggest fort: ' + s.bestFort.wide + ' wide, ' + s.bestFort.tall + ' tall' + (s.bosses ? ' · Bosses beaten: ' + s.bosses : '') + (s.turret ? ' · Turrets stopped ' + s.turret : '') + ' · Times down: ' + (s.downs[0] + s.downs[1]),
      ];
    },
    // the game ends with the heart falling: no clear party, and the results card says how long you held
    quietClear() { return true; },
    resultTitle() { const n = G.mst.stats ? G.mst.stats.waves : 0; return 'You held ' + n + ' wave' + (n === 1 ? '' : 's') + '!'; },
    // for the computer brain and tests
    target, shutIn, wayOut, room, closed: (x, y) => closed(y * CO + x), heartRoom, withHeart, cellAt, wallAt, canPlace, isPad, inHeart, isLane, fortSize, material, treeUp, upCost, payCost, canPay, aim, rangeOf, blastNeed, zRect: z => ZFZ.rect(z), HX, HY,
    test: { startWave, waveCleared, gameOver, callPlane },
  };
  return { news, pop, heartHit, hurtPlayer, blastNeed, target, room, shutIn, withHeart, wayOut, material, canPlace, payCost, costWords, fortSize, treeUp, aim, muzzle, recKey };
})();

/* ---------- World 25 and its level ----------
   World 25 is added from here (not in the WORLDS literal and LEVELS list of level-list.js), so it lands after any
   worlds 22-24 that get built later, and never conflicts with them. World index 24. */
WORLDS[24] = { name: 'Zombie Acres', blurb: 'Chop, dig and build a fort before the sun goes down. Then hold off the zombies, wave after wave!',
  // an old farm on a golden autumn evening (what shows of the sky until it is painted, too)
  theme: { skyTop: '#6b99bb', skyBot: '#e9cf9a', hillFar: '#8f9aa0', hillNear: '#6f7442', sun: 'rgba(235, 235, 220, 0)', sunGlow: 'rgba(200, 210, 255, 0)',
    stone: '#5c3a24', stoneLight: '#7a5034', stoneEdge: '#3d2616', grass: '#5fae4a', grassDark: '#3a7a33', plank: '#a8743f', plankDark: '#6e4824', rope: '#d8c890', ropeDark: '#6a5a2a' } };

LEVELS.push(
  // ----- BEGIN 25-1 Defend the Heart (mode 'zombiefort', js/levels/world25/) -----
  { name: 'Defend the Heart', world: 24, kind: 'team', mode: 'zombiefort', ownHUD: true, noFalls: true, passPartners: true, noTime: true, noTiles: true, big: true, recordName: 'Defend the Heart 2', drawn: true, loadScene: 'zfroad',
    cam: { zoom: 1.3, min: 0.68, look: 0, leash: false, y: 0.6 },
    act: { label: 'shoot, hold to build' },
    legend: { down: 'aim low, dig', padDown: 'down aims low' },
    tip: 'Chop, dig and build a fort round the heart before dark. Then hold out as long as you can!',
    howTo: ['Tap to shoot. Hold to build in front of you. Every block needs something to hold it.', 'Hold at a tree to chop. Jump at any wall and keep jump held to climb it.', 'Hold down and the action to dig, or to buy on a pad. Hold jump and the action to dig your way up.', 'Ready early? Both stand by the heart and hold down.'],
    switches: {}, signs: [],
    map: Array.from({ length: ZF.rows }, (_, y) => { const r = new Array(ZF.cols).fill(y >= ZF.ground ? '#' : '.'); if (y === ZF.pads.row) { r[ZF.pads.guns] = '1'; r[ZF.pads.turret] = '2'; } return r.join(''); }),
  },
  // ----- END 25-1 Defend the Heart -----
);
