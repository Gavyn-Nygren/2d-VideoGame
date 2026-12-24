/* Pip & Bo - Computer partner brain for 22-3 Shipwreck Lights. */
'use strict';

(() => {
  /* 22-3 Shipwreck Lights: Pip brings the light, Bo works the claw, all the way. Both read WRECK.plan(st), the same plan
     the prompts read: a spot, why, and whether the action is a tap or a hold.
     route() finds the way there: the rooms hang together like beads on a string, so it heads for the next doorway, and goes
     round what stands in a room by its nearest corner.
     PIP flashes when the thing is in reach (a moment later than it could, as a person would). With a person as Bo it goes
     where Bo looks to be heading and holds the light there. BO takes hold as soon as WRECK.can(st) names the thing. */
  const order = ['out', 'hold', 'galley', 'gun', 'ball', 'lib', 'bunk', 'music', 'tower', 'lamp'], doors = [[590, 2300], [2190, 2270], [3150, 2030], [1950, 1780], [1950, 1210], [2670, 1320], [3330, 1140], [3930, 1280], [4120, 370]];
  const cuts = (ax, ay, bx, by, r) => { let t0 = 0, t1 = 1; for (const [p, d, lo, hi] of [[ax, bx - ax, r[0], r[2]], [ay, by - ay, r[1], r[3]]]) { if (Math.abs(d) < 0.001) { if (p <= lo || p >= hi) return false; continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 >= t1) return false; } return true; };
  const route = (st, x, y, tx, ty) => {
    const at = (X, Y) => { const k = WRECK.roomAt(X, Y); return k ? order.indexOf(k) : X < 640 ? 0 : -1; }, a = at(x, y), b = at(tx, ty);
    if (a >= 0 && b >= 0 && a !== b) { const i = b > a ? a : a - 1, d = doors[i], s = b > a ? 1 : -1; let nx = d[0], ny = d[1]; const flat = i !== 2 && i !== 8; if (flat) { const dir = (i === 3 ? -1 : 1) * s; if (Math.abs(y - ny) < 36 && Math.abs(x - nx) < 90) nx += dir * 90; else if (Math.abs(x - nx) < 60) nx -= dir * 60; } else if (Math.abs(x - nx) < 50) ny -= 90 * s; else ny += 60 * s; tx = nx; ty = ny; }
    const m = 24, blocks = WRECK.things.concat(st.pile.gone ? [] : [WRECK.pile]);
    for (const q of blocks) { const r = [q[0] - m, q[1] - m, q[2] + m, q[3] + m]; if (!cuts(x, y, tx, ty, [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3])) continue; let best = null, bd = 1e9; const R = WRECK.rooms[WRECK.roomAt((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)]; for (const [cx, cy] of [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]]) { if (R && (cx < R[0] + 14 || cx > R[2] - 14 || cy < R[1] + 14 || cy > R[3] - 14)) continue; if (cuts(x, y, cx, cy, [r[0] + 3, r[1] + 3, r[2] - 3, r[3] - 3])) continue; const d = Math.hypot(cx - x, cy - y) + Math.hypot(tx - cx, ty - cy); if (d < bd) { bd = d; best = [cx, cy]; } } if (best && Math.hypot(best[0] - x, best[1] - y) > 6) { tx = best[0]; ty = best[1]; break; } }
    return [tx, ty];
  };
  cpuBrain('shipwreck', {
    noIdleStop: true, // (now and then a person can only wait for the computer, and presses nothing)
    reset(S) { S.stuck = 0; S.jig = 0; S.jd = [0, 0]; S.w = 0; S.say = 0; S.ld = 1e9; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.h || info.intro || st.stage === 'finale') return out; const K = WRECK, k = p.id, h = st.h[k], q = st.h[1 - k], pl = K.plan(st), me = k ? pl.bo : pl.pip, human = !info.partnerCpu; let tx = me.x, ty = me.y; if (tx === undefined) return out;
      // with a person: Pip lights where Bo is working rather than where the plan would be
      if (k === 0 && human && me.why === 'light' && Math.hypot(q.x - tx, q.y - ty) > 190) { tx = q.x + (q.x < h.x ? 60 : -60); ty = q.y - 50; }
      const [wx, wy] = route(st, h.x, h.y, tx, ty); let dx = wx - h.x, dy = wy - h.y; const d = Math.hypot(dx, dy) || 1, D = Math.hypot(tx - h.x, ty - h.y), final = wx === tx && wy === ty;
      // keep out of the way of what rolls and falls, round the jellyfish, and of ink that isn't flashed yet
      let ax = 0, ay = 0; for (const f of st.loose) { if (f.held || f.gone || f.wait || f.k === 'ball' || Math.hypot(f.vx, f.vy) < 60) continue; const ex = h.x - f.x, ey = h.y - f.y, e = Math.hypot(ex, ey); if (e < f.r + 70) { const w = (f.r + 70 - e) / 50; if (Math.abs(f.vx) > Math.abs(f.vy)) ay += (ey > 0 ? 1 : -1) * w * (f.y > 1900 || f.y > 2380 ? -Math.sign(ey || 1) : 1); else ax += (ex > 0 ? 1 : -1) * w; } }
      if (st.stage === 'lift' || st.stage === 'ball') for (const j of st.jelly) { const ex = h.x - j.x, ey = h.y - j.y, e = Math.hypot(ex, ey) || 1; if (e < 90) { ax += ex / e * (90 - e) / 60; ay += ey / e * (90 - e) / 60; } }
      if (D > 60 && Math.hypot(h.vx, h.vy) < 26 && h.stun <= 0) S.stuck += dt; else S.stuck = Math.max(0, S.stuck - dt * 2); if (S.stuck > 0.9) { S.stuck = 0; S.jig = 0.55; S.jd = [Math.random() - 0.5, Math.random() - 0.5]; } if (S.jig > 0) { S.jig -= dt; dx = S.jd[0] * 300; dy = S.jd[1] * 300; }
      // the speed it wants, turned onto the screen (the ship may lie on her side)
      const v = final ? Math.min(240, d * 3.2) : 240, L = Math.hypot(dx, dy) || 1; let vx = dx / L * v + ax * 240 - h.vx * 0.9, vy = dy / L * v + ay * 240 - h.vy * 0.9; const c = Math.cos(st.roll), s = Math.sin(st.roll), sx = vx * c - vy * s, sy = vx * s + vy * c, M = Math.hypot(sx, sy);
      if (M > 16) { if (Math.abs(sx) > M * 0.38) out[sx > 0 ? 'right' : 'left'] = true; if (Math.abs(sy) > M * 0.38) out[sy > 0 ? 'down' : 'up'] = true; }
      if (k === 0) {
        const near = (r) => Math.hypot(st.light.x - tx, st.light.y - ty) < r, w = me.why; let go = false; if (me.act && st.cool <= 0) { if (w === 'dazzle' || w === 'ink' && st.stage !== 'tower') go = true; else if (w === 'arm') go = near(150); else if (w === 'lens') go = near(60); else go = near(w === 'lamp' ? 110 : w === 'candles' ? 130 : 60); }
        S.w = go ? S.w + dt : 0; if (S.w > (w === 'arm' || w === 'dazzle' ? 0.24 : 0.12)) { out.act = 'tap'; S.w = 0; }
        if (human) { const hint = { arm: 'Shoo!', dazzle: 'Look here!', puffer: 'Wake up!', fuse: 'Stand back!', lens: 'Into the lamp!' }[w]; if (hint && go) cpuSay(p, hint, 1.2); else if (w === 'light' && pl.bo.why && Math.hypot(q.x - pl.bo.x, q.y - pl.bo.y) < 120) cpuSay(p, { jar: 'Pop it!', pile: 'Pull that rope!', winch: 'Wind it up!', ball: 'Grab the ball!', load: 'Into the gun!', windlass: 'Wind it up!', grate: 'Heave!', crank: 'Turn the crank!' }[pl.bo.why] || '', 1.8); }
      } else {
        const c2 = st.claw, w = me.why, want = { load: 'ball' }[w] || w, g = K.can(st), kind = { jar: 'jar', arm: 'arm', snatch: 'bundle' }[want] || want;
        if (c2.on) { if (c2.on.kind === 'ball' || c2.on.kind === kind) out.act = true; } else if (g && (g.kind === kind || g.kind === 'arm' && !me.act || g.kind === 'jar')) { S.w += dt; if (S.w > (g.kind === 'arm' || g.kind === 'bundle' ? 0.22 : 0.1)) { out.act = 'tap'; S.w = 0; } } else S.w = 0;
        if (human) { if (me.act && !g && Math.hypot(h.x - tx, h.y - ty) < 70 && !K.lit(st, tx, ty)) cpuSay(p, 'More light, please!', 1.8); else if (pl.pip.why === 'puffer') cpuSay(p, 'Flash it!', 1.8); else if (pl.pip.why === 'fuse' && Math.hypot(q.x - pl.pip.x, q.y - pl.pip.y) < 260) cpuSay(p, 'Flash the fuse!', 1.8); else if (pl.pip.why === 'candles') cpuSay(p, 'Now the candles!', 1.6); else if (pl.pip.why === 'dazzle') cpuSay(p, 'Dazzle him!', 1.2); else if (pl.pip.why === 'ink') cpuSay(p, 'Flash the ink!', 1.4); else if (st.arms.some(a => a.st === 'bo')) cpuSay(p, 'Help! It has me!', 1.4); }
      }
      return out;
    },
  });
})();
