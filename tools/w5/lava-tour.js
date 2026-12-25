#!/usr/bin/env node
// Pictures of 5-4's climb at any height, without playing there.
//   node tools/w5/lava-tour.js <out folder> "p0,3;p1,20,b;p4,30,b,260;r,12;f,3" [--x2] [--flat] [--zoom=1.22]
// p<k>,<h>[,b][,<gap>[,<x>]] is part k (0..4) with the middle of the picture h rows over its floor; b = with all its steps built;
// gap = how far under the middle the lava stands (px); x = the middle, px. r,<s> is the ride s seconds in, f,<s> the flight.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), [out, list] = args.filter(a => !a.startsWith('--')), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: args.includes('--x2') ? 2 : 1 })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if (m.type() === 'error' || /Light/.test(m.text())) console.log(m.text().slice(0, 300)); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + (args.includes('--flat') ? '?lumen=0' : '?lumen=1'));
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; __pipbo.G.manual = true; __pipbo.G.cpuOn = [false, false]; });
  let n = 0;
  for (const spot of list.split(';')) {
    const ms = await page.evaluate(({ spot, zoom }) => {
      const P = __pipbo, G = P.G, [a, ...o] = spot.split(','), M = MODES.lava; P.loadLevel(P.LEVELS.findIndex(q => q.name === 'Rising Lava')); G.introT = 0; const st = G.mst; G.clock += 20; let cy = 0, cx = 600;
      const nums = o.filter(v => v !== 'b').map(Number), step = s => { for (let q = 0; q < s * 120; q++) { P.step(P.DT); G.clock += P.DT; } };
      if (a[0] === 'p') {
        const k = +a.slice(1), S = st.secs[k]; if (k) M.enterPart(st, k); cy = (S.floorR - nums[0]) * T; cx = nums[2] || 600; if (o.includes('b')) for (const g of Object.values(st.groups)) if (g.sec === k) { for (const cl of g.cells) M.buildCell(g, cl); g.state = 'on'; for (const cl of g.cells) { cl.t = 1; cl.flash = 0; } }
        const r = Math.min(S.floorR, Math.round(cy / T) + 3), spots = []; for (let R = r; R < S.floorR + 2 && spots.length < 2; R++) for (let c = 6; c < 34; c++) if ('#='.includes(st.tall[R][c]) && '.'.includes(st.tall[R - 1][c]) && spots.length < 2 && (!spots.length || c > spots[0][0] + 1)) spots.push([c, R]); G.players.forEach((p, i) => { const q = spots[i] || [10 + i * 2, S.floorR]; p.x = q[0] * T; p.y = q[1] * T - p.h; p.vy = 0; p.grounded = true; });
        const gap = nums[1] || 900; st.lavaY = cy + gap; st.wait = 99; for (let q = 0; q < 6; q++) { P.step(P.DT); G.clock += P.DT; st.lavaY = cy + gap; } Cam.reset(); HUD.title = null;
      } else {
        const S = st.secs[4]; M.enterPart(st, 4); const D = S.seal; M.openHatch(); G.players.forEach((p, i) => { p.x = (D.x0 + D.x1) / 2 + (i ? 30 : -52); p.y = D.y - p.h; p.vy = 0; p.grounded = true; }); st.lavaY = S.floorR * T; step(3.2); Cam.reset(); for (let q = 0; q < 90 && !st.ride; q++) step(0.1); const R = st.ride; if (!R) return 'no ride';
        const fly = a[0] === 'f'; for (let q = 0; q < 700 && !(fly ? R.mode === 'fly' || R.mode === 'land' : R.mode === 'dance'); q++) step(0.05); step(nums[0]); cy = null;
      }
      if (zoom) Cam.z = zoom; if (cy !== null) { Cam.lock && Cam.lock(null); Cam.x = cx - W / 2 / Cam.z; Cam.y = cy - H / 2 / Cam.z; }
      const t0 = performance.now(); for (let r = 0; r < 3; r++) P.render(r === 2 ? 1 / 60 : 1 / 15); return Math.round(performance.now() - t0) + ' ms' + (st.ride ? ' ride ' + st.ride.mode : '');
    }, { spot, zoom: +opt('zoom', 0) });
    const f = path.join(out, `q-${String(++n).padStart(2, '0')}-${spot.replace(/,/g, '_')}.png`); await page.screenshot({ path: f }); console.log(f, ms);
  }
  await browser.close();
})();
