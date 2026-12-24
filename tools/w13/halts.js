#!/usr/bin/env node
// Does play stop for a moment because the page has to paint a picture itself? The game is served over http, so that the background
// painters (js/painters.js) are at work, and the computer plays a level in real time. Listed: every frame whose script took longer
// than `over` ms, and every picture of more than 0.06 million pixels that the page painted itself during play
// (what it only takes over from a painter doesn't count).
//   node tools/w13/halts.js <codes> [secs, 200] [over, 60] [width, 1600]     (codes with commas; one after the other)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [codes, secs = '200', over = '60', width = '1600'] = process.argv.slice(2), root = path.resolve(__dirname, '../..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
server.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), at = `http://127.0.0.1:${server.address().port}/index.html?lumen=0`;
  for (const code of codes.split(',')) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (/error|warning/.test(m.type())) console.log(m.text().slice(0, 200)); });
    await p.addInitScript(() => {
      window.__made = []; const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width');
      Object.defineProperty(HTMLCanvasElement.prototype, 'width', { get: d.get, set(v) { d.set.call(this, v); if (window.__on && v > 1) window.__made.push([this, new Error().stack, window.__key]); } });
    });
    await p.goto(at); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
    const r = await p.evaluate(async ({ code, secs, over, width }) => {
      const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), out = [], wait = ms => new Promise(f => setTimeout(f, ms)); document.getElementById('overlay').style.display = 'none';
      let saw = 0; { const fail = Painters.fail; Painters.fail = function (why) { console.warn('at ' + G.time.toFixed(1) + ' s: ' + this.hands.map(h => ((performance.now() - h.at) / 1000).toFixed(1) + ' s ' + h.jobs.map(j => j.key.slice(0, 50)).join(' , ')).join(' // ')); return fail.call(this, why); }; } canvas.width = width; canvas.height = width * 9 / 16; P.loadLevel(i, 'play'); G.mode = 'ready'; let t0 = performance.now();
      while ((!Painters.on || !Painters.listed || Painters.busy(true)) && performance.now() - t0 < 60000) { if (Painters.on && Painters.listed) saw = saw || performance.now() - t0; await wait(50); }
      { const ask = Painters.ask; Painters.ask = function (key, ...a) { const v = ask.call(this, key, ...a); window.__key = v === false ? key : ''; return v; }; }
      const open = performance.now() - t0, on = Painters.on, listed = Painters.list.length; G.cpuOn = [true, true]; G.mode = 'play'; G.introT = 0; const S = performance.now(); let n = 0, halts = 0;
      const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = fn => raf(t => {
        const a = performance.now(); __made.length = 0; window.__on = G.mode === 'play'; fn(t); window.__on = false; const ms = performance.now() - a; if (G.mode !== 'play') return; n++;
        const big = [...new Map(__made.map(q => [q[0], q])).values()].filter(([c, st]) => c.width * c.height > 6e4 && !/at Object\.take .*painters\.js/.test(st)).map(([c, st, key]) => (c.width + 'x' + c.height) + ' ' + (key || '').slice(0, 60) + ' ' + st.split('\n').slice(2).map(l => (l.match(/at (?:Object\.)?(\S+) .*?([\w-]+\.js):(\d+)/) || []).slice(1)).filter(q => q.length).slice(0, 5).map(q => q[0] + ' ' + q[1] + ':' + q[2]).join(' < '));
        if (ms > over) halts++; if (ms > over || big.length) out.push(`  ${G.time.toFixed(1)} s  ${ms.toFixed(0)} ms` + big.map(q => '\n        ' + q).join(''));
      });
      while (G.mode === 'play' && G.time < secs && performance.now() - S < secs * 1600) await wait(200);
      return { open, saw, on, listed, out, n, halts, time: G.time, mode: G.mode, left: Painters.nearby, left2: [...Painters.tasks.values()].filter(t => t.state === 'new').length };
    }, { code, secs: +secs, over: +over, width: +width });
    console.log(`${code}: painters ${r.on ? 'on' : 'OFF'}, ${r.listed} pictures listed after ${(r.saw / 1000).toFixed(1)} s, opened in ${(r.open / 1000).toFixed(1)} s; played ${r.time.toFixed(0)} s (${r.mode}) in ${r.n} frames, ${r.halts} over ${over} ms`); for (const l of r.out) console.log(l); await p.close();
  }
  await b.close(); server.close();
});
