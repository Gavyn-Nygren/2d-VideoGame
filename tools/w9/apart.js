#!/usr/bin/env node
// World 9: tears the pair apart in every place of a level (one far ahead, behind, above or below) and lets a person-like
// player and the computer partner carry on from there. Do they find each other again? One line for every try that fails.
// Finds what full runs meet once in fifty: a friend left below a crane, beyond a river of lava, on the wrong side of a wardrobe.
// Usage: node tools/w9/apart.js 9-1|9-2|9-4 [part parts]     e.g. in four processes at once: 0 4, 1 4, 2 4, 3 4  (9-3 ties them together with a rope)
'use strict';
const path = require('path'), { chromium } = require('playwright'), [code = '9-4', w = 0, n = 1] = process.argv.slice(2);

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => console.log('ERROR ' + e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  const lines = await page.evaluate(([code, w, n]) => {
    window.requestAnimationFrame = () => 0; const P = window.__pipbo, G = P.G, lv = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), out = []; let tries = 0, bad = 0, j = 0;
    if (code === '9-1') {
      for (const human of [0, 1]) for (let c = 8; c < 262; c += 5) for (const d of [-26, -13, -6, 6, 13, 26]) { if (j++ % n !== w) continue; const cb = c + d; if (cb < 6 || cb > 264) continue; if (Math.max(c, cb) > 142 && Math.min(c, cb) < 143) continue; if (Math.max(c, cb) > 142 && Math.max(c, cb) < 172) continue;
        G.manual = true; G.cpuOn = [human === 1, human === 0]; P.loadLevel(lv); G.mode = 'play'; const st = G.mst, H = G.players[human], brain = CPU.brains[cpuBrainKey(G.level.def)], mem = {}; const lo = Math.min(c, cb), hi = Math.max(c, cb);
        const fl = q => { for (let r = 1; r < 40; r++) if ('#%='.includes(tile(q, r)) && !'#%='.includes(tile(q, r - 1))) return r; return null; }, f = [fl(c), fl(cb)]; if (f.includes(null)) continue; [c, cb].forEach((q, i) => { const p = G.players[i]; p.x = q * T + 4; p.y = f[i] * T - PH; p.vx = p.vy = 0; G.safe[i] = { x: p.x, y: p.y }; }); if (G.players.some(p => Pools.at(p.x + 11, p.y + 30))) continue;
        st.T = 10; st.cloud = lo * T - 900; if (hi > 172) { st.drums.forEach(q => { q.ph = 'lie'; q.a = Math.PI / 2; q.m.off = false; }); } tries++; let t = 0; const goal = Math.min(266, hi + 22) * T, f0 = G.falls;
        while (t < 75) { cpuApply(H, brain.think(mem, H, G.players[1 - human], P.DT, Object.assign(cpuInfo(H), { partnerCpu: true, first: false })) || {}); P.step(P.DT); G.clock += P.DT; t += P.DT; if (G.players.every(p => p.alive && p.x > goal) || st.raft.go) break; }
        if (t >= 75) { bad++; out.push(`human ${human}: Pip ${c} Bo ${cb}: not on their way after 75 s, now ${G.players.map(p => (p.x / T).toFixed(1) + ',' + (cpuFeet(p) / T).toFixed(1)).join(' / ')} cloud ${(st.cloud / T).toFixed(0)} falls ${G.falls - f0}`); } else if (t > 45) { out.push(`   slow: human ${human} Pip ${c} Bo ${cb} ${t.toFixed(0)} s falls ${G.falls - f0}`); } }
    } else if (code === '9-2') {
      const places = [['ledge', 60], ['slab', 100]]; for (let k = 0; k <= 6; k++) for (const x of [60, 200, 330, 420, 520, 565]) places.push([k, x]);
      for (const human of [0, 1]) for (const A of places) for (const B of places) for (const first of [false, true]) { if (j++ % (n * 5) !== w) continue;
        G.manual = true; G.cpuOn = [human === 1, human === 0]; P.loadLevel(lv); G.mode = 'play'; const st = G.mst, H = G.players[human], brain = CPU.brains[cpuBrainKey(G.level.def)], mem = {}; const put = (h, [k, x]) => { const g = k === 'ledge' ? st.ledge : k === 'slab' ? st.slabs[st.slabs.length - 1] : st.fseg.find(f => f.kind !== 'stair' && f.k === k && x >= f.L[0] && x <= f.L[2]); if (!g) return false; const s = k === 'ledge' ? x : k === 'slab' ? x : x - g.L[0]; Object.assign(h, { g, s, x: k === 'ledge' ? SFQ.gap[1] + x : k === 'slab' ? g.x0 + x : SFQ.hotel.x + x, y: k === 'ledge' || k === 'slab' ? SFQ.y : SFQ.y - k * SFQ.hotel.h, safe: [g, s] }); return true; };
        st.quake = 5; if (!put(st.h[0], A) || !put(st.h[1], B)) continue; const top = Math.max(...[A, B].map(q => typeof q[0] === 'number' ? q[0] : 0)); if (top > 1) st.robe.gone = 4; st.tear = 2600; tries++; let t = 0;
        while (t < 90 && !st.fall) { cpuApply(H, brain.think(mem, H, G.players[1 - human], P.DT, Object.assign(cpuInfo(H), { partnerCpu: true, first })) || {}); P.step(P.DT); G.clock += P.DT; t += P.DT; }
        if (!st.fall) { bad++; out.push(`human ${human} first ${first}: Pip ${A} Bo ${B}: not both on the roof after 90 s, now ${st.h.map(h => h.g ? h.g.kind + h.g.k + ' ' + Math.round(MODES.quake.local(st, h.x, h.y)[0]) : 'air').join(' / ')} falls ${st.falls}`); } }
    } else {
      for (const human of [0, 1]) for (let x = 300; x < 11000; x += 170) for (const d of [-800, -450, 450, 800]) { if (j++ % n !== w) continue; const xb = x + d; if (xb < 200 || xb > 11300) continue; const ok = X => { const y = ASH.y(X); return y !== null && ASH.y(X - 40) !== null && ASH.y(X + 40) !== null; }; if (!ok(x) || !ok(xb)) continue; if (Math.max(x, xb) > 5300 && Math.min(x, xb) < 5560) continue;
        G.manual = true; G.cpuOn = [human === 1, human === 0]; P.loadLevel(lv); G.mode = 'play'; const st = G.mst, H = G.players[human], brain = CPU.brains[cpuBrainKey(G.level.def)], mem = {}; const lo = Math.min(x, xb), hi = Math.max(x, xb);
        st.part = x > 7300 ? 2 : x > 4140 ? 1 : 0; for (const m of st.mounds) if (m.x < lo) m.hp = 0; for (const q of st.bridges) if (q.x0 < lo) q.k = 1; for (const q of st.lamps) if (q.x < lo) q.lit = 1; [x, xb].forEach((X, i) => Object.assign(st.h[i], { x: X, y: ASH.y(X), g: 'land', safe: X, sy: ASH.y(X) }));
        // Pip ahead of a gap that needs Bo's wind can't be: skip pairs with an unmade bridge between them when Bo is the one ahead
        if (st.bridges.some(q => !q.k && q.x0 >= lo && q.x1 <= hi)) continue; tries++; let t = 0, best = 0; const goal = hi + 500;
        while (t < 60) { cpuApply(H, brain.think(mem, H, G.players[1 - human], P.DT, Object.assign(cpuInfo(H), { partnerCpu: true, first: false })) || {}); P.step(P.DT); G.clock += P.DT; t += P.DT; if (Math.min(st.h[0].x, st.h[1].x) > goal || st.part >= 3) break; }
        if (t >= 60) { bad++; out.push(`human ${human}: Pip ${x} Bo ${xb}: not on their way after 60 s, now ${st.h.map(h => Math.round(h.x) + ',' + Math.round(h.y) + (h.g || 'air'))} falls ${st.falls || 0}`); } }
    }
    out.push(tries + ' tries, ' + bad + ' bad'); return out;
  }, [code, +w, +n]);
  console.log(lines.join('\n')); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
