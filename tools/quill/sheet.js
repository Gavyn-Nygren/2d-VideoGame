#!/usr/bin/env node
// Every scenery painter as the hand-drawn look draws it (js/quill-brush.js), on one sheet: node tools/quill/sheet.js <out.png>
'use strict';
const path = require('path'), { chromium } = require('playwright');
const out = process.argv[2] || 'build/quill.png';
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1500, height: 1130 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; const t0 = performance.now(); Quill._force = 1;
    const cv = document.createElement('canvas'); cv.width = 1500; cv.height = 1130; cv.id = 'sheet'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.appendChild(cv);
    const c = cv.getContext('2d'), B = Brush;
    B.sky(c, 1500, 420, [[0, '#3f8fd6'], [0.55, '#9fd3ee'], [1, '#fdeecb']], { sun: [1260, 90, 40, '#ffe08a'], seed: 4 });
    B.range(c, 1500, 420, { base: 400, amp: 210, n: 7, col: '#7f9cc4', haze: '#a9c4d8', snow: '#ffffff', seed: 5 });
    B.cloud(c, 260, 150, 330, {}, 3); B.cloud(c, 760, 110, 220, {}, 8); B.cloud(c, 1090, 210, 160, {}, 12);
    const f = B.ridge(6, 1500, 400, 22, 4); B.hill(c, 1500, 470, f, { top: '#86c25a', bot: '#4c9150', tex: 'grass' });
    const g = () => 760; c.fillStyle = '#a9d7e8'; c.fillRect(0, 470, 1500, 700); c.fillStyle = '#6fb552'; c.fillRect(0, 758, 1500, 20); c.fillStyle = '#6fb552'; c.fillRect(0, 1088, 1500, 50);
    ['oak', 'pine', 'poplar', 'birch', 'blossom', 'palm', 'willow', 'dead'].forEach((k, i) => { B.tree(c, 100 + i * 185, 760, 260, k === 'blossom' ? { leaf: '#ff9fc4', lite: '#ffd6e6' } : k === 'oak' ? { leaf: '#5fae4c', fruit: '#e8513f' } : { leaf: '#58a84e' }, i + 3, k); lab(k, 100 + i * 185, 772); });
    const P = { leaf: '#58a84e' }; let x = 60;
    const put = (n, fn, w = 118) => { fn(x + w / 2 - 20); lab(n, x + w / 2 - 20, 1106); x += w; };
    put('bush', X => B.bush(c, X, 1090, 100, Object.assign({ berry: '#e8513f' }, P), 2)); put('fern', X => B.fern(c, X, 1088, 70, P, 3)); put('reeds', X => B.reeds(c, X, 1090, 100, P, 1), 80); put('rock', X => B.rock(c, X, 1090, 90, { mid: '#8d8aa0', moss: '#7fae62' }, 3));
    put('stump', X => B.stump(c, X, 1090, 90, {}), 80); put('mushroom', X => B.mushroom(c, X, 1090, 70, {}), 80); put('fence', X => B.fence(c, X - 50, X + 50, () => 1090, 46, '#b5793f')); put('house', X => B.house(c, X, 1090, 150, {}, 2), 170); put('windmill', X => B.windmill(c, X, 1090, 250, {}), 170); put('tower', X => B.tower(c, X, 1090, 260, {}, 2), 100);
    put('tent', X => B.tent(c, X, 1090, 150, {}), 180); put('lamp', X => B.lamp(c, X, 1090, 150, {}), 60);
    B.grass(c, 0, 1500, () => 1090, 16, ['#3f8f3c', '#5fae4c', '#86d060'], 4); B.flowers(c, 0, 1500, () => 1090, ['#fff6cf', '#ffd447', '#ff9fb8', '#b8a2ff'], 3, 40);
    B.sign(c, 130, 960, 170, 42, {}); B.barrel(c, 300, 960, 60, {}); B.crate(c, 390, 960, 60, {}); B.leaf(c, 460, 930, 90, -0.4, '#4c9a45'); B.leaf(c, 580, 930, 90, -0.9, '#7cc94e');
    window.sheetMs = Math.round(performance.now() - t0);
    function lab(s, X, Y) { c.fillStyle = '#17324a'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillText(s, X, Y + 4); }
  });
  console.log('painted in', await page.evaluate(() => window.sheetMs), 'ms');
  await page.locator('#sheet').screenshot({ path: out }); await browser.close();
})();
