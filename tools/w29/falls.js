#!/usr/bin/env node
// 29-1: somebody who has fallen often is put on the next roof. From every roof, off either end, either hero:
//   node tools/w29/falls.js [seconds of the game after each fall, 20]
// Nobody may get past the bell or the rocket that way (then the end never came), and the pair has to get on.
'use strict';
const path = require('path'), { chromium } = require('playwright'), secs = +(process.argv[2] || 20);
(async () => {
  const b = await chromium.launch(), page = async part => {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => console.log('ERR', String(e.stack).slice(0, 300)));
    await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    return p.evaluate(([part, secs]) => {
      window.requestAnimationFrame = () => 0; const P = window.__pipbo, G = P.G, out = []; let n = 0; G.manual = true; G.cpuOn = [true, true];
      const load = () => { P.loadLevel(P.LEVELS.findIndex(l => l.mode === 'roofrun')); G.introT = 0; P.step(P.DT); }; load(); const N = G.mst.c.roofs.length;
      for (let i = part; i < N; i += 3) for (const right of [0, 1]) for (const id of [0, 1]) for (const fails of [1, 4]) {
        load(); const st = G.mst, c = st.c, r = c.roofs[i], bell = c.bell.r, rocket = c.rocket.r; if (r.x0 > rocket.x0) { st.part = 5; }
        if (r.x0 > bell.x0) st.log.done = -9;
        for (const h of st.h) Object.assign(h, { on: r, x: (r.x0 + r.x1) / 2 + h.id * 30, y: r.y, air: false, toss: null, vx: 0, vy: 0 }); const h = st.h[id]; Object.assign(h, { fails, air: true, x: right ? r.x1 + 45 : r.x0 - 45, y: r.y + 170, vy: 260 });
        for (let q = 0; q < 2; q++) { const pl = G.players[q]; pl.x = st.h[q].x; pl.y = st.h[q].y; }
        const from = Math.min(st.h[0].x, st.h[1].x); let over = '', best = from, seen = st.state; n++;
        for (let k = 0; k < secs * 120 && G.mode === 'play'; k++) { P.step(P.DT); for (const q of st.h) if (!q.toss && st.state === 'go') { if (st.part < 4 && q.x > rocket.x1 + 80) over = 'past the rocket'; if (st.part < 2 && !st.log.done && q.x > bell.x1 + 80) over = 'past the bell'; } best = Math.max(best, Math.min(st.h[0].x, st.h[1].x)); if (st.state !== 'go') seen = st.state; }
        if (over || (best < from + 200 && seen === 'go' && G.mode === 'play' && r !== c.last)) out.push(`roof ${i} ${right ? 'right' : 'left'} ${id ? 'Bo' : 'Pip'} fails ${fails}: ${over || 'no headway'} (part ${st.part}, ${st.state}, ${st.h.map(q => Math.round(q.x))})`);
      }
      return [n, out];
    }, [part, secs]);
  };
  const r = await Promise.all([0, 1, 2].map(page)); console.log(r.reduce((s, q) => s + q[0], 0) + ' falls, ' + r.reduce((s, q) => s + q[1].length, 0) + ' bad'); for (const q of r) for (const l of q[1]) console.log(l); await b.close();
})();
