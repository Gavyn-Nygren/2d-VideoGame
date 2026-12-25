#!/usr/bin/env node
// Plays a level the way it runs online: over http, in real time, with the painters in the background (js/painters.js), the computer
// on both sides. Opened from a file or stepped by hand the page paints everything itself, and these faults don't show:
//   frames over 90 ms       the game stood still (second of the game : ms)
//   painted by the page     pictures that took over 9 ms in the middle of play: no painter knew that they would be wanted
//   not on the list         larger pictures the painters were never asked for (a level asks for late ones when Quill.scouting)
//   late                    pictures that were wanted on the screen for over 0.6 s before they came (second, seconds late)
//   holes in the land       pieces of a slope (js/slope.js) that were in the picture before they were painted (second, seconds, piece)
//   node tools/speed/online.js <code> [secs=100] [width=960] [--light] [--shots=dir --at=20,31.5]
// Run one at a time on a computer without a graphics chip: there the painters share the processor with the picture itself.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const [code, secs = '100', width = '960'] = args.filter(a => !a.startsWith('--')), W = +width, root = path.join(__dirname, '../..'), TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }, dir = opt('shots', ''), at = opt('at', '').split(',').filter(Boolean).map(Number);
(async () => {
  if (!code) { console.log('node tools/speed/online.js <code> [secs] [width] [--light] [--shots=dir --at=20,31.5]'); return; }
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root)) { r.writeHead(404); r.end(); return; } fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: W * 9 / 16 } }), seen = {};
  p.on('console', m => { const t = m.text().slice(0, 260); if (!seen[t]) { seen[t] = 1; console.log(code, t); } }); p.on('pageerror', e => console.log(code, 'ERROR', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html${args.includes('--light') ? '' : '?lumen=0'}`); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const t0 = Date.now(); await p.evaluate(c => { const P = __pipbo; P.G.cpuOn = [true, true]; document.getElementById('overlay').style.display = 'none'; P.Loading.open(P.LEVELS.findIndex((l, k) => P.levelCode(k) === c)); }, code);
  await p.waitForFunction(() => !__pipbo.Loading.on, null, { timeout: 60000 }); const load = Date.now() - t0;
  await p.evaluate(() => {
    const G = __pipbo.G, S = window.__S = { halt: [], page: [], miss: [], late: [] }, want = new Map(), make = artSprite; document.getElementById('overlay').style.display = 'none'; document.getElementById('stage').classList.remove('dim'); G.mode = 'play';
    artSprite = function (key, w, h, ox, oy, paint, k) { const n = _sprites.size, t = performance.now(), r = make(key, w, h, ox, oy, paint, k), d = performance.now() - t, q = [+G.time.toFixed(1), Math.round(d), key]; if (_sprites.size > n) { if (d > 9) S.page.push(q); if (w * h > 3000 && !Painters.list.some(z => z.key === 'Q|' + key + (k > 1 ? '|x' + k : ''))) S.miss.push(q); } return r; };
    if (typeof Slope !== 'undefined') { // (the ground comes first, so it is seldom late enough for the list above: but a hole in the road shows at once)
      const was = Slope.piece, open = new Map(); let n = 0; S.land = []; Slope.piece = function (q, i, sharp, later) { const r = was.call(this, q, i, sharp, later); if (!r && !later && !Quill.scouting) { const k = q.id + '|' + i, h = open.get(k); if (h) { h.n = n; h.t1 = G.time; } else open.set(k, { n, t0: G.time, t1: G.time }); } return r; };
      const f = () => { n++; for (const [k, h] of open) if (h.n < n - 1) { S.land.push([+h.t0.toFixed(1), +(h.t1 - h.t0).toFixed(2), k]); open.delete(k); } requestAnimationFrame(f); }; requestAnimationFrame(f);
    }
    let last = performance.now(); const look = () => {
      const T = G.time, n = performance.now(), now = new Set(Painters.first.map(t => t.key)); if (n - last > 90) S.halt.push(T.toFixed(1) + ':' + Math.round(n - last)); last = n;
      for (const h of Painters.hands) for (const t of h.jobs) if (want.has(t.key)) now.add(t.key); for (const k of now) if (!want.has(k)) want.set(k, T); for (const [k, s] of want) if (!now.has(k)) { if (T - s > 0.6) S.late.push([+s.toFixed(1), +(T - s).toFixed(1), k.slice(0, 60)]); want.delete(k); } requestAnimationFrame(look);
    }; requestAnimationFrame(look);
  });
  const t1 = Date.now(); let mode = 'play'; while (mode === 'play' && Date.now() - t1 < +secs * 1000) { await p.waitForTimeout(250); const q = await p.evaluate(() => [__pipbo.G.mode, __pipbo.G.time]); mode = q[0]; if (dir && at.length && q[1] >= at[0]) { fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: path.join(dir, `${code}-${at.shift()}.png`) }); } }
  const r = await p.evaluate(() => ({ ...__S, t: __pipbo.G.time, on: Painters.on, n: Painters.list.length, done: Painters._next })), say = (h, L) => console.log('  ' + h + ': ' + (L.length ? L.map(q => (Array.isArray(q) ? q.join(' ') : q)).join(' | ') : 'none'));
  console.log(`${code}  loading ${load} ms, ${r.t.toFixed(0)} s of the game (${mode}), painters ${r.on ? 'on' : 'OFF'}, ${r.done} of ${r.n} pictures of the list handed out`); say('frames over 90 ms', r.halt); say('painted by the page', r.page); say('not on the list', r.miss); say('holes in the land', r.land || []); say('late', r.late.sort((a, c) => c[1] - a[1]).slice(0, 14)); await b.close(); srv.close();
})();
