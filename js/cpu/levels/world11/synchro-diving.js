/* Pip & Bo - Computer partner brain for 11-1 Synchro Diving (mode 'dive'). It sees what a person sees: what hangs ahead of
   the divers, how high they are and what the partner does.
   - Board: ready when the partner is (with a person after a moment), then a press on every beat.
   - Falling: heads for the next ring of its own colour or the gold heart (a little to its own side), takes stars that lie
     on the way, keeps clear of gulls, bats, rockets and ledges, flips on the lines of light and goes head first just above
     the water. It dives for a moment when it fell behind.
   - Under water: a few pearls, then it waits on the shell for the partner, then up.
   - Dolphins: it looks 1.5 s ahead at a handful of ways to swim and picks the one that goes through the most. */
'use strict';

cpuBrain('dive', {
  reset(b) { b.plan = null; b.next = 0; b.tapped = null; b.wait = 0; b.off = 0; },
  think(b, p, o, dt, info) {
    const st = G.mst, h = st.h[p.id], out = {}, sk = info.skill === undefined ? 1 : info.skill, tap = () => { if (!CPU.last[p.id].jump) out.jump = true; };
    if (st.wipe > 0.5) return out;
    if (st.ph === 'board') {
      if (!st.beat) { b.wait += dt; b.bn = 0; if (!h.ready && b.wait > (info.partnerCpu ? 0.8 : 1.3)) tap(); if (h.ready && !st.h[o.id].ready && b.wait > 7) { b.wait = 2; cpuSay(p, 'Ready when you are!', 1.8); } return out; }
      const B = 0.74, n = Math.floor((st.bt + 0.03) / B); if (n >= (st.D.spring ? 1 : 3) && n <= 3 && b.bn !== n && st.bt >= n * B - 0.02 + (1 - sk) * 0.06) { b.bn = n; tap(); } return out;
    }
    b.wait = 0;
    if (st.ph === 'ride') return this.ride(b, st, h, p, dt, out);
    if (st.ph !== 'fall') return out;
    return h.wet ? this.under(b, st, h, p, o, out) : this.fall(b, st, h, p, dt, out);
  },
  fall(b, st, h, p, dt, out) {
    const id = p.id, mate = st.h[1 - id], side = id ? 1 : -1, vy = Math.max(200, h.vy), hy = h.y - 13; let want = null, star = null, lo = DV.L + 24, hi = DV.R - 24;
    for (const q of st.items) {
      const d = q.y - hy; if (d < -40 || d > 1100) continue; const T = d / vy;
      if (q.k === 'pair' && q.t[id] === null && !want && d > -10) want = [q.xs[id], T];
      else if (q.k === 'heart' && q.t[id] === null && !want && d > -10) want = [q.x + side * 26, T];
      else if ((q.k === 'star' || q.k === 'balloon') && !q.by && !star && d > 0 && Math.abs(q.x - h.x) < 330 * T + 30 && Math.abs(q.x - h.x) <= Math.abs(q.x - mate.x) + 20) { if (q.k === 'star' || d < 400) star = [q.x, T]; }
      else if (q.k === 'flip' && q.ok[id] === null && !h.flip && !h.bonk) { if (Math.abs(h.y + h.vy * 0.06 - q.y) < Math.max(12, h.vy * dt * 2) && !CPU.last[id].jump) out.jump = true; }
      else if (q.k === 'ledge' && d < 520) { const e = q.s < 0 ? DV.L - 40 + q.w + 34 : DV.R + 40 - q.w - 34; if (q.s < 0) lo = Math.max(lo, e); else hi = Math.min(hi, e); }
    }
    if (h.vy < 0) { let up = null; for (const q of st.items) if (q.k === 'star' && !q.by && q.y < hy - 10 && (q.x < 600) === (id === 0) && (!up || q.y > up.y)) up = q; const X = up ? up.x : 600 - side * 60, dx = X - h.x - h.vx * 0.1; if (Math.abs(dx) > 7) out[dx > 0 ? 'right' : 'left'] = true; return out; }
    let x = h.x; if (want && star && star[1] < want[1] && Math.abs(want[0] - star[0]) < 300 * (want[1] - star[1]) + 40) x = star[0]; else if (want) x = want[0]; else if (star) x = star[0];
    x = clamp(x, lo, hi);
    // whatever flies: step to the freer side of where it will be
    for (const q of st.items) if (q.k === 'gull' || q.k === 'bats' || (q.k === 'rocket' && !q.over)) {
      const d = q.y - hy; if (d < -50 || d > 330) continue; const T = Math.max(0, d) / vy, ox = q.k === 'rocket' ? q.x : q.x0 + Math.sin((st.T + T) * q.w + q.y) * q.a, m = q.k === 'rocket' ? 92 : q.k === 'bats' ? 84 : 66;
      if (Math.abs(x - ox) < m || (Math.sign(x - ox) !== Math.sign(h.x - ox) && d < 120)) { const s = Math.abs(h.x - ox) < 12 ? side : Math.sign(h.x - ox); x = ox + s * m; if (x < lo) x = ox + m; if (x > hi) x = ox - m; }
    }
    const dx = x - h.x - h.vx * 0.1; if (Math.abs(dx) > 7) out[dx > 0 ? 'right' : 'left'] = true;
    const left = st.water - h.y; if (left < Math.max(240, h.vy * 0.62) && !(st.k === 4 && !st.encore)) out.down = true; else if (mate.y - h.y > 70 && !mate.wet && !want) out.down = true;
    return out;
  },
  under(b, st, h, p, o, out) {
    const c = st.clam, m = st.h[1 - p.id]; let x, y; if (h.wet < 0.4) { out.down = true; return out; }
    if (c && !c.open && h.wet < 7.5) { x = c.x + (p.id ? 24 : -24); y = c.y - 30; const q = st.items.find(i => i.k === 'pearl' && !i.by && Math.hypot(i.x - h.x, i.y - h.y) < 95 && i.y > h.y - 20); if (q && h.wet < 2.4) { x = q.x; y = q.y + 13; } }
    else { const q = st.items.filter(i => i.k === 'pearl' && !i.by && i.y < h.y + 40).sort((a, d) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(d.x - h.x, d.y - h.y))[0]; if (q && h.wet < 7 && Math.hypot(q.x - h.x, q.y - h.y) < 240) { x = q.x; y = q.y + 13; } else { x = p.id ? 690 : 510; y = st.water + 6; } }
    const dx = x - h.x - h.vx * 0.2, dy = y - h.y - h.vy * 0.2; if (Math.abs(dx) > 10) out[dx > 0 ? 'right' : 'left'] = true; if (dy > 8) out.down = true; else if (dy < -4) out.up = true; return out;
  },
  ride(b, st, h, p, dt, out) {
    if (st.t < 0.9) return out; b.next -= dt; if (b.next > 0 && b.plan) return Object.assign(out, b.plan[Math.max(0, b.plan.length - 1 - Math.floor(b.next / 0.1))] || {});
    b.next = 0.1; const S = 900, id = p.id, X = h.x + 10, near = st.items.filter(q => q.x > X - 30 && q.x < X + 800 && !q.by && !(q.k === 'hoop' && q.t[id] !== null)); let best = -1e9, act = 0;
    for (const a1 of [0, 1, -1]) for (const t1 of [0.1, 0.35, 0.65, 1]) for (const a2 of [0, 1, -1]) {
      if (a1 === a2 && t1 > 0.1) continue; let y = h.y, v = h.vy, x = X, sc = 0, hit = new Set(); const D = 0.03;
      for (let t = 0; t < 1.7; t += D) {
        const a = t < t1 ? a1 : a2; if (y > S) { v += a * 1750 * D; v -= (y - S < 60 && a <= 0 ? -60 : 40) * D; v *= Math.exp(-D * 1.7); } else v += 1050 * D; y += v * D; if (y > S + 330) { y = S + 330; v = Math.min(0, v); } x += h.vx * D;
        for (const q of near) { if (hit.has(q) || q.x > x || (q.x < x - 60 && !hit.has(q))) continue; const cy = y - 10; if (q.k === 'hoop') { hit.add(q); const d = Math.abs(cy - q.ys[id]); sc += d < q.r ? 60 - d * 0.3 : -d * 0.12; } else if (q.k === 'star') { hit.add(q); const d = Math.abs(cy - q.y); if (d < 34) sc += 12; } else { hit.add(q); const d = Math.abs(cy - (q.k === 'jelly' ? q.y0 + Math.sin((st.T + t) * 1.2 + q.x0) * 34 : q.y)); if (d < q.r + 30) sc -= 70; } }
      }
      sc -= Math.abs(y - (S + 150)) * 0.02 + (a1 ? 0.4 : 0); if (sc > best) { best = sc; act = a1; }
    }
    b.plan = [act > 0 ? { down: true } : act < 0 ? { up: true } : {}]; return Object.assign(out, b.plan[0]);
  },
  bubblePos(p) { const h = G.mst.h && G.mst.h[p.id]; return h ? { x: h.x, y: h.y - 40 } : null; },
});
