/* Pip & Bo - Computer player: 2-4 Crown Keep. */
'use strict';

(() => {
  /* It plays against you. It sees you a moment late (longer on easy), and thinks in this order:
     - trouble about to land where it stands (G.mst.zones, the same marks the picture shows): step out of the way. Easy often
       notices too late.
     - fire on its way: hop over it.
     - the crown is loose: run to where it comes down, and jump for it when it is overhead.
     - it wears the crown: keep away. It picks the spot that is far from you and not under you, and uses what the crown can
       do: floats off (Feather), jumps again in the air (Rocket), steers its hops away (Frog).
     - you wear it: get level with you, jump at you and slam (▼) when it is over your head.
     Movers (chandeliers, barrels, the wheel) are not on its map: it uses them when it lands on one and hops off again. */
  const SK = s => ({ lag: Math.max(0.14, 0.44 - 0.3 * s), aim: 46 * (1 - s) + 4, plan: 1.3 - 0.7 * s, dawdle: Math.max(0, 1.2 * (0.9 - s)), sloppy: 40 + 320 * (1 - s) * (1 - s), wary: s < 0.5 ? 0.45 : s < 0.9 ? 0.8 : 0.96 });
  const M = () => MODES.crownkeep, cx = cpuCx, feet = cpuFeet;
  const spots = st => { const g = G.level.grid, key = G.match.round + '|' + G.mst.r + '|' + (G.mst.roof ? G.mst.roof.burnt.length : 0); if (st.spots && st.spots.key === key) return st.spots; const L = []; for (let y = 2; y < CROWN.rows - 1; y++) for (let x = 0; x < CROWN.cols; x++) if (g[y][x] === '.' && g[y - 1][x] === '.' && (g[y + 1][x] === '#' || g[y + 1][x] === '=')) L.push({ x: x * T + 15, feet: (y + 1) * T }); L.key = key; return (st.spots = L); };
  const inZone = (z, x, f) => x > z.x0 - 16 && x < z.x1 + 16 && f > z.y0 + 2 && f < z.y1 + 24;

  cpuBrain('crownkeep', {
    noIdleStop: true,   // (an opponent that waits for somebody who presses nothing lets them win rounds with a crown that fell on their head)
    reset(st) { st.round = -1; },
    think(st, p, o, dt, info) {
      // you stand in its way on a narrow plank: it hops over you instead of leaning on you
      const out = this.plan(st, p, o, dt, info), d = o.x - p.x, block = p.grounded && o.alive && Math.abs(d) < PW + 4 && Math.abs(o.y - p.y) < 12 && Math.abs(p.x - st.px) < 0.3 && (d > 0 ? out.right : out.left); st.px = p.x; st.push = block ? (st.push || 0) + dt : 0;
      if (st.push > 0.3) out.jump = !CPU.last[p.id].jump; return out;
    },
    plan(st, p, o, dt, info) {
      const out = {}, g = G.mst, c = g.cr; if (!c || !p.alive || info.intro) return out;
      if (st.round !== G.match.history.length) { st.round = G.match.history.length; Object.assign(st, { spot: null, plan: 0, hes: 0, go: 0.12 + Math.random() * 0.25, fly: false, aimX: 0, nav: null, seen: new Map(), said: 0, goal: null, goalT: 0, push: 0, lost: 0, lostQ: null, ride: null, rideT: 0, calm: 0 }); cpuLagReset(st, 'o'); }
      if (info.frozen) return out; st.go -= dt; if (st.go > 0) return out;
      const sk = SK(info.skill), k = g.room.crown, mine = c.by === p.id, me = cx(p), mf = feet(p), opt = { tol: 6, c0: 0, c1: CROWN.cols - 1, r0: 0, r1: CROWN.rows - 1, run: mine ? k.run : 1, jump: mine ? k.jump : 1 };
      if (g.r === 0) opt.pads = this.pads || (this.pads = new Map(CROWN.rooms[0].pads.map(([x, y, v]) => [y * CROWN.cols + x, v])));
      if (g.cellar) { const y = g.cellar.warn || g.cellar.up > 0 ? 425 : 582; opt.avoid = (tx, ty) => (ty + 1) * T > y; opt.key = 's' + y; }
      // the suits of armour: only those coming at it count. While they pass it keeps to the planks above them, and then goes on
      const march = g.hall && g.zones.find(z => z.x1 - z.x0 > 900), Q = g.hall, near = march && (Q.horn > 0 ? [Q.dir > 0 ? 34 : 1132] : Q.knights.map(k => k.m.x)).some(x => { const d = (me - x - 17) * Q.dir; return d > -70 && d < 290; }); if (near && st.seen.get(march) && !(p.grounded && mf > 520)) { opt.avoid = (tx, ty) => (ty + 1) * T > 520; opt.key = 'march'; }
      const s = cpuLag(st, 'o', { x: cx(o), f: feet(o), vx: o.vx, vy: o.vy, g: o.grounded, alive: o.alive }, sk.lag), ox = s.x + s.vx * sk.lag * 0.7, of = s.f, dx = ox - me, dy = of - mf, press = () => !CPU.last[p.id].jump;
      if (p.stun > 0) return out; if (st.hes > 0) { st.hes -= dt; return out; } if (p.grounded && cpuChance(sk.dawdle, dt)) st.hes = 0.25 + Math.random() * 0.45;
      const nav = (x, f, now) => {
        // while it takes a run-up it stays with the place it set out for: a new one at every step (you float about, the crown rocks) and it walked off the edge without the jump, time and again
        const N = st.nav, run = !now && N && N.cur && N.cur.kind === 'run' && p.grounded && st.goal && (st.goalT += dt) < 1.2; if (run) { x = st.goal.x; f = st.goal.f; } else { st.goal = { x, f }; st.goalT = 0; }
        // the drawbridge is a hole on its map: off it on the side where it is going, or to the very spot on it
        if (p.onMover && p.onMover.kind === 'bridge') { cpuSteer(out, p, f > 540 && x > 505 && x < 695 ? x : (Math.abs(x - 600) > 30 ? x > 600 : me >= 600) ? 716 : 484, 4); return out; }
        if (p.onMover && !p.tileGround) { if (f > mf + 40 && p.onMover.thin) { out.down = true; return out; } cpuSteer(out, p, x, 4); if (f < mf - 30 || Math.abs(x - me) > 40) out.jump = press(); return out; }
        // no way there just now (the dragon has burnt the planks between): as near as it gets, ready to climb when they are back
        st.lost = (st.lost || 0) - dt; if (st.lost > 0 && st.lostQ) return Object.assign(out, cpuNav(st, p, st.lostQ.x, st.lostQ.feet, opt)); const r = Object.assign(out, cpuNav(st, p, x, f, opt));
        if (st.nav.status === 'noPath' && p.grounded) { const v = q => Math.abs(q.x - x) + Math.abs(q.feet - f) * 1.8, L = spots(st).filter((q, i) => i % 3 === 0 && !(opt.avoid && opt.avoid(0, q.feet / T - 1))).sort((a, b) => v(a) - v(b)); st.lost = 0.8; const ok = []; for (const q of L) if (cpuNavReach(p, q.x, q.feet, opt) < Infinity && ok.push(q) > 5) break; const far = ok.filter(q => Math.abs(q.x - me) > 40); st.lostQ = Math.abs((ok[0] || p).x - me) < 60 && far.length ? far[(Math.random() * far.length) | 0] : ok[0] || null; } return r; }; // (once there it paces up and down)
      const frog = mine && k.kind === 'frog';

      // trouble coming here
      for (const z of g.zones) {
        if (!inZone(z, me, mf) && !inZone(z, me + p.vx * 0.25, mf)) continue; if (!st.seen.has(z)) st.seen.set(z, Math.random() < sk.wary); if (!st.seen.get(z) || z.t0 - z.t < sk.lag || (z === march && !near)) continue;
        if (z.x1 - z.x0 < 300) { const d = me < (z.x0 + z.x1) / 2 ? -1 : 1, wall = d < 0 ? z.x0 < 60 : z.x1 > 1140; out.left = wall ? d > 0 : d < 0; out.right = !out.left; if (p.grounded && z.t < 0.18) out.jump = press(); return out; }
        if (frog) break; const free = spots(st).filter(q => !inZone(z, q.x, q.feet)), b = free.reduce((a, q) => { const v = Math.abs(q.x - me) + Math.abs(q.feet - mf) * 1.4 + (q.feet > mf ? 0 : 20); return !a || v < a.v ? { q, v } : a; }, null); if (b) { if (!p.grounded && p.vy > 0 && k.kind === 'rocket' && mine && g.boost[p.id]) out.jump = press(); return nav(b.q.x, b.q.feet, true); }
      }
      // fire on the way: over it
      if (!mine && p.grounded && g.fires.length) { const d = Math.sign(p.vx), f = g.fires.find(q => Math.abs(q.y - mf) < 8 && (q.x - me) * d > 0 && Math.abs(q.x - me) < 48); if (f && !st.seen.has(f)) st.seen.set(f, Math.random() < sk.wary); if (f && st.seen.get(f)) { out.left = d < 0; out.right = d > 0; out.jump = press(); return out; } }
      // the crown is loose
      if (c.by === null) {
        // it rides on a mover (a plank of the wheel, a chandelier, a barrel) or floats on the slime: wait at the best place beside it and jump across
        const ride = c.fly > 0 ? null : Movers.list.find(m => !m.off && c.x > m.x - 2 && c.x < m.x + m.w + 2 && Math.abs(c.y + 9 - m.y) < 7) || (g.cellar && g.cellar.y < 575 && c.y > g.cellar.y - 16 ? g.cellar : null);
        if (ride && p.onMover !== ride) {
          st.rideT = (st.rideT || 0) - dt; if (!st.ride || st.rideT <= 0) { st.rideT = 0.45; const v = q => Math.abs(q.x - c.x) + Math.abs(q.feet - c.y) * 0.5 + (q.feet > c.y + 104 ? 420 : 0) + Math.hypot(q.x - me, q.feet - mf) * 0.12; st.ride = spots(st).filter(q => !opt.avoid || !opt.avoid(0, q.feet / T - 1)).reduce((a, q) => (!a || v(q) < v(a) ? q : a), null); }
          const up = mf - c.y - 9; if (!p.grounded && Math.abs(c.x - me) < 190 && up < 110) { cpuSeek(out, p, c.x, 4); out.jump = p.vy < 0; return out; }
          if (p.grounded && Math.abs(c.x - me) < 118 - Math.max(0, up) * 0.35 && up < 88 && up > -260) { cpuSteer(out, p, c.x, 2); out.jump = press(); return out; } if (st.ride) return nav(st.ride.x, st.ride.feet);
        }
        const x = c.fly > 0 ? g.room.at[0] : clamp(c.x + c.vx * 0.25, 40, 1160), f = M().under(x, Math.max(c.y, 90)); st.fly = false; if (Math.abs(c.x - me) < 34 && c.y < mf - 40 && c.y > mf - 130 && p.grounded && c.vy > -50) { out.jump = press(); cpuSteer(out, p, c.x, 4); return out; }
        if (!p.grounded && Math.abs(c.x - me) < 90 && Math.abs(c.y - mf) < 120) { cpuSeek(out, p, c.x, 4); out.jump = p.vy < 0; return out; } return nav(x, f);
      }
      // it is mine: away!
      if (mine) {
        if (!st.said && Math.random() < 0.4) cpuSay(p, ['Catch me!', 'All mine!', 'Bow down!'][(Math.random() * 3) | 0]); st.said = 1; const d = Math.hypot(dx, dy); let dir = me > ox ? 1 : -1; if ((dir > 0 && me > 1110) || (dir < 0 && me < 90)) dir = -dir;
        st.plan -= dt; if (!st.spot || st.plan <= 0 || Math.hypot(st.spot.x - ox, st.spot.feet - of) < 150) {
          st.plan = sk.plan; let bs = -1e9; for (const q of spots(st)) { if (opt.avoid && opt.avoid(0, q.feet / T - 1)) continue; const away = Math.min(520, Math.hypot(q.x - ox, (q.feet - of) * 1.3)), trip = Math.hypot(q.x - me, (q.feet - mf) * 1.5), under = q.feet > of + 20 && Math.abs(q.x - ox) < 130 ? 220 : 0, past = Math.sign(q.x - me) === Math.sign(dx) && Math.abs(dx) < Math.abs(q.x - me) && Math.abs(dy) < 60 ? 160 : 0, hot = g.zones.some(z => inZone(z, q.x, q.feet)) ? 300 : 0, v = away - 0.42 * trip - under - past - hot + Math.random() * sk.sloppy; if (v > bs) { bs = v; st.spot = q; } }
        }
        if (frog) { const w = d < 170 ? me + dir * 90 : st.spot.x; cpuSteer(out, p, w, 8); if (g.cellar && opt.avoid && mf > 430 && g.cellar.up > 0) cpuSteer(out, p, [360, 600, 810].reduce((a, q) => (Math.abs(q - me) < Math.abs(a - me) ? q : a)), 6); return out; }
        // nobody comes: don't stand there like a post, stroll to another place
        st.calm = p.grounded && Math.abs(p.vx) < 30 ? (st.calm || 0) + dt : 0; if (st.calm > 1.1 && d > 190) { st.calm = 0; const L = spots(st).filter(q => Math.abs(q.x - me) > 60 && Math.hypot(q.x - me, q.feet - mf) < 330 && Math.hypot(q.x - ox, q.feet - of) > 230 && !g.zones.some(z => inZone(z, q.x, q.feet)) && !(opt.avoid && opt.avoid(0, q.feet / T - 1))); if (L.length) { st.spot = L[(Math.random() * L.length) | 0]; st.plan = 1.6; } }
        const near = s.alive && d < 140 && (dy < -16 || !s.g);
        if (!p.grounded && k.kind === 'rocket' && g.boost[p.id] && p.vy > -120 && (d < 150 || (st.spot && st.spot.feet < mf - 40)) && Math.random() < 0.2 * info.skill) out.jump = press();
        if (near) { out.left = dir < 0; out.right = dir > 0; if (k.kind === 'feather' && p.vy > 0 && !p.grounded) out.jump = true; else if (p.grounded && Math.abs(dy) < 40 && Math.abs(dx) < 70 && s.g) out.jump = press(); else if (!p.grounded && p.vy < 0) out.jump = true; st.spot = null; return out; }
        const r = nav(st.spot.x, st.spot.feet); if (k.kind === 'feather' && !p.grounded && p.vy > 0 && d < 260 && mf < st.spot.feet - 20) r.jump = true; return r;
      }
      st.said = 0;
      // they wear it: get over them and come down hard
      if (!s.alive) return nav(600, 210); const safe = c.inv > 0.12 || o.stompSafe > 0;
      if (!p.grounded) {
        const t = clamp((dy - PH) / 620, 0, 0.6), tx = ox + s.vx * t * 0.8 + st.aimX; if (dy > 34 && dy < 330 && Math.abs(tx - me) < 13 + 12 * info.skill && p.vy > -160 && !safe) { if (!g.slam[p.id]) { if (!CPU.last[p.id].down) out.down = true; } cpuSeek(out, p, tx, 3); return out; }
        if (st.fly || (dy > 30 && Math.abs(dx) < 60 + dy * 0.5)) { cpuSeek(out, p, tx, 3); out.jump = p.vy < 0 && st.fly; return out; } return nav(ox, of);
      }
      st.fly = false; const f = s.g ? of : M().under(ox, of); if (Math.abs(f - mf) > 45 || Math.abs(dx) > 170) return nav(ox, f);
      if (safe) { cpuSteer(out, p, ox - Math.sign(dx) * 80, 8); return out; } cpuSteer(out, p, ox, 2); if (Math.abs(dx) < 60 + Math.abs(p.vx) * 0.24 - Math.sign(dx) * s.vx * 0.25) { out.jump = press(); st.fly = out.jump; st.aimX = (Math.random() * 2 - 1) * sk.aim; } return out;
    },
  });
})();
