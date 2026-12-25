#!/usr/bin/env node
// Look at a piece of World 32's art large, without playing: node tools/w32/look.js <script.js> <out.jpg> [--w=960] [--h=540] [--k=2] [--level=32-1]
// The script runs in the page with ctx (w x h game px at k screen px each), I (the ink kit), K (the hero kit), C (the comic kit), P, G, st.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), [file, out] = args.filter(a => !a.startsWith('--')), get = (n, d) => (args.find(a => a.startsWith('--' + n + '=')) || '--' + n + '=' + d).split('=').slice(1).join('=');
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.text().slice(0, 300)); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); await page.waitForTimeout(80);
  const url = await page.evaluate(async ({ js, w, h, k, lv }) => {
    const P = window.__pipbo, G = P.G; G.manual = true; await Promise.all(['Bangers', 'Comic Neue'].map(f => document.fonts.load('700 20px "' + f + '"')));
    P.loadLevel(P.LEVELS.findIndex((l, i) => P.levelCode(i) === lv)); G.introT = 0; const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const keep = ctx; ctx = cv.getContext('2d'); ctx.scale(k, k); const t0 = performance.now();
    try { new Function('I', 'K', 'C', 'P', 'G', 'st', 'W', 'H', js)(INKER, HEROCITY, COMIC, P, G, G.mst, w, h); } finally { ctx = keep; } console.warn('painted in ' + Math.round(performance.now() - t0) + ' ms'); return cv.toDataURL('image/jpeg', 0.93);
  }, { js: fs.readFileSync(file, 'utf8'), w: +get('w', 960), h: +get('h', 540), k: +get('k', 2), lv: get('level', '32-1') });
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await browser.close();
})();
