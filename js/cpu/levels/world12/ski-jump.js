/* Pip & Bo - Computer partner: 12-3 Ski Jump (rebuilt Dec 2026, fixed jobs: Pip flies, Bo drives the fan cart).
   Both work from the same idea: what is the next thing ahead, and how high should Pip be when they get there?
     as Bo    it drives so that the fan stays under Pip, blows when a plain glide would come in too low (or when Pip is on
              the snow with a ring ahead), lets the fan rest before it gets too hot, and hops what lies in the way
     as Pip   it skis on, jumps at the lip, and in the air it tries six ways to steer in its head (fore), ten times a
              second: no tree top, arch, owl or cable car in the way, through the ring, to the bell, near the fan. A flip
              now and then, for show
   Neither can get further than 640 px from the other, so an idle partner never gets a clear. */
'use strict';

(() => {
  const GOOD = { ring: 1, star: 1, arch: 1, bell: 1 };
  // where Pip should be at the next few things ahead: [x, y, how much room]
  function next(st, x, y) {
    let best = null; for (const q of st.items) { if (q.x < x + 24) continue; if (q.x > x + 1000) break; if (q.got || q.id === 1) continue; if (GOOD[q.k]) { const w = q.k === 'arch' ? 0 : q.k === 'bell' ? 30 : q.k === 'ring' ? 60 : 200, s = q.x - x + w; if (!best || s < best.s) best = { s, x: q.x, y: q.y + 15, k: q.k }; if (q.k === 'arch') break; } } return best;
  }
  // the lowest and highest Pip may be at x + d because of trees, owls, cable cars and arches
  function room(st, x, vx) {
    let lo = 1e9, hi = -1e9; for (const q of st.items) { if (q.x < x - 60) continue; if (q.x > x + 620) break; const T = (q.x - x) / Math.max(200, vx); if (q.k === 'tree') lo = Math.min(lo, sjG(q.x) - q.h - 34); else if (q.k === 'arch' && Math.abs(q.x - x) < 420) { lo = Math.min(lo, q.y + q.g - 6); hi = Math.max(hi, q.y - q.g + 42); } else if (q.k === 'owl' && q.x > x - 20 && T < 1.3) { const y = q.y0 + Math.sin((st.T + T) * 1.7 + q.o) * q.a; if (y > sjG(q.x) - 250) lo = Math.min(lo, y - 52); else hi = Math.max(hi, y + 74); } else if (q.k === 'cab' && T < 1.5) { if (q.y > sjG(q.x) - 230) lo = Math.min(lo, q.y - 26); else hi = Math.max(hi, q.y + 118); } }
    return [lo, hi];
  }
  // the height wanted now, looking ahead
  function aim(st) { const p = st.p, n = next(st, p.x, p.y), [lo, hi] = room(st, p.x, p.vx); let y = n ? n.y : sjG(p.x + 200) - 230, d = n ? n.x - p.x : 300; y = clamp(y, hi, Math.max(hi, lo)); return { y, T: Math.max(0.05, d / Math.max(220, p.vx)), n, lo, hi }; }

  // ----- looking ahead for Pip: how a way to steer would turn out (lower is better)
  const HARD = { tree: 1, arch: 1, owl: 1, cab: 1 }, WAYS = [{ right: true }, {}, { left: true }, { right: true, down: true }, { down: true }, { left: true, down: true }];
  const near = (st, p) => st.items.filter(q => q.x > p.x - 120 && q.x < p.x + 1100 && !q.got && q.id !== 1 && (GOOD[q.k] || HARD[q.k] || q.k === 'lan'));
  function fore(st, L, k, hold, vy0) {
    const p = st.p, c = st.b, dt = 0.05, seen = new Set(); let x = p.x, y = p.y, vx = p.vx, vy = vy0 === undefined ? p.vy : vy0, cost = 0, down = false;
    for (let t = dt; t < 1.7; t += dt) {
      const on = t <= hold, r = on ? k.right : true, l = on && k.left, d = on && k.down, x0 = x; vx += (310 + (r ? 95 : 0) - (l ? 115 : 0) - vx) * 2.6 * dt;
      // (the fan blows on for a moment, and its cart drives on)
      let f = 0; if (st.blow > 0.1 && t < 0.4) { const h = c.y - y, dx = Math.abs(x - c.x - c.vx * t - SJ.fan); if (h > -10 && h < 660 && dx < 66 + h * 0.17) f = 1620 * (1 - h / 690) * st.blow; } for (const q of st.items) if (q.k === 'vent' && Math.abs(q.x - x) < 80 && q.y - y < 560 && q.y > y) f = Math.max(f, 1500 * (1 - (q.y - y) / 600));
      vy += (640 - f * (d ? 0.3 : p.big ? 0.6 : 1)) * dt; const sink = d ? 360 : 88; if (vy > sink) vy += (sink - vy) * Math.min(1, 7 * dt); vy = Math.max(vy, -340); x += vx * dt; y += vy * dt;
      const g = sjPipG(x); if (y >= g) { if (!down) { down = true; cost += p.big ? 60 : 16; } y = g; vy = 0; }
      for (const q of L) {
        if (seen.has(q)) continue; const qx = q.k === 'owl' && q.t0 ? q.x - 40 * t : q.k === 'cab' && q.t0 ? q.x - q.v * t : q.x, py = y - 15; if (qx > x + 80 || qx < x0 - 80) continue; let hit = false;
        if (q.k === 'tree') { const top = sjG(q.x) - q.h; hit = !down && y > top - 2 && Math.abs(x - q.x) < 14 + (y - top) * 0.2; }
        else if (q.k === 'arch') { if (!down && Math.abs(x - q.x) < 42) hit = Math.abs(py - q.y) > q.g - 24; }
        else if (q.k === 'owl') hit = Math.hypot(x - qx, py - q.y0 - Math.sin((st.T + t) * 1.7 + q.o) * q.a) < 62;
        else if (q.k === 'cab') hit = Math.abs(x - qx) < 62 && y > q.y - 18 && y - 28 < q.y + 82;
        else if (q.k === 'star') { if (Math.hypot(x - qx, py - q.y) < 38) { seen.add(q); cost -= 13; } }
        else if (q.k === 'bell') { if (!down && Math.hypot(x - qx, py - q.y) < 46) { seen.add(q); cost -= 160; } else if (x > qx + 50) { seen.add(q); cost += Math.min(90, Math.abs(py - q.y) * 0.3); } }
        else if (q.k === 'ring' && x0 < q.x && x >= q.x) { seen.add(q); const m = Math.abs(py - q.y) - q.r; cost += m < 0 ? -45 : Math.min(26, m * 0.2); }
        if (hit) { seen.add(q); cost += 330 * (1 - t / 2.4); }
      }
    }
    // where that leaves it: beside the fan, and at a good height for what comes next
    const dx = Math.abs(x - c.x - c.vx * 1.7 - SJ.fan); cost += Math.max(0, dx - 50) * 0.1 + Math.pow(Math.max(0, dx - 200) / 40, 2); const n = next(st, x, y); if (n && !down) { const need = y + 88 * Math.max(0, n.x - x) / 330; cost += Math.min(40, need > n.y ? (need - n.y) * 0.12 : (n.y - need) * 0.05); } return cost;
  }

  cpuBrain('skijump', {
    reset(b) { b.rest = false; b.lead = b.go = b.goT = 0; },
    think(b, p, o, dt) { const st = G.mst, out = {}; if (!st.p || st.end) return out; return p.id ? this.bo(b, st, out, dt) : this.pip(b, st, out, dt); },
    pip(b, st, out, dt) {
      const p = st.p, c = st.b, T = CPU.last[0]; b.fl = Math.max(0, (b.fl || 0) - dt); if (p.home || p.ph === 'ball') { b.keys = null; return out; }
      if (p.ph === 'ski') {
        const dx = p.x - c.x - SJ.fan, r = sjRamp(p.x), lip = r ? r[0][1] : st.part === 4 && p.x < SJ.lip ? SJ.lip : 0;
        // not off on its own: it lets the cart catch up, and brakes when that is far behind
        if (dx < 70 || p.x < 700 || (r && lip - p.x < 90)) out.right = true; else if (dx > 190) out.left = true; if (lip && lip - p.x < p.vx * 0.09 + 6 && !T.jump) out.jump = true; b.keys = null;
        // the fan would throw it into a tree top or an arch: it ducks until that is past
        if (!r && !lip && fore(st, near(st, p), { right: true }, 1.5, -150) > 70 && fore(st, near(st, p), {}, 1.5, -150) > 70) { out.down = true; return out; }
        // a hop, when there is something to get up there and nothing in the way
        if (!r && !lip && p.vx > 180 && Math.abs(dx) < 160 && b.fl <= 0 && !SJ.ramps.some(q => q[0] > p.x - 40 && q[0] < p.x + 520)) { b.fl = 0.5; if (fore(st, near(st, p), { right: true }, 1.5, -330) < -12) { out.jump = true; b.fl = 3; } }
        return out;
      }
      if (p.big && c.home) { out.right = true; return out; }
      // try a few ways to steer in the head and take the best (looked at again ten times a second)
      b.look = (b.look || 0) - dt; if (!b.keys || b.look <= 0) { b.look = 0.1; const L = near(st, p); let best = 1e9; for (const k of WAYS) for (const t of [0.25, 0.7, 1.4]) { const s = fore(st, L, k, t) + (b.keys === k ? -2 : 0); if (s < best) { best = s; b.keys = k; } } b.free = !L.some(q => HARD[q.k] && q.x > p.x - 60 && q.x < p.x + 560); b.lift = best > 60 ? fore(st, L, b.keys, 0.7, Math.min(p.vy, 0) - 60) < best - 40 : false; }
      Object.assign(out, b.keys);
      // a flip: for show when the air is free (not all the time), or because the little hop in it gets Pip over something
      const g = sjG(p.x) - p.y; if (!p.flip && !T.jump && p.air > 0.5 && g > 150 && b.fl <= 0 && (b.lift || (b.free && !out.down && p.vy > 20))) { out.jump = true; b.fl = b.lift ? 0.9 : 3.2 + (st.items.length + (st.T * 7 | 0)) % 3; b.keys = null; }
      return out;
    },
    bo(b, st, out, dt) {
      const p = st.p, c = st.b, T = CPU.last[1]; if (c.home || c.fall > 0) return out;
      if (c.big) { const me = st.items.find(q => q.id === 1 && !q.got && !q.miss && q.x > c.x + 14), y = me ? me.y + 24 : c.y + 60, t = me ? (me.x - c.x) / Math.max(200, c.vx) : 0.6; const at = c.y + Math.max(c.vy, 0) * t * 0.5 + (c.vy < 0 ? c.vy * 0.25 : 0) + 160 * t; if (at > y && c.vy > -240) out.act = true; const dx = p.x - c.x; if (dx > 30) out.right = true; else if (dx < -40) out.left = true; return out; }
      // drive to where Pip is about to be
      const fly = p.ph === 'fly', want = p.x - SJ.fan + (fly ? p.vx * 0.12 : p.ph === 'ball' ? 40 : 30), dx = want - c.x, ramp = sjRamp(p.x + 40); {
        // (from one way to the other it first rolls for a moment: a Pip who does not know where to go would have it tremble)
        let go = c.vx < (fly ? p.vx : Math.max(p.vx, 60)) + dx * 2.6 - 12 ? 1 : c.vx > p.vx + dx * 2.6 + 60 ? -1 : 0; b.goT = (b.goT || 0) + dt; if (go && b.go && go !== b.go && b.goT < 0.32) go = 0; if (go) { b.go = go; b.goT = 0; } if (go > 0) out.right = true; else if (go < 0) out.left = true;
      }
      if (p.x < 420 && c.x < p.x + 200) out.right = true;
      // hop: logs, bears, open cracks
      for (const q of st.items) { if (q.x < c.x - 200) continue; if (q.x > c.x + 420) break; if (c.air || T.jump || c.stun > 0) break; if (q.k === 'log' || q.k === 'bear') { const d = q.x - q.w - 26 - c.x; if (d > -10 && d < c.vx * 0.1 + 10) out.jump = true; if (d > -10 && d < 240) { out.left = false; if (c.vx < 300) out.right = true; } /* (too slow and it comes down on it) */ } else if (q.k === 'gap' && !(q.down > 0) && !q.bridge) { const d = q.x - q.w - c.x; if (d > -40 && d < c.vx * 0.1 + 10) out.jump = true; } else if (q.k === 'gap' && q.bridge && !(q.down > 0)) { const d = q.x - q.w - c.x; if (d < 60 && d > 0 && !st.items.some(e => e.of === q && e.x > p.x)) { out.jump = d < 14; } } }
      // blow
      if (c.heat > 0.93) b.rest = true; else if (c.heat < 0.35) b.rest = false; const a = aim(st); let need = false;
      if (fly) { const h = sjG(p.x) - p.y, yp = p.y + 88 * a.T + Math.min(0, p.vy) * 0.3; need = yp > a.y + 4 || h < 95 || p.y > a.lo - 8; if (p.y < a.hi + 10) need = false; } else if (p.ph === 'ski' && !ramp && !(st.part === 4 && p.x > 28300) && p.x > 1700) need = !SJ.ramps.some(r => r[0] > p.x - 40 && r[0] < p.x + 420) && p.vx > 60; else if (p.ph === 'ball') need = false;
      if (need && Math.abs(dx) < 110 && !(b.rest && !(fly && (sjG(p.x) - p.y < 80 || p.y > a.lo)))) out.act = true; return out;
    },
    bubblePos(p) { const st = G.mst, o = st.p && (p.id ? st.b : st.p); return o ? { x: o.x, y: o.y - 62 } : null; },
  });
})();
