#!/usr/bin/env node
// The castle's people and things (NJA.guard, cat, kite, koban) on one sheet: node tools/w29/people.js <out.jpg>
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; }); await page.waitForTimeout(150);
  const url = await page.evaluate(() => {
    G.clock = 3.2; const s = canvas.width / W; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.fillStyle = '#3f6a78'; ctx.fillRect(0, 0, W, H); const g = (x, y, o) => NJA.guard(x, y, Object.assign({ s: 1.8 }, o));
    g(90, 170, { lamp: true }); g(230, 170, { lamp: true, walk: 0.9, mood: 'hmm' }); g(370, 170, { lamp: 'up', mood: 'angry', face: -1 }); g(500, 170, { mood: 'scared' }); g(620, 170, { basket: true, walk: 1.2 }); g(740, 170, { mood: 'dizzy' }); g(870, 170, { arms: 'wide', mood: 'angry', face: -1 });
    g(120, 370, { captain: true, s: 2.3, mood: 'angry', lamp: true }); g(270, 370, { arms: 'cup' }); NJA.cat(380, 370, 2, { sit: true }); NJA.cat(480, 370, 2, { walk: 2 }); NJA.cat(590, 370, 2, { sit: true, paw: 1 }); NJA.koban(660, 340, 18, 0.2); NJA.koban(700, 340, 18, 1.1);
    NJA.kite(830, 330, 130, -0.1, 3.2); NJA.hero(0, 90, 510, { s: 1.7 }); NJA.hero(1, 170, 510, { s: 1.7, face: -1, pose: 'crouch' }); return canvas.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2] || 'people.jpg', Buffer.from(url.split(',')[1], 'base64')); await browser.close();
})();
