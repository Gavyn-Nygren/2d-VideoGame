#!/usr/bin/env node
// World 38 from the menu, as a player meets it (over http, so with the background painters): the world map, World 38's page and its
// four cards, a click on 38-1, the ready card, the whole level (stepped fast, the computer plays both), the results card, "next", and so
// on to the world-done card. At the end: do the moving cards leave the levels' own kits as they were? (World 10's card once took away a
// level's shelves.)
//   node tools/w38/integration.js [folder for the pictures = build/w38] [--cards]      --cards: only that last question
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..'), out = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || path.join(root, 'build', 'w38')), only = process.argv.includes('--cards'); fs.mkdirSync(out, { recursive: true });
const NAMES = ['Skyscraper Window Climb', 'Laser Vault Heist', 'Air Vent Crawl', 'Speedboat Getaway'], TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
let bad = 0; const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };

(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
  await new Promise(r => srv.listen(0, r));
  const browser = await chromium.launch(), errs = [], url = 'http://localhost:' + srv.address().port + '/?lumen=0';
  const open = async () => { const p = await browser.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || /painter/i.test(m.text())) errs.push(m.text().slice(0, 200)); }); await p.goto(url); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); return p; };
  if (!only) await menu(open);
  await cards(open);
  check(!errs.length, 'no errors ' + errs.slice(0, 4).join(' | ')); console.log(bad ? bad + ' failed' : 'all passed'); await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
})();

async function menu(open) {
  const page = await open(), shot = n => page.screenshot({ path: path.join(out, n + '.jpg'), quality: 85, type: 'jpeg' }), text = s => page.evaluate(q => { const e = document.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, s);
  await page.waitForTimeout(900); await page.click('[data-act="worlds"]'); await page.waitForTimeout(500);
  for (let i = 0; i < 9 && !(await page.$('.wtile[data-w="37"]')); i++) { await page.evaluate(() => document.querySelector('.pagearrow.next').click()); await page.waitForTimeout(400); }
  await shot('1-map'); await page.click('.wtile[data-w="37"]'); await page.waitForTimeout(2500); await shot('2-world');
  const cards = await page.evaluate(() => [...document.querySelectorAll('.lvl')].map(b => b.querySelector('.lname').textContent));
  check(cards.join() === NAMES.join(), "World 38's page: " + cards.join(', '));
  const grab = () => page.evaluate(() => [...document.querySelectorAll('.lvl canvas')].map(c => c.toDataURL().slice(-400))), a = await grab(); await page.waitForTimeout(800); const b = await grab();
  check(a.length === 4 && a.every((s, k) => s !== b[k]), 'all four cards move');
  await page.click('.lvl');
  for (let k = 0; k < 4; k++) {
    await page.waitForFunction(() => window.__pipbo.G.mode === 'ready', null, { timeout: 90000 }); await page.waitForTimeout(700); await shot('3-ready-' + (k + 1));
    const r = await page.evaluate(async () => {
      const P = window.__pipbo, G = P.G; G.cpuOn = [true, true]; P.readyGo(); await new Promise(z => setTimeout(z, 300)); G.manual = true; cpuReset(); let n = 0;
      while (G.mode === 'play' && n < 400 / P.DT) { for (let j = 0; j < 1200 && G.mode === 'play'; j++, n++) { G.freeze = Math.max(0, G.freeze - P.DT); P.step(P.DT); } await new Promise(z => setTimeout(z)); }
      G.manual = false; return { code: P.levelCode(G.levelIndex), name: G.level.def.name, mode: G.mode, t: Math.round(G.time) };
    });
    await page.waitForSelector('[data-act="next"]', { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(1500); await shot('4-results-' + (k + 1));
    check(r.name === NAMES[k] && r.mode !== 'play', `${r.code} ${r.name}: ${r.mode} after ${r.t} s, button "${await text('[data-act="next"]')}"`);
    await page.click('[data-act="next"]'); await page.waitForTimeout(900);
  }
  await shot('5-done'); const done = await text('#overlay .card'); check(/World 38|Operation Midnight/.test(done), 'the world-done card: ' + done.slice(0, 160));
}

// the same moment of every level, once on a fresh page and once after the cards have played
async function cards(open) {
  const look = (p, first) => p.evaluate(async first => {
    const P = window.__pipbo, G = P.G, out = []; window.requestAnimationFrame = () => 0; if (first) { P.showTitle(); for (let i = 0; i < P.LEVELS.length; i++) if (P.LEVELS[i].world === 37) { const c = document.createElement('canvas'); c.width = 640; c.height = 360; const v = pvKit(c.getContext('2d')); for (const t of [0.4, 1.7, 3.1, 5.2]) pvDrawLevel(v, i, t); } }
    for (let i = 0; i < P.LEVELS.length; i++) if (P.LEVELS[i].world === 37) {
      let s = 7; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      G.manual = true; G.clock = 0; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; G.mode = 'play'; for (let n = 0; n < 24 * 120; n++) { G.freeze = Math.max(0, G.freeze - P.DT); P.step(P.DT); G.clock += P.DT; }
      out.push(Object.keys(SPY).length + ' ' + G.players.map(q => q.x.toFixed(2) + ',' + q.y.toFixed(2)) + ' ' + JSON.stringify(G.mst, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v && v.nodeType ? 0 : v)).length);
    }
    return out;
  }, first);
  const p1 = await open(), p2 = await open(), [f, g] = [await look(p1, false), await look(p2, true)]; f.forEach((q, i) => check(q === g[i], `38-${i + 1} is the same level after its card has played` + (q === g[i] ? '' : `: ${q} / ${g[i]}`)));
}
