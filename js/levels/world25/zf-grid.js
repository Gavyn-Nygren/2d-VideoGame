/* Pip & Bo - 25-1 Defend the Heart: the farm as a grid of blocks, and the zombies' way through it.
   st.cell[idx(x, y)] is what a cell really is: { k: dirt|wood|stone|metal|crystal|turret|bed, hp, max, by, ore, lv } (by: the
   player who built it, -1 for natural ground; ore: gold|iron|gem in natural stone; lv: a turret's level). G.level.grid is
   kept in step ('#' / '.') so the engine moves Pip and Bo on it. ZFK is shared by this level's files and its brain. */
'use strict';

const ZFK = (() => {
  const CO = ZF.cols, RO = ZF.rows, H0 = ZF.heart;
  const idx = (x, y) => y * CO + x;
  const inHeart = (x, y) => x >= H0.c0 && x <= H0.c1 && y >= H0.r0 && y <= H0.r1;
  const isPad = (x, y) => y === ZF.pads.row && (x === ZF.pads.guns || x === ZF.pads.turret);
  const isLane = x => ZF.lanes.includes(x);
  const HX = (H0.c0 + 1) * T, HY = (H0.r1 + 1) * T; // the heart's bottom centre

  function cellAt(x, y) { const st = G.mst; if (x < 0 || x >= CO || y < 0 || y >= RO) return null; return st.cell[idx(x, y)]; }
  // solid for heroes: every block but a turret
  const wallAt = (x, y) => { const c = cellAt(x, y); return c && c.k !== 'turret' ? c : null; };
  // solid for zombies (off the sides and below the map count as solid, the sky above is open)
  function zSolid(x, y) { if (y < 0) return false; if (x < 0 || x >= CO || y >= RO) return true; return !!G.mst.cell[idx(x, y)]; }
  // a dug tunnel cell lets a zombie stand and climb, but only while some side of it is still solid
  const tunOK = (x, y) => !!G.mst.tun[idx(x, y)] && (zSolid(x - 1, y) || zSolid(x + 1, y) || zSolid(x, y + 1));
  // the side of the spur under the heart: nobody can dig there, but zombies claw their way up it and over its edge. Without
  // that a wide enough pit all round the heart would keep them out for ever
  const spur = (x, y) => y >= ZF.ground && x >= ZF.footing[0] && x <= ZF.footing[1];
  const rough = (x, y) => y < ZF.bedRow && y >= ZF.ground - 1 && (x === ZF.footing[0] - 1 || x === ZF.footing[1] + 1) && !zSolid(x, y);
  function setCell(x, y, c) {
    const st = G.mst, i = idx(x, y);
    st.cell[i] = c;
    G.level.grid[y][x] = c && c.k !== 'turret' ? '#' : '.'; // (a turret hangs on its bracket: heroes climb and walk past it, zombies have to knock it down)
    if (c) st.tun[i] = 0;
    st.ver++; st.touched.push(i);
  }
  const mk = (k, by) => ({ k, hp: ZF.kinds[k].hp, max: ZF.kinds[k].hp, by: by == null ? -1 : by, hit: 0, mine: 0 });
  const playerBlock = c => !!c && c.by >= 0;
  const natural = c => !!c && c.by < 0 && (c.k === 'dirt' || c.k === 'stone');
  // the first solid row of a column, from the top
  function topRow(x) { let y = 0; while (y < RO && !zSolid(x, y)) y++; return y; }
  // is there nothing solid between two points (px)? turrets never do; own: only natural ground counts (a turret shoots over its own wall)
  function lineClear(x0, y0, x1, y1, own, skipX, skipY) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7);
    for (let k = 1; k < n; k++) {
      const cx = Math.floor((x0 + (x1 - x0) * k / n) / T), cy = Math.floor((y0 + (y1 - y0) * k / n) / T);
      if (skipX !== undefined && Math.abs(cx - skipX) <= 1 && Math.abs(cy - skipY) <= 1) continue;
      const c = cellAt(cx, cy);
      if (c && c.k !== 'turret' && (!own || c.by < 0)) return false;
    }
    return true;
  }
  // the farm on the first evening
  function build(st, L) {
    const N = CO * RO;
    st.cell = new Array(N).fill(null); st.tun = new Uint8Array(N); st.ver = 1; st.touched = [];
    for (let y = 0; y < RO; y++) for (let x = 0; x < CO; x++) {
      const k = y >= ZF.bedRow || spur(x, y) ? 'bed' : y >= ZF.stone[x] ? 'stone' : y >= ZF.surf[x] ? 'dirt' : null;
      st.cell[idx(x, y)] = k ? mk(k) : null;
    }
    for (const [x0, y0, x1, y1] of ZF.caves) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) st.cell[idx(x, y)] = null;
    for (const [x, y, ore] of ZF.ores) { const c = st.cell[idx(x, y)]; if (c && c.k === 'stone') c.ore = ore; }
    for (let y = 0; y < RO; y++) for (let x = 0; x < CO; x++) L.grid[y][x] = st.cell[idx(x, y)] ? '#' : '.';
  }

  /* ---------- the zombies' way to the heart: a cost field per kind of zombie ---------- */
  // what a zombie pays to dig a cell: natural ground just under a player's block (its foundation) is as hard as
  // that block, so digging under a wall costs as much as digging through it
  function digHp(cx, cy) {
    const st = G.mst, c = st.cell[idx(cx, cy)];
    if (c.k === 'bed') return Infinity;
    let hp = c.hp;
    if (c.by < 0) for (let k = 1; k <= 2 && cy - k >= 0; k++) { const a = st.cell[idx(cx, cy - k)]; if (!a) break; if (a.by >= 0) { hp = Math.max(hp, a.hp); break; } }
    return hp;
  }
  // forward moves from an open cell (x, y) for a zombie that jumps up to J cells: out = [to, cost, to, cost, ...]
  // (asDug: plan from a solid cell as if it were already dug open, which makes it a tunnel)
  function movesFrom(x, y, J, digW, out, asDug, downPen) {
    out.length = 0;
    const dc = (cx, cy) => { const h = digHp(cx, cy); return h === Infinity ? Infinity : 1 + digW + h; };
    const tunHere = asDug || tunOK(x, y) || rough(x, y);
    const sup = y + 1 >= RO || zSolid(x, y + 1) || inHeart(x, y + 1) || tunHere;
    if (!sup) { out.push(idx(x, y + 1), 0.3); return out; }
    for (let d = -1; d <= 1; d += 2) {
      const nx = x + d;
      if (nx < 0 || nx >= CO || inHeart(nx, y)) continue;
      if (!zSolid(nx, y)) out.push(idx(nx, y), 1);
      else {
        const c = dc(nx, y);
        if (c < Infinity) out.push(idx(nx, y), c);
        for (let k = 1; k <= J; k++) {
          if (y - k < 0 || zSolid(x, y - k) || inHeart(nx, y - k)) break;
          if (!zSolid(nx, y - k)) { out.push(idx(nx, y - k), 1 + 0.5 * k); break; }
        }
      }
    }
    if (y + 1 < RO) {
      if (zSolid(x, y + 1)) { const c = dc(x, y + 1); if (c < Infinity) out.push(idx(x, y + 1), c + (downPen || 0)); }
      else if (tunHere) out.push(idx(x, y + 1), 1);
    }
    if (y - 1 >= 0) {
      if (zSolid(x, y - 1)) { const c = dc(x, y - 1); if (c < Infinity) out.push(idx(x, y - 1), c); }
      else if (tunOK(x, y - 1) || rough(x, y - 1)) out.push(idx(x, y - 1), tunOK(x, y - 1) ? 1 : 2);
    }
    return out;
  }
  const isGoal = new Uint8Array(CO * RO), goals = [];
  for (let y = H0.r0 - 1; y <= H0.r1 + 1; y++) for (let x = H0.c0 - 1; x <= H0.c1 + 1; x++) {
    const corner = (x < H0.c0 || x > H0.c1) && (y < H0.r0 || y > H0.r1);
    if (!corner && !inHeart(x, y)) { goals.push(idx(x, y)); isGoal[idx(x, y)] = 1; }
  }
  // Dijkstra from the heart outward over the moves turned round. The lists are kept (typed) between runs: the fort changes
  // several times a second in a big wave
  const N = CO * RO, head = new Int32Array(N), nxt = [], src = [], cst = [], tmp = [], heapD = [], heapI = [];
  function push(i, d) { let k = heapD.length; heapD.push(d); heapI.push(i); while (k > 0) { const p = (k - 1) >> 1; if (heapD[p] <= d) break; heapD[k] = heapD[p]; heapI[k] = heapI[p]; k = p; } heapD[k] = d; heapI[k] = i; }
  function pop() {
    const n = heapD.length - 1, d = heapD[n], i = heapI[n], top = heapI[0]; pop.d = heapD[0]; heapD.pop(); heapI.pop();
    if (n > 0) { let k = 0; for (;;) { let m = 2 * k + 1; if (m >= n) break; if (m + 1 < n && heapD[m + 1] < heapD[m]) m++; if (heapD[m] >= d) break; heapD[k] = heapD[m]; heapI[k] = heapI[m]; k = m; } heapD[k] = d; heapI[k] = i; }
    return top;
  }
  function buildField(key) {
    const { jump, digW, downPen } = ZF.fields[key], st = G.mst;
    head.fill(-1); nxt.length = src.length = cst.length = 0;
    for (let y = 0; y < RO; y++) for (let x = 0; x < CO; x++) {
      const i = idx(x, y), c = st.cell[i];
      if ((c && c.k === 'bed') || inHeart(x, y)) continue;
      movesFrom(x, y, jump, digW, tmp, !!c, downPen);
      for (let k = 0; k < tmp.length; k += 2) { const to = tmp[k]; nxt.push(head[to]); src.push(i); cst.push(tmp[k + 1]); head[to] = src.length - 1; }
    }
    const dist = new Float64Array(N).fill(Infinity);
    heapD.length = heapI.length = 0;
    for (const g of goals) { dist[g] = 0; push(g, 0); }
    while (heapD.length) {
      const u = pop(), d = pop.d;
      if (d > dist[u]) continue;
      for (let e = head[u]; e >= 0; e = nxt[e]) { const v = src[e], nd = d + cst[e]; if (nd < dist[v]) { dist[v] = nd; push(v, nd); } }
    }
    return dist;
  }
  // the three fields again when the ground changed, one at a time (each at most every 0.24 s while it keeps changing)
  const KEYS = ['w', 'h', 'd'];
  function fieldsFresh(st, dt) {
    if (!st.fields) { st.fields = {}; st.fieldV = {}; for (const k of KEYS) { st.fields[k] = buildField(k); st.fieldV[k] = st.ver; } st.fieldT = 0; st.fieldK = 0; return; }
    if ((st.fieldT -= dt) > 0) return;
    for (let n = 0; n < 3; n++) {
      const k = KEYS[st.fieldK = (st.fieldK + 1) % 3];
      if (st.fieldV[k] === st.ver) continue;
      st.fields[k] = buildField(k); st.fieldV[k] = st.ver; st.fieldT = 0.08; return;
    }
  }
  const supported = (x, y) => y + 1 >= RO || zSolid(x, y + 1) || inHeart(x, y + 1) || tunOK(x, y) || rough(x, y);

  return { CO, RO, idx, inHeart, isPad, isLane, HX, HY, cellAt, wallAt, zSolid, tunOK, rough, spur, setCell, mk, playerBlock, natural, topRow, lineClear, build, digHp, movesFrom, isGoal, buildField, fieldsFresh, supported };
})();
