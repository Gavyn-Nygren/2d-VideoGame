#!/usr/bin/env node
// World 29 from the menus, over http as people get it (the painters in the background only work there):
//   its page (four cards, all moving, none half painted), the neighbours' buttons, each level's ready card and loading screen,
//   the four levels played in order by the computer with their result cards, the card for the finished world, and that every
//   other world's page can be opened first without breaking a level (a card may swap parts of a kit: it must put them back).
// Usage: node tools/w29/integration.js [page,ready,play,others]   (screenshots to build/w29/integration-*.jpg)
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '..', '..'), out = path.join(root, 'build', 'w29'), parts = (process.argv[2] || 'page,ready,play,others').split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' };
const NAMES = '29-1 Rooftop Moonlight Run|29-2 Shadow Sneak|29-3 Runaway Rickshaw|29-4 Throwing Star Duel', W29 = 28;
fs.mkdirSync(out, { recursive: true });
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), url = 'http://127.0.0.1:' + server.address().port + '/'; let bad = 0;
  const check = (ok, msg) => { console.log((ok ? 'ok    ' : 'FAIL  ') + msg); if (!ok) bad++; }, shot = (page, n) => page.screenshot({ path: path.join(out, 'integration-' + n + '.jpg'), type: 'jpeg', quality: 88 });
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
    page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: |no answer/i.test(m.text())) errors.push(m.text().slice(0, 200)); }); page.on('pageerror', e => errors.push(String(e.stack || e).slice(0, 300)));
    await page.goto(url); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); await page.waitForTimeout(700); return { page, errors };
  };
  const flips = page => page.evaluate(() => [...document.querySelectorAll('.flips button')].map(b => b.textContent.trim()));

  if (parts.includes('page')) {
    const { page, errors } = await open(); await page.evaluate(w => __pipbo.showWorld(w), W29); await page.waitForTimeout(1000); await shot(page, 'page-1s');
    const info = await page.evaluate(() => ({ eyebrow: document.querySelector('.home-title .eyebrow').textContent, cards: [...document.querySelectorAll('.lvl')].map(b => b.querySelector('.lcode').textContent + ' ' + b.querySelector('.lname').textContent).join('|') }));
    check(/World 29/.test(info.eyebrow) && info.cards === NAMES, 'the page: ' + info.eyebrow + ', four cards in order'); await page.waitForTimeout(9000); await shot(page, 'page-10s');
    // (a computer without a graphics chip turns so slowly that a card may stand still for a second)
    const grab = () => page.evaluate(() => [...document.querySelectorAll('.lvl canvas')].map(c => c.toDataURL('image/jpeg', 0.5))), a = await grab(), moved = a.map(() => false); for (let n = 0; n < 8 && moved.includes(false); n++) { await page.waitForTimeout(700); (await grab()).forEach((s, k) => { if (s !== a[k]) moved[k] = true; }); } check(a.length === 4 && !moved.includes(false), 'all four cards move: ' + moved + ' ' + a.map(s => s.length));
    const f = await flips(page); check(f.some(t => /World 28/.test(t)) && f.some(t => /World 30/.test(t)), 'neighbours: ' + f.join(' / ')); check(!errors.length, 'no errors on the page ' + errors.slice(0, 3).join(' | ')); await page.close();
  }
  if (parts.includes('ready')) {
    const { page, errors } = await open(); for (let k = 0; k < 4; k++) {
      await page.evaluate(([w, k]) => { const P = __pipbo; P.startLevel(P.worldLevels(w)[k]); }, [W29, k]); await page.waitForSelector('.ready-card', { timeout: 40000 }).catch(() => {}); await page.waitForTimeout(900); await shot(page, 'ready-29-' + (k + 1)); check(await page.evaluate(() => !!document.querySelector('.ready-card')), '29-' + (k + 1) + ': ready card');
    } check(!errors.length, 'no errors on the ready cards ' + errors.slice(0, 3).join(' | ')); await page.close();
  }
  if (parts.includes('play')) {
    const { page, errors } = await open(); await page.evaluate(w => { const P = __pipbo; P.G.results = []; P.G.cpuOn = [true, true]; P.G.manual = true; P.loadLevel(P.worldLevels(w)[0]); }, W29);
    for (let k = 0; k < 4; k++) {
      const r = await page.evaluate(async () => { const P = __pipbo, G = P.G, i = G.levelIndex; G.manual = true; G.introT = 0; G.cpuOn = [true, true]; let n = 0; while (G.mode === 'play' && n < 500 / P.DT) { for (let j = 0; j < 600 && G.mode === 'play'; j++, n++) { P.step(P.DT); G.clock += P.DT; } await new Promise(r => setTimeout(r, 0)); } G.manual = false; return { code: P.levelCode(i), mode: G.mode, t: Math.round(n * P.DT) }; });
      await page.waitForSelector('[data-act="next"]', { timeout: 12000 }).catch(() => {}); await page.waitForTimeout(2600); const label = await page.evaluate(() => { const b = document.querySelector('[data-act="next"]'); return b ? b.textContent.trim() : null; }); check(r.mode !== 'play' && label, `${r.code} finished (${r.mode}, ${r.t} s), button "${label}"`); await shot(page, 'results-29-' + (k + 1));
      await page.evaluate(() => { const b = document.querySelector('[data-act="next"]'); if (b) b.click(); }); await page.waitForTimeout(900);
      if (k < 3) { await page.waitForSelector('.ready-card', { timeout: 40000 }).catch(() => {}); const now = await page.evaluate(() => { const P = __pipbo, G = P.G; G.cpuOn = [true, true]; G.manual = true; P.loadLevel(G.levelIndex); return P.levelCode(G.levelIndex); }); check(now === '29-' + (k + 2), 'then comes ' + now); }
      else { const card = await page.evaluate(() => { const c = document.querySelector('#overlay .card, .card'); return c ? c.innerText.replace(/\s+/g, ' ').slice(0, 160) : null; }); check(card && /World 29|Ninja Dojo/.test(card), 'the finished world: ' + card); await shot(page, 'world-done'); }
    } check(!errors.length, 'no errors playing the world in order ' + errors.slice(0, 3).join(' | ')); await page.close();
  }
  if (parts.includes('others')) {
    const { page, errors } = await open(), ws = await page.evaluate(() => __pipbo.liveWorlds()); for (const w of ws) { await page.evaluate(w => __pipbo.showWorld(w), w); await page.waitForTimeout(260); } check(!errors.length, 'all ' + ws.length + ' pages open ' + errors.slice(0, 3).join(' | '));
    const r = await page.evaluate(async w => { const P = __pipbo, G = P.G, bad = []; G.manual = true; for (const i of P.worldLevels(w)) { try { G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; for (let j = 0; j < 20 / P.DT; j++) { P.step(P.DT); if (j % 240 === 0) P.render(1 / 60); } } catch (e) { bad.push(P.levelCode(i) + ' ' + e); } await new Promise(r => setTimeout(r, 0)); } return bad; }, W29); check(!r.length && !errors.length, 'after them World 29 still plays and draws ' + r.concat(errors).slice(0, 3).join(' | ')); await page.close();
  }
  await browser.close(); server.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();
