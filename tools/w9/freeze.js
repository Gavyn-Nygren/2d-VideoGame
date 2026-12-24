#!/usr/bin/env node
// Plays a level in real time over http with the background painters on, as a player meets it (loading animation and all), with
// both seats in the computer's hands, and lists what could freeze it: the pictures that the page had to paint itself during play
// because no painter knew them, and every frame that took long. (Stepping by hand, or a page opened from a file, shows neither.)
// Usage: node tools/w9/freeze.js 9-1[,9-2...] [--max=150 seconds of play] [--ms=90] [--fps=20] [--game=dir] [--wide=960]
//        Without a graphics chip the drawing of 60 frames a second leaves the painters no time, and they give up ("no answer"; it
//        happens in every hand-drawn level there): so the page draws 20 a second (with fewer the game goes slower). A long frame is one in which the game itself worked long.
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const codes = (args.find(a => !a.startsWith('--')) || '9-1').split(','), max = +opt('max', 150), ms = +opt('ms', 90), wide = +opt('wide', 960), fps = +opt('fps', 20), root = path.resolve(opt('game', path.join(__dirname, '..', '..')));
const KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

(async () => {
  const srv = http.createServer((q, a) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); a.end(); return; } a.writeHead(200, { 'content-type': KIND[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + srv.address().port + '/index.html?lumen=0';
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const code of codes) {
    const page = await browser.newPage({ viewport: { width: wide, height: Math.round(wide * 9 / 16) } }), said = new Set();
    page.on('pageerror', e => said.add('ERROR ' + String(e.stack || e).slice(0, 300))); page.on('console', m => { if (/error|warning/.test(m.type()) && !/GPU stall|GL Driver/.test(m.text())) said.add(m.text().slice(0, 300)); });
    await page.addInitScript(f => { window.__busy = 0; window.requestAnimationFrame = fn => setTimeout(() => { const t = performance.now(); fn(t); window.__busy += performance.now() - t; }, 1000 / f); }, fps); await page.goto(url); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    await page.evaluate(({ code }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), o = window.__o = { page: [], long: [], n: 0, sum: 0, t0: performance.now(), loaded: 0 };
      const ask = Painters.ask; let mine = []; Painters.ask = function (key, make, a, later, size) { const r = ask.apply(this, arguments); if (r === false && this.on && this.listed && G.mode === 'play' && !(window.Loading || {}).on) mine.push([key.slice(0, 60), Math.round(size || 0), !!(this.tasks.get(key) && this.tasks.get(key).state === 'done')]); return r; };
      G.cpuOn = [true, true]; delete G.results[i]; document.getElementById('overlay').style.display = 'none'; P.Loading.open(i);
      let last = 0; const tick = now => { if (G.mode === 'ready' && !P.Loading.on) { o.card = (o.card || 0) + 1; if (o.card > 90) readyGo(); } // (somebody reads the controls for a moment)
       
        const L = P.Loading.on, playing = G.mode === 'play' && !L && G.level && P.levelCode(G.levelIndex === undefined ? i : G.levelIndex) === code; if (playing && !o.loaded) o.loaded = Math.round(performance.now() - o.t0);
        if (playing && last) { const d = window.__busy; o.n++; o.sum += d; for (const m of mine) o.page.push([+G.time.toFixed(1), ...m, Math.round(d)]); if (d > 0) o.long.push([Math.round(d), +G.time.toFixed(1), mine.length, mine.slice(0, 3).map(m => m[0])]); }
        mine = []; window.__busy = 0; last = 1; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    }, { code });
    const t0 = Date.now(); let r; for (;;) { await page.waitForTimeout(1500); r = await page.evaluate(() => { const G = window.__pipbo.G; return { mode: G.mode, t: Math.round(G.time), on: Painters.on, listed: Painters.listed, left: Painters.list.filter(t => t.state === 'new' || t.state === 'sent').length, intro: G.introT }; }); if (r.mode !== 'play' && r.mode !== 'ready' && r.t > 5 || r.t > max || Date.now() - t0 > max * 4000) break; }
    const o = await page.evaluate(() => window.__o), mean = o.sum / Math.max(1, o.n), big = o.page.filter(p => !p[3]);
    console.log(`\n${code}: ${r.mode} at ${r.t}s, open after ${o.loaded} ms, ${o.n} frames of ${mean.toFixed(0)} ms work, painters ${r.on ? 'on' : 'OFF'}, ${r.left} pictures not painted yet`);
    const seen = new Map(); for (const p of big) { const e = seen.get(p[1]) || seen.set(p[1], [0, p[0], p[2], p[4]]).get(p[1]); e[0]++; }
    console.log(`  painted by the page during play: ${big.length} pictures (and ${o.page.length - big.length} small ones at once)`); for (const [k, e] of [...seen].sort((a, b) => b[1][2] - a[1][2]).slice(0, 60)) console.log(`    ${String(e[1]).padStart(6)}s  ${k}  ${e[2]} px  frame ${e[3]} ms${e[0] > 1 ? '  x' + e[0] : ''}`);
    const L = o.long.filter(l => l[0] > Math.max(ms, mean * 2.5)).sort((a, b) => b[0] - a[0]); console.log(`  long frames: ${L.length}`); for (const l of L.slice(0, 25)) console.log(`    ${l[0]} ms at ${l[1]}s  ${l[2] ? l[2] + ' painted: ' + l[3].join(', ') : ''}`);
    for (const s of said) console.log('  ! ' + s); await page.close();
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
