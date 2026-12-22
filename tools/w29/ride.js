#!/usr/bin/env node
// 29-3 Runaway Rickshaw with the computer on both sides.
//   node tools/w29/ride.js run [from z] [who:secs]      the whole ride: time, dumplings and spills at each place, what went wrong.
//                                                       1:0.3 = Bo is a person who does everything 0.3 s late
//   node tools/w29/ride.js shots <z,ts,+S,...> <folder> [from z]    pictures: z = that far down, ts = s seconds into the last leap,
//                                                       +S = S seconds later, dS = S seconds into the fight on the bridge
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const [what = 'run', a1, a2, a3] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 400)));
  await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=1'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(100);
  await page.evaluate(([from, late]) => {
    const P = window.__pipbo, G = P.G; document.getElementById('overlay').style.display = 'none'; MODES.rickshaw.testX = from; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '29-3')); G.introT = 0; window.log = []; if (late) { const [who, secs] = late.split(':').map(Number), q = []; P.CPU.filter = (p, out) => { if (p.id !== who) return out; q.push(Object.assign({}, out)); return q.length > secs * 120 ? q.shift() : {}; }; }
    window.go = (s, max = 90) => { let n = 0; const st = G.mst, v = +String(s).replace(/^[a-z+]/, ''), t0 = st.clock, done = { t: () => st.fly && st.fly.t >= v, d: () => { if (st.boss && window.d0 === undefined) window.d0 = st.clock; return window.d0 !== undefined && st.clock - window.d0 >= v; }, '+': () => st.clock - t0 >= v }[s[0]] || (() => st.z >= v);
      while (n++ < 120 * max && G.mode === 'play' && !done()) { const c = st.stats.spills; P.step(P.DT); G.clock += P.DT; if (st.stats.spills > c) window.log.push([Math.round(st.z), st.pops.length ? st.pops[st.pops.length - 1].s : '', Math.round(st.x)]); if (n % 2) for (const p of G.players) P.heroAnim(p); if (n % 4 === 0) P.updateParticles(P.DT * 4); } return { at: s, ok: done(), z: Math.round(st.z), x: Math.round(st.x), t: +G.time.toFixed(1), state: st.state, bao: st.got + '/' + st.total, spills: st.stats.spills, mode: G.mode }; };
  }, [+(what === 'run' ? a1 : a3) || 0, what === 'run' ? a2 : '']);
  if (what === 'run') { const S = await page.evaluate(() => MODES.rickshaw.START.slice(1).concat(MODES.rickshaw.END - 60)); for (const s of [...S.map(String), 't6']) { const r = await page.evaluate(s => window.go(s, 150), s); console.log(JSON.stringify(r)); if (!r.ok) break; } console.log(await page.evaluate(() => JSON.stringify(G.mst.stats) + '\n' + window.log.map(q => q.join(' ')).join(' | '))); }
  else { fs.mkdirSync(a2, { recursive: true }); for (const s of a1.split(',')) { const r = await page.evaluate(s => { const r = window.go(s, 100); HUD.title = null; const t0 = performance.now(); for (let k = 0; k < 3; k++) window.__pipbo.render(1 / 60); r.ms = Math.round((performance.now() - t0) / 3); return r; }, s), f = path.join(a2, 's' + s.replace('+', 'p') + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); console.log(f, JSON.stringify(r)); } }
  await browser.close();
})();
