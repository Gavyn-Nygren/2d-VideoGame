#!/usr/bin/env node
// Pictures along the way of a run the computer plays: look at a level as it is played, not only at its start.
// Needs Playwright (require('playwright')) and Chromium.
//
//   node tools/lumen/film.js <level> <seconds,seconds,...> <out folder> [--x2] [--game=<folder of another copy of the game>] [--no-light]
//   node tools/lumen/film.js 1-1 7,20,46,62 /tmp/film
//
// --x2 makes pictures twice as sharp (for people to look at). --game takes the pictures from another copy, such as a
// worktree of main, for a "before" of the same moment. --do="G.lmode.resetRound(4, { wins: [0, 0] })" runs a line of code
// first (P = window.__pipbo, G), here to look at a later round. The run stops at the finish: later times show the last picture.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');

const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), [code, list, out] = args.filter(a => !a.startsWith('--'));
if (!code || !list || !out) { console.log('usage: film.js <level> <seconds,...> <out folder> [--x2] [--game=dir] [--no-light]'); process.exit(1); }
const game = path.resolve((flags.find(f => f.startsWith('--game=')) || '').slice(7) || path.join(__dirname, '..', '..'));

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: flags.includes('--x2') ? 2 : 1 })).newPage();
  page.on('pageerror', e => console.log('page error:', e.message));
  page.on('console', m => { if (m.type() === 'error' || /^Light of/.test(m.text())) console.log('page error:', m.text().slice(0, 300)); });
  await page.addInitScript(() => { window.__k3dKeep = true; }); // (a 3D canvas keeps its picture for the screenshot)
  await page.goto('file://' + path.join(game, 'index.html') + (flags.includes('--no-light') ? '?lumen=0' : '?lumen=1'));
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(async c => {
    window.requestAnimationFrame = () => 0;
    const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === c);
    if (i < 0) throw Error('no level ' + c);
    document.getElementById('overlay').style.display = 'none';
    if (P.LEVELS[i].view3d) await P.K3D.need();
    const say = window.toast; let said = -9; window.toast = m => { say(m); said = G.clock; }; // (messages go away by the game's clock, not the real one)
    window.__toastEnd = () => { if (G.clock - said > 2.6) document.getElementById('toast').hidden = true; };
    G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0;
  }, code);
  const first = (flags.find(f => f.startsWith('--do=')) || '').slice(5); if (first) await page.evaluate(js => { new Function('P', 'G', js)(__pipbo, __pipbo.G); }, first);
  let was = 0;
  for (const s of list.split(',').map(Number)) {
    await page.evaluate(n => {
      const P = __pipbo, G = P.G, K = P.K3D, d3 = G.level.def.view3d, M = G.lmode;
      // (a 3D level is stepped undrawn; its camera and figures follow along for the last four seconds)
      if (d3) { K.noRender = false; P.render(1 / 60); K.noRender = true; }
      for (let k = 0; k < n && G.mode === 'play'; k++) {
        P.step(P.DT); G.clock += P.DT; G.shake = Math.max(0, (G.shake || 0) - P.DT); // (the game's own loop lets a shake fade)
        if (d3 && k > n - 480 && k % 6 === 0 && K.K && M.draw3d) { K.noRender = false; if (K._for !== G.level) K.enter(G.level); M.draw3d(K.K, P.DT * 6); K.noRender = true; }
        if (typeof HUD !== 'undefined') for (const q of [HUD.title, HUD.line]) if (q) q.t += P.DT; // (titles and lines fade with the drawing, which stands still here)
        if (k > n - 200 && k % 2) { if (P.heroAnim) for (const p of G.players) if (p.alive) P.heroAnim(p); if (P.updateParticles) P.updateParticles(P.DT * 2); }
      }
      K.noRender = false; for (let r = 0; r < (d3 ? 2 : 4); r++) P.render(d3 || r === 3 ? 1 / 60 : 1 / 15); __toastEnd(); // (a few long ones: prompts fade in, flashes fade out)
    }, Math.round((s - was) * 120));
    was = s;
    await page.screenshot({ path: path.join(out, code + '-t' + String(s).padStart(5, '0') + '.png') });
  }
  await browser.close();
})();
