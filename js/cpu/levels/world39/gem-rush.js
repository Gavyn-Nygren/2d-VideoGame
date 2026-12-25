/* Pip & Bo - Computer opponent brain for 39-4 Gem Rush (mode 'gemrush'). */
'use strict';

(() => {
  /* 39-4 Gem Rush (MODES.gemrush): the computer digs its own way, reading MODES.gemrush.plan(st, id, o): a route over the
     grid to the best gem points per second (value over dig time and walking). It re-plans about twice a second and
     commits to each dig until the cell is open (no flutter). Its digging speed is a person's (the same rules).
     Versus brains use the Opponent setting (info.skill).
     EASY: the nearest gems first, the star gem only late in the round, no care for boulder lines or gas, a 0.3 s pause
       between digs, re-plans slowly, never sabotages.
     NORMAL: values the star gem properly, avoids boulder lines and gas, and about half the time drops a boulder on the
       other digger when one is cheaply available (they are in its shadow line and its support is near).
     HARD: also counts the gems around each target, contests the star gem, always takes a cheap cave-in, re-plans faster.
     DYNAMITE: Normal and Hard light a crate when the gems it frees (or the other digger beside it) are worth it, and
       everyone runs from a lit one until it has gone off.
     LIGHTS LOW: every skill plans only with what its own lamp and the pillar flashes have shown (st.known).
     MOTHERLODE: Normal and Hard go and stand on their plate early; the vault door needs both.
     Fairness: it reads the other digger's position as it was 0.2 s ago (cpuSeen), never its inputs. */
  const M = () => MODES.gemrush;
  cpuBrain('gemrush', {
    reset(S) { S.plan = null; S.planT = 0; S.pause = 0; S.lastDig = null; S.sab = {}; S.wait = 0; S.stuck = 0; S.lastCell = null; S.bad = new Map(); S.at = 0; S.free = 0; S.goal = null; S.noPlate = 0; S.shoves = 0; S.shoveC = -9; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst;
      if (!st || !st.pl || info.frozen || st.res) return out;
      const id = p.id, P = st.pl[id], sk = info.skill, easy = sk < 0.5, hard = sk > 0.9, GR = M().GR, C_ = GR.cell;
      if (S.round !== st.round) { this.reset(S); S.round = st.round; } // (each round has its own clock and its own ground)
      if (P.buried > 0 || P.lift > 0) { S.plan = null; return out; }
      S.seenO = cpuLag(st, 'gemrushO' + id, { x: st.pl[1 - id].x, y: st.pl[1 - id].y }, 0.2);
      const here = M().cellOf(P), dugN = st.stat.dug[id], L = S.lastCell;
      // (to and fro between two cells, held up by the other digger or the stream, is stuck as well)
      if (L && here.r === L.r && Math.abs(here.c - L.c) < 2 && dugN === S.dugN) S.stuck += dt; else { S.stuck = 0; if (Math.abs(here.c - S.shoveC) > 1 || dugN !== S.dugN) { S.shoves = 0; S.shoveC = here.c; } S.lastCell = here; S.dugN = dugN; }
      S.planT -= dt; S.pause -= dt;
      // a lit crate close by: away from it, digging if need be, and wait for the bang
      const lit = st.tnt.find(q => Math.hypot(q.r - here.r, q.c - here.c) < (S.flee === q ? 5.4 : 3.6) && q.t > (easy ? 0.45 : 0.12));
      if (lit) {
        S.plan = null; S.flee = lit; if (Math.hypot(lit.r - here.r, lit.c - here.c) > 3.7) return out; // (far enough: it waits for the bang)
        let d = here.c === lit.c ? S.runD || (here.c > GR.cols / 2 ? -1 : 1) : Math.sign(here.c - lit.c); const near = c => M().cellAt(st, here.r, c);
        const shut = dd => { const k = near(here.c + dd); return M().solid(k) && !M().diggable(k); }; if (shut(d) && !shut(-d) && here.c === lit.c) d = -d; S.runD = d;
        if (shut(d)) { if (M().diggable(M().cellAt(st, here.r + 1, here.c)) && here.c !== lit.c) { out.act = true; out.down = true; } return out; }
        out[d > 0 ? 'right' : 'left'] = true; if (M().solid(near(here.c + d))) out.act = true; return out;
      }
      S.runD = 0; S.flee = null;
      // re-plan
      // no way on for a while? Any earth beside it will do: out of the spot first, then think again
      if (S.free > 0) { S.free -= dt; S.plan = null; const k = d => M().cellAt(st, here.r, here.c + d), ok = d => !M().solid(k(d)) || M().diggable(k(d)) && k(d) !== M().kinds.TNT; if (!S.freeK) { const w = [S.freeD, -S.freeD].filter(ok); if (M().diggable(M().cellAt(st, here.r + 1, here.c))) w.push(9); S.tries = (S.tries || 0) + 1; S.freeK = w.length ? w[S.tries % w.length] : 5; } if (S.freeK === 5) return out; // (each time another way)
        if (S.freeK === 9) { out.act = out.down = true; return out; } out[S.freeK > 0 ? 'right' : 'left'] = true; if (M().solid(k(S.freeK))) out.act = true; return out; }
      if (S.stuck > (S.plan ? 2.2 : 1.4)) { S.stuck = 0; if (S.plan) S.bad.set(S.plan.goal, st.clock); S.plan = null; S.free = 0.7; S.freeK = 0; S.freeD = here.c > GR.cols / 2 ? -1 : 1; return out; }
      if (!S.plan || S.planT <= 0 || !S.plan.path.length || S.plan.goal.got) {
        const ex = extras(st, id, easy, hard, S);
        S.plan = M().plan(st, id, {
          keep: S.goal,
          star: easy ? (st.t > 26 ? 0.8 : 0.2) : hard ? 1.25 : st.t > 14 ? 0.8 : 0.3, avoid: !easy, near: !hard, look: hard, route: hard, seen: st.k === 3, skip: q => st.clock - (S.bad.has(q) ? S.bad.get(q) : -99) < 5,
          pause: easy ? 0.8 : hard ? 0.1 : 0.32, extra: ex, shaft: easy ? 0 : 0.5, fall: easy ? 0 : 0.25,
        });
        // in the dark with no gem in sight: on into earth it hasn't seen yet
        if (!S.plan && st.k === 3) S.plan = M().plan(st, id, { extra: unseen(st, id, here), seen: true, avoid: !easy, skip: q => !q.look, keep: S.goal });
        if (S.plan && !S.goal) S.stuck = 0;
        S.goal = S.plan && S.plan.goal;
        S.planT = (easy ? 0.65 : hard ? 0.35 : 0.5) * (0.8 + Math.random() * 0.4);
      }
      // digging into rock (pushed off the planned spot): think again
      if (P.dig && P.dig.blocked) { S.plan = null; S.planT = 0; }
      const pl = S.plan;
      if (!pl) return out;
      // the other digger stands in its way and won't budge: a shove of its own
      const O = S.seenO, od = O.x - P.x;
      if (S.stuck > (easy ? 1.1 : hard ? 0.4 : 0.7) && P.shoveCD <= 0 && P.ground && !P.dig && Math.abs(od) < C_ && Math.abs(O.y - P.y) < 12 && pl.path.length && Math.sign(pl.path[0].c - here.c) === Math.sign(od)) {
        out[od > 0 ? 'right' : 'left'] = true; if (P.face !== Math.sign(od)) return out;
        out.act = 'tap'; S.stuck = 0; if (++S.shoves > 2) { S.shoves = 0; S.plan = null; if (M().diggable(M().cellAt(st, here.r + 1, here.c))) { S.free = 0.9; S.freeK = 9; } } return out; // (three in a row in one spot and still shut in: down and out)
      }
      // drop steps already done
      while (pl.path.length && pl.path[0].r === here.r && pl.path[0].c === here.c) pl.path.shift();
      const step = pl.path[0];
      const cx = (here.c + 0.5) * C_, off = P.x - cx;
      const center = () => { if (off > 3) out.left = true; else if (off < -3) out.right = true; };
      // standing on the lip of a hole (the plan has us down in it): over it and drop first. (Or on up the step it is half on already)
      const lip = P.ground && !M().solid(M().cellAt(st, here.r + 1, here.c)) && Math.abs(off) > 2;
      if (lip) { const up = step && step.how && step.how.k === 'jump' && step.r === here.r; if (up ? step.how.dc < 0 : off > 0) out.left = true; else out.right = true; return out; }
      if (!step) {
        // at the goal: a sabotage dig, or wait on a plate
        const g = pl.goal;
        if (g && g.sab) { if (M().solid(M().cellAt(st, here.r, here.c + g.sab))) { out.act = true; if (g.sab > 0) out.right = true; else out.left = true; } else S.plan = null; }
        else if (g && g.plate) { center(); S.stuck = 0; S.wait += dt; if (S.wait > 3.5 || (st.vault && (st.vault.open || inside(st, S)))) { S.plan = null; S.wait = 0; S.noPlate = st.clock + 7; } }
        else if (g && g.look) S.plan = null;
        else { center(); S.at += dt; if (S.at > 0.6) { S.at = 0; S.bad.set(g, st.clock); S.plan = null; } } // (there, but it isn't to be had from here)
        return out;
      }
      S.at = 0;
      const h = step.how || { k: 'side', dc: Math.sign(step.c - here.c) || 1 };
      const dirKey = d => (d > 0 ? 'right' : 'left');
      const kAt = (r, c) => M().cellAt(st, r, c), solid = M().solid;
      const up = !P.ground && h.k === 'jump' && step.r <= here.r; // (never half way up a step)
      const wet = st.stream >= 0 && here.r === st.stream && P.ground; // (the stream of Wet Dig carries off whoever dawdles in it)
      if (easy && S.pause > 0 && !up && !wet) return out;
      // a person's tiny hesitation after each dig (also keeps two computers from moving as exact mirror images)
      if (S.wasDig && !P.dig) S.hes = easy ? 0.7 + Math.random() * 0.4 : hard ? 0.08 + Math.random() * 0.16 : 0.24 + Math.random() * 0.24;
      S.wasDig = !!P.dig; S.hes = (S.hes || 0) - dt;
      if (S.hes > 0 && !up && !wet) return out;
      // commit to a dig in progress until the cell is open (no flutter)
      if (P.dig && !P.dig.blocked && S.digOut && S.digKey === P.dig.r + ':' + P.dig.c) return Object.assign(out, S.digOut);
      // in the air: drift to the middle of the cell (or keep going for a jump up a step)
      if (!P.ground && !(h.k === 'jump' && step.r <= here.r && (P.vy < 120 || P.y < (step.r + 1) * C_ + 2))) { const q = st.pl[1 - id]; if (Math.abs(q.x - P.x) > 26 || Math.abs(q.y - P.y) > 50) center(); return out; } // (not while both tumble down one shaft)
      const dig = () => { out.act = true; S.lastDig = st.t; };
      if (h.k === 'down') {
        if (Math.abs(off) > 3) center();
        else if (solid(kAt(here.r + 1, here.c))) { dig(); out.down = true; }
      } else if (h.k === 'diag') {
        if (solid(kAt(here.r, here.c + h.dc)) || solid(kAt(here.r + 1, here.c + h.dc))) { if (Math.abs(off) > 8) center(); else { dig(); out.down = true; out[dirKey(h.dc)] = true; } }
        else out[dirKey(h.dc)] = true;
      } else if (h.k === 'jump') {
        if (P.ground && Math.abs(off) < 6) out.jump = 'tap';
        out[dirKey(h.dc)] = true;
      } else {
        if (solid(kAt(here.r, here.c + h.dc)) && !(wet && off * h.dc < 1)) { dig(); out[dirKey(h.dc)] = true; }
        else out[dirKey(h.dc)] = true;
      }
      if (out.act) { S.digOut = { act: true, left: !!out.left, right: !!out.right, down: !!out.down }; const dr = out.down ? 1 : 0, dc = out.left ? -1 : out.right ? 1 : 0; S.digKey = dr && dc ? (solid(kAt(here.r, here.c + dc)) ? here.r + ':' + (here.c + dc) : (here.r + 1) + ':' + (here.c + dc)) : dr ? (here.r + 1) + ':' + here.c : here.r + ':' + (here.c + dc); }
      // Easy: a little pause after each dig
      if (easy && !out.act && S.lastDig !== null && st.t - S.lastDig < 0.05) S.pause = 0.3;
      return out;
    },
  });
  // the other digger is going in by a seam at the side (or has been): no use waiting on a plate for it
  const inside = (st, S) => st.gems.some(q => q.star && q.got) || !!S.seenO && S.seenO.y > st.vault.r * M().GR.cell + 20;
  // a few spots its lamp hasn't shown it yet, not far off and not above it
  function unseen(st, id, here) {
    const L = [], GR = M().GR; for (let r = here.r; r < Math.min(GR.rows - 1, here.r + 5); r++) for (let c = Math.max(1, here.c - 9); c < Math.min(GR.cols - 1, here.c + 10); c++) if (!st.known[id][r][c]) L.push({ r, c, v: 1, look: true, got: false, x: 0, y: 0 });
    return L;
  }
  // targets other than gems: a cheap cave-in on the other digger (Normal half the time, Hard always), the vault plate
  function extras(st, id, easy, hard, S) {
    const ex = [], M_ = M(), k = M_.kinds, O = st.pl[1 - id];
    if (st.vault && !st.vault.open && !easy && !(S.noPlate > st.clock) && !inside(st, S)) { // (nobody on the other plate for 3.5 s? It goes for gems a while)
      const [r, c] = st.vault.plates[id === 0 ? 0 : 1];
      ex.push({ r: r - 1, c, v: hard ? 7 : 5, plate: true, got: false, x: 0, y: 0 });
    }
    if (easy) return ex;
    // a crate of dynamite: stand beside it and dig at it, when the gems it frees are worth the run
    for (const q of st.crates || []) {
      if (M_.cellAt(st, q.r, q.c) !== k.TNT || st.tnt.some(z => z.r === q.r && z.c === q.c)) continue;
      let v = 1; for (const z of st.gems) if (!z.got && Math.hypot(z.r - q.r, z.c - q.c) < 2.4) v += z.v * 0.7; if (Math.hypot(O.y / M_.GR.cell - 0.5 - q.r, O.x / M_.GR.cell - 0.5 - q.c) < 2.6) v += hard ? 4 : 2;
      for (const dc of [-1, 1]) { const w = M_.cellAt(st, q.r, q.c + dc); if ((w === k.E || M_.diggable(w)) && M_.solid(M_.cellAt(st, q.r + 1, q.c + dc))) ex.push({ r: q.r, c: q.c + dc, v, sab: -dc, got: false, x: 0, y: 0 }); }
    }
    // where the other digger was 0.2 s ago
    const seen = S.seenO || { x: O.x, y: O.y };
    const oc = { r: Math.floor((seen.y - 4) / M_.GR.cell), c: Math.floor(seen.x / M_.GR.cell) };
    for (let r = Math.max(1, oc.r - 8); r < oc.r - 1; r++) {
      const c = oc.c;
      if (M_.cellAt(st, r, c) !== k.BOUL || !M_.diggable(M_.cellAt(st, r + 1, c))) continue;
      // open all the way down from under the support to the other digger
      let open = true; for (let y = r + 2; y <= oc.r; y++) if (M_.cellAt(st, y, c) !== k.E) { open = false; break; }
      if (!open) continue;
      const key = st.round + ':' + r + ':' + c;
      if (S.sab[key] === undefined) S.sab[key] = hard || Math.random() < 0.35;
      if (!S.sab[key]) continue;
      for (const dc of [-1, 1]) {
        const sc = c + dc;
        if (M_.cellAt(st, r + 1, sc) === k.E && M_.solid(M_.cellAt(st, r + 2, sc))) ex.push({ r: r + 1, c: sc, v: hard ? 6 : 4, sab: -dc, got: false, x: 0, y: 0 });
      }
    }
    return ex;
  }
})();
