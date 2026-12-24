/* Pip & Bo - Computer partner: 9-3 Ice Age Glacier (js/levels/world9/ice-age-glacier.js). It jumps the cracks, slides under
   the ice, takes the road you leave (you low, it high), pulls you out, and jumps when you jump on the whale. */
'use strict';

(() => {
  const tap = p => !CPU.last[p.id].jump;
  const to = (out, d, tol) => { if (Math.abs(d) > tol) out[d < 0 ? 'left' : 'right'] = true; return Math.abs(d) <= tol; };

  function slide(M, p, h, oh, st, info, dt) {
    const out = {}, K = ICE.track, up = info.partnerCpu ? info.first : oh.g !== null && oh.g !== 'high'; if (!M.crack) { out.right = p.id === 0 || !info.partnerCpu; return out; }
    if (!h.g) { out.jump = h.vy < 0; const r = K.ici.find(q => h.x > q[0] - 90 && h.x < q[1]); if (r && h.vy > 0) out.down = true; return out; }
    const ahead = (x, a, b) => x - h.x > a && x - h.x < b, v = h.run / 330; if (K.ici.some(q => h.x > q[0] - 90 && h.x < q[1] + 12)) { out.down = true; return out; }
    if (K.gaps.some(g => ahead(g[0], -4, 34 * v + 12))) { out.jump = tap(p); return out; } if (M.rocks.some(r => !r.hit && ahead(r.x, 20, 105 * v))) { out.jump = tap(p); return out; }
    if (M.drops.some(d => !d.done && ahead(d.x, -10, 330))) { out.left = true; return out; }
    const road = K.high.find(q => ahead(q.x0, -60, 60)); if (up && road && h.g === 'ice') { out.jump = tap(p); return out; } if (h.g === 'high' || road) { to(out, oh.x - h.x + (p.id ? -8 : 8), 14); return out; }
    if (up && !K.gaps.some(g => ahead(g[0], 60, 330)) && !M.rocks.some(r => !r.hit && ahead(r.x, 60, 330)) && M.gems.some(q => !q.t && q.m === undefined && ICE.y(q.x) - q.y > 110 && ahead(q.x, 95 * v, 150 * v))) { out.jump = tap(p); return out; }
    const d = h.x - oh.x, first = info.partnerCpu ? p.id === 0 : d > 0; if (first ? d > 190 : d > -70) out.left = true; else if (first ? d < 90 : d < -200) out.right = true; return out;
  }

  function herd(M, p, h, oh, st, info, dt) {
    const out = {}, L = M.ms; if (!h.g) { out.jump = h.vy < 0; const m = L.find(m => Math.abs(m.x - h.x) < 150 && m.x > h.x - 60) || L[0]; if (st.goal !== undefined) to(out, L[st.goal].x - h.x + (p.id ? -34 : 24), 10); else to(out, m.x - h.x, 20); return out; }
    if (!M.run) { if (h.g === 'back') { st.goal = h.m.i; to(out, h.m.x + (p.id ? -40 : 40) - h.x, 14); if (oh.g !== 'back' && cpuFor(st, 'c', true, dt) > 2) cpuSay(p, 'Climb on!', 3); return out; } st.goal = undefined; out.right = h.x < L[0].x; out.left = !out.right; if (Math.abs(L[0].x - h.x) < 130 && cpuFor(st, 'j', true, dt) > (p.id ? 0.5 : 0.1)) out.jump = tap(p); return out; }
    if (h.g !== 'back') { out.right = true; return out; } const m = h.m, i = m.i, last = M.home ? 5 : 0, tire = ICE.herd.tire[i], soon = tire !== undefined && M.run > tire - (p.id ? 1.3 : 1.9), behind = oh.m && oh.m.i > i; st.goal = i;
    if (i < ICE.herd.n - 1 && (soon || m.tired || i < last || behind && cpuFor(st, 'b', true, dt) > 0.4)) { const q = L[i + 1], gap = (q.x - ICE.herd.w / 2) - h.x; out.right = true; if (h.x > m.x + 52 && gap < 150) { out.jump = tap(p); st.goal = i + 1; st.b = 0; cpuFor(st, 'b', false, dt); } return out; }
    to(out, m.x + (p.id ? -44 : 30) - h.x, 12); return out;
  }

  function fall(M, p, h, oh, info) {
    const out = {}, F = ICE.fall, x = h.x - F.x, y = h.y - F.y, r = F.rows.find(r => r[0] > y - 20), left = info.partnerCpu ? info.first : h.x < oh.x; let X = r ? (left ? r[1] + 6 : r[2] - 6) : 0; if (r && r[2] - r[1] > 280) X = left ? r[1] + 14 : r[2] - 14;
    const t = F.iced.find(q => { const ty = MODES.glacier.towerY(M, q) - F.y; return y > ty - 420 && y < ty + q[3] && Math.abs((Math.abs(X - x) > 60 ? x : X) - q[0]) < q[2] + 36; }); if (t) X = x < t[0] ? t[0] - t[2] - 44 : t[0] + t[2] + 44; if (Math.abs(X) > F.w - 20) X = t ? (t[0] > 0 ? t[0] - t[2] - 44 : t[0] + t[2] + 44) : clamp(X, 20 - F.w, F.w - 20); to(out, X - x, 12); return out;
  }

  cpuBrain('glacier', {
    noIdleStop: true, // (it goes on helping when the person only waits)
    think(st, p, o, dt, info) {
      const M = G.mst, h = M.h && M.h[p.id], oh = M.h && M.h[1 - p.id]; if (!h || h.hang) return {}; if (oh.hang) { cpuSay(p, 'I’ve got you!', 3); return { act: true }; }
      if (M.part === 'fall') return fall(M, p, h, oh, info); if (M.part === 'herd') return herd(M, p, h, oh, st, info, dt); if (M.part === 'slide') return slide(M, p, h, oh, st, info, dt);
      const out = {}, w = M.whale, X = w.x - ICE.fall.x; if (M.dive || M.end) return out; if (!h.g) { out.jump = h.vy < 0; to(out, w.x + (p.id ? -52 : 52) - h.x, 10); return out; }
      if (M.next && !w.leap && w.did !== M.next) { const d = M.next - X, now = !info.partnerCpu && w.press[1 - p.id] < 0.3; if (now || d < (info.partnerCpu ? 400 : 330)) out.jump = tap(p); else if (d < 560) cpuSay(p, 'Jump with me!', 3); if (out.jump) return out; } to(out, w.x + (p.id ? -52 : 52) - h.x, 10); return out;
    },
  });
})();
