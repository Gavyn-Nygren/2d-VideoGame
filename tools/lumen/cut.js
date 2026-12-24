#!/usr/bin/env node
// Which small pictures of a level are cut off by their own box? The computer plays the level, and every kept picture is
// looked at for paint that touches its edge: a shadow or a leaf that ends in a straight line there. Tiles and bands that
// are meant to join (roads, water, walls) are listed too: those are fine.
//
//   node tools/lumen/cut.js <level> [--every=2] [--max=260] [--only=<text in the name>] [--eval=<js run after loading>]
//   (a level in many rooms, from a later one: 30-1 --eval='MODES.timethief.test.jump(4)')
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), code = args.find(a => !a.startsWith('--')), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
if (!code) { console.log('usage: cut.js <level> [--every=2] [--max=260] [--only=text]'); process.exit(1); }

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('page error:', e.message));
  page.on('console', m => { if (/ threw /.test(m.text())) console.log(m.text().slice(0, 200)); });   // (a picture that throws is not on the list)
  await page.goto('file://' + path.join(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(c => {
    window.requestAnimationFrame = () => 0; const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === c), old = artSprite; if (i < 0) throw Error('no level ' + c);
    window.__pics = new Map(); artSprite = function (key) { const sp = old.apply(this, arguments); if (sp && sp !== Quill.none && sp.width > 4 && !__pics.has(key)) __pics.set(key, sp); return sp; };
    document.getElementById('overlay').style.display = 'none'; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0;
  }, code);
  if (opt('eval', '')) await page.evaluate(js => { (0, eval)(js); __pipbo.G.introT = 0; }, opt('eval', ''));
  const every = +opt('every', 2), max = +opt('max', 260); let t = 0;
  for (; t < max; t += every) { const on = await page.evaluate(n => { const P = __pipbo, G = P.G; for (let k = 0; k < n && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; } P.render(1 / 30); return G.mode === 'play'; }, Math.round(every * 120)); if (!on) break; }
  const found = await page.evaluate(only => {
    const fam = new Map();
    for (const [key, sp] of __pics) {
      if (only && !key.includes(only)) continue;
      const w = sp.width, h = sp.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(sp, 0, 0);
      const side = (x, y, a, b) => { const d = c.getImageData(x, y, a, b).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 14) n++; return n; }, K = sp.k || 1;
      const r = { left: side(0, 0, 1, h) / h, right: side(w - 1, 0, 1, h) / h, top: side(0, 0, w, 1) / w, bottom: side(0, h - 1, w, 1) / w }, bad = Object.entries(r).filter(([k, v]) => v * (k === 'left' || k === 'right' ? h : w) > 3 * K); if (!bad.length) continue;
      const f = key.replace(/[\d.|,#-]+/g, '#'), q = fam.get(f); if (q) q.n++; else fam.set(f, { key, n: 1, size: Math.round(w / K) + 'x' + Math.round(h / K), bad: bad.map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(', ') });
    }
    return { all: __pics.size, list: [...fam.values()] };
  }, opt('only', ''));
  for (const q of found.list) console.log(`${q.key.slice(0, 60).padEnd(40)} ${q.size.padEnd(9)} ${q.bad}${q.n > 1 ? `  (and ${q.n - 1} like it)` : ''}`);
  console.log(`${code}: ${found.all} pictures in ${Math.round(t)} s of play, ${found.list.length} kinds touch the edge of their box`); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
