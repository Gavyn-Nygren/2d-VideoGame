#!/usr/bin/env node
// The little worlds of 15-4 (js/levels/world15/planet-worlds.js) on one sheet:
//   node tools/w15/worlds.js <out.jpg> [--sys=1..5] [--from=0] [--n=6] [--kind=rock] [--zoom=1.5] [--x2] [--things]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1], out = process.argv.slice(2).find(a => !a.startsWith('--')) || 'build/worlds.jpg', o = { sys: +arg('sys', 1), from: +arg('from', 0), n: +arg('n', 6), kind: arg('kind', 'rock'), zoom: +arg('zoom', 1.4), k: process.argv.includes('--x2') ? 2 : 1, things: arg('things', '') };
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: o.k })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const ms = await page.evaluate(o => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; const cv = document.createElement('canvas'), k = o.k; cv.width = 1500 * k; cv.height = 1000 * k; cv.id = 'sheet'; cv.style.cssText = 'position:fixed;left:0;top:0;width:1500px;height:1000px;z-index:99999'; document.body.appendChild(cv);
    const c = cv.getContext('2d'), L = []; c.scale(k, k); c.fillStyle = ['', '#1f3a38', '#33202a', '#1f3a58', '#7a5a58', '#33403a'][o.sys]; c.fillRect(0, 0, 1500, 1000);
    if (o.things) { const F = { ...PHOPpen.F, ...PHOPpen }; let x = 60, y = 190; for (const t of o.things.split(',')) { const [n, w, ...a] = t.split(':'); c.save(); c.translate(x + w * 1.5, y); c.scale(3, 3); try { F[n](c, ...a.map(v => (isNaN(v) ? v : +v))); } catch (e) { L.push(n + ' ' + e.message); } c.restore(); x += w * 3; if (x > 1400) { x = 60; y += 230; } } return L.join(' '); }
    const cols = Math.ceil(Math.sqrt(o.n * 1.5)), rows = Math.ceil(o.n / cols); for (let i = 0; i < o.n; i++) {
      const j = o.from + i, small = ['crumb', 'moon'].includes(o.kind), r = o.kind === 'moon' ? 22 : o.kind === 'crumb' ? 32 + j * 2 : [84, 96, 70, 128, 76, 104, 90][j % 7], hot = o.sys === 2, q = { r, kind: o.kind, ci: j + 1, seed: 7 + j * 13, spin: 0, pads: j % 2 ? [] : [{ a: -1.9 }], vents: hot && j % 2 ? [{ a: -1.2 }] : [], goo: hot || o.sys === 4 && o.kind !== 'jelly' ? [{ a: 1 + j, w: 24 / r, hot }] : [] }, m = r + 84, S = k * o.zoom, p = document.createElement('canvas'); p.width = p.height = Math.ceil(m * 2 * S); const g = p.getContext('2d'); g.scale(S, S); g.translate(m, m); const t = performance.now(); Quill.whole(() => PHOPpen.world(g, q, o.sys)); L.push(Math.round(performance.now() - t));
      c.drawImage(p, (i % cols + 0.5) * 1500 / cols - m * o.zoom, (Math.floor(i / cols) + 0.5) * 1000 / rows - m * o.zoom, m * 2 * o.zoom, m * 2 * o.zoom);
    }
    return L.join('  ');
  }, o);
  console.log(ms); await page.locator('#sheet').screenshot({ path: out, type: 'jpeg', quality: 88 }); await browser.close();
})();
