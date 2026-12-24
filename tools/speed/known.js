// Which pictures of a drawn level do the painters in the background not know? Those are painted by the page in the middle of
// play and can make it stop for a moment. Two computer players play the whole level, stepped fast; every picture that is asked
// for is held against the painters' own list. What is missing belongs in the level's `pictures()` hook.
//   node tools/speed/known.js <code> [seeds=1] [look every=0.2 s] [longest game=220 s]      (needs playwright: NODE_PATH=$(npm root -g))
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [code, seeds = '1', every = '0.2', max = '220'] = process.argv.slice(2), root = process.env.ROOT || path.join(__dirname, '..', '..');
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };

// runs in the page
async function play({ code, seeds, every, max }) {
  const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), d = P.LEVELS[i];
  window.requestAnimationFrame = () => 0; G.manual = true;
  // one painter of our own, asked for its list
  const w = new Worker('js/painter-worker.js'); let on = null; w.onmessage = e => on && on(e.data);
  const ask = m => new Promise(r => { on = r; w.postMessage(m); });
  w.postMessage({ load: Painters.scripts(d.world), kept: {}, world: d.world }); w.postMessage({ fonts: await Painters.letters() });
  const list = (await ask({ go: { gen: 1, world: d.world, name: d.name, w: canvas.width, h: canvas.height } })).list, know = new Set(list), miss = {}, games = [];
  Painters.ask = (key, make, args) => { if (!args && !know.has(key) && !miss[key]) miss[key] = G.time; return false; };
  for (const sd of seeds.split(',')) {
    let a = (+sd * 7919 + 13) >>> 0;
    Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; document.getElementById('overlay').style.display = 'none'; if (G.mode === 'ready') G.mode = 'play';
    const steps = n => { for (let k = 0; k < n; k++) { G.freeze = Math.max(0, G.freeze - P.DT); P.step(P.DT); G.clock += P.DT; } P.render(1 / 60); };
    for (let n = 1; G.time < +max && G.mode === 'play'; n++) { steps(Math.round(+every / P.DT)); if (n % 40 === 0) await new Promise(r => setTimeout(r)); }
    for (let k = 0; k < 4; k++) steps(60);
    games.push([sd, G.mode, +G.time.toFixed(1)]);
  }
  return { known: list.length, games, miss: Object.entries(miss) };
}

(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? 'index.html' : u);
    fs.readFile(f, (e, data) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(data); });
  }).listen(0);
  await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => { if (/painter|Lighting/i.test(m.text())) console.log(m.text().slice(0, 200)); });
  await p.goto('http://localhost:' + srv.address().port + '/?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const r = await p.evaluate(play, { code, seeds, every, max });
  console.log(`${code}: the painters know ${r.known} pictures; games (seed, end, seconds) ${JSON.stringify(r.games)}; not known: ${r.miss.length}`);
  const kinds = {};
  for (const [key, t] of r.miss) { const f = key.replace(/[\d.,|#-]+/g, '#').slice(0, 60); (kinds[f] = kinds[f] || []).push(key.slice(0, 60) + ' at ' + t.toFixed(1) + ' s'); }
  for (const [f, q] of Object.entries(kinds).sort((x, y) => y[1].length - x[1].length)) console.log(`  ${q.length} x ${f}   ${q.slice(0, 3).join('   ')}`);
  await b.close(); srv.close();
})();
