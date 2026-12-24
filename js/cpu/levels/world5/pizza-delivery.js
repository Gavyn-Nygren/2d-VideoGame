/* Pip & Bo - Computer partner: 5-2 Pizza Delivery (rules: js/levels/world5/pizza-delivery.js). */
'use strict';

(() => {
  /* Both carry one tray. It only moves when both walk the same way, and each player raises or lowers their own end. A
     tilted tray makes the stack slide to its low end; a pizza is only lost when it slides off. So the computer:
     - keeps the tray level against the partner's end as it really is (it can't move their hands), looking a little ahead,
       so its hands are already right when the slope arrives. If the stack has slid, it tilts the tray back a little; it
       leans into the wind, a braking tram and a pigeon.
     - raises over dogs, hats and high tips, lowers under awnings, arches and footballs: never more than a few px past the
       partner's end, so the tray stays level and the two follow each other step by step.
     - asks when its own end can't go far enough: "Raise your end!" / "Lower your end!".
     - walks while the stack is safe and stops while it slides near an edge. On a tipping plank it stops just past the
       middle until the plank is down; on the tower lift it walks to where it balances, away from the water.
     - With a person it walks when they walk, takes the first step after a moment ("Walk with me!") and lets go again if
       they don't come along: walking alone never moves the tray.
     - A person who turns round and keeps walking (a tip they missed) is followed, hands ready for that way. */
  const M = () => MODES.pizza;

  function say(S, p, text, secs, gap, urgent) {
    const b = CPU.bubbles[p.id], now = G.time, said = S.said || (S.said = {});
    if (b && b.t > 0 && b.text === text) { cpuSay(p, text, secs); return; }
    if (now - (said[text] == null ? -99 : said[text]) < gap || (!urgent && now - (S.sayAt == null ? -99 : S.sayAt) < 2.5)) return;
    said[text] = now; S.sayAt = now; cpuSay(p, text, secs);
  }
  const walking = (i, dir) => (dir > 0 ? i.right && !i.left : i.left && !i.right);
  // the floor a moment from now (a tipping plank and the lift go on turning)
  function floorSoon(m, x, t) {
    for (const w of m.planks) if (x >= w.x0 && x <= w.x1) return w.y + (x - w.xc) * Math.tan(clamp(w.th + w.om * t, -w.max, w.max));
    const F = m.lift; if (F && F.on) return F.y + (x - F.xc) * Math.tan(F.th + F.om * t); return M().support(m, x);
  }

  function think(S, p, o, dt, info) {
    const m = info.mst, out = {}; if (!m || !m.pc || !m.R || m.phase !== 'play') return out;
    const Z = M().PZ, R = m.R, me = m.pc[p.id], pal = m.pc[o.id], q = R.stops[m.stop], F = m.lift, Q = m.tram, riding = Q && Q.on, up = F && F.on;
    const goal = F && !F.done && F.xc > m.X - 60 && (!q || F.xc < q.cx) ? F.xc : q ? q.cx : R.len, person = !info.partnerCpu, on = goal > m.X - 14 ? 1 : -1;
    const back = cpuFor(S, 'back', person && !riding && !up && !info.intro && walking(o.input, -on), dt) > 0.4, dir = back ? -on : on , v = Math.abs(m.V), side = p.id ? 1 : -1;

    // ----- where my hands should be
    const t = riding ? 0.2 : 0.3, soon = pc => Math.min(pc.feet + 30, floorSoon(m, pc.xc + dir * Math.max(10, v) * t, 0.18));
    let myFeet, palFeet;
    if (riding) { // the slope a little further on, as the tram will stand there
      const w = Z.tram.wheel, x = Q.x + Q.v * t, a = M().gAt(R, x - w), b = M().gAt(R, x + w), k = (b - a) / (2 * w) * Z.span / 2; myFeet = side * k; palFeet = -side * k; const f = (me.feet + pal.feet) / 2; myFeet += f; palFeet += f;
    } else { myFeet = soon(me); palFeet = soon(pal); }
    const palHand = M().handAt(palFeet, pal.lift);
    // the push on the stack that we lean against: wind, water, a pigeon, a tram that brakes
    let push = m.force || 0; const B = m.bird; if (B && B.state === 'in' && B.t > 0.8) push += B.side * Z.pigeon.force * 0.6;
    if (up && F.warn && F.gusts.some(g => !g.done && g.t > Z.lift.warn - 0.35)) push += F.warn * Z.lift.blow * 0.8;
    if (riding) { const b = R.brakes.find(d => !m.hit.has(d) && d.x > Q.x && d.x - Q.x < Q.v * 0.28); if (b) push += 1; else if (Q.brake > 0.55) push += 1.1; }
    let tau = 0; if (Math.abs(m.s) > 0.12) tau = -Math.sign(m.s) * Math.min(Z.dead + 0.1, Z.dead + Math.abs(m.s) * 0.18);
    if (Math.abs(push) > 0.1) tau = -Math.sign(push) * (Z.dead + Math.abs(push) / Z.kSlide + 0.02) + (Math.abs(m.s) > 0.2 ? -Math.sign(m.s) * 0.05 : 0);
    const lean = side * tau * Z.span; let target = palHand + lean, need = null;
    // low things ahead: the middle of the tray must come down far enough
    const reach = riding ? Q.v * 0.75 + 60 : v * 0.9 + 46; let ceil = m.n > 0 ? M().ceil(R, m.X - 30 + (dir < 0 ? -reach : 0), m.X + 30 + (dir > 0 ? reach : 0)) : -1e9;
    for (const b of m.balls) if (b.fly && b.vy === null && b.x > m.X - 30 && b.x - m.X < 330) ceil = Math.max(ceil, b.y + Z.ball.r - 2);
    if (ceil > -1e8) { const min = ceil + Z.trayTh + m.n * Z.boxH + 5; if ((target + palHand) / 2 < min) { need = 'low'; target = Math.min(palHand + 4 + lean, Math.max(target, 2 * min - palHand)); } else if ((target + palHand) / 2 < min + 6) need = 'keep'; }
    // dogs, hats and high tips: both ends up
    let top = 1e9; const near = (x, a, b) => (dir > 0 ? x > m.X - a && x < m.X + b : x < m.X + a && x > m.X - b);
    if (m.n > 0 && !need) {
      for (const d of m.dogs) if (near(d.x, Z.span / 2 + 10, 135)) top = Math.min(top, M().gAt(R, d.x) - Z.dog.reach - 5);
      for (const c of R.crowd) if (near(c.x, Z.span / 2 + 4, 125)) top = Math.min(top, M().gAt(R, c.x) - Z.crowd.h - 3);
      const must = top < 1e8; for (const k of Pickups.list) if (!k.by && k.y < M().gAt(R, k.x) - 40 && near(k.x, 26, riding ? Q.v * 0.5 + 60 : 105)) { const c = R.coins.find(z => z.x === k.x); if (c) top = Math.min(top, k.y + 10 + m.n * Z.boxH + Z.trayTh); }
      if (top < 1e8) { need = need || (must ? 'high' : 'tip'); if (Math.max(target, palHand) > top) target = Math.max(palHand - 4 + lean, Math.min(target, top)); }
    }
    if (!need) target += clamp(-(me.lift + pal.lift) * 0.12, -2.4, 2.4);   // back to an easy height
    const lift = target - (myFeet - Z.handUp), want = clamp(lift, Z.liftMin, Z.liftMax);
    if (me.lift > want + 1.2) out.jump = true; else if (me.lift < want - 1.2) out.down = true;
    if (B && B.state === 'sit' && (B.side > 0) === (p.id === 1)) { if (S.shake === undefined) S.shake = me.lift < Z.liftMin + 14 ? 1 : 0; if (S.shake) { if (me.lift > Z.liftMin + 16) S.shake = 0; out.jump = false; out.down = true; } else { out.down = false; out.jump = true; } } else S.shake = undefined;
    // my end can't go far enough: ask
    if (person && !info.intro) {
      if (B && B.state === 'sit' && (B.side > 0) !== (p.id === 1)) say(S, p, 'Shake it off!', 1.4, 5, true);
      else if (lift < Z.liftMin - 4 && me.lift <= Z.liftMin + 1) say(S, p, 'Lower your end!', 1.4, 4);
      else if (lift > Z.liftMax + 4 && me.lift >= Z.liftMax - 1) say(S, p, 'Raise your end!', 1.4, 4);
      else if (need === 'low' && pal.lift < Z.liftMax - 2) say(S, p, 'Both lower!', 1.4, 5);
      else if (need === 'high' && pal.lift > Z.liftMin + 10) say(S, p, 'Up, over them!', 1.4, 5);
    }
    if (riding) return out;

    // ----- walk or stop
    let go = true, way = dir; const hl = M().hand(m.pc[0]), hr = M().hand(m.pc[1]);
    if (up) { // on the lift: stand where it balances (against the wind), out of the water
      let to = 0; const w = F.gust || F.warn, wet = F.spouts.find(s => s.on && R.lift.y0 - F.y < s.h - 26); if (w) to = -w * Z.lift.wind / Z.lift.load * 0.9; if (wet) to = wet.side > 0 ? Math.min(to, -8) : Math.max(to, 8);
      const e = to - (m.X - F.xc) - m.V * 0.14; way = Math.sign(e); go = Math.abs(e) > (CPU.last[p.id] && (CPU.last[p.id].left || CPU.last[p.id].right) ? 4 : 11);
      if (person && go && wet && !walking(o.input, way)) say(S, p, way > 0 ? 'To the right!' : 'To the left!', 1.2, 3, true);
    } else {
      if (!back && Math.abs(goal - m.X) < 12 + v * 0.13) go = false;
      if (Math.abs(m.s) > 0.55 && m.sv * m.s > -0.05) go = false;                                            // sliding near an edge: tilt first
      if (S.fixing && Math.abs(m.s) > 0.3) go = false; else S.fixing = false; if (!go && Math.abs(m.s) > 0.55) S.fixing = true;
      const c = m.n > 0 ? M().ceil(R, m.X - 30 + (dir < 0 ? -(v * 0.35 + 22) : 0), m.X + 30 + (dir > 0 ? v * 0.35 + 22 : 0)) : -1e9; if (M().stackTop(hl, hr, m.n) - 1 < c) go = false;   // it doesn't fit yet
      if (need === 'high' && Math.max(hl, hr) > top + 2 && (m.dogs.some(d => Math.abs(d.x - (m.X + dir * 70)) < 32) || R.crowd.some(d => Math.abs(d.x - (m.X + dir * 64)) < 20))) { S.waitUp = (S.waitUp || 0) + dt; if (S.waitUp < 3) go = false; } else if (need !== 'high') S.waitUp = 0;   // (not for ever)
      if (!back) for (const w of m.planks) if (m.X > w.xc + 8 && m.X < w.xc + 60 && w.th < w.max) go = false;              // let the plank come down
      if (Math.abs(lift - me.lift) > 14 && Math.abs(m.s) > 0.25) go = false;
    }
    // ----- with a person: walk when they walk, take the first step after a short wait
    const they = walking(o.input, way);
    if (person) {
      if (go && !they) {
        S.lead = info.intro ? 0 : (S.lead || 0) + dt; if (info.intro || S.lead < 0.6 || S.lead % 2.6 > 1.4 || info.partnerIdle > 20) go = false;
        if (S.lead > 1.6 && info.partnerIdle < 20) say(S, p, 'Walk with me!', 1.6, 6);
      } else S.lead = they ? 1 : 0;
      if (they && !go && !up && Math.abs(m.s) > 0.55) { say(S, p, 'Level it first!', 1.2, 4, true); go = true; }   // (stopping alone doesn't stop the slide)
    } else if (info.intro) go = false;
    if (go) { out.right = way > 0; out.left = way < 0; }
    return out;
  }

  cpuBrain('pizza', { think, bubblePos: p => ({ x: cpuCx(p), y: p.y - 40 }) });
})();
