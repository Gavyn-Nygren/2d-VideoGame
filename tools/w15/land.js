#!/usr/bin/env node
// A stretch of 15-3's ground as the painters paint it, without the game round it:
//   node tools/w15/land.js <out.png> <x> <y> <w> <h> [zoom]        (level px; js/levels/world15/moon-land.js)
'use strict';
const path = require('path'), { chromium } = require('playwright'), [out, x, y, w, h, z = 1] = process.argv.slice(2).map((a, i) => (i ? +a : a));
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => /error|warn/.test(m.type()) && console.log('CON', m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const url = await page.evaluate(([x, y, w, h, z]) => {
    window.requestAnimationFrame = () => 0; const i = LEVELS.findIndex(l => l.name === 'Moon Buggy Crew'); LEVELS[i].drawn = true; loadLevel(i, 'play'); const st = G.mst, L = MOONland, cv = document.createElement('canvas'); cv.width = w * z; cv.height = h * z; const c = cv.getContext('2d'); c.fillStyle = '#31414e'; c.fillRect(0, 0, cv.width, cv.height); c.scale(z, z); c.translate(-x, -y); Pictures.scale = () => z; const t0 = performance.now(); let n = 0;
    for (const k of ['far', 'rock']) for (let i = Math.floor(x / L.S); i * L.S < x + w; i++) for (let j = Math.floor(y / L.S); j * L.S < y + h; j++) { const q = L.cell(st, k, i, j); if (q) { n++; c.drawImage(q.cv, q.x - 1, q.y - 1, q.cv.width / q.res, q.cv.height / q.res); } }
    console.warn(n + ' cells, ' + Math.round((performance.now() - t0) / Math.max(1, n)) + ' ms each'); return cv.toDataURL('image/jpeg', 0.9);
  }, [x, y, w, h, z]);
  require('fs').writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await browser.close();
})();
