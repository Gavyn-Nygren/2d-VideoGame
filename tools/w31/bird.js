#!/usr/bin/env node
// 31-3 Bird Attack Dash with people who do less than the computer:  node tools/w31/bird.js run [who=both|0|1] [kind=naive|noact|late:0.35] [max=400]
//   naive  only runs right and hops what is in the way (acts in the nest and at the worm); noact  like the computer but never throws or lifts the leaf
//   late:S  sees everything S seconds late.  Prints the time, how often they were caught, and where.
'use strict';
const path = require('path'), { chromium } = require('playwright'), a = process.argv.slice(2), who = a[1] || 'both', kind = a[2] || 'naive', max = +(a[3] || 400);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => console.log('ERR', String(e.stack).slice(0, 400)));
  await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  console.log(who, kind, JSON.stringify(await p.evaluate(({ who, kind, max }) => {
    const P = window.__pipbo, G = P.G; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex(l => l.mode === 'birddash')); const late = kind.startsWith('late') ? +kind.split(':')[1] : 0, q = [[], []], at = []; let n = 0;
    P.CPU.filter = (pl, out) => { if (who !== 'both' && +who !== pl.id) return out; const st = G.mst; if (late) { q[pl.id].push(out); return q[pl.id].length > late * 120 ? q[pl.id].shift() : {}; } if (st.tug || st.state !== 'go' && st.state !== 'run') return out; if (kind === 'noact') return Object.assign({}, out, { act: null }); const o = { right: true }, h = st.h[pl.id]; for (const w of st.c.obs) { const d = w.x - h.x; if (w.k === 'J' && d > 4 && d < (st.state === 'run' ? 70 : 52)) o.jump = 'tap'; if (w.k === 'D' && d > -20 && d < 80) o.down = true; } return o; };
    let k = 0; for (; k < max * 120 && G.mode === 'play'; k++) { P.step(P.DT); const s = G.mst.stats.snatched; if (s > n) { n = s; at.push(Math.round(k / 120) + 's@' + Math.round(G.mst.bird.mx)); } } P.CPU.filter = null;
    return { mode: G.mode, t: Math.round(k / 120), stats: G.mst.stats, seeds: G.mst.seeds, caught: at.join(' ') };
  }, { who, kind, max }))); await b.close();
})();
