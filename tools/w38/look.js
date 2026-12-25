#!/usr/bin/env node
// Paint something of World 38 on a sheet of its own, to look at it while drawing: node tools/w38/look.js <out.png> <w> <h> <scale> "<js>"
// The code gets c (a canvas context, `scale` px to the px), N (NOIR), A (SPY.art), T (SPY.tower), H (SPY.halls), Z (SPY.sea).
'use strict';
const path = require('path'), { chromium } = require('playwright');
const [out, w, h, k, code] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5], process.argv[6]];
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 900, height: 700 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => /error|warn/.test(m.type()) && console.log(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const r = await page.evaluate(async ([w, h, k, code]) => {
    window.requestAnimationFrame = () => 0; const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const c = cv.getContext('2d'); c.scale(k, k); Quill._force = 1; const t0 = performance.now();
    await Promise.all(['700 20px "Atkinson Hyperlegible"', '20px "Lilita One"', '20px Almendra'].map(f => document.fonts.load(f)));
    new Function('c', 'N', 'A', 'T', 'H', 'Z', code)(c, NOIR, SPY.art, SPY.tower, SPY.halls, SPY.sea); return [Math.round(performance.now() - t0), cv.toDataURL('image/png')];
  }, [w, h, k, code]);
  require('fs').writeFileSync(out, Buffer.from(r[1].split(',')[1], 'base64')); console.log(r[0] + ' ms'); await browser.close();
})();
