/* Pip & Bo - Computer partner brain for 21-3 Cloud Bridge Builder. */
'use strict';

(() => {
  /* How the computer plays Cloud Bridge Builder (MODES.cloudbridge)
     Two jobs at once, both read from the level's own need(), spot(), reach() and edge():
       HELP   puff a cloud (a tap) when the friend stands at an end with nothing to step on, when a wall or the whale's
              dive calls for a step up, or when they fall with nothing under them. In the tower: whenever they come down.
       TRAVEL run right; stop short of an end with nothing beyond it; walk or jump to the next thing that holds it (a cloud
              of the friend's, an isle, a lift); climb clouds that hang overhead. It waits on firm ground for a friend who
              is far behind (not on the melting causeway).
     The tower: jump on the cloud overhead, stay in the middle, end up under the bell; then drift out at the top right.
     The whale: stand well forward, hop the geese, climb on a cloud at the warning, step on along the clouds, drop back
     when she is up again. With a person it says "Cloud, please!" when it has waited for one. */
  const M = () => MODES.cloudbridge;
  const over = (q, p, m = 0) => cpuCx(p) > q.x - m && cpuCx(p) < q.x + q.w + m;
  // will anything catch this hero below, within `far` px?
  function caught(p, far) {
    const fy = p.y + p.h, x0 = p.x + p.vx * 0.12; for (const m of Movers.list) if (!m.off && (m.only === undefined || m.only === p.id) && x0 + p.w > m.x && x0 < m.x + m.w && m.y > fy - 6 && m.y < fy + far) return true;
    for (let r = Math.floor((fy + 2) / T); r <= Math.floor((fy + far) / T); r++) for (const x of [x0 + 2, x0 + p.w - 2]) if ('%#='.includes(tile(Math.floor(x / T), r))) return true;
    return false;
  }
  function help(s, st, p, o, dt, out) {
    if (!o.alive || s.puffs[p.id] < 1 || M().flying(o.id)) { cpuFor(st, 'ask', false, dt); return; }
    const x = cpuCx(o), shaft = x > CB.tower.x0 && x < CB.tower.x1 && !s.rung; let go = false;
    if (o.grounded) go = cpuFor(st, 'ask', M().need(o), dt) > 0.12;
    else if (shaft) go = o.vy > -130 && !s.pads.some(q => q.only === o.id && over(q, o, 6) && q.y > cpuFeet(o) - 4 && q.y < cpuFeet(o) + 120);
    else if (!(s.rung && x > 83 * T && x < 98 * T)) go = o.vy > 240 && !caught(o, 330);
    if (go) out.act = 'tap';
  }
  // steer in the air: what a moving lift gave it (carryVx) counts too
  const glide = (out, p, x) => { const d = x - cpuCx(p) - (p.vx + (p.carryVx || 0)) * 0.16; out.left = d < -5; out.right = d > 5; };
  // stop at x, looking right (a cloud lands where you look)
  // It lets go of the keys in time instead of braking with the other one, or it would shake its head at every end
  const halt = (out, p, x, dead = 9) => { const d = x - cpuCx(p), v = p.vx; if (p.onMover && p.onMover.kind === 'ice') { cpuSeek(out, p, x, dead); return; } if (d - Math.max(0, v) * 0.055 > dead) out.right = true; else if (d - Math.min(0, v) * 0.055 < -dead - (v > 20 ? 12 : 0)) out.left = true; };
  const stand = (out, p, x, dead = 9) => { if (Math.abs(x - cpuCx(p)) < dead + 5 && Math.abs(p.vx) < 30) { if (p.face < 0) { if (p.vx > 6 && p.onMover && p.onMover.kind === 'ice') out.left = true; /* (on ice: brake to the end first, then turn round once) */ else out.right = true; } } else halt(out, p, x, dead); };
  const aimAt = (st, r) => { st.aim = r.m ? { m: r.m, dx: clamp(r.m.kind === 'ice' ? 40 : r.m.w - 38, 14, r.m.w - 14) } : { x: r.x0 + (r.x1 - r.x0 > 60 ? 34 : (r.x1 - r.x0) / 2) }; };
  const leap = (st, out) => { out.jump = 'tap'; st.hold = 0.34; };
  function climb(s, st, p, out, from = -1e9) { // (from: only clouds beyond that x, in the tower none that hangs outside its door)
    const up = s.pads.filter(q => q.only === p.id && !q.off && q.x + q.w / 2 > from && q.y < cpuFeet(p) - 30 && q.y > cpuFeet(p) - 104 && Math.abs(q.x + q.w / 2 - cpuCx(p)) < 140).sort((a, b) => b.y - a.y)[0]; if (!up) return false;
    const c = up.x + up.w / 2; cpuSeek(out, p, c, Math.max(8, up.w / 2 - 22)); if (over(up, p, -6) && Math.abs(cpuCx(p) + (p.vx + (p.onMover ? p.onMover.vx : 0)) * 0.3 - c) < up.w / 2 - 4) { leap(st, out); st.aim = { m: up, dx: up.w / 2 }; } return true;
  }
  function travel(s, st, p, o, out, wait) {
    if (p.grounded && M().low(p)) { if (!climb(s, st, p, out)) stand(out, p, cpuCx(p)); return; }
    const e = M().edge(p, 1), row = Math.floor((cpuFeet(p) - 3) / T), wc = Math.floor((p.x + p.w + 20) / T), m = p.onMover, soft = m && m.life !== undefined;
    if (!e || ('%#'.includes(tile(wc, row)) && '%#'.includes(tile(wc, row - 3)))) { if ('%#'.includes(tile(wc, row))) { if (!climb(s, st, p, out)) { stand(out, p, wc * T - 24); } } else out.right = !wait; return; }
    const r = M().reach(p, 1), run = e.x - (p.x + p.w);
    if (wait && !(soft && m.life < 1.6)) { const on = r && r.a <= 16 && Math.abs(r.y - cpuFeet(p)) < 6; /* (the next piece joins on: no edge) */ halt(out, p, Math.min(cpuCx(p) + Math.max(0, p.vx) * 0.055, on ? 1e9 : e.x - 40), 8); return; }
    if (!r) { stand(out, p, e.x - (m && m.kind === 'ice' ? 46 : 30)); return; }
    const dy = r.y - cpuFeet(p);
    if ((r.a <= 16 && dy > -6) || (dy >= 30 && r.a < 34)) { out.right = true; aimAt(st, r); return; }
    out.right = true; if (run < 5 + Math.max(0, p.vx) * 0.035) { leap(st, out); aimAt(st, r); }
  }

  cpuBrain('cloudbridge', {
    noIdleStop: true,   // (whoever leans, holds on or waits has nothing to press: they are not away)
    think(st, p, o, dt, info) {
      const s = info.mst, out = {}; if (!s || !p.alive || info.intro) return out;
      help(s, st, p, o, dt, out);
      if (st.hold > 0) { st.hold -= dt; if (p.vy < 0) out.jump = true; }
      const x = cpuCx(p), wh = s.whale, lead = x - (o.alive ? cpuCx(o) : x), t = CB.tower;
      // the tower
      if (x > t.x0 - 2 && x < t.x1 + 40 && !(s.rung && x > t.x1 - 4)) {
        if (s.rung) { cpuSteer(out, p, p.y < 15.7 * T && s.gate > 0.75 ? 100.5 * T : 93.6 * T, 6); return out; }
        const lane = t.bell[0] + (p.y < 17 * T ? 0 : p.id ? 46 : -46); if (p.grounded) { if (!climb(s, st, p, out, t.x0 + 30)) cpuSeek(out, p, lane, 14); } else glide(out, p, lane);
        if (cpuFor(st, 'plead', p.grounded, dt) > 2.5) cpuSay(p, 'Cloud, please!'); return out;
      }
      if (x > 70 * T && x < 82 * T && p.y < 41 * T && p.y > 0) { if (p.grounded) { out.down = true; out.act = false; } out.right = x < 80 * T; return out; } // (carried up outside the tower: down again, the door is at its foot)
      if (!p.grounded) { // in the air: toward what it jumped for
        const a = st.aim; if (a) glide(out, p, a.m && !a.m.off ? a.m.x + a.dx : a.m ? x + 30 : a.x); else out.right = x < (CB.home + 13) * T; return out;
      }
      if (st.hold <= 0.2) st.aim = null;
      // the whale
      if (x > 169.5 * T && x < 263 * T && wh.st === 'wait' && p.onMover !== wh && p.grounded && !p.onMover && lead > 330) { halt(out, p, 169.2 * T - p.id * 40, 10); return out; } // (the friend is still building: keep near)
      if (x > 169.5 * T && x < 263 * T && wh.st !== 'there') {
        if (wh.st === 'away' || wh.st === 'rise') { halt(out, p, 169.8 * T - p.id * 40, 10); return out; }
        const spotX = wh.x + (wh.st === 'wait' ? 200 : 236) + p.id * 54;
        if (p.onMover === wh) {
          if (wh.dive === 'warn' && climb(s, st, p, out)) return out; halt(out, p, spotX, 14);
          if (s.geese.some(g => g.on && !(g.hit > 0) && g.x > x - 6 && g.x - x < 112)) leap(st, out), st.aim = { m: wh, dx: x - wh.x + 10 };
          return out;
        }
        if (p.onMover && wh.st === 'wait' && cpuFeet(p) < wh.y - 20) { if (over(wh, p, -26)) out.down = true; else halt(out, p, x < wh.x + 26 ? wh.x + 60 : wh.x + wh.w - 90); return out; } // (on a cloud above her: down)
        if (p.onMover && wh.st === 'ride') {
          if ((!wh.dive || (wh.dive === 'up' && wh.dip < 60)) && over(wh, p, -26)) { out.down = true; return out; }
          if (p.onMover.life > 2 && wh.dive && wh.dive !== 'up') { stand(out, p, p.onMover.x + p.onMover.w - 34); return out; }
        }
      }
      if (x > CB.home * T) { const d = info.L.door; cpuSeek(out, p, s.done || o.x > CB.home * T ? d.x + d.w / 2 + (p.id ? 12 : -12) : (CB.home + 5) * T, 8); return out; }
      // (on the melting way it stays in sight too, as long as the sun is far enough behind)
      const chase = s.front > 0, near = p.x - s.front; if (!chase || near > 480) st.flee = false; else if (near < 300) st.flee = true;
      const wait = st.wt = lead > (chase ? 260 : 210) - (st.wt ? 60 : 0) && !(p.onMover && p.onMover.life < 1.8) && !st.flee;
      travel(s, st, p, o, out, wait);
      if (cpuFor(st, 'plead', M().need(p), dt) > 2.2) cpuSay(p, 'Cloud, please!');
      return out;
    },
  });
})();
