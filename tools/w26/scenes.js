#!/usr/bin/env node
// World 26's far countries as they stand on the screen, one picture each: node tools/w26/scenes.js <outdir> w26fair,w26town [camX=0]
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), [out = 'build/w26', names = 'w26fair', camX = '0'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true }); const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage(); page.on('pageerror', e => console.log('ERR', e.stack || e));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  for (const n of names.split(',')) for (const X of camX.split(',')) {
    const url = await page.evaluate(([n, X]) => { window.requestAnimationFrame = () => 0; Quill._force = 1; G.camX = +X; Backdrop.get(n); for (let i = 0; i < 400 && Backdrop.job; i++) Backdrop.warm(); ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); Backdrop.draw(n); return canvas.toDataURL('image/jpeg', 0.9); }, [n, X]);
    fs.writeFileSync(path.join(out, `${n}-${X}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  } await browser.close();
})();
