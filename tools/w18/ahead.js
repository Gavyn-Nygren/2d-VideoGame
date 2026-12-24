#!/usr/bin/env node
// Does play ever stop for a picture? The painters in the background (js/painters.js) can only paint ahead what they find by
// looking through the level as it begins. This opens a level over http, takes down their list, then has the computers play the
// level with drawing and names every picture that was wanted and is not on it: those the page paints itself in the middle of
// play, and a big one is a halt. A level puts them on the list with SeaPen.later (js/levels/world18/pirate-pen.js).
// Needs Playwright (require('playwright')) and Chromium.
//
//   node tools/w18/ahead.js [18-1,18-2,...] [--size=1920x1080] [--every=12]   (--every: draw once in so many steps of 1/120 s)
//   node tools/w18/ahead.js 18-1 --live   (in real time, 20 pictures a second: prints the script's ms a picture for every 10 s,
//   which must not climb, and the pictures that took more than 150 ms. One level at a time: the painters need free processors)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => (args.find(a => a.startsWith('--' + k + '=')) || '').slice(k.length + 3) || d;
const codes = (args.find(a => !a.startsWith('--')) || '18-1,18-2,18-3,18-4').split(','), [vw, vh] = opt('size', '960x540').split('x').map(Number), every = +opt('every', 12);
const root = path.resolve(__dirname, '../..'), kind = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };

const server = http.createServer((q, r) => fs.readFile(path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': kind[path.extname(q.url.split('?')[0])] || 'text/html' }); r.end(e ? '' : d); }));
server.listen(0, async () => {
  const browser = await chromium.launch();
  for (const code of codes) {
    const page = await browser.newPage({ viewport: { width: vw, height: vh } }), said = new Set();
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) said.add(m.text().slice(0, 200)); }); page.on('pageerror', e => said.add('page error: ' + e.message));
    await page.goto(`http://localhost:${server.address().port}/?lumen=0`); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    const t0 = Date.now(); await page.evaluate(c => { const P = window.__pipbo; P.G.cpuOn = [true, true]; P.Loading.open(P.LEVELS.findIndex((l, k) => P.levelCode(k) === c)); }, code);
    await page.waitForFunction(() => Painters.listed, null, { timeout: 60000, polling: 50 }); const listed = Date.now() - t0;
    await page.waitForFunction(() => !window.__pipbo.Loading.on, null, { timeout: 90000 }); const open = Date.now() - t0;
    if (args.includes('--live')) {
      await page.evaluate(() => {
        const G = window.__pipbo.G, raf = window.requestAnimationFrame.bind(window), end = Painters.end, open = Quill.opening; let last = 0, t0 = 0; window.__live = { ms: [], slow: [] };
        window.requestAnimationFrame = f => raf(function go(t) { if (t !== last && t - last < 48) return raf(go); last = t; f(t); });
        Quill.opening = function () { t0 = performance.now(); return open.apply(this, arguments); };
        Painters.end = function () { const d = performance.now() - t0, k = Math.floor(G.time / 10); if (t0 && G.mode === 'play') { (window.__live.ms[k] = window.__live.ms[k] || []).push(d); if (d > 150) window.__live.slow.push(G.time.toFixed(1) + ' s ' + Math.round(d) + ' ms'); } return end.apply(this, arguments); };
        document.getElementById('overlay').style.display = 'none'; G.cpuOn = [true, true]; G.mode = 'play'; G.introT = 0;
      });
      await page.waitForFunction(() => window.__pipbo.G.mode !== 'play', null, { timeout: 600000, polling: 500 });
      const q = await page.evaluate(() => ({ ms: window.__live.ms.map(a => (a ? Math.round(a.sort((x, y) => x - y)[a.length >> 1]) : 0)), slow: window.__live.slow, t: Math.round(window.__pipbo.G.time) }));
      console.log(`${code}: ${q.t} s in real time; ms of script a picture, every 10 s: ${q.ms.join(' ')}; over 150 ms: ${q.slow.length ? q.slow.join(', ') : 'none'}`); for (const s of said) console.log('   ' + s);
      await page.close(); continue;
    }
    const r = await page.evaluate(async ({ code, every }) => {
      const P = window.__pipbo, G = P.G, known = new Set(Painters.tasks.keys()), miss = {}, halts = [], i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); let n = 0;
      window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); if (G.match && G.match.phase === 'ready') G.match.t = 0; G.introT = 0;
      const ask = Painters.ask; let now = []; Painters.ask = function (key, make, a, later, size) { if (!a && !known.has(key) && !key.startsWith('L|')) { if (!miss[key]) miss[key] = [+(n * P.DT).toFixed(1), size === undefined ? 'large' : Math.round(size / 1000) + 'k']; now.push(key); } return ask.apply(this, arguments); };
      const begin = Backdrop.begin; Backdrop.begin = function (name, k) { const key = 'B|' + k + '|sky'; if (!known.has(key)) { if (!miss[key]) miss[key] = [+(n * P.DT).toFixed(1), 'a whole scene']; now.push(key); } return begin.apply(this, arguments); }; Backdrop.cache.clear(); // (a scene asks picture by picture only while the painters are on)
      while (n * P.DT < 400 && G.mode === 'play') { for (let k = 0; k < every && G.mode === 'play'; k++, n++) { P.step(P.DT); G.clock += P.DT; } now = []; const t = performance.now(); P.render(1 / 30); const d = performance.now() - t; if (d > 150 && !now.length) halts.push(`${(n * P.DT).toFixed(1)}s ${Math.round(d)} ms`); if (n % 960 < every) await new Promise(q => setTimeout(q, 0)); }
      return { dyes: typeof SeaPen !== 'undefined' && SeaPen._dye ? [...SeaPen._dye.keys()] : [], miss, halts, known: known.size, t: Math.round(n * P.DT), end: G.mode };
    }, { code, every });
    const list = Object.entries(r.miss);
    console.log(`${code}: ${r.known} pictures on the list (ready after ${(listed / 1000).toFixed(1)} s, level open after ${(open / 1000).toFixed(1)} s); played ${r.t} s (${r.end}); wanted and not on it: ${list.length}`);
    for (const [key, [t, size]] of list) console.log(`   ${t} s  ${key}  ${size}`);
    if (list.some(q => q[0].includes('foam')) && r.dyes.length) console.log('   colours of dust and smoke in it: ' + r.dyes.join(' '));
    if (r.halts.length) console.log('   slow without a new picture: ' + r.halts.slice(0, 12).join(', ')); for (const s of said) console.log('   ' + s);
    await page.close();
  }
  await browser.close(); server.close();
});
