#!/usr/bin/env node
// Any painters side by side on one sheet, as the hand-drawn look draws them, to judge them without playing:
//   node tools/w27/sheet.js <items.js> <out.jpg> [k = px of the picture per game px] [--w=1500] [--bg=#cfc4ae]
// items.js is an expression that gives a list of [label, w, h, ox, oy, c => paint round 0, 0]; (ox, oy) is where 0, 0 lies in the box.
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [items, out, k = '1'] = process.argv.slice(2).filter(a => !a.startsWith('--')), opt = (n, d) => { const a = process.argv.find(q => q.startsWith('--' + n + '=')); return a ? a.split('=')[1] : d; };
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1200, height: 800 } })).newPage(), bad = [];
  page.on('pageerror', e => bad.push(e.stack || String(e))); page.on('console', m => { if (m.type() === 'error') bad.push(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const [url, slow] = await page.evaluate(([src, K, WW, bg]) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; Quill.pure = true; const L = (0, eval)('(' + src + ')'), put = [], slow = []; let x = 8, y = 8, row = 0;
    for (const q of L) { const w = q[1] * K + 10, h = q[2] * K + 24; if (x + w > WW && x > 8) { x = 8; y += row; row = 0; } put.push([x, y]); x += w; row = Math.max(row, h); }
    const cv = document.createElement('canvas'); cv.width = WW; cv.height = Math.ceil(y + row + 8); const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
    L.forEach(([name, w, h, ox, oy, fn], i) => { const [X, Y] = put[i], t0 = performance.now(), p = document.createElement('canvas'); p.width = Math.ceil(w * K); p.height = Math.ceil(h * K); const g = p.getContext('2d'); g.scale(K, K); g.translate(ox, oy); try { fn(g); } catch (e) { console.error(name + ': ' + (e.stack || e)); } c.drawImage(p, X, Y); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.strokeRect(X - 0.5, Y - 0.5, p.width + 1, p.height + 1); c.fillStyle = '#17202a'; c.font = 'bold 11px sans-serif'; c.textAlign = 'left'; c.fillText(name, X + 2, Y + p.height + 13); const ms = Math.round(performance.now() - t0); if (ms > 120) slow.push(name + ' ' + ms + ' ms'); });
    return [cv.toDataURL('image/jpeg', 0.9), slow];
  }, [fs.readFileSync(items, 'utf8'), +k, +opt('w', 1500), opt('bg', '#cfc4ae')]);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); if (slow.length) console.log('slow:', slow.join(', ')); console.log(bad.length ? bad.slice(0, 12).join('\n') : 'ok ' + out); await browser.close();
})();
