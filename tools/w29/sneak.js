#!/usr/bin/env node
// 29-2 Shadow Sneak with the computer on both sides.
//   node tools/w29/sneak.js run [from x]               the whole way: time at each place, what went wrong (from -x = on the way out)
//   node tools/w29/sneak.js shots <x,rx,ts,...> <folder> [from x]    pictures: x = both past x on the way in, rx = both past x on
//                                                      the way out, ts = s seconds into the flight, cS = S s after the scroll, +S = S s later
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const [what = 'run', a1, a2, a3] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 400)));
  await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=1'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(100);
  await page.evaluate(from => {
    const P = window.__pipbo, G = P.G; document.getElementById('overlay').style.display = 'none'; MODES.shadowsneak.testX = from; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '29-2')); G.introT = 0;
    window.go = (s, max = 90) => { let n = 0; const st = G.mst, v = +String(s).replace(/^[a-z+]/, ''), t0 = st.clock, lo = () => Math.min(st.h[0].x, st.h[1].x), hi = () => Math.max(st.h[0].x, st.h[1].x), done = { r: () => st.state !== 'go' && st.state !== 'cat' && hi() <= v, t: () => st.fly && st.fly.t >= v, c: () => st.cat && st.cat.t >= v, '+': () => st.clock - t0 >= v }[s[0]] || (() => st.state === 'go' && lo() >= v);
      while (n++ < 120 * max && G.mode === 'play' && !done()) { P.step(P.DT); G.clock += P.DT; if (n % 2) for (const p of G.players) P.heroAnim(p); if (n % 4 === 0) P.updateParticles(P.DT * 4); } return { at: s, ok: done(), x: st.h.map(h => Math.round(h.x)), t: +G.time.toFixed(1), state: st.state, coins: st.got + '/' + st.total, mode: G.mode }; };
  }, +(what === 'run' ? a1 : a3) || 0);
  if (what === 'run') { for (const s of ['1500', '2300', '3150', '4000', '4640', '5300', '6100', '6700', '7280', '7700', '8450', 'c0', 'r7650', 'r5240', 'r3260', 'r1000', 't0', 't5']) { const r = await page.evaluate(s => window.go(s, 70), s); if (r.ok) { console.log(JSON.stringify(r)); continue; } console.log('STUCK', JSON.stringify(r)); console.log(await page.evaluate(() => { const st = G.mst; return JSON.stringify({ pl: [0, 1].map(i => { const q = MODES.shadowsneak.plan(st, i); return { act: q.act, x: q.x, g: q.g && q.g.n, dist: q.dist }; }), h: st.h.map(h => ({ x: h.x, y: h.y, hid: h.hid, bask: h.bask, swim: h.swim, air: h.air, br: h.breath })), g: st.guards.map(g => [g.state, Math.round(g.x), g.face, g.basket]), in: G.players.map(q => q.input), aim: st.aim }); })); break; } console.log(await page.evaluate(() => JSON.stringify(G.mst.stats))); }
  else { fs.mkdirSync(a2, { recursive: true }); for (const s of a1.split(',')) { const r = await page.evaluate(s => { const r = window.go(s, 100); HUD.title = null; const t0 = performance.now(); for (let k = 0; k < 4; k++) window.__pipbo.render(1 / 60); r.ms = Math.round((performance.now() - t0) / 4); return r; }, s), f = path.join(a2, 's' + s.replace('+', 'p') + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); console.log(f, JSON.stringify(r)); } }
  await browser.close();
})();
