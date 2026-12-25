/* Pip & Bo - Level 35-1 Moonwick Academy: class 7 'frostflame' (Frost and Flame, spells Frost / Flame). */
'use strict';

/* ===== 35-1 class 7: Frost and Flame (WIZ_PHASES.frostflame) =====================================================
   Across the moat under the northern lights, through the greenhouse, up out of the ice house and home on a sled. Both run
   and jump the same course; one only has frost, the other only flame, and the path needs both in turn. The rules are
   here; the pictures are in art-frostflame.js (WZFROSTFLAME).

   THE TWO JOBS (room field `first` is FROST; everybody keeps their element for the whole class)
   - FROST (action word "frost"): a press freezes the water tile ahead and the one underfoot into an ice slab for
     WIZFF.ice s (it cracks for the last second and melts); HOLDING the action lays a running bridge as they walk. It
     also freezes a snapping plant shut (WIZFF.plantT s), puts out fire tiles and freezes a geyser into a pillar to
     climb (as long as an ice slab).
   - FLAME (action word "flame"): a jet WIZFF.jet px long while the action is held. It burns away thorn walls
     (WIZFF.burn s of flame), lights lamp bowls (the greenhouse door opens) and melts ice walls. It also melts ice
     slabs and pillars at once (not the slab FLAME stands on), so aim matters: burning the bridge under someone dunks
     them ("Sizzle!").
   So nobody clears a part alone: every part has a frost-only thing and a flame-only thing.

   PARTS (flags at every piece's start)
     1 the Moat         a pool to bridge; a wide pool with a thorn raft in the middle; then OLD GULPER wakes: two more pools
                        with a giant moat fish behind them (ph.gulp). It swims up, rears for WIZFF.gulp.wind s and bites off
                        the ice and whoever stands there. A flame in its face sends it away for a while.
     2 the Greenhouse   a snapping plant (opens its mouth 0.8 s first, then spits a walker back 2 tiles, no Oops), a
                        thorn wall, a strip of fire tiles (a burn spits you back), a lamp bowl beside a shut door; then the
                        SNAPDRAGON (ph.snap): a head rears, a shadow shows where it bites, and it stays stuck in the floor
                        for WIZFF.snap.stuck s: FROST freezes it, FLAME burns its stalk at the pot meanwhile (a flame on
                        the frozen head thaws it). Three heads.
     3 the Ice House    a geyser under a high ledge (freeze it, climb the pillar), an ice wall on the ledge, a pool with an
                        ice wall on an island; then the STEAM LIFT (ph.lift): FROST drops ice into the glass globe, FLAME
                        boils it, a puff of steam lifts the plate with both on it, up through the roof. It sinks slowly.
     4 the Sled         (ph.run) both get on and it goes by itself, down the snow under the northern lights: water must be
                        frozen before they reach it, walls and snowmen burnt. Frost and flame undo each other, so only the
                        one who is needed may cast. Not in time: "Bump!", an Oops, and the sled waits until it is done.
                        The last jump goes over the moat and Old Gulper: a flame on his nose, or he spits the sled back.
   Fails: into the water = a splash, an Oops, back to the piece's dry flag. GOLD HELP after WIZ.goldAfter Oops in one
   part: ice lasts WIZFF.goldIce s, and the sled goes slower (announced).
   Stats (st.stats.frostflame): frosts, burns, splashes.   Names: wizFF* / WIZFF*. The final exam and the duel use this
   class's spells too (WIZFF, wizFFFrost, wizFFFlame with a small state of their own: pools, pieces, solids).
   Test: WIZ_PHASES.frostflame.at(st, kind) starts at the first piece of that kind ('snap', 'lift', 'run' ...). */
const WIZFF = {
  floor: 430, tile: 40, depth: 120,
  ice: 5, goldIce: 9, crack: 1.5, plantT: 5, jet: 120, burn: 0.8, holdEvery: 0.12,
  plant: { reach: 34, warn: 0.8, kick: 80 }, ledge: 150, pillar: 9,
  gulp: { v: 112, start: 330, near: 118, wind: 0.95, lunge: 0.3, jump: 84, back: 230, daze: 2.4 },
  snap: { heads: 3, rest: 0.8, warn: [1.15, 1, 0.85], stuck: 2.6, freeze: 6, burn: 1.1, r: 36 },
  lift: { w: 190, h: 330, puff: 48, rise: 170, boil: 0.75, sink: 6, drop: 110, reach: 104 },
  run: { v: 340, gold: 0.76, see: 340, ice: 2.6, burn: 2.3, undo: 3.4, len: 5000, gap: 560, front: 46 },
};
const WIZFF_NEWS = ['Part 1, the Moat: FROST lays the bridge, FLAME burns the thorns on the raft.', 'Part 2, the Greenhouse: freeze the snapper, burn the thorns, frost the fire, light the lamp!', 'Part 3, the Ice House: freeze the geyser, climb, and melt the ice walls.', 'All aboard the sled! FROST the water, FLAME whatever stands in the way.'];
const WIZFF_C = { water: 'rgba(70,140,210,0.6)', waterTop: '#9fd4ff', ice: '#dff4ff', iceDk: '#8fc8e8', thorn: '#4a7a3a', thornDk: '#2a4a22', stone: '#7a8aa0', stoneDk: '#4e5a70', glass: 'rgba(160,220,200,0.12)' };

function wizFFSetup(st, L) {
  const ph = st.ph, K = WIZFF, F = K.floor;
  ph.frost = L.def.first || 0; ph.flame = 1 - ph.frost;
  ph.t = 0; ph.part = 0; ph.pc = 0; ph.jetT = [0, 0]; ph.holdT = 0; ph.gold = false; ph.done = false; ph.frostT = 0;
  ph.pools = []; ph.solids = []; ph.pieces = []; ph.gulp = null; ph.snap = null; ph.lift = null; ph.run = null;
  const S = ph.solids, P = ph.pieces;
  const pool = (x0, x1, part) => { const o = { x0, x1, n: Math.round((x1 - x0) / K.tile), ice: [], part }; for (let i = 0; i < o.n; i++) o.ice.push(0); ph.pools.push(o); S.push({ x0, y0: F + K.depth, x1, y1: F + K.depth + 40, kind: 'bed' }); return o; };
  const thorn = (x, y = F) => { const r = { x0: x, y0: y - 150, x1: x + 22, y1: y, kind: 'thorn', burn: 0 }; S.push(r); return r; };
  const icewall = (x, y = F) => { const r = { x0: x, y0: y - 150, x1: x + 26, y1: y, kind: 'icewall', burn: 0 }; S.push(r); return r; };
  // the course, laid out piece by piece from x (each piece: its flag on dry ground, then the thing)
  let x = 200, part = 0;
  ph.doors = [];
  const add = (kind, w) => {
    if (kind === 'water' || kind === 'raft' || kind === 'rafti' || kind === 'gulp') {
      const o = pool(x + 160, x + 160 + w, part), pc = { kind: kind === 'water' ? 'water' : 'raft', part, flag: x + 60, pool: o };
      if (kind !== 'water') { const m = x + 160 + Math.round(w / 2 / K.tile) * K.tile; pc.island = { x0: m - 40, x1: m + 80 }; S.push({ x0: pc.island.x0, y0: F - 4, x1: pc.island.x1, y1: F + 30, kind: 'raft' }); pc.thorn = kind === 'rafti' ? icewall(pc.island.x1 - 34, F - 4) : thorn(pc.island.x1 - 30, F - 4); }
      if (kind === 'gulp') { if (!ph.gulp) ph.gulp = { x0: o.x0, x1: o.x1, x: o.x0 - 200, mode: 'sleep', t: 0, hot: 0, hits: 0 }; else ph.gulp.x1 = o.x1; }
      P.push(pc); x += 160 + w + 40;
    } else if (kind === 'plant') { P.push({ kind, part, flag: x + 60, plant: { x: x + 260, frozen: 0, mouth: 0, snapT: 0 } }); x += 360; }
    else if (kind === 'thorn') { P.push({ kind, part, flag: x + 60, thorn: thorn(x + 220) }); x += 320; }
    else if (kind === 'fire') { P.push({ kind, part, flag: x + 60, fire: { x0: x + 180, x1: x + 340, out: [false, false, false, false] } }); x += 400; }
    else if (kind === 'lamp') { const d = { x0: x + 240, y0: F - 160, x1: x + 260, y1: F, kind: 'gdoor' }; S.push(d); P.push({ kind, part, flag: x + 60, lamp: { x: x + 200, y: F - 60, lit: false }, door: d }); x += 340; }
    else if (kind === 'snap') {
      const X = x + 640, gate = { x0: X - 40, y0: F - 240, x1: X + 40, y1: F, kind: 'pot' }; S.push(gate);
      ph.snap = { x: X, x0: x + 40, hp: K.snap.heads, mode: 'rest', t: 0, tx: X - 300, turn: 0, ice: 0, burn: 0, off: false, bloom: 0, tip: 0, hot: 0, gate };
      P.push({ kind, part, flag: x + 70, snap: ph.snap }); x += 760;
    } else if (kind === 'geyser') {
      const ledgeY = F - K.ledge, lx = x + 260;
      S.push({ x0: lx, y0: ledgeY, x1: lx + 360, y1: F, kind: 'ledge' });
      // (stairs of cut ice on the far side: whoever ran ahead can come back for the other one)
      S.push({ x0: lx + 360, y0: F - 100, x1: lx + 408, y1: F, kind: 'icestep' }, { x0: lx + 408, y0: F - 50, x1: lx + 456, y1: F, kind: 'icestep2' });
      P.push({ kind: 'geyser', part, flag: x + 60, geyser: { x: x + 234, ice: 0, y: F - 90 }, ledgeY });
      P.push({ kind: 'icewall', part, flag: lx + 40, wall: icewall(lx + 200, ledgeY), y: ledgeY });
      x += 260 + 360 + 60;
    } else if (kind === 'lift') {
      const M = K.lift, x0 = x + 180, L = ph.lift = { x0, x1: x0 + M.w, mid: x0 + M.w / 2, h: 0, tgt: 0, ice: false, boil: 0, n: 0, top: false, puff: 0, tip: 0 };
      L.plate = { x0, y0: F, x1: L.x1, y1: F + 16, kind: 'plate', one: true, dx: 0, dy: 0 }; S.push(L.plate);
      P.push({ kind, part, flag: x + 70, lift: L }); x = L.x1; part++;
    } else if (kind === 'run') { ph.run = wizFFRunMake(x); S.push({ x0: x, y0: F - K.lift.h, x1: ph.run.x0 + 90, y1: F + 300, kind: 'roof' }); P.push({ kind, part, flag: x + 70, y: F - K.lift.h, run: ph.run }); }
    else if (kind === 'door') { P.push({ kind, part, flag: x + 60, x: x + 180 }); ph.doors.push(x + 180); x += 260; part++; }
  };
  [['water', 240], ['raft', 480], ['gulp', 480], ['gulp', 480], ['door'],
   ['plant'], ['thorn'], ['fire'], ['lamp'], ['snap'], ['door'],
   ['geyser'], ['rafti', 440], ['lift'], ['run']].forEach(([k, w]) => add(k, w));
  ph.end = ph.lift.x1;
  // the floor, with the pools cut out
  const cuts = ph.pools.slice().sort((a, b) => a.x0 - b.x0);
  let fx = -40;
  for (const c of cuts) { S.push({ x0: fx, y0: F, x1: c.x0, y1: F + 300, kind: 'floor' }); fx = c.x1; }
  S.push({ x0: fx, y0: F, x1: ph.end + 20, y1: F + 300, kind: 'floor' });
  S.push({ x0: -40, y0: -400, x1: 0, y1: 800, kind: 'edge' }, { x0: ph.run.x0 + 70, y0: -800, x1: ph.run.x0 + 110, y1: 800, kind: 'edge' });
  const ps = G.players;
  Object.assign(ps[ph.frost], { x: 140 - ps[0].w / 2, y: F - ps[0].h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  Object.assign(ps[ph.flame], { x: 90 - ps[1].w / 2, y: F - ps[1].h, vx: 0, vy: 0, grounded: true, face: 1, alive: true });
  st.cam = { x: 0, y: 0 };
  const s = wizStats(st); Object.assign(s, { frosts: s.frosts || 0, burns: s.burns || 0, splashes: s.splashes || 0 });
  Object.assign(st.hm, { x: 760, y: 110, s: 0.75, face: -1, pose: 'talk' });
  wizSay(st, 'Frost and Flame! One of you freezes, one of you burns.', 3);
  wizNews(st, WIZFF_NEWS[0]);
}
// (for the tests) start at the first piece of a kind
function wizFFAt(st, kind) {
  const ph = st.ph, k = ph.pieces.findIndex(q => q.kind === kind || (kind === 'gulp' && q.pool && ph.gulp && q.pool.x0 === ph.gulp.x0)); if (k < 0) return false;
  const pc = ph.pieces[k]; ph.pc = k;
  for (const q of ph.pieces.slice(0, k)) for (const r of [q.thorn, q.wall, q.door, q.snap && q.snap.gate]) if (r && typeof r === 'object') r.off = true;
  for (const q of ph.pieces.slice(0, k)) { if (q.lamp) q.lamp.lit = true; if (q.fire) q.fire.out.fill(true); if (q.snap) { q.snap.off = true; q.snap.hp = 0; q.snap.bloom = 1; } if (q.lift) { q.lift.top = true; q.lift.h = q.lift.tgt = WIZFF.lift.h; q.lift.plate.y0 = WIZFF.floor - WIZFF.lift.h; q.lift.plate.y1 = q.lift.plate.y0 + 16; } }
  if (ph.gulp && pc.flag > ph.gulp.x1) ph.gulp.mode = 'gone';
  const y = pc.y || WIZFF.floor; st.cam.x = Math.max(0, pc.flag - 300); st.cam.y = Math.min(0, y - 380);
  for (const p of G.players) Object.assign(p, { x: pc.flag - (p.id === ph.flame ? 40 : 0) - st.cam.x, y: y - p.h - st.cam.y, vx: 0, vy: 0, grounded: true });
  return true;
}
const wizFFCx = p => p.x + p.w / 2;
const wizFFPc = ph => ph.pieces[Math.min(ph.pc, ph.pieces.length - 1)];
const wizFFIceLife = st => (st.ph.gold ? WIZFF.goldIce : WIZFF.ice);
// how long the way across a pool will still hold at x (a raft in the middle always does)
const wizFFIceAt = (ph, o, x) => (ph.solids.some(r => r.kind === 'raft' && x > r.x0 && x < r.x1) ? 1e9 : o.ice[Math.max(0, Math.min(o.n - 1, Math.floor((x - o.x0) / WIZFF.tile)))]);
const wizFFPoolAt = (ph, x) => ph.pools.find(o => x > o.x0 && x < o.x1) || null;
// the ice slabs and the geyser pillar as solids (rebuilt each tick)
function wizFFSolids(ph) {
  const K = WIZFF, F = K.floor, out = ph.solids.filter(r => !r.off);
  for (const o of ph.pools) for (let i = 0; i < o.n; i++) if (o.ice[i] > 0) out.push({ x0: o.x0 + i * K.tile, y0: F, x1: o.x0 + (i + 1) * K.tile, y1: F + 16, kind: 'ice', pool: o, i });
  for (const pc of ph.pieces) if (pc.geyser && pc.geyser.ice > 0) out.push({ x0: pc.geyser.x - 22, y0: pc.geyser.y, x1: pc.geyser.x + 22, y1: F, kind: 'pillar' });
  return out;
}
function wizFFFreezeAt(st, x) {
  const ph = st.ph, o = wizFFPoolAt(ph, x);
  if (!o) return false;
  const i = Math.floor((x - o.x0) / WIZFF.tile);
  if (i < 0 || i >= o.n) return false;
  const was = o.ice[i] > 0; o.ice[i] = Math.max(o.firm > 0 ? o.ice[i] : 0, wizFFIceLife(st));
  return !was;
}
// a pool that both have crossed freezes over for good, slab by slab from the far bank, so that whoever walks back can
// always come home (pool.firm = the time since)
const WIZFF_FIRM = 1e6, wizFFFirmAge = (o, i) => o.firm - (o.n - 1 - i) * 0.07;
function wizFFFirm(pc, dt) {
  const o = pc.pool, K = WIZFF, d = pc.island; o.firm = (o.firm || 0) + dt;
  for (let i = 0; i < o.n; i++) { const x = o.x0 + i * K.tile; if (o.ice[i] < WIZFF_FIRM && wizFFFirmAge(o, i) >= 0 && !(d && x + K.tile > d.x0 && x < d.x1)) o.ice[i] = WIZFF_FIRM; }
}
// FROST's press (or a held step): the tile ahead and underfoot, and whatever frost answers nearby
function wizFFFrost(st, p, press) {
  const ph = st.ph, K = WIZFF, F = K.floor, cx = p.x + p.w / 2, f = p.face || 1;
  let any = false;
  if (wizFFFreezeAt(st, cx + f * 30)) any = true;
  if (wizFFFreezeAt(st, cx)) any = true;
  if (!press) { if (any) Sfx.play('wizFFIce'); return; }
  for (const pc of ph.pieces) {
    if (pc.plant && Math.abs(pc.plant.x - cx) < 90) { pc.plant.frozen = K.plantT; pc.plant.mouth = 0; any = true; wizPop(st, pc.plant.x, F - 80, 'Frozen shut!', '#dff4ff', 14); }
    if (pc.fire) pc.fire.out.forEach((o, k) => { const tx = pc.fire.x0 + (k + 0.5) * K.tile; if (!o && (Math.abs(tx - (cx + f * 24)) < 46 || Math.abs(tx - cx) < 62)) { pc.fire.out[k] = true; any = true; puff(tx, F - 10, 6, 'rgba(220,240,255,0.9)'); } });
    if (pc.geyser && Math.abs(pc.geyser.x - cx) < 90 && p.y + p.h > F - 10) {
      const g = pc.geyser; g.ice = Math.max(WIZFF.pillar, wizFFIceLife(st)); any = true;   // (a pillar lasts long enough for both to climb with careful jumps)
      // (anyone standing in the spout rides the new pillar up)
      for (const q of G.players) if (q.x + q.w > g.x - 22 && q.x < g.x + 22 && q.y + q.h > g.y) Object.assign(q, { y: g.y - q.h, vy: 0, grounded: true });
    }
    if (pc.snap && wizFFSnapFrost(st, pc.snap, cx)) any = true;
    if (pc.lift && wizFFLiftFrost(st, pc.lift, p)) any = true;
  }
  wizStats(st).frosts++;
  wizSparks(cx + f * 30, F - 6, 'frost', 8);
  Sfx.play(any ? 'wizFFIce' : 'wizFFFizz');
}
// FLAME's jet, this tick: thorns and ice walls burn, lamps light, ice melts
function wizFFFlame(st, p, dt) {
  const ph = st.ph, K = WIZFF, F = K.floor, cx = p.x + p.w / 2, f = p.face || 1;
  const a = f > 0 ? cx + 6 : cx - 6 - K.jet, b = a + K.jet, y0 = p.y - 10, y1 = p.y + p.h + 6;
  for (const r of ph.solids) {
    if (r.off || (r.kind !== 'thorn' && r.kind !== 'icewall')) continue;
    if (r.x1 > a && r.x0 < b && r.y1 > y0 && r.y0 < y1) {
      r.burn += dt;
      if (Math.random() < 0.3) puff(r.x0 + Math.random() * (r.x1 - r.x0), r.y1 - Math.random() * 120, 4, r.kind === 'thorn' ? 'rgba(255,140,60,0.9)' : 'rgba(200,240,255,0.9)');
      if (r.burn >= K.burn) { r.off = true; wizStats(st).burns++; Sfx.play(r.kind === 'thorn' ? 'wizFFBurn' : 'wizFFMelt'); wizPop(st, (r.x0 + r.x1) / 2, r.y0 + 20, r.kind === 'thorn' ? 'Crackle!' : 'Drip drip!', '#ffb070', 16); }
    }
  }
  for (const o of ph.pools) if (!(o.firm > 0)) for (let i = 0; i < o.n; i++) {
    const t0 = o.x0 + i * K.tile;
    if (p.x + p.w > t0 && p.x < t0 + K.tile) continue;   // (never the slab under FLAME's own feet)
    if (o.ice[i] > 0 && t0 + K.tile > a && t0 < b && F > y0 - 30 && F < y1 + 30) { o.ice[i] = 0; puff(t0 + 20, F, 5, 'rgba(220,240,255,0.8)'); Sfx.play('wizFFMelt'); }
  }
  for (const pc of ph.pieces) {
    if (pc.lamp && !pc.lamp.lit && pc.lamp.x > a - 10 && pc.lamp.x < b + 10 && Math.abs(pc.lamp.y - (p.y + p.h / 2)) < 60) { pc.lamp.lit = true; pc.door.off = true; Sfx.play('wizFFLamp'); wizPop(st, pc.lamp.x, pc.lamp.y - 30, 'The door opens!', '#ffd23f', 16); }
    if (pc.geyser && pc.geyser.ice > 0 && pc.geyser.x > a && pc.geyser.x < b) { pc.geyser.ice = 0; Sfx.play('wizFFMelt'); }
    if (pc.snap && y1 > F - 40) wizFFSnapFlame(st, pc.snap, a, b, dt);
    if (pc.lift) wizFFLiftFlame(st, pc.lift, p, a, b, dt);
  }
  const g = ph.gulp;
  if (g && f < 0 && (g.mode === 'swim' || g.mode === 'wind') && g.x > a - 14 && g.x < cx && (g.hot += dt * 2) > 0.3) {
    g.mode = 'dive'; g.t = 0; g.hot = 0; g.hits++; g.x0d = g.x; Sfx.play('wizFFYelp'); wizPop(st, g.x, F - 70, 'Yowch! Hot!', '#ffb070', 20); wizSparks(g.x, F - 40, 'flame', 14); if (g.hits === 1) wizReact(st, 'happy', 'Right on the whiskers! He\'ll be back, mind.');
  }
}

/* ---------- Old Gulper, the moat fish ---------- */
const wizFFGulpPool = ph => (ph.gulp ? ph.pools.filter(o => o.x0 >= ph.gulp.x0 && o.x1 <= ph.gulp.x1) : []);
function wizFFGulpStep(st, dt) {
  const ph = st.ph, K = WIZFF.gulp, g = ph.gulp, F = WIZFF.floor, ps = G.players;
  if (!g || g.mode === 'gone') return;
  g.t += dt; g.hot = Math.max(0, g.hot - dt);
  const over = ps.filter(p => { const o = wizFFPoolAt(ph, wizFFCx(p)); return o && o.x0 >= g.x0; }), last = over.length ? Math.min(...over.map(wizFFCx)) : null, lead = Math.max(...ps.map(wizFFCx));
  if (g.mode === 'sleep') {
    if (last != null && lead > g.x0 + 190) { g.mode = 'swim'; g.t = 0; g.x = Math.min(last, g.x0 + 40) - 150; Sfx.play('wizFFGulp'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.3); wizNews(st, 'Old Gulper is awake! FLAME, turn round and singe his nose!', false, 4); wizReact(st, 'shocked', 'Oh dear. Nobody fed the moat.', 2.6); }
    return;
  }
  if (ps.every(p => wizFFCx(p) > g.x1 + 6 && p.grounded)) { g.mode = 'gone'; g.t = 0; Sfx.play('wizFFGulp'); wizPop(st, g.x1 - 60, F - 60, 'Blub.', '#bfe0ff', 18); return; }
  if (g.mode === 'swim') {
    const want = last != null ? last - 50 : Math.min(lead - 150, g.x1 - 60);
    g.x += clamp(want - g.x, -K.v * dt, K.v * dt);
    if (last != null && last - g.x < K.near) { g.mode = 'wind'; g.t = 0; Sfx.play('wizFFGulpUp'); for (const p of ps) wizWarn(st, p.id, K.wind); }
  } else if (g.mode === 'wind') {
    g.x += K.v * 0.5 * dt;
    if (g.t > K.wind) { g.mode = 'lunge'; g.t = 0; }
  } else if (g.mode === 'lunge') {
    g.x += K.jump / K.lunge * dt;
    if (g.t > K.lunge) {
      g.mode = 'dive'; g.t = 0; g.x0d = g.x; Sfx.play('wizFFSnap'); FX.splash(g.x, F, 2, '#bfe9ff'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.25);
      for (const o of wizFFGulpPool(ph)) for (let i = 0; i < o.n; i++) { const m = o.x0 + (i + 0.5) * WIZFF.tile; if (o.ice[i] > 0 && m > g.x - 110 && m < g.x + 24) { o.ice[i] = 0; FX.shards(m, F, 3, ['#e8f8ff', '#9fd4f0'], 200); } }
      for (const p of ps) { const c = wizFFCx(p); if (wizFFPoolAt(ph, c) && c > g.x - 116 && c < g.x + 30 && p.y + p.h > F - 56) wizFFPop(st, p, 'Gulp! ...Ptooey!'); }
    }
  } else if (g.mode === 'dive') {
    const u = Math.min(1, g.t / 0.7); g.x = g.x0d - WIZFF.gulp.back * u;
    if (g.t > K.daze) { g.mode = 'swim'; g.t = 0; }
  }
}

/* ---------- the Snapdragon ---------- */
function wizFFSnapFrost(st, s, cx) {
  if (s.off || s.mode !== 'stuck' || Math.abs(s.tx - cx) > 95) return false;
  s.mode = 'ice'; s.t = 0; s.ice = s.iceN = WIZFF.snap.freeze * (st.ph.gold ? 1.5 : 1); wizPop(st, s.tx, WIZFF.floor - 90, 'Frozen solid!', '#dff4ff', 18); wizSparks(s.tx, WIZFF.floor - 30, 'frost', 16); return true;
}
function wizFFSnapFlame(st, s, a, b, dt) {
  if (s.off) return;
  const F = WIZFF.floor; s.tip = Math.max(0, s.tip - dt);
  if (s.mode === 'ice' && s.tx > a - 6 && s.tx < b) { s.ice -= dt * 4; if (s.tip <= 0) { s.tip = 2.5; wizPop(st, s.tx, F - 80, 'You\'re thawing it! Go past it!', '#ffb070', 15); } return; }
  if (b < s.x - 46 || a > s.x + 46) return;
  s.hot = 0.15;
  if (s.mode !== 'ice') { if (s.tip <= 0) { s.tip = 2.5; wizPop(st, s.x - 60, F - 130, 'It shakes it off! FROST a stuck head first.', '#ffffff', 15); } return; }
  s.burn += dt;
  if (Math.random() < 0.4) puff(s.x - 30 + Math.random() * 40, F - 60 - Math.random() * 90, 5, 'rgba(255,140,60,0.9)');
  if (s.burn >= WIZFF.snap.burn) {
    s.burn = 0; s.hp--; s.mode = 'back'; s.t = 0; s.gone = 1; wizStats(st).burns++; Sfx.play('wizFFBurn'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.3);
    if (s.hp <= 0) { s.off = true; s.gate.off = true; s.t = 0; Sfx.play('wizFFDone'); wizPop(st, s.x, F - 210, 'It blooms! How lovely.', '#ffd23f', 24); for (let i = 0; i < 3; i++) wizSparks(s.x - 40 + i * 40, F - 160, 'flame', 12); wizReact(st, 'happy', 'It only wanted a good pruning!'); }
    else wizPop(st, s.x, F - 200, 'Fwoosh! ' + (s.hp === 1 ? 'One head left!' : s.hp + ' heads left!'), '#ffd23f', 20);
  }
}
function wizFFSnapStep(st, dt) {
  const s = st.ph.snap, K = WIZFF.snap, F = WIZFF.floor, ps = G.players;
  if (!s) return;
  s.t += dt; s.hot = Math.max(0, s.hot - dt); s.gone = Math.max(0, (s.gone || 0) - dt);
  if (s.off) { s.bloom = Math.min(1, s.bloom + dt * 0.8); return; }
  const inside = ps.filter(p => wizFFCx(p) > s.x0 + 30);
  if (!s.met && inside.length) { s.met = true; s.t = -0.8; Sfx.play('wizFFRoar'); wizNews(st, 'The Snapdragon! Dodge its bite, FROST the stuck head, then FLAME its pot!', false, 4.4); }
  const n = K.heads - s.hp;
  if (s.mode === 'rest') {
    if (!inside.length || s.t < K.rest) return;
    s.turn ^= 1; const q = inside.find(p => p.id === s.turn) || inside[0];
    s.tx = clamp(wizFFCx(q) + q.vx * 0.12, s.x0 + 60, s.x - 165); s.mode = 'rear'; s.t = 0; Sfx.play('wizFFRear'); wizWarn(st, q.id, K.warn[n]);
  } else if (s.mode === 'rear') { if (s.t > K.warn[n]) { s.mode = 'bite'; s.t = 0; } }
  else if (s.mode === 'bite') {
    if (s.t < 0.14) return;
    s.mode = 'stuck'; s.t = 0; Sfx.play('wizFFSnap'); FX.hit(s.tx, F - 8, { k: 0.8, col: '#ffd9a0', dir: -1.57 });
    for (const p of ps) if (Math.abs(wizFFCx(p) - s.tx) < K.r && p.y + p.h > F - 44) { if (wizOops(st, p, { word: 'Chomp!', kind: 'snap', fromX: s.tx + (wizFFCx(p) >= s.tx ? -4 : 4) })) { wizStats(st).splashes++; wizFFMiss(st, 1); } }
  } else if (s.mode === 'stuck') { if (s.t > K.stuck) { s.mode = 'back'; s.t = 0; } }
  else if (s.mode === 'ice') { s.ice -= dt; if (s.ice <= 0) { s.mode = 'back'; s.t = 0; s.burn = Math.max(0, s.burn - 0.4); wizPop(st, s.tx, F - 80, 'It thawed!', '#ffffff', 16); FX.shards(s.tx, F - 20, 10, ['#e8f8ff', '#9fd4f0'], 240); } }
  else if (s.mode === 'back' && s.t > 0.5) { s.mode = 'rest'; s.t = 0; }
}

/* ---------- the steam lift ---------- */
const wizFFAboard = (L, p) => p.grounded && Math.abs(p.y + p.h - L.plate.y0) < 3 && wizFFCx(p) > L.x0 - 4 && wizFFCx(p) < L.x1 + 4;
function wizFFLiftFrost(st, L, p) {
  if (L.top || !wizFFAboard(L, p) || Math.abs(wizFFCx(p) - L.mid) > WIZFF.lift.reach || L.ice) return false;
  if (!G.players.every(q => wizFFAboard(L, q))) { if (L.tip <= 0) { L.tip = 2; wizPop(st, L.mid, L.plate.y0 - 110, 'Both on the plate first!', '#ffffff', 16); } return false; }
  L.ice = true; L.boil = 0; Sfx.play('wizFFClink'); wizSparks(L.mid, L.plate.y0 - 56, 'frost', 10); return true;
}
function wizFFLiftFlame(st, L, p, a, b, dt) {
  if (L.top || !wizFFAboard(L, p) || b < L.mid - 12 || a > L.mid + 12) return;
  if (!L.ice) { if (L.tip <= 0) { L.tip = 2.4; wizPop(st, L.mid, L.plate.y0 - 110, 'Empty! It needs ice.', '#ffffff', 15); } return; }
  L.boil += dt / WIZFF.lift.boil;
  if (L.boil >= 1) { L.ice = false; L.boil = 0; L.n++; L.puff = 1; L.tgt = Math.min(WIZFF.lift.h + 12, L.tgt + WIZFF.lift.puff); wizStats(st).burns++; Sfx.play('wizFFSteam'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.12); }
}
function wizFFLiftStep(st, dt) {
  const L = st.ph.lift, K = WIZFF.lift, F = WIZFF.floor;
  if (!L) return;
  L.tip = Math.max(0, L.tip - dt); L.puff = Math.max(0, L.puff - dt * 1.4);
  const was = L.h;
  if (!L.top) {
    const all = G.players.every(p => wizFFAboard(L, p) || (!p.grounded && wizFFCx(p) > L.x0 - 6 && wizFFCx(p) < L.x1 + 30 && p.y + p.h <= L.plate.y0 + 4));
    // (it sinks slowly between puffs, but never below the last brass catch it passed: six on the way up)
    L.catch = Math.max(L.catch || 0, Math.floor(L.h / (K.h / 6) + 0.04) * K.h / 6);
    if (L.tgt > 0) L.tgt = Math.max(all ? L.catch : 0, L.tgt - (all ? K.sink * (st.ph.gold ? 0.4 : 1) : K.drop) * dt);
    if (!all && L.h < 2) L.catch = 0;
    L.h += clamp(L.tgt - L.h, -K.drop * dt, K.rise * dt);
    if (L.h >= K.h - 0.5) { L.h = L.tgt = K.h; L.top = true; Sfx.play('wizFFDone'); wizPop(st, L.mid, F - K.h - 90, 'Up on the roof!', '#ffd23f', 22); }
  }
  L.plate.dy = -(L.h - was); L.plate.y0 = F - L.h; L.plate.y1 = L.plate.y0 + 16;
  // (a brass rail comes up while it hangs in the air: nobody walks off it by accident.
  // Only for whoever is at it: a partner who jumps somewhere else in the room stays there)
  L.rail = !L.top && L.h > 8;
  if (L.rail) for (const p of G.players) if (p.y + p.h <= L.plate.y0 + 6 && wizFFCx(p) > L.x0 - 20 && wizFFCx(p) < L.x1 + 20) { if (p.x < L.x0 + 4) { p.x = L.x0 + 4; p.vx = Math.max(0, p.vx); } else if (p.x + p.w > L.x1 - 4) { p.x = L.x1 - 4 - p.w; p.vx = Math.min(0, p.vx); } }
}

// somebody is still down in the ice house when the lift is up: a warm puff of steam carries them after it
function wizFFFloat(st, p, dt) {
  const L = st.ph.lift, roof = WIZFF.floor - WIZFF.lift.h;
  if (!L || !L.top || (p.y + p.h <= roof + 24 && !p.steam)) { p.steam = 0; return false; }
  if (!p.steam) { p.steam = 0.01; Sfx.play('wizFFSteam'); wizPop(st, wizFFCx(p), p.y - 24, 'Up you go!', '#ffffff', 15); }
  p.steam += dt; p.vx = p.vy = 0; p.grounded = false; p.ground = null; p.jumping = false;
  p.x += clamp(L.mid - p.w / 2 - p.x, -260 * dt, 260 * dt); p.y -= Math.min(1, p.steam * 2) * 330 * dt;
  if (p.y + p.h <= roof - 8 && Math.abs(wizFFCx(p) - L.mid) < 40) { p.steam = 0; p.y = roof - 2 - p.h; }
  else p.y = Math.max(p.y, roof - 60 - p.h);
  return true;
}

/* ---------- the sled ---------- */
// the snow slope: its height every 10 px, level where the water lies, a ramp at the end, then the far bank
function wizFFRunMake(x) {
  const K = WIZFF.run, x0 = x + 430, H = [], n = Math.round((K.len + K.gap + 1500) / 10), L0 = K.len, obs = [];
  for (const [k, u, look] of [['gap', 640], ['wall', 1270, 'snowman'], ['gap', 1870], ['wall', 2400, 'thorn'], ['wall', 2880, 'snowman'], ['gap', 3420], ['wall', 3950, 'ice'], ['gap', 4430], ['fish', L0 + 250]]) obs.push({ k, x: x0 + u, w: k === 'gap' ? 160 : 0, look, ice: 0, burn: 0, done: false, gone: 0 });
  let y = WIZFF.floor - WIZFF.lift.h;
  for (let i = 0; i <= n; i++) {
    const u = i * 10; H.push(y);
    let s = 0.2 + 0.13 * Math.cos(u * 0.0052 + 0.4) + 0.08 * Math.cos(u * 0.0131);
    s *= clamp(u / 240, 0, 1);
    for (const o of obs) if (o.k === 'gap') { const d = Math.max(0, (o.x - x0) - u, u - (o.x - x0) - o.w); s *= clamp(d / 90, 0, 1); }
    if (u > L0 - 330 && u < L0) s = u > L0 - 230 ? -0.3 * clamp((u - L0 + 230) / 90, 0, 1) : s * clamp((L0 - 230 - u) / 100, 0, 1);
    if (u === L0) y += 74; else if (u > L0) s = 0; y += s * 10;
  }
  return { x0, L0: x0 + L0, x1: x0 + L0 + K.gap, end: x0 + L0 + K.gap + 620, H, obs, x: x0 - 70, y: H[0], v: 0, vy: 0, on: false, air: false, stop: null, rot: 0, t: 0, spit: 0, land: 0, bump: 0 };
}
function wizFFRunY(r, x) { const u = clamp((x - r.x0) / 10, 0, r.H.length - 1.001), i = Math.floor(u); return r.H[i] + (r.H[i + 1] - r.H[i]) * (u - i); }
const wizFFRunNext = r => r.obs.find(o => !o.done) || null;
// how far off the next thing is, from the sled's nose; null when nothing is near enough to cast at
function wizFFRunNear(r) { const o = wizFFRunNext(r); if (!o) return null; const d = o.x - r.x - WIZFF.run.front; return d < WIZFF.run.see * (o.k === 'fish' ? 2 : 1) ? { o, d } : null; }
function wizFFRunStep(st, dt) {
  const ph = st.ph, r = ph.run, K = WIZFF.run, ps = G.players, fr = ps[ph.frost], fl = ps[ph.flame];
  if (!r) return;
  r.t += dt; r.land = Math.max(0, r.land - dt * 2); r.bump = Math.max(0, r.bump - dt * 2);
  if (!r.on) {
    if (wizFFPc(ph).run && ps.every(p => p.grounded && Math.abs(wizFFCx(p) - r.x) < 58 && p.y + p.h < wizFFRunY(r, r.x) + 6)) { r.on = true; r.t = 0; r.v = 60; wizNews(st, WIZFF_NEWS[3], false, 4); wizSay(st, 'Hold tight! Cast only when it\'s your turn: ice and fire undo each other.', 3.4); Sfx.play('wizFFSled'); }
    return;
  }
  const near = wizFFRunNear(r);
  if (near) {
    const o = near.o, fA = !!fr.input.act, bA = !!fl.input.act;
    if (o.k === 'gap') { if (fA) o.ice += K.ice * dt; if (bA) o.ice -= K.undo * dt; o.ice = clamp(o.ice, 0, 1); }
    else { if (bA) o.burn += K.burn * (o.k === 'fish' ? 0.5 : 1) * dt; if (fA) o.burn -= K.undo * dt; o.burn = clamp(o.burn, 0, 1); }
    if (fA && Math.floor(r.t * 7) !== Math.floor((r.t - dt) * 7)) Sfx.play('wizFFIce');
    const ok = o.k === 'gap' ? o.ice >= 0.6 : o.burn >= 1;
    if (ok && o.k !== 'gap') { o.done = true; o.gone = 0.001; wizStats(st).burns++; Sfx.play(o.look === 'thorn' ? 'wizFFBurn' : o.k === 'fish' ? 'wizFFYelp' : 'wizFFMelt'); wizPop(st, o.x, wizFFRunY(r, o.x) - 90, o.k === 'fish' ? 'YOWCH!' : o.look === 'snowman' ? 'Drip... plop!' : o.look === 'thorn' ? 'Crackle!' : 'Whoosh!', '#ffb070', 20); if (o.k === 'fish') Cam.punch(0.08); }
    else if (ok && (near.d < 6 || r.stop === o)) { o.done = true; wizStats(st).frosts++; }
    else if (near.d < 4 && r.stop !== o) wizFFRunBump(st, r, o);
    if (o.done) r.stop = null;
  }
  for (const o of r.obs) if (o.gone) o.gone = Math.min(1, o.gone + dt * 2);
  const top = K.v * (ph.gold ? K.gold : 1);
  if (r.air) {
    r.vy += r.g * dt; r.y += r.vy * dt; r.x += r.v * dt; r.rot += (Math.atan2(r.vy, r.v) * 0.7 - r.rot) * Math.min(1, dt * 4);
    if (r.x > r.x1 && r.y >= wizFFRunY(r, r.x)) { r.air = false; r.y = wizFFRunY(r, r.x); r.land = 1; Sfx.play('wizFFThump'); FX.hit(r.x, r.y, { k: 1, col: '#e8f8ff', dir: -1.57 }); }
  } else {
    if (r.stop) r.v += (0 - r.v) * Math.min(1, dt * 7); else r.v += ((r.x > r.x1 ? Math.max(0, (r.end - r.x) * 0.9) : top) - r.v) * Math.min(1, dt * (r.x > r.x1 ? 6 : 1.6));
    r.x += r.v * dt;
    if (r.stop) r.x = Math.min(r.x, r.stop.x - K.front - 2);
    if (r.x > r.L0 - 4 && r.x < r.x1) { r.air = true; const T = K.gap / r.v; r.vy = -230; r.g = 2 * (74 + 6 + 230 * T) / (T * T); Sfx.play('wizFFSled'); }
    else { r.y = wizFFRunY(r, r.x); const a = Math.atan2(wizFFRunY(r, r.x + 26) - wizFFRunY(r, r.x - 26), 52); r.rot += (a - r.rot) * Math.min(1, dt * 12); }
  }
  // both sit on it
  for (const p of ps) { const d = p === fl ? 17 : -21; Object.assign(p, { x: r.x + d * Math.cos(r.rot) - p.w / 2, y: r.y - 12 + d * Math.sin(r.rot) - p.h, vx: 0, vy: 0, grounded: true, face: 1 }); }
  if (!ph.done && r.x > r.end - 60 && r.v < 60) { ph.done = true; wizPhaseDone(st, { say: 'Ice and fire, side by side. Frost and Flame are yours!' }); }
}
function wizFFRunBump(st, r, o) {
  const y = wizFFRunY(r, o.x) - 40; r.bump = 1;
  if (o.k === 'fish') {   // he snaps the sled out of the air and spits it back up the slope
    wizTeamOops(st, { x: r.x, y: r.y - 50, word: 'Gulp! ...Ptooey!', kind: 'sled' }); Object.assign(r, { x: r.L0 - 640, v: 40, vy: 0, air: false, stop: null, spit: 1 }); r.y = wizFFRunY(r, r.x); o.burn = 0; Sfx.play('wizFFGulp');
  } else { r.stop = o; r.x = Math.min(r.x, o.x - WIZFF.run.front - 4); r.v = -120; wizTeamOops(st, { x: r.x, y, word: o.k === 'gap' ? 'Whoa! Water!' : 'Bump!', kind: 'sled' }); }
  wizFFMiss(st, 3);
}
const wizFFMiss = (st, part) => { const n = wizMiss(st, 'p' + part); if (n >= WIZ.goldAfter && wizGoldOnce(st, 'ff' + part, part === 3 ? 'Gold runners! The sled goes slower now.' : 'Gold frost! Ice lasts ' + WIZFF.goldIce + ' s now.')) st.ph.gold = true; };
// the piece is done?
function wizFFPieceDone(ph, pc) {
  const ps = G.players, past = x => ps.every(p => p.x + p.w / 2 > x && p.grounded);
  switch (pc.kind) {
    case 'water': return past(pc.pool.x1 + 10);
    case 'raft': return pc.thorn.off && past(pc.pool.x1 + 10);
    case 'plant': return past(pc.plant.x + 40);
    case 'thorn': return pc.thorn.off;
    case 'fire': return past(pc.fire.x1 + 10);
    case 'lamp': return pc.lamp.lit;
    case 'snap': return pc.snap.off && past(pc.snap.x + 30);
    case 'geyser': return ps.every(p => p.y + p.h <= pc.ledgeY + 2 && p.grounded);
    case 'icewall': return pc.wall.off;
    case 'lift': return pc.lift.top && ps.every(p => p.grounded && p.y + p.h <= WIZFF.floor - WIZFF.lift.h + 2);
    case 'door': return ps.every(p => p.x + p.w / 2 > pc.x - 60);
  }
  return false;
}
// the geyser piece whose ledge somebody still has to climb (a fall from it sends the plan back there)
function wizFFGeyserPc(ph) {
  const gp = ph.pieces.slice(0, ph.pc + 1).reverse().find(q => q.geyser);
  if (!gp) return null;
  const lx = gp.geyser.x + 26, ps = G.players;
  if (gp === wizFFPc(ph)) return gp;
  return ps.some(p => p.grounded && p.y + p.h > gp.ledgeY + 4 && p.x + p.w / 2 < lx + 360 && p.x + p.w / 2 > gp.geyser.x - 300) ? gp : null;
}
function wizFFPlan(st) {
  const ph = st.ph, K = WIZFF, F = K.floor, ps = G.players, fr = ps[ph.frost], fl = ps[ph.flame], out = [null, null];
  let pc = wizFFPc(ph);
  const fcx = fr.x + fr.w / 2, lcx = fl.x + fl.w / 2;
  // somebody fell off (or never got up) an ice house ledge they still need: back to its geyser
  const gp = wizFFGeyserPc(ph);
  if (gp) pc = gp;
  // somebody is back before a pool they had crossed (its ice is long gone): bridge that one again
  const bk = !gp && ph.pieces.find(q => q.pool && !(q.pool.firm > 0) && q !== pc && q.pool.x1 < (pc.flag || 1e9) && Math.max(fcx, lcx) < q.pool.x1 + 20 && Math.min(fcx, lcx) < q.pool.x1 - 4);
  if (bk) pc = bk;
  let A = { why: 'walk', x: fcx + 200 }, B = { why: 'walk', x: lcx + 200 };   // A: FROST, B: FLAME
  const near = Math.abs(fcx - lcx) < 90;
  switch (pc.kind) {
    case 'water': case 'raft': {
      const o = pc.pool, island = pc.island || null;
      const thornUp = island && !pc.thorn.off;
      // FROST bridges ahead when FLAME is close; FLAME follows a step behind (never ahead of the ice)
      const goal = thornUp ? island.x0 + 30 : o.x1 + 70;
      if (fcx < o.x0 - 10 && !near) A = { why: 'wait', x: o.x0 - 20 };
      else A = { why: 'bridge', x: fcx > o.x0 && fcx - lcx > 80 ? fcx : goal, hold: fcx < goal - 10 && fcx > o.x0 - 44 };   // (on the bridge: waits for FLAME to catch up)
      B = fcx > o.x1 + 4 && !thornUp ? { why: 'follow', x: clamp(fcx - 34, o.x1 + 30, o.x1 + 36) }   // (off the ice: close up, or both stand there a step short of the end of this piece)
        : { why: 'follow', x: Math.min(fcx - 34, goal - 34), trail: true };
      if (thornUp && fcx > island.x0 + 4 && lcx > island.x0 - 4) B = { why: 'burn', x: island.x0 + 24, hold: true };
      if (thornUp && fcx > island.x0) { A = { why: 'wait', x: island.x0 + 46 }; if (lcx < island.x0 + 4) B = { why: 'follow', x: island.x0 + 24 }; }
      // FLAME left behind (the ice melted under them, or they lagged): FROST comes back for them, laying ice that way
      // (or the ice between them is melting and FLAME won't step on it)
      const weak = lcx + 20 > o.x0 && lcx + 20 < o.x1 && wizFFIceAt(ph, o, lcx + 20) <= 1.2;
      if (fcx > o.x0 - 10 && lcx < o.x1 + 4 && fl.grounded && (Math.abs(fcx - lcx) > 110 || (weak && fcx - lcx > 60))) A = { why: 'bridge', x: lcx + (fcx > lcx ? 44 : -44), hold: true, back: true };
      // Old Gulper close behind: FLAME turns round and singes his nose
      const g = ph.gulp;
      if (g && (g.mode === 'swim' || g.mode === 'wind') && lcx - g.x < 150 && lcx > g.x && wizFFPoolAt(ph, lcx)) B = { why: 'ward', x: lcx, face: -1, hold: true };
      break;
    }
    case 'plant': {
      const pl = pc.plant;
      A = pl.frozen > 1.5 ? { why: 'walk', x: pl.x + 90 } : { why: 'freeze', x: pl.x - 64, tap: Math.abs(fcx - (pl.x - 64)) < 20 };
      B = pl.frozen > 1.5 ? { why: 'walk', x: pl.x + 60 } : { why: 'wait', x: pl.x - 110 };
      break;
    }
    case 'thorn': A = { why: 'wait', x: pc.thorn.x0 - 120 }; B = { why: 'burn', x: pc.thorn.x0 - 70, hold: Math.abs(lcx - (pc.thorn.x0 - 70)) < 30 }; break;
    case 'fire': {
      const nx = pc.fire.out.findIndex(o => !o), fx = nx < 0 ? pc.fire.x1 + 80 : pc.fire.x0 + nx * K.tile - 26;
      A = { why: 'freeze', x: fx, tap: nx >= 0 && Math.abs(fcx - fx) < 12 };
      { const lim = nx < 0 ? pc.fire.x1 + 40 : pc.fire.x0 - 40; B = { why: 'follow', x: Math.min(fcx - 30, lim), trail: true }; }
      break;
    }
    case 'lamp': A = { why: 'wait', x: pc.lamp.x - 110 }; B = { why: 'burn', x: pc.lamp.x - 70, hold: Math.abs(lcx - (pc.lamp.x - 70)) < 20 }; break;
    case 'snap': {
      const s = pc.snap, up = s.mode === 'rear' || s.mode === 'bite', away = x => (Math.abs(x - s.tx) < 62 ? s.tx + (x < s.tx && s.tx - 80 > s.x0 ? -74 : 74) : x);
      if (s.off) { A = { why: 'walk', x: s.x + 90 }; B = { why: 'walk', x: s.x + 60 }; break; }
      const home = s.x - 340;
      A = up ? { why: 'dodge', x: away(fcx), quick: Math.abs(fcx - s.tx) < 62 } : s.mode === 'stuck' ? { why: 'freeze', x: s.tx + (fcx < s.tx ? -56 : 56), tap: Math.abs(fcx - s.tx) < 84 } : { why: 'wait', x: s.mode === 'ice' ? s.tx - 70 : home - 40 };
      const spot = s.x - 112;
      B = s.mode === 'ice' && s.ice > 0.4 ? { why: 'burn', x: spot, hold: Math.abs(lcx - spot) < 26, pot: true } : up ? { why: 'dodge', x: away(lcx), quick: Math.abs(lcx - s.tx) < 62 } : { why: 'wait', x: s.mode === 'stuck' ? Math.max(lcx, s.tx + 70 < spot ? Math.min(spot, s.tx + 80) : lcx) : home + 60 };
      break;
    }
    case 'geyser': {
      const g = pc.geyser, up = p => p.y + p.h <= pc.ledgeY + 2;
      if (g.ice <= 1.2 && (!up(fr) || !up(fl))) A = { why: 'freeze', x: g.x - 50, tap: Math.abs(fcx - (g.x - 50)) < 14 && (Math.abs(lcx - fcx) < 120 || up(fl)) };
      else A = { why: 'climb', x: up(fr) ? g.x + 160 : g.x, up: true };
      B = up(fl) ? { why: 'walk', x: g.x + 110 } : g.ice > 1.2 ? { why: 'climb', x: g.x, up: true } : { why: 'wait', x: g.x - 90 };
      break;
    }
    case 'icewall': A = { why: 'wait', x: pc.wall.x0 - 120 }; B = { why: 'burn', x: pc.wall.x0 - 70, hold: Math.abs(lcx - (pc.wall.x0 - 70)) < 30 }; break;
    case 'lift': {
      const L = pc.lift, on = p => wizFFAboard(L, p), up = L.plate.y0 < F - 6, far = p => !on(p) && up && !L.top;
      if (L.top) { A = { why: 'walk', x: L.x1 + 90 }; B = { why: 'walk', x: L.x1 + 60 }; break; }
      A = far(fr) ? { why: 'wait', x: L.x0 - 40 } : { why: 'board', x: L.mid + 52, tap: on(fr) && on(fl) && !L.ice && Math.abs(fcx - L.mid - 52) < 30 };
      const bx = lcx < L.mid - 24 ? clamp(lcx, L.mid - 88, L.mid - 34) : L.mid - 58;
      B = far(fl) ? { why: 'wait', x: L.x0 - 60 } : { why: L.ice ? 'burn' : 'board', x: bx, hold: on(fl) && L.ice && Math.abs(lcx - bx) < 30 };
      break;
    }
    case 'run': {
      const r = pc.run, q = r.on ? wizFFRunNear(r) : null;
      if (!r.on) { A = { why: 'sled', x: r.x - 21 }; B = { why: 'sled', x: r.x + 17 }; break; }
      A = { why: 'ride', x: fcx, hold: !!q && q.o.k === 'gap' && !q.o.done, ride: true }; B = { why: 'ride', x: lcx, hold: !!q && q.o.k !== 'gap' && !q.o.done, ride: true };
      break;
    }
    case 'door': A = { why: 'door', x: pc.x - 20 }; B = { why: 'door', x: pc.x - 30 }; break;
  }
  // (a partner who walks back is not followed past the start of this piece)
  if (pc.flag != null) { if (A.why === 'follow' || A.why === 'wait') A.x = Math.max(A.x, Math.min(fcx, pc.flag - 60, lcx + 380)); if (B.why === 'follow') B.x = Math.max(B.x, Math.min(lcx, pc.flag - 60, fcx + 380)); }
  out[ph.frost] = A; out[ph.flame] = B;
  return out;
}
function wizFFPop(st, p, word) {
  const ph = st.ph, pc = wizFFPc(ph), F = WIZFF.floor;
  const to = { x: pc.flag - (p.id === ph.flame ? 40 : 0), y: pc.y || F };
  FX.splash(wizFFCx(p), F, 1.2, '#bfe9ff');
  if (!wizOops(st, p, { word, kind: 'splash', to })) Object.assign(p, { x: to.x - p.w / 2, y: to.y - p.h, vx: 0, vy: 0 });
  wizStats(st).splashes++;
  st.cam.x = Math.min(st.cam.x, Math.max(0, to.x - 200));
  wizFFMiss(st, pc.part);
}
function wizFFStep(st, dt) {
  const ph = st.ph, K = WIZFF, F = K.floor, ps = G.players, fr = ps[ph.frost], fl = ps[ph.flame], ride = ph.run && ph.run.on;
  ph.t += dt;
  if (st.idle) { wizFFCoast(st, dt); return; }
  if (ph.done) { if (ride) wizFFRunStep(st, dt); wizFFCam(st, dt); return; }
  // the ice melts, the plant thaws
  for (const pc of ph.pieces.slice(0, ph.pc)) if (pc.pool && !(ph.gulp && ph.gulp.mode !== 'gone' && pc.pool.x0 >= ph.gulp.x0)) wizFFFirm(pc, dt);
  for (const o of ph.pools) for (let i = 0; i < o.n; i++) if (o.ice[i] > 0 && !(o.firm > 0)) { const was = o.ice[i]; o.ice[i] = Math.max(0, o.ice[i] - dt); if (was > K.crack && o.ice[i] <= K.crack) Sfx.play('wizFFCrack'); }
  for (const pc of ph.pieces) {
    if (pc.geyser && pc.geyser.ice > 0) pc.geyser.ice = Math.max(0, pc.geyser.ice - dt);
    if (pc.plant) pc.plant.frozen = Math.max(0, pc.plant.frozen - dt);
  }
  // FROST: a press, or the held action laying a bridge as they walk.   FLAME: the jet while held
  if (ride) { fr.pendingAct = fl.pendingAct = false; }
  else {
    if (fr.pendingAct) { fr.pendingAct = false; wizFFFrost(st, fr, true); ph.holdT = K.holdEvery; ph.frostT = 0.3; }
    else if (fr.input.act && (ph.holdT -= dt) <= 0) { ph.holdT = K.holdEvery; wizFFFrost(st, fr, false); }
    fl.pendingAct = false;
    if (fl.input.act) wizFFFlame(st, fl, dt);
  }
  if (fr.input.act) ph.frostT = 0.12; else ph.frostT = Math.max(0, ph.frostT - dt);
  ph.jetT[fl.id] = fl.input.act ? Math.min(1, ph.jetT[fl.id] + dt) : 0;
  if (fl.input.act && Math.floor(ph.t * 8) !== Math.floor((ph.t - dt) * 8)) Sfx.play('wizFFJet');
  wizFFLiftStep(st, dt);
  // moving
  if (!ride) {
    const sol = wizFFSolids(ph);
    for (const p of ps) {
      if (wizFFFloat(st, p, dt)) continue;
      wizBody(p, dt, sol);
      if (p.x < st.cam.x) { p.x = st.cam.x; p.vx = Math.max(0, p.vx); } else if (p.x > st.cam.x + W - p.w) { p.x = st.cam.x + W - p.w; p.vx = Math.min(0, p.vx); }
    }
  }
  wizFFRunStep(st, dt);
  // hazards: the plant, the fire, the water, Old Gulper, the Snapdragon
  const pc = wizFFPc(ph);
  for (const q of ph.pieces) {
    if (q.plant) wizFFPlant(st, dt, q.plant);
    if (q.fire) for (const p of ps) {
      const cx = p.x + p.w / 2;
      if (p.y + p.h >= F - 2 && p.y < F && cx > q.fire.x0 && cx < q.fire.x1 && !q.fire.out[Math.floor((cx - q.fire.x0) / K.tile)]) { knock(p, -260, -320, 0.3, 0); wizPop(st, cx, p.y - 20, 'Hot! Frost it first.', '#ffb070', 16); Sfx.play('wizFFBurn'); }
    }
  }
  wizFFGulpStep(st, dt);
  wizFFSnapStep(st, dt);
  for (const p of ps) {
    const cx = p.x + p.w / 2, o = wizFFPoolAt(ph, cx);
    if (o && p.y + p.h > F + 24 && p.y < F + 200) {
      const melted = ph.jetT[fl.id] > 0 && p !== fl;
      wizFFPop(st, p, melted ? 'Sizzle! Splash!' : 'Splash!');
    }
  }
  // pieces
  if (pc && wizFFPieceDone(ph, pc)) {
    ph.pc++;
    if (pc.kind === 'door') { const n = wizFFPc(ph).part; wizNews(st, WIZFF_NEWS[n]); wizSay(st, n === 1 ? 'Mind the plants, dears. They mind you.' : 'Brr! Mittens on. Next stop: the roof.', 2.6); Sfx.play('wizDoor'); }
    else { Sfx.play('wizFFDone'); if (wizFFPc(ph).lift && pc.kind !== 'lift') wizNews(st, 'The steam lift: FROST drops ice in the globe, FLAME boils it. Up you go!', false, 4); }
  }
  wizFFCam(st, dt);
  wizFFHints(st);
}
function wizFFPlant(st, dt, pl) {
  const K = WIZFF, F = K.floor;
  if (pl.frozen > 0) { pl.mouth = 0; return; }
  pl.snapT = Math.max(0, pl.snapT - dt);
  const near = G.players.filter(p => Math.abs(p.x + p.w / 2 - pl.x) < K.plant.reach + 30 && p.y + p.h > F - 60);
  if (near.length && pl.snapT <= 0) {
    pl.mouth += dt;
    if (pl.mouth >= K.plant.warn) {
      for (const p of near) if (Math.abs(p.x + p.w / 2 - pl.x) < K.plant.reach + 14) { const d = p.x + p.w / 2 < pl.x ? -1 : 1; knock(p, d * 300, -300, 0.4, 0); wizPop(st, p.x + p.w / 2, p.y - 20, 'Snap! Freeze it first.', '#ffffff', 16); }
      Sfx.play('wizFFSnap'); pl.mouth = 0; pl.snapT = 0.8;
    }
  } else pl.mouth = Math.max(0, pl.mouth - dt);
}
function wizFFHints(st) {
  const ph = st.ph, P = wizFFPlan(st), A = P[ph.frost], B = P[ph.flame];
  if (wizFree(st, ph.frost)) {
    if (A.why === 'bridge' && A.hold) wizHint(st, ph.frost, 'Hold ' + wizKey(ph.frost, 'act') + ' and walk: an ice bridge!', { live: true, cpu: 'Ice bridge coming up!' });
    else if (A.why === 'freeze' && A.tap) wizHint(st, ph.frost, 'Frost it! ' + wizKey(ph.frost, 'act'), { live: true, cpu: 'Freezing it!', life: 1.4 });
    else if (A.why === 'board' && A.tap) wizHint(st, ph.frost, 'Ice into the globe! ' + wizKey(ph.frost, 'act'), { live: true, cpu: 'Ice, coming up!', life: 1 });
    else if (A.quick) wizHint(st, ph.frost, 'Get off the shadow!', { live: true, cpu: 'Yikes!', life: 0.8 });
    else if (A.ride && A.hold) wizHint(st, ph.frost, 'FROST! Hold ' + wizKey(ph.frost, 'act'), { live: true, cpu: 'Freezing it!', life: 0.7 });
  }
  if (wizFree(st, ph.flame)) {
    if (B.why === 'ward') wizHint(st, ph.flame, 'Turn round! Hold ' + wizKey(ph.flame, 'act') + '!', { live: true, cpu: 'Back, fish!', life: 1 });
    else if (B.why === 'burn' && B.hold) wizHint(st, ph.flame, B.pot ? 'Burn the pot! Hold ' + wizKey(ph.flame, 'act') : 'Hold ' + wizKey(ph.flame, 'act') + ': flame!', { live: true, cpu: 'Fwoosh!', life: 1.4 });
    else if (B.quick) wizHint(st, ph.flame, 'Get off the shadow!', { live: true, cpu: 'Yikes!', life: 0.8 });
    else if (B.ride && B.hold) wizHint(st, ph.flame, 'FLAME! Hold ' + wizKey(ph.flame, 'act'), { live: true, cpu: 'Fwoosh!', life: 0.7 });
  }
}
function wizFFCam(st, dt) {
  const ph = st.ph, ps = G.players, r = ph.run, k = n => Math.min(1, (dt || 0) * n), c = st.hm, at = (x, y) => ({ x: x - st.cam.x, y: y - st.cam.y });
  let lead = null, hx = 800, hy = 178;
  if (r && r.on) {
    st.cam.x += (r.x - 270 - st.cam.x) * k(9); r.spit = Math.max(0, r.spit - (dt || 0)); st.cam.y += (r.y - 330 - st.cam.y) * k(5); lead = { x: 700, y: 300 }; hx = 790; hy = 200;
  } else {
    const want = clamp((ps[0].x + ps[1].x) / 2 - W / 2 + 60, 0, r ? r.x0 - 560 : 1e9), feet = Math.max(ps[0].y + ps[0].h, ps[1].y + ps[1].h);
    st.cam.x += (want - st.cam.x) * k(3); st.cam.y += (Math.min(0, (ph.lift && ph.lift.h > 4 || feet < 200 ? feet - 400 : 0)) - st.cam.y) * k(4);
    const s = ph.snap, g = ph.gulp;
    if (s && !s.off && s.met && ps.every(p => wizFFCx(p) > s.x0)) { lead = at(s.x + 20, 260); hx = 300; }
    else if (g && g.mode !== 'sleep' && g.mode !== 'gone') lead = at(Math.max(g.x - 60, Math.min(ps[0].x, ps[1].x) - 330), 380);
  }
  if (Cam.on) Cam.lead = lead;
  c.x += (st.cam.x + hx - c.x) * k(r && r.on ? 6 : 2); c.y += (st.cam.y + hy + Math.sin(ph.t * 0.9) * 8 - c.y) * k(5); c.face = -1;
  if (c.pose === 'talk' && !st.say) c.pose = 'idle';
}
function wizFFCoast(st, dt) {
  const ph = st.ph;
  if (!ph.pieces) { wizCoast(dt); return; }
  for (const p of G.players) { p.vx = 0; p.vy = 0; p.pendingJump = false; p.pendingAct = false; }
  if (ph.done && ph.run && ph.run.on) wizFFRunStep(st, dt || 0);
  wizFFCam(st, dt || 0);
}

WIZ_PHASES.frostflame = {
  setup(st, L) { wizFFSetup(st, L); },
  step(st, dt) { wizFFStep(st, dt); },
  coast(st, dt) { wizFFCoast(st, dt); },
  plan(st) { return wizFFPlan(st); },
  labels(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.frost ? 'frost' : 'flame')); },
  roles(st) { const ph = st.ph; return [0, 1].map(id => (id === ph.frost ? 'Frost!' : 'Flame!')); },
  jobKeys(st) { return st.ph.frost === 1 ? ['flame', 'frost'] : ['frost', 'flame']; },
  legend(st) { const ph = st.ph; return { pip: ph.frost === 0 ? 'hold to lay ice' : 'hold to flame', bo: ph.frost === 1 ? 'hold to lay ice' : 'hold to flame', pad: 'hold the action to frost or flame,' }; },
  hudText(st) { const ph = st.ph; return 'Part ' + (Math.min(3, wizFFPc(ph).part) + 1) + ' of 4'; },
  where: st => ['The Moat', 'The Greenhouse', 'The Ice House', 'The Sled Run'][Math.min(3, wizFFPc(st.ph).part)],
  progress(st) { const ph = st.ph; return { n: Math.min(4, wizFFPc(ph).part + (ph.done ? 1 : 0)), of: 4 }; },
  hide: st => !!(st.ph.run && st.ph.run.on),
  busy: st => !!(st.ph.run && st.ph.run.on),
  at: wizFFAt,
  // the pictures: art-frostflame.js
  backdrop(st) { return WZFROSTFLAME.backdrop(st); },
  drawBack(st) { WZFROSTFLAME.back(st); },
  draw(st) { WZFROSTFLAME.things(st); },
  drawTop(st) { WZFROSTFLAME.top(st); },
  hud(st) { WZFROSTFLAME.hud(st); },
  statLine(st) { const s = st.stats.frostflame; return s && s.frosts ? s.frosts + ' frosts, ' + s.burns + ' burns' : ''; },
};

/* ---------- sounds ---------- */
Sfx.extra.wizFFIce = function () { this.tone(1600, 0.08, 'triangle', 0.03, 2400); };
Sfx.extra.wizFFFizz = function () { this.tone(900, 0.06, 'sine', 0.015, 600); };
Sfx.extra.wizFFCrack = function () { this.tone(2400, 0.04, 'square', 0.015, 1200); };
Sfx.extra.wizFFJet = function () { this.tone(140, 0.12, 'sawtooth', 0.015, 90); };
Sfx.extra.wizFFBurn = function () { this.tone(300, 0.2, 'sawtooth', 0.025, 80); };
Sfx.extra.wizFFMelt = function () { this.tone(700, 0.15, 'sine', 0.025, 300); };
Sfx.extra.wizFFLamp = function () { [392, 523, 659].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.035, null, i * 0.07)); };
Sfx.extra.wizFFSnap = function () { this.tone(220, 0.08, 'square', 0.04, 110); };
Sfx.extra.wizFFClink = function () { this.tone(1800, 0.15, 'triangle', 0.035); };
Sfx.extra.wizFFDone = function () { this.tone(660, 0.1, 'triangle', 0.03, 880); };

Sfx.extra.wizFFGulp = function () { this.tone(90, 0.5, 'sine', 0.09, 45); this.tone(200, 0.35, 'sine', 0.04, 90, 0.08); };
Sfx.extra.wizFFGulpUp = function () { this.tone(70, 0.6, 'sawtooth', 0.04, 160); this.tone(420, 0.1, 'square', 0.02, null, 0.1); this.tone(420, 0.1, 'square', 0.02, null, 0.4); };
Sfx.extra.wizFFYelp = function () { this.tone(700, 0.18, 'sawtooth', 0.03, 1500); this.tone(300, 0.3, 'sine', 0.05, 90, 0.12); };
Sfx.extra.wizFFRoar = function () { this.tone(120, 0.6, 'sawtooth', 0.05, 60); this.tone(180, 0.5, 'square', 0.02, 70, 0.05); };
Sfx.extra.wizFFRear = function () { this.tone(160, 0.5, 'sawtooth', 0.028, 340); };
Sfx.extra.wizFFSteam = function () { for (let i = 0; i < 5; i++) this.tone(1800 + i * 300, 0.32, 'sawtooth', 0.007, 700, i * 0.02); this.tone(110, 0.3, 'triangle', 0.06, 220); };
Sfx.extra.wizFFSled = function () { this.tone(500, 0.6, 'sawtooth', 0.012, 1100); this.tone(880, 0.12, 'triangle', 0.03, null, 0.05); this.tone(1175, 0.16, 'triangle', 0.03, null, 0.16); };
Sfx.extra.wizFFThump = function () { this.tone(110, 0.25, 'triangle', 0.09, 50); };

/* ---------- the room ---------- */
wizRoom('frostflame', {
  jobs: {
    frost: { title: 'Frost', act: 'frost', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump',
      howTo: ['Hold frost to lay an ice bridge as you walk. It freezes plants and fire too.'] },
    flame: { title: 'Flame', act: 'flame', legend: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump',
      howTo: ['Hold flame to burn thorns, light lamps and melt ice. Not the ice bridge!'] },
  },
  act: { label: 'frost', labels: ['frost', 'flame'] },
  tip: 'Hold the action! Frost lays ice over water and freezes plants and fire; flame burns thorns and lights lamps.',
  legend: { pip: 'hold to lay ice', bo: 'hold to flame', pad: 'hold the action to frost or flame,' },
  map: WIZ_EMPTY_MAP, noTiles: true, cam: { zoom: 1.2, min: 1, look: 40, pad: [120, 90], leash: false, y: 0.58 },
});
