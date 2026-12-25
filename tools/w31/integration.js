#!/usr/bin/env node
// World 31 from the outside, the way a player gets there. Four parts, each can run by itself:
//   home    the world map, World 31's page, its four cards (all moving), the buttons to the worlds beside it
//   order   31-1 to 31-4 one after the other, the computer on both sides, the "next" buttons and the "World 31 complete" card
//   all     every world's page opened and then every level of the game loaded and run for 3 s: no error (the cards must not break a level)
//   bundle  the single-file build starts 31-1 (run node tools/bundle.js first)
//   node tools/w31/integration.js [home,order,all,bundle]      pictures: build/w31/integration-*.png
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), root = path.resolve(__dirname, '../..'), out = path.join(root, 'build/w31'), W = 30;
const parts = (process.argv[2] || 'home,order,all,bundle').split(','), NAMES = ['Lawnmower Escape', 'Ant Hill Heist', 'Bird Attack Dash', 'Snail Race'];
fs.mkdirSync(out, { recursive: true });
let bad = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) bad++; };

async function open(browser, file) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
  page.on('console', m => { if (m.type() === 'error' || /is off|painter:/.test(m.text())) errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + path.join(root, file)); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.waitForTimeout(900);
  return { page, errors, shot: n => page.screenshot({ path: path.join(out, `integration-${n}.png`) }) };
}

// the map shows ten worlds a page: turn to the one with world w
async function turnTo(page, w) {
  for (let i = 0; i < 9 && !(await page.$(`.wtile[data-w="${w}"]`)); i++) {
    const first = await page.evaluate(() => { const t = document.querySelector('.wtile'); return t ? +t.dataset.w : 0; });
    if (!await page.evaluate(d => { const b = document.querySelector('.pagearrow.' + d); if (b) b.click(); return !!b; }, first > w ? 'prev' : 'next')) break;
    await page.waitForTimeout(400);
  }
}

async function home(browser) {
  const { page, errors, shot } = await open(browser, 'index.html');
  await page.click('[data-act="worlds"]'); await page.waitForTimeout(600); await turnTo(page, W);
  const tile = await page.evaluate(w => { const b = document.querySelector(`.wtile[data-w="${w}"]`); return b && b.innerText.replace(/\s+/g, ' '); }, W);
  check(/Shrunk/.test(tile || ''), 'on the world map: ' + tile); await shot('map');
  await page.click(`.wtile[data-w="${W}"]`); await page.waitForTimeout(900);
  const cards = await page.evaluate(() => [...document.querySelectorAll('.lvl')].map(b => b.querySelector('.lcode').textContent + ' ' + b.querySelector('.lname').textContent));
  check(cards.join('|') === NAMES.map((n, i) => `31-${i + 1} ${n}`).join('|'), 'cards: ' + cards.join(', '));
  const grab = () => page.evaluate(() => [...document.querySelectorAll('.lvl canvas')].map(c => c.toDataURL()));
  const a = await grab(); await page.waitForTimeout(900); const b = await grab(); check(a.length === 4 && a.every((s, k) => s !== b[k]), 'all four cards move'); await shot('page');
  const flips = await page.evaluate(() => [...document.querySelectorAll('.flips button')].map(b => b.textContent.trim())); check(flips.some(f => /World 30/.test(f)) && flips.some(f => /World 32/.test(f)), 'buttons to the neighbours: ' + flips.join(' / '));
  check(!errors.length, 'home screens without an error ' + errors.slice(0, 3).join(' | ')); await page.close();
}

async function order(browser) {
  const { page, errors, shot } = await open(browser, 'index.html'), first = await page.evaluate(w => window.__pipbo.worldLevels(w), W);
  await page.evaluate(i => { const P = window.__pipbo; P.G.results = []; P.G.cpuOn = [true, true]; P.G.manual = true; P.loadLevel(i); }, first[0]);
  for (let k = 0; k < 4; k++) {
    const r = await page.evaluate(async () => {
      const P = window.__pipbo, G = P.G; if (G.mode === 'ready') P.readyGo();
      G.manual = true; G.introT = 0; G.cpuOn = [true, true]; let n = 0;
      while (G.mode === 'play' && n < 700 / P.DT) { for (let j = 0; j < 600 && G.mode === 'play'; j++, n++) P.step(P.DT); await new Promise(r => setTimeout(r, 0)); }
      G.manual = false; return { code: P.levelCode(G.levelIndex), mode: G.mode, t: Math.round(n * P.DT) };
    });
    await page.waitForSelector('[data-act="next"]', { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(1200);
    const label = await page.evaluate(() => { const b = document.querySelector('[data-act="next"]'); return b && b.textContent.trim(); });
    check(r.mode !== 'play' && label, `${r.code} finished (${r.mode}, ${r.t} s), button "${label}"`); await shot('result-31-' + (k + 1));
    if (!label) break;
    await page.click('[data-act="next"]'); await page.waitForTimeout(900); await page.waitForFunction(() => window.__pipbo.G.mode !== 'loading', null, { timeout: 60000 });
    if (k < 3) { const now = await page.evaluate(() => window.__pipbo.levelCode(window.__pipbo.G.levelIndex)); check(now === '31-' + (k + 2), 'next went to ' + now); continue; }
    const card = await page.evaluate(() => { const c = document.querySelector('#overlay .card, .card'); return c && c.innerText.replace(/\s+/g, ' ').slice(0, 160); }); check(/World 31|Shrunk/.test(card || ''), 'last card: ' + card); await shot('complete');
  }
  check(!errors.length, 'World 31 in order without an error ' + errors.slice(0, 3).join(' | ')); await page.close();
}

async function all(browser) {
  const { page, errors } = await open(browser, 'index.html'), ws = await page.evaluate(() => window.__pipbo.liveWorlds());
  for (const w of ws) {
    await page.evaluate(() => window.__pipbo.showTitle()); await page.waitForTimeout(120); await page.click('[data-act="worlds"]').catch(() => {}); await page.waitForTimeout(120); await turnTo(page, w);
    await page.evaluate(w => { const b = document.querySelector(`.wtile[data-w="${w}"]`); if (b) b.click(); }, w); await page.waitForTimeout(300);
  }
  const res = await page.evaluate(async () => {
    const P = window.__pipbo, G = P.G, bad = [];
    for (let i = 0; i < P.LEVELS.length; i++) { try { G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; for (let j = 0; j < 3 / P.DT; j++) P.step(P.DT); } catch (e) { bad.push(P.levelCode(i) + ': ' + e); } await new Promise(r => setTimeout(r, 0)); }
    G.manual = false; return { n: P.LEVELS.length, bad };
  });
  check(!res.bad.length, `${ws.length} world pages opened, then all ${res.n} levels loaded and run for 3 s ` + res.bad.slice(0, 3).join(' | ')); check(!errors.length, 'no error on the way ' + errors.slice(0, 3).join(' | ')); await page.close();
}

async function bundle(browser) {
  const { page, errors, shot } = await open(browser, 'build/pip-and-bo.html');
  await page.evaluate(w => { const P = window.__pipbo; P.loadLevel(P.worldLevels(w)[0]); }, W); await page.waitForFunction(() => window.__pipbo.G.mode !== 'loading', null, { timeout: 60000 }); await page.waitForTimeout(1500);
  const name = await page.evaluate(() => window.__pipbo.LEVELS[window.__pipbo.G.levelIndex].name); await shot('bundle'); check(name === NAMES[0] && !errors.length, `single file: ${name} starts ` + errors.slice(0, 3).join(' | ')); await page.close();
}

(async () => {
  const browser = await chromium.launch(), PARTS = { home, order, all, bundle };
  for (const p of parts) await PARTS[p](browser);
  await browser.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();
