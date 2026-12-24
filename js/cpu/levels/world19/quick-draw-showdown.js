/* Pip & Bo - Computer partner brain for 19-4 Quick-Draw Showdown (mode 'quickdraw'). */
'use strict';

(() => {
  /* It presses the keys a person does and reads only what is on the screen: tricks once they have happened, DRAW! once it is
     up, a bottle's flight, a cork on its way, the cardboard that is standing, a bridge that is in sight.
       react, sd, min   how quick it is at DRAW!, in seconds (Easy about 0.55, so that a young child wins often: Gavyn)
       fall             how often a trick makes it fire too early
       toss             how far off its timing is in Bottles Up; skip: how often it lets one go by; pie: shoots at a pie
       dodge            how often it reads a cork right in Three Hats, late: how late it sees it; gap: how long between shots
       gentle           how Easy plays unless it is behind, so that a small child who is slow or careless wins often too
       aim              how far off its sights stop; think: how long it takes to pick a bandit; oops: shoots at a friend */
  const SK = {
    easy: { react: 0.55, sd: 0.08, min: 0.4, fall: 0.13, toss: 0.085, skip: 0.42, pie: 0.16, dodge: 0.6, late: 0.26, gap: 0.95, aim: 20, think: 0.42, oops: 0.14, speed: 0.55, duck: 0.86 },
    gentle: { react: 0.8, sd: 0.14, min: 0.55, fall: 0.2, toss: 0.12, skip: 0.6, pie: 0.22, dodge: 0.42, late: 0.32, gap: 1.4, aim: 24, think: 0.75, oops: 0.18, speed: 0.45, duck: 0.72 },
    normal: { react: 0.3, sd: 0.045, min: 0.22, fall: 0.045, toss: 0.05, skip: 0.14, pie: 0.05, dodge: 0.84, late: 0.14, gap: 0.4, aim: 13, think: 0.2, oops: 0.05, speed: 0.85, duck: 0.96 },
    hard: { react: 0.21, sd: 0.025, min: 0.17, fall: 0.015, toss: 0.026, skip: 0.04, pie: 0.01, dodge: 0.95, late: 0.08, gap: 0.14, aim: 7, think: 0.1, oops: 0.01, speed: 1, duck: 1 },
  };
  const skOf = s => (s <= 0.4 ? SK.easy : s < 0.9 ? SK.normal : SK.hard), gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.5, reactOf = sk => Math.max(sk.min, sk.react + gauss() * sk.sd), M = () => MODES.quickdraw;

  const play = {
    duel(S, st, me, sk, out, p) {
      const X = st.ph === 'wait' ? 'w' + st.n : 'd' + st.n; if (S.key !== X) { S.key = X; S.seen = {}; S.at = null; if (st.ph === 'draw') S.fire = reactOf(sk); }
      if (st.def.k === 'train' && (st.ph === 'wait' || st.ph === 'draw')) for (const b of st.beams) { if (!b.warn) continue; const x = M().beamX(st, b) - me.x; b.see = b.see || {}; if (b.see[p.id] === undefined) b.see[p.id] = Math.random() < sk.duck; if (b.see[p.id] && x < 110 && x > -30) out.down = true; }
      if (st.ph === 'wait') {
        for (const f of st.fakes) if (f.done && !S.seen[f.id]) { S.seen[f.id] = 1; if (Math.random() < sk.fall && S.at === null) S.at = st.T + reactOf(sk) * 0.85; else if (!S.calm && Math.random() < 0.4) { S.calm = 1; cpuSay(p, f.kind === 'word' ? 'Not DRAW!' : 'Steady...'); } }
        if (S.at !== null && st.T >= S.at) { S.at = null; if (!out.down) out.act = 'tap'; } return;
      }
      if ((st.ph === 'draw' && st.T >= S.fire || st.ph === 'shot' && S.fire !== undefined && st.shotAt + st.T >= S.fire) && !out.down && me.raw === null) out.act = 'tap';
    },
    toss(S, st, me, sk, out) {
      const D = M().D(); if (me.cool > 0 || me.stun > 0) return; S.plan = S.plan || {};
      for (const q of st.items) {
        if (q.gone) continue; let P = S.plan[q.id]; if (!P) { P = S.plan[q.id] = { at: q.tc + gauss() * sk.toss - 0.02, go: q.kind === 'pie' ? Math.random() < sk.pie : Math.random() > sk.skip }; }
        if (P.go && !P.done && q.t >= P.at) { P.done = true; if (D.ring && (q.in || Math.random() < 0.6)) out.act = 'tap'; }
      }
    },
    hats(S, st, me, sk, out) {
      const D = M().D(), f = me.face; S.r = S.r || {}; let hop = false, duck = false;
      for (const c of st.corks) {
        if (!c.live || c.k === me.k) continue; const d = (c.x - me.x) * f, V = Math.abs(c.vx); if (d < -10) continue; c.see = c.see || (Math.random() < sk.dodge ? 1 : 2); const t = d / V; if (c.see === 2) continue;
        if (c.low && t < D.hop * 0.5 + 0.02 && t > 0.1 && me.hop <= 0) hop = true; if (!c.low && t < 0.24 + (0.2 - sk.late) * 0.5) duck = true;
      }
      for (const w of st.weeds) { const d = Math.abs(w.x - me.x), to = (me.x - w.x) * w.v > 0; if (to && d < Math.abs(w.v) * D.hop * 0.42 && Math.random() < 0.3) hop = true; }
      if (hop) { out.jump = 'tap'; return; } if (duck) out.down = true;
      S.wait = (S.wait === undefined ? 0.5 + Math.random() * sk.gap : S.wait) - S.dt; if (S.wait <= 0 && me.cool <= 0 && me.stun <= 0) {
        if (S.low === undefined) { const o = st.pl[1 - me.k]; S.low = o.duck > 0.5 ? Math.random() < 0.85 : o.y > 4 ? Math.random() < 0.3 : Math.random() < 0.5; if (st.mid.hi > 0 && st.mid.lo > 0) S.low = false; S.set = 0.16; }
        if (S.low) out.down = true; else if (duck) return; S.set -= S.dt; if (S.set <= 0 && (S.low ? me.duck > 0.6 : me.duck < 0.4)) { out.act = 'tap'; S.low = undefined; S.wait = D.reload + sk.gap * (0.4 + Math.random()); }
      }
    },
    bandits(S, st, me, sk, out) {
      let c = st.cuts.find(q => q.id === S.id && !q.gone); if (!c) { S.id = null; const good = st.cuts.filter(q => !q.gone && q.t > sk.think * 0.6 && (q.kind === 'bandit' || q.kind === 'gold' || (q.t > 0.3 && Math.random() < sk.oops * S.dt * 2))).map(q => { const [x, y] = M().slotAt(q.slot); return { q, d: Math.hypot(x - me.cx, y - 44 - me.cy) - (q.kind === 'gold' ? 160 : 0) }; }).sort((a, b) => a.d - b.d); if (!good.length) return; S.hold = (S.hold === undefined ? sk.think : S.hold) - S.dt; if (S.hold > 0) return; S.hold = undefined; c = good[0].q; S.id = c.id; S.off = [gauss() * sk.aim, gauss() * sk.aim]; S.sure = 0.05 + sk.think * 0.3; }
      const [x, y] = M().slotAt(c.slot), dx = x + S.off[0] - me.cx, dy = y - 46 + S.off[1] - me.cy, sx = Math.abs(me.cvx) * 0.06 + 9, sy = Math.abs(me.cvy) * 0.06 + 9, go = sk.speed >= 1 || (st.rt * 7) % 1 < sk.speed; if (go && Math.abs(dx) > sx) out[dx > 0 ? 'right' : 'left'] = true; if (go && Math.abs(dy) > sy) out[dy > 0 ? 'down' : 'up'] = true;
      if (Math.abs(dx) < 26 && Math.abs(dy) < 34) { S.sure -= S.dt; if (S.sure <= 0 && me.cool <= 0) { out.act = 'tap'; S.sure = 0.2; S.off = [gauss() * sk.aim * 0.6, gauss() * sk.aim * 0.6]; } }
    },
  };

  cpuBrain('quickdraw', {
    noIdleStop: true, bubbleHidden: true, // (a person who walked away just loses the rounds: nothing gets stuck)
    bubblePos(p) { const st = G.mst; if (!st || !st.pl || !Cam.on) return null; const x = Cam.sx(st.pl[p.id].x), y = Cam.sy(M().D().GY - 110); return x < 0 || x > W || y < 0 || y > H ? null : { x, y }; },
    reset(S) { S.pl = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst, m = G.match; if (!st || !st.pl || !m) return out; const lv = skOf(info.skill), sk = lv === SK.easy && m.wins[p.id] >= m.wins[o.id] ? SK.gentle : lv, me = st.pl[p.id];
      if (S.pl !== st.pl) { for (const k in S) delete S[k]; S.pl = st.pl; } S.dt = dt;
      if (info.frozen) { if (m.phase === 'end' && m.end && !S.said) { S.said = true; if (m.end.winner === p.id) cpuSay(p, 'Yee-haw!'); else if (m.end.winner === o.id) cpuSay(p, me.foul ? 'Oops! Too quick!' : 'Nice shooting!'); } return out; }
      if (st.def.kind !== 'duel' && st.ph !== 'play') return out; play[st.def.kind](S, st, me, sk, out, p); return out;
    },
  });
})();
