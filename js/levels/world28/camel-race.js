/* Pip & Bo - Level 28-4 Camel Race (versus, World 28 Pyramid Sands). Rebuilt Dec 2026. */
'use strict';

/* ===== 28-4 Camel Race (mode 'camelrace', versus, best of 5, moving camera, def.ownStep) =====
   Two camels surf the desert, both on the same sand. A camel runs by itself; the rider rides the dunes:
     ▼ held    dive: heavy. Downhill it slides on its belly and gets fast, uphill it gets slow; in the air it drops
     let go    over the top of a dune a fast camel takes off by itself, and one that lands along the slope keeps its speed
               ("Perfect!", and a little faster still)
     ▲         a jump: over cacti and rocks, onto the high road, or down on the other rider's hump (Boing!)
     action    a date from the bag: spit it at the one in front, or kick sand at the one behind
   One of these five stages a round, always the same (CM_STAGES): 1 The Dune Sea (big dunes, late sun), 2 Crocodile Oasis
   (water to skip over, palms that fling, crocodiles that snap), 3 The Lost City (rooftops, awnings, an obelisk that
   falls and is a ramp from then on), 4 The Great Sandstorm (whirlwinds up, flying carpets), 5 Moonlight Final (something
   big swims under the sand: ride the wave it makes). Same sand, same things, same dates for both.
   Behind: a rider far back runs a little faster, and one who drops out of the picture is thrown forward by a dust devil
   (still behind the leader). A round behind: one more date to start with. Not in sudden death, nor with testNoHelp.
   cmMove() is the whole ride of one camel for one tick, with nothing else in it: the computer looks ahead with it.
   D (a rider): x, y (the camel's feet), on ('sand', 'swim', a roof / carpet, or null in the air), s (speed along the
   ground), vx, vy. Sizes in px of the level; y goes down. */
const CM = {
  base: 900, x0: 430, cols: 700, rows: 46, g: 1150, dive: 2.5, cruise: 300, climb: 185, top: 860, jump: 520, tall: 92,
  down: [0.85, 1.5], up: [0.85, 1.2], drag: [0.2, 0.09], perfectV: 250, thudV: 600, bags: 3,
  bump: 0.42, spitV: 560, spitSlow: 1.3, kickSlow: 0.95, back: 1280, land: 430, roundTime: 70, swim: 170, skipV: 400,
};
// a stage is drawn with a pen that walks right: go(w, dy) = smoothly to a new height; put(kind, dx, more) from where it is
const CM_STAGES = [
  { name: 'The Dune Sea', hint: 'Hold ▼ downhill, let go to fly', scene: 'cmdusk', look: 'dusk', plan(q) {
    q.go(700); q.go(300, -70); q.go(420, 190); q.dates(-330, 4, 60); q.hill(620, 170); q.put('cactus', 60); q.go(140);
    q.hill(760, 220); q.dates(-60, 5, 150); q.hill(700, 210); q.put('scarab', 20, { up: 210 }); q.hill(820, 240); q.go(160); q.put('cactus', -110); q.put('cactus', -62, { h: 40 }); q.go(120);
    q.go(360, -200); q.put('jar', -40); q.go(500, 330); q.dates(-260, 4, 80); q.go(380, -190); q.go(460, 230); q.put('scarab', 60, { up: 230 }); q.hill(760, 260); q.dates(40, 5, 190); q.hill(700, 200); q.go(120); q.put('rocks', -40); q.go(90);
    q.hill(860, 280); q.put('scarab', 10, { up: 250 }); q.hill(640, 160); q.put('jar', 30); q.go(150); q.go(420, -230); q.dates(-40, 6, 150); q.go(700, 330); q.hill(620, 180); q.put('cactus', 24); q.put('rocks', 150); q.go(260); q.hill(900, 300); q.put('scarab', 0, { up: 260 }); q.hill(700, 210); q.dates(-120, 5, 130); q.go(480, -100); q.hill(560, 150); q.put('cactus', -30); q.go(130); q.go(340, -170); q.go(620, 300); q.go(520, -130); } },
  { name: 'Crocodile Oasis', hint: 'Fast camels skip over water', scene: 'cmnoon', look: 'noon', plan(q) {
    q.go(640); q.go(300, -120); q.go(460, 240); q.pool(620, 120); q.dates(-420, 5, 90); q.go(160, -40); q.put('palm', -20); q.go(700, 10); q.put('scarab', -420, { up: 330 }); q.dates(-560, 4, 280); q.put('cactus', -240); q.put('jar', -110);
    q.go(300, -140); q.go(420, 250); q.pool(900, 150, [300, 560]); q.dates(-560, 6, 150); q.hill(560, 150); q.put('rocks', 40); q.go(150); q.put('palm', -30); q.go(620, -40); q.dates(-420, 5, 300); q.put('cactus', -300); q.put('cactus', -252, { h: 40 }); q.go(300, 160);
    q.pool(760, 140, [430]); q.go(260, -110); q.hill(620, 170); q.put('scarab', 20, { up: 220 }); q.go(320, 170); q.pool(520, 120); q.go(220, -60); q.put('palm', -40); q.go(760, 0); q.dates(-520, 5, 320); q.put('rocks', -260); q.go(320, -150); q.go(460, 260); q.pool(980, 150, [260, 520, 760]); q.dates(-760, 7, 170); q.go(200, -40); q.hill(620, 190); q.put('scarab', 0, { up: 230 }); q.put('cactus', 60); q.go(200); q.hill(560, 150); q.pool(460, 110); q.go(420, -40); } },
  { name: 'The Lost City', hint: 'The rooftops are faster', scene: 'cmgold', look: 'gold', plan(q) {
    q.go(620); q.go(260, -90); q.go(380, 170); q.put('awning', -40, { up: 74 }); q.go(240); q.roof(70, 520, 190); q.dates(-60, 5, 250); q.put('cactus', 120); q.put('rocks', 380); q.go(640); q.roof(90, 420, 230); q.dates(120, 5, 300); q.put('jar', 60); q.put('cactus', 300); q.go(600);
    q.go(280, -110); q.go(420, 210); q.put('fall', 40); q.go(620); q.roof(-60, 460, 215); q.put('scarab', 160, { up: 330 }); q.put('rocks', 150); q.put('cactus', 420); q.go(560); q.go(300, 80); q.put('awning', 40, { up: 74 }); q.go(300); q.roof(20, 380, 210); q.roof(460, 420, 285); q.dates(240, 6, 350); q.put('cactus', 140); q.put('jar', 330); q.put('rocks', 560);
    q.go(940); q.go(300, -120); q.go(420, 220); q.put('fall', 60); q.go(700); q.roof(-40, 420, 200); q.put('cactus', 60); q.dates(120, 4, 260); q.go(460); q.hill(640, 190); q.go(260); q.put('awning', 0, { up: 74 }); q.go(220); q.roof(60, 440, 210); q.roof(620, 460, 290); q.roof(1190, 380, 215); q.dates(700, 6, 350); q.put('scarab', 1330, { up: 330 }); q.put('cactus', 220); q.put('jar', 420); q.put('rocks', 700); q.put('cactus', 1010); q.put('jar', 1240); q.put('cactus', 1420); q.go(1640); q.hill(700, 220); q.go(520, 40); } },
  { name: 'The Great Sandstorm', hint: 'Jump on the flying carpets', scene: 'cmstorm', look: 'storm', plan(q) {
    q.go(600); q.go(320, -130); q.go(460, 260); q.hill(600, 160); q.put('devil', 100); q.go(280); q.put('carpet', 260, { up: 250 }); q.hill(700, 170); q.put('cactus', -90); q.put('cactus', 60); q.go(160); q.hill(640, 200); q.dates(-60, 5, 150);
    q.put('devil', 160); q.go(300); q.go(300, -110); q.put('carpet', 160, { up: 230 }); q.go(520, 250); q.put('rocks', 20); q.go(160); q.hill(720, 230); q.put('scarab', 0, { up: 220 }); q.go(260); q.put('rocks', -90); q.hill(660, 200); q.put('devil', 90); q.go(240);
    q.put('carpet', 200, { up: 250 }); q.dates(260, 6, 300); q.hill(800, 230); q.put('jar', 60); q.hill(700, 180); q.put('cactus', 30); q.go(150); q.go(340, -160); q.put('scarab', 90, { up: 200 }); q.go(640, 320); q.hill(700, 210); q.put('devil', 120); q.go(260); q.put('carpet', 240, { up: 260 }); q.put('carpet', 420, { up: 330 }); q.dates(420, 6, 330); q.put('rocks', 60); q.hill(860, 260); q.put('cactus', 50); q.put('cactus', 230); q.go(300); q.hill(760, 240); q.put('scarab', 10, { up: 230 }); q.hill(620, 170); q.go(520, -100); } },
  { name: 'Moonlight Final', hint: 'Something swims under the sand', scene: 'cmnight', look: 'night', worm: [5, 14, 23, 32], plan(q) {
    q.go(640); q.go(300, -120); q.go(460, 260); q.dates(-300, 4, 80); q.hill(700, 200); q.put('cactus', 40); q.go(140); q.pool(560, 120, [280]); q.go(180, -50); q.hill(700, 190); q.put('scarab', 10, { up: 230 }); q.go(200); q.put('awning', 0, { up: 74 }); q.go(200); q.roof(60, 460, 205); q.dates(100, 5, 260); q.put('cactus', 160); q.put('rocks', 420);
    q.go(560); q.hill(760, 240); q.go(180); q.put('devil', 0); q.go(200); q.dates(120, 5, 300); q.hill(640, 170); q.put('rocks', 30); q.go(140); q.put('fall', 20); q.go(560); q.go(300, -130); q.put('jar', 0); q.go(520, 280); q.put('scarab', 40, { up: 250 });
    q.hill(800, 250); q.dates(-20, 5, 180); q.put('palm', 60); q.go(700, 0); q.hill(720, 220); q.put('cactus', 30); q.go(140); q.go(360, -190); q.go(700, 340); q.put('awning', -20, { up: 74 }); q.go(240); q.roof(40, 480, 210); q.dates(100, 6, 290); q.put('rocks', 200); q.put('cactus', 420); q.go(600); q.go(280, -100); q.go(420, 230); q.pool(700, 130, [330]); q.go(220, -60); q.hill(880, 290); q.put('scarab', 0, { up: 250 }); q.put('jar', 60); q.go(200); q.put('devil', 0); q.go(180); q.hill(720, 210); q.go(560, -90); } },
];
function cmStage(i) {
  const S = CM_STAGES[i], c = { i, S, nodes: [[0, CM.base]], T: [], pools: [], roofs: [], carpets: [], falls: [], bump: null, len: 0 }; let x = 0, y = CM.base, id = 0;
  const q = {
    go(w, dy = 0) { x += w; y += dy; c.nodes.push([x, y]); }, hill(w, h) { q.go(w * 0.5, -h); q.go(w * 0.5, h); },
    put(kind, dx = 0, o) { c.T.push(Object.assign({ id: id++, kind, x: x + dx, h: { cactus: 56, rocks: 34, jar: 40 }[kind] || 0 }, o)); },
    dates(dx, n, up) { for (let k = 0; k < n; k++) q.put('date', dx + k * 62, { up: up + Math.sin(k / (n - 1) * 3.1416) * 46 }); },
    pool(w, deep, crocs = []) { const p = { x0: x, x1: x + w, y: y + 22, crocs }; q.go(w * 0.16, deep); q.go(w * 0.68); q.go(w * 0.16, -deep); c.pools.push(p); for (const k of crocs) c.T.push({ id: id++, kind: 'croc', x: p.x0 + k, y: p.y, h: 0, w: 74 }); },
    roof(dx, w, up) { c.roofs.push({ id: id++, x0: x + dx, x1: x + dx + w, up, y: 0, m: 0 }); },
  };
  S.plan(q); c.len = x - 160; q.go(900); q.go(600, -40); c.end = x;
  // what stands on the sand finds its height; what hangs over it is given by `up`
  c.seg = 0; for (const t of c.T) { t.g = cmH(c, t.x); if (t.y === undefined) { const p = t.kind === 'date' && cmPool(c, t.x); t.y = Math.min(t.g - (t.up || 0), p ? p.y - 30 : Infinity); } } for (const r of c.roofs) { r.y = Math.min(cmH(c, r.x0), cmH(c, r.x1)) - r.up; r.g0 = cmH(c, r.x0); r.g1 = cmH(c, r.x1); }
  c.carpets = c.T.filter(t => t.kind === 'carpet'); for (const t of c.carpets) Object.assign(t, { w: 118, x00: t.x, vx: 0, ride: 0 }); c.falls = c.T.filter(t => t.kind === 'fall'); c.T = c.T.filter(t => t.kind !== 'carpet' && t.kind !== 'fall');
  c.T.sort((a, b) => a.x - b.x); return c;
}
// the sand: height (y), slope and curve at x. A bump = { x, h, w } travels under it (the last stage)
function cmSeg(c, x) { const N = c.nodes; let i = c.seg; while (i > 0 && x < N[i][0]) i--; while (i < N.length - 2 && x >= N[i + 1][0]) i++; c.seg = i; return i; }
function cmAt(c, x) {
  const i = cmSeg(c, x), [x0, y0] = c.nodes[i], [x1, y1] = c.nodes[i + 1], w = x1 - x0, u = clamp((x - x0) / w, 0, 1), a = Math.PI * u, d = (y1 - y0) / 2, k = Math.PI / w, r = { y: y0 + d * (1 - Math.cos(a)), m: d * k * Math.sin(a), c: d * k * k * Math.cos(a) }, b = c.bump;
  if (b) { const z = (x - b.x) / b.w; if (z > -1 && z < 1) { const p = Math.PI; r.y -= b.h * (1 + Math.cos(p * z)) / 2; r.m += b.h * p / b.w * Math.sin(p * z) / 2; r.c += b.h * p * p / b.w / b.w * Math.cos(p * z) / 2; } } return r;
}
const cmH = (c, x) => cmAt(c, x).y;
const CM_FLAT = { y: 0, m: 0, c: 0 };
function cmFloor(c, D, x) { const o = D.on; if (o === 'sand') return cmAt(c, x); CM_FLAT.m = o.m || 0; CM_FLAT.y = o === 'swim' ? D.pool.y + 16 : o.y + (x - (o.x0 || 0)) * CM_FLAT.m; return CM_FLAT; }

// one tick of one camel. inp = { down, jump (fresh) } or null. ev(what, thing) tells what happened. free: nothing hits it
function cmMove(c, D, inp, dt, ev, free) {
  const dive = !!(inp && inp.down) && D.stun <= 0, x0 = D.x, y0 = D.y; D.stun = Math.max(0, D.stun - dt); D.slow = Math.max(0, D.slow - dt); D.imm = Math.max(0, D.imm - dt); D.dive = dive;
  const want = (CM.cruise + D.help) * (D.slow > 0 ? 0.62 : 1), drag = CM.drag[dive ? 1 : 0];
  if (D.on) {
    const f = cmFloor(c, D, D.x), k = 1 / Math.sqrt(1 + f.m * f.m), swim = D.on === 'swim', w = swim ? CM.swim : D.on.kind === 'carpet' ? D.on.vx : want; let a = swim ? 0 : CM.g * f.m * k * (f.m > 0 ? CM.down : CM.up)[dive ? 1 : 0];
    a += D.s < w ? (w - D.s) * (dive ? 1.2 : 2.4) : -(D.s - w) * (swim ? 1.7 : D.slow > 0 ? 1.4 : drag); D.s = clamp(D.s + a * dt, D.stun > 0 ? 80 : (D.slow > 0 ? CM.climb * 0.7 : CM.climb) / k, CM.top + D.help); D.vx = D.s * k; D.vy = D.vx * f.m;
    if (inp && inp.jump && D.stun <= 0) { D.on = null; D.vy = Math.min(D.vy, 90) - CM.jump * (swim ? 0.86 : 1); D.airT = 0; D.y += D.vy * dt; D.x += D.vx * dt; ev('jump'); }
    else if (D.on === 'sand' && D.vx * D.vx * f.c > CM.g * (dive ? CM.dive : 1)) { D.on = null; D.airT = 0; D.x += D.vx * dt; D.y += D.vy * dt; ev('fly'); }
    else {
      D.x += D.vx * dt; const o = D.on; if (typeof o === 'object' && (D.x > (o.x1 || o.x + o.w / 2 + 40) || o.gone)) { D.on = null; D.airT = 0; D.vy = D.vx * (o.m || 0) * 1.25; } else D.y = cmFloor(c, D, D.x).y;
      if (o === 'swim' && D.x > D.pool.x1 - 4 || o === 'swim' && cmH(c, D.x) < D.pool.y + 16) { D.on = 'sand'; D.y = cmH(c, D.x); ev('out'); } else if (o === 'sand') { const up = c.roofs.find(r => r.m && x0 < r.x0 && D.x >= r.x0); if (up) { D.on = up; D.y = up.y; ev('ramp', up); } const p = cmPool(c, D.x); if (p && D.y > p.y + 16) cmWet(c, D, p, dive, ev); }
    }
  } else {
    D.airT += dt; D.vx += D.vx < want ? (want - D.vx) * 0.8 * dt : -(D.vx - want) * 0.05 * dt; D.vy = Math.min(1100, D.vy + CM.g * (dive ? CM.dive : 1) * dt); D.x += D.vx * dt; D.y += D.vy * dt;
    if (D.vy > 0) {
      const o = c.roofs.find(r => D.x > r.x0 && D.x < r.x1 && y0 <= r.y + (D.x - r.x0) * r.m + 5 && D.y >= r.y + (D.x - r.x0) * r.m); if (o) { D.on = o; D.y = o.y + (D.x - o.x0) * o.m; D.s = D.vx; ev('roof', o); }
      if (!D.on) { const p = cmPool(c, D.x); if (p && D.y > p.y + 8 && cmH(c, D.x) > p.y + 16) cmWet(c, D, p, dive, ev); }
    }
    if (!D.on) { const f = cmAt(c, D.x); if (D.y >= f.y) { const k = 1 / Math.sqrt(1 + f.m * f.m), hard = D.vy * k - D.vx * f.m * k; D.s = clamp(D.vx * k + D.vy * f.m * k, 130, CM.top); D.on = 'sand'; D.y = f.y; if (D.airT > 0.42) { if (hard < CM.perfectV) { D.s += 40; ev('perfect'); } else if (hard > CM.thudV) { D.s *= 0.82; ev('thud'); } else ev('land'); } else ev('touch'); } }
  }
  // the things along the way
  if (free) return; let i = D.i; while (i < c.T.length && c.T[i].x < D.x - 260) i++; D.i = i;
  for (; i < c.T.length; i++) {
    const t = c.T[i], dx = D.x - t.x; if (dx < -160) break; if (D.hit.has(t.id)) continue; const K = t.kind;
    if (t.h) { if (Math.abs(dx) < 27 && D.y > t.g - t.h + 6) { D.hit.add(t.id); if (K === 'jar') ev('jar', t); else if (D.imm <= 0) { if (D.on) D.s = Math.max(110, D.s * CM.bump); else { D.vx = Math.max(110, D.vx * CM.bump); D.vy = Math.max(60, D.vy); } D.stun = 0.4; D.imm = 0.9; ev('bump', t); } } }
    else if (K === 'date' || K === 'scarab') { if (Math.abs(dx) < (K === 'date' ? 40 : 46) && Math.abs(D.y - 52 - t.y) < (K === 'date' ? 62 : 72)) { D.hit.add(t.id); if (K === 'scarab') { if (D.on) D.s += 130; else D.vx += 130; } ev(K, t); } }
    else if (K === 'palm') { if (D.on === 'sand' && Math.abs(dx) < 20) { D.hit.add(t.id); D.on = null; D.airT = 0; D.vx = Math.max(470, D.vx + 70); D.vy = -800; ev('palm', t); } }
    else if (K === 'croc') { if (Math.abs(dx) < t.w / 2 + 12 && (D.on === 'swim' || (!D.on && D.vy > 0 && y0 <= t.y + 12 && D.y > t.y - 16))) { D.hit.add(t.id); D.on = null; D.airT = 0; D.vx = Math.max(420, D.vx + 40); D.vy = -640; ev('croc', t); } }
    else if (K === 'awning') { if (!D.on && D.vy > 0 && Math.abs(dx) < 84 && y0 <= t.y + 6 && D.y >= t.y) { D.hit.add(t.id); D.vy = -690; D.vx += 60; D.airT = 0; ev('awning', t); } }
    else if (K === 'devil') { if (Math.abs(dx) < 46 && D.y > t.g - 420) { D.hit.add(t.id); D.on = null; D.airT = 0; D.vy = -860; D.vx = Math.max(400, D.vx); ev('devil', t); } }
  }
  if (!D.on && D.vy > 0) for (const t of c.carpets) if (!t.gone && !D.hit.has(t.id) && Math.abs(D.x - t.x) < t.w / 2 + 10 && y0 <= t.y + 12 && D.y >= t.y - 4) { D.hit.add(t.id); D.on = t; D.y = t.y; D.s = Math.max(D.vx, 420); ev('carpet', t); }
}
const cmPool = (c, x) => { for (const p of c.pools) if (x > p.x0 && x < p.x1) return p; return null; };
// into the water: fast and flat skips like a stone, anything else swims
function cmWet(c, D, p, dive, ev) {
  if (D.vx > CM.skipV && !dive) { D.on = null; D.y = p.y + 7; D.vy = -Math.min(360, 210 + Math.abs(D.vy) * 0.3); D.vx *= 0.95; D.airT = 0; ev('skip', p); } else { D.on = 'swim'; D.pool = p; D.s = Math.max(CM.swim, D.vx * 0.55); D.y = p.y + 16; ev('splash', p); }
}
// sand that flies up, in painted puffs (CARA.puffs): cmDust = kicked up to one side (dir -1, 1, or 0 = to both), cmCloud = a cloud where it is
const cmPuff = (st, x, y, vx, vy, k, life) => { if (st.dust.length < 70) st.dust.push({ x, y, vx, vy, k, life, t: 0, v: Math.floor(Math.random() * 4) }); };
const cmDust = (st, x, y, dir, n) => { for (let i = 0; i < Math.ceil(n / 2); i++) { const d = dir || (i % 2 ? 1 : -1); cmPuff(st, x + d * Math.random() * 16, y - 4 - Math.random() * 5, d * (30 + Math.random() * 90), -20 - Math.random() * 50, 0.3 + Math.random() * 0.3, 0.4 + Math.random() * 0.4); } };
const cmCloud = (st, x, y, n, size) => { for (let i = 0; i < Math.ceil(n * 0.7); i++) { const a = Math.random() * 6.3; cmPuff(st, x + Math.cos(a) * size, y - Math.random() * size, Math.cos(a) * size * 5, -20 - Math.random() * size * 3, size / 24 * (0.7 + Math.random() * 0.6), 0.5 + Math.random() * 0.6); } };
const cmRider = k => ({ k, x: CM.x0 + (k ? 0 : 0), y: CM.base, on: 'sand', s: 0, vx: 0, vy: 0, i: 0, hit: new Set(), airT: 0, stun: 0, slow: 0, imm: 0, help: 0, dive: false, bag: 1, rot: 0, leg: 0, neck: 0, nv: 0, combo: 0, goo: 0, spitT: 0, kickT: 0, whirl: 0, eatT: 0, spin: 0 });

Object.assign(Sfx.extra, {
  cmHop() { this.tone(210, 0.12, 'triangle', 0.09, 420); this.noise(0.05, { f: 1200, vol: 0.03 }); },
  cmLand() { this.noise(0.12, { f: 520, to: 160, vol: 0.09 }); this.tone(92, 0.1, 'sine', 0.09, 60); },
  cmPerfect(n = 0) { const f = 620 * Math.pow(1.122, Math.min(6, n) * 2); this.tone(f, 0.1, 'triangle', 0.08); this.tone(f * 1.5, 0.16, 'triangle', 0.07, null, 0.06); },
  cmBump() { this.tone(170, 0.18, 'square', 0.045, 80); this.noise(0.08, { f: 900, to: 300, vol: 0.1 }); this.tone(330, 0.2, 'sawtooth', 0.02, 150, 0.05); },
  cmMoan(k = 1) { this.tone(150 * k, 0.34, 'sawtooth', 0.035, 104 * k); this.tone(153 * k, 0.34, 'square', 0.014, 99 * k); },
  cmSpit() { this.noise(0.05, { f: 2600, vol: 0.1 }); this.tone(520, 0.13, 'triangle', 0.07, 150); },
  cmSplat() { this.noise(0.12, { f: 900, to: 200, vol: 0.13 }); this.tone(240, 0.16, 'sine', 0.1, 70); },
  cmDate() { this.tone(880, 0.06, 'triangle', 0.07, 1180); }, cmGold() { [784, 1046, 1318].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.07, null, i * 0.05)); },
  cmBoing() { this.tone(180, 0.28, 'sine', 0.14, 560); this.tone(270, 0.2, 'triangle', 0.04, 720, 0.03); },
  cmTwang() { this.tone(110, 0.4, 'triangle', 0.13, 420); this.tone(330, 0.16, 'square', 0.02, 660, 0.02); this.noise(0.2, { f: 1700, vol: 0.05 }); },
  cmSnap() { this.noise(0.04, { f: 3400, vol: 0.14 }); this.tone(130, 0.14, 'square', 0.05, 70, 0.02); },
  cmWind() { this.noise(0.9, { f: 380, to: 1500, vol: 0.1 }); this.tone(260, 0.8, 'sine', 0.03, 700); },
  cmFall() { this.noise(0.7, { f: 160, to: 420, vol: 0.1 }); this.tone(62, 0.6, 'sawtooth', 0.04, 48); }, cmCrash() { this.noise(0.5, { f: 620, to: 70, vol: 0.2 }); this.tone(56, 0.5, 'sine', 0.2, 32); },
  cmGong() { for (const [f, v] of [[98, 0.16], [147, 0.08], [233, 0.05], [311, 0.03]]) this.tone(f, 1.7, 'sine', v, f * 0.98); this.noise(0.1, { f: 2400, vol: 0.05 }); },
  cmRumble() { this.noise(1.5, { f: 90, to: 170, vol: 0.2 }); this.tone(44, 1.5, 'sine', 0.16, 58); },
  cmHooray() { [523, 659, 784, 1046].forEach((f, i) => { this.tone(f, 0.22, 'square', 0.028, null, i * 0.09); this.tone(f / 2, 0.22, 'triangle', 0.06, null, i * 0.09); }); this.noise(1.2, { f: 1500, vol: 0.05 }, 0.1); },
});

MODES.camelrace = {
  softOf(q, u) { NILE.puffOf(q, u); },
  // ---------- a round
  setup(st) { st.stat = { wins: [0, 0], perfect: [0, 0], best: [0, 0], spat: [0, 0], boing: [0, 0], fast: [0, 0] }; st.noHelp = !!this.testNoHelp; st.t = 0; st.hideMarks = true; },
  resetRound(n, info) {
    const st = G.mst, c = st.c = cmStage(this.testStage !== undefined ? this.testStage : (n - 1) % CM_STAGES.length); st.n = n; st.rt = 0; st.over = 0; st.front = (n - 1) % 2; st.gobs = []; st.puffs = []; st.dust = []; st.fallen = []; st.worm = null; st.wormN = 0; st.winner = -1; st.flags = {}; st.go = 0; st.gust = 0;
    st.R = [0, 1].map(k => { const D = cmRider(k); D.y = cmH(c, D.x); D.bag = info.suddenDeath || st.noHelp ? 1 : clamp(1 + info.wins[1 - k] - info.wins[k], 1, CM.bags); D.ly = k === st.front ? 15 : -3; if (k === st.front) D.x -= 104; return D; }); G.particles.length = 0; this.seat(st, 0); Cam.lead = null; Cam.reset(); this.lens(st); Cam.settle(); this.decor(c);
  },
  roundLines() { const c = G.mst.c; return c ? [c.S.name, c.S.hint] : null; },
  go() { const st = G.mst; for (const D of st.R) D.s = CM.cruise * 0.7 + (D.k === st.front ? 148 : 0); Sfx.play('cmGong'); st.go = 0.001; }, // (the front rider starts 104 px behind: with this push the two are level after a second)
  idle(dt) { const st = G.mst, m = G.match; if (!st.c) return; st.t += dt; if (m && (m.phase === 'end' || m.phase === 'over')) { this.run(st, dt, false); return; } for (const D of st.R) { D.leg += dt * 1.4; this.nod(D, dt, 0); } this.seat(st, dt); this.lens(st, dt); },
  step(dt) { const st = G.mst; st.t += dt; st.rt += dt; this.run(st, dt, true); },
  timeUp() { const [A, B] = G.mst.R, d = A.x - B.x; if (Math.abs(d) < 20) return { winner: -1, reason: 'Time! Neck and neck!' }; const w = d > 0 ? 0 : 1; this.won(G.mst, w); return { winner: w, reason: 'Time! Rode the farthest!' }; },
  tiebreak() { const b = G.mst.stat.perfect; return b[0] === b[1] ? -1 : { winner: b[0] > b[1] ? 0 : 1, reason: 'More perfect landings this match!' }; },
  won(st, w) { st.over = 0.001; st.winner = w; if (w >= 0) { st.stat.wins[w]++; Sfx.play('cmHooray'); } },

  run(st, dt, live) {
    const c = st.c, [A, B] = st.R, lead = A.x >= B.x ? A : B, last = lead === A ? B : A, gap = lead.x - last.x; if (st.over) st.over += dt; if (st.go) st.go += dt;
    for (const D of st.R) {
      const p = G.players[D.k], inp = live ? { down: !!p.input.down, jump: p.pendingJump } : D.x > c.len + 420 + D.k * 90 ? { halt: 1 } : null; p.pendingJump = false; D.help = live && !st.noHelp && D === last ? clamp((gap - 280) * 0.22, 0, 150) : 0; if (inp && inp.halt) { D.s = Math.max(0, D.s - 700 * dt); D.vx *= 1 - dt * 3; if (D.on && D.s < 60) { D.s = 0; D.vx = 0; this.nod(D, dt, 0); continue; } D.slow = 0.2; }
      if (live && p.pendingAct) { p.pendingAct = false; this.date(st, D); }
      if (D.whirl) { this.whirl(st, D, lead, dt); continue; }
      const m0 = D.vy; cmMove(c, D, inp, dt, (what, t) => this.tell(st, D, what, t, m0), !live); this.nod(D, dt, m0);
      if (live && !st.noHelp && D === last && gap > CM.back) { D.whirl = 0.001; D.x0 = D.x; D.y0 = D.y; Sfx.play('cmWind'); FX.word('Whoosh!', D.x, D.y - 110, '#ffe7a8', 28); }
    }
    this.meet(st, A, B); this.meet(st, B, A); this.shots(st, dt); this.world(st, dt, live, lead);
    if (live && !st.over) { const f = st.R.filter(D => D.x >= c.len); if (f.length) { const w = f.length === 2 && Math.abs(A.x - B.x) < 0.5 ? -1 : lead.k; if (w >= 0 && !(st.stat.fast[w] && st.stat.fast[w] <= st.rt)) st.stat.fast[w] = st.rt; this.won(st, w); for (let i = 0; i < 40; i++) confetti(c.len + 60 - Math.random() * 160, cmH(c, c.len) - 260 + Math.random() * 60); hitStop(0.08); Cam.punch(0.08); matchRoundEnd(w, w < 0 ? 'Nose to nose!' : 'First under the gate!'); } }
    this.seat(st, dt); this.lens(st, dt);
  },
  // what just happened to a camel: sounds, dust, words, scores
  tell(st, D, what, t, vy0) {
    const c = st.c, x = D.x, y = D.y, k = D.k, say = (s, col, z) => FX.word(s, x, y - 112, col || '#ffe7a8', z || 24), hard = Math.abs(vy0), live = G.match && G.match.phase === 'live';
    if (what === 'jump' || what === 'fly') { if (what === 'jump') Sfx.play('cmHop'); cmDust(st, x - 20, y, -1, 6); D.nv -= 3; }
    else if (what === 'land' || what === 'touch' || what === 'thud' || what === 'perfect' || what === 'roof') {
      if (what !== 'touch') { Sfx.play('cmLand'); cmDust(st, x, y, 0, 6 + Math.min(12, hard / 60)); D.nv += Math.min(9, hard / 70); if (hard > 500) { Cam.kick(0, 4); rumble(k, 0.15, 0.3, 80); } }
      if (what === 'perfect') { D.combo++; if (live) { st.stat.perfect[k]++; st.stat.best[k] = Math.max(st.stat.best[k], D.combo); } Sfx.play('cmPerfect', D.combo); FX.word(D.combo > 1 ? 'Perfect x' + D.combo : 'Perfect!', x - 30, y + 30, '#ffd86e', 24 + Math.min(12, D.combo * 3)); FX.sparks(x, y - 6, 12, '#ffe08a', -2.6, 0.5, 380); } else if (what !== 'touch' && what !== 'roof') D.combo = 0;
      if (what === 'thud') { D.goo = 0; Sfx.play('cmMoan', k ? 0.86 : 1.05); cmCloud(st, x, y, 6, 12); }
    }
    else if (what === 'bump') { D.combo = 0; Sfx.play('cmBump'); Sfx.play('cmMoan', k ? 0.86 : 1.05); say(t.kind === 'cactus' ? 'Prickly!' : 'Bonk!'); FX.hit(x + 26, y - 40, { k: 0.5, col: t.kind === 'cactus' ? '#b8e08a' : '#ffe0b0' }); rumble(k, 0.4, 0.5, 160); t.hitT = 0.001; if (t.kind === 'cactus') FX.leaves(t.x, t.g - 30, 6, ['#7fc06a', '#4f9f55', '#ff8fb0']); }
    else if (what === 'jar') { Sfx.play('crash' in Sfx.extra ? 'crash' : 'cmSplat'); t.broke = 1; FX.shards(t.x, t.g - 20, 16, ['#c8643a', '#e08a4a', '#8a4326'], 340); if (D.bag < CM.bags) { D.bag++; D.eatT = 0.3; } say('A date!', '#ffb98a', 20); Sfx.play('cmDate'); }
    else if (what === 'date') { t.got = (t.got || 0) | (1 << k); D.s += 6; D.vx += 6; D.sweet = (D.sweet || 0) + 1; D.eatT = 0.24; Sfx.play('cmDate'); FX.sparks(t.x, t.y, 5, '#ffcf8a', null, 0, 160); if (D.sweet >= 4) { D.sweet = 0; if (D.bag < CM.bags) { D.bag++; say('+1', '#ffb98a', 20); } } }
    else if (what === 'scarab') { t.got = (t.got || 0) | (1 << k); Sfx.play('cmGold'); say('Zoom!', '#8ff0dc', 28); FX.ring(t.x, t.y, 70, '#8ff0dc', 6, 0.35); FX.sparks(t.x, t.y, 18, '#ffe08a', 3.14, 0.6, 420); D.zoom = 0.7; }
    else if (what === 'palm') { t.snap = 0.001; Sfx.play('cmTwang'); say('Fling!', '#c8f0a0', 28); FX.leaves(x, y - 40, 12); Cam.kick(0, -7); D.spin = 1; rumble(k, 0.3, 0.6, 150); }
    else if (what === 'croc') { t.snap = 0.001; Sfx.play('cmSnap'); Sfx.play('cmBoing'); say('Snap!', '#c8f0a0', 26); FX.splash(x, t.y, 1.2); Cam.kick(0, -5); rumble(k, 0.4, 0.4, 130); }
    else if (what === 'awning') { t.boing = 0.001; Sfx.play('cmBoing'); say('Boing!', '#ffd0a0', 24); }
    else if (what === 'devil') { Sfx.play('cmWind'); say('Whee!', '#ffe7a8', 30); D.spin = 1; cmCloud(st, x, y, 8, 14); }
    else if (what === 'carpet') { t.rider = k; if (!t.ride) t.ride = 0.001; Sfx.play('cmGold'); say('Flying carpet!', '#ffd86e', 24); FX.sparks(x, y, 12, '#ffe08a', 1.57, 0.9, 200); }
    else if (what === 'ramp') { Sfx.play('cmHop'); }
    else if (what === 'skip') { Sfx.play('splash'); FX.splash(x, t.y, 1.1); D.skips = (D.skips || 0) + 1; if (D.skips & 1) say(D.skips > 1 ? 'Skip x' + D.skips : 'Skip!', '#bff0ff', 22); }
    else if (what === 'splash') { Sfx.play('splash'); FX.splash(x, t.y, 2); D.combo = 0; D.skips = 0; Cam.kick(0, 5); } else if (what === 'out') { FX.splash(x, y - 6, 0.7); D.skips = 0; }
  },
  // a rider who comes down on the other one's hump
  meet(st, D, O) { if (D.on || D.vy < 60 || O.whirl || D.whirl || Math.abs(D.x - O.x) > 46 || Math.abs(D.y - (O.y - 96)) > 22) return; D.vy = -610; D.vx += 50; D.airT = 0; O.s *= 0.72; O.vx *= 0.8; O.stun = Math.max(O.stun, 0.25); O.nv += 10; O.squash = 1; st.stat.boing[D.k]++; Sfx.play('cmBoing'); Sfx.play('cmMoan', O.k ? 0.86 : 1.05); FX.word('Boing!', D.x, D.y - 60, PCOL[D.k], 28); FX.ring(D.x, D.y, 50, '#ffffff', 5, 0.3); hitStop(0.04); rumble(0, 0.3, 0.5, 120); rumble(1, 0.3, 0.5, 120); },
  // a date: at the one ahead it is spat, for the one behind sand is kicked up
  date(st, D) {
    const O = st.R[1 - D.k]; if (D.whirl || D.stun > 0) return; if (!D.bag) { FX.word('No dates!', D.x, D.y - 112, 'rgba(255,255,255,0.85)', 18); Sfx.play('cmMoan', D.k ? 0.86 : 1.05); return; } D.bag--;
    if (O.x > D.x - 30) { D.spitT = 0.35; Sfx.play('cmSpit'); const d = clamp((O.x - D.x) / CM.spitV, 0.2, 1.4); st.gobs.push({ k: D.k, x: D.x + 66, y: D.y - 96, vx: Math.max(D.vx, O.vx) + CM.spitV, vy: clamp((O.y - D.y + 30) / d - 350 * d, -520, 200), t: 0 }); }
    else { D.kickT = 0.4; Sfx.play('cmLand'); st.puffs.push({ k: D.k, x: D.x - 40, y: D.y, t: 0, on: false }); cmDust(st, D.x - 30, D.y, -1, 14); }
  },
  shots(st, dt) {
    const c = st.c; for (const g of st.gobs) { const O = st.R[1 - g.k]; g.t += dt; g.vy += 700 * dt; if (g.t > 0.12) g.vy += clamp((O.y - 50 - g.y) * 6, -900, 900) * dt; g.x += g.vx * dt; g.y += g.vy * dt; if (Math.hypot(g.x - O.x, (g.y - O.y + 52) * 0.8) < 50 && !O.whirl) { g.dead = true; O.slow = CM.spitSlow; O.goo = 1.8; O.combo = 0; if (!O.on) O.vx *= 0.72; O.nv += 8; st.stat.spat[g.k]++; Sfx.play('cmSplat'); Sfx.play('cmMoan', O.k ? 0.86 : 1.05); FX.word('Ptui!', O.x, O.y - 116, '#d8f0a0', 30); FX.splash(g.x, g.y, 0.8, '#b8d86a'); hitStop(0.04); rumble(O.k, 0.4, 0.5, 160); } else if (g.y > cmH(c, g.x) || g.t > 2.4) { g.dead = true; FX.splash(g.x, g.y, 0.4, '#b8d86a'); } } st.gobs = st.gobs.filter(g => !g.dead);
    for (const q of st.puffs) { const O = st.R[1 - q.k]; q.t += dt; q.y = cmH(c, q.x); if (!q.done && Math.abs(O.x - q.x) < 40 && O.y > q.y - 96) { q.done = true; O.slow = CM.kickSlow; O.combo = 0; O.nv += 6; Sfx.play('cmMoan', O.k ? 0.86 : 1.05); FX.word('Achoo!', O.x, O.y - 112, '#ffe7a8', 26); cmCloud(st, O.x + 30, O.y - 60, 8, 12); } } st.puffs = st.puffs.filter(q => q.t < 2.2);
  },
  // thrown back into the picture by a dust devil, behind the leader
  whirl(st, D, lead, dt) { D.whirl += dt; const u = Math.min(1, D.whirl / 1.15), e = u * u * (3 - 2 * u), X = Math.max(D.x0, lead.x - CM.land); D.x = D.x0 + (X - D.x0) * e; D.y = D.y0 + (Math.min(cmH(st.c, X), lead.y) - 170 - D.y0) * e - Math.sin(u * 3.1416) * 190; D.rot = u * 12.57; D.on = null; D.vx = lead.vx; D.vy = 0; if (Math.random() < dt * 40) cmCloud(st, D.x, D.y - 20, 1, 14); if (u >= 1) { D.whirl = 0; D.rot = 0; D.airT = 0; D.vx = Math.max(CM.cruise, lead.vx * 0.96); D.i = 0; D.slow = 0; D.stun = 0; } },
  // the neck is a spring, the legs run as fast as the ground goes by, and the body lies along the slope
  nod(D, dt, vy0) { const a = (D.on ? 0 : clamp(-D.vy / 900, -0.6, 0.6)) + (D.dive ? 0.5 : 0); D.nv += (-90 * (D.neck - a * 6) - 9 * D.nv) * dt; D.neck += D.nv * dt; D.leg += dt * (D.on ? 3 + D.s / 34 : 5); const f = D.on ? cmFloor(G.mst.c, D, D.x).m : clamp(D.vy / Math.max(260, D.vx), -0.8, 0.9); if (!D.whirl) D.rot += (Math.atan(f) * (D.on ? 0.9 : 0.75) - D.rot) * Math.min(1, dt * (D.on ? 14 : 6)); for (const q of ['goo', 'spitT', 'kickT', 'eatT', 'zoom']) D[q] = Math.max(0, (D[q] || 0) - dt); D.squash = Math.max(0, (D.squash || 0) - dt * 3); D.spin = Math.max(0, D.spin - dt * 1.5); },
  // the stage itself: carpets, the obelisk, the thing under the sand, dust
  world(st, dt, live, lead) {
    const c = st.c, F = c.S;
    for (const q of st.dust) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 2.6 * dt; q.vy = q.vy * (1 - 2.6 * dt) - 14 * dt; } st.dust = st.dust.filter(q => q.t < q.life);
    for (const t of c.carpets) { if (t.gone > 1) continue; if (t.ride && !t.gone) { t.ride += dt; t.vx = approach(t.vx, 560, 900 * dt); t.x += t.vx * dt; const h = cmH(c, t.x + 60) - t.up - 20 + Math.sin(t.ride * 5) * 12; t.y += (h - t.y) * Math.min(1, dt * 2.6); if (t.ride > 2.3) { t.gone = 0.001; FX.word('Bye!', t.x, t.y - 20, '#ffd86e', 22); } } else if (t.gone) { t.gone += dt; t.x += t.vx * dt; t.y -= 300 * t.gone * dt; } else t.y = t.g - t.up + Math.sin(st.t * 2 + t.x) * 7; }
    for (const D of st.R) if (typeof D.on === 'object' && D.on && D.on.kind === 'carpet') { D.y = D.on.y; D.s = Math.max(D.s, D.on.vx); }
    for (const t of c.falls) { if (!t.t && live && lead.x > t.x - 420) { t.t = 0.001; Sfx.play('cmFall'); FX.word('Look out!', t.x, t.g - 300, '#ffe7a8', 30); } if (t.t && t.t < 1.1) { t.t += dt; if (t.t >= 1.1) { t.down = 1; const x1 = t.x + 270; c.roofs.push({ x0: t.x + 26, x1, y: cmH(c, t.x + 26), m: (cmH(c, x1) - 78 - cmH(c, t.x + 26)) / 244, ramp: true }); Sfx.play('cmCrash'); fxShake(0.7); Cam.kick(0, 12); for (let i = 0; i < 6; i++) cmCloud(st, t.x + 40 + i * 44, cmH(c, t.x + 40 + i * 44) - 6, 5, 18); FX.shards(t.x + 200, t.g - 40, 18, ['#e8c48a', '#c4935a', '#9c6b3b'], 420); for (const D of st.R) if (D.on === 'sand' && D.x > t.x - 10 && D.x < x1 + 60) { D.on = null; D.vy = -470; D.airT = 0; FX.word('Whoa!', D.x, D.y - 112, '#ffe7a8', 26); D.spin = 1; } } } }
    // the last stage: a dune that moves. It comes from behind, lifts whoever it meets, and leaps out of the sand in front
    if (F.worm && live) { const T0 = F.worm[st.wormN]; if (T0 && st.rt > T0 && !st.worm) { st.wormN++; st.worm = { x: Math.min(...st.R.map(D => D.x)) - 430, t: 0, v: 640, h: 0 }; Sfx.play('cmRumble'); const V = Cam.view(); FX.word('It is coming!', V.x + V.w * 0.42, V.y + V.h * 0.34, '#ffe7a8', 40); } }
    if (st.worm) { const w = st.worm; w.t += dt; if (!w.leap) { w.v = Math.max(w.v, lead.vx + 210); w.x += w.v * dt; w.h = approach(w.h, 118, 260 * dt); c.bump = { x: w.x, h: w.h, w: 250 }; if (Math.random() < dt * 30) cmDust(st, w.x + 90, cmH(c, w.x + 90), 1, 3); if (Math.floor(w.t * 3) !== Math.floor((w.t - dt) * 3)) fxShake(0.12); if (w.x > lead.x + 330 || w.t > 6) { w.leap = 0.001; w.lx = w.x; w.ly = cmH(c, w.x); c.bump = null; Sfx.play('cmCrash', 1); Sfx.play('cmRumble'); fxShake(0.5); cmCloud(st, w.x, w.ly, 14, 26); } } else { w.leap += dt; if (w.leap > 1.5 && !w.back) { w.back = 1; Sfx.play('cmCrash'); fxShake(0.6); cmCloud(st, w.lx + 760, cmH(c, w.lx + 760), 16, 28); } if (w.leap > 2.6) st.worm = null; } }
    for (const D of st.R) { if (D.on === 'sand' && D.s > 330 && Math.random() < dt * (D.s / 22) * (D.dive ? 1.7 : 0.7)) cmDust(st, D.x - 30 - Math.random() * 30, D.y, -1, 1); if ((D.zoom > 0 || D.s > 640) && Math.random() < dt * 26) FX.sparks(D.x - 50, D.y - 40 - Math.random() * 40, 1, '#ffe08a', 3.14, 0.2, 260); }
    for (const t of c.T) { if (t.hitT) t.hitT += dt; if (t.snap) t.snap += dt; if (t.boing) t.boing += dt; if (t.kind === 'devil' && Cam.see(t.x, t.g - 100, 200) && Math.random() < dt * 26) cmDust(st, t.x + Math.random() * 60 - 30, t.g, 0, 1); }
  },
  // Pip and Bo sit in the saddle in front of the hump
  seat(st, dt) { for (const p of G.players) { const D = st.R[p.id], s = Math.sin(D.rot), k = Math.cos(D.rot), bob = D.on ? Math.abs(Math.sin(D.leg)) * (D.dive ? 0.5 : 2.6) : 0, up = 85 - (D.dive && D.on ? 22 : 0) + bob - (D.squash || 0) * 16, X = 14; p.alive = true; p.face = 1; p.rot = D.whirl ? D.rot : D.rot * 0.7; p.x = D.x + X * k + up * s - p.w / 2; p.y = D.y + (D.ly || 0) + X * s - up * k - p.h + 4 + (D.on === 'swim' ? 8 : 0); p.vx = D.vx; p.vy = D.on ? 0 : D.vy * 0.3; p.grounded = !!D.on; p.stun = 0; p.pose = st.over && st.winner === p.id ? 'cheer' : !D.on && (D.vy < -260 || D.spin > 0) ? 'cheer' : 'sit'; p.hands = p.pose === 'sit' ? [[6 + (D.dive ? 4 : 0), -9 - (D.dive ? 3 : 0)], [11 + (D.dive ? 4 : 0), -11 - (D.dive ? 3 : 0)]] : null; p.mood = st.over ? (st.winner === p.id ? 'happy' : 'wow') : D.stun > 0 ? 'dizzy' : D.goo > 0.6 ? 'scared' : D.spin > 0 || !D.on && D.vy < -200 ? 'wow' : D.s > 560 || D.combo > 1 ? 'happy' : D.dive ? 'fierce' : null; } },
  // (at the start line they stand lower in the picture: the round's card and the numbers hide nobody)
  lens(st, dt) { const m = G.match; st.low = dt === undefined || m && (m.phase === 'ready' || m.phase === 'count') ? 1 : Math.max(0, st.low - dt * 0.9); const u = st.low * st.low * (3 - 2 * st.low); Cam.cfg.low = 165 - 74 * u; Cam.cfg.y = 0.56 + 0.1 * u; const c = st.c, x = Math.max(st.R[0].x, st.R[1].x), sp = Math.max(st.R[0].vx, st.R[1].vx), X = Math.min(c.end - 40, x + 190 + sp * 0.36); let y = cmH(c, X) - 30;
    // (somebody flies up: the picture goes up with them, and down again before they land)
    for (const p of G.players) { const D = st.R[p.id]; if (D.on || Math.abs(D.x - x) > 700) continue; Cam.foot[p.id] = p.y + p.h; if (D.vy < 60) y = Math.min(y, p.y + D.vy * 0.36 - 40); } Cam.lead = { x: X, y }; },
};

/* ---------- drawing ----------
   Every picture comes from CARA: the land in camel-land.js, camels, people and beasts in camel-cast.js. Here is only what stands
   where, and in which order. Lines and dust that never stand still go through TOMB.live (the plain context) */
const CM_DECO = {
  dusk: ['palms', 'camp', 'king', 'ribs', 'ruin', 'palms', 'needle'], noon: ['palms', 'market', 'jars', 'palms', 'hut', 'guard', 'palms'], gold: ['ruin', 'king', 'market', 'wall', 'guard', 'needle', 'wall'],
  storm: ['ruin', 'dead', 'wreck', 'needle', 'ribs', 'wall', 'dead'], night: ['camp', 'palms', 'king', 'ribs', 'camp', 'guard', 'ruin'],
};
const CM_BOX = { person: [-44, -130, 46, 12], up: [-52, -160, 62, 12], fox: [-34, -62, 24, 10], stall: [-112, -132, 112, 20] };
const cmPic = (key, x, y, [box, paint], k) => TOMB.put('cm' + key, x, y, box, paint, k);
Object.assign(MODES.camelrace, {
  // what stands along the way: every stage its own things, never where somebody lands, swims or is thrown
  decor(c) {
    const L = CARA.LOOK[c.S.look], list = c.deco = [], kinds = CM_DECO[c.S.look], plain = x => { const b = c.bump; c.bump = null; const y = cmH(c, x); c.bump = b; return y; }; c.f = plain; c.land = CARA.dunes(c, c.i, L);
    const free = (x, r) => Math.abs(x - c.len) > 250 + r && Math.abs(x - CM.x0 - 60) > 250 + r && !c.pools.some(p => x > p.x0 - r && x < p.x1 + r) && !c.roofs.some(q => x > q.x0 - r - 30 && x < q.x1 + r + 30) && !c.falls.some(t => x > t.x - 80 - r && x < t.x + 350 + r) && !c.T.some(t => (t.kind === 'palm' && x > t.x - 190 - r && x < t.x + 90 + r) || ((t.kind === 'awning' || t.kind === 'devil') && Math.abs(t.x - x) < r + 100));
    const stand = (x, r) => Math.max(plain(x - r * 0.7), plain(x), plain(x + r * 0.7)); // (its foot is in the sand on both sides)
    for (let x = -260, n = 0; x < c.end - 100;) { const h = hash(n * 7 + 3, c.i + 11), kind = kinds[n % kinds.length], r = CARA.THINGS[kind][0]; if (!free(x + r, r)) { x += 40; continue; } list.push({ x: x + r, y: stand(x + r, r), kind, v: h % 3 }); if (h % 5 < 2 && free(x + r * 2 + 70, 60)) list.push({ x: x + r * 2 + 70, kind: 'crowd', v: h % 97, n: 2 + h % 2 }); x += r * 2 + (h % 5 < 2 ? 170 : 60) + h % 180; n++; }
    for (const p of c.pools) for (const [x, v] of [[p.x0 + 26, 0], [p.x1 - 30, 1]]) list.push({ x, y: plain(x) + 4, kind: 'reeds', v: (v + c.i + p.x0 % 3) % 3 | 0 });
    for (const [x, v, n] of [[c.len - 330, 5, 4], [c.len - 232, 21, 2], [c.len + 236, 40, 4], [c.len + 370, 62, 4], [c.len + 500, 71, 3], [CM.x0 - 360, 12, 4], [CM.x0 + 330, 33, 4]]) list.push({ x, kind: 'crowd', v, n, fans: 1 });
  },
  // who has come to watch: they wave when somebody comes by
  crowd(d, st, t) {
    for (let i = 0; i < d.n; i++) {
      const x = d.x + (i - (d.n - 1) / 2) * 37 + (hash(i, d.v) % 9) - 4, near = Math.min(Math.abs(st.R[0].x - x), Math.abs(st.R[1].x - x)) < 430 || st.over > 0, y = cmH(st.c, x) + 3 - (near && !reduceMotion ? Math.abs(Math.sin(t * 6.4 + i * 1.7 + d.v)) * 7 : 0), v = (d.v + i * 3) % 9;
      if (v > 6) cmPic('fox' + (near ? 1 : 0), x, y, [CM_BOX.fox, c => CARA.fennec(c, near)]); else cmPic('folk' + v + (near ? 'u' : ''), x, y, [near ? CM_BOX.up : CM_BOX.person, c => CARA.person(c, v, near)]);
    }
  },
  backdrop() { const st = G.mst; if (!st.c) return false; Backdrop.draw(st.c.S.scene); return true; },
  back() {
    const st = G.mst, c = st.c; if (!c) return; const look = c.S.look, L = CARA.LOOK[look], V = Cam.view(), t = G.clock, night = look === 'night', sees = (x, r) => x + r > V.x && x - r < V.x + V.w; Lumen.look(L.light);
    if (st.worm) this.serpent(c, st.worm);
    for (const d of c.deco) if (d.kind !== 'crowd' && sees(d.x, 210)) { const y = d.y + (c.bump ? cmH(c, d.x) - c.f(d.x) : 0); cmPic(d.kind + d.v + look, d.x, y, CARA.thing(d.kind, d.v, look)); if (d.kind === 'camp') NILE.flame(d.x + 8, y - 14, night ? 0.9 : 0.7, d.v, night ? 230 : 90, night ? 0.9 : 0.4); }
    for (const [x, end] of [[c.len, 1], [CM.x0 + 60, 0]]) if (sees(x, 260)) this.gate(x, cmH(c, x), end, t);
    for (const r of c.roofs) if (!r.ramp && r.x1 > V.x - 40 && r.x0 < V.x + V.w + 40) this.hall(r, look);
    for (const d of c.deco) if (d.kind === 'crowd' && sees(d.x, 130)) this.crowd(d, st, t);
    for (const p of c.pools) if (p.x1 > V.x && p.x0 < V.x + V.w) { const w = Math.round(p.x1 - p.x0); cmPic('pool' + w + look, p.x0, p.y, [[0, 0, w, 176], g => CARA.pool(g, w, L)], 1); }
    for (const q of c.falls) if (sees(q.x + 130, 340)) this.needle(c, q, t);
    this.ground(c, V, L);
  },
  // the dunes: kept pieces of js/slope.js. Where the great snake swims under them they are laid down in upright strips, each lifted
  ground(c, V, L) {
    const q = c.land, B = c.bump, sharp = Math.min(Pictures.finest, Math.max(1, canvas.width / W * Math.max(1, Cam.art()))), CW = Slope.CW, a = Math.floor((V.x - 20) / CW), b = Math.floor((V.x + V.w + 20) / CW), low = CARA.under(L), lift = x => { const z = (x - B.x) / B.w; return Math.abs(z) < 1 ? B.h * (1 + Math.cos(Math.PI * z)) / 2 : 0; };
    TOMB.live(g => { g.fillStyle = L.sand; g.beginPath(); g.moveTo(V.x - 20, V.y + V.h + 20); for (let x = V.x - 20; x <= V.x + V.w + 20; x += 10) g.lineTo(x, cmH(c, x) + 2); g.lineTo(V.x + V.w + 20, V.y + V.h + 20); g.fill(); }); // (a piece may still be with the painters)
    for (let i = a; i <= b; i++) {
      const p = Slope.piece(q, i, sharp); if (!p || p === Slope.none) continue; const X = i * CW, h = p.cv.height / p.sharp, foot = p.y + h - 1;
      if (!B || X > B.x + B.w || X + CW < B.x - B.w) { Slope.put(p); TOMB.live(g => { if (foot < V.y + V.h) { g.fillStyle = low; g.fillRect(X, foot, CW + 1, V.y + V.h - foot + 4); } }); continue; }
      TOMB.live(g => { g.fillStyle = low; for (let x = 0; x < CW; x += 10) { const u0 = lift(X + x), u1 = lift(X + x + 10); g.save(); g.transform(1, (u0 - u1) / 10, 0, 1, X + x, -u0); g.drawImage(p.cv, x * p.sharp, 0, 10.6 * p.sharp, p.cv.height, 0, p.y, 10.6, h); g.fillRect(0, foot, 10.6, 460); g.restore(); } });
    }
    if ((b + 1) * CW < c.end + 400) Slope.piece(q, b + 1, sharp, true);
  },
  // start and finish, with a pennant on every pole and, at the finish, two fires
  gate(x, y, end, t) {
    cmPic('gate' + end, x, y + 6, [[-240, -330, 240, 46], c => CARA.gate(c, end)], 1.2);
    TOMB.live(g => { for (const d of [-1, 1]) { const X = x + d * 128, Y = y - 310, col = (d > 0) === !!end ? '#3f6f94' : '#b4492f', w = i => Math.sin(t * 6 + i * 0.9 + d) * (1 + i * 0.5); g.beginPath(); g.moveTo(X, Y); for (let i = 0; i <= 6; i++) g.lineTo(X + i * 8, Y + 2 + w(i)); for (let i = 6; i >= 0; i--) g.lineTo(X + i * 8, Y + 25 - i * 3 + w(i)); g.closePath(); g.lineWidth = 3; g.strokeStyle = '#2a1a16'; g.stroke(); g.fillStyle = col; g.fill(); g.strokeStyle = '#e6c26a'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 5; i++) g.lineTo(X + i * 8, Y + 12 - i * 0.6 + w(i)); g.stroke(); } });
    if (end) for (const d of [-1, 1]) NILE.flame(x + d * 172, y - 26, 0.9, d + 2, 170, 0.6);
  },
  // a hall to ride through, or over
  hall(r, look) {
    const w = Math.round(r.x1 - r.x0), h = Math.round(Math.max(r.g0, r.g1) - r.y) + 26, n = Math.max(3, Math.round(w / 104)); cmPic('hall' + w + 'x' + h, r.x0, r.y, [[-22, -6, w + 22, h + 18], c => CARA.hall(c, w, h, w % 5)], 1.2);
    if (look === 'night' || look === 'gold') for (let i = 0; i < n - 1; i++) if ((i + w % 5) % 2 === 0) NILE.flame(r.x0 + 34 + (i + 0.5) * (w - 68) / (n - 1), r.y + 48, 0.6, i, 170, look === 'night' ? 0.8 : 0.45);
  },
  // a palm bent down by a rope on a peg, and how it swings once it has been let go
  palm(c, q, t) {
    const s = q.snap ? Math.min(1, q.snap * 5) : 0, wob = q.snap ? Math.sin(q.snap * 13) * Math.exp(-q.snap * 2.4) * 0.6 : Math.sin(t * 9) * 0.012, a = 1.18 * (1 - s) + wob, N = 9, P = []; let X = q.x - 130, Y = c.f(q.x - 130) + 10, h = -1.571 + a * 0.12;
    for (let i = 0; i <= N; i++) { P.push([X, Y, h]); h += a * 0.21; X += Math.cos(h) * 23; Y += Math.sin(h) * 23; }
    for (const [key, f] of [['pti', g => { g.fillStyle = '#2a1a16'; g.fillRect(-3, -12.6, 32, 25.2); }], ['pt', g => { const col = '#8d6b48'; NILE.slab(g, NILE.poly([-2, -10, 11, -11.6, 26, -9, 26, 9, 11, 11.6, -2, 10]), col, { ink: 0, round: 1, ang: 0.1, size: [5, 12] }); Quill.lines(g, [[0, -11, 4, 0, 0, 11], [12, -11, 16, 0, 12, 11], [24, -10, 27, 0, 24, 10]], 1.3, NILE.ink(col, 0.5), { smooth: true }); }]]) for (let i = 0; i < N; i++) { const k = 1 - i * 0.055, A = P[i], B = P[i + 1]; TOMB.at(A[0], A[1], () => cmPic(key, 0, 0, [[-4, -14, 32, 14], f]), Math.atan2(B[1] - A[1], B[0] - A[0]), 1, k); }
    TOMB.at(q.x - 130, c.f(q.x - 130) + 6, () => cmPic('root' + c.S.look, 0, 0, [[-44, -22, 44, 12], g => NILE.drift(g, 0, 6, 80, 20, 3, { col: hexOf(qMix(CARA.LOOK[c.S.look].sand, CARA.LOOK[c.S.look].lit, 0.4)) })]), Math.atan(cmAt(c, q.x - 130).m));
    const [tx, ty] = P[N]; if (!q.snap) { const gy = c.f(q.x + 8); TOMB.live(g => { for (const [w, col] of [[4.4, '#2a1a16'], [2.6, '#c9ab74']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(tx - 3, ty); g.lineTo(q.x + 8, gy - 9); g.stroke(); } }); cmPic('peg', q.x + 8, gy, [[-12, -20, 12, 14], g => { NILE.slab(g, NILE.poly([-4, 12, -5, -14, 0, -17, 5, -14, 4, 12]), '#6e5038', { w: 1.4, round: 0.7 }); Quill.lines(g, [[-6, -10, 6, -8], [-6, -7, 6, -5]], 2, '#c9ab74', {}); }]); }
    TOMB.at(tx, ty, () => { cmPic('crown' + c.S.look, 0, 0, [[-112, -96, 112, 90], g => NILE.crown(g, 0, 0, 236, { seed: 4 })]); if (!q.snap) cmPic('bow', 0, 0, [[-22, -10, 22, 34], g => { for (const d of [-1, 1]) NILE.slab(g, NILE.poly([0, 3, d * 15, -5, d * 17, 8, 0, 7, d * 10, 28, d * 3, 30], { smooth: false }), '#b4492f', { w: 1.3, size: [3, 9] }); NILE.slab(g, Quill.path(p => p.ellipse(0, 5, 5, 5, 0, 0, 6.29)), '#b4492f', { w: 1.3, shade: 0 }); }]); }, P[N][2] + 1.571);
  },
  // the needle: it leans, falls on the head of a king that lies there, and is a ramp from then on
  needle(c, q, t) {
    const u = q.down ? 1 : q.t ? Math.pow(q.t / 1.1, 2.6) : 0, x1 = q.x + 270, a = u * (1.571 + Math.atan2(c.f(x1) - 78 - c.f(q.x + 26), 244)), sh = q.t && !q.down ? Math.sin(t * 50) * 1.2 : 0;
    cmPic('block', q.x + 252, c.f(q.x + 252) + 4, [[-100, -100, 100, 52], CARA.block]); cmPic('foot', q.x + sh, q.g + 6, [[-60, -40, 100, 40], CARA.foot]); TOMB.at(q.x + 18 + sh, q.g - 18, () => cmPic('needle', -18, 0, [[-34, -286, 34, 12], CARA.leaner]), a);
  },
  // what swims under the sand: its fins cut through the dune that moves, then it leaps right over the riders' heads
  serpent(c, w) {
    const S = CARA.serpent; if (!w.leap) { for (let j = 3; j >= -3; j--) { const x = w.x + j * 52 - 10, y = cmH(c, x), k = 1.1 - Math.abs(j) * 0.16; TOMB.at(x, y + 12, () => cmPic('fin', 0, 0, S.fin), Math.atan(cmAt(c, x).m) * 0.8, k); } return; }
    const u = w.leap / 1.5, N = 26, at = k => { const v = u * 1.45 - k * 0.018; return v <= 0 || v >= 1 ? null : [w.lx + v * 760, w.ly + 40 - Math.sin(v * 3.1416) * 330 + (v > 0.5 ? (v - 0.5) * 60 : 0)]; }, ring = [];
    for (let i = N; i >= 0; i--) { const p = at(i); if (!p) continue; const q = at(i + 0.8) || [p[0] - 10, p[1] + 10]; ring.push([p[0], p[1], Math.atan2(p[1] - q[1], p[0] - q[0]), (i < 3 ? 40 + i * 4 : 52 - (i - 3) * 1.7) / 52, i]); }
    for (const [x, y, a, k, i] of ring) { if (i % 5 === 2) TOMB.at(x, y, () => cmPic('fin', 0, -46, S.fin), a, k); TOMB.at(x, y, () => cmPic('twin', 0, 0, S.twin), a, k); } for (const [x, y, a, k, i] of ring) { TOMB.at(x, y, () => cmPic('ring' + (i % 5 === 1 ? 1 : 0), 0, 0, S.ring(i % 5 === 1)), a, k); if (i % 6 === 0) Lumen.lamp(x, y, 150, '#a8d8d0', 0.4); }
    const p = at(0), q = at(1); if (p && q) TOMB.at(p[0], p[1], () => cmPic('head', 0, 0, S.head), Math.atan2(p[1] - q[1], p[0] - q[0]));
  },
  draw() {
    const st = G.mst, c = st.c; if (!c) return; const look = c.S.look, L = CARA.LOOK[look], t = G.clock, order = [st.R[1 - st.front], st.R[st.front]];
    for (const q of c.T) if (q.kind === 'palm' && Cam.see(q.x - 60, q.g - 100, 260)) this.palm(c, q, t);
    for (const q of c.T) {
      if (!Cam.see(q.x, q.y, 240)) continue; const y = c.bump ? cmH(c, q.x) : q.g, K = q.kind, bob = q.y + y - q.g + Math.sin(t * 2.6 + q.id) * 4;
      if (K === 'cactus') { const h = q.h > 50 ? 66 : 50; TOMB.at(q.x, y + 5, () => cmPic('thorn' + h + (q.id % 2) + look, 0, 0, [[-52, -92, 54, 12], g => CARA.thorn(g, h, q.id % 2 + 1, L)]), q.hitT ? Math.sin(q.hitT * 26) * Math.exp(-q.hitT * 4) * 0.35 : 0); }
      else if (K === 'rocks') cmPic('rock' + look, q.x, y, [[-52, -52, 54, 22], g => CARA.rock(g, L)]);
      else if (K === 'jar') { if (!q.broke) cmPic('jar', q.x, y + 8, [[-30, -66, 30, 10], g => { QB.shadow(g, 0, 0, 20, 0.3); NILE.jar(g, 0, 0, 56, 5); }]); }
      else if (K === 'date' || K === 'scarab') { if (q.got !== 3) this.treat(q, bob, t); }
      else if (K === 'croc') this.croc(q, t);
      else if (K === 'awning') this.stall(q, y);
      else if (K === 'devil') CARA.whirl(q.x, y + 6, 420, 15, 84, t, 1, look);
    }
    for (const q of c.carpets) if (!(q.gone > 1) && Cam.see(q.x, q.y, 160)) { const f = q.frame !== undefined ? q.frame : ((Math.floor(t * 11) % 8) + 8) % 8; TOMB.at(q.x, q.y + 3, () => cmPic('rug' + f, 0, 0, [[-74, -12, 74, 26], g => CARA.carpet(g, f)]), q.gone ? -0.2 : 0); if (Math.random() < 0.12) FX.glint(q.x + Math.random() * q.w - q.w / 2, q.y + 10, '#ffe9a8', 5); }
    for (const q of st.puffs) for (let i = 0; i < 6; i++) CARA.puffs(look, q.x + Math.sin(i * 2.1 + q.t * 2) * 26, q.y - 12 - i * 13, i % 4, 0.9 + q.t * 0.4 - i * 0.05, 0.85 * (1 - q.t / 2.2));
    for (const D of order) this.shade(c, D, L); for (const D of order) this.mount(st, D, t, L);
    for (const q of st.dust) { const u = q.t / q.life; CARA.puffs(look, q.x, q.y, q.v, q.k * (0.6 + u * 0.9), 0.9 * Math.min(1, (1 - u) * 1.8)); }
  },
  // dates in the air, and the winged scarab. Whoever has had it leaves it to the other one, a little fainter
  treat(q, y, t) { const g = q.got || 0; ctx.save(); if (g) ctx.globalAlpha *= 0.55; if (q.kind === 'date') cmPic('date', q.x, y, [[-16, -24, 16, 20], CARA.date]); else { TOMB.shine(q.x, y, 62, '255,214,130', 0.3 + Math.sin(t * 3) * 0.05); TOMB.at(q.x, y, () => cmPic('scarab', 0, 0, [[-42, -36, 42, 26], CARA.scarab]), 0, 1.15); } ctx.restore(); if (g) TOMB.live(c => { c.strokeStyle = PCOL[g === 1 ? 1 : 0]; c.lineWidth = 2.4; c.beginPath(); c.arc(q.x, y, q.kind === 'date' ? 19 : 42, 0, 6.3); c.stroke(); }); },
  croc(q, t) { const s = q.snap ? Math.max(0, 1 - q.snap * 2.2) : 0, open = s > 0 ? Math.sin(s * 3.14) * 0.7 : 0.06 + Math.max(0, Math.sin(t * 0.9 + q.id)) * 0.12, S = CARA.croc; TOMB.at(q.x, q.y + Math.sin(t * 1.8 + q.id) * 2.5 + (q.snap && q.snap < 0.3 ? 10 : 0), () => { cmPic('crb', 0, 0, S.body); TOMB.at(30, 4, () => { TOMB.at(0, 0, () => cmPic('crl', 0, 0, S.low), open * 0.4); TOMB.at(0, 0, () => cmPic('crt', 0, 0, S.top), -open); }); }); },
  // a stall whose roof throws you up
  stall(q, y) {
    const v = q.id % 3, k = q.boing ? Math.round(Math.sin(q.boing * 22) * Math.exp(-q.boing * 4) * 6) * 3 : 0, cl = [['#b4492f', '#efe3c6'], ['#3f6f94', '#efe3c6'], ['#b98a34', '#7d4a30']][v];
    TOMB.at(q.x, y + 6, () => { cmPic('stall' + v, 0, 0, [CM_BOX.stall, g => CARA.stall(g, v, { w: 94, h: 104, roof: false })]); cmPic('roof' + v + '_' + k, 0, 0, [[-112, -146, 112, -56], g => CARA.awning(g, 94, -104, cl, k)]); }, 0, 0.8);
  },
  // the shadow of camel and rider, pulled long by a low sun
  shade(c, D, L) {
    if (D.on === 'swim' || D.whirl) return; const on = typeof D.on === 'object' && D.on, p = cmPool(c, D.x), wet = p && cmH(c, D.x) > p.y, y = on ? D.y : wet ? p.y + 10 : cmH(c, D.x), m = on ? D.on.m || 0 : wet ? 0 : cmAt(c, D.x).m, up = Math.max(0, y - D.y); if (up > 420) return; const l = -L.sun * L.sh, cv = CARA.shadow(D.k, this.look(D), L.deep);
    TOMB.live(g => { g.globalAlpha *= L.sha * (1 - up / 460); g.translate(D.x + up * l * 0.3, y + (D.ly || 0) + 2 + up * 0.1); g.transform(1, m, -l, -m * l - 0.34, 0, 0); g.scale(1 - up / 1100, 1 - up / 1100); g.beginPath(); g.rect(-120, -190, 260, 196); g.clip(); g.drawImage(cv, -100, -156, 220, 173.3); });
  },
  look: D => ({ run: D.on === 'swim' ? 0.7 : clamp(D.s / 300, 0.06, 1.15), air: !D.on, dive: D.dive && D.on !== 'swim', swim: D.on === 'swim', neck: D.neck, stun: D.stun > 0, goo: D.goo, spit: D.spitT > 0.12, kick: D.kickT > 0.1, eat: D.eatT > 0, squash: D.squash || 0, leg: D.leg }),
  mount(st, D, t, L) {
    if (D.whirl) CARA.whirl(D.x, D.y + 46, 200, 26, 78, t * 1.4, 0.85, st.c.S.look);
    if (D.zoom > 0 || D.s > 620 && D.on) TOMB.live(g => { g.lineWidth = 2.6; for (let i = 0; i < 6; i++) { const y = D.y - 14 - i * 19, x = D.x - 64 - (t * 900 + i * 71) % 60; g.strokeStyle = D.zoom > 0 ? 'rgba(255,226,140,0.75)' : 'rgba(255,246,220,0.5)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 26, y + 2, x - 50 - i % 2 * 26, y + 1); g.stroke(); } });
    TOMB.at(D.x, D.y + (D.ly || 0) + 2, () => CARA.camel(D.k, this.look(D)), D.rot); if (st.c.S.look === 'night') Lumen.lamp(D.x + 40, D.y - 70, 190, D.k ? '#c8d8ee' : '#ffdcae', 0.5);
  },
  drawTop() {
    const st = G.mst, c = st.c; if (!c) return; const look = c.S.look, L = CARA.LOOK[look], V = Cam.view(), t = reduceMotion ? 0 : G.clock;
    for (const p of c.pools) if (p.x1 > V.x && p.x0 < V.x + V.w) this.water(c, p, V, L, t);
    for (const g of st.gobs) TOMB.at(g.x, g.y, () => cmPic('gob', 0, 0, [[-32, -14, 18, 14], q => { NILE.slab(q, NILE.poly([-26, 1, -14, -7, 2, -9, 13, -4, 14, 4, 4, 9, -12, 6], { smooth: true }), '#8c9a4c', { w: 1.6, round: 0.7, size: [3, 8] }); Quill.line(q, [-6, -4, 6, -4], 2, 'rgba(240,246,200,0.8)', {}); }]), Math.atan2(g.vy, g.vx));
    for (const D of st.R) if (D.stun > 0.05 || D.goo > 1.1) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; TOMB.at(D.x + 74 + Math.cos(a) * 24, D.y - 150 + Math.sin(a) * 6, () => cmPic('star', 0, 0, [[-9, -9, 9, 9], g => { const p = []; for (let j = 0; j < 10; j++) { const r = j & 1 ? 3 : 7.4, b = j * 0.6283 - 1.571; p.push(Math.cos(b) * r, Math.sin(b) * r); } NILE.slab(g, NILE.poly(p), NILE.C.gold, { w: 1.2, shade: 0 }); }]), a); }
    this.weather(V, t, look, L);
  },
  // the water in front of whoever is in it: a veil with a moving edge, lines of light, lotus flowers at the banks
  water(c, p, V, L, t) {
    const w = Math.round(p.x1 - p.x0), y = x => Math.sin(x / 31 + t * 2.2) * 2 + Math.sin(x / 77 - t * 1.4) * 2.4, a = Math.max(p.x0, V.x - 20), b = Math.min(p.x1, V.x + V.w + 20), top = x => Math.max(-6, Math.min(y(x), 40)); if (b <= a) return; const bank = x => c.f(x) - p.y;
    ctx.save(); ctx.translate(0, p.y); ctx.beginPath(); for (let x = a; x <= b + 9; x += 10) ctx.lineTo(Math.min(x, b), Math.min(top(x), bank(Math.min(x, b)) + 2)); for (let x = b; x >= a - 15; x -= 16) ctx.lineTo(Math.max(x, a), bank(Math.max(x, a)) + 2); ctx.closePath(); ctx.clip(); cmPic('veil' + w + c.S.look, p.x0, 0, [[0, -8, w, 176], g => CARA.pool(g, w, L, true)], 1); ctx.restore();
    TOMB.live(g => { g.translate(0, p.y); const run = (dy, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); let on = false; for (let x = a; x <= b; x += 10) { if (bank(x) < y(x) + 1) { on = false; continue; } if (on) g.lineTo(x, y(x) + dy); else g.moveTo(x, y(x) + dy); on = true; } g.stroke(); }; run(0.6, 1.4, rgbaOf(NILE.ink(L.water[1]), 0.8)); run(2.6, 2, 'rgba(255,250,232,0.72)'); g.lineWidth = 1.6; for (let i = 0; i < w / 46; i++) { const x = p.x0 + (i * 97 + t * 14) % w, Y = 14 + (i * 31) % 64; if (bank(x) < Y + 8 || x < a || x > b) continue; g.strokeStyle = 'rgba(255,250,232,0.3)'; g.beginPath(); g.moveTo(x, Y); g.quadraticCurveTo(x + 14, Y - 4, x + 28, Y); g.stroke(); } });
    for (const [x, v] of [[p.x0 + w * 0.2, 1], [p.x1 - w * 0.17, 0]]) if (bank(x) > 20) cmPic('lotus' + v, x, p.y + 3 + y(x), [[-48, -26, 60, 18], g => CARA.lotus(g, v)]);
  },
  // close to the lens: the top of a dune with dry grass that slides by, and in the storm the sand itself
  weather(V, t, look, L) {
    ctx.save(); ctx.translate(V.x, V.y); ctx.scale(V.w / W, V.h / H); const run = (V.x + V.w / 2) * 1.15, w = 620; for (let i = Math.floor(run / w) - 1; i * w - run < W; i++) if (i * w - run > -w - 20) cmPic('near' + look, i * w - run, H - 14, [[0, -44, w + 2, 40], g => CARA.near(g, w, L)], 1);
    if (look === 'storm') {
      for (let i = 0; i < 6; i++) { const x = W - ((t * (460 + i * 90) + i * 270 + run * 0.4) % (W + 900)), y = 40 + i * 88 + Math.sin(t + i) * 20; cmPic('gust' + i % 2, x, y, [[0, -50, 640, 50], g => { const B = Quill.brush(g), R = Brush.rng(i % 2 + 4); for (let j = 0; j < 34; j++) { const u = R(0, 1); B.dab(320 + (u - 0.5) * 440, R(-1, 1) * 30 * (1 - Math.abs(u - 0.5)), R(-0.05, 0.05), R(90, 230), 0.14, ['#e8c288', '#cf9d62', '#a87646'][j % 3], 1 + j % 4, 0.16 * (1.2 - Math.abs(u - 0.5) * 1.8)); } B.done(); }], 1); }
      TOMB.live(g => { for (const [k, col, lw] of [[0, 'rgba(246,220,166,0.6)', 1.5], [1, 'rgba(90,56,32,0.42)', 1.2]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = k; i < 90; i += 2) { const x = W - ((t * (900 + i % 7 * 90) + i * 137 + run * 0.6) % (W + 100)), y = (i * 71 + Math.sin(t * 2 + i) * 14) % H; g.moveTo(x, y); g.lineTo(x + 18 + i % 5 * 8, y - 2); } g.stroke(); } });
    } ctx.restore(); if (look !== 'storm') NILE.motes(26, 5, look === 'night' ? '#dfe8f4' : '#fff2d2', look === 'noon' ? 14 : 26, 0.5); if (look === 'noon') Lumen.warp(0, H * 0.5, W, H * 0.22, 0.5, 'heat');
  },
  // Every stage for the background painters (js/painters.js), one after the other from start to finish: they paint the pictures of
  // the next one during the race before it
  pictureRoom() { const st = G.mst; return st && st.n ? Math.min(5, st.n) - 1 : 0; },
  pictures() {
    if (!Painters.on) return; const was = G.mst, cam = [Cam.x, Cam.y, Cam.z], z = Cam.cfg.min, w = W / z, h = H / z, st = G.mst = {}; try {
      for (const k in NILE.PUFFS) for (let v = 0; v < 4; v++) NILE.puff(k, v);
      this.setup(st); for (let n = 1; n <= 5; n++) {
        this.resetRound(n, { wins: [0, 0] }); st.n = n; Backdrop.get(st.c.S.scene); const c = st.c, look = (x, y) => { Cam.z = z; Cam.x = clamp(x - w / 2, 0, Math.max(0, Cam.mapW() - w)); Cam.y = clamp(y - h / 2, 0, Math.max(0, Cam.mapH() - h)); for (const k of ['back', 'draw', 'drawTop']) { ctx.save(); this[k](); ctx.restore(); } }, ride = (x, o) => { for (const D of st.R) Object.assign(D, { x, y: c.f(x) }, o); };
        for (let x = 0; x < c.end + 300; x += w * 0.9) { ride(x, {}); look(x, c.f(x)); ride(x + 3000, {}); look(x, c.f(x)); }
        const X = CM.x0 + 200, moods = [{ on: null, vx: 400, vy: 0 }, { dive: true, on: 'sand' }, { on: 'sand', dive: false, stun: 1 }, { stun: 0, spitT: 1, goo: 1.5 }, { spitT: 0, goo: 0, kickT: 1 }, { kickT: 0, whirl: 0.5 }]; for (const o of moods) { ride(X, o); look(X, c.f(X)); }
        for (const q of c.carpets) for (q.frame = 0; q.frame < 8; q.frame++) look(q.x, q.g);
        for (const q of c.falls) { q.down = 1; look(q.x, q.g); } for (const q of c.T) { if (q.kind === 'palm' || q.kind === 'croc') q.snap = 0.2; if (q.kind === 'date') q.got = 1; if (q.kind === 'awning') for (let k = 0; k < 14; k++) { q.boing = 0.02 + k * 0.035; look(q.x, q.g); } } st.gobs = [{ x: X, y: c.f(X), vx: 1, vy: 0 }]; st.puffs = [{ x: X, y: c.f(X), t: 0.2 }]; look(X, c.f(X)); if (c.S.worm) { for (const o of [{ x: X, h: 90 }, { leap: 0.6, lx: X, ly: c.f(X) }]) { st.worm = o; look(X, c.f(X)); } }
      }
    } finally { G.mst = was; [Cam.x, Cam.y, Cam.z] = cam; }
  },
  // small and out of the way: who has how many dates, and how far it still is
  hud() {
    const st = G.mst, c = st.c; if (!c) return; const w = 330, x0 = W / 2 - w / 2, y = H - 22; ctx.fillStyle = 'rgba(28,24,32,0.62)'; rrOn(ctx, x0 - 14, y - 11, w + 28, 22, 11); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; rrOn(ctx, x0, y - 2, w, 4, 2); ctx.fill(); ctx.fillStyle = '#ffd86e'; ctx.beginPath(); ctx.moveTo(x0 + w - 2, y - 9); ctx.lineTo(x0 + w + 9, y - 5); ctx.lineTo(x0 + w - 2, y - 1); ctx.lineTo(x0 + w - 2, y + 8); ctx.lineTo(x0 + w - 4, y + 8); ctx.lineTo(x0 + w - 4, y - 9); ctx.fill();
    for (const D of [st.R[1 - st.front], st.R[st.front]]) { const u = clamp((D.x - CM.x0) / (c.len - CM.x0), 0, 1), X = x0 + u * w; ctx.fillStyle = '#1c1820'; circle(X, y, 8.6); ctx.fill(); ctx.fillStyle = PCOL[D.k]; circle(X, y, 6.8); ctx.fill(); }
    for (const D of st.R) { const X = D.k ? W - 96 : 14, n = CM.bags; ctx.fillStyle = 'rgba(28,24,32,0.62)'; rrOn(ctx, X, H - 35, 82, 26, 13); ctx.fill(); ctx.fillStyle = PCOL[D.k]; circle(X + (D.k ? 69 : 13), H - 22, 6.6); ctx.fill(); for (let i = 0; i < n; i++) { const x = X + (D.k ? 13 : 32) + i * 17; const pop = i === D.bag - 1 && D.eatT > 0 ? 1.3 : 1; ctx.globalAlpha = i < D.bag ? 1 : 0.22; TOMB.at(x, H - 22, () => cmPic('date', 0, 0, [[-16, -24, 16, 20], CARA.date]), 0, 0.68 * pop); ctx.globalAlpha = 1; } }
  },
  stats() { const s = G.mst.stat, f = s.fast, out = [{ label: 'Rounds won', values: (G.match ? G.match.wins : s.wins).slice() }, { label: 'Perfect landings', values: s.perfect.slice() }, { label: 'Best chain', values: s.best.map(n => (n ? 'x' + n : '–')) }, { label: 'Spat at', values: [s.spat[1], s.spat[0]] }, { label: 'Hump hops', values: s.boing.slice() }]; if (f[0] || f[1]) { const w = !f[1] || (f[0] && f[0] <= f[1]) ? 0 : 1; out.push('Fastest ride: ' + NAMES[w] + ', ' + f[w].toFixed(1) + ' s'); } return out; },
  test: { CM, stages: CM_STAGES, stage: cmStage, H: cmH, at: cmAt, move: cmMove, rider: cmRider },
});
const CM_DEF = Object.assign({ drawn: true,
  name: 'Camel Race', world: 27, kind: 'versus', mode: 'camelrace', ownStep: true, big: true, recordName: 'Camel Race 2',
  cam: { zoom: 0.96, min: 0.56, look: 0, pad: [190, 150], y: 0.56, low: 165, leash: false }, theme: { terrain: 'desert', scene: 'cmdusk' }, loadScene: 'cmdusk', noTiles: true, scenes: CM_STAGES.map(S => S.scene),
  match: { bestOf: 5, roundTime: CM.roundTime }, act: { label: 'spit' },
  legend: { pip: '<kbd>S</kbd> dive downhill, <kbd>W</kbd> jump', bo: '<kbd>↓</kbd> dive downhill, <kbd>↑</kbd> jump', pad: '▼ dives downhill, Ⓐ or ▲ jumps,' },
  tip: 'Hold down on the way down a dune, let go to fly off the next one. The action spits a date at the other rider!', switches: {}, signs: [],
}, Land.make(CM.cols, CM.rows, m => { m.put(14, 28, '1'); m.put(16, 28, '2'); }));
