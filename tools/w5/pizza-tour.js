#!/usr/bin/env node
// Pictures of 5-2's round at any place, without walking there.
//   node tools/w5/pizza-tour.js <out folder> "400;steps,120;tram,900;lift,500" [--x2] [--flat] [--zoom=1.2]
// A place is an x of the level, or a part and px on from its start; lift,<h> is the lift h px up the tower.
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
    const ms = await page.evaluate(spot => {
      const P = __pipbo, G = P.G; P.loadLevel(P.LEVELS.findIndex(q => q.name === 'Pizza Delivery')); G.introT = 0; const st = G.mst, R = st.R, [a, b] = spot.split(','), up = a === 'lift', x = up ? R.lift.xc : isNaN(+a) ? R.parts.find(q => q.key === a).x + (+b || 0) : +a;
      const put = X => { st.X = X; st.V = 0; for (const p of st.pc) { p.xc = X + (p.id ? 1 : -1) * PIZ.span / 2; p.feet = pizSupport(st, p.xc); p.vy = 0; p.grounded = true; } }; st.part = R.partAt(x); for (const q of R.stops) if (q.cx < x - 40 && !(up && q.k === R.stops.length - 1)) { st.stop = q.k + 1; q.happy = undefined; } R.loads.forEach((l, i) => { if (l.x < x) { st.load = i + 1; st.n = l.to; } }); for (const l of [R.birds, R.brakes]) for (const q of l) if (q.x < x) st.hit.add(q);
      if (st.tram && x > R.tram.x1 + 100) { st.tram.x = R.tram.x1; st.tram.done = true; } else if (st.tram && x > R.tram.x0 + 60) { st.tram.x = x; st.tram.on = true; st.tram.v = 200; } if (up) { st.lift.y = R.lift.y0 - +b; st.lift.on = true; } put(x); Cam.lead = null; Pickups.list && Pickups.list.forEach(q => { if (q.x < x - 60) q.got = true; });
      for (let k = 0; k < 30; k++) { P.step(P.DT); G.clock += P.DT; } Cam.reset(); for (let k = 0; k < 4; k++) { P.step(P.DT); G.clock += P.DT; } for (const p of G.players) P.heroAnim && P.heroAnim(p); P.HUD.title = null;
      const t0 = performance.now(); for (let r = 0; r < 3; r++) P.render(r === 2 ? 1 / 60 : 1 / 15); return Math.round(performance.now() - t0);
    }, spot);
    const f = path.join(out, `p-${String(++n).padStart(2, '0')}-${spot.replace(',', '')}.png`); await page.screenshot({ path: f }); console.log(f, ms + ' ms');
  }
  await browser.close();
})();
