#!/usr/bin/env node
// Which pictures of 30-1 do the painters in the background (js/painters.js) not know? Those are painted by the page in the middle
// of play and can make it stop for a moment. Like tools/speed/known.js, but one era at a time, as each is long: the painters'
// list is made once, then the computer plays each era, stepped fast, and every picture asked for is held against the list.
//   node tools/w30/known.js <era[,era...]|all> [seeds=1] [look every=0.2 s] [longest era=260 s] [--parts]
// Prints per era: pictures not on the list (they belong in the era's pictures(), art-<era>.js), and pictures whose last room on the
// list is an earlier era (they would be let go of too soon).
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ORDER = ['dino', 'henge', 'troy', 'olympics', 'vikings', 'davinci', 'wright', 'moon', 'finale', 'race'];
const args = process.argv.slice(2).filter(a => !a.startsWith('--')), [what = 'all', seeds = '1', every = '0.2', max = '260'] = args, eras = what === 'all' ? ORDER : what.split(','), root = path.join(__dirname, '..', '..');
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };

async function open() {
  const P = __pipbo, G = P.G, d = P.LEVELS[P.MODES.timethief.test.index()]; window.requestAnimationFrame = () => 0; G.manual = true; document.getElementById('overlay').style.display = 'none';
  const w = new Worker('js/painter-worker.js'); let on = null; w.onmessage = e => on && on(e.data); const ask = m => new Promise(r => { on = r; w.postMessage(m); });
  w.postMessage({ load: Painters.scripts(d.world), kept: {}, world: d.world }); w.postMessage({ fonts: await Painters.letters() }); const t = performance.now();
  const m = await ask({ go: { gen: 1, world: d.world, name: d.name, w: canvas.width, h: canvas.height } }); window.__know = new Map(m.list.map(k => [k, m.part && m.part[k]])); w.terminate();
  const n = Array(10).fill(0); for (const [, q] of __know) if (q) n[q[0]]++; return { all: m.list.length, first: n, ms: Math.round(performance.now() - t) };
}
function play({ era, seed, every, max }) {
  const P = __pipbo, G = P.G, T = P.MODES.timethief.test, k = T.TTH_ORDER.indexOf(era), miss = {}, soon = {}; let a = (seed * 7919 + 13) >>> 0;
  Math.random = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
  T.jump(k, { seed }); G.cpuOn = [true, true]; let t = 0, next = 0; const room = G.room;
  Painters.ask = (key, make, args) => { if (!args) { const q = __know.get(key); if (!__know.has(key)) { if (!(key in miss)) miss[key] = t; } else if (q && q[1] < G.room && !(key in soon)) soon[key] = t; } return false; };
  while (t < max && G.mode === 'play' && G.room === room) { P.step(P.DT); G.clock += P.DT; t += P.DT; if (t >= next) { next = t + every; for (const p of G.players) if (p.alive) P.heroAnim(p); P.updateParticles(0.05); P.render(1 / 60); } }
  return { t: +t.toFixed(1), end: G.room !== room || G.mode !== 'play', miss: Object.entries(miss), soon: Object.entries(soon) };
}
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? 'index.html' : u); fs.readFile(f, (e, data) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(data); }); }).listen(0);
  await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => { if (/painter|Lighting|error/i.test(m.text())) console.log(m.text().slice(0, 240)); });
  await p.goto('http://localhost:' + srv.address().port + '/?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const o = await p.evaluate(open); if (process.argv.includes('--parts')) console.log(`the painters know ${o.all} pictures (list made in ${o.ms} ms); first wanted in era 1 to 10: ${o.first.join(' ')}`);
  for (const era of eras) for (const seed of seeds.split(',').map(Number)) {
    const r = await p.evaluate(play, { era, seed, every: +every, max: +max }), kinds = {}; console.log(`${era} seed ${seed}: ${r.end ? 'over' : 'NOT OVER'} after ${r.t} s; not known: ${r.miss.length}; let go too soon: ${r.soon.length}`);
    for (const [key, t] of [...r.miss, ...r.soon.map(q => ['(too soon) ' + q[0], q[1]])]) { const f = key.replace(/[\d.,|#-]+/g, '#').slice(0, 60); (kinds[f] = kinds[f] || []).push(key.slice(0, 70) + ' at ' + t.toFixed(1) + ' s'); }
    for (const [f, q] of Object.entries(kinds).sort((x, y) => y[1].length - x[1].length)) console.log(`  ${q.length} x ${f}   ${q.slice(0, 3).join('   ')}`);
  }
  await b.close(); srv.close();
})();
