#!/usr/bin/env node
// Which pictures of a hand-drawn level do the background painters not know about? Their list is made before the level begins, so
// what only comes up later (a boat at the end, a cave's walls) is missing from it unless the mode's hook pictures() asks for it,
// and then the page paints it in the middle of play and the game halts. This plays the level fast with two bots, painting every
// picture itself, and names those that were not on the list, with how long each took; and the slowest pictures of all.
// Usage: node tools/w9/unknown.js 9-1[,9-2...] [--max=150] [--slow=300 ms] [--game=dir]      (tools/w9/freeze.js: the same in real time)
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const codes = (args.find(a => !a.startsWith('--')) || '9-1').split(','), max = +opt('max', 150), slow = +opt('slow', 300), root = path.resolve(opt('game', path.join(__dirname, '..', '..')));
const KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

(async () => {
  const srv = http.createServer((q, a) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); a.end(); return; } a.writeHead(200, { 'content-type': KIND[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(a); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  for (const code of codes) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), said = new Set();
    page.on('pageerror', e => said.add('ERROR ' + String(e.stack || e).slice(0, 300))); page.on('console', m => { if (/error|warning/.test(m.type())) said.add(m.text().slice(0, 300)); });
    await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    await page.evaluate(code => { const P = window.__pipbo; document.getElementById('overlay').style.display = 'none'; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), 'ready'); }, code);
    await page.waitForFunction(() => Painters.listed, null, { timeout: 60000 });
    const r = await page.evaluate(({ max }) => {
      const P = window.__pipbo, G = P.G, known = new Set(Painters.tasks.keys()), out = { known: known.size, late: [], all: [] }, dt = P.DT, i = G.levelIndex;
      window.requestAnimationFrame = () => 0; Painters.stop(); Painters.tick = Painters.end = () => {}; Painters.on = Painters.listed = true; let play = false;
      Painters.ask = (key, make, a, later, size) => { if (a) return false; const t = performance.now(), cv = Quill.whole(make); if (cv) cv.getContext('2d').getImageData(0, 0, 1, 1); const e = [Math.round(performance.now() - t), key.slice(0, 70), Math.round(size || 0), play ? +G.time.toFixed(1) : 0]; out.all.push(e); if (!known.has(key)) out.late.push(e); return cv || false; };
      G.manual = true; G.cpuOn = [true, true]; forgetPictures(-2); P.loadLevel(i); G.introT = 0; G.mode = 'play'; P.render(1 / 60); play = true;
      let n = 0; while (G.mode === 'play' && G.time < max) { for (let k = 0; k < 24 && G.mode === 'play'; k++) { P.step(dt); G.clock += dt; } P.render(1 / 60); n++; } for (let k = 0; k < 20; k++) { P.step(dt * 4); G.clock += 0.05; P.render(1 / 60); }
      out.t = Math.round(G.time); out.mode = G.mode; return out;
    }, { max });
    console.log(`\n${code}: ${r.mode} at ${r.t}s. The painters know ${r.known} pictures, ${r.all.length} were painted, ${r.late.length} of them not on the list (${r.late.reduce((a, e) => a + e[0], 0)} ms)`);
    for (const e of r.late.sort((a, b) => b[0] - a[0])) console.log(`  ${String(e[0]).padStart(5)} ms  ${e[1]}  ${e[2]} px  at ${e[3]}s`);
    const S = r.all.filter(e => e[0] >= slow).sort((a, b) => b[0] - a[0]); console.log(`  slowest: ${S.length} over ${slow} ms, all pictures together ${Math.round(r.all.reduce((a, e) => a + e[0], 0) / 1000)} s`); for (const e of S.slice(0, 25)) console.log(`  ${String(e[0]).padStart(5)} ms  ${e[1]}  ${e[2]} px`);
    for (const s of said) console.log('  ! ' + s); await page.close();
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
