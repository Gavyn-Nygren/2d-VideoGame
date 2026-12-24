/* Pip & Bo - Computer partner: 6-1 Monster Feeding (js/levels/world6/monster-feeding.js). It does the job you leave it: while you cook
   on the wagon it runs with the tray, and when you go down it climbs up and cooks. It uses only what a person sees: the food in
   the air, the ring where a throw comes down, the bubble with what Slurp wants, the face that gets angry. */
'use strict';

(() => {
  const cx = feedCx, ft = feedFt, tap = p => !CPU.last[p.id].jump, tapAct = p => !CPU.last[p.id].act;
  // where a flying food comes down at tray height: { x, t }
  function lands(st, f, lift) { const q = Object.assign({}, f); for (let i = 1; i < 110; i++) { feedFly(st, q, 1 / 60); if (q.vy > 0 && q.y > feedFloor(st, q.x).y - lift) return { x: q.x, t: i / 60 }; } return null; }
  // run (and hop from pad to pad) to x on the ground
  function go(st, M, p, x, out, tol = 6) {
    if (st.stop !== 1) { cpuSteer(out, p, x, tol); return; }
    const spots = [[2400, 2730]].concat(st.pads.map(q => [q.m.x, q.m.x + q.m.w])), at = X => { let b = 0, bd = 1e9; spots.forEach(([a, c], i) => { const d = X < a ? a - X : X > c ? X - c : 0; if (d < bd) { bd = d; b = i; } }); return b; };
    if (!p.grounded) { if (M.hop !== undefined && M.hop !== null) { const [a, b] = spots[M.hop], hx = clamp(M.hopX || 0, a + 16, b - 16); cpuSteer(out, p, hx, 5); out.jump = p.vy < 0 && (Math.abs(hx - cx(p)) > 40 || p.vy < -420); } return; }
    const i = at(cx(p)), j = at(x); if (i === j) { M.hop = null; cpuSteer(out, p, clamp(x, spots[i][0] + 9, spots[i][1] - 9), tol); return; }
    const d = j > i ? 1 : -1, edge = d > 0 ? spots[i][1] : spots[i][0]; M.hop = i + d; M.hopX = i + d === j ? x : d > 0 ? spots[i + d][0] + spots[i + d][1] >> 1 : spots[i + d][0] + spots[i + d][1] >> 1; if ((edge - cx(p)) * d > 20) out[d > 0 ? 'right' : 'left'] = true; else { out[d > 0 ? 'right' : 'left'] = true; out.jump = tap(p); }
  }
  // up on something that stands w wide at x, h high (open from below): under it, and jump
  function climb(st, M, p, x, out) { if (Math.abs(cx(p) - x) > 70 && ft(p) > FEED_STOPS[st.stop].y - 90) { go(st, M, p, x, out, 5); return; } cpuSteer(out, p, x, 5); if (!p.grounded) out.jump = p.vy < 0; else if (Math.abs(cx(p) - x) < 40) out.jump = tap(p); }

  // put out the nearest fire on the wagon: beside it, and jump on it
  function stamp(st, M, p, x, out, sk, dt) { const f = st.fires.slice().sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0], d = f.x - x; M.jx = f.x; if (cpuFor(M, 'see', true, dt) < 0.3 + (1 - sk) * 0.5) return; if (Math.abs(d) > 62) cpuSteer(out, p, f.x - Math.sign(d) * 52, 6); else out.jump = tap(p); }

  cpuBrain('monster', {
    think(M, p, o, dt, info) {
      const st = G.mst, out = {}, k = p.id, w = st.wag.m, F = st.fin, S = FEED_STOPS[st.stop], me = st.hero[k], he = st.hero[1 - k], x = cx(p), m = st.mon[st.stop], sk = info.skill === undefined ? 1 : info.skill; if (!p.alive || p.hide) return out; const onW = p.onMover === w, ox0 = o.x + 11, seat = w.x + 78 + k * 78;
      if (st.phase === 'fly' || F && ['wake', 'belly', 'burp', 'end', 'empty', 'fly', 'fly1'].includes(F.state)) { if (F && F.state === 'fly1' && F.dish === 0 && me.place === 'field') go(st, M, p, 7900 + k * 40, out); return out; }
      if (st.phase === 'ride') {
        cpuSteer(out, p, seat, 14); if (!p.grounded) { out.jump = p.vy < 0; return out; } const q = Pickups.list.find(q => !q.by && q.x - x > 40 && q.x - x < 84 && p.y - q.y > 24 && p.y - q.y < 112); if (q && tap(p) && ((q.x / 46 | 0) % 4 !== k * 2 || info.partnerCpu !== true)) out.jump = true; return out;
      }
      if (st.phase === 'full') { if (!onW && st.t > 1.2) { if (st.stop === 1 && x > 2740) go(st, M, p, 2680, out); else climb(st, M, p, seat, out); } return out; }
      if (st.phase === 'board' || F && F.state === 'aboard') { if (onW) { cpuSteer(out, p, seat, 8); if (o.onMover !== w && cpuFor(M, 'board', true, dt) > 2.5) cpuSay(p, 'All aboard!', 2.4); return out; } if (st.stop === 1 && x > 2740) go(st, M, p, 2680, out); else climb(st, M, p, seat, out); return out; }
      if (F && F.state === 'push') { const bx = w.x - 12 - k * 0; if (onW) { out.left = true; return out; } if (ft(p) < 600) { cpuSteer(out, p, w.x - 40, 8); return out; } if (x > w.x - 6) { out.left = true; return out; } out.right = true; if (!o.pushing && cpuFor(M, 'push', true, dt) > 2.5) cpuSay(p, 'Help me push!', 2.4); return out; }
      if (F && F.ready) { const pl = st.plate, tx = pl.x + 26 + k * 36; if (p.onMover === pl) { cpuSteer(out, p, tx, 5); if (o.onMover !== pl && cpuFor(M, 'plate', true, dt) > 2) cpuSay(p, 'Jump on the plate!', 2.4); return out; } if (x < pl.x - 26) { cpuSteer(out, p, tx, 5); return out; } climb(st, M, p, tx, out); return out; }

      // which job: the one the other does not do. (Changing sides takes longer each time at one stop, so that two who both make room for the other don't go on like that)
      if (M.job === undefined) M.job = me.place; if (M.at !== st.stop) { M.at = st.stop; M.flips = 0; M.falls = 0; } if (M.was && !o.alive && ++M.falls % 3 === 0 && M.job === 'deck') cpuSay(p, 'Come up and cook, I will run!', 3); M.was = o.alive; const alone = o.alive ? cpuFor(M, 'same', he.place === M.job && !me.tray.length && !me.hold, dt) : 0; if (alone > (info.partnerCpu ? (k ? 0.8 : 9) : (he.place === 'deck' ? 0.7 : ox0 > w.x + FEED.w + S.range[0] - 40 ? 1.2 : 2.4) + 0.8 * Math.min(3, M.flips)) + (info.patience || 0)) { M.flips++; M.job = M.job === 'deck' ? 'field' : 'deck'; M._for_same = 0; }
      if (M.job === 'deck') {
        if (!onW && me.place === 'field') { if (st.stop === 1 && x > 2740) go(st, M, p, 2690, out); else climb(st, M, p, w.x + 150, out); return out; }
        if (he.place === 'field' && st.balls.some(b => b.x - ox0 > 70 && b.x - ox0 < 230)) cpuSay(p, 'Jump!', 0.9);
        if (!p.grounded) { if (M.jx !== undefined) { cpuSteer(out, p, M.jx, 4); out.jump = p.vy < 0 && !M.low; } return out; }
        if (st.fires.length) { stamp(st, M, p, x, out, sk, dt); return out; }
        const c = st.crows.find(c => c.s === 'sit'); if (c && cpuFor(M, 'see', true, dt) > 0.35 + (1 - sk) * 0.5) { cpuSteer(out, p, c.x, 6); return out; } if (!c) cpuFor(M, 'see', false, dt);
        // cook: something the other can catch
        const front = w.x + FEED.w, lo = front + S.range[0], hi = front + S.range[1], ox = o.x + 11, air = st.foods.filter(f => !f.toss && !f.lost && !f.spat).length, need = m.need - m.eaten, have = he.tray.length + air, max = F ? 5 - F.pile.length : Math.min(FEED.cap, need + (S.bins ? 0 : 0)); let stand = w.x + 190; if (S.bins) stand = w.x + 98 + Math.max(0, S.bins.indexOf(m.want)) * 62;
        const inReach = he.place === 'field' && o.alive && !(o.stun > 0) && ox > lo - 120 && ox < hi + 110, going = he.tray.length >= 4 || he.toss; if (!inReach && !going && cpuFor(M, 'call', true, dt) > 4) { cpuSay(p, 'Come and get it!', 2.4); M._for_call = 0; } if (inReach) cpuFor(M, 'call', false, dt);
        if (me.hold) { const t = M.aim === undefined ? (lo + hi) / 2 : M.aim; out.act = !(me.aim && (me.aim.x >= t - 4 || me.charge >= 1)); return out; }
        cpuSteer(out, p, stand, 7); if (Math.abs(stand - x) > 14) return out; if (!me.hand || S.bins && me.hand !== m.want) return out; const slow = st.wind < -0.2 || F && F.dish === 1 && F.blow < 1.4;
        const onPad = st.pads.find(q => q.m.on[o.id]), calm = st.stop !== 1 || air === 0 && o.grounded && (!onPad || onPad.d < 17 && onPad.i < 2) && !st.mon[1].dive; const ok = calm && have < max && !slow && (inReach && !going || cpuFor(M, 'late', !inReach && air === 0 && !he.tray.length, dt) > 7); if (onPad && onPad.d > 15 && !going) cpuSay(p, 'Hop! Your pad is sinking!', 1.6); if (ok && cpuFor(M, 'beat', true, dt) > 0.12 + (1 - sk) * 0.35) { M._for_beat = 0; M._for_late = 0; let t = clamp(ox + o.vx * 0.35, lo + 12, hi - 12); if (st.stop === 1) { const q = st.pads.filter(q => q.x > lo - 6 && q.x < hi + 6).sort((a, b) => Math.abs(a.x - ox) - Math.abs(b.x - ox))[0]; if (q) t = clamp(q.x, lo + 6, hi - 6); } const j = (1 - sk) * 16; M.aim = t + (((hash(st.n.throws, 7) % 100) / 50 - 1) * (6 + j)); out.act = true; } else if (!ok) M._for_beat = 0;
        return out;
      }
      // the cook can't get the fires out alone: up there and help
      if (he.place === 'deck' && st.fires.length && !me.tray.length && !info.partnerCpu) { if (M.help || st.fires.some(f => f.t > 3.5)) { M.help = true; if (!onW && me.place === 'field') { climb(st, M, p, w.x + 180, out); return out; } if (!p.grounded) { if (M.jx !== undefined) cpuSteer(out, p, M.jx, 4); out.jump = p.vy < 0; return out; } stamp(st, M, p, x, out, sk, dt); return out; } } else M.help = false;
      // the tray
      M.jx = undefined; if (onW) { cpuSteer(out, p, w.x + FEED.w + 60, 8); return out; } const lo = w.x + FEED.w + S.range[0], hi = w.x + FEED.w + S.range[1], n = me.tray.length, g = MODES.monster.goal(st), need = F ? 5 - F.pile.length : m.need - m.eaten, air = st.foods.filter(f => !f.toss && !f.lost && !f.spat);
      const cross = m.grump > 74, quiet = cpuFor(M, 'quiet', n > 0 && !air.length && !he.hold, dt), full = n >= Math.min(need, info.partnerCpu ? 4 : 3, 5); if (n && (full || cross && n > 1 || quiet > (info.partnerCpu ? 1.6 : 2.6))) M.go = 1; if (!n) M.go = 0;
      if (st.stop === 1 && M.go && n && m.want && !me.tray.includes(m.want)) { M.go = 1; }
      // things that roll and fall
      const ball = st.balls.find(b => b.x - x > -14 && b.x - x < 92 + (sk < 0.6 ? -14 : 0)); if (ball && p.grounded && ball.x - x < 70) { out.jump = tap(p); M.dodge = 0.5; } if (M.dodge > 0) { M.dodge -= dt; out.jump = out.jump || !p.grounded && p.vy < 0; if (!p.grounded) { out.right = true; return out; } } const r = st.rocks.find(r => r.t > 0.1 && Math.abs(r.x - x) < 32); if (r) { out[x > r.x ? 'right' : 'left'] = true; return out; }
      if (M.go) { // carry it over
        if (!g) { go(st, M, p, st.stop === 1 ? (st.mon[1].dive > 0 ? 3195 : m.x - 60) : (F ? 7930 : m.x - 190), out, 10); return out; }
        const d = Math.abs(x - g.x), tx = F ? g.x : st.stop === 1 ? st.pads.map(q => q.x).sort((a, b) => Math.abs(a - g.x) - Math.abs(b - g.x))[0] : g.x - 120; go(st, M, p, tx, out, 8); if (d < g.reach - 24 && !me.toss) out.act = tapAct(p); return out;
      }
      // under the food that comes down first
      let best = null; for (const f of air) { const q = lands(st, f, 46 + n * 13); if (!q || Math.abs(q.x - x) > 230 * q.t + 70) continue; if (!best || q.t < best.t) best = q; } const ax = he.aim ? he.aim.x : null; let tx = best ? best.x : ax !== null ? ax : clamp((lo + hi) / 2 + (M.sway || 0), lo, hi);
      if (st.stop === 1) { const on = st.pads.find(q => q.m.on[k]); if (!best && ax === null) { const a = st.pads[0], b = st.pads[1]; M.pad = on && on.i < 2 ? (on.d > 21 && !he.hold ? 1 - on.i : on.i) : 1; tx = M.pad ? b.x : a.x; } if (on && on.d > 27 && !(best && best.t < 0.45)) { go(st, M, p, on.i ? st.pads[0].x : st.pads[1].x, out, 8); return out; } }
      go(st, M, p, tx, out, 5); if (he.place === 'deck' && !air.length && !he.hold && !info.partnerCpu && cpuFor(M, 'wait', true, dt) > 6) { cpuSay(p, 'Throw me something!', 2.4); M._for_wait = 0; } if (air.length || he.hold) M._for_wait = 0; return out;
    },
  });
})();
