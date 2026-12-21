/* Pip & Bo - Computer partner brain for 37-3 Siege Tower Push (mode 'siegetower'). */
'use strict';

(() => {
  /* 37-3 Siege Tower Push (MODES.siegetower): Pip fights in the tower, Bo pushes it, the whole level. Both read
     MODES.siegetower.plan(st), the same plan the prompts read.
     PIP: goes where plan.he says (nav: dir, up, down, at) and does the job there: hold the roof, tap a fire, bonk, ram, shoot.
       A short beat between two taps, so it never hammers faster than a person.
     BO: push, brake, duck, heave as plan.pu says.
     It can't finish alone: the level takes a break after 12 s with no person pressing anything. */
  const plan = st => MODES.siegetower.plan(st);
  cpuBrain('siegetower', {
    reset(s) { s.tapT = 0; s.roofT = 0; s.see = 0; s.wait = 0; s.why = ''; },
    think(s, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.items || info.intro || st.waiting) return out;
      const P = plan(st), tap = (gap = 0.17) => { if (s.tapT <= 0) { out.act = 'tap'; s.tapT = gap; } }; s.tapT -= dt;
      if (st.state === 'dash') { const q = p.id ? P.pu : P.he; if (q.right) out.right = true; if (q.jump) out.jump = 'tap'; return out; }
      if (p.id === 0) {
        const he = P.he, c = st.he; if (he.why !== s.why) { s.why = he.why; s.see = 0; } s.see += dt; if (c.knock > 0 || c.climb) return out;
        if (st.state === 'roll') { if (he.hop) tap(0.3); if (he.duck) { out.down = true; return out; } if (he.dir) out[he.dir > 0 ? 'right' : 'left'] = true; return out; }
        if (he.hold && !st.bridge.down) { if (he.nav && he.nav.at || st.state === 'bridge' && he.hold) { out.act = true; s.roofT = 0.18; return out; } }
        if (s.roofT > 0) { s.roofT -= dt; return out; } // let the roof down before walking off
        if (he.act && s.see > 0.1) { tap(he.why === 'shoot' ? 0.4 : 0.17); if (he.why !== 'ram') return out; }
        const n = he.nav || {}; if (n.dir) out[n.dir > 0 ? 'right' : 'left'] = true; if (n.up) out.jump = 'tap'; if (n.down) out.down = !s.lastDown; s.lastDown = !!out.down; return out;
      }
      const pu = P.pu; if (st.state === 'roll') { if (pu.hop) tap(0.3); else if (pu.brake) out.left = true; return out; }
      if (st.state === 'ditch') { if (pu.heave) tap(0.2); return out; }
      if (st.state === 'bridge') { out.right = true; if (!info.partnerCpu && !P.he.hold) { s.wait += dt; if (s.wait > 6) { cpuSay(p, 'Up top! Drop the bridge!', 1.6); s.wait = 0; } } return out; }
      if (pu.duck) { out.down = true; return out; } if (pu.brake) { out.left = true; return out; } if (pu.push) out.right = true; if (pu.heave) tap(0.3); return out;
    },
  });
})();
