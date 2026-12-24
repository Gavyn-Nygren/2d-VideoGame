/* Pip & Bo - Computer partner brain for 14-1 Egg Rescue (mode 'eggrescue', rebuilt Dec 2026). */
'use strict';

/* Both carry one leaf with the egg on it (st.H[0] = Pip in front, st.H[1] = Bo behind). The brain does what a careful
   carrier does, for its own end only:
   - Level: lift, carry low or neither, whichever tilts the leaf so that the egg rolls back to the middle.
   - Walk on while the egg lies quiet; wait for a slow friend (the leaf stops it anyway); go back for a dropped egg.
   - Hop at logs, gaps, higher or lower ground, and only when there is something to land on.
   - Toss at a branch or under a jumping thief. Lifting alone does nothing, so with a person it lifts the moment they do,
     and asks for it in a bubble; the two computers agree through st.H[0].
   - Duck for flyers and low branches. Move up along the herd when the one it stands on tires.
   Skill only changes how quickly it reacts. */
(() => {
  const M = () => MODES.eggrescue;
  const say = (st, p, text, gap = 7) => { if (G.time - (st.saidT === undefined ? -99 : st.saidT) < gap * (1 + (st.sayN || 0) * 0.35)) return; st.saidT = G.time; st.sayN = (st.sayN || 0) + 1; cpuSay(p, text, 1.8); };
  // the ground at x, near this carrier's feet: its height, or null
  const floor = (m, x, y, up, down) => { const q = M().at(m, x, y - up, y + down); return q ? q.y : null; };
  // which way to carry this end so that the egg comes home
  function level(st, m, c, o) {
    const e = m.egg, E = EGGR, front = c.id === 0, hy = (k, v) => k.y - E.hand - v, mine = [0, E.lift, -E.low], other = hy(o, o.lift * E.lift - o.low * E.low), want = clamp(-(e.s * 0.35 + e.v * 0.14), -26, 26); let b = 0, be = 1e9;
    mine.forEach((v, i) => { const h = hy(c, v), d = front ? h - other : other - h, er = Math.abs(d - want) + (i === st.lv ? -3 : 0) + (i ? 5 : 0); if (er < be) { be = er; b = i; } }); st.lv = b; return b;
  }
  cpuBrain('eggrescue', {
    reset(st) { st.lv = 0; st.back = 0; st.hopT = 0; st.tossT = 0; st.rel = 0; st.bar = undefined; st.toss0 = 0; },
    think(st, p, o, dt, info) {
      const m = info.mst, out = {}; if (!m || !m.H || info.intro || m.reset || m.phase === 'nest' || m.lock > 0) return out;
      const E = EGGR, c = m.H[p.id], q = m.H[o.id], e = m.egg, front = p.id === 0, person = !info.partnerCpu, slow = 0.05 + (1 - info.skill) * 0.12, held = CPU.last[p.id] || {}, dist = Math.abs(c.x - q.x), onLeaf = e.m === 'leaf', wild = onLeaf && Math.abs(e.s) > 34;
      st.tossT = Math.max(0, st.tossT - dt); st.hopT = Math.max(0, st.hopT - dt);
      // ---- together: toss, duck
      const bar = m.bars.find(b => e.x < b.x && b.x0 - e.x < 200 && b.x0 - e.x > -40), gap = bar ? bar.x0 - e.x : 999, th = m.th, haz = m.herd.haz, sn = haz.find(h => h.k === 's' && !h.ok && !h.hit && h.x > m.mid - 40 && h.x - m.mid < 215);
      const leap = th && (th.m === 'crouch' && th.t > 0.5 || th.m === 'leap' && th.t < 0.2) || sn && sn.t > 0.02, wantToss = onLeaf && (gap < 62 && gap > -30 || leap);
      if (bar !== st.bar) { st.bar = bar; st.toss0 = m.tosses; } const stays = person && bar && m.tosses - st.toss0 > 2 && Math.abs(q.vx) < 8; if (stays) say(st, p, 'Toss, then walk on!', 4); // (a friend who only stands there and tosses)
      const duck = onLeaf && (m.swoops.some(s => !s.gone && s.x - m.mid < 210) || haz.some(h => h.k === 'b' && !h.ok && !h.hit && h.x - m.mid > -30 && h.x - m.mid < 190 + slow * 300)), quiet = bar && gap < 130 || th && (th.m === 'crouch' || th.m === 'run') || sn;
      if (wantToss) { if (person) { if (q.flick > 0.02) { if (!held.act) out.act = true; } else { if (!stays) say(st, p, 'Lift with me: toss!', 4); st.askT = (st.askT || 0) + dt; if (st.askT > 2.4 && !held.act && !leap) { out.act = true; st.askT = 1; } } } // (a person who waits for a start gets one)
      else if (!held.act && st.tossT <= 0) { out.act = true; st.tossT = 0.24; } }
      else if (duck) out.down = true;
      else if (onLeaf && !quiet) { const l = level(st, m, c, q); if (l === 1) out.act = true; if (l === 2) out.down = true; if (person && Math.abs(e.s) > 30) { const low = e.s > 0 ? 0 : 1; if (low === o.id && q.lift < 0.3) say(st, p, 'Lift your end!', 9); } }
      if (person && q.flick > 0 && (bar && gap < 90 || leap) && onLeaf && !held.act) out.act = true;
      // ---- where to
      let go = 1; const T1 = c.on && c.on.m, tired = T1 && T1.tired;
      if (m.phase === 'ride' || m.phase === 'herd' || m.phase === 'home') {
        // ride: stay in the middle of a back that isn't tired, the friend one back away
        if (c.on && c.on.k === 'trike' || !c.on && c.x > 11780) {
          const L = m.herd.list.filter(k => !k.tired).sort((a, b) => a.off - b.off), idx = L.findIndex(k => k === T1), od = q.on && q.on.m; if (m.phase === 'home') go = 1;
          else { let want; if (front) { want = tired || idx < 0 ? L[Math.min(1, L.length - 1)] : L[1] && idx < 1 ? L[1] : T1; } else want = L[0]; if (m.phase === 'herd') want = m.herd.list[front ? 1 : 0]; if (!want) want = T1; const tx = want ? want.x - 8 : c.x, d = tx - c.x; go = Math.abs(d) < 14 ? 0 : Math.sign(d); st.tx = tx; if (front && dist > 172 && go > 0) go = 0; if (person && od && od.tired && !tired) say(st, p, 'Move up!', 5); }
        } else if (m.phase === 'herd' && c.x > 11700) go = 1;
      } else if (e.m === 'loose' && e.t > 0.3) { const d = e.x - m.mid; go = Math.abs(d) < 8 ? 0 : Math.sign(d); if (m.phase === 'rex') go = 1; if (person && go < 0) say(st, p, 'Scoop it up!', 6); }
      else if (e.m === 'terry') go = m.phase === 'rex' ? 1 : 0;
      else if (e.m === 'air' && !(m.phase === 'rex')) { const d = e.x + (e.vx - m.mvx - m.bvx) * 0.12 - m.mid; go = d > 6 ? 1 : d < -14 ? -1 : c.vx > 60 ? 1 : 0; if (m.bars.some(b => e.x < b.x1 + 24 && b.x0 - e.x < 40)) go = 1; }
      else if (th && (th.m === 'run' || th.m === 'crouch' || th.m === 'leap') && e.m === 'leaf') go = 0;
      else if (wild && !(m.phase === 'rex') && cpuFor(st, 'wild', true, dt) < 2.2) go = 0; // (on a slope it never comes to rest: walk on to level ground)
      if (!wild) cpuFor(st, 'wild', false, dt);
      // stand still on Grandpa's head and let him work
      if (c.on && c.on.k === 'gramps') { if (m.gramps.up < 0.985 && !(front && c.x < 4590) && !(!front && c.x < 4465)) go = 0; if (front && c.x > 4600 && m.gramps.up < 0.985) go = 0; }
      if (person && !front && dist < E.dMin + 6 && c.on && Math.abs(q.vx) < 8 && go > 0) say(st, p, 'Lead the way!', 12); if (person && front && dist > E.dMax - 4 && Math.abs(q.vx) < 8 && go > 0) say(st, p, 'Walk with me!', 9);
      // keep a good length of leaf between the two
      if (go > 0 && front && dist > 146 && c.on) go = q.vx + q.bvx > c.bvx + 60 ? 1 : dist > 153 ? 0 : 1; if (go > 0 && !front && dist < 108) go = 0;
      // ---- feet: what is ahead
      if (go) {
        const v = Math.max(120, Math.abs(c.vx)), ahead = 12 + v * 0.045, x = c.x + go * ahead, air = 2 * E.hop / E.g, rel = 0;
        if (c.on) {
          const here = c.y, f1 = floor(m, x, here, 92, 17), step = f1 !== null && f1 < here - 16, hole = floor(m, x, here, 17, 60) === null && !step;
          if (step || hole) {
            // is there something under the landing?
            let ok = false; for (let k = 0; k < 6; k++) { const d = 46 + k * 16, tt = d / v, lx = c.x + go * d, h = E.hop * tt - 0.5 * E.g * tt * tt; const y = floor(m, lx + rel, here, Math.max(8, h - 6), 90); if (y !== null && (tt > 0.3 || y > here - h)) { ok = true; break; } }
            const calm = !onLeaf || Math.abs(e.s) < 30 || m.phase === 'rex' || m.phase === 'ride' || st.hopT < -1; if (ok && calm && !held.jump && st.hopT <= 0) { out.jump = true; st.hopT = 0.12; } else if (!ok || !calm) { if (hole && Math.abs(c.vx) > 0) go = 0; }
          }
        } else if (held.jump && c.vy < 0) out.jump = true;
      } else if (!c.on && held.jump && c.vy < 0) out.jump = true;
      // over a gap: steer for solid ground
      if (!c.on && c.vy > 0 && !c.fly && floor(m, c.x + go * 10, c.y, 4, 200) === null && floor(m, c.x + 40, c.y, 10, 160) !== null) go = 1;
      if (!q.on && !duck) out.down = false; // a friend in the air: no dawdling
      out.right = go > 0; out.left = go < 0; if (duck && m.phase === 'ride') { out.down = true; out.act = false; } if (wantToss) out.down = false; return out;
    },
  });
})();
