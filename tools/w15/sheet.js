#!/usr/bin/env node
// Every painter of World 15's space kit (js/levels/world15/space-kit.js) on one sheet, as the hand-drawn levels draw it:
//   node tools/w15/sheet.js <out.png> [--part=1|2|3] [--x2]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1], out = process.argv.slice(2).find(a => !a.startsWith('--')) || 'build/space.png', part = +arg('part', 1), k = process.argv.includes('--x2') ? 2 : 1;
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: k })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const ms = await page.evaluate(([part, k]) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; const cv = document.createElement('canvas'); cv.width = 1500 * k; cv.height = 1000 * k; cv.id = 'sheet'; cv.style.cssText = 'position:fixed;left:0;top:0;width:1500px;height:1000px;z-index:99999'; document.body.appendChild(cv);
    const raw = cv.getContext('2d'); raw.scale(k, k); const c = Quill.wrap ? Quill.wrap(raw) : raw, S = SPACE, L = [], at = (n, x, y, f) => { const t = performance.now(); c.save(); c.translate(x, y); f(); c.restore(); L.push(n + ' ' + Math.round(performance.now() - t)); };
    if (part === 1) {
      at('sky', 0, 0, () => S.sky(c, 1500, 1000, Brush.rng(3), { top: '#0a0e1a', mid: '#13203a', bot: '#234058' }));
      const g = (n, x, y, s, o) => at(n, x, y, () => raw.drawImage(S.globe({ w: s, h: s, cx: s / 2, cy: s / 2, r: s * 0.42, res: 1.5 * k, seed: 3, sun: [0.7, -0.45, 0.45], ...o }), 0, 0, s, s));
      g('earth', 10, 10, 420, { kind: 'earth', air: '#bfe0e2' }); g('moon', 430, 20, 330, { kind: 'moon' }); g('gas', 770, 10, 380, { kind: 'gas', seed: 6 }); g('small', 1160, 20, 128, { kind: 'moon', res: 3 * k });
      [[1220, 260, 60, 1], [1400, 90, 80, 2], [1390, 290, 40, 3], [1300, 180, 22, 4], [1230, 180, 10, 5]].forEach(([x, y, r, s]) => at('rock' + r, x, y, () => S.rock(c, r, s))); at('icerock', 90, 520, () => S.rock(c, 46, 7, { mid: '#7d97a0', ice: '#b7dade' })); at('comet', 230, 530, () => S.comet(c, 54));
      at('sat0', 420, 500, () => S.sat(c, 0, true)); at('sat0off', 640, 500, () => S.sat(c, 0, false)); at('sat1', 860, 500, () => S.sat(c, 1, true)); at('sat2', 1080, 500, () => S.sat(c, 2, true)); at('sat2off', 1300, 500, () => S.sat(c, 2, false));
      at('plate', 200, 700, () => S.plate(c, 230, 90, 3)); at('plate2', 480, 690, () => S.plate(c, 150, 60, 5, '#8f9aa0')); at('plate3', 800, 700, () => S.plate(c, 360, 130, 7));
      [0, 1].forEach(i => { at('grip', 1050 + i * 60, 680, () => S.grip(c, i)); at('socket', 1050 + i * 60, 740, () => S.socket(c, i)); }); at('tow', 1200, 700, () => S.tow(c)); at('cry', 1270, 740, () => { S.crystal(c, 0, 0, 90, 26, -1.2, '#b7dade'); S.crystal(c, 50, 0, 60, 18, -1.7, '#d9a7b0'); S.crystal(c, 80, 0, 24, 9, -1.3, '#a9d3da'); });
      at('truss', 40, 850, () => { S.truss(c, 0, 0, 420, 0, 26); S.truss(c, 0, 90, 300, 60, 16); }); at('dish', 560, 880, () => S.dish(c, 50, -0.4)); at('dish2', 660, 880, () => S.dish(c, 20, -0.4)); at('foil', 720, 820, () => S.foil(c, 0, 0, 120, 70, 4)); at('cells', 870, 810, () => { for (let i = 0; i < 6; i++) S.cell(c, i * 34, 0, 30, 90, i, i < 3); }); at('glass', 1100, 850, () => { S.glass(c, 9, 1, 1); c.translate(30, 0); S.glass(c, 9, 0, 2); });
    } else {
      at('sky', 0, 0, () => S.sky(c, 1500, 1000, Brush.rng(8), { top: '#0a0e1a', mid: '#13203a', bot: '#234058' })); at('hullA', 40, 60, () => S.hull(c, 0, 0, 560, 170, { win: 8, lit: true, stripe: '#c4673a', plain: true })); at('hullB', 650, 60, () => S.hull(c, 0, 0, 300, 120, { win: 4, lit: true, seam: 40, plain: true })); at('hullC', 1000, 60, () => S.hull(c, 0, 0, 110, 330, { win: 5, up: true, stripe: '#b95f38', lit: false, plain: true })); at('hullD', 1160, 60, () => S.hull(c, 0, 0, 90, 40, {})); at('hullE', 1160, 130, () => S.hull(c, 0, 0, 40, 20, {})); at('win', 1300, 100, () => S.window(c, 0, 0, 24, 1)); at('metal', 1160, 200, () => { c.fillStyle = S.metal(c, 0, 0, 200, 60); c.fillRect(0, 0, 200, 60); });
      at('limbN', 20, 480, () => blitTo(S.limb(0))); at('limbD', 20, 740, () => blitTo(S.limb(1)));
      function blitTo(s) { raw.drawImage(s.cv || s, 0, 0, 960, 252); }
    }
    return L.join('  ');
  }, [part, k]);
  console.log(ms); await page.locator('#sheet').screenshot({ path: out }); await browser.close();
})();
