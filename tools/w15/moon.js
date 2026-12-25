#!/usr/bin/env node
// Every thing of 15-3 (js/levels/world15/moon-things.js) on one sheet, larger than in the game:
//   node tools/w15/moon.js <out.jpg> [--part=1|2|3] [--x2]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1], out = process.argv.slice(2).find(a => !a.startsWith('--')) || 'build/moon.jpg', part = +arg('part', 1), k = process.argv.includes('--x2') ? 2 : 1;
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: k })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const ms = await page.evaluate(([part, k]) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; const cv = document.createElement('canvas'); cv.width = 1500 * k; cv.height = 1000 * k; cv.id = 'sheet'; cv.style.cssText = 'position:fixed;left:0;top:0;width:1500px;height:1000px;z-index:99999'; document.body.appendChild(cv);
    const c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = '#4a5a62'; c.fillRect(0, 0, 1500, 1000); const M = MBUGpen, L = [], at = (n, x, y, s, ...a) => { const t = performance.now(); c.save(); c.translate(x, y); c.scale(s, s); M[n](c, ...a); c.restore(); L.push(n + ' ' + Math.round(performance.now() - t)); };
    if (part === 1) {
      const x = 260, y = 200, s = 3; at('back', x, y, s); at('front', x, y, s); at('gauge', x - 52 * s, y - 3 * s, s); for (const q of [-37, 37]) at('wheel', x + q * s, y + 15 * s, s); at('turret', x - 41 * s, y - 36 * s, s);
      at('bone', 560, 60, 2, 112, 15); at('bone', 560, 130, 2, 106, 12.4); at('finger', 860, 100, 2); at('wrist', 860, 140, 2); at('leg', 940, 60, 2); at('wheel', 1000, 130, 3);
      for (let i = 0; i < 8; i++) at('folk', 90 + i * 110, 440, 3, i); at('paw', 960, 400, 3, 2); at('lantern', 1020, 400, 3); at('cheese', 1140, 90, 3); at('barrel', 1300, 100, 3); at('flagPost', 1430, 230, 1.6); at('lampGlass', 1420, 60, 3, 0); at('lampGlass', 1470, 60, 3, 1); at('ring', 1120, 400, 2.4); at('trolley', 1230, 380, 2.4); at('slot', 1380, 380, 1.4); at('link', 1150, 220, 3, 0); at('link', 1200, 220, 3, 1); at('crystalGem', 1260, 230, 3); at('mast', 80, 980, 1.6, 290); at('plug', 330, 740, 1.3); at('wall', 560, 960, 1.1); at('stalk', 740, 960, 1.1); at('cap', 740, 540, 1.6); for (let i = 0; i < 3; i++) at('shardArt', 880 + i * 40, 560, 1.6, i); at('post', 960, 640, 1.6);
      for (let i = 0; i < 4; i++) at('steam', 1080 + i * 110, 560, 1, i); at('spurt', 1090, 780, 1, 0); at('crust', 1280, 720, 1.2); at('grate', 1280, 820, 1.5); at('scorch', 1280, 890, 1.6); at('eye', 1420, 640, 3, 0); at('eye', 1420, 760, 3, 1);
    } else if (part === 2) {
      at('jaw', 220, 200, 1.6); at('skull', 220, 200, 1.6); at('seg', 520, 200, 1.6); for (let i = 0; i < 4; i++) { at('swell', 20, 420 + i * 40, 1, i, 0); at('swell', 520, 420 + i * 40, 1, i, 1); } at('rocket', 1230, 380, 1.05); at('tower', 1430, 480, 0.6);
    } else {
      at('sign', 80, 180, 1.2, 'CRATERS', 0); at('sign', 230, 180, 1.2, 'LOOK UP!', 1); at('wreck', 400, 160, 1, 86, 4, -0.5); at('dishOn', 540, 180, 1, 70, 42, -0.6); at('satDown', 700, 160, 1); at('dome', 920, 190, 1, 116, 1); at('dome', 1150, 190, 1, 66, 2); at('mineLamp', 1260, 190, 1.2); at('cart', 1390, 180, 1.4); at('rig', 80, 480, 1); at('rib', 330, 480, 1, 230); at('skullBig', 620, 470, 1); at('crates', 850, 470, 1, 3); at('crates', 1000, 470, 1, 6); at('flood', 1130, 500, 1); at('tank', 1250, 480, 1); at('radar', 1400, 500, 1); at('hangar', 230, 800, 1); at('banner', 720, 800, 1); at('dome', 1180, 850, 1, 156, 4);
    }
    return L.join('  ');
  }, [part, k]);
  console.log(ms); await page.locator('#sheet').screenshot({ path: out, type: 'jpeg', quality: 88 }); await browser.close();
})();
