/* Pip & Bo - Computer partner brain for 14-2 Pterodactyl Express (mode 'ptero', rebuilt Dec 2026). */
'use strict';

/* Pip flies Petra, Bo hangs from the vine. The pilot has a line to fly (the way through the open parts, the middle of the
   cave, a spot to hover at) and gives a wingbeat when the wings are up and she is under that line. He waits for lightning
   and jets, flies up a little when a rascal dashes (so that Bo's kick meets it), and lowers Bo to the chicks.
   The hanger keeps still, grabs the ring, kicks what comes near and brings melons to the hungry when it is on the way. */
(() => {
  const E = PTX, WAY = [[300, 1880], [700, 2090], [1000, 2160], [1180, 2120], [1550, 2060], [1900, 2160], [2250, 2255], [2620, 2140], [2820, 2090], [3160, 2110], [3420, 1950], [3990, 1990], [8700, 950], [9180, 930], [9420, 740], [9760, 760], [10150, 980], [10740, 1000], [10960, 580], [11330, 610], [11700, 850], [13000, 860], [13450, 910], [14100, 880], [14750, 860], [15400, 900], [15800, 850], [16180, 880], [19100, 330], [19600, 520], [20200, 760], [20850, 660], [21600, 670], [22420, 700]];
  const line = x => { let i = 1; while (i < WAY.length - 1 && WAY[i][0] < x) i++; const [a, b] = WAY[i - 1], [c, d] = WAY[i], u = clamp((x - a) / (c - a), 0, 1); return b + (d - b) * u; };
  const UP = [[2700, 18740], [2140, 18840], [1900, 18840], [1830, 18660], [1570, 18650], [1500, 18850], [1270, 18850], [1200, 18655], [960, 18660], [780, 18740], [0, 18750]];
  const upX = y => { let i = 1; while (i < UP.length - 1 && UP[i][0] > y) i++; const [a, b] = UP[i - 1], [c, d] = UP[i], u = clamp((a - y) / (a - c), 0, 1); return b + (d - b) * u; };
  const say = (st, p, text, gap = 8) => { if (G.time - (st.saidT === undefined ? -99 : st.saidT) < gap * (1 + (st.sayN || 0) * 0.3)) return; st.saidT = G.time; st.sayN = (st.sayN || 0) + 1; cpuSay(p, text, 1.8); };
  // a danger ahead that isn't safe to pass now: the place to wait in front of it, or null
  const closed = (m, x) => { for (const z of m.bolts) { const c = z.t % 4.4, d = z.x - x; if (d > 30 && d < 190 && x < 11300 && c > 1.9 && c < 4.35) return z.x - 124; } for (const j of m.jets) { const c = j.t % 3.7, d = j.x - x; if (d > 30 && d < 170 && c > 1.1 && c < 3.6 && m.P.y > j.y - 400) return j.x - 108; } return null; };
  cpuBrain('ptero', {
    noIdleStop: true, // (whoever hangs on the vine may just enjoy the ride for half a minute, and needs a pilot who stays awake)
    reset(st) { st.wait = 0; st.act = 0; st.long = false; },
    think(st, p, o, dt, info) {
      const m = info.mst, out = {}; if (!m || !m.P || info.intro || m.reset || m.lock > 0 || m.phase === 'land') return out;
      const q = m.P, b = m.B, held = CPU.last[p.id] || {}, person = !info.partnerCpu, slack = (1 - info.skill) * 0.05, R = m.ring; st.wait = Math.max(0, st.wait - dt);
      const wall = m.walls.find(w => w.R.length > 1 && w.x > q.x - 40 && w.x - q.x < 420), chick = m.chicks.filter(c => c.m === 'wait').sort((a, z) => a.x - z.x)[0];
      const foe = m.rascals.find(r => r.m === 'aim' && r.t > 0.4 || r.m === 'dash' && Math.sign(q.x - r.x) === -r.side), K = m.king, king = K.m === 'aim' && K.t > 0.55 / (1 + (3 - K.hp) * 0.16) || K.m === 'dash' && Math.sign(q.x - K.x) === -K.side ? K : null;
      if (p.id === 0) {
        // where she should be
        let tx = q.x + 200, ty = line(q.x + 60 + q.vx * 0.3), hover = false, dive = false, hard = false;
        const cave = q.x > 3985 && q.y > 1500 && q.x < 8330; if (cave) { const X = q.x + 70, f = Math.min(m.land.y(X), m.land.y(q.x)), r = Math.max(m.land.top(X), m.land.top(q.x)); ty = Math.max(r + 66, Math.min(f - b.L - 66, (r + f) / 2 - 40)); if (q.x > 7900) { tx = 8130; hover = true; } }
        if (q.x > 7880 && q.x < 8420 && q.y < 1500) { ty = 940; if (q.y < 1090) { tx = 8700; hover = false; } else { tx = 8130; hover = true; } }
        if (!R.open && q.x > 3300) { tx = R.x - 14; ty = R.y - 24 - b.L; hover = true; if (R.held) { ty = R.y - 260; hard = true; } }
        else if (cave && wall) { const near = wall.x - 47 - 27 - 24; if (q.x > near - 160) { tx = near; hover = true; ty = wall.y0 - 137 - b.L - 26; } }
        const wait = closed(m, q.x); if (wait !== null) { tx = wait; hover = true; }
        if (K.m !== 'away' && K.m !== 'gone' && K.m !== 'flee') { tx = 12350; hover = true; ty = 900; }
        if (foe || king) { const f = foe || king; if (f.y - q.y < b.L + 24) { ty = q.y - 90; hard = true; } }
        if (q.x > E.tunnel[0] - 40 && q.x < E.lavaIn && q.y > 800 && m.phase !== 'lake' && m.phase !== 'rise') { const X = q.x + 50, f = m.land.y(X); ty = f - 150; tx = q.x + 200; dive = q.y < f - 190 && q.x > 16280; }
        if (m.phase === 'lake') { if (chick) { tx = chick.x; ty = chick.y + 14 - 29 - b.L; hover = true; if (Math.abs(tx - q.x) < 26 && Math.abs(q.vx) < 40) tx = q.x; } else { tx = 18750; ty = 2350; hover = true; } }
        if (m.phase === 'rise') { tx = upX(q.y - 40); hover = true; ty = q.y - 200; hard = true; }
        if (person && !hover && b.hold === null) { const h = m.T.find(h => h.m === 'hang' && h.k !== 'glow' && h.x - q.x > -20 && h.x - q.x < 260 && m.fed < 5); if (h) ty = Math.min(ty, h.y - 34 - b.L); }
        // steer
        const d = tx - q.x, stop = q.vx * Math.abs(q.vx) / 900; if (hover) { const e = d - stop, band = st.rest ? 26 : 9; st.rest = Math.abs(e) <= band; if (!st.rest) out[e > 0 ? 'right' : 'left'] = true; } else out.right = true; // (once there she stays, and doesn't fidget)
        if (R.held) out.left = out.right = false;
        // beat: when the wings are up, and she is (or will soon be) under the line
        const low = q.y + q.vy * 0.16 > ty, up = q.bt > E.beat * 0.87 + slack; if (q.on || up && (hard || low)) { if (!held.act) out.act = true; }
        if (dive || q.y < ty - 210 && !hover && q.y > 0 && m.phase === 'fly') out.down = true; if (out.down && out.act) out.act = false;
        if (person) { if (R.held) say(m, p, 'Hold on tight!', 9); else if (wall && hover && Math.abs(d) < 40) say(m, p, 'Kick it!', 7); }
        return out;
      }
      // ---- Bo
      const press = () => { if (!held.act && st.wait <= 0) { out.act = true; st.wait = 0.2 + slack * 3; } };
      if (!R.open && q.x > 3300) { if (R.held) return out; const d = Math.hypot(R.x - b.x, R.y - b.y); if (d < 56) press(); else if (d < 460) { if (R.x - b.x > 14) out.right = true; else if (R.x - b.x < -14) out.left = true; if (Math.abs(R.x - b.x) < 50) { if (b.y < R.y - 20) out.down = true; else if (b.y > R.y + 24) out.jump = true; } } if (person && d > 62 && d < 460 && Math.abs(R.x - b.x) < 200) say(m, p, m.more > 20 && !st.long && (st.long = true) ? 'I will let out more vine!' : R.y - b.y > 64 ? 'Lower, please!' : R.y - b.y < -64 ? 'A bit higher!' : 'A little closer!', 5); return out; }
      if (b.hold && b.hold.k !== 'glow') { const f = m.mouths.find(f => !f.fed && Math.abs(f.x - b.x) < 420); if (f) { const h = f.y - 22 - b.hold.y, vy = clamp(b.vy, -420, 420), T1 = h > 0 ? (-vy + Math.sqrt(vy * vy + 1800 * h)) / 900 : 0, X = b.hold.x + clamp(b.vx * 1.12, -620, 620) * T1; if (h > -30 && Math.abs(X - f.x) < 30) press(); } else if (q.x > 4000 && q.x < 13000 || m.phase !== 'fly') press(); }
      const fight = foe || king; if (fight) { if (b.hold) { press(); return out; } const d = Math.hypot(fight.x - b.x, fight.y - b.y), v = Math.hypot(fight.vx - b.vx, fight.vy); if (d - v * 0.09 < E.kickR + (king ? 34 : 16) && b.cd <= 0 && !held.act) out.act = true; if (Math.abs(b.th) > 0.3) out[b.th > 0 ? 'left' : 'right'] = true; return out; }
      const w = wall; if (w && w.x - b.x < 240) { const r = w.R.reduce((a, z) => (Math.abs(z.y - b.y) < Math.abs(a.y - b.y) ? z : a)); if (b.hold) { press(); return out; } if (Math.hypot(w.x - b.x, r.y - b.y) < E.kickR + 47 - 5) { if (b.cd <= 0) press(); } else if (w.x - b.x < 170) out[b.om > 0.1 || Math.abs(b.om) < 0.1 && b.th < 0 ? 'right' : 'left'] = true; return out; }
      const bomb = m.bombs.find(z => !z.off && z.t > 0.5 && Math.hypot(z.x - b.x, z.y - b.y) < E.kickR + 34); if (bomb && b.cd <= 0 && !b.hold) { press(); return out; }
      if (m.phase === 'lake' && chick) { const c = chick; if (Math.abs(c.x - b.x) < 60 && c.y - b.y > 40) out.down = true; if (Math.abs(b.om) > 0.35) out[b.om > 0 ? 'left' : 'right'] = true; if (person && Math.abs(c.x - q.x) < 160 && b.y < c.y - 90) say(m, p, 'Lower, please!', 8); return out; }
      if (!b.hold && m.fed < 5) { const h = m.T.find(h => h.m === 'hang' && h.k !== 'glow' && Math.hypot(h.x - b.x, h.y - b.y - 8) < 44); if (h) press(); }
      // hang quietly, on a middling vine
      if (b.L > E.L0 + 8) out.jump = true; else if (b.L < E.L0 - 8 && m.phase !== 'rise') out.down = true; if (Math.abs(b.om) > 1.1) out[b.om > 0 ? 'left' : 'right'] = true; return out;
    },
  });
})();
