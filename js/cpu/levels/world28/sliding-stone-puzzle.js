/* Pip & Bo - Computer partner: 28-3 Sliding Stone Puzzle (js/levels/world28/sliding-stone-puzzle.js).
   Each part has a short list of stones to bring home. The computer takes the job the person is not on, walks behind the
   stone and pushes; for a heavy one it lines up at (or behind) the person. With nothing left it goes on to the next part. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, R = q => cpuFeet(q) / T, S = id => G.mst.S.find(s => s.id === id), home = id => MODES.stonepuzzle.is(G.mst, id), H = id => MODES.stonepuzzle.test.SSP.homes.find(h => h.id === id);
  const to = id => (id === 'sphinx' ? 25 : id === 'ram' ? 145 : H(id).x);
  // the way there, and over a partner who stands or walks right against this one (two who want past each other push for ever).
  // Two computers face to face would hop in step and never get past: there Bo stands still for a moment and lets Pip over
  function go(st, p, x, row, opts) {
    const out = cpuGo(st, p, x, row, opts), o = other(p), d = out.left ? -1 : out.right ? 1 : 0;
    if (!p.grounded) { if (st.over) { out.jump = p.vy < 0; if ((cpuCx(o) - cpuCx(p)) * st.over > -22) { out.left = st.over < 0; out.right = st.over > 0; } } return out; }
    st.letBy = (st.letBy === undefined ? -9 : st.letBy) - DT; if (p.id && d && st.letBy < -1.2 && G.cpuOn[0] && navPartnerAhead(p, d) && (d > 0 ? CPU.last[0].left : CPU.last[0].right)) st.letBy = 0.9; if (st.letBy > 0) return {};
    st.over = cpuFor(st, 'past', !!d && navPartnerAhead(p, d), DT) > 0.35 ? d : 0; if (st.over) out.jump = !CPU.last[p.id].jump;
    return out;
  }
  // push stone `id` home. first = this hero stands right at the stone, the other behind
  function push(st, p, o, id, dt, info) {
    let s = S(id); const out = {}, dir = Math.sign(to(id) - s.tx); if (!dir || s.mode === 'fall') return out;
    if (s.mode === 'gone') return s.wait > 5 ? out : go(st, p, dir > 0 ? s.x - 0.8 - p.id * 0.8 : s.x + s.w + 0.8 + p.id * 0.8, s.y + s.w - 1, { tol: 6 }); // (it comes back at its start: out of its way)
    // no room behind it: pull it out, from the side it has to go to
    if (s.shut && s.need === 1) {
      const front = dir > 0 ? s.X + s.w * T : s.X, gapF = dir > 0 ? p.x - front : front - p.x - p.w;
      if (Math.abs(cpuFeet(p) - (s.ty + s.w) * T) < 4 && Math.abs(gapF) < 5) { out[dir > 0 ? 'right' : 'left'] = true; out.act = true; return out; }
      if (Math.abs(cpuFeet(p) - (s.ty + s.w) * T) < 4 && gapF > 0 && gapF < 26) { out[dir > 0 ? 'left' : 'right'] = true; return out; }
      return go(st, p, (front + dir * 14) / T, s.ty + s.w - 1, { tol: 5 });
    }
    // another stone right behind it: push that one, and both go. One a little further off is pushed up to it first
    let need = s.need; const back = G.mst.S.find(q => q !== s && q.mode !== 'gone' && q.mode !== 'sink' && !q.home && q.ty + q.w === s.ty + s.w && (dir > 0 ? s.tx - q.tx - q.w : q.tx - s.tx - s.w) >= 0 && (dir > 0 ? s.tx - q.tx - q.w : q.tx - s.tx - s.w) < s.need);
    if (back) { const gapB = dir > 0 ? s.tx - back.tx - back.w : back.tx - s.tx - s.w; need = gapB ? back.need : Math.max(s.need, back.need); s = back; }
    const row = s.ty + s.w - 1, edge = dir > 0 ? s.X : s.X + s.w * T, touch = q => q.alive && Math.abs((dir > 0 ? q.x + q.w : q.x) - edge) < 5 && Math.abs(cpuFeet(q) - (row + 1) * T) < 4;
    const press = () => { out[dir > 0 ? 'right' : 'left'] = true; return out; };
    if (touch(p)) { if (need > 1 && cpuFor(st, 'alone', !touch(o) && Math.abs(N(o) - N(p)) > 2.2, dt) > 1.2) cpuSay(p, 'Help me push!', 2); return press(); }
    const second = need > 1 && touch(o), x = (edge - dir * (second ? 36 : 14)) / T, d = cpuCx(p) - x * T;
    if (Math.abs(cpuFeet(p) - (row + 1) * T) < 4 && Math.abs(d) < 26 && Math.sign(edge - cpuCx(p)) === dir) return press();
    return go(st, p, x, row, { tol: 5 });
  }
  const gap = (q, id) => Math.abs(N(q) - S(id).tx - S(id).w / 2) + Math.abs(R(q) - S(id).ty - S(id).w) * 1.5;
  // which of these one-hero jobs is mine? (null: the partner has the last one)
  function pick(st, p, o, jobs, info) {
    const left = jobs.filter(id => !S(id).home); if (!left.length) return null;
    if (info.partnerCpu) {
      // two computers: the first to ask shares the jobs out, and that stands until a stone is home
      const M = G.mst, key = left.join(); if (!M.share || M.share.key !== key) { const best = (a, b) => gap(G.players[0], a) + gap(G.players[1], b); M.share = { key, who: left.length > 1 ? (best(left[0], left[1]) <= best(left[1], left[0]) ? left : [left[1], left[0]]) : gap(G.players[0], left[0]) <= gap(G.players[1], left[0]) ? [left[0], null] : [null, left[0]] }; }
      return M.share.who[p.id];
    }
    if (left.length === 1) { const busy = gap(o, left[0]) < 3.4 && (Math.abs(o.vx) > 20 || o.pushing); st.wait = busy ? 1.8 : (st.wait || 0) - DT;
      // somebody who only dithers beside it for a while gets help after all
      const x = S(left[0]).x; if (st.idleX !== x || st.idleOf !== left[0]) { st.idleX = x; st.idleOf = left[0]; st.idleT = 0; } st.idleT += DT; return st.wait > 0 && st.idleT < 7 ? null : left[0]; }
    if (st.job && left.includes(st.job) && !(gap(o, st.job) < 3 && gap(p, st.job) > 4)) return st.job;
    return (st.job = left.slice().sort((a, b) => (gap(p, a) - gap(o, a)) - (gap(p, b) - gap(o, b)))[0]);
  }
  // standing on the partner's head: step down on the side with more room
  function off(st, p, o, dt) {
    const on = p.grounded && o.alive && Math.abs(cpuFeet(p) - o.y) < 9 && p.x + p.w > o.x && p.x < o.x + o.w && !p.onMover; st.offT = on ? 0.35 : (st.offT || 0) - dt; if (st.offT <= 0) return null; // (they may be hopping: a little patience)
    if (!st.offD) { const free = d => { let n = 0; while (n < 4 && !solidFor(tile(Math.floor(N(o)) + d * (n + 1), Math.floor((o.y + 10) / T)), p)) n++; return n; }; const l = free(-1), r = free(1); st.offD = l === r ? (cpuCx(p) < cpuCx(o) ? -1 : 1) : l > r ? -1 : 1; }
    // (carried against a wall on their head: down on the other side)
    if (solidFor(tile(Math.floor((cpuCx(p) + st.offD * (p.w / 2 + 6)) / T), Math.floor((p.y + p.h / 2) / T)), p)) st.offD = -st.offD;
    return { left: st.offD < 0, right: st.offD > 0 };
  }

  cpuBrain('stonepuzzle', {
    think(st, p, o, dt, info) {
      if (!p.alive) return {};
      const M = G.mst, L = G.level, out = {}, x = N(p), r = R(p), F = MODES.stonepuzzle.test.SSP.F2, head = M.geyser && !M.capped ? null : off(st, p, o, dt);
      if (head) return head; st.offD = 0; if (M.geyser && !M.capped) return out;
      // 1 the dig
      if (r < 50 && x < 60) {
        // (the floor broke while this one was somewhere else at the camp: up to the edge, and after the other)
        if (M.crash > 0.72 && x < 19.6) return go(st, p, 20.3, 40, { tol: 6 });
        if (M.crash > 0) { if (M.crash > 0.72 && x < 27) out.right = true; else if (M.crash > 0.72 && x > 28) out.left = true; return out; }
        if (!S('step').home) { const j = pick(st, p, o, ['step'], info); return j ? push(st, p, o, j, dt, info) : go(st, p, 5.4, 45, { tol: 8 }); }
        return push(st, p, o, 'sphinx', dt, info);
      }
      // 2 the hall
      if (x < 86 && !L.sw.W.on) {
        if (!home('bird')) { if (S('bird').home) return go(st, p, 46, F - 1, { tol: 12 }); return push(st, p, o, 'bird', dt, info); }
        const j = pick(st, p, o, ['sun', 'eye'], info); if (j) return push(st, p, o, j, dt, info);
        return go(st, p, 78.6 + p.id * 1.4, F - 1, { tol: 10 });
      }
      // 3 the sunbeam
      if (x < 128 && !L.sw.Y.on) {
        if (x < 86) return go(st, p, 88.5, F - 1);
        const j = pick(st, p, o, ['m1', 'm2'], info); if (j) return push(st, p, o, j, dt, info);
        if (!S('m3').home) return push(st, p, o, 'm3', dt, info);
        return go(st, p, 121.6 + p.id, F - 1, { tol: 10 });
      }
      if (!M.sand) { const a = 140.4 + p.id * 1.2; if (Math.abs(x - 88.5) < 4 && r < F - 3) return go(st, p, 103, F - 1); return go(st, p, a, F - 1, { tol: 8 }); }
      // 4 the sand
      if (r > 36.5 && !M.capped) {
        const top = r <= 41.2 && x > 129;
        if (top || (S('left').home && S('right').home)) { 
          // the side they are on is the side they push
          const L0 = !S('left').home, R0 = !S('right').home, oTop = R(o) <= 41.2; let j = L0 && R0 ? ((oTop ? x < N(o) : x < 143) ? 'left' : 'right') : L0 ? 'left' : R0 ? 'right' : null;
          if (j && L0 !== R0 && oTop && Math.abs(N(o) - S(j).tx - 1) < 4 && Math.abs(x - S(j).tx - 1) > 4) j = null;
          return j ? push(st, p, o, j, dt, info) : out;
        }
        if (r > 59.4 && !S('foot').home) { const j = pick(st, p, o, ['foot'], info); return j ? push(st, p, o, j, dt, info) : go(st, p, 146.4, F - 1, { tol: 10 }); }
        if (r > 59.4) return go(st, p, 134.5, F - 6);
        if (M.tip < 1 && r > 48.5) { // (whoever is above it already just goes on)
          if (r > 54.2 && !(x > 143 && r < 54.6)) { if (x < 141 && r > 58) return go(st, p, 146, F - 6, { tol: 8 }); if (r > 58) return go(st, p, 156, F - 8, { tol: 8 }); return go(st, p, 152.6, F - 11, { tol: 6 }); }
          if (M.tipOn) return x < 146 ? go(st, p, 150, F - 11) : out; return push(st, p, o, 'ram', dt, info);
        }
        if (r > 54.6) return r > 58 ? (x < 141 ? go(st, p, 146, F - 6, { tol: 8 }) : go(st, p, 156, F - 8, { tol: 8 })) : go(st, p, 152.6, F - 11, { tol: 6 });
        if (r > 52.2) return go(st, p, 141.5, F - 13);
        const want = (S('left').home ? 1 : S('right').home ? 0 : p.id); return r > 47.5 ? go(st, p, 137.5, F - 18) : go(st, p, want ? 147 : 139, 40);
      }
      // 5 the pharaoh
      if (r > 20) {
        if (!S('day').home || !S('night').home) { const j = S('day').home ? 'night' : S('night').home ? 'day' : 'day'; return push(st, p, o, j, dt, info); }
        const h = M.hand, c = h.x + h.w / 2 + (p.id ? 26 : -26);
        if (p.onMover === h) { cpuSteer(out, p, c, 6); if (M.up < 0.02 && cpuFor(st, 'hop', !h.on[o.id], dt) > 2) cpuSay(p, 'Hop on his hands!', 2); return out; }
        if (!p.grounded && Math.abs(cpuCx(p) - c) < 90) { out.jump = p.vy < 0; cpuSteer(out, p, c, 6); return out; }
        if (h.off || M.hands < 1.7 || h.y < 33 * T - 40) return go(st, p, (p.id ? 157.4 : 147.4), 33, { tol: 8 });
        if (Math.abs(cpuCx(p) - (h.x + h.w / 2)) > 150) return go(st, p, cpuCx(p) > h.x + h.w / 2 ? 157 : 148, 33, { tol: 8 });
        // (go() stops up to 143 px off, so from there on they walk up by themselves)
        cpuSteer(out, p, c, 4); if (Math.abs(cpuCx(p) - (h.x + h.w / 2)) < 104) out.jump = !CPU.last[p.id].jump; return out;
      }
      const h = M.hand; if (p.onMover === h && M.up < 1) { cpuSteer(out, p, h.x + h.w / 2 + (p.id ? 26 : -26), 6); return out; }
      if (x < 158 && (r > 13.4 || x < 157.6) && x > 146 && (r > 12.2 || p.onMover === h)) { out.right = true; if (p.x + p.w > h.x + h.w - 6 && p.grounded && x < 157) out.jump = !CPU.last[p.id].jump; else if (!p.grounded) out.jump = p.vy < 0; return out; }
      // onto the boat: along the roof, and over the edge onto its deck
      if (p.onMover === M.deck || (x > 172 && r <= 12.2)) { const c = M.boat.x + (p.id ? 30 : -30); if (M.boat.in || x < 174) cpuSteer(out, p, M.boat.in ? c : 174 * T, 6); return out; }
      return go(st, p, 173.4 + (p.id ? 0.4 : -0.4), 11, { tol: 6 });
    },
  });
})();
