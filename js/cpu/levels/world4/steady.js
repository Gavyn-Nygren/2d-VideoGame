/* Pip & Bo - Computer partner, World 4: steady feet, and Easy goes easy on you. */
'use strict';

/* The brains stop by pressing the other way for a moment, again and again. A person sees that as a face that flickers left
   and right. So on the ground a brain that presses against its own speed lets go of the keys instead: PHYS.fricG stops a
   player sooner than pressing the other way does, so nothing is lost, and it turns its face only once it stands.
   Holding a direction to aim a hit (4-3: out.aim) is no turn and passes at once.
   Before it turns round it also waits a moment, longer when it has just turned a few times: always in 4-1 and 4-3, where it
   dances around one spot, and in 4-2 unless it dodges a snowball. (Never in 4-4: there it costs it matches. 4-3 and
   4-4 also keep its face still for a short step back: W4.look in drawn.js.)
   Easy is for young kids and first tries: when it is ahead in rounds against a person it takes a breather now and then
   (a second or so on the spot; in 4-3 never longer than 2.5 s: st.fidget), twice as often with two rounds of lead. Level again, it plays on as before.
   (loaded after the brains it wraps) */
for (const key of ['koth', 'snow', 'potato', 'paint']) {
  const brain = CPU.brains[key], think = brain.think, calm = key === 'koth' || key === 'potato';
  brain.think = function (st, p, o, dt, info) {
    const out = think.call(this, st, p, o, dt, info) || {}, d = out.left && !out.right ? -1 : out.right && !out.left ? 1 : 0;
    const F = st.feet || (st.feet = { dir: 0, off: 9, turns: 0 });
    const M = G.match, lead = M && M.phase === 'live' && !info.partnerCpu && info.skill < 0.5 ? M.wins[p.id] - M.wins[1 - p.id] : 0;
    if (lead <= 0) F.rest = 0;
    else if (F.rest > 0) { F.rest -= dt; if (p.grounded && !out.act && !st.fidget) return {}; }
    else if (cpuChance(0.35 * lead, dt)) F.rest = 0.6 + Math.random() * 0.8;
    F.off += dt; F.turns = Math.max(0, F.turns - dt / 0.8); if (!d || out.aim) return out;
    if (p.grounded && d * p.vx < -20) { out.left = out.right = false; return out; }
    if (!calm && !p.grounded) { const f = Math.abs(p.vx) > 40 ? Math.sign(p.vx) : d; if (f === -F.dir) F.turns++; F.dir = f; return out; } // (steering a jump)
    if (d === -F.dir) {
      const wait = calm ? (p.grounded ? 0.1 : 0.03) + 0.12 * F.turns : key === 'snow' && !st.dodge ? 0.08 + 0.14 * F.turns : 0;
      if (F.off < wait) { out.left = out.right = false; return out; }
      F.turns++;
    }
    F.dir = d; F.off = 0; return out;
  };
}
