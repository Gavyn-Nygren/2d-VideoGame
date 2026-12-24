#!/usr/bin/env node
// Backdrops of World 36 (or any other) by themselves, one below the other: node tools/w36/scene.js <out.png> <name,name,...> [--x=0,900] [--k=1] how far along, one picture each
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(q => q.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, [out, list] = args.filter(a => !a.startsWith('--'));
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage(); p.on('pageerror', e => console.log('ERR', e.stack || e)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const h = await p.evaluate(({ names, xs, k }) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; FILM.scenes(); for (const q of ['chaseScenes', 'tramScenes', 'fallScenes']) if (FILM[q]) FILM[q](); const w = Math.round(W * k), h = Math.round(H * k), cv = document.createElement('canvas'); cv.width = w * xs.length; cv.height = (h + 4) * names.length; cv.id = 'sheet'; cv.style.cssText = 'position:absolute;left:0;top:0;z-index:99999'; document.body.appendChild(cv); const c = cv.getContext('2d');
    names.forEach((n, j) => xs.forEach((x, i) => { const t0 = performance.now(); ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0); G.camX = x; Backdrop.draw(n); c.drawImage(canvas, i * w, j * (h + 4), w - 4, h); c.fillStyle = '#fff'; c.font = '12px sans-serif'; c.fillText(n + ' ' + Math.round(performance.now() - t0) + ' ms', i * w + 6, j * (h + 4) + 14); })); return [cv.width, cv.height];
  }, { names: list.split(','), xs: opt('x', '0,900').split(',').map(Number), k: +opt('k', 1) });
  await p.setViewportSize({ width: h[0], height: Math.min(6000, h[1]) }); await p.locator('#sheet').screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'png', quality: out.endsWith('.jpg') ? 88 : undefined }); await b.close(); console.log(out, h.join('x'));
})();
