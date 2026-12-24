#!/usr/bin/env node
// Every picture that the painters in the background are told of (js/levels/world35/pictures.js), painted once by such painters.
// Prints the ones that fail there (a name that only the page knows), come back empty, or take long: a painter that is busy
// with one picture for many seconds counts as failed (js/painters.js).
//   node tools/w35/paint-all.js [--part=key] [--slow=1500 (ms)] [--jobs=3]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(q => q.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const root = path.join(__dirname, '../..'), TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
// (runs in the page)
async function paint({ like, jobs }) {
  const P = __pipbo, d = P.LEVELS[P.MODES.wizschool.test.index()], out = [], letters = await Painters.letters(); let all = null, next = 0;
  const one = async () => {
    const w = new Worker('js/painter-worker.js'); let on = null; w.onmessage = e => on && on(e.data); const ask = m => new Promise(r => { on = r; w.postMessage(m); });
    w.postMessage({ load: Painters.scripts(d.world), kept: {}, world: d.world }); w.postMessage({ fonts: letters }); await new Promise(r => setTimeout(r, 1500));
    const m = await ask({ go: { gen: 1, world: d.world, name: d.name, w: canvas.width, h: canvas.height } }); if (!all) all = m.list.map(k => k.replace(/^~/, '')).filter(k => k.includes(like));
    while (next < all.length) { const key = all[next++], t = performance.now(), r = await ask({ paint: { gen: 1, key } }); if (r.cv) r.cv.close(); out.push({ key, ms: performance.now() - t, why: r.why || (r.cv ? '' : 'no picture') }); } w.terminate();
  };
  await Promise.all(Array.from({ length: jobs }, one)); return out;
}
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0); await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => { if (/painter/i.test(m.text())) console.log('  ', m.text().slice(0, 200)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lumen=0`); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const t = Date.now(), r = await p.evaluate(paint, { like: opt('part', ''), jobs: +opt('jobs', 3) }), slow = +opt('slow', 1500), bad = r.filter(q => q.why);
  console.log(`${r.length} pictures in ${((Date.now() - t) / 1000).toFixed(0)} s, ${bad.length} failed`); for (const q of bad) console.log('FAILED', q.key.slice(0, 90), q.why);
  for (const q of r.filter(q => q.ms > slow).sort((a, b) => b.ms - a.ms).slice(0, 25)) console.log(`slow ${(q.ms / 1000).toFixed(1)} s  ${q.key.slice(0, 110)}`); await b.close(); srv.close(); process.exitCode = bad.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(2); });
