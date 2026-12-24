/* Pip & Bo - Computer partner: 10-1 The Grand Collector (js/levels/world10/grand-collector.js). One part per place:
   it runs from him but not out of your sight, takes the lane you did not take, stands beside you and runs the other way
   when his hands lock, climbs the side of him you did not choose and waits on the ring, jumps on its end of the see-saw
   when you stand on yours, moves its weight to where the two of you together steer right, and holds a lever until
   something flies at it. st.side (0 left, 1 right) is the side it plays on: its own (Pip left, Bo right) next to another
   computer, the one you leave free next to a person. */
'use strict';

(() => {
  const M = () => MODES.collector, J = [-9, -9];
  // a fresh press, kept down for a moment (a jump that is let go at once is only a small one)
  const tap = (p, out) => { if (!CPU.last[p.id].jump) { J[p.id] = G.time; out.jump = true; } else if (G.time >= J[p.id] && G.time - J[p.id] < 0.1) out.jump = true; return out; };
  const person = o => !cpuOn(o.id);   // (is the other one a person?)
  const go = (p, x, tol = 5) => { const out = {}; cpuSeek(out, p, x, tol); return out; };
  // to x, and then stand still there: it sets off again only when x has moved on by `slack`
  const stay = (st, p, x, tol = 8, slack = 34) => { const d = Math.abs(x - cpuCx(p)); if (st.still && d < slack && Math.abs(p.vx) < 60) return {}; st.still = d <= tol && Math.abs(p.vx) < 60; return st.still ? {} : go(p, x, tol); };
  // words, and what they are for: once that is no longer so (the flower is taken, the ring is held) they go
  const fits = [null, null], say = (p, text, secs, ok) => { cpuSay(p, text, secs); const b = CPU.bubbles[p.id]; if (b && b.text === text) { const r = G.mst.r; fits[p.id] = () => G.mst && G.mst.r === r && ok(); } };
  // hold a jump that is still going up
  const rise = (p, out) => { if (!p.grounded && p.vy < 0) out.jump = true; return out; };

  // ---------- 0: run!
  function vault(st, p, o, G0, dt) {
    const V = GC.vault, v = G0.v, m = M(), cx = cpuCx(p), feet = cpuFeet(p); if (v.held && v.held.id === p.id) return {};
    if (v.ph === 'sneak') { if (p.id && !person(o)) return cpuCx(o) < cx ? {} : go(p, Math.min(cpuCx(o) - 40, 13 * T), 8); if (person(o)) { const near = cpuCx(o) > 12 * T; if (cpuFor(st, 'sneak', near, dt) > 4 || G0.t > 12) say(p, 'Jump up and take the flower!', 2.4, () => v.ph === 'sneak'); if (st._for_sneak < 9 && G0.t < 26) return stay(st, p, Math.min(cpuCx(o) + 76, 14 * T), 10, 30); } const out = go(p, V.case, 6); if (p.grounded && ((Math.abs(cx - V.case) < 74 && feet > 18 * T) || navPartnerAhead(p, 1))) tap(p, out); return rise(p, out); }
    const out = { right: true }; if (v.ph === 'wake') return go(p, 24 * T, 10);
    // never out of the picture: while he is still far behind it waits for the other one
    if (person(o) && cx - cpuCx(o) > 300 && cx - v.fx > 420 && p.grounded && !v.slams.some(s => Math.abs(s.x - cx) < 110)) return { left: cx - cpuCx(o) > 420 };
    // the lane the other one did not take
    const ox = cpuCx(o), of = cpuFeet(o), hi = ox > 57 * T && ox < 92 * T ? of > 18.2 * T : p.id === 0, tx = cx / T, onUp = feet < 15.2 * T;
    if (tx > 54.6 && tx < 59.4 && hi && p.grounded) { if (feet > 18.5 * T ? tx > 55 : true) tap(p, out); return out; }
    if (tx > 55 && tx < 60 && hi && !p.grounded) return rise(p, out);
    // his other hand: past it in time, or wait for it
    for (const s of v.slams) if (!s.hit && cx < s.x + 84 && cx > s.x - 260) { const need = (s.x + 86 - cx) / 215; if (need > 0.85 - s.t - 0.06) return Math.abs(cx - (s.x - 100)) < 12 ? {} : go(p, s.x - 100, 6); }
    for (const c of v.coins) { const d = cx - c.x; if (d > 0 && d < 92 && p.grounded && Math.abs(c.y - feet) < 60) return tap(p, out); }
    if (p.grounded) { const fx = cx + 34, wall = m.at(fx, feet - 10) === '#', low = m.at(fx, feet - T * 3 - 8) !== '#', gap = !'#='.includes(m.at(cx + 13, feet + 4)); if ((wall && low) || (gap && !onUp && tx > 104 && tx < 124)) tap(p, out); if (navPartnerAhead(p, 1)) tap(p, out); }
    return rise(p, out);
  }

  // ---------- 1: together, and apart
  function hall(st, p, o, G0, dt) {
    const K = GC.hall, h = G0.h, cx = cpuCx(p), ox = cpuCx(o), side = cx < ox || (cx === ox && !p.id) ? -1 : 1, feet = cpuFeet(p), low = feet > K.fy - 8; let out = {};
    if (h.drop && (h.ph === 'dizzy' || h.ph === 'hover')) { const d = h.drop, mine = Math.abs(d.x - cx) <= Math.abs(d.x - ox) + (p.id ? -1 : 1); out = go(p, d.x + (mine ? 0 : (p.id ? 60 : -60)), 6); if (mine && p.grounded && Math.abs(d.x - cx) < 30 && d.y < feet - 60) tap(p, out); return rise(p, out); }
    if (h.ph === 'sweep') { const s = h.sweep, d = (cx - s.x) * s.d; out = go(p, clamp(cx, 260, 940), 10); if (h.t > 0.86 && d > 0 && d < 176 && p.grounded) tap(p, out); return rise(p, out); }
    if (h.ph === 'wind' || h.ph === 'clap') { out = go(p, 600 + side * 120, 8); if (h.ph === 'clap') for (const q of h.hands) { const d = (cx - q.x) * (q.k ? -1 : 1); if (d > 0 && d < 158 && p.grounded) tap(p, out); } return rise(p, out); }
    if (h.ph === 'lock' || h.ph === 'slam') { if (cpuFor(st, 'lock', true, dt) > (person(o) ? 0.14 : 0.06)) { const [a, b] = h.hands, mid = (a.lx + b.lx) / 2, apart = Math.abs(a.lx - b.lx) > 130, q = h.hands[p.id], s = apart ? (Math.sign(cx - q.lx) || side) : side; let x = apart ? q.lx + s * 110 : mid + s * 175; if (x < 45 || x > 1155) x = q.lx - s * 120; out = go(p, x, 8); if (navPartnerAhead(p, Math.sign(x - cx))) tap(p, out); } return rise(p, out); }
    cpuFor(st, 'lock', false, dt); for (const w of h.waves) { const d = (cx - w.x) * w.d; if (d > 0 && d < 66 && low && p.grounded) return tap(p, out); }
    const c = person(o) ? clamp(ox, 220, 980) : clamp((cx + ox) / 2, 260, 940); if (person(o)) { if (!st.by || Math.abs(ox - cx) > 90) st.by = side; out = stay(st, p, c + st.by * 40, 7, 26); } else out = go(p, c + side * 20, 6); if (h.ph === 'hover' || h.ph === 'rest') say(p, 'Stand by me!', 0.9, () => h.ph === 'hover' || h.ph === 'rest'); if (p.grounded && !low && Math.abs(ox - cx) < 60) out.down = false; return rise(p, out);
  }

  // ---------- 2: up. Each side has its own way: [first tile, last tile, row]
  const WAY = [[[15, 18, 77], [9, 13, 74], [15, 18, 71], 'knee', [12, 16, 65], [8, 12, 62], [8, 31, 59], 'steam', [6, 11, 50], [13, 17, 47], [18, 21, 44], [11, 15, 38], [17, 22, 35], [9, 13, 33], [10, 29, 30], [9, 12, 27]]];
  WAY.push(WAY[0].map(q => (typeof q === 'string' ? q : [39 - q[1], 39 - q[0], q[2]])));
  function climb(st, p, o, G0, dt) {
    const B = GC.body, b = G0.b, cx = cpuCx(p), feet = cpuFeet(p), up = b.open[0] ? 1 : 0; let out = {}; if (b.go) return go(p, p.id ? 640 : 560, 14);
    if (G0.holds[p.id]) { if (!G0.holds[1 - p.id] && person(o)) say(p, 'Grab the other ring!', 2.4, () => G0.holds[p.id] && !G0.holds[1 - p.id]); return {}; }
    // which side? Where it can cross over (at the start, on the belt, on the button, on his collar) it takes the one the person left
    // free, and the ring that nobody holds, whoever holds the other one
    if (st.side === undefined) st.side = p.id; if (person(o) || G0.holds[o.id]) { const h = G0.holds[o.id], ox = cpuCx(o), free = h ? 1 - h.i : Math.abs(ox - 600) > 70 ? (ox < 600 ? 1 : 0) : st.side, cross = p.grounded && [77, 59, 44, 35, 30].some(r => Math.abs(feet - r * T) < 4 || r === 77 && feet > 77 * T); if (cross && free !== st.side && (h || cpuFor(st, 'free' + free, true, dt) > 0.6)) st.side = free; if (free === st.side) cpuFor(st, 'free' + (1 - free), false, dt); }
    const id = st.side, way = WAY[id];
    // the duster: over it
    const s = b.swat; if (s && s.t > 1.05 && feet > s.y - 74 && p.y < s.y - 4) { const d = (cx - s.x) * s.d; if (d > 0 && d < 262) { if (p.grounded) return tap(p, out); return rise(p, out); } if (d > 0 && p.grounded) return {}; }
    const leap = (l, r, y) => { // onto the plank from l to r: walk to where it is in reach, jump, and steer in the air
      const x = clamp(st.tx || cx, l + 18, r - 18), near = clamp(cx, l + 14, r - 14); if (!p.grounded) { cpuSeek(out, p, Math.abs(cx - near) < 2 ? near : near + Math.sign(near - cx) * 12, 3); return rise(p, out); }
      const d = near - cx, edge = !'#='.includes(MODES.collector.at(cx + Math.sign(d) * 14, feet + 3)) && !(p.onMover && cx + Math.sign(d) * 14 > p.onMover.x && cx + Math.sign(d) * 14 < p.onMover.x + p.onMover.w); if (Math.abs(d) < 74 || edge) { cpuSteer(out, p, near, 3); return tap(p, out); } cpuSteer(out, p, near, 3); return out;
    };
    if (person(o) && p.grounded && !p.onMover && cpuFeet(o) - feet > 300 && o.alive && !G0.birds.length) { say(p, 'I will wait for you!', 1.8, () => cpuFeet(o) - cpuFeet(p) > 170); return {}; }
    for (const q of b.bugs) if (!q.dead && p.grounded && Math.abs(q.y - feet) < 6 && Math.abs(q.x - cx) < 66 && (q.x - cx) * (p.vx || q.x - cx) > 0) { cpuSteer(out, p, q.x, 2); return tap(p, out); }
    if (b.lift) { if (p.onMover === b.hand) return go(p, id ? 640 : 560, 10); if (p.grounded) st.at = feet; if (st.at < 27 * T + 4) return b.lift < 1 ? go(p, id ? 838 : 362, 6) : leap(478, 722, B.hand); }
    // which step am I on, and what is next?
    let i = way.findIndex(q => typeof q !== 'string' && q[2] * T < (p.grounded ? feet - 8 : (st.at || feet) - 8)); if (p.grounded) st.at = feet; if (i < 0) return go(p, id ? 640 : 560, 8); if (typeof way[i - 1] === 'string') i--;
    const k = up, H2 = B.hatch[k], fl = k ? 30 * T : 59 * T; if (!b.open[k] && Math.abs((p.grounded ? feet : st.at || feet) - fl) < 8) { const x = H2.x[id]; out = go(p, x + (k ? 0 : p.grounded ? -b.belt * 2 : 0), 7); if (p.grounded && Math.abs(cx - x) < 12 && Math.abs(p.vx) < 90) { tap(p, out); } return rise(p, out); }
    if (way[i] === 'knee') { const m = b.knees[id], x = m.x + m.w / 2 + (id ? 20 : -20); if (p.onMover === m) { if (feet - 65 * T < 88) return leap(way[i + 1][0] * T, way[i + 1][1] * T + T, 65 * T); return go(p, x, 8); } if (!p.grounded) { cpuSeek(out, p, clamp(cx, m.x + 26, m.x + m.w - 26), 4); return rise(p, out); } const nx = id ? 735 : 465; out = go(p, nx, 5); if (Math.abs(cx - nx) < 10 && feet - m.y < 92 && m.vy >= -10) tap(p, out); return out; }
    if (way[i] === 'steam') { const x = id ? 930 : 270; out = go(p, x, 10); return out; }
    // off the button they are thrown, and only steer
    const q = way[i]; if (!p.grounded && p.vy < -700) st.at = 44 * T;
    if (Math.abs((st.at || feet) - 44 * T) < 8) { if (!p.grounded) { cpuSeek(out, p, clamp(cx, q[0] * T + 24, q[1] * T + 6), 4); return out; } return go(p, 600, 6); }
    return leap(q[0] * T, q[1] * T + T, q[2] * T);
  }

  // ---------- 3: the see-saw
  function belly(st, p, o, G0, dt) {
    const K = GC.belly, c = G0.c, cx = cpuCx(p), feet = cpuFeet(p); if (c.ph !== 'play') return {}; const side = person(o) ? (st.end = o.onMover && o.onMover.kind === 'end' ? -o.onMover.s : st.end || (p.id ? 1 : -1)) : st.end || (p.id ? 1 : -1), ex = K.px + side * K.arm, m = c.ends[side < 0 ? 0 : 1], on = p.onMover === m; let out = {};
    const j = c.junk.find(j => !j.done && j.s === side && j.t > 0.9); if (j && Math.abs(cx - ex) < 90 && feet > 640) return rise(p, go(p, K.px + side * 104, 6));
    if (!p.grounded) { let x = st.floor ? K.px + side * (c.side === side ? K.arm : 90) : ex; const sack = c.sacks.filter(q => !q.t && Math.sign(q.x - K.px) === side && q.y < p.y + 40).sort((a, b) => b.y - a.y)[0]; if (p.vy < -700) st.thrown = true; if (sack && st.thrown && !st.floor && p.vy < 200) x = sack.x; cpuSeek(out, p, x, 5); return rise(p, out); }
    st.thrown = false; st.floor = feet > K.fy - 4; if (st.floor) { // on the floor: up onto the low end, or onto the middle
      const x = K.px + side * (c.side === side ? K.arm : 90); out = go(p, x, 8); if (Math.abs(cx - x) < 20 || navPartnerAhead(p, Math.sign(x - cx))) tap(p, out); return out; }
    if (!on) { out = go(p, ex, 6); if (p.onMover === c.mid ? c.side !== side && Math.abs(cx - K.px) > 70 : navPartnerAhead(p, side)) tap(p, out); return out; }
    out = go(p, ex, 6); const oe = c.ends[side < 0 ? 1 : 0]; if (c.side !== side && Math.abs(cx - ex) < 40) { if (o.onMover === oe && Math.abs(cpuCx(o) - (oe.x + 74)) < 62) return tap(p, out); if (person(o)) say(p, 'Stand on the other end!', 2, () => c.ph === 'play' && o.onMover !== oe); }
    else if (person(o) && cpuFor(st, 'low', o.onMover === oe && o.grounded, dt) > 1.6) say(p, 'Jump up and land hard!', 2, () => c.ph === 'play' && c.side === side); else if (person(o) && o.onMover !== oe && cpuFor(st, 'off', true, dt) > 3) say(p, 'Get on the other end!', 2, () => c.ph === 'play' && o.onMover !== oe); if (o.onMover === oe) cpuFor(st, 'off', false, dt); return out;
  }

  // ---------- 4: steer
  function sky(st, p, o, G0) {
    const K = GC.sky, s = G0.s, cx = cpuCx(p); if (s.fall || !p.alive) return {}; let out = {};
    const nb = s.bells.filter(b => !b.hit).sort((a, b) => a.d - b.d)[0], far = nb ? nb.d - s.d : 999, gem = s.birds.find(q => !q.got && q.d - s.d > 40 && q.d - s.d < far); let y = nb ? nb.y + 4 : s.y; if (gem && far > 620) y = gem.y + 32; const ny = s.y + s.tilt * (far < 620 ? 270 : 60), want = clamp((y - ny) * 1.7 - s.vy * 0.25, -320, 320) / 330, ot = clamp((cpuCx(o) - K.cx) / 210, -1, 1), lean = clamp(person(o) ? 2 * want - ot : want, -1, 1); let x = K.cx + lean * 205 + (Math.abs(cpuCx(o) - (K.cx + lean * 205)) < 24 ? (p.id ? 14 : -14) : 0);
    const q = s.slap; if (q && q.t < 0.95 && Math.abs(x - q.x) < 76) x = q.x + (cx < q.x ? -82 : 82); out = stay(st, p, clamp(x, 356, 842), 9, 30); for (const f of s.planes) { const d = f.x - cx; if (d > 0 && d < 104 && p.grounded) return tap(p, out); }
    if (p.grounded && navPartnerAhead(p, out.right ? 1 : out.left ? -1 : 0)) tap(p, out); return rise(p, out);
  }

  // ---------- 5: hang on
  function hill(st, p, o, G0, dt) {
    const K = GC.hill, e = G0.e, id = p.id, cx = cpuCx(p); if (e.ph === 'boom' || e.ph === 'swell' || e.ph === 'roll') return {};
    const taken = G0.holds[1 - id] ? G0.holds[1 - id].i : -1, i = G0.holds[id] ? G0.holds[id].i : taken >= 0 ? 1 - taken : e.crank[0] >= 1 ? 1 : e.crank[1] >= 1 ? 0 : person(o) ? (Math.abs(cpuCx(o) - K.rings[0][0]) < Math.abs(cpuCx(o) - K.rings[1][0]) ? 1 : 0) : st.side === undefined ? id : st.side, [rx] = K.rings[i];
    const hang = G0.holds[id]; if (hang) { const j = e.junk.find(j => j.x < cx && cx - j.x < 78 && Math.abs(p.y + 13 - j.y) < 34); if (j && e.crank[i] < 1) return { down: true }; if (e.crank[i] >= 1 && e.crank[1 - i] < 1 && taken < 0 && cpuFor(st, 'done', true, dt) > 2.5) { say(p, 'Now the other lever!', 2, () => e.ph === 'suck' && !G0.holds[1 - id] && e.crank[1 - i] < 1); } return {}; }
    if (e.crank[i] >= 1 && taken < 0 && person(o)) say(p, 'Grab that lever!', 2, () => e.ph === 'suck' && !G0.holds[1 - id] && e.crank[1 - i] < 1); const out = e.crank[i] >= 1 && p.grounded ? stay(st, p, rx - 30, 12, 40) : go(p, rx - (p.grounded ? 14 * e.suck : 0), 9), j = e.junk.find(j => j.x < cx && cx - j.x < 92 && j.y > K.fy - 40 && j.x > -30); if (p.grounded && (j || (Math.abs(cx - rx) < 26 && !(e.junk.some(q => q.x < rx && rx - q.x < 210 && Math.abs(q.y - K.rings[i][1] - 13) < 40))))) return tap(p, out);
    if (p.grounded && navPartnerAhead(p, out.right ? 1 : out.left ? -1 : 0)) tap(p, out); return rise(p, out);
  }

  const PART = [vault, hall, climb, belly, sky, hill];
  let lift = 0, under = false;
  cpuBrain('collector', {
    // what it says stands above the person's button hint, not under it, when the two are side by side; and it says
    // nothing while the fists come down (the two run apart then) or while it flies through the pepper. High up in the
    // picture, where the case with the nine pieces is, it hangs under the partner
    bubblePos(p) {
      const M = G.mst; if ((M.r === 1 && (M.h.ph === 'lock' || M.h.ph === 'slam')) || (M.r === 3 && !p.grounded && !p.onMover)) return null;
      const x = cpuCx(p), sx = Cam.sx(x), sy = Cam.sy(p.y), z = Cam.sy(p.y + 1) - sy || 1, q = HUD.tags.find(q => q.id !== p.id && q.x0 < sx + 72 * z && q.x1 > sx - 72 * z && q.y0 < sy - 12 && q.y1 > sy - 58 * z);
      lift = approach(lift, q ? Math.max(0, (sy - q.y0) / z - 10) : 0, 9); under = sx > 230 && sx < 730 && sy - (44 + lift) * z < (under ? 64 : 48); return under ? { x, y: p.y, under } : { x, y: p.y - lift };
    },
    think(st, p, o, dt) {
      const w = CPU.bubbles[p.id]; if (w && w.t > 0.25 && fits[p.id] && !fits[p.id]()) w.t = 0.25;
      const G0 = G.mst; if (!p.alive || !G0 || G0.r === undefined || G0.birds.some(b => b.id === p.id)) return {};
      // never in the person's way, never on their head: it runs on ahead of them, or gets down
      if (person(o) && !G0.holds[p.id]) { const d = cpuCx(p) - cpuCx(o), s = Math.sign(d) || 1, push = o.input.right ? 1 : o.input.left ? -1 : 0, on = p.onPartner && !p.tileGround && !p.onMover; if (cpuFor(st, 'on', on, dt) > 0.15) { const back = o.vx > 30 ? -1 : o.vx < -30 ? 1 : s; return { left: back < 0, right: back > 0 }; } if (cpuFor(st, 'way', p.grounded && push === s && Math.abs(d) < 34 && Math.abs(p.y - o.y) < 18, dt) > 0.12) { const out = { left: s < 0, right: s > 0 }; return st._for_way > 0.6 ? tap(p, out) : out; } }
      const out = PART[G0.r](st, p, o, G0, dt) || {}, d = out.left ? -1 : out.right ? 1 : 0; if (d && d !== st.d) { if (st.d && G.time - st.dT < 0.17 && G.time >= st.dT) out.left = out.right = false; else { st.d = d; st.dT = G.time; } } return out; },   // (it does not turn round more often than a person can)
  });
})();
