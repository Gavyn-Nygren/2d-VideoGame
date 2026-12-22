#!/usr/bin/env node
// 29-1 Rooftop Moonlight Run with people who do less than the computer:
//   node tools/w29/roofrun.js [who=both|0|1] [kind=cpu|late:0.3|nohook|noslide|run|masher] [seeds=1,2] [max=500]
//   cpu  the computer as it is     late:S  sees everything S seconds late     nohook  never presses the hook     noslide  never ducks
//   run  only holds right and jumps at the edges     masher  runs right and presses jump and hook at random
//   Prints the time, the stats, when every part began and where each whoops happened (part, roof, who @ px past the roof's end).
'use strict';
const path = require('path'), { chromium } = require('playwright'), a = process.argv.slice(2), who = a[0] || 'both', kind = a[1] || 'cpu', seeds = (a[2] || '1').split(',').map(Number), max = +(a[3] || 500);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => console.log('ERR', String(e.stack).slice(0, 400)));
  await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  for (const seed of seeds) console.log(who, kind, seed, JSON.stringify(await p.evaluate(({ who, kind, max, seed }) => {
    let s = seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, P = window.__pipbo, G = P.G; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex(l => l.mode === 'roofrun')); G.mst.log2 = []; const late = kind.startsWith('late') ? +kind.split(':')[1] : 0, q = [[], []], mash = [{ t: 0 }, { t: 0 }], parts = []; let part = -1, state = '';
    P.CPU.filter = (pl, out, dt) => {
      if (who !== 'both' && +who !== pl.id) return out; const st = G.mst; if (late) { q[pl.id].push(out); return q[pl.id].length > late * 120 ? q[pl.id].shift() : {}; } if (kind === 'nohook') { if (st.h[pl.id].on === st.c.bell.r || st.part === 5 || st.state === 'tower') return out; delete out.act; } if (kind === 'noslide') delete out.down; if (st.state !== 'go') return out;
      if (kind === 'run') return { right: true, jump: out.jump, act: st.h[pl.id].on === st.c.bell.r || st.h[pl.id].on === st.c.last ? out.act : undefined, left: false }; if (kind === 'masher') { const m = mash[pl.id]; if ((m.t -= dt) <= 0) { m.t = 0.15 + rnd() * 0.5; m.o = { right: rnd() < 0.85, jump: rnd() < 0.45 ? 'hold' : undefined, act: rnd() < 0.45 ? 'hold' : undefined, down: rnd() < 0.1 }; } return Object.assign({}, m.o); } return out;
    };
    let k = 0; for (; k < max * 120 && G.mode === 'play'; k++) { P.step(P.DT); const st = G.mst; if (st.part !== part || (st.state !== state && st.state !== 'go')) { part = st.part; state = st.state; parts.push(Math.round(k / 120) + ':' + (part + 1) + state); } } P.CPU.filter = null; const st = G.mst;
    return { mode: G.mode, t: Math.round(k / 120), lit: st.lit + '/' + st.total, stats: st.stats, parts: parts.join(' '), at: st.log2.join(', ') };
  }, { who, kind, max, seed }))); await b.close();
})();
