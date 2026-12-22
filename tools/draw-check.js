#!/usr/bin/env node
// Draws every level all the way through and prints page errors. cpu-test plays levels without drawing them, so a drawing
// hook that throws (the game goes on, with half a picture) only shows up here.
//   node tools/draw-check.js [level codes, comma separated, or "all"] [--every=5] (seconds between pictures) [--max=330]
// The computer plays both seats; about 4 seconds of real time a level. Split a long list over two or three runs.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), list = args.find(a => !a.startsWith('--')) || 'all';
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? +a.slice(k.length + 3) : d; };
const every = opt('every', 5), max = opt('max', 330);
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  let code = 'start', bad = 0; const seen = new Set();
  const say = s => { const k = code + s.slice(0, 160); if (seen.has(k)) return; seen.add(k); bad++; console.log('FAIL ', code, s.slice(0, 500)); };
  page.on('pageerror', e => say(e.stack || String(e)));
  page.on('console', m => { if (m.type() === 'error') say(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?lumen=0');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); // stepped by hand from here
  const codes = list === 'all' ? await page.evaluate(() => { const P = window.__pipbo; return P.LEVELS.map((l, i) => P.levelCode(i)); }) : list.split(',');
  for (code of codes) {
    const known = await page.evaluate(c => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === c); if (i < 0) return false;
      document.getElementById('overlay').style.display = 'none'; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; return true;
    }, code);
    if (!known) { say('no such level'); continue; }
    let t = 0, mode = 'play'; const before = bad;
    while (mode === 'play' && t < max) {
      mode = await page.evaluate(n => {
        const P = window.__pipbo, G = P.G; for (let k = 0; k < n && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; }
        P.render(1 / 60); P.render(1 / 60); return G.mode;
      }, Math.round(every * 120));
      t += every;
    }
    if (bad === before) console.log('ok   ', code, 'drawn up to ' + t + ' s (' + mode + ')');
  }
  await browser.close();
  console.log(bad ? bad + ' FAILED' : 'all drawn without errors'); process.exit(bad ? 1 : 0);
})();
