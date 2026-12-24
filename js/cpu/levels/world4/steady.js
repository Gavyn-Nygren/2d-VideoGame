/* Pip & Bo - Computer partner, World 4: steady feet. */
'use strict';

/* The brains of 4-1 and 4-3 stop by pressing the other way for a moment, again and again. A person sees that as a face that
   flickers left and right. So a brain that wants to turn round first lets go of the keys for a moment, as a thumb does, and
   for longer when it has just turned a few times. On the ground nothing is lost: PHYS.fricG stops a player sooner than
   pressing the other way does. Holding a direction to aim a hit (4-3: out.aim) is no turn and passes at once.
   (loaded after the brains it wraps) */
for (const key of ['koth', 'potato']) {
  const brain = CPU.brains[key], think = brain.think;
  brain.think = function (st, p, o, dt, info) {
    const out = think.call(this, st, p, o, dt, info) || {}, d = out.left && !out.right ? -1 : out.right && !out.left ? 1 : 0;
    const F = st.feet || (st.feet = { dir: 0, off: 9, turns: 0 });
    F.off += dt; F.turns = Math.max(0, F.turns - dt / 0.8); if (!d || out.aim) return out;
    if (d === -F.dir) {
      if (F.off < (p.grounded ? 0.1 : 0.03) + 0.12 * F.turns) { out.left = out.right = false; return out; }
      F.turns++;
    }
    F.dir = d; F.off = 0; return out;
  };
}
