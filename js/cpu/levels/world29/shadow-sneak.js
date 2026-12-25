/* Pip & Bo - Computer partner brain for 29-2 Shadow Sneak (mode 'shadowsneak'). */
'use strict';

(() => {
  /* 29-2 Shadow Sneak (MODES.shadowsneak): Pip throws pebbles, Bo pops baskets on heads, all level long. Both read
     MODES.shadowsneak.plan(st, id), the same plan the prompts read. It runs the guards' own rules a few seconds ahead, so
     the computer goes to the next hiding place only when nobody will see it on the way, Pip throws only when that lets
     the partner get behind the guard, and Bo leaves the bamboo only when the way to a guard's back is clear.
     With a person it plays the same, waits hidden for as long as they like, and says what it is waiting for.
     In the paper hall it waits between the tea parties, and helps somebody who gets caught there again and again.
     It can't finish alone: sentries need a pebble and a basket, and the gate, the koi, the shadow monster and the scroll
     all take two. Team brains always play at full skill. */
  const M = () => MODES.shadowsneak;
  cpuBrain('shadowsneak', {
    reset(S) { S.dist = 0; S.wait = 0; S.hopT = 0; S.tapT = 0; S.liftT = 0; S.lost = 0; S.was = false; S.back = 0; S.come = 0; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; S.hopT -= dt; S.tapT -= dt;
      if (!st || !st.h || info.intro || st.waiting) return out;
      const id = p.id, h = st.h[id], pl = M().plan(st, id), human = !info.partnerCpu, mate = st.h[o.id];
      if (pl.act === 'none') return out;
      const to = (x, slack = 7) => { if (x - h.x > slack) out.right = true; else if (h.x - x > slack) out.left = true; }, tap = (every = 0.3) => { if (S.tapT <= 0) { out.act = 'tap'; S.tapT = every; } }, hop = () => { if (S.hopT <= 0) { out.jump = 'tap'; S.hopT = 0.25; } };
      if (st.state === 'run') {
        if (pl.act === 'wait') { to(pl.x, 10); if (human && mate.x > h.x + 260) cpuSay(p, 'Quick, to the kite!', 1.4); return out; } out.left = true; if (pl.duck) out.down = true; if (pl.m && !pl.m.dizzy && pl.md > 24 && pl.md < (id ? 118 : 360) && !st.peb.some(q => q.hit === pl.m)) { tap(0.45); if (human) cpuSay(p, id ? 'Basket!' : 'Pebble!', 0.8); }
        if (pl.hop && !pl.duck && !(pl.m && pl.m.dizzy)) hop(); return out;
      }
      if (st.state !== 'go') return out;
      if (id === 0 && st.aim >= 0) { if (Math.abs(M().aimX(st, h) - h.x) < S.dist) out.act = true; return out; }           // (let go when it reaches far enough)
      S.wait = pl.act === 'wait' ? S.wait + dt : 0;
      const side = id ? 15 : -15;                                     // (two in one hiding place stand side by side)
      // in the paper hall it stays near a person: between two tea parties it waits for them. Once a lamp has caught them, it
      // helps out when that is about to happen again: Bo meows, Pip throws a pebble
      if (human && h.x > 5250 && h.x < 7480 && mate.x > 5000 && !st.mon) {
        if (mate.bask > 0 && !S.was) S.lost++; S.was = mate.bask > 0;
        const q = S.lost && mate.bask <= 0 && st.party.find(q => (q.sus > 0.12 || (!id && M().lookOf(st, q) === 1)) && Math.abs(q.x - mate.x) < 252), d = q ? q.x - h.x : 0;   // (a pebble is slow: Pip throws at the "Hm?")
        if (q && id && Math.abs(d) < 380 && st.meow <= 0) { tap(0.2); cpuSay(p, 'Meeeow!', 1); return out; }
        if (q && !id && st.pouch > 0 && !st.peb.length && Math.abs(d) > 40 && Math.abs(d) < 760) { if (d * h.face < 0) { to(q.x, 0); return out; } S.dist = Math.max(130, Math.min(470, Math.abs(d) - 200)); out.act = true; return out; }
        // the end of the room they are in: it waits there. Is it far ahead of somebody who keeps getting caught, it comes back
        const end = [6100, 6700].find(X => X > mate.x + 40); if (S.come && (S.come !== end || Math.abs(h.x - S.come) < 14)) S.come = 0; if (S.lost && end && h.x > end + 24 && mate.x < end - 200) S.come = end;
        if (S.come) { if (!st.party.some(q => [0, 0.12, 0.24, 0.36].some(t => Math.abs(h.x - 168 * t - q.x) < 262 && M().lookOf(st, q, t) === 2))) to(S.come, 8); cpuSay(p, 'Wait, I\'m coming back to help!', 1.8); return out; }
        if (end && Math.abs(h.x - end) < 16 && (S.lost || mate.x < end - 330)) { to(end, 12); if (Math.abs(mate.vx) < 20 || mate.bask > 0) cpuSay(p, 'I wait here. Stand still in the light!', 2.4); return out; }
      }
      // once it has turned back to a hiding place it goes all the way in (or it would dither at the edge of the light)
      if (pl.act === 'hide' && !M().chasedBy(st, id)) S.back = pl.x; else if (pl.act === 'hide' || pl.act === 'save' || pl.act === 'bop' || st.state !== 'go') S.back = 0;
      if (S.back) { if (Math.abs(h.x - S.back) < 24 || Math.abs(h.x - S.back) > 300 || (S.back < mate.x - M().S.leash + 14 && mate.bask <= 0)) S.back = 0; else { to(S.back + side, 10); return out; } }
      switch (pl.act) {
        case 'throw': S.dist = pl.dist; if (h.face < 0) { out.right = true; return out; } if (Math.abs(h.vx) < 40) { out.act = true; if (human) cpuSay(p, 'Watch this... now, sneak up!', 1.6); } return out;
        case 'bop': tap(0.2); return out;
        case 'meow': tap(0.2); if (human) cpuSay(p, 'Meow...', 1); return out;
        case 'save': if (id) { to(pl.x, 30); if (pl.bop) tap(0.2); } else if (pl.hit) { const d = pl.hit.x - h.x; if (d * h.face < 0) to(pl.hit.x, 4); else if (!st.peb.length) tap(0.4); } if (human) cpuSay(p, 'Hang on, I\'ve got him!', 1.2); return out;
        case 'hide': to(pl.x + side, 10); if (human && M().chasedBy(st, id)) cpuSay(p, 'Aah! Help!', 1); return out;
        case 'swim': to(pl.x, 12); if (pl.duck) out.down = true; if (pl.wait && human && mate.x < h.x - 260) cpuSay(p, 'I wait here for you!', 2); if (human && Math.abs(pl.x - h.x) < 60 && Math.abs(mate.x - pl.x) > 200) cpuSay(p, 'Come to the big koi!', 1.6); return out;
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
