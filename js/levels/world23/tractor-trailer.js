/* Pip & Bo - Level 23-1 Tractor & Trailer (team, mode 'haytractor'): the rules. Drawing: ride-art.js, skies: ride-scenes.js,
   the computer partner: js/cpu/levels/world23/tractor-trailer.js.

   One ride from the hay fields to the fair, with the jobs fixed all the way. Pip drives the tractor (▶ gas, ◀ brake, ▲ hop,
   action = horn). Bo stands on the load of the wagon (◀ ▶ run, ▲ jump, action = fork: whatever flies past or is about to fall
   off is flung back on the pile, crows and cows are batted away; ▼ = lie down and hold the load tight).
   The load is real: every bale, sack and pumpkin is a box in js/boxes.js, worked out in the wagon's own frame. The wagon's
   speeding up, braking, tilting, jumping and landing push the pieces about, wind takes what sticks out too high.

   st.T tractor and st.W wagon: { x, y (road height between its wheels), a (tilt), w: [{ o, y, vy, gr }, ...] its two wheels };
   st.v the speed; st.load a BOXES world (0 deck, 1 front rack, 2 back rack, then the pieces), x and y from the middle of the
   deck; st.fly things in the air or on the road; st.bo Bo on the load. RIDE.course() lays out the road and everything that
   happens along it; st.ph: 'drive', 'air' (inside the twister), 'top', 'win'. */
'use strict';

const RIDE = {
  G: 1500, GV: 900, COLS: 2140, ROWS: 100, SC: 1.5, HITCH: 292, DH: 62, DECK: 176,
  // half width, half height, how heavy, how rough, what it counts
  KIND: { bale: [30, 19, 1, 0.8, 1], sack: [23, 20, 1.1, 0.85, 1], pump: [22, 18, 1.2, 0.62, 1], crate: [23, 21, 1.1, 0.75, 1], corn: [22, 11, 0.8, 0.7, 3], coop: [26, 21, 0.9, 0.8, 1], king: [62, 46, 1.9, 0.9, 5] },
  PARTS: ['Harvest Day', 'Pumpkin Hills', 'Corn Country', 'Here Comes the Storm', 'TWISTER!', 'Inside the Twister', 'Down to the Fair'],

  // ---------- the road and all that waits along it
  course() {
    const H = [], C = { gaps: [], toss: [], things: [], crows: [], gusts: [], bolts: [], part: [], cps: [], signs: [], deco: [], walls: [], bridge: null }; let y = 1500, x = 0; const D = 10, put = v => { H.push(v); x += D; };
    const flat = n => { for (let i = 0; i < n; i += D) put(y); }, hill = (n, dy) => { const y0 = y; for (let i = D; i <= n; i += D) { const u = i / n; put(y0 + dy * u * u * (3 - 2 * u)); } y = y0 + dy; }, bump = (n, h) => { for (let i = D; i <= n; i += D) put(y - h * (1 - Math.cos(i / n * 6.2832)) / 2); }, ramp = (n, h) => { for (let i = D; i <= n; i += D) { const u = i / n; put(y - h * u * u * (1.6 - 0.6 * u)); } };
    const gap = (n, dy = 0, kind = 'brook') => { C.gaps.push({ x0: x, x1: x + n, y: y + dy, kind }); y += dy; for (let i = 0; i < n; i += D) put(y); }, part = () => { C.part.push(x); C.cps.push(x); }, cp = () => C.cps.push(x);
    const toss = (who, items, dx = 0) => C.toss.push({ x: x + dx, who, items: items.split(' '), n: 0, t: 0 }), thing = (k, dx = 0, o = {}) => C.things.push(Object.assign({ k, x: x + dx }, o)), sign = (s, dx = 0) => C.signs.push({ x: x + dx, s });
    // 0 Harvest Day
    part(); flat(1100); toss('cow', 'bale bale bale'); flat(700); hill(500, -60); toss('sheep', 'bale bale sack'); flat(500); sign('MUD', -120); thing('mud', 240, { w: 130 }); flat(700); hill(600, 90); toss('pig', 'bale crate bale'); flat(500); thing('sheep', 420, { n: 3 }); flat(800); hill(500, -80); toss('dog', 'sack bale corn'); flat(300); thing('log', 280); flat(700);
    thing('baler', 0); hill(900, 110); flat(300); hill(800, -120); flat(500); bump(260, 34); flat(160); bump(260, 34); flat(400); toss('horse', 'crate bale coop'); flat(500);
    // 1 Pumpkin Hills
    part(); hill(700, -190); flat(200); toss('cat', 'pump pump pump'); hill(700, 220); flat(260); thing('log', 120); flat(500); hill(600, -150); toss('bear', 'pump pump corn'); flat(420); sign('JUMP!', -60); ramp(240, 90); gap(200); flat(300); cp(); hill(600, 130); thing('sheep', 360, { n: 4 }); flat(700); toss('fox', 'pump sack pump'); hill(600, -170); flat(500); thing('mud', 60, { w: 140 }); flat(700); sign('THE KING', -300); thing('king', 260); flat(900); cp();
    hill(500, -140); flat(160); hill(700, 260); bump(320, 66); hill(600, 200); bump(300, 70); hill(500, 120); ramp(240, 90); gap(230, 40, 'ditch'); hill(400, 60); flat(500);
    // 2 Corn Country
    part(); flat(300); toss('mouse', 'sack corn sack'); flat(400); C.crows.push({ x: x + 200, n: 2 }); flat(700); hill(500, -90); thing('log', 200); flat(500); toss('goat', 'crate coop bale'); flat(500); thing('sheep', 100, { n: 3 }); flat(400); C.crows.push({ x: x, n: 3 }); flat(400); hill(600, 110); sign('KEEP UP', 0); thing('combine', 200, { len: 3300 }); hill(700, -70); flat(500); hill(800, 90); flat(400); hill(700, -60); flat(800); C.crows.push({ x: x, n: 4 }); thing('mud', 500, { w: 130 }); flat(1000); bump(280, 48); flat(200); bump(280, 48); toss('pig', 'corn sack corn'); flat(500);
    // 3 Here Comes the Storm
    part(); hill(700, -160); C.gusts.push({ x, t: 2.2 }); flat(700); toss('cow', 'bale coop bale'); hill(500, 100); C.bolts.push({ x: x + 520 }); flat(1000); C.gusts.push({ x, t: 2.4 }); hill(600, -120); flat(300); C.bolts.push({ x: x + 420 }); flat(800); thing('sheep', 100, { n: 4 }); flat(600); C.gusts.push({ x: x - 200, t: 2 }); flat(300); cp(); sign('OLD BRIDGE', -120); { const x0 = x + 120; flat(120); hill(500, 30); flat(1100); hill(500, -30); C.bridge = { x0, x1: x, fall: -1 }; } flat(300); C.bolts.push({ x: x + 420 }); flat(900); hill(500, -80); flat(300);
    // 4 TWISTER!
    part(); C.tw0 = x + 500; flat(700); thing('drop', 500, { d: 'cow' }); flat(700); bump(300, 60); thing('drop', 420, { d: 'loo' }); flat(700); hill(500, -90); C.bolts.push({ x: x + 460 }); flat(700); ramp(240, 95); gap(230, 20, 'crack'); flat(500); thing('drop', 380, { d: 'cow' }); hill(600, 110); flat(500); thing('drop', 200, { d: 'tub' }); flat(500); bump(300, 66); bump(300, 66); flat(300); thing('drop', 300, { d: 'loo' }); flat(700); hill(500, -80); ramp(250, 105); gap(270, 30, 'crack'); flat(700); thing('drop', 100, { d: 'cow' }); flat(500); C.tw1 = x; ramp(380, 190); C.cliff = x; gap(2600, 700, 'void');
    // 5 inside the twister happens over the void; 6 Down to the Fair
    C.eye = C.cliff + 700; part(); C.part.push(x); C.land = x + 500; flat(1500); cp(); hill(700, 160); thing('wall', 100); flat(500); hill(600, 180); bump(320, 70); hill(500, 140); thing('wall', 60); flat(400); toss('hen', 'crate corn bale'); hill(600, 170); ramp(240, 95); gap(270, 60, 'pond'); hill(500, 90); flat(300); cp(); thing('wall', 180); flat(300); toss('frog', 'corn crate corn'); hill(700, 200); bump(300, 74); bump(300, 74); flat(500); C.big = x; ramp(380, 180); gap(330, 40, 'pond'); C.barn = x + 420; C.end = x + 760; flat(2400); C.len = x;
    C.H = Float32Array.from(H); C.D = D; return C;
  },
  mk(C) { const n = C.H.length; return x => { const q = clamp(x / C.D, 0, n - 1.001), i = Math.floor(q), a = C.H[i], b = C.H[i + 1]; return Math.abs(b - a) > 40 ? a : a + (b - a) * (q - i); }; },
  gapAt(C, x) { for (const g of C.gaps) if (x > g.x0 && x < g.x1) return g; return null; },

  fresh() {
    const C = this.course(), f = this.mk(C), st = { C, f, v: 0, t: 0, ph: 'drive', room: 0, horn: 0, fly: [], crow: [], hen: 0, gust: 0, gx: 0, air: null, fail: null, got: 0, lost: 0, best: 0, shakeT: 0, dust: 0, tw: null, king: 0, cp: 0, putt: 0, told: {}, done: 0, sky: 0, rain: 0, para: 0, balT: 0 };
    st.T = this.rig(st, 420, [-52, 58]); st.W = this.rig(st, 420 - this.HITCH, [-112, 112]); st.load = this.deck(); st.bo = { x: 40, y: 0, vx: 0, vy: 0, face: 1, sw: 0, cd: 0, hold: 0, on: 1, wob: 0 }; this.save(st, 0); return st;
  },
  rig(st, x, os) { return { x, y: st.f(x), a: 0, w: os.map(o => ({ o, y: st.f(x + o), vy: 0, gr: 1 })), spin: 0, sq: 0 }; },
  deck() { return BOXES.world([BOXES.fixed(0, 20, 176, 20), BOXES.fixed(184, -46, 8, 54), BOXES.fixed(-184, -26, 8, 34)]); },
  piece(kind, x, y, a = 0, c = 0) { const [hw, hh, d, fr] = this.KIND[kind]; return Object.assign(BOXES.body(hw, hh, { d, fr }, x, y, a), { kind, c }); },
  // between the wagon's frame and the world
  toW(st, x, y) { const W = st.W, c = Math.cos(W.a), s = Math.sin(W.a), ox = W.x + s * this.DH, oy = W.y - c * this.DH; return [ox + c * x - s * y, oy + s * x + c * y]; },
  toL(st, x, y) { const W = st.W, c = Math.cos(W.a), s = Math.sin(W.a), dx = x - W.x - s * this.DH, dy = y - W.y + c * this.DH; return [c * dx + s * dy, -s * dx + c * dy]; },
  count(st) { let n = 0; for (const b of st.load.b) if (b.im) n += this.KIND[b.kind][4]; return n; },
  has(st, k) { return st.load.b.some(b => b.kind === k); },
  say(str, x, y, col, size) { const V = Cam.view(), h = Math.min(V.w / 2, String(str).length * size * 0.31 + 14); FX.word(str, clamp(x, V.x + h, V.x + V.w - h), Math.max(V.y + 96, y), col, size); },

  // ---------- a place to come back to
  save(st, i) { st.cp = i; st.keep = st.load.b.filter(b => b.im).map(b => [b.kind, b.x, b.y, b.a, b.c]); st.keepN = [st.got, st.lost]; },
  oops(st, why) {
    if (st.fail || st.ph === 'win') return; st.fail = { t: 0, why }; hitStop(0.08); fxShake(0.24); Sfx.play('rdOops'); const [x, y] = [st.T.x, st.T.y - 120]; this.say({ king: 'NOT THE KING!', splash: 'SPLASH!', fall: 'WHOOOPS!', twist: 'IT\'S GOT US!' }[why] || 'OOPS!', x, y - 60, '#ffffff', 46);
  },
  back(st) {
    const C = st.C, x = Math.max(420, C.cps[st.cp] + 60); st.fail = null; st.v = st.cp ? 230 : 0; st.T = this.rig(st, x, [-52, 58]); st.W = this.rig(st, x - this.HITCH, [-112, 112]); st.load = this.deck(); for (const [k, a, b, r, c] of st.keep) st.load.b.push(this.piece(k, a, b, r, c)); [st.got, st.lost] = st.keepN; st.fly = []; st.crow = []; st.gust = 0; st.bo.x = 40; st.bo.y = -90; st.bo.vy = 0; st.para = 0; st.wx = 0;
    for (const L of [C.things, C.toss, C.crows, C.gusts, C.bolts]) for (const q of L) if (q.x > x - 500) { q.on = q.hit = q.gone = q.n = 0; q.t = 0; if (q.k === 'king') q.on = this.has(st, 'king') ? 9 : 0; } if (C.bridge.x1 > x) C.bridge.fall = -1; st.tw = x > C.tw0 && x < C.cliff ? { x: x - 900, t: 0 } : null; st.combine = st.baler = null; FX.smoke(x - 100, st.f(x) - 40, 10, 'rgba(255,244,220,0.8)', 14); Sfx.play('rdHop'); st.cam = null;
  },

  // ---------- driving
  wheel(st, q, X, dt) { // one wheel on the road or in the air; tells how hard it came down
    const g = this.gapAt(st.C, X), y = g ? 1e5 : st.f(X), sl = (st.f(X) - st.f(X - 8)) / 8, vy = Math.abs(sl) > 1.2 ? 0 : sl * st.v; let hit = 0;
    if (q.gr) { if (y - q.y > 5 + Math.max(0, q.vy) * dt * 2.2 || y - (q.y + q.vy * dt + 0.5 * this.GV * dt * dt) > 0.7) { q.gr = 0; q.vy -= 0; q.y += q.vy * dt; } else { q.y = y; q.vy = vy; } }
    else { q.vy += this.GV * (st.para ? 0.26 : 1) * dt; if (st.para) q.vy = Math.min(q.vy, 190); q.y += q.vy * dt; if (q.y >= y) { if (q.y - y > 56) return -1; hit = Math.max(0, q.vy - vy); q.y = y; q.vy = vy; q.gr = 1; } }
    return q.y > (g ? g.y + 200 : 1e9) ? -1 : hit;
  },
  jolt(st, k) { const B = st.bo; for (const b of st.load.b) if (b.im) { const near = B.hold > 0 && Math.abs(b.x - B.x) < 175 ? 0.22 : 1, q = k * near * (b.kind === 'king' ? 0.6 : 1); b.vy -= q * (0.5 + Math.random() * 0.6); b.vx += (Math.random() - 0.62) * q * 0.5; b.w += (Math.random() - 0.5) * q * 0.012; } if (k > 90 && B.on && !B.hold) { B.vy = -k * 1.1; B.on = 0; B.wob = 0.5; } },
  drive(st, dt) {
    const C = st.C, p = G.players[0], I = p.input, T = st.T, W = st.W, ok = !st.fail && st.ph === 'drive', gr = T.w[0].gr || T.w[1].gr, sl = Math.sin(Math.atan2(st.f(T.x + 20) - st.f(T.x - 20), 40)); let gas = ok && I.right, brk = ok && I.left; st.gas = gas ? 1 : 0; st.brk = brk && !gas ? 1 : 0;
    if (st.ph === 'win') { brk = 0; const d = C.end - T.x; st.v = d < 6 ? 0 : Math.min(st.v, Math.max(40, d * 1.7)); if (st.v < 0) st.v = 0; } else if (st.para) st.v += clamp((gas ? 330 : brk ? 90 : 210) - st.v, -300 * dt, 300 * dt);
    else if (gr) { let a = gas ? 360 * (1 - st.v / 430) : 0; if (brk && !gas) a -= st.v > 0 ? 640 : 160; else if (!gas) a -= Math.sign(st.v) * Math.min(80, Math.abs(st.v) / dt); a += 420 * sl - (st.v > 430 ? (st.v - 430) * 1.2 : 0); if (st.mud > 0) a -= st.v > 130 ? 1100 : 0; st.v = clamp(st.v + a * dt, -110, 680); } st.mud = Math.max(0, (st.mud || 0) - dt);
    // the hop: the tractor now, the wagon when it gets there
    const up = (I.up || I.jump) && ok; st.buf = up && !st.upW ? 0.12 : Math.max(0, (st.buf || 0) - dt); st.upW = up; if (st.buf > 0 && T.w[0].gr && T.w[1].gr && !st.para) { st.buf = 0; for (const q of T.w) { q.vy = Math.min(q.vy, 0) * 0.6 - 430; q.gr = 0; } T.sq = 1; Sfx.play('rdHop'); FX.dust(T.x, T.y, 0, 6); const o = C.things.find(k => (k.k === 'log' || k.k === 'tree') && !k.hit && !k.gone && k.x > T.x + 30 && k.x - T.x < 300); st.wx = o ? o.x - 26 : T.x + 58; st.hops = (st.hops || 0) + 1; }
    const x0 = T.x; T.x += st.v * dt; if (T.x < 330) { T.x = 330; st.v = Math.max(0, st.v); } W.x = T.x - this.HITCH; T.spin += (T.x - x0); const pv = [st.v - (st.pvx || 0), 0]; st.pvx = st.v; const vy0 = (W.w[0].vy + W.w[1].vy) / 2, a0 = W.a;
    if (st.wx && W.x + 112 >= st.wx) { st.wx = 0; if (W.w[0].gr || W.w[1].gr) { for (const q of W.w) { q.vy = Math.min(q.vy, 0) * 0.5 - 500; q.gr = 0; } W.sq = 0.7; this.jolt(st, 60); Sfx.play('rdHop', 0.8); } }
    let land = 0, wl = 0; for (const R of [T, W]) { for (const q of R.w) { const h = this.wheel(st, q, R.x + q.o, dt); if (h < 0) { const g = this.gapAt(C, R.x + q.o) || C.gaps.reduce((m, k) => (Math.abs(k.x1 - R.x) < Math.abs(m.x1 - R.x) ? k : m)); if (g.kind === 'void') { q.y = Math.min(q.y, g.y + 200); continue; } if (g.kind !== 'crack') FX.splash && FX.splash(R.x, g.y + 60, 20); return this.oops(st, g.kind === 'crack' ? 'fall' : 'splash'); } if (h > 60) { if (R === W) wl = Math.max(wl, h); else land = Math.max(land, h); } } const [p0, p1] = R.w, da = Math.atan2(p1.y - p0.y, p1.o - p0.o); R.y = (p0.y * p1.o - p1.y * p0.o) / (p1.o - p0.o); R.a += clamp(da - R.a, -5 * dt, 5 * dt); R.sq = Math.max(0, R.sq - dt * 2.6); }
    if (land) { T.sq = Math.min(1, land / 500); FX.dust(T.x + 30, T.y, 0, Math.min(9, 2 + land / 90 | 0)); if (land > 240) { fxShake(Math.min(0.16, land / 4200)); Sfx.play('rdLand', land > 480 ? 0.8 : 1.1); Cam.kick(0, land / 90); } }
    if (wl) { W.sq = Math.min(1, wl / 460); FX.dust(W.x, W.y, 0, Math.min(8, 2 + wl / 90 | 0)); if (wl > 200) { Sfx.play('rdCrate', 1.1 - wl / 2000); this.jolt(st, Math.min(210, wl * 0.24)); } }
    st.air0 = !W.w[0].gr && !W.w[1].gr ? (st.air0 || 0) + dt : 0; const vy1 = (W.w[0].vy + W.w[1].vy) / 2; st.fr = [clamp(pv[0], -14, 14), clamp(vy1 - vy0, -700, 700), W.a - a0];
    // the engine
    st.putt -= dt * (0.5 + Math.abs(st.v) / 300 + (gas ? 0.5 : 0)); if (st.putt < 0 && !st.fail) { st.putt = 0.16; Sfx.play('rdPutt', 0.8 + Math.abs(st.v) / 900 + (gas ? 0.12 : 0)); st.puff = (st.puff || 0) + 1; if (st.puff % 2) FX.smoke(T.x + 34, T.y - 158, 1, gas ? 'rgba(90,80,96,0.7)' : 'rgba(230,226,230,0.6)', 8); if (gr && gas) FX.dust(T.x - 70, T.y, -1, 1); }
    // the horn
    st.horn = Math.max(0, st.horn - dt); if (ok && SEA.pressed(p) && st.horn <= 0.5) { p.pendingAct = false; st.horn = 0.9; this.honk(st); }
  },
  honk(st) {
    const x = st.T.x; Sfx.play('rdHorn'); FX.ring(x + 60, st.T.y - 110, 90, '#fff2b0', 6, 0.35); this.say('TOOOT!', x + 90, st.T.y - 190, '#ffe27a', 32); st.honks = (st.honks || 0) + 1; for (const c of st.crow) if (c.st !== 'off') this.shoo(st, c); for (const k of st.C.things) if (k.k === 'sheep' && !k.hit && k.x - x > -40 && k.x - x < 640) { k.hit = 1; k.t = 0; Sfx.play('rdBaa'); this.say(k.x % 2 ? 'BAAA!' : 'SORRY!', k.x, st.f(k.x) - 110, '#ffffff', 28); }
    if (st.air) for (const o of st.air.o) if (o.kind === 'cow' && o.z > 0) o.moo = 0.6;
  },

  // ---------- the load
  pileY(st, x, w = 16) { let y = 0; for (const b of st.load.b) { if (!b.im || (b.t < 0.25 && Math.abs(b.vy) > 60) || Math.abs(b.vy) > 170) continue; const c = Math.abs(Math.cos(b.a)), s = Math.abs(Math.sin(b.a)), hw = b.hw * c + b.hh * s; if (Math.abs(b.x - x) < hw + w * 0.4) y = Math.min(y, b.y - b.hh * c - b.hw * s * 0.8); } return Math.max(y, -210); },
  loadStep(st, dt) {
    const L = st.load, W = st.W, B = st.bo, [dx, dy, da] = st.fr || [0, 0, 0], c = Math.cos(W.a), s = Math.sin(W.a), G0 = st.ph === 'air' ? 620 : st.ph === 'top' ? 120  : st.para ? 1300 : st.air0 > 0 ? this.GV + 90 : this.G, hold = B.hold > 0, wind = st.ph === 'drive' && !st.para ? Math.max(0, st.v - 200) * 0.9 : 0; st.gx += ((st.gust > 0 ? -640 : 0) + (st.tw && !st.air ? -clamp(520 - (st.T.x - st.tw.x), 0, 420) * 0.9 : 0) - st.gx) * Math.min(1, dt * 5);
    const lx = (c * dx + s * dy) * 0.8, ly = -s * dx + c * dy; for (const b of L.b) if (b.im) { const near = hold && Math.abs(b.x - B.x) < 175; b.vx -= lx * (near ? 0.4 : 1); b.vy -= ly; b.w -= clamp(da / dt, -3, 3) * dt * 0.6; const high = b.y < -112 ? 1 : 0; b.vx += ((high ? -wind : 0) + st.gx * (b.kind === 'king' ? 0.35 : 1) * (0.55 + 0.45 * high)) * (near ? 0.15 : 1) * dt; if (near) { const k = Math.exp(-dt * 7); b.vx *= k; b.w *= k; if (b.vy < 0) b.vy *= k; } if (b.y < -330) b.vy += 900 * dt; }
    L.live = 0; BOXES.solve(L, dt, G0 * s, G0 * c, (k, x, y) => { Sfx.play('rdThump', 1.3 - k * 0.5); if (k > 0.35) { const [X, Y] = this.toW(st, x, y); this.straw(X, Y, 4, 80); } });
    // what has gone over the side
    for (let i = L.b.length - 1; i > 2; i--) { const b = L.b[i]; if ((Math.abs(b.x) > 186 + b.hw * 0.5 && b.y > -b.hh - 60) || b.y > 70 || Math.abs(b.x) > 300 || b.y < -420) { L.b.splice(i, 1); const [X, Y] = this.toW(st, b.x, b.y); st.fly.push({ kind: b.kind, c: b.c, x: X, y: Y, a: b.a + W.a, w: b.w + 2, vx: st.v + b.vx, vy: (W.w[0].vy + W.w[1].vy) / 2 + b.vy, t: 0, off: 1 }); if (st.ph === 'drive') { Sfx.play('rdLost'); if (b.kind !== 'king') this.say(['OH NO!', 'WHOOPS!', 'BYE BYE!'][(st.sayN = (st.sayN || 0) + 1) % 3], X, Y - 60, '#ffffff', 26); } } }
  },
  straw(x, y, n, v) { FX.shards(x, y, n, ['#ffe08a', '#e8b04a', '#fff0b8'], v); },
  // things in the air: caught by the wagon, by Bo's hands, or lost on the road
  flyStep(st, dt) {
    const W = st.W, B = st.bo; for (const o of st.fly) {
      o.t += dt; const g = o.g || 950; if (o.lie) { o.lie += dt; continue; } o.vy += g * (st.ph === 'air' ? 0 : 1) * dt; if (o.off) o.vx *= Math.exp(-dt * 0.7); o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.w * dt; const [hw, hh] = this.KIND[o.kind], [lx, ly] = this.toL(st, o.x, o.y);
      if (!st.fail && !(o.off && o.t < 0.45) && Math.abs(lx) < 186 && ly < -hh * 0.6 && ly > -260 && (Math.abs(lx) < 172 || ly < -70)) { const c = Math.cos(W.a), s = Math.sin(W.a), rx = o.vx - st.v, ry = o.vy - (W.w[0].vy + W.w[1].vy) / 2, b = this.piece(o.kind, lx, ly, o.a - W.a, o.c); b.vx = clamp(c * rx + s * ry, -260, 260) * 0.6; b.vy = clamp(-s * rx + c * ry, -300, 520); b.w = clamp(o.w, -3, 3); if (o.kind === 'king') { b.a = 0; b.w = 0; b.vx *= 0.3; } st.load.b.push(b); o.gone = 1; this.caught(st, o); continue; }
      const y = st.f(o.x) - hh; if (o.y > y && !this.gapAt(st.C, o.x) && st.ph === 'drive') { if (o.kind === 'king' && o.off) return this.oops(st, 'king'); o.y = y; if (o.vy > 220) { o.vy *= -0.34; o.vx *= 0.6; o.w *= 0.6; this.straw(o.x, y + hh, 5, 120); } else { o.lie = 0.001; o.a = Math.round(o.a / 1.571) * 1.571 + this.slope(st, o.x); st.lost++; } } if (o.y > st.f(o.x) + 900) { if (o.kind === 'king') return this.oops(st, 'king'); o.gone = 1; }
    }
    st.fly = st.fly.filter(o => !o.gone && o.x > st.W.x - 1500); void B;
  },
  slope(st, x) { return Math.atan2(st.f(x + 10) - st.f(x - 10), 20); },
  caught(st, o) { if (!o.off) st.got++; const n = st.got; Sfx.play(o.kind === 'corn' ? 'rdGold' : 'rdCatch', 0.9 + (n % 8) * 0.05); if (o.kind === 'corn') { FX.sparks(o.x, o.y, 10, '#ffe27a'); this.say('GOLDEN CORN!', o.x, o.y - 50, '#ffd23f', 26); } else this.straw(o.x, o.y, 5, 90); if (o.kind === 'king') { st.king = 1; hitStop(0.09); fxShake(0.24); this.jolt(st, 120); for (const q of st.W.w) q.y = Math.max(q.y, st.W.y); st.W.sq = 1; Sfx.play('rdBoom'); this.say(st.air ? 'GOT HIM!' : 'KA-THUMP!', o.x, o.y - 80, '#ffd23f', 52); } },
  // Bo on top of it all
  boStep(st, dt) {
    const B = st.bo, p = G.players[1], I = p.input, ok = !st.fail && st.ph !== 'win', d = ok ? (I.right ? 1 : 0) - (I.left ? 1 : 0) : 0, up = ok && (I.up || I.jump); B.sw = Math.max(0, B.sw - dt); B.cd = Math.max(0, B.cd - dt); B.wob = Math.max(0, B.wob - dt); B.hold = ok && I.down && B.on ? B.hold + dt : 0; B.vx += clamp((B.hold ? 0 : d * 290) - B.vx, -2400 * dt, 2400 * dt); if (d && !B.hold) B.face = d; B.x = clamp(B.x + B.vx * dt, -164, 160); const y = this.pileY(st, B.x);
    if (up && !B.upW && B.on && !B.hold) { B.vy = -640; B.on = 0; Sfx.play('rdJump'); } B.upW = up; if (B.on) { if (y > B.y + 40) B.on = 0, B.vy = 0; else B.y += (y - B.y) * Math.min(1, dt * 18); } else { B.vy += (st.ph === 'top' ? 700 : 1500) * dt; B.y += B.vy * dt; if (B.y >= y && B.vy > 0) { B.y = y; B.vy = 0; B.on = 1; } } B.y = Math.max(B.y, -330);
    if (ok && SEA.pressed(p) && B.cd <= 0) { p.pendingAct = false; B.sw = 0.26; B.cd = 0.3; Sfx.play('rdFork'); st.forks = (st.forks || 0) + 1; B.done = 0; } if (B.sw > 0.06) this.fork(st);
  },
  // the fork: what flies past is pulled in, what is about to fall is pushed back, birds are batted off
  fork(st) {
    const B = st.bo, [bx, by] = this.toW(st, B.x, B.y - 34); let n = 0; for (const o of st.fly) { if (o.lie || o.got || Math.hypot(o.x - bx, o.y - by) > (o.kind === 'king' ? 190 : 165)) continue; o.got = 1; o.off = 0; const T = 0.42, [tx, ty] = this.toW(st, clamp(B.x * 0.3, -60, 60), this.pileY(st, 0) - 60); o.g = 950; o.vx = (tx - o.x) / T + st.v; o.vy = (ty - o.y) / T - 0.5 * 950 * T + (st.W.w[0].vy + st.W.w[1].vy) / 2; if (st.ph === 'air') { o.vy = (ty - o.y) / T; } o.w = 5; n++; Sfx.play('rdYoink'); this.say('YOINK!', o.x, o.y - 30, '#a8d4ff', 30); FX.sparks(o.x, o.y, 6, '#ffffff'); hitStop(0.03); }
    for (const c of st.crow) if (c.st !== 'off' && Math.hypot(c.x - bx, c.y - by) < 120) { this.shoo(st, c, 1); n++; }
    if (!B.done) for (const b of st.load.b) if (b.im && Math.hypot(b.x - B.x, (b.y - B.y + 20) * 0.8) < 100 && (b.x - B.x) * B.face > -30) { const k = b.kind === 'king' ? 0.45 : 1, out = Math.abs(b.x) > 120 || b.y < -120; if (!out && Math.abs(b.vx) < 40) { b.vy -= 90 * k; continue; } b.vx = clamp(-b.x * 1.5, -230, 230) * k; b.vy = -230 * k; b.w *= 0.3; b.sq = 1; n++; } if (st.air) for (const o of st.air.o) if (o.kind === 'cow' && o.z > 0.1 && !o.bat && Math.hypot(o.x - bx, o.y - by) < 150) { o.bat = 1; o.v *= 2.6; Sfx.play('rdMoo', 1.3); this.say('MOOOO!', o.x, o.y - 50, '#ffffff', 34); hitStop(0.05); n++; }
    if (n && !B.done) { B.done = 1; rumble(1, 0.3, 0.2, 80); const [X, Y] = this.toW(st, B.x + B.face * 50, B.y - 40); this.straw(X, Y, 6, 160); }
  },
  shoo(st, c, bat) { if (c.b) c.b.held = 0; c.st = 'off'; c.t = 0; c.vx = bat ? 500 : -200 - Math.random() * 200; c.vy = -340 - Math.random() * 200; Sfx.play('rdCaw', 1.2); FX.shards(c.x, c.y, 7, ['#3a3450', '#5a5078', '#2a2440'], 180); if (bat) { this.say('BONK!', c.x, c.y - 30, '#ffffff', 26); hitStop(0.03); } st.shooed = (st.shooed || 0) + 1; },

  // ---------- what happens along the road
  along(st, dt) {
    const C = st.C, x = st.T.x, w = st.W.x, f = st.f, vy = Math.max(60, st.v);
    // friends who throw things up to the wagon, and the two machines
    for (const q of C.toss) { if (q.n >= q.items.length || w < q.x - 560) continue; q.t -= dt; q.w = Math.max(0, (q.w || 0) - dt); if (q.t <= 0 && w < q.x + 330) { q.t = 0.62; const k = q.items[q.n++]; q.w = 0.4; this.lob(st, k, q.x, f(q.x) - 110, 1.05, q.n); Sfx.play('rdToss', 0.9 + q.n * 0.08); } }
    if (st.baler) { const b = st.baler; b.t += dt; b.v += ((b.t > 9.5 ? 640 : clamp(st.v + (x + 560 - b.x) * 1.4, 90, 620)) - b.v) * Math.min(1, dt * 3); b.x += b.v * dt; b.p -= dt; b.sq = Math.max(0, (b.sq || 0) - dt * 4); if (b.p <= 0 && b.n < 7 && b.x - x < 900) { b.p = 1.15; b.n++; b.sq = 1; const k = b.n % 4 === 0 ? 'corn' : 'bale'; this.lob(st, k, b.x - 90, f(b.x) - 120, b.n % 2 ? 1.1 : 1.5, b.n); Sfx.play('rdPop'); } if (b.x > x + 1500) st.baler = null; }
    if (st.combine) { const b = st.combine; b.t += dt; const v = 285 + Math.sin(b.t * 0.7) * 40; b.v = b.x > b.x1 ? 520 : v; b.x += b.v * dt; b.x = Math.max(b.x, x - 900); b.p -= dt; const sx = b.x + 20; if (b.x < b.x1 && b.t > 1 && Math.abs(w - sx) < 700 && b.p <= 0) { b.p = 0.86; b.n++; const o = { kind: b.n % 4 === 0 ? 'corn' : 'sack', c: b.n, x: sx, y: f(sx) - 285, vx: b.v * 0.98, vy: 40, a: Math.random(), w: 1, t: 0, g: 900 }; st.fly.push(o); Sfx.play('rdPop', 1.3); } if (b.x > b.x1 + 900 || b.x > x + 1700) st.combine = null; }
    for (const k of C.things) {
      if (k.gone || k.x > x + 1300 || k.x < x - 1200) continue; k.t = (k.t || 0) + dt; const tx = [st.T.w[1], st.T.w[0]].map(q => [x + q.o, q]);
      if (k.k === 'mud') { if (!k.hit) for (const [X, q] of tx) if (X > k.x - k.w / 2 && X < k.x + k.w / 2 && q.gr) { k.hit = 1; st.mud = 0.4; Sfx.play('rdSplat'); this.say('SPLOSH!', x + 40, st.T.y - 170, '#d8b08a', 34); this.jolt(st, 50); st.dirty = 1; FX.shards(X, q.y, 16, ['#6a4430', '#8a5a3a', '#4a2c20'], 320); } }
      else if (k.k === 'log' || k.k === 'tree') { const h = k.k === 'log' ? 30 : 34; if (!k.hit && !k.up) for (const [X, q] of tx) if (Math.abs(X - k.x) < 12 + Math.abs(st.v) * dt && q.y > f(k.x) - h * 0.55) { k.hit = 1; k.t = 0; st.v *= 0.42; for (const u of st.T.w) { u.vy = -300; u.gr = 0; } st.wx = 0; this.jolt(st, 120); fxShake(0.16); hitStop(0.05); Sfx.play('rdBonk'); this.say('BONK!', x + 70, st.T.y - 150, '#ffffff', 40); FX.shards(k.x, f(k.x) - 16, 14, ['#c98a52', '#8a5a34', '#f0c890'], 340); st.bonks = (st.bonks || 0) + 1; rumble(0, 0.7, 0.5, 200); break; } }
      else if (k.k === 'sheep') { if (!k.hit && k.x - x < 84 && k.x - x > -40) { k.hit = 1; k.t = 0; st.v *= 0.45; this.jolt(st, 80); Sfx.play('rdBaa', 0.8); this.say('BAAAA!', k.x, f(k.x) - 120, '#ffffff', 36); st.bonks = (st.bonks || 0) + 1; } if (k.hit && k.t > 3) k.gone = 1; }
      else if (k.k === 'baler') { if (!k.on && x > k.x - 200) { k.on = 1; st.baler = { x: x + 1050, v: st.v, t: 0, p: 1.4, n: 0 }; Sfx.play('rdHorn', 0.7); } }
      else if (k.k === 'combine') { if (!k.on && x > k.x - 300) { k.on = 1; st.combine = { x: x - 1000, v: 300, t: 0, p: 0, n: 0, x1: k.x + k.len }; st.combine.x = x - 700; Sfx.play('rdRumble'); } }
      else if (k.k === 'king') { if (!k.on && w > k.x - 60) { k.on = 1; k.t = 0; const [hw, hh] = this.KIND.king; void hw; st.fly.push({ kind: 'king', c: 0, x: k.x + st.v * 0.02, y: f(k.x) - 330 + hh, vx: st.v, vy: 60, a: 0, w: 0, t: 0, g: 1300 }); Sfx.play('rdSnip'); } }
      else if (k.k === 'drop') { if (!k.on && x > k.x - 620) { k.on = 1; k.t = 0; k.h = 700; Sfx.play(k.d === 'cow' ? 'rdMoo' : 'rdFall'); } if (k.on === 1) { k.h -= 780 * dt; if (k.h <= 0) { k.on = 2; k.h = 0; k.t = 0; Sfx.play('rdBonk', 0.7); fxShake(0.1); FX.dust(k.x, f(k.x), 0, 10); if (k.d === 'cow') this.say('MOO?', k.x, f(k.x) - 120, '#ffffff', 28); } } if (k.on === 2 && !k.hit) for (const [X, q] of tx) if (Math.abs(X - k.x) < 26 && q.y > f(k.x) - 34) { k.hit = 1; k.t = 0; st.v *= 0.5; this.jolt(st, 110); Sfx.play('rdBonk'); this.say(k.d === 'cow' ? 'MOOO!' : 'CRUNCH!', k.x, f(k.x) - 130, '#ffffff', 38); FX.shards(k.x, f(k.x) - 40, 14, ['#e8dcc8', '#a87a50', '#ffffff'], 340); fxShake(0.14); break; } }
      else if (k.k === 'wall') { if (!k.hit && x + 96 > k.x - 30) { k.hit = 1; k.t = 0; hitStop(0.07); fxShake(0.2); Sfx.play('rdBoom', 1.3); this.say('SMAAASH!', k.x, f(k.x) - 190, '#ffd23f', 52); this.straw(k.x, f(k.x) - 80, 40, 460); st.v = Math.max(300, st.v * 0.92); for (let i = 0; i < 4; i++) this.lob(st, 'bale', k.x + 10, f(k.x) - 40 - i * 40, 1 + i * 0.16, i); } }
    }
    // crows
    for (const q of C.crows) if (!q.on && x > q.x) { q.on = 1; Sfx.play('rdCaw'); for (let i = 0; i < q.n; i++) st.crow.push({ x: x + 500 + i * 90, y: st.T.y - 520 - i * 50, st: 'in', t: -i * 0.35, n: i, a: 0 }); }
    for (const c of st.crow) { c.t += dt; if (c.st === 'in') { const L = st.load.b.filter(b => b.im && b.kind !== 'king' && !b.held).sort((a, b) => a.y - b.y), b = c.b && st.load.b.includes(c.b) ? c.b : (c.b = L[c.n % Math.max(1, Math.min(4, L.length))]); if (!b) { this.shoo(st, c); continue; } const [X, Y] = this.toW(st, b.x, b.y - b.hh - 6); const k = 1 - Math.exp(-dt * (c.t > 0 ? 2.6 : 0.4)); c.x += st.v * dt + (X - c.x) * k; c.y += (Y - c.y) * k; if (Math.hypot(X - c.x, Y - c.y) < 16) { c.st = 'sit'; c.t = 0; b.held = 1; } } else if (c.st === 'sit') { const b = c.b; if (!st.load.b.includes(b)) { this.shoo(st, c); continue; } const [X, Y] = this.toW(st, b.x, b.y - b.hh - 6); c.x = X; c.y = Y; if (Math.floor(c.t / 0.5) !== Math.floor((c.t - dt) / 0.5)) { Sfx.play('rdPeck'); this.straw(X + 8, Y + 6, 2, 60); } if (c.t > 3.6) { c.st = 'lift'; c.t = 0; Sfx.play('rdCaw', 0.8); } } else if (c.st === 'lift') { const b = c.b; if (!st.load.b.includes(b)) { this.shoo(st, c); continue; } b.vy = -150 - 60 * c.t; b.vx = -40; b.w *= 0.9; const [X, Y] = this.toW(st, b.x, b.y - b.hh - 6); c.x = X; c.y = Y; if (b.y < -300) { st.load.b.splice(st.load.b.indexOf(b), 1); c.st = 'off'; c.take = b.kind; c.tc = b.c; c.vx = st.v - 160; c.vy = -260; st.lost++; Sfx.play('rdLost'); this.say('THIEF!', c.x, c.y + 40, '#ffffff', 30); } } else { c.x += (c.vx + st.v * 0.6) * dt; c.y += c.vy * dt; } } st.crow = st.crow.filter(c => c.st !== 'off' || c.t < 2.4);
    // the storm: gusts, lightning that fells a tree, the old bridge
    for (const q of C.gusts) if (!q.on && x > q.x) { q.on = 1; st.gust = -0.8; st.gustT = q.t; Sfx.play('rdWind'); this.say('HOLD ON!', w, st.W.y - 260, '#dff0ff', 40); } if (st.gust < 0) { st.gust += dt; if (st.gust >= 0) st.gust = st.gustT; } else st.gust = Math.max(0, st.gust - dt);
    for (const q of C.bolts) { if (!q.on && x > q.x - 640) { q.on = 1; q.t = 0; st.flash = 1; Sfx.play('rdBolt'); fxShake(0.2); this.say('CRACK!', q.x, f(q.x) - 330, '#fff6b0', 44); q.tree = { k: 'tree', x: q.x + 40, up: 1, t: 0 }; C.things = C.things.filter(k => k.from !== q); q.tree.from = q; C.things.push(q.tree); } if (q.on && q.tree) { q.t += dt; if (q.tree.up && q.t > 0.75) { q.tree.up = 0; Sfx.play('rdBonk', 0.6); fxShake(0.12); FX.dust(q.x, f(q.x), 0, 12); } } } st.flash = Math.max(0, (st.flash || 0) - dt * 2.4); if (st.room === 3 || st.room === 4) { st.thun = (st.thun || 3) - dt; if (st.thun < 0) { st.thun = 4 + Math.random() * 4; st.flash = 0.6; Sfx.play('rdThunder'); } }
    const R = C.bridge; if (R.fall < 0 && w > R.x0 + 190) { R.fall = R.x0; Sfx.play('rdCreak'); this.say('IT\'S FALLING!', x, st.T.y - 240, '#ffffff', 44); } if (R.fall >= 0 && R.fall < R.x1) { const o = R.fall; R.fall += clamp(170 + (w - 330 - R.fall) * 0.5, 150, 420) * dt; if (Math.floor(o / 60) !== Math.floor(R.fall / 60)) { Sfx.play('rdPlank', 0.8 + Math.random() * 0.5); FX.shards(R.fall, f(R.fall) + 10, 5, ['#8a5a34', '#c98a52', '#5a3a24'], 160); } if (w - 120 < R.fall && w < R.x1) this.oops(st, 'fall'); }
    // the twister behind them
    if (!st.tw && !st.told.tw && x > C.tw0) { st.tw = { x: x - 1150, t: 0 }; Sfx.play('rdRoar'); this.say('RUUUUN!', x, st.T.y - 260, '#ffffff', 60); fxShake(0.2); } if (st.tw && !st.air) { const T = st.tw; T.t += dt; const d = x - T.x; T.x += clamp(258 + (d - 560) * 0.42, 215, 460) * dt; if (Math.floor(T.t / 1.1) !== Math.floor((T.t - dt) / 1.1)) Sfx.play('rdRoar', clamp(1.3 - d / 1600, 0.5, 1)); if (d < 250 && x < C.tw1) this.oops(st, 'twist'); }
  },
  // throw k from x, y so that it comes down on the wagon in T seconds (if the tractor keeps its speed)
  lob(st, k, x, y, T, n) { const g = 950, [tx, ty] = this.toW(st, ((n * 0.618) % 1 - 0.5) * 300, -70), X = tx + st.v * T, Y = ty + (st.f(X) - st.f(tx)); st.fly.push({ kind: k, c: n, x, y, vx: (X - x) / T, vy: (Y - y) / T - 0.5 * g * T, a: Math.random() * 3, w: 2.4 + Math.random() * 2, t: 0, g }); },

  // ---------- inside the twister: Pip flies the tractor, everything they own goes round and round
  suck(st) {
    const C = st.C, A = st.air = { t: 0, x: C.eye - 380, y: 900, vx: 420, vy: -300, h: 0, o: [], tilt: 0, got: 0 }; st.ph = 'air'; st.tw = null; st.told.tw = 1; Sfx.play('rdRoar', 0.7); this.say('WHOOOOAAA!', st.T.x, st.T.y - 160, '#ffffff', 64); fxShake(0.3); hitStop(0.1); A.x = st.T.x - this.HITCH / 2; A.y = st.T.y - 60;
    // the king and most of the load are torn off, with cows and farm things for company
    const L = st.load.b.filter(b => b.im), off = L.filter((b, i) => b.kind === 'king' || i % 5 !== 0).slice(-14); if (!off.some(b => b.kind === 'king')) { const K = L.find(b => b.kind === 'king'); if (K) off.push(K); } st.load.b = st.load.b.filter(b => !off.includes(b)); off.forEach((b, i) => A.o.push({ kind: b.kind, c: b.c, load: 1, r: b.kind === 'king' ? 470 : 380 + (i * 97) % 260, ph: Math.PI + i * 0.62, v: b.kind === 'king' ? 0.8 : 0.7 + (i % 4) * 0.12, y0: b.kind === 'king' ? 330 : 470 + (i * 191) % 460, a: i, w: 1 + i % 3 })); if (!off.some(b => b.kind === 'king')) A.o.push({ kind: 'king', c: 0, load: 1, r: 470, ph: 1, v: 0.8, y0: 330, a: 0, w: 1 });
    ['cow', 'loo', 'cow', 'tub', 'door', 'cow', 'tyre', 'hen'].forEach((k, i) => A.o.push({ kind: k, r: 360 + (i * 71) % 240, ph: i * 1.7 + 0.6, v: 0.8 + (i % 3) * 0.13, y0: 490 + (i * 173) % 400, a: i, w: 0.7 + i % 2 })); for (let i = 0; i < 4; i++) A.o.push({ kind: 'corn', c: i, load: 1, r: 420 + i * 50, ph: Math.PI + i * 1.5, v: 1, y0: 500 + i * 120, a: i, w: 2 }); for (const o of A.o) { o.x = C.eye + Math.cos(o.ph) * o.r; o.z = Math.sin(o.ph); o.y = o.y0; }
  },
  airStep(st, dt) {
    const A = st.air, C = st.C, p = G.players[0], I = p.input, x0 = A.x, y0 = A.y; A.t += dt; A.h = Math.min(1, A.h + dt / 17); if (st.fail) return; const dx = (I.right ? 1 : 0) - (I.left ? 1 : 0), dy = (I.down ? 1 : 0) - (I.up || I.jump ? 1 : 0), ax = dx * 1000 + Math.cos(A.t * 1.3) * 130 + (Math.abs(A.x - C.eye) > 360 ? (C.eye - A.x) * 3 : 0), ay = dy * 900 + Math.sin(A.t * 1.9) * 120 + (A.t < 1.4 ? (720 - A.y) * 6 : 0); st.gas = dx > 0 ? 1 : 0; A.vx += (ax - A.vx * 2.6) * dt; A.vy += (ay - A.vy * 2.6) * dt; A.x += A.vx * dt; A.y = clamp(A.y + A.vy * dt, 540, 900 + Math.max(0, 1.2 - A.t) * 3000); A.tilt += (clamp(A.vx / 1500 + Math.sin(A.t * 1.7) * 0.13, -0.32, 0.32) - A.tilt) * Math.min(1, dt * 4);
    this.hang(st, A.x, A.y, A.tilt, (A.vx + 0) , dt); st.fr = [clamp(A.vx - (A.pvx || 0), -14, 14), clamp(A.vy - (A.pvy || 0), -14, 14), 0]; A.pvx = A.vx; A.pvy = A.vy; st.v = A.vx; void x0; void y0;
    if (SEA.pressed(p) && st.horn <= 0.5) { p.pendingAct = false; st.horn = 0.9; this.honk(st); } st.horn = Math.max(0, st.horn - dt); const K = A.o.find(o => o.kind === 'king'); if (K) K.y0 += (clamp(330 + (A.t - 6) * 90, 330, 700) - K.y0) * dt * 3;
    // what they lost on the road is in here too
    A.nx = (A.nx || 2.5) - dt; if (A.nx < 0 && A.n1 !== 14) { A.n1 = (A.n1 || 0) + 1; A.nx = 1.05; const i = A.n1; A.o.push({ kind: ['bale', 'pump', 'sack', 'bale', 'crate', 'corn', 'coop'][i % 7], c: i, load: 1, r: 400 + (i * 83) % 230, ph: Math.PI, v: 0.75 + (i % 3) * 0.14, y0: 480 + (i * 211) % 440, a: i, w: 1 + i % 2, x: C.eye - 500, y: 900, z: 0 }); }
    for (const o of A.o) { o.ph += o.v * dt; o.z = Math.sin(o.ph); o.a += o.w * dt; o.moo = Math.max(0, (o.moo || 0) - dt); let tx = C.eye + Math.cos(o.ph) * o.r, ty = o.y0 + Math.sin(o.ph * 0.7 + o.r) * 60; if (o.kind === 'king' && A.t > 19) ty = A.y - 40; if (o.bat) { o.r += 500 * dt; if (o.r > 1300) o.out = 1; } o.x = tx; o.y = ty; if (o.moo > 0) o.y -= 60 * o.moo;
      if (o.z > 0.35 && o.load) { const [lx, ly] = this.toL(st, o.x, o.y), [hw, hh] = this.KIND[o.kind]; if (Math.abs(lx) < 180 + hw * 0.4 && ly < 0 && ly > -200 - hh * 0.4) { o.out = 1; const b = this.piece(o.kind, clamp(lx, -150, 150), Math.min(ly, this.pileY(st, clamp(lx, -150, 150)) - hh - 6), o.kind === 'king' ? 0 : o.a, o.c); if (o.kind === 'king') b.x = clamp(b.x, -100, 100); b.vx = 0; b.vy = 60; st.load.b.push(b); A.got++; this.caught(st, o); } }
      else if (o.z > 0.2 && !o.load && !o.bat && !(o.cool > 0) && Math.hypot(o.x - st.T.x, o.y - st.T.y + 70) < 96) { o.cool = 1.4; A.vx += o.x > st.T.x ? -420 : 420; A.vy += o.y > st.T.y - 70 ? -260 : 260; Sfx.play(o.kind === 'cow' ? 'rdMoo' : 'rdBonk'); this.say(o.kind === 'cow' ? 'MOOO!' : 'CLONK!', o.x, o.y - 60, '#ffffff', 34); fxShake(0.12); this.jolt(st, 60); } o.cool = Math.max(0, (o.cool || 0) - dt); }
    A.o = A.o.filter(o => !o.out); if (Math.floor(A.t / 1.6) !== Math.floor((A.t - dt) / 1.6)) Sfx.play('rdRoar', 0.8);
    if (A.h >= 1 && !K && !A.o.some(o => o.kind === 'king') && A.t > 12) { st.ph = 'top'; A.t = 0; Sfx.play('rdUp'); this.say('POP!', st.T.x, st.T.y - 160, '#ffffff', 60); fxShake(0.24); A.yy = A.y; }
  },
  // the rig hangs in the air at X, Y (the middle between tractor and wagon)
  hang(st, X, Y, a, v, dt) { const h = this.HITCH / 2, c = Math.cos(a), s = Math.sin(a); for (const [R, d] of [[st.T, h], [st.W, -h]]) { R.x = X + d * c; R.y = Y + d * s; R.a = a + (d > 0 ? 0.05 : -0.03) * Math.sin(G.clock * 3 + d); for (const q of R.w) { q.y = R.y + Math.sin(R.a) * q.o; q.vy = 0; q.gr = 0; } } st.T.spin += 200 * dt; },
  topStep(st, dt) { // out at the top: it is quiet up there; then down under a bed sheet
    const A = st.air, C = st.C; A.t += dt; const u = Math.min(1, A.t / 3.4), y = A.yy - 1000 * Math.sin(Math.min(1, u * 1.25) * 1.571) + 200 * u * u; A.x += (C.eye - A.x) * dt; this.hang(st, A.x, y, -0.18 + 0.4 * u, 0, dt); st.fr = [0, 0, 0]; st.gas = 0; if (u > 0.55 && !A.moon) { A.moon = 1; this.say('ooooh...', A.x, y - 200, '#fff6d0', 34); }
    if (A.t > 3.4) { st.ph = 'drive'; st.air = null; const x = C.land - 500, X = x; st.T = this.rig(st, X, [-52, 58]); st.W = this.rig(st, X - this.HITCH, [-112, 112]); for (const R of [st.T, st.W]) for (const q of R.w) { q.y = st.f(X) - 1500; q.gr = 0; q.vy = 60; } for (const R of [st.T, st.W]) R.y = st.f(X) - 1500; st.v = 210; st.para = 1; st.cam = null; for (let i = 0; i < 6; i++) st.fly.push({ kind: 'corn', c: i, x: X + 240 + i * 190, y: st.f(X) - 1290 + i * 175, vx: 0, vy: 0, a: 0.4, w: 0.8, t: 0, g: 0.001, hang: 1 }); st.wipe = 1; }
  },
};

MODES.haytractor = {
  setup(st) { Object.assign(st, RIDE.fresh()); this.pose(st); this.frame(st, 0); },
  pose(st) { const T = st.T, B = st.bo, a = G.players[0], b = G.players[1], [X, Y] = RIDE.toW(st, B.x, B.y); a.x = T.x - 40 - a.w / 2; a.y = T.y - 112 - a.h; b.x = X - b.w / 2; b.y = Y - b.h; for (const p of [a, b]) { p.vx = p.vy = 0; p.grounded = true; } },
  // the camera: both of them and what is coming; wider when it goes fast, high when they fly
  frame(st, dt) {
    const S = RIDE, T = st.T, C = st.C; let w = 1130 + clamp(st.v, 0, 560) * 0.36, cx = T.x - 40 + clamp(st.v, -100, 560) * 0.36, cy; const gy = (st.f(T.x - 250) + st.f(T.x + 100) + st.f(T.x + 420)) / 3; cy = gy - w * 0.5625 * 0.24; const up = gy - T.y; if (up > 60) cy -= (up - 60) * 0.8;
    if (st.tw && !st.air) { w = Math.max(w, 1360); cx = T.x - 130; cy = gy - w * 0.5625 * 0.26; } if (st.air) { w = 1420; cx = C.eye + (st.air.x - C.eye) * 0.35; cy = st.ph === 'top' ? T.y - 90 : 690; } if (st.para) { w = 1240; cx = T.x + 60; cy = T.y + 90; } if (st.baler || st.combine) w = Math.max(w, 1290);
    if (st.ph === 'win') { w = 1240; cx = C.end - 40; cy = st.f(C.end) - 250; } else if (T.x > C.barn - 900 && !st.para && !st.air) { w = 1440; cy = Math.min(T.y, gy) - 170; } const h = w * 0.5625, s = st.cam, k = dt ? Math.min(1, dt * (st.para || st.ph === 'top' ? 5 : 3.2)) : 1, q = { w, x: cx - w / 2, y: cy - h / 2 }; if (s) { q.w = s.w + (w - s.w) * Math.min(1, dt * 1.6); const u = Math.min(1, dt * 7); q.x = s.x + st.v * dt * (st.air ? 0 : 1) + (cx - q.w / 2 - s.x - st.v * dt * (st.air ? 0 : 1)) * k; q.y = s.y + (cy - q.w * 0.28125 - s.y) * (st.para ? u : k); } st.cam = q; Cam.shot = { x: Math.max(0, q.x), y: q.y, w: q.w, h: q.w * 0.5625, t: 1, min: 0.5 };
  },
  step(dt) {
    const st = G.mst, S = RIDE, C = st.C; st.t += dt; const x = st.T.x;
    if (st.fail) { st.fail.t += dt; const u = Math.exp(-dt * 2.4); st.v *= u; for (const R of [st.T, st.W]) { for (const q of R.w) { const g = S.gapAt(C, R.x + q.o) || (C.bridge.fall >= 0 && R.x > C.bridge.x0 - 200 && R.x < C.bridge.x1 && st.fail.why === 'fall' ? { y: 0 } : null); q.vy += S.GV * dt; q.y += q.vy * dt; if (!g && q.y > st.f(R.x + q.o)) { q.y = st.f(R.x + q.o); q.vy = 0; } } R.x += st.v * dt; if (R === st.W) R.x = st.T.x - S.HITCH; R.y = (R.w[0].y + R.w[1].y) / 2; if (st.fail.why === 'twist') { R.y -= 400 * st.fail.t * st.fail.t; R.a += dt * 3; } } S.loadStep(st, dt); S.flyStep(st, dt); if (st.fail && st.fail.t > 1.25) S.back(st); this.pose(st); this.frame(st, dt); return; }
    if (st.ph === 'air') S.airStep(st, dt); else if (st.ph === 'top') S.topStep(st, dt); else S.drive(st, dt); if (st.fail) return;
    if (st.para && (st.T.w[0].gr || st.W.w[0].gr)) { st.para = 0; st.v = Math.max(st.v, 260); S.jolt(st, 90); fxShake(0.18); Sfx.play('rdLand', 0.7); S.say('YEEHAW!', x, st.T.y - 190, '#ffd23f', 52); FX.dust(x, st.T.y, 0, 14); S.save(st, st.cp); }
    S.boStep(st, dt); S.loadStep(st, dt); if (st.fail) return; S.flyStep(st, dt); if (st.fail) return; if (st.ph === 'drive') S.along(st, dt); if (st.fail) return;
    // where they are, and what they have got
    const r = st.ph === 'air' || st.ph === 'top' ? 5 : C.part.reduce((m, q, i) => (st.T.x >= q - 1 ? i : m), 0); if (r > st.room || !st.told.t0) { st.told.t0 = 1; st.room = r; if (r !== 5) HUD.chapter(S.PARTS[r]); } for (let i = st.cp + 1; i < C.cps.length; i++) if (st.W.x > C.cps[i] && st.ph === 'drive' && st.W.w[0].gr) S.save(st, i); st.best = Math.max(st.best, S.count(st));
    if (st.ph === 'drive' && x > C.cliff - 6 && x < C.cliff + 300) S.suck(st);
    // the barn at the fair
    if (st.ph === 'drive' && x > C.barn && st.T.w[1].gr) { st.ph = 'win'; st.win = 0; st.total = S.count(st); st.cnt = 0; Sfx.play('rdBoom', 1.2); fxShake(0.2); S.say('SMAAASH!', x, st.T.y - 220, '#ffd23f', 56); S.straw(x + 60, st.T.y - 60, 50, 500); }
    if (st.ph === 'win') this.winStep(st, dt); this.pose(st); this.frame(st, dt);
  },
  // the load is counted into the barn, one thing after the other, the king last
  winStep(st, dt) {
    const S = RIDE; st.win += dt; if (Math.abs(st.v) > 1 || st.win < 1) return; st.wt = (st.wt || 0) + dt; const L = st.load.b.filter(b => b.im); st.out = st.out || []; for (const o of st.out) o.t += dt; if (L.length && st.wt > 0.1) { L.sort((a, b) => (a.kind === 'king' ? 1 : 0) - (b.kind === 'king' ? 1 : 0) || a.y - b.y); const b = L[0], K = b.kind === 'king'; if (K && st.wt < 0.7) return; st.wt = 0; const [X, Y] = S.toW(st, b.x, b.y); st.load.b.splice(st.load.b.indexOf(b), 1); st.out.push({ kind: b.kind, c: b.c, x: X, y: Y, a: b.a + st.W.a, t: 0, n: st.out.length }); st.cnt += S.KIND[b.kind][4]; Sfx.play(K ? 'rdKing' : 'rdCount', 1 + Math.min(1.1, st.out.length * 0.04)); if (K) { st.first = 0.001; S.say('FIRST PRIZE!', st.C.end + 330, st.f(st.C.end) - 380, '#ffd23f', 64); } }
    if (!L.length) { st.first = (st.first || 0.001) + dt; if (Math.random() < dt * 30) confetti(st.C.end - 300 + Math.random() * 800, st.f(st.C.end) - 420); if (st.first > 2.8 && !st.done) { st.done = 1; levelClear(); } }
  },
  idle() {},
  medals: { bronze: 'Bring the king to the fair', goals: [{ key: 'time', gold: 330, silver: 520 }, { key: 'load', gold: 22, silver: 12, more: true, word: 'on the wagon' }] },
  medalValues() { const st = G.mst; return { time: G.time, load: st.total || 0 }; },
  stats() { const st = G.mst; return `${st.total || 0} on the wagon at the fair, ${st.lost} lost on the road`; },
  backdrop() { return RIDEDraw.back(G.mst); },
  draw() { RIDEDraw.draw(G.mst); },
  drawTop() { RIDEDraw.top(G.mst); },
  hud() { RIDEDraw.hud(G.mst); },
};

Object.assign(Sfx.extra, {
  rdPutt(p) { this.tone(62 * (p || 1), 0.07, 'square', 0.022, 48 * (p || 1)); this.noise(0.04, { f: 260 * (p || 1), vol: 0.035 }); }, rdHorn(p) { const q = p || 1; for (const f of [311, 392]) this.tone(f * q, 0.34, 'sawtooth', 0.05, f * q * 0.98); this.tone(622 * q, 0.3, 'square', 0.015); }, rdHop(p) { this.tone(150 * (p || 1), 0.28, 'sine', 0.13, 520 * (p || 1)); this.noise(0.05, { f: 900, vol: 0.05 }); }, rdJump() { this.tone(330, 0.13, 'sine', 0.07, 640); }, rdLand(p) { this.tone(90 * (p || 1), 0.16, 'sine', 0.2, 44); this.noise(0.12, { f: 420 * (p || 1), to: 180, vol: 0.16 }); this.tone(420 * (p || 1), 0.05, 'square', 0.02, 200, 0.03); }, rdCrate(p) { this.noise(0.07, { f: 700 * (p || 1), vol: 0.12 }); this.tone(170 * (p || 1), 0.08, 'triangle', 0.08, 90); this.tone(230 * (p || 1), 0.06, 'triangle', 0.05, 120, 0.06); },
  rdThump(p) { this.noise(0.05, { f: 380 * (p || 1), vol: 0.07 }); this.tone(130 * (p || 1), 0.06, 'triangle', 0.04, 80); }, rdToss(p) { this.tone(260 * (p || 1), 0.18, 'sine', 0.05, 620 * (p || 1)); }, rdPop(p) { this.tone(200 * (p || 1), 0.12, 'square', 0.03, 520 * (p || 1)); this.noise(0.08, { f: 1200 * (p || 1), vol: 0.1 }); }, rdCatch(p) { this.tone(520 * (p || 1), 0.08, 'triangle', 0.07); this.tone(780 * (p || 1), 0.1, 'triangle', 0.05, 0, 0.05); this.noise(0.06, { f: 900, vol: 0.05 }); }, rdGold(p) { [988, 1319, 1760].forEach((f, i) => this.tone(f * (p || 1), 0.13, 'triangle', 0.055, 0, i * 0.05)); }, rdLost(p) { this.tone(420 * (p || 1), 0.3, 'triangle', 0.06, 160); },
  rdFork() { this.noise(0.1, { f: 1800, to: 900, vol: 0.07 }); }, rdYoink() { this.tone(300, 0.16, 'sine', 0.09, 980); this.noise(0.05, { f: 2400, vol: 0.05 }); }, rdBaa(p) { const q = p || 1; for (let i = 0; i < 5; i++) this.tone((330 + (i & 1) * 34) * q, 0.07, 'sawtooth', 0.03, 300 * q, i * 0.065); }, rdMoo(p) { const q = p || 1; this.tone(150 * q, 0.55, 'sawtooth', 0.05, 118 * q); this.tone(300 * q, 0.5, 'triangle', 0.05, 230 * q); }, rdCaw(p) { const q = p || 1; for (const d of [0, 0.17]) { this.tone(620 * q, 0.12, 'sawtooth', 0.035, 430 * q, d); this.noise(0.1, { f: 1500 * q, vol: 0.05, delay: d }); } }, rdPeck() { this.tone(900, 0.03, 'square', 0.025, 500); }, rdSnip() { this.noise(0.05, { f: 3800, vol: 0.12 }); this.tone(900, 0.5, 'sine', 0.05, 200); },
  rdSplat() { this.noise(0.22, { f: 600, to: 200, vol: 0.16 }); this.tone(110, 0.14, 'sine', 0.1, 60); }, rdBonk(p) { this.tone(190 * (p || 1), 0.14, 'square', 0.05, 70); this.noise(0.12, { f: 600 * (p || 1), vol: 0.18 }); }, rdOops() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.08, f * 0.94, i * 0.12)); }, rdWind() { this.noise(2.4, { f: 380, to: 900, vol: 0.12 }); }, rdBolt() { this.noise(0.12, { f: 5200, vol: 0.28 }); this.noise(1, { f: 700, to: 120, vol: 0.26, delay: 0.05 }); }, rdThunder() { this.noise(1.5, { f: 300, to: 90, vol: 0.2 }); this.tone(56, 1.2, 'sine', 0.12, 36); }, rdCreak() { this.tone(180, 0.4, 'sawtooth', 0.03, 260); this.tone(240, 0.3, 'sawtooth', 0.025, 170, 0.3); }, rdPlank(p) { this.noise(0.06, { f: 900 * (p || 1), vol: 0.1 }); this.tone(260 * (p || 1), 0.08, 'triangle', 0.05, 120); },
  rdRumble() { this.tone(52, 1.4, 'sawtooth', 0.05, 70); this.noise(1.2, { f: 200, vol: 0.12 }); }, rdRoar(p) { const q = p || 1; this.noise(1.3, { f: 240 * q, to: 420 * q, vol: 0.17 }); this.tone(58 * q, 1.2, 'sawtooth', 0.04, 80 * q); }, rdFall() { this.tone(1200, 0.7, 'sine', 0.06, 260); }, rdBoom(p) { const q = p || 1; this.tone(100 * q, 0.5, 'sine', 0.24, 34); this.noise(0.5, { f: 1500 * q, to: 160, vol: 0.26 }); }, rdUp() { this.tone(240, 1.1, 'sine', 0.09, 1300); [784, 988, 1175].forEach((f, i) => this.tone(f, 0.7, 'triangle', 0.04, 0, 0.8 + i * 0.16)); }, rdCount(p) { this.tone(440 * (p || 1), 0.07, 'triangle', 0.08); this.tone(660 * (p || 1), 0.09, 'triangle', 0.05, 0, 0.03); }, rdKing() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { this.tone(f, 0.3, 'triangle', 0.08, 0, i * 0.09); this.tone(f / 2, 0.3, 'square', 0.02, 0, i * 0.09); }); this.tone(66, 0.4, 'sine', 0.2, 40); },
});

// the map is only its size and the two starts (js/levels/level-list.js has the rest of the level)
Object.assign(LEVELS.find(l => l.name === 'Tractor & Trailer'), Land.make(RIDE.COLS, RIDE.ROWS, m => { m.put(12, 46, '1'); m.put(5, 46, '2'); }));
