#!/usr/bin/env node
// The painted caves of World 39 behind nothing at all: node tools/w39/places.js [name,...] [out dir] [camX,...] [up,...]
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const names = (process.argv[2] || 'c39mine,c39crystal,c39grove,c39deep,c39hall').split(','), out = process.argv[3] || 'build', cams = (process.argv[4] || '0,1400').split(',').map(Number), ups = (process.argv[5] || '0').split(',').map(Number);
(async () => {
  const browser = await chromium.launch();
  await Promise.all(names.map(async n => {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 810 } })).newPage(); page.on('pageerror', e => console.log(n, 'ERR', e.stack || e)); page.on('console', m => { if (/error|warn/.test(m.type())) console.log(n, m.text().slice(0, 300)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
    for (const x of cams) for (const u of ups) { const r = await page.evaluate(([n, x, u]) => { window.requestAnimationFrame = () => 0; Quill._force = 1; const t = performance.now(); canvas.width = 1440; canvas.height = 810; ctx.setTransform(1.5, 0, 0, 1.5, 0, 0); CAVE.art.scene(n, x, u, 1); CAVE.art.front(n, x, u, 1); return [Math.round(performance.now() - t), canvas.toDataURL('image/jpeg', 0.9)]; }, [n, x, u]); fs.writeFileSync(path.join(out, `${n}-${x}-${u}.jpg`), Buffer.from(r[1].split(',')[1], 'base64')); console.log(n, x, u, r[0] + ' ms'); }
  }));
  await browser.close();
})();
