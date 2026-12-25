/* Pip & Bo - Level 39-3 Cave Worm Chase (team, World 39 Crystal Caverns). */
'use strict';

/* ===== 39-3 Cave Worm Chase (mode 'caveworm', team, scrolls right, Gavyn's pick; rebuilt Dec 2026) =====
   The shards in the golem were broken teeth. The thing that bit it, a colossal crystal-eating cave worm, bursts out of the
   wall and comes after Pip and Bo. It follows light, and Bo has a satchel of glow gems.
   ONE run from the old mine to the golem's door, with five places. World px, y down, the land is a Crag (floors with pits
   between them). The mode owns the tick, the camera (Lens in world coordinates, Lens.free) and the picture (cave-worm-art.js).
   BOTH: ◀ ▶ run, ▲ jump (hold for higher), ▼ slide (fast downhill, and under low things).
   PIP all level long has the PICKAXE (action 'strike'): crystal walls (2 blows), marked mine props (the roof comes down on
     the worm), the root of a hanging crystal (it falls and is a bridge), crystals on the rails, the great echo crystal.
   BO all level long has the GLOW GEMS (action 'throw', up to 5, more grow along the way): thrown at the worm it stops to
     chew; near a glowing ring (a place to throw at) the gem goes there instead. Bo never has to aim.
   THE WORM (st.w): follows at about the pace of a good run; the further behind it is the faster it comes. Anyone it reaches
     is GULPED and spat out ahead (a Gulp, counted). Nothing ever sends you back.
   PLACES  1 The Old Gallery: low beams, pits, crystal walls, a prop, the first gem for the worm.
           2 The Crystal Cavern: its body leaps over the path in arches, mounds race at you under the floor (jump), it bursts
             out ahead and snaps (Bo's gem draws it aside), a pit too wide to jump (Pip's crystal bridge).
           3 The Ore Cart: both ride. Either ▲ hops the cart, ▼ ducks, Pip breaks crystals off the rails, Bo feeds the worm when
             it lunges; three giant mushrooms; a leap through its coils.
           4 The Dark: the lamps are broken. Its feelers sweep the floor with light: lie still (▼) while they pass, or it hears
             you. Bo throws a gem over the chasm, the worm goes after it, and its back is the bridge.
           5 The Fire Deep: a long slide with the worm right behind, then a dead end. Pip rings the echo crystal 4 times, Bo's
             gems draw the worm's bite away, and the wall opens its eyes: it is the golem.
   NOTHING WAITS FOR EVER: holding the action keeps swinging (K.press), a crystal wall or a root crumbles by itself 10 s after the
     first of them reached it, the worm that burst out ahead has its snack after 12 s, it lies down over the chasm on its own after
     13 s, and at the dead end it bumps the echo crystal itself when nobody rings it. From a standstill ▼ is a crawl, not a slide.
   SLIPS (counted): a fall into a pit (the mushrooms down there throw you back up), a bonk, a bite of the cart.
   GOLD HELP (after 3 gulps, both playing): the worm is a little slower. IDLE 12 s: a break, the clock stops.
   MODES.caveworm.plan(st, id) says what a hero should press now (the prompts and the computer brain read it).
   Sounds are Sfx.extra.caveworm*. */
(() => {
  const K = CAVE, TAU = Math.PI * 2;
  const S = {
    run: 300, acc: 2300, air: 1300, jumpV: 640, g: 1900, hold: 1150, maxFall: 1000, hw: 13, hh: 36, duckH: 21, slideV: 520, reach: 62,
    R: 118, keep: 370, slack: 0.5, chewT: 1.7, crushT: 2.6, gemMax: 5, throwCD: 0.45, strikeCD: 0.26, idleWait: 12,
    cartV: 470, cartHop: 560, cartG: 1500, leash: 560, leash2: 860, rings: 4, goldT: 165, silverT: 260,
  };

  /* ---------- the course ----------
     Written as one walk to the right: go(dx, dy) land that slopes, pit(w, dy) a hole, top(h) how high the roof is from here,
     put(kind, back, props) something `back` px behind the pen. */
  let _c = null;
  function course() {
    if (_c) return _c;
    const c = { floors: [], roofs: [[]], it: [], gems: [], pits: [], area: [], track: [], marks: {} }; let x = -900, y = 0, h = 270, f = [[x, y]];
    const go = (dx, dy = 0) => { const n = Math.max(1, Math.round(dx / 160)); for (let i = 1; i <= n; i++) { const u = i / n; f.push([x + dx * u, y + dy * K.smooth(u)]); c.roofs[0].push([x + dx * u, y + dy * K.smooth(u) - h - Math.sin((x + dx * u) * 0.013) * 14]); } x += dx; y += dy; };
    const top = n => { h = n; }, pit = (w, dy = 0) => { c.floors.push(f); c.pits.push({ x0: x, x1: x + w, y0: y, y1: y + dy, bed: Math.max(y, y + dy) + 176 }); x += w; y += dy; f = [[x, y]]; };
    const put = (kind, back = 0, o = {}) => { const q = Object.assign({ kind, x: x - back, y: 0, n: c.it.length }, o); c.it.push(q); return q; };
    const gems = (back, n, up = 34, gap = 46, arc = 0) => { for (let i = 0; i < n; i++) c.gems.push({ x: x - back + i * gap, up: up + Math.sin((i + 0.5) / n * Math.PI) * arc, col: (c.gems.length + i) % 7 }); };
    const area = name => c.area.push({ name, x });
    // 1 The Old Gallery
    area('mine'); go(1500); gems(260, 3); go(420, 26); put('beam', 60); go(420, -30); gems(180, 3, 30, 40); pit(150); go(520); gems(-10, 0); c.gems.push(...[0, 1, 2].map(i => ({ x: x - 520 - 110 + i * 36, up: 112, col: i }))); put('pod', 260);
    put('wall', 90); go(320); go(460, 110); gems(330, 4, 32, 60); go(300); put('rock', 130); go(300, -40); put('pod', 180); go(280); put('beam', 90); go(260); put('prop', 60); go(420); pit(160, -20); go(460); put('rock', 200); gems(330, 3, 84, 40, 20); go(240); put('wall', 60); go(420, 40); put('pod', 240);
    // 2 The Crystal Cavern
    top(300); go(300); area('crystal'); c.marks.vista = x; top(600); go(560, 60); gems(420, 4, 34, 60); pit(170, 10); go(620, -50); put('arch', 330, { w: 330 }); gems(420, 5, 34, 44); go(520); put('arch', 130, { w: 380 }); go(460); put('mound', 120); go(360); put('mound', 60); go(300, 40); put('pod', 180); go(420); put('mound', 170); gems(300, 3, 120, 40);
    go(560); put('burst', 160); go(420, -20); gems(240, 4, 34, 48); go(280); put('root', 90); { const q = put('bridge', 0); pit(430, 0); q.x0 = x - 430; q.x1 = x; } go(560); gems(400, 5, 34, 46); put('wall', 120); go(420, 60); put('pod', 260); put('rock', 110); go(420, -40); pit(180); go(620); put('beam', 330, { look: 'stone' }); put('wall', 70); top(320); go(420, 60); c.marks.cartIn = x;
    // 3 The Ore Cart: a railway on trestles over the mushroom wood
    area('grove'); go(260); c.marks.cart = x - 120; c.floors.push(f); const ty = [[x - 190, y]]; let tx = x; const roof = () => c.roofs[0].push([tx, y - h - Math.sin(tx * 0.013) * 14]), rail = (dx, dy = 0) => { const n = Math.max(1, Math.round(dx / 120)); for (let i = 1; i <= n; i++) ty.push([tx + dx * i / n, y + dy * K.smooth(i / n)]); tx += dx; y += dy; x = tx; roof(); }, gapR = (w, dy = 0) => { c.track.push(ty.splice(0)); tx += w; y += dy; x = tx; ty.push([tx, y]); roof(); };
    top(430); rail(380, 120); rail(340); put('cgem', 120, { n0: 4 }); rail(420, 40); put('low', 60); rail(520, -60); put('rail', 120); rail(420, 90); put('hop', 0); gapR(190, 20); rail(420, 40); put('rail', 60); rail(420, -80); put('low', 80); rail(360); put('lunge', 60, { side: -1 }); rail(760, 160); put('low', 260); put('hop', 0); gapR(210, 20); rail(480); put('rail', 200); top(540); rail(480, 60); put('ramp', 0);
    c.shrooms = [0, 1, 2].map(i => ({ x: x + 330 + i * 400, y: y + 130 + i * 24, s: -9 })); gapR(1500, 90); top(430); rail(420, 40); put('lunge', -60, { side: 1 }); rail(700, 60); put('rail', 60); rail(380); put('low', 60); rail(420, -70); put('hop', 0); gapR(200, 0); top(660); rail(560, 60); put('rail', 220); put('coil', 0); c.marks.coil = x; gapR(620, 60); top(480); rail(520, 40); c.marks.crash = x; c.track.push(ty.splice(0));
    // 4 The Dark
    f = [[x - 40, y + 8]]; y += 8; top(330); area('dark'); c.roofs[0].push([x, y - h]); go(420); gems(100, 0); go(1500, 30); c.marks.dark0 = x - 1750; c.marks.sweep = [x - 1350, x - 560]; put('pod', 1100); gems(420, 4, 30, 60); go(420, -20); c.marks.ledge = x; put('cast', 40); { const q = put('back', 0); pit(900, 0); q.x0 = x - 900; q.x1 = x; } go(700); gems(420, 4, 34, 50);
    // 5 The Fire Deep
    top(300); go(300, 30); area('deep'); top(560); put('wall', 40); go(300); c.marks.slide = x; for (const [dx, dy] of [[600, 230], [480, 130], [560, 260]]) { go(dx, dy); gems(dx * 0.6, 4, 24, 60); } put('rock', 40, { look: 'gem' }); go(420, 60); pit(230, 90); go(700, 320); put('low2', 300); gems(420, 5, 20, 52); go(520, 200); put('wall', 220); pit(240, 110); go(640, 250); put('rock', 300, { look: 'gem' }); put('low2', 60); go(520, 130); put('pod', 160); c.marks.arena = x; go(1160, 0); c.marks.bell = x - 330; c.marks.end = x; go(900);
    c.floors.push(f); area('end'); c.endX = x; _c = c; below(c);
    return c;
  }
  /* What lies below, only seen, never walked on (its own Crag, lowLand): the beds of the pits with the mushrooms that throw one
     back up (p.caps), and the floor of the wood the railway's trestles stand on. c.beds = the mushroom under every small hole in
     the rails, c.shrooms = the three giants. y of a mushroom = the top of its cap; h, pal, seed as A.springShroom wants them. */
  function below(c) {
    const A = K.art, T = c.track, x0 = c.marks.cart + 120, x1 = T[T.length - 1][T[T.length - 1].length - 1][0], stand = (q, cap, seed, wide, fl) => { q.pal = { cap, kind: 1, wide }; q.seed = seed; q.h = A.shroomFor(fl - q.y, q.pal, seed); return q; };
    c.low = []; c.beds = []; for (const p of c.pits) { const b = p.bed + 104, w = p.x1 - p.x0; c.low.push([[p.x0 - 90, b - 8], [p.x0 + w * 0.3, b + 5], [p.x0 + w * 0.7, b - 3], [p.x1 + 90, b - 6]]); const n = Math.max(1, Math.round(w / 150)); p.caps = Array.from({ length: n }, (_, i) => stand({ x: p.x0 + (i + 0.5) / n * w, y: p.bed - 14 + (i & 1) * 14 }, A.CAPS[(i + c.low.length) % 5], 12 + i % 4, 2.3, b)); }
    // the wood: a shallow valley under the rails, deeper where the giants stand
    const holes = T.slice(1).map((t, i) => [T[i][T[i].length - 1], t[0]]).map(([a, b]) => ({ x0: a[0], x1: b[0], w: b[0] - a[0], y: (a[1] + b[1]) / 2 })), dip = x => { let d = 184 + Math.sin(x * 0.0061) * 22 + Math.sin(x * 0.017) * 9; for (const h of holes) { const u = K.smooth(clamp(1 - Math.max(h.x0 - x, x - h.x1, 0) / 220, 0, 1)); d = K.lerp(d, h.w > 1000 ? 440 : 236, u); } return d; }, over = x => { const r = railY(x); if (r !== null) return r; const h = holes.find(q => x > q.x0 && x < q.x1); if (h) { const a = railY(h.x0), b = railY(h.x1); return K.lerp(a, b, (x - h.x0) / h.w); } return x < T[0][0][0] ? T[0][0][1] : railY(x1); };
    const w = []; for (let x = x0 - 80; x <= x1 + 80; x += 60) w.push([x, over(clamp(x, x0, x1)) + dip(x)]); c.wood = c.low.length; c.low.push(w); const fl = x => CragLand.at(w, x);
    for (const h of holes) if (h.w < 300) c.beds.push(stand({ x: h.x0 + 150, y: h.y + 122, s: -9 }, A.CAPS[(c.beds.length * 2 + 1) % 5], 33 + c.beds.length, 2.5, fl(h.x0 + 150)));
    c.shrooms.forEach((q, i) => stand(q, A.CAPS[[1, 2, 0][i]], 51 + i, 1.25, fl(q.x)));
  }
  const areaAt = x => { const L = course().area; let k = 0; while (k < L.length - 2 && x >= L[k + 1].x) k++; return k; };
  // the land itself, with the edge you see (its pictures and growths come from the art file)
  let _land = null, _low = null;
  const lowLand = () => { if (_low) return _low; const c = course(), o = K.wormArt.below(c, areaAt); _low = DPEN.ground(Crag.make(Object.assign({ key: 'cavewormlow', floors: c.low, wob: 5, step: 24, seed: 40 }, o)), o.looks); _low.fl = _low.lines.map(l => l.p); return _low; };
  const woodY = x => { const p = lowLand().fl[course().wood]; return CragLand.at(p, clamp(x, p[0][0], p[p.length - 1][0])); };
  function land() { if (_land) return _land; const c = course(), o = K.wormArt.land(c, areaAt); _land = DPEN.ground(Crag.make(Object.assign({ key: 'caveworm', floors: c.floors, roofs: c.roofs, wob: 4, step: 20, sides: 26, seed: 39 }, o)), o.looks); _land.fl = _land.lines.slice(0, c.floors.length).map(l => l.p); for (const q of c.it) q.y = ground(q.x) === null ? railY(q.x) || 0 : ground(q.x); for (const g of c.gems) { const y = ground(g.x); g.y = (y === null ? nearY(g.x) : y) - g.up; } return _land; }
  function ground(x) { const L = _land.fl; for (const p of L) if (x >= p[0][0] && x <= p[p.length - 1][0]) return CragLand.at(p, x); return null; }
  const roofY = x => { const L = _land.lines[_land.lines.length - 1].p, n = L.length; for (let i = 1; i < n; i++) if ((L[i][0] - x) * (L[i - 1][0] - x) <= 0) return L[i][1]; return way(x) - 300; };
  const pitAt = x => course().pits.find(p => x > p.x0 && x < p.x1) || null;
  const nearY = x => { const p = pitAt(x); if (p) return K.lerp(p.y0, p.y1, (x - p.x0) / (p.x1 - p.x0)); const r = railY(x); return r === null ? 0 : r; };
  function railY(x) { for (const p of course().track) if (x >= p[0][0] && x <= p[p.length - 1][0]) return CragLand.at(p, x); return null; }
  // the height of the way at x, over pits too (the worm and the camera follow it)
  function way(x) { const g = ground(x); if (g !== null) return g; const r = railY(x); if (r !== null) return r; const p = pitAt(x); if (p) return nearY(x); const T = course().track; for (let i = 1; i < T.length; i++) { const a = T[i - 1][T[i - 1].length - 1], b = T[i][0]; if (x > a[0] && x < b[0]) return K.lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return T.length && x < T[0][0][0] ? T[0][0][1] : 0; }

  /* ---------- the start ---------- */
  function start(st, at) {
    const c = course(); land(); for (const q of [...c.beds, ...c.shrooms]) q.s = -9; for (const p of c.pits) p.boing = -9;
    st.c = c; st.it = c.it.map(q => Object.assign({}, q, { on: false, done: false, t: 0, hp: q.kind === 'wall' ? 2 : 1 })); st.gems = c.gems.map(g => Object.assign({ got: false }, g)); st.nGem = 0;
    const x0 = at || 560; st.h = [0, 1].map(id => ({ id, x: x0 + (id ? -44 : 0), y: way(x0), vx: 0, vy: 0, g: true, st: 'run', t: 0, stun: 0, slide: 0, duck: false, face: 1, cd: 0, sw: 9, sq: 0, coy: 0, buf: 0, rot: 0, n: 0 }));
    st.ammo = 3; st.fly = []; st.rubble = []; st.w = { st: 'wall', x: -60, y: way(0) - S.R * 0.86, t: 0, open: 0, ang: 0, mood: 'hungry', v: 0, r: S.R, tr: [] }; for (let i = 0; i < 120; i++) st.w.tr.push([-60 - i * 12, way(0) - 100]);
    st.cart = null; st.dark = 0; st.sweep = null; st.fin = null; st.phase = 'run'; st.clock = 0; st.slow = 0; st.bridge = {}; st.areaK = areaAt(x0); K.fx(st); K.actLabels(['strike', 'throw'], 'strike');
    if (at) { st.w.st = 'chase'; st.w.x = at - 420; st.w.t = 9; }
    cam(st, 9, true); mirror(st);
  }

  /* ---------- helpers ---------- */
  const Q = () => K.art.fx, STONE = ['#8a7566', '#5c4f49', '#b59a80'], SHARD = ['#a5c9d4', '#4fa79c', '#eef4ea', '#d9a440'], GOLD = ['#d9a440', '#f0cf86', '#fff2c4'], SPARK = ['#ffcf6a', '#fff0c0']; // (what flies about: K.art.fx, js/levels/world39/cave-art.js)
  const near = (st, kind, x, a, b) => st.it.filter(q => q.kind === kind && !q.done && q.x - x > a && q.x - x < b);
  const front = st => Math.max(st.h[0].x, st.h[1].x), back = st => Math.min(st.h[0].x, st.h[1].x);
  const say = (st, x, y, s, col, size) => Lens.fx(x, y, (X, Y) => FX.word(s, X, Y, col, size));
  const spores = (st, x, y, n) => { Q().ring(st, x, y, { r: 96, col: '#f4ecd0' }); Q().dust(st, x, y - 6, { n, r: 14, col: '#e6dcae', v: 190, w: 70, T: 0.9 }); };
  function slip(st, h, x, y, word) { st.stats.slips++; Sfx.play('shrunkSquee'); Sfx.play('caveThud'); Q().hit(st, x, y, { r: 44 }); Q().dust(st, x, y, { n: 4, r: 22 }); say(st, x, y - 30, word, '#ffd9a0', 22); Lens.kick(5, 3); }

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    K.track(st);
    st.waiting = st.phase !== 'end' && K.idle(st, dt, S.idleWait);
    st.clock += dt; if (st.waiting) { clear(); cam(st, dt); mirror(st); K.tickFx(st, dt); return; }
    const k = areaAt(front(st)); if (k !== st.areaK) { st.areaK = k; const n = ['The Old Gallery', 'The Crystal Cavern', 'The Ore Cart', 'The Dark', 'The Fire Deep'][k]; if (n) HUD.chapter(n, ['', 'It can dig!', 'Up hops, down ducks', 'It hunts by light. Lie still while it looks!', 'Slide!'][k]); }
    for (const h of st.h) hero(st, h, dt);
    if (st.phase === 'cart') cart(st, dt);
    worm(st, dt); things(st, dt); flying(st, dt); darkPart(st, dt); if (st.fin) finale(st, dt); picks(st);
    const f = st.h[0].x > st.h[1].x ? st.h[0] : st.h[1], b = f === st.h[0] ? st.h[1] : st.h[0]; if (st.phase === 'run' && f.x - b.x > S.leash && f.st === 'run' && b.st === 'run') { if (f.x - b.x > S.leash2) { f.x = b.x + S.leash2; f.vx = Math.min(f.vx, Math.max(0, b.vx)); } else if (f.vx > b.vx) { f.x -= (f.vx - Math.max(0, b.vx)) * dt; f.vx = Math.max(0, b.vx); } } // (nobody runs on further than that; and who stands still is not dragged along at once when the friend turns back)
    // side by side, not inside each other
    const gapX = f.x - b.x; if (st.phase === 'run' && f.st === 'run' && b.st === 'run' && b.g && gapX < (b.vx > 60 ? 46 : 36) && ground(b.x - 12) !== null) b.x -= ((b.vx > 60 ? 46 : 36) - gapX) * 2.4 * dt;
    clear(); cam(st, dt); mirror(st); K.tickFx(st, dt); K.tickOfx(st, dt);
  }
  function clear() { for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } }

  /* ---------- running, jumping, sliding ---------- */
  function floorAt(st, x, y) { // the ground there: land, a fallen crystal, the worm's back
    let g = ground(x); const q = st.it.find(v => v.kind === 'bridge' && v.done && v.t > 0.5 && x > v.x0 - 6 && x < v.x1 + 6); if (q) g = g === null ? bridgeY(q, x) : Math.min(g, bridgeY(q, x));
    const b = backAt(st, x); if (b !== null) g = g === null ? b : Math.min(g, b); return g;
  }
  const bridgeY = (q, x) => way(q.x0 - 4) - 4 - Math.sin(clamp((x - q.x0) / (q.x1 - q.x0), 0, 1) * Math.PI) * 22;
  function backAt(st, x) { const q = st.it.find(v => v.kind === 'back'); if (!q || !q.on || q.t < 1.5 || q.gone || x < q.x0 - 10 || x > q.x1 + 10) return null; const u = (x - q.x0) / (q.x1 - q.x0); return way(q.x0 - 4) + 10 - Math.sin(u * Math.PI) * 10 + Math.sin(x * 0.017 - st.clock * 1.6) * 9; }
  function hero(st, h, dt) {
    h.t += dt; h.sw += dt; h.cd = Math.max(0, h.cd - dt); h.stun = Math.max(0, h.stun - dt); h.sq = Math.max(0, h.sq - dt * 4);
    const p = G.players[h.id], live = G.introT <= 0 && h.stun <= 0 && st.phase !== 'end', i = live ? p.input : NO_INPUT; h.buf = p.pendingJump && live ? 0.12 : Math.max(0, h.buf - dt);
    if (live && h.st !== 'gulp' && (h.id ? p.pendingAct : K.press(st, 0))) act(st, h);
    if (h.st === 'gulp') { gulped(st, h, dt); return; } if (h.st === 'cart' || h.st === 'held') { h.duck = !!i.down; return; }
    if (h.st === 'spit' || h.st === 'bounce') { h.vy += S.g * 0.8 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vx * 0.012 * dt * 2; const cw = st.it.find(q => q.kind === 'wall' && !q.done && Math.abs(q.x - h.x) < 34); if (cw) { cw.done = true; cw.t = 0; smash(st, cw); Lens.kick(8, 4); } const g = floorAt(st, h.x, h.y); if (h.vy > 0 && g !== null && h.y >= g) { h.y = g; h.st = 'run'; h.g = true; h.rot = 0; h.sq = 1; h.vx *= 0.6; h.vy = 0; h.stun = 0; Q().dust(st, h.x, h.y, { n: 5, r: 20 }); } return; }
    const dir = (i.right ? 1 : 0) - (i.left ? 1 : 0), sl = h.g ? Math.sin(Slope.slope(way, h.x, 14)) : 0; if (dir) h.face = dir;
    // a slide: quick on the flat, faster and faster downhill
    const was = h.duck; h.duck = !!i.down && live; if (h.duck && !was && h.g && Math.abs(h.vx) > 120) { h.vx = Math.max(h.vx, S.run + 50); Sfx.play('cavewormSlide'); }
    const want = dir * S.run * (1 + clamp(sl * dir, -0.3, 0.55) * 0.62);
    if (h.duck && h.g) { if (sl > 0.09) h.vx = approach(h.vx, S.slideV, 620 * sl * 3 * dt); else { const crawl = st.dark > 0.5 ? 0 : dir * 110; h.vx = approach(h.vx, crawl, (st.dark > 0.5 ? 950 : Math.abs(h.vx) < Math.abs(crawl) ? 900 : sl < -0.05 ? 500 : 210) * dt); } // (from a standstill one crawls)
      if (Math.abs(h.vx) > 150 && Math.random() < dt * 34) Q().bits(st, h.x - 12, h.y - 2, { n: 1, cols: STONE, v: 170, s: 5, w: 5, a: -0.9, sp: 0.8 }); }
    else if (Math.abs(h.vx) > Math.abs(want) + 4 && Math.sign(h.vx) === dir) h.vx = approach(h.vx, want, 260 * dt); else h.vx = approach(h.vx, want, (h.g ? S.acc : S.air) * dt);
    if (h.g) h.coy = 0.09; else h.coy = Math.max(0, h.coy - dt);
    if (h.buf > 0 && h.coy > 0) { h.vy = -S.jumpV; h.g = false; h.buf = h.coy = 0; Sfx.play('jump', h.id); Q().dust(st, h.x, h.y, { n: 3, r: 15 }); }
    // sideways: crystal walls stand in the way
    let nx = h.x + h.vx * dt; for (const q of st.it) if (q.kind === 'wall' && !q.done && h.x <= q.x - 16 && nx > q.x - 26) { nx = q.x - 26; h.vx = Math.min(h.vx, 0); }
    if (st.fin) nx = clamp(nx, st.c.marks.arena + 60, st.c.marks.end - 60); h.x = Math.max(nx, 380);
    const g = floorAt(st, h.x, h.y);
    if (h.g) { if (g === null || g > h.y + 30) { h.g = false; h.vy = h.vx * Math.sin(Slope.slope(way, h.x - 10, 10)) * 0.8; } else { h.y = g; h.vy = 0; } }
    if (!h.g) { h.vy = Math.min(S.maxFall, h.vy + (h.vy < 0 && i.jump ? S.hold : S.g) * dt); h.y += h.vy * dt; if (g !== null && h.vy >= 0 && h.y >= g && h.y < g + 60) { h.y = g; h.g = true; h.sq = clamp(h.vy / 800, 0.3, 1); if (h.vy > 420) Q().dust(st, h.x, h.y, { n: 4, r: 18 }); h.vy = 0; } }
    // down a pit: the mushrooms down there throw you back out, further on
    const P = pitAt(h.x) || (h.y > way(h.x) + 80 ? st.c.pits.reduce((a, q) => (Math.abs(q.x0 - h.x) < Math.abs(a.x0 - h.x) ? q : a)) : null); if (!h.g && P && h.y > P.bed - 20) { h.y = P.bed - 20; const X1 = P.x1 - P.x0 > 500 && h.x < (P.x0 + P.x1) / 2 ? P.x0 - 80 : P.x1 + 70, T = 1.15, G0 = S.g * 0.8, y1 = way(X1); h.st = 'bounce'; h.vx = (X1 - h.x) / T; h.vy = (y1 - h.y) / T - G0 * T / 2; P.boing = st.clock; Sfx.play('caveBoing'); slip(st, h, h.x, h.y - 20, 'Boing!'); }
  }

  /* ---------- the two jobs ---------- */
  function act(st, h) {
    if (h.id === 0) { // Pip's pickaxe
      if (h.cd > 0) return; h.cd = S.strikeCD; h.sw = 0; st.stats.strikes++; Sfx.play('cavewormPickSwing');
      const hit = st.it.filter(q => !q.done && ['wall', 'prop', 'root', 'rail'].includes(q.kind) && q.x - h.x > -24 && q.x - h.x < (q.kind === 'rail' ? 190 : S.reach))[0];
      if (hit) strike(st, h, hit); else if (st.fin) ring(st, h);
      return;
    }
    if (h.cd > 0) return; const T = target(st, h); // Bo's glow gems
    if (st.ammo <= 0 && !T) { K.hintOnce(st, 'empty' + Math.floor(h.x / 900), 1, 'No glow gems left!', 1.2); Sfx.play('wrong'); return; }
    if (st.ammo > 0) st.ammo--; h.cd = S.throwCD; h.sw = 0; st.stats.thrown++; Sfx.play('cavewormGemThrow');
    const to = T || { x: st.w.x + 26, y: st.w.y, worm: true }; if (!T) h.face = -1; st.fly.push({ x: h.x, y: h.y - 34, x0: h.x, y0: h.y - 34, t: 0, d: clamp(Math.hypot(to.x - h.x, to.y - h.y) / 760, 0.28, 0.85), to });
  }
  // a ring of light to throw at, if one is near: the hole beside a burst, the far ledge in the dark, a corner of the last cave
  function target(st, h) {
    const b = st.it.find(q => q.kind === 'burst' && q.on && !q.done && Math.abs(q.x - h.x) < 560); if (b) return { x: b.x + 10, y: b.y - 250, burst: b };
    const c = st.it.find(q => q.kind === 'cast' && !q.done && Math.abs(q.x - h.x) < 170); if (c && st.dark > 0.5) return { x: c.x + 1010, y: way(c.x + 1010) - 30, cast: c };
    if (st.fin && st.fin.ph === 'fight') return { x: st.c.marks.arena + 40, y: way(st.c.marks.arena) - 300, fin: true };
    return null;
  }
  function strike(st, h, q) {
    q.hp--; q.hit = st.clock; Sfx.play('cavewormPickStrike'); Lens.kick(-4, 0); Q().hit(st, q.x - 10, h.y - 30, { r: 34, col: '#fff2c4' }); Q().bits(st, q.x - 10, h.y - 30, { n: 5, cols: q.kind === 'prop' || q.kind === 'root' ? ['#a8703f', '#7d5230', '#e0b07a'] : SHARD, v: 230, s: 7, a: -0.8, sp: 2 });
    if (q.hp > 0) return; q.done = true; q.t = 0; st.stats.broke++;
    if (q.kind === 'wall' || q.kind === 'rail') smash(st, q);
    else if (q.kind === 'prop') { q.fall = 0.35; say(st, q.x, q.y - 90, 'Timber!', '#ffd76a', 24); Sfx.play('cavewormCollapseTell'); }
    else if (q.kind === 'root') { const b = st.it.find(v => v.kind === 'bridge' && v.x >= q.x); if (b) { b.done = true; b.t = 0; } Sfx.play('cavewormStalactiteDrop'); say(st, q.x + 60, q.y - 120, 'Crack!', '#c9fff4', 24); }
  }
  function smash(st, q) { Sfx.play('cavewormWallShatter'); Q().hit(st, q.x, q.y - 90, { r: 84, col: '#f4f4e0' }); Q().bits(st, q.x, q.y - 90, { n: 22, cols: SHARD, v: 440, s: 13, w: 40 }); Q().dust(st, q.x, q.y - 40, { n: 6, r: 34, col: '#dfe6dc', w: 40, v: 120 }); for (let i = 0; i < 9; i++) st.rubble.push({ x: q.x + (Math.random() - 0.5) * 40, y: q.y - Math.random() * 190, vx: 60 + Math.random() * 260, vy: -Math.random() * 260, a: Math.random() * 6, va: (Math.random() - 0.5) * 12, s: 10 + Math.random() * 20, t: 0, col: i % 4 }); }

  /* ---------- the worm ---------- */
  const paceAt = x => { const sl = Math.sin(Slope.slope(way, x, 60)); return sl > 0.12 ? K.lerp(S.run * 1.15, S.slideV * 0.93, clamp((sl - 0.12) * 4, 0, 1)) : S.run * (1 + clamp(sl, -0.3, 0.5) * 0.5); };
  function trail(w) { const a = w.tr[0]; if (!a || Math.hypot(w.x - a[0], w.y - a[1]) > 11) { w.tr.unshift([w.x, w.y]); if (w.tr.length > 170) w.tr.pop(); } }
  function worm(st, dt) {
    const w = st.w; w.t += dt; const b = back(st), gap = b - w.x;
    if (w.st === 'wall') { // behind the wall at the start: a rumble, cracks, and then
      if (G.introT > 0) { w.t = 0; return; } if (w.t < 1.5) { if (Math.random() < dt * 14) Q().dust(st, 344, way(330) - Math.random() * 240, { n: 1, r: 22 }); if (!w.rum) { w.rum = true; Sfx.play('cavewormBurstTell'); } Lens.kick((Math.random() - 0.5) * 3 * w.t, (Math.random() - 0.5) * 3 * w.t); w.x = 40; return; }
      w.st = 'burst'; w.t = 0; Sfx.play('cavewormBurstOut'); Sfx.play('caveWormRoarNear'); Q().boom(st, 320, way(300) - 130, 1.5, STONE); for (let i = 0; i < 14; i++) st.rubble.push({ x: 310, y: way(300) - 20 - Math.random() * 230, vx: 120 + Math.random() * 420, vy: -120 - Math.random() * 300, a: 0, va: (Math.random() - 0.5) * 9, s: 14 + Math.random() * 30, t: 0, col: 9 }); say(st, 560, way(560) - 130, 'RUN!', '#ffd76a', 40); return;
    }
    const cy = x => way(x) - w.r * 0.9 + Math.sin(st.clock * 3.2) * 8;
    if (w.st === 'burst') { w.x = K.lerp(40, 330, 1 - Math.pow(1 - clamp(w.t / 0.5, 0, 1), 3)); w.y = cy(w.x); w.open = clamp(w.t * 3, 0, 1); w.mood = 'roar'; trail(w); if (w.t > 1.25) { w.st = 'chase'; w.t = 0; } return; }
    if (w.st === 'chase') {
      const help = st.gold ? 0.92 : 1, v = clamp(paceAt(w.x + 150) + (gap - S.keep) * S.slack, 205, 620) * help; w.v = K.lerp(w.v, v, Math.min(1, dt * 5)); w.x += w.v * dt; w.y = K.lerp(w.y, cy(w.x), Math.min(1, dt * 7)); w.ang = clamp(Slope.slope(way, w.x, 60) * 0.7, -0.5, 0.5); w.open = K.lerp(w.open, gap < 210 ? 0.96 + Math.sin(st.clock * 13) * 0.05 : 0.62 + Math.sin(st.clock * 6) * 0.2, Math.min(1, dt * 8)); w.mood = gap < 220 ? 'roar' : 'hungry'; trail(w);
      if (gap < 230 && !w.near) { w.near = true; Sfx.play('caveWormRoarNear'); st.stats.close++; } if (gap > 320) w.near = false;
      for (const h of st.h) if (h.st === 'run' && h.x - w.x < 52 && G.introT <= 0) gulp(st, h);
      // it eats what stands in its way
      for (const q of st.it) if (!q.done && (q.kind === 'wall' || q.kind === 'rock' || q.kind === 'beam' || q.kind === 'low2') && q.x < w.x + 74) { q.done = true; q.eaten = true; if (q.kind === 'wall') smash(st, q); }
      if (Math.random() < dt * 9) Q().bits(st, w.x + 30, way(w.x) - w.r * 1.9, { n: 1, cols: STONE, v: 120, s: 8 }); if (Math.random() < dt * 7) Lens.kick(0, 1.6);
    } else if (w.st === 'chew') { w.open = 0.3 + 0.28 * Math.abs(Math.sin(w.t * 13)); w.mood = 'glad'; w.x += 26 * dt; w.y = cy(w.x); trail(w); if (w.t > w.d) { w.st = 'chase'; w.t = 0; w.v = 200; } }
    else if (w.st === 'stun') { w.open = 0.45; w.mood = 'dazed'; w.y = way(w.x) - w.r * 0.8; if (w.t > w.d) { w.st = 'chase'; w.t = 0; w.v = 180; Sfx.play('caveWormRoarFar'); } }
    else if (w.st === 'cough') { w.open = 0.7; w.mood = 'cough'; if (w.t > w.d) { w.st = 'chase'; w.t = 0; w.v = 160; } }
    // out of sight: under the floor (the arches, the mounds, the burst), beside the rails, in the dark
    if (w.st === 'chase' && !st.dived && b > st.c.marks.vista + 60) { st.dived = true; w.st = 'dive'; w.t = 0; w.x0 = w.x; Sfx.play('cavewormBodySlide'); say(st, w.x + 60, w.y - 150, 'It dug down!', '#ffd9a0', 22); }
    if (w.st === 'dive') { w.x = w.x0 + w.t * 330; w.y = K.lerp(w.y, way(w.x) + 520, Math.min(1, dt * (0.5 + w.t * 2.4))); w.ang = clamp(w.t * 1.6, 0, 1.1); w.open = 0.5; trail(w); if (w.t > 1.9) { w.st = 'gone'; w.t = 0; } }
  }
  function gulp(st, h) { h.st = 'gulp'; h.t = 0; h.g = false; h.stun = 0; st.stats.gulps++; st.w.st = 'chew'; st.w.t = 0; st.w.d = 1.0; Sfx.play('cavewormLureChomp'); say(st, h.x + 20, h.y - 110, 'GULP!', '#ffb0a0', 34); Lens.punch(0.05); if (st.stats.gulps >= 3 && !st.gold && K.both(st)) { st.gold = true; K.goldHelp(st, 'Gold help: the worm has a full tummy and is a little slower'); } }
  function gulped(st, h, dt) { const w = st.w; h.x = w.x - 26; h.y = w.y + 20; if (h.t < 0.85) return; // back out it comes, glittering, and lands ahead of everybody
    const o = st.h[1 - h.id], X = Math.max(w.x + 430, o.st === 'gulp' ? 0 : Math.min(o.x + 30, w.x + 700)); let x1 = X; while (ground(x1) === null || pitAt(x1 - 60) || pitAt(x1 + 60)) x1 += 40; for (const q of st.it) if (q.kind === 'wall' && !q.done && q.x > w.x + 370 && x1 > q.x - 60) x1 = q.x - 70; /* (a wall nearer than that is no place to land before: the hero goes right through it) */ const T = 0.95, G0 = S.g * 0.8; h.x = w.x + 60; h.y = w.y; h.vx = (x1 - h.x) / T; h.vy = (way(x1) - h.y) / T - G0 * T / 2; h.st = 'spit'; h.t = 0; h.rot = 0; h.face = 1; w.st = 'cough'; w.t = 0; w.d = 1.15; Sfx.play('cavewormCough'); K.ofx(st, h.id).slime = 5; say(st, w.x + 90, w.y - 90, 'PTOO!', '#c9ffb0', 30); Q().drops(st, h.x, h.y, { n: 12, v: 320, col: '#b9d48a' }); }
  function feed(st, sec = S.chewT) { const w = st.w; if (w.st !== 'chase' && w.st !== 'chew') return; w.st = 'chew'; w.t = 0; w.d = sec; st.stats.fed++; Sfx.play('cavewormLureChomp'); Q().ring(st, w.x + 20, w.y, { r: 70, col: '#f0cf86' }); Q().bits(st, w.x + 40, w.y, { n: 9, cols: GOLD, v: 260, s: 8 }); say(st, w.x + 40, w.y - 150, ['Crunch!', 'Yum!', 'Munch!'][st.stats.fed % 3], '#ffe9a0', 26); }

  /* ---------- gems in the air ---------- */
  function flying(st, dt) {
    for (const f of st.fly) {
      f.t += dt; const u = clamp(f.t / f.d, 0, 1), T = f.to; if (T.worm) { T.x = st.w.x + 26; T.y = st.w.y; } f.x = K.lerp(f.x0, T.x, u); f.y = K.lerp(f.y0, T.y, u) - Math.sin(u * Math.PI) * 90;
      if (u < 1 || f.done) continue; f.done = true;
      if (T.worm) { if (st.phase === 'cart') fedCart(st); else feed(st); }
      if (T.burst) { T.burst.done = true; T.burst.t = 0; st.stats.fed++; Sfx.play('cavewormLureChomp'); say(st, T.x, T.y - 60, 'Chomp!', '#ffe9a0', 28); }
      if (T.cast) { T.cast.done = true; const b = st.it.find(q => q.kind === 'back'); b.on = true; b.t = 0; st.sweep = null; Sfx.play('cavewormGemLand'); Sfx.play('cavewormBodySlide'); say(st, T.x, T.y - 60, 'It went for it!', '#ffe9a0', 24); }
      if (T.fin && st.fin) { st.fin.lure = 1.5; st.fin.lx = T.x; st.fin.ly = T.y; Sfx.play('cavewormGemLand'); }
    }
    st.fly = st.fly.filter(f => !f.done || f.t < f.d + 0.02);
    for (const r of st.rubble) { r.t += dt; r.vy += 1100 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; const g = way(r.x) - r.s * 0.3; if (r.y > g && r.vy > 0) { r.y = g; r.vy *= -0.3; r.vx *= 0.6; r.va *= 0.5; } } st.rubble = st.rubble.filter(r => r.t < 2.6);
  }

  /* ---------- things on the way ---------- */
  function things(st, dt) {
    const F = front(st), run = st.h.filter(h => h.st === 'run');
    for (const q of st.it) {
      if (q.x < F - 2600) continue; q.t += dt;
      const over = (h, a, b) => h.x + S.hw > q.x + a && h.x - S.hw < q.x + b;
      if (q.kind === 'beam' || q.kind === 'low2') { if (q.done) continue; for (const h of run) if (over(h, -9, 9) && !(h.duck && h.g) && h.y - S.hh < q.y - 27 && h.y > q.y - 74) { q.done = true; q.t = 0; h.stun = 0.5; h.vx = -170; h.vy = -160; h.g = false; K.ofx(st, h.id).crook = 3; slip(st, h, q.x, q.y - 50, 'Bonk!'); Q().bits(st, q.x, q.y - 50, { n: 12, cols: areaAt(q.x) ? STONE : ['#a8703f', '#7d5230', '#e0b07a'], v: 280 }); break; } }
      else if (q.kind === 'rock') { if (q.done) continue; for (const h of run) if (over(h, -20, 20) && h.y > q.y - 27) { q.done = true; q.t = 0; h.stun = 0.42; h.vx = -150; h.vy = -190; h.g = false; slip(st, h, q.x, q.y - 20, 'Bump!'); Q().bits(st, q.x, q.y - 16, { n: 12, cols: q.look === 'gem' ? ['#cf7d38', '#e6a860', '#8a4a2c'] : areaAt(q.x) ? ['#86a9ab', '#4c6a73', '#c4d4cc'] : ['#a8703f', '#7d5230', '#e0b07a'], v: 290 }); break; } }
      else if (q.kind === 'pod') { if (q.done) continue; for (const h of run) if (Math.abs(h.x - q.x) < 34 && h.y > q.y - 90) { q.done = true; q.t = 0; const n = Math.min(2, S.gemMax - st.ammo); st.ammo += n; Sfx.play('caveGem', 0.8); say(st, q.x, q.y - 60, n ? '+' + n + (n > 1 ? ' glow gems' : ' glow gem') : 'Full!', '#ffd76a', 20); Q().bits(st, q.x, q.y - 40, { n: 8, cols: GOLD, v: 200, s: 6 }); break; } }
      else if (q.kind === 'prop') { if (q.fall > 0 && (q.fall -= dt) <= 0) q.down = st.clock; if (q.down && st.w.st === 'chase' && st.w.x > q.x - 190 && !q.crush) { q.crush = true; st.w.st = 'stun'; st.w.t = 0; st.w.d = S.crushT; st.stats.crushed++; Sfx.play('cavewormCollapse'); Q().boom(st, q.x - 60, q.y - 120, 1.3, STONE); Q().dust(st, q.x - 60, q.y - 60, { n: 12, r: 54, v: 190, w: 90, T: 1.1 }); say(st, q.x - 60, q.y - 170, 'CRASH!', '#ffd76a', 34); } }
      else if (q.kind === 'arch') { if (!q.on && F > q.x - 640) { q.on = true; q.t = 0; Sfx.play('cavewormBurstOut'); Q().boom(st, q.x + q.w / 2, q.y, 0.9, ['#86a9ab', '#4c6a73', '#c4d4cc'], '#b8c6c2'); } }
      else if (q.kind === 'mound') { if (!q.on && F > q.x - 560) { q.on = true; q.t = 0; q.mx = q.x + 240; Sfx.play('cavewormBurstTell'); } if (q.on && !q.done) { q.mx -= 270 * dt; q.my = way(q.mx); if (Math.random() < dt * 26) Q().dust(st, q.mx, q.my - 20, { n: 1, r: 18, col: '#b8c6c2' }); if (q.mx < q.x - 1000 || pitAt(q.mx)) q.done = true; for (const h of run) if (Math.abs(h.x - q.mx) < 30 && h.y > way(q.mx) - 30) { q.done = true; h.stun = 0.45; h.vy = -430; h.vx = -90; h.g = false; slip(st, h, h.x, h.y - 10, 'Whoops!'); } } }
      else if (q.kind === 'burst') {
        if (!q.on && back(st) > q.x - 700 && F > q.x - 520) { q.on = true; q.t = 0; Sfx.play('cavewormBurstTell'); }
        if (q.on && !q.done) { if (q.t < 0.7) { Lens.kick((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3); if (Math.random() < dt * 30) Q().dust(st, q.x + (Math.random() - 0.5) * 170, q.y, { n: 1, r: 30, col: '#b8c6c2', v: 120 }); } else if (!q.up) { q.up = true; Sfx.play('cavewormBurstOut'); Sfx.play('caveWormRoarNear'); Q().boom(st, q.x, q.y - 60, 1.4, ['#86a9ab', '#4c6a73', '#c4d4cc'], '#b8c6c2'); if (F > q.x - 260) for (const h of run) if (h.x > q.x - 150) { h.vx = -320; h.vy = -260; h.g = false; h.stun = 0.4; } }
          // nobody throws anything? After a while it finds a snack of its own up in the roof
          if (q.up && q.t > 12) { q.done = true; q.t = 0; Sfx.play('cavewormLureChomp'); say(st, q.x + 10, q.y - 290, 'Ooh, a snack!', '#ffe9a0', 26); }
          // it stands in the way and snaps
          if (q.up) for (const h of run) if (h.x > q.x - 128) { h.x = q.x - 128; h.vx = Math.min(h.vx, 0); if (Math.sin(q.t * 3.4) > 0.86 && !(h.nip > st.clock)) { h.nip = st.clock + 1.6; h.stun = 0.35; h.vx = -260; h.vy = -230; h.g = false; slip(st, h, h.x + 30, h.y - 50, 'Snap!'); } } }
        if (q.done && !q.end && q.t > 1.6) { q.end = true; const w = st.w; w.st = 'chase'; w.t = 0; w.v = 160; w.x = q.x - 330; w.y = way(w.x) + 260; w.tr = []; for (let i = 0; i < 120; i++) w.tr.push([w.x - i * 5, w.y + i * 12]); Q().boom(st, w.x, way(w.x), 1.2, ['#86a9ab', '#4c6a73', '#c4d4cc'], '#b8c6c2'); }
      }
      else if ((q.kind === 'root' || q.kind === 'wall') && !q.done) { q.w = run.some(h => q.x - h.x > -30 && q.x - h.x < 200) ? (q.w || 0) + dt : 0; if (q.w > 10) { q.hp = 1; strike(st, { y: way(q.x) }, q); } } // (cracked and loose already: they give way by themselves in the end)
      else if (q.kind === 'bridge' && q.done && q.t >= 0.5 && !q.land) { q.land = true; Sfx.play('caveThud'); Lens.kick(0, 12); for (const X of [q.x0, q.x1]) { Q().dust(st, X, q.y, { n: 6, r: 30, col: '#b8c6c2', v: 130, w: 30 }); Q().bits(st, X, q.y - 10, { n: 8, cols: SHARD, v: 300 }); } }
    }
    // the cart waits at the end of the cavern; both climb in
    if (st.phase === 'run' && !st.cart && st.h.every(h => h.st === 'run' && Math.abs(h.x - st.c.marks.cart) < 46)) board(st);
    if (st.phase === 'run' && !st.cart) for (const h of st.h) if (h.x > st.c.marks.cart && h.st === 'run') { h.x = st.c.marks.cart; h.vx = 0; }
  }
  function picks(st) { for (const g of st.gems) { if (g.got) continue; for (const h of st.h) if (h.st !== 'gulp' && Math.abs(g.x - h.x) < 27 && g.y > h.y - 58 && g.y < h.y + 14) { g.got = true; st.nGem++; Sfx.play('caveGem', 1 + (st.nGem % 8) * 0.06); Q().bits(st, g.x, g.y, { n: 4, cols: [K.art.GEMS[g.col], '#fff8e0'], v: 150, s: 5, w: 4 }); break; } } }

  /* ---------- the ore cart ---------- */
  function board(st) {
    st.phase = 'cart'; const x = st.c.marks.cart; st.cart = { x, y: way(x), v: 0, vy: 0, air: false, t: 0, sq: 0, a: 0, hurt: 0, lunge: null, wob: 0 }; for (const h of st.h) { h.st = 'cart'; h.duck = false; h.vx = h.vy = 0; h.rot = 0; h.jx = h.x; h.jy = h.y; h.t = 0; } st.w.st = 'ram'; st.w.t = 0; Sfx.play('caveThud');
  }
  // what the cart runs on: the platform, then the rails; null over a hole
  const bed = x => { const r = railY(x); return r !== null ? r : ground(x); };
  function cart(st, dt) {
    const c = st.cart, w = st.w; c.t += dt; c.hurt = Math.max(0, c.hurt - dt); c.sq = Math.max(0, c.sq - dt * 4);
    if (w.st === 'ram') { w.x = Math.min(c.x - 70, w.x + 620 * dt); w.y = way(w.x) - w.r * 0.9; w.open = 0.9; w.mood = 'roar'; trail(w); if (w.x >= c.x - 72 || c.t > 1.6) { w.st = 'off'; w.t = 0; c.v = 420; Lens.kick(16, 4); Lens.punch(0.07); Sfx.play('caveWormRoarNear'); Sfx.play('cavewormCart'); say(st, c.x, c.y - 120, 'BUMP!', '#ffd76a', 34); Q().hit(st, c.x - 50, c.y - 40, { r: 70 }); Q().dust(st, c.x - 40, c.y, { n: 7, r: 30, v: 160 }); } }
    if (w.st === 'off') { w.x += (260 - w.t * 120) * dt; w.y += w.t * 160 * dt; w.open = 0.6; trail(w); if (w.t > 2.4) w.st = 'gone'; }
    if (c.v <= 0 && w.st === 'ram') { seats(st); return; } // (they hop in while the worm is still coming)
    // rolling: downhill faster, uphill slower
    if (!c.air) { const s = Math.sin(Slope.slope(x => bed(x) === null ? c.y : bed(x), c.x, 20)); c.v = approach(c.v, S.cartV * (1 + clamp(s, -0.25, 0.45) * 0.7), 260 * dt); c.a = K.lerp(c.a, Slope.slope(x => bed(x) === null ? c.y : bed(x), c.x, 26), Math.min(1, dt * 16)); }
    const hop = st.h.some(h => h.buf > 0); if (hop && !c.air) { c.air = true; c.vy = -S.cartHop; for (const h of st.h) h.buf = 0; Sfx.play('cavewormHop'); Q().bits(st, c.x, c.y, { n: 7, cols: SPARK, v: 230, s: 5, w: 30 }); }
    c.x += c.v * dt; const g = bed(c.x);
    if (!c.air) { if (g === null) { c.air = true; c.vy = 40; } else { if (Math.random() < dt * 14) Q().bits(st, c.x - 30, c.y, { n: 1, cols: SPARK, v: 200, s: 4, w: 4, a: -1.2, sp: 0.6 }); c.y = g; } }
    if (c.air) { c.vy += S.cartG * dt; c.y += c.vy * dt; c.a = K.lerp(c.a, clamp(c.vy * 0.0006, -0.3, 0.35), Math.min(1, dt * 5)); if (g !== null && c.vy >= 0 && c.y >= g && c.y < g + 70) { c.air = false; c.y = g; c.sq = 1; c.vy = 0; c.jump = null; Sfx.play('cavewormClank'); Lens.kick(0, 6); Q().bits(st, c.x, c.y, { n: 11, cols: SPARK, v: 280, s: 5, w: 34 }); }
      for (const m of st.c.shrooms) if (c.vy > 0 && Math.abs(c.x - m.x) < 120 && c.y > m.y - 6 && c.y < m.y + 60) { c.y = m.y - 6; const n = st.c.shrooms[st.c.shrooms.indexOf(m) + 1], X1 = n ? n.x : m.x + 460, Y1 = n ? n.y - 10 : (railY(X1) || m.y - 60), T = (X1 - c.x) / Math.max(420, c.v); c.vy = (Y1 - c.y) / T - S.cartG * T / 2; m.s = st.clock; Sfx.play('caveBoing'); spores(st, m.x, m.y, 12); }
      const bd = c.vy > 0 && st.c.beds.find(b => Math.abs(c.x - b.x) < 150 && c.y > b.y); if (bd) { bd.s = st.clock; c.y = bd.y; } if (bd || c.y > way(c.x) + 330) { if (!bd) c.y = way(c.x) + 330; let x1 = c.x + 200; while (railY(x1) === null || railY(x1 + 40) === null) x1 += 30; const T = 0.95; c.v = (x1 - c.x) / T; c.vy = (railY(x1) - c.y) / T - S.cartG * T / 2; Sfx.play('caveBoing'); slip(st, st.h[0], c.x, c.y - 20, 'Boing!'); spores(st, c.x, c.y + 6, 8); }
    }
    // what stands on, hangs over or comes at the rails
    for (const q of st.it) {
      if (q.x < c.x - 400 || q.x > c.x + 900) continue;
      if (q.kind === 'low' && !q.past && c.x > q.x - 8) { q.past = true; let n = 0; for (const h of st.h) if (!h.duck) { n++; K.ofx(st, h.id).crook = 3; h.sq = 1; slip(st, h, h.x, h.y - 40, 'Bonk!'); } if (!n) { say(st, c.x, c.y - 90, 'Whoosh!', '#ffffff', 22); Sfx.play('cavewormWhoosh'); } else c.v *= 0.8; }
      if (q.kind === 'rail' && !q.done && c.x > q.x - 34 && c.y > q.y - 60) { q.done = true; q.t = 0; smash(st, q); c.v *= 0.55; c.hurt = 0.6; slip(st, st.h[0], c.x + 30, c.y - 40, 'Crunch!'); }
      if (q.kind === 'ramp' && !q.done && c.x > q.x - 30) { q.done = true; c.air = true; const m = st.c.shrooms[0], T = (m.x - c.x) / Math.max(440, c.v); c.vy = (m.y - 6 - c.y) / T - S.cartG * T / 2; say(st, c.x, c.y - 110, 'Wheee!', '#c9fff0', 32); Sfx.play('cavewormWhoosh'); }
      if (q.kind === 'lunge' && !q.done && c.x > q.x - 200 && !c.lunge) { q.done = true; c.lunge = { t: 0, side: q.side, fed: false }; w.st = 'lunge'; w.t = 0; w.tr = []; Sfx.play('caveWormRoarNear'); st.stats.close++; }
      if (q.kind === 'coil' && !q.done && c.x > q.x - 40) { q.done = true; c.air = true; const x1 = q.x + 720, T = (x1 - c.x) / 700; c.v = 700; c.vy = (railY(x1) - c.y) / T - S.cartG * T / 2; st.slowT = 1.1; c.jump = q; Sfx.play('cavewormWhoosh'); Lens.punch(0.05); }
    }
    if (st.slowT > 0) { st.slowT -= dt; G.slow = G.manual ? 1 : 0.55; if (st.slowT <= 0) G.slow = 1; }
    if (c.lunge) lunge(st, dt);
    seats(st);
    if (c.x > st.c.marks.crash - 60) crash(st);
  }
  // the two of them in the cart; at first they hop in over its rim
  function seats(st) {
    const c = st.cart; st.h.forEach((h, i) => { const sx = i ? -17 : 17, u = K.smooth(clamp(c.t / 0.35, 0, 1)), x = c.x + Math.cos(c.a) * sx, y = c.y + Math.sin(c.a) * sx - 48 + (h.duck ? 30 : 0); h.x = K.lerp(h.jx, x, u); h.y = K.lerp(h.jy, y, u) - Math.sin(u * Math.PI) * (c.t < 0.35 ? 74 : 0); h.vx = 0; h.vy = c.air ? c.vy : 0; h.rot = c.a; h.g = true; });
  }
  // it comes up beside the rails and opens wide over the cart: a gem, now!
  function lunge(st, dt) {
    const c = st.cart, w = st.w, L = c.lunge; L.t += dt; const u = L.t, s = L.side, rise = K.smooth(clamp(u / 0.9, 0, 1)), bite = L.fed ? 0 : K.smooth(clamp((u - 2.1) / 0.3, 0, 1)), go = K.smooth(clamp((u - (L.fed ? L.fedT + 0.5 : 2.8)) / 0.9, 0, 1));
    w.x = c.x - 290 + bite * 190 - go * 200; w.y = c.y + s * 0 - 120 + (1 - rise) * 420 + go * 460 - Math.sin(u * 3) * 14; w.ang = K.lerp(-0.5, 0.1, rise) + go * 0.8; w.open = L.fed ? 0.35 : 0.7 + 0.3 * rise; w.mood = L.fed ? 'glad' : 'roar'; w.r = S.R * 0.95; trail(w); if (w.tr.length < 60) while (w.tr.length < 90) { const z = w.tr[w.tr.length - 1]; w.tr.push([z[0] - 9, z[1] + 12]); }
    if (!L.fed && !L.bit && u > 2.4) { L.bit = true; c.v *= 0.6; c.hurt = 0.7; slip(st, st.h[1], c.x - 50, c.y - 60, 'CHOMP!'); Lens.kick(-14, 6); }
    if (go >= 1) { c.lunge = null; w.st = 'gone'; w.r = S.R; }
  }
  function fedCart(st) { const L = st.cart.lunge; if (L && !L.fed && !L.bit) { L.fed = true; L.fedT = L.t; st.stats.fed++; Sfx.play('cavewormLureChomp'); Q().bits(st, st.w.x + 40, st.w.y, { n: 10, cols: GOLD, v: 260, s: 8 }); say(st, st.w.x + 40, st.w.y - 140, 'Munch!', '#ffe9a0', 28); } }
  function crash(st) { const c = st.cart; st.phase = 'run'; G.slow = 1; c.stop = true; Sfx.play('cavewormCollapse'); Lens.kick(18, 8); Q().boom(st, c.x + 50, c.y - 30, 1.2, ['#a8703f', '#8d7b72', '#e0b07a']); st.h.forEach((h, i) => { h.st = 'spit'; h.vx = 330 + i * 60; h.vy = -520; h.t = 0; h.rot = 0; h.g = false; h.y = c.y - 40; }); st.w.st = 'gone'; st.lights = st.clock; }

  /* ---------- the dark ---------- */
  function darkPart(st, dt) {
    const m = st.c.marks, b = st.it.find(q => q.kind === 'back'), F = front(st), want = st.cart && st.cart.stop && !st.wake ? 1 : 0; st.dark = approach(st.dark, want, dt * (want ? 1.1 : 0.7));
    if (!want) return;
    if (!b.on && F > m.dark0 + 260 && !st.sweep) { st.sweep = { t: 0, x: back(st) - 560, dir: 1, wait: 0, seen: 0 }; st.w.y = way(back(st)) - 236; }
    const s = st.sweep;
    if (s) { // its head goes to and fro over their heads; the feelers throw two pools of light on the floor
      s.t += dt; s.seen = Math.max(0, s.seen - dt); s.wait = Math.max(0, s.wait - dt);
      if (s.wait <= 0) { s.x += s.dir * (s.dir < 0 ? 330 : 570) * dt; if (s.dir < 0 ? s.x < back(st) - 280 : s.x > Math.min(F + 360, m.ledge - 190)) { s.dir *= -1; s.wait = 0.5; if (Math.abs(s.x - F) < 700) Sfx.play('caveWormRoarFar'); } }
      for (const h of st.h) if (h.st === 'run' && s.seen <= 0 && Math.abs(h.x - s.x) < 92 && !(h.duck && Math.abs(h.vx) < 90)) { s.seen = 2; h.stun = 0.7; h.vx = -240; h.vy = -260; h.g = false; Sfx.play('caveWormRoarNear'); slip(st, h, h.x, h.y - 50, 'It saw you!'); Lens.punch(0.05); }
      // nobody throws a gem over? A stone comes down on the far side after a while, and it goes and looks
      const cq = st.it.find(q => q.kind === 'cast'); if (!cq.done && back(st) > cq.x - 260 && (st.castT = (st.castT || 0) + dt) > 13) { cq.done = true; b.on = true; b.t = 0; st.sweep = null; const X = cq.x + 1010; Sfx.play('caveThud'); Sfx.play('cavewormBodySlide'); Q().boom(st, X, way(X) - 10, 0.8, STONE); say(st, X, way(X) - 90, 'Clack!', '#ffe9a0', 28); say(st, cq.x - 40, way(cq.x) - 150, 'It heard that!', '#ffe9a0', 24); }
      const w = st.w; w.st = 'sneak'; w.x = s.x + 40; w.y = K.lerp(w.y, way(s.x) - 236, Math.min(1, dt * 6)); w.open = 0.25; w.ang = 0;
    }
    if (b.on && !b.gone) { // it lies across the chasm with its head down the far hole
      st.w.st = 'gone'; if (b.t > 1.5 && back(st) > b.x1 + 130 && st.h.every(h => h.st === 'run')) { b.gone = true; st.wake = true; const w = st.w; w.st = 'burst2'; w.t = 0; w.x = b.x1 - 260; w.y = way(b.x1) - 100; w.tr = []; for (let i = 0; i < 120; i++) w.tr.push([w.x - i * 11, w.y + Math.sin(i * 0.1) * 40]); Sfx.play('cavewormBurstOut'); Sfx.play('caveWormRoarNear'); say(st, w.x + 200, w.y - 120, 'It is awake!', '#ffb0a0', 30); Lens.kick(10, 10); }
    }
  }

  /* ---------- the last cave ---------- */
  function finale(st, dt) {
    const F = st.fin, w = st.w, m = st.c.marks, Y = way(m.arena + 300); F.t += dt; F.hum = Math.max(0, F.hum - dt); F.lure = Math.max(0, F.lure - dt);
    if (F.ph === 'in') { // the worm fills the only way out
      w.x = K.lerp(F.wx, m.arena + 150, K.smooth(clamp(F.t / 1.4, 0, 1))); w.y = Y - 150 + Math.sin(st.clock * 2) * 10; w.ang = 0; w.open = 0.8; w.mood = 'roar'; trail(w); if (F.t > 1.8) { F.ph = 'fight'; F.t = 0; F.next = 3.2; } return;
    }
    if (F.ph === 'fight') {
      F.next -= dt; const pip = st.h[0], tell = clamp(1 - F.next / 1.15, 0, 1); let hx = m.arena + 150 + Math.sin(st.clock * 1.1) * 34, hy = Y - 165 + Math.sin(st.clock * 1.7) * 26; w.open = 0.45 + tell * 0.55; w.mood = tell > 0 ? 'roar' : 'hungry';
      if (F.lure > 0) { hx = K.lerp(hx, F.lx + 90, 0.8); hy = K.lerp(hy, F.ly + 40, 0.8); w.mood = 'glad'; w.open = 0.3 + 0.3 * Math.abs(Math.sin(st.clock * 13)); F.next = Math.max(F.next, 2.4); }
      if (tell > 0 && !F.told) { F.told = true; Sfx.play('caveWormRoarNear'); }
      if (F.next <= 0 && F.next > -0.7) { const u = Math.sin(clamp(-F.next / 0.7, 0, 1) * Math.PI); hx = K.lerp(hx, pip.x - 40, u); hy = K.lerp(hy, pip.y - 60, u); w.open = 1; if (u > 0.8 && !F.hit) { F.hit = true; if (pip.st === 'run') { pip.stun = 0.9; pip.vx = 300; pip.vy = -330; pip.g = false; slip(st, pip, pip.x, pip.y - 60, 'Chomp!'); } Q().boom(st, w.x + 60, w.y + 40, 0.8, ['#a8705a', '#6c4a43', '#cf9a78'], '#c79a80'); Lens.kick(12, 4); } }
      if (F.next <= -0.7) { F.next = 3.4; F.hit = F.told = false; } if (F.next > 1.2) F.told = false;
      // nobody rings it for a long while? The worm bumps into it itself
      F.dull = F.hum > 0 ? 0 : (F.dull || 0) + dt; const need = F.self ? 6 : 12; if (F.dull > need) { const k = F.dull - need, u = Math.sin(clamp(k / 0.8, 0, 1) * Math.PI); hx = K.lerp(hx, m.bell - 90, u); hy = K.lerp(hy, Y - 110, u); w.open = 0.4; F.next = Math.max(F.next, 1.6); if (k > 0.4) { F.self = true; toll(st); F.dull = 0; say(st, m.bell, Y - 250, 'It hit the crystal!', '#ffe9a0', 24); Q().bits(st, m.bell - 20, Y - 110, { n: 9, cols: SHARD, v: 260, s: 7 }); Lens.kick(8, 3); } }
      w.x = K.lerp(w.x, hx, Math.min(1, dt * 9)); w.y = K.lerp(w.y, hy, Math.min(1, dt * 9)); w.ang = K.lerp(w.ang, F.lure > 0 ? -0.5 : 0, Math.min(1, dt * 6)); trail(w); if (F.n >= S.rings) { F.ph = 'wake'; F.t = 0; st.phase = 'end'; for (const h of st.h) { h.vx = 0; h.duck = false; } Sfx.play('caveGolemGroan'); Lumen.flash('#e6f4e4', 0.25); } return;
    }
    // the wall opens its eyes, takes the worm by the jaws and throws it back where it came from
    const u = F.t; for (const h of st.h) { h.vx = 0; h.mood = u < 1.4 ? 'wow' : 'happy'; }
    if (u < 2.1) { w.mood = u > 0.9 ? 'dazed' : 'roar'; w.open = 0.6; w.y = Y - 165 + Math.sin(u * 30) * 3; } else if (u < 3.6) { const k = K.smooth(clamp((u - 2.1) / 1.2, 0, 1)); w.x = K.lerp(m.arena + 150, m.arena + 330, k); w.y = K.lerp(Y - 165, Y - 330, k); w.ang = -0.5 * k + Math.sin(u * 40) * 0.05; w.open = 1; w.mood = 'dazed'; trail(w); if (!F.grab) { F.grab = true; Sfx.play('caveThud'); Lens.kick(0, 14); Q().hit(st, w.x + 60, w.y, { r: 120, col: '#eef4dc' }); Q().dust(st, w.x + 60, w.y, { n: 8, r: 36, v: 180, w: 50 }); } }
    else { const k = u - 3.6; if (!F.flung) { F.flung = true; F.fx = w.x; F.fy = w.y; Sfx.play('cavewormRoar'); Sfx.play('cavewormWhoosh'); Lens.kick(-22, 10); Lumen.flash('#ffe9c4', 0.16); say(st, w.x + 100, w.y - 90, 'OUT!', '#7ff5e4', 44); } w.x = F.fx - k * 760; w.y = F.fy - 260 * k + 300 * k * k; w.ang = -0.5 - k * 5; trail(w); if (k > 1 && !F.gone) { F.gone = true; Sfx.play('caveThud'); Lens.kick(0, 8); } }
    if (u > 4.4 && !st.party) { st.party = true; Sfx.play('caveGolemSigh'); Sfx.play('caveCheer'); for (const h of st.h) { h.st = 'held'; h.jx = h.x; h.jy = h.y; h.t = 0; } }
    if (st.party) { const k = K.smooth(clamp((u - 4.4) / 1.3, 0, 1)); F.palm = k; st.h.forEach((h, i) => { h.x = K.lerp(h.jx, m.end - 420 + i * 60 - 30, Math.min(1, k * 1.6)); h.y = K.lerp(h.jy, Y - 150 * k, 1) - (u > 5.8 ? Math.abs(Math.sin(u * 6 + i)) * 16 : 0); h.g = true; h.mood = 'happy'; }); if (u > 5.8 && Math.random() < dt * 14) Q().bits(st, m.end - 420 + (Math.random() - 0.5) * 300, Y - 330, { n: 2, cols: K.art.GEMS, v: 160, s: 7 }); }
    if (u > 7.6 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; levelClear(); }
  }
  function ring(st, h) {
    const F = st.fin; if (!F || F.ph !== 'fight' || Math.abs(h.x - st.c.marks.bell) > 78) return; if (F.hum > 0) { K.hint(st, 0, 'Let it ring out first', 1); return; }
    toll(st);
  }
  // (the worm itself strikes it too, when nobody else has for a while)
  function toll(st) {
    const F = st.fin, y = way(st.c.marks.bell); F.n = Math.min(S.rings, F.n + 1); F.hum = 1.35; F.at = st.clock; st.stats.rings++; Sfx.play('caveCrystalRing', 0.6 + F.n * 0.12); Sfx.play('cavewormEchoPing'); Lens.punch(0.04); for (const [r, T] of [[230, 0.8], [130, 0.5]]) Q().ring(st, st.c.marks.bell, y - 100, { r, T, col: '#e6f4e4' }); say(st, st.c.marks.bell, y - 190, ['DONG!', 'DONG!', 'DOOONG!', 'DOOOONG!'][F.n - 1], '#9ffcec', 26 + F.n * 5);
  }

  /* ---------- the camera ---------- */
  function cam(st, dt, now) {
    const h = st.h, F = front(st), B = back(st), w = st.w, m = st.c.marks; let x, y, z, r = 5;
    const ay = (way(h[0].x) * 0.7 + h[0].y * 0.3 + way(h[1].x) * 0.7 + h[1].y * 0.3) / 2;
    if (st.phase === 'cart') { const c = st.cart, L = c.lunge; z = c.jump ? 0.78 : L ? 0.98 : 1.06; x = c.x + (L ? 40 : 190) - (c.v < 100 ? 170 : 0); y = K.lerp(way(c.x + 120), c.y, 0.35) - (c.jump ? 105 : 70); r = 7; }
    else if (st.fin) { const u = st.fin.ph === 'wake' ? st.fin.t : -1; z = u < 0 ? 0.82 : u < 2.1 ? 0.9 : u < 4.4 ? 0.8 : 0.96; x = u < 0 ? m.arena + 590 : u < 2.1 ? m.end - 330 : u < 4.4 ? m.arena + 520 : m.end - 400; y = way(m.arena + 300) - (u > 4.4 ? 215 : 190); r = 3; }
    else if (st.dark > 0.3) { z = Math.min(1.12, W / (F - B + 400)); x = (F + B) / 2 + 120 * clamp((520 - F + B) / 320, 0, 1); y = ay - 95; const b = st.it.find(q => q.kind === 'back'); if (b.on && F > b.x0 - 200) { z = 0.98; } r = 3.6; }
    else { const L = Math.min(B - 130, Math.max(w.st === 'chase' || w.st === 'burst' || w.st === 'burst2' || w.st === 'chew' || w.st === 'cough' || w.st === 'stun' ? w.x - 40 : B - 300, B - 430)), wide = F + 380 - L; z = clamp(W / wide, 0.74, 1.24); x = L + wide / 2; y = ay - 78 / z; const V = F - m.vista; if (V > -200 && V < 900) { z = Math.min(z, 0.8); y -= 40; } const bu = st.it.find(q => q.kind === 'burst'); if (bu.on && !bu.end) { const l = Math.min(B - 130, bu.x - 571); z = clamp(W / (bu.x + 471 - l), 0.6, 0.92); x = l + W / z / 2; y -= 60; } /* (the worm in the way, and whoever has run back from it) */ if (F > m.slide && F < m.arena) y += 46; }
    if (now) { Lens.free = true; Lens.cut(z, x, y); Lens.free = true; st.cz = z; st.cx = x; st.cy = y; return; }
    const v = st.phase === 'cart' ? st.cart.v : (h[0].vx + h[1].vx) / 2; st.lag = K.lerp(st.lag || 0, v / r, Math.min(1, dt * 3)); st.cx = K.lerp(st.cx, x + st.lag * 0.9, Math.min(1, dt * r)); st.cy = K.lerp(st.cy, y, Math.min(1, dt * r * 0.9)); st.cz = K.lerp(st.cz, z, Math.min(1, dt * (z < st.cz ? 2.6 : 1.4))); Lens.free = true; Lens.to(dt, st.cz, st.cx, st.cy, 1e4);
  }
  function mirror(st) { for (const h of st.h) K.place(h.id, Lens.sx(h.x), Lens.sy(h.y - (h.st === 'cart' ? 10 : 0))); }

  /* ---------- what to press now ----------
     plan(st, id): { right, left, jump, down, act, why } - `why` names the reason for the prompt over that hero */
  function plan(st, id) {
    const h = st.h[id], o = st.h[1 - id], P = { right: false, left: false, jump: false, down: false, act: false, why: '' }, w = st.w, m = st.c.marks;
    if (h.st === 'cart') return planCart(st, id, P); if (h.st !== 'run' || st.phase === 'end') return P;
    const gap = h.x - w.x, v = Math.max(h.vx, 120), next = (kind, a, b) => st.it.find(q => q.kind === kind && !q.done && q.x - h.x > a && q.x - h.x < b); P.right = true;
    if (st.fin) return planFin(st, id, P);
    // the dark: lie still while its light goes over (at the ledge Bo throws first, lying down or not: then the light is gone)
    if (st.dark > 0.4 && st.sweep) { const s = st.sweep, d = (h.x - s.x) * s.dir, c = st.it.find(q => q.kind === 'cast'), far = id && !c.done && h.g && h.x > c.x - 20; if (d > -112 && d < (s.dir < 0 ? 260 : 350)) { P.right = false; P.down = true; P.act = !!far; P.why = far ? 'cast' : 'still'; return P; } }
    if (st.dark > 0.4) { const c = st.it.find(q => q.kind === 'cast'), b = st.it.find(q => q.kind === 'back'); if (!b.on || b.t < 1.6) { if (h.x > c.x - (id ? 20 : 60)) { P.right = false; if (id && !c.done && h.g) { P.act = true; P.why = 'cast'; } } return P; } }
    // things in the way
    const beam = next('beam', -26, 92) || next('low2', -26, 100); if (beam) { P.down = true; P.why = 'slide'; }
    const wall = next('wall', -20, 330); if (wall) { const d = wall.x - h.x; if (id === 0 && d < S.reach - 4) { P.act = true; P.why = 'strike'; } else if (id && d < 120) P.right = d > 100; }
    const prop = id === 0 && next('prop', -20, S.reach - 10); if (prop && w.st === 'chase') { P.act = true; P.why = 'strike'; }
    const root = next('root', -60, 160); if (root) { const d = root.x - h.x; if (id === 0) { if (d < S.reach - 12) { P.act = true; P.why = 'strike'; P.right = false; } } else P.right = d > 92; }
    const br = st.it.find(q => q.kind === 'bridge' && q.x0 - h.x > -30 && q.x0 - h.x < 90 && !(q.done && q.t > 0.55)); if (br && h.x > br.x0 - 70) P.right = false;
    const burst = st.it.find(q => q.kind === 'burst' && q.on && !q.done && q.x - h.x < 620 && q.x > h.x); if (burst) { P.right = burst.x - h.x > 250; if (burst.x - h.x < 205) P.left = true; if (id && burst.up && h.cd <= 0 && !st.fly.length) { P.act = true; P.why = 'throw'; } }
    // jumps: pits, rocks, mounds
    if (h.g) { const e = st.c.pits.find(p => p.x0 - h.x > -6 && p.x0 - h.x < 14 + v * 0.05 && p.x1 - p.x0 < 300); if (e) { P.jump = true; P.why = 'jump'; } const r = next('rock', -10, 30 + v * 0.17); if (r) { P.jump = true; P.why = 'jump'; } const q = st.it.find(a => a.kind === 'mound' && a.on && !a.done && a.mx - h.x > -20 && a.mx - h.x < 50 + (v + 270) * 0.15); if (q) { P.jump = true; P.why = 'jump'; } } else if (h.vy < 0) P.jump = !!(st.c.pits.find(p => p.x0 < h.x + 30 && p.x1 > h.x)) || h.vy < -200;
    // downhill: slide
    if (!P.down && h.g && !P.jump && !wall && Math.sin(Slope.slope(way, h.x + 40, 60)) > 0.2 && !st.c.pits.some(p => p.x0 - h.x > 0 && p.x0 - h.x < 90)) { P.down = true; P.why = P.why || 'slide'; }
    // what comes in half a second: the prompt goes up in time for a person to react to it (P.d = how far off it is)
    if (h.g) {
      const e = st.c.pits.find(p => p.x0 - h.x > -6 && p.x0 - h.x < v * 0.56 && p.x1 - p.x0 < 300 && !st.it.some(q => q.kind === 'bridge' && q.x0 === p.x0 && q.done)), k = next('rock', -10, v * 0.56), u = st.it.find(a => a.kind === 'mound' && a.on && !a.done && a.mx - h.x > -20 && a.mx - h.x < (v + 270) * 0.5), l = next('beam', 0, v * 0.7) || next('low2', 0, v * 0.7);
      const J = [e && e.x0 - h.x, k && k.x - 24 - h.x, u && (u.mx - 40 - h.x) * v / (v + 270)].filter(d => d !== undefined && d !== null && d !== false), d = J.length ? Math.min(...J) : 1e9, dl = l ? l.x - h.x : 1e9;
      if (P.jump) P.d = d; else if (d < 1e9 && d < dl && (!P.why || P.why === 'slide' && !beam)) { P.why = 'jumpsoon'; P.d = d; } else if (dl < 1e9 && (!P.why || P.why === 'slide')) { P.why = beam ? 'slide' : 'slidesoon'; P.d = dl; }
    }
    // the worm is close: Bo feeds it
    if (id && !P.act && w.st === 'chase' && back(st) - w.x < 255 && st.ammo > 0 && h.cd <= 0 && !st.fly.length) { P.act = true; P.why = 'throw'; }
    if (h.x - o.x > 230 && o.st === 'run' && gap > 330 && !P.jump) P.right = false; // wait a little
    if (!st.cart && h.x > m.cart - 14) { P.right = false; P.left = h.x > m.cart + 14; }
    return P;
  }
  function planCart(st, id, P) {
    const c = st.cart, v = Math.max(200, c.v); if (c.v < 100) return P;
    for (const q of st.it) { const d = q.x - c.x; if (d < -20 || d > 620) continue; if (q.kind === 'low' && d < v * 0.8 + 20) { P.down = d < v * 0.45 + 20; P.why = 'duck'; P.d = d; } if (id === 0 && q.kind === 'rail' && !q.done && d < v * 0.8) { P.act = d < 180; P.why = 'strike'; } if (q.kind === 'hop' && !c.air && d < v * 0.09 + 8 && d > -10) { P.jump = true; P.why = 'jump'; P.d = d; } if (q.kind === 'hop' && !c.air && d < v * 0.52 && !P.why) { P.why = 'hopsoon'; P.d = d; } }
    if (id && c.lunge && !c.lunge.fed && c.lunge.t > 0.5 && !c.lunge.bit && !st.fly.length) { P.act = true; P.why = 'throw'; }
    return P;
  }
  function planFin(st, id, P) {
    const F = st.fin, h = st.h[id], m = st.c.marks; P.right = false; const X = id ? m.bell - 190 : m.bell - 24; if (h.x < X - 12) P.right = true; else if (h.x > X + 12) P.left = true;
    if (F.ph !== 'fight') return P; if (id === 0 && Math.abs(h.x - m.bell) < 70 && F.hum <= 0) { P.act = true; P.why = 'ring'; } if (id && F.next < 1.1 && F.next > 0.1 && F.lure <= 0 && !st.fly.length && h.cd <= 0) { P.act = true; P.why = 'lure'; } return P;
  }

  MODES.caveworm = {
    S, plan, course, land, lowLand, woodY, roofY, way, ground, railY, areaAt, bridgeY, backAt, target, start,
    medals: { bronze: 'Escape the worm', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'gulps', gold: 1, silver: 5, word: 'Gulp' },
      { key: 'gems', gold: 0.7, silver: 0.4, more: true, pct: true, word: 'the gems' },
    ] },
    medalValues() { const st = G.mst; return { gulps: st.stats ? st.stats.gulps : 0, gems: st.nGem / Math.max(1, st.gems.length) }; },
    setup(st, L) { st.stats = { gulps: 0, slips: 0, fed: 0, crushed: 0, strikes: 0, broke: 0, thrown: 0, close: 0, rings: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st, 0); },
    opening(st) { cam(st, 9, true); }, pictures() { K.wormArt.pictures(G.mst); },
    step(dt) { const st = G.mst; tick(st, dt); if (!st.fin && st.phase === 'run' && st.dark < 0.5 && back(st) > st.c.marks.arena + 330) { st.fin = { ph: 'in', t: 0, n: 0, hum: 0, lure: 0, next: 3, wx: st.w.x, lx: 0, ly: 0 }; st.w.st = 'fin'; st.ammo = S.gemMax; Sfx.play('caveWormRoarNear'); HUD.chapter('Dead End', 'Ring the echo crystal!'); } if (st.w.st === 'burst2') { const w = st.w; w.y = way(w.x) - 106; w.open = 1; w.mood = 'roar'; if (w.t > 0.7) { w.st = 'chase'; w.t = 0; w.v = 260; } } },
    backdrop() { return true; },   // (the caves are painted in draw(): without this the shared hills are painted and drawn under them, unseen)
    draw() { const st = G.mst; if (st.h) K.wormArt.draw(st); K.hide(st); },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.h) K.wormArt.hud(st); },
    music() { const st = G.mst, k = st.areaK || 0; return { song: st.phase === 'end' ? 'cavedeep' : st.dark > 0.5 ? 'cavechaseLow' : ['cavechase', 'cavechase1', 'cavechase2', 'cavechaseLow', 'cavechase3', 'cavechase3'][k] }; },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Gems', value: st.nGem + ' of ' + st.gems.length }, { label: 'Gulps', value: String(s.gulps) }, { label: 'Slips', value: String(s.slips) }, { label: 'Snacks for the worm', value: String(s.fed) }];
      out.push(s.gulps ? 'Spat out ' + s.gulps + (s.gulps === 1 ? ' time' : ' times') + ' and still faster than a giant worm!' : 'The worm never got a bite. The golem is very proud of you!'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  K.defs.caveworm = {
    jobs: {
      strike: { title: 'Pickaxe', act: 'strike', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> slide, duck', howTo: ['Break crystal walls, marked props and hanging crystals.'] },
      lure: { title: 'Glow gems', act: 'throw', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> slide, duck', howTo: ['The worm loves light: throw a gem and it stops to chew.'] },
    },
    drawn: true, loadScene: 'c39mine', name: 'Cave Worm Chase', recordName: 'Cave Worm Chase 2', world: 38, kind: 'team', mode: 'caveworm', outfit: 'caveworm', music: 'cavechase', amb: 'caveRumble', scenes: ['c39mine', 'c39crystal', 'c39grove', 'c39deep'],
    ownStep: true, ownHUD: true, noFalls: true,
    tip: 'Run! Pip breaks what is in the way, Bo throws glow gems when the worm gets close.',
    act: { label: 'strike', labels: ['strike', 'throw'] }, map: K.stubMap(), theme: { look: { sunOff: true } },
  };

  /* ---------- sounds ---------- */
  const X = Sfx.extra;
  X.cavewormRoar = function () { this.tone(90, 0.9, 'sawtooth', 0.05, 55); this.noise(0.8, { type: 'bandpass', f: 600, to: 200, q: 0.8, vol: 0.07 }); };
  X.cavewormBurstTell = function () { for (let k = 0; k < 6; k++) this.noise(0.05, { type: 'highpass', f: 2000, vol: 0.03, delay: k * 0.12 }); this.tone(60, 1.1, 'sine', 0.06, 90); };
  X.cavewormBurstOut = function () { this.noise(0.6, { type: 'lowpass', f: 1200, to: 200, vol: 0.14 }); this.tone(70, 0.8, 'sawtooth', 0.06, 45); for (let k = 0; k < 5; k++) this.tone(2400 + k * 300, 0.15, 'triangle', 0.012, null, 0.05 + k * 0.04); };
  X.cavewormBodySlide = function () { this.noise(0.9, { type: 'bandpass', f: 300, q: 1.5, vol: 0.06, a: 0.2 }); };
  X.cavewormCollapseTell = function () { for (let k = 0; k < 5; k++) this.noise(0.04, { type: 'highpass', f: 3000, vol: 0.02, delay: k * 0.08 }); };
  X.cavewormCollapse = function () { this.tone(55, 0.5, 'sine', 0.1, 35); this.noise(0.6, { type: 'lowpass', f: 700, to: 100, vol: 0.12 }); };
  X.cavewormCough = function () { this.noise(0.15, { type: 'lowpass', f: 900, vol: 0.1 }); this.noise(0.15, { type: 'lowpass', f: 700, vol: 0.08, delay: 0.22 }); this.tone(110, 0.2, 'square', 0.03, 70); };
  X.cavewormGemThrow = function () { this.tone(600, 0.12, 'triangle', 0.02, 1400); this.noise(0.08, { type: 'highpass', f: 3000, vol: 0.015 }); };
  X.cavewormGemLand = function () { this.tone(2093, 0.25, 'sine', 0.03); this.tone(3136, 0.2, 'sine', 0.012, null, 0.03); };
  X.cavewormLureChomp = function () { this.noise(0.12, { type: 'lowpass', f: 900, vol: 0.08 }); this.noise(0.12, { type: 'lowpass', f: 900, vol: 0.07, delay: 0.18 }); this.tone(1500, 0.1, 'triangle', 0.015, 600, 0.05); };
  X.cavewormPickSwing = function () { this.noise(0.08, { type: 'highpass', f: 1800, vol: 0.02 }); };
  X.cavewormPickStrike = function () { this.tone(1900, 0.15, 'square', 0.025, 1200); this.tone(2800, 0.3, 'sine', 0.015); };
  X.cavewormWallShatter = function () { this.noise(0.4, { type: 'highpass', f: 2200, vol: 0.09 }); for (let k = 0; k < 6; k++) this.tone(1800 + k * 400, 0.2, 'sine', 0.012, null, k * 0.03); };
  X.cavewormEchoPing = function () { this.tone(1319, 0.5, 'sine', 0.04); this.tone(1976, 0.7, 'sine', 0.035, null, 0.18); this.tone(1976, 0.5, 'sine', 0.012, null, 0.5); };
  X.cavewormStalactiteDrop = function () { this.tone(1600, 0.35, 'triangle', 0.02, 400); this.tone(60, 0.4, 'sine', 0.08, 40, 0.45); this.noise(0.3, { type: 'lowpass', f: 900, vol: 0.06, delay: 0.45 }); };
  X.cavewormSlide = function () { this.noise(0.28, { type: 'bandpass', f: 1500, to: 700, q: 1, vol: 0.03 }); };
  X.cavewormCart = function () { this.noise(1.2, { type: 'bandpass', f: 900, q: 2, vol: 0.05, a: 0.3 }); for (let k = 0; k < 8; k++) this.tone(k & 1 ? 320 : 280, 0.05, 'square', 0.015, null, k * 0.12); };
  X.cavewormHop = function () { this.tone(260, 0.16, 'triangle', 0.04, 520); this.noise(0.12, { type: 'highpass', f: 2400, vol: 0.02 }); };
  X.cavewormClank = function () { this.tone(180, 0.14, 'square', 0.03, 120); this.tone(900, 0.12, 'triangle', 0.02, 600); this.noise(0.15, { type: 'bandpass', f: 1800, q: 2, vol: 0.05 }); };
  X.cavewormWhoosh = function () { this.noise(0.5, { type: 'bandpass', f: 400, to: 1800, q: 0.8, vol: 0.06, a: 0.15 }); };
})();
