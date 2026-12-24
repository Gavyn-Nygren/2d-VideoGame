/* Pip & Bo - Computer partner: 28-3 Sliding Stone Puzzle (js/levels/world28/sliding-stone-puzzle.js).
   Each part has a short list of stones to bring home. The computer takes the job the person is not on, walks behind the
   stone and pushes; for a heavy one it lines up at (or behind) the person. With nothing left it goes on to the next part. */
'use strict';

(() => {
  const N = q => cpuCx(q) / T, R = q => cpuFeet(q) / T, S = id => G.mst.S.find(s => s.id === id), home = id => MODES.stonepuzzle.is(G.mst, id), H = id => MODES.stonepuzzle.test.SSP.homes.find(h => h.id === id);
  const to = id => (id === 'sphinx' ? 25 : id === 'ram' ? 145 : H(id).x);
  // push stone `id` home. first = this hero stands right at the stone, the other behind
  function push(st, p, o, id, dt, info) {
    const s = S(id), out = {}, dir = Math.sign(to(id) - s.tx); if (!dir || s.mode === 'gone' || s.mode === 'fall') return out;
    const row = s.ty + s.w - 1, edge = dir > 0 ? s.X : s.X + s.w * T, touch = q => q.alive && Math.abs((dir > 0 ? q.x + q.w : q.x) - edge) < 5 && Math.abs(cpuFeet(q) - (row + 1) * T) < 4;
    const press = () => { out[dir > 0 ? 'right' : 'left'] = true; return out; };
    if (touch(p)) { if (s.need > 1 && cpuFor(st, 'alone', !touch(o) && Math.abs(N(o) - N(p)) > 2.2, dt) > 1.2) cpuSay(p, 'Help me push!', 2); return press(); }
    const second = s.need > 1 && touch(o), x = (edge - dir * (second ? 36 : 14)) / T, d = cpuCx(p) - x * T;
    if (Math.abs(cpuFeet(p) - (row + 1) * T) < 4 && Math.abs(d) < 26 && Math.sign(edge - cpuCx(p)) === dir) return press();
    return cpuGo(st, p, x, row, { tol: 5 });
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
    if (left.length === 1) { const busy = gap(o, left[0]) < 3.4 && (Math.abs(o.vx) > 20 || o.pushing); st.wait = busy ? 1.8 : (st.wait || 0) - DT; return st.wait > 0 ? null : left[0]; }
    if (st.job && left.includes(st.job) && !(gap(o, st.job) < 3 && gap(p, st.job) > 4)) return st.job;
    return (st.job = left.slice().sort((a, b) => (gap(p, a) - gap(o, a)) - (gap(p, b) - gap(o, b)))[0]);
  }
  // standing on the partner's head: step down on the side with more room
  function off(st, p, o, dt) {
    const on = p.grounded && o.alive && Math.abs(cpuFeet(p) - o.y) < 3 && p.x + p.w > o.x && p.x < o.x + o.w && !p.onMover; if (!cpuFor(st, 'head', on, dt)) return null;
    if (!st.offD) { const free = d => { let n = 0; while (n < 4 && !solidFor(tile(Math.floor(N(o)) + d * (n + 1), Math.floor((o.y + 10) / T)), p)) n++; return n; }; const l = free(-1), r = free(1); st.offD = l === r ? (cpuCx(p) < cpuCx(o) ? -1 : 1) : l > r ? -1 : 1; }
    return { left: st.offD < 0, right: st.offD > 0 };
  }

  cpuBrain('stonepuzzle', {
    think(st, p, o, dt, info) {
      if (!p.alive) return {};
      const M = G.mst, L = G.level, out = {}, x = N(p), r = R(p), F = MODES.stonepuzzle.test.SSP.F2, head = M.geyser && !M.capped ? null : off(st, p, o, dt);
      if (head) return head; st.offD = 0; if (M.geyser && !M.capped) return out;
      // 1 the dig
      if (r < 50 && x < 60) {
        if (M.crash > 0) { if (M.crash > 0.72 && x < 27) out.right = true; else if (M.crash > 0.72 && x > 28) out.left = true; return out; }
        if (!S('step').home) { const j = pick(st, p, o, ['step'], info); return j ? push(st, p, o, j, dt, info) : cpuGo(st, p, 5.4, 45, { tol: 8 }); }
        return push(st, p, o, 'sphinx', dt, info);
      }
      // 2 the hall
      if (x < 86 && !L.sw.W.on) {
        if (!home('bird')) { if (S('bird').home) return cpuGo(st, p, 46, F - 1, { tol: 12 }); return push(st, p, o, 'bird', dt, info); }
        const j = pick(st, p, o, ['sun', 'eye'], info); if (j) return push(st, p, o, j, dt, info);
        return cpuGo(st, p, 80 + p.id, F - 1, { tol: 10 });
      }
      // 3 the sunbeam
      if (x < 128 && !L.sw.V.on) {
        if (x < 86) return cpuGo(st, p, 88.5, F - 1);
        const j = pick(st, p, o, ['m1', 'm2'], info); if (j) return push(st, p, o, j, dt, info);
        if (!S('m3').home) return push(st, p, o, 'm3', dt, info);
        return cpuGo(st, p, 121.6 + p.id, F - 1, { tol: 10 });
      }
      if (!M.sand) { const a = 140.4 + p.id * 1.2; if (Math.abs(x - 88.5) < 4 && r < F - 3) return cpuGo(st, p, 103, F - 1); return cpuGo(st, p, a, F - 1, { tol: 8 }); }
      // 4 the sand
      if (r > 36.5 && !M.capped) {
        const top = r <= 41.2 && x > 129;
        if (top || (S('left').home && S('right').home)) { 
          // the side they are on is the side they push
          const L0 = !S('left').home, R0 = !S('right').home, oTop = R(o) <= 41.2; let j = L0 && R0 ? ((oTop ? x < N(o) : x < 143) ? 'left' : 'right') : L0 ? 'left' : R0 ? 'right' : null;
          if (j && L0 !== R0 && oTop && Math.abs(N(o) - S(j).tx - 1) < 4 && Math.abs(x - S(j).tx - 1) > 4) j = null;
          return j ? push(st, p, o, j, dt, info) : out;
        }
        if (r > 59.4 && !S('foot').home) { const j = pick(st, p, o, ['foot'], info); return j ? push(st, p, o, j, dt, info) : cpuGo(st, p, 146.4, F - 1, { tol: 10 }); }
        if (r > 59.4) return cpuGo(st, p, 134.5, F - 6);
        if (M.tip < 1) {
          if (r > 54.2 && !(x > 143 && r < 54.6)) { if (x < 141 && r > 58) return cpuGo(st, p, 146, F - 6, { tol: 8 }); if (r > 58) return cpuGo(st, p, 156, F - 8, { tol: 8 }); return cpuGo(st, p, 152.6, F - 11, { tol: 6 }); }
          if (M.tipOn) return x < 146 ? cpuGo(st, p, 150, F - 11) : out; return push(st, p, o, 'ram', dt, info);
        }
        if (r > 54.6) return r > 58 ? (x < 141 ? cpuGo(st, p, 146, F - 6, { tol: 8 }) : cpuGo(st, p, 156, F - 8, { tol: 8 })) : cpuGo(st, p, 152.6, F - 11, { tol: 6 });
        if (r > 52.2) return cpuGo(st, p, 141.5, F - 13);
        const want = (S('left').home ? 1 : S('right').home ? 0 : p.id); return r > 47.5 ? cpuGo(st, p, 137.5, F - 18) : cpuGo(st, p, want ? 147 : 139, 40);
      }
      // 5 the pharaoh
      if (r > 20) {
        if (!S('day').home || !S('night').home) { const j = S('day').home ? 'night' : S('night').home ? 'day' : 'day'; return push(st, p, o, j, dt, info); }
        const h = M.hand, c = h.x + h.w / 2 + (p.id ? 26 : -26);
        if (p.onMover === h) { cpuSteer(out, p, c, 6); if (M.up < 0.02 && cpuFor(st, 'hop', !h.on[o.id], dt) > 2) cpuSay(p, 'Hop on his hands!', 2); return out; }
        if (!p.grounded && Math.abs(cpuCx(p) - c) < 90) { out.jump = p.vy < 0; cpuSteer(out, p, c, 6); return out; }
        if (h.off || M.hands < 1.7 || h.y < 33 * T - 40) return cpuGo(st, p, (p.id ? 157.4 : 147.4), 33, { tol: 8 });
        if (Math.abs(cpuCx(p) - (h.x + h.w / 2)) > 142) return cpuGo(st, p, cpuCx(p) > h.x + h.w / 2 ? 157 : 148, 33, { tol: 8 });
        cpuSteer(out, p, c, 4); if (Math.abs(cpuCx(p) - (h.x + h.w / 2)) < 104) out.jump = !CPU.last[p.id].jump; return out;
      }
      const h = M.hand; if (p.onMover === h && M.up < 1) { cpuSteer(out, p, h.x + h.w / 2 + (p.id ? 26 : -26), 6); return out; }
      if (x < 158 && (r > 13.4 || x < 157.6) && x > 146 && (r > 12.2 || p.onMover === h)) { out.right = true; if (p.x + p.w > h.x + h.w - 6 && p.grounded && x < 157) out.jump = !CPU.last[p.id].jump; else if (!p.grounded) out.jump = p.vy < 0; return out; }
      // onto the boat: along the roof, and over the edge onto its deck
      if (p.onMover === M.deck || (x > 172 && r <= 12.2)) { const c = M.boat.x + (p.id ? 30 : -30); if (M.boat.in || x < 174) cpuSteer(out, p, M.boat.in ? c : 174 * T, 6); return out; }
      return cpuGo(st, p, 173.4 + (p.id ? 0.4 : -0.4), 11, { tol: 6 });
    },
  });
})();
