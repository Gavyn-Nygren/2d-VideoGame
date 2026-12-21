#!/usr/bin/env node
// 29-4 Throwing Star Duel with the computer on both sides.
//   node tools/w29/duel.js shots <round:secs,...> <folder>      pictures of round n after so many seconds (secs 'k' = the ink page at the end)
//   node tools/w29/duel.js wins [matches=10] [easy|normal|hard for Pip] [for Bo] [round 1..5]    who wins, how long rounds last
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const [what = 'shots', a1 = '1:4,2:9,3:5,4:9,5:16', a2 = 'build/duel', a3, a4] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 500)));
  await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=' + (what === 'shots' ? 1 : 0)); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; window.load = (round, sk) => { const P = window.__pipbo, G = P.G; G.manual = true; G.cpuOn = [true, true]; if (sk) CPU.skillOf = sk; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '29-4')); G.introT = 0; if (round) G.mst.forceRound = round - 1; if (round) G.lmode.resetRound(round, { wins: [0, 0] }); }; window.run = (until, max = 60) => { const P = window.__pipbo; let n = 0; while (n++ < 120 * max && !until()) { P.step(P.DT); G.clock += P.DT; if (n % 2) for (const p of G.players) P.heroAnim(p); if (n % 4 === 0) P.updateParticles(P.DT * 4); } }; });
  await page.waitForTimeout(100);
  if (what === 'shots') {
    fs.mkdirSync(a2, { recursive: true });
    await page.evaluate(() => { load(1); for (let k = 0; k < 12; k++) window.__pipbo.render(1 / 20); }); // (the light pass fades in)
    for (const s of a1.split(',')) {
      const [r, t] = s.split(':'), info = await page.evaluate(([r, t]) => { load(+r); if (t === 'k') run(() => G.mst.ink && G.mst.ink.t > 0.1, 70); else run(() => G.mst.rt >= +t, 70); HUD.title = +t < 1 ? HUD.title : null; const t0 = performance.now(); for (let k = 0; k < 3; k++) window.__pipbo.render(1 / 60); return { t: +G.mst.rt.toFixed(1), bonks: G.mst.pl.map(P => P.bonks), stars: G.mst.stars.length, ms: Math.round((performance.now() - t0) / 3) }; }, [r, t]);
      const f = path.join(a2, 'd' + r + '-' + t + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 88 }); console.log(f, JSON.stringify(info));
    }
  } else {
    const out = await page.evaluate(([n, A, B, r]) => { const w = [0, 0, 0], secs = {}, why = {}; for (let i = 0; i < n; i++) { load(r ? r : 0, [A, B]); if (r) { run(() => G.match.phase !== 'live' && G.mst.res, 70); const q = G.mst.res.winner; w[q < 0 ? 2 : q]++; const k = 'round ' + r; (secs[k] = secs[k] || []).push(Math.round(G.mst.rt)); } else { let seen = 0; run(() => { if (G.match.history.length > seen) { const h = G.match.history[seen++]; const k = 'round ' + h.round; (secs[k] = secs[k] || []).push(Math.round(h.secs)); why[h.reason] = (why[h.reason] || 0) + 1; } return G.match.phase === 'over'; }, 420); const q = G.match.end ? G.match.end.matchWinner : 2; w[q < 0 ? 2 : q]++; } } return { wins: { Pip: w[0], Bo: w[1], draw: w[2] }, secs, why, last: G.mst.stat }; }, [+a1 || 10, a2.includes('/') ? 'normal' : a2, a3 || 'normal', +a4 || 0]);
    console.log(JSON.stringify(out, null, 1));
  }
  await browser.close();
})();
