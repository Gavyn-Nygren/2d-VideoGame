/* Pip & Bo - Computer partner brain for 29-2 Shadow Sneak (mode 'shadowsneak'). */
'use strict';

(() => {
  /* 29-2 Shadow Sneak (MODES.shadowsneak): Pip throws pebbles, Bo pops baskets on heads, all level long. Both read
     MODES.shadowsneak.plan(st, id), the same plan the prompts read. It runs the guards' own rules a few seconds ahead, so
     the computer goes to the next hiding place only when nobody will see it on the way, Pip throws only when that lets
     the partner get behind the guard, and Bo leaves the bamboo only when the way to a guard's back is clear.
     With a person it plays the same, waits hidden for as long as they like, and says what it is waiting for.
     It can't finish alone: sentries need a pebble and a basket, and the gate, the koi, the shadow monster and the scroll
     all take two. Team brains always play at full skill. */
  const M = () => MODES.shadowsneak;
  cpuBrain('shadowsneak', {
    reset(S) { S.dist = 0; S.wait = 0; S.hopT = 0; S.tapT = 0; S.liftT = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; S.hopT -= dt; S.tapT -= dt;
      if (!st || !st.h || info.intro || st.waiting) return out;
      const id = p.id, h = st.h[id], pl = M().plan(st, id), human = !info.partnerCpu, mate = st.h[o.id];
      if (pl.act === 'none') return out;
      const to = (x, slack = 7) => { if (x - h.x > slack) out.right = true; else if (h.x - x > slack) out.left = true; }, tap = (every = 0.3) => { if (S.tapT <= 0) { out.act = 'tap'; S.tapT = every; } }, hop = () => { if (S.hopT <= 0) { out.jump = 'tap'; S.hopT = 0.25; } };
      if (st.state === 'run') {
        out.left = true; if (pl.duck) out.down = true; if (pl.m && !pl.m.dizzy && pl.md > 24 && pl.md < (id ? 118 : 360) && !st.peb.some(q => q.hit === pl.m)) { tap(0.45); if (human) cpuSay(p, id ? 'Basket!' : 'Pebble!', 0.8); }
        if (pl.hop && !pl.duck && !(pl.m && pl.m.dizzy)) hop(); return out;
      }
      if (st.state !== 'go') return out;
      if (id === 0 && st.aim >= 0) { if (Math.abs(M().aimX(st, h) - h.x) < S.dist) out.act = true; return out; }           // (let go when it reaches far enough)
      S.wait = pl.act === 'wait' ? S.wait + dt : 0;
      const side = id ? 15 : -15;                                     // (two in one hiding place stand side by side)
      switch (pl.act) {
        case 'throw': S.dist = pl.dist; if (h.face < 0) { out.right = true; return out; } if (Math.abs(h.vx) < 40) { out.act = true; if (human) cpuSay(p, 'Watch this... now, sneak up!', 1.6); } return out;
        case 'bop': tap(0.2); return out;
        case 'save': if (id) { to(pl.x, 30); if (pl.bop) tap(0.2); } else if (pl.hit) { const d = pl.hit.x - h.x; if (d * h.face < 0) to(pl.hit.x, 4); else if (!st.peb.length) tap(0.4); } if (human) cpuSay(p, 'Hang on, I\'ve got him!', 1.2); return out;
        case 'hide': to(pl.x + side, 10); if (human && M().chasedBy(st, id)) cpuSay(p, 'Aah! Help!', 1); return out;
        case 'swim': to(pl.x, 12); if (pl.duck) out.down = true; if (human && Math.abs(pl.x - h.x) < 60 && Math.abs(mate.x - pl.x) > 200) cpuSay(p, 'Come to the big koi!', 1.6); return out;
        case 'pose': if (human && Math.abs(mate.vx) > 40 && S.hush !== Math.floor(st.clock)) { S.hush = Math.floor(st.clock); cpuSay(p, 'Freeze!', 0.9); } return out;
        case 'lamp': to(pl.x, 10); if (human) cpuSay(p, 'Stand in the light with me!', 1.6); return out;
        case 'monster': to(pl.x, 10); if (S.hopT <= 0 && !h.air) { out.jump = 'tap'; S.hopT = 0.95; if (human) cpuSay(p, 'Jump with me! Raaawr!', 1.2); } return out;
        case 'lift': to(pl.x, 12); if (Math.abs(h.x - pl.x) < 34 && !h.air) { out.act = true; if (human && !G.players[o.id].input.act) cpuSay(p, 'Hold it with me, and lift!', 1.6); } return out;
        case 'push': to(pl.x, 6); if (human && mate.x < h.x - 160) cpuSay(p, 'The gate takes two!', 1.8); return out;
        case 'wait': to(pl.x + (M().spotAt(h.x) ? side : 0), 12); if (human && S.wait > 3) cpuSay(p, id ? (pl.needPebble ? 'Throw a pebble past him!' : 'Shh... wait for it...') : pl.g && Math.abs(mate.x - pl.g.x) > 390 ? 'Come closer, I\'ll distract him.' : 'Shh...', 2); return out;
      }
      to(pl.x, pl.act === 'sneak' ? 20 : 8); if (pl.duck) out.down = true; if (pl.hop) hop(); return out;
    },
  });
})();
