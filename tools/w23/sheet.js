#!/usr/bin/env node
// Paints things of World 23 on one sheet to look at: node tools/w23/sheet.js <out.png> <width> <height> <zoom> '<js that paints on c>'
// The js sees c, the sheet's plain context (in game px, scaled by zoom), and every kit of the game. put(x, y, fn) paints fn(c) at x, y.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const [out, W, H, Z, js] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: +W, height: +H } })).newPage();
  page.on('pageerror', e => console.log('ERR', (e.stack || e).toString().slice(0, 600))); page.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 300)); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const ms = await page.evaluate(async ([W, H, Z, js]) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; await Promise.all(['700 20px Almendra', '700 20px Overlock'].map(f => document.fonts.load(f).catch(() => 0)));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.id = 'sheet'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.appendChild(cv); const c = cv.getContext('2d'); c.fillStyle = '#d9d2c0'; c.fillRect(0, 0, W, H); c.scale(Z, Z);
    const put = (x, y, fn, wrap) => { c.save(); c.translate(x, y); try { fn(wrap ? Quill.wrap(c) : c); } catch (e) { console.error(String(e.stack).slice(0, 500)); } c.restore(); }, t0 = performance.now(); void put; eval(js); return Math.round(performance.now() - t0);
  }, [+W, +H, +Z, js]);
  console.log('painted in', ms, 'ms'); await page.locator('#sheet').screenshot({ path: out }); await browser.close();
})();
