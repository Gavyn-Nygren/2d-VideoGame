/* Pip & Bo - 20-1 Volcano Dragon: what happens where (Dec 2026). One function per part of the way, called every tick while
   the pair is in it; enter() starts a part. The rules they share are in volcano-dragon.js. */
'use strict';

const VD_PIL = [5905, 6520, 7060], VD_TOP = 2394, VD_WEDGE = 54;
// how the lift goes: at these heights he tries something. L and R: fire from that side, S: rocks from above
const VD_LIFT = [[3640, 'L'], [3330, 'R'], [3130, 'S'], [2800, 'R']], VD_WIN = [3270, 2766];

Object.assign(MODES.dragon, {
  enter(st, part) {
    const X = VDX, Q = VDW(), c = st.c; st.part = part; st.pt = 0; st.br = null; c.lava = null; c.clip = null; c.glow = 0; c.puff = 0; c.jaw = 0; const seen = st.seen[part]; st.seen[part] = 1;
    if (part === 'home') { HUD.chapter('Big Cake Day'); Object.assign(c, { x: 1500, y: Q.f(1100) - 900, fly: true, wing: 1, flap: 2.2 }); }
    if (part === 'slope') { st.sl = { s: 0, t: 0, n: 0, rt: 0 }; this.fly(st, st.h[0].x + 700, Q.f(2100) - 420); Object.assign(c, { x: 2700, y: Q.f(2700) - 700, face: -1 }); if (!seen) HUD.chapter('Ash Slope', 'He is home. We are not.'); }
    if (part === 'bridge') { if (!seen) HUD.chapter('The Rope Bridge'); if (!st.goal) { Object.assign(c, { x: 3100, y: 3300 }); } }
    if (part === 'lift') { HUD.chapter('The Old Lift', 'Bo hammers, Pip shields'); Object.assign(c, { x: X.lift - 900, y: 3300 }); this.fly(st, X.lift - 700, 3300); st.lift.want = st.lift.y; }
    if (part === 'tub') { HUD.chapter("Cinder's Hot Tub", 'Knock out the wedge'); Object.assign(st.tub, { s: 'come', t: 0 }); if (st.tub.k > 2) { st.tub.k = 0; st.tub.pil = [0, 0, 0]; } Object.assign(c, { x: 6500, y: 1700 }); this.fly(st, VD_PIL[0], VD_TOP, true); }
    if (part === 'golf') { HUD.chapter('Gong Gorge', 'Pip curls up, Bo hits'); if (st.tee.k > 2) st.tee.k = 0; if (!st.goal) Object.assign(c, { x: 8600, y: 1900 }); c.foam = 0; this.fly(st, X.guard, Q.f(X.guard), true); }
    if (part === 'den') { st.goal = null; Object.assign(c, { x: X.bed, y: Q.f(X.bed), face: -1, fly: false, flap: 0, wing: 0, eye: 'shut', arms: 'shy', hat: 1, tx: -78, ty: -196, hr: 0, tail: 0 }); }
    if (part === 'surf') { st.race.go = 0; st.hush = 0; for (const h of st.h) Object.assign(h, { mode: 'surf', x: X.slide - (h.k ? 26 : -14), y: Q.f(X.slide), vx: 330, vy: 0, on: true, air: false, plat: null, stun: 0, rot: 0, sh: 0, sw: 0, spill: 0, trick: 0, boost: 0.6, tuck: 0, safeT: 1 }); HUD.chapter('Race you home!', 'Three gates. Most gates wins'); st.cake.at = 'back'; Object.assign(c, { hat: 1, arms: '', eye: 'happy', tail: 0.4, fly: true, wing: 1, flap: 2.1 }); st.quake = 3; Sfx.play('vdErupt'); }
    if (part === 'party') { st.lim = [36000, X.end]; for (const h of st.h) Object.assign(h, { mode: 'auto', to: X.cake - (h.k ? 96 : 152), stun: 0, rot: 0, sh: 0 }); st.cake.at = 'home'; this.fly(st, X.cake + 210, Q.f(X.cake + 210), true); }
  },
  fly(st, x, y, land = false, k = 5.2) { st.goal = { x, y, land, k }; Object.assign(st.c, { fly: true, wing: 1, flap: 2.2 }); },
  dragon(st, dt) {
    const c = st.c, g = st.goal; c.vx = c.vx || 0; c.vy = c.vy || 0;
    if (g) { const k = g.k, w = 2 * Math.sqrt(k); c.vx += ((g.x - c.x) * k - c.vx * w) * dt; c.vy += ((g.y - c.y) * k - c.vy * w) * dt; const m = g.max || 900, v = Math.hypot(c.vx, c.vy); if (v > m) { c.vx *= m / v; c.vy *= m / v; } c.x += c.vx * dt; c.y += c.vy * dt; c.rot = clamp(c.vx / 2600, -0.24, 0.24) * (c.fl); const near = Math.hypot(g.x - c.x, g.y - c.y); if (g.land && near < 26) { c.x = g.x; c.y = g.y; c.vx = c.vy = 0; c.rot = 0; Object.assign(c, { fly: false, wing: 0, flap: 0, sq: 0.2 }); st.goal = null; Sfx.play('vdThud'); fxShake(0.3); Cam.kick(0, 9); FX.dust(c.x - 60, c.y, -1, 9); FX.dust(c.x + 60, c.y, 1, 9); if (this.landed) this.landed(st); } if (c.fly && Math.floor(c.fp / 6.283) !== c.lastF) { c.lastF = Math.floor(c.fp / 6.283); if (Cam.see(c.x, c.y, 200)) Sfx.play('vdFlap'); } }
    c.gx = clamp((this.mid(st) - c.x) / 300 * -c.face, -1, 1) * -1; c.gy = clamp((st.h[0].y - c.y + 240) / 300, -1, 1); if (c.shock > 0) { c.shock -= dt; c.eye = c.sEye || 'wide'; c.arms = 'up'; if (c.shock <= 0) { c.arms = c.arm0 || ''; c.eye = 'angry'; } } Cinder.step(c, dt);
    const low = st.part === 'tub' && !c.fly ? 58 : 0; // (on a pillar he leans down to them)
    if (st.br) { const b = st.br; c.tx = -118 - (b.s === 'blow' ? 10 : -26); const want = Math.atan2(b.y - (c.y - 220 * c.s), Math.abs(b.x - c.x)); c.ty = -214 + low + clamp(want, -0.6, 1) * 50; c.hr = -clamp(want, -0.7, 1.1) * 0.85; c.wing = c.fly ? 1 : 0.5; } else if (!c.pose) { c.tx = -95 - low * 0.3; c.ty = -232 + low; c.hr = -low * 0.004; if (!c.fly) c.wing = 0; }
  },
  shock(st, s, eye = 'wide') { const c = st.c; c.shock = s; c.sEye = eye; },

  /* ----- the village ----- */
  before(st) {
    const E = st.tee, h = st.h[0]; E.tee = false; if (st.part === 'golf' && E.k < 3 && h.mode === 'walk' && h.on) { const t = VDW().tees[E.k]; E.tee = E.near = Math.abs(h.x - t.x) < 44; if (E.k === 0 && Math.abs(h.x - VDX.chain) < 50) E.near = true; if (E.k === 1 && Math.abs(h.x - VDX.winch) < 50 && h.y < 1900) E.near = true; }
    if (st.hush > 0) st.hush = Math.max(0, st.hush - DT);
  },
  home(st, dt) {
    const X = VDX, Q = VDW(), c = st.c, S = st.home; S.t = (S.t || 0) + dt; const next = s => { S.s = s; S.t = 0; };
    if (S.s < 4) st.lim[1] = X.cart - 74;
    if (S.s === 0 && S.t > 1.1) { next(1); c.x = 1500; c.y = Q.f(1000) - 760; this.fly(st, X.cart + 262, Q.f(X.cart + 262), true, 7); Sfx.play('vdInhale', 0.8); }
    else if (S.s === 1 && !st.goal) { next(2); c.pose = 1; c.eye = 'wide'; this.moods(st, 'scared', 2.4); for (const h of st.h) if (h.on) { h.vy = -240; h.on = false; } }
    else if (S.s === 2) { c.tx = -118; c.ty = -128 + Math.sin(S.t * 9) * 6; c.hr = -0.18; c.eye = S.t > 0.5 ? 'happy' : 'wide'; if (S.t > 1.25) { next(3); st.cake.at = 'arms'; c.arms = 'hold'; c.eye = 'happy'; Sfx.play('vdHop'); FX.dust(X.cart, Q.f(X.cart) - 40, 0, 6); } }
    else if (S.s === 3) { c.tx = -80; c.ty = -246; c.hr = 0.2; c.jaw = S.t > 0.3 && S.t < 0.95 ? 0.9 : 0; if (S.t > 0.3 && !S.r) { S.r = 1; Sfx.play('vdRoar'); fxShake(0.24); } if (S.t > 1.05) { next(4); c.pose = 0; c.jaw = 0; c.eye = ''; c.face = 1; st.lim[1] = 1e9; this.fly(st, 2900, 3000, false, 1.6); st.goal.max = 700; HUD.chapter('He took the cake!'); FX.dust(c.x, c.y, -1, 12); FX.dust(c.x, c.y, 1, 12); this.moods(st, 'fierce', 2); } }
    if (Math.max(st.h[0].x, st.h[1].x) > 1470 && S.s >= 4) { c.arms = ''; st.cake.at = 'den'; this.go(st, 'slope'); }
  },

  /* ----- the slope: fire, then boulders ----- */
  slope(st, dt) {
    const Q = VDW(), X = VDX, c = st.c, S = st.sl, front = Math.max(st.h[0].x, st.h[1].x), m = this.mid(st); S.t += dt;
    if (S.s === 0) { st.goal.x = m + 390; st.goal.y = Q.f(m + 390) - 44; c.face = -1; if (!st.br && S.t > 1.5) { if (S.n >= 2 || (S.n >= 1 && front > 1760)) { S.s = 1; S.t = 0; this.fly(st, X.bold, Q.f(X.bold), true, 3); c.face = 1; } else { this.breathe(st, { aim: S.n ? 1.1 : 1.7, blow: 0.95 }); S.n++; S.t = -1.6; } } }
    else if (S.s === 1) {
      st.lim[1] = X.bold - 420; if (!st.goal) { c.face = -1; c.pose = 0; S.rt -= dt; if (S.rt < 0.36 && S.rt > 0) { c.arms = 'up'; c.jaw = 0.4; } else if (!(c.shock > 0)) { c.arms = ''; c.jaw = 0; c.eye = 'angry'; } if (S.rt <= 0 && front > 1750) { const kind = Math.min(6, S.miss || 0); S.rt = 1.5 + kind * 0.16; const r = 27 + (S.k = (S.k || 0) + 1) % 3 * 4; st.rocks.push({ x: X.bold - 118, y: Q.f(X.bold - 118) - 60, vx: -190, vy: -200, v: 262 + S.k % 3 * 26 - kind * 16, r, rot: 0, s: S.k }); Sfx.play('vdHop'); } }
      if (st.ret >= 3 && !(c.shock > 0)) { S.s = 2; st.lim[1] = 1e9; c.arms = ''; c.jaw = 0; c.shock = 0; c.face = 1; this.fly(st, 4900, 3150, false, 1.8); st.goal.max = 620; Sfx.play('vdRoar'); for (const r of st.rocks) if (!r.back) { r.dead = true; this.rubble(st, r, 0.8); } }
    }
    if (front > 3440) this.go(st, 'bridge');
  },
  noseBonk(st, r) { const c = st.c, m = Cinder.mouth(c); st.ret++; this.rubble(st, { x: m.x, y: m.y, r: r.r }, 1); this.word(['BONK!', 'RIGHT ON THE NOSE!', 'STRIKE THREE!'][Math.min(2, st.ret - 1)], c.x - 230, c.y - 292, '#ffe27a', 34); if (st.ret > 2) for (const q of st.rocks) if (!q.back) { q.dead = true; this.rubble(st, q, 0.8); } Sfx.play('vdBonk'); this.shock(st, 0.9, 'dizzy'); c.rot = 0.1; c.sq = 0.14; Cam.punch(0.05); this.mood(st.h[1], 'joy', 1.4); hitStop(0.06); },

  /* ----- the bridge ----- */
  bridge(st, dt) {
    const X = VDX, B = st.bridge, c = st.c, a = Math.min(st.h[0].x, st.h[1].x), b = Math.max(st.h[0].x, st.h[1].x);
    if (!B.on && a > 3630 && a < 4200) { B.on = true; B.t = 0; Object.assign(c, { x: 2950, y: 3500, face: 1 }); this.fly(st, 3300, 3800, false, 9); this.moods(st, 'scared', 1.6); }
    if (B.on) {
      B.t += dt; for (const h of st.h) h.safe = [4500, VDW().f(4500)];
      if (B.t > 0.45 && !B.lit) { B.lit = true; Sfx.play('vdFire', 0.9); fxShake(0.2); this.bang(X.bridge[0] + 10, 3880, 0.8); } c.jaw = B.t > 0.4 && B.t < 1.3 ? 1 : B.cut ? c.jaw : 0; if (!st.br) c.glow = B.t < 1.3 ? 1 : 0;
      if (B.lit && B.front < X.bridge[1]) { const wait = st.br ? 0.3 * clamp((a - B.front - 130) / 60, 0, 1) : 1; /* (it never gets to whoever stands behind the shield) */ B.front += (150 + clamp((a - B.front - 230) * 0.7, 0, 200)) * wait * dt; if (Math.random() < dt * 40) FX.sparks(B.front, 3900, 2, '#ffb04a', -1.57, 1, 220); if (Math.random() < dt * 9) this.bit(st, 'plank', B.front - 8, 3910, { vx: _fxR(-30, 30), vy: -40 }); }
      if (!B.cut && b > 3930 && a > 3760) { B.cut = 1; Object.assign(c, { x: 5250, y: 3560, face: -1 }); this.fly(st, 4640, 3790, false, 7); B.bt = 0; } if (B.cut === 1) { B.bt += dt; if (B.bt > 0.5) { B.cut = 2; this.breathe(st, { aim: 1.1, blow: 0.8 }); } } if (B.cut === 2 && !st.br) { B.cut = 3; c.face = -1; this.fly(st, X.lift - 760, 3100, false, 2.4); }
      for (const h of st.h) if (h.mode === 'walk' && h.plat && h.plat.k === 'bridge' && h.x < B.front + 12 && B.lit) { if (this.bonk(st, h, 'HOT FOOT!', { vx: 420, vy: -400, stun: 0.3, soot: 1, snd: 'vdHot', safe: 1 })) h.x = B.front + 26; }
    }
    if (a > 4432) { B.front = 1e6; B.on = true; st.lim[0] = X.bridge[1] + 14; this.go(st, 'lift'); }
  },

  /* ----- the lift: Bo hits the plate, Pip turns the shield to the fire ----- */
  lift(st, dt) {
    const X = VDX, L = st.lift, c = st.c, [p, b] = st.h, on = h => h.mode === 'walk' && h.plat && h.plat.k === 'lift', both = on(p) && on(b), up = L.y < 3820; L.both = both; L.still += dt; L.hitT = Math.max(0, (L.hitT || 0) - dt);
    // (who jumps while it goes up comes down on it again)
    if (up && L.y > X.liftTop + 3) for (const h of st.h) { if (L.done && !h.aboard) continue; h.x = clamp(h.x, X.lift + 14, X.lift + X.liftW - 14); if (h.aboard && h.mode === 'walk' && h.y > L.y) Object.assign(h, { y: L.y, vy: 0, on: true, plat: st.plats.find(q => q.k === 'lift') }); }
    for (const h of st.h) h.aboard = on(h) || h.aboard && !h.on;
    // somebody still at the bottom? It comes down for them
    if (L.done) { const low = st.h.find(h => h.mode === 'walk' && h.y > X.liftTop + 300), y0 = L.y; L.y = clamp(y0 + (low && !low.aboard ? 520 : -420) * dt, X.liftTop, 3868); if (L.y !== y0) for (const h of st.h) if (on(h)) h.y += L.y - y0; }
    if (L.done) { if (st.lim[0] < X.lift + 14 && Math.max(p.y, b.y) < X.liftTop + 60) st.lim[0] = X.lift + 14; } // (the tower's own posts keep them up there)
    if (!L.done && L.y > X.liftTop + 0.5) { if (L.still > 1.3) L.want = Math.min(3868, L.want + (both ? 24 : 110) * dt); // (down again to whoever is not on it yet)
       // (not past a window while he aims out of it: he would blow up through the floor. Nor past the place of his next trick)
       const nx = VD_LIFT[L.ev], w = L.now === 'R' && !(L.k && !st.br) ? VD_WIN[L.ev === 2 ? 0 : 1] + 60 : L.now && nx ? nx[0] + 34 : 0; L.want = Math.max(L.want, w - 50);
       const y0 = L.y; L.y += clamp((Math.max(L.want, w) - L.y) * Math.min(1, dt * 7), -400 * dt, 200 * dt); L.y = Math.max(X.liftTop, L.y); for (const h of st.h) if (on(h)) h.y += L.y - y0; }
    if (L.want <= X.liftTop && L.y < X.liftTop + 3) { L.y = X.liftTop; if (!L.done) { L.done = 1; Sfx.play('vdThud'); fxShake(0.12); c.clip = null; this.fly(st, 6500, 1700, false, 2); st.br = null; c.face = 1; } }
    // his tricks
    const e = VD_LIFT[L.ev]; if (!L.now && e && L.y < e[0] + 40 && !L.done) { L.now = e[1]; L.t = 0; L.ev++; L.k = 0; if (L.now === 'R') { const w = VD_WIN[L.ev === 2 ? 0 : 1]; st.goal = null; Object.assign(c, { x: X.cliff + 520, y: w + 226, face: -1, fly: false, wing: 0, flap: 0, clip: w, vx: 0, vy: 0 }); } else if (L.now === 'L') { Object.assign(c, { clip: null, x: X.lift - 1000, y: L.y - 200, face: 1 }); this.fly(st, X.lift - 330, L.y + 40, false, 9); } }
    if (L.now) {
      L.t += dt; if (L.now === 'L') { c.face = 1; if (st.goal) { st.goal.x = X.lift - (L.t > 3.4 ? 1100 : 320); st.goal.y = L.y + 60 - (L.t > 3.4 ? 260 : 0); st.goal.k = L.t > 0.6 ? 30 : 9; } if (L.t > 0.75 && !L.k) { L.k = 1; this.breathe(st, { aim: 1.15, blow: 1 }); } if (L.t > 4.2) L.now = ''; }
      if (L.now === 'R') { if (!L.k || (st.br && st.br.s === 'aim')) c.x += (X.cliff + 300 - c.x) * Math.min(1, dt * 6); if (L.t > 0.6 && !L.k) { L.k = 1; this.breathe(st, { aim: 1.15, blow: 1 }); } if (L.k && !st.br) { c.x += 500 * dt; if (c.x > X.cliff + 560) { c.clip = null; c.x = 6300; c.y = 1800; L.now = ''; } } }
      if (L.now === 'S') { if (L.k < 6 && L.t > L.k * 0.42) { const x = L.k % 2 ? b.x : p.x + (L.k % 3 - 1) * 30; st.balls.push({ k: 'rock', x, y: L.y - 760, x1: x, y1: L.y, vy: 60, t: -0.35, lift: true, s: L.k, r: 17 }); L.k++; if (L.k === 1) { st.quake = 1.6; Sfx.play('vdRumble'); } } if (L.t > 3.4) L.now = ''; }
    }
    for (const q of st.balls) if (q.lift) q.y1 = L.y; if (Math.min(p.x, b.x) > X.cliff + 40) { st.lim[0] = X.cliff + 20; this.go(st, 'tub'); }
  },
  toasted(st) { if (st.part === 'lift' && !(st.lift.slip > st.t)) { st.lift.slip = st.t + 1; st.lift.want = Math.min(3868, st.lift.want + 70); Sfx.play('vdChain'); } },

  /* ----- the hot tub: three pillars ----- */
  tub(st, dt) {
    const X = VDX, U = st.tub, c = st.c, k = U.k, front = Math.max(st.h[0].x, st.h[1].x); U.t += dt; const near = front > VD_PIL[k] - 300; U.bT -= dt;
    if (U.s === 'come') { if (!st.goal) { U.s = 'sit'; U.t = 0; U.n = 0; U.rest = 0.7; c.face = -1; c.eye = 'angry'; c.lava = null; } }
    else if (U.s === 'sit') {
      c.face = -1; if (!(c.shock > 0)) c.eye = 'angry'; if (near && !st.br && !(c.shock > 0)) { U.rest -= dt; if (U.rest <= 0) { U.n++; if (k === 1 && U.n % 2) { for (let i = 0; i < 3; i++) { const h = st.h[i % 2], x = clamp(h.x + (i === 2 ? 60 : 0), 6286, 6590), m = Cinder.mouth(c); st.balls.push({ k: 'fire', x: m.x, y: m.y, x0: m.x, y0: m.y, x1: x, y1: VDW().f(x), t: -i * 0.42, T: 1.25, h: 210, r: 15 }); } U.rest = 2.6; c.jaw = 0.9; U.spit = 1.2; Sfx.play('vdRoar'); } else if (k === 2) { U.s = 'suck'; U.t = 0; Sfx.play('vdInhale', 2.3); if (!U.barrel) this.barrel(st); } else { this.breathe(st, { aim: 1.15, blow: 1 }); U.rest = 1.15; } } }
      if (U.spit > 0) { U.spit -= dt; c.jaw = U.spit > 0 ? 0.9 : 0; c.tx = -90; c.ty = -240; c.hr = 0.3; }
    } else if (U.s === 'suck') {
      c.jaw = 1; c.pose = 1; c.tx = -140; c.ty = -190; c.hr = -0.42; c.eye = 'angry'; const m = Cinder.mouth(c); for (const h of st.h) if (h.mode === 'walk' && h.x > 6860) h.wind = h.k === 0 && h.sh > 0.5 ? 20 : 74; if (Math.random() < dt * 70) { const x = m.x - _fxR(80, 420), y = m.y + _fxR(-60, 260); fxAdd({ kind: 'soft', x, y, vx: (m.x - x) * 2.3, vy: (m.y - y) * 2.3, life: 0.42, col: 'rgba(255,226,196,0.35)', size: _fxR(3, 7), grav: 0 }); }
      if (U.t > 2.5) { U.s = 'sit'; c.pose = 0; c.jaw = 0; this.breathe(st, { aim: 0.8, blow: 0.9 }); U.rest = 1; }
    } else if (U.s === 'ah') {
      c.pose = 1; c.tx = -80; c.ty = -250 - U.t * 24; c.hr = 0.3 + U.t * 0.3; c.eye = 'shut'; c.puff = Math.min(1, U.t * 1.4); c.jaw = U.t > 0.7 ? 0.7 : 0; if (U.t > 1.15) { c.pose = 0; U.s = 'choo'; U.t = 0; U.hp[2]--; Sfx.play('vdSneeze'); this.word('ACHOO!', c.x - 90, c.y - 370, '#ffffff', 44); this.breathe(st, { aim: 0.06, blow: 0.75, wide: 34 }); fxShake(0.4); Cam.kick(-14, 0); }
    } else if (U.s === 'choo') { if (U.hp[2] <= 0) { if (U.t > 0.5) this.topple(st); } else if (!st.br) { U.s = 'sit'; U.rest = 0.7; this.barrel(st); } }
    else if (U.s === 'fall') {
      const u = Math.min(1, U.t / 0.95), a = u * u * 1.5708, H0 = 272; U.pil[k] = Math.min(0.999, u); c.face = -1; c.arms = 'up'; c.eye = 'wide'; c.wing = 0.7; c.flap = 5; c.pose = 1; c.tx = -70; c.ty = -246; if (a < 0.7) { c.x = VD_PIL[k] + Math.sin(a) * H0; c.y = 2666 - Math.cos(a) * H0; c.rot = a * 0.8; U.vx = 170; U.vy = -120; } else if (!U.in) { U.vy += 1500 * dt; c.x += U.vx * dt; c.y += U.vy * dt; c.rot += dt * 1.1; if (c.y > 2770) { U.in = 1; this.bigSplash(st, c.x); c.rot = 0; } }
      if (u >= 1 && U.pil[k] < 1) { U.pil[k] = 1; Sfx.play('vdThud'); fxShake(0.35); Cam.kick(0, 12); FX.dust(VD_PIL[k] + 80, 2640, -1, 8); FX.dust(VD_PIL[k] + 340, 2640, 1, 10); }
      if (U.in && U.t > 1.9) { U.s = 'soak'; U.t = 0; c.foam = 1; c.flap = 0; c.wing = 0; c.arms = ''; }
    } else if (U.s === 'soak') { // up he comes, with a beard of bubbles
      const x = k < 2 ? VD_PIL[k + 1] + 170 : 7300, u = Math.min(1, U.t / 0.7); if (U.t < dt * 2) { c.x = Math.min(c.x + 60, x); } c.lava = 2742; c.pose = 1; c.x += (x - c.x) * Math.min(1, dt * 1.8); c.y = 2960 - 74 * u + Math.sin(st.t * 3) * 5; c.face = -1; c.eye = U.t < 0.8 ? 'dizzy' : 'angry'; c.tx = -90; c.ty = -236; c.hr = 0.1; if (Math.random() < dt * 14) FX.smoke(c.x + _fxR(-120, 90), 2736, 1, 'rgba(255,220,190,0.4)', 9); const o = k < 2 ? 2 : 1.5;
      if (U.t > o) { c.lava = null; c.pose = 0; this.lavaWave(c.x, 300); this.splat(c.x, 2736, 2); Sfx.play('vdSplash'); if (k < 2) { U.k++; U.s = 'come'; U.t = 0; U.in = 0; this.fly(st, VD_PIL[U.k], VD_TOP, true, 8); } else { U.s = 'gone'; c.face = 1; this.fly(st, 8800, 1700, false, 2.4); this.word('HMPF!', c.x, c.y - 330, '#ffffff', 32); } }
    } else if (U.s === 'gone') c.foam = Math.max(0, c.foam - dt * 0.4);
    const B = U.barrel; if (B) { if (B.s === 'roll') { B.x = Math.min(6952, B.x + 210 * dt); B.rot += dt * 9; B.y = VDW().f(B.x) - 20; if (B.x >= 6952) { B.s = 'sit'; B.rot = 0; } } else if (B.s === 'fly') { B.t += dt / 0.55; const m = Cinder.mouth(c), tx = B.good ? m.x : 7250, ty = B.good ? m.y : 2750, u = Math.min(1, B.t); B.x = B.x0 + (tx - B.x0) * u; B.y = B.y0 + (ty - B.y0) * u - Math.sin(u * Math.PI) * 90; B.rot += dt * 14; if (u >= 1) { U.barrel = null; if (B.good) { U.s = 'ah'; U.t = 0; c.jaw = 0; Sfx.play('vdHop'); this.word('GULP!', m.x, m.y - 60, '#ffe27a', 30); this.pop('puff', m.x, m.y, 0.75, 'pepper'); this.shock(st, 0); } else { this.splat(7250, 2740, 1.2); U.bT = 0.5; } } } } else if (U.k === 2 && U.bT <= 0 && (U.s === 'sit' || U.s === 'suck') && U.hp[2] > 0 && front > 6700) this.barrel(st);
    if (Math.min(st.h[0].x, st.h[1].x) > X.bank + 30) { st.lim[0] = X.bank + 16; this.go(st, 'golf'); }
  },
  barrel(st) { if (!st.tub.barrel) st.tub.barrel = { s: 'roll', x: 6890, y: 2640, rot: 0 }; },
  topple(st) { const U = st.tub, c = st.c; U.s = 'fall'; U.t = 0; U.in = 0; st.br = null; c.shock = 0; this.slow(st, 0.45, 0.5); Sfx.play('vdCrack'); Sfx.play('vdRoar'); this.word('TIMBER!', VD_PIL[U.k] - 40, 2420, '#ffe27a', 38); this.moods(st, 'joy', 2); },
  bigSplash(st, x) { Sfx.play('vdSplash'); fxShake(0.5); Cam.punch(0.08); hitStop(0.08); this.lavaWave(x, 900); this.lavaWave(x - 70, 700); this.lavaWave(x + 70, 700); this.splat(x, 2734, 4); this.splat(x - 40, 2734, 3); this.splat(x + 40, 2734, 3); Lumen.flash('#ffb050', 0.6); this.pop('puff', x, 2700, 1.7, 'steam'); for (let i = 0; i < 14; i++) this.bit(st, 'lava', x + _fxR(-60, 60), 2720, { vx: _fxR(-330, 330), vy: _fxR(-900, -420), T: 1.7 }); },

  /* ----- the gorge: Pip is the ball ----- */
  golf(st, dt) {
    const X = VDX, Q = VDW(), E = st.tee, c = st.c, [p, b] = st.h, t = Q.tees[E.k], tapP = p.mode === 'walk' && p.on && p.stun <= 0; E.bat = Math.max(0, E.bat - dt);
    if (!st.goal && E.k < 3) { const q = (st.t % 2.5) / 2.5; E.up = q > 0.52; c.face = -1; c.pose = 1; c.eye = E.k === 2 ? 'angry' : 'sleep'; if (E.k < 2) { c.tx = -96; c.ty = -120 + Math.sin(st.t * 2) * 5; c.hr = -0.1; c.arms = ''; } else { c.tx = E.up ? -60 : -110; c.ty = E.up ? -262 : -170; c.hr = E.up ? 0.4 : -0.1; c.arms = E.up ? 'up' : ''; c.wing = E.up ? 0.8 : 0; } }
    if (c.foam > 0) c.foam = Math.max(0, c.foam - dt * 0.5);
    // curl up on the tee; Bo steps up behind
    if (t && tapP && E.near && Math.abs(p.x - t.x) < 44 && st.act0) { Object.assign(p, { mode: 'tee', x: t.x, y: Q.f(t.x), vx: 0, vy: 0, t: 0, face: 1 }); E.on = true; E.a = [0.52, 1.18, 0.62][E.k]; E.p = 0; E.ch = false; Sfx.play('vdHop'); }
    if (E.on && b.mode === 'walk' && b.on && b.stun <= 0 && Math.abs(b.x - t.x) < 130) { Object.assign(b, { mode: 'putt', vx: 0, face: 1, sw: 0 }); E.p = 0; E.ch = false; }
    // what Pip does on the far side
    if (E.k === 0) { if (tapP && p.x > 8570 && Math.abs(p.x - X.chain) < 50 && st.act0 && !E.bridge) { E.bridge = 0.01; Sfx.play('vdChain'); p.cheer = 0.6; } if (E.bridge > 0 && E.bridge < 1) { E.bridge = Math.min(1, E.bridge + dt / 0.7); if (E.bridge >= 1) { Sfx.play('vdThud'); fxShake(0.14); FX.dust(7740, 2550, 0, 8); } } if (E.bridge >= 1 && Math.min(p.x, b.x) > 8572) { E.k = 1; st.lim[0] = 8572; } }
    if (E.k === 1) { const down = Q.f(8900) - 1; if (E.liftY === undefined) E.liftY = down; if (tapP && p.y < 1900 && Math.abs(p.x - X.winch) < 50 && st.act0 && !E.lift) { E.lift = 1; Sfx.play('vdChain'); } if (E.lift) { // up with whoever stands on it, and down again for anyone who is still below
        const on = st.h.filter(h => h.on && h.plat && h.plat.k === 'winch'), y0 = E.liftY; if (on.length && y0 > 1829) { E.lv = approach(E.lv || 0, 640, 1500 * dt); E.liftY = Math.max(1829, y0 - E.lv * dt); for (const h of on) { h.y += E.liftY - y0; h.x = clamp(h.x, 8892, 8964); if (E.liftY <= 1829) { h.vy = -260; h.on = false; h.plat = null; h.vx = 200; } } if (E.liftY <= 1829) Sfx.play('vdThud'); } else if (!on.length) { E.lv = 0; if (st.h.some(h => h.mode === 'walk' && h.x < 8968 && h.y > 1900)) E.liftY = Math.min(down, y0 + 520 * dt); }
      }
      if (Math.min(p.x, b.x) > 8980 && Math.max(p.y, b.y) < 1910) { E.k = 2; st.lim[0] = 8986; c.pose = 0; Sfx.play('vdRoar'); this.shock(st, 0.6); } }
    if (E.gong > 0) { E.gong += dt; const g = E.gong; c.pose = 1; c.arms = 'up'; c.eye = 'dizzy'; c.tx = -60; c.ty = -200 + Math.sin(st.t * 40) * 6 * Math.max(0, 1 - g / 2); if (g > 1.5 && st.den.open < 1) { if (!st.den.open) { Sfx.play('vdRumble'); st.quake = 1.4; } st.den.open = Math.min(1, st.den.open + dt / 1.1); } if (g > 1.7 && !E.left) { E.left = 1; c.arms = ''; c.pose = 0; c.face = 1; this.fly(st, 10700, 1480, false, 3); } }
    if (Math.max(p.x, b.x) > X.door + 60) this.go(st, 'den'); st.act0 = false;
  },
  teeStep(st, h, dt, I) { h.t += dt; h.x = VDW().tees[st.tee.k].x; h.y = VDW().f(h.x); if ((h.buf > 0 || I.left || I.right) && h.t > 0.3 && st.h[1].sw <= 0) { h.buf = 0; h.mode = 'walk'; h.on = true; st.tee.on = false; } h.buf -= dt; },
  puttStep(st, h, dt, I) {
    const E = st.tee, t = VDW().tees[E.k]; if (!E.on && h.sw <= 0) { h.mode = 'walk'; h.on = true; return; } h.x = approach(h.x, t.x - 46, 320 * dt); h.y = VDW().f(h.x); h.face = 1; h.on = true;
    if (h.sw > 0) { h.sw = Math.max(0, h.sw - dt); if (!h.hit && h.sw < VD.swing - VD.blow) { h.hit = true; this.tee1(st); } return; }
    E.a = clamp(E.a + ((I.up || I.jump ? 1 : 0) - (I.down ? 1 : 0)) * 0.95 * dt, 0.12, 1.48); if (I.act) { if (!E.ch) { E.ch = true; E.p = 0.1; E.dir = 1; } E.p += E.dir * dt * 1.05; if (E.p >= 1) { E.p = 1; E.dir = -1; } if (E.p < 0.1) { E.p = 0.1; E.dir = 1; } } else if (E.ch) { E.ch = false; h.sw = VD.swing; h.hit = false; Sfx.play('vdSwing'); }
  },
  tee1(st) { const E = st.tee, p = st.h[0], v = 520 + 640 * E.p; if (p.mode !== 'tee') return; E.on = false; E.shots++; Object.assign(p, { mode: 'ball', y: p.y - 18, vx: Math.cos(E.a) * v, vy: -Math.sin(E.a) * v, t: 0, on: false, n: 0, rings: {}, fire: 0, plat: null }); Sfx.play('vdHit'); this.smack(p.x - 12, p.y, 1.1, '#ffe0a0'); fxShake(0.2); Cam.punch(0.05); hitStop(0.07); this.mood(p, 'scared', 0.8); this.word('THWACK!', p.x - 20, p.y - 60, '#ffffff', 32); rumble(0, 0.8, 0.6, 160); rumble(1, 0.5, 0.5, 120); },
  // one tick of the ball's flight: the dotted line uses it too
  fly1(o, dt, ax = 0) { const Q = VDW(); o.vy += 1180 * dt; o.vx += ax * dt; o.x += o.vx * dt; o.y += o.vy * dt; Q.rings.forEach((r, i) => { if (!o.rings[i] && Math.hypot(o.x - r.x, o.y - r.y) < 52) { o.rings[i] = 1; o.x = r.x; o.y = r.y; o.vx = Math.cos(r.a) * r.v; o.vy = Math.sin(r.a) * r.v; o.ring = i; } }); },
  ballStep(st, h, dt, I) {
    const Q = VDW(), X = VDX, E = st.tee, c = st.c; h.t += dt; h.ring = -1; const y0 = h.y; this.fly1(h, dt, ((I.right ? 1 : 0) - (I.left ? 1 : 0)) * 300); h.rot += h.vx * dt / 17; h.fire = Math.max(0, h.fire - dt); if (h.ring >= 0) { h.fire = 1.4; Sfx.play('vdRing'); const r = Q.rings[h.ring]; r.pop = st.t; this.pop('hit', r.x, r.y, 2.2, '#ffb04a'); FX.sparks(r.x, r.y, 18, '#ffd76a', r.a, 0.5, 520); Cam.punch(0.04); this.mood(h, 'joy', 1); }
    if (Math.random() < dt * (h.fire > 0 ? 90 : 20)) { if (h.fire > 0) FX.sparks(h.x, h.y, 1, Math.random() < 0.5 ? '#ffb04a' : '#fff0a0', Math.atan2(-h.vy, -h.vx), 0.4, 200); else FX.smoke(h.x, h.y, 1, 'rgba(255,240,220,0.4)', 5); }
    // the dragon bats him back
    if (E.k === 2 && E.bat <= 0 && !st.goal && Math.abs(h.x - c.x) < 96 && h.y > c.y - (E.up ? 470 : 330)) { E.bat = 0.8; h.vx = -420; h.vy = -260; h.rings = { 2: 1 }; h.fire = 0; st.bonks++; this.word('BATTED!', h.x, h.y - 40, '#ffffff', 34); Sfx.play('vdHit'); this.smack(h.x, h.y, 1, '#ffe0a0'); c.eye = 'happy'; rumble(0, 0.7, 0.5, 160); }
    if (E.k === 2 && Math.hypot(h.x - X.gong[0], h.y - X.gong[1]) < 74) { this.gong(st, h); return; }
    const L = Q.lavas.find(q => h.x > q[0] && h.x < q[1]); if (L && h.y > L[2] - 6) { const t = Q.tees[E.k].x; h.safe = [t, Q.f(t)]; h.mode = 'walk'; this.hot(st, h, L[2]); return; }
    const lim = E.gong ? 1e9 : X.door - 40; if (h.x > lim) { h.x = lim; h.vx = -Math.abs(h.vx) * 0.5; } if (h.x < st.lim[0]) { h.x = st.lim[0]; h.vx = Math.abs(h.vx) * 0.5; }
    // walls and ground
    const g = Q.f(h.x), dir = Math.sign(h.vx) || 1; if (Q.f(h.x + dir * 17) < h.y - 30 && g < h.y + 400 && Q.f(h.x + dir * 17) < Q.f(h.x) - 60) { h.x -= dir * 4; h.vx *= -0.4; Sfx.play('vdLand'); }
    if (h.y > Q.f(h.x) - 16 && y0 <= Q.f(h.x) + 60) { h.y = Q.f(h.x) - 16; h.n++; if (h.vy > 160) { h.vy *= -0.36; FX.dust(h.x, h.y + 16, 0, 5); Sfx.play('vdLand'); } else h.vy = 0; h.vx *= h.vy ? 0.62 : Math.exp(-dt * 3); if (h.n > 2 || Math.abs(h.vx) < 130) { Object.assign(h, { mode: 'walk', y: Q.f(h.x), on: true, rot: 0, vy: 0, vx: h.vx * 0.5, sq: 0.2 }); h.safe = [h.x, h.y]; } }
    if (h.t > 7) { Object.assign(h, { mode: 'walk', on: false, rot: 0 }); }
  },
  gong(st, h) { const E = st.tee, [x, y] = VDX.gong; E.gong = 0.01; E.k = 3; Object.assign(h, { mode: 'walk', on: false, vx: -190, vy: -160, rot: 0, x: x - 70 }); Sfx.play('vdGong'); this.slow(st, 0.3, 1); fxShake(0.7); Cam.punch(0.12); hitStop(0.14); st.quake = 1.4; Lumen.flash('#ffe0a0', 0.7); for (let i = 0; i < 4; i++) fxAdd({ kind: 'ring', x, y, vx: 0, vy: 0, life: 0.6 + i * 0.35, col: i % 2 ? '#fff0c0' : '#ffc84a', size: 200 + i * 190, width: 16 - i * 2, grav: 0 }); this.word('GONNNG!', x - 40, y - 130, '#ffe27a', 58); this.moods(st, 'joy', 3); st.c.shock = 0; },

  /* ----- his den: the birthday ----- */
  den(st, dt) {
    const X = VDX, Q = VDW(), D = st.den, c = st.c, [p, b] = st.h; D.t += dt; const next = s => { D.s = s; D.t = 0; }; c.pose = 1; c.face = -1;
    if (!D.s) { D.open = 1; c.eye = Math.sin(st.t * 1.3) > 0.2 ? 'sad' : 'shut'; c.arms = 'shy'; c.tx = -78; c.ty = -176 + Math.sin(st.t * 2) * 5; c.hr = -0.2; if (Math.max(p.x, b.x) > 10760) { next('look'); st.hush = 5; this.moods(st, 'wow', 1.4); for (const h of st.h) h.sh = 0; } }
    else if (D.s === 'look') {
      st.hush = Math.max(st.hush, 0.05); c.eye = D.t < 1 ? 'wide' : 'sad'; c.arms = 'shy'; c.tx = -76; c.ty = D.t < 1 ? -214 : -168; c.hr = D.t < 1 ? 0 : -0.24; c.cry = D.t > 1.1 ? 1 : 0; if (D.t > 1.2 && !D.a) { D.a = 1; Sfx.play('vdSob'); this.moods(st, 'sad', 3); } for (const h of st.h) { h.face = 1; const to = 10800 - h.k * 64; h.vx = 0; if (Math.abs(h.x - to) > 5) { h.x = approach(h.x, to, 130 * dt); h.face = Math.sign(to - h.x) || 1; h.vx = 130 * h.face; } h.y = Q.f(h.x); }
      if (D.t > 2.7 && !D.b) { D.b = 1; Sfx.play('vdSob'); st.cake.push = 1; } if (D.t > 4) { next('shake'); st.quake = 7; Sfx.play('vdRumble'); Sfx.play('vdErupt'); D.drop = 0; }
    } else if (D.s === 'shake') { st.hush = Math.max(st.hush, 0.05); c.eye = 'wide'; c.cry = 0; c.ty = -240; c.hr = 0.2; c.gy = -1; this.moods(st, 'scared', 0.4); D.drop = Math.min(1, D.t / 0.7); if (D.t >= 0.7 && !D.c) { D.c = 1; Sfx.play('vdThud'); fxShake(0.5); FX.dust(X.tail, Q.f(X.tail), -1, 12); FX.dust(X.tail, Q.f(X.tail), 1, 12); c.arms = 'up'; Sfx.play('vdRoar'); } if (D.t > 1.4) { next('trap'); st.hush = 0; HUD.chapter('He is stuck!', 'Smash the rock, shield them both'); D.rt = 1e9; } }
    else if (D.s === 'trap') {
      st.quake = Math.max(st.quake, 0.4); c.arms = Math.sin(st.t * 1.6) > 0 ? 'up' : 'cling'; c.eye = Math.sin(st.t * 1.6) > 0 ? 'wide' : 'sad'; c.tx = -100; c.ty = -214 + Math.sin(st.t * 5) * 12; c.hr = Math.sin(st.t * 5) * 0.1; c.rot = Math.sin(st.t * 5) * 0.02; if (D.rt > 9 && (Math.abs(b.x - X.tail) < 170 && Math.abs(p.x - b.x) < 170 || D.t > 5)) D.rt = 0.4; /* (they may run there first) */ D.rt -= dt; if (D.rt <= 0) { D.rt = 0.86; D.n = (D.n || 0) + 1; const x = clamp(D.n % 3 || Math.abs(p.x - b.x) > 170 ? b.x + (D.n % 2 ? 0 : 34) : p.x, 10620, 11690); st.balls.push({ k: 'rock', x, y: Q.f(x) - 640, x1: x, y1: Q.f(x), vy: 40, t: -0.62, r: 19, s: D.n }); }
      if (D.hp <= 0) { next('free'); st.balls = []; Sfx.play('vdSmash'); this.word('FREE!', X.tail, Q.f(X.tail) - 120, '#ffe27a', 44); st.quake = 0.5; for (let i = 0; i < 16; i++) this.bit(st, 'rock', X.tail + _fxR(-50, 50), Q.f(X.tail) - 40, { vx: _fxR(-300, 300), vy: _fxR(-600, -200) }); this.moods(st, 'joy', 2.4); this.slow(st, 0.5, 0.4); }
    } else if (D.s === 'free') { c.arms = 'up'; c.eye = 'happy'; c.jaw = 0.4; c.rot = Math.sin(st.t * 12) * 0.03; c.tx = -90; c.ty = -240; c.hr = 0.1; if (D.t > 1.2 && !D.d) { D.d = 1; st.quake = 4; Sfx.play('vdErupt'); this.moods(st, 'scared', 2); } if (D.t > 1.2) { c.eye = 'wide'; D.flood = (D.flood || 0) + dt; for (const h of st.h) if (h.on && 10440 + D.flood * 1190 > h.x - 60) { h.vy = -600; h.on = false; this.mood(h, 'wow', 0.8); Sfx.play('vdHop'); } } /* (up, before it gets there) */ if (D.t > 2.3) { c.pose = 0; c.rot = 0; c.jaw = 0; Lumen.flash('#ffd08a', 0.9); this.go(st, 'surf'); } }
  },

  /* ----- home on the lava ----- */
  surf(st, dt) {
    const Q = VDW(), X = VDX, R0 = st.race, [p, b] = st.h, c = st.c, lead = p.x > b.x ? p : b, last = this.other(lead); c.pose = 0; c.cry = 0;
    // three gates
    const g = Q.gates[R0.leg]; if (g && lead.x > g) { st.win[lead.k]++; (R0.won = R0.won || []).push(lead.k); R0.leg++; this.word([(lead.k ? 'BO' : 'PIP') + ' FIRST!'][0], lead.x + 60, lead.y - 130, PCOL[lead.k], 44, lead.vx * 0.94); Sfx.play('vdParty'); confetti(lead.x, lead.y - 60, 30); this.mood(lead, 'joy', 2); R0.pop = st.t; if (R0.leg < 3) R0.sign = [st.t + 1.4, ...(R0.leg === 1 ? ['The Glass Tubes', 'Duck!'] : ['The Big One', 'Do not look back'])]; if (R0.leg === 2) { st.wave = last.x - 900; Sfx.play('vdErupt'); st.quake = 3; } if (R0.leg === 3) { st.champ = st.win[0] > st.win[1] ? 0 : 1; } }
    if (R0.sign && st.t > R0.sign[0]) { HUD.chapter(R0.sign[1], R0.sign[2]); R0.sign = null; } // (once the word about the gate has gone)
    // he flies along with the cake, and gives a lift to one who is far behind
    c.face = 1; c.arms = 'hold'; const L = R0.carry; c.s = approach(c.s, L ? 0.94 : 0.74, dt * 0.7); if (!L && lead.x - last.x > 820 && last.mode === 'surf' && lead.x < X.g3 - 900 && !last.air) { R0.carry = { h: last, t: 0, x0: last.x, y0: last.y }; last.mode = 'ride'; Sfx.play('vdFlap'); this.word('HOP ON!', last.x, last.y - 90, '#ffffff', 28); }
    if (L) { L.t += dt; const u = Math.min(1, L.t / 1.5), e = u * u * (3 - 2 * u), x1 = lead.x - 60, h = L.h; h.x = L.x0 + (x1 - L.x0) * e; const y = Q.f(h.x) - 24 - Math.sin(u * Math.PI) * 170; h.y = y; h.vx = lead.vx; c.x = h.x + 10; c.y = h.y + 40 + 200; c.vx = c.vy = 0; st.goal = null; c.fly = true; c.wing = 1; c.flap = 3; if (u >= 1) { R0.carry = null; Object.assign(h, { mode: 'surf', air: true, vy: 0, vx: lead.vx * 0.96, airT: 0, trick: 0 }); this.fly(st, c.x, c.y); } }
    else { const tube = lead.x > X.g1 - 500 && lead.x < X.g2 + 100, gx = (p.x + b.x) / 2 + (tube ? 1500 : 330 + Math.sin(st.t * 0.7) * 60 + lead.vx * 0.5), gy = Q.f(Math.min(gx, X.lip - 60)) - (tube ? 900 : 190) + Math.sin(st.t * 1.9) * 24; if (!st.goal) this.fly(st, gx, gy); st.goal.x = gx; st.goal.y = gy; st.goal.k = 12; st.goal.max = 1500; }
    if (R0.leg >= 2) { const w = last.x - 330 - clamp((lead.x - X.g2) / 40, 0, 60); st.wave = Math.min(last.x - 250, st.wave + clamp(last.vx + (w - st.wave) * 1.1, 150, 1300) * dt); if (st.t > (st.wq || 0)) { st.wq = st.t + 1.2; Sfx.play('vdRumble'); fxShake(0.1); } }
    if (st.h.every(h => h.mode === 'auto')) this.go(st, 'party');
  },
  rideStep() {},
  surfStep(st, h, dt, I, tap) {
    const Q = VDW(), X = VDX, o = this.other(h), leg = st.race.leg; h.buf -= dt; h.boost = Math.max(0, h.boost - dt); h.spill = Math.max(0, h.spill - dt); const ok = h.spill <= 0; h.tuck = approach(h.tuck, ok && I.down && !h.air ? 1 : 0, dt * 9);
    // the one behind goes a little faster
    const gap = clamp((o.x - h.x) / 900, -1, 1), top = ([500, 520, 560][leg] || 560) * (1 + (gap > 0 ? 0.17 : 0.05) * gap);
    if (!h.air) {
      const a = Q.slope(h.x), want = top + 260 * Math.sin(a) + (ok ? (I.right ? 70 : 0) - (I.left ? 170 : 0) : -190) + h.tuck * 60 + (h.boost > 0 ? 210 : 0); h.vx = approach(h.vx, want, (h.vx < want ? 420 : 300) * dt); const x = h.x + h.vx * dt, y = Q.f(x), lip = Q.ramps.find(r => h.x <= r[0] && x > r[0]); h.rot += clamp(a - h.rot, -dt * 9, dt * 9);
      if (h.buf > 0 && ok) { h.air = true; h.airT = 0; h.vy = -500 + Math.sin(a) * h.vx * 0.5; h.buf = 0; h.hop = true; h.x = x; Sfx.play('vdHop'); const near = Q.ramps.find(r => r[0] - h.x < 130 && r[0] - h.x > -10); if (near) { h.vy = Math.min(h.vy, -560); h.boost = Math.max(h.boost, 0.5); this.word('POP!', h.x, h.y - 60, '#ffe27a', 26); } }
      else if (lip) { h.air = true; h.airT = 0; h.vy = Math.min(-150, Math.sin(Q.slope(h.x - 12)) * h.vx); h.hop = false; h.x = x; } else { h.x = x; h.y = y; h.vy = 0; }
      if (Math.random() < dt * (24 + h.vx / 20)) { fxAdd({ kind: 'drop', x: h.x - 26, y: h.y - 2, vx: h.vx * 0.35 - _fxR(40, 160), vy: -_fxR(80, 260), life: _fxR(0.3, 0.6), col: Math.random() < 0.5 ? '#ffb648' : '#ff7a2c', size: _fxR(2, 4.6), grav: 900 }); }
    } else {
      h.airT += dt; h.vy += (h.vy < -150 && h.hop && !I.jump && !I.up ? 2600 : 1350) * dt; h.vx = approach(h.vx, top + (I.right ? 60 : 0) - (I.left ? 120 : 0), 160 * dt); h.x += h.vx * dt; h.y += h.vy * dt; if (h.x > X.g1 + 60 && h.x < X.g2 - 40 && h.vy < 0) { const top = Q.f(h.x) - 196; if (h.y < top) { h.vy = Math.max(h.vy, -60); h.y = Math.max(h.y, top - 14); } } if (tap && h.trick <= 0 && ok && h.airT > 0.05) { h.trick = 0.44; h.tricked = false; Sfx.play('vdSwing'); } if (h.trick > 0) { h.trick -= dt; if (h.trick <= 0) { h.trick = 0; h.tricked = true; } } h.rot += clamp(clamp(h.vy / 1300, -0.4, 0.5) - h.rot, -dt * 3, dt * 3);
      const pit = Q.ramps.find(r => h.x > r[0] && h.x < r[1]), g = Q.f(h.x);
      if (h.x > X.lip && h.y > Q.home + 6) { h.x = Math.max(h.x, X.lip + 70); this.pond(st, h); return; }
      if (pit && h.x < X.lip) { if (h.y > Q.f(pit[1] + 8) + 12) { h.x = pit[1] + 6; h.y = Q.f(h.x); this.wipe(st, h, 'HOT FOOT!'); h.vy = -330; } }
      else if (h.y >= g && h.vy > Math.tan(Q.slope(h.x)) * h.vx - 60) { h.y = g; h.air = false; const hard = h.vy; h.sq = Math.min(0.3, hard / 2600); Sfx.play('vdLand'); this.splat(h.x - 10, h.y, 0.7); fxShake(clamp(hard / 6000, 0.02, 0.12)); if (h.trick > 0.13) { h.trick = 0; this.wipe(st, h, 'WIPEOUT!'); } else if (h.tricked || h.trick > 0) { h.tricked = false; h.boost = 1; this.word(['NICE!', 'SWEET!', 'WHEEE!'][(h.x | 0) % 3], h.x, h.y - 126, PCOL[h.k], 28, h.vx * 0.94); Sfx.play('vdPerfect'); this.mood(h, 'joy', 1); } h.trick = 0; h.hop = false; }
    }
    h.safeT -= 0; if (h.safeT <= 0 && ok) for (const it of Q.items) { const d = h.x - it.x; if (d < -90 || d > 60) continue; const y = Q.f(it.x), hh = Q.f(h.x) - h.y; if (it.k === 'rock' && Math.abs(d) < 25 && hh < 32) { this.wipe(st, h, 'CRUNCH!'); FX.shards(it.x, y - 20, 9, ['#4a2a3c', '#7a4a4c', '#ff9a4a'], 280); break; } if (it.k === 'spike' && Math.abs(d) < 20 && hh + 40 * (1 - 0.5 * h.tuck) > 29) { this.wipe(st, h, 'BONK!'); break; } if (it.k === 'geyser' && Math.abs(d) < 30 && !h.air) { h.air = true; h.airT = 0; h.hop = false; h.vy = -760; h.boost = 0.8; it.pop = st.t; Sfx.play('vdSplash'); this.splat(it.x, y, 2.4); this.word('WHOOSH!', h.x, h.y - 100, '#ffe27a', 30, h.vx * 0.94); this.mood(h, 'wow', 1.2); break; } }
  },
  wipe(st, h, w) { h.spill = 0.75; h.safeT = 1.5; h.vx *= 0.45; h.boost = 0; h.air = true; h.airT = 0; h.vy = -260; h.trick = 0; h.tricked = false; h.hop = false; st.bonks++; this.word(w, h.x, h.y - 100, '#ffb04a', 28, h.vx * 0.9); this.mood(h, 'ouch', 0.9); Sfx.play('vdBonk'); fxShake(0.1); rumble(h.k, 0.6, 0.5, 140); },
  pond(st, h) { const Q = VDW(); Object.assign(h, { mode: 'auto', to: VDX.cake - (h.k ? 96 : 152), air: false, rot: 0, vx: 200, vy: -520, on: false, wet: 1, trick: 0, spill: 0, tuck: 0 }); h.y = Q.home + 4; Sfx.play('vdSplash'); Sfx.play('vdHot'); this.splat(h.x, Q.home + 12, 2.2, true); this.pop('puff', h.x, Q.home - 14, 1.3, 'steam'); fxShake(0.26); this.mood(h, 'joy', 3); st.steam = 1; },
  autoStep(st, h, dt) { const Q = VDW(), d = h.to - h.x; h.face = Math.abs(d) > 6 ? Math.sign(d) : 1; const pond = h.x < VDX.pond[1] && h.x > VDX.lip; h.vx = Math.abs(d) > 6 ? h.face * Math.min(290, Math.abs(d) * 6 + 40) : 0; h.x += h.vx * dt; h.vy += 1500 * dt; h.y += h.vy * dt; const g = pond ? Q.home + 12 : Q.f(h.x); if (h.y >= g) { h.y = g; if (pond) { h.vy = -400; this.splat(h.x, Q.home + 12, 0.8, true); } else { h.vy = 0; h.on = true; } } else h.on = false; if (h.on && h.vx === 0 && st.end.blown && Math.sin(st.t * 6 + h.k) > 0.9) { h.vy = -330; h.on = false; } },

  /* ----- one cake, one wish ----- */
  rockets(st, dt) {
    const E = st.end, Q = VDW(), X = VDX; if (st.t > (E.fw || 0)) {
      E.fw = st.t + 0.42; E.n = (E.n || 0) + 1; const x = X.cake + (E.n % 2 ? 1 : -1) * _fxR(60, 430);
      (E.sky = (E.sky || []).filter(q => q.t < 2.6)).push({ x, x0: x + _fxR(-50, 50), y: Q.f(X.cake) - _fxR(240, 400), y0: Q.f(X.cake) - 60, t: 0, s: E.n });
    }
    for (const q of E.sky) { const a = q.t; q.t += dt; if (a < 0.5 && q.t >= 0.5 && !st.goal) Sfx.play('vdBoom'); }
  },
  party(st, dt) {
    const X = VDX, Q = VDW(), c = st.c, E = st.end; E.t += st.goal ? 0 : dt; const t = E.t; c.face = -1; c.hat = 1; c.s = approach(c.s, 1, dt * 0.6); c.pose = st.goal ? 0 : 1; if (E.blown) this.rockets(st, dt); if (st.goal) return; c.tx = -100; c.ty = -190; c.hr = -0.05; c.eye = 'happy'; c.arms = '';
    if (t > 0.6 && t < 1.7) { c.eye = 'shut'; c.puff = clamp((t - 0.6) * 1.6, 0, 1); c.ty = -214; c.hr = 0.18; } if (t >= 1.7 && t < 2.3) { c.puff = 0; c.jaw = 0.8; c.glow = 1; c.tx = -112; c.ty = -158; c.hr = -0.2; if (!E.a) { E.a = 1; Sfx.play('vdFire', 0.6); fxShake(0.3); E.lit = 1; this.bang(X.cake, Q.f(X.cake) - 110, 0.9); Lumen.flash('#ffb050', 0.5); this.moods(st, 'scared', 1); } } else { c.jaw = t > 2.4 && t < 3.4 ? 0.3 + 0.2 * Math.sin(t * 20) : 0; c.glow = 0; }
    if (t > 2.3 && t < 3.6) { c.eye = t < 2.7 ? 'wide' : 'sad'; if (!E.b && t > 2.7) { E.b = 1; this.moods(st, 'joy', 1.4); } }
    if (t > 3.7 && !E.blown) { E.blown = 1; E.lit = 0; Sfx.play('vdPuff'); Sfx.play('vdParty'); this.pop('puff', X.cake, Q.f(X.cake) - 134, 0.8, 'steam'); confetti(X.cake, Q.f(X.cake) - 150, 80); this.moods(st, 'joy', 9); this.word('HAPPY BIRTHDAY!', X.cake, Q.f(X.cake) - 210, '#ffe27a', 46); }
    if (E.blown) { c.arms = 'up'; c.jaw = 0.35; c.tail = 1; }
    if (t > 7.2) { G.slow = 1; levelClear(); }
  },

  /* ----- what Bo's hammer finds ----- */
  struck(st, h, x, y) {
    const hit = (X, Y, k = 1) => { Sfx.play('vdHit'); this.smack(X, Y, 0.8 * k, '#ffe0a0'); fxShake(0.12 * k); hitStop(0.045); rumble(1, 0.6, 0.5, 110); };
    for (const r of st.rocks) if (!r.back && Math.abs(r.x - h.x - h.face * 34) < 84 + r.r * 0.3 && Math.abs(r.y - y) < 84) { hit(r.x, r.y); if (st.part === 'slope' && st.sl.s === 1 && !st.goal) { Object.assign(r, { back: 0.001, T: 0.62, h: 150, x0: r.x, y0: r.y }); this.word('WHACK!', r.x, r.y - 50, '#ffffff', 30); } else { r.dead = true; this.rubble(st, r, 1); } return true; }
    const near = (X, Y, w = 58, v = 80) => Math.abs(x - X) < w && Math.abs(y - Y) < v;
    if (st.part === 'lift' && st.lift.both && !st.lift.done) { const L = st.lift; L.want = Math.max(VDX.liftTop, Math.min(L.want, L.y + 60) - (st.br ? 46 : 84)); L.still = 0; L.hitT = 0.3; hit(x, L.y - 20, 0.6); Sfx.play('vdChain'); return true; }
    if (st.part === 'tub') { const U = st.tub, k = U.k; if (U.s === 'sit' && k < 2 && near(VD_PIL[k] - VD_WEDGE, 2640)) { U.hp[k]--; hit(VD_PIL[k] - VD_WEDGE, 2640); FX.shards(VD_PIL[k] - 40, 2640, 7, ['#8a6a6a', '#5a3f4a'], 240); this.shock(st, 0.45); Sfx.play('vdCrack'); U.wob = 1; if (U.hp[k] <= 0) this.topple(st); return true; } const B = U.barrel; if (B && B.s !== 'fly' && near(B.x, B.y, 62)) { hit(B.x, B.y, 0.8); Object.assign(B, { s: 'fly', t: 0, x0: B.x, y0: B.y, good: U.s === 'suck' }); return true; } }
    if (st.part === 'den' && st.den.s === 'trap' && near(VDX.tail, VDW().f(VDX.tail) - 40, 84, 100)) { st.den.hp--; hit(VDX.tail - 30, y); FX.shards(VDX.tail - 20, y - 20, 9, ['#8a5a4a', '#6a3f42', '#b87a5a'], 300); Sfx.play('vdCrack'); return true; }
    return false;
  },
});
