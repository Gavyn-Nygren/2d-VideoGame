#!/usr/bin/env node
// The backdrop scenes of World 31 (or any others), one picture each: node tools/w31/scenes.js <scene,scene...> <folder> [--cam=x]
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith('--')), cam = +((args.find(a => a.startsWith('--cam=')) || '--cam=900').slice(6));
(async () => {
  const [names = 'gdnMorning', out = 'build/scenes'] = pos; fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo); if (!args.includes('--old')) await page.evaluate(() => { Quill.on = () => true; });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; }); await page.waitForTimeout(150);
  for (const n of names.split(',')) {
    const ms = await page.evaluate(({ n, cam }) => { const t0 = performance.now(); G.camX = cam; G.clock = 3; ctx.save(); const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); Backdrop.draw(n); for (const q of Backdrop.get(n).front) Backdrop.strip(q); ctx.restore(); ctx.getImageData(0, 0, 1, 1); return Math.round(performance.now() - t0); }, { n, cam });
    const url = await page.evaluate(() => canvas.toDataURL('image/jpeg', 0.9)); fs.writeFileSync(path.join(out, n + '.jpg'), Buffer.from(url.split(',')[1], 'base64')); console.log(n, ms + ' ms to paint');
  }
  await browser.close();
})();
