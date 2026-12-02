/* Pip & Bo - 44-4 Hydra Marsh: the plan of the marsh. Numbers only (no three.js), read by the rules, the computer
   brain, the scenery and the tools.

   The pair travel toward -Z (up the screen, away from the viewer) through four parts with no break:
     part 0  The Reed Path       the stilt village at the start (z 6 .. -2), a plank road winding into the reeds, the
                                 scout head's clearing (centre CLEAR)
     part 1  The Sunken Temple   a drowned temple (centre TEMPLE), the first arena
     part 2  The Flooded Causeway (built after the look gate)
     part 3  The Heart of the Marsh (built after the look gate)
   Ground: everything walkable is a MOVER3 solid with a `kind`: 'plank' (top 0.14), 'mud' (top 0), 'stone' (marble
   slabs, top 0.08), 'turtle'. Everywhere else is open water: a floor at WATER_Y the heroes can fall onto (the rules put
   them back on the last safe ground with a splash; Pip's torch goes out). A strike that lands on mud sticks; on stone,
   plank or turtle it bounces.
   HM.solids()            a fresh list of solids (the rules own them: brambles, vines, bridges and rising stones change)
   HM.kindAt(solids, x, z) the kind of ground under a point ('water' when none)
   HM.road                the plank road's middle line [[x, z], ...] and HM.roadAt(s) -> { x, z, dx, dz } by distance
   HM.feat                every thing on the way: brambles (Pip burns), ropes and vines (Bo cuts), braziers, the bridges
   HM.arenas              where the hydra fights: its body, the floor the heads may strike, the head slots
   HM.zones               where the camera sits for each stretch, by z
*/
'use strict';

const HYDRA_MARSH = (function () {
  const HM = {};
  const WATER_Y = -0.75, PLANK = 0.14, STONE = 0.08, ROAD_W = 2.6;
  HM.WATER_Y = WATER_Y; HM.PLANK = PLANK; HM.STONE = STONE; HM.ROAD_W = ROAD_W;

  /* ---------- the plank road (part 0) ---------- */
  const ROAD = [[0, 1.2], [0, -11], [2.5, -19], [2.5, -31], [-1.5, -40], [-1.5, -52], [1.5, -60], [1.5, -73.6]];
  HM.road = ROAD;
  const segs = []; let L = 0;
  for (let i = 0; i < ROAD.length - 1; i++) {
    const [ax, az] = ROAD[i], [bx, bz] = ROAD[i + 1], len = Math.hypot(bx - ax, bz - az);
    segs.push({ ax, az, bx, bz, len, s0: L, dx: (bx - ax) / len, dz: (bz - az) / len }); L += len;
  }
  HM.roadLen = L;
  HM.roadAt = function (s) {
    s = Math.max(0, Math.min(L, s));
    for (const g of segs) if (s <= g.s0 + g.len + 1e-9) { const u = s - g.s0; return { x: g.ax + g.dx * u, z: g.az + g.dz * u, dx: g.dx, dz: g.dz, s }; }
    const g = segs[segs.length - 1]; return { x: g.bx, z: g.bz, dx: g.dx, dz: g.dz, s: L };
  };
  // the nearest point of the road to (x, z): { s, d, x, z }
  HM.roadNear = function (x, z) {
    let best = null;
    for (const g of segs) {
      const u = Math.max(0, Math.min(g.len, (x - g.ax) * g.dx + (z - g.az) * g.dz)), px = g.ax + g.dx * u, pz = g.az + g.dz * u, d = Math.hypot(x - px, z - pz);
      if (!best || d < best.d) best = { s: g.s0 + u, d, x: px, z: pz };
    }
    return best;
  };
  // a point beside the road: s along it, o across (+ = right of travel)
  HM.beside = function (s, o) { const r = HM.roadAt(s); return [r.x - r.dz * o, r.z + r.dx * o]; };

  // Gaps in the planks (open water), by distance along the road. kind: 'gap' (a jump), 'turtle' (a turtle in the middle
  // to step on), 'channel' (too wide to jump: a log bridge drops across once its rope is cut)
  HM.cuts = [
    { id: 'gap1', s0: 10.0, s1: 11.5, kind: 'gap' },
    { id: 'turtle', s0: 15.6, s1: 20.4, kind: 'turtle' },
    { id: 'chan1', s0: 28.4, s1: 33.6, kind: 'channel', rope: 'rope1' },
    { id: 'chan2', s0: 60.2, s1: 65.4, kind: 'channel', rope: 'rope2' },
  ];

  /* ---------- the clearing (end of part 0) and the temple (part 1) ---------- */
  const CLEAR = { x: 0, z: -84, r: 10.2 };
  const TEMPLE = { x: 14, z: -125, r: 13.2 };
  HM.CLEAR = CLEAR; HM.TEMPLE = TEMPLE;
  // the stepping stones that rise out of the water when the scout head is sealed (the way on to the temple)
  HM.rise = [[6.4, -93.2], [7.6, -95.4], [8.8, -97.6], [9.9, -99.8], [11.0, -102.0], [12.0, -104.2], [12.9, -106.4], [13.6, -108.8], [14.0, -110.6]];

  /* ---------- things on the way ----------
     bramble   a black thorn wall across the way (Pip holds to burn it; orange band). Solid until burned.
     rope      a rope on a post (Bo cuts it; pale band): drops its bridge
     vine      a vine curtain across the way (Bo cuts it; pale band). Solid until cut.
     brazier   lit by Pip walking into it with a lit torch; relights a dead torch. `cover` braziers never go out.
     roots     a low log across the road (jump it)
   x, z are where the thing stands; `at` the point a hero must be near to work it (reach R) */
  const B = (id, s, o) => { const [x, z] = HM.beside(s, o || 0), r = HM.roadAt(s); return { id, s, x, z, rot: Math.atan2(r.dx, r.dz) }; };
  HM.feat = {
    roots: [B('roots1', 6.2), B('roots2', 41.2)],
    brambles: [Object.assign(B('bramble1', 24.2), { first: true }), B('bramble2', 46.0), B('bramble3', 57.6)],
    ropes: [Object.assign(B('rope1', 27.3, 1.75), { cut: 'chan1' }), Object.assign(B('rope2', 59.2, -1.75), { cut: 'chan2' })],
    vines: [B('vine1', 51.6)],
    braziers: [
      Object.assign(B('braz0', 0.4, -2.2), { lit: true, cover: true, village: true }),
      Object.assign(B('braz1', 36.4, -2.6), { lit: false, first: true }),
      { id: 'brazC', x: -7.6, z: -79.4, lit: true, cover: true },
      // the temple: four at the edge (cold, the safe relight spots) and one under the porch that never goes out
      ...[45, 135, 225, 315].map((a, i) => ({ id: 'brazT' + i, x: TEMPLE.x + Math.sin(a * Math.PI / 180) * 11.2, z: TEMPLE.z + Math.cos(a * Math.PI / 180) * 11.2, lit: false, temple: true })),
      { id: 'brazTP', x: TEMPLE.x + 2.4, z: TEMPLE.z + 13.4, lit: true, cover: true, temple: true },
    ],
  };
  HM.REACH = { chop: 1.55, sear: 1.5, burn: 1.75, cut: 1.6, brazier: 0.95, glob: 1.7 };

  /* ---------- solids ---------- */
  // a box along a direction: centre (x, z), length along (dx, dz), width across
  const along = (x, z, dx, dz, len, w, y0, y1, extra) => Object.assign({ x, z, w, d: len, y0, y1, rot: Math.atan2(dx, dz) }, extra || {});
  // a round floor of 3 turned squares (a 12-sided disc)
  const disc = (cx, cz, r, y1, kind, extra) => [0, 30, 60].map(a => Object.assign({ x: cx, z: cz, w: r * 2, d: r * 2, y0: y1 - 1.2, y1, rot: a * Math.PI / 180, kind }, extra || {}));
  // a round floor of radius r: 18 squares turned 5 degrees apart (MOVER3 solids are boxes). Their union stays between
  // 0.979 r and 1.021 r, so it matches the round mud the scenery draws (three squares would reach out to 1.41 r).
  HM.FLOOR_OUT = 1.021;
  const roundFloor = (cx, cz, r, kind) => Array.from({ length: 18 }, (_, i) => ({ x: cx, z: cz, w: r / 1.385 * 2, d: r / 1.385 * 2, y0: -1.2, y1: 0, rot: i * 5 * Math.PI / 180, kind }));
  HM.solids = function () {
    const out = [];
    // open water everywhere (the floor a hero falls onto)
    out.push({ x: 0, z: -150, w: 600, d: 700, y0: WATER_Y - 2, y1: WATER_Y, rot: 0, kind: 'water' });
    // the village decks (start): a wide plank deck on stilts and the road's first boards
    out.push({ x: 0, z: 3.4, w: 9.5, d: 5.6, y0: -0.5, y1: PLANK, rot: 0, kind: 'plank', id: 'deck' });
    out.push({ x: -6.2, z: 2.2, w: 3.6, d: 3.2, y0: -0.5, y1: PLANK, rot: 0.1, kind: 'plank', id: 'deckW' });
    out.push({ x: 6.0, z: 1.6, w: 3.4, d: 3.6, y0: -0.5, y1: PLANK, rot: -0.12, kind: 'plank', id: 'deckE' });
    // a rail along the back of the deck (the road down from Olympus arrives from the right)
    out.push({ x: 0, z: 6.35, w: 9.5, d: 0.3, y0: PLANK, y1: 1.2, rot: 0, kind: 'rail' });
    // the road: plank runs between the cuts, a square at each bend
    const breaks = [0, ...HM.cuts.flatMap(c => [c.s0, c.s1]), L];
    for (let i = 0; i < breaks.length; i += 2) {
      const s0 = breaks[i], s1 = breaks[i + 1];
      for (const g of segs) {
        const a = Math.max(s0, g.s0), b = Math.min(s1, g.s0 + g.len);
        if (b - a < 0.05) continue;
        const m = (a + b) / 2 - g.s0;
        out.push(along(g.ax + g.dx * m, g.az + g.dz * m, g.dx, g.dz, b - a + (b < s1 - 0.01 ? 0.3 : 0), ROAD_W, -0.5, PLANK, { kind: 'plank' }));
      }
    }
    for (let i = 1; i < ROAD.length - 1; i++) {
      const s = segs[i].s0; if (HM.cuts.some(c => s > c.s0 - 1.5 && s < c.s1 + 1.5)) continue;
      out.push({ x: ROAD[i][0], z: ROAD[i][1], w: ROAD_W * 1.05, d: ROAD_W * 1.05, y0: -0.5, y1: PLANK, rot: Math.atan2(segs[i].dx, segs[i].dz), kind: 'plank' });
    }
    // the turtle (a broad shell in the middle of the turtle gap)
    { const c = HM.cuts.find(q => q.id === 'turtle'), r = HM.roadAt((c.s0 + c.s1) / 2); out.push({ x: r.x, z: r.z, w: 1.7, d: 1.8, y0: -0.6, y1: 0.12, rot: Math.atan2(r.dx, r.dz), kind: 'turtle', id: 'turtle' }); }
    // the log bridges over the channels (ghosts until their rope is cut)
    for (const c of HM.cuts.filter(q => q.kind === 'channel')) { const r = HM.roadAt((c.s0 + c.s1) / 2); out.push(along(r.x, r.z, r.dx, r.dz, c.s1 - c.s0 + 0.9, 2.1, -0.4, 0.2, { kind: 'plank', id: 'bridge:' + c.id, ghost: true, bridge: c.id })); }
    // roots (low logs to jump)
    for (const f of HM.feat.roots) out.push({ x: f.x, z: f.z, w: ROAD_W + 0.4, d: 0.42, y0: 0, y1: 0.42, rot: f.rot, kind: 'roots', id: f.id });
    // brambles and vines: walls across the road
    for (const f of HM.feat.brambles) out.push({ x: f.x, z: f.z, w: ROAD_W + 0.8, d: 0.9, y0: -0.2, y1: 1.9, rot: f.rot, kind: 'bramble', id: f.id });
    for (const f of HM.feat.vines) out.push({ x: f.x, z: f.z, w: ROAD_W + 0.8, d: 0.5, y0: -0.2, y1: 2.6, rot: f.rot, kind: 'vine', id: f.id });
    // banks beside the road: the brazier's mud bank, and the rope posts (a post is a wall)
    { const f = HM.feat.braziers.find(q => q.id === 'braz1'), [bx, bz] = HM.beside(f.s, -1.8); out.push({ x: bx, z: bz, w: 3.6, d: 3.8, y0: -0.6, y1: 0, rot: f.rot, kind: 'mud', id: 'bank1' }); }
    for (const f of HM.feat.braziers) out.push({ x: f.x, z: f.z, w: 0.62, d: 0.62, y0: -0.6, y1: 1.05, rot: 0, kind: 'brazier', id: f.id });
    for (const f of HM.feat.ropes) out.push({ x: f.x, z: f.z, w: 0.34, d: 0.34, y0: -0.6, y1: 1.6, rot: 0, kind: 'post', id: f.id });
    // the clearing: mud, three old marble slabs, the sheltered brazier's footing
    out.push(...roundFloor(CLEAR.x, CLEAR.z, CLEAR.r, 'mud'));
    // the landing where the road meets it, and the muddy spit out toward the rising stones
    out.push({ x: 1.5, z: -74.7, w: 3.0, d: 3.0, y0: -0.6, y1: 0, rot: 0, kind: 'mud', id: 'landing' });
    out.push({ x: 5.6, z: -92.0, w: 2.6, d: 2.6, y0: -0.6, y1: 0, rot: 0.6, kind: 'mud', id: 'spit' });
    out.push({ x: -4.2, z: -80.2, w: 2.8, d: 2.2, y0: -0.5, y1: STONE, rot: 0.15, kind: 'stone' });
    out.push({ x: 5.2, z: -86.4, w: 2.3, d: 2.6, y0: -0.5, y1: STONE, rot: -0.4, kind: 'stone' });
    out.push({ x: -0.8, z: -90.6, w: 2.2, d: 1.6, y0: -0.5, y1: STONE, rot: 0.05, kind: 'stone' });
    // the rising stones (ghosts until the scout head is sealed)
    HM.rise.forEach(([x, z], i) => out.push({ x, z, w: 2.5, d: 2.5, y0: -0.6, y1: STONE, rot: 0.3 + i * 0.4, kind: 'stone', id: 'rise' + i, ghost: true, rise: i }));
    // the temple: a mud floor, marble islands, the porch, the leaning ring of columns (some fallen), the beast's
    // body in the middle (a wall while it is up)
    out.push(...roundFloor(TEMPLE.x, TEMPLE.z, TEMPLE.r, 'mud'));
    out.push({ x: TEMPLE.x, z: TEMPLE.z + 14.2, w: 7.2, d: 3.4, y0: -0.6, y1: STONE, rot: 0, kind: 'stone', id: 'porch' });
    for (const s of HM.templeSlabs) out.push({ x: TEMPLE.x + s[0], z: TEMPLE.z + s[1], w: s[2], d: s[3], y0: -0.5, y1: STONE, rot: s[4], kind: 'stone' });
    for (const c of HM.columns) if (!c.gone) {
      if (c.fallen) out.push({ x: c.fx, z: c.fz, w: 0.95, d: c.flen, y0: 0, y1: 0.85, rot: c.frot, kind: 'column', id: c.id });
      else out.push({ x: c.x, z: c.z, w: 1.0, d: 1.0, y0: -0.5, y1: 6, rot: c.a, kind: 'column', id: c.id });
    }
    for (const sd of disc(TEMPLE.x, TEMPLE.z, 3.0, 3.5, 'body', { y0: -2, id: 'body' })) out.push(sd);
    return out;
  };
  // the temple's marble islands [dx, dz, w, d, rot] (round the middle, where strikes bounce)
  HM.templeSlabs = [[-6.2, 3.4, 2.8, 2.2, 0.3], [5.8, 5.2, 2.4, 2.6, -0.5], [7.4, -4.6, 3.0, 2.0, 0.9], [-4.6, -6.8, 2.2, 2.6, -0.2], [0.6, 8.6, 2.0, 1.6, 0.1]];
  // the ring of columns (16 round the rim; three fallen across the mud, one gone where the porch is, two by the breach
  // that the tail knocks down at the end of the part)
  HM.columns = Array.from({ length: 16 }, (_, i) => {
    const a = i / 16 * Math.PI * 2, r = TEMPLE.r + 0.55;
    const c = { id: 'col' + i, i, a, x: TEMPLE.x + Math.sin(a) * r, z: TEMPLE.z + Math.cos(a) * r, lean: ((i * 37) % 11 - 5) * 0.012 };
    if (i === 0) c.gone = true; // the porch (south)
    if (i === 5 || i === 11) { c.fallen = true; c.flen = 4.6; c.frot = a + 1.3; c.fx = TEMPLE.x + Math.sin(a) * (r - 2.2); c.fz = TEMPLE.z + Math.cos(a) * (r - 2.2); }
    if (i === 6 || i === 7) c.breach = true;
    return c;
  });

  /* ---------- the hydra's arenas ----------
     body: where the beast's body sits in the water (neck roots ring it). floor: the circle strikes may land in (the
     rules keep a shadow inside it, on walkable ground, with room to run out). */
  HM.arenas = {
    clear: { id: 'clear', part: 0, body: { x: -5.0, z: -99.0, r: 2.6, y: -0.6 }, floor: { x: CLEAR.x, z: CLEAR.z, r: CLEAR.r - 0.8 }, reach: 25 },
    temple: { id: 'temple', part: 1, body: { x: TEMPLE.x, z: TEMPLE.z, r: 3.0, y: 0.2 }, floor: { x: TEMPLE.x, z: TEMPLE.z, r: TEMPLE.r - 0.9, r0: 4.1 }, reach: 16 },
  };

  /* ---------- parts, checkpoints, camera zones ---------- */
  HM.parts = [
    { id: 'reeds', name: 'The Reed Path', start: [[-0.8, 3.6], [0.8, 3.6]], target: 80 },
    { id: 'temple', name: 'The Sunken Temple', start: [[13.2, -109.6], [14.8, -109.6]], target: 120 },
    { id: 'causeway', name: 'The Flooded Causeway', start: [[13.2, -109.6], [14.8, -109.6]], target: 110 },
    { id: 'heart', name: 'The Heart of the Marsh', start: [[13.2, -109.6], [14.8, -109.6]], target: 120 },
  ];
  // the camera for a spot (by the pair's middle): pitch, distance range, and how far ahead along the way to look
  // camera zones: the camera sits `elev` degrees above the aim point, its gaze lifted to `look` degrees down,
  // so the far marsh and Olympus show along the top of the picture; distance is fitted between min and max
  HM.camAt = function (x, z, st) {
    if (st && st.arena === 'temple' || Math.hypot(x - TEMPLE.x, z - TEMPLE.z) < TEMPLE.r + 2) return { elev: 36, look: 25, min: 16, max: 32, ahead: [0, 0, -0.5], fov: 50 };
    if (st && st.arena === 'clear' || Math.hypot(x - CLEAR.x, z - CLEAR.z) < CLEAR.r + 3) return { elev: 30, look: 19, min: 14, max: 28, ahead: [0, 0, -0.5], fov: 50 };
    if (z < -88) return { elev: 24, look: 14, min: 12, max: 19, ahead: [0.6, 0, -1.2], fov: 46 };
    return { elev: 22, look: 13, min: 11, max: 17, ahead: [0, 0, -1], fov: 46 };
  };
  return HM;
})();
