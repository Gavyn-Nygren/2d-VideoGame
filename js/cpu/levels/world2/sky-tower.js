/* Pip & Bo - Computer partner: 2-2 Sky Tower (js/levels/world2/sky-tower.js).
   It waits on its own mark, works out where its cord will be while it is up in the air, and jumps when the cord comes past.
   Hanging alone it pushes against the swing, and when that takes you a while it brings your cord over to where you stand.
   It steps out of the way of lightning, hands and space junk. */
'use strict';

(() => {
  const M = () => MODES.skytower;
  // walk to x and stop there, also on ice, on the treadmill and in the wind
  function go(st, p, x, tol = 5) {
    const out = {}, G0 = G.mst, ice = p.grounded && M().roofOf(G0) === 'ice', d = x - cpuCx(p), stop = p.vx * Math.abs(p.vx) / (ice ? 900 : 5200), e = d - stop; if (Math.abs(d) < tol && Math.abs(p.vx) < 30) return out; if (e > tol * 0.6) out.right = true; else if (e < -tol * 0.6) out.left = true; return out;
  }
  // will my cord pass over me while I am high enough, if I jump now?
  function timed(G0, p) {
    const L = G0.load, w = L.w, c = M().swingMid(G0), x0 = L.x - c, off = M().sideOf(G0, p.id) * SK.mark, need = (L.hang || 94) - 29, v = G0.low ? 488 : 660, g = G0.low ? 900 : 2000, q = Math.sqrt(Math.max(0, v * v - 2 * g * need)), t0 = (v - q) / g + 0.02, t1 = (v + q) / g - 0.03;
    const one = G0.held[1 - p.id], at = t => c + x0 * Math.cos(w * t) + L.v / w * Math.sin(w * t) + off - cpuCx(p); let was = at(t0); for (let t = t0; t <= t1; t += 0.03) { const y = at(t); if (Math.abs(y) < (one ? 8 : 10) || y * was < 0) return true; was = y; } return false;
  }
  function think(st, p, o, dt) {
    const G0 = G.mst, id = p.id, m = M(), L = G0.load, r = m.ry(G0), top = m.tx(G0), cx = cpuCx(p), kind = m.roofOf(G0), tap = out => { if (!CPU.last[id].jump || kind === 'bounce' || kind === 'fan') out.jump = true; return out; };
    if (G0.held[id]) {
      const out = {}; st.hang = (st.hang || 0) + dt; if (!L || G0.held[1 - id] || G0.mode !== 'swing') return out;
      // you stand a little beside your mark and can't get at the cord: bring it to you (so little that the storey still sits well)
      const off = cpuCx(o) - top - m.sideOf(G0, 1 - id) * SK.mark, lean = st.hang > 1.6 && Math.abs(off) < 44 ? clamp(off, -16, 16) : 0, u = (top + lean - L.x) * 2.6 - L.v, tol = lean ? 12 : 24; if (u < -tol) out.left = true; else if (u > tol) out.right = true; return out;
    }
    st.hang = 0;
    if (G0.ape) return ape(st, p, dt, G0, m, r, top, cx);
    const home = top + (L ? m.sideOf(G0, id) : id ? 1 : -1) * SK.mark, out = go(st, p, home, 4); if (!p.grounded && kind !== 'bounce') out.jump = p.vy < 0 || kind === 'fan';
    // lightning, and things that fly past
    const c = G0.cloud; if (c && c.mode === 'aim' && Math.abs(top + c.tx - cx) < 46) { const side = cx > top + c.tx ? 1 : -1, x = top + c.tx + side * 50; return go(st, p, Math.abs(x - top) < 112 ? x : top + c.tx - side * 52, 4); }
    for (const s of G0.sats) if (!s.hit) { const d = (cx - s.x) * s.d; if (d > -20 && d < 100) { if (s.dy > -40) { if (p.grounded && d < 86) return tap(out); } else if (p.grounded) return out; } }
    if (!L || G0.mode !== 'swing') { if (kind === 'bounce') out.jump = false; return out; }
    if (kind === 'bounce') { out.jump = true; return out; }
    if (Math.abs(cx - home) > 9) return out;
    if (kind === 'fan') { out.jump = true; return out; }
    if (p.grounded && timed(G0, p)) { st.miss = 0; tap(out); } return out;
  }
  function ape(st, p, dt, G0, m, r, top, cx) {
    const a = G0.ape, id = p.id, own = a.hits % 2, P = a.paws[own], air = q => { if (!p.grounded) q.jump = p.vy < 0; return q; };
    if (a.mode === 'dizzy') { const L = G0.load; if (!L) return {}; const home = top + (id ? 1 : -1) * SK.mark, out = air(go(st, p, home, 4)); if (Math.abs(cx - home) < 9 && p.grounded && L.up > -10 && timed(G0, p) && !CPU.last[id].jump) out.jump = true; return out; }
    if (a.mode === 'aim' || a.mode === 'slam') { const px = top + P.x, lock = a.t > 0.95 || a.mode === 'slam'; if (id === own) { const x = px > top ? px - 96 : px + 96; return air(go(st, p, x, 8)); } if (!lock) return air(go(st, p, top + (own ? 50 : -50), 8)); const side = px > top ? -1 : 1; return air(go(st, p, px + side * 92, 8)); }
    if (a.mode === 'stuck') { const px = top + P.x; if (id !== own) return air(go(st, p, px > top ? px - 110 : px + 110, 8)); const d = px - cx, out = {}; if (!p.grounded) { cpuSteer(out, p, px, 5); out.jump = p.vy < 0; return out; } if (Math.abs(d) < 48) return go(st, p, d > 0 ? cx - 40 : cx + 40, 4); if (d > 0) out.right = true; else out.left = true; if (Math.abs(d) < 104 && !CPU.last[id].jump) out.jump = true; return out; }
    if (a.mode === 'sweep' && a.t > 0.6) { const q = a.paws[a.sw], d = (cx - top - q.x) * a.dir, out = air(go(st, p, top + (id ? 26 : -26), 8)); if (p.grounded && d > 0 && d < 96 && !CPU.last[id].jump) out.jump = true; return out; }
    return air(go(st, p, top + (id ? 34 : -34), 8));
  }
  cpuBrain('skytower', { think(st, p, o, dt) { return p.alive ? think(st, p, o, dt) : {}; } });
})();
