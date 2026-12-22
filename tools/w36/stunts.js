#!/usr/bin/env node
// 36-4 Stunt Show Showdown: one act played many times, to see how close the skills are.
//   node tools/w36/stunts.js [act 1-5|all] [n] [skill of Pip] [skill of Bo]      e.g. node tools/w36/stunts.js 3 8 hard normal
// Prints for each run the length and the points, and for the act who won how often. No drawing.
'use strict';
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const [act = 'all', n = '6', a = 'normal', b = 'normal'] = process.argv.slice(2), acts = act === 'all' ? [1, 2, 3, 4, 5] : [+act];
  const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => console.log('page error:', e.message));
  await page.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo); await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; });
  for (const r of acts) {
    const res = await page.evaluate(({ r, n, a, b }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, q) => P.levelCode(q) === '36-4'), out = [];
      for (let k = 0; k < n; k++) {
        G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; CPU.skillOf = [a, b]; G.match.round = r; MODES.stuntshow.resetRound(r, { wins: [0, 0] }); const st = G.mst; let t = 0;
        while (!st.end && t < 70 * 120) { P.step(P.DT); G.clock += P.DT; if (++t % 6 === 0) G.particles.length = 0; }
        out.push({ secs: +st.t.toFixed(1), pts: st.P.map(q => q.pts), falls: st.stat.falls });
      }
      return { name: G.mst.act.name, out };
    }, { r, n: +n, a, b });
    const w = [0, 0, 0]; for (const q of res.out) w[q.pts[0] > q.pts[1] ? 0 : q.pts[1] > q.pts[0] ? 1 : 2]++;
    console.log(`act ${r} ${res.name}: Pip (${a}) ${w[0]}, Bo (${b}) ${w[1]}, ties ${w[2]}   ` + res.out.map(q => `${q.pts.join('-')} in ${q.secs}s, falls ${q.falls.join('/')}`).join('; '));
  }
  await browser.close();
})();
