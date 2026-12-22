/* Pip & Bo - Computer partner: sumo bounce. */
'use strict';

(() => {
  /* The computer rolls its ball like a person on the keys, seeing the other ball a moment late (cpuLag). The mat is a
     line (left / right), so the game is about who is nearer the middle: from there a push sends the other ball outward.
     Each step, the first that fits:
       out / rescue           nothing to steer
       ghost, other ball gone roll back to the middle (a ghost passes through the other ball)
       hop over               finishing a jump over the other ball: steer to land on its middle side (air hop if short)
       defend                 the other ball comes down on top of us from a hop, or boings (or charges) at us up close:
                              squat heavy so it bounces off, or, with our back to the rim, jump over it. Never shove,
                              boing or roll under a ball that is up in the air (its landing throws the one below outward)
       glove                  a boxing glove in hand: punch as soon as the other ball is in reach and level with us
       octopus                its arm comes up over us: roll out from under it (toward the middle when there is room)
       toys                   one lies closer to us than to the other ball: fetch it
       jets                   bubbles on one side: that side goes up, so be there (the high ground) before the water comes
       squeeze                the mat is shrinking: sit on the middle, squat when the other ball comes, shove it away
                              when it is touching us and further out
       attack                 we are nearer the middle: roll in, charge the boing on the way and let it go at close range;
                              tap boings when touching; sometimes a slam (jump, squat on the way down over it)
       get inside             it is nearer the middle on our side: near our rim, jump over it; with room behind, barge
     Easy reacts slowly, forgets to defend, sometimes boings at nothing (which tires it) or rolls about aimlessly, and only
     slowly notices the squeeze; hard reacts fast, defends almost always and picks its moments. */
  const SK = { // reaction lag (s), aim error (px), defend chance, hop-over chance, slams per s, mistakes per s,
    //            charge chance, re-think time (s), squeeze sense (per s), careful boings
    easy: { lag: 0.4, err: 30, defend: 0.15, hop: 0.2, slam: 0, oops: 0.35, charge: 0.45, think: 0.35, center: 0.5, careful: false },
    normal: { lag: 0.2, err: 12, defend: 0.7, hop: 0.55, slam: 0.2, oops: 0.06, charge: 0.8, think: 0.18, center: 2.5, careful: false },
    hard: { lag: 0.08, err: 3, defend: 0.92, hop: 0.85, slam: 0.5, oops: 0, charge: 1, think: 0.08, center: 50, careful: true },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard);

  // left / right toward x for the ball (the player object itself stays hidden at its spawn)
  function steer(out, b, x, dead) { const d = x - b.x; out.left = d < -dead; out.right = d > dead; return Math.abs(d) <= dead; }
  const push = (out, dir) => { out.left = dir < 0; out.right = dir > 0; };
  const oEdge = (oD, hw, dir) => hw - oD * dir;   // how far the other ball is from the rim that way
  const roundKey = m => m.round + ':' + m.history.length;
  function newRound(S, m) { S.round = roundKey(m); S.plan = null; S.planT = 0; S.wander = 0; S.defKey = null; S.slam = false; S.sq = false; S.hopT = 0; S.aimErr = 0; }

  cpuBrain('sumo', {
    noIdleStop: true, // the level has no idle pause: a match against nobody plays out and ends (the computer wins)
    bubblePos(p) {
      const st = G.mst, b = st && st.b && st.b[p.id];
      return b ? { x: b.x, y: b.y - b.r } : { x: cpuCx(p), y: p.y };
    },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, m = G.match;
      if (!st || !st.b || !m || m.phase !== 'live') { S.round = null; return out; }
      if (S.round !== roundKey(m)) newRound(S, m);
      const P = st.P, sk = skOf(info.skill), me = st.b[p.id], op = st.b[1 - p.id], cx = st.geo.cx;
      if (me.out || me.rescue) return out;
      // what we see of the other ball (a moment late)
      const ox = cpuLag(S, 'ox', op.x, sk.lag), ovx = cpuLag(S, 'ovx', op.vx, sk.lag);
      const oDash = cpuLag(S, 'od', op.dashT > 0, sk.lag), oCharge = cpuLag(S, 'oc', op.charging && op.holdT > P.tapT, sk.lag);
      const gone = op.out || op.rescue;
      const oy = cpuLag(S, 'oy', op.y, sk.lag), ovy = cpuLag(S, 'ovy', op.vy, sk.lag), oAir = cpuLag(S, 'oa', !op.onMat, sk.lag);
      if (oAir && !S.oAir) S.hopN = (S.hopN || 0) + 1;
      S.oAir = oAir;
      const oHigh = oAir && oy < me.y - op.r - 6;   // up in the air: a shove or a boing would pass under it
      const hw = st.hw, myD = me.x - cx, oD = ox - cx, myEdge = hw - Math.abs(myD), dir = Math.sign(ox - me.x) || me.face;
      const close = Math.max(0, Math.abs(ox - me.x) - me.r - op.r), relV = (me.vx - ovx) * dir, oCome = -ovx * dir;   // gap, closing speed, its speed at us
      const inside = Math.sign(oD || dir) === dir && Math.abs(myD) <= Math.abs(oD) + 6;
      const can = me.onMat && !me.heavy && me.dizzy <= 0;

      // ghosts pass through each other: take the middle and wait for it to land
      if (gone || me.ghost > 0 || op.ghost > 0) {
        steer(out, me, cx, 6);
        if (me.charging) out.act = true;
        return out;
      }
      // finishing a jump over the other ball: land on its middle side
      if (S.hopT > 0) {
        S.hopT -= dt;
        if (me.onMat && S.hopT < 0.5) S.hopT = 0;
        else {
          const side = Math.sign(cx - ox) || -dir, land = ox + side * (me.r + op.r + 8);
          steer(out, me, land, 4);
          if (!me.onMat && me.vy > 50 && me.hop && (me.x - ox) * side < me.r && Math.abs(me.y - op.y) < me.r + op.r + 10) out.jump = 'tap';
          // coming down onto it: squat for a slam
          if (!me.onMat && me.vy > 200 && Math.abs(me.x - ox) < 50 && me.heavyCD <= 0 && Math.random() < sk.slam * 2) out.down = true;
          return out;
        }
      }
      // easy: now and then a pointless boing or an aimless roll (what a young kid does)
      if (S.wander > 0) { S.wander -= dt; if (Math.abs(me.x + S.wDir * 40 - cx) < hw - 50) push(out, S.wDir); return out; }
      if (cpuChance(sk.oops, dt)) {
        if (Math.random() < 0.5 && me.cool <= 0) out.act = 'tap';
        else { S.wander = 0.3 + Math.random() * 0.5; S.wDir = Math.random() < 0.5 ? -1 : 1; }
        return out;
      }

      // ---- a boxing glove: punch when it is in reach
      if (me.glove > 0 && !gone && can && me.cool <= 0 && !me.charging && close < P.gloveReach - 20 && Math.abs(oy - me.y) < 24 && (dir === Math.sign(oD || dir) || oEdge(oD, hw, dir) < 200) && cpuChance(2 + sk.defend * 6, dt)) { out.act = 'tap'; push(out, dir); return out; }
      // ---- the octopus' arm is over us: out from under it
      const sl = st.slap;
      if (P.octo && sl.warn && !sl.done && sl.t > 0.35) {
        if (S.slapKey !== sl.x0) { S.slapKey = sl.x0; S.slapDodge = Math.random() < sk.defend + 0.05; }
        if (S.slapDodge && Math.abs(me.x - sl.x) < P.slapR + me.r + 12) { const away = Math.sign(me.x - sl.x) || 1, room = away === Math.sign(myD) ? myEdge : hw + Math.abs(myD); push(out, sl.t < P.slapWarn - 0.42 || room < 70 ? -Math.sign(myD) || away : away); if (sl.t > P.slapWarn - 0.2 && me.onMat && me.heavyCD <= 0 && !me.heavyLatch) out.down = true; return out; }
      }
      // ---- defend: it hops and comes down on top of us (that bump throws the ball underneath outward): squat heavy
      if (oAir && me.onMat && Math.abs(ox - me.x) < me.r + op.r + 16 && oy < me.y - 4 && me.y - oy < 120 && ovy > -150) {
        if (S.dropKey !== S.hopN) { S.dropKey = S.hopN; S.dropDef = Math.random() < sk.defend; }
        if (S.dropDef && ((me.heavyCD <= 0 && !me.heavyLatch) || me.heavy)) { out.down = true; return out; }
      }
      // ---- defend: it boings at us up close (or charges right next to us)
      const coming = (oDash && Math.sign(ovx) === -dir && close < 90) || (oCharge && close < 30) || (oCome > 250 && close < 25 && myEdge < 90);
      if (coming) {
        const key = op.lastCharge + ':' + (op.cool > 0 ? 'c' : 'n') + ':' + (oDash ? 1 : 0);
        if (S.defKey !== key) { S.defKey = key; S.def = Math.random() < sk.defend; S.defHop = Math.random() < sk.hop; }
        if (S.def) {
          if (myEdge < 70 && me.onMat && S.defHop && !st.shrink) { out.jump = 'tap'; push(out, dir); S.hopT = 0.9; return out; }
          if (me.onMat && ((me.heavyCD <= 0 && !me.heavyLatch) || me.heavy)) { out.down = true; return out; }
        }
      }
      if (me.heavy && me.onMat && close < 40 && (op.dashT > 0 || oCome > 150)) { out.down = true; return out; }

      // ---- a toy lies nearer to us than to the other ball: fetch it (not over the rim, not with the other one at our heels)
      const toy = st.toy;
      if (toy && toy.y > st.geo.top - 90 && me.onMat && !(coming && S.def) && Math.abs(toy.x - me.x) < Math.abs(toy.x - ox) + 20 && hw - Math.abs(toy.x - cx) > 40) {
        if (S.toyKey !== toy.x) { S.toyKey = toy.x; S.toyGo = Math.random() < 0.35 + sk.defend * 0.6; }
        if (S.toyGo) { steer(out, me, toy.x, 4); if (me.charging) out.act = me.holdT < P.tapT + P.chargeT ? true : undefined; return out; }
      }
      // ---- bubbles: that side of the mat goes up in a moment. Wait on the high side of the other ball
      if (P.jets && st.jet.warn && !st.jet.on && st.jet.t > sk.lag && sk.defend > 0.5 && myD * st.jet.side < 30) { push(out, st.jet.side); if (close < 14 && me.onMat && dir === st.jet.side && !oHigh && S.hopT <= 0) { out.jump = 'tap'; S.hopT = 0.9; } return out; }

      // ---- the squeeze: the middle is all that counts
      const squeeze = st.squeeze > 0 || m.roundT > P.squeezeAt - 1.5;
      if (!squeeze) S.sq = false;
      else if (!S.sq && cpuChance(sk.center, dt)) { S.sq = true; S.sqErr = (Math.random() - 0.5) * sk.err * 0.6; }
      if (S.sq && !me.onMat) { steer(out, me, cx + S.sqErr, 3); return out; }
      if (S.sq) {
        const tol = Math.max(5, Math.min(30, hw * 0.25));
        if (close < 22 && !oHigh && Math.abs(oD) >= Math.abs(myD) - 3) {
          // touching, and we have the middle: shove outward
          push(out, dir);
          if (me.cool <= 0 && can && cpuChance(3, dt)) out.act = 'tap';
        } else if (close < 22 && me.onMat && Math.sign(oD) === Math.sign(myD) && myEdge < 120 && S.sqHop !== m.roundT >> 1 && Math.random() < sk.hop) {
          // it has the middle and pushes us out: jump over it
          S.sqHop = m.roundT >> 1; out.jump = 'tap'; push(out, -Math.sign(myD)); S.hopT = 0.9;
        } else if (close < 22 && oCome > 60 && me.onMat && me.heavyCD <= 0 && Math.random() < sk.defend) out.down = true;   // it barges at us
        else steer(out, me, cx + S.sqErr, Math.abs(myD) > tol ? 3 : 2);
        return out;
      }

      // ---- the plan, re-thought a few times a second (easy more slowly)
      S.planT -= dt;
      if (S.planT <= 0 || (S.plan === 'attack') !== inside) {
        S.planT = sk.think * (0.7 + Math.random() * 0.6);
        S.plan = inside ? 'attack' : (myEdge < 100 && Math.random() < sk.hop) ? 'hop' : 'barge';
        S.aimErr = (Math.random() - 0.5) * 2 * sk.err;
      }
      if (S.plan === 'hop') {
        // roll up to it and jump over toward the middle
        if (close < 40 && me.onMat) { out.jump = 'tap'; push(out, dir); S.hopT = 0.9; return out; }
        push(out, dir);
        return out;
      }
      // attack (or barge head-on): close in, charge on the way, let go at close range
      if (me.charging && p.input.act) {
        // let go (boing!) at close range. Careful (hard): only when a miss can't carry us off our own rim
        const sp = me.holdT < P.tapT ? P.dashTap : P.dashTap + (P.dashMax - P.dashTap) * me.charge;
        const carry = sp * (P.dashTapT + (P.dashFullT - P.dashTapT) * me.charge) + sp * sp / (2 * P.rollFric);
        const room = dir === Math.sign(myD) ? hw - Math.abs(myD) : hw + Math.abs(myD);
        const reach = (sk.careful ? 22 + 55 * me.charge : 35 + 100 * me.charge) + S.aimErr;
        const safe = !sk.careful || (close < 10 && op.onMat && Math.abs(op.y - me.y) < me.r) || carry < room - 10;
        // (a ball up in the air would pass over the boing: wait for it to come down)
        if (!oHigh && ((close <= reach && safe) || (!sk.careful && me.charge >= 1 && close < 140))) { push(out, dir); return out; }
        // held too long (it would go off by itself): let it go toward the middle
        if (me.holdT > P.tapT + P.chargeT + P.autoFire - 0.15) { push(out, -Math.sign(myD) || dir); return out; }
        out.act = true;
        // a planted ball (not rolling) is heavier: stand still while it comes at us
        if (oCome > 100 || close < 25 || oHigh) return out;
        push(out, dir);
        return out;
      }
      if (can && me.cool <= 0 && close < 170 && close > 30 && Math.random() < sk.charge * dt * 8) { out.act = true; push(out, dir); return out; }
      if (close <= 30 && can && me.cool <= 0 && !oHigh && cpuChance(3, dt)) { out.act = 'tap'; push(out, dir); return out; }
      // slam: up close, jump and come down on it squatting
      if (inside && close < 45 && me.onMat && op.onMat && cpuChance(sk.slam, dt)) { out.jump = 'tap'; S.hopT = 0.8; return out; }
      // it is up in the air: don't roll under it (its landing would throw us outward); brake and wait for it to land
      if (oHigh && close < 90) { if (Math.abs(me.vx) > 60) push(out, -Math.sign(me.vx)); return out; }
      // roll toward it (never off our own rim)
      const tx = ox - dir * (me.r + op.r) + S.aimErr;
      steer(out, me, tx, 2);
      if (myEdge < 30 && Math.sign(tx - me.x) === Math.sign(myD)) out.left = out.right = false;
      return out;
    },
  });
})();
