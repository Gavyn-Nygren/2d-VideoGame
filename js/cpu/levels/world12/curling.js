/* Pip & Bo - Computer partner: 12-1 Curling (rebuilt Dec 2026).
   It plays with the level's own numbers: about eight times a second it tries a handful of sweeps (which side, how long)
   on a quick copy of the stone's slide, and picks the one that meets the most penguins and the least trouble.
     sweeping   it skates to the spot in front of the stone that gives that pull and holds the broom there until its arms
                are nearly empty, then rests while somebody else sweeps
     resting    it goes ahead: shoves a robot aside, fetches the cocoa, brushes snow off the way
     the falls  it leans the way its look ahead says; the last house: it sweeps only as long as the stone would stop short
   It can't start the stone alone (the push needs four hands), so an idle partner never gets a clear. */
'use strict';

(() => {
  const DTS = 0.05;
  // the stone from now on, swept with this pull for T1 seconds: how good is that?
  function trial(st, pull, T1, n, horizon) {
    const s = st.s, last = st.part === 7, base = last ? 0 : 112, drag = last ? 0.36 : 0.5; let x = s.x, y = s.y, vx = s.vx, vy = s.vy, sc = 0; const near = b_near(st, 1000), hit = new Set();
    for (let t = 0; t < horizon; t += DTS) {
      const on = t < T1 ? n : 0; vx += ((base - vx) * drag + on * (last ? 80 : 58)) * DTS; vy += (t < T1 ? pull * n : 0) * 330 * DTS; vy *= Math.exp(-DTS * 1.5); vy = clamp(vy, -210, 210); x += vx * DTS; y += vy * DTS; const m = cuMid(x), hw = cuHalf(x) - 32; if (Math.abs(y - m) > hw) { const d = Math.sign(y - m); if (vy * d > 40) { vx *= 0.86; sc -= 3; } y = m + d * hw; vy *= -0.55; }
      for (const q of near) { if (hit.has(q)) continue; const d = cuDist(x, y, q.x, q.y); if (q.k === 'pen') { if (d < CU.R + 34) { hit.add(q); sc += 10 - t * 1.4; } } else if (q.k === 'pin') { if (d < CU.R + 16) { hit.add(q); sc += 6 - t; } } else if (q.k === 'rock') { if (d < CU.R + q.r * 0.8 + 6) { hit.add(q); sc -= 34 - t * 4; vx *= 0.45; } } else if (q.k === 'hole') { if (d < q.r * 0.92 + 10) { sc -= 70 - t * 6; return sc; } } else if (q.k === 'bot') { if (d < CU.R + 29 && !(q.dz > 0)) { hit.add(q); sc += vx > 240 ? 4 : -13; } } else if (q.k === 'ball') { const b = Math.abs(x - q.x) < 80 && cuBall(q, st.T + t); if (b && cuDist(x, y, q.x, b.y) < CU.R + 42) { hit.add(q); sc -= 24; } } else if (q.k === 'ice') { const f = q.t >= 0 ? 1.25 - q.t : Math.max(0, (q.x - 430 - s.x) / Math.max(60, vx)) + 1.25; if (Math.abs(t - f) < 0.09 && d < CU.R + 38) { hit.add(q); sc -= 26; } } }
    }
    return sc + (x - s.x) * 0.012;
  }
  function b_near(st, d) { const x = st.s.x; return st.items.filter(q => !q.dead && q.x > x - 60 && q.x < x + d && !(q.slide > 0) && (q.k !== 'ice' || q.t < 1.25)); }
  // skate to (x, y) and keep up with the stone there
  function go(out, st, h, x, y, dt) {
    const m = cuMid(h.x + 40), hw = cuHalf(h.x + 40) - 26; for (const q of st.items) if (!q.dead && (q.k === 'hole' || q.k === 'rock') && q.x > h.x - 20 && q.x - h.x < 120) { const r = q.r + 30, dy = (y - q.y) * CU.sq; if (Math.abs(dy) < r && Math.abs((h.y - q.y) * CU.sq) < r + 14 && x > q.x - q.r) { const d = h.y < q.y ? -1 : 1; y = q.y + d * r / CU.sq * 1.1; } }
    y = clamp(y, m - hw, m + hw); const vx = st.s.vx + clamp((x - h.x) * 3.4, -190, 260), vy = clamp((y - h.y) * 5.5, -230, 230) + (st.s.vy || 0) * 0.5; if (vx - h.vx > 16) out.right = true; else if (h.vx - vx > 24) out.left = true; if (vy - h.vy > 18) out.down = true; else if (h.vy - vy > 18) out.up = true;
  }
  cpuBrain('curling', {
    reset(b) { b.next = 0; b.pull = 0; b.T1 = 0; b.rest = false; b.lean = 0; },
    think(b, p, o, dt) {
      const out = {}, st = G.mst; if (!st.h) return out; const h = st.h[p.id], mate = st.h[1 - p.id], s = st.s; if (st.ph === 'push') { out.act = true; return out; } if (st.ph === 'party') return out;
      if (st.ph === 'ride') return this.ride(b, st, h, p, dt, out); if (h.on !== false || h.down) return out;
      if (h.arm < 0.1 || h.tired > 0) b.rest = true; else if (h.arm > 0.72 || (h.arm > 0.4 && mate.arm < 0.2)) b.rest = false;
      b.next -= dt; if (b.next <= 0) { b.next = 0.12; const n = 1 + (mate.sweep && !b.rest ? 0.8 : 0); let best = -1e9; if (st.part === 7) this.house(b, st, n); else for (const [pull, T1] of [[0, 0], [0, 2], [-0.5, 0.7], [0.5, 0.7], [-1, 0.45], [1, 0.45], [-1, 1], [1, 1], [-1, 1.7], [1, 1.7]]) { let v = trial(st, pull, T1, n, 3.1); if (T1 && pull === b.pull) v += 0.8; if (T1 && st.crack > 0) v += 3 * (T1 > 1 ? 1 : 0.6); if (v > best) { best = v; b.want = [pull, T1]; } } b.pull = b.want[0]; b.T1 = b.want[1]; }
      const side = p.id ? 1 : -1, job = !b.rest && (b.T1 > 0 || st.part < 7);
      if (job && !(st.part === 7 && !b.T1)) { const y = s.y + s.vy * 0.1 + b.pull * 50 + (Math.abs(b.pull) > 0.7 ? 0 : side * 9), x = s.x + (p.id ? 92 : 68); go(out, st, h, x, y, dt); const dx = h.x + 26 - s.x, dy = h.y - s.y; if (b.T1 > 0 && dx > 14 && dx < 225 && Math.abs(dy) < 116 && (Math.abs(b.pull) < 0.3 || dy * b.pull > 6)) out.act = true; return out; }
      // a break: something useful further on, or simply out of the way
      let tx = s.x + 175, ty = s.y + side * 62; if (st.part < 7) { let bd = 1e9; for (const q of st.items) { if (q.dead || q.x < h.x - 30 || q.x > s.x + 430) continue; const d = Math.abs(q.x - h.x) + Math.abs(q.y - h.y); if (q.k === 'star' && d < bd + 200 && h.arm < 0.7) { bd = d - 200; tx = q.x; ty = q.y; } else if (q.k === 'bot' && !(q.dz > 0) && d < bd && (mate.x < h.x || Math.abs(mate.x - q.x) > 60)) { bd = d; tx = q.x + 20; ty = q.y + (h.y < q.y ? -4 : 4); } else if (q.k === 'snow' && h.arm > 0.35 && d < bd) { const c = q.c.find(e => e.k && Math.abs(e.y - s.y) < 60 && e.x > h.x - 10); if (c) { bd = d; tx = c.x - 34; ty = c.y; if (Math.hypot(h.x + 32 - c.x, (h.y - c.y) * 1.5) < 60) out.act = true; } } } }
      go(out, st, h, tx, ty, dt); return out;
    },
    // the last stone: how much more sweeping brings it to the button?
    house(b, st, n) {
      const s = st.s; let best = 1e9; b.want = [0, 0]; for (const pull of [0, -0.6, 0.6, -1, 1]) for (const T1 of [0, 0.25, 0.6, 1, 1.6, 2.4, 3.4]) { if (!T1 && pull) continue; let x = s.x, y = s.y, vx = s.vx, vy = s.vy; for (let t = 0; t < 14 && vx > 4; t += DTS) { const on = t < T1 ? n : 0; vx += (-vx * 0.36 + on * 80) * DTS; vy += pull * on * 330 * DTS; vy *= Math.exp(-DTS * 1.5); if (vx < 14) vx = Math.max(0, vx - 22 * DTS); x += vx * DTS; y += vy * DTS; y = clamp(y, CU.Y - 173, CU.Y + 173); } const d = cuDist(x, y, CU_HOUSE, CU.Y) + T1 * 1.5; if (d < best) { best = d; b.want = [pull, T1]; } }
    },
    ride(b, st, h, p, dt, out) {
      const s = st.s; if (s.air) return out; b.next -= dt; if (b.next <= 0) {
        b.next = 0.1; let best = -1e9; const near = st.items.filter(q => !q.dead && q.x > s.x - 40 && q.x < s.x + 1200); for (const a of [0, -1, 1]) for (const t1 of [0.15, 0.4, 0.8]) for (const c of [0, -1, 1]) { let x = s.x, y = s.y, vx = s.vx, vy = s.vy, sc = 0; const hit = new Set(); for (let t = 0; t < 1.9; t += DTS) { const l = (t < t1 ? a : c) * 1.7; vx = Math.min(560, vx + 190 * DTS); vy += l * 470 * DTS; vy *= Math.exp(-DTS * 1.7); x += vx * DTS; y += vy * DTS; const m = cuMid(x), hw = cuHalf(x) - 30; if (Math.abs(y - m) > hw) { y = m + Math.sign(y - m) * hw; vy *= -0.55; sc -= 4; } for (const q of near) { if (hit.has(q)) continue; const d = cuDist(x, y, q.x, q.y); if (q.k === 'pen' && d < CU.R + 32) { hit.add(q); sc += 10; } else if (q.k === 'rock' && d < CU.R + q.r * 0.8 + 10) { hit.add(q); sc -= 60 - t * 10; } } } if (sc > best) { best = sc; b.lean = a; } }
      }
      if (b.lean < 0) out.up = true; else if (b.lean > 0) out.down = true; return out;
    },
    bubblePos(p) { const h = G.mst.h && G.mst.h[p.id]; return h ? { x: h.x, y: h.y - h.z - 60 } : null; },
  });
})();
