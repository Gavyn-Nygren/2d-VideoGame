#!/usr/bin/env node
// Pictures of 5-3's mountain at any place, without playing there.
//   node tools/w5/ice-tour.js <out folder> "c1;r0,900;r2,2400,-120" [--x2] [--flat] [--zoom=1.1]
// c<k> is cave k as the camera shows it (c1,300 = 300 px to the right in it), r<k>,<px>[,<up>] a spot on ride k.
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
      const P = __pipbo, G = P.G, [a, b, up] = spot.split(','), k = +a.slice(1); P.loadLevel(P.LEVELS.findIndex(q => q.name === 'Ice Slide')); G.introT = 0; const st = G.mst; for (let j = 0; j < k; j++) { st.moves = 0; iceRoom(j); iceGo(j); } iceRoom(k); G.clock += 20;
      if (a[0] === 'r') { iceGo(k); G.slow = 1; st.slowEnd = 0; const R = st.ride, x = R.x0 + +b; st.rd.forEach((r, i) => { r.x = x + (i ? 0 : 44); r.y = (rideY(R, r.x, i) || rideY(R, r.x + 200, i) || R.y1) - (+up || 0); r.air = !!+up; r.v = 420; }); if (st.yeti) { st.yeti.mode = 'run'; st.yeti.x = x - 260; st.yeti.y = rideY(R, x - 260, -1); st.yeti.v = 400; } for (const q of Pickups.list) if (q.x < x) q.by = q.by || null; }
      for (let q = 0; q < 6; q++) { P.step(P.DT); G.clock += P.DT; } Cam.reset(); if (a[0] === 'c' && b) { Cam.lock(null); Cam.x += +b; } if (zoom) Cam.z = zoom; for (const p of G.players) P.heroAnim && P.heroAnim(p); P.HUD.title = null;
      const t0 = performance.now(); for (let r = 0; r < 3; r++) P.render(r === 2 ? 1 / 60 : 1 / 15); return Math.round(performance.now() - t0) + ' ms, ' + InkLand.map.size + ' pieces';
    }, { spot, zoom: +opt('zoom', 0) });
    const f = path.join(out, `p-${String(++n).padStart(2, '0')}-${spot.replace(/,/g, '_')}.png`); await page.screenshot({ path: f }); console.log(f, ms);
  }
  await browser.close();
})();
