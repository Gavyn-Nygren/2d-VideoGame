#!/usr/bin/env node
// 31-2 Ant Hill Heist with the computer on both sides.
//   node tools/w31/heist.js run [from x]            the whole way: time at each hall, what went wrong
//   node tools/w31/heist.js shots <x,x,...> <folder> [from x]    pictures as the crumb passes each x (t+N = N s after the end)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const [what = 'run', a1, a2, a3] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 400)));
  await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=1'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(100);
  await page.evaluate(from => { const P = window.__pipbo, G = P.G; document.getElementById('overlay').style.display = 'none'; MODES.antheist.testX = from; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '31-2')); G.introT = 0; window.go = (x, max = 400) => { let n = 0; const st = G.mst; while (n++ < 120 * max && G.mode === 'play' && !(x >= 0 ? st.cr.x >= x : st.state === 'end' && st.endT >= -x)) { P.step(P.DT); G.clock += P.DT; if (n % 2) for (const p of G.players) P.heroAnim(p); } return { x: Math.round(st.cr.x), y: Math.round(st.cr.y), t: +G.time.toFixed(1), v: Math.round(st.cr.vx), sugar: st.sugar + '/' + st.total, mode: G.mode }; }; }, +(what === 'run' ? a1 : a3) || 0);
  if (what === 'run') { for (const x of [2300, 4560, 6760, 8420, 11960, 13500, 17010, 18900, -4]) { const r = await page.evaluate(x => window.go(x, 120), x); console.log(x, JSON.stringify(r)); if (r.x < x - 5 && x > 0) { console.log(await page.evaluate(() => { const st = G.mst, p = MODES.antheist.plan(st); return JSON.stringify({ act: p.act, why: p.why && p.why.kind, cr: st.cr, in: G.players.map(q => q.input) }); })); break; } } console.log(await page.evaluate(() => JSON.stringify(G.mst.stats))); }
  else { fs.mkdirSync(a2, { recursive: true }); for (const s of a1.split(',')) { const x = s[0] === 't' ? -s.slice(1) : +s, r = await page.evaluate(x => { const r = window.go(x, 120); HUD.title = null; const t0 = performance.now(); for (let k = 0; k < 3; k++) window.__pipbo.render(1 / 60); r.ms = Math.round((performance.now() - t0) / 3); return r; }, x), f = path.join(a2, 'h' + s + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); console.log(f, JSON.stringify(r)); } }
  await browser.close();
})();
