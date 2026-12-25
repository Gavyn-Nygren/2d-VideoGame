/* Pip & Bo - Computer partner: 9-4 Krakatoa Ash Run (js/levels/world9/krakatoa-ash-run.js). As Pip it goes ahead with the
   light as long as you keep up, opens the flowers and stays by them for you, rides your wind, lets the bridges down and
   holds the leaf over you both; as Bo it blows, and it starts blowing as soon as you stand ready at an edge.
   Both know where a jump comes down before they jump (st.land) and steer there whatever the other one does meanwhile. */
'use strict';

(() => {
  const tap = p => !CPU.last[p.id].jump, M = () => MODES.ash, SIDE = { '-1': 'left', 1: 'right' };
  const to = (out, d, tol) => { if (Math.abs(d) > tol) out[SIDE[Math.sign(d)]] = true; return Math.abs(d) <= tol; };
  // in the basket, or hopping up and down in it: wind on, else it drops again under every hop
  const inBasket = (S, h) => h.g === 'lift' || !h.g && !h.out && Math.abs(h.x - ASH.lift.x) < 52 && h.y < S.lift.y + 8;
  // is there something to stand on at x (near these feet)?
  const ground = (S, h, x, up = 90) => M().top(S, x, h.y - up)[0] < h.y + 170;
  const wide = (S, h) => S.bridges.find(b => b.k < 1 && h.x > b.x0 - 460 && h.x < b.x0 + 6) || null; // a gap that needs the wind
  // the next place to land beyond the edge in front of these feet: the middle of an open flower, or a step onto the ground
  function landing(S, h, s) {
    const pad = S.pads.filter(q => (q.x - h.x) * s > 40 && (q.x - h.x) * s < 225 && q.open > 0.8).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (pad) return pad.x;
    for (let r = 34; r < 200; r += 12) if (ASH.y(h.x + s * r) !== null || M().top(S, h.x + s * r, h.y - 90)[1] === 'plank') { const x = h.x + s * r; if (ground(S, h, x) && ground(S, h, x + s * 16)) return x + s * 26; }
    for (let r = 60; r < 200; r += 14) if (ground(S, h, h.x + s * r) && ground(S, h, h.x + s * (r + 16))) return h.x + s * (r + 24); return null;
  }
  // walks to x and jumps over what is open in between; false = no way on from here just now
  function walk(st, S, p, h, out, x, tol) {
    const d = x - h.x, s = Math.sign(d) || 1; if (!h.g) { out.jump = h.vy < 0; to(out, d, tol); return true; } if (Math.abs(d) <= tol) return true;
    if (M().top(S, h.x + s * 24, h.y - 40)[0] < h.y + 60) { out[SIDE[s]] = true; return true; }
    const land = landing(S, h, s); if (land === null) return false; if ((land - x) * s > (s > 0 ? 90 : 60)) return true; // (what it wants to reach hangs in the air: it waits here)
    out[SIDE[s]] = true; const v = Math.min(ASH.v, Math.max(0, h.vx * s)), far = ASH.v * 0.78 - (ASH.v - v) ** 2 / 3000; if (far > (land - h.x) * s - 14) { // (how far a jump goes from this speed)
      out.jump = tap(p); st.land = land; st.landT = G.time; } return true;
  }
  const grounded = st => { if (!(G.time - st.landT < 0.2)) st.land = undefined; }; // (a jump that was only just asked for still counts)
  // a word for a person who hasn't seen what to do (after a moment, and only while it is still so)
  const tell = (st, p, info, key, cond, text, dt, wait = 1.4) => { if (cpuFor(st, key, cond && !info.partnerCpu, dt) > wait) cpuSay(p, text, 2.4); };
  // in the air on the way to st.land: up as long as it rises, then down on the spot
  const fly = (st, h, out) => { out.jump = h.vy < 0 && Math.abs(st.land - h.x) > 20; to(out, st.land - h.x - h.vx * 0.06, 8); return out; };

  function pip(S, p, h, oh, st, info, dt) {
    const out = {}, L = ASH.lift, m = S.mounds.find(m => m.hp > 0 && m.x > h.x && m.x - h.x < 120), rain = S.rains && S.rains.some(r => h.x > r.x0 - 70 && h.x < r.x1 + 40), g = wide(S, h), wind = !oh.out && oh.tool > 0.5 && (h.x - oh.x) * oh.face > -50, ask = !info.partnerCpu; // (a person: Pip jumps once they blow)
    if (h.g) grounded(st); else if (st.land !== undefined) { fly(st, h, out); if (h.vy > 0 && (Math.abs(st.land - h.x) > 70 || rain)) out.act = true; return out; } // (the leaf, if it gets too far)
    if (oh.out && S.part < 3 && h.g) return { act: rain };
    if (S.winch === 1 || h.x > 5562 && h.x < 5990 && oh.x < 5600 && (oh.y > 260 || inBasket(S, oh))) { if (!h.g) { out.right = h.x < 5600; out.act = h.x < 5590; return out; } if (to(out, ASH.winch - h.x, 22)) out.act = inBasket(S, oh); return out; }
    if (h.x > 5250 && h.x < 5566 && h.y > 224 && oh.x > 5562 && oh.x < 6000) { walk(st, S, p, h, out, L.x, 10); return out; }
    if (h.x > 5250 && h.x < 5566 && h.y > 224) { // up the cliff, on Bo's wind: a person gets time to start blowing
      const X = L.x - 44; if (h.g) { if (to(out, X - h.x, 12) && Math.abs(oh.x - X) < 190 && !oh.out && (wind && oh.aim > 0.5 || cpuFor(st, 'w', true, dt) > 0.4 && !ask)) out.jump = tap(p); else if (ask && st._for_w > 1.2) cpuSay(p, wind ? 'Upwards, please!' : 'Blow me up there!', 2.4); return out; } st._for_w = 0; out.jump = h.vy < 0; out.act = h.vy > -120; out.right = h.y < 236; return out;
    }
    if (g && h.g) { if (to(out, g.x0 - 34 - h.x, 14) && Math.abs(oh.x - h.x) < 240 && oh.g && !oh.out) { if (wind && oh.aim < 0.5 || cpuFor(st, 'w', true, dt) > 0.35 && !ask) { out.jump = tap(p); out.right = true; } else if (ask && st._for_w > 1.2) cpuSay(p, wind ? 'That way, to the right!' : 'Blow me over!', 2.4); } return out; }
    if (!h.g && S.bridges.some(b => b.k < 1 && h.x > b.x0 - 70 && h.x < b.x1 + 30)) { st._for_w = 0; out.right = true; out.jump = h.vy < 0; out.act = h.vy > -90; return out; }
    if (rain) out.act = true; const l = S.lava.find(l => h.x > l.x0 - 260 && h.x < l.x1 + 20), lava = l && oh.x > l.x0 - 130, fan = !oh.out && oh.g && oh.tool < 0.4; if (m) { to(out, m.x - 105 - h.x, 12); tell(st, p, info, 'ash', fan && oh.x > m.x - 260, 'Blow the ash away!', dt); return out; }
    tell(st, p, info, 'hot', lava && fan && oh.x < l.x1 - 60 && !l.c.some((c, i) => l.x0 + i * ASH.cell > oh.x && l.x0 + i * ASH.cell < oh.x + 90 && c > 0.4), 'Cool it with your fan!', dt);
    // the friend is across the hot river already and Pip isn't: a word, and if nobody comes, a hop on hot feet (that ends beside the friend)
    const alone = S.lava.find(l => h.x < l.x0 + 4 && h.x > l.x0 - 700 && oh.x > l.x1 - 4); if (alone && h.g && !oh.out) { const t = cpuFor(st, 'alone', true, dt); if (t > 1.4 && ask) cpuSay(p, 'Come and get me!', 2.4); if (t > 9) { out.right = true; if (h.x > alone.x0 - 30) out.jump = tap(p); return out; } } else if (h.g) st._for_alone = 0;
    // Pip goes first with the light: on while the other one keeps up, waits when they fall behind, comes back when they stay there
    const gap = h.x - oh.x, back = cpuFor(st, 'far', gap > 420, dt) > 2.5, run = S.part === 3 && S.blast;
    const wait = l && h.x < l.x0 && oh.x < l.x0 - 10; // (by the lava it waits for the fan, a step before the edge)
    let X = run ? oh.x + 900 : lava && !wait || rain ? oh.x - 6 : back ? oh.x + 200 : gap < 190 ? h.x + 200 : h.x; if (S.part === 3) X = Math.min(X, ASH.boat + 20); if (wait || l && !lava) X = Math.min(X, l.x0 - 52);
    if (!run && h.g && S.pads.some(q => q.x > Math.min(oh.x, h.x) - 20 && q.x < h.x + 250)) { // by the flowers: near enough that they stay open
      if (gap > 226) { walk(st, S, p, h, out, h.x - 150, 10); return out; } if (h.g === 'pad') { if (oh.g && gap < 150) walk(st, S, p, h, out, h.x + 160, 10); else to(out, h.m.x - h.x, 26); return out; } if (ASH.y(h.x + 60) === null) { if (gap < 150) walk(st, S, p, h, out, h.x + 160, 10); return out; }
    }
    walk(st, S, p, h, out, X, lava || rain ? 9 : 16); if (S.part === 3 && h.g === 'boat') { delete out.jump; to(out, ASH.boat + 26 - h.x, 10); } return out;
  }

  function bo(S, p, h, oh, st, info, dt) {
    const out = {}, face = d => { if (h.face !== d) out[SIDE[d]] = true; };
    if (h.g) grounded(st); else if (st.land !== undefined) return fly(st, h, out); else { out.jump = h.vy < 0; if (!ground(S, h, h.x)) out.right = true; return out; }
    const g = wide(S, h), up = !oh.g && !oh.out && oh.x > h.x - 60, m = S.mounds.find(m => m.hp > 0 && m.x > h.x && m.x - h.x < 210); if (oh.out && S.part < 3 && !S.lava.some(l => h.x > l.x0 && h.x < l.x1)) return out;
    // hopped over a heap of ash that Pip can't get past: back to it, and blow it away from this side
    const heap = !oh.out && [...S.mounds].reverse().find(m => m.hp > 0 && m.x < h.x + 1 && m.x > oh.x && h.x - m.x < 900); if (heap) { if (h.x - heap.x > 170) walk(st, S, p, h, out, heap.x + 120, 14); else { face(-1); out.act = h.face < 0; } return out; }
    if (h.x > 5250 && h.x < 5560 && h.y > 260 && (h.g !== 'lift' || h.y > 500 && oh.x < 5560) && (oh.y > 224 || oh.x < 5560 || !oh.g)) { // Pip up the cliff
      const ready = oh.g && oh.x > 5400 && oh.y > 400; tell(st, p, info, 'leaf', oh.x > 5400 && oh.y > 300 && oh.tool < 0.5, 'Jump and hold up your leaf!', dt); if ((up && oh.y < h.y - 30 && oh.x < 5580) || ready && Math.abs(h.x - 5380) < 14) { face(1); out.act = true; if (oh.y > 196) out.up = out.jump = true; return out; } if (to(out, 5380 - h.x, 12)) face(1); return bugs(S, h, out, st, dt) || out;
    }
    if (h.x > 5250 && h.x < 5560 && h.y > 224) { to(out, ASH.lift.x - h.x, 10); return out; }
    if (h.x > 5562 && h.x < 6000 && oh.x < 5562 && oh.x > 5000 && h.y < 300) { if (to(out, ASH.winch - h.x, 22)) out.act = inBasket(S, oh); return out; }
    if (g) { // the gorge: Pip hangs on the leaf and the wind carries them over
      const ready = oh.g && oh.x > g.x0 - 150 && oh.x < g.x0; tell(st, p, info, 'leaf', oh.x > g.x0 - 150 && oh.x < g.x0 + 300 && oh.tool < 0.5, 'Jump and hold up your leaf!', dt); if (up && oh.x > g.x0 - 60) { face(1); out.act = true; const N = ASH.needle, need = oh.x < N[0] + 40 && g.x1 > N[0] && oh.x > N[0] - 330 ? N[1] - 34 : g.y1 - 60; if (oh.y > need) out.up = out.jump = true; return out; }
      if (to(out, g.x0 - (ready ? Math.max(70, g.x0 - oh.x + 40) : 70) - h.x, 12)) { face(1); if (ready) { out.act = h.face > 0; return out; } return bugs(S, h, out, st, dt) || out; } return out;
    }
    if (m) { face(1); out.act = true; return out; } if (S.part < 3 && !up) { const b = bugs(S, h, {}, st, dt); if (b) return b; }
    const l = S.lava.find(l => h.x > l.x0 - 260 && h.x < l.x1 - 4 && h.y > 300 && (h.x > l.x0 || oh.x > l.x0 - 250)); // (up to the lava only with Pip there too)
    if (l) {
      const cold = (a, b2, k) => { for (let x = Math.max(a, l.x0 + 4); x < Math.min(b2, l.x1 - 4); x += 15) if (l.c[Math.floor((x - l.x0) / ASH.cell)] < k) return false; return true; }, edge = h.x < l.x0 + 4, rain = S.rains.find(r => h.x > r.x0 - 110 && h.x < r.x1 && (r.on || r.warn)); tell(st, p, info, 'rain', rain && oh.g && oh.tool < 0.4 && Math.abs(oh.x - h.x) < 200, 'Hold your leaf over us!', dt, 0.7); face(1); out.act = !cold(h.x, h.x + 260, 0.86);
      // Pip is a few steps behind and the stone under them is getting hot: turn round and cool that first
      st.nurse = h.x > l.x0 && !oh.out && oh.x < h.x - 30 && oh.x > h.x - 300 && oh.x > l.x0 - 20 && !cold(oh.x - 30, Math.min(oh.x + 70, h.x), st.nurse ? 0.92 : 0.6); if (st.nurse && oh.x >= h.x - 150) { delete out.right; face(-1); out.act = h.face < 0; return out; }
      if (h.x > l.x0 && oh.x < h.x - 150 && !oh.out) { delete out.right; out.act = !cold(h.x - 240, h.x, 0.8); if (h.face > 0 || cold(h.x - 80, h.x, 0.45)) out.left = true; return out; } // back for Pip
      const near = !oh.out && (Math.abs(oh.x - h.x) < (rain ? 62 : 120) || oh.x > h.x + 150); // (or Pip is across already)
      if (edge ? near && cold(h.x, h.x + 170, 0.7) || h.x < l.x0 - 40 : cold(h.x, h.x + 80, 0.45) && (near || !cold(h.x - 20, h.x + 20, 0.62))) { out.right = true; delete out.left; } return out;
    }
    // Pip stayed on the other side of the hot river, or went back there: Bo cools a way back and fetches them
    const left = S.lava.find(l => h.y > 300 && h.x >= l.x1 - 4 && h.x < l.x1 + 420 && oh.x > l.x0 - 700 && oh.x < l.x1 - 60 && h.x - oh.x > 320); if (cpuFor(st, 'fetch', left && !oh.out, dt) > 1.5) { const c = left.c, n = c.length; if (st._for_fetch < 3) cpuSay(p, 'Wait, I’ll get you!', 2.4); if (h.x > left.x1 + 40) { out.left = true; return out; } out.act = h.face < 0; if (h.face > 0 || Math.min(c[n - 1], c[n - 2], c[n - 3]) > 0.7) out.left = true; return out; }
    const past = S.lava.find(l => h.x >= l.x1 - 4 && h.x < l.x1 + 120 && oh.x < l.x1 + 26 && oh.x > l.x0 - 60); if (past) { if (h.x < past.x1 + 62) { out.right = true; return out; } const i = Math.floor((oh.x - past.x0) / ASH.cell); if (!oh.out && past.c[Math.max(0, i)] < 0.75) { face(-1); out.act = h.face < 0; } return out; }
    if (oh.g || st.ox === undefined || S.part === 3) st.ox = oh.x; // (a friend in mid jump: where they took off, until they are down)
    let X = Math.min(st.ox + (S.part === 3 ? (S.blast ? 900 : -40) : -56), S.part === 3 ? ASH.boat - 30 : 1e9); const wet = S.lava.find(l => X > l.x0 - 10 && X < l.x1 + 24 && h.x > l.x1 - 6); if (wet) X = wet.x1 + 24; // (beside Pip, but not back on to the lava)
    if (S.part < 3 && X < h.x && oh.x > h.x - 120) X = h.x; // (Pip steps up to Bo: no backing away from a friend)
    if (S.rains && S.rains.some(r => h.x > r.x0 - 60 && h.x < r.x1 + 20) && Math.abs(oh.x - h.x) < 60) return out;
    const on = walk(st, S, p, h, out, X, 14); if (!on && !info.partnerCpu && X > h.x + 200 && cpuFor(st, 'dark', true, dt) > 3) { st._for_dark = -9; cpuSay(p, 'The flower is shut. Bring the light!', 2.6); } if (S.part === 3 && h.g === 'boat') delete out.jump; return out;
  }
  // fireflies asleep within reach of the fan (one that won't wake after a while of blowing is left alone)
  function bugs(S, h, out, st, dt) { const n = st.tries = st.tries || {}; for (const q of S.bugs) { if (q.awake || n[q.i] > 2.4) continue; const dx = q.x - h.x, dy = q.y - (h.y - 26); if (dx < -40 || dx > 360 || dy > 60) continue; const low = Math.abs(dy) < 34 + dx * 0.42 && dx > 14; if (low || dy < -80 && Math.abs(dx - -dy * 0.45) < 60) n[q.i] = (n[q.i] || 0) + dt; if (low) return Object.assign(out, { act: true, right: h.face < 0 }); if (dy < -80 && Math.abs(dx - -dy * 0.45) < 60) return Object.assign(out, { act: true, up: true, jump: true, right: h.face < 0 }); } return null; }

  function ride(S, p, st, info, dt) {
    const s = S.surf, out = {}; if (S.end) return out; if (!p.id) tell(st, p, info, 'sail', S.h[1].tool < 0.4 && s.u < Math.max(-0.6, s.curl + 0.4), 'Blow us along!', dt, 0.8); if (p.id === 1) { out.act = s.u + s.vu * 0.4 < Math.max(0.06, (s.curl || -1) + 0.42, MODES.ash.curl(s.s + 420) + 0.36); return out; } let v = null, best = 1e9; const x = s.X + s.s + s.u * 330; for (const q of S.items) { if (q.t || q.X === undefined || q.k !== 'bug') continue; const d = q.X - x; if (d > 10 && d < 420 && d < best) { best = d; v = q.y + 0.03; } } if (v === null) v = 0.45;
    for (const q of S.items) { if (q.k === 'bug' || q.X === undefined || q.hit) continue; const d = q.X - x; if (d < -90 || d > 330) continue; const H = 0.34; if (Math.abs(v - q.y) < H) v = q.y > 0.5 ? q.y - H : q.y + H; } const e = v - s.v - s.vv * 0.14; if (e > 0.04) out.jump = out.up = true; else if (e < -0.04) out.down = true; return out;
  }

  cpuBrain('ash', { noIdleStop: true, /* (it may be its turn at the winch while the person can only wait) */ think(st, p, o, dt, info) { const S = G.mst, h = S.h && S.h[p.id], oh = S.h && S.h[1 - p.id]; if (!h) return {}; if (S.part === 4) return ride(S, p, st, info, dt); if (h.out || h.stun || !h.g && h.hot > 0.9) { st.land = undefined; return {}; } return p.id === 0 ? pip(S, p, h, oh, st, info, dt) : bo(S, p, h, oh, st, info, dt); } });
})();
