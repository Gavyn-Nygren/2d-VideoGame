/* Pip & Bo - Level 5-3 Ice Slide: the way down. Four ice caves (sliding puzzles made of tiles) and the four rides between
   and after them (curves with things on them), all on one big map. The rules are in ice-slide.js, the drawing in
   ice-slide-view.js. Check every change to a cave with  node tools/w5/ice-solve.js  (fewest moves and one solution). */
'use strict';

/* ---------- a curve through points (x always growing), smooth, without bumps of its own ---------- */
function iceCurveOf(P) {
  const n = P.length, m = []; const s = i => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
  for (let i = 0; i < n; i++) { if (!i) m.push(s(0)); else if (i === n - 1) m.push(s(n - 2)); else { const a = s(i - 1), b = s(i), wa = P[i + 1][0] - P[i][0], wb = P[i][0] - P[i - 1][0]; let v = (a * wa + b * wb) / (wa + wb); if (a * b <= 0) v *= 0.15; m.push(v); } }
  return { x0: P[0][0], x1: P[n - 1][0], P, m, i: 0 };
}
function iceCurve(c, x) {
  const P = c.P; let i = c.i; if (x < P[i][0] || i > P.length - 2) i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; c.i = i;
  const a = P[i], b = P[i + 1], h = b[0] - a[0], u = clamp((x - a[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * c.m[i] + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * c.m[i + 1];
}

/* ---------- the caves ----------
   Map: '1' '2' starts, '%' ice, 'n' snow, '~' thin ice, '=' ice shelf (hop up or drop through), 'o' a post for Pip,
   'u' a post for Bo, 'w' water, 'q' the ice cube, a lower-case letter = a button for the gate with that capital, 'f' a fish,
   '[' the way in (open until both of you are in), ']' the way out (opens when both of you stand in front of it) */
const ICE_ROOMS = [
  { name: 'Slip and Stop', sub: 'You slide until you bump into something', par: 6, look: 1, map: [
    '................................',
    '................................',
    '...........%........%..........]',
    '...........A........B..........]',
    '...........A........B..........]',
    '%.21.....a.A..f...baB....f....b]',
    '%nnn%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%' ] },
  { name: 'The Blue Cave', sub: 'Stop under a hole, then hop up through it', par: 10, look: 2, map: [
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%..............................%',
    '%..............................%',
    '%..............................%',
    '%..............................%',
    '%..............................]',
    '%..............................]',
    '%f....f......u......f.........f]',
    '%%%%%%%%%%%%%%%%==%%%%%%%%%%%%%%',
    '%%%%%%%%%......................%',
    '%%%%%%%%%.o.............o.....f%',
    '[%%%%%%%%%%%%%%%%==%%%%%%%%%%%%%',
    '[..................%%%%%%%%%%%%%',
    '[.12......f........%%%%%%%%%%%%%',
    '%nnn%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%' ] },
  { name: 'Thin Ice', sub: 'It breaks behind you, and freezes over again', par: 8, look: 3, map: [
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%..............................%',
    '%..............................%',
    '%..............................%',
    '%..............................%',
    '%..............................]',
    '%..............................]',
    '%.......o.f..............f....f]',
    '[.........%%%%%%%==......==%%%%%',
    '[..............................%',
    '[.12......f........o..f.....o.f%',
    '%nnn%%%%~~~~~%%%%%%%~~~~~nn%%%%%',
    '%%%%%%%%wwwwwww%%%%%wwwww%%%%%%%',
    '%%%%%%%%wwwwwww%%%%%wwwww%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%' ] },
  { name: 'The Yeti’s Larder', sub: 'Shhh! Bump the ice cube onto the button', par: 11, look: 4, map: [
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%......................%%%%%...%',
    '%.......................%%%....%',
    '%.......................%%%....%',
    '%.......................%%%....%',
    '[........................D.....]',
    '[........................D.....]',
    '[.12...q......f......f...D...ff]',
    '%nnn%%%%%%%.%%%%%%%=%=%%%%%%%%%%',
    '%%%%%%%................%%%%%%%%%',
    '%%%%%%%..f....f.....d.o%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%',
    '%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%' ] },
];

/* ---------- the rides ----------
   A ride is told from left to right: go(length, drop), hump(length, height), dip(length, depth), gap(length, drop) = a
   crevasse with water. The others put something on the way, `back` px behind the pen: log, man (a snowman), bar (duck!),
   icicle (falls), bell(who), door(bells), fish(n, length, up), stomp, balls, slab */
function iceRide(name, sub, o, tell) {
  const r = Object.assign({ name, sub, land: [], rails: [], things: [], slabs: [], events: [], fish: [], pools: [], roofs: [], props: [] }, o); let x = o.x + 170, y = o.y, P = [[o.x, y], [x, y]], rail = null; // (flat at first: it begins inside the cave)
  const TH = [];
  const cur = () => (rail ? rail.P : P), put = (t, back, q) => { const d = Object.assign({ t, x: x - (back || 0) }, q); if (rail) d.lane = rail.who; TH.push(d); r.things.push(d); return d; };
  const Q = {
    go(l, d = 0) { const n = Math.max(1, Math.round(l / 320)); for (let i = 1; i <= n; i++) cur().push([x + l * i / n, y + d * i / n]); x += l; y += d; return Q; },
    hump(l, h) { cur().push([x + l * 0.5, y - h]); x += l; cur().push([x, y]); return Q; }, dip(l, h) { return Q.hump(l, -h); },
    gap(l, d = 0, w = 210) { r.land.push(iceCurveOf(P)); r.pools.push({ x: x - 6, y: y + Math.max(0, d) + w, w: l + 12, h: 260, kind: 'water' }); put('gap', -l / 2, { w: l }); x += l; y += d; P = [[x, y]]; return Q; },
    log: (b = 0) => (put('log', b, { solid: true }), Q), man: (b = 0) => (put('man', b), Q), bar: (b = 0, w = 40) => (put('bar', b, { w }), Q), icicle: (b = 0, up = 190) => (put('ice', b, { fall: 0, up }), Q),
    bell(who, b = 0, up = 92) { return put('bell', b, { who, up, lane: who }); }, door: (bells, b = 0) => (put('door', b, { bells, solid: true }), Q),
    fish(n, l, up = 0, h = 20) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; r.fish.push({ x: x - l + l * u, h: h + Math.sin(u * Math.PI) * up, lane: rail ? rail.who : -1 }); } return Q; },
    stomp: (b = 0) => (r.events.push({ t: 'stomp', x: x - b }), Q), balls: (at, b = 0) => (r.events.push({ t: 'throw', x: x - b, at }), Q),
    slab(l, d = 0, wait = 0.75) { const n = Math.max(1, Math.round(l / 105)); for (let i = 0; i < n; i++) r.slabs.push({ x0: x + l * i / n, x1: x + l * (i + 1) / n, wait: wait + 0 * i }); r.pools.push({ x, y: y + d + 190, w: l, h: 260, kind: 'water' }); r.props.push({ k: 'bridge', x0: x, x1: x + l }); return Q.go(l, d); },
    // two rails of ice: Pip's goes one way, Bo's the other, and they come together again at the same spot
    split(pip, bo) { const x0 = x, y0 = y; let e = null; for (const [who, f] of [[0, pip], [1, bo]]) { x = x0; y = y0; rail = { who, P: [[x, y]] }; f(Q); r.rails.push({ who, c: iceCurveOf(rail.P) }); if (e && (Math.abs(e[0] - x) > 1 || Math.abs(e[1] - y) > 1)) console.warn('5-3: the rails of "' + name + '" do not meet', e, x, y); e = [x, y]; } rail = null; r.land.push(iceCurveOf(P)); P = [[x, y]]; r.pools.push({ x: x0, y: Math.max(y0, y) + 330, w: x - x0, h: 260, kind: 'water' }); return Q; },
    roof(h) { r.roofs.push([x, h]); return Q; }, prop: (k, b = 0, q) => (r.props.push(Object.assign({ k, x: x - b }, q)), Q), at: () => x,
  };
  tell(Q, r); r.land.push(iceCurveOf(P)); r.x0 = o.x; r.x1 = x; r.y1 = y;
  for (const t of TH) if (t.t !== 'gap') { t.y = 0; for (const c of t.lane !== undefined && r.rails.some(q => q.who === t.lane && t.x >= q.c.x0 && t.x <= q.c.x1) ? r.rails.filter(q => q.who === t.lane && t.x >= q.c.x0 && t.x <= q.c.x1).map(q => q.c) : r.land) if (t.x >= c.x0 && t.x <= c.x1) t.y = iceCurve(c, t.x); if (t.lane !== undefined && t.t !== 'bell' ? false : t.t === 'bell' && !r.rails.some(q => q.who === t.lane && t.x >= q.c.x0 && t.x <= q.c.x1)) delete t.lane; }
  r.waterY = X => { for (const p of r.pools) if (X >= p.x && X <= p.x + p.w) return p.y + 14; return 1e9; };
  return r;
}
const ICE_RIDES = [], ICE_FISH = [];

(() => {
  const rides = [
    ['Down the Mountain', 'Jump! Duck! Lean in!', {}, Q => {
      Q.go(260, 20).go(420, 130).fish(5, 260).go(420, 150).log().go(330, 60).fish(4, 220, 60, 34).man(60).go(420, 150).log(80).go(300, 90).hump(420, 40).fish(5, 260, 70, 40).go(420, 190).man().go(120, 40).man().go(120, 40).man().go(420, 120);
      Q.fish(3, 120).go(60, 0).gap(190, 30).go(420, 130).fish(4, 200).bar(40).go(420, 150).log(60).go(460, 160).fish(5, 300, 50, 30).go(360, -20).go(240, -46).gap(300, 60).go(420, 150).man(100).go(420, 60).bar(180).go(420, 90).go(300, 0);
    }],
    ['Whoop!', '', {}, Q => { Q.go(120, 10).go(300, 110).fish(4, 200).hump(300, 34).go(340, 120).log(120).fish(4, 160, 60, 34).go(330, 40).go(200, 0); }],
    ['The Crystal Pipes', 'Ring your bell to open the door for both', { dark: true }, Q => {
      Q.go(260, 20).go(420, 140).fish(4, 240); let a = Q.bell(0, -120), b; Q.go(420, 90); b = Q.bell(1, 60); Q.go(420, 80).door([a, b], 0).go(360, 110).icicle(60).go(360, 90).icicle().fish(3, 140, 60, 40).go(360, 80);
      Q.split(q => { q.go(260, -40).go(300, -60).fish(4, 220).go(420, 40).log(190).go(420, 150); a = q.bell(0, 60); q.go(420, 190).fish(4, 240).go(380, 60).bar(120).go(300, 60).go(200, 20); },
        q => { q.go(260, 90).go(300, 120).fish(4, 220).go(420, 90).bar(100).go(420, -30).log(140); b = q.bell(1, -230); q.go(420, 30).fish(4, 240, 60, 40).go(380, 60).go(300, 50).go(200, 10); });
      Q.go(300, 40).door([a, b], 60).go(360, 120).fish(4, 200).icicle(40).go(420, 120).icicle(180).icicle(0).go(300, 20).gap(280, 40).go(420, 140).fish(5, 300, 40, 26).bar(20).go(420, 100).log(60).go(420, 60).go(300, 0);
    }],
    ['RUN!', 'The yeti is awake', { yeti: true, fast: 40 }, (Q, r) => {
      Q.go(300, 20).go(420, 150).fish(4, 240).go(420, 120).log(60).go(360, 70).stomp(120).go(420, 90).fish(4, 200, 70, 40).go(360, 60).balls([620, 900], 0).go(700, 160).go(420, 60).slab(420, 20).go(360, 120).fish(4, 220).log(0).go(360, 90).bar(20).go(360, 80).stomp(300).go(420, 70).log(80).go(440, 76);
      Q.gap(240, 24).go(420, 150).fish(4, 200).balls([560, 730, 1290], 100).go(760, 190).go(300, 30).slab(520, 30, 0.7).go(420, 140).stomp(100).go(420, 90).man(80).go(120, 20).man(80).go(360, 120).fish(5, 260, 60, 34).bar(-40).go(420, 90).go(420, 150).go(200, 0).go(170, -52);
      r.leap = Q.at() - 6; Q.gap(980, 420, 60).go(260, 6).fish(6, 700, 170, 200).go(500, 4).fish(5, 360).go(900, 0); r.lake = true;
    }],
  ];
  // everything one after the other: cave, ride, cave, ride ...; tiles of the caves and px of the rides on the same map
  let cx = 6, cy = 14; const cells = []; let maxX = 0, maxY = 0;
  ICE_ROOMS.forEach((D, k) => {
    const m = D.map, w = m[0].length, inn = m.findIndex(r => r[0] === '['), rin = inn < 0 ? -1 : inn + m.filter(r => r[0] === '[').length, out = m.findIndex(r => r[w - 1] === ']'), rout = out + m.filter(r => r[w - 1] === ']').length;
    if (k) cy = cy - rin; Object.assign(D, { x: cx, y: cy, w, h: m.length, snow: [], shut: [], open: [], thin: [], cube: null, sp: [], gates: [], posts: [] });
    m.forEach((row, j) => { if (row.length !== w) console.warn('5-3: cave ' + k + ' row ' + j + ' is ' + row.length + ' wide'); [...row].forEach((ch, i) => { const X = cx + i, Y = cy + j; let c = ch;
      if (ch === 'n') D.snow.push([X, Y]); else if (ch === '~') { D.thin.push([X, Y]); c = '%'; } else if (ch === 'q') { D.cube = [X, Y]; c = '.'; } else if (ch === 'f') { ICE_FISH.push([X * T + 15, Y * T + 12, {}]); c = '.'; }
      else if (ch === '[') { D.shut.push([X, Y]); c = '.'; } else if (ch === ']') { D.open.push([X, Y]); c = '%'; } else if (ch === '1' || ch === '2') { D.sp[+ch - 1] = { x: X * T + (T - PW) / 2, y: (Y + 1) * T - PH }; if (k) c = '.'; }
      if (c !== '.') cells.push([X, Y, c]); }); });
    D.exit = [cx + w - 4, cx + w - 2, cy + rout]; const top = m[0][5] === '%' ? cy * T - 30 : (cy + rout) * T - 420, bot = (cy + m.length) * T + 40; D.view = { x: cx * T - 26, y: Math.min(top, bot - 560), w: w * T + 52, h: 0 }; D.view.h = Math.max(560, bot - D.view.y);
    const [name, sub, o, tell] = rides[k], x0 = (cx + w - 5) * T, y0 = (cy + rout) * T, next = ICE_ROOMS[k + 1]; const R = iceRide(name, sub, Object.assign({ x: x0, y: y0 }, o), tell); ICE_RIDES.push(R);
    if (R.yeti) R.yeti = [(cx + 23) * T, y0];
    for (const f of R.fish) { let y = null; const rail = f.lane >= 0 && R.rails.find(q => q.who === f.lane && f.x >= q.c.x0 && f.x <= q.c.x1); for (const c of rail ? [rail.c] : R.land) if (f.x >= c.x0 && f.x <= c.x1) y = iceCurve(c, f.x); if (y === null) { const i = R.land.findIndex(c => c.x0 > f.x), a = R.land[i - 1], b = R.land[i], u = (f.x - a.x1) / (b.x0 - a.x1); y = a.P[a.P.length - 1][1] * (1 - u) + b.P[0][1] * u; } ICE_FISH.push([f.x, y - f.h, rail ? { only: f.lane } : {}]); }
    // the ride ends on a whole tile: its last stretch is bent to it
    if (next) {
      const ex = Math.ceil((R.x1 + 60) / T), ey = Math.round(R.y1 / T), L = R.land[R.land.length - 1]; L.P.push([ex * T - 20, ey * T], [(ex + 4) * T, ey * T]); L.P.splice(L.P.length - 3, 1); R.land[R.land.length - 1] = iceCurveOf(L.P); R.x1 = (ex + 4) * T; R.y1 = ey * T; cx = ex; cy = ey;
      R.stopRoom = k + 1;
    } else { R.stop = [R.x1 - 330, R.x1 - 290]; R.lakeY = R.y1; R.y1 = R.lakeY; maxX = R.x1 + 420; maxY = R.y1 + 400; }
  });
  // the mountain over a ride: ride 0 goes into it at R.mouth, ride 3 comes out of it there, the two between are all inside
  ICE_RIDES.forEach((R, k) => {
    const land = x => { let m = null; for (let d = 0; d < 700 && m === null; d += 40) for (const q of [x - d, x + d]) for (const id of [0, 1]) { const y = rideY(R, q, id); if (y !== null && (m === null || y < m)) m = y; } return m; };
    const D = ICE_ROOMS[k], x0 = (D.x + D.w) * T, y0 = D.exit[2] * T, xe = R.x1 - 4 * T; R.mouth = k === 0 ? xe - 640 : k === 3 ? x0 + 1010 : 0; const a = k ? x0 - 34 : R.mouth, b = k === 3 ? R.mouth : xe + 34, P = []; if (k) P.push([a, y0 - 90], [x0 + 8, y0 - 92]); else P.push([a, land(a) - 250]);
    const w = k ? 130 : 110; for (let x = (k ? x0 : a) + w; x < b - 110; x += w) { const g = Math.min(k ? (x - x0) / 260 : 1, k === 3 ? 1 : (xe - x) / 240, 1), h = 92 + (238 + 46 * Math.sin(x * 0.011) + 30 * Math.sin(x * 0.0047 + k)) * Math.max(0, g); P.push([x, Math.min(land(x - 60), land(x), land(x + 60)) - h]); }
    if (k < 3) P.push([xe - 8, R.y1 - 92], [b, R.y1 - 90]); else P.push([b, land(b) - 260]); R.roof = P;
    const rc = iceCurveOf(P); for (const t of R.things) if (t.t === 'ice') t.up = clamp(t.y - iceCurve(rc, t.x) - 4, 120, 420);
  });
  ICE_ROOMS.forEach((D, k) => { if (k) ICE_RIDES[k - 1].stop = D.sp.map(s => s.x + PW / 2); });
  const cols = Math.ceil(maxX / T), rows = Math.ceil(maxY / T), g = Array.from({ length: rows }, () => new Array(cols).fill('.')); for (const [x, y, c] of cells) g[y][x] = c;
  const LV = LEVELS.find(l => l.name === 'Ice Slide');
  Object.assign(LV, { map: g.map(r => r.join('')), signs: [], switches: { A: { plate: 'a', type: 'gate' }, B: { plate: 'b', type: 'gate' }, C: { plate: 'c', type: 'gate' }, D: { plate: 'd', type: 'gate' } } });
})();
