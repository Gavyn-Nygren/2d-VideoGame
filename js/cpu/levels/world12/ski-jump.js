/* Pip & Bo - Computer partner: 12-3 Ski Jump (rebuilt Dec 2026, fixed jobs: Pip flies, Bo drives the fan cart).
   Both work from the same idea: what is the next thing ahead, and how high should Pip be when they get there?
     as Bo    it drives so that the fan stays under Pip, blows when a plain glide would come in too low (or when Pip is on
              the snow with a ring ahead), lets the fan rest before it gets too hot, and hops what lies in the way
     as Pip   it skis on, jumps at the lip, keeps over the fan, dives when it is too high, flips when there is room,
              and goes round tree tops, owls and cable cars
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

  cpuBrain('skijump', {
    reset(b) { b.rest = false; b.lead = 0; },
    think(b, p, o, dt) { const st = G.mst, out = {}; if (!st.p || st.end) return out; return p.id ? this.bo(b, st, out, dt) : this.pip(b, st, out, dt); },
    pip(b, st, out) {
      const p = st.p, c = st.b, T = CPU.last[0]; if (p.home || p.ph === 'ball') return out;
      if (p.ph === 'ski') { const dx = p.x - c.x; if (dx < 330 || p.x < 900) out.right = true; const r = sjRamp(p.x), lip = r ? r[0][1] : st.part === 4 && p.x < SJ.lip ? SJ.lip : 0; if (r || lip) out.right = true; if (lip && lip - p.x < p.vx * 0.09 + 6 && !T.jump) out.jump = true; return out; }
      const a = aim(st), glide = p.y + (p.vy < 88 ? 70 : 88) * a.T + Math.min(0, p.vy) * 0.16, dx = c.x + SJ.fan + c.vx * 0.12 - p.x; if (p.big && c.home) { out.right = true; return out; } if (p.y > a.lo + 6) { if (p.vx > 230 && dx < 40) out.left = true; } else if (glide < a.y - 26 && p.vy > -200 && p.y < a.lo - 30) out.down = true;
      if (!out.down || Math.abs(dx) > 60) { if (dx > 16) out.right = true; else if (dx < -16) out.left = true; }
      const clear = !st.items.some(q => (q.k === 'arch' || q.k === 'owl' || q.k === 'cab' || q.k === 'tree') && Math.abs(q.x - p.x - 120) < 190); if (!p.flip && p.air > 0.5 && sjG(p.x) - p.y > 150 && clear && !T.jump && (st.T * 1.3 + p.air) % 1.1 < 0.08) out.jump = true; return out;
    },
    bo(b, st, out, dt) {
      const p = st.p, c = st.b, T = CPU.last[1]; if (c.home || c.fall > 0) return out;
      if (c.big) { const me = st.items.find(q => q.id === 1 && !q.got && !q.miss && q.x > c.x + 14), y = me ? me.y + 24 : c.y + 60, t = me ? (me.x - c.x) / Math.max(200, c.vx) : 0.6; const at = c.y + Math.max(c.vy, 0) * t * 0.5 + (c.vy < 0 ? c.vy * 0.25 : 0) + 160 * t; if (at > y && c.vy > -240) out.act = true; const dx = p.x - c.x; if (dx > 30) out.right = true; else if (dx < -40) out.left = true; return out; }
      // drive to where Pip is about to be
      const fly = p.ph === 'fly', want = p.x - SJ.fan + (fly ? p.vx * 0.12 : p.ph === 'ball' ? 40 : 30), dx = want - c.x, ramp = sjRamp(p.x + 40); if (c.vx < (fly ? p.vx : Math.max(p.vx, 60)) + dx * 2.6 - 12) out.right = true; else if (c.vx > p.vx + dx * 2.6 + 60) out.left = true;
      if (p.x < 420 && c.x < p.x + 200) out.right = true;
      // hop: logs, bears, open cracks
      for (const q of st.items) { if (q.x < c.x - 200) continue; if (q.x > c.x + 420) break; if (c.air || T.jump || c.stun > 0) break; if (q.k === 'log' || q.k === 'bear') { const d = q.x - q.w - 26 - c.x; if (d > -10 && d < c.vx * 0.2 + 8) out.jump = true; } else if (q.k === 'gap' && !(q.down > 0) && !q.bridge) { const d = q.x - q.w - c.x; if (d > -40 && d < c.vx * 0.1 + 10) out.jump = true; } else if (q.k === 'gap' && q.bridge && !(q.down > 0)) { const d = q.x - q.w - c.x; if (d < 60 && d > 0 && !st.items.some(e => e.of === q && e.x > p.x)) { out.jump = d < 14; } } }
      // blow
      if (c.heat > 0.93) b.rest = true; else if (c.heat < 0.35) b.rest = false; const a = aim(st); let need = false;
      if (fly) { const h = sjG(p.x) - p.y, yp = p.y + 88 * a.T + Math.min(0, p.vy) * 0.3; need = yp > a.y + 4 || h < 95 || p.y > a.lo - 8; if (p.y < a.hi + 10) need = false; } else if (p.ph === 'ski' && !ramp && !(st.part === 4 && p.x > 28300) && p.x > 1700) need = !SJ.ramps.some(r => r[0] > p.x - 40 && r[0] < p.x + 420) && p.vx > 60; else if (p.ph === 'ball') need = false;
      if (need && Math.abs(dx) < 110 && !(b.rest && !(fly && (sjG(p.x) - p.y < 80 || p.y > a.lo)))) out.act = true; return out;
    },
    bubblePos(p) { const st = G.mst, o = st.p && (p.id ? st.b : st.p); return o ? { x: o.x, y: o.y - 62 } : null; },
  });
})();
