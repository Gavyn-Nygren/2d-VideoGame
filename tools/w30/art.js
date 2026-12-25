#!/usr/bin/env node
// 30-1 The Time Thief: every kept picture of an era by itself, large, on contact sheets with its name. Shows what play hides: pictures cut
// off by their own box, dented wheels, windows that run into each other, a penguin where a puffin should be.
// Usage: NODE_PATH=$(npm root -g) node tools/w30/art.js <era> <folder> [part of the picture's name, a regular expression]
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [era, out, filter = ''] = process.argv.slice(2), W = 1900, H = 1500;

// paints the era's whole list on the page, at once and without a sky
function paintAll({ era, filter }) {
  window.requestAnimationFrame = () => 0; const P = window.__pipbo, T = P.MODES.timethief.test; P.G.manual = true; P.G.cpuOn = [true, true];
  document.getElementById('overlay').style.display = 'none'; T.jump(T.TTH_ORDER.indexOf(era)); window.render = () => {};
  _sprites.clear(); Quill.later = () => false; Painters.ask = () => null;
  const none = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : none), apply: () => none }); Backdrop.get = () => none; TTX.back = () => {};
  ({ dino: TTHD, henge: TTHE, troy: TTHY, olympics: TTHO, vikings: TTHV, davinci: TTHLEO, wright: TTHKH, moon: TTHMN, finale: TTHFNL, race: TTHRC })[era].pictures(P.G.mst);
  if (era === 'dino') TTX.pictures(); if (era === 'race') TTX.homeArt();
  window.artKeys = [..._sprites.keys()].filter(k => new RegExp(filter).test(k)); return window.artKeys.length;
}
// one sheet, from picture number `from` on; gives back the number of the next one
function sheet({ from, W, H }) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W; cv.height = H; g.fillStyle = '#8fa0a0'; g.fillRect(0, 0, W, H); g.font = '12px sans-serif';
  let x = 6, y = 6, row = 0, i = from;
  for (; i < artKeys.length; i++) {
    const sp = _sprites.get(artKeys[i]); if (!sp || !sp.width) continue;
    let z = Math.min(1, 460 / sp.width, 400 / sp.height); if (Math.max(sp.width, sp.height) * z < 150) z = Math.min(2, 150 / Math.max(sp.width, sp.height));
    const w = sp.width * z, h = sp.height * z, step = Math.max(w, 90) + 8;
    if (x + step > W) { x = 6; y += row + 20; row = 0; } if (y + h + 16 > H) break;
    g.drawImage(sp, x, y, w, h); g.fillStyle = '#111'; g.fillText(artKeys[i].slice(0, 22), x, y + h + 12); x += step; row = Math.max(row, h);
  }
  return { next: i, jpg: cv.toDataURL('image/jpeg', 0.85).split(',')[1] };
}
(async () => {
  if (!era || !out) { console.log('node tools/w30/art.js <era> <folder> [filter]'); process.exit(1); }
  fs.mkdirSync(out, { recursive: true }); const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('error: ' + e.message)); page.on('console', m => { if (m.type() === 'error') console.log(m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '../../index.html')); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const n = await page.evaluate(paintAll, { era, filter }); console.log(era + ': ' + n + ' pictures');
  for (let from = 0; from < n;) {
    const r = await page.evaluate(sheet, { from, W, H }); if (r.next === from) break;
    const f = path.join(out, era + '-' + String(from).padStart(3, '0') + '.jpg'); fs.writeFileSync(f, Buffer.from(r.jpg, 'base64')); console.log('  ' + f); from = r.next;
  }
  await browser.close();
})();
