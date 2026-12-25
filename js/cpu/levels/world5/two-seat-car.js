/* Pip & Bo - Computer partner: two seat car. */
'use strict';

(() => {
  /* 5-1 Two-Seat Car (the road trip, js/levels/world5/two-seat-car.js): Pip steers and honks, Bo has the pedals and turbo.
     Steering: looks at a dozen places across the road (px right of its middle) and picks the one that costs least: near
       our own lane, away from cars, animals, rocks and bales where they will be when we get there, towards snacks. Then it
       points the nose at that place a little way ahead, with the one of the 8 directions that turns it the right way.
     Honks at animals on the road, slow cars and gulls.
     Pedals: a speed for the bends ahead, for what is in front of the nose, for the stops; pumps the pedal when the brakes
       are gone; keeps the car in the middle of the tipping deck; turbo at the bridge and on long clear roads.
     With a person at the wheel the pedals mind where the nose points; with a person who does nothing they stop the car. */
  const wrap = a => tripWrap(a), S = (t, d) => tripS(t, d);
  const DIRS = Array.from({ length: 8 }, (_, k) => ({ a: wrap(k * Math.PI / 4), x: Math.round(Math.cos(k * Math.PI / 4)), y: Math.round(Math.sin(k * Math.PI / 4)) }));
  const say = (Q, p, key, str) => { if (!Q[key]) { Q[key] = 1; cpuSay(p, str); } };

  // everything ahead that could be hit: { ds: px ahead now, l, w: half its width, vs: how fast it comes towards us }
  function hazards(m, c) {
    const L = [], near = 420, fast = Math.max(60, Math.abs(c.v));
    for (const v of m.cars) if (v.on && !v.gone) { if (v.cross) { const q = tripAt(v.cross.s), ds = v.cross.s - c.s; if (ds > -30 && ds < 260 && !(ds < 74 && v.v < 25)) { // (on the crossroads already and they wait for us: go)
      const t = ds / fast, y = v.u + v.v * t; if (Math.abs(y) < 150) L.push({ ds, l: 0, w: 200, vs: 0, cross: 1 }); } continue; } const ds = v.s - c.s; if (ds > -50 && ds < near + 200) L.push({ ds, l: v.l, w: 34 + (v.long ? 4 : 0), vs: v.dir < 0 ? v.v : -v.v, len: v.long ? 62 : 32 }); }
    for (const b of m.mobs) if (b.go && !b.done && Math.abs(b.s - c.s) < near) for (const a of b.list) if (a.x !== undefined && Math.abs(a.l) < 130) { const t = Math.max(0, (b.s + a.ds - c.s) / fast); L.push({ ds: b.s + a.ds - c.s, l: a.l - b.side * b.v * Math.min(t, 1.2) * (b.run > 0 ? 3.4 : 1), w: 28, vs: 0, mob: 1 }); }
    for (const r of m.rocks) if (r.t >= 0 && !r.gone) { const n = tripAt(r.s), ds = r.s - c.s, t = Math.max(0, ds / fast); if (ds > -30 && ds < near) L.push({ ds, l: (r.y + r.v * t - n.y) * Math.sign(Math.cos(n.a)), w: 48, vs: 0, rock: 1 }); }
    for (const b of m.bales) if (!b.gone) L.push({ ds: b.s - c.s, l: b.l, w: 32, vs: b.v });
    return L;
  }
  const lane = (m, c) => { const w = tripAt(c.s + 80).hw; if (m.brk === 'gone') return clamp(tripAt(c.s + 170).k * 5200, -30, 30); if (c.s > S('bridge', -500) && c.s < S('bridgeEnd', 60)) return 0; return w > 90 ? 30 : w > 56 ? 20 : 23; };
  function pick(m, c, H) {
    const e = tripAt(c.s + 60), max = e.hw + (m.brk === 'gone' ? 2 : 10), base = lane(m, c), v = Math.max(80, Math.abs(c.v)); let best = base, bc = 1e9; const stop = m.stops.find(q => !q.done && q.s - c.s < 300 && q.s > c.s - 40); if (stop) return stop.l;
    for (let l = -max; l <= max; l += 11) {
      let cost = Math.abs(l - base) * (l < -8 && m.brk !== 'gone' ? 0.03 : 0.012) + Math.abs(l - c.l) * 0.008 + (Math.abs(l) > e.hw - 12 ? 0.6 : 0);
      for (const h of H) { if (h.ds < -40 || h.cross) continue; const t = Math.max(0, h.ds) / Math.max(40, v + h.vs), reach = Math.abs(l - c.l) / Math.max(50, v * 0.55); if (t > 2.6 || (h.vs < 0 && v + h.vs < 25)) continue; const gap = h.w + 7 - Math.abs(l - h.l); if (gap > 0) cost += (2 + gap * 0.1) * (1.15 - t / 2.8) * 2.2; else if (t < reach && (h.l - l) * (h.l - c.l) < 0) cost += 2.5; }
      for (const q of m.snacks) if (!q.got && q.z < 20) { const ds = q.s - c.s; if (ds > 26 && ds < 300 && Math.abs(q.l) < e.hw + 34) { const d = Math.abs(q.l - l); if (d < 20) cost -= (0.55 - ds / 900) * (1 - d / 26) * (q.kind === 9 ? 2 : 1); } }
      if (cost < bc) { bc = cost; best = l; }
    }
    return best;
  }
  function wheel(Q, p, m, c, info, out) {
    const H = hazards(m, c), F = m.ferry; Q.l = Q.l === undefined ? c.l : Q.l; Q.t = (Q.t || 0) - info.dt; if (Q.t <= 0) { Q.t = 0.1; Q.want = pick(m, c, H); } Q.l += clamp((Q.want || 0) - Q.l, -190 * info.dt, 190 * info.dt);
    let aim; const look = 58 + Math.abs(c.v) * 0.3; if (c.s > S('camp', -240)) aim = { x: m.park.x, y: m.park.y }; else if (F.state === 'wait' && c.s > S('pier', 40)) aim = { x: 8430, y: c.y + 90 }; else aim = tripPos(c.s + look, Q.l); if (F.state === 'sail') aim = { x: 8430, y: c.y + 120 };
    if (Math.hypot(aim.x - c.x, aim.y - c.y) < 30) return; const ta = Math.atan2(aim.y - c.y, aim.x - c.x), d = wrap(ta - c.a);
    if (Math.abs(d) > 0.035) { let b = null, bd = 9; for (const q of DIRS) { const e = wrap(q.a - c.a); if (Math.sign(e) !== Math.sign(d) || Math.abs(e) < 0.02) continue; const k = Math.abs(wrap(q.a - ta)); if (k < bd) { bd = k; b = q; } } if (b) { out.left = b.x < 0; out.right = b.x > 0; out.up = b.y < 0; out.down = b.y > 0; } }
    // the horn
    const beasts = m.mobs.some(b => b.go && !b.done && b.run <= 0 && b.s > c.s - 20 && b.s - c.s < 240 && b.list.some(a => Math.abs(a.l || 999) < 110)), slow = m.cars.some(v => v.on && !v.gone && v.dir > 0 && !v.cross && v.pull <= 0 && v.s > c.s && v.s - c.s < 160 && Math.abs(v.l - c.l) < 40) || Math.abs(c.v) < 30 && m.cars.some(v => v.on && !v.gone && v.dir < 0 && !v.cross && !(v.aside > 0) && v.s > c.s && v.s - c.s < 130 && Math.abs(v.l - c.l) < 34), gull = m.gulls.some(g => g.t > 0.8 && !g.off);
    if ((beasts || slow || gull) && cpuFor(Q, 'honk', true, info.dt) > 0.25 * (1.4 - info.skill)) { if (m.honkT <= 0) out.act = 'tap'; } else if (!(beasts || slow || gull)) cpuFor(Q, 'honk', false, info.dt);
    // the person is on the gas, but the car stands against something: only they can back out
    if (Q.mx === undefined || Math.hypot(c.x - Q.mx, c.y - Q.my) > 26) { Q.mx = c.x; Q.my = c.y; Q.wedge = 0; } else Q.wedge += info.dt;
    if (!info.partnerCpu && Q.wedge > 3 && m.t > 5 && info.partnerIdle < 1 && G.players[1 - p.id].input.up && F.state !== 'sail' && !(F.state === 'wait' && c.s > S('pier', -60)) && !m.gates.some(g => !g.open && Math.abs(g.s - c.s) < 60)) say(Q, p, 'back' + Math.floor(m.t / 9), 'Back up a bit!');
    if (!info.partnerCpu) { if (m.t > 3 && Math.abs(c.v) < 4 && info.partnerIdle > 4 && F.state !== 'sail' && !m.parked) say(Q, p, 'go' + Math.floor(m.t / 12), 'Hit the gas!'); if (m.brk === 'gone') say(Q, p, 'pump', 'Pump the pedal!'); if (m.bell && !m.landed && m.fuel > 0.3) say(Q, p, 'turbo', 'Turbo! Now!'); if (F.state === 'wait' && c.s > S('pier')) say(Q, p, 'park', 'Stop on the ferry'); }
  }
  // does the car leave the road if nobody turns the wheel?
  function leaves(c) { for (const d of [50, 90, 130 + Math.abs(c.v) * 0.25]) { const x = c.x + Math.cos(c.a) * d, y = c.y + Math.sin(c.a) * d, n = tripNear(x, y, c.i); if (Math.abs(n.l) > n.hw + 14 && Math.abs(n.l) > Math.abs(c.l) + 5) return true; } return false; }
  function pedals(Q, p, m, c, info, out) {
    const F = m.ferry, H = hazards(m, c), nose = wrap(c.a - tripAt(c.s + 30).a), human = !info.partnerCpu; let vT = 236;
    // the deck: roll back to its middle
    if (F.state === 'sail') { const dy = c.y - F.y, want = clamp(-dy * 1.6 - F.pitch * 0.25, -70, 70) * Math.sign(Math.sin(c.a) || 1); if (Math.abs(dy) < 16 && Math.abs(c.v) < 9) { out.down = true; if (Math.abs(F.pitch) > 40) out.up = false; } else if (c.v < want - 7) out.up = true; else if (c.v > want + 7) out.down = true; if (c.v < 1 && out.down && want > -8) out.down = Math.abs(c.v) < 1 ? true : out.down; return; }
    if (F.state === 'wait' && c.y > F.y + 90 && c.s > S('pier') && c.sink <= 0) { out.down = true; return; } // too far: back onto the deck
    // bends
    for (let d = 40; d < 60 + Math.abs(c.v) * 1.1; d += 30) { const k = Math.abs(tripAt(c.s + d).k); if (k > 0.0025) vT = Math.min(vT, Math.max(120, 1.5 / k)); }
    // what is in front of the nose
    for (const h of H) { const t = h.ds / Math.max(40, Math.abs(c.v) + Math.max(0, h.vs)); if (h.ds < 8 || t > 1.5) continue; if (h.cross) { vT = Math.min(vT, Math.sqrt(Math.max(0, h.ds - 74) * 700)); continue; } if (Math.abs(h.l - (human ? c.l + Math.sin(nose) * h.ds : c.l * 0.5 + (Q.l === undefined ? c.l : c.l) * 0.5)) > h.w - 2) continue; const gap = h.ds - (h.len || 14) - 40; vT = Math.min(vT, Math.max(h.vs < 0 ? -h.vs * 0.95 : 0, Math.sqrt(Math.max(0, gap) * 620)) + (h.vs > 0 ? 40 : 0)); if (h.vs > 0 && gap < 60) vT = Math.min(vT, 60); }
    for (const L of m.lights) { const d = L.s - c.s; if ((L.red || L.amber) && d > 96 && d < 330) vT = Math.min(vT, Math.sqrt(Math.max(0, d - 104) * 560)); }
    if (vT < 20 && Math.abs(c.v) < 5 && H.some(h => h.ds > 0 && h.ds < 110 && !h.cross && !h.mob)) { Q.jam = (Q.jam || 0) + info.dt; if (Q.jam > 1) vT = 45; if (human && Q.jam > 1.4) say(Q, p, 'round' + Math.floor(m.t / 12), 'Steer round it!'); } else if (vT > 60) Q.jam = 0;
    const st = m.stops.find(q => !q.done); if (st) { const d = st.s - c.s; if (d < 320) vT = Math.min(vT, d > 6 ? Math.max(24, Math.sqrt(d * 420)) : 0); } if (F.state === 'wait' && c.s > S('pier', -200)) { const d = F.y - c.y; vT = Math.min(vT, d > 5 ? Math.max(24, Math.sqrt(d * 380)) : 0); }
    if (c.s > S('camp', -420)) { const d = Math.hypot(m.park.x - c.x, m.park.y - c.y); vT = Math.min(vT, d > 16 ? Math.max(26, Math.sqrt(d * 330)) : 0); }
    if (Math.abs(nose) > 0.7) vT = Math.min(vT, Math.abs(nose) > 1.3 ? 55 : 110); else if (human && Math.sign(nose) === Math.sign(c.l) && Math.abs(c.l) > tripAt(c.s).hw - 14 && Math.abs(nose) > 0.12) vT = Math.min(vT, 120);
    // nobody at the wheel, and straight on leads off the road: wait for them (with nothing to steer round they may sit still)
    // (beside the road with the nose towards it: straight on is right, no need to wait for the wheel)
    const home = Math.abs(c.l) > tripAt(c.s).hw - 10 && Math.abs(nose) > 0.15 && Math.sign(nose) !== Math.sign(c.l); if (home) vT = Math.min(vT, 110);
    if (human && info.partnerIdle > 2 && !home && leaves(c)) { vT = 0; if (m.t > 4 && Math.abs(c.v) < 4) say(Q, p, 'st' + Math.floor(m.t / 14), 'You steer!'); }
    if (m.brk === 'gone') { Q.pump = (Q.pump || 0) - info.dt; const bend = [90, 150, 210, 270].some(d => Math.abs(tripAt(c.s + d).k) > 0.0036), lim = Math.min(bend ? 215 : 292, vT < 200 ? 170 : 999); if (c.v > lim && Q.pump <= 0) { out.down = 'tap'; Q.pump = 0.2 + 0.12 * (1 - info.skill); Q.hold = 0.07; } else if ((Q.hold = (Q.hold || 0) - info.dt) > 0) out.down = true; return; }
    const b0 = S('bridge'), toB = b0 - c.s; if (m.bell && !m.landed) { vT = 390; if (toB < 390 && toB > 0 && c.boost <= 0 && m.fuel >= TRIP.turboUse && Math.abs(nose) < 0.35) out.act = 'tap'; }
    else if (m.fuel > 0.72 && c.boost <= 0 && vT > 230 && c.v > 200 && c.s < S('bridge', -1500) && c.s > 500 && Math.abs(nose) < 0.12 && !H.some(h => h.ds > 0 && h.ds < 560) && [150, 300, 450].every(d => Math.abs(tripAt(c.s + d).k) < 0.0016) && !(st && st.s - c.s < 900) && c.s < S('snap', -900)) out.act = 'tap';
    if (c.boost > 0 && vT > 200) vT = 400;
    if (c.v < vT - 8) out.up = true; else if (c.v > vT + 14 || (vT <= 0 && c.v > 1)) out.down = true;
    // nose against something: back off a little, then forward again (backing off counted as stuck too: with a wall behind it never ended)
    if (cpuFor(Q, 'stuck', !(Q.back > 0) && vT > 60 && Math.abs(c.v) < 8 && !m.gates.some(g => !g.open && Math.abs(g.s - c.s) < 60), info.dt) > 1.6) Q.back = 0.8;
    // wedged between cars: on the gas, but no way made for a while. Back out, further every time it happens again
    if (Q.mx === undefined || Math.hypot(c.x - Q.mx, c.y - Q.my) > 26) { Q.mx = c.x; Q.my = c.y; Q.wedge = 0; } if (c.s > (Q.far || 0) + 80) { Q.far = c.s; Q.wedged = 0; }
    if (out.up && m.t > 4 && F.state !== 'sail' && !m.gates.some(g => !g.open && Math.abs(g.s - c.s) < 60) && (Q.wedge = (Q.wedge || 0) + info.dt) > 2.6) { Q.wedge = 0; Q.wedged = (Q.wedged || 0) + 1; Q.back = Math.min(2.2, 0.8 + Q.wedged * 0.35); }
    if ((Q.back = (Q.back || 0) - info.dt) > 0) { out.up = false; out.down = true; } if (vT <= 0 && c.v <= 1) out.down = false;
  }
  cpuBrain('car', {
    bubbleHidden: true,
    bubblePos(p) { const c = G.mst && G.mst.car; return c ? { x: c.x + (p.id ? 14 : -14), y: c.y - 44 - (c.z || 0) } : null; },
    think(Q, p, o, dt, info) { const m = info.mst, out = {}, c = m && m.car; if (!c || m.parked || c.sink > 0) return out; info.dt = dt; if (p.id === 0) wheel(Q, p, m, c, info, out); else pedals(Q, p, m, c, info, out); return out; },
  });
})();
