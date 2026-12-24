// What does the page still have to paint itself while a hand-drawn level is played? (js/painters.js: the workers only know the
// pictures they were shown when the level opened, and what the page paints can stop the game for a moment.)
//   node tools/w6/painters-check.js <codes> [secs] [least ms to show] [width]      the computer plays, over http
// Prints every picture the page painted that took longer than that, when, and what the painters had to say.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), [codes, secs = '90', least = '12', width = '960'] = process.argv.slice(2), root = path.resolve(__dirname, '../..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
const site = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
site.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch();
  await Promise.all(codes.split(',').map(async code => {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }), said = new Map(); p.on('console', m => { if (/warn|error/.test(m.type())) said.set(m.text().slice(0, 200), (said.get(m.text().slice(0, 200)) || 0) + 1); }); p.on('pageerror', e => said.set('ERROR ' + e.message, 1));
    await p.goto('http://127.0.0.1:' + site.address().port + '/index.html?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
    const r = await p.evaluate(async ({ code, secs, least, width }) => {
      window.requestAnimationFrame = () => 0; const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), cv = document.getElementById('game'); document.getElementById('overlay').style.display = 'none'; cv.width = width; cv.height = width * 0.5625; window.fit = () => {};
      const nap = ms => new Promise(f => setTimeout(f, ms)), out = [], ask = Painters.ask, make = Quill.whole; let on = false, key = '', many = 0, all = 0;
      Painters.ask = function (k, ...a) { const v = ask.call(this, k, ...a); if (v === false) key = k; return v; };
      Quill.whole = function (...a) { const k = key, t = performance.now(), v = make.apply(this, a), ms = performance.now() - t; key = ''; if (on) { many++; all += ms; if (ms > least) out.push([+G.time.toFixed(1), Math.round(ms), (k || 'own canvas: ' + new Error().stack.split('\n').slice(2, 6).map(l => l.replace(/^ *at /, '').replace(/\(?http.*\/(.*?):(\d+):\d+\)?/, '$1:$2')).join(' < ')).slice(0, 150)]); } return v; };
      G.manual = false; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; const t0 = performance.now(); let n = 0; do { P.render(1 / 60); await nap(4); } while ((n++ < 20 || Painters.busy(true)) && performance.now() - t0 < 40000); const open = Math.round(performance.now() - t0); let long = 0;
      while (Painters.on && Painters.list.some(t => t.state === 'new' || t.state === 'sent') && performance.now() - t0 < 100000) { P.render(1 / 60); await nap(8); } const ready = Math.round(performance.now() - t0); on = true;
      while (G.mode === 'play' && G.time < secs) { for (let k = 0; k < 6 && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; } const t = performance.now(); P.render(1 / 60); long = Math.max(long, performance.now() - t); await nap(1); }
      return { open, ready, listed: Painters.list.length, left: Painters.list.filter(t => t.state === 'new').length, on: Painters.on, end: G.mode + ' ' + G.time.toFixed(0) + ' s', many, all: Math.round(all), long: Math.round(long), out: out.sort((a, b) => b[1] - a[1]).slice(0, 40) };
    }, { code, secs: +secs, least: +least, width: +width });
    console.log(`${code}: open after ${r.open} ms, all painted after ${r.ready} ms, ${r.listed} pictures listed (${r.left} not painted yet), painters ${r.on ? 'on' : 'OFF'}, ${r.end}. The page painted ${r.many} in ${r.all} ms, longest frame ${r.long} ms`); for (const q of r.out) console.log('   ', q.join('  ')); for (const [k, v] of said) console.log('   said', v + 'x', k); await p.close();
  })); await b.close(); site.close();
});
