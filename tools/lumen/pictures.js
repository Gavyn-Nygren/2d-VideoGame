#!/usr/bin/env node
// Every small picture a level uses, side by side at large size: animals, crates, signs, lamps ... A film or a tour shows
// only what happens to be in view; here nothing hides. (5-1's sheep were a net of ink lines for days, and no film showed it.)
//
//   node tools/lumen/pictures.js <level> <out folder> [--every=2] [--max=260] [--each=2] [--only=<text in the name>]
//
// The computer plays the level and a picture is drawn every so many seconds, without the light. --each: how many of a family
// (names that differ only in their numbers) are shown.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), [code, out] = args.filter(a => !a.startsWith('--')), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
if (!code || !out) { console.log('usage: pictures.js <level> <out folder> [--every=2] [--max=260] [--each=2] [--only=text]'); process.exit(1); }

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', e => console.log('page error:', e.message));
  await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(c => {
    window.requestAnimationFrame = () => 0; const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === c), old = artSprite; if (i < 0) throw Error('no level ' + c);
    window.__pics = new Map(); artSprite = function (key) { const sp = old.apply(this, arguments); if (sp && sp !== Quill.none && sp.width > 4 && !__pics.has(key)) __pics.set(key, sp); return sp; };
    document.getElementById('overlay').style.display = 'none'; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0;
  }, code);
  const every = +opt('every', 2), max = +opt('max', 260); let t = 0;
  for (; t < max; t += every) { const on = await page.evaluate(n => { const P = __pipbo, G = P.G; for (let k = 0; k < n && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; } for (let r = 0; r < 3; r++) P.render(1 / 30); return G.mode === 'play'; }, Math.round(every * 120)); if (!on) break; }
  const n = await page.evaluate(({ each, only }) => {
    const fam = {}, L = []; for (const [key, sp] of __pics) { if (only && !key.includes(only)) continue; const f = key.replace(/[\d.|,#-]+/g, '#'); if ((fam[f] = (fam[f] || 0) + 1) <= each) L.push([key, sp]); }
    L.sort((a, b) => a[1].height - b[1].height); const W1 = 1900, H1 = 1400, S = []; let cv, c, x = 1e9, y = 1e9, row = 0;
    const next = () => { cv = document.createElement('canvas'); cv.width = W1; cv.height = H1; c = cv.getContext('2d'); c.fillStyle = '#8f9a94'; c.fillRect(0, 0, W1, H1); c.imageSmoothingQuality = 'high'; S.push(cv); x = 8; y = 8; row = 0; };
    for (const [key, sp] of L) { const k = Math.min(2.2, 620 / sp.width, 620 / sp.height), w = sp.width * k, h = sp.height * k; if (!cv) next(); if (x + w > W1) { x = 8; y += row + 20; row = 0; } if (y + h + 16 > H1) next(); c.drawImage(sp, x, y, w, h); c.fillStyle = '#1c1c1c'; c.font = '11px sans-serif'; c.fillText(key.slice(0, Math.max(6, w / 5.6 | 0)), x, y + h + 11); x += Math.max(w, 44) + 8; row = Math.max(row, h); }
    window.__sheets = S; return { pages: S.length, shown: L.length, all: __pics.size };
  }, { each: +opt('each', 2), only: opt('only', '') });
  for (let i = 0; i < n.pages; i++) { const f = path.join(out, `${code}-pictures-${i + 1}.jpg`); fs.writeFileSync(f, Buffer.from((await page.evaluate(i => __sheets[i].toDataURL('image/jpeg', 0.88), i)).split(',')[1], 'base64')); console.log(f); }
  console.log(`${code}: ${n.all} pictures in ${Math.round(t)} s of play, ${n.shown} shown`); await browser.close();
})();
