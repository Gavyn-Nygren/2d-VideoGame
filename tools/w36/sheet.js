#!/usr/bin/env node
// Pictures of World 36 side by side, to look at the drawing itself: node tools/w36/sheet.js <out.png> <key,key,...> [--s=2] [--w=1500] [--bg=#cdbb94]
//   keys are those of FILM.add / FILM.pen; 'js:<code>' paints with code (c = the context, FPEN, FILM; 0, 0 = the foot of its cell).  --cell=w,h for those.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(q => q.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, [out, list] = args.filter(a => !a.startsWith('--'));
(async () => {
  const b = await chromium.launch(), W = +opt('w', 1500), p = await (await b.newContext({ viewport: { width: W, height: 800 } })).newPage(); p.on('pageerror', e => console.log('ERR', e.stack || e)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const h = await p.evaluate(({ list, s, W, bg, cell }) => {
    window.requestAnimationFrame = () => 0; const t0 = performance.now(); Quill._force = 1; Quill.pure = true; FILM.scenes && FILM.scenes(); for (const k of ['chaseScenes', 'tramScenes', 'fallScenes']) if (FILM[k]) FILM[k]();
    const L = list.map(k => { if (k.startsWith('js:')) return { k: '', box: [-cell[0] / 2, -cell[1], cell[0] / 2, 8], paint: new Function('c', k.slice(3)) }; const q = FILM.P[k]; if (!q) { console.error('no ' + k); return null; } return { k, box: q.box, paint: c => q.pen ? q.paint(Quill.raw(c)) : q.paint(Quill.wrap(c), TAG) }; }).filter(Boolean);
    let x = 0, y = 0, rh = 0; for (const q of L) { const w = (q.box[2] - q.box[0]) * s + 12, h = (q.box[3] - q.box[1]) * s + 22; if (x + w > W && x) { x = 0; y += rh; rh = 0; } q.x = x; q.y = y; x += w; rh = Math.max(rh, h); }
    const H = Math.ceil(y + rh), cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.id = 'sheet'; cv.style.cssText = 'position:absolute;left:0;top:0;z-index:99999'; document.body.appendChild(cv); const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (const q of L) { c.save(); c.translate(q.x + 6 - q.box[0] * s, q.y + 6 - q.box[1] * s); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; const t = performance.now(); q.paint(c); const ms = performance.now() - t; c.restore(); c.save(); c.fillStyle = '#3a2a20'; c.font = '11px sans-serif'; c.fillText(q.k + ' ' + Math.round(ms) + 'ms', q.x + 8, q.y + 18 + (q.box[3] - q.box[1]) * s); c.strokeStyle = 'rgba(0,0,0,0.15)'; c.strokeRect(q.x + 6, q.y + 6, (q.box[2] - q.box[0]) * s, (q.box[3] - q.box[1]) * s); c.restore(); }
    return H;
  }, { list: opt('js', '') ? ['js:' + opt('js', '')] : list.split(/,(?![^[(]*[\])])/), s: +opt('s', 2), W, bg: opt('bg', '#cdbb94'), cell: opt('cell', '120,120').split(',').map(Number) });
  await p.setViewportSize({ width: W, height: Math.min(4000, h) }); await p.locator('#sheet').screenshot({ path: out }); await b.close(); console.log(out, W + 'x' + h);
})();
