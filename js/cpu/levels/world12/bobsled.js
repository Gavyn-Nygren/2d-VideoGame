/* Pip & Bo - Computer partner: 12-2 Bobsled (rebuilt Dec 2026).
   Both seats look at the same strip of ice: a line for every angle of the pipe, marked for what lies on it in the next
   second and a half (crystals and pads good, snowmen and ice bad), and lean to the best one, against the pull of the bend.
   A few degrees on the way there are left out, so they do not twitch. Jumps and ducks by the distance to the thing. Pip
   throws at whatever can break, Bo holds the drift through bends and lets go where they end. */
'use strict';

cpuBrain('bobsled', {
  reset(b) { b.next = 0; b.to = 0; b.beat = -1; b.late = 0; b.gate = 0; b.cd = 0; },
  think(b, p, o, dt, info) {
    const st = G.mst, s = st.b, out = {}, T = st.tr, i = p.id; if (!s) return out; const sk = info.skill < 0.55 ? 0.12 : info.skill < 0.9 ? 0.05 : 0.02;
    if (st.ph === 'push') { const B = SLD.beat, n = Math.round((st.T + dt * 2) / B), u = st.T + dt * 2 - n * B; if (b.beat !== n) { b.beat = n; b.late = (Math.random() - 0.4) * sk * 1.6; b.done = 0; } if (!s.in[i] && !b.done && u >= b.late) { b.done = 1; out.act = 'tap'; } if (!s.in[i] && s.z > 52 + i * 3) out.jump = 'tap'; return out; }
    if (st.ph === 'end') { out.down = s.z > SLD.fin + 8; return out; } if (s.crash > 0) return out;
    const tube = sldTube(s.z), wrap = d => (tube ? sldWrap(d) : d); b.next -= dt;
    if (b.next <= 0) { // the best line
      b.next = 0.1; let best = -1e9, to = 0; const lim = SLD.lip * 0.8; for (let k = -9; k <= 9; k++) { const a = tube ? s.a + k * 0.14 : k / 9 * lim; let v = -Math.abs(a - b.to) * 1.6 - (tube ? 0 : a * a * 2.2) - Math.abs(a - s.a) * 1.2; for (const q of st.items) { if (q.z > s.z + 62) break; if (q.hit || q.z < s.z + 1) continue; const dz = q.z - s.z, t = dz / Math.max(18, s.v), d = Math.abs(wrap(a - q.a)) * SLD.R, near = 1.25 - Math.min(1, t / 2); if (Math.abs(a - s.a) * SLD.R > 1.6 + t * 6.2) continue; if (q.k === 'gem') v += d < 1.7 ? 2.6 * near : 0; else if (q.k === 'pad') v += d < 1.7 ? 3 * near : 0; else if (q.k === 'ice') v -= d < 2.6 ? 24 * near : 0; else if (q.k === 'man' || q.k === 'roll' || q.k === 'pen') v -= d < 2.5 ? 12 * near : 0; } if (v > best) { best = v; to = a; } } b.to = to; }
    // lean: where the sled would be in a moment, against the pull of the bend
    const c = s.v * s.v * sldK(T, s.z + s.v * 0.12) * (s.drift > 0 ? SLD.drift : 1), G0 = tube ? 6 : SLD.G, pull = (-G0 * Math.sin(s.a) - c * Math.cos(s.a)) / SLD.R * 1.25, need = (wrap(b.to - s.a) * 7 - s.w * 3.4 - pull) / (SLD.lean / SLD.R * 1.25); // in leans: 2 is both of them
    if (s.air <= 0) { if (need > 0.55) out.right = true; else if (need < -0.55) out.left = true; } else if (Math.abs(s.a) > 0.1) out[s.a > 0 ? 'left' : 'right'] = true;
    let duck = false; for (const q of st.items) { if (q.z > s.z + 40) break; const dz = q.z - s.z, t = dz / Math.max(12, s.v); if (q.hit || dz < -2) continue; if (q.k === 'log' || q.k === 'gap') { if (b.gate !== q.z) { b.gate = q.z; b.off = (Math.random() - 0.5) * sk * 2; } if (t < (q.k === 'gap' ? 0.3 : 0.31) + b.off && t > 0 && s.hop[i] > SLD.hop + 0.1) out.jump = 'tap'; } if (q.k === 'beam' && t < 0.7) duck = true; }
    if (duck) out.down = true; else if (Math.abs(need) < 0.6 && !sldBend(T, s.z) && s.boost <= 0 && s.air <= 0) out.down = true;
    b.cd -= dt; if (i === 0) { if (b.cd <= 0 && s.cd <= 0) { const y = st.yeti, can = st.items.some(q => !q.hit && (q.k === 'man' || q.k === 'ice' || q.k === 'goal' || q.k === 'roll') && q.z > s.z + 5 && q.z < s.z + 52 && Math.abs(wrap(q.a - s.a)) * SLD.R < 4 && !st.balls.some(x => x.to === q)) || (y && y.on && y.hp > 0 && y.safe < 0.3 && !st.balls.length); if (can) { out.act = 'tap'; b.cd = 0.25 + Math.random() * sk * 6; } } }
    else { const bend = sldBend(T, s.z); if (bend && s.z < bend.z1 - 16 && s.z > bend.z0 + 6 && s.air <= 0) out.act = true; }
    return out;
  },
  bubblePos(p) { return { x: p.x + 11, y: p.y - 26 }; },
});
