/* Pip & Bo - Level 23-4 Pie-Eating Contest: the rules (drawing: pie-art.js, computer: js/cpu/levels/world23/).
   Versus, best of 5, five different pie rounds from noon to sunset (rebuilt December 2026).

   The buttons are the same in every round:
     ◀ ▶         slide along the table (with your face in the pie you plough through it, slowly)
     hold action  face in the pie: munch. The longer you stay the faster you eat, but you hold your breath. Come up with
                  almost none left and you catch it twice as fast (PHEW!); run out and you cough (1.1 s lost).
     ▲           spit out a cherry stone (one for every 45 points of pie, 3 at most). It bonks a face that is up; a face
                  that is in the pie is safe.
   A pie is a row of columns 5 px wide (pie.h), so it gets eaten exactly where the mouth is. st.e[k] is an eater: x, dk
   (0 up .. 1 face in the pie), air 0..1, pts, tw (its tower).

   The rounds (PIE.ROUNDS; the first to fill the tummy meter wins, or whoever ate more after 60 s):
     dunk   four pies each, one after the other
     storm  goats kick pies in from both sides: be under one with your mouth open (hold the action) and it goes down whole.
            Caught with your mouth shut it lands in your face. Hens and boots taste bad.
     giant  both stand on one huge pie and dig. The filling runs down into the holes, custard at the bottom counts more, and
            things are baked in: golden cherries, bubbles of air, chillies, and four and twenty blackbirds.
     ride   pies go past on a turning table that stops and changes its way. Your face sticks to the pie you are eating.
     tower  eat the bottom pie of your tower and it drops one down. It sways: push it straight with ◀ ▶. Topple it and it
            lands on you, and two pies go back on.
     last   (sudden death) one pie between the two of them, and the golden cherry at the bottom wins. */
'use strict';

const PIE = {
  COLS: 56, ROWS: 32, CX: 840, TY: 640, STEP: 5, REACH: 36, RATE: 44, LUNG: 2.7, REST: 0.8, RX: 410, TN: 10, TH: 30,
  // how a pie looks is in pie-art.js; here only its size, what it is worth and the colour it leaves on a face
  KIND: {
    cherry: { pts: 100, col: '#a8242e' }, blue: { pts: 100, col: '#46508a' }, custard: { pts: 90, col: '#e0b84e', soft: 1.5 }, apple: { pts: 100, col: '#d3a354' }, pumpkin: { pts: 110, col: '#c4702c' },
    lime: { pts: 100, col: '#a8b462' }, cream: { pts: 90, col: '#f0e6d0', soft: 1.6 }, gold: { pts: 220, col: '#dba63a' }, chilli: { pts: 70, col: '#b8381f' }, soap: { pts: 0, col: '#b4ced4' }, giant: { pts: 1000, col: '#a8242e', soft: 0.82 },
  },
  ROUNDS: [
    { k: 'dunk', name: 'Four Pies Each', goal: 400, scene: 'pie-noon', sc: 5.2 },
    { k: 'storm', name: 'Flying Pies', goal: 640, scene: 'farm-corn', sc: 4.6 },
    { k: 'giant', name: 'The Giant Pie', goal: 500, scene: 'pie-barn', sc: 3.4 },
    { k: 'ride', name: 'The Merry-Go-Round', goal: 600, scene: 'pie-ride', sc: 4.6 },
    { k: 'tower', name: 'Pie Towers', goal: 1000, scene: 'farm-fair', sc: 4.4 },
  ],
  LAST: { k: 'last', name: 'The Last Cherry', goal: 999, scene: 'fair-gala', sc: 5.2, up: 46 },

  // ---------- pies
  pie(kind, x, w, H, o = {}) {
    const n = Math.round(w / this.STEP), f = new Float32Array(n); let v = 0; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, s = Math.min(1, u * w / 16, (1 - u) * w / 16); f[i] = H * (0.55 + 0.45 * s) * (0.9 + 0.1 * Math.sin(u * 3.1416)); }
    const q = Object.assign({ kind, x, y: 0, w: n * this.STEP, H, n, f, h: Float32Array.from(f), z: 1, vx: 0, pts: this.KIND[kind].pts, k: -1, wob: 0, t: 0 }, o); for (let i = 0; i < n; i++) v += this.worth(q, 0, f[i]); q.v0 = v; q.left = 1; return q;
  },
  // what the filling between two heights is worth: in the giant pie the crust is dull and the custard at the bottom is best
  worth(q, a, b) { if (b <= a) return 0; if (q.kind !== 'giant') return b - a; const c = (l, h, m) => Math.max(0, Math.min(b, h) - Math.max(a, l)) * m; return c(0, 48, 1.7) + c(48, q.H - 20, 1) + c(q.H - 20, 999, 0.6); },
  col(q, x) { return Math.floor(((x - q.x) / q.z + q.w / 2) / this.STEP); },
  // how much pie is under a mouth at x (the highest column there)
  top(q, x, r = 26) { let m = 0; const a = Math.max(0, this.col(q, x - r)), b = Math.min(q.n - 1, this.col(q, x + r)); for (let i = a; i <= b; i++) m = Math.max(m, q.h[i]); return m; },
  mean(q, x, r = 22) { let m = 0, k = 0; for (let i = this.col(q, x - r), b = this.col(q, x + r); i <= b; i++) { m += i < 0 || i >= q.n ? 0 : q.h[i]; k++; } return k ? m / k : 0; },
  // a mouth at x eats deep px: what it was worth, in points
  eat(q, x, deep) {
    const r = this.REACH, a = Math.max(0, this.col(q, x - r)), b = Math.min(q.n - 1, this.col(q, x + r)); let v = 0;
    for (let i = a; i <= b; i++) { const d = (q.x + ((i + 0.5) * this.STEP - q.w / 2) * q.z - x) / r, k = 1 - d * d; if (k <= 0) continue; const h = q.h[i], g = Math.max(0, h - deep * (0.35 + 0.65 * k)), e = g < 3 ? 0 : g; v += this.worth(q, e, h); q.h[i] = e; }
    q.left = Math.max(0, q.left - v / q.v0); return v / q.v0 * q.pts;
  },
  // the giant pie's filling runs down into the holes
  flow(q, dt) { const h = q.h, k = Math.min(0.5, dt * 5); for (let i = 0; i < q.n - 1; i++) { const d = h[i] - h[i + 1], hi = Math.max(h[i], h[i + 1]), lim = hi > q.H - 24 ? 15 : hi > 60 ? 7 : 3.4; if (Math.abs(d) > lim) { const m = (Math.abs(d) - lim) * 0.5 * k * Math.sign(d); h[i] -= m; h[i + 1] += m; } } },

  // ---------- eaters
  eater(k) { return { k, x: 0, y: 0, v: 0, dk: 0, dt: 0, air: 1, stun: 0, how: '', gape: 0, ammo: 0, am: 0, spitT: 0, pts: 0, cream: [], chew: 0, fire: 0, happy: 0, phew: 0, hot: 0, hat: 0, hatV: 0, bub: 0, up0: false, mouth: 0, look: 0, tw: null, kick: 0, lie: 0 }; },
  // where the mouth is
  // big words begin low enough to rise without going behind the tummy bars at the top
  word(str, x, y, col, size) { const V = Cam.view(); FX.word(str, x, Math.max(y, V.y + V.h * 0.19 + 26 + size * 0.6), col, size); },
  mouthY(st, E) { const s = st.R.sc; return st.R.k === 'giant' ? E.y - 11 * s : this.TY - 12 * s - (st.R.up || 0) + (st.R.k === 'tower' ? 0 : E.dk * (st.R.k === 'ride' ? 28 : 44)); },
  // something sticks to the face: n blobs, more around the mouth
  smear(E, col, n = 3) {   // (round the mouth and on the cheeks: the eyes and the mouth itself stay free, a whole pie in the face reaches one brow)
    for (let i = 0; i < Math.min(n, 9); i++) { const a = -0.5 + Math.random() * 4.1, high = n > 8 && i > 5, r = 1 + Math.random(); E.cream.push(high ? { x: (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 3), y: -20 + Math.random() * 3, r: r * 0.9, col, t: 0, v: 0.5 } : { x: Math.cos(a) * (6 + Math.random() * 3.4), y: -7.6 + Math.sin(a) * (3.4 + Math.random() * 1.2), r, col, t: 0, v: 0.1 + Math.random() * 0.25 }); } while (E.cream.length > 15) E.cream.shift();
  },
  bonk(st, E, how, t) {
    if ((E.stun > 0.25 && how !== 'choke') || (how === 'bonk' && E.safe > 0)) return false; const y = this.mouthY(st, E); E.stun = t; E.how = how; E.st0 = t; E.dt = 0; E.gape = 0; if (!E.hat) E.hatV = -300; st.stat.oops[E.k]++; rumble(E.k, 0.5, 0.4, 180);
    const W = { choke: ['PFFFT!', '#ffffff'], bonk: ['BONK!', '#fff0c0'], splat: ['SPLAT!', '#f3e9d4'], yuck: ['YUCK!', '#c8f08a'], birds: ['TWEET! TWEET!', '#ffffff'], toast: ['TOASTED!', '#ffb04a'], bubble: ['BLUB... BLUB...', '#dff4ff'], fall: ['CRASH!', '#ffd23f'] }[how]; if (W && !(st.won >= 0)) PIE.word(W[0], E.x, y - 118, W[1], how === 'fall' ? 46 : 34); return true;
  },
  // points for eater E
  gain(st, E, v) { E.pts += v; st.stat.pie[E.k] += v; E.am += v * (st.R.k === 'storm' ? 0.3 : 1); while (E.am >= 45) { E.am -= 45; if (E.ammo < 3) E.ammo++; } },

  // ---------- one eater for one tick; free: nobody is playing (before the start, after the end)
  step(st, E, dt, free) {
    const p = G.players[E.k], o = st.e[1 - E.k], R = st.R, i = p.input, tower = R.k === 'tower', ys = this.mouthY(st, E);
    E.safe = E.stun > 0 ? 0.8 : Math.max(0, (E.safe || 0) - dt); for (const f of ['stun', 'fire', 'happy', 'phew', 'spitT', 'hot', 'bub', 'kick']) E[f] = Math.max(0, E[f] - dt); E.mouth = Math.max(0, E.mouth - dt * 3);
    E.hatV += 1500 * dt; E.hat = Math.min(0, E.hat + E.hatV * dt); if (E.hat === 0) E.hatV = Math.min(0, E.hatV);
    for (const b of E.cream) { b.t += dt; if (b.t > 0.6) { b.y += b.v * dt; b.r -= dt * 0.05; } } E.cream = E.cream.filter(b => b.r > 0.5 && b.y < 0.5);
    const ok = !free && E.stun <= 0, dir = ok ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0, up = ok && !!(i.jump || i.up), hold = ok && !!i.act, spit = up && !E.up0; E.up0 = up; E.dir = dir;
    // hold the action: the face goes into whatever pie is under it. With nothing there (or a pie flying in) the mouth opens wide
    const q = tower ? E.tw && !E.tw.fall && E.tw.n > 0 && E.tw : this.under(st, E), inc = R.k === 'storm' && E.dk < 0.4 && st.fl.some(f => !f.done && f.T - f.t < 0.75 && Math.abs(f.x - E.x) < 130), dunk = hold && !!q && !inc && (E.dk > 0.05 || E.air > 0.1);
    E.dk = clamp(E.dk + (dunk ? dt / 0.12 : -dt / 0.13), 0, 1); E.gape += ((hold && !dunk && E.dk < 0.3 ? 1 : 0) - E.gape) * Math.min(1, dt * 22);
    if (dunk && E.dk >= 0.8) {
      if (!E.dt) { Sfx.play('pieDunk', E.k ? 0.88 : 1); const K = this.KIND[tower ? 'cream' : q.kind]; FX.shards(E.x, ys + 10, 7, [K.col, '#c58d4a', '#f3e9d4'], 260); Cam.kick(0, 2.5); }
      E.dt += dt; st.stat.long[E.k] = Math.max(st.stat.long[E.k], E.dt); E.chew += dt * 13; const k = (1 + Math.min(1, E.dt / 2) * 1.1) * (st.goT || 1); let v = 0, kind = q.kind;
      if (tower) { q.bite += dt * k / 2.2; v = dt * k / 2.2 * 100; kind = this.towerKind(q.n - 1 + (q.off || 0)); if (q.bite >= 1) this.drop(st, E); } else { v = this.eat(q, E.x, this.RATE * k * (this.KIND[kind].soft || 1) * dt); q.wob = 1; if (q.kind === 'giant') this.dig(st, E, q); if (kind === 'chilli') { E.hot += dt * 2; if (q.left < 0.35 && !q.used) { q.used = 1; this.flame(st, E); } } if (kind === 'soap' && E.dt > 0.3) { E.bub = 2.2; this.smear(E, '#cfe0e2', 6); this.bonk(st, E, 'bubble', 1.3); Sfx.play('pieBubble'); } }
      E.col = this.KIND[kind].col; this.gain(st, E, v); E.eatT = (E.eatT || 0) - dt; if (E.eatT <= 0) { E.eatT = 0.11; E.jaw = !E.jaw; Sfx.play('pieMunch', (E.k ? 0.85 : 1.05) + Math.random() * 0.2); FX.shards(E.x + (Math.random() - 0.5) * 50, ys - 6, 2, [E.col, '#c58d4a', '#f3e9d4'], 200); if (Math.random() < 0.5) this.smear(E, Math.random() < 0.4 ? '#f3e9d4' : E.col, 1); }
      E.air -= dt / this.LUNG; if (E.air < 0.25 && E.air > 0) { E.warn = (E.warn || 0) - dt; if (E.warn <= 0) { E.warn = 0.16; Sfx.play('pieLow', 1 + (0.25 - E.air) * 2); } }
      if (E.air <= 0) { E.air = 0; this.smear(E, E.col, 8); this.bonk(st, E, 'choke', 1.1); Sfx.play('pieChoke', E.k ? 0.85 : 1); FX.shards(E.x, ys - 20, 22, [E.col, '#f3e9d4', '#c58d4a'], 520); fxShake(0.1); }
    } else {
      if (E.dt > 0.25 && E.stun <= 0) { this.smear(E, E.col || '#f3e9d4', 2 + Math.min(4, Math.floor(E.dt * 1.6))); if (E.air < 0.24) { E.phew = 0.9; E.happy = 0.8; Sfx.play('piePhew', E.k ? 0.85 : 1); PIE.word('PHEW!', E.x, ys - 116, E.k ? '#a8d4ff' : '#ffc890', 30); } else Sfx.play('pieUp', E.k ? 0.85 : 1); }
      E.dt = 0; if (E.gape > 0.6) { E.air -= dt / 3.6; if (E.air <= 0) { E.air = 0.05; this.bonk(st, E, 'choke', 0.9); Sfx.play('pieChoke', E.k ? 0.85 : 1); } } else if (E.dk < 0.5) E.air = Math.min(1, E.air + dt / this.REST * (E.phew > 0 ? 2 : 1) * (E.stun > 0 ? 1.3 : 1));
    }
    if (spit && E.dk < 0.35 && E.spitT <= 0) { if (E.ammo > 0) { E.ammo--; E.spitT = 0.35; E.mouth = 1; const d = o.x > E.x ? 1 : -1; st.shots.push({ x: E.x + d * 44, y: ys, vx: d * 860, vy: -46, k: E.k, t: 0 }); Sfx.play('pieSpit', E.k ? 0.85 : 1); } else { E.spitT = 0.25; E.mouth = 0.5; Sfx.play('pieDry', E.k ? 0.85 : 1); } }
    // chilli breath: a jet of fire at the other
    if (E.fire > 0) { const d = o.x > E.x ? 1 : -1; if (o.dk < 0.5 && Math.abs(o.x - E.x) < 380 && Math.abs(this.mouthY(st, o) - ys) < 90 && o.stun <= 0 && E.fire < 1.1) { o.soot = 3.4; this.bonk(st, o, 'toast', 0.9); Sfx.play('pieToast'); FX.smoke(o.x, this.mouthY(st, o) - 60, 8); } E.look = d; }
    // along the table
    if (tower) { E.v = 0; return; }
    const face = E.dk > 0.3, top = face ? 118 : E.gape > 0.5 ? 190 : 400, carry = face && q ? q.vx : 0; E.v += clamp(dir * top - E.v, -2600 * dt, 2600 * dt); E.x = clamp(E.x + (E.v + carry) * dt, E.lo, E.hi); E.look += ((dir || (face ? 0 : (o.x > E.x ? 0.35 : -0.35))) - E.look) * Math.min(1, dt * 9);
    if (R.k === 'giant') { const g = this.TY - this.mean(st.pies[0], E.x); E.y += (g - E.y) * Math.min(1, dt * 16); }
  },
  // the pie under a face (each has their own in the first round)
  under(st, E) { let b = null, m = 3; for (const q of st.pies) { if ((q.k >= 0 && q.k !== E.k) || q.slide || q.back) continue; const h = this.top(q, E.x); if (h > m) { m = h; b = q; } } return b; },
  flame(st, E) { E.fire = 1.35; E.hot = 0; Sfx.play('pieFire'); PIE.word('HOT! HOT! HOT!', E.x, this.mouthY(st, E) - 118, '#ff9a3c', 34); fxShake(0.08); },

  // ---------- what is baked into the giant pie
  dig(st, E, q) {
    for (const s of st.bake) { if (s.got) continue; const h = this.mean(q, s.x, 12); if (h > s.y + (s.k === 'birds' ? 0 : 12)) continue; if (Math.abs(s.x - E.x) > 52) continue; s.got = 0.001; const y = this.TY - s.y;
      if (s.k === 'gold') { this.gain(st, E, 40); E.happy = 1; Sfx.play('pieGold'); PIE.word('+40', s.x, y - 60, '#ffd23f', 34); FX.sparks(s.x, y, 16, '#ffe27a'); st.stat.gold[E.k]++; } else if (s.k === 'air') { E.air = Math.min(1, E.air + 0.7); Sfx.play('pieAir'); FX.bubbles(s.x, y, 14); PIE.word('AIR!', s.x, y - 60, '#dff4ff', 26); } else if (s.k === 'chilli') { this.gain(st, E, 10); this.flame(st, E); } else if (s.k === 'duck') { this.gain(st, E, 15); Sfx.play('pieDuck'); PIE.word('QUACK?', s.x, y - 60, '#ffe04a', 30); st.toys.push({ k: 'duck', x: s.x, y, vx: (Math.random() - 0.5) * 300, vy: -720, r: 0, t: 0 }); }
      else if (s.k === 'birds') { Sfx.play('pieBirds'); for (let i = 0; i < 6; i++) st.toys.push({ k: 'bird', x: s.x + (i - 2.5) * 12, y: y - 10, vx: (i - 2.5) * 110 + (Math.random() - 0.5) * 90, vy: -260 - Math.random() * 240, t: Math.random(), r: 0, hat: i === 2 ? E.k : -1 }); FX.shards(s.x, y, 22, ['#c58d4a', '#d8943c', '#fff0c8'], 520); this.bonk(st, E, 'birds', 0.75); E.nohat = 3.2; fxShake(0.1); } }
  },

  // ---------- towers
  towerKind(i) { return i <= 0 ? 'gold' : ['cherry', 'lime', 'cream', 'blue', 'pumpkin', 'custard', 'apple'][i % 7]; },
  drop(st, E) { const T = E.tw; T.n--; T.bite = 0; T.jolt = 1; T.fallY = this.TH; st.toys.push({ k: 'tin', x: T.x, y: this.TY - 24, vx: (E.k ? -1 : 1) * (170 + Math.random() * 90), vy: -300 - Math.random() * 90, r: 0, vr: (E.k ? -1 : 1) * 7, t: 0 }); T.om += (Math.random() < 0.5 ? -1 : 1) * (0.24 + Math.random() * 0.2); Sfx.play('pieDrop', 1.4 - T.n * 0.05); Cam.kick(0, 6); FX.dust(T.x, this.TY - 26, 0, 6, 'rgba(255,240,210,0.7)'); this.smear(E, '#f3e9d4', 3); if (T.n > 0) PIE.word(T.n === 1 ? 'THE GOLDEN PIE!' : `${T.n} left`, T.x, this.TY - 90 - T.n * this.TH, T.n === 1 ? '#ffd23f' : '#fff4dc', T.n === 1 ? 32 : 22); },
  tower(st, E, dt, free) {
    const T = E.tw; T.jolt = Math.max(0, T.jolt - dt * 3); T.fallY = Math.max(0, T.fallY - dt * 260); if (T.fall) { T.fall += dt; if (T.fall > 1.5 && !free) { T.fall = 0; T.up = 0.6; T.th = T.om = 0; Sfx.play('pieStack'); } return; } T.up = Math.max(0, (T.up || 0) - dt); if (T.n <= 0) return;
    const h = 0.45 + T.n / this.TN * 0.55, push = E.stun > 0 || free ? 0 : E.dir || 0, wind = Math.sin(st.rt * 1.7 + E.k * 2.4) * 0.1 + Math.sin(st.rt * 0.9 + E.k) * 0.08; T.push = push; const firm = 1 - 0.2 * Math.min(3, T.falls || 0); /* (squashed pies stand firmer: every tower that fell makes the next one easier) */ T.om += (T.th * 2.6 * h * firm + wind * firm * (1 + st.rt / 40) + push * (E.dk > 0.4 ? 0.7 : 2.7) - T.om * 1.15) * dt; T.th += T.om * dt; if (free) { T.th *= 1 - dt; T.om *= 1 - dt * 2; }
    if (T.creak !== (Math.abs(T.th) > 0.24)) { T.creak = Math.abs(T.th) > 0.24; if (T.creak) Sfx.play('pieCreak'); }
    if (Math.abs(T.th) > 0.46) { const n = T.n; T.fall = 0.001; T.falls = (T.falls || 0) + 1; Sfx.play('pieCrash'); fxShake(0.24); hitStop(0.06); for (let i = 0; i < n; i++) st.toys.push({ k: 'pie', kind: this.towerKind(i), x: T.x + T.th * (n - i) * this.TH, y: this.TY - 40 - (n - i) * this.TH, vx: Math.sign(T.th) * (60 + (n - i) * 30) + (Math.random() - 0.5) * 80 + (E.x - T.x) * 0.9, vy: -60 - Math.random() * 120, r: T.th, vr: Math.sign(T.th) * (1 + Math.random() * 4), t: 0, to: E }); T.n = Math.min(this.TN, n + 2); E.pts = Math.min(E.pts, (this.TN - T.n) * 100); T.bite = 0; E.stun = 0; this.smear(E, '#f3e9d4', 14); this.bonk(st, E, 'fall', 1.5); }
  },

  // ---------- pies in the air
  LAUNCH: 530, FROM: 478, HIGH: 430, // the goats' planks, and where a pie leaves them
  fly(st) { const n = st.fn++, bad = n > 3 && (n % 7 === 5 ? 'hen' : n % 7 === 2 ? 'boot' : ''), kind = bad || (n % 9 === 4 ? 'gold' : n % 9 === 7 ? 'chilli' : ['cherry', 'cream', 'blue', 'lime', 'custard'][n % 5]), s = n & 1 ? 1 : -1; let x; do x = this.CX + (Math.random() - 0.5) * 760; while (st.lx !== undefined && Math.abs(x - st.lx) < 130); st.lx = x; st.fl.push({ kind, bad: !!bad, s, x, x0: this.CX + s * this.FROM, t: 0, T: 1.75 + Math.random() * 0.25, n }); st.goat[s > 0 ? 1 : 0] = 0.001; Sfx.play('pieFling', 0.9 + Math.random() * 0.25); },
  at(st, f) { const u = f.t / f.T, y1 = this.TY - 12 * st.R.sc; return { x: f.x0 + (f.x - f.x0) * u, y: this.TY - 60 + (y1 - this.TY + 60) * u - Math.sin(Math.min(1, u) * 3.1416) * this.HIGH * (0.9 + (f.n % 3) * 0.12), r: f.t * (f.s > 0 ? -5 : 5) }; },
  land(st, f) {
    f.done = 1; const E = st.e.slice().sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)), open = E.find(e => e.gape > 0.55 && e.stun <= 0 && Math.abs(e.x - f.x) < 60), y = this.TY - 12 * st.R.sc, col = f.bad ? '#fff' : this.KIND[f.kind].col;
    if (open) { const e = open; e.gape = 0; e.mouth = 1; if (f.bad) { e.stuck = { k: f.kind, t: 0 }; this.bonk(st, e, 'yuck', 1); Sfx.play(f.kind === 'hen' ? 'pieHen' : 'pieBoot'); return; } const v = f.kind === 'gold' ? 150 : f.kind === 'chilli' ? 40 : 62; this.gain(st, e, v); e.happy = 0.9; e.gulp = 0.5; st.stat.gulps[e.k]++; e.row = (e.row || 0) + 1; Sfx.play('pieGulp', (e.k ? 0.85 : 1) * (1 + Math.min(4, e.row) * 0.06)); PIE.word(f.kind === 'gold' ? 'GOLDEN GULP!' : e.row > 2 ? `GULP x${e.row}!` : 'GULP!', e.x, y - 118, f.kind === 'gold' ? '#ffd23f' : e.k ? '#a8d4ff' : '#ffc890', f.kind === 'gold' ? 42 : 30); this.smear(e, col, 2); FX.shards(e.x, y, 8, [col, '#c58d4a'], 260); if (f.kind === 'chilli') this.flame(st, e); if (f.kind === 'gold') { hitStop(0.05); FX.sparks(e.x, y, 20, '#ffe27a'); } return; }
    const hit = E.find(e => Math.abs(e.x - f.x) < 38 && e.stun <= 0); if (hit) { hit.row = 0; if (f.bad) { this.bonk(st, hit, 'bonk', 0.6); Sfx.play(f.kind === 'hen' ? 'pieHen' : 'pieBoot'); st.toys.push({ k: f.kind, x: f.x, y: y - 40, vx: (Math.random() - 0.5) * 400, vy: -420, r: 0, vr: 5, t: 0 }); } else { this.smear(hit, col, 9); this.smear(hit, '#f3e9d4', 5); this.bonk(st, hit, 'splat', 0.9); Sfx.play('pieSplat'); hitStop(0.04); FX.shards(f.x, y, 20, [col, '#f3e9d4', '#c58d4a'], 480); fxShake(0.08); } return; }
    if (f.bad) { st.toys.push({ k: f.kind, x: f.x, y: this.TY - 20, vx: (Math.random() - 0.5) * 260, vy: -380, r: 0, vr: 5, t: 0 }); Sfx.play(f.kind === 'hen' ? 'pieHen' : 'pieBoot'); return; } // on the table: still good for a few bites
    Sfx.play('pieFlop'); FX.shards(f.x, this.TY - 10, 10, [col, '#c58d4a'], 260); const q = this.pie(f.kind, f.x, 130, 30, { pts: f.kind === 'gold' ? 90 : 36, flop: 1, life: 6 }); q.wob = 2; st.pies = st.pies.filter(z => Math.abs(z.x - q.x) > 100); st.pies.push(q);
  },

  // ---------- the turning table: pies on a ring; only those in front can be eaten
  ring(st, dt) {
    const G0 = st.ring; G0.t += dt; if (G0.turn > 0) { G0.turn -= dt; if (G0.turn <= 0) { G0.dir *= -1; G0.t = 0; Sfx.play('pieBell'); } } else if (G0.t > 8.5) { G0.turn = 0.9; Sfx.play('pieBell'); PIE.word('OTHER WAY!', this.CX + 215, this.TY - 232, '#ffe27a', 34); } const w = (0.42 + Math.min(0.16, st.rt * 0.005)) * G0.dir * (G0.turn > 0 ? Math.max(0, G0.turn - 0.4) * 2 : Math.min(1, G0.t * 2 + 0.05)); G0.w += (w - G0.w) * Math.min(1, dt * 5); G0.a += G0.w * dt;
    for (const q of st.pies) { const a = q.a + G0.a, s = Math.sin(a); q.vx = -Math.sin(a) * this.RX * G0.w; q.x = this.CX + Math.cos(a) * this.RX; q.s = s; q.y = (s - 1) * 74; q.z = 0.74 + 0.26 * s; q.back = s < 0.42; if (s > 0.9 && q.kind === 'soap') q.used = 1; /* (a soap that nobody fell for leaves too, or in the end there would be nothing but soap) */ if (s < -0.5 && (q.left < 0.2 || q.used)) { const k = st.fresh++; Object.assign(q, this.pie(['blue', 'cherry', 'soap', 'custard', 'gold', 'lime', 'chilli', 'cream', 'soap', 'apple'][k % 10], q.x, 170, 46, { a: q.a, back: true, s, z: q.z, y: q.y }), { used: 0 }); } }
  },
};

MODES.pieeat = {
  setup(st) { Object.assign(st, { rt: 0, wt: 0, e: [PIE.eater(0), PIE.eater(1)], pies: [], shots: [], fl: [], toys: [], bake: [], goat: [0, 0], fn: 0, fresh: 0, R: PIE.ROUNDS[0], cheer: 0, stat: { pie: [0, 0], oops: [0, 0], long: [0, 0], stones: [0, 0], gulps: [0, 0], gold: [0, 0] } }); this.round(st, PIE.ROUNDS[0]); this.pose(st); this.frame(st, 0); Cam.cx = Cam.shot.x + Cam.shot.w / 2; Cam.cy = Cam.shot.y + Cam.shot.h / 2; },
  resetRound(n, info) { const st = G.mst; this.round(st, info.suddenDeath ? PIE.LAST : PIE.ROUNDS[(n - 1) % PIE.ROUNDS.length]); this.pose(st); st.cur = info.first ? 1 : 0; },
  roundLines() { const R = G.mst.R; return R ? [R.name, R.sub] : null; },
  go() { Sfx.play('pieCheer'); },
  round(st, R) {
    const P = PIE, CX = P.CX; st.R = R; st.rt = 0; st.pies = []; st.shots = []; st.fl = []; st.toys = []; st.bake = []; st.goat = [0, 0]; st.fn = 0; st.ft = 0.5; st.lx = undefined; st.won = -1; st.wt = 0; st.gag = 0; st.past = null;
    st.e = [0, 1].map(k => { const c = st.e[k].cream, E = P.eater(k), s = k ? 1 : -1; E.cream = c.slice(-6); E.lo = CX - 400; E.hi = CX + 400; E.x = CX + s * 215; E.y = P.TY;
      if (R.k === 'dunk') { E.lo = E.x - 125; E.hi = E.x + 125; E.pi = 0; st.pies.push(P.pie('cherry', E.x, 214, 50, { k })); } else if (R.k === 'tower') { E.x = CX + s * 322; E.tw = { x: CX + s * 218, n: P.TN, th: 0, om: 0, bite: 0, jolt: 0, fallY: 0, fall: 0 }; E.look = -s; } else if (R.k === 'giant') { E.x = CX + s * 230; E.y = P.TY - 148; } return E; });
    if (R.k === 'giant') { st.pies.push(P.pie('giant', CX, 860, 150)); const R1 = Brush.rng(41 + G.match.round * 7 + st.fresh++), S = (k, y, n) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let j = 0; j < 40; j++) { const x = CX + s * R1(40, 380); if (st.bake.every(b => Math.abs(b.x - x) > 34)) { st.bake.push({ k, x, y: y + R1(-12, 12), got: 0, r: R1(-0.5, 0.5) }); break; } } }; S('birds', 134, 1); S('gold', 34, 2); S('air', 78, 1); S('chilli', 70, 1); S('duck', 90, 1); }
    if (R.k === 'ride') { st.e.forEach((E, k) => { E.lo = CX - 280; E.hi = CX + 280; E.x = CX + (k ? 150 : -150); }); const d = Math.random() < 0.5 ? 1 : -1; st.ring = { a: 0, w: 0.4 * d, dir: d, t: 4, turn: 0 }; ['cherry', 'cream', 'blue', 'soap', 'apple', 'gold', 'lime', 'chilli'].forEach((k, i) => st.pies.push(P.pie(k, 0, 170, 46, { a: i / 8 * 6.2832 }))); P.ring(st, 0.001); }
    if (R.k === 'last') { st.pies.push(P.pie('cherry', CX, 420, 92, { pts: 0 })); st.bake = [{ k: 'last', x: CX, y: 20, got: 0 }]; st.e.forEach((E, k) => { E.x = CX + (k ? 280 : -280); }); }
  },
  // the two players stand where their eaters are (the framework aims its confetti there)
  pose(st) { st.e.forEach((E, k) => { const p = G.players[k]; p.x = E.x - p.w / 2; p.y = (st.R.k === 'giant' ? E.y : PIE.TY) - 100; p.vx = p.vy = 0; p.grounded = true; }); },
  // the camera: both of them, closer near the end, and the winner's messy face when the round is over
  frame(st, dt) {
    const P = PIE, k = st.R.k, m = G.match, e = st.e; let cx = P.CX, top = P.TY - 335, w = 960; if (k === 'storm') { w = 1250; top = P.TY - 490; } else if (k === 'giant') { w = 1040; top = P.TY - 400; } else if (k === 'ride') { w = 1010; top = P.TY - 345; } else if (k === 'tower') { w = 1010; top = P.TY - 415; }
    if (k === 'storm') cx += clamp((e[0].x + e[1].x) / 2 - P.CX, -200, 200) * 0.22; else { const best = Math.max(e[0].pts, e[1].pts) / st.R.goal, z = clamp((best - 0.7) / 0.3, 0, 1) * 0.07; w *= 1 - z; top += w * 0.5625 * z * 0.75; cx += clamp((e[0].x + e[1].x) / 2 - P.CX, -90, 90) * 0.4 + Math.sin(st.wt * 0.31) * 8; }
    if (m && m.phase === 'ready' && m.t < 0.9) { const u = 1 - m.t / 0.9; w += 260 * u * u; top -= 150 * u * u; } let h = w * 0.5625;
    // the end: both faces close, above the banner
    if (m && (m.phase === 'end' || m.phase === 'over') && st.won >= 0 && m.t > 0.3) { const E = e[st.won], d = Math.abs(e[0].x - e[1].x), y = P.mouthY(st, E); if (d > 280) { cx = (e[0].x + e[1].x) / 2; w = clamp(d * 1.75, 640, 1080); } else { w = 660; cx = (e[0].x + e[1].x) / 2; } h = w * 0.5625; top = y - h * (k === 'giant' ? 0.5 : 0.56); }
    const s = Cam.shot; const q = { x: cx - w / 2, y: top, w, h, t: 1 }; if (s && dt) { const u = Math.min(1, dt * 5); for (const f of ['x', 'y', 'w', 'h']) q[f] = s[f] + (q[f] - s[f]) * u; } Cam.shot = q;
  },
  // everything that moves by itself
  world(st, dt) {
    const P = PIE; st.rt += dt; st.wt += dt; st.cheer = Math.max(0, st.cheer - dt * 0.7); st.cur = Math.min(1, (st.cur || 0) + dt * 1.6); for (const q of st.pies) { q.wob = Math.max(0, q.wob - dt * 4); q.t += dt; if (q.slide) { q.slide = Math.max(0, q.slide - dt / 0.42); } if (q.life !== undefined) q.life -= dt; } st.pies = st.pies.filter(q => !(q.life <= 0 || (q.flop && q.left < 0.08))); for (const k of [0, 1]) if (st.goat[k]) { st.goat[k] += dt; if (st.goat[k] > 0.7) st.goat[k] = 0; } for (const E of st.e) { E.soot = Math.max(0, (E.soot || 0) - dt); E.gulp = Math.max(0, (E.gulp || 0) - dt); E.nohat = Math.max(0, (E.nohat || 0) - dt); if (E.stuck && (E.stuck.t += dt) > 0.75) { st.toys.push({ k: E.stuck.k, x: E.x, y: P.mouthY(st, E), vx: (E.k ? -1 : 1) * 320, vy: -460, r: 0, vr: 6, t: 0 }); E.stuck = null; } if (E.bub > 0 && Math.random() < dt * 14) FX.bubbles(E.x + (Math.random() - 0.5) * 30, P.mouthY(st, E), 1); }
    for (const s of st.bake) if (s.got) s.got += dt;
    for (const o of st.toys) { o.t += dt; if (o.k === 'bird') { o.vy -= 60 * dt; o.x += (o.vx + Math.sin(o.t * 5) * 40) * dt; o.y += o.vy * dt; } else { o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += (o.vr || 0) * dt; if (o.to && !o.hit && o.y > P.TY - 120) { o.hit = 1; o.vx *= 0.4; o.vy = -120 - Math.random() * 160; FX.shards(o.x, o.y, 6, [P.KIND[o.kind].col, '#f3e9d4', '#c58d4a'], 340); Sfx.play('pieFlop', 0.8 + Math.random() * 0.5); } } } st.toys = st.toys.filter(o => o.t < 4 && o.y < P.TY + 420 && o.y > -200);
  },
  shots(st, dt) {
    const P = PIE; for (const s of st.shots) { s.t += dt; s.vy += 150 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const o = st.e[1 - s.k]; if (!s.hit && Math.abs(s.x - o.x) < 48 && Math.abs(s.y - P.mouthY(st, o)) < 60) { if (o.dk < 0.45) { s.hit = 1; s.vx *= -0.25; s.vy = -330; if (P.bonk(st, o, 'bonk', 0.6)) { st.stat.stones[s.k]++; Sfx.play('pieBonk'); st.e[s.k].happy = 0.8; hitStop(0.04); FX.flash(o.x - Math.sign(s.vx) * -20, s.y, 26); } } else if (!s.by) { s.by = 1; Sfx.play('pieWhoosh'); } } if (o.tw && !s.hit && !s.tk && !o.tw.fall && Math.abs(s.x - o.tw.x) < 50) { s.tk = 1; s.hit = 1; o.tw.om += Math.sign(s.vx) * 0.5; o.tw.jolt = 1; Sfx.play('pieBonk'); st.stat.stones[s.k]++; PIE.word('WOBBLE!', o.tw.x, P.TY - 80 - o.tw.n * P.TH, '#fff0c0', 26); s.vx *= -0.2; s.vy = -260; } } st.shots = st.shots.filter(s => s.t < 2 && s.y < P.TY + 200);
  },
  step(dt) {
    const st = G.mst, P = PIE, R = st.R, e = st.e; this.world(st, dt); if (R.k === 'ride') P.ring(st, dt);
    for (const E of e) { P.step(st, E, dt, false); if (E.tw) P.tower(st, E, dt, false); }
    if (R.k !== 'dunk' && R.k !== 'tower') this.shoulder(st, dt);
    this.shots(st, dt);
    if (R.k === 'dunk') for (const E of e) { const q = st.pies.find(z => z.k === E.k); if (q.left < 0.045 && !q.slide) { E.pts = Math.max(E.pts, ++E.pi * 100); if (E.pi < 4) { E.dk = Math.min(E.dk, 0.4); E.happy = 0.7; Sfx.play('piePlate', 1 + E.pi * 0.12); PIE.word(['', 'CLEAN PLATE!', 'TWO DOWN!', 'LAST PIE!'][E.pi], E.x, P.TY - 178, E.k ? '#a8d4ff' : '#ffc890', 32); st.pies[st.pies.indexOf(q)] = P.pie(['cherry', 'blue', 'custard', 'pumpkin'][E.pi], q.x, 214, 50, { k: E.k, slide: 1 }); st.cheer = 1; } } }
    if (R.k === 'giant') { P.flow(st.pies[0], dt); P.flow(st.pies[0], dt); }
    if (R.k === 'storm') { st.ft -= dt; if (st.ft <= 0) { P.fly(st); st.ft = Math.max(0.58, 1 - st.rt * 0.018); } for (const f of st.fl) { f.t += dt; if (f.t >= f.T && !f.done) P.land(st, f); } st.fl = st.fl.filter(f => !f.done); }
    if (R.k === 'last') { const q = st.pies[0], s = st.bake[0]; P.flow(q, dt); if (P.mean(q, s.x, 10) < s.y + 14) { const E = e.filter(z => z.dk > 0.5).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]; if (E && Math.abs(E.x - s.x) < 60) { s.got = 0.001; E.pts = 1000; } } }
    // is anyone full?
    const full = e.filter(E => E.pts >= R.goal - 0.01 || (E.tw && E.tw.n <= 0)), out = R.k === 'giant' && st.pies[0].left < 0.03; if (full.length || out) { const w = full.length === 1 ? full[0].k : Math.abs(e[0].pts - e[1].pts) < 0.5 ? -1 : e[0].pts > e[1].pts ? 0 : 1; this.end(st, w, ''); } this.pose(st); this.frame(st, dt);
  },
  // two at one table: they bump into each other, and whoever keeps on pushing squeezes past behind the other's back after half a second.
  // (nobody can shut the other in at the end of the table)
  shoulder(st, dt) {
    const [a, b] = st.e, need = st.R.sc * 22, d = b.x - a.x, s = d < 0 ? -1 : 1, touch = Math.abs(d) < need + 3; st.shT = Math.max(0, (st.shT || 0) - dt);
    if (st.past) { st.past.t -= dt; const E = st.past.E, o = st.e[1 - E.k], n = (o.x - E.x) * st.past.s; if (E.stun > 0 || E.dk > 0.5 || st.past.t <= 0 || n <= -need || (E.dir && E.dir !== st.past.s)) st.past = null; else return; }
    for (const E of st.e) { const w = E.k ? -s : s; E.lean = touch && E.dir === w && E.dk < 0.3 && E.stun <= 0 ? (E.lean || 0) + dt : 0; if (E.lean > 0.5) { E.lean = 0; st.past = { E, s: w, t: 0.9 }; Sfx.play('pieShove'); return; } }
    if (Math.abs(d) >= need) return; const m = Math.min(need - Math.abs(d), 700 * dt), ka = a.dk > 0.5 ? 0.25 : 1, kb = b.dk > 0.5 ? 0.25 : 1; a.x = clamp(a.x - s * m * ka / (ka + kb), a.lo, a.hi); b.x = clamp(b.x + s * m * kb / (ka + kb), b.lo, b.hi);
    if (!(st.shT > 0) && Math.abs(a.v - b.v) > 200) { st.shT = 0.5; Sfx.play('pieShove'); FX.dust((a.x + b.x) / 2, PIE.TY - 40, 0, 4); }
  },
  end(st, w, why) {
    const E = st.e, gap = Math.abs(E[0].pts - E[1].pts) / st.R.goal; st.won = w; st.cheer = 1.6; st.gag = 0; PIEDraw.hush(); if (w >= 0) { hitStop(0.08); Sfx.play('pieBurp', w ? 0.8 : 1); E[w].happy = 9; E[w].stun = 0; E[w].air = 1; }
    matchRoundEnd(w, why || (w < 0 ? 'Two full tummies!' : st.R.k === 'last' ? 'The golden cherry!' : gap < 0.06 ? 'Ahead by a crumb!' : st.R.k === 'tower' ? 'Down to the golden pie!' : gap < 0.3 ? 'The fullest tummy!' : 'What an appetite!'));
  },
  timeUp() { const st = G.mst, e = st.e, d = e[0].pts - e[1].pts; PIEDraw.hush(); st.won = Math.abs(d) < 3 ? -1 : d > 0 ? 0 : 1; st.gag = 0; st.cheer = 1.4; if (st.won >= 0) e[st.won].happy = 9; return st.won < 0 ? -1 : { winner: st.won, reason: 'Time! ' + NAMES[st.won] + ' ate more.' }; },
  tiebreak() { const p = G.mst.stat.pie; return p[0] > p[1] ? 0 : p[1] > p[0] ? 1 : -1; },
  // before the start and after the end; the loser gets one more pie, from the crowd
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.e) return; PIEDraw.hold(st, dt); const rt = st.rt; this.world(st, dt); const end = m && (m.phase === 'end' || m.phase === 'over'); if (!end) st.rt = rt; for (const E of st.e) { PIE.step(st, E, dt, true); if (E.tw) PIE.tower(st, E, dt, true); }
    if (end && st.won >= 0) { st.gag += dt; const L = st.e[1 - st.won], Wn = st.e[st.won], need = st.R.sc * 25, d = L.x - Wn.x, s = d < 0 || (d === 0 && !L.k) ? -1 : 1; if (Math.abs(d) < need && st.R.k !== 'tower') { const v = 300 * dt; L.x = clamp(L.x + s * v, L.lo, L.hi); Wn.x = clamp(Wn.x - s * v * 0.5, Wn.lo, Wn.hi); } // (nobody stands in front of the winner)
      if (st.gag - dt < 0.34 && st.gag >= 0.34) Sfx.play('pieFling'); if (st.gag - dt < 0.86 && st.gag >= 0.86) { L.stun = 0; PIE.smear(L, '#f3e9d4', 16); PIE.bonk(st, L, 'splat', 4); Sfx.play('pieSplat'); FX.shards(L.x, PIE.mouthY(st, L), 26, ['#f3e9d4', '#e0b84e', '#c58d4a'], 520); fxShake(0.08); } }
    this.shots(st, dt); this.pose(st); this.frame(st, dt);
  },
  tagSpot(id) { const st = G.mst, E = st && st.e && st.e[id], p = G.players[id]; return E ? { x: E.x - p.w / 2, y: PIE.mouthY(st, E) - st.R.sc * (id ? 19 : 25) } : { x: p.x, y: p.y }; }, // (the name before a round: over the hat, not on it)
  stats() { const s = G.mst.stat; return [{ label: 'Pies eaten', values: s.pie.map(v => (v / 100).toFixed(Math.min(...s.pie) < 1000 ? 1 : 0)) }, { label: 'Stone hits', values: s.stones }, { label: 'Longest dive', values: s.long.map((v, k) => v.toFixed(1) + (k ? ' s' : '')) }, { label: 'Oops', values: s.oops }]; },
  backdrop() { return PIEDraw.back(G.mst); },
  draw() { PIEDraw.draw(G.mst); },
  drawTop() { PIEDraw.top(G.mst); },
  pictures() { PIEDraw.scout(G.mst); FARM.puffs(); },
  softOf(q, u) { FARM.puffOf(q, u); },
  pictureRoom() { const R = G.mst && G.mst.R; return R === PIE.LAST ? 5 : Math.max(0, PIE.ROUNDS.indexOf(R)); },
  hud() { PIEDraw.hud(G.mst); },
};


Object.assign(Sfx.extra, {
  pieDunk(p) { const q = p || 1; this.noise(0.12, { f: 900 * q, to: 260, vol: 0.18 }); this.tone(190 * q, 0.12, 'sine', 0.11, 90 * q); },
  pieMunch(p) { const q = p || 1; this.noise(0.06, { f: 1300 * q, to: 500 * q, vol: 0.09 }); this.tone(150 * q, 0.05, 'triangle', 0.05, 95 * q); },
  pieLow(p) { this.tone(760 * (p || 1), 0.06, 'triangle', 0.05); },
  pieUp(p) { const q = p || 1; this.noise(0.12, { f: 600 * q, to: 1900 * q, vol: 0.06 }); },
  piePhew(p) { const q = p || 1; this.noise(0.34, { f: 1200 * q, to: 3000 * q, vol: 0.1 }); this.tone(420 * q, 0.2, 'sine', 0.06, 700 * q); },
  pieChoke(p) { const q = p || 1; this.noise(0.3, { f: 2200, to: 300, vol: 0.2 }); for (const d of [0.16, 0.38, 0.58]) { this.noise(0.09, { f: 700 * q, vol: 0.13, delay: d }); this.tone(240 * q, 0.09, 'sawtooth', 0.03, 150 * q, d); } },
  pieSpit(p) { const q = p || 1; this.tone(520 * q, 0.07, 'square', 0.04, 1300 * q); this.noise(0.06, { f: 2600, vol: 0.12 }); },
  pieDry(p) { this.noise(0.07, { f: 1400 * (p || 1), vol: 0.06 }); },
  pieBonk() { this.tone(760, 0.12, 'triangle', 0.15, 340); this.tone(1240, 0.08, 'sine', 0.07, 800); }, pieWhoosh() { this.noise(0.14, { f: 1500, to: 600, vol: 0.05 }); }, pieShove() { this.noise(0.08, { f: 380, vol: 0.13 }); this.tone(130, 0.1, 'sine', 0.1, 80); },
  pieGulp(p) { const q = p || 1; this.tone(300 * q, 0.08, 'sine', 0.13, 160 * q); this.tone(210 * q, 0.16, 'sine', 0.14, 520 * q, 0.08); this.tone(880 * q, 0.14, 'triangle', 0.06, 0, 0.16); }, pieSplat() { this.noise(0.24, { f: 1500, to: 200, vol: 0.26 }); this.tone(170, 0.14, 'sine', 0.14, 60); this.noise(0.2, { f: 500, to: 260, vol: 0.08, delay: 0.16 }); }, pieFlop(p) { const q = p || 1; this.noise(0.13, { f: 620 * q, to: 220, vol: 0.13 }); this.tone(120 * q, 0.1, 'sine', 0.09, 70); },
  pieFling(p) { const q = p || 1; this.tone(180 * q, 0.22, 'sine', 0.12, 620 * q); this.noise(0.2, { f: 700 * q, to: 2200 * q, vol: 0.06 }); }, pieFire() { this.noise(1.1, { f: 900, to: 2600, vol: 0.18 }); this.tone(90, 1, 'sawtooth', 0.05, 160); }, pieToast() { this.noise(0.3, { f: 3400, to: 900, vol: 0.12 }); this.tone(300, 0.24, 'triangle', 0.08, 140); }, pieBubble() { for (let i = 0; i < 6; i++) this.tone(420 + i * 130, 0.09, 'sine', 0.06, 700 + i * 150, i * 0.09); },
  pieGold() { [988, 1319, 1568, 1976].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.06, 0, i * 0.05)); }, pieAir() { this.tone(500, 0.22, 'sine', 0.08, 1300); this.noise(0.2, { f: 1800, to: 3600, vol: 0.05 }); }, pieDuck() { for (const d of [0, 0.18]) { this.tone(640, 0.1, 'sawtooth', 0.05, 420, d); this.tone(1280, 0.1, 'square', 0.015, 800, d); } }, pieBirds() { for (let i = 0; i < 9; i++) this.tone(1900 + (i * 577) % 900, 0.07, 'sine', 0.05, 2700, i * 0.055); this.noise(0.5, { f: 2400, to: 900, vol: 0.12 }); },
  pieDrop(p) { const q = p || 1; this.tone(230 * q, 0.16, 'triangle', 0.13, 110 * q); this.noise(0.07, { f: 800 * q, vol: 0.12 }); this.tone(520 * q, 0.2, 'sine', 0.05, 760 * q, 0.06); }, pieCreak() { this.tone(210, 0.3, 'sawtooth', 0.022, 270); this.tone(150, 0.34, 'triangle', 0.05, 120); }, pieCrash() { this.noise(0.7, { f: 1600, to: 160, vol: 0.26 }); for (let i = 0; i < 6; i++) { this.tone(420 - i * 45, 0.1, 'triangle', 0.08, 120, i * 0.09); this.noise(0.1, { f: 900, vol: 0.12, delay: i * 0.1 }); } this.tone(1900, 0.5, 'triangle', 0.03, 1500, 0.5); }, pieStack() { for (let i = 0; i < 6; i++) this.tone(260 + i * 70, 0.07, 'triangle', 0.08, 180 + i * 60, i * 0.07); },
  pieHen() { for (const [d, f] of [[0, 520], [0.12, 560], [0.24, 900]]) this.tone(f, 0.11, 'sawtooth', 0.045, f * 1.25, d); this.noise(0.24, { f: 2600, vol: 0.05, delay: 0.1 }); }, pieBoot() { this.tone(240, 0.14, 'triangle', 0.13, 110); this.noise(0.09, { f: 420, vol: 0.16 }); }, pieBell() { for (const d of [0, 0.14]) { this.tone(1760, 0.4, 'triangle', 0.07, 0, d); this.tone(2640, 0.3, 'sine', 0.03, 0, d); } }, piePlate(p) { const q = p || 1; this.tone(1320 * q, 0.2, 'triangle', 0.07); this.tone(1980 * q, 0.24, 'sine', 0.04, 0, 0.05); this.noise(0.16, { f: 1000, to: 3000, vol: 0.06, delay: 0.12 }); },
  pieBurp(p) { const q = p || 1; this.tone(120 * q, 0.7, 'sawtooth', 0.1, 74 * q); this.tone(181 * q, 0.62, 'square', 0.03, 100 * q); this.noise(0.6, { f: 420 * q, to: 220 * q, vol: 0.1 }); }, pieCheer() { this.noise(0.9, { f: 1100, to: 1700, vol: 0.07 }); [523, 659, 784].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.05, 0, i * 0.07)); },
});

// the map is only its size and the two starts (js/levels/level-list.js has the rest of the level)
Object.assign(LEVELS.find(l => l.name === 'Pie-Eating Contest'), Land.make(PIE.COLS, PIE.ROWS, m => { m.put(22, 20, '1'); m.put(33, 20, '2'); }));
