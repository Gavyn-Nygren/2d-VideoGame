#!/usr/bin/env node
// Kept pictures of World 31 on one sheet, each scaled into a cell: node tools/w31/kit-sheet.js <out.jpg> "<expr>;<expr>;..." [cell width] [columns]
// an expression is JavaScript that gives an artSprite, such as  MOWA.pic.frog(0)  or  MOWQ.body()   ("mower" paints the whole Chomper)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const pos = process.argv.slice(2);
(async () => {
  const out = pos[0], list = pos[1].split(';').map(s => s.trim()).filter(Boolean); fs.mkdirSync(path.dirname(out), { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo);
  const res = await page.evaluate(([list, cw, cols]) => {
    window.requestAnimationFrame = () => 0; Quill.on = () => true; const ch = cw, cv = document.createElement('canvas'); cv.width = cw * cols; cv.height = ch * Math.ceil(list.length / cols); const c = cv.getContext('2d'), ms = {}; c.fillStyle = '#c4cfb8'; c.fillRect(0, 0, 9999, 9999); Pictures.scale = () => 2.4;
    list.forEach((e, i) => { const t = performance.now(); c.save(); c.translate(i % cols * cw, Math.floor(i / cols) * ch); try { if (e.startsWith('live:')) { const g = ctx; ctx = c; c.scale(cw / 1100, cw / 1100); try { eval(e.slice(5)); } finally { ctx = g; } } else { const s = eval(e), k = Math.min(cw / s.width, ch / s.height) * 0.96; c.drawImage(s, (cw - s.width * k) / 2, (ch - s.height * k) / 2, s.width * k, s.height * k); } } catch (x) { console.error(e + ': ' + (x.stack || x)); } c.restore(); ms[e.slice(0, 24)] = Math.round(performance.now() - t); });
    return { url: cv.toDataURL('image/jpeg', 0.9), ms };
  }, [list, +(pos[2] || 380), +(pos[3] || 4)]);
  fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64')); console.log(out, JSON.stringify(res.ms)); await browser.close();
})();
