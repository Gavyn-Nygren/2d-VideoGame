#!/usr/bin/env node
// One picture of World 40 by itself, painted at any size: to judge a piece of art close up.
//   node tools/w40/look.js <out.jpg> <width> <height> <scale> <js | file.js>
//   The script draws on `c` (w x h game pixels): node tools/w40/look.js boot.jpg 700 330 2 "c.translate(56, 300); GT.paintFoot(c, 0)"
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
(async () => {
  const [out, w, h, k, src] = process.argv.slice(2);
  if (!src) { console.log('node tools/w40/look.js <out.jpg> <width> <height> <scale> <js | file.js>'); process.exit(1); }
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log('!', m.text()); });
  page.on('pageerror', e => console.log('!!', String(e).slice(0, 600)));
  await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html')); await page.waitForFunction(() => window.__pipbo);
  const r = await page.evaluate(({ w, h, k, js }) => {
    const cv = Object.assign(document.createElement('canvas'), { width: w * k, height: h * k }), c = cv.getContext('2d');
    c.fillStyle = '#d9cbb0'; c.fillRect(0, 0, cv.width, cv.height); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
    Quill._force = 1; Quill.pure = true;
    const t = performance.now(); new Function('c', 'w', 'h', js)(c, w, h);
    return { ms: Math.round(performance.now() - t), url: cv.toDataURL('image/jpeg', 0.92) };
  }, { w: +w, h: +h, k: +k, js: fs.existsSync(src) ? fs.readFileSync(src, 'utf8') : src });
  fs.writeFileSync(out, Buffer.from(r.url.split(',')[1], 'base64')); console.log(`${out}: ${r.ms} ms`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
