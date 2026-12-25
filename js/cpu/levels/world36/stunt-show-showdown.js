/* Pip & Bo - Computer opponent for 36-4 Stunt Show Showdown (js/levels/world36/stunt-show-showdown.js), an act at a time:
   the bikes (turbo into the ramp, as many flips as there is air for, then level), the dive (tuck until it is time to
   stretch), the aeroplanes (the nearest thing worth points, and out of the ground) and the trampoline (the press as the
   feet touch, a hoop it can reach, now and then a slam). Easy misjudges all of it a lot, Hard hardly. While it is ahead
   (S.calm) Easy shows off less until it has been caught up with, Normal only when it is far ahead, Hard never. Easy also lands flat in one dive of four: so a
   beginner has a chance and the rounds stay close. */
'use strict';

(() => {
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const lv = sk => (sk < 0.5 ? 0 : sk > 0.9 ? 2 : 1);

  function bike(S, q, L, dt, out) {
    const { P, A, SS } = q; if (P.done || P.down > 0) return;
    if (P.air) {
      const a = P.air; if (!a.j) return; if (S.air !== a) { S.air = a; S.err = gauss() * [70, 34, 12][L]; S.greed = Math.random() < [0.5, 0.2, 0.06][L] ? 1 : 0; S.n = -1; }
      const y = SS.GY - a.j.h2, d = y - P.y, T = (-P.vy + Math.sqrt(Math.max(0, P.vy * P.vy + 2 * SS.G * Math.max(0, d)))) / SS.G, left = Math.max(0, T - 0.12); if (a.t < 0.04) return;
      // it turns over backwards: the nose is up as it leaves and has to come down with the landing
      const down = Math.atan(1.25 * a.j.h2 / 270) * 57.3; if (S.n < 0) S.n = S.calm ? 0 : Math.max(0, Math.min([1, 2, 4][L], Math.floor((left * SS.turn + 60 + [-150, -50, -20][L] + S.greed * 90) / 360))); if (S.n && P.rot + P.av / 7 > down - 360 * S.n + S.err) out.left = true; return;
    }
    const j = A.js.find(k => k.lip > P.x), d = j ? j.lip - P.x : A.goal - P.x; if (S.jump !== j) { S.jump = j; S.from = [470, 640, 740][L] + gauss() * [260, 120, 40][L]; S.pop = Math.random() < [0.1, 0.45, 0.9][L]; } if (P.hot > 0) return;
    if (S.calm) return; if (d < S.from && P.heat < [0.97, 0.94, 0.94][L]) out.act = 'hold'; else if (d > 900 && P.heat < 0.25 && L) out.act = 'hold'; if (j && S.pop && d < 26) out.jump = true;
  }

  function dive(S, q, L, dt, out) {
    const { P, A, SS } = q, id = P.id;
    if (P.s === 'board') { if (A.ph !== 'go') { S.wait = 0.15 + Math.random() * [0.9, 0.5, 0.25][L]; S.full = 1 + gauss() * [0.34, 0.14, 0.05][L]; S.err = gauss() * [96, 38, 15][L]; S.flat = !L && (S.calm || Math.random() < 0.25); if (S.flat) S.err = (Math.random() < 0.5 ? -1 : 1) * (52 + Math.random() * 30); S.done = false; S.keep = [0.55, 0.36, 0.3][L] + Math.random() * 0.1; return; } if ((S.wait -= dt) > 0) return; if (P.load < Math.min(1.24, S.full)) out.act = 'hold'; return; }
    if (P.s !== 'air') return; const d = SS.WY - P.y, T = (-P.vy + Math.sqrt(P.vy * P.vy + 2 * SS.G * Math.max(0, d))) / SS.G, fin = P.spin + (P.av - 74) / 9 + 74 * T, off = ((fin % 180) + 270) % 180 - 90 - S.err;
    if (!S.done && T < S.keep + 0.3 && Math.abs(off) < 14 || T < 0.16 || (L ? S.calm && P.spin > 300 : !S.flat && P.spin > (S.calm ? 200 : 380) && Math.abs(off) < 25)) S.done = true; if (T > 0.8 && !S.calm && L) S.done = false; if (!S.done) out.act = 'hold'; // (Easy lands flat now and then, always while it is ahead)
    const s = A.stars.filter(k => !k.got && k.id === id && k.y > P.y - 10).sort((a, b) => a.y - b.y)[0], to = s && L && S.miss !== s ? s : { x: q.tx(id), y: SS.WY }, t2 = Math.max(0.08, (-P.vy + Math.sqrt(P.vy * P.vy + 2 * SS.G * Math.max(0, to.y - P.y + 20))) / SS.G), at = P.x + P.vx * t2 - to.x; if (s && S.seen !== s) { S.seen = s; if (Math.random() < [0.6, 0.3, 0.06][L]) S.miss = s; } if (Math.abs(at) > 14) out[at > 0 ? 'left' : 'right'] = true;
  }

  function plane(S, q, L, dt, out) {
    const { P, O, A, SS, barn } = q; if (P.dizzy > 0) { S.rest = 5; S.t = null; if (A.barnBy === P.id) A.barnBy = undefined; return; } S.w = (S.w || 0) - dt; const vx = Math.cos(P.a), vy = Math.sin(P.a);
    if (S.w <= 0 || S.t && S.t.gone) {
      S.rest = Math.max(0, (S.rest || 0) - 0.3); S.w = [0.8, 0.4, 0.22][L] * (0.7 + Math.random() * 0.6); const val = (x, y, n) => { const dx = x - P.x, dy = y - P.y, d = Math.hypot(dx, dy), c = (dx * vx + dy * vy) / (d || 1); return n / (d + 90 + (1 - c) * 190 + (d < 150 && c < 0.3 ? 400 : 0)); }; let best = null, v = 0; const see = (o, x, y, n) => { const k = val(x, y, n) * (1 + gauss() * [0.7, 0.3, 0.1][L]); if (S.t === o && !o.gone) { const q = k * 1.4; if (q > v) { v = q; best = o; } } else if (k > v) { v = k; best = o; } };
      for (const b of A.bal) if (b.y < SS.GY - 60 && b.y > SS.AT + 40) see(b, b.x, b.y, b.k === 4 ? [1.4, 2.4, 3][L] : 1); if (L && !S.rest && O.cut <= 0 && O.rib.length > 8 && vx * Math.cos(O.a) + vy * Math.sin(O.a) > -0.2) see('rib', O.rib[8][0], O.rib[8][1], [0, 1, 1.5][L]); const mine = A.barnBy === undefined || A.barnBy === P.id || Math.hypot(O.x - barn.x, O.y - SS.GY) > 700; if (P.barnT <= 0 && mine && L && !(S.rest > 3.5)) { const sd = P.x < barn.x ? -1 : 1; see('barn', barn.x + sd * 330, SS.GY - 70, [0, 0.8, 1.4][L]); } if (S.t !== 'barn' || P.barnT > 0) S.t = best; if (S.t === 'barn') A.barnBy = P.id; else if (A.barnBy === P.id) A.barnBy = undefined;
    }
    let x, y; if (S.calm && S.t !== 'barn') S.t = null; const t = S.t; if (!t) { x = SS.AX + SS.AW * (L ? 0.5 : P.id ? 0.68 : 0.32); y = L ? SS.GY - 380 : SS.AT + 150; } else if (t === 'rib') { const r = O.rib[Math.min(6, O.rib.length - 1)]; if (!r) { S.t = null; return; } [x, y] = r; } else if (t === 'barn') { const sd = S.side || (S.side = P.x < barn.x ? -1 : 1), dx = (P.x - barn.x) * sd; if (Math.abs(P.y - SS.GY + 64) < 34 && dx < 480 || dx < 150 && dx > -200 && P.y > SS.GY - 110) { x = barn.x - sd * 400; y = SS.GY - 64; } else if (dx < 300) { x = barn.x + sd * 520; y = SS.GY - 240; } else { x = barn.x + sd * 260; y = SS.GY - 60; } if (dx < -160) { S.t = null; S.side = 0; } } else { x = t.x; y = t.y; }
    if (t !== 'barn') S.side = 0; let a = Math.atan2(y - P.y, x - P.x); const near = P.y > SS.GY - 110 && t !== 'barn', roof = t !== 'barn' && Math.abs(P.x + vx * 150 - barn.x) < barn.w + 70 && P.y + vy * 150 > SS.GY - 240; if (near && Math.sin(a) > -0.1 || roof) a = Math.atan2(-0.7, vx < 0 ? -1 : 1); else if (t !== 'barn' && Math.hypot(x - P.x, y - P.y) < 180 && Math.cos(a - P.a) < 0.45) return; // inside its own turning circle: fly on a little first
    if (!L) a += Math.sin(q.st.clock * 1.7 + P.id) * 0.35;
    const off = Math.atan2(Math.sin(a - P.a), Math.cos(a - P.a)), sense = S.sense = Math.abs(off) > 2.2 && S.sense || Math.sign(off), go = Math.round((P.a + sense * 0.85) / 0.7854) * 0.7854, /* (right behind it: keep turning the way it turns) */ cx = Math.cos(go), cy = Math.sin(go), turn = Math.abs(off) > [0.3, 0.12, 0.06][L]; if ((S.stickT = (S.stickT || 0) - dt) <= 0) { S.stickT = 0.07; const w = cx > 0.38 ? 1 : cx < -0.38 ? -1 : 0, back = w && w === -S.wayP && (S.wayPT || 0) > 0 && Math.abs(off) < 0.6; S.stick = turn && !back ? { right: w > 0, left: w < 0, down: cy > 0.38, up: cy < -0.38 } : {}; if (w && turn && !back) { S.wayP = w; S.wayPT = 0.45; } } S.wayPT = Math.max(0, (S.wayPT || 0) - dt); Object.assign(out, S.stick); /* (a stick is held for a moment, not shaken) */ S.b = P.boost > 0.6 ? true : P.boost < 0.08 ? false : S.b; if (S.b && Math.abs(off) < 0.4 && Math.hypot(x - P.x, y - P.y) > 150 && L) out.act = 'hold';
  }

  function bounce(S, q, L, dt, out) {
    const { P, O, A, SS } = q, T = P.vy > 0 ? (SS.BY - P.y) / P.vy : 9; if (P.vy < 0 && !S.up) { S.up = true; S.at = 0.07 + gauss() * [0.4, 0.17, 0.05][L]; S.hit = false; S.tgt = null; S.slam = Math.random() < [0.04, 0.09, 0.12][L]; } if (P.vy > 0) S.up = false;
    if (P.vy >= 0 && !S.hit && T < S.at) { S.hit = true; if (!S.calm && (L || Math.random() < 0.78)) out.act = 'tap'; } const down = v => { const h = SS.BY - P.y; return (v + Math.sqrt(Math.max(0, v * v + 2 * 1300 * h))) / 1300; }, land = P.x + P.vx * down(-P.vy);
    const top = P.y - (P.vy < 0 ? P.vy * P.vy / 2600 : 0); if (!S.tgt || !S.tgt.lit) { S.tgt = A.hoops.filter(h => h.lit && (h.y > top + 6)).sort((a, b) => (b.n - a.n) * [0, 190, 150][L] + Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0] || null; }
    // on the way down Hard still finds one it can drop through
    if (L > 1 && P.vy > 0 && S.tgt && P.y - 24 > S.tgt.y) S.tgt = A.hoops.filter(h => h.lit && h.y > P.y + 30 && Math.abs(h.x - P.x) < (h.y - P.y) / P.vy * 330).sort((a, b) => b.n - a.n)[0] || S.tgt;
    const h = S.calm ? null : S.tgt; let x = SS.BX + (P.id ? 90 : -90); if (h && P.y > h.y - 260 && Math.abs(h.x - P.x) < 460) x = h.x; const passed = P.vy > 0 && (!h || P.y - 24 > h.y); if (passed || T < [0.36, 0.4, 0.5 + Math.max(0, Math.abs(P.x - SS.BX) - 220) / 340][L]) x = Math.max(SS.BX - 250, Math.min(SS.BX + 250, h ? h.x : x)); if (Math.abs(land - SS.BX) > (L > 1 ? 250 : 290) && P.vy > 0 && (passed || !h || L > 1 && T < 0.75)) x = SS.BX; const e = x - P.x - P.vx * 0.16; if (Math.abs(e) > 16) out[e > 0 ? 'right' : 'left'] = true;
    if (S.slam && P.vy > -40 && P.y < SS.BY - 300 && O.y > SS.BY - 260 && O.vy > 0 && Math.abs(O.x - P.x) < 340) out.down = true; if (P.slam) out.down = true;
  }

  cpuBrain('stuntshow', {
    reset(S) { S.act = null; },
    think(S, p, o, dt, info) {
      const out = {}, st = info.mst; if (!st || !st.P || info.frozen || st.end) return out; if (S.act !== st.a) { for (const k of Object.keys(S)) delete S[k]; S.act = st.a; }
      const q = MODES.stuntshow.plan(st, p.id), L = lv(info.skill), lead = q.P.pts - q.O.pts; if (S.easy === undefined) S.easy = Math.floor(Math.random() * 5) - 3; S.calm = lead > (L ? [0, 6, 1e9][L] : q.P.pts > 1 ? S.easy : 0); // (Easy lets the other one run ahead a little, by another number in every act, but not before it has a point or two itself)
      ({ bike, dive, plane, bounce })[st.act.key](S, q, L, dt, out);
      // (no trembling: a new way only a moment after the last change)
      const w = out.right ? 1 : out.left ? -1 : 0; S.hold = (S.hold || 0) - dt; if (w && w !== S.way && st.act.key !== 'plane') { if (S.hold > 0) out.left = out.right = false; else { S.way = w; S.hold = 0.12; } } return out;
    },
  });
})();
