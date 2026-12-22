/* Pip & Bo - Computer partner: 11-2 Tandem Velodrome (rebuilt Dec 2026, fixed jobs: Pip steers in front, Bo pedals behind).
     as Pip   about eight times a second it weighs a fan of lines across the road: what lies there within 1.7 s
              (tdmRisk), stars and bottles, a place in a rival's slipstream, and how far it is from here. It steers for the
              best one, leaning against the bend, and hops the low things it cannot get round
     as Bo    it presses left and right in turn on the beat, a little early or late like anybody, tucks on the way down,
              and keeps the last turbo for the bridge; elsewhere it fires one when the road ahead is clear
   Alone it never finishes: no pedalling, no speed; no steering, and the first bend puts the bike on the rail. */
'use strict';

(() => {
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.75;
  // how good is lane d for the next second and a half?
  function value(st, b, d) {
    const v = Math.max(200, b.v); let s = -tdmRisk(st, b.x, b.d, d, v, 1.7) * 10 - Math.abs(d - b.d) * 2.2 - Math.abs(d - 0.5) * 0.8;
    for (const q of st.items) { if (q.x < b.x + 20) continue; if (q.x > b.x + v * 1.5) break; if (q.got || (q.k !== 'star' && q.k !== 'fizz' && !q.ramp)) continue; const T = (q.x - b.x) / v, e = b.d + clamp(d - b.d, -0.7 * T, 0.7 * T); if (Math.abs(e - q.d) < 0.1) s += (q.k === 'fizz' ? (b.fuel < 0.95 ? 5 : 1) : q.ramp ? 2 : q.z > 20 ? 0.2 : 0.7) * (1.3 - T * 0.5); }
    for (const r of st.riv) { const dx = r.x - b.x; if (dx > -90 && dx < 330 && Math.abs(r.d - d) < 0.16) { if (dx > 120 && r.v > b.v - 25 && b.turbo <= 0) s += 1.6; else if (b.turbo > 0) s += 0.5; else s -= (dx < 130 ? 5 : 2.4); } }
    return s;
  }
  cpuBrain('tandem', {
    reset(b) { b.next = 0; b.d = 0.6; b.n = -1; b.err = 0; b.hold = 0; b.side = 0; },
    think(b, p, o, dt) { const st = G.mst, out = {}; if (!st.b || st.end || st.b.fall > 0) return out; return p.id ? this.legs(b, st, out, dt) : this.bars(b, st, out, dt); },
    bars(b, st, out, dt) {
      const q = st.b; b.next -= dt; if (b.next <= 0) { b.next = 0.12; let best = -1e9; for (let i = 0; i <= 12; i++) { const d = 0.08 + i * 0.07, s = value(st, q, d) + (Math.abs(d - b.d) < 0.04 ? 0.8 : 0); if (s > best) { best = s; b.want = d; } } if (q.x > 47300 && q.x < TDM.gap[0] + 200) b.want = clamp(b.want, 0.3, 0.7); b.d = b.want; }
      const push = tdmBend(q.x) * 0.3 * clamp(q.v / 430, 0, 1.25), e = b.d - q.d, need = e * 5 - push - q.vd * 0.35; if (need > 0.12) out.down = true; else if (need < -0.12) out.up = true;
      if (q.z <= 0.5 && q.crash <= 0) for (const i of st.items) { if (i.x < q.x) continue; if (i.x > q.x + 420) break; if (i.got || i.gone || i.soft || i.slip || i.ramp || !i.w || i.h > 40) continue; const T = (i.x - q.x - i.w - 40) / Math.max(120, q.v - i.v), D = tdmAt(i, T)[1]; if (T > 0.02 && T < 0.13 && Math.abs(D - q.d) < i.dw + 0.07) { out.act = true; break; } }
      return out;
    },
    legs(b, st, out, dt) {
      const q = st.b, l = st.p, sl = tdmSlope(q.x); if (q.crash > 0) return out; if (b.hold > 0) { b.hold -= dt; out[b.side ? 'right' : 'left'] = true; }
      const down = sl > 0.12 && q.z < 4; if (down) out.down = true;
      const n = Math.round(l.ph), off = (l.ph - n) * l.P; if (!down && n !== b.n && b.hold <= 0 && off > b.err - 0.02 && off < 0.14) { b.n = n; b.side = l.foot === 1 ? 0 : 1; b.hold = 0.09; b.err = gauss() * 0.045; out[b.side ? 'right' : 'left'] = true; }
      if (q.turbo <= 0 && q.fuel > 0.334) { const toGap = TDM.gap[0] - q.x; if (toGap > 0 && toGap < 330) out.act = true; else { const keep = q.x > 40000 && toGap > 0 ? 0.95 : 0.6, late = q.x > 65500; if ((q.fuel > keep || late) && !(toGap > 0 && toGap < 1500) && q.z < 4 && sl < 0.1 && tdmRisk(st, q.x, q.d, q.d, 690, 0.9) < 0.5) out.act = true; } }
      return out;
    },
    bubblePos() { const q = G.mst.b; return q ? { x: q.x + 10, y: q.y - q.z - 150 } : null; },
  });
})();
