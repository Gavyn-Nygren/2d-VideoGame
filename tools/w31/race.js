#!/usr/bin/env node
// 31-4 Snail Race, one track at a time.
//   node tools/w31/race.js times [skills]        every track with the computer on both snails: time, gap, what happened
//   node tools/w31/race.js wins <n> [skills]    n races on every track: who wins, how big the gap is (skills may say idle)
//   node tools/w31/race.js shots <round> <x,x,...> <folder> [skills]   pictures when the leader passes each x (px)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const [what = 'times', a1, a2, a3, a4] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e));
  await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=1');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(100);
  const load = (round, skills) => page.evaluate(({ round, skills }) => {
    const P = window.__pipbo, G = P.G; document.getElementById('overlay').style.display = 'none'; MODES.snailrace.testRound = round;
    G.manual = true; const sk = (skills || 'normal,normal').split(','); G.cpuOn = sk.map(s => s !== 'idle'); CPU.skillOf = sk;
    P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '31-4')); G.introT = 0;
    window.runTo = x => { const st = G.mst; let n = 0; while (n++ < 120 * 90 && G.mode === 'play' && !(G.match.phase === 'live' && Math.max(st.pl[0].x, st.pl[1].x) >= x) && !(st.res && x > 1e8)) { P.step(P.DT); G.clock += P.DT; if (n % 2) for (const p of G.players) P.heroAnim(p); } return { t: +st.t.toFixed(1), x: st.pl.map(p => Math.round(p.x)), v: st.pl.map(p => Math.round(p.v)) }; };
  }, { round, skills });
  if (what === 'times') for (let r = 0; r < 5; r++) {
    await load(r, a1);
    console.log(r + 1, JSON.stringify(await page.evaluate(() => { const r = window.runTo(1e9), s = window.__pipbo.G.mst.stat; return Object.assign(r, { hides: s.hides, bonks: s.bonks, roll: s.roll.map(Math.round), dew: s.dew, taxi: s.taxi, shoves: s.shoves, bowled: s.bowled, smash: s.smash }); })));
  } else if (what === 'wins') for (let r = 0; r < 5; r++) {
    const w = [0, 0, 0], gap = [], ts = []; for (let k = 0; k < +a1; k++) { await load(r, a2); const q = await page.evaluate(() => window.runTo(1e9)); const d = q.x[0] - q.x[1]; w[Math.abs(d) < 1 ? 2 : d > 0 ? 0 : 1]++; gap.push(Math.abs(d)); ts.push(q.t); }
    console.log(r + 1, 'Pip', w[0], 'Bo', w[1], 'draw', w[2], ' gap', Math.round(gap.reduce((a, b) => a + b) / gap.length), ' secs', (ts.reduce((a, b) => a + b) / ts.length).toFixed(1));
  } else {
    fs.mkdirSync(a3, { recursive: true }); await load(+a1 - 1, a4);
    for (const x of a2.split(',').map(Number)) {
      const r = await page.evaluate(x => { const P = window.__pipbo, r = window.runTo(x); P.HUD.title = null; const t0 = performance.now(); for (let k = 0; k < 4; k++) P.render(1 / 60); r.ms = Math.round((performance.now() - t0) / 4); return r; }, x);
      const f = path.join(a3, `r${a1}-${x}.jpg`); await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); console.log(f, JSON.stringify(r));
    }
  }
  await browser.close();
})();
