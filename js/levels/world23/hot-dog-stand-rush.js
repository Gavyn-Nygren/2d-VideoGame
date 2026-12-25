/* Pip & Bo - Level 23-3 Hot Dog Stand Rush (team, World 23 Barnyard Fair), rebuilt December 2026.
   Gavyn's pick: "Run a hot dog stand together through the rush".

   One night with a hot dog wagon that rolls right through the fair. Pip has the ketchup bottle, Bo has the mustard, all
   the way. A sausage taken off the grill gets the sauce of the one who took it. So Pip feeds everyone who wants red, Bo
   everyone who wants yellow, and whoever wants both needs a throw to the partner first. The action does it all: grab a
   sausage, then throw it. It goes to somebody who wants it on the side the hero faces; if nobody there does, it goes to
   the partner. Throws only reach so far, so they run to the ends of the wagon and up on its roof.

     1  Opening Night     the lights come on, the first customers
     2  The Big Wheel     hungry riders go round above the wagon: from the roof
     3  Lights Out!       the power goes; ghosts and a skeleton are hungry too, raccoons steal; stomp on the bellows
     4  No Brakes!        the wagon runs away down the long hill by the lake, throw to everyone it passes
     5  The Biggest Hot Dog in the World   both ride giant sauce bottles, paint it, and wash off the Raccoon King
   Nothing fails hard: a stolen sausage or a bonk costs a moment. Hearts (3 for a quick bite) are for the medals.

   HDS has the rules (no drawing: hotdog-art.js). The wagon carries its own little room: heroes, grill and raccoons are in
   wagon places (x from its middle, y up from the deck is negative); HDS.at() turns them into places in the level. */
'use strict';

const HDS = {
  COLS: 590, ROWS: 130, Y0: 1500, HW: 250, DECK: 62, ROOF: -186, RUN: 285, JUMP: 690, G: 1700, REACH: 300,
  STOPS: [820, 2140, 3460], GATE: 1480, HILL: 4240, FOOT: 13300, DOG0: 13900, DOGN: 60, CELL: 38,
  SPOTS: [-84, -42, 0, 42, 84],
  f(x) { const h = HDS.HILL, e = HDS.FOOT; if (x <= h) return HDS.Y0; const u = Math.min(1, (x - h) / (e - h)), z = x < e ? Math.sin((x - h) * 0.0042) * 34 * Math.min(1, (x - h) / 700, (e - x) / 700) : 0, s = u < 0.06 ? u * u / 0.12 : u > 0.94 ? 0.94 - (1 - u) * (1 - u) / 0.12 : u - 0.03; return HDS.Y0 + s * 1240 + z; },
  // who stands where, and what they want: r ketchup, y mustard, b both. x from the wagon's middle; w: who (FARM.WHO)
  ORDERS: [
    [[380, 'y'], [-380, 'r'], [440, 'b'], [-430, 'y'], [360, 'r'], [-370, 'b'], [450, 'b']],
    [[-390, 'b'], [0, 'r', 'ride', 0], [0, 'y', 'ride', 2], [0, 'b', 'ride', 4], [390, 'r'], [0, 'y', 'ride', 6], [0, 'b', 'ride', 1], [-420, 'y'], [0, 'r', 'ride', 5]],
    [[390, 'r'], [-400, 'b', 'ghost'], [430, 'y', 'skel'], [-380, 'y'], [400, 'b', 'ghost'], [-430, 'r', 'skel'], [380, 'b']],
  ],
  // (the roof stops short of the ends: walking off it lands on the counter below)
  plats() { const w = HDS.HW; return [{ k: 'deck', x0: -w, x1: w, y: 0 }, { k: 'L', x0: -w, x1: -w + 74, y: -60 }, { k: 'R', x0: w - 74, x1: w, y: -60 }, { k: 'roof', x0: -w + 34, x1: w - 34, y: HDS.ROOF }]; },
  fresh() {
    const S = HDS, W = { x: S.STOPS[0], v: 0, a: 0, by: 0, bv: 0, spin: 0 }, st = { W, t: 0, leg: 0, phase: 'stop', pt: 0, dark: 0, lit: 0, hearts: 0, served: 0, fed: [0, 0], shooed: 0, q: [], next: 0, dogs: [], coons: [], bits: [], plats: S.plats(), spots: S.SPOTS.map((x, i) => ({ x, c: 1 - i * 0.12 })), wheel: { x: S.STOPS[1] + 30, y: S.Y0 - 400, r: 236, a: 0 }, pump: { k: 0, side: 0, hit: 0 }, coonT: 6, pass: [], junk: [], who: 3, king: null, orders: S.ORDERS.map(o => o.slice()), paint: { r: Array(S.DOGN).fill(0), y: Array(S.DOGN).fill(0) }, blobs: [], bang: 0 };
    st.e = [0, 1].map(id => ({ id, x: id ? 110 : -110, y: 0, vx: 0, vy: 0, on: 1, p: null, face: id ? 1 : -1, last: 0, dog: null, stun: 0, got: 0, idle: 0 }));
    // everyone along the hill, and what the wagon ploughs through on its way
    const R = Brush.rng(23), L = ['r', 'y', 'r', 'y', 'b']; let x = S.HILL + 560, i = 0; while (x < S.FOOT - 500) { st.pass.push({ x, want: L[i % 5], up: i % 4 === 2 ? 1 : 0, w: 20 + i }); x += R(250, 350); i++; }
    for (const [u, k] of [[0.09, 'hay'], [0.2, 'low'], [0.31, 'pumpkins'], [0.42, 'balloons'], [0.52, 'low'], [0.62, 'hay'], [0.72, 'crates'], [0.83, 'low'], [0.92, 'pumpkins']]) st.junk.push({ x: S.HILL + u * (S.FOOT - S.HILL), k, hit: 0 });
    for (const X of [1240, 1500, 1760]) st.pass.push({ x: X, want: L[(X / 260 | 0) % 2], w: X / 40 | 0, soft: 1 }); for (const X of [2560, 2830, 3060]) st.pass.push({ x: X, want: L[(X / 90 | 0) % 2], w: X / 50 | 0, soft: 1 });
    st.total = S.ORDERS.reduce((n, o) => n + o.length * 3, 0) + st.pass.length * 2; return st;
  },
  // a place on the wagon as a place in the level, and back
  at(st, x, y) { const W = st.W, c = Math.cos(W.a), s = Math.sin(W.a); return { x: W.x + x * c - y * s, y: W.y + x * s + y * c }; },
  pos(st, e) { return e.bot ? { x: e.bot.x, y: e.bot.y - 58 } : e.fly ? { x: e.fly.x, y: e.fly.y } : this.at(st, e.x, e.y); },
  kind: d => (d.r && d.y ? 'b' : d.r ? 'r' : 'y'),
  // words that pop up: whole in the picture, also when what they belong to is at its edge or just outside
  word(s, x, y, col = '#ffffff', size = 24) { const V = Cam.view(), h = String(s).length * size * 0.31 + 12; FX.word(s, x > V.x - 700 && x < V.x + V.w + 700 ? clamp(x, V.x + h, V.x + V.w - h) : x, y, col, size); },
  say(st, x, y, s, col, size) { this.word(s, x, y, col, size); },
  // a dab of sauce, grease or crumbs flies up (no glowing rings on this wagon)
  pop(x, y, col, n) {
    for (let i = 0; i < n * 1.6; i++) { const a = -1.57 + _fxR(-1.3, 1.3), v = _fxR(90, 270); fxAdd({ kind: 'drop', x: x + _fxR(-6, 6), y: y + _fxR(-4, 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: _fxR(0.35, 0.7), col, size: _fxR(1.8, 4.4), grav: 900 }); }
    FX.smoke(x, y, 2 + (n >> 2), 'rgba(196,172,144,0.4)', 5 + n * 0.3);
  },

  // ---------- customers
  // (the same guest every time: their pictures are painted ahead)
  WHO: (leg, n) => 3 + leg * 11 + n,
  come(st, o, leg) { const [dx, want, type = 'folk', i = 0] = o, W = st.W, s = Math.sign(dx) || 1; const n = this.ORDERS[leg].indexOf(o); return { type, i, want, w: n < 0 ? st.who++ : this.WHO(leg, n), tx: W.x + dx, x: W.x + dx + (type === 'folk' ? s * 260 : s * 40), y: this.f(W.x + dx), st: 'come', t: 0, face: -s, leg }; },
  queue(st) {
    const L = st.orders[st.leg], live = st.q.filter(q => q.leg === st.leg && (q.st === 'come' || q.st === 'wait')).length, max = st.next < 2 ? 2 : 3;
    if (st.next < L.length && live < max && st.pt > (st.leg === 2 ? 2.2 : 0.5)) { const q = this.come(st, L[st.next], st.leg); if (!st.q.some(o => ['come', 'wait', 'eat'].includes(o.st) && o.type !== 'ride' && Math.abs(o.tx - q.tx) < 44 && q.type !== 'ride')) { st.q.push(q); st.next++; if (q.type !== 'folk' && q.type !== 'ride') Sfx.play('hdGhost', q.type === 'skel' ? 0.7 : 1); } else L.push(L.splice(st.next, 1)[0]); }
    return st.next >= L.length && !st.q.some(q => q.leg === st.leg && (q.st === 'come' || q.st === 'wait'));
  },
  cust(st, q, dt) {
    q.t += dt; if (q.type === 'ride') { const w = st.wheel, a = w.a + q.i * 0.7854; q.x = w.x + Math.cos(a) * w.r; q.y = w.y + Math.sin(a) * w.r + 24; if (q.st === 'come') q.st = 'wait'; } else if (q.st === 'come') { const d = q.tx - q.x, v = (q.type === 'folk' ? 330 : 130) * dt; if (Math.abs(d) <= v) { q.x = q.tx; q.st = 'wait'; q.t = 0; } else q.x += Math.sign(d) * v; q.y = this.f(q.x); }
    if (q.st === 'eat' && q.t > (q.type === 'pass' ? 9 : 2.4) && q.type !== 'ride') { q.st = 'go'; q.face = q.x < st.W.x ? -1 : 1; } if (q.st === 'go') { q.x += q.face * 130 * dt; q.y = this.f(q.x); if (q.t > 6) q.st = 'gone'; }
  },
  // nobody waits for ever: after a while they take whatever the busier of the two has got
  settle(st, q) {
    if (q.st !== 'wait' || !q.st0 || q.due || st.t - q.st0 < 24) return; const a = st.e[0].last > st.e[1].last ? 0 : 1, w = a ? 'y' : 'r'; if (q.want === w || !(st.e[a].last > st.t - 60)) return; q.want = w; q.t = 0; Sfx.play('hdCatch'); this.say(st, q.x, q.y - 190, a ? 'Just mustard, then!' : 'Just ketchup, then!', '#ffffff', 22);
  },
  // the crowd behind the table helps with a sauce that nobody squirts: from the bench over the bun
  helpers(st, dt) {
    const S = HDS, T = S.top(), K = st.king; st.help = (st.help || 0) - dt; if (st.help > 0 || st.phase === 'win') return; for (const e of st.e) { const k = e.id ? 'y' : 'r', x = K ? K.x + (e.id ? 150 : -150) : (i => (i < 0 ? 0 : S.DOG0 + (i + 0.5) * S.CELL))(st.paint[k].findIndex(v => v < 0.7)); if (!x || (K ? K.f[k] >= 1 || K.on < 1 : 0) || st.t - Math.max(e.hitT || 0, st.big0) < 9) continue; st.help = 0.09; if (!(st.hn = st.hn || {})[k]) { st.hn[k] = 1; this.say(st, x, T - 130, 'The crowd helps!', '#ffffff', 26); } if ((st.hc = (st.hc || 0) + 1) % 5 === 0) Sfx.play('hdSquirt', 1.2); st.blobs.push({ x: x + (K ? 0 : -46) + Math.random() * 16, y: T - 32, vx: K ? (e.id ? -190 : 190) : 46, vy: K ? -520 : -430, id: e.id, c: 1 }); return; }
  },
  body(q) { return { x: q.x, y: q.y - (q.type === 'ride' ? 14 : 46) }; },
  // everyone this dog could go to from here
  takers(st, e, k) { const P = this.pos(st, e); return st.q.filter(q => q.st === 'wait' && q.want === k && !q.due).map(q => { const b = this.body(q); return { q, dx: b.x - P.x, d: Math.hypot(b.x - P.x, (b.y - P.y + 24) * 0.92) }; }).filter(o => o.d < this.REACH).sort((a, b) => a.d - b.d); },
  // what a throw would do right now: {to: a customer} | {pass: the partner} | {crowd: 1} | null
  plan(st, e) {
    if (!e.dog) return null; const k = this.kind(e.dog), n = st.e[1 - e.id], L = this.takers(st, e, k), front = L.find(o => o.dx * e.face > -20); if (front) return { to: front.q };
    const both = k !== 'b' && st.q.some(q => q.st === 'wait' && q.want === 'b' && !q.due), other = n.dog && n.dog[e.id ? 'y' : 'r']; if (both && !other && !n.fly && !st.dogs.some(d => d.pass === n)) return { pass: n }; if (L[0]) return { to: L[0].q };
    if (k === 'b' && !st.q.some(q => (q.st === 'wait' || q.st === 'come') && q.want === 'b' && !q.due)) return { crowd: 1 }; return null;
  },
  throwDog(st, e, plan) {
    const a = this.pos(st, e), d = { r: e.dog.r, y: e.dog.y, by: e.id, x0: a.x + e.face * 8, y0: a.y - 40, x: a.x, Y: a.y - 40, t: 0, a: 0, to: plan.to || null, pass: plan.pass || null }; if (plan.to) { plan.to.due = 1; e.face = Math.sign(plan.to.x - a.x) || e.face; }
    if (plan.pass) e.face = Math.sign(plan.pass.x - e.x) || e.face; const b = this.aim(st, d, e), D = Math.hypot(b.x - a.x, b.y - a.y); d.T = clamp(D / 640, 0.24, 0.5); d.h = 34 + D * 0.16; d.dir = e.face; st.dogs.push(d); e.dog = null; e.toss = 0.25; e.n = (e.n || 0) + 1; Sfx.play('hdThrow', d.pass ? 1.2 : 1); st.used = (st.used || 0) + 1; e.last = st.t;
  },
  // is he within reach of the Raccoon King's paw? (the arrow and "fly up!" show only then, a little before the edge)
  reach(st, e) { const K = st.king, B = e.bot; return !!K && K.aim === e && Math.abs(B.x - K.x) < 260 && B.y > K.y - 370; },
  aim(st, d, e) { if (d.to) return this.body(d.to); if (d.pass) { const p = this.pos(st, d.pass); return { x: p.x, y: p.y - 30 }; } return d.end || (d.end = { x: d.x0 + (e ? e.face : 1) * 420, y: d.y0 + 30 }); },
  dogStep(st, d, dt) {
    d.t += dt; const u = Math.min(1, d.t / d.T), b = this.aim(st, d); d.x = d.x0 + (b.x - d.x0) * u; d.Y = d.y0 + (b.y - d.y0) * u - Math.sin(u * 3.1416) * d.h; d.a += dt * 13 * d.dir; if (u < 1) return; d.dead = 1;
    if (d.to) this.serve(st, d.to, d); else if (d.pass) { const n = d.pass, mine = n.id ? 'y' : 'r'; if (n.dog) { n.dog.r = n.dog.y = 1; HDS.pop(d.x, d.Y, '#ffd23f', 8); } else n.dog = { r: d.r, y: d.y, t: 0 }; n.dog[mine] = 1; n.dog.t = 0; n.got = 0.3; Sfx.play('hdCatch'); FX.glint(d.x, d.Y - 14, '#ffe27a', 14); st.passes = (st.passes || 0) + 1; if (st.passes < 4) this.say(st, d.x, d.Y - 44, 'Both!', '#ffd23f', 24); } else { Sfx.play('hdYum', 0.8); FX.glint(d.x, d.Y, '#ffe27a', 10); }
  },
  serve(st, q, d) {
    q.st = 'eat'; q.t = 0; q.due = 0; const w = q.st0 ? st.t - q.st0 : 0, n = q.type === 'pass' ? 2 : w < 8 ? 3 : w < 15 ? 2 : 1, b = this.body(q); q.n = n; st.hearts += n; st.served++; st.fed[d.by]++; Sfx.play('hdYum', 0.92 + (st.served % 6) * 0.05); FX.glint(b.x, b.y - 20, '#ff8fb0', 10 + n * 3); HDS.pop(b.x, b.y - 6, d.r ? '#ff6a4a' : '#ffd23f', 8);
    if (st.served % 5 === 0 || n === 3 && st.served < 3) this.say(st, b.x, b.y - 92, ['YUM!', 'MMM!', 'WOW!', 'TASTY!', 'MORE!'][st.served % 5], '#ffffff', 26); if (q.type === 'ghost') this.say(st, b.x, b.y - 90, 'BOO...tiful!', '#d8f0ff', 26); if (q.type === 'skel') { this.say(st, b.x, b.y - 90, 'Right through me!', '#fff4e0', 22); q.drop = 0.001; }
  },

  // ---------- on the wagon
  move(st, e, dt) {
    const p = G.players[e.id], i = p.input, S = HDS; e.got = Math.max(0, e.got - dt); e.toss = Math.max(0, (e.toss || 0) - dt); if (e.dog) e.dog.t += dt; if (e.stun > 0) e.stun -= dt; const want = e.stun > 0 ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0); if (want) e.face = want;
    e.vx += clamp(want * S.RUN - e.vx, -2600 * dt, 2600 * dt); e.x += e.vx * dt; const w = S.HW - 12; if (e.x < -w) { e.x = -w; e.vx = 0; } if (e.x > w) { e.x = w; e.vx = 0; }
    if (p.pendingJump) { p.pendingJump = false; e.jb = 0.12; } else e.jb = Math.max(0, (e.jb || 0) - dt); e.co = e.on ? 0.09 : Math.max(0, (e.co || 0) - dt);
    if (e.on && i.down && e.p && e.p.k !== 'deck' && e.stun <= 0) { e.on = 0; e.p = null; e.y += 4; e.thru = 0.16; } e.thru = Math.max(0, (e.thru || 0) - dt);
    if (e.jb > 0 && e.co > 0 && e.stun <= 0) { e.vy = -S.JUMP; e.on = 0; e.p = null; e.jb = 0; e.co = 0; e.cut = 1; Sfx.play('hdHop', e.id ? 0.9 : 1.05); }
    if (!e.on) { if (e.cut && !(i.jump || i.up) && e.vy < -260) { e.vy = -260; e.cut = 0; } const y0 = e.y; e.vy = Math.min(900, e.vy + S.G * dt); e.y += e.vy * dt; if (e.vy > 0) for (const q of st.plats) if (e.thru <= 0 && y0 <= q.y + 1 && e.y >= q.y && e.x > q.x0 - 8 && e.x < q.x1 + 8) { e.y = q.y; const v = e.vy; e.vy = 0; e.on = 1; e.p = q; Sfx.play('hdLand', clamp(v / 700, 0.7, 1.3)); if (v > 420) this.stomp(st, e, q); break; } if (e.y > 0) { e.y = 0; e.vy = 0; e.on = 1; e.p = st.plats[0]; } }
    else if (e.p && (e.x < e.p.x0 - 8 || e.x > e.p.x1 + 8)) { e.on = 0; e.p = null; }
    if (!FARM.pressed(p) || e.stun > 0) return; e.idle = 0;
    if (e.dog) { const k = this.plan(st, e); if (k) this.throwDog(st, e, k); else { e.no = 0.4; Sfx.play('hdNo'); } return; }
    const s = this.spot(st, e); if (s) { s.c = 0; e.dog = { r: e.id === 0 ? 1 : 0, y: e.id ? 1 : 0, t: 0 }; e.got = 0.3; e.last = st.t; Sfx.play('hdGrab', e.id ? 0.94 : 1.06); const q = this.at(st, s.x, -52); HDS.pop(q.x, q.y, e.id ? '#ffd23f' : '#ff5a3a', 7); }
  },
  spot(st, e) { if (e.y < -70) return null; let b = null; for (const s of st.spots) if (s.c >= 1 && Math.abs(s.x - e.x) < 40 && (!b || Math.abs(s.x - e.x) < Math.abs(b.x - e.x))) b = s; return b; },
  stomp(st, e, q) {
    if (st.phase !== 'pump' || (q.k !== 'L' && q.k !== 'R')) return; const P = st.pump, s = q.k === 'R' ? 1 : 0; if (P.k >= 1) return; const w = this.at(st, e.x, e.y); if (s !== P.side) { Sfx.play('hdNo'); P.wait = 0.3; return; }
    P.side = 1 - s; P.hit = 0.3; P.n = (P.n || 0) + 1; P.k = Math.min(1, P.n / 8); st.flick = 0.25; Sfx.play('hdPump', 0.8 + P.k * 0.7); HDS.pop(w.x, w.y, '#9ae8ff', 12); fxShake(0.05); if (P.k >= 1) { st.lit = 0.001; Sfx.play('hdPower'); this.say(st, st.W.x, st.W.y - 116, 'LIGHTS ON!', '#ffe27a', 42); Cam.punch(0.05); }
  },
  coon(st, r, dt) {
    r.t += dt; const S = HDS, w = S.HW; if (r.st === 'fly') { r.vy += 1500 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.vx * 0.03 * dt; if (r.t > 1.4) r.dead = 1; return; }
    if (r.st === 'come') { const tx = r.s * (w + 6); r.x += clamp(tx - r.x, -190 * dt, 190 * dt); r.y = S.DECK; r.face = -r.s; if (Math.abs(tx - r.x) < 4) { r.st = 'hop'; r.t = 0; r.x0 = r.x; Sfx.play('hdCoon'); } }
    else if (r.st === 'hop') { const u = Math.min(1, r.t / 0.42); r.x = r.x0 - r.s * u * 44; r.y = S.DECK * (1 - u) - Math.sin(u * 3.14) * 104 - (u > 0.5 ? 0 : 0); if (u >= 1) { r.st = 'sneak'; r.y = 0; r.t = 0; } }
    else if (r.st === 'sneak') { const L = st.spots.filter(s => s.c >= 1), s = L.sort((a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x))[0], tx = s ? s.x : 0, d = tx - r.x; r.face = Math.sign(d) || r.face; if (Math.abs(d) > 8) r.x += r.face * 96 * dt; else if (s) { r.eat = (r.eat || 0) + dt; if (r.eat > 0.5) { s.c = 0; r.has = 1; r.st = 'flee'; r.face = r.s; Sfx.play('hdCoon', 1.3); const q = this.at(st, r.x, -50); this.say(st, q.x, q.y - 30, 'Hee hee!', '#ffffff', 20); } } }
    else if (r.st === 'flee') { r.x += r.s * 210 * dt; if (r.x * r.s > w - 8) { r.y += 330 * dt; if (r.y > S.DECK) r.y = S.DECK; } if (r.x * r.s > w + 420) r.dead = 1; }
    if (r.st !== 'come' && Math.abs(r.x) < w + 20) for (const e of st.e) if (!e.fly && !e.bot && Math.abs(e.x - r.x) < 27 && Math.abs(e.y - r.y) < 40) { r.st = 'fly'; r.t = 0; r.vx = (Math.sign(e.vx) || (e.x < r.x ? 1 : -1)) * 330; r.vy = -560; r.a = 0; st.shooed++; if (r.has) r.has = 0; Sfx.play('hdSqueak'); const q = this.at(st, r.x, r.y - 30); HDS.pop(q.x, q.y, '#ffffff', 9); if (st.shooed < 3 || st.shooed % 4 === 0) this.say(st, q.x, q.y - 34, 'SHOO!', '#ffd23f', 26); if (e.vy > 100) { e.vy = -380; e.on = 0; e.p = null; } break; }
  },

  // ---------- the wagon: rolls, stops, runs away
  wagon(st, dt) {
    const S = HDS, W = st.W, v0 = W.v; W.x += W.v * dt; W.spin += W.v * dt / 26; const sl = Math.atan2(S.f(W.x + 150) - S.f(W.x - 150), 300); W.a += (sl - W.a) * Math.min(1, dt * 7); const n = st.phase === 'run' ? Math.sin(W.x * 0.031) * 2.4 + Math.sin(W.x * 0.083) * 1.4 : Math.sin(W.x * 0.05) * 1.2;
    W.bv += (-W.by * 260 - W.bv * 11) * dt; W.by += W.bv * dt; W.y = (S.f(W.x - 150) + S.f(W.x + 150)) / 2 - S.DECK + W.by + n; W.acc = (W.v - v0) / Math.max(dt, 1e-6);
  },
  bump(st, k = 1) { st.W.bv -= 260 * k; for (const e of st.e) if (e.on && !e.bot) { e.on = 0; e.p = null; e.vy = -260 * k; e.cut = 0; } fxShake(0.1 * k); },
  smash(st, j) {
    j.hit = 0.001; const y = HDS.f(j.x) - 30, C = { hay: ['#ffe08a', '#e8b04a', '#b87c2c'], pumpkins: ['#ff9a3c', '#e8702c', '#8fbf4a'], balloons: ['#ff6a8a', '#ffd23f', '#5fc0ff', '#8fe07a'], crates: ['#c98a52', '#8a5a35', '#ff5a4a'] }[j.k];
    if (j.k === 'low') return; FX.shards(j.x, y, 26, C, 620); FX.shards(j.x, y - 40, 16, C, 460); Sfx.play(j.k === 'balloons' ? 'hdPops' : 'hdCrash'); this.bump(st, j.k === 'balloons' ? 0.5 : 1); hitStop(0.05); Cam.punch(0.05); HDS.word({ hay: 'POOF!', pumpkins: 'SPLOTCH!', balloons: 'POP POP POP!', crates: 'CRASH!' }[j.k], j.x + 120, y - 190, '#ffd23f', 38);
  },

  // ---------- the biggest hot dog in the world: both on giant sauce bottles
  top: () => HDS.f(HDS.DOG0 + 400) - 176,
  bottle(st, e, dt) {
    const p = G.players[e.id], i = p.input, B = e.bot, S = HDS, x0 = S.DOG0 - 60, x1 = S.DOG0 + S.DOGN * S.CELL + 60, T = S.top(); p.pendingAct = false; p.pendingJump = false; e.stun = Math.max(0, e.stun - dt); if (st.phase === 'win') { e.face = 1; B.vx = (st.king.x - 380 + e.id * 130 - B.x) * 3; B.vy = (T - 190 + Math.sin(st.t * 5 + e.id * 2) * 16 - B.y) * 3; B.x += B.vx * dt; B.y += B.vy * dt; B.rot = B.vx * 0.0006; B.sq = 0; return; } const w = e.stun > 0 ? 0 : (i.right ? 1 : 0) - (i.left ? 1 : 0), up = e.stun <= 0 && (i.jump || i.up); if (w) e.face = w;
    // the picture has room for both only while they are less than 1,400 px apart: beyond 1,180 the wind carries them back together, and whoever only hangs there drifts after the other
    const m = st.e[1 - e.id].bot, far = m ? m.x - B.x : 0, tug = Math.sign(far) * Math.max(0, Math.abs(far) - 1180) * 1.72;
    B.vx += (w * 330 + tug - B.vx) * Math.min(1, dt * 4); B.vy += ((up ? -900 : i.down ? 900 : 260) - B.vy * 1.9) * dt; B.x += B.vx * dt; B.y += B.vy * dt; const lo = T - 96, hi = T - 350; if (B.y > lo) { B.y = lo; B.vy = Math.min(0, B.vy) - 60; } if (B.y < hi) { B.y = hi; B.vy = Math.max(0, B.vy); } if (B.x < x0) { B.x = x0; B.vx = 0; } if (B.x > x1) { B.x = x1; B.vx = 0; }
    B.rot = (B.rot || 0) + (clamp(B.vx / 330, -1, 1) * 0.3 - (B.rot || 0)) * Math.min(1, dt * 6); B.sq = Math.max(0, (B.sq || 0) - dt * 5); B.cd = (B.cd || 0) - dt; if (i.act && e.stun <= 0) { B.sq = 1; if (B.cd <= 0) { B.cd = 0.05; st.blobs.push({ x: B.x - Math.sin(B.rot) * -26, y: B.y + 46, vx: B.vx * 0.5 + (Math.random() - 0.5) * 50, vy: 300, id: e.id }); if ((e.sn = (e.sn || 0) + 1) % 4 === 0) Sfx.play('hdSquirt', e.id ? 0.86 : 1); } }
    const n = st.e[1 - e.id].bot; if (n && Math.abs(n.x - B.x) < 62 && Math.abs(n.y - B.y) < 90) { const s = Math.sign(B.x - n.x) || (e.id ? 1 : -1); B.vx += s * 900 * dt; }
  },
  blob(st, b, dt) {
    const S = HDS, T = S.top(), k = b.id ? 'y' : 'r'; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const K = st.king; if (K && K.on > 0.6 && !K.done && Math.abs(b.x - K.x) < 96 && b.y > K.y - 236 && b.y < K.y - 100) { b.dead = 1; if (!b.c) st.e[b.id].hitT = st.t; K.f[k] = Math.min(1, K.f[k] + 0.018); K.hurt = 0.15; if (Math.random() < 0.3) HDS.pop(b.x, b.y, b.id ? '#ffd23f' : '#ff4a34', 4); return; }
    for (const r of st.nib) if (!r.gone && Math.abs(b.x - r.x) < 34 && b.y > T - 46 && b.y < T + 20) { b.dead = 1; r.hp -= 1; r.col = k; r.hurt = 0.2; if (r.hp <= 0) { r.gone = 0.001; r.vx = (b.x < r.x ? 1 : -1) * 200; r.vy = -420; st.shooed++; Sfx.play('hdSqueak'); HDS.word('SPLAT!', r.x, T - 70, b.id ? '#ffd23f' : '#ff7a5a', 28); } return; }
    if (b.y > T + 6) { b.dead = 1; const c = Math.floor((b.x - S.DOG0) / S.CELL); for (const q of [c, c + (b.x - S.DOG0 - c * S.CELL > S.CELL / 2 ? 1 : -1)]) if (q >= 0 && q < S.DOGN && st.paint[k][q] < 1) { if (!b.c && st.paint[k][q] < 0.7) st.e[b.id].hitT = st.t; st.paint[k][q] = Math.min(1, st.paint[k][q] + 0.36); } }
  },
  done(st) { const P = st.paint; let n = 0; for (let i = 0; i < HDS.DOGN; i++) n += (P.r[i] >= 0.7 ? 1 : 0) + (P.y[i] >= 0.7 ? 1 : 0); return n / HDS.DOGN / 2; },
  nibble(st, r, dt) {
    const T = HDS.top(); r.t += dt; r.hurt = Math.max(0, (r.hurt || 0) - dt); if (r.gone) { r.gone += dt; r.vy += 1300 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.a = (r.a || 0) + dt * 9; return; }
    if (r.t < 0) return; const u = Math.min(1, r.t / 0.5); r.y = T + 90 * (1 - u) - Math.sin(u * 3.14) * 60; if (u < 1) return; r.y = T; r.x += Math.sin(r.t * 0.8 + r.i) * 40 * dt; r.bite = (r.bite || 0) + dt; if (r.bite > 0.9) { r.bite = 0; const c = Math.floor((r.x - HDS.DOG0) / HDS.CELL); for (const q of [c - 1, c, c + 1]) if (q >= 0 && q < HDS.DOGN) { st.paint.r[q] *= 0.2; st.paint.y[q] *= 0.2; } Sfx.play('hdNibble'); }
  },
  king(st, K, dt) {
    K.t += dt; K.on = Math.min(1, K.on + dt * 1.3); K.hurt = Math.max(0, K.hurt - dt); if (K.done) { K.done += dt; return; } const T = HDS.top(); K.y = T + 60 + (1 - K.on) * 300;
    if (K.f.r >= 1 && K.f.y >= 1) { K.done = 0.001; st.phase = 'win'; st.pt = 0; st.win = 0.001; Sfx.play('hdWin'); HDS.word('YUM!!', K.x, K.y - 300, '#ffd23f', 70); hitStop(0.1); fxShake(0.2); return; } K.cd -= dt; if (K.cd < 0.75 && !K.aim) { K.aim = st.e.reduce((a, b) => (Math.hypot(a.bot.x - K.x, a.bot.y - K.y + 160) < Math.hypot(b.bot.x - K.x, b.bot.y - K.y + 160) ? a : b)); Sfx.play('hdGrowl', 1.2); }
    if (K.cd <= 0) { const e = K.aim, B = e.bot, s = Math.sign(B.x - K.x) || -1; K.swat = 0.3; K.side = s; K.cd = 2.7; K.aim = null; if (Math.abs(B.x - K.x) < 190 && B.y > K.y - 330) { e.stun = 0.7; B.vx = s * 620; B.vy = -260; Sfx.play('hdBonk'); HDS.word('BONK!', B.x, B.y - 70, '#ffffff', 32); fxShake(0.2); hitStop(0.05); } else Sfx.play('hdSwish'); } K.swat = Math.max(0, (K.swat || 0) - dt);
  },
  pose(st) { for (const e of st.e) { const p = G.players[e.id], q = this.pos(st, e); p.x = q.x - PW / 2; p.y = q.y - PH; p.vx = e.bot ? e.bot.vx : e.vx; p.vy = 0; p.grounded = true; p.facing = e.face; } },
};

MODES.hotdog = {
  setup(st) { Object.assign(st, HDS.fresh()); HDS.wagon(st, 0.001); HDS.pose(st); this.frame(st); if (Cam.shot) { Cam.cx = Cam.shot.x + Cam.shot.w / 2; Cam.cy = Cam.shot.y + Cam.shot.h / 2; } },
  // the camera frames the wagon, or the two bottles with their balloons. A new part begins with a wider view: its title has room over the wagon's sign
  // (the view grows on the last 320 px of the way there, or the title would lie on the big hot dog for its first second)
  frame(st) {
    const S = HDS, W = st.W, ph = st.phase, soon = ph === 'roll' && (st.leg < 2 ? S.STOPS[st.leg + 1] : S.HILL + 240) - W.x < 320 ? st.leg + 1 : 0, new1 = ph === 'stop' && st.leg === 0 && st.t < 3.6 || soon > 1 || ph === 'stop' && st.leg === 2 && st.pt < 4 || ph === 'run' && st.pt < 3.6 || ph === 'crash'; let cx = W.x, cy = W.y - 134, w = 960; if (ph === 'stop' && st.leg === 1 || soon === 1 || ph === 'roll' && st.leg === 1 && st.pt < 0.6) { w = 1240; cy = W.y - 236; } if (ph === 'roll') cx += 60; if (ph === 'run' || ph === 'crash') { cx += 130 + W.v * 0.2; w = 1080; cy -= 12; } if (new1) { w = 1200; cy = W.y - 212; cx += ph === 'crash' ? 60 : 0; }
    if (st.e[0].fly || ph === 'big' || ph === 'king' || ph === 'win') { const q = st.e.map(e => S.pos(st, e)), T = S.top(), y0 = Math.min(q[0].y, q[1].y) - (st.e[0].fly ? 110 : 214), y1 = T + 184; cx = (q[0].x + q[1].x) / 2; w = Math.max(1060, Math.abs(q[0].x - q[1].x) + 460); if (st.king) { cx = Math.min(cx + 60, st.king.x - 130); w = Math.max(w, 1120); } if (ph === 'win') { cx = st.king.x - 230; w = 1120; } w = clamp(Math.max(w, (y1 - y0 - 40) / 0.5625), 1060, 1560); cy = Math.min(y1 - w * 0.28125, y0 + w * 0.28125 - 8); }
    const h = w * 0.5625; Cam.shot = { x: cx - w / 2, y: cy - h / 2, w, h, t: 1 };
  },
  step(dt) {
    const st = G.mst, S = HDS, W = st.W, E = st.e; st.t += dt; st.pt += dt; if (st.lit) st.lit += dt; st.dim = (st.dim || 0) + ((st.dark && !st.lit ? 1 : 0) - (st.dim || 0)) * Math.min(1, dt * 7); st.flick = Math.max(0, (st.flick || 0) - dt); if (!st.open && st.t > 0.35) { st.open = 0.001; Sfx.play('hdPower'); HUD.chapter('Opening Night'); } if (st.open) st.open += dt; const go = ph => { st.phase = ph; st.pt = 0; };
    const cook = st.phase === 'run' ? 1.6 : 1; for (const s of st.spots) if (s.c < 1) { const c = s.c; s.c = Math.min(1, s.c + dt / 2.1 * cook); if (c < 1 && s.c >= 1) Sfx.play('hdSizzle'); }
    st.wheel.a += dt * 0.34; for (const q of st.q) { S.cust(st, q, dt); if (q.st === 'wait' && !q.st0) q.st0 = st.t; S.settle(st, q); } if (st.q.length > 40) st.q = st.q.filter(q => q.st !== 'gone'); for (const d of st.dogs) S.dogStep(st, d, dt); st.dogs = st.dogs.filter(d => !d.dead);
    // people the wagon rolls past
    for (const o of st.pass) if (!o.q && o.x < W.x + 640 && o.x > W.x - 200) { o.q = { type: 'pass', want: o.want, w: o.w, x: o.x, tx: o.x, y: S.f(o.x) - (o.up ? 96 : 0), up: o.up, st: 'wait', t: 0, face: -1, leg: 9 }; st.q.push(o.q); } for (const q of st.q) if (q.type === 'pass' && q.st === 'wait' && !q.due && q.x < W.x - 620) q.st = 'gone'; if (st.phase !== 'big') for (const q of st.q) if (q.type === 'pass' && q.st === 'wait' && Math.abs(q.x - W.x) < 330) q.face = q.x > W.x ? -1 : 1;
    if (!E[0].bot) S.wagon(st, dt); for (const e of E) if (!e.fly && !e.bot) S.move(st, e, dt); for (const r of st.coons) S.coon(st, r, dt); st.coons = st.coons.filter(r => !r.dead);
    st.coonT -= dt; if (st.coonT <= 0 && st.phase === 'stop' && st.coons.length < (st.leg === 2 ? 2 : 1) && st.served > 2) { st.coonT = st.leg === 2 ? 3.4 : 7; const s = Math.random() < 0.5 ? -1 : 1; st.coons.push({ s, x: s * 640, y: S.DECK, face: -s, st: 'come', t: 0 }); }
    if (st.phase === 'stop') { W.v = 0; if (st.leg === 2 && !st.dark && st.pt > 0.7) { st.dark = 0.001; Sfx.play('hdZap'); HUD.chapter('Lights Out!'); fxShake(0.14); S.say(st, W.x, W.y - 116, 'ZZZAP!', '#cfe4ee', 46); } if (S.queue(st) && !st.dogs.some(d => d.to)) { if (st.leg === 2) { go('pump'); S.say(st, W.x, W.y - 116, 'STOMP THE BELLOWS!', '#cfe4ee', 34); Sfx.play('hdBell'); } else { go('roll'); Sfx.play('hdBell'); S.say(st, W.x, W.y - 116, 'NEXT STOP!', '#ffe27a', 38); } } }
    else if (st.phase === 'pump') { W.v = 0; const P = st.pump; P.hit = Math.max(0, P.hit - dt); if (st.lit) { if (st.lit > 2.2) { go('roll'); Sfx.play('hdBell'); } } }
    else if (st.phase === 'roll') { const tx = st.leg < 2 ? S.STOPS[st.leg + 1] : S.HILL + 240, d = tx - W.x; if (st.pt > 0.8) { if (Math.random() < dt * 7) Sfx.play('hdChug'); W.v += clamp((st.leg < 2 ? clamp(d * 1.5, 26, 270) : 230) - W.v, -500 * dt, 240 * dt); } if (st.leg < 2 && d < 3) { W.v = 0; W.x = tx; st.leg++; st.next = 0; go('stop'); if (st.leg === 1) HUD.chapter('The Big Wheel'); Sfx.play('hdBrake'); } else if (st.leg === 2 && d < 0) { go('run'); Sfx.play('hdSnap'); HUD.chapter('No Brakes!'); { const q = S.at(st, 262, -76); S.say(st, q.x, q.y, 'SNAP!', '#ffb08a', 40); } S.bump(st, 1.1); hitStop(0.08); } }
    else if (st.phase === 'run') { W.v += (Math.min(1, st.pt / 3) * 190 + 250 + W.a * 260 - W.v) * Math.min(1, dt * 1.6); st.rum = (st.rum || 0) - dt; if (st.rum <= 0) { st.rum = 0.22; Sfx.play('hdRumble', 0.9 + W.v / 900); }
      for (const j of st.junk) { if (j.hit) { j.hit += dt; continue; } if (j.k === 'low') { if (j.x < W.x + S.HW + 10) for (const e of E) { const q = S.pos(st, e); if (!e.low && e.y < -150 && Math.abs(q.x - j.x) < 26) { e.stun = 0.5; e.vy = 160; e.on = 0; e.p = null; e.thru = 0.3; e.low = 1; j.bonk = st.t; e.vx = -200; Sfx.play('hdBonk'); HDS.word('BONK!', q.x, q.y - 60, '#ffffff', 30); } } if (j.x < W.x - S.HW - 60) { j.hit = 0.001; for (const e of E) e.low = 0; } } else if (j.x < W.x + S.HW + 30) S.smash(st, j); }
      if (W.x > S.FOOT - 40) go('crash'); /* (no title: the banner over the giant hot dog says it) */ }
    else if (st.phase === 'crash') { W.v = Math.max(0, W.v - 260 * dt); const bx = S.DOG0 - 330; if (!st.bang && W.x + S.HW > bx) { st.bang = 0.001; W.v = 0; Sfx.play('hdBoom'); FX.shards(bx, W.y - 40, 34, ['#ffdc9a', '#e8a85a', '#fff4dc'], 760); HDS.word('CRASH!', bx + 40, W.y - 130, '#ffd23f', 60); fxShake(0.4); hitStop(0.12); W.bv = -500; E.forEach((e, k) => { const q = S.pos(st, e); e.dog = null; e.fly = { x0: q.x, y0: q.y, x: q.x, y: q.y, t: 0, tx: S.DOG0 + 200 + k * 240, ty: S.top() - 190 }; }); st.dogs = []; }
      if (st.bang) { st.bang += dt; for (const e of E) if (e.fly) { const F = e.fly; F.t += dt; const u = Math.min(1, F.t / 1.7); F.x = F.x0 + (F.tx - F.x0) * u; F.y = F.y0 + (F.ty - F.y0) * u - Math.sin(u * 3.1416) * 330; e.rot = u * 12.566; if (u >= 1) { e.fly = null; e.rot = 0; e.bot = { x: F.tx, y: F.ty + 40, vx: 0, vy: 240, rot: 0 }; Sfx.play('hdBoing', e.id ? 0.85 : 1); fxShake(0.1); } } if (E[0].bot && E[1].bot) { go('big'); st.big0 = st.t; st.nib = [[620, 3], [980, 7], [1360, 10], [1700, 14], [2060, 17], [1180, 20], [420, 22]].map(([x, t], i) => ({ x: S.DOG0 + x, y: 0, t: -t, i, hp: 5 })); } } }
    else { for (const e of E) S.bottle(st, e, dt); for (const b of st.blobs) S.blob(st, b, dt); st.blobs = st.blobs.filter(b => !b.dead && b.y < 4000); for (const r of st.nib) S.nibble(st, r, dt); S.helpers(st, dt);
      if (st.phase === 'big') { st.k = S.done(st); if (st.k > 0.93) { go('king'); for (const r of st.nib) if (!r.gone) { r.gone = 0.001; r.vx = 260; r.vy = -380; } st.king = { x: S.DOG0 + S.DOGN * S.CELL - 130, y: S.top() + 360, t: 0, on: 0, f: { r: 0, y: 0 }, hurt: 0, cd: 3 }; Sfx.play('hdGrowl', 0.7); fxShake(0.3); S.say(st, st.king.x, S.top() - 300, 'THE RACCOON KING!', '#ffd23f', 50); } }
      if (st.king) { S.king(st, st.king, dt); }
      if (st.phase === 'win') { st.win += dt; if (Math.random() < dt * 24) confetti(st.king.x - 230 + (Math.random() - 0.5) * 900, S.top() - 330); if (st.win > 4.2 && !st.won) { st.won = 1; levelClear(); } } }
    S.pose(st); this.frame(st);
  },
  idle() {},
  medals: { bronze: 'Feed the whole fair', goals: [{ key: 'time', gold: 210, silver: 330 }, { key: 'hearts', gold: 0.7, silver: 0.45, more: true, pct: true, word: 'the hearts' }] },
  medalValues() { const st = G.mst; return { time: G.time, hearts: Math.min(1, st.hearts / st.total) }; },
  stats() { const st = G.mst; return `${st.served} happy customers, ${st.hearts} of ${st.total} hearts`; },
  backdrop() { return HDSDraw.back(G.mst); },
  draw() { HDSDraw.draw(G.mst); },
  drawTop() { HDSDraw.top(G.mst); },
  hud() { HDSDraw.hud(G.mst); },
  pictures() { HDSDraw.scout(G.mst); FARM.puffs(); },
  softOf(q, u) { FARM.puffOf(q, u); },
};

Object.assign(Sfx.extra, {
  hdHop(p) { this.tone(290 * (p || 1), 0.12, 'sine', 0.07, 600 * (p || 1)); }, hdLand(p) { this.noise(0.05, { f: 500 * (p || 1), vol: 0.08 }); this.tone(130 * (p || 1), 0.06, 'triangle', 0.05, 80); }, hdGrab(p) { const q = p || 1; this.tone(420 * q, 0.07, 'triangle', 0.08, 700 * q); this.noise(0.09, { f: 1800 * q, to: 900, vol: 0.09, delay: 0.04 }); }, hdThrow(p) { const q = p || 1; this.noise(0.18, { f: 900 * q, to: 2400 * q, vol: 0.08 }); this.tone(360 * q, 0.16, 'sine', 0.06, 760 * q); }, hdCatch() { this.tone(520, 0.08, 'triangle', 0.09, 780); this.tone(1040, 0.14, 'triangle', 0.05, 0, 0.07); }, hdNo() { this.tone(210, 0.1, 'triangle', 0.07, 170); this.tone(170, 0.12, 'triangle', 0.06, 130, 0.1); },
  hdYum(p) { const q = p || 1; [659, 880, 1175].forEach((f, i) => this.tone(f * q, 0.13, 'triangle', 0.065, 0, i * 0.055)); }, hdSizzle() { this.noise(0.4, { f: 5200, to: 3200, vol: 0.03 }); }, hdBell() { for (const d of [0, 0.2, 0.4]) { this.tone(1480, 0.34, 'triangle', 0.07, 0, d); this.tone(2220, 0.26, 'sine', 0.035, 0, d); } }, hdChug() { this.noise(0.1, { f: 500, to: 260, vol: 0.09 }); this.tone(84, 0.09, 'triangle', 0.08, 58); }, hdBrake() { this.tone(1500, 0.4, 'sawtooth', 0.018, 900); this.noise(0.4, { f: 2600, to: 1200, vol: 0.05 }); this.noise(0.5, { f: 6000, to: 2500, vol: 0.05, delay: 0.3 }); },
  hdCoon(p) { const q = p || 1; for (const d of [0, 0.08, 0.16]) this.tone(700 * q, 0.05, 'square', 0.022, 980 * q, d); }, hdSqueak() { this.tone(900, 0.2, 'triangle', 0.07, 1900); this.tone(1500, 0.24, 'sine', 0.05, 600, 0.12); }, hdGhost(p) { const q = p || 1; this.tone(330 * q, 0.7, 'sine', 0.07, 520 * q); this.tone(334 * q, 0.7, 'triangle', 0.03, 500 * q, 0.05); },
  hdZap() { this.noise(0.5, { f: 4200, to: 300, vol: 0.2 }); this.tone(880, 0.6, 'sawtooth', 0.06, 40); this.tone(60, 0.7, 'triangle', 0.14, 30, 0.1); }, hdPower() { this.tone(70, 0.9, 'sawtooth', 0.05, 260); [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.07, 0, 0.3 + i * 0.09)); }, hdPump(p) { const q = p || 1; this.tone(150 * q, 0.16, 'triangle', 0.13, 330 * q); this.noise(0.12, { f: 1400 * q, vol: 0.1 }); },
  hdSnap() { this.noise(0.12, { f: 3000, to: 700, vol: 0.24 }); this.tone(1200, 0.5, 'triangle', 0.06, 180, 0.1); }, hdRumble(p) { this.noise(0.2, { f: 210 * (p || 1), to: 150, vol: 0.12 }); }, hdCrash() { this.noise(0.34, { f: 2200, to: 300, vol: 0.2 }); this.tone(140, 0.2, 'square', 0.04, 56); }, hdPops() { for (let i = 0; i < 6; i++) { this.noise(0.05, { f: 2600 + i * 300, vol: 0.16, delay: i * 0.06 }); this.tone(800 + i * 90, 0.07, 'triangle', 0.05, 300, i * 0.06); } }, hdBoom() { this.tone(120, 0.7, 'sine', 0.24, 32); this.noise(0.8, { f: 1700, to: 140, vol: 0.28 }); [784, 659, 523, 392].forEach((f, i) => this.tone(f, 0.12, 'square', 0.02, 0, 0.2 + i * 0.08)); },
  hdBonk() { this.tone(320, 0.14, 'triangle', 0.14, 120); this.noise(0.05, { f: 700, vol: 0.12 }); }, hdSwish() { this.noise(0.22, { f: 500, to: 1500, vol: 0.09 }); }, hdBoing(p) { this.tone(170 * (p || 1), 0.34, 'sine', 0.14, 620 * (p || 1)); }, hdSquirt(p) { this.noise(0.13, { f: 1100 * (p || 1), to: 600, vol: 0.05 }); this.tone(170 * (p || 1), 0.1, 'sawtooth', 0.012, 120); }, hdNibble() { for (const d of [0, 0.07]) this.noise(0.04, { f: 1500, vol: 0.05, delay: d }); }, hdGrowl(p) { const q = p || 1; this.tone(110 * q, 0.7, 'sawtooth', 0.08, 70 * q); this.tone(165 * q, 0.6, 'sawtooth', 0.04, 220 * q); this.noise(0.7, { f: 500 * q, to: 200, vol: 0.14 }); },
  hdWin() { [523, 659, 784, 1047, 880, 1047, 1319, 1568].forEach((f, i) => { this.tone(f, 0.26, 'triangle', 0.08, 0, i * 0.11); this.tone(f / 2, 0.26, 'square', 0.02, 0, i * 0.11); }); }, hdWork(p) { const q = p || 1; this.tone(500 * q, 0.5, 'sine', 0.05, 1500 * q); this.noise(0.6, { f: 1400, to: 300, vol: 0.13, delay: 0.5 }); this.tone(90, 0.3, 'sine', 0.12, 40, 0.5); },
});

// the map is only its size and the two starts (js/levels/level-list.js has the rest of the level)
Object.assign(LEVELS.find(l => l.name === 'Hot Dog Stand Rush'), Land.make(HDS.COLS, HDS.ROWS, m => { m.put(26, 47, '1'); m.put(28, 47, '2'); }));
