#!/usr/bin/env node
// Pictures of 5-1's road trip at any place of the road, without driving there.
//   node tools/w5/car-tour.js <out folder> "start,300;farm,600;snap,900" [--x2] [--flat] [--l=0]
// Each place is a tag of the road (TRIP.pts) and px on from it. --l puts the car that far right of the middle line.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), [out, list] = args.filter(a => !a.startsWith('--')), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: args.includes('--x2') ? 2 : 1 })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 300)); });
  await page.goto('file://' + path.resolve(opt('root', path.join(__dirname, '..', '..')), 'index.html') + (args.includes('--flat') ? '?lumen=0' : '?lumen=1'));
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; __pipbo.G.manual = true; __pipbo.G.cpuOn = [false, false]; });
  let n = 0;
  for (const spot of list.split(';')) {
    const [tag, d] = spot.split(',');
    const ms = await page.evaluate(({ tag, d, l }) => {
      const P = __pipbo, G = P.G; P.loadLevel(P.LEVELS.findIndex(q => q.mode === 'car')); G.introT = 0; const st = G.mst, s = tripS(tag, d); if (s > tripS('ferryOut')) { st.ferry.state = 'done'; st.ferry.y = 3160; } Object.assign(st.car, tripCar(s, l)); st.camAt = null; st.car.i = tripNear(st.car.x, st.car.y).i; st.t = Math.max(st.t, 10);
      const part = TRIP.parts.reduce((a, p, i) => (tripS(p[0]) <= s ? i : a), 0); st.part = part; if (s > tripS('snap') + 40 && s < tripS('harbor')) st.brk = 'gone'; else st.brk = 'ok';
      for (let k = 0; k < 40; k++) { P.step(P.DT); G.clock += P.DT; } Cam.reset(); for (let k = 0; k < 6; k++) { P.step(P.DT); G.clock += P.DT; } for (const p of G.players) P.heroAnim && P.heroAnim(p);
      P.HUD.title = null; const t0 = performance.now(); for (let r = 0; r < 3; r++) P.render(r === 2 ? 1 / 60 : 1 / 15); return Math.round(performance.now() - t0);
    }, { tag, d: +d || 0, l: +opt('l', 24) });
    const f = path.join(out, `car-${String(++n).padStart(2, '0')}-${tag}${d || ''}.png`); await page.screenshot({ path: f }); console.log(f, ms + ' ms');
  }
  await browser.close();
})();
