#!/usr/bin/env node
// World 26's painters on one sheet, as the pen draws them: node tools/w26/sheet.js <out.png> [part of a name] [--scale=2]
// or any painter: node tools/w26/sheet.js <out.png> --do="[['name', w, h, ox, oy, c => P26.drum(c, 0, 0, 90, 50)], ...]"
// [--kits=js/levels/world4/drawn.js,...] loads more kits first. --back='#colour'
'use strict';
const path = require('path'), { chromium } = require('playwright'), opt = {}, args = [];
for (const a of process.argv.slice(2)) { const m = a.match(/^--([a-z]+)(?:=([\s\S]*))?$/); if (m) opt[m[1]] = m[2] === undefined ? '1' : m[2]; else args.push(a); }
const out = args[0] || 'build/w26-sheet.png', want = args[1] || '', K = +opt.scale || 2;
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1500, height: 1000 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if (m.type() === 'error') console.log('LOG', m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const said = await page.evaluate(([src, want, K, back]) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; const list = (src ? eval(src) : P26.sheet()).filter(q => q[0].includes(want)), Wd = 1500, pad = 12; let x = pad, y = pad, row = 0; const at = [];
    for (const q of list) { const w = q[1] * K, h = q[2] * K; if (x + w > Wd - pad) { x = pad; y += row + 26; row = 0; } at.push([x, y]); x += w + pad; row = Math.max(row, h); }
    const cv = document.createElement('canvas'); cv.width = Wd; cv.height = y + row + 30; cv.id = 'sheet'; cv.style.cssText = `position:absolute;left:0;top:0;z-index:99999;width:${Wd}px;height:${cv.height}px;max-width:none;max-height:none`; document.body.appendChild(cv); document.body.style.overflow = 'visible'; const c = cv.getContext('2d'); c.fillStyle = back || '#b9b3a4'; c.fillRect(0, 0, Wd, cv.height); const ms = [];
    list.forEach(([name, w, h, ox, oy, fn], i) => { const [X, Y] = at[i], cc = document.createElement('canvas'); cc.width = w * K; cc.height = h * K; const g = cc.getContext('2d'); g.scale(K, K); g.translate(ox, oy); const t0 = performance.now(); try { Quill.whole(() => fn(Quill.wrap(g))); } catch (e) { console.error(name + ': ' + (e.stack || e)); } ms.push(name + ' ' + Math.round(performance.now() - t0)); c.drawImage(cc, X, Y); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.strokeRect(X + 0.5, Y + 0.5, w * K, h * K); c.fillStyle = '#17202a'; c.font = 'bold 13px sans-serif'; c.fillText(name, X, Y + h * K + 15); });
    return ms.join(', ');
  }, [opt.do, want, K, opt.back]);
  console.log(said); await page.locator('#sheet').screenshot({ path: out }); await browser.close();
})();
