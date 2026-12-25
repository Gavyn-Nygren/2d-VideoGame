#!/usr/bin/env node
// Which pictures of a level do the painters in the background (js/painters.js) not know about? The page has to paint those
// itself in the middle of the game, and a big one stops it for a moment. Such a picture is asked for in the level's hook
// pictures() (see js/painter-worker.js).
//   node tools/w16/ahead.js [level codes, comma separated] [--secs=170] [--slow=30] (ms: what is faster is not listed)
// Real painters list the level and paint all of it (over http, as in the browser; what they fail at is printed), and the
// computer plays it through beside that.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), root = path.resolve(__dirname, '../..');
const args = process.argv.slice(2), opt = (k, d) => +((args.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3) || d), secs = opt('secs', 170), slow = opt('slow', 30);
const codes = (args.find(a => !a.startsWith('--')) || '16-1,16-2,16-3,16-4').split(','), TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };

// in the page: the names the painters listed, once they are through with them; then every picture that the whole level asks for, and how big and how slow it is
const listed = code => new Promise(done => { const P = window.__pipbo; P.Loading.open(P.LEVELS.findIndex((l, i) => P.levelCode(i) === code)); let keys = null; const busy = t => !t.key.startsWith('L|') && (t.state === 'new' || t.state === 'sent' || t.state === 'unknown'); // (L|: ground, painted only near the picture)
  const look = () => { if (!keys && Painters.listed) keys = [...Painters.tasks.keys()]; if (keys && ![...Painters.tasks.values()].some(busy)) done(keys); else setTimeout(look, 60); }; look(); });
const asked = ({ code, secs }) => {
  const P = window.__pipbo, G = P.G, out = {}; window.requestAnimationFrame = () => 0; G.manual = true; G.cpuOn = [true, true];
  let key = ''; Painters.ask = k => { key = k; return false; }; // (the store that asked paints it next)
  const whole = Quill.whole; let deep = 0; Quill.whole = function (f) { if (deep) return whole.call(this, f); deep++; const k = key, t = performance.now(); try { return whole.call(this, f); } finally { deep--; if (!out[k]) out[k] = { at: G.time, ms: 0 }; out[k].ms += performance.now() - t; } };
  const still = Pictures.still, size = (k, cv) => { if (out[k] && cv && !out[k].px) out[k].px = cv.width * cv.height / 1e6; }; Pictures.still = function (cv) { size(key, cv); return still.call(this, cv); };
  // (a backdrop is painted part by part, a few frames apart: each part goes under its own name)
  const begin = Backdrop.begin, parts = Backdrop.parts; let scene = ''; Backdrop.begin = function (n, k) { scene = k; const q = begin.call(this, n, k); q.b.name = k; return q; };
  Backdrop.parts = function (b, ...a) { return parts.call(this, b, ...a).map(q => { const make = q.make, k = 'B|' + (b.name || scene) + '|' + q.id; return Object.assign(q, { make: () => { const was = key; key = k; try { const cv = make(); size(k, cv); return cv; } finally { key = was; } } }); }); };
  P.loadLevel(P.LEVELS.findIndex((l, i) => P.levelCode(i) === code)); G.introT = 0;
  for (let k = 0; k < secs * 120 && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; if (k % 12 === 0) P.render(); }
  return out;
};

(async () => {
  const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${server.address().port}/index.html`, browser = await chromium.launch(); let bad = 0;
  const check = async code => {
    const names = [], runs = await Promise.all([listed, asked].map(async (f, i) => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.on('console', m => { if (/painters?: /i.test(m.text())) { bad++; console.log(code, m.text()); } });
      await page.goto(url); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); const got = await page.evaluate(f, i ? { code, secs } : code); await page.close(); return got;
    })); names.push(...runs[0]);
    const know = new Set(names), miss = Object.entries(runs[1]).filter(([k]) => !know.has(k)), big = miss.filter(([, q]) => q.ms >= slow).sort((a, b) => b[1].ms - a[1].ms); bad += big.length;
    console.log(`${code}: the painters know ${names.length} pictures; the page paints ${miss.length} itself, ${big.length} of them slow`); for (const [k, q] of big.slice(0, 40)) console.log(`  ${k.slice(0, 90)}  ${(q.px || 0).toFixed(2)} M, ${q.ms.toFixed(0)} ms, at ${q.at.toFixed(0)} s`);
  };
  for (let i = 0; i < codes.length; i += 2) await Promise.all(codes.slice(i, i + 2).map(check));
  await browser.close(); server.close(); process.exitCode = bad ? 1 : 0;
})();
