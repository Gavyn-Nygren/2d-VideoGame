/* Pip & Bo - Computer partner brain for 21-1 Hot Air Balloon Climb. */
'use strict';

(() => {
  /* How the computer plays Hot Air Balloon Climb (MODES.balloon)
     It does what the other one is not doing. If the friend stands at the burner, it steers; if nobody is there, it burns (two
     computers: Pip burns, Bo steers).
       STEER  stand left or right of the middle, further out the more push is needed, toward BL.lane, away from a glowing
              lightning strip or out of a comet's way. Tears and geese on the way: sew, shoo.
       BURN   hold the action in the middle; only hover while there is rock over the bag.
     When she is torn open each takes a side, then the burner is lit. At the harbour each takes an end. */
  const M = () => MODES.balloon;
  const rel = (s, p) => cpuCx(p) - s.x;
  // is there rock over the bag within `far` px?
  function roof(s, far) { const top = BL.gy - s.alt - 285; for (const rk of s.rocks) { const r = rk[0], b = rk[1].y + rk[1].h; if (b < top + 200 && b > top - far && s.x + BL.bagR + 26 > r.x && s.x - BL.bagR - 26 < r.x + r.w) return true; const dy = BL.gy - s.alt; if (r.y < dy + 10 && b > dy - 150 - far * 0.6 && b < dy + 10 && s.x + BL.half + 8 > r.x && s.x - BL.half - 8 < r.x + r.w) return true; } return false; }
  function lean(s) { // -1 .. 1: the weight that is wanted now
    let tx = M().laneX(s.alt + 70), v = null; const b = s.bolt, k = s.comet;
    if (b && !b.hit && Math.abs(s.x - b.x) < 175) v = (s.x === b.x ? 1 : Math.sign(s.x - b.x)) * (b.x < 330 ? 1 : b.x > 870 ? -1 : 1) * 190 * (b.x < 330 && s.x < b.x || b.x > 870 && s.x > b.x ? -1 : 1), v = b.x < 330 ? 190 : b.x > 870 ? -190 : v;
    else if (k && !k.hit && k.t < 2.3) { const by = s.deck.y - BL.bagY, t = clamp((by - k.y) / (k.vy + Math.max(0, s.vy)), 0, 2.4), dx = k.x + k.vx * t - s.x - s.vx * t; if (Math.abs(dx) < 150) v = dx > 0 ? -170 : 170; }
    if (v === null) v = clamp((tx - s.x) * 0.9, -165, 165) - s.gust * 40; return clamp((v - s.vx) * 0.014, -1, 1);
  }
  cpuBrain('balloon', {
    think(st, p, o, dt, info) {
      const s = info.mst, out = {}; if (!s || !p.alive || info.intro) return out; const d = s.deck, ph = s.phase, go = (x, dead = 8) => cpuSeek(out, p, s.x + x, dead), at = (x, m = 26) => Math.abs(rel(s, p) - x) < m, me = p.id ? 1 : -1;
      if (ph === 'moored') { const E = info.L.door; cpuSeek(out, p, E.x + E.w / 2 + (p.id ? 12 : -12), 8); if (p.grounded && Math.abs(p.vx) < 5 && cpuFor(st, 'stuck', Math.abs(E.x - p.x) > 60, dt) > 0.5) out.jump = 'tap'; return out; }
      const or = rel(s, o), oBurn = Math.abs(or) < 46, first = info.partnerCpu ? !p.id : !(cpuFor(st, 'ob', oBurn, dt) > 0.25);
      if (ph === 'ground') { const on = p.onMover === d; if (info.partnerCpu) { go(p.id ? 70 : 0); if (first && on && o.onMover === d && at(0, 40)) out.act = true; } else { const wait = cpuFor(st, 'both', on && o.onMover === d, dt); go(wait > 3.5 && !oBurn ? 0 : oBurn ? -60 : 74); if (wait > 3.5 && at(0, 40) && !oBurn) out.act = true; else if (wait > 1) cpuSay(p, 'Light the burner!'); } return out; }
      if (ph === 'dock') { const side = info.partnerCpu ? me : or > 10 ? -1 : or < -10 ? 1 : me; go(side * 100); if (at(side * 100, 34)) { out.act = true; if (!s.pull[0] || !s.pull[1]) cpuSay(p, 'Take the other end!'); } return out; }
      const tears = s.tears, free = t => info.partnerCpu || Math.abs(or - t.side * BL.basket) > 40;
      if (ph === 'rip' || ph === 'boost') {
        const t = tears.find(q => q.side === (info.partnerCpu ? me : or > 0 ? -1 : 1)) || tears.find(free); if (t) { go(t.side * BL.basket); if (at(t.side * BL.basket)) out.act = true; } else if (!tears.length && (first || !oBurn)) { go(0); if (at(0, 38)) out.act = true; } else go(70 * me); return out;
      }
      // jobs: geese first, then tears, then steering and burning. The burner only leaves his flame for the far side of two jobs
      const busy = [...s.geese.filter(g => g.st === 'sit' || (g.st === 'in' && g.t > 0.4)).map(g => ({ x: g.s * (g.r > 0.9 ? 112 : 58), goose: 1, side: g.s })), ...tears.map(t => ({ x: t.side * BL.basket, side: t.side }))];
      const danger = (s.bolt && !s.bolt.hit && Math.abs(s.x - s.bolt.x) < 175); let job = null;
      if (busy.length && !danger) { const mine = busy.filter(j => info.partnerCpu ? (first ? busy.length > 1 && j.side < 0 && busy.some(k => k.side > 0) : !(busy.some(k => k.side > 0) && busy.some(k => k.side < 0)) || j.side > 0) : Math.abs(or - j.x) > 34); job = (first && !info.partnerCpu ? mine.filter(() => tears.length > 1 || s.heat > 0.6 || oBurn) : mine).sort((a, b) => Math.abs(a.x - rel(s, p)) - Math.abs(b.x - rel(s, p)))[0]; }
      if (job) { go(job.x, 6); if (!job.goose && at(job.x, 30)) out.act = true; return out; }
      const w = lean(s);
      if (first) { if (danger && Math.abs(w) > 0.5) { go(w * 110); return out; } go(0); if (at(0, 40)) out.act = roof(s, 150) ? s.heat < BL.hover + (s.vy < -12 ? 0.1 : -0.02) : s.heat < 0.96; return out; }
      go(clamp(w * 1.5, -1, 1) * 108, 9); return out;
    },
  });
})();
