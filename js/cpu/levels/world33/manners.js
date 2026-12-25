/* Pip & Bo - Computer partner on foot in World 33 (33-2 and 33-3): good manners beside the other one, whatever it is about to do.
   It doesn't lean on them (it stands for a moment and hops over, or stays where the spot doesn't matter: st.easy), it walks off
   their head in one go, and it doesn't turn to and fro faster than a person would. */
'use strict';

function stormManners(st, p, o, out, dt) {
  const key = d => { if (d !== st.turnD) { st.turnD = d; st.turnT = 0; } return { [d > 0 ? 'right' : 'left']: true }; }, dir = () => (out.right ? 1 : out.left ? -1 : 0), top = o.alive && p.grounded && Math.abs(p.y + p.h - o.y) < 5 && p.x < o.x + o.w && p.x + p.w > o.x;
  if (st.hopT > 0) { st.hopT -= dt; return Object.assign({ jump: true }, key(st.hopD)); }
  // on the other one's head: down on one side
  if (!top) st.headD = st.headT = 0; else if (!out.jump) {
    st.headD = st.headD || dir() || (p.x < o.x ? -1 : 1); st.headT = Math.abs(p.vx) < 5 ? (st.headT || 0) + dt : 0; if (st.headT > 0.3) { st.headT = 0; st.headD = -st.headD; } return key(st.headD); // (a wall there: down on the other side)
  }
  // against the other one
  const d = Math.abs(p.vx) > 60 ? Math.sign(p.vx) : dir(), gap = d > 0 ? o.x - p.x - p.w : p.x - o.x - o.w, there = d && !out.jump && o.alive && (p.grounded || p.onMover) && Math.abs(o.y - p.y) < 22 && gap < 3 && gap > -8;
  st.lean = there ? (st.lean || 0) + dt : Math.max(0, (st.lean || 0) - dt);
  if (there && st.lean >= 0.1) { delete out.left; delete out.right; if (st.lean > 1.2 && !st.easy) { st.lean = 0; st.hopT = 0.45; st.hopD = d; } }
  // turning round again at once: rather stand (longer on a spot it hasn't left since the last time: it would only shake its head)
  st.turnT = (st.turnT || 0) + dt; const n = dir(); if (n && n !== st.turnD) { if (st.turnD && st.turnT < (!p.grounded ? 0.13 : !out.jump && Math.abs(p.x - st.turnX) < 3 ? 0.9 : 0.26)) { delete out.left; delete out.right; } else { st.turnD = n; st.turnT = 0; st.turnX = p.x; } }
  return out;
}
