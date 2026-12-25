#!/usr/bin/env node
// Things of World 30 laid out on one sheet, painted large, to look at them closely.
//   node tools/w30/sheet.js <out.png> "<js: a list of [name, wide, high, x of the origin, y of the origin, (c) => paint on c]>" [--z=2] [--bg=#c9bfa6] [--row=1500]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), pos = args.filter(a => !a.startsWith('--')), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if (m.type() === 'error') console.log(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const r = await page.evaluate(({ js, z, bg, row }) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; G.manual = true; const L = (0, eval)(js), at = []; let x = 10, y = 10, hh = 0; for (const q of L) { const w = q[1] * z, h = q[2] * z + 16; if (x + w > row) { x = 10; y += hh + 10; hh = 0; } at.push([x, y]); x += w + 10; hh = Math.max(hh, h); }
    const cv = document.createElement('canvas'); cv.width = row + 20; cv.height = y + hh + 10; cv.id = 'sheet'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.appendChild(cv); const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); const t0 = performance.now(), g = ctx;
    L.forEach((q, i) => { c.save(); c.translate(at[i][0], at[i][1]); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 0, q[1] * z, q[2] * z); c.fillStyle = '#222'; c.font = '12px sans-serif'; c.fillText(q[0], 2, q[2] * z + 12); c.scale(z, z); c.translate(q[3], q[4]); ctx = c; const u = Quill.pure; Quill.pure = true; try { q[5](c); } catch (e) { console.error(q[0] + ": " + e.stack.split("\n").slice(0, 3).join(" | ")); } finally { Quill.pure = u; } c.restore(); }); ctx = g; return { ms: Math.round(performance.now() - t0), w: cv.width, h: cv.height };
  }, { js: pos[1], z: +opt('z', 2), bg: opt('bg', '#c9bfa6'), row: +opt('row', 1500) });
  console.log(r); await page.setViewportSize({ width: r.w, height: r.h }); await page.locator('#sheet').screenshot({ path: pos[0], type: /jpg$/.test(pos[0]) ? 'jpeg' : 'png' }); await browser.close();
})();
