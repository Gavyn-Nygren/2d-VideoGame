#!/usr/bin/env node
// Does the game stand still in the middle of a level? Plays a hand-drawn level in real time over http, with the painters in
// the background at work (js/painters.js), and prints every frame whose script took longer than --over ms, with the
// pictures the page had to paint itself. Stepping by hand, or opening the game from a file, shows none of this: there the
// page paints everything. What is printed here is missing on the painters' list: ask for it once while they make that list
// (Quill.scouting && Painters.on, see WestVista.listing in js/levels/world19/west-land.js).
//
//   node tools/speed/freeze.js <level> [seconds=120] [--do="MODES.heist.test('rex')"] [--over=60]
//
// The first two or three lines, at 0.0 s, come from opening the level and don't count. Nothing is drawn on the screen's own
// canvas, so only the painting is measured, not the graphics chip.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(q => q.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const [code, secs = '120'] = args.filter(a => !a.startsWith('--')), root = path.resolve(__dirname, '../..');
if (!code) { console.log('usage: freeze.js <level> [seconds] [--do=code] [--over=60]'); process.exit(1); }
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(root, path.normalize(decodeURIComponent(q.url.split('?')[0])));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});

server.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.log('page error:', e.message));
  p.on('console', m => { if (/painter|not defined|Light of/i.test(m.text())) console.log('console:', m.text().slice(0, 200)); });
  await p.addInitScript(() => {
    const R = CanvasRenderingContext2D.prototype;
    for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'drawImage', 'clearRect']) { const was = R[k]; R[k] = function (...a) { return this.canvas.id === 'game' ? undefined : was.apply(this, a); }; }
  });
  await p.goto(`http://127.0.0.1:${server.address().port}/index.html?lumen=0`);
  await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const r = await p.evaluate(async ({ code, secs, js, over }) => {
    window.requestAnimationFrame = () => 0; const P = window.__pipbo, G = P.G, L = P.Loading, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), cv = document.getElementById('game'), rest = ms => new Promise(f => setTimeout(f, ms));
    document.getElementById('overlay').style.display = 'none'; cv.width = 3200; cv.height = 1800; G.manual = false; G.cpuOn = [true, true]; L.open(i);
    for (let n = 0; L.on && n < 4000; n++) { G.clock += 1 / 60; L.tick(1 / 60); await rest(4); }
    let own = []; const was = window.artSprite; window.artSprite = function (...a) { const t = performance.now(), q = was.apply(this, a), d = performance.now() - t; if (d > 12) own.push(`${a[0]} ${Math.round(d)}`); return q; };
    if (G.mode !== 'play') P.loadLevel(i); G.mode = 'play'; G.introT = 0; if (js) new Function('P', 'G', js)(P, G);
    const long = []; let last = performance.now();
    while (G.mode === 'play' && G.time < secs) {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      for (let k = 0; k < Math.max(1, Math.round(dt * 120)) && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; }
      for (const q of G.players) if (q.alive) P.heroAnim(q); P.updateParticles(dt); own = [];
      const a = performance.now(); P.render(1 / 60); const d = performance.now() - a; if (d > over) long.push(`${G.time.toFixed(1).padStart(6)} s  ${Math.round(d)} ms  ${own.slice(0, 6).join(', ')}`); await rest(Math.max(1, 15 - d));
    }
    return { on: Painters.on, time: G.time, long };
  }, { code, secs: +secs, js: opt('do', ''), over: +opt('over', 60) });
  console.log(`${code}: ${r.long.length} long frames in ${Math.round(r.time)} s${r.on ? '' : ' (the painters were off!)'}`); r.long.forEach(s => console.log(s));
  await b.close(); server.close();
});
