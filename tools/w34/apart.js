#!/usr/bin/env node
// 34-2 with the two of them torn apart: each hero is set down on every spot of a part (and of the part before it), and two
// computers have to find together again and get on to the next part. Finds places nobody comes back from.
//   node tools/w34/apart.js [part=1,2,3,4,5,6] [secs=110] [--one=k:ax,ay:bx,by] [--trace]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), plain = args.filter(a => !a.startsWith('--')), parts = (plain[0] || '1,2,3,4,5,6').split(',').map(Number), secs = +(plain[1] || 110), one = (args.find(a => a.startsWith('--one=')) || '').slice(6), trace = args.includes('--trace');
// x in tiles, h = tiles above the beach
const SPOTS = {
  1: [[4, 0], [20, 0], [24.5, 0], [30, 0], [41, 1], [54, 0]],
  2: [[52, 0], [59.4, 0], [70, 0], [83.6, 0], [60, 2.5], [60.4, 7.5], [64, 10], [72, 10], [79, 10], [67, 21], [75.5, 21], [63.4, 23.5], [60.2, 25.9], [66, 30], [74, 30]],
  3: [[78, 48], [80, 44], [88, 44], [91, 44], [96, 44], [102, 44], [105.5, 44], [111, 44], [114, 46], [116.5, 44], [117.8, 49], [119.6, 44], [123, 20]],
  4: [[122, 20], [126, 20], [128.4, 20], [130.6, 23], [131.5, 21.4], [134, 20], [139, 20], [145, 20]],
  5: [[154, 42], [158, 43.5], [167.6, 42], [171, 42], [178, 40]],
  6: [[258.8, 12], [265, 12], [274, 12], [286, 12]],
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0, n = 0; p.on('pageerror', e => { console.log('ERROR', e.message); bad++; });
  await p.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; __pipbo.K3D.noRender = true; document.getElementById('overlay').style.display = 'none'; });
  const jobs = []; if (one) { const [k, a, c] = one.split(':'); jobs.push([+k, a.split(',').map(Number), c.split(',').map(Number), 0], [+k, a.split(',').map(Number), c.split(',').map(Number), 1]); }
  else for (const k of parts) for (const a of SPOTS[k]) for (const c of SPOTS[k]) for (const old of k === 2 || k === 3 ? [0, 1] : [0]) jobs.push([k, a, c, old]);
  for (const [k, a, c, old] of jobs) {
    n++; const r = await p.evaluate(({ k, a, c, old, secs, trace }) => {
      const RATE = 8, P = __pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, j) => P.levelCode(j) === '34-2'), M = MODES.icefort, log = []; G.manual = true; G.cpuOn = [true, true]; CPU.errs.clear(); P.loadLevel(i); G.introT = 0; G.mode = 'play'; const st = G.mst;
      const gone = q => { q.hp = 0; M.block(q, '.'); }, all = () => { for (const s of st.steps) { s.off = false; s.t = 1; } };
      // what has been done by then (old: the part has been played through already and they tumbled back)
      if (k > 1) gone(st.blocks[0]); if (k === 2 && old) { all(); st.face.done = true; st.face.t = 5; } if (k > 2) { all(); st.face.done = true; st.face.t = 5; } if (k === 3 && old) st.foes.forEach(f => { if (f.k === 'bow') f.dead = 3; }); if (k > 3) st.foes.forEach(f => { f.dead = 3; if (f.b) gone(f.b); }); if (k > 4) { gone(st.blocks.find(q => q.kind === 'stone')); st.cat.tied = false; st.cat.arm = 1; st.spoon.off = true; }
      if (k === 6) { st.ram.done = true; st.deck.off = true; st.gate = 0.5; st.ram.d = 2650; } st.part = k; st.cp = [0, 0, 1, 4, 6, 7, 8][k];
      [a, c].forEach(([x, h], j) => { const q = G.players[j]; q.x = x * 30 - q.w / 2; q.y = (80 - h) * 30 - q.h - 1; q.vx = q.vy = 0; if (x > 169 && x < 256) q.y = IFR.at(x * 30 - IFR.x0) - q.h - 1; });
      const on = () => (k < 6 ? st.part > k && G.players.every(q => q.alive) && Math.abs(G.players[0].x - G.players[1].x) < 420 && G.players.every(q => (k < 3 ? M.hOf(q) > (k === 1 ? -1 : 43) : true) && q.x / 30 > [0, 55, 77, 120, 152, 200][k]) : !!st.win); let t = 0;
      for (; t < secs && G.mode === 'play' && !on(); t += DT) { P.step(DT); G.clock += DT; if (trace && Math.floor(t * RATE) !== Math.floor((t - DT) * RATE)) log.push(t.toFixed(2) + ' ' + st.part + ' ' + G.players.map(q => (q.x / 30).toFixed(1) + ',' + M.hOf(q).toFixed(1) + ' ' + Object.keys(CPU.last[q.id]).filter(n => CPU.last[q.id][n]).join('+')).join(' | ')); }
      return { ok: on() || G.mode !== 'play', t: Math.round(t), at: G.players.map(q => (q.x / 30).toFixed(1) + ',' + M.hOf(q).toFixed(1)).join(' | '), errs: [...CPU.errs], log };
    }, { k, a, c, old, secs, trace });
    if (r.log.length) console.log(r.log.join('\n')); if (!r.ok || r.errs.length) { bad++; console.log(`part ${k}${old ? ' (second time)' : ''} Pip on ${a} Bo on ${c}: not on after ${r.t}s, they are at ${r.at} ${r.errs.join(' ')}`); } else if (r.t > 60) console.log(`part ${k}${old ? ' (second time)' : ''} Pip on ${a} Bo on ${c}: slow, ${r.t}s`);
  }
  console.log(`${n} cases, ${bad} bad`); await b.close(); process.exitCode = bad ? 1 : 0;
})();
