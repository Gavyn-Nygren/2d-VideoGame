/* Pip & Bo - Computer partner brain for 21-1 Hot Air Balloon Climb. */
'use strict';

(() => {
  /* How the computer plays Hot Air Balloon Climb (MODES.balloon)
     It does what the other one is not doing. Two computers: Pip burns, Bo steers. With a person it watches who really burns
     (stands in the middle AND holds the action): while the person does, it steers; when nobody has for a moment, it burns.
     The moment is another one each time and grows, or two who make way for each other would do it in step for ever.
       STEER  stand left or right of the middle, further out the more push is needed, toward BL.lane, away from a glowing
              lightning strip or out of a comet's way. Tears and geese on the way: sew, shoo.
       BURN   hold the action in the middle; only hover while there is rock over the bag. Held up under rock because nobody
              steers, it steers a little itself while the bag is warm.
     When she is torn open each takes a side, then the burner is lit. At the harbour each takes an end. A tear, the burner or
     a goose that the person only looks at is its own job after a moment.
     walk() goes to a place on the deck and stops there: it never brakes with the other key and does not follow small changes,
     so nobody trembles. */
  const M = () => MODES.balloon;
  const rel = (s, p) => cpuCx(p) - s.x;
  // is there rock over the bag within `far` px?
  function roof(s, far) { const top = BL.gy - s.alt - 285; for (const rk of s.rocks) { const r = rk[0], b = rk[1].y + rk[1].h; if (b < top + 200 && b > top - far && s.x + BL.bagR + 26 > r.x && s.x - BL.bagR - 26 < r.x + r.w) return true; const dy = BL.gy - s.alt; if (r.y < dy + 10 && b > dy - 150 - far * 0.6 && b < dy + 10 && s.x + BL.half + 8 > r.x && s.x - BL.half - 8 < r.x + r.w) return true; } return false; }
  function lean(s) { // -1 .. 1: the weight that is wanted now
    let tx = M().laneX(s.alt + 70), v = null; const b = s.bolt, k = s.comet;
    if (b && !b.hit && Math.abs(s.x - b.x) < 175) v = b.x < 330 ? 190 : b.x > 870 ? -190 : (s.x === b.x ? 1 : Math.sign(s.x - b.x)) * 190;
    else if (k && !k.hit && k.t < 2.3) { const by = s.deck.y - BL.bagY, t = clamp((by - k.y) / (k.vy + Math.max(0, s.vy)), 0, 2.4), dx = k.x + k.vx * t - s.x - s.vx * t; if (Math.abs(dx) < 150) v = dx > 0 ? -170 : 170; }
    if (v === null) v = clamp((tx - s.x) * 0.9, -165, 165) - s.gust * 40; return clamp((v - s.vx) * 0.014, -1, 1);
  }
  function walk(out, st, s, p, x, follow = 24) {
    if (st.tx === undefined || ((Math.abs(x - st.tx) > follow || (x === 0 && st.tx !== 0)) && !(s.t - st.txT < 0.3))) { st.tx = x; st.mv = 0; st.txT = s.t; } const d = st.tx - rel(s, p); if (!st.mv && Math.abs(d) > 13) st.mv = Math.sign(d);
    if (st.mv && (d - p.vx * 0.11) * st.mv < 3) st.mv = 0; if (st.mv < 0) out.left = true; else if (st.mv > 0) out.right = true;
  }
  cpuBrain('balloon', {
    noIdleStop: true,   // (whoever leans, holds on or waits has nothing to press: they are not away)
    think(st, p, o, dt, info) {
      const s = info.mst, out = {}; if (!s || !p.alive || info.intro) return out; const d = s.deck, ph = s.phase, go = (x, f) => walk(out, st, s, p, x, f), at = (x, m = 26) => Math.abs(rel(s, p) - x) < m, me = p.id ? 1 : -1, two = info.partnerCpu;
      if (ph === 'moored') { const E = info.L.door; cpuSeek(out, p, E.x + E.w / 2 + (p.id ? 12 : -12), 8); if (p.grounded && Math.abs(p.vx) < 5 && cpuFor(st, 'stuck', Math.abs(E.x - p.x) > 60, dt) > 0.5) out.jump = 'tap'; return out; }
      const or = rel(s, o), oBurn = Math.abs(or) < 46; st.oa = oBurn && o.input.act ? 0 : (st.oa || 0) + dt; // how long the other one has not burned
      if (two) st.burn = !p.id; else {
        if (st.burn === undefined) { st.burn = false; st.pat = 0.5 + Math.random() * 0.8; } const both = cpuFor(st, 'both2', st.burn && st.oa < 0.6 && s.heat > 0.3, dt);
        if (st.burn && both > (st.go || 0.3)) { st.burn = false; st.go = 0.25 + Math.random() * 0.6; st.pat = Math.min(3.5, 0.7 + Math.random() * 1.2 + (st.pat || 0) * 0.5); } else if (!st.burn && st.oa > (s.heat < BL.hover ? st.pat * 0.6 : st.pat) && s.heat < 0.8) st.burn = true;
      }
      // two who run left and right side by side: Pip burns and Bo steers, for a while
      if (!two) { st.lock = (st.lock || 0) - dt; if (cpuFor(st, 'twin', Math.abs(rel(s, p) - or) < 16 && Math.abs(p.vx) > 60 && p.vx * o.vx > 0, dt) > 0.35) st.lock = 4; if (st.lock > 0) st.burn = !p.id; }
      const first = st.burn;
      if (ph === 'ground') {
        if (two) { const on = p.onMover === d; go(p.id ? 70 : 0); if (first && on && o.onMover === d && at(0, 40)) out.act = true; return out; }
        const on = q => cpuCx(q) > d.x && cpuCx(q) < d.x + d.w && q.y + q.h > d.y - 260, wait = cpuFor(st, 'both', on(p) && on(o), dt); if (wait > 6 || (wait > 3.5 && st.oa > 1)) st.lit = true; go(st.lit ? 0 : 70 * me); if (st.lit && at(0, 40)) out.act = true; else if (wait > 1) cpuSay(p, 'Light the burner!'); return out;
      }
      // whose side is whose: the nearer one, and that only changes when the other one stands still on it (after another wait each time)
      if (two) st.side = me; else { const df = rel(s, p) - or; if (st.sph !== ph) { st.sph = ph; st.side = Math.abs(df) > 12 ? Math.sign(df) : me; st.sw = 0.3 + Math.random() * 0.5; } if (cpuFor(st, 'taken', or * st.side > 40 && Math.abs(o.vx) < 40, dt) > st.sw) { st.side *= -1; st.sw = 0.4 + Math.random() + st.sw * 0.5; } }
      if (ph === 'dock') { go(st.side * 100); if (at(st.side * 100, 34)) { out.act = true; if (!s.pull[0] || !s.pull[1]) cpuSay(p, 'Take the other end!'); } return out; }
      const tears = s.tears, near = tears.some(t => Math.abs(or - t.side * BL.basket) < 40), lazy = cpuFor(st, 'lazy', !two && near && !o.input.act, dt) > 1.6, free = t => two || lazy || Math.abs(or - t.side * BL.basket) > 40;
      if (ph === 'rip' || ph === 'boost') {
        const t = tears.find(q => q.side === st.side) || tears.find(free); if (t) { go(t.side * BL.basket); if (at(t.side * BL.basket)) out.act = true; } else if (!tears.length && (two ? first : !oBurn || st.oa > 0.8)) { go(0); if (at(0, 38)) out.act = true; } else go(70 * st.side); return out;
      }
      // jobs: geese first, then tears, then steering and burning. The burner only leaves the flame for the far side of two jobs
      const busy = [...s.geese.filter(g => g.st === 'sit' || (g.st === 'in' && g.t > 0.4 && Math.abs(g.X - s.x) < 150 && Math.abs(g.Y - d.y) < 110)).map(g => ({ x: g.s * (g.r > 0.9 ? 112 : 58), goose: 1, side: g.s, late: g.peck > 1.8 })), ...tears.map(t => ({ x: t.side * BL.basket, side: t.side, late: lazy }))];
      const danger = (s.bolt && !s.bolt.hit && Math.abs(s.x - s.bolt.x) < 175); let job = null;
      // (with a person: a job once begun is kept, unless they stand there too; then it is left to them for a moment)
      const beside = j => Math.abs(or - j.x) < 34, cur = busy.find(j => j.x === st.job); if (!two) { st.skT = (st.skT || 0) - dt; if (cpuFor(st, 'share', !!cur && beside(cur) && Math.abs(o.vx) < 60, dt) > (st.shW || 0.4)) { st.skip = cur.x; st.skT = 1.2 + Math.random() * 2; st.shW = 0.25 + Math.random() * 0.8; } }
      // (cold and nobody at the burner: that comes before geese. How soon it goes there, and how soon it leaves the burner to
      // the other one, is another time each time and grows: two who both see it would go there and away again in step for ever)
      if (st.cs === undefined) { st.cs = 0.5 + Math.random() * 0.5; st.ce = 0.2 + Math.random() * 0.5; }
      const was = st.cold, yours = cpuFor(st, 'yours', was && st.oa === 0, dt) > st.ce, cold = st.cold = !two && tears.length < 3 && (was ? s.heat < 0.52 && !yours : s.heat < 0.25 && st.oa > st.cs); if (cold) st.burn = true;
      if (was && !cold) { st.cs = Math.min(4, 0.5 + Math.random() * 0.8 + st.cs * 0.5); if (yours) { st.ce = Math.min(5, 0.3 + Math.random() + st.ce * 0.7); st.burn = false; st.pat = 0.8 + Math.random() * 1.6; } }
      if (busy.length && !danger && !cold) { const mine = busy.filter(j => two ? (first ? busy.length > 1 && j.side < 0 && busy.some(k => k.side > 0) : !(busy.some(k => k.side > 0) && busy.some(k => k.side < 0)) || j.side > 0) : j.late || (!(j.x === st.skip && st.skT > 0) && (j === cur || !beside(j)))); job = (first && !two ? mine.filter(() => tears.length > 1 || s.heat > (st.job !== null ? 0.35 : 0.6) || (oBurn && st.oa < 0.5)) : mine).sort((a, b) => (st.job === a.x ? -60 : 0) - (st.job === b.x ? -60 : 0) + Math.abs(a.x - rel(s, p)) - Math.abs(b.x - rel(s, p)))[0]; }
      st.job = job ? job.x : null; if (job) { go(job.x, 8); if (!job.goose && at(job.x, 30)) out.act = true; return out; }
      const w = lean(s), over = roof(s, 150);
      if (first || cold) {
        const alone = cpuFor(st, 'alone', !two && oBurn && Math.abs(o.vx) < 30, dt) > 1.2; // the other one only stands there
        if (danger && Math.abs(w) > 0.5 && (two || alone) && s.heat > (st.flee ? 0.3 : 0.5)) { st.flee = true; go(w * 110); return out; } st.flee = false;
        // nobody steers her out from under the rock: lean over a little while she is warm. If the other one stands about at one
        // end and she drifts off with their weight, that comes soon: warm her up, lean against them, warm her up again
        const off = Math.abs(M().laneX(s.alt + 70) - s.x), drag = cpuFor(st, 'drag', !two && Math.abs(o.vx) < 30 && !o.input.act && or * w < -30 * Math.abs(w), dt) > 1.2;
        if (!two && cpuFor(st, 'roof', off > (over ? 40 : st.help && drag ? 30 : drag ? 90 : 250), dt) > (alone || drag ? 0.6 : 2.6)) { st.help = s.heat > (st.help ? BL.hover - (drag && !over ? 0.04 : 0.2) : BL.hover + (drag && !over ? 0.3 : -0.06)); if (st.help) { go(drag ? clamp(w * 210 - or, -124, 124) : w * 110); return out; } } else st.help = false;
        go(0); if (at(0, 40)) out.act = over ? s.heat < BL.hover + (s.vy < -12 ? 0.1 : 0) : s.heat < 0.96; return out;
      }
      st.lt = (st.lt || 0) - dt; const aim = s.alt > BL.dock - 420 ? 0 : Math.round(clamp(w * 1.5, -1, 1) * 2) * 54; if (st.lx === undefined || (aim !== st.lx && (st.lt < 0 || danger) && (aim === 0 ? Math.abs(w) < 0.1 : true))) { st.lx = aim; st.lt = 0.5; }
      go(st.lx, 4); return out;
    },
  });
})();
