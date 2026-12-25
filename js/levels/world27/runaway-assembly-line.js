/* Pip & Bo - 27-2 Runaway Assembly Line (rebuilt Dec 2026): the line runs wild, breaks apart behind you and builds a robot
   on the way. Pip and Bo run on two lines, one above the other, and every button is for the line of the other one.
   1 The Press Hall     presses, shutters and tin robots; at the end the robot's head gets its BODY
   2 The Foundry        a river of molten steel: ingots to hop on, ladles that pour; the robot gets its ARMS
   3 The Clockwork      giant cogs to ride, arms that throw you; the robot gets its LEGS and runs along
   4 The Paint Shop     colour jets and bouncy drums, then the whole hall tips over: one long slide with a wave of paint behind
   5 The Last Line      full speed, everything falls down; the ROCKET goes on, hop into its hands and up through the roof
   Both: ◀ ▶ run, ▲ jump, ▼ slide under things, the action swings the wrench (buttons, crates, tin robots, bolts).
   Nobody can finish alone: a button on one line opens the way on the other, and at the end of a hall each drives in the
   bolt in their own colour. The line falls down behind the last one, but it never falls past a button that is still needed.
   A fall or a hit costs a second: a little crane robot puts you back on your own line. */
'use strict';

const ALINE = { g: 1750, run: 262, jump: 580, sr: 30, reach: 52, S: 1.25, cols: 1030, rows: 120, slide: 500, up: 110, low: 50 };

// the course, drawn with two pens (one for each line) that walk to the right
function alBuild() {
  const c = { S: [], T: [], G: [], halls: [], links: {}, st: [], N: [], signs: [] }; let id = 0, look = 'press', V0 = 60;
  const thing = (kind, x, y, o) => { const t = Object.assign({ id: id++, kind, x, y, st: 0, t: 0 }, o); c.T.push(t); return t; };
  const link = (key, t) => { const L = c.links[key] || (c.links[key] = { key, on: false, t: 0, to: [], btn: null }); if (t.kind === 'btn') L.btn = t; else L.to.push(t); t.key = key; return t; };
  class Pen {
    constructor(who, x, y) { Object.assign(this, { who, x, y, a: x }); }
    seg(w, o = {}) { const s = Object.assign({ id: id++, who: this.who, x0: this.x, x1: this.x + w, y: this.y, v: V0, look, h: 26 }, o); c.S.push(s); this.last = s; this.a = this.x; this.x += w; return this; }
    belt(w, v = V0) { return this.seg(w, { v }); }
    plate(w, o) { return this.seg(w, Object.assign({ v: 0, kind: 'plate' }, o)); }
    gap(w) { this.a = this.x; this.x += w; return this; }
    to(dy) { this.y += dy; return this; }
    bridge(w, key) { this.seg(w, { v: 0, kind: 'bridge', off: true, y: this.y }); link(key, this.last); return this; }
    put(kind, dx, o = {}) { thing(kind, this.a + dx, this.y, Object.assign({ who: this.who, look }, o)); return this; }
    btn(dx, key, skin = 'button', up = 0) { link(key, thing('btn', this.a + dx, this.y - up, { who: this.who, skin })); return this; }
    gate(dx, key) { link(key, thing('gate', this.a + dx, this.y, { who: this.who, look })); return this; }
    fast(dx, key, w = 92) { link(key, thing('press', this.a + dx, this.y, { who: this.who, look, w, T: 0.62, ph: 0, fast: true })); return this; }
    press(dx, T = 2.1, ph = 0, w = 92) { return this.put('press', dx, { T, ph, w }); }
    bar(dx, w = 120) { return this.put('bar', dx, { w }); }
    crates(dx, n = 3) { return this.put('crates', dx, { n }); }
    bot(dx, r = 120) { return this.put('bot', dx, { x0: this.a + dx - r, x1: this.a + dx + r, dir: -1, px: this.a + dx, vy: 0, h: 0, sq: 0 }); }
    gears(dx, n, w, up = 34, h = 0) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5; c.G.push({ x: this.a + dx + u * w, y: this.y - up - Math.sin(u * 3.1416) * h, id: id++ }); } return this; }
    sign(dx, text, w = 120) { c.signs.push({ x: this.a + dx, y: this.y, text, w }); return this; }
  }
  const P = new Pen(0, -500, 760), B = new Pen(1, -500, 600);
  const hall = (name, title, sub, lk, v) => { look = lk; V0 = v; c.halls.push({ name, title, sub, look: lk, x: Math.min(P.x, B.x) }); };
  // both on one floor again; the bolts and the crane that hangs up the new part of the robot, then the lifts to the next lines
  const station = (part, gy, py, by, w = 700) => {
    const x = Math.max(P.x, B.x); for (const q of [P, B]) if (x - q.x > 1) q.belt(x - q.x); const f = new Pen(2, x, gy); f.seg(w, { v: 0, kind: 'floor', look: 'station', h: 60 });
    const s = { i: c.st.length, x0: x, x1: x + w, y: gy, part, mid: x + w * 0.48, st: 0, t: 0, bolts: [0, 1].map(k => ({ who: k, x: x + w * 0.48 + (k ? 172 : -172), n: 0, need: 4, hit: 0 })) }; c.st.push(s);
    if (py !== null) { s.lifts = [0, 1].map(k => { const X = x + w + k * 92, q = { id: id++, who: 2, own: k, x0: X, x1: X + 84, y: gy, y0: gy, y1: k ? by : py, v: 0, kind: 'lift', look: 'station', h: 14, stn: s, u: 0 }; c.S.push(q); return q; }); const lo = Math.max(py, by), up = Math.min(py, by); thing('wall', x + w + 184, gy, { x0: x + w + 180, x1: x + w + 200, y0: up + 16, y1: lo - 52, look, stn: s }); s.gate = thing('gate', x + w - 16, gy, { who: 2, look, tall: 1 }); for (const q of [P, B]) { q.y = q === P ? py : by; q.x = x + w + (q.y === lo ? 0 : q === P ? 88 : 180); } }
    return f;
  };
  const jump2 = () => { const x = Math.max(P.x, B.x); for (const q of [P, B]) if (x > q.x) q.belt(x - q.x); };

  /* ---------- 1 the press hall ---------- */
  hall('press', 'The Press Hall', 'The line runs wild!', 'press', 60);
  P.belt(1180).gears(760, 4, 150).press(1000, 2.2, 0).gap(105).gears(6, 3, 92, 66, 26);
  B.belt(1120).gears(720, 4, 150).put('steam', 960, { T: 2, ph: 0.2 }).gap(105).gears(6, 3, 92, 66, 26);
  P.belt(520).btn(110, 'a1').sign(-10, 'Hit it!', 80).bot(330).gears(230, 3, 100).bridge(330, 'b1').gears(60, 4, 210);
  B.belt(640).gate(250, 'a1').btn(330, 'b1').gears(420, 4, 150).gap(120).gears(10, 3, 100, 70, 26);
  P.belt(760).press(130, 2, 0).press(260, 2, 0.5).gears(120, 5, 160).bar(470, 150).gears(420, 4, 120, 12).btn(690, 'a2', 'lever');
  B.belt(560).crates(150, 3).bot(330).gears(260, 3, 110).belt(300).fast(60, 'a2').fast(158, 'a2').gears(20, 5, 190);
  P.gap(130).gears(12, 3, 106, 74, 26).plate(110).gap(130).gears(12, 3, 106, 74, 26).belt(560).gate(180, 'b2').crates(330, 2).gears(400, 3, 100);
  B.btn(270, 'b2').belt(200).bar(20, 160).gears(20, 4, 140, 12).gap(120).gears(10, 3, 100, 70, 26).belt(420).bot(160).bot(280);
  station('body', 710, 600, 760);

  /* ---------- 2 the foundry ---------- */
  hall('foundry', 'The Foundry', 'Mind the hot steel!', 'foundry', 40);
  const ingots = (n, key, w = 92, g = 62) => { for (let i = 0; i < n; i++) { B.gap(g).seg(w, { v: 0, kind: 'ingot', bob: i * 1.3, dy: 0, sink: 0, hot: !!key, h: 30 }); if (key) link(key, B.last); if (i % 2 === 0) B.gears(w / 2, 1, 0, 40); } return B.gap(g); };
  B.belt(330).gears(200, 3, 90); P.belt(560).gears(230, 3, 90).btn(430, 'c1', 'valve').sign(330, 'Water!', 78);
  ingots(4, 'c1'); B.plate(260).btn(150, 'd1', 'lever').gears(60, 2, 60);
  P.belt(420).put('pour', 60, { w: 74 }).gears(200, 4, 140).gap(125).gears(12, 3, 100, 70, 26); link('d1', c.T[c.T.length - 1]);
  P.plate(130, { hang: true }).gap(120).plate(130, { hang: true }).gears(40, 2, 50).gap(120).belt(480).put('steam', 120, { T: 1.9, ph: 0 }).put('steam', 220, { T: 1.9, ph: 0.5 }).gears(90, 4, 170).btn(400, 'c2', 'valve');
  B.put('spout', 260 + 31, { T: 2.6, ph: 0.4 }); ingots(4, null); B.belt(360).bot(200).gears(120, 3, 130); ingots(3, 'c2'); B.plate(300).btn(190, 'd2', 'lever').gears(60, 3, 70);
  P.belt(300).put('pour', 70, { w: 90 }).gears(150, 3, 100); link('d2', c.T[c.T.length - 1]); P.gap(130).gears(12, 3, 106, 74, 26).belt(420).bar(120, 150).gears(130, 4, 130, 12).crates(340, 3);
  B.put('spout', 300 + 31, { T: 2.4, ph: 0 }); ingots(3, null, 80, 66);
  station('arms', 710, 760, 600);

  /* ---------- 3 the clockwork ---------- */
  hall('clock', 'The Clockwork', 'Ride the big cogs!', 'clock', 70);
  const cog = (q, r, dy, dir, key, n = 6) => { const w = 92, cx = q.x + 10 + r + w / 2, cy = q.y + dy, t = thing('cog', cx, cy, { r, dir, who: q.who, n, a: 0, look }); if (key) { link(key, t); t.asleep = true; } t.pads = []; for (let i = 0; i < n; i++) { const s = { id: id++, who: q.who, x0: cx - w / 2, x1: cx + w / 2, y: cy, v: 0, kind: 'pad', look, h: 14, cog: t, i, w }; c.S.push(s); t.pads.push(s); } q.a = q.x; q.x = cx + r + w / 2 + 10; return t; };
  const arm = (q, w, dy, key) => { const t = thing('arm', q.x + w / 2, q.y, { who: q.who, x0: q.x + 26, y0: q.y - 74, x1: q.x + w - 26, y1: q.y + dy - 90, u: 0, held: null, look }); if (key) { link(key, t); t.asleep = true; } q.a = q.x; q.x += w; q.y += dy; return t; };
  P.belt(420).gears(200, 4, 130); B.belt(300).gears(160, 3, 90).btn(230, 'f1');
  cog(B, 105, -40, 1); B.to(-80).gears(60, 0, 0); c.halls[2].cog = 1; B.belt(420).btn(180, 'f2').bot(320).gears(200, 3, 120);
  arm(P, 420, -80, 'f1'); P.belt(380).gears(60, 3, 100).btn(270, 'e1', 'lever');
  cog(P, 95, 0, 1, 'f2', 5); P.belt(300).press(130, 1.9, 0).gears(180, 3, 90);
  arm(B, 440, -60, 'e1'); B.belt(420).crates(140, 3).btn(330, 'f3').gears(220, 3, 90);
  P.gap(120).gears(10, 3, 100, 70, 26).belt(330).gate(120, 'f3').gears(190, 3, 110).btn(270, 'e2'); cog(P, 120, -50, -1); P.to(-60);
  B.gap(125).gears(10, 3, 100, 70, 26).belt(350).fast(220, 'e2'); cog(B, 85, 0, 1, null, 5); B.belt(260).bar(60, 130).gears(60, 4, 120, 12);
  P.belt(380).bot(140).bot(250).gears(120, 4, 160); jump2();
  { const m = (P.y + B.y) / 2; station('legs', m + 30, m - 80, m + 80); }

  /* ---------- 4 the paint shop ---------- */
  hall('paint', 'The Paint Shop', 'Hop in the colour jets!', 'paint', 60);
  const jet = (q, dx, o = {}) => q.put('jet', dx, Object.assign({ w: 60, vy: 720 }, o)), drum = (q, w = 90, o = {}) => { q.seg(w, Object.assign({ v: 0, kind: 'drum', h: 60, sq: 0, sv: 0 }, o)); return q; };
  const jets = (q, key) => { q.plate(84); jet(q, 42, { who: q.who }); link(key, c.T[c.T.length - 1]); q.to(-120); };
  P.belt(430).gears(150, 4, 160); B.belt(420).gears(100, 3, 100).btn(290, 'h1', 'valve'); jets(P, 'h1'); P.belt(430).gears(40, 3, 90).btn(200, 'g1', 'valve').bot(320);
  B.belt(300).bot(150).gears(80, 3, 120); jets(B, 'g1'); B.belt(330).gears(60, 4, 150).crates(260, 3);
  P.gap(80); drum(P); P.gears(45, 1, 0, 130).gap(115); drum(P); P.gears(45, 1, 0, 130).gap(115); drum(P); P.gears(45, 1, 0, 130).gap(100).belt(360).gears(60, 5, 200);
  B.gap(80); drum(B); B.gears(45, 1, 0, 130).gap(115); drum(B); B.gears(45, 1, 0, 130).gap(100);
  { const x = Math.max(P.x, B.x) + 60, y = B.y - 40; B.belt(Math.max(60, x - B.x - 60)); c.tip = { x: x + 420, y }; P.y = y; for (const q of [P]) if (x > q.x) q.belt(x - q.x); const f = new Pen(2, x, y); f.seg(520, { v: 0, kind: 'floor', look: 'paint', h: 40 });
    // the slide: one long curve down, with jumps, then two chutes with bells for each other, then the great leap
    let X = x + 520, Y = y; const N = [[X - 200, Y], [X, Y]], go = (w, d) => { X += w; Y += d; N.push([X, Y]); };
    const s0 = X; go(300, 60); go(500, 190); go(500, 120); const g1 = X; go(500, 150); go(420, 60); go(560, 200); const g2 = X; go(500, 110); go(400, 40); const forkX = X; go(500, 130); go(600, 150); go(600, 130); go(600, 160); go(600, 120); const joinX = X; go(400, 110); go(500, 170); go(260, 30); go(200, -40); const leap = X, leapY = Y;
    const h = x => { let i = 0; while (i < N.length - 2 && N[i + 1][0] < x) i++; const [ax, ay] = N[i], [bx, by] = N[i + 1], w = bx - ax, u = clamp((x - ax) / w, 0, 1), m = k => { const p = N[Math.max(0, k - 1)], n = N[Math.min(N.length - 1, k + 1)]; return (n[1] - p[1]) / (n[0] - p[0]); }, m0 = m(i) * w, m1 = m(i + 1) * w, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * ay + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * by + (u3 - u2) * m1; };
    c.slide = { x0: s0, x1: leap, f: h, fork: forkX, join: joinX, up: 150, leapY }; const sl = (x0, x1, who, up = 0) => { c.S.push({ id: id++, who, x0, x1, y: h(x0) - up, f: up ? x => h(x) - up : h, v: 0, kind: 'slope', look: 'slide', h: 40, up }); };
    const arc = (x, n, w, up, hh, u2 = 0) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), X = x + u * w; c.G.push({ x: X, y: h(X) - u2 - up - Math.sin(u * 3.1416) * hh, id: id++ }); } }, on = (kind, x, up, o) => thing(kind, x, h(x) - up, o);
    sl(s0, g1, 2); sl(g1 + 170, g2, 2); sl(g2 + 210, forkX + 60, 2); sl(forkX + 60, joinX, 0); sl(forkX + 170, joinX - 60, 1, 150); sl(joinX, leap, 2);
    arc(s0 + 180, 7, 400, 24, 0); arc(g1 - 80, 7, 330, 50, 70); arc(g1 + 420, 6, 380, 24, 0); arc(g2 - 90, 8, 390, 50, 80); on('tub', g1 + 760, 0, { who: 2 }); arc(g1 + 690, 4, 140, 60, 40); on('tub', s0 + 760, 0, { who: 2 }); arc(s0 + 690, 4, 140, 60, 40);
    on('jet', forkX - 10, 0, { who: 1, w: 90, vy: 700, open: true, slope: true }); on('fork', forkX + 170, 150, {}); arc(forkX + 280, 6, 300, 24, 0); arc(forkX + 280, 6, 300, 24, 0, 150);
    let k = 0; for (const [bx, who] of [[forkX + 640, 0], [forkX + 1080, 1], [forkX + 1560, 0], [forkX + 2020, 1]]) { const key = 'bell' + k++, up = who ? 150 : 0, to = 1 - who; link(key, on('btn', bx, up, { who, skin: 'bell', soft: true })); link(key, on('fence', bx + 330, to ? 150 : 0, { who: to, soft: true })); arc(bx + 400, 5, 240, 24, 0, to ? 150 : 0); }
    on('tub', forkX + 1300, 0, { who: 0 }); arc(forkX + 1230, 4, 140, 60, 40); on('tub', forkX + 820, 150, { who: 1 }); arc(forkX + 750, 4, 140, 60, 40, 150); on('tub', forkX + 2520, 150, { who: 1 }); on('tub', forkX + 2460, 0, { who: 0 });
    arc(joinX + 300, 10, 700, 24, 0); arc(leap - 20, 12, 900, 60, 210); on('ramp', leap, 0, {});
    c.leap = { x: leap, y: leapY }; const L = leap + 770; P.x = L; B.x = L + 760; P.y = Y + 250; B.y = P.y - 160; c.land = P.y; }

  /* ---------- 5 the last line ---------- */
  hall('last', 'The Last Line', 'Full speed to the end!', 'last', 130);
  { const f = P; f.who = 2; f.seg(620, { v: 130 }).gears(300, 5, 220); f.who = 0; B.x = P.x + 40; B.y = P.y - 160; jet(P, 560, { who: 1, vy: 760, open: true, w: 80 }); }
  const crumb = (q, n, w = 84, g = 40) => { for (let i = 0; i < n; i++) q.seg(w, { v: 0, kind: 'crumb', h: 18, sk: 0 }).gap(g); return q; };
  P.belt(480).btn(150, 'k1').put('drums', 470, { T: 2, ph: 0, x0: P.a + 40 }).gears(220, 4, 160).gap(125).gears(12, 3, 100, 74, 26); B.belt(420).fast(230, 'k1').gears(270, 3, 110).btn(370, 'm1');
  P.belt(330).gate(120, 'm1').gears(170, 3, 110).gap(60); crumb(P, 5).gears(-200, 4, 160); P.belt(420).bar(80, 150).gears(90, 4, 130, 12).btn(350, 'k2', 'lever');
  B.gap(120).gears(10, 3, 100, 70, 26); crumb(B, 3); B.belt(560).crates(120, 3).bot(280).gears(330, 3, 120).btn(480, 'm2').bridge(340, 'k2').gears(60, 4, 210);
  P.belt(300).fast(160, 'm2').gap(130).gears(12, 3, 106, 74, 26).belt(520).press(130, 1.5, 0).press(250, 1.5, 0.5).crates(400, 2).gears(300, 3, 80);
  B.belt(420).put('steam', 140, { T: 1.6, ph: 0 }).put('steam', 240, { T: 1.6, ph: 0.5 }).gears(90, 5, 220); crumb(B, 3);
  { const y = P.y; station('rocket', y - 50, null, null, 900); const s = c.st[c.st.length - 1]; c.end = s.x1; thing('wall', s.x1, y, { x0: s.x1 - 20, x1: s.x1, y0: y - 700, y1: y + 80, look: 'last' }); }

  c.S.sort((a, b) => a.x0 - b.x0); for (const s of c.S) s.sx = s.x0; c.F = c.S.filter(s => s.f); c.T.sort((a, b) => a.x - b.x); c.len = P.x;
  c.halls.forEach((h, i) => { h.x1 = i < c.halls.length - 1 ? c.halls[i + 1].x : c.end + 400; });
  // the middle between the two lines, for the camera
  const ys = x => { let lo = null, hi = null; for (const s of c.S) if (s.kind !== 'pad' && s.kind !== 'lift' && x >= s.x0 - 30 && x <= s.x1 + 30) { const y = s.f ? s.f(clamp(x, s.x0, s.x1)) : s.y; if (lo === null || y > lo) lo = y; if (hi === null || y < hi) hi = y; } return lo === null ? null : [hi, lo]; };
  let last = [600, 760]; for (let x = -500; x < c.end + 200; x += 60) { let q = ys(x); if (!q) q = last; else if (q[1] - q[0] < 60) q = [q[1] - 130, q[1]]; last = q; c.N.push([x, q[0], q[1]]); }
  // the rail at the back for No. 27: along the lower line, without its steps
  const wide = (a, f) => a.map((v, i) => f(a.slice(Math.max(0, i - 4), i + 5))); c.rail = wide(wide(c.N.map(n => n[2]), q => Math.max(...q)), q => q.reduce((m, v) => m + v, 0) / q.length);
  for (const g of c.G) for (const s of c.signs) if (Math.abs(g.x - s.x) < s.w / 2 + 14 && g.y > s.y - 82 && g.y < s.y - 26) g.y = s.y - 92; // never in front of the words
  c.gears = c.G.length; return c;
}

MODES.runbelt = {
  medals: { bronze: 'Get out of the factory', goals: [{ key: 'time', gold: 235, silver: 385 }, { key: 'gears', gold: 190, silver: 110, more: true, word: 'gear' }, { key: 'bumps', gold: 8, silver: 20, word: 'bump' }] },
  medalValues() { const s = G.mst; return { gears: s.n.gear, bumps: s.n.bump }; },
  stats() { const s = G.mst; return [['Gears', s.n.gear + ' of ' + s.c.gears], ['Buttons for each other', s.n.help], ['Tin robots', s.n.bot], ['Bumps', s.n.bump]]; },
  test: { ALINE, build: alBuild },

  setup(st) {
    const was = this.course; this.course = null; const c = alBuild(); if (was && was.pics) c.pics = was.pics; this.course = c;
    const hero = (who, x, y) => ({ who, x, y, vx: 0, vy: 0, u: 0, carry: 0, on: null, m: 'run', t: 0, face: 1, low: false, wk: 0, cd: 0, did: null, buf: 0, coy: 0, cut: false, stun: 0, inv: 0, flat: 0, rot: 0, safe: { x, y, s: null }, wrong: 0, trail: [], paint: [], squash: 0, soot: 0, fast: false, leap: false, free: false });
    Object.assign(st, { c, t: 0, part: -1, n: { gear: 0, bump: 0, help: 0, bot: 0 }, fall: -1500, fv: 0, fell: {}, H: [hero(0, 170, 760), hero(1, 250, 600)], slow: 1, shake: 0, bow: 0, scene: null, told: {}, bits: [], drums: [], wave: 0, box: null, tip: 0, alarm: 0,
      R: { x: 420, y: 735, vx: 0, parts: 0, eye: 0, look: [0, 0], mood: 'worry', bob: 0, say: 0, fit: 0, blink: 2, arm: [0, 0], u: 0, m: 'ride', rot: 0, h: 0, hv: 0 } });
    this.seat(st);
  },
  seat(st) { for (const P of st.H) { const p = G.players[P.who]; p.alive = true; p.hide = true; p.noShade = true; p.x = P.x - 11; p.y = P.y - 26; p.vx = P.m === 'run' ? P.u : P.vx; p.vy = P.on ? 0 : P.vy; p.grounded = !!P.on; p.face = P.face; } },

  idle(dt) { this.seat(G.mst); this.robot(G.mst, dt); this.look(G.mst, dt); },
  step(dt) {
    const st = G.mst; if (st.done) return; st.t += dt; st.stops = [this.stop(st, 0), this.stop(st, 1)]; st.slow = approach(st.slow, 1, dt * 1.4); const d2 = dt * st.slow, live = !st.scene;
    this.things(st, d2);
    for (const P of st.H) { const p = G.players[P.who], jump = p.pendingJump && live, act = p.pendingAct && live; p.pendingJump = p.pendingAct = false; this.hero(st, P, live ? p.input : {}, jump, act, d2); }
    if (st.scene) this.show(st, d2); this.front(st, d2); this.robot(st, d2); this.story(st, dt); this.seat(st); this.look(st, dt);
  },

  /* ---------- the ground and what stands on it ---------- */
  segY(s, x) { return s.f ? s.f(x) : s.y; },
  // the pieces of line near x
  near(st, x, r = 260) { const S = st.c.S, out = []; let a = 0, b = S.length; while (a < b) { const m = (a + b) >> 1; if (S[m].sx < x - 1400) a = m + 1; else b = m; } for (let i = a; i < S.length && S[i].sx < x + r + 240; i++) if (S[i].x1 > x - r && S[i].x0 < x + r) out.push(S[i]); for (const s of st.c.F) if (s.x1 > x - r && s.x0 < x - 1400) out.push(s); return out; },
  // the doors in the wall behind a station go up with the lifts: 0 shut, 1 open
  doorUp(s) { return s && s.lifts ? clamp(s.lifts[0].u * 1.5 - 0.1, 0, 1) : 1; },
  solidNow(st, s) { return !(s.off || s.gone || s.x1 <= st.fall || s.kind === 'ingot' && s.sunk); },
  // boxes that stop a hero: {x0, x1, y0, y1, t}
  boxes(st, P) {
    const out = [], add = (t, x0, x1, y0, y1) => { if (x1 > P.x - 120 && x0 < P.x + 120 && y1 > P.y - 160 && y0 < P.y + 60) out.push({ t, x0, x1, y0, y1 }); };
    for (const t of this.around(st, P.x, 200)) {
      if (t.kind === 'gate') { if (t.up < 118) add(t, t.x - 11, t.x + 11, t.y - (t.tall ? 340 : 150), t.y - t.up); } else if (t.kind === 'wall') add(t, t.x0, t.x1, t.y0 - (this.doorUp(t.stn) < 0.5 ? 200 : 0), t.y1); else if (t.kind === 'crates' && !t.st) add(t, t.x - 20 - (t.n > 2 ? 20 : 0), t.x + 20 + (t.n > 2 ? 20 : 0), t.y - (t.n > 1 ? 118 : 40), t.y);
      else if (t.kind === 'bar') add(t, t.x, t.x + t.w, t.y - 64, t.y - 17); else if (t.kind === 'press' && t.gap < 60) add(t, t.x - t.w / 2, t.x + t.w / 2, t.y - 118, t.y - t.gap);
    }
    // the sides of the line where it goes up a step
    for (const s of this.near(st, P.x, 60)) if (!s.f && s.kind !== 'pad' && s.kind !== 'lift' && s.kind !== 'ingot' && s.kind !== 'crumb' && !(P.x > s.x0 + 14 && P.x < s.x1 - 14) && this.solidNow(st, s)) add(s, Math.max(s.x0, st.fall), s.x1, s.y + 3, s.y + s.h);
    return out;
  },
  around(st, x, r) { const T = st.c.T, out = []; let a = 0, b = T.length; while (a < b) { const m = (a + b) >> 1; if (T[m].x < x - r - 420) a = m + 1; else b = m; } for (let i = a; i < T.length && T[i].x < x + r + 420; i++) out.push(T[i]); return out; },

  /* ---------- the heroes ---------- */
  hero(st, P, i, jump, act, dt) {
    P.t += dt; for (const k of ['wk', 'cd', 'inv', 'flat', 'coy', 'buf', 'soot']) P[k] = Math.max(0, P[k] - dt); P.squash *= 1 - Math.min(1, dt * 9); if (jump) P.buf = 0.13;
    if (P.m === 'crane') return this.crane(st, P, dt); if (P.m === 'arm') return this.inArm(st, P, dt); if (P.m === 'palm') return; if (P.m === 'show') return;
    if (P.stun > 0) { P.stun -= dt; i = {}; P.buf = 0; act = false; }
    const on = P.on, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (dir && P.wk <= 0.1) P.face = dir;
    if (on && on.kind === 'slope') return this.sliding(st, P, i, dir, act, dt);
    // run, and slide on the belly under things
    const was = P.low, want = !!i.down && !!on || P.low && !this.room(st, P); if (want && !was && on) { P.low = true; if (Math.abs(P.u) > 110) { P.u = Math.sign(P.u) * 345; Sfx.play('alSlide'); } } else if (!want) P.low = false;
    if (P.low) { const min = dir * 105; P.u += clamp(min - P.u, -330 * dt, 330 * dt); if (dir && Math.sign(dir) !== Math.sign(P.u)) P.u += dir * 900 * dt; }
    else if (P.leap) P.u = P.lv; else if (P.fast) { const tv = ALINE.slide + (dir > 0 ? 70 : dir < 0 ? -150 : 0); P.u += clamp(tv - P.u, -700 * dt, 500 * dt); }
    else { const tv = dir * ALINE.run, k = on ? (dir ? 2300 : 2600) : (dir ? 1700 : 500); P.u += clamp(tv - P.u, -k * dt, k * dt); }
    P.carry = on ? (P.x > st.stops[P.who] - 120 && P.x < st.stops[P.who] || P.x > on.x1 - 44 && !this.near(st, on.x1 + 12, 4).some(q => q !== on && this.solidNow(st, q) && Math.abs(this.segY(q, on.x1 + 12) - on.y) < 13) ? 0 : on.v || 0) : P.carry * (1 - dt * 0.35); P.vx = P.u + P.carry;
    // jump
    if (P.buf > 0 && (on || P.coy > 0) && !(P.low && !this.room(st, P))) { P.buf = 0; P.coy = 0; P.vy = -ALINE.jump; P.on = null; P.low = false; P.cut = false; P.squash = -0.25; Sfx.play('jump'); }
    if (!P.on) { if (!i.jump && P.vy < -230 && !P.cut && !P.free) { P.vy *= 0.5; P.cut = true; } P.vy = Math.min(820, P.vy + ALINE.g * (P.vy > 0 ? 1.1 : 1) * dt); if (P.vy > 0) P.free = false; }
    this.swing(st, P, act, dt); this.move(st, P, dt); const e = st.c.leap; if (P.m === 'run' && !P.on && !P.leap && P.fast && P.x > e.x - 4 && P.x < e.x + 60 && P.y < e.y + 40) this.leap(st, P);
  },
  // is there room to stand up here?
  room(st, P) { return !this.boxes(st, P).some(b => P.x + 9 > b.x0 && P.x - 9 < b.x1 && P.y - 26 < b.y1 && P.y - 14 >= b.y1 - 4); },
  move(st, P, dt) {
    const c = st.c, h = P.low ? 14 : 26; P.x += P.vx * dt;
    for (const b of this.boxes(st, P)) if (P.x + 10 > b.x0 && P.x - 10 < b.x1 && P.y > b.y0 + 9 && P.y - h < b.y1) {
      const L = P.x + 10 - b.x0, R = b.x1 - (P.x - 10); if (b.t.kind === 'bar' && P.low) continue; if (Math.min(L, R) > 40 && !P.on) continue; if (L < R) { P.x -= L; if (P.vx > 0) this.bonk(st, P, b, 1); } else { P.x += R; if (P.vx < 0) this.bonk(st, P, b, -1); }
    }
    if (P.x < Math.max(-300, st.fall + 6) && P.on) P.x = Math.max(-300, P.x); const y0 = P.y;
    if (P.on) {
      const s = P.on; if (!this.solidNow(st, s) || P.x < Math.max(s.x0, st.fall) - 8 || P.x > s.x1 + 8) { const q = this.near(st, P.x, 20).find(q => q !== s && this.solidNow(st, q) && P.x >= Math.max(q.x0, st.fall) - 8 && P.x <= q.x1 + 8 && Math.abs(this.segY(q, P.x) - P.y) < 13); if (q) { P.on = q; P.y = this.segY(q, P.x); } else { P.on = null; P.coy = 0.14; P.vy = 0; P.low = false; } }
      else P.y = this.segY(s, P.x); if (P.on) { this.stand(st, P, dt); return; }
    }
    P.y += P.vy * dt;
    // landing on the line, or on top of crates
    if (P.vy >= 0) {
      let best = null, by = 1e9; for (const s of this.near(st, P.x, 20)) if (this.solidNow(st, s) && P.x >= Math.max(s.x0, st.fall) - 8 && P.x <= s.x1 + 8) { const y = this.segY(s, P.x); if (y0 <= y + (s.kind === 'pad' ? 18 : 7) + (s.vy > 0 ? 0 : -(s.vy || 0) * dt * 2) && P.y >= y && y < by) { by = y; best = s; } }
      if (best) return this.land(st, P, best, by); for (const b of this.boxes(st, P)) if (b.t.kind === 'crates' && P.x + 8 > b.x0 && P.x - 8 < b.x1 && y0 <= b.y0 + 6 && P.y >= b.y0) { P.y = b.y0; P.vy = -300; P.free = true; Sfx.play('alTin', 0.6); P.crate = (P.crate || 0) + 1; if (P.crate > (b.t.who === P.who || b.t.who === 2 ? 7 : 1)) { P.crate = 0; FX.word('Wrong line!', P.x, P.y - 50, '#fbecc8', 26); this.lost(st, P, 'wrong'); } return; }
    }
    if (P.y > this.deep(st, P.x)) this.lost(st, P, 'fall');
  },
  // the top of the molten steel, or of the paint
  pool(c, x) { const s = c.st; return x > s[0].x1 + 190 && x < s[1].x1 + 190 ? 784 : x > s[2].x1 + 190 && x < c.slide.x0 ? 700 : 0; },
  // below this a hero is lost
  deep(st, x) { const N = st.c.N, i = clamp(Math.round((x + 500) / 60), 0, N.length - 1), pool = this.pool(st.c, x); if (pool) return pool + 64; return N[i][2] + (x > st.c.slide.x0 && x < st.c.leap.x + 740 ? (x > st.c.leap.x - 40 ? 1500 : 330) : 190); },
  land(st, P, s, y) {
    const v = P.vy; P.y = y; P.on = s; P.vy = 0; P.free = false; P.crate = 0; P.fast = false; P.rot = 0; P.squash = Math.min(0.4, v / 1500); if (v > 200) { Sfx.play('land'); FX.dust(P.x - 6, y, -1, 2); FX.dust(P.x + 6, y, 1, 2); } P.u = clamp(P.vx - (s.v || 0), -420, 520);
    if (s.kind === 'drum') { s.sv = 260; P.on = null; P.vy = -(P.buf > 0 ? 940 : 760); P.buf = 0; P.free = true; P.rot = 0.01; Sfx.play('alBoing'); FX.splash && this.paintSplash(st, P.x, y, s.id); this.colour(P, s.id); rumble(P.who, 0.3, 0.3, 90); return; }
    if (s.kind === 'ingot') { s.sink += 0.02; if (s.hot && !s.cool) { P.on = null; P.vy = -480; P.free = true; P.u = -P.face * 200; this.hurt(st, P, 'hot'); return; } } if (s.kind === 'crumb' && !s.sk) { s.sk = 0.01; Sfx.play('alCrack', 0.6); } if (s.kind === 'slope') { Sfx.play('alSlide'); P.low = false; }
  },
  // standing on a piece: remember the last safe spot, get off the line of the other one
  stand(st, P, dt) {
    const s = P.on; if (s.who !== 2 && s.who !== P.who && s.kind !== 'pad') { P.wrong += dt; if (P.wrong > 0.35) { P.wrong = 0; FX.word('Wrong line!', P.x, P.y - 50, '#fbecc8', 26); this.lost(st, P, 'wrong'); } return; } P.wrong = 0;
    if (s.kind === 'pad' || s.kind === 'crumb' || s.kind === 'bridge' || s.kind === 'lift' || s.kind === 'ingot' && s.sink > 16) return; if (P.x > s.x0 + 26 && P.x < s.x1 - 26 && P.stun <= 0 && P.inv <= 0) P.safe = { x: P.x, y: s.y, s };
  },
  bonk(st, P, b, d) {
    const t = b.t; if (P.low && t.kind !== 'gate') P.u = 0; if (t.kind === 'press' && t.fast && Math.abs(P.u) > 120) { P.u = -d * 260; if (P.on) { P.on = null; P.vy = -160; } Sfx.play('alBonk'); FX.hit(P.x + d * 10, P.y - 14, '#f3c678'); return; }
    if (Math.abs(P.u) > 200 && !b.t.x0) Sfx.play('alTick', 0.5); P.u *= 0.2; P.vx = 0;
  },

  /* ---------- the wrench ---------- */
  swing(st, P, act, dt) {
    if (act && P.cd <= 0) { P.wk = 0.24; P.cd = 0.27; P.did = new Set(); Sfx.play('alSwing'); } if (P.wk <= 0.08 || !P.did) return; const x = P.x + P.face * 20, R = ALINE.reach;
    for (const t of this.around(st, P.x, 90)) {
      if (P.did.has(t.id) || Math.abs(t.y - P.y) > 90 && t.kind !== 'bot') continue; const dx = Math.abs(t.x - x), hit = () => P.did.add(t.id);
      if (t.kind === 'btn') { if (t.st || dx > R && Math.abs(t.x - P.x) > 60 || t.who !== P.who && t.who !== 2) continue; // (also one just behind them)
        hit(); this.press(st, P, t); }
      else if (t.kind === 'crates') { if (t.st || dx > R + (t.n > 2 ? 14 : 0)) continue; hit(); t.st = 1; t.t = 0; Sfx.play('alCrash'); FX.smoke(t.x, t.y - 30, 7, 'rgba(240,230,210,0.7)', 14); this.burst(st, t.x, t.y - 40, t.n * 5, 'wood', P.face); FX.word('Crash!', t.x, t.y - 90, '#f4d694', 30); Cam.kick(6 * P.face, 0); rumble(P.who, 0.4, 0.5, 120); for (let i = 0; i < 2; i++) st.c.G.push({ x: t.x - 14 + i * 28, y: t.y - 30, id: 90000 + t.id * 4 + i, vy: -260, vx: 60 + i * 60, g: t.y - 14, born: 1 }); }
      else if (t.kind === 'bot') { if (t.st || Math.abs(t.px - x) > R || Math.abs(t.y - t.h - P.y) > 60) continue; hit(); this.kickBot(st, t, P); }
      else if (t.kind === 'drums') { for (const d of st.drums) if (d.t0 === t && !d.st && Math.abs(d.x - x) < R + 10 && Math.abs(d.y - P.y) < 50) { hit(); d.st = 1; d.vx = 420; d.vy = -380; Sfx.play('alTin'); FX.hit(d.x, d.y - 16, '#f6d890'); } }
    }
    for (const s of st.c.st) if (s.st === 0 && Math.abs(s.mid - P.x) < 360) { const b = s.bolts[P.who]; if (b.n < b.need && (Math.abs(b.x - x) < R + 6 || Math.abs(b.x - P.x) < 66) && !P.did.has('b')) { P.did.add('b'); b.n++; b.hit = 1; Sfx.play('alClang', 0.7 + b.n * 0.1); FX.sparks(b.x, s.y - 34, 12, '#f3c678'); FX.hit(b.x, s.y - 34, '#fdf0cc'); Cam.kick(4 * P.face, 2); rumble(P.who, 0.4, 0.4, 90); if (b.n >= b.need) { FX.word('Tight!', b.x, s.y - 80, '#f4d694', 30); Sfx.play('alDing'); } } }
  },
  press(st, P, t) {
    const L = st.c.links[t.key]; t.st = 1; t.t = 0; L.on = true; L.t = 0; st.n.help++; Sfx.play(t.skin === 'bell' ? 'alBell' : 'alButton'); FX.hit(t.x, t.y - 22, '#fdf0cc'); FX.ring(t.x, t.y - 22, 34, '#f4d694', 4, 0.25); rumble(P.who, 0.3, 0.4, 90);
  },
  kickBot(st, t, P) { t.st = 1; t.t = 0; t.fx = t.px; t.fy = t.y - t.h; t.d = P.face; st.n.bot++; Sfx.play('alTin'); Sfx.play('alWhee', 0.8); FX.hit(t.px, t.y - 16, '#f6d890'); FX.sparks(t.px, t.y - 16, 8, '#f6d890'); Cam.kick(3 * P.face, -2); st.c.G.push({ x: t.px, y: t.y - 30, id: 95000 + t.id, vy: -320, vx: 90 * P.face, g: t.y - 14, born: 1 }); },

  /* ---------- hits, falls and the little crane robot ---------- */
  hurt(st, P, how) {
    if (P.inv > 0 || P.m !== 'run') return false; st.n.bump++; P.inv = 1.5; P.stun = how === 'flat' ? 0.75 : 0.45; P.low = false; Cam.kick(5, 5); rumble(P.who, 0.6, 0.6, 200); if (!st.slow1) hitStop(0.04);
    if (how === 'flat') { P.flat = 0.75; P.u = 0; Sfx.play('alStomp'); FX.word('Squish!', P.x, P.y - 60, '#f4d694', 30); } else if (how === 'hot' || how === 'steam') { P.soot = 2.4; Sfx.play('alHot'); FX.word('Hot!', P.x, P.y - 60, '#f0a868', 30); FX.smoke(P.x, P.y - 16, 5, 'rgba(60,50,60,0.6)', 9); if (P.on) { P.on = null; P.vy = -330; P.free = true; } if (how === 'steam') P.u = -P.face * 170; } else { Sfx.play('alBonk'); FX.word('Bonk!', P.x, P.y - 60, '#f4d694', 30); FX.hit(P.x, P.y - 16, '#f6d890'); P.u = -P.face * 240; if (P.on) { P.on = null; P.vy = -230; P.free = true; } }
    return true;
  },
  lost(st, P, how) {
    if (P.m === 'crane') return; if (how !== 'wrong') { st.n.bump++; G.falls++; Sfx.play('alWhoops'); } const pool = this.pool(st.c, P.x); if (how === 'fall' && pool) { if (pool === 700) { this.paintSplash(st, P.x, pool, 1); Sfx.play('alSplat'); } else { FX.sparks(P.x, pool, 16, '#f4c070'); FX.smoke(P.x, pool - 10, 8, 'rgba(90,70,80,0.6)', 20); P.soot = 4; Sfx.play('alHot'); } } const c = st.c, o = st.H[1 - P.who]; let x = P.safe.x, y = P.safe.y;
    // (four falls from the same spot are enough: the crane carries them over to the next piece of the line)
    P.fails = Math.abs((P.fellFrom || -9e9) - x) < 70 ? P.fails + (how === 'fall') : 1; P.fellFrom = x; const over = P.fails > 3 && P.safe.s && !P.safe.s.gone && !P.safe.s.f && this.stop(st, P.who) > P.safe.s.x1 + 160, f = Math.max(st.fall + 170, over ? P.safe.s.x1 + 20 : -1e9); if (over) P.fails = 0;
    // on the slide: a little behind the other one; elsewhere the last safe spot, or the next piece the line has not lost yet
    const sl = c.slide; if (P.x > sl.x0 && P.x < c.leap.x + 740) { const ox = o.m === 'crane' || o.x < sl.x0 ? P.x + 100 : Math.max(o.x - 50, st.fall + 300); let q = null, X = P.x > c.leap.x - 60 ? c.halls[4].x + 120 : clamp(ox, sl.x0 + 80, sl.x1 - 60); for (let k = 0; k < 60 && !q; k++) { q = c.S.find(s => (s.who === 2 || s.who === P.who) && (s.kind === 'slope' || s.x0 >= c.halls[4].x - 5) && X > s.x0 + 50 && X < s.x1 - 40 && !s.off); if (!q) X += 30; } x = X; y = q ? this.segY(q, X) : P.y; P.back = q; }
    else if (how === 'fall' && !over && P.safe.s && !P.safe.s.gone && !P.safe.s.f && P.safe.s.kind !== 'ingot' && P.safe.s.x1 - x < 120 && x >= f) { // (not right at the edge again: with room for a run-up, if nothing stands there)
      const s = P.safe.s, T = this.around(st, x, 260).filter(t => (t.who === P.who || t.who === 2) && ['press', 'steam', 'bar', 'crates', 'bot', 'pour', 'gate', 'spout'].includes(t.kind)), X = [130, 110, 90, 70].map(d => s.x1 - d).find(v => v < x && v > Math.max(f, s.x0 + 30) && !T.some(t => { const a = t.kind === 'bar' ? t.x : t.x - (t.w || 40) / 2, b = t.kind === 'bar' ? t.x + t.w : t.x + (t.w || 40) / 2; return v > a - 20 && v < b + 20; })); if (X) x = X; }
    else if (!P.safe.s || P.safe.s.gone || over || x < f) { const stop = this.stop(st, P.who); let q = null; for (const s of c.S) if ((s.who === 2 || s.who === P.who) && !s.off && s.v !== undefined && !['pad', 'crumb', 'bridge', 'ingot', 'drum', 'slope', 'lift'].includes(s.kind) && s.x1 > f + 30 && s.x1 - s.x0 > 80) { q = s; break; } if (q) { x = clamp(Math.max(q.x0 + 40, f + 20), q.x0 + 30, Math.max(q.x0 + 31, Math.min(q.x1 - 30, stop - 40))); y = q.y; } }
    Object.assign(P, { m: 'crane', t: 0, x0: P.x, y0: P.y, tx: x, ty: y, on: null, low: false, stun: 0, flat: 0, vx: 0, vy: 0, u: 0, how, free: false });
  },
  crane(st, P, dt) {
    const T1 = P.how === 'wrong' ? 0.75 : 0.95, u = clamp(P.t / T1, 0, 1), e = u * u * (3 - 2 * u), up = 90 + Math.abs(P.tx - P.x0) * 0.12; const mv = P.back && P.back.kind === 'slope' ? 180 * dt : 0; if (mv) { P.tx = Math.min(P.back.x1 - 30, P.tx + mv); P.ty = this.segY(P.back, P.tx); }
    P.x = P.x0 + (P.tx - P.x0) * e; P.y = P.y0 + (P.ty - 34 - P.y0) * e - Math.sin(u * 3.1416) * up; P.rot = Math.sin(P.t * 9) * 0.2 * (1 - u); P.vx = 0; if (u >= 1) { P.m = 'run'; P.t = 0; P.vy = 40; P.on = null; P.rot = 0; P.inv = 1.3; P.back = null; Sfx.play('alPop'); }
  },
  // how far along a line is open: the first thing on it that still waits for a button
  stop(st, who) { let x = 1e9; for (const k in st.c.links) { const L = st.c.links[k]; if (!L.on || L.t < 0.62) for (const t of L.to) if (t.who === who && !t.soft) { const X = t.x0 !== undefined && t.kind !== 'cog' && t.kind !== 'arm' ? t.x0 : t.x - (t.kind === 'cog' ? t.r + 60 : t.kind === 'press' ? t.w / 2 : 12); if (X < x) x = X; } } for (const s of st.c.st) if (s.st < 2) x = Math.min(x, s.x1); return x; },

  /* ---------- the robot arm that throws ---------- */
  inArm(st, P, dt) {
    const a = P.arm; const u = a.u; P.x = a.gx; P.y = a.gy + 20; P.vx = 0; P.vy = 0; P.rot = Math.sin(P.t * 7) * 0.12; if (u >= 1) { P.m = 'run'; P.t = 0; P.arm = null; a.held = null; P.rot = 0.01; P.on = null; P.u = 330; P.carry = 0; P.vx = 330; P.vy = -430; P.free = true; P.face = 1; Sfx.play('alThrow'); FX.word('Hup!', P.x, P.y - 40, '#f4d694', 28); }
  },

  /* ---------- down the paint slide ---------- */
  sliding(st, P, i, dir, act, dt) {
    const s = P.on, o = st.H[1 - P.who], sl = st.c.slide, m = Slope.slope(s.f, P.x); const lead = o.m === 'run' && o.x > sl.x0 ? P.x - o.x : 0; let v = ALINE.slide + (dir > 0 ? 80 : dir < 0 ? -150 : 0) - clamp(lead, -260, 260) * 0.45; if (P.stun > 0) v = 190; if (P.x < sl.x0 + 300) v = Math.min(v, 200 + (P.x - sl.x0) * 1.2); P.u += clamp(v - P.u, -900 * dt, 620 * dt); P.vx = P.u; P.carry = 0; P.low = true; P.rot = Math.atan(m); P.face = 1;
    P.x += P.vx * dt; this.swing(st, P, act, dt); if (Math.random() < dt * 40) this.drop(st, P.x - 12, this.segY(s, P.x) - 4, P.x);
    if (P.buf > 0 && P.stun <= 0) { P.buf = 0; P.on = null; P.vy = -ALINE.jump * 0.98 + Math.min(0, m * P.vx * 0.35); P.y -= 2; P.low = false; P.cut = false; P.free = true; P.fast = true; P.rot *= 0.5; Sfx.play('jump'); return; }
    if (P.x > s.x1) { const q = this.near(st, P.x, 20).find(q => q !== s && this.solidNow(st, q) && P.x >= q.x0 && P.x <= q.x1 && Math.abs(this.segY(q, P.x) - P.y) < 24); if (q) { P.on = q; P.y = this.segY(q, P.x); } else { P.on = null; P.vy = m * P.vx; P.low = false; P.coy = 0.12; P.free = true; P.fast = true; if (P.x > sl.x1 - 4 && P.x < sl.x1 + 60) this.leap(st, P); } return; } P.y = this.segY(s, P.x);
  },
  // (whoever hopped just before the end gets the same great leap)
  leap(st, P) { const D = st.c.land - P.y; P.vy = -810; const T = 810 / ALINE.g + Math.sqrt(2 * (D + 810 * 810 / 2 / ALINE.g) / ALINE.g / 1.1); P.lv = (st.c.halls[4].x + 110 + P.who * 40 - P.x) / T; P.u = P.vx = P.lv; P.free = true; P.leap = true; P.coy = 0; st.slow = Math.min(st.slow, 0.45); Sfx.play('alLeap'); if (!st.told.leap) { st.told.leap = 1; FX.word('Whoooa!', P.x + 60, P.y - 90, '#fbecc8', 44); } this.paintSplash(st, P.x, P.y, P.who * 3); },

  /* ---------- the machines ---------- */
  things(st, dt) {
    const c = st.c, t0 = st.t, V = [Math.min(st.H[0].x, st.H[1].x) - 1500, Math.max(st.H[0].x, st.H[1].x) + 1500], lit = (x, y) => { for (const P of st.H) if (Math.abs(P.x - x) < 700) return true; return false; };
    for (const k in c.links) { const L = c.links[k]; if (!L.on) { const b = L.btn, P = st.H[b.who]; if (!L.to[0].soft && P.x > b.x + 330 && P.on && P.m === 'run') { L.on = true; L.t = -0.25; b.st = 1; b.t = 0; b.late = true; Sfx.play('alButton'); FX.word('Missed it!', b.x, b.y - 70, '#fbecc8', 24); } continue; } const was = L.t; L.t += dt; if (was < 0.3 && L.t >= 0.3) for (const t of L.to) { t.open = true; t.ot = 0; this.opened(st, t); } }
    for (const s of c.S) { if (s.x1 < V[0] || s.x0 > V[1]) continue; this.seg(st, s, dt); }
    for (const t of c.T) {
      if (t.x < V[0] || t.x > V[1]) continue; t.t += dt; if (t.open) t.ot = (t.ot || 0) + dt; if (t.st && t.kind !== 'bot') continue; const k = t.kind;
      if (k === 'gate') t.up = t.open ? Math.min(130, (t.up || 0) + 330 * dt) : 0;
      else if (k === 'press') this.pressing(st, t, dt, lit(t.x)); else if (k === 'bot') this.bot(st, t, dt); else if (k === 'drums') this.rolling(st, t, dt);
      else if (k === 'steam') { const u = (t0 / t.T + t.ph) % 1, on = u > 0.56; if (on && !t.on && lit(t.x)) Sfx.play('alSteam', 0.7); t.on = on; t.u = u; if (on && u > 0.6) for (const P of st.H) if (P.m === 'run' && Math.abs(P.x - t.x) < 21 && P.y > t.y - 104 && P.y < t.y + 20) this.hurt(st, P, 'steam'); }
      else if (k === 'spout') { const u = (t0 / t.T + t.ph) % 1; t.u = u; t.h = u > 0.62 ? Math.sin((u - 0.62) / 0.38 * 3.1416) * 210 : 0; if (t.h > 20 && !t.on) { t.on = true; if (lit(t.x)) Sfx.play('alSpout'); } else if (t.h <= 0) t.on = false; if (t.h > 60) for (const P of st.H) if (P.m === 'run' && Math.abs(P.x - t.x) < 22 && P.y > t.y + 90 - t.h) this.hurt(st, P, 'hot'); }
      else if (k === 'pour') { t.f = t.open ? Math.max(0, (t.f === undefined ? 1 : t.f) - dt * 2.6) : 1; if (t.f > 0.2) for (const P of st.H) if (P.m === 'run' && Math.abs(P.x - t.x) < t.w / 2 + 11 && P.y < t.y + (P.who === t.who ? 130 : 6 /* (the steel ends on the grate: on the line below one jumps freely) */) && P.y > t.y - (P.on === null ? 250 : 130)) { // (nobody jumps through it: who did, couldn't get back to a button of theirs)
          const d = P.x < t.x ? -1 : 1; P.x = t.x + d * (t.w / 2 + 12); if (!this.hurt(st, P, 'hot')) P.u = d * 200; else P.u = d * 260; } }
      else if (k === 'jet') { if (t.open) for (const P of st.H) if (P.who === t.who && P.m === 'run' && !(t.used && t.used[P.who] > t0 - 0.6) && Math.abs(P.x - t.x) < (t.slope ? 60 : t.w / 2 + 4) && P.y > t.y - (t.slope ? 170 : 26) && P.y < t.y + 90) { (t.used = t.used || {})[P.who] = t0; Object.assign(P, { on: null, vy: -t.vy, free: true, low: false, stun: 0, rot: 0.01 }); if (t.slope) { P.fast = true; P.u = Math.max(P.u, 470); } t.kick = 1; Sfx.play('alJet'); this.colour(P, t.id); this.paintSplash(st, t.x, t.y - 10, t.id); rumble(P.who, 0.4, 0.4, 140); } t.kick = Math.max(0, (t.kick || 0) - dt * 1.6); }
      else if (k === 'cog') this.cog(st, t, dt); else if (k === 'arm') this.arm(st, t, dt);
      else if (k === 'tub') { for (const P of st.H) if (P.m === 'run' && (t.who === 2 || t.who === P.who) && Math.abs(P.x - t.x) < 24 && P.y > t.y - 24 && P.y < t.y + 30 && P.inv <= 0) { t.st = 1; t.t = 0; this.stumble(st, P, 'Splat!'); this.paintSplash(st, t.x, t.y - 10, t.id); this.colour(P, t.id); } }
      else if (k === 'fence') { if (t.open) t.up = Math.min(1, (t.up || 0) + dt * 5); for (const P of st.H) if (P.who === t.who && P.m === 'run' && !t.passed && P.x > t.x - 8 && P.x < t.x + 90) { t.passed = true; if (!t.open) { t.st = 1; t.t = 0; P.y = Math.min(P.y, this.segY(P.on || { y: P.y }, P.x)); this.stumble(st, P, 'Crash!'); Sfx.play('alCrash'); this.burst(st, t.x, t.y - 40, 14, 'plank', 1); } else { Sfx.play('alSwish'); FX.word('Thanks!', P.x + 30, P.y - 60, '#cfdaa2', 24); } } }
    }
    this.gears(st, dt); for (const b of st.bits) { b.t += dt; b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; } if (st.bits.length) st.bits = st.bits.filter(b => b.t < b.life); if (st.bits.length > 260) st.bits.splice(0, st.bits.length - 260);
  },
  opened(st, t) { const k = t.kind; if (k === 'gate') Sfx.play('alGate'); else if (k === 'press') { Sfx.play('alHiss'); FX.word('Stopped!', t.x, t.y - 130, '#cfdaa2', 24); } else if (k === 'bridge') Sfx.play('alBridge'); else if (k === 'ingot') { Sfx.play('alSteam', 0.8); for (let i = 0; i < 9; i++) FX.smoke(t.x0 + (t.x1 - t.x0) * (i + 0.5) / 9, t.y - 6 - Math.random() * 14, 1, 'rgba(228,224,214,0.42)', 15); } else if (k === 'pour') Sfx.play('alTip'); else if (k === 'jet') Sfx.play('alJet', 0.6); else if (k === 'cog' || k === 'arm') { t.asleep = false; Sfx.play('alWake'); } else if (k === 'fence') Sfx.play('alGate', 0.6); },
  stumble(st, P, word) { if (P.inv > 0) return; st.n.bump++; P.inv = 0.9; P.stun = 0.4; P.u = 220; FX.word(word, P.x + 20, P.y - 60, '#f4d694', 30); Sfx.play('alSplat'); Cam.kick(6, 4); rumble(P.who, 0.5, 0.5, 160); },
  seg(st, s, dt) {
    const k = s.kind; if (k === 'bridge') { if (s.open && s.off) { s.fl = Math.min(1, (s.fl || 0) + dt * 3.4); if (s.fl >= 1) { s.off = false; Sfx.play('alClang', 0.8); FX.dust(s.x0 + 10, s.y, -1, 5); FX.dust(s.x1 - 10, s.y, 1, 5); Cam.kick(0, 4); } } }
    else if (k === 'ingot') { const on = st.H.some(P => P.on === s); if (s.y0 === undefined) s.y0 = s.y; s.sink = clamp(s.sink + (on ? 30 : -42) * dt, 0, 60); s.dy += ((on ? 5 : 0) - s.dy) * Math.min(1, dt * 10); const y = s.y0 + Math.sin(st.t * 1.7 + s.bob) * 4 + s.dy + s.sink; s.vy = (y - s.y) / dt; s.y = y; s.sunk = s.sink > 52; if (s.open && !s.cool && (s.ot = (s.ot || 0) + dt) > 0.35) s.cool = true; if (s.cool) s.dark = Math.min(1, (s.dark || 0) + dt * 2.4); }
    else if (k === 'crumb') { if (s.sk) { s.sk += dt; if (s.sk > 0.55 && !s.gone) { s.gone = true; this.burst(st, (s.x0 + s.x1) / 2, s.y + 6, 6, 'metal', 0); } if (s.sk > 2.8) { s.sk = 0; s.gone = false; s.back = 0.4; } } if (s.back) s.back = Math.max(0, s.back - dt); }
    else if (k === 'drum') { s.sv += (-s.sq * 420 - s.sv * 11) * dt; s.sq = clamp(s.sq + s.sv * dt, -12, 26); }
    else if (k === 'lift') { const n = s.stn; if (n.st === 2) { if (!s.go) { const P = st.H[s.own]; s.full = P.on === s; if (n.lifts.every(q => q.full)) for (const q of n.lifts) { q.go = true; Sfx.play('alLift'); } } else if (s.u < 1) { s.u = Math.min(1, s.u + dt / 0.75); const u = s.u, e = u * u * (3 - 2 * u); s.y = s.y0 + (s.y1 - s.y0) * e; if (s.u >= 1) { Sfx.play('alClang', 0.6); n.left = true; } } } }
  },
  pressing(st, t, dt, lit) {
    const was = t.gap === undefined ? 118 : t.gap; if (t.open) { t.gap = Math.min(118, was + 240 * dt); t.held = true; return; }
    if (t.fast) { const u = (st.t / t.T + t.ph) % 1; t.gap = u < 0.5 ? 58 - u * 2 * 58 : (u - 0.5) * 116; if (t.gap < 5 && !t.low && lit) { Sfx.play('alThump', 0.35); FX.dust(t.x - t.w / 2, t.y, -1, 2); FX.dust(t.x + t.w / 2, t.y, 1, 2); } t.low = t.gap < 5; t.gap = Math.min(t.gap, 58); return; }
    const u = (st.t / t.T + t.ph) % 1; t.u = u; t.gap = u < 0.6 ? 118 : u < 0.67 ? 118 * (1 - Math.pow((u - 0.6) / 0.07, 2)) : u < 0.8 ? 0 : 118 * (u - 0.8) / 0.2; const slam = was > 4 && t.gap <= 4;
    if (slam && lit) { Sfx.play('alThump'); Cam.kick(0, 4); FX.dust(t.x - t.w / 2, t.y, -1, 5); FX.dust(t.x + t.w / 2, t.y, 1, 5); FX.sparks(t.x - t.w / 2, t.y - 3, 5, '#f3c678'); FX.sparks(t.x + t.w / 2, t.y - 3, 5, '#f3c678'); }
    if (u >= 0.6 && u < 0.7) for (const P of st.H) if (P.m === 'run' && Math.abs(P.x - t.x) < t.w / 2 + 4 && P.y > t.y - 60 && P.y < t.y + 20 && t.gap < 30) { if (this.hurt(st, P, 'flat')) { P.y = t.y; } else if (P.flat <= 0) { const d = P.x < t.x ? -1 : 1; P.x = t.x + d * (t.w / 2 + 12); } }
  },
  bot(st, t, dt) {
    if (t.st) { if (t.st === 1) { t.fx += t.d * 420 * dt; t.vy = (t.vy || -420) + 1200 * dt; t.fy += t.vy * dt; } return; }
    t.px += t.dir * 44 * dt; if (t.px < t.x0 || t.px > t.x1) { t.dir = t.px < t.x0 ? 1 : -1; t.px = clamp(t.px, t.x0, t.x1); } if (t.px < st.fall + 10) { t.st = 1; t.t = 0; t.fx = t.px; t.fy = t.y; t.d = 0; return; }
    for (const P of st.H) if (P.m === 'run' && Math.abs(P.x - t.px) < 24 && P.y > t.y - 46 && P.y < t.y + 12) {
      if (!P.on && P.vy > 40 && P.y < t.y - 12) { t.st = 2; t.t = 0; t.fx = t.px; t.fy = t.y; P.vy = -(P.buf > 0 ? 640 : 470); P.buf = 0; P.free = true; st.n.bot++; Sfx.play('alBoing', 1.3); Sfx.play('alWhee', 0.7); FX.word('Boing!', t.px, t.y - 60, '#f4d694', 28); FX.ring(t.px, t.y - 24, 36, '#f4d694', 4, 0.25); st.c.G.push({ x: t.px, y: t.y - 40, id: 95000 + t.id, vy: -240, vx: 50, g: t.y - 14, born: 1 }); }
      else if (P.low && P.on && Math.abs(P.u) > 150) this.kickBot(st, t, P); else if (P.inv <= 0 && P.wk <= 0) { t.dir = Math.sign(t.px - P.x) || 1; this.hurt(st, P, 'bot'); }
    }
  },
  rolling(st, t, dt) {
    if (t.x0 > st.fall - 200) { t.w = (t.w || 1) - dt; const near = st.H.some(P => P.x > t.x - 720 && P.x < t.x + 40 && Math.abs(P.y - t.y) < 200); if (near && t.w <= 0) { t.w = t.T; st.drums.push({ t0: t, x: t.x, y: t.y, vx: -150, vy: 0, a: 0, st: 0, t: 0 }); Sfx.play('alTin', 0.5); } }
    for (const d of st.drums) if (d.t0 === t) { d.t += dt; d.x += d.vx * dt; d.a += d.vx / 18 * dt; if (d.st || d.x < Math.max(t.x0, st.fall)) { d.vy += 1300 * dt; d.y += d.vy * dt; } else for (const P of st.H) if (P.m === 'run' && Math.abs(P.x - d.x) < 24 && P.y > d.y - 32 && P.y < d.y + 12 && P.inv <= 0) this.hurt(st, P, 'drum'); } st.drums = st.drums.filter(d => d.y < t.y + 700 || d.t0 !== t);
  },
  cog(st, t, dt) {
    t.sp = (t.sp || 0) + ((t.asleep ? 0 : 1) - (t.sp || 0)) * Math.min(1, dt * 2); t.a += t.dir * 0.72 * t.sp * dt;
    t.pads.forEach((s, i) => { const a = t.a + i / t.n * 6.2832, x = t.x + Math.cos(a) * t.r, y = t.y + Math.sin(a) * t.r, dx = x - (s.x0 + s.x1) / 2; s.vy = (y - s.y) / dt; s.x0 = x - s.w / 2; s.x1 = x + s.w / 2; s.y = y; for (const P of st.H) if (P.on === s) P.x += dx; });
  },
  // a big arm: takes whoever touches its hand and throws them over
  arm(st, a, dt) {
    if (a.gx === undefined) { a.gx = a.x0; a.gy = a.y0; } const w = a.x1 - a.x0, at = u => { const e = u * u * (3 - 2 * u), an = Math.PI * (1 - e); return [(a.x0 + a.x1) / 2 + Math.cos(an) * w / 2, a.y0 + (a.y1 - a.y0) * e - Math.sin(an) * w * 0.42]; };
    if (a.held) a.u = Math.min(1, a.u + dt / 0.85); else if (a.u > 0) a.u = Math.max(0, a.u - dt / 1.1); [a.gx, a.gy] = at(a.u);
    if (!a.held && !a.asleep && a.u < 0.06) for (const P of st.H) if (P.m === 'run' && P.who === a.who && Math.hypot(P.x - a.gx, P.y - 14 - a.gy) < 44) { a.held = P; a.u = 0; Object.assign(P, { m: 'arm', t: 0, arm: a, on: null, low: false, rot: 0 }); Sfx.play('alGrab'); rumble(P.who, 0.3, 0.3, 120); break; } if (a.held && a.held.m !== 'arm') a.held = null;
  },
  gears(st, dt) {
    for (const g of st.c.G) { if (g.got) continue; if (g.born) { g.age = (g.age || 0) + dt; if (g.vy !== 0 || g.y < g.g) { g.vy += 900 * dt; g.x += (g.vx || 0) * dt; g.y += g.vy * dt; if (g.y > g.g && g.vy > 0) { g.y = g.g; g.vy = g.vy > 90 ? -g.vy * 0.4 : 0; g.vx *= 0.5; if (!g.vy) g.vx = 0; } } if (g.age < 0.25) continue; }
      for (const P of st.H) if (P.m !== 'crane' && Math.abs(P.x - g.x) < 30 && Math.abs(P.y - 14 - g.y) < 32) { g.got = st.t; g.who = P.who; st.n.gear++; Sfx.play('coin'); FX.glint(g.x, g.y, '#fbe6b0'); break; } }
  },
  burst(st, x, y, n, look, dir) { for (let i = 0; i < n; i++) st.bits.push({ x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 50, vx: dir * 180 + (Math.random() - 0.5) * 420, vy: -160 - Math.random() * 340, a: Math.random() * 6, w: (Math.random() - 0.5) * 16, t: 0, life: 1 + Math.random() * 0.7, s: 0.6 + Math.random() * 0.8, look, k: i }); },
  get COLS() { return P27.ENAMEL; },
  drop(st, x, y, seed) { st.bits.push({ x, y, vx: -60 - Math.random() * 160, vy: -90 - Math.random() * 190, a: 0, w: 0, t: 0, life: 0.6, s: 0.4 + Math.random() * 0.6, look: 'paint', k: Math.floor(seed / 420) }); },
  paintSplash(st, x, y, k) { for (let i = 0; i < 16; i++) st.bits.push({ x, y, vx: (Math.random() - 0.5) * 460, vy: -120 - Math.random() * 420, a: 0, w: 0, t: 0, life: 0.8 + Math.random() * 0.4, s: 0.5 + Math.random(), look: 'paint', k: k + (i % 3 ? 0 : 1) }); Sfx.play('alSplat', 0.7); },
  // spots of paint that stay on a hero
  colour(P, k) { P.paint.push({ x: Math.random() * 14 - 7, y: -6 - Math.random() * 14, r: 2 + Math.random() * 2, k: k % 6 }); if (P.paint.length > 9) P.paint.shift(); },

  /* ---------- the line falls down behind them ---------- */
  front(st, dt) {
    const c = st.c; if (st.scene) return; const X = st.H.map(P => P.m === 'crane' ? P.tx : P.x), hind = Math.min(...X), sl = c.slide; let lim = c.end - 700, want = hind - 290;
    for (const k in c.links) { const L = c.links[k]; if (!L.on) for (const t of L.to) if (!t.soft) lim = Math.min(lim, L.btn.x - 230, (t.x0 !== undefined ? t.x0 : t.x) - 340); /* (whoever waits in front of a shut thing keeps the floor there, however far ahead its button is) */ } for (const s of c.st) if (s.st < 2) lim = Math.min(lim, s.x0 + 30); else if (s.lifts && !s.left) lim = Math.min(lim, s.x1 - 260); if (st.t < 5) lim = -700;
    const slide = hind > sl.x0 + 200 && hind < c.leap.x + 900; if (slide) want = hind - 235; const gap = want - st.fall, v = slide ? clamp(gap * 2.4, 60, 640) : gap > 0 ? clamp(gap * 1.5, 40, 460) : 30; const was = st.fall; if (st.fall < lim) st.fall = Math.min(lim, st.fall + v * dt); st.fv = (st.fall - was) / dt;
    // chunks of the line that go down
    const i0 = Math.floor(was / 60), i1 = Math.floor(st.fall / 60); for (let i = i0; i < i1; i++) st.fell[i] = st.t; if (i1 > i0 && !slide) { for (const s of c.S) if (s.x0 < st.fall && s.x1 > was - 10 && !s.f && !s.off) this.burst(st, st.fall - 20, s.y + 8, 3, 'metal', 0); if (st.fall > hind - 1000 && Math.random() < 0.5) Sfx.play('alCrumble', 0.5); if (st.fall > hind - 420) Cam.kick(0, 2); }
  },

  /* ---------- the robot that gets built ---------- */
  robot(st, dt) {
    const R = st.R, c = st.c, a = st.H[0], b = st.H[1], mx = (a.x + b.x) / 2; R.t = (R.t || 0) + dt; R.fit = Math.max(0, R.fit - dt * 0.6); if (!R.col && R.x > c.slide.x0 - 260) { R.col = true; R.fit = 1; this.paintSplash(st, R.x, R.y - 90, 1); this.paintSplash(st, R.x, R.y - 60, 4); FX.word('Fresh paint!', R.x, R.y - 220, '#f4d694', 34); Sfx.play('alHappy', 3); } if ((R.blink -= dt) < -0.14) R.blink = 1.4 + Math.random() * 2.6; if (st.scene && st.scene.k === 'launch') return;
    const s = c.st.find(q => q.st < 2 || q.lifts && !q.left), sl = c.slide, ri = clamp((R.x + 500) / 60, 0, c.rail.length - 1.01), rk = Math.floor(ri); let x = mx + 150, y = c.rail[rk] + (c.rail[rk + 1] - c.rail[rk]) * (ri - rk) - 8; if (s && x > s.mid - 260) { x = s.mid; y = s.y; } if (R.x > sl.x0 - 100 && R.x < c.leap.x) { x = mx - 40; y = sl.f(R.x) + 30; } else if (R.x >= c.leap.x && R.x < c.leap.x + 740) { const u = clamp((R.x - c.leap.x) / 740, 0, 1); y = c.leap.y + 250 * u - Math.sin(u * 3.14) * 300; }
    const vx = clamp((x - R.x) * 3, -300, 720); R.vx += clamp(vx - R.vx, -1500 * dt, 1500 * dt); if (Math.abs(x - R.x) < 6 && Math.abs(R.vx) < 60) R.vx = (x - R.x) * 4; R.x += R.vx * dt; R.y += (y - R.y) * Math.min(1, dt * (R.x > sl.x0 && R.x < c.leap.x + 740 ? 14 : 5)); R.stn = s && Math.abs(R.x - s.mid) < 30 ? s : null;
    // with legs it runs, and hops where the line has a hole
    if (R.h > 0 || R.hv > 0) { R.h += R.hv * dt; R.hv -= 1300 * dt; if (R.h <= 0) { R.h = R.hv = 0; FX.dust(R.x, R.y, 5); Sfx.play('alThump', 0.3); } } else if (R.parts >= 3 && !R.stn && Math.abs(R.vx) > 60 && !(R.x > sl.x0 - 200 && R.x < c.leap.x + 760) && !this.near(st, R.x + 24, 20).some(q => !q.f && !q.off && !q.gone && R.x + 24 > q.x0 && R.x + 24 < q.x1 && Math.abs(q.y - R.y - 8) < 70)) R.hv = 440;
    const near = Math.abs(a.x - R.x) < Math.abs(b.x - R.x) ? a : b, fx = near.x - R.x, fy = near.y - 20 - (R.y - 90); const l = Math.hypot(fx, fy) || 1; R.look[0] += (fx / l - R.look[0]) * Math.min(1, dt * 5); R.look[1] += (fy / l - R.look[1]) * Math.min(1, dt * 5); R.mood = R.fit > 0 ? 'happy' : a.m === 'crane' || b.m === 'crane' ? 'shock' : st.fall > Math.min(a.x, b.x) - 330 && !R.stn ? 'worry' : R.parts > 0 ? 'glad' : 'worry';
  },

  /* ---------- what happens ---------- */
  story(st, dt) {
    const c = st.c, [a, b] = st.H, hind = Math.min(a.x, b.x), lead = Math.max(a.x, b.x), once = (k, f) => { if (!st.told[k]) { st.told[k] = 1; f(); } }; if (st.scene) return;
    let h = 0; c.halls.forEach((q, i) => { if (hind > q.x + 40 || lead > q.x + 420) h = i; }); if (h > st.part && (h === 0 || h !== 4 || hind > c.halls[4].x)) { st.part = h; HUD.chapter(c.halls[h].title, c.halls[h].sub); Sfx.play('alHorn', 0.6); }
    st.alarm = st.t > 2.2 ? 1 : 0; if (st.t > 2.2) once('alarm', () => { Sfx.play('alAlarm'); Cam.kick(6, 6); });
    for (const s of c.st) {
      if (Math.abs(s.mid - lead) > 1400) continue; s.t += s.st ? dt : 0; for (const q of s.bolts) q.hit = Math.max(0, q.hit - dt * 4); s.near = s.near || lead > s.x0 + 40;
      if (s.st === 0 && s.bolts.every(q => q.n >= q.need)) { s.st = 1; s.t = 0; Sfx.play('alCrank'); }
      if (s.st === 1) { const at = k => s.t >= k && s.t - dt < k; if (at(0.5)) { st.R.parts++; st.R.fit = 1; Sfx.play('alBigClang'); Cam.kick(0, 14); hitStop(0.06); FX.ring(s.mid, s.y - 90, 130, '#f4d694', 7, 0.4); FX.sparks(s.mid - 60, s.y - 90, 18, '#f3c678'); FX.sparks(s.mid + 60, s.y - 90, 18, '#f3c678'); FX.word({ body: 'A body!', arms: 'Arms!', legs: 'Legs!', rocket: 'Rocket on!' }[s.part], s.mid, s.y - 250, '#f4d694', 44); rumble(0, 0.6, 0.6, 220); rumble(1, 0.6, 0.6, 220); } if (at(0.9)) Sfx.play('alHappy', st.R.parts); if (at(1.15)) { s.st = 2; if (s.lifts) { Sfx.play('alGate'); s.gate.open = true; s.gate.ot = 0; } } }
      if (s.st === 2 && s.part === 'rocket') this.board(st, s);
    }
    // the paint shop tips over once both are on the last floor of it
    if (!st.tip && hind > c.tip.x - 250) { st.tip = st.t; Sfx.play('alCreak'); Cam.kick(10, 6); FX.word('It tips over!', hind + 160, c.tip.y - 130, '#fbecc8', 40); } for (const P of st.H) if (P.leap && P.on) { P.leap = false; P.fast = false; Sfx.play('alThump', 0.7); Cam.kick(0, 8); FX.dust(P.x - 14, P.y, -1, 6); FX.dust(P.x + 14, P.y, 1, 6); }
  },
  palm(s, k) { return { x: s.mid + (k ? 108 : -108), y: s.y - 16 }; },
  board(st, s) { let n = 0; for (const P of st.H) { const q = this.palm(s, P.who); if (P.m === 'run' && Math.abs(P.x - q.x) < 34 && P.y > s.y - 60) { P.m = 'palm'; P.t = 0; P.on = null; P.low = false; P.rot = 0; P.vx = P.u = 0; Sfx.play('alGrab'); FX.word('All aboard!', q.x, q.y - 60, '#f4d694', 26); } if (P.m === 'palm') { P.x += (q.x - P.x) * 0.15; P.y += (q.y - P.y) * 0.15; n++; } } if (n === 2 && !st.scene) { st.scene = { k: 'launch', t: 0, s, y: 0, h: 0, vy: 0, x0: s.mid }; Sfx.play('alCountdown'); } },
  show(st, dt) {
    const q = st.scene, s = q.s, R = st.R, was = q.t; q.t += dt; const at = k => was < k && q.t >= k, t = q.t; if (at(0.05)) Sfx.play('alIgnite'); if (t > 0.9) { q.vy = Math.min(1150, q.vy + (t < 2.4 ? 620 : 300) * dt); if (t > 4.6) q.vy = Math.max(60, q.vy - 1500 * dt); q.h += q.vy * dt; q.y = Math.min(q.h, 1650); } if (t < 2.4) Cam.shake ? fxShake && Cam.kick((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3) : 0; if (at(0.9)) { Sfx.play('alBoom'); Cam.punch(0.04); rumble(0, 0.8, 0.8, 500); rumble(1, 0.8, 0.8, 500); }
    if (!q.roof && q.y > 560) { q.roof = q.t; Sfx.play('alCrash'); Sfx.play('alBoom', 0.7); hitStop(0.05); Cam.kick(0, -16); this.burst(st, s.mid, s.y - 700, 34, 'roof', 0); FX.word('Free!', s.mid, s.y - 830, '#f4d694', 60); st.slow = 0.5; }
    R.m = 'fly'; R.x = q.x0 + Math.sin(Math.max(0, t - 2.6) * 1.3) * 60; R.y = s.y - q.y; R.vx = 0; R.rot = Math.sin(Math.max(0, t - 2.6) * 1.3 + 1.2) * 0.1 * clamp(t - 2.6, 0, 1); R.look[0] *= 0.95; R.look[1] = -0.6; R.mood = 'happy';
    for (const P of st.H) { const k = P.who ? 1 : -1, up = clamp((t - 0.2) / 0.7, 0, 1); P.m = 'palm'; P.x = R.x + k * (108 + up * 8); P.y = R.y - 16 - up * 96; P.face = -k; P.rot = 0; } if (t > 3 && Math.random() < dt * 26) confetti(R.x - 400 + Math.random() * 800, R.y - 420); if (at(3.2) || at(4.6)) Sfx.play('alCheer'); if (t > 6.4 && !st.done) { st.done = true; G.level.goal = { x: R.x, y: R.y - 120 }; levelClear(); }
  },

  /* ---------- the camera ---------- */
  look(st, dt) {
    const c = st.c, [a, b] = st.H, N = x => { const i = clamp((x + 500) / 60, 0, c.N.length - 1.001), k = Math.floor(i), u = i - k; return [c.N[k][1] + (c.N[k + 1][1] - c.N[k][1]) * u, c.N[k][2] + (c.N[k + 1][2] - c.N[k][2]) * u]; }; let x0, y0, w, h; const X = st.H.map(P => P.m === 'crane' ? P.tx : P.x), lo = Math.min(...X), hi = Math.max(...X), sl = c.slide;
    if (st.scene) { const q = st.scene, R = st.R, z = clamp((q.t - 0.3) / 2, 0, 1); h = 470 + z * 170 + clamp((q.t - 2.6) / 2, 0, 1) * 120; w = h * W / H; x0 = R.x - w / 2; y0 = R.y - h * (0.62 + z * 0.02); st.box = { x: x0, y: y0, w, h }; Cam.shot = Object.assign({ t: 1 }, st.box); return; }
    const stn = c.st.find(s => s.st < 2 && lo > s.x0 - 60 && hi < s.x1 + 10), sliding = lo > sl.x0 - 60 && lo < c.leap.x + 700;
    if (stn) { w = 860; h = w * H / W; x0 = stn.mid - w / 2; y0 = stn.y - h + 78; } else {
      const ahead = sliding ? 450 : 400, back = sliding ? 245 : 250; x0 = lo - back; let x1 = hi + ahead; w = Math.max(sliding ? 900 : 830, x1 - x0); if (w > 1500) { w = 1500; x0 = (lo + hi) / 2 + 60 - w / 2; } h = w * H / W; const m = (lo + hi) / 2, n0 = N(m), n1 = N(m + 130), top = Math.min(n0[0], n1[0]), bot = Math.max(n0[1], n1[1]); let y = (top + bot) / 2 - 24;
      if (sliding) y = (sl.f(clamp(m + 90, sl.x0, sl.x1)) + (a.y + b.y) / 2) / 2 - 10 - (m > sl.fork && m < sl.join ? 40 : 0); if (a.leap || b.leap) { y = (a.y + b.y) / 2 + 40; } y0 = y - h / 2; const ya = Math.min(a.y, b.y) - 90, yb = Math.max(a.y, b.y) + 60; if (a.m !== 'crane' && b.m !== 'crane') { if (ya < y0) y0 = ya; if (yb > y0 + h) y0 = yb - h; } }
    const q = st.box; if (!q || G.introT > 0 && st.t === 0) st.box = { x: x0, y: y0, w, h }; else { const k = 1 - Math.exp(-dt * (sliding ? 5 : 3.6)), kz = 1 - Math.exp(-dt * 2.2); const cx0 = q.x + q.w / 2, cy0 = q.y + q.h / 2; const nw = q.w + (w - q.w) * kz, nh = nw * H / W, cx = cx0 + (x0 + w / 2 - cx0) * k + (sliding ? Math.min(a.vx, b.vx) * dt * 0.62 : 0), cy = cy0 + (y0 + h / 2 - cy0) * k; st.box = { x: cx - nw / 2, y: cy - nh / 2, w: nw, h: nh }; }
    Cam.shot = Object.assign({ t: 1 }, st.box);
  },

  /* ---------- the halls: each has its own backdrop and light, side by side with a wall between them ---------- */
  LIGHT: {
    press: { day: 0.98, dayCol: '#fff6e4', rays: 0.14, sun: [700, 60], sunCol: '#ffe6b4', haze: 0.03, hazeCol: '#d0bc92', bloom: 0.12, shadowTint: '#28243a', lightTint: '#fff6de', vignette: 0.22, deep: 0.24, soft: 0.36, shadow: 0.34, rim: 0.6 },
    foundry: { day: 0.8, dayCol: '#f4ddc8', rays: 0, sun: [480, 560], sunCol: '#f0a060', haze: 0.04, hazeCol: '#8a4a34', bloom: 0.18, shadowTint: '#1c1424', lightTint: '#ffe8c8', vignette: 0.32, deep: 0.28, soft: 0.4, shadow: 0.34, rim: 0.8 },
    clock: { day: 1, dayCol: '#fffaf0', rays: 0.16, sun: [520, 120], sunCol: '#fbecc8', haze: 0.02, hazeCol: '#d8cfa4', bloom: 0.12, shadowTint: '#28303a', lightTint: '#fff8e2', vignette: 0.2, deep: 0.22, soft: 0.36, shadow: 0.36, rim: 0.6 },
    paint: { day: 1.02, dayCol: '#ffffff', rays: 0.05, sun: [480, 40], sunCol: '#fff8e4', haze: 0, hazeCol: '#ece8da', bloom: 0.08, shadowTint: '#34384a', lightTint: '#fffaf0', vignette: 0.16, deep: 0.2, soft: 0.34, shadow: 0.36, rim: 0.4 },
    slide: { day: 1, dayCol: '#fbfff8', rays: 0.18, sun: [560, -30], sunCol: '#fff4d2', haze: 0.02, hazeCol: '#b8c8b4', bloom: 0.12, shadowTint: '#20303c', lightTint: '#fffaea', vignette: 0.22, deep: 0.22, soft: 0.4, shadow: 0.32, rim: 0.6 },
    last: { day: 0.94, dayCol: '#ffeedd', rays: 0.18, sun: [640, 384], sunCol: '#ffd298', haze: 0.03, hazeCol: '#e09a6c', bloom: 0.16, shadowTint: '#2a2038', lightTint: '#ffeccc', vignette: 0.28, deep: 0.24, soft: 0.4, shadow: 0.36, rim: 0.9 },
    high: { day: 1, dayCol: '#fff6ea', rays: 0.14, sun: [480, 440], sunCol: '#ffe0a8', haze: 0, hazeCol: '#e0a884', bloom: 0.14, shadowTint: '#2c2e4c', lightTint: '#fff4da', vignette: 0.24, deep: 0.2, soft: 0.4, shadow: 0.3, rim: 0.6 },
  },
  // where one hall ends and the next begins
  rooms(c) {
    if (c.rooms) return c.rooms; const e = k => c.st[k].x1 + 190; const cut = [-1e5, e(0), e(1), e(2), c.slide.x0 + 260, c.leap.x + 330, 1e6], n = [['w27press', 'press'], ['w27foundry', 'foundry'], ['w27clock', 'clock'], ['w27paint', 'paint'], ['w27falls', 'slide'], ['w27dock', 'last']];
    return (c.rooms = n.map(([scene, look], i) => ({ scene, look, x0: cut[i], x1: cut[i + 1] })));
  },
  backdrop() {
    const st = G.mst, c = st.c; if (!c) return false; const R = this.rooms(c), V = Cam.view(), mid = V.x + V.w / 2;
    if (st.scene) { const q = st.scene, k = clamp((q.h - 760) / 700, 0, 1); Lumen.look(this.LIGHT[k > 0.5 ? 'high' : 'last']); const keep = Cam.y, z = Cam.z || 1; Cam.y = Cam.mapH() - H / z - clamp(q.h * 0.3 + 40, 0, 400); if (k < 1) Backdrop.draw('w27dock'); if (k > 0) { ctx.save(); ctx.globalAlpha = k; Backdrop.draw('w27high'); ctx.restore(); } Cam.y = keep; return true; }
    const m = R.find(r => mid >= r.x0 && mid < r.x1); Lumen.look(this.LIGHT[m.look]);
    for (const r of R) { if (r.x1 < V.x || r.x0 > V.x + V.w) continue; const a = Math.max(0, Cam.sx(r.x0)), b = Math.min(W, Cam.sx(r.x1)); if (b - a < 1) continue; const cut = b - a < W - 1; const keep = Cam.y, z = Cam.z || 1; Cam.y = Cam.mapH() - H / z - clamp(this.level0(c, r.look, mid) - (V.y + V.h / 2), 0, 260); if (cut) { ctx.save(); ctx.beginPath(); ctx.rect(a, 0, b - a, H); ctx.clip(); } Backdrop.draw(r.scene); if (cut) ctx.restore(); Cam.y = keep; }
    return true;
  },
  // the height each hall's picture was painted for: the middle of its lines
  level0(c, look, x) { return look === 'slide' ? c.slide.f(clamp(x, c.slide.x0, c.slide.x1)) - 10 : look === 'last' ? c.land - 60 : look === 'paint' ? 560 : 656; },
  hallAt(c, x) { for (const r of this.rooms(c)) if (x < r.x1) return r.look; return 'last'; },
  lines(c, x) { const i = clamp((x + 500) / 60, 0, c.N.length - 1.001), k = Math.floor(i); return c.N[Math.round(i)] || c.N[k]; },
  // a kept picture, painted with the pen (js/levels/world27/iron-pen.js); what it depends on belongs in its name
  sp(k, w, h, ox, oy, f, q) { return IRW.sp('al' + k, w, h, ox, oy, f, q || 1.3); },
  PICS: { press: 'press', foundry: 'foundry', clock: 'clock', paint: 'paint', last: 'last', station: 'station' },
  // pictures that show up late: the painters in the background get them as the level begins (js/painters.js)
  pictures() {
    const st = G.mst, c = st.c, t = G.clock, V = { x: -1e6, y: -1e6, w: 2e6, h: 2e6 }, scene = st.scene, seen = {}, first = (k, f) => { if (!seen[k]) { seen[k] = 1; f(); } };
    for (const s of c.st) { this.gantry(st, s, t); this.boltPics(); } this.wallPics(c); for (let k = 0; k < 4; k++) for (const l of Object.keys(this.PICS)) { this.beltPic(l, k); this.beltPic(l, k, true); }
    for (const q of c.T) first(q.kind + (q.look || '') + (q.w || '') + (q.n || '') + (q.fast || '') + (q.kind === 'press' ? this.beam(st, q) : '') + (q.who || 0) + (q.skin || '') + (q.kind === 'bot' ? q.id % 4 : q.kind === 'tub' ? q.id % 6 : q.kind === 'cog' ? q.r : ''), () => { const g = Object.assign({}, q); if (['press', 'gate', 'pour', 'cog', 'arm'].includes(q.kind)) this.itemBack(st, g, t); if (q.kind === 'btn') for (const on of [0, 1]) this.item(st, Object.assign({}, g, { st: on }), t); else this.item(st, g, t); });
    for (const s of c.S) if (s.kind === 'slope') this.chutePics(s); else if (!['belt', 'floor', undefined].includes(s.kind)) first(s.kind + (s.look || '') + (s.x1 - s.x0) + (s.own || '') + (s.kind === 'drum' ? s.id % 6 : ''), () => { if (s.kind === 'ingot') this.ingotPics(s.x1 - s.x0); else this.line(st, Object.assign({}, s), t, V); });
    for (const l of Object.keys(this.PICS)) for (const d of [0, 1]) this.postPics(l, d); for (const k of [0, 1]) this.robotPics(k); this.roofPics(); for (const w of [420, 210, 270, 330]) this.cloudPic(w); for (const l of ['wood', 'plank', 'roof', 'metal']) for (let k = 0; k < 3; k++) this.bitPic(l, k); for (const s of c.signs) this.signPic(s.text, s.w); for (let k = 0; k < 3; k++) this.crustPic(k); this.helperPics(); this.wrench(0); this.icon27(); P27.lively(G.level.def.scenes); for (const k of [0, 1]) this.arrow(0, 0, k, 0); for (const P of Object.values(this.PUFF)) for (let k = 0; k < 4; k++) CQ.puff(k, ...P); st.scene = scene;
  },

  /* ---------- behind the lines ---------- */
  back() {
    const st = G.mst, c = st.c, t = G.clock, V = Cam.view(); if (!c) return; const L = V.x - 60, Rr = V.x + V.w + 60;
    this.pit(st, t, V); this.walls(st, V); if (st.scene && st.scene.y > 900) return;
    for (const s of c.st) if (s.x1 > L && s.x0 < Rr) this.gantry(st, s, t);
    // the cables from a button to what it opens
    for (const k in c.links) { const Q = c.links[k], a = Q.btn, b = Q.to[0]; if (!a || Math.max(a.x, b.x || b.x0) < L - 100 || Math.min(a.x, b.x || b.x0) > Rr + 100 || a.x < st.fall) continue; this.cable(st, Q, a, b, t); }
    for (const q of c.T) if (q.x > L - 260 && q.x < Rr + 260 && (q.x > st.fall - 40 || q.kind === 'cog')) this.itemBack(st, q, t); this.lamps(st, V, t);
  },
  // a cloth-covered cable in the colour of the one who has to press; green once it is live
  cable(st, Q, a, b, t) {
    const bx = b.kind === 'pour' ? b.x + b.w * 0.36 + 74 : b.x !== undefined ? b.x : b.x0 + 8, by = b.kind === 'press' ? b.y - (b.beam ? 134 : 176) : b.kind === 'gate' ? b.y - 140 : b.kind === 'bridge' || b.kind === 'ingot' ? b.y + 18 : b.kind === 'pour' ? b.y - 217 : b.kind === 'arm' ? b.y - 250 : b.kind === 'cog' ? b.y : b.y - 4, ax = a.x, ay = a.y - 8, mx = (ax + bx) / 2, my = Math.max(ay, by) + (Math.abs(by - ay) < 60 ? 46 : -20), at = u => { const v = 1 - u; return [v * v * ax + 2 * v * u * mx + u * u * bx, v * v * ay + 2 * v * u * my + u * u * by]; };
    const on = Q.on, col = on ? '#8fa65a' : P27.own27(a.who), g = Quill.raw(ctx); g.lineCap = 'round'; for (const [w, q, d] of [[6.4, '#241c22'], [3.6, col], [3.6, 'rgba(24,16,22,0.42)', [1.6, 6]], [1, 'rgba(255,246,220,0.42)']]) { g.strokeStyle = q; g.lineWidth = w; if (d) g.setLineDash(d); g.lineCap = d ? 'butt' : 'round'; g.beginPath(); g.moveTo(ax, ay - (w === 1 ? 1 : 0)); g.quadraticCurveTo(mx, my, bx, by - (w === 1 ? 1 : 0)); g.stroke(); if (d) g.setLineDash([]); }
    if (on && Q.t < 0.36) for (let i = 0; i < 5; i++) { const u = clamp(Q.t / 0.3 - i * 0.05, 0, 1), [x, y] = at(u); g.fillStyle = i ? 'rgba(236,240,196,0.6)' : '#fffdf0'; g.beginPath(); g.arc(x, y, 6 - i, 0, 6.3); g.fill(); if (!i) Lumen.lamp(x, y, 90, '#f0f0c8', 0.8); }
  },
  // a lamp under the upper line every now and then, and a red light that turns
  lamps(st, V, t) {
    const c = st.c; for (let k = Math.floor((V.x - 80) / 420); k * 420 < V.x + V.w + 80; k++) { const x = k * 420 + 130, N = this.lines(c, x), look = this.hallAt(c, x); if (x < st.fall + 30 || look === 'slide' || x > c.end - 900 && x < c.end || N[2] - N[1] < 150 || c.st.some(s => x > s.x0 - 40 && x < s.x1 + 200) || !this.near(st, x, 8).some(s => !s.off && !s.gone && s.kind !== 'pad' && Math.abs(s.y - N[1]) < 6 && x > s.x0 + 8 && x < s.x1 - 8)) continue; const y = N[1] + 26, red = k % 2 && st.alarm;
      if (red) { const a = t * 5 + k, b = 0.5 + 0.5 * Math.cos(a); blitSprite(this.sp('beacon', 32, 26, 16, 3, q => P27.beacon(q), 1.6), x, y); Lumen.lamp(x + Math.cos(a) * 26, y + 14, 130, '#e8604a', 0.2 + 0.3 * b); const g = Quill.raw(ctx); g.fillStyle = `rgba(255,226,196,${0.25 + 0.6 * b})`; g.beginPath(); g.arc(x + Math.cos(a) * 4, y + 9, 3, 0, 6.3); g.fill(); }
      else { blitSprite(this.sp('lamp', 60, 34, 30, 4, q => P27.cap27(q), 1.6), x, y); const day = look === 'paint' || look === 'clock'; Lumen.lamp(x, y + 60, 190, '#ffe2b0', day ? 0.24 : 0.6); } }
  },
  WALL: ['#5b6a6e', '#6a4c44', '#5c776a'],
  wallPics(c) { c.st.forEach((s, i) => { if (!s.lifts) return; const t = c.T.find(q => q.kind === 'wall' && Math.abs(q.x0 - (s.x1 + 180)) < 2), up = t.y0 - 16, lo = t.y1 + 52; this.wallPic(i, 'a', 698); this.wallPic(i, 'b', lo - up - 68); this.wallPic(i, 'c', 620); }); this.tornPic(); this.ripPic(); },
  wallPic(i, n, h) { return this.sp('wall' + i + n + h, 60, h + 6, 30, 3, q => P27.wallPiece(q, h, this.WALL[i], n !== 'a', n !== 'c')); },
  // the walls between the halls, with a door for each line
  walls(st, V) {
    const c = st.c; for (const s of c.st) { if (!s.lifts) continue; const x = s.x1 + 190; if (x < V.x - 80 || x > V.x + V.w + 80) continue; const t = c.T.find(q => q.kind === 'wall' && Math.abs(q.x0 - (s.x1 + 180)) < 2), up = t.y0 - 16, lo = t.y1 + 52, i = s.i;
      for (const y of [up, lo]) { ctx.fillStyle = 'rgba(28,20,26,0.55)'; ctx.fillRect(x - 25, y - 64, 50, 74); Lumen.lamp(x, y - 40, 90, '#ffe0b0', 0.5); const up2 = this.doorUp(s); if (up2 < 1) { ctx.save(); ctx.beginPath(); ctx.rect(x - 24, y - 64, 48, 66); ctx.clip(); blitSprite(this.sp('shutter', 40, 146, 20, 4, q => P27.shutter(q, 134)), x, y - 132 - up2 * 66); ctx.restore(); } } blitSprite(this.wallPic(i, 'a', 698), x, up - 760); blitSprite(this.wallPic(i, 'b', lo - up - 68), x, up + 6); blitSprite(this.wallPic(i, 'c', 620), x, lo + 20); }
    const e = c.slide.x0 + 260; if (e > V.x - 200 && e < V.x + V.w + 200) blitSprite(this.tornPic(), e, c.slide.f(e)); const w = c.leap.x + 330, y = c.leap.y; if (w > V.x - 260 && w < V.x + V.w + 260) blitSprite(this.ripPic(), w, y);
  },
  // the edge of the paint shop, torn off where it tipped over: glazed tiles on brick
  tornPic() { return this.sp('torn', 180, 1500, 120, 900, q => { const R = Brush.rng(5), E = [[-110, -900], [20, -900]]; for (let y = -880; y < 600; y += 24) E.push([Math.round(R(-6, 40)), y]); E.push([-110, 600]); const P = IRW.poly(E), I = IRW.poly(E.map(([x, y]) => [x > -100 ? x - 14 - (y * 7 & 7) : x, y])); q.save(); P.on(q); q.clip(); IRW.brick(q, -112, -902, 170, 1504, '#9a6a52', 4, { row: 12 }); q.restore(); q.save(); I.on(q); q.clip(); q.fillStyle = '#b0ac9a'; q.fillRect(-120, -900, 200, 1500); for (let y = -900, r = 0; y < 600; y += 18, r++) for (let x = -120 - (r % 2) * 18; x < 70; x += 36) { q.fillStyle = hexOf(qMix('#e6e1cf', R() < 0.2 ? '#a8a28c' : '#f6f0de', R(0.05, 0.5))); q.fillRect(x + 0.8, y + 0.8, 34.4, 16.4); } q.restore(); Quill.ink(q, I, 1.3, '#4a3a34', { seed: 3 }); Quill.ink(q, P, 2.2, '#33241f', { seed: 4 }); P27.column(q, -104, -900, 600, 28, '#6d7f7a'); }, 1); },
  // the plate wall behind the slide, ripped open where they fly out over the yard
  ripPic() {
    return this.sp('rip', 220, 1700, 130, 900, q => {
      const R = Brush.rng(9), E = [[-104, -900], [10, -900]]; for (let y = -860; y < 800; y += 46) E.push([Math.round(R(4, 26) + (E.length % 2 ? 40 : 0) * R(0.3, 1)), y]); E.push([10, 800], [-104, 800]); const P = IRW.poly(E); q.save(); P.on(q); q.clip(); IRW.plates(q, -106, -900, 200, 1702, '#5b7470', 3, { pw: 96, ph: 90 }); const g = q.createLinearGradient(-104, 0, 60, 0); g.addColorStop(0, 'rgba(24,18,30,0.4)'); g.addColorStop(0.7, 'rgba(24,18,30,0)'); g.addColorStop(1, 'rgba(255,232,196,0.34)'); q.fillStyle = g; q.fillRect(-106, -900, 200, 1702); q.restore(); Quill.ink(q, P, 2.4, '#2a2422', { seed: 4 });
      for (let i = 3; i < E.length - 3; i += 2) { const [x, y] = E[i], [X, Y] = E[i + 1]; if (R() < 0.35) continue; IRW.skin(q, IRW.poly([[x, y], [X, Y], [(x + X) / 2 + R(16, 34), (y + Y) / 2 + R(-14, 22)]]), i % 4 === 1 ? '#7d948c' : '#4c625f', { shade: 0, seed: i }); } P27.column(q, -98, -900, 800, 30, '#3f5e5b');
    }, 1);
  },
  // what is under the lines: rollers with teeth, molten steel, cogs, a sea of paint, fire
  pit(st, t, V) {
    const c = st.c; if (V.x > c.slide.x0 && V.x + V.w < c.leap.x) return;
    for (const r of this.rooms(c)) {
      if (r.x1 < V.x || r.x0 > V.x + V.w || r.look === 'slide') continue; const a = Math.max(V.x, r.x0), b = Math.min(V.x + V.w, r.x1), y = r.look === 'press' ? 872 : r.look === 'last' ? c.land + 110 : this.pool(c, (r.x0 + r.x1) / 2); ctx.save(); if (b - a < V.w - 2) { ctx.beginPath(); ctx.rect(a, V.y - 10, b - a, V.h + 20); ctx.clip(); }
      if (r.look === 'press') { for (let k = Math.floor(a / 104) - 1; k * 104 < b + 80; k++) { ctx.save(); ctx.translate(k * 104, y + (k & 1) * 8); ctx.rotate((k & 1 ? -1 : 1) * t * 1.6 + k); blitSprite(this.sp('mill', 132, 132, 66, 66, q => P27.mill(q)), 0, 0); ctx.restore(); } if (V.y + V.h > y + 20) for (let k = Math.floor(a / 208); k * 208 < b + 10; k++) blitSprite(this.sp('trough', 210, 260, 1, 34, q => { IRW.plates(q, -1, 0, 210, 226, '#4f5f60', 6, { pw: 104, ph: 113 }); IRW.skin(q, IRW.box(-8, -8, 226, 14, 0), '#5d6f70', { vol: 'y', shade: 0 }); for (const x of [0, 104, 208]) { IRW.skin(q, IRW.poly([[x - 16, 0], [x - 9, -30], [x + 9, -30], [x + 16, 0]]), '#5d6f70', { seed: 3 }); } }), k * 208, y + 30); }
      else if (r.look === 'clock') for (let k = Math.floor(a / 210) - 1; k * 210 < b + 160; k++) { const x = k * 210, N = this.lines(c, x), Y = N[2] + 168 + (k & 1) * 18, col = ['#96703a', '#5f7c72', '#ab833e'][((k % 3) + 3) % 3]; blitSprite(this.sp('deeppost', 40, 420, 20, 0, q => P27.column(q, 0, 0, 418, 24, '#4a6a62')), x, Y); ctx.save(); ctx.translate(x, Y); ctx.rotate((k & 1 ? -1 : 1) * t * 0.5 + k * 0.13); blitSprite(this.sp('deepcog' + col, 236, 236, 118, 118, q => P27.cog(q, 114, 15, col, { solid: true, spokes: 6 })), 0, 0); ctx.restore(); }
      else if (r.look === 'last') { for (let k = Math.floor(a / 420); k * 420 < b; k++) blitSprite(this.rubblePic(), k * 420, y); for (let k = Math.floor(a / 190); k * 190 < b + 60; k++) { const x = k * 190 + hash(k, 3) % 90, s = 0.8 + (hash(k, 5) % 60) / 100; this.flame(x, y + 16, s, t + k, k); } }
      else this.sea(st, r.look, a, b, y, V, t); ctx.restore();
    }
  },
  // what came down already: beams, bricks and plates in a heap, 420 px a piece, its ends fit together
  rubblePic() { return this.sp('rubble', 422, 420, 1, 40, q => { q.beginPath(); q.rect(-1, -40, 422, 420); q.save(); q.clip(); q.fillStyle = '#2a2226'; q.fillRect(-1, 30, 422, 400); const R = Brush.rng(8); for (let j = 0; j < 3; j++) for (let i = 0; i < 17; i++) { const x = i * 25 + R(-6, 6), y = 26 + j * 14 + R(-12, 8) - (j ? 0 : 10 * Math.sin(i / 17 * 6.283 * 2)), a = R(-0.7, 0.7), l = R(30, 66), k = R.int(0, 3), col = ['#55474c', '#6d443c', '#4a4448', '#5f5048'][k]; for (const X of [x, x - 420, x + 420]) { if (X < -60 || X > 480) continue; q.save(); q.translate(X, y); q.rotate(a); if (k === 2 && l > 44) IRW.girder(q, -l / 2, 0, l / 2, 0, 13, col, i); else IRW.skin(q, IRW.box(-l / 2, -7, l, 14, 1), IRW.dim(col, j * 0.12), { shade: 0, seed: i }); q.restore(); } } const g = q.createLinearGradient(0, 30, 0, 130); g.addColorStop(0, 'rgba(26,18,24,0)'); g.addColorStop(1, 'rgba(26,18,24,1)'); q.fillStyle = g; q.fillRect(-1, 30, 422, 400); q.restore(); }, 1); },
  flame(x, y, s, t, k = 0) { for (const [dx, w, h, d] of [[-22, 34, 58, 0.7], [21, 32, 66, 2.1], [0, 44, 96, 0]]) IRW.flame(x + dx * s, y, w * s, h * s * (0.92 + 0.08 * Math.sin(t * 5 + d)), t + d, 1, k + d); const g = Quill.raw(ctx); for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4 + k * 0.31) % 1; g.fillStyle = `rgba(248,${200 - u * 90 | 0},110,${1 - u})`; g.beginPath(); g.arc(x + Math.sin(t * 3 + i * 2 + u * 4) * 16 * s, y - 60 * s - u * 90, 2.2 * (1 - u) + 0.6, 0, 6.3); g.fill(); } Lumen.lamp(x, y - 30 * s, 190 * s, '#f0a060', 0.5 + 0.07 * Math.sin(t * 11 + k)); },
  wave(x, t, k = 0) { return Math.sin(x * 0.021 + t * (1 + k * 0.4) + k) * 4 + Math.sin(x * 0.047 - t * 1.6 + k * 2) * 2.4; },
  // a plate of crust that swims on the steel, with the glow in its cracks
  crustPic(k) { return this.sp('crust' + k, 190, 60, 95, 30, q => { const R = Brush.rng(k * 5 + 3), w = [84, 58, 40][k], h = [19, 12, 8][k], E = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, m = R(0.82, 1.08); E.push([Math.cos(a) * w * m, Math.sin(a) * h * m]); } const P = IRW.poly(E); Quill.ink(q, P, 5, 'rgba(250,196,104,0.75)', { wob: 0.4, a: 0, b: 0 }); IRW.skin(q, P, '#6e3a2a', { vol: 0, wear: 0, grime: 0.8, shade: 0.6, seed: k }); const L = []; for (let i = 0; i < 4 - k; i++) { const x = R(-0.6, 0.4) * w; L.push([x, -h * R(0.3, 0.8), x + R(6, 14), R(-3, 3), x + R(-4, 18), h * R(0.3, 0.8)]); } Quill.lines(q, L, 1.8, '#f0a04c', { a: 0.1, b: 0.1 }); }, 1); },
  // molten steel or paint, from a to b
  sea(st, look, a, b, y, V, t) {
    const hot = look === 'foundry', q = Quill.raw(ctx), wave = (x, k) => this.wave(x, t, k), bot = V.y + V.h + 20, g = q.createLinearGradient(0, y - 8, 0, y + 150); for (const [u, k] of hot ? [[0, '#fbe6a8'], [0.1, '#f2b95e'], [0.36, '#d9762f'], [1, '#7a2c1c']] : [[0, '#cf6a5e'], [0.2, '#a83f3a'], [1, '#5f2630']]) g.addColorStop(u, k);
    const body = (dy, k) => { q.beginPath(); q.moveTo(a, bot); for (let x = a; x <= b + 12; x += 12) q.lineTo(x, y + dy + wave(x, k)); q.lineTo(b, bot); q.closePath(); }; q.fillStyle = g; body(0, 0); q.fill();
    if (hot) { for (const [n, dy, v, k] of [[96, 24, 10, 2], [150, 52, 7, 1], [230, 98, 4, 0]]) for (let i = Math.floor((a - t * v) / n) - 1; i * n + t * v < b + 100; i++) { const h = hash(i, 33 + n), x = i * n + t * v + h % (n * 0.4), Y = y + dy + (h >>> 5) % 14 + wave(x, k + 1) * 0.6; blitSprite(this.crustPic(k), x, Y); } for (let k = Math.floor(a / 300); k * 300 < b + 200; k++) Lumen.lamp(k * 300 + 90, y + 6, 300, '#f0a05a', 0.56 + 0.05 * Math.sin(t * 3 + k)); }
    else for (let j = 0; j < 3; j++) { q.fillStyle = [this.COLS[1], this.COLS[2], this.COLS[4]][j]; q.beginPath(); for (let x = a; x <= b + 12; x += 12) q.lineTo(x, y + 24 + j * 30 + wave(x * 1.3, j + 1) * 2); for (let x = b + 12; x >= a - 12; x -= 12) q.lineTo(x, y + 36 + j * 31 + wave(x * 0.9 + 60 * j, j + 2) * 2.2); q.closePath(); q.fill(); q.strokeStyle = 'rgba(40,20,30,0.35)'; q.lineWidth = 1.2; q.stroke(); q.strokeStyle = 'rgba(255,246,222,0.3)'; q.lineWidth = 2; q.beginPath(); for (let x = a; x <= b + 12; x += 12) q.lineTo(x, y + 28 + j * 30 + wave(x * 1.3, j + 1) * 2); q.stroke(); }
    const line = (dy, w, col) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); for (let x = a; x <= b + 12; x += 12) q.lineTo(x, y + dy + wave(x, 0)); q.stroke(); }; line(0.4, hot ? 2.4 : 2.8, hot ? '#8a3a1e' : '#3f1a22'); line(3.2, 2.6, hot ? 'rgba(255,250,214,0.9)' : 'rgba(255,240,222,0.5)');
    for (let k = Math.floor(a / 120); k * 120 < b; k++) { const u = (t * 0.6 + (hash(k, 4) % 100) / 100) % 1, x = k * 120 + hash(k, 6) % 80, r = u < 0.8 ? u * 9 : 7 + (u - 0.8) * 40; q.globalAlpha = u < 0.8 ? 1 : (1 - u) * 5; q.beginPath(); q.arc(x, y + wave(x, 0) + 1, r, Math.PI, 0); q.lineWidth = 1.5; q.strokeStyle = hot ? '#8a3a1e' : '#3f1a22'; if (u < 0.8) { q.fillStyle = hot ? '#f8d88c' : '#d8776a'; q.fill(); } q.stroke(); q.globalAlpha = 1; }
  },

  /* ---------- the lines ---------- */
  beltPic(look, v, floor) { return floor ? this.sp('floor' + look + v, 62, 64, 1, 2, c => P27.floorTile(c, look, v)) : this.sp('belt' + look + v, 62, 32, 1, 3, c => P27.beltTile(c, look, v)); },
  line(st, s, t, V) {
    const k = s.kind, look = s.look, cut = st.fall, q = Quill.raw(ctx); if (k === 'slope') return this.chute(st, s, t, V); if (k === 'ingot') return this.ingotArt(st, s, t); const cx = (s.x0 + s.x1) / 2;
    if (k === 'pad') { if (s.cog.x < cut - 60) return; blitSprite(this.sp('pad', 108, 36, 54, 6, c => P27.pad(c, 92)), cx, s.y); return; }
    if (k === 'crumb') { let y = s.y, r = 0, a = 1; if (s.x1 < cut) { const f = st.t - (st.fell[Math.floor(s.x1 / 60)] || 0); if (f > 1.5) return; y += f * f * 520; r = f * (s.id % 2 ? 1 : -1); } else if (s.gone) { const f = s.sk - 0.55; if (f > 1.4) return; y += f * f * 620; r = f * (s.id % 2 ? 1.2 : -1.2); } else if (s.sk) { y += Math.sin(t * 60) * 1.6; r = Math.sin(t * 47) * 0.02; } else if (s.back) { a = 1 - s.back / 0.4; y -= s.back * 40; } if (s.x1 > cut && !s.gone) this.support(st, cx, s.y, look, V); ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, y); ctx.rotate(r); const w = s.x1 - s.x0; blitSprite(this.sp('crumb' + w + look, w + 10, 28, w / 2 + 5, 5, c => { c.translate(-w / 2, 0); P27.crumb(c, w, look); }), 0, 0); ctx.restore(); return; }
    if (k === 'drum') { if (s.x1 < cut) return; const w = s.x1 - s.x0, i = s.id % 6, u = s.sq, N = this.lines(st.c, cx), up = s.y + 60 < (N[1] + N[2]) / 2 && N[2] - N[1] > 100; if (up) for (const X of [s.x0 + 3, s.x1 - 3]) IRW.links(X, s.y - 420, X, s.y + 8, 0.9); blitSprite(this.sp('drum' + i + w, w + 30, 84, w / 2 + 15, 14, c => P27.paintDrum(c, w, 62, this.COLS[i])), cx, s.y); ctx.save(); ctx.translate(cx, s.y + 2 + u * 0.6); ctx.scale(1, 1 + u * 0.05); blitSprite(this.sp('skin' + i + w, w + 8, 20, w / 2 + 4, 10, c => P27.drumSkin(c, w, this.COLS[i])), 0, 0); ctx.restore(); if (!up) this.support(st, cx, s.y + 44, look, V); return; }
    if (k === 'bridge') { if (s.x0 < cut) return; const w = (s.x1 - s.x0) / 2, u = clamp(s.fl || 0, 0, 1), e = 1 - Math.pow(1 - u, 2), an = (1 - e) * 1.42; for (const d of [1, -1]) { ctx.save(); ctx.translate(d > 0 ? s.x0 : s.x1, s.y); ctx.scale(d, 1); ctx.rotate(an); blitSprite(this.sp('bridge' + w + look, w + 20, 44, 12, 6, c => P27.bridgeHalf(c, w, look)), 0, 0); ctx.restore(); } if (u >= 1) for (const x of [s.x0 + w * 0.5, s.x0 + w * 1.5]) blitSprite(this.sp('tell1s', 10, 10, 5, 5, c => P27.tell27(c, 1, 4), 2), x, s.y + 9); return; }
    if (k === 'lift') {
      const ready = s.stn.st === 2 && !s.go; if (s.stn.x1 < cut - 100) return; const n = 4, y1 = s.y0 + 230, h = (y1 - s.y - 12) / n, bar = this.sp('liftarm', 112, 16, 6, 8, c => P27.liftArm(c)), l = Math.hypot(60, h) / 100; for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const Y = s.y + 12 + i * h; ctx.save(); ctx.translate(cx - d * 30, Y); ctx.rotate(Math.atan2(h, d * 60)); ctx.scale(l, 1); blitSprite(bar, 0, 0); ctx.restore(); } blitSprite(this.sp('lift' + s.own, 100, 34, 50, 6, c => P27.liftDeck(c, 84, P27.own27(s.own))), cx, s.y);
      if (ready) { this.arrow(cx, s.y - 84, s.own, t, s.y1 < s.y0); Lumen.lamp(cx, s.y - 60, 110, s.own ? '#bcd0ea' : '#f4c8a0', 0.45); } return;
    }
    if (k === 'plate') { if (s.x1 < cut) return; const w = s.x1 - s.x0; if (s.hang) { for (const X of [s.x0 + 14, s.x1 - 14]) IRW.links(X, s.y - 360, X, s.y + 2, 0.9); } else this.support(st, cx, s.y - 4, look, V); blitSprite(this.sp('plate' + w + look, w + 10, 30, 5, 4, c => P27.plate(c, w, 20, look)), s.x0, s.y); return; }
    // belts and floors: tiles of 60, the ones behind the front go down
    const a = Math.max(s.x0, V.x - 70), b = Math.min(s.x1, V.x + V.w + 70); if (b <= a) return; const k0 = Math.floor(a / 60), k1 = Math.floor((b - 0.01) / 60), cutT = Math.floor(cut / 60) * 60, tile = (i, X, Y) => blitSprite(this.beltPic(look, ((i % 4) + 4) % 4, k === 'floor'), X, Y);
    for (let i = k0; i <= k1; i++) if ((i + 1) * 60 <= cut && i * 60 >= s.x0 - 1 && (i + 1) * 60 <= s.x1 + 1) { const f = st.t - (st.fell[i] === undefined ? -9 : st.fell[i]); if (f > 1.5) continue; ctx.save(); ctx.translate(i * 60 + 30, s.y + 12 + f * f * 560); ctx.rotate(f * ((hash(i, 2) % 100) / 50 - 1) * 1.6); tile(i, -30, -12); ctx.restore(); }
    const x0 = Math.max(s.x0, cutT), x1 = s.x1; if (x1 <= x0) return; for (let i = Math.floor((Math.max(x0, V.x - 260)) / 240); i * 240 < Math.min(x1, V.x + V.w + 260); i++) { const x = i * 240 + 60; if (x > x0 + 16 && x < x1 - 16) this.support(st, x, s.y, look, V, k === 'floor'); }
    ctx.save(); ctx.beginPath(); ctx.rect(x0, s.y - 8, x1 - x0, 90); ctx.clip(); for (let i = Math.max(k0, Math.floor(x0 / 60)); i <= k1; i++) { const near = i * 60 < cut + 50; tile(i, i * 60, s.y + (near ? Math.sin(t * 50 + i) * 1.4 : 0)); }
    if (s.v) { q.strokeStyle = 'rgba(255,244,214,0.4)'; q.lineWidth = 1.8; q.beginPath(); for (let x = Math.floor(a / 15) * 15 + (t * s.v) % 15; x < b; x += 15) { q.moveTo(x, s.y + 0.2); q.lineTo(x - 2, s.y + 3.6); } q.stroke(); } ctx.restore(); if (k === 'floor') for (const X of [x0, x1]) { q.fillStyle = '#2a2426'; q.fillRect(X - 1, s.y - 1, 2, 62); }
    const end = d => { const X = d > 0 ? s.x1 : s.x0; if (X < cut + 20 || X < V.x - 60 || X > V.x + V.w + 60) return; if (this.joined(st, s, X + d * 6)) return; blitSprite(this.sp('lip' + look + d, 70, 34, 35, 5, c => P27.lip(c, look, d)), X, s.y); }; if (k !== 'floor') { end(1); end(-1); }
  },
  joined(st, s, x) { const K = '_j' + (x > s.x1 ? 1 : 0); if (s[K] === undefined) s[K] = st.c.S.some(q => q !== s && !q.f && q.kind !== 'pad' && q.kind !== 'ingot' && x > q.x0 - 1 && x < q.x1 + 1 && Math.abs(q.y - s.y) < 8); return s[K]; },
  // a post down to the ground for the lower line, a hanger up to the roof for the upper one
  postPics(look, big) { return [this.sp('hang' + look, 44, 500, 22, 472, c => P27.hanger(c, look, 470)), this.sp('leg' + look + big, 80, 360, 40, -14, c => { if (big) { c.translate(0, 34); c.scale(1.5, 1); } P27.leg(c, look, 330); }), this.sp('legs' + look + big, 60, 420, 30, 0, c => P27.column(c, 0, -10, 430, big ? 27 : 18, P27.look27(look).post), 1)]; },
  support(st, x, y, look, V, big) { const N = this.lines(st.c, x), up = y < (N[1] + N[2]) / 2 && N[2] - N[1] > 100, [hang, leg, legs] = this.postPics(look, big ? 1 : 0); if (up) blitSprite(hang, x, y); else { if (y + 320 < V.y + V.h) blitSprite(legs, x, y + 322); blitSprite(leg, x, y); } },
  ingotPics(w) { return [0, 1].map(h => this.sp('ing' + h + w, w + 14, 48, w / 2 + 7, 6, c => P27.ingot(c, w, 38, !!h))); },
  ingotArt(st, s, t) {
    if (s.x1 < st.fall - 20 || s.sink > 58) return; const x = (s.x0 + s.x1) / 2, w = s.x1 - s.x0, hot = s.hot ? 1 - (s.dark || 0) : 0, on = st.H.some(P => P.on === s), y = this.pool(st.c, x), [cold, warm] = this.ingotPics(w), q = Quill.raw(ctx), a = x - w / 2 - 14, b = x + w / 2 + 14, rim = X => y + this.wave(X, t) + 3 * Math.pow(Math.abs(X - x) / (w / 2 + 14), 6);
    ctx.save(); q.beginPath(); q.moveTo(a - 20, y - 160); for (let X = a - 20; X <= b + 20; X += 6) q.lineTo(X, rim(X)); q.lineTo(b + 20, y - 160); q.closePath(); q.clip(); ctx.translate(x, s.y); ctx.rotate(Math.sin(t * 1.3 + s.bob) * 0.02 + (on ? Math.sin(t * 5) * 0.012 : 0)); if (hot < 1) blitSprite(cold, 0, 0); if (hot > 0) { ctx.globalAlpha = hot; blitSprite(warm, 0, 0); ctx.globalAlpha = 1; } ctx.restore(); if (hot > 0.1) Lumen.lamp(x, s.y, 120, '#f4b070', 0.6 * hot);
    // the steel laps at its foot
    if (s.y < y - 6) for (const [d, lw, col] of [[1.4, 5, 'rgba(226,124,50,0.85)'], [0, 2.6, '#fdf0c4']]) { q.strokeStyle = col; q.lineWidth = lw; q.beginPath(); for (let X = a + 6; X <= b - 6; X += 6) q.lineTo(X, rim(X) + d); q.stroke(); }
    if (s.cool && s.dark < 1 && Math.random() < 0.5) FX.smoke(x + (Math.random() - 0.5) * w, s.y, 1, 'rgba(244,238,224,0.7)', 14);
  },
  // a piece of the slide: an enamel chute with paint running down it
  chutePics(s) { for (let i = 0; s.x0 + i * 240 < s.x1; i++) this.chutePic(s, i); this.sp('slidepost', 40, 800, 20, 0, c => P27.column(c, 0, 0, 800, 22, '#4a6e6a'), 1); },
  chutePic(s, i) {
    const CW = 240, X0 = s.x0 + i * CW, X1 = Math.min(s.x1, X0 + CW), w = X1 - X0; if (w < 1) return null; let top = 1e9, bot = -1e9; for (let j = 0; j <= 24; j++) { const v = s.f(X0 + w * j / 24); top = Math.min(top, v); bot = Math.max(bot, v); } const C = this.COLS;
    const pic = this.sp('chute' + s.id + '_' + i, w + 2, bot - top + 86, 1, 34, c => {
      const f = x => s.f(X0 + clamp(x, -2, w + 2)) - top, row = d => { const L = []; for (let x = -2; x <= w + 2; x += 6) L.push(x, f(x) + d); return L; }, path = (d0, d1) => { c.beginPath(); for (let x = -2; x <= w + 2; x += 6) c.lineTo(x, f(x) + (typeof d0 === 'function' ? d0(x) : d0)); for (let x = Math.ceil(w / 6) * 6 + 6; x >= -2; x -= 6) c.lineTo(x, f(x) + (typeof d1 === 'function' ? d1(x) : d1)); c.closePath(); }, k = i + s.id, ink = '#3a3230', o = { a: 0, b: 0, wob: 0 };
      path(0, 33); c.fillStyle = '#d3ccb6'; c.fill(); path(0, 8); c.fillStyle = 'rgba(255,250,232,0.6)'; c.fill(); path(20, 33); c.fillStyle = '#8b9088'; c.fill(); path(20, 23); c.fillStyle = 'rgba(255,246,220,0.45)'; c.fill(); path(28, 33); c.fillStyle = 'rgba(30,22,32,0.42)'; c.fill(); for (let x = 12; x < w; x += 24) IRW.rivet(c, x, f(x) + 26, 1.9, '#a7aba0'); Quill.lines(c, [row(20)], 1.2, ink, o);
      // bands of paint that change their colour on the way down, and what ran over the edge
      const R = Brush.rng(k * 13 + 5), col = q => C[((q % 6) + 6) % 6], low = (X, d, a) => Math.round(d + a * Math.sin((X0 + X) * 0.05 + d) * 1.4); const drip = []; for (let j = 0; j < 8; j++) { const x = R(10, w - 10), l = R(12, 32), q = col((k >> 1) + (j % 3) * 2), P = Quill.path(g => { g.moveTo(x - 4.4, f(x) + 6); g.lineTo(x - 3, f(x) + 8 + l); g.quadraticCurveTo(x, f(x) + 15 + l, x + 3, f(x) + 8 + l); g.lineTo(x + 4.4, f(x) + 6); g.closePath(); }); drip.push([P, q, x, l]); }
      for (const [P, q, x, l] of drip) { Quill.fill(c, P, q); Quill.ink(c, P, 1, IRW.ink(q), {}); c.fillStyle = 'rgba(255,248,226,0.45)'; c.fillRect(x + 0.6, f(x) + 9, 1.3, l - 2); } for (const [d0, d1, q] of [[9, 14, (k >> 1) + 4], [4, 10.4, (k >> 1) + 2], [-3, 5.4, k >> 1]]) { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, col(q)); g.addColorStop(0.55, col(q)); g.addColorStop(1, col(k % 2 ? q + 1 : q)); path(d0, x => low(x, d1, 1)); c.fillStyle = g; c.fill(); }
      const S = []; for (let j = 0; j < 9; j++) { const x = R(0, w - 50), d = R(-1, 11), L = []; for (let q = 0; q <= R(24, 60); q += 6) L.push(x + q, f(x + q) + d); if (L.length > 3) S.push(L); } Quill.lines(c, S, 1.1, 'rgba(255,248,226,0.5)', { a: 0.2, b: 0.2, wob: 0 }); Quill.lines(c, [row(-2)], 1.8, 'rgba(255,250,234,0.75)', o); Quill.lines(c, [row(-3.4), row(33)], 1.7, ink, o);
    }, 1); return { pic, X0, top, w };
  },
  chute(st, s, t, V) {
    const a = Math.max(s.x0, V.x - 30), b = Math.min(s.x1, V.x + V.w + 30); if (b <= a) return; const CW = 240, q = Quill.raw(ctx); for (let i = Math.floor((a - s.x0) / CW); s.x0 + i * CW < b; i++) { const X0 = s.x0 + i * CW, w = Math.min(s.x1, X0 + CW) - X0; if (!s.up && i % 2 === 0 && w > 60) { const X = X0 + Math.min(w - 20, 120); blitSprite(this.sp('slidepost', 40, 800, 20, 0, c => P27.column(c, 0, 0, 800, 22, '#4a6e6a'), 1), X, s.f(X) + 20); } const p = this.chutePic(s, i); if (p) blitSprite(p.pic, p.X0, p.top); }
    // glints running down with you
    q.strokeStyle = 'rgba(255,250,234,0.6)'; q.lineWidth = 2.6; q.lineCap = 'round'; q.beginPath(); for (let x = Math.floor(a / 170) * 170 + (t * 620) % 170; x < b - 40; x += 170) if (x > s.x0) { q.moveTo(x, s.f(x) + 2.4); q.lineTo(x + 34, s.f(x + 34) + 2.4); } q.stroke();
    for (const X of [s.x0, s.x1]) if (X > V.x - 40 && X < V.x + V.w + 40) { ctx.save(); ctx.translate(X, s.f(X)); ctx.rotate(Slope.slope(s.f, X)); blitSprite(this.sp('chutend', 20, 50, 10, 8, c => { IRW.skin(c, IRW.box(-6, -6, 12, 41, 3), IRW.OCHRE, { vol: 'x' }); IRW.stripes(c, -5, -3, 10, 35, 8, { ink: 0 }); }), 0, 0); ctx.restore(); }
  },

  /* ---------- the machines ---------- */
  tell(x, y, k, r = 6) { blitSprite(this.sp('tell' + k + r, r * 2 + 4, r * 2 + 4, r + 2, r + 2, c => P27.tell27(c, k, r), 2), x, y); Lumen.lamp(x, y + 8, 84, ['#f4d090', '#d0dc9c', '#ec8068'][k], k === 2 ? 0.6 : 0.36); },
  itemBack(st, q, t) {
    const k = q.kind, y = q.y; if (k === 'press') {
      const gap = q.gap === undefined ? 118 : q.gap, red = q.fast && !q.open ? 1 : 0, X = q.x + (q.u > 0.5 && q.u < 0.6 ? Math.sin(t * 70) * 1.4 : 0), l = 200 - gap - 40; if (l > 0) { ctx.save(); ctx.beginPath(); ctx.rect(X - 14, y - 162, 28, l - 36); ctx.clip(); blitSprite(this.sp('ram', 28, 260, 14, 0, c => IRW.rod(c, 0, 0, 0, 258, 23, '#b2b5ab')), X, y - 164); ctx.restore(); }
      blitSprite(this.sp('phead' + red + q.w, q.w + 10, 56, q.w / 2 + 5, 50, c => P27.pressHead(c, q.w, red)), X, y - gap); if (this.beam(st, q) !== 1) blitSprite(this.sp('prods' + q.w, q.w + 16, 580, q.w / 2 + 8, 572, c => P27.pressRods(c, q.w, 566)), q.x, y - (q.beam ? 150 : 204)); 
      const warn = q.u > 0.42 && q.u < 0.67 && !q.fast; q.lit = q.open ? 1 : red || warn ? 2 : 0; if (q.beam !== 1) this.pressBody(q, red); if (!q.open) { ctx.fillStyle = 'rgba(28,20,26,0.3)'; ctx.fillRect(q.x - q.w / 2 + 4, y - 0.5, q.w - 8, 3); }
    } else if (k === 'gate') { blitSprite(this.sp('gatef', 70, 170, 35, 160, c => P27.gateFrame(c, 134)), q.x, y); this.tell(q.x, y - 140, q.open ? 1 : 2, 5); }
    else if (k === 'pour') { const L = this.ladleAt(q); IRW.links(L.x, y - 760, L.x, L.y - 108, 1.2); ctx.save(); ctx.translate(L.x, L.y); ctx.rotate(-L.a); blitSprite(this.sp('ladle', 160, 130, 80, 52, c => { c.scale(-1, 1); c.translate(0, -35); P27.ladle(c, 112, '#5d5452', 1, true); }), 0, 0); ctx.restore(); blitSprite(this.sp('ladarm', 40, 144, 20, 126, c => P27.ladleArm(c, 110, '#5d5452')), L.x, L.y); Lumen.lamp(L.x - 30, L.y, 170, '#f4b878', 0.6); }
    else if (k === 'cog') { const col = q.who ? '#6f8a8c' : '#b08440', r = q.r - 8; blitSprite(this.sp('cogpost', 40, 430, 20, 14, c => { P27.column(c, 0, 0, 414, 22, '#4a6a62'); IRW.skin(c, IRW.box(-15, -13, 30, 28, 5), '#5b7a70', {}); }), q.x, q.y + 17.5); ctx.save(); ctx.translate(q.x, q.y + 17.5); ctx.rotate(q.a); blitSprite(this.sp('wheel' + r + col + q.n, r * 2 + 36, r * 2 + 36, r + 18, r + 18, c => P27.padWheel(c, r, q.r, q.n, col)), 0, 0); ctx.restore(); // (each pad hangs on the pin at the end of an arm of its wheel: 17.5 below the pad)
      if (q.asleep) this.zzz(q.x + 14, q.y - 24, t); }
    else if (k === 'arm') this.armArt(st, q, t);
  },
  // a press whose line runs under the other one is built into that one (its rods show only where no belt holds it): 1 in a belt, 2 half beside it, 0 free
  beam(st, q) { if (q.beam === undefined) { const S = st.c.S.filter(s => !s.f && s.kind !== 'pad' && s.kind !== 'lift' && Math.abs(q.y - 160 - s.y) < 8), on = x => S.some(s => s.kind !== 'crumb' && x > s.x0 && x < s.x1); q.beam = !S.some(s => q.x > s.x0 - 30 && q.x < s.x1 + 30) ? 0 : on(q.x - 40) && on(q.x + 40) ? 1 : 2; } return q.beam; },
  pressBody(q, red) { const h = q.beam ? 40 : 46, Y = q.y - (q.beam ? 115 : 160); blitSprite(this.sp('pbody' + red + q.w + h, q.w + 28, h + 12, q.w / 2 + 14, h + 5, c => P27.pressBody(c, q.w, red, h)), q.x, Y); this.tell(q.x, Y - 24, q.lit || 0, 7); },
  // where the ladle over a pour hangs (its pins), how far it is tipped and where its lip is
  ladleAt(q) { const f = q.f === undefined ? 1 : q.f, a = 0.03 + 0.87 * f * f * (3 - 2 * f), x = q.x + q.w * 0.36 + 74, y = q.y - 217, c = Math.cos(a), n = Math.sin(a), at = (X, Y) => [x + X * c + Y * n, y - X * n + Y * c]; return { x, y, a, f, lip: at(-68, -39), mouth: at(-2, -36) }; },
  zzz(x, y, t) { const g = this.sp('z', 24, 24, 12, 12, c => IRW.word(c, 'z', 0, 0, 22, '#f4e6c4', { ink: '#3a2c2c', lw: 3.4 }), 2); for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(u * 3.14); ctx.translate(x + u * 26, y - u * 44); ctx.scale(0.7 + u * 0.5, 0.7 + u * 0.5); blitSprite(g, 0, 0); ctx.restore(); } },
  armArt(st, q, t) {
    const gx = q.gx === undefined ? q.x0 : q.gx, gy = (q.gy === undefined ? q.y0 : q.gy) + (q.asleep ? 26 : Math.sin(t * 2) * 3), bx = (q.x0 + q.x1) / 2, by = Math.min(q.y0, q.y1) + 60 - 330, dx = gx - bx, dy = gy - 26 - by, L = Math.min(Math.hypot(dx, dy), 418), a = 210, b = 210, base = Math.atan2(dy, dx), k = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1)), s = dx < 0 ? 1 : -1, ex = bx + Math.cos(base + k * s) * a, ey = by + Math.sin(base + k * s) * a, hx = gx, hy = gy - 26, w = q.who ? 1 : 0, col = P27.own27(w), link = (x0, y0, x1, y1, n, l, th) => { ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.scale(Math.hypot(x1 - x0, y1 - y0) / l, 1); blitSprite(this.sp('arm' + n + w, l + 20, th + 24, 10, th / 2 + 12, c => P27.armLink(c, l, th, col)), 0, 0); ctx.restore(); }, joint = (x, y, r) => blitSprite(this.sp('joint' + r, r * 2 + 6, r * 2 + 6, r + 3, r + 3, c => P27.joint27(c, r)), x, y);
    blitSprite(this.sp('armpost', 96, 500, 48, 500, c => { P27.column(c, 0, -500, -6, 66, '#4a6a62'); IRW.skin(c, IRW.box(-44, -40, 88, 38, 5), '#5b7a70', { vol: 'y' }); IRW.rivets(c, -34, -30, 34, -30, 6, '#8aa69a', 2.2); }), bx, by - 4); link(bx, by, ex, ey, 'A', 210, 36); link(ex, ey, hx, hy, 'B', 210, 26); joint(bx, by, 30); joint(ex, ey, 22);
    const o = q.held ? 0.18 : q.asleep ? 0.3 : 0.62 + 0.08 * Math.sin(t * 4); for (const d of [-1, 1]) { ctx.save(); ctx.translate(hx, hy + 6); ctx.rotate(-d * o); ctx.scale(d, 1); blitSprite(this.sp('claw', 44, 56, 8, 8, c => P27.claw(c), 1.6), 0, 0); ctx.restore(); } joint(hx, hy, 15); if (q.asleep) this.zzz(hx + 14, hy - 20, t);
    if (!q.asleep && !q.held && q.u < 0.06) { const g = Quill.raw(ctx); g.strokeStyle = w ? 'rgba(176,204,232,0.9)' : 'rgba(246,196,150,0.9)'; g.lineWidth = 3; g.setLineDash([9, 8]); g.lineDashOffset = -t * 30; g.beginPath(); g.arc(gx, gy + 6, 34 + 5 * Math.sin(t * 6), 0, 6.3); g.stroke(); g.setLineDash([]); }
  },
  item(st, q, t) {
    const k = q.kind, y = q.y, who = q.who, g = Quill.raw(ctx); if (q.x < st.fall - 10 && k !== 'arm' && k !== 'cog' && k !== 'bot') return;
    if (k === 'press') { if (q.beam === 1) this.pressBody(q, q.fast && !q.open ? 1 : 0); return; }
    if (k === 'btn') {
      const on = q.st ? 1 : 0, u = Math.min(1, q.t * 5); ctx.save(); ctx.translate(q.x, y + (q.soft ? 2 : 0));
      if (q.skin === 'bell') { blitSprite(this.sp('bellpost' + who, 48, 90, 13, 84, c => { IRW.pipe(c, [[0, 2], [0, -74], [24, -74]], 6, P27.own27(who)); IRW.skin(c, IRW.box(-9, -4, 18, 7, 1), IRW.GUN, {}); }), 0, 0); ctx.translate(22, -72); ctx.rotate(on ? Math.sin(q.t * 26) * 0.7 * Math.exp(-q.t * 2.2) : Math.sin(t * 3 + q.x) * 0.06); blitSprite(this.sp('bell' + who, 40, 44, 20, 5, c => { c.translate(0, 28); P27.bell(c, who); }, 1.8), 0, 0); }
      else { blitSprite(this.sp('post' + who, 40, 34, 20, 28, c => P27.post27(c, who), 1.8), 0, 0); if (q.skin === 'valve') { ctx.translate(0, -34); ctx.rotate(on ? Math.min(q.t, 0.7) * 9 : 0); blitSprite(this.sp('valve' + on, 46, 46, 23, 23, c => P27.wheel(c, on), 1.8), 0, 0); } else if (q.skin === 'lever') { ctx.translate(0, -22); ctx.rotate(-0.7 + (on ? u * 1.4 : 0)); blitSprite(this.sp('lever' + on, 24, 48, 12, 40, c => P27.lever(c, on), 1.8), 0, 0); } else blitSprite(this.sp('mush' + on, 40, 50, 20, 44, c => P27.mushroom(c, on), 1.8), 0, 0); }
      ctx.restore(); if (!on) { Lumen.lamp(q.x, y - 30, 80, who ? '#c4d6ec' : '#f6cca8', 0.4 + 0.18 * Math.sin(t * 5)); const P = st.H[who === 2 ? 0 : who]; if (Math.abs(P.x - q.x) < 420) this.arrow(q.x + (q.skin === 'bell' ? 22 : 0), y - (q.skin === 'bell' ? 92 : 64), who, t); }
    } else if (k === 'gate') { const up = q.up || 0; if (up < 128) { ctx.save(); ctx.beginPath(); ctx.rect(q.x - 20, y - 134, 40, 135); ctx.clip(); blitSprite(this.sp('shutter', 40, 146, 20, 4, c => P27.shutter(c, 134)), q.x, y - 134 - up); ctx.restore(); } }
    else if (k === 'bar') blitSprite(this.sp('bar' + q.w, q.w + 10, 154, 5, 148, c => P27.lowBar(c, q.w)), q.x, y);
    else if (k === 'crates') { if (!q.st) blitSprite(this.sp('crates' + q.n, 100, 140, 50, 134, c => P27.crateStack(c, q.n)), q.x, y); }
    else if (k === 'bot') this.botArt(st, q, t); else if (k === 'steam') { if (q.on) this.steamArt(q.x, y - 16, 96, t, 1); else if (q.u > 0.42) for (let i = 0; i < 3; i++) { const u = (t * 2 + i / 3) % 1; this.puff(q.x + Math.sin(i * 4 + t * 3) * 7, y - 18 - u * 22, 5 + u * 6, 0.7 * (1 - u)); } blitSprite(this.sp('vent', 60, 26, 30, 21, c => P27.vent(c)), q.x, y); }
    else if (k === 'spout') { const h = q.h || 0, Y = y + 26; if (h > 2) { for (const [m, col] of [[1, '#b8481f'], [0.74, '#eb9a44'], [0.4, '#fdf0c2']]) { g.fillStyle = col; g.beginPath(); g.moveTo(q.x - 26 * m, Y + 8); g.quadraticCurveTo(q.x - 10 * m, Y - h * 0.4, q.x - 14 * m + Math.sin(t * 20) * 2, Y - h + 8); g.quadraticCurveTo(q.x, Y - h - 14 * m, q.x + 14 * m + Math.sin(t * 17) * 2, Y - h + 8); g.quadraticCurveTo(q.x + 10 * m, Y - h * 0.4, q.x + 26 * m, Y + 8); g.closePath(); g.fill(); if (m === 1) { g.strokeStyle = '#5a2016'; g.lineWidth = 1.8; g.stroke(); } } for (let i = 0; i < 6; i++) { const u = (t * 1.6 + i / 6) % 1, d = i % 2 ? 1 : -1; g.fillStyle = '#f4b860'; g.beginPath(); g.arc(q.x + d * (10 + u * 34), Y - h - 4 + u * u * 120 - u * 40, 4 * (1 - u) + 1.4, 0, 6.3); g.fill(); } Lumen.lamp(q.x, Y - h * 0.6, 200, '#f4b070', 0.75); } else if (q.u > 0.42) { g.fillStyle = '#fbe0a0'; for (let i = 0; i < 4; i++) { const u = (t * 3 + i / 4) % 1; g.beginPath(); g.arc(q.x + (i - 1.5) * 9, Y - u * 14, 5 * (1 - u) + 1, 0, 6.3); g.fill(); } } }
    else if (k === 'pour') this.pourArt(q, y, t);
    else if (k === 'jet') {
      const col = this.COLS[who ? 2 : 5], h = q.open ? 34 + 8 * Math.sin(t * 9) + 190 * (q.kick || 0) : q.on ? 0 : 5 + 2 * Math.sin(t * 5); if (h > 1) for (const [m, c2] of [[1, col], [0.6, IRW.lit(col, 0.22)], [0.22, IRW.lit(col, 0.6)]]) { const w = q.w * 0.22 * m, X = q.x + (1 - m) * q.w * 0.05; g.fillStyle = c2; g.beginPath(); g.moveTo(X - w, y - 10); g.quadraticCurveTo(X - w * 0.45, y - 10 - h * 0.6, X - w * 0.9 + Math.sin(t * 13) * 2 * m, y - 10 - h * (0.7 + 0.3 * m)); g.quadraticCurveTo(X, y - 20 - h * 1.1 * m, X + w * 0.9 + Math.sin(t * 15) * 2 * m, y - 10 - h * (0.7 + 0.3 * m)); g.quadraticCurveTo(X + w * 0.45, y - 10 - h * 0.6, X + w, y - 10); g.closePath(); g.fill(); if (m === 1) { g.strokeStyle = IRW.ink(col); g.lineWidth = 1.8; g.stroke(); } }
      blitSprite(this.sp('noz' + who + q.w, q.w + 10, 24, q.w / 2 + 5, 17, c => P27.nozzle(c, q.w, who)), q.x, y); if (q.open) { for (let i = 0; i < 5; i++) { const u = (t * 1.4 + i / 5) % 1, d = i % 2 ? 1 : -1; g.fillStyle = col; g.beginPath(); g.arc(q.x + d * (6 + u * 26), y - 12 - h + u * u * 60 - u * 26, 4 * (1 - u) + 1.2, 0, 6.3); g.fill(); } const P = st.H[who]; if (P.x < q.x + 40 && P.x > q.x - 500 && !(q.used && q.used[who])) this.arrow(q.x, y - 104, who, t); }
    }
    else if (k === 'tub') { if (!q.st) { ctx.save(); ctx.translate(q.x, y + 2); ctx.rotate(Slope.slope(st.c.slide.f, q.x)); blitSprite(this.sp('tub' + q.id % 6, 60, 52, 30, 46, c => P27.tub(c, this.COLS[q.id % 6])), 0, 0); ctx.restore(); } }
    else if (k === 'fence') { if (q.st) return; const m = Slope.slope(st.c.slide.f, q.x), u = q.up || 0; ctx.save(); ctx.translate(q.x, y); ctx.rotate(m); blitSprite(this.sp('fpost', 34, 104, 17, 98, c => P27.fencePost(c)), 0, 0); ctx.translate(0, -84); ctx.rotate(-u * 1.7); ctx.translate(0, 84); blitSprite(this.sp('fence' + who, 26, 86, 13, 80, c => P27.fence(c, who)), 0, 0); ctx.restore(); this.tell(q.x - 10, y - 102, q.open ? 1 : 2, 5); }
    else if (k === 'drums') { blitSprite(this.sp('drumbox', 82, 84, 22, 78, c => { IRW.skin(c, IRW.box(0, -74, 50, 76, 4), '#6d5058', { seed: 4, grime: 0.7 }); IRW.studs(c, 0, -74, 50, 76, 5, 16, '#8a6a6c', 1.6); Quill.fill(c, IRW.round(8, -22, 20), IRW.T('#1c161a')); IRW.ring(c, 8, -22, 19, 24, IRW.GUN, { studs: 8 }); IRW.stripes(c, 3, -66, 44, 9, 9); }), q.x + 6, y); for (const d of st.drums) if (d.t0 === q) { ctx.save(); ctx.translate(d.x, d.y - 16); ctx.rotate(d.a); blitSprite(this.sp('oil', 40, 40, 20, 20, c => P27.oilDrum(c, 16.5)), 0, 0); ctx.restore(); } }
  },
  arrow(x, y, who, t, up) { const b = Math.abs(Math.sin(t * 4)) * 9; ctx.save(); ctx.translate(x, y + (up ? b : -b)); if (up) ctx.scale(1, -1); blitSprite(this.sp('arrow' + who, 40, 44, 20, 22, c => { const P = IRW.poly([[0, 15], [15, -1], [6, -1], [6, -16], [-6, -16], [-6, -1], [-15, -1]]); Quill.ink(c, P, 7, '#2a1e22', { a: 0, b: 0, wob: 0 }); Quill.ink(c, P, 3.6, '#fbf0d6', { a: 0, b: 0, wob: 0 }); IRW.skin(c, P, who === 2 ? '#e8c878' : P27.own27(who), { shade: 0, grime: 0, w: 0.8 }); }, 1.8), 0, 0); ctx.restore(); },
  // steam, smoke, dust where the line breaks, and what comes out of the rocket
  PUFF: { steam: ['#fbf4e2', '#e6dccc', '#bdb2ae', '#867a80'], smoke: ['#e8cfb4', '#c49a86', '#8a6a70', '#4a3a42'], dust: ['#d8cbb4', '#b0a190', '#84786e', '#4a4240'], rocket: ['#fbe9cc', '#dcb79e', '#a8848a', '#6a5460'] },
  // a ball of steam or smoke
  puff(x, y, r, a, dark) { if (a <= 0.01 || r < 1) return; const o = ctx.globalAlpha, P = dark ? this.PUFF.smoke : this.PUFF.steam; ctx.globalAlpha = o * Math.min(1, a); ctx.save(); ctx.translate(x, y); ctx.rotate(x * 0.05 + y * 0.02); ctx.scale(r / 34, r / 34); blitSprite(CQ.puff(Math.abs(Math.floor(x * 0.37 + r)) % 4, ...P), 0, 0); ctx.restore(); ctx.globalAlpha = o; },
  steamArt(x, y, h, t, a) { const g = Quill.raw(ctx), q = g.createLinearGradient(0, y, 0, y - h * 0.7); q.addColorStop(0, `rgba(255,250,236,${a * 0.85})`); q.addColorStop(1, 'rgba(255,250,236,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 14, y - h * 0.7); g.lineTo(x + 14, y - h * 0.7); g.lineTo(x + 5, y); g.fill(); for (let i = 0; i < 9; i++) { const u = (t * 1.9 + i / 9) % 1, o = ctx.globalAlpha; ctx.globalAlpha = o * a * 0.9 * (1 - u * u * 0.85); ctx.save(); ctx.translate(x + Math.sin(i * 2.4 + t * 5) * u * 13, y - u * h); ctx.rotate(i + t); ctx.scale(0.18 + u * 0.44, 0.18 + u * 0.44); blitSprite(CQ.puff(i % 4, '#fbf4e2', '#e6dccc', '#bdb2ae', '#867a80'), 0, 0); ctx.restore(); ctx.globalAlpha = o; } },
  // a grate in the belt under a ladle: what is poured runs through it into a trough, and off through the wall
  gratePic(w) { return this.sp('grate' + w, w + 70, 84, w / 2 + 30, 6, c => { IRW.pipe(c, [[0, 40], [0, 58], [w / 2 + 6, 58]], 20, '#5a4640'); IRW.skin(c, IRW.poly([[-w / 2 - 6, 18], [w / 2 + 6, 18], [18, 46], [-18, 46]]), '#4f4648', { vol: 'x', seed: 2 }); IRW.ring(c, w / 2 + 10, 58, 7, 17, IRW.GUN, { studs: 6 }); Quill.fill(c, IRW.round(w / 2 + 10, 58, 9), IRW.T('#5a4640')); IRW.skin(c, IRW.box(-w / 2 - 14, -2, w + 28, 22, 3), '#5b5152', { vol: 'y', seed: 5 }); IRW.rivets(c, -w / 2 - 8, 9, w / 2 + 8, 9, 2, '#8a7c74', 2.4); const n = Math.round(w / 13); for (let i = 0; i < n; i++) { const x = -w / 2 + 6 + i * (w - 12) / (n - 1); Quill.fill(c, IRW.box(x - 3.2, 2, 6.4, 13, 2), '#f0a04c'); Quill.fill(c, IRW.box(x - 3.2, 2, 6.4, 5, 2), '#fbe6a8'); Quill.ink(c, IRW.box(x - 3.2, 2, 6.4, 13, 2), 1.2, '#2a1c1c', {}); } }); },
  // the steel that comes down from the ladle
  pourArt(q, y, t) {
    blitSprite(this.gratePic(q.w), q.x, y); const f = q.f === undefined ? 1 : q.f; if (f < 0.04) return; const g = Quill.raw(ctx), { lip: [lx, ly], mouth: [mx, my] } = this.ladleAt(q), S = (k, v) => Math.sin(t * k + v) * 2.4;
    // it wells up to the lip, bends over it and falls, wider the further down
    for (const [m, col] of [[1, '#a8401c'], [0.86, '#dd7a30'], [0.6, '#f2b45a'], [0.3, '#fdf2cc']]) {
      const w = q.w * f * m, x = q.x + (1 - m) * q.w * 0.06, d = (1 - m) * 9 * f, a = x - w / 2, b = x + w / 2; g.fillStyle = col; g.beginPath(); g.moveTo(mx, my - 4 + d * 0.3); g.bezierCurveTo(lx - 2 - 14 * f * m, ly - 30 * f * m, a + 10 * m + S(6, 2), ly + 4, a + 3 * m + S(7, 1), ly + 74); g.lineTo(a + S(11, 0), y); g.lineTo(b + S(9, 2), y); g.bezierCurveTo(b + S(8, 3), y - 90, Math.min(lx, b) - d * 0.6 + S(7, 4) * 0.4, ly + 60, lx - d, ly + 1 - d * 0.7); g.quadraticCurveTo((lx + mx) / 2 - 2, (ly + my) / 2 + 4 - d * 0.5, mx, my + 6 - d * 0.5); g.fill(); if (m === 1) { g.strokeStyle = '#5a2016'; g.lineWidth = 2; g.stroke(); }
    }
    g.strokeStyle = 'rgba(176,72,30,0.55)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 7; i++) { const u = (t * 1.8 + i * 0.23) % 1, x = q.x + (hash(i, 8) % 100 / 100 - 0.5) * q.w * f * 0.7; g.moveTo(x, ly + 40 + u * 110); g.lineTo(x + 1, ly + 64 + u * 110); } g.stroke(); for (const [r, c2] of [[0.74, '#c9622a'], [0.58, '#f6cd80']]) { g.fillStyle = c2; g.beginPath(); g.ellipse(q.x, y + 0.5, q.w * f * r, 6 * r, 0, 0, 6.3); g.fill(); }
    for (let i = 0; i < 9; i++) { const u = (t * 1.9 + i / 9) % 1, d = i % 2 ? 1 : -1; g.fillStyle = u < 0.5 ? '#fbe0a0' : '#e8953c'; g.beginPath(); g.arc(q.x + d * (q.w * f * 0.4 + u * 40), y - Math.sin(u * 3.14) * 26, 4.4 * (1 - u) + 1, 0, 6.3); g.fill(); } Lumen.lamp(q.x, y - 60, 260, '#f6bc78', 0.85 * f);
  },
  botArt(st, q, t) {
    const k = q.id % 4; let x = q.px, y = q.y, sx = 1, sy = 1, rot = 0; if (q.x1 < st.fall - 60) return; if (q.st === 1) { x = q.fx; y = q.fy; rot = q.t * 11 * (q.d || 0.4); if (q.t > 2) return; } else if (q.st === 2) { const u = q.t; if (u > 0.9) return; sy = u < 0.1 ? 1 - u * 6.5 : 0.35 + Math.min(1, (u - 0.1) * 6) * 0.65; sx = 1.6 - sy * 0.6; if (u > 0.3) { y -= Math.sin((u - 0.3) / 0.6 * 3.14) * 40; ctx.globalAlpha = clamp((0.9 - u) * 5, 0, 1); } }
    ctx.save(); ctx.translate(x, y - (q.st === 1 ? 20 : 0)); ctx.rotate(rot); if (q.st === 1) ctx.translate(0, 20); ctx.scale(sx * (q.dir || -1) * 1.1, sy * 1.1); const w = q.st ? 0 : Math.sin(t * 9 + q.id), foot = this.sp('tinfoot', 16, 12, 8, 8, c => IRW.skin(c, IRW.box(-5.4, -5.6, 11, 6, 2), IRW.GUN, { shade: 0, wear: 0.4 }), 2); for (const d of [-1, 1]) blitSprite(foot, d * 6 + w * d * 2, -Math.max(0, w * d) * 3);
    ctx.save(); ctx.translate(-15, -13); ctx.scale(1, Math.cos(t * 5)); blitSprite(this.sp('tinkey', 20, 26, 14, 13, c => { Quill.lines(c, [[0, 0, 5, 0]], 2.6, IRW.ink(IRW.BRASS), { a: 0, b: 0, wob: 0 }); for (const d of [-1, 1]) IRW.ring(c, -4, d * 5, 1.8, 4.8, IRW.BRASS); }, 2), 0, 0); ctx.restore(); ctx.translate(0, Math.abs(w) * -1.2); blitSprite(this.sp('tin' + k, 40, 56, 20, 49, c => P27.tinBot(c, k), 1.8), 0, 0);
    if (q.st) blitSprite(this.sp('tinx', 24, 14, 12, 7, c => { Quill.fill(c, IRW.box(-9.4, -5, 18.8, 10, 4), '#1f1a1e'); Quill.lines(c, [-4.2, 4.6].flatMap(d => [[d - 2.4, -2.4, d + 2.4, 2.4], [d + 2.4, -2.4, d - 2.4, 2.4]]), 1.7, '#f3c86c', { a: 0, b: 0, wob: 0 }); }, 2), 0, -30); ctx.restore(); ctx.globalAlpha = 1;
  },

  /* ---------- the station: the new part hangs from a crane, a bolt for each of them ---------- */
  gantry(st, s, t) {
    const x = s.mid, y = s.y, roof = s.part === 'rocket'; blitSprite(this.sp('gantry' + s.part, 640, 420, 320, 400, c => {
      if (!roof) { // the back of the bay: matchboard, a drawing of the robot, tools on their nails
        QB.boards(c, -248, -262, 496, 262, '#7b6248', 3, { row: 15, up: true }); const g = c.createLinearGradient(0, -262, 0, 0); g.addColorStop(0, 'rgba(24,18,28,0.5)'); g.addColorStop(0.4, 'rgba(24,18,28,0.16)'); g.addColorStop(1, 'rgba(24,18,28,0.44)'); c.fillStyle = g; c.fillRect(-248, -262, 496, 262); IRW.skin(c, IRW.box(-252, -270, 504, 10, 1), IRW.WOOD, { vol: 'y', shade: 0 }); Quill.lines(c, [[-248, -262, -248, 0], [248, -262, 248, 0]], 2, IRW.ink('#7b6248'), { a: 0, b: 0 });
        c.save(); c.translate(-150, -168); c.rotate(-0.03); IRW.skin(c, IRW.box(-58, -66, 116, 132, 1), '#4b6a80', { wear: 0, grime: 0.2, shade: 0 }); const L = [], o = { a: 0.05, b: 0.05, wob: 0.4 }; for (const [px, py, w, h, on] of [[-14, -50, 28, 24, 1], [-19, -20, 38, 32, s.i > -1], [-34, -18, 10, 30, 1], [24, -18, 10, 30, 1], [-15, 18, 10, 26, 1], [5, 18, 10, 26, 1]]) L.push([px, py, px + w, py, px + w, py + h, px, py + h, px, py]); Quill.lines(c, L, 1.3, '#dfe8e0', o); Quill.lines(c, [[-50, 52, 50, 52], [-50, 48, -50, 56], [50, 48, 50, 56], [44, -52, 44, 44], [-7, -42, -3, -42], [3, -42, 7, -42]], 1, 'rgba(223,232,224,0.75)', o); IRW.word(c, 'No. 27', 0, -58, 12, '#e8eee4'); for (const [X, Y] of [[-52, -60], [52, -60], [-52, 60], [52, 60]]) IRW.rivet(c, X, Y, 2.2, IRW.BRASS); c.restore();
        IRW.skin(c, IRW.box(98, -206, 104, 8, 1), IRW.WOOD, { shade: 0 }); for (let i = 0; i < 4; i++) { const X = 112 + i * 25; Quill.lines(c, [[X, -202, X, -192]], 1.6, '#2a2224', { a: 0, b: 0 }); if (i % 2) { IRW.skin(c, IRW.box(X - 2.6, -192, 5.2, 48, 1), IRW.WOOD, { shade: 0 }); IRW.skin(c, IRW.box(X - 9, -152, 18, 12, 2), IRW.STEEL, {}); } else { c.save(); c.translate(X, -164); c.scale(1.2, 1.2); P27.wrench27(c); c.restore(); } } IRW.gauge(c, 150, -104, 17, -0.6); IRW.pipe(c, [[150, -86], [150, 0]], 7, IRW.COPPER); for (let i = 0; i < 3; i++) IRW.skin(c, IRW.box(-214 + i * 34, -26 - (i % 2) * 4, 32, 26 + (i % 2) * 4, 2), ['#7d5a3c', '#5f6c6a', '#8a6a42'][i], { seed: i });
      }
      for (const d of [-1, 1]) { P27.column(c, d * 262, -330, 0, 30, '#5f6e70'); IRW.skin(c, IRW.box(d * 262 - 28, -14, 56, 15, 2), IRW.GUN, { vol: 'y' }); IRW.stripes(c, d * 262 - 26, -11, 52, 7, 8, { ink: 0 }); c.save(); c.translate(d * 246, -322); c.scale(-d, 1); IRW.skin(c, IRW.poly([[0, 0], [46, 0], [0, 46]]), '#5f6e70', { seed: 3 }); c.restore(); } IRW.girder(c, -302, -345, 302, -345, 36, '#6d7c7e', 5); IRW.skin(c, IRW.box(-308, -372, 616, 10, 1), '#5f6e70', { vol: 'y', shade: 0 }); IRW.stripes(c, -302, -327, 604, 7, 11, { ink: 0 }); IRW.board(c, 0, -346, 128, 28, { body: 'The Body', arms: 'The Arms', legs: 'The Legs', rocket: 'Rocket!' }[s.part], { col: IRW.CREAM, ink: '#4a2a1e', size: 19, seed: s.i + 2 });
    }), x, y);
    const q = Quill.raw(ctx); for (const d of [-1, 1]) { const X = x + d * 190; blitSprite(this.sp('flood', 60, 40, 30, 8, c => P27.flood(c)), X, y - 316); const g = q.createLinearGradient(0, y - 292, 0, y); g.addColorStop(0, 'rgba(252,228,172,0.26)'); g.addColorStop(1, 'rgba(252,228,172,0)'); q.fillStyle = g; q.beginPath(); q.moveTo(X - 16, y - 292); q.lineTo(X + 16, y - 292); q.lineTo(X + 80 - d * 60, y); q.lineTo(X - 80 - d * 60, y); q.closePath(); q.fill(); Lumen.lamp(X - d * 40, y - 170, 230, '#ffe9c0', 0.42); }
    if (s.st >= 1 && s.t >= 0.5) return; // the part on its hook
    const u = s.st ? clamp(s.t / 0.5, 0, 1) : 0, e = u * u, sway = Math.sin(t * 1.6) * 0.05 * (1 - e), top = y - 326; let py = { body: y - 226, arms: y - 226, legs: y - 220, rocket: y - 226 }[s.part], ty = { body: y - 124, arms: y - 100, legs: y - 34, rocket: y - 90 }[s.part]; py += (ty - py) * e; ctx.save(); ctx.translate(x, top); ctx.rotate(sway); ctx.translate(0, py - top); IRW.links(0, top - py, 0, -26, 1);
    blitSprite(this.sp('hook', 30, 40, 15, 28, c => { IRW.skin(c, IRW.box(-8, -27, 16, 12, 2), IRW.OCHRE, {}); const L = Quill.curve([0, -15, 0, -8, 6, -3, 2, 4, -6, 1]); Quill.line(c, L, 6, IRW.ink(IRW.GUN), { a: 0, b: 0.5, wob: 0 }); Quill.line(c, L, 3.6, IRW.T(IRW.STEEL), { a: 0, b: 0.5, wob: 0 }); }, 1.6), 0, 0);
    if (s.part === 'body') blitSprite(this.robotPic('body', 0), 0, 0); else if (s.part === 'rocket') { IRW.links(0, 0, -40, -20, 0.5); IRW.links(0, 0, 40, -20, 0.5); blitSprite(this.robotPic('rocket', 0), 0, 40); } else { blitSprite(this.sp('yoke', 190, 24, 95, 20, c => { IRW.skin(c, IRW.box(-88, -14, 176, 9, 3), '#5f6e70', { vol: 'y' }); for (const d of [-70, 70]) IRW.hex(c, d, -9, 5, IRW.BRASS); }), 0, 0); for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 70, -8); if (s.part === 'arms') { this.tube(0, 0, d * 6, 60, 14, 0); ctx.translate(d * 6, 66); blitSprite(this.robotPic('hand', 0), 0, 0); } else { this.tube(0, 0, 0, 34, 16, 0); ctx.translate(0, 66); ctx.scale(d, 1); blitSprite(this.robotPic('boot', 0), 0, 0); } ctx.restore(); } } ctx.restore();
  },
  boltPics() { return [0, 1].map(w => this.sp('bolt' + w, 56, 74, 28, 22, c => P27.bolt27(c, w), 1.6)); },
  // the two bolts (in front of the robot)
  boltArt(st, s, t) {
    const box = this.sp('console', 74, 42, 37, 38, c => P27.console27(c), 1.6), B = this.boltPics(); for (const b of s.bolts) { const down = b.n / b.need * 26 + b.hit * 2, y = s.y; ctx.save(); ctx.beginPath(); ctx.rect(b.x - 40, y - 120, 80, 89); ctx.clip(); blitSprite(B[b.who], b.x, y - 60 + down); ctx.restore(); blitSprite(box, b.x, y); for (let i = 0; i < b.need; i++) blitSprite(this.sp('count' + (i < b.n ? 1 : 0), 12, 12, 6, 6, c => IRW.lens(c, 0, 0, 4.6, i < b.n ? { on: 1, col: '#8fae5a', rim: IRW.GUN } : { rim: IRW.GUN }), 2), b.x - 16.5 + i * 11, y - 17); if (s.st === 0 && b.n < b.need) { Lumen.lamp(b.x, y - 60, 100, b.who ? '#c4d6ec' : '#f6cca8', 0.55); if (s.near) this.arrow(b.x, y - 104, b.who, t); } }
  },
  // a bendy limb from one point to another: kept pictures of hose, stretched to fit
  tube(x0, y0, x1, y1, w, k) { const p = this.sp('tube' + w + k, 64, w + 4, 2, w / 2 + 2, c => P27.tube27(c, w, P27.R27[k].a), 1.6), l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(l / 60)); ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.scale(l / (n * 60), 1); for (let i = 0; i < n; i++) blitSprite(p, i * 60, 0); ctx.restore(); },

  /* ---------- No. 27 ---------- */
  robotPic(n, k) {
    const [w, h, ox, oy, f] = { head: [140, 110, 70, 100, c => P27.robotHead(c, k)], body: [140, 116, 70, 14, c => P27.robotBody(c, k)], hand: [60, 50, 30, 14, c => P27.robotHand(c, k)], palm: [110, 50, 55, 16, c => P27.robotPalm(c, 92, k)], boot: [70, 46, 30, 38, c => P27.robotBoot(c, k)], shoulder: [30, 30, 15, 15, c => P27.robotShoulder(c, k)], rocket: [190, 160, 95, 72, c => P27.rocket(c)], eye: [30, 30, 15, 15, c => P27.robotEye(c, 0)], wide: [30, 30, 15, 15, c => P27.robotEye(c, 1)], pupil: [16, 16, 8, 8, c => P27.robotPupil(c, 6)], small: [16, 16, 8, 8, c => P27.robotPupil(c, 4)], up: [32, 32, 16, 16, c => P27.robotLid(c, k, 0)], low: [32, 32, 16, 16, c => P27.robotLid(c, k, 1)], cart: [130, 44, 65, 36, c => P27.cart27(c)], wheel: [26, 26, 13, 13, c => IRW.tyre(c, 0, 0, 10.5, IRW.BRASS)] }[n]; return this.sp('r' + n + (['rocket', 'eye', 'wide', 'pupil', 'small', 'cart', 'wheel'].includes(n) ? '' : k), w, h, ox, oy, f, w < 40 ? 2 : 1.6);
  },
  robotPics(k) { for (const n of ['head', 'body', 'hand', 'palm', 'boot', 'shoulder', 'rocket', 'eye', 'wide', 'pupil', 'small', 'up', 'low', 'cart', 'wheel']) this.robotPic(n, k); for (const w of [11, 13, 14, 16, 17]) this.tube(0, 0, 60, 0, w, k); for (const m of ['happy', 'worry', 'shock', 'glad']) this.mouth(m); this.antenna(0); this.antenna(2); },
  robotArt(st, t) {
    const R = st.R, c = st.c, n = R.parts, k = R.col ? 1 : 0, fly = R.m === 'fly', stn = R.stn || fly; R.k = (R.k || 0.74) + ((stn ? 1 : 0.74) - (R.k || 0.74)) * 0.08; const S = R.k, slide = R.x > c.slide.x0 && R.x < c.leap.x, run = n >= 3 && !fly && !R.stn; const bob = Math.sin(t * (run ? 14 : 2.4)) * (run ? 4 : 1.6), hb = n >= 3 ? (slide ? 14 : 56) : 32, by = -(hb + (n ? 86 : 0)) - (n ? 6 : 0) + bob * 0.5, m = slide ? Slope.slope(c.slide.f, R.x) : 0;
    ctx.save(); ctx.translate(R.x, R.y - (R.h || 0)); ctx.rotate((R.rot || 0) + m * 0.8 + (run ? 0.06 : 0)); ctx.scale(S, S);
    if (n < 3) { // the little cart it rides on
      const a = R.x / 14; blitSprite(this.robotPic('cart', 0), 0, 0); for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 36, -7); ctx.rotate(a); blitSprite(this.robotPic('wheel', 0), 0, 0); ctx.restore(); }
    } else { const ph = R.x / 34; for (const d of [-1, 1]) { const s = run && !slide ? Math.sin(ph + (d > 0 ? 3.14 : 0)) : 0, cs = run && !slide ? Math.max(0, Math.cos(ph + (d > 0 ? 3.14 : 0))) : 0, fx = slide ? 46 + d * 8 : d * 24 + s * 34, fy = slide ? -6 : -cs * 24 + (fly ? 8 + Math.sin(t * 3 + d) * 3 : 0); this.tube(d * 24, by + 80, fx - 2, fy - 28, 17, k); ctx.save(); ctx.translate(fx, fy); ctx.rotate(slide ? -0.5 : s * 0.3); blitSprite(this.robotPic('boot', k), 0, 0); ctx.restore(); } }
    if (n >= 4) { if (fly) for (const d of [-1, 1]) this.jetFlame(d * 40, by + 82, st.scene.t, t); blitSprite(this.robotPic('rocket', 0), 0, by + 8); }
    const pop = R.fit > 0.5 ? 1 + Math.sin((1 - R.fit) * 2 * 3.14) * 0.1 : 1; ctx.save(); ctx.translate(0, by); ctx.scale(1 / pop, pop); if (n >= 1) blitSprite(this.robotPic('body', k), 0, 0); this.headArt(st, R, n, k, t); ctx.restore();
    if (n >= 2) this.arms(st, R, by, k, t); ctx.restore(); if (n >= 1) Lumen.lamp(R.x, R.y - 60 * S, 110, '#ffe6b8', 0.3);
  },
  jetFlame(x, y, s, t) { const p = clamp(s / 0.9, 0.1, 1.5) * (s < 0.9 ? 0.5 : 1), g = Quill.raw(ctx); for (const [w, h, col] of [[32, 190, '#a83c1e'], [25, 156, '#dd7a30'], [16, 112, '#f4bf68'], [8, 70, '#fdf4d2']]) { const H1 = h * p * (0.85 + 0.2 * Math.sin(t * 40 + w)); g.fillStyle = col; g.beginPath(); g.moveTo(x - w * 0.5, y); g.quadraticCurveTo(x - w * 0.9, y + H1 * 0.4, x + Math.sin(t * 31 + w) * 3, y + H1); g.quadraticCurveTo(x + w * 0.9, y + H1 * 0.4, x + w * 0.5, y); g.closePath(); g.fill(); } },
  antenna(k) { return this.sp('antenna' + k, 18, 18, 9, 9, c => P27.tell27(c, k, 6), 2); },
  mouth(m) { return this.sp('mouth' + m, 44, 26, 22, 13, c => { const o = { a: 0, b: 0, wob: 0.1 }, L = m === 'happy' ? null : m === 'shock' ? null : m === 'glad' ? Quill.curve([-11, -2, 0, 4, 11, -2]) : [-11, 1, -7, -2, -3.5, 1.6, 0, -2, 3.5, 1.6, 7, -2, 11, 1]; if (L) { Quill.line(c, L, 3.6, '#2a2022', o); return; } const P = m === 'happy' ? Quill.path(g => { g.moveTo(-14, -4); g.quadraticCurveTo(0, 0, 14, -4); g.quadraticCurveTo(10, 9, 0, 9); g.quadraticCurveTo(-10, 9, -14, -4); g.closePath(); }) : IRW.round(0, 0, 6, 7); Quill.fill(c, P, '#2a1c1e'); if (m === 'happy') { c.save(); P.on(c); c.clip(); c.fillStyle = '#efe2c4'; c.fillRect(-14, -5, 28, 5.4); c.restore(); } Quill.ink(c, P, 1.8, '#2a2022', o); }, 2); },
  headArt(st, R, n, k, t) {
    const mood = R.mood, jig = mood === 'worry' ? Math.sin(t * 30) * 0.9 : 0, bad = mood === 'worry' || mood === 'shock', lx = R.look[0] * 5, ly = R.look[1] * 3.4, shut = R.blink < 0, g = Quill.raw(ctx); ctx.save(); ctx.translate(R.look[0] * 3 + jig, 6); ctx.rotate(R.look[0] * 0.05 + (mood === 'happy' ? Math.sin(t * 9) * 0.08 : 0)); blitSprite(this.robotPic('head', k), 0, 0); blitSprite(this.antenna(bad ? 2 : 0), 0, -96); Lumen.lamp(R.x, R.y - 180, 46, bad ? '#ec8068' : '#f4d090', 0.2 + 0.2 * Math.sin(t * (bad ? 14 : 4)));
    // its eyes: two lamps with an iris, and shutters over them
    for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 18, -45); g.beginPath(); g.arc(0, 0, 13, 0, 6.3); g.clip(); blitSprite(this.robotPic(mood === 'shock' ? 'wide' : 'eye', 0), 0, 0); blitSprite(this.robotPic(mood === 'shock' ? 'small' : 'pupil', 0), lx, ly); if (shut) { blitSprite(this.robotPic('up', k), 0, 1); blitSprite(this.robotPic('low', k), 0, 5); } else if (mood === 'happy') blitSprite(this.robotPic('low', k), 0, 2); else if (mood === 'glad') blitSprite(this.robotPic('low', k), 0, 9); else if (mood === 'worry') { ctx.rotate(d * 0.42); blitSprite(this.robotPic('up', k), 0, -6); } ctx.restore(); }
    blitSprite(this.mouth(mood === 'happy' || mood === 'glad' || mood === 'shock' ? mood : 'worry'), lx * 0.4, -17); ctx.restore();
  },
  arms(st, R, by, k, t) {
    const s0 = st.c.st.find(q => q.part === 'rocket'), tray = s0.st === 2 || R.m === 'fly'; for (const d of [-1, 1]) { const sx = d * 60, sy = by + 20; let hx, hy, palm = false; if (tray) { const up = R.m === 'fly' ? clamp((st.scene.t - 0.2) / 0.7, 0, 1) : 0; palm = true; hx = d * (108 + up * 8); hy = R.m === 'fly' ? -16 - up * 96 : -16; if (R.m !== 'fly' && s0.t < 1.6) { const e = clamp((s0.t - 1.15) / 0.45, 0, 1); hy = by + 70 + (-16 - by - 70) * e; hx = d * (80 + 28 * e); } }
      else if (R.fit > 0 || R.h > 6) { hx = d * 92; hy = by - 44 + Math.sin(t * 14 + d) * 8; } else if (R.parts >= 3 && !R.stn) { const s = Math.sin(R.x / 34 + (d > 0 ? 0 : 3.14)); hx = d * 74 + s * 26; hy = by + 66 - Math.abs(s) * 14; if (R.x > st.c.slide.x0 && R.x < st.c.leap.x + 700) { hx = d * 96; hy = by - 30 + Math.sin(t * 8 + d) * 12; } } else { hx = d * 78 + Math.sin(t * 2 + d) * 5; hy = by + 74 + Math.sin(t * 2.4) * 3; }
      const ex = (sx + hx) / 2 + d * (palm ? 34 : 22), ey = (sy + hy) / 2 + 10; this.tube(sx, sy, ex, ey, 13, k); this.tube(ex, ey, hx, hy + (palm ? 14 : 0), 11, k); blitSprite(this.robotPic('shoulder', k), sx, sy); ctx.save(); ctx.translate(ex, ey); ctx.scale(0.62, 0.62); blitSprite(this.robotPic('shoulder', k), 0, 0); ctx.restore();
      ctx.save(); ctx.translate(hx, hy); if (palm) blitSprite(this.robotPic('palm', k), 0, 0); else { ctx.rotate(hy < by ? 3.14 : 0); blitSprite(this.robotPic('hand', k), 0, 0); } ctx.restore(); }
  },

  /* ---------- Pip and Bo ---------- */
  heroArt(st, P, t) {
    const p = G.players[P.who], S = ALINE.S, sl = P.on && P.on.kind === 'slope', o = { x: -11, y: -26, hide: false, vx: P.m === 'run' && P.on ? P.u : 0, vy: P.vy, grounded: !!P.on, face: P.face, rot: 0, noShade: true, tileGround: false }, g = Quill.raw(ctx); let sx = S * (1 + P.squash * 0.5), sy = S * (1 - P.squash * 0.6), rot = 0, dy = 0;
    if (P.inv > 0 && P.stun <= 0 && P.m === 'run' && Math.sin(t * 40) > 0.4) ctx.globalAlpha = 0.55;
    if (P.on && !sl && P.m === 'run' && !P.low) { g.fillStyle = 'rgba(28,18,26,0.32)'; g.beginPath(); g.ellipse(P.x, P.y + 1, 15, 3.4, 0, 0, 6.3); g.fill(); }
    ctx.save(); const pool = this.pool(st.c, P.x); if (pool && P.m === 'run' && P.y > pool) { ctx.beginPath(); ctx.rect(P.x - 90, pool - 400, 180, 404); ctx.clip(); } ctx.translate(P.x, P.y);
    if (P.m === 'crane') { o.pose = 'hang'; o.mood = P.how === 'fall' ? 'dizzy' : 'wow'; o.vx = 0; rot = P.rot; } else if (P.m === 'arm') { o.pose = 'hang'; o.mood = 'joy'; rot = P.rot; } else if (P.m === 'palm') { o.pose = st.scene && st.scene.t > 1 ? (Math.sin(t * 5 + P.who) > 0 ? 'cheer' : null) : null; o.mood = st.scene && st.scene.t < 1.2 ? 'wow' : 'joy'; o.grounded = true; o.vx = 0; }
    else if (P.flat > 0) { const u = P.flat / 0.75; sy *= u > 0.2 ? 0.26 : 0.26 + (0.2 - u) * 4.6; sx *= u > 0.2 ? 1.6 : 1.6 - (0.2 - u) * 3; o.mood = 'dizzy'; }
    else if (sl) { rot = Math.atan(Slope.slope(P.on.f, P.x)) - 0.12; o.pose = 'sit'; o.hands = [[-13, -28 - Math.sin(t * 11) * 3], [13, -28 + Math.sin(t * 11) * 3]]; o.mood = P.stun > 0 ? 'dizzy' : 'joy'; o.vx = 0; dy = 5; }
    else if (P.low && P.on) { rot = 1.28 * P.face; sx *= 0.9; sy *= 0.9; dy = -1; o.mood = 'fierce'; o.pose = 'cheer'; o.vx = 0; } else if (!P.on && P.free && !P.stun && (P.leap || P.vy < -120) && P.rot !== 0) { rot = P.leap ? P.t * 0 + Math.sin(t * 3) * 0.3 : 0; o.mood = 'joy'; if (P.leap) { o.pose = 'cheer'; } }
    else if (P.stun > 0) o.mood = 'dizzy'; else if (st.fall > P.x - 260 && P.on) o.mood = 'scared'; else if (Math.abs(P.u) > 200) o.mood = 'fierce';
    ctx.translate(0, dy); if (rot) { ctx.translate(0, -14 * S); ctx.rotate(rot); ctx.translate(0, 14 * S); } ctx.scale(sx, sy);
    const sw = P.wk > 0 ? 1 - P.wk / 0.24 : -1, f = P.face; if (sw < 0 && P.m === 'run' && !sl && !P.low) { ctx.save(); ctx.translate(-f * 9, -14); ctx.rotate(f * -0.6); this.wrench(0.72); ctx.restore(); }
    let ang = 0; if (sw >= 0) { ang = -2.1 + Math.min(1, sw * 1.9) * 2.9; const hx = f * (9 + Math.max(0, Math.sin(ang + 1.4)) * 5), hy = -14 + Math.sin(ang) * 8; o.hands = f > 0 ? [null, [hx, hy]] : [[hx, hy], null]; o.mood = 'fierce'; }
    drawPlayer(Object.assign({}, p, o)); if (sw >= 0) { const hx = f * (9 + Math.max(0, Math.sin(ang + 1.4)) * 5), hy = -14 + Math.sin(ang) * 8; ctx.save(); ctx.translate(hx, hy); ctx.scale(f, 1); if (sw < 0.7) { g.strokeStyle = 'rgba(255,246,220,0.55)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(-4, 0, 25, Math.max(-2.1, ang - 1.5), ang); g.stroke(); } ctx.rotate(ang + 1.57); this.wrench(1.15); ctx.restore(); }
    // paint and soot that stay on them for a while
    for (const q of P.paint) { g.globalAlpha = 0.92; g.fillStyle = this.COLS[q.k]; g.beginPath(); g.ellipse(q.x, q.y - 4, q.r * 1.1, q.r * 0.9, q.k, 0, 6.3); g.fill(); } g.globalAlpha = 1; if (P.soot > 0) { g.globalAlpha = Math.min(0.6, P.soot * 0.5); g.fillStyle = '#2a2424'; for (const [x, y, r] of [[-5, -22, 3.4], [6, -12, 4], [-3, -9, 2.6], [3, -26, 2.4]]) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); } g.globalAlpha = 1; } ctx.restore(); ctx.globalAlpha = 1;
    if (P.m === 'crane') this.craneArt(P, t); else if (P.soot > 1 && Math.random() < 0.25) FX.smoke(P.x, P.y - 30, 1, 'rgba(70,60,62,0.5)', 7);
  },
  wrench(k) { const p = this.sp('wrench', 26, 46, 13, 37, c => P27.wrench27(c), 2); if (!k) return; ctx.save(); ctx.scale(k, k); blitSprite(p, 0, 0); ctx.restore(); },
  // the little flying crane that brings a hero back
  helperPics() { return [this.sp('drone', 60, 60, 30, 46, c => { P27.helper27(c); IRW.lens(c, 0, -14, 8.6, { on: 1, rim: IRW.GUN }); }, 1.8), this.sp('droneleg', 32, 44, 4, 4, c => P27.helperLeg(c), 1.8)]; },
  craneArt(P, t) { const [body, leg] = this.helperPics(), g = Quill.raw(ctx); ctx.save(); ctx.translate(P.x, P.y - 62 + Math.sin(t * 9) * 2); for (const d of [-1, 1]) { ctx.save(); ctx.scale(d, 1); blitSprite(leg, 0, 0); ctx.restore(); } blitSprite(body, 0, 0); const r = Math.cos(t * 34) * 32; g.fillStyle = 'rgba(232,226,208,0.32)'; g.beginPath(); g.ellipse(0, -37, 32, 4.4, 0, 0, 6.3); g.fill(); g.lineCap = 'round'; for (const [w, k] of [[4, 'rgba(46,40,44,0.8)'], [2, 'rgba(230,224,206,0.95)']]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(-r, -37); g.lineTo(r, -37); g.stroke(); } ctx.restore(); },

  /* ---------- the hooks ---------- */
  draw() {
    const st = G.mst, c = st.c, t = G.clock, V = Cam.view(); if (!c) return; const L = V.x - 60, Rr = V.x + V.w + 60, gone = st.scene && st.scene.y > 1000;
    if (!gone) { this.rail(st, V); if (!st.scene) this.robotArt(st, t); for (const s of c.st) if (s.x1 > L && s.x0 < Rr) this.boltArt(st, s, t); for (const s of c.S) if (s.x1 > L && s.x0 < Rr) this.line(st, s, t, V); for (const q of c.T) if (q.x > L - 200 && q.x < Rr + 200) this.item(st, q, t); for (const s of c.signs) if (s.x > L && s.x < Rr && s.x > st.fall) blitSprite(this.signPic(s.text, s.w), s.x, s.y); if (V.x + V.w > c.slide.x0 && V.x < c.slide.x1) this.jumpSigns(st, V); }
    const gear = this.icon27(); for (const g of c.G) { if (g.got || g.x < L || g.x > Rr || g.x < st.fall - 20) continue; ctx.save(); ctx.translate(g.x, g.y + (g.born ? 0 : Math.sin(t * 3 + g.x * 0.02) * 2.4)); ctx.scale(Math.cos(t * 2.4 + g.x * 0.01) * 0.3 + 0.7, 1); ctx.rotate(t * 1.2 + g.id); blitSprite(gear, 0, 0); ctx.restore(); }
    if (st.scene) this.launchArt(st, t, V); this.bitsArt(st); if (!gone) this.frontArt(st, t, V);
  },
  // a brass gear to collect
  icon27() { return this.sp('gear', 30, 30, 15, 15, q => this.icon(q), 2); },
  icon(q) { IRW.gear(q, 11.4, 8, '#d9a441', { spokes: 4 }); Quill.fill(q, IRW.round(0, 0, 3.4), '#3a2a22'); q.strokeStyle = 'rgba(255,248,222,0.85)'; q.lineWidth = 1.6; q.lineCap = 'round'; q.beginPath(); q.arc(0, 0, 6.6, -1.3, 0.1); q.stroke(); },
  // the rail at the back that No. 27 rolls along, on posts of its own
  rail(st, V) {
    const c = st.c; if (st.R.parts >= 3) return; const g = Quill.raw(ctx), y = x => c.rail[Math.round(clamp((x + 500) / 60, 0, c.rail.length - 1))] - 7, no = x => c.st.some(s => x > s.x0 - 30 && x < s.x1 + 200) || x > c.st[2].x0, x0 = Math.max(Math.ceil(st.fall / 60) * 60, Math.floor(V.x / 60) * 60 - 60), x1 = V.x + V.w + 60; for (let x = Math.ceil(x0 / 240) * 240; x < x1; x += 240) if (!no(x)) blitSprite(this.sp('railpost', 30, 500, 15, 0, q => { IRW.skin(q, IRW.box(-5, 4, 10, 494, 0), '#566466', { vol: 'x', shade: 0 }); IRW.skin(q, IRW.poly([[-13, 1], [13, 1], [6, 14], [-6, 14]]), IRW.GUN, { shade: 0 }); }, 1), x, y(x));
    for (const [dy, w, col] of [[1, 7, '#2a2628'], [0.4, 4, '#8f9a98'], [-0.8, 1.2, '#e6e4d2']]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); let on = false; for (let x = x0; x < x1; x += 60) { if (no(x)) { on = false; continue; } if (!on) g.moveTo(x, y(x) + dy); else g.lineTo(x, y(x) + dy); on = true; } g.stroke(); }
  },
  signPic(text, w) { return this.sp('sign' + text + w, w + 20, 80, w / 2 + 10, 74, c => P27.signBoard(c, w, text), 1.8); },
  // on the slide a board with an arrow before every jump
  jumpSigns(st, V) { const sl = st.c.slide; for (const s of st.c.S) if (s.f && s.x1 < sl.fork && s.x1 - 210 > V.x - 60 && s.x1 - 210 < V.x + V.w + 60) { const x = s.x1 - 210; blitSprite(this.sp('jumpsign', 90, 110, 45, 104, c => { IRW.skin(c, IRW.box(-4, -60, 8, 62, 1), IRW.GUN, { vol: 'x' }); IRW.skin(c, IRW.box(-36, -98, 72, 44, 4), IRW.OCHRE, { seed: 4 }); for (const X of [-31, 31]) for (const Y of [-93, -59]) IRW.rivet(c, X, Y, 1.8, IRW.BRASS); const P = IRW.poly([[-6, -67], [-6, -78], [-14, -78], [0, -93], [14, -78], [6, -78], [6, -67]]); Quill.fill(c, P, '#33241f'); c.fillRect(-26, -65, 14, 4); c.fillRect(12, -65, 14, 4); }), x, sl.f(x) + 4); } },
  bitPic(look, k) { const w = look === 'wood' || look === 'plank'; return this.sp('bit' + (w ? 'w' : look === 'roof' ? 'r' : 'm') + k, 34, 18, 17, 9, c => { if (w) IRW.skin(c, IRW.poly([[-13, -4], [10, -4.6], [13, 0], [11, 4], [-12, 4.4]]), ['#a87a48', '#b88f58', '#8f6640'][k], { ang: 0, shade: 0 }); else if (look !== 'roof' && k === 0) IRW.girder(c, -13, 0, 13, 0, 9, '#6d7a7a', 2); else IRW.skin(c, IRW.poly([[-12, -4], [12, -5], [10, 4], [-11, 4.6]]), (look === 'roof' ? ['#6a5058', '#8a4a40', IRW.OCHRE] : ['#7f8a88', '#5f6c6a', IRW.OCHRE])[k], {}); }, 1.4); },
  bitsArt(st) {
    const g = Quill.raw(ctx); for (const b of st.bits) { const a = clamp((b.life - b.t) * 4, 0, 1); ctx.globalAlpha = a; ctx.save(); ctx.translate(b.x, b.y); if (b.look === 'paint') { const col = this.COLS[((b.k % 6) + 6) % 6], v = Math.hypot(b.vx, b.vy) / 260; ctx.rotate(Math.atan2(b.vy, b.vx)); g.fillStyle = col; g.beginPath(); g.moveTo(5 * b.s, 0); g.quadraticCurveTo(3 * b.s, 4.4 * b.s, -b.s, 4 * b.s); g.quadraticCurveTo(-5 * b.s, 2 * b.s, -(6 + v * 4) * b.s, 0); g.quadraticCurveTo(-5 * b.s, -2 * b.s, -b.s, -4 * b.s); g.quadraticCurveTo(3 * b.s, -4.4 * b.s, 5 * b.s, 0); g.fill(); g.fillStyle = 'rgba(255,248,226,0.5)'; g.beginPath(); g.arc(1.4 * b.s, -1.4 * b.s, 1.1 * b.s, 0, 6.3); g.fill(); } else { ctx.rotate(b.a); ctx.scale(b.s, b.s); blitSprite(this.bitPic(b.look, b.k % 3), 0, 0); } ctx.restore(); } ctx.globalAlpha = 1;
  },
  // where the line breaks: dust and sparks, or on the slide a great wave of paint
  frontArt(st, t, V) {
    const c = st.c, sl = c.slide, x = st.fall; if (x > sl.x0 - 60 && x < c.leap.x + 500) return this.waveArt(st, t, V); if (x < V.x - 60 || x > V.x + V.w || x > c.leap.x - 500 && x < c.leap.x + 760) return; const N = this.lines(c, x), q = Quill.raw(ctx); if (st.fv > 4) for (const y of [N[1], N[2]]) { if (Math.random() < 0.34) FX.smoke(x - 10, y + 10, 1, 'rgba(214,202,184,0.55)', 18); if (Math.random() < 0.16) FX.sparks(x, y + 12, 3, '#f3c678'); } const g = q.createLinearGradient(x - 170, 0, x + 30, 0); g.addColorStop(0, 'rgba(34,24,28,0.5)'); g.addColorStop(1, 'rgba(34,24,28,0)'); q.fillStyle = g; q.fillRect(V.x - 10, V.y - 10, x + 30 - V.x + 10, V.h + 20);
    for (let i = 0; i < 7; i++) { const u = (t * 0.5 + i / 7) % 1, y = N[2] + 70 - (i % 3) * 90, o = ctx.globalAlpha; ctx.globalAlpha = o * 0.62 * Math.sin(u * 3.14); ctx.save(); ctx.translate(x - 30 - (i * 47) % 110 + Math.sin(t + i) * 8, y - u * 70); ctx.rotate(i + t * 0.3); const k = (30 + u * 34) / 34; ctx.scale(k, k); blitSprite(CQ.puff(i % 4, ...this.PUFF.dust), 0, 0); ctx.restore(); ctx.globalAlpha = o; }
  },
  waveArt(st, t, V) {
    const c = st.c, sl = c.slide, f = x => sl.f(clamp(x, sl.x0, sl.x1)), x = Math.min(st.fall + 30, sl.x1 + 30), over = clamp((st.fall + 60 - sl.x1) / 260, 0, 1); if (x < V.x - 260) return; const C = this.COLS, g = Quill.raw(ctx), up = 190 * clamp((x - sl.x0 + 60) / 300, 0.2, 1) * (1 - over * 0.72), L = V.x - 40;
    // at the end of the chute it pours over the edge
    if (over > 0) for (const [j, w, q] of [[0, 74, 0], [1, 50, 2], [2, 26, 4]]) { const X = sl.x1 - 8, y = f(X), l = 60 + over * 900, S = k => Math.sin(t * 6 + k + j) * 3; g.fillStyle = IRW.T(C[q]); g.strokeStyle = IRW.ink(C[q]); g.lineWidth = 2.2; g.beginPath(); g.moveTo(X - 30, y - 6); g.quadraticCurveTo(X + w * 0.9, y - 10 + j * 6, X + w + S(0), y + 110); g.lineTo(X + w + 8 + S(2), y + l); g.quadraticCurveTo(X + w * 0.6, y + l + 40, X + w * 0.3 + S(1), y + l - 20); g.lineTo(X + 6, y + 60); g.quadraticCurveTo(X, y + 30, X - 30, y + 26); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,248,226,0.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + w * 0.5, y + 6 + j * 6); g.quadraticCurveTo(X + w * 0.86, y + 30, X + w - 7 + S(0), y + 118); g.lineTo(X + w - 2 + S(2), y + l * 0.7); g.stroke(); }
    ctx.save();
    // the paint never hangs below the chute it runs on
    g.beginPath(); g.moveTo(V.x - 60, V.y - 60); g.lineTo(x + 260, V.y - 60); for (let q = x + 260; q > V.x - 60; q -= 40) g.lineTo(q, f(q) + 34); g.closePath(); g.clip(); g.lineJoin = 'round'; g.lineCap = 'round';
    for (let j = 0; j < 4; j++) {
      const h = up * (1 - j * 0.2) + Math.sin(t * 3 + j) * 8, X = Math.min(x - 70 + j * 46, sl.x1 - 44 - (3 - j) * 26), y = f(X), curl = 60 - j * 6, col = C[(j * 2 + Math.floor(x / 1300)) % 6], ink = IRW.ink(col), top = q => f(q) - h * (0.75 + 0.12 * Math.sin(q * 0.02 + t * 4 + j));
      const crest = () => { g.moveTo(L, top(L)); for (let q = L; q < X - 120; q += 40) g.lineTo(q, top(q)); g.quadraticCurveTo(X - 60, f(X - 60) - h * 1.14, X + 4, y - h); g.quadraticCurveTo(X + curl, y - h * 0.9, X + curl * 0.86, y - h * 0.62); g.quadraticCurveTo(X + curl * 0.5, y - h * 0.8, X + 14, y - h * 0.62); g.quadraticCurveTo(X - 22, y - h * 0.3, X + 40, f(X + 40) + 6); };
      const q = g.createLinearGradient(0, y - h, 0, y + 120); q.addColorStop(0, IRW.lit(col, 0.26)); q.addColorStop(0.4, IRW.T(col)); q.addColorStop(1, IRW.dim(col, 0.4)); g.fillStyle = q; g.beginPath(); crest(); g.lineTo(X + 40, V.y + V.h + 40); g.lineTo(L, V.y + V.h + 40); g.closePath(); g.fill();
      // the hollow under the curl, streaks that follow the flow, the wet light on the crest, the pen
      g.fillStyle = rgbaOf(IRW.dim(col, 0.55), 0.6); g.beginPath(); g.moveTo(X + curl * 0.86, y - h * 0.62); g.quadraticCurveTo(X + curl * 0.5, y - h * 0.8, X + 14, y - h * 0.62); g.quadraticCurveTo(X - 22, y - h * 0.3, X + 40, f(X + 40) + 6); g.quadraticCurveTo(X - 44, y - h * 0.3, X - 6, y - h * 0.74); g.quadraticCurveTo(X + curl * 0.5, y - h * 0.94, X + curl * 0.86, y - h * 0.62); g.fill();
      for (let i = 0; i < 5; i++) { const u = 0.16 + i * 0.17; g.strokeStyle = i % 2 ? rgbaOf(IRW.dim(col, 0.45), 0.4) : 'rgba(255,248,226,0.3)'; g.lineWidth = 2 + (i % 3); g.beginPath(); let on = false; for (let q2 = X - 30 - i * 10; q2 > L; q2 -= 34) { const Y = f(q2) - h * (0.94 - u) * (0.86 + 0.1 * Math.sin(q2 * 0.016 + t * 3 + i)); if ((Math.floor((q2 - t * 260) / 110) + i) % 3 === 0) { on = false; continue; } if (on) g.lineTo(q2, Y); else g.moveTo(q2, Y); on = true; } g.stroke(); }
      g.strokeStyle = 'rgba(255,250,232,0.65)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 100, f(X - 100) - h * 0.9); g.quadraticCurveTo(X - 50, f(X - 60) - h * 1.06, X + 2, y - h + 6); g.quadraticCurveTo(X + curl - 9, y - h * 0.87, X + curl * 0.78, y - h * 0.69); g.stroke(); g.strokeStyle = ink; g.lineWidth = 2.4; g.beginPath(); crest(); g.stroke();
    }
    ctx.restore(); if (Math.random() < 0.7) this.drop(st, x + 60, f(x + 60) - up * 0.7 * Math.random(), Math.floor(Math.random() * 6) * 420);
  },
  roofPics() { return [this.sp('roof', 1410, 84, 705, 24, c => { IRW.girder(c, -700, 20, 700, 20, 40, '#6a565c', 4); IRW.skin(c, IRW.box(-702, -18, 1404, 18, 1), '#55464e', { vol: 'y' }); IRW.stripes(c, -700, 40, 1400, 8, 12, { ink: 0 }); }, 1), this.sp('roofend', 640, 84, 60, 30, c => { IRW.girder(c, 0, 20, 560, 20, 40, '#6a565c', 4); IRW.skin(c, IRW.box(-6, -18, 568, 18, 1), '#55464e', { vol: 'y' }); c.save(); c.translate(0, 6); c.rotate(0.5); IRW.skin(c, IRW.poly([[-44, -8], [2, -10], [4, 4], [-30, 8]]), '#7a4a42', {}); c.restore(); }, 1)]; },
  // up through the roof
  launchArt(st, t, V) {
    const q = st.scene, s = q.s, R = st.R; if (q.y < 1300) { const ry = s.y - 640, [whole, half] = this.roofPics(); if (!q.roof) blitSprite(whole, s.mid, ry); else for (const d of [-1, 1]) { ctx.save(); ctx.translate(s.mid + d * 150, ry); ctx.rotate(d * 0.12); ctx.scale(d, 1); blitSprite(half, 0, 0); ctx.restore(); } }
    // smoke that billows out over the floor and a trail behind
    const ball = (i, x, y, r, a) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.translate(x, y); ctx.rotate(i * 1.3); ctx.scale(r / 34, r / 34); blitSprite(CQ.puff(i % 4, ...this.PUFF.rocket), 0, 0); ctx.restore(); };
    const n = 26; for (let i = 0; i < n; i++) { const u = clamp(q.t * 0.8 - (i % 9) * 0.07, 0, 1.6), d = i % 2 ? 1 : -1; if (u <= 0 || q.y > 900) continue; ball(i, s.mid + d * (30 + u * (90 + (i * 37) % 260)), s.y - 14 - Math.sin(u * 2) * ((i * 23) % 66), 26 + u * 40, 1.5 - u * 0.9); } for (let i = 21; i >= 0; i--) { const u = i / 22, y = R.y + 100 + u * Math.min(q.y, 900); if (y > V.y + V.h + 60 || q.y < 60) continue; ball(i, R.x + Math.sin(i * 2.3 + t * 2) * 12 * (1 + u * 2), y, 24 + u * 44, 1 - u * 0.8); }
    this.rush(q, V, 0); this.robotArt(st, t); Lumen.lamp(R.x, R.y + 60, 330, '#f6c080', 0.75);
  },
  // clouds that shoot past on the way up
  cloudPic(w) { return this.sp('puff' + w, w * 1.5, w * 0.8, w * 0.75, w * 0.6, c => QB.cloud(c, 0, 0, w, { lite: '#fdebca', mid: '#dba691', dark: '#846880' }, w), 1); },
  rush(q, V, near) { if (q.h < 900) return; const span = V.h + 700; for (let i = 0; i < (near ? 4 : 7); i++) { const k = near ? 1.25 : 0.55 + (i % 3) * 0.12, y = V.y - 330 + ((i * (near ? 431 : 263) + (q.h - 900) * k) % span), late = q.t > 4.6; if (late && y < V.y - 200) continue; const x = V.x + ((i * 0.37 + (near ? 0.04 : 0.17)) % 1) * V.w, w = near ? 420 : 210 + (i % 3) * 60; if (near && Math.abs(x - V.x - V.w / 2) < 260) continue; ctx.globalAlpha = clamp((q.h - 900) / 300, 0, 1) * (near ? 0.8 : 1); blitSprite(this.cloudPic(w), x, y); } ctx.globalAlpha = 1; },
  drawTop() {
    const st = G.mst, c = st.c, t = G.clock, V = Cam.view(); if (!c) return; for (const P of st.H) if (P.m !== 'crane') this.heroArt(st, P, t); for (const P of st.H) if (P.m === 'crane') this.heroArt(st, P, t); if (st.scene) this.rush(st.scene, V, 1);
  },
  hud() {
    const st = G.mst, told = st.told, once = (k, f, n = 300) => { if ((told[k] || 0) < n) { told[k] = (told[k] || 0) + 1; f(); } }; HUD.count(0, g => this.icon(g), st.n.gear, st.c.gears); if (G.mode !== 'play' || st.scene) return;
    for (const P of st.H) { const id = P.who; if (P.m !== 'run') continue; const T = this.around(st, P.x, 160), on = P.on; // (every hint comes only from where the press works; the wrench swings for a moment, so it comes sooner the faster they are)
      if (T.some(q => q.kind === 'btn' && !q.st && q.who === id && q.x - P.x > -60 && q.x - P.x < 60 + Math.max(0, P.vx) * 0.12 && Math.abs(q.y - P.y) < 80)) once('hit' + id, () => HUD.prompt(id, 'act', 'Hit it!'), 500); const s = st.c.st.find(q => q.st === 0 && P.x > q.x0 && P.x < q.x1); if (s && s.bolts[id].n < 4) { const b = s.bolts[id]; if (Math.abs(b.x - P.x) < 64) { HUD.prompt(id, 'act', 'Hit the bolt!'); continue; } if (s.bolts[1 - id].n >= 4 || (s.lag = (s.lag || 0) + 1) > 700) HUD.point(b.x, s.y - 74, { col: PCOL[id] }); }
      // on the other one's lift; and a button that was missed while the other one stands and waits for it
      const n = st.c.st.find(q => q.st === 2 && q.lifts && !q.left && P.x > q.x0); if (n && on === n.lifts[1 - id] && n.t > 2.5) HUD.prompt(id, id ? 'right' : 'left', 'Your lift!');
      for (const k in st.c.links) { const L = st.c.links[k], o = st.H[1 - id]; if (!L.on && L.btn.who === id && P.x > L.btn.x - 60 && P.x < L.btn.x + 340 && L.to.some(q => !q.soft) && o.on && this.stop(st, 1 - id) - o.x < 220) { if (P.x < L.btn.x + 56) HUD.prompt(id, 'act', 'Hit it!'); else HUD.point(L.btn.x, L.btn.y - 74, { col: PCOL[id] }); break; } }
      if (on && T.some(q => q.kind === 'bar' && (q.who === id) && q.x > P.x - 10 && q.x - P.x < 190 && Math.abs(q.y - P.y) < 30)) once('low' + id, () => HUD.prompt(id, 'down', 'Slide!'), 420); if (T.some(q => q.kind === 'crates' && !q.st && Math.abs(q.x - P.x - P.face * 20) < ALINE.reach + (q.n > 2 ? 14 : 0) && Math.abs(q.y - P.y) < 40)) once('box' + id, () => HUD.prompt(id, 'act', 'Smash!'), 260); const r = st.c.st[3]; if (r.st === 2 && P.x > r.x0) HUD.prompt(id, P.x < this.palm(r, id).x ? 'right' : 'left', 'Hop on!'); }
  },
};

Object.assign(Sfx.extra, {
  alSlide() { this.noise(0.24, { f: 900, to: 400, vol: 0.09 }); },
  alSwing() { this.noise(0.1, { f: 1500, to: 600, vol: 0.06 }); },
  alClang(k = 1) { for (const [f, v] of [[520, 0.09], [1240, 0.05], [2090, 0.03]]) this.tone(f * k, 0.3, 'triangle', v); this.noise(0.05, { f: 3200, to: 1400, vol: 0.14 }); },
  alBigClang() { this.noise(0.3, { f: 700, to: 90, vol: 0.3 }); for (const [f, v] of [[110, 0.2], [262, 0.1], [523, 0.07], [1187, 0.04]]) this.tone(f, 1, 'triangle', v, f * 0.98); },
  alDing() { for (const [f, d] of [[784, 0], [1175, 0.08]]) this.tone(f, 0.5, 'sine', 0.09, null, d); },
  alButton() { this.noise(0.05, { f: 500, to: 200, vol: 0.14 }); this.tone(330, 0.08, 'square', 0.05, 220); this.tone(660, 0.16, 'square', 0.04, null, 0.08); },
  alBell() { for (const [f, v] of [[1046, 0.1], [2094, 0.05], [3140, 0.03]]) this.tone(f, 0.9, 'sine', v); },
  alTin(k = 1) { this.noise(0.05, { f: 2600, to: 1200, vol: 0.1 * k }); this.tone(880, 0.14, 'triangle', 0.07 * k, 620); this.tone(1420, 0.1, 'square', 0.02 * k, 900); },
  alWhee(k = 1) { this.tone(700, 0.45, 'sine', 0.05 * k, 1500); this.tone(1500, 0.3, 'sine', 0.03 * k, 700, 0.3); },
  alBonk() { this.tone(190, 0.16, 'square', 0.07, 90); this.noise(0.06, { f: 700, to: 300, vol: 0.12 }); },
  alTick() { this.noise(0.03, { f: 1100, to: 700, vol: 0.05 }); },
  alStomp() { this.noise(0.14, { f: 420, to: 90, vol: 0.24 }); this.tone(300, 0.22, 'sine', 0.09, 90); this.tone(500, 0.2, 'sine', 0.05, 900, 0.22); },
  alHot() { this.noise(0.5, { f: 4200, to: 2400, vol: 0.09 }); this.tone(520, 0.2, 'sawtooth', 0.05, 980); },
  alWhoops() { this.tone(760, 0.42, 'sine', 0.08, 200); },
  alPop() { this.noise(0.05, { f: 1700, to: 400, vol: 0.12 }); this.tone(560, 0.07, 'square', 0.03, 240); },
  alGrab() { this.noise(0.07, { f: 900, to: 300, vol: 0.14 }); this.tone(240, 0.1, 'square', 0.05, 180); },
  alThrow() { this.noise(0.24, { f: 500, to: 1900, vol: 0.12 }); this.tone(240, 0.24, 'triangle', 0.08, 560); },
  alLeap() { this.noise(0.7, { f: 500, to: 2600, vol: 0.13 }); this.tone(196, 0.7, 'triangle', 0.1, 784); },
  alGate(k = 1) { for (let i = 0; i < 6; i++) this.noise(0.04, { f: 1300, to: 700, vol: 0.07 * k }, i * 0.05); this.tone(150, 0.3, 'sawtooth', 0.03 * k, 260); },
  alHiss() { this.noise(0.6, { f: 3400, to: 1600, vol: 0.09 }); this.tone(200, 0.4, 'triangle', 0.06, 90); },
  alBridge() { this.noise(0.24, { f: 500, to: 900, vol: 0.1 }); this.tone(110, 0.3, 'sawtooth', 0.05, 170); },
  alSteam(k = 1) { this.noise(0.6, { f: 5200, to: 3200, vol: 0.07 * k }); },
  alSpout() { this.noise(0.4, { f: 260, to: 900, vol: 0.12 }); this.tone(90, 0.3, 'sine', 0.1, 180); },
  alTip() { this.tone(130, 0.5, 'sawtooth', 0.05, 80); this.noise(0.4, { f: 900, to: 300, vol: 0.1 }); },
  alJet(k = 1) { this.noise(0.4, { f: 600, to: 2400, vol: 0.13 * k }); this.tone(220, 0.35, 'sine', 0.1 * k, 660); },
  alWake() { for (let i = 0; i < 4; i++) this.tone(300 + i * 90, 0.1, 'square', 0.035, null, i * 0.07); },
  alBoing(k = 1) { this.tone(150 * k, 0.34, 'sine', 0.13, 480 * k); this.tone(225 * k, 0.24, 'triangle', 0.05, 700 * k, 0.02); },
  alSplat(k = 1) { this.noise(0.16, { f: 1200, to: 260, vol: 0.13 * k }); this.tone(300, 0.12, 'sine', 0.06 * k, 110); },
  alSwish() { this.noise(0.2, { f: 1400, to: 2800, vol: 0.06 }); },
  alCrash() { this.noise(0.3, { f: 1500, to: 200, vol: 0.2 }); for (let i = 0; i < 4; i++) this.noise(0.05, { f: 1200, to: 500, vol: 0.08 }, 0.05 + i * 0.05); },
  alCrack(k = 1) { this.noise(0.09, { f: 2200, to: 700, vol: 0.12 * k }); },
  alCrumble(k = 1) { this.noise(0.4, { f: 320, to: 90, vol: 0.14 * k }); this.tone(70, 0.3, 'sine', 0.07 * k, 40); },
  alThump(k = 1) { this.noise(0.12, { f: 240, to: 60, vol: 0.24 * k }); this.tone(78, 0.2, 'sine', 0.17 * k, 40); this.noise(0.03, { f: 3000, to: 1500, vol: 0.06 * k }); },
  alLift() { this.tone(140, 0.7, 'sawtooth', 0.045, 280); this.noise(0.6, { f: 800, to: 1400, vol: 0.05 }); },
  alCrank() { for (let i = 0; i < 5; i++) this.noise(0.03, { f: 1800, to: 900, vol: 0.08 }, i * 0.07); this.tone(300, 0.45, 'sawtooth', 0.04, 120); },
  alHappy(n = 1) { const f = [523, 659, 784, 1046]; for (let i = 0; i < 3 + (n > 2 ? 1 : 0); i++) this.tone(f[i] * (1 + n * 0.06), 0.13, 'square', 0.04, null, i * 0.1); },
  alHorn() { this.tone(196, 0.5, 'sawtooth', 0.045); this.tone(247, 0.5, 'sawtooth', 0.035); },
  alAlarm() { for (let i = 0; i < 4; i++) this.tone(i % 2 ? 660 : 880, 0.24, 'square', 0.04, null, i * 0.26); },
  alCreak() { this.tone(90, 1, 'sawtooth', 0.08, 50); this.noise(0.9, { f: 500, to: 200, vol: 0.12 }); this.tone(420, 0.7, 'triangle', 0.05, 180, 0.1); },
  alCountdown() { for (let i = 0; i < 3; i++) this.tone(660, 0.09, 'square', 0.05, null, i * 0.2); },
  alIgnite() { this.noise(0.9, { f: 200, to: 1200, vol: 0.18 }); },
  alBoom(k = 1) { this.noise(1.4, { f: 800, to: 80, vol: 0.3 * k }); this.tone(90, 0.9, 'sine', 0.2 * k, 34); this.noise(2.4, { f: 380, to: 240, vol: 0.12 * k }, 0.1); },
  alCheer() { for (let i = 0; i < 6; i++) this.noise(0.9 + i * 0.12, { f: 850 + i * 250, to: 700 + i * 190, vol: 0.02 }); for (const [f, d] of [[523, 0], [659, 0.12], [784, 0.24], [1046, 0.36]]) this.tone(f, 0.4, 'triangle', 0.06, null, d); },
});

const ALINE_DEF = Object.assign({
  name: 'Runaway Assembly Line', world: 26, drawn: true, kind: 'team', mode: 'runbelt', ownStep: true, big: true, recordName: 'Runaway Assembly Line 2',
  cam: { zoom: 1.15, min: 0.6, look: 0, pad: [190, 70], y: 0.5, leash: false }, scenes: ['w27press', 'w27foundry', 'w27clock', 'w27paint', 'w27falls', 'w27dock', 'w27high'], theme: { terrain: 'w27plate', scene: 'w27press', sun: 'rgba(255,240,200,0)' },
  act: { label: 'wrench', labels: ['wrench', 'wrench'] },
  legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> slide', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> slide' },
  tip: 'Two lines, one way out. Hit the buttons for each other and keep running!', switches: {}, signs: [],
}, Land.make(ALINE.cols, ALINE.rows, m => { m.put(5, 24, '1'); m.put(8, 19, '2'); }));
