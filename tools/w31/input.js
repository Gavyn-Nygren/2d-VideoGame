#!/usr/bin/env node
// Real-time keyboard check for World 31: node tools/w31/input.js
// Loads each level with two people (no computer), holds or taps real keys, and checks the level saw them.
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), root = path.resolve(__dirname, '../..');
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
// (over http, as at home: only then do the background painters work, and the game runs at its real speed)
const web = http.createServer((q, a) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); a.end(d); }); });
const { chromium } = require('playwright');
(async () => {
  await new Promise(ok => web.listen(0, ok)); const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto('http://localhost:' + web.address().port + '/index.html?lumen=0');
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  const load = async mode => page.evaluate(m => { const P = window.__pipbo; P.G.cpuOn = [false, false]; P.loadLevel(P.LEVELS.findIndex(l => l.mode === m)); P.G.introT = 0; }, mode);
  const ev = f => page.evaluate(f);
  const out = {};
  await load('mowrun'); await page.waitForTimeout(300);
  let x0 = await ev(() => window.__pipbo.G.mst.h.map(r => r.x));
  await page.keyboard.down('KeyD'); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1200); await page.keyboard.up('KeyD'); await page.keyboard.up('ArrowRight');
  let x1 = await ev(() => window.__pipbo.G.mst.h.map(r => r.x));
  out.mowrun = x1[0] > x0[0] + 100 && x1[1] > x0[1] + 100;
  await load('antheist'); await page.waitForTimeout(300);
  x0 = await ev(() => window.__pipbo.G.mst.cr.x);
  await page.keyboard.down('KeyD'); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1000); await page.keyboard.up('KeyD'); await page.keyboard.up('ArrowRight');
  x1 = await ev(() => window.__pipbo.G.mst.cr.x);
  await page.keyboard.down('KeyS'); await page.waitForTimeout(200);
  const fz = await ev(() => window.__pipbo.G.mst.cr.frozen[0]); await page.keyboard.up('KeyS');
  out.antheist = x1 > x0 + 80 && fz;
  await load('birddash'); await page.waitForTimeout(300);
  x0 = await ev(() => window.__pipbo.G.mst.h.map(h => h.x));
  await page.keyboard.down('KeyD'); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(900); await page.keyboard.up('KeyD'); await page.keyboard.up('ArrowRight');
  x1 = await ev(() => window.__pipbo.G.mst.h.map(h => h.x));
  const b0 = await ev(() => window.__pipbo.G.mst.h[0].berry); await page.keyboard.press('KeyF'); await page.keyboard.down('Slash'); await page.waitForTimeout(400);
  const bd = await ev(() => [window.__pipbo.G.mst.h[0].berry, window.__pipbo.G.mst.h[1].up]); await page.keyboard.up('Slash');
  out.birddash = x1[0] > x0[0] + 60 && x1[1] > x0[1] + 60 && bd[0] === b0 - 1 && bd[1] > 0.05;
  await load('snailrace'); await page.waitForFunction(() => window.__pipbo.G.match && window.__pipbo.G.match.phase === 'live', null, { timeout: 60000 });
  for (let k = 0; k < 6; k++) { await page.keyboard.press('KeyF'); await page.keyboard.press('Slash'); await page.waitForTimeout(90); }
  await page.keyboard.press('KeyW'); await page.waitForTimeout(120);
  const sn = await ev(() => window.__pipbo.G.mst.pl.map(P => [P.x, P.row]));
  out.snailrace = sn[0][0] > 215 && sn[1][0] > 215 && sn[0][1] === 0;
  if (!out.birddash) console.log('birddash', x0, x1, b0, bd);
  console.log(out, sn, errs.slice(0, 3));
  await browser.close(); web.close();
})();
