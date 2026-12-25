/* Pip & Bo - Computer partner brain for 27-1 Mech Suit Duo (mode 'mechduo'). */
'use strict';

/* PIP's part (the legs): walks on, stops in front of what a kick or a fist has to clear, kicks orange rings, containers and
   drums, jumps gaps, crouches under beams and under a throw, leaps from hold to hold, tucks up over chimneys. Against BRUTE it
   crouches under the hook, jumps the sweep and the shock wave, and steps up to the ring that is lit.
   BO's part (the arms): punches the nearest thing it can reach (rings, drones, throws, containers), fires the rocket fist at
   what is far, and grabs a hold when one is near in the air.
   It reads G.mst only. Alone it gets nowhere: legs do not punch, arms do not walk. */
(() => {
  const D = () => MODES.mechduo;
  function legs(S, st, o, info) {
    const m = D(), M = st.M, c = st.c, B = st.B, tap = () => { if (!(S.tap > 0)) { o.act = 'tap'; S.tap = 0.5; } }, jump = () => { if (!(S.jt > 0)) { o.jump = true; S.jt = 0.45; } };
    if (M.m === 'hang') { if (M.ht > 0.5 && Math.abs(M.swing) < 0.5) jump(); return; } if (M.m === 'zip') { if (c.T.some(t => t.kind === 'chimney' && t.x > M.x - 80 && t.x - M.x < 190)) o.up = o.jump = true; return; } if (M.m === 'show') { if (B && B.m === 'shove') o.right = true; if (B && B.m === 'out' && B.lt > 0.7) tap(); return; }
    if (M.m !== 'go') return; if (B && B.m === 'out') { if (B.lt > 0.7) tap(); return; }
    // drums rolling in: kick them; a throw: crouch if Bo has not batted it back
    for (const q of st.P) { if (q.roll && q.x > M.x && q.x - M.x < 215) tap(); if (!q.roll && !q.back && !q.drop && q.x > M.x && q.x - M.x < 170 && info.r < 0.5) o.down = true; }
    if (st.fight && B) {
      const d = B.x - M.x, hot = B.m === 'wind' && B.wind > 0.5 || B.m === 'hit' && B.mt < 0.3; if (hot && B.atk === 'hook' && d < 460) { o.down = true; return; } if (B.atk === 'sweep' && (B.m === 'wind' && B.wind > 0.74 || B.m === 'hit' && B.mt < 0.1) && M.on) { jump(); o.jump = true; return; } if (!M.on) { o.jump = true; }
      if (B.m === 'hit' && B.atk === 'slam') { if (!B.on && Math.abs(B.sx - M.x) < 230) o[M.x > (c.arena.x0 + c.arena.x1) / 2 ? 'left' : 'right'] = true; if (B.on && Math.abs(60 + B.wave * 760 - Math.abs(d)) < 150 && 60 + B.wave * 760 < Math.abs(d)) jump(); return; }
      if (B.m === 'open') { if (B.ring) { const want = B.ring.k === 'kick' ? 165 : 215; if (d > want + 16) o.right = true; else if (d < want - 40) o.left = true; if (B.ring.k === 'kick' && d < want + 40) tap(); } return; } if (B.m === 'charge' || B.m === 'wind' && B.atk === 'charge') return; if (B.m === 'near' || B.m === 'wind') { if (d < 230) o.left = true; } return;
    }
    if (st.duel === 1 && B && !B.gone && M.x > c.throwAt) return;
    // walls, containers, the ball
    const h = M.y - 250, wall = c.W.filter(w => !w.done && !w.open && w.look !== 'hatch' && w.x > M.x && w.x - M.x < 420 && Math.abs(w.y - M.y) < 130).sort((a, b) => a.x - b.x)[0]; let go = 1;
    if (wall) { const d = wall.x - wall.w / 2 - M.x; if (d < 90 + (wall.rings.some(r => r.k === 'ball') ? 60 : 0)) go = 0; if (wall.shut) { if (d < 120) go = 0; } else if (wall.rings.some(r => r.k === 'kick' && r.n < r.hp) && d < 175) tap(); }
    for (const t of c.T) if (t.kind === 'box' && !t.st && t.x > M.x && t.x - t.w / 2 - M.x < 150 && Math.abs(t.y - M.y) < 100) { tap(); if (t.x - t.w / 2 - M.x < 80) go = Math.min(go, 0.5); } else if (t.kind === 'ball' && !t.to.done && t.x0 - M.x < 330 && t.x0 > M.x) { const d = t.x0 - t.r - M.x; go = d > 160 ? 1 : d < 110 ? -1 : 0; } else if (t.kind === 'beam' && M.x > t.x - 190 && M.x < t.x + t.w + 66 && Math.abs(t.y - M.y) < 40) o.down = true; else if (t.kind === 'drums' && t.go && t.left > 0 && t.x - M.x < 420 && t.x > M.x) go = 0;
    if (st.s1 > 0 && st.s1 < 4.6 && M.x > 1980) go = 0;
    // under the first hold, then up
    if (info.rest && M.on && M.x > c.shaft.x0 - 40 && M.x < 9620) return;
    const sh = c.shaft; if (M.x > sh.x0 - 40 && M.x < sh.x1 && M.y > MECH.R + 300) { const n = c.H.find(q => q.y < M.y - 300 && q.y > M.y - 620); if (n && M.on) { const d = n.x - 60 - M.x; if (Math.abs(d) > 34) o[d > 0 ? 'right' : 'left'] = true; else jump(); } else if (n) { const d = n.x - 50 - M.x; if (!M.leap && Math.abs(d) > 20) o[d > 0 ? 'right' : 'left'] = true; o.jump = true; } return; }
    if (M.on && c.zip && !c.zip.used && M.x > 9000 && M.x < 9600) { const d = 9430 - M.x; if (Math.abs(d) > 26) o[d > 0 ? 'right' : 'left'] = true; else jump(); return; } if (!M.on && !M.leap && M.x > 9300 && M.x < 9620 && !c.zip.used) { o.jump = true; return; }
    if (M.on && go > 0) { const s = M.on, e = s.x1; let n = null; for (const q of c.S) if (!q.gone && !q.off && q !== s && q.x0 < e + 12 && q.x1 > e + 12 && Math.abs(q.y - s.y) < 14) n = q; if (!n) { const up = c.S.find(q => !q.off && !q.gone && q.x0 <= e + 12 && q.x1 > e + 12 && q.y < s.y - 14 && q.y > s.y - 200), dn = c.S.find(q => !q.off && !q.gone && q.x0 <= e + 12 && q.x1 > e + 12 && q.y > s.y + 14 && q.y < s.y + 800), to = c.S.filter(q => !q.off && !q.gone && q.x0 > e && q.x0 < e + 260 && Math.abs(q.y - s.y) < 200)[0]; if (up) { if (M.x > e - 190) jump(); } else if (dn) { } else if (to) { if (M.x > e - 34) jump(); } else if (M.x > e - 110) go = 0; } }
    if (!M.on) o.jump = M.vy < 0; if (go > 0.6 || go > 0 && info.t % 1 < 0.5) o.right = true; else if (go < 0) o.left = true;
  }
  function arms(S, st, o, info) {
    const m = D(), M = st.M, c = st.c, B = st.B, tap = () => { if (!(S.tap > 0)) { o.act = 'tap'; S.tap = 0.3; } }; if (M.m === 'show') { if (B && B.m === 'shove' && B.mt > 1.1) { if (!(S.tap > 0)) { o.act = 'tap'; S.tap = 0.16; } } if (B && B.m === 'out' && B.lt > 1) tap(); return; } if (B && B.m === 'out') { if (B.lt > 1) tap(); return; } if (M.m === 'lift' || M.m === 'wake') return;
    const [sx, sy] = m.shoulder(M);
    if (M.m === 'hang') { if (c.W.some(w => w.look === 'hatch' && !w.done && Math.abs(w.x - M.x) < 240 && w.y > M.y - 620)) tap(); if (st.P.some(q => q.drop && !q.back && Math.abs(q.x - sx) < 120 && q.y < sy && q.y > sy - 300)) tap(); return; }
    if (!M.on && m.reachable(st, M) && M.m === 'go' && (M.leap || M.x < c.shaft.x1 || M.x > 9200)) { const h = c.H.find(q => q !== M.last && Math.hypot(q.x - sx - 20, q.y - sy + 130) < 150); if (h) tap(); return; }
    // the goal that is nearest and in front of an aim
    let best = null, bd = 1e9; for (const g of m.goals(st)) { const dx = g.x - sx, dy = g.y - sy, l = Math.hypot(dx, dy); if (g.w && g.w.shut) continue; if (l < bd && l < 900) { bd = l; best = Object.assign({ dx, dy, l }, g); } }
    for (const t of c.T) if (t.kind === 'box' && !t.st && t.x > M.x) { const l = t.x - t.w / 2 - sx; if (l < 190 && l < bd && t.y - t.h < sy + 130 && t.y > sy - 120) { bd = l; best = { dx: l, dy: t.y - t.h / 2 - sy, l }; } }
    if (B && st.fight && B.m === 'charge') { if (B.x - M.x < 420) tap(); return; }
    if (S.hold) { S.hold -= info.dt; o.act = true; if (S.hold <= 0 || !best) S.hold = 0; if (best) aim(o, best); return; }
    if (!best) return; aim(o, best); if (best.l < 238 + (best.q ? 40 : 0) || best.l < 300 && best.t && best.t.kind === 'drone' && best.t.m === 'dive') tap(); else if (best.t && (best.t.kind === 'far' || best.t.kind === 'crate') && best.l < 800 && Math.abs(M.vx) < 60 || best.t && best.t.kind === 'crate' && best.l < 420) { if (!(S.tap > 0)) { S.hold = 0.95; S.tap = 1.6; o.act = true; } }
  }
  const aim = (o, g) => { const a = Math.atan2(g.dy, g.dx); if (a < -0.42 && a > -2) o.up = o.jump = true; else if (a > 0.42 && a < 2) o.down = true; else if (Math.abs(a) >= 2) o.left = true; };
  // (it never stops for somebody who presses nothing: whoever waits to be jumped up to a hold can only wait; it only tries less often)
  cpuBrain('mechduo', {
    noIdleStop: true,
    reset(S) { S.tap = 0; S.jt = 0; S.hold = 0; S.r = Math.random(); },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.M || info.intro || st.done) return out; S.tap -= dt; S.jt -= dt; const q = { dt, t: st.t, r: S.r, rest: info.partnerIdle > 30 && st.t % 6 > 1.5 }; if (!st.P.length) S.r = Math.random(); if (p.id) arms(S, st, out, q); else legs(S, st, out, q); return out;
    },
  });
})();
