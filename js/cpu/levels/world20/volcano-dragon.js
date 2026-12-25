/* Pip & Bo - Computer partner brain for 20-1 Volcano Dragon (mode 'dragon'). Rebuilt with the level, Dec 2026. */
'use strict';

(() => {
  /* Pip goes a little ahead of Bo, turns to the dragon and holds the shield up while he breathes; Bo keeps behind the shield
     then, and hits what there is to hit the rest of the time. In the race each surfs for themselves, but it stays near a
     person (info.skill: how soon they see a rock, how often they try a trick). */
  const near = (a, b, d) => Math.abs(a - b) < d;
  cpuBrain('dragon', {
    noIdleStop: true, bubbleHidden: true,
    bubblePos(p) { const st = G.mst; if (!st || !st.h) return null; const h = st.h[p.id]; return { x: Cam.sx(h.x), y: Math.max(110, Cam.sy(h.y - 74)) }; },
    reset(S) { S.on = {}; S.tap = 0; S.jump = 0; S.t = 0; S.see = {}; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, M = MODES.dragon; if (!st || !st.h) return out; if (!S.on) this.reset(S); /* it can take over in the middle of a game */ const X = VDX, Q = VDW(), me = st.h[p.id], ot = st.h[1 - p.id], c = st.c, part = st.part; S.t += dt; S.tap -= dt; S.jump = Math.max(0, S.jump - dt);
      const held = (name, want, late) => { const h = S.on[name] || (S.on[name] = { v: false, t: 0 }); if (want !== h.v) { h.t += dt; if (h.t > late) { h.v = want; h.t = 0; } } else h.t = 0; return h.v; };
      const go = (x, d = 8) => { const D = S.at !== undefined && Math.abs(S.at - x) < 12 ? d + 16 : d; if (Math.abs(me.x - x) <= D) { S.at = x; return true; } S.at = undefined; out[me.x < x ? 'right' : 'left'] = true; return false; }, hop = () => { if (S.jump <= 0 && me.on) { S.jump = 0.4; out.jump = 'tap'; } }, tap = (every = 0.44) => { if (S.tap <= 0) { S.tap = every + Math.random() * 0.06; out.act = 'tap'; } };
      if (S.jump > 0 && out.jump !== 'tap') out.jump = true; if (st.hush || me.mode === 'hot' || me.mode === 'ball' || me.mode === 'auto' || me.mode === 'ride') return out;
      if (me.mode === 'surf') return this.surf(S, me, ot, st, out, info, hop);
      // over a hole or up a step
      const walls = () => { if (!me.on) { return; } const d = out.right ? 1 : out.left ? -1 : 0; if (!d) return; if (Q.f(me.x + d * 26) < me.y - 24 && !(me.plat && me.x + d * 26 > me.plat.x0 && me.x + d * 26 < me.plat.x1)) hop(); };
      const fire = st.br || (part === 'tub' && st.tub.s === 'ah'), mx = Cinder.mouth(c).x, danger = held('fire', !!fire, 0.12), close = near(ot.x, me.x, 520), side = mx > (me.k || close ? ot.x : me.x) ? 1 : -1, stay = part === 'lift' && !st.lift.done;
      // Pip: the shield
      const rest = info.partnerIdle > 2.5; // (Bo's player has put the controls down: stand in front of Bo)
      if (me.k === 0) {
        if (part === 'golf') return this.golfPip(S, me, ot, st, out, go, tap, walls);
        if (part === 'den' && st.den.s === 'trap') { const here = go(ot.x + 4, 22); if (here || near(ot.x, me.x, 60) || st.balls.some(b => b.t > -0.1 && near(b.x1, me.x, 46))) out.act = true; walls(); return out; }
        if (part === 'lift' && st.lift.now === 'S' && st.balls.length && ot.plat) { if (go(ot.x + (ot.x > X.lift + 110 ? -34 : 34), 20) || near(ot.x, me.x, 60)) out.act = true; return out; } // (stones from above: a roof for both)
        const above = st.balls.find(b => b.t > -0.5 && near(b.x1, me.x, 78)), rock = part === 'slope' && st.rocks.find(r => !r.back && r.x > me.x && r.x - me.x < (rest ? 150 : 105) && (rest || r.x < ot.x - 30 || ot.x < me.x - 200)); // (only what has got past Bo: Bo's rocks are for the hammer)
        if (danger) { const to = ot.x + side * 34, left = part === 'tub' && st.tub.s === 'ah' ? 1.1 - st.tub.t : st.br && st.br.s === 'aim' ? st.br.aim - st.br.t : 0; if (!stay && close && left > Math.abs(to - me.x) / VD.run + 0.14 && !go(to, 14)) { walls(); return out; } if (!out.left && !out.right) { if (me.face !== side && Math.abs(mx - me.x) > 28) { if (side > 0) out.right = true; else out.left = true; } out.act = true; } return out; }
        if (held('over', !!above, 0.1) || rock) { out.act = true; if (rock && me.face < 0) out.right = true; return out; }
      } else if (part === 'golf') return this.golfBo(S, me, ot, st, out, go, tap, walls);
      else {
        if (danger) { const x = ot.x - side * 34; const ok = stay ? go(clamp(x, X.lift + 20, X.lift + X.liftW - 20), 9) : go(x, 14); walls(); if (stay && ok) { if (me.face !== 1 && S.tap <= 0) { /* he can hit from here */ } tap(0.46); } if (ok && part === 'tub' && st.tub.s === 'sit' && st.tub.k < 2 && near(me.x + me.face * 40, VD_PIL[st.tub.k] - VD_WEDGE, 50)) tap(0.42); return out; }
        const r = st.rocks.find(q => !q.back && q.x > me.x - 20 && q.x - me.x < 40 + q.v * 0.36 + 60); if (r) { if (me.face < 0) out.right = true; else if (r.x - me.x + (r.vx - me.vx) * 0.22 < 112) tap(0.4); return out; }
      }
      // the way on, part by part
      if (part === 'home') { go(st.home.s < 4 ? (me.k ? 420 : 500) : ot.x < me.x - 260 ? me.x : me.x + 200); }
      else if (part === 'slope') { // he throws: Pip keeps out of the way of the hammer, a little behind Bo
        const hold = st.sl.s === 1 && st.ret < 3; if (hold && me.k === 0) { if (!go(rest ? ot.x + 48 : Math.max(1500, ot.x - 150), rest ? 12 : 30)) { walls(); return out; } if (me.face < 0) out.right = true; } else if (me.x < ot.x + 260 && !(hold && me.x > X.bold - 470)) go(me.x + 200); }
      else if (part === 'bridge') { if (!st.bridge.on && me.x > 3650 && ot.x < 3640) return out; go(me.x > ot.x + 160 ? me.x : me.x + 200); }
      else if (part === 'lift') { const L = st.lift; if (L.done) { if (me.y > X.liftTop + 90) { go(X.lift + 96, 30); return out; } go(X.cliff + 120); } else { const ok = go(X.lift + (me.k ? 74 : 118), 12); if (me.k === 1 && ok && L.both) tap(0.46); if (!me.plat && me.x > X.lift + 10 && me.x < X.lift + X.liftW - 10 && L.y < me.y - 20 && L.y > me.y - 110) hop(); } }
      else if (part === 'tub') this.tub(S, me, ot, st, out, go, tap, hop);
      else if (part === 'den') { const D = st.den; if (D.s === 'trap') { if (me.k === 1) { if (go(X.tail - 46, 12)) { if (me.face < 0) out.right = true; else tap(0.42); } } else go(ot.x, 20); } else go(me.x > ot.x + 200 ? me.x : 10900); }
      walls(); return out;
    },
    tub(S, me, ot, st, out, go, tap) {
      const U = st.tub, k = U.k, px = VD_PIL[k], from = [5640, 6290, 6905][k]; if (U.s === 'gone') { go(7600); return; }
      if (U.s === 'fall' || U.s === 'soak' || U.s === 'come') { const nx = U.s === 'come' ? [0, 6330, 6930][k] : [6330, 6930, 7560][k]; if (U.s === 'come' && k === 0) { go(5690 + me.k * 30); return; } if (U.pil[U.s === 'come' ? k - 1 : k] >= 1) go(nx + me.k * 24); else go(Math.min(me.x, px - 90)); return; }
      if (k < 2) { if (me.k === 0) go(Math.min(px - 74, ot.x + 110), 14); // (never ahead alone: he breathes at whoever comes near)
         else if (go(px - VD_WEDGE - 44, 12)) { if (me.face < 0) out.right = true; else if (U.s === 'sit') tap(0.42); } return; }
      const B = U.barrel; if (me.k === 0) { go(6985, 16); return; } if (go(6914, 12)) { if (me.face < 0) out.right = true; else if (B && B.s === 'sit' && U.s === 'suck' && U.t > 0.35) tap(0.6); } void from;
    },
    golfPip(S, me, ot, st, out, go, tap, walls) {
      const E = st.tee, X = VDX, Q = VDW(); if (me.mode === 'tee') return out; if (E.k > 2) { if (st.den.open >= 1) go(X.door + 200); return out; } const t = Q.tees[E.k];
      if (E.k === 0 && E.bridge >= 1) { go(8700); return out; } if (E.k === 0 && me.x > 8560) { if (!E.bridge) { if (go(X.chain, 20)) tap(0.3); } return out; } if (E.k === 1 && E.lift && me.y > 1900) { go(8928, 10); return out; } if (E.k === 1 && me.y < 1900) { if (!E.lift) { if (go(X.winch, 20)) tap(0.3); } else go(9180); return out; } if (go(t.x, 14) && near(ot.x, me.x, 420)) tap(0.3); walls(); return out;
    },
    golfBo(S, me, ot, st, out, go, tap, walls) {
      const E = st.tee, X = VDX, Q = VDW(); if (E.k > 2) { if (st.den.open >= 1) go(X.door + 120); return out; } const t = Q.tees[E.k];
      if (me.mode === 'putt') {
        const want = [[0.52, 0.86], [1.18, 0.92], [0.62, 0.9]][E.k]; if (!S.shot || S.shot.k !== E.k || S.shot.n !== E.shots) S.shot = { k: E.k, n: E.shots, a: this.aim(E.k) || want, w: 0.4 }; const [a, pw] = S.shot.a; if (Math.abs(E.a - a) > 0.02 && !E.ch) { if (E.a < a) out.up = true; else out.down = true; return out; }
        S.shot.w -= dt0(); if (S.shot.w > 0) return out; if (!E.ch) { const q = (st.t % 2.5) / 2.5; if (E.k === 2 && !(q > 0.42 && q < 0.54)) return out; out.act = true; return out; } out.act = E.p < pw && E.dir > 0; return out;
      }
      if (E.k === 0 && E.bridge > 0) { if (E.bridge >= 1) go(8700); return out; } if (E.k === 1 && E.lift) { if (me.y > 1900) go(8928, 10); else go(9100); return out; } if (E.k === 1 && me.x > 8960) return out; const wait = ot.x < t.x - 60 || ot.mode === 'walk'; go(t.x - (wait ? 90 : 60), 16); walls(); return out;
    },
    // the shot that goes in, found by trying the ball's own flight (once for each tee)
    best: {},
    aim(k) {
      if (this.best[k]) return this.best[k]; const Q = VDW(), t = Q.tees[k], X = VDX; let top = null; for (let a = 0.2; a < 1.46; a += 0.03) for (let p = 0.5; p <= 1; p += 0.05) {
        const v = 520 + 640 * p, o = { x: t.x, y: Q.f(t.x) - 18, vx: Math.cos(a) * v, vy: -Math.sin(a) * v, rings: {} }; let s = 0; for (let i = 0; i < 420; i++) { MODES.dragon.fly1(o, 1 / 120); if (k === 2 && Math.hypot(o.x - X.gong[0], o.y - X.gong[1]) < 44) { s = 3; break; } if (k === 2 && Math.abs(o.x - X.guard) < 96 && o.y > Q.f(X.guard) - 340) break; if (o.y > Q.f(o.x) - 16) { if (k === 0 && o.x > 8600 && o.x < 8920) s = 2 + (o.rings[0] ? 1 : 0); if (k === 1 && o.y < 1900 && o.x > 8990) s = 2; break; } if (k === 1 && Q.f(o.x + 17) < o.y - 30 && Q.f(o.x + 17) < Q.f(o.x) - 60) break; }
        if (s) (top || (top = [])).push([a, p, s]); }
      if (!top) return null; const m = Math.max(...top.map(q => q[2])), L = top.filter(q => q[2] === m); let b = L[0], bs = -1; for (const q of L) { const n = L.filter(r => Math.abs(r[0] - q[0]) < 0.07 && Math.abs(r[1] - q[1]) < 0.11).length; if (n > bs) { bs = n; b = q; } } return (this.best[k] = [b[0], b[1]]);
    },
    surf(S, me, ot, st, out, info, hop) {
      const Q = VDW(), k = info.skill, see = 0.1 + 0.07 * k, n = Q.items.find(i => i.k !== 'geyser' && i.x > me.x + 6 && i.x < me.x + me.vx * 0.7), id = n && n.x; if (n && S.see.id !== id) S.see = { id, miss: Math.random() > 0.72 + 0.28 * k, d: _fxR(-0.03, 0.05) * (1.4 - k) };
      // a race for fun: it does not run away from a person. Ahead, it stops pushing and does no tricks; far ahead it brakes, but not where a jump comes up
      const lead = info.partnerCpu ? -1 : me.x - ot.x; out.right = lead < -30; if (lead > 60 && !me.air && !Q.ramps.some(q => q[0] > me.x && q[0] - me.x < 420)) out.left = true;
      if (n && !S.see.miss) { const t = (n.x - me.x) / Math.max(200, me.vx); if (n.k === 'rock' && t < see + S.see.d + 0.02 && !me.air) hop(); if (n.k === 'spike' && t < 0.4) out.down = true; } const sp = Q.items.find(i => i.k === 'spike' && Math.abs(i.x - me.x) < 60); if (sp && !(S.see.miss && S.see.id === sp.x)) out.down = true;
      const r = Q.ramps.find(q => q[0] > me.x && q[0] - me.x < 90); if (r && !me.air && r[0] - me.x < 60) hop(); if (S.jump > 0 && out.jump !== 'tap') out.jump = true;
      if (me.air && me.trick <= 0 && !me.tricked && me.vy < -170 && me.airT > 0.08 && S.tr !== Math.round(me.x / 900)) { S.tr = Math.round(me.x / 900); if (lead < -10 && Math.random() < 0.45 + 0.4 * k) out.act = 'tap'; } return out;
    },
  });
  const dt0 = () => DT;
})();
