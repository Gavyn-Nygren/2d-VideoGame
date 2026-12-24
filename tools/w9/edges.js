#!/usr/bin/env node
// Which painted pictures are cut off by their own frame? A treetop with a flat top, a palm without its head: the box was too small.
// Plays a level with two computers, draws it all the way and looks along the four sides of every picture it kept.
// Needs Playwright (require('playwright')) and Chromium.
//
//   node tools/w9/edges.js 9-4 /tmp/edges            [--max=130] [--least=3] [--game=<folder of another copy of the game>]
//
// Prints key, side, how much of that side is painted on (in the game's px) and saves the worst as pictures, the side in red.
// Strips and bands repeat sideways and stand on the picture below: only their top counts. A solid picture (a sky, a wall,
// a whole tile) fills its sides on purpose and is left out.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const f = args.find(a => a.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; }, [code, out] = args.filter(a => !a.startsWith('--'));
if (!code || !out) { console.log('usage: edges.js <level> <out folder> [--max=130] [--least=3] [--game=dir]'); process.exit(1); }
const game = path.resolve(opt('game', path.join(__dirname, '..', '..')));

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage(); page.on('pageerror', e => console.log('page error:', e.message));
  await page.goto('file://' + path.join(game, 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(c => {
    window.requestAnimationFrame = () => 0; const P = __pipbo, G = P.G; document.getElementById('overlay').style.display = 'none';
    window.__seen = new Map(); const see = (k, cv, kind) => { if (cv && cv.width > 1 && !__seen.has(k)) __seen.set(k, { cv, kind }); };
    const a = artSprite; artSprite = function (key) { const cv = a.apply(this, arguments); see(key, cv, 'sprite'); return cv; };
    let kind = 'pic'; for (const f of ['strip', 'band', 'vstrip']) { const o = GAMES[f]; GAMES[f] = function () { kind = f; try { return o.apply(this, arguments); } finally { kind = 'pic'; } }; }
    const p = GAMES.pic; GAMES.pic = function (key) { const cv = p.apply(this, arguments); see(key, cv, kind); return cv; };
    G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === c)); G.introT = 0;
  }, code);
  const max = +opt('max', 130); for (let s = 0; s < max; s += 5) if (await page.evaluate(() => { const P = __pipbo, G = P.G; for (let k = 0; k < 600 && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; if (k % 40 === 0) P.render(1 / 3); } return G.mode !== 'play'; })) break;
  const bad = await page.evaluate(least => {
    const R = []; for (const [key, { cv, kind }] of __seen) {
      const w = cv.width, h = cv.height, k = kind === 'sprite' ? _spriteScale * (cv.k || 1) : w / cv.W, d = cv.getContext('2d').getImageData(0, 0, w, h).data, at = (x, y) => d[(y * w + x) * 4 + 3] > 70;
      const S = { top: [w, i => at(i, 0)], bottom: [w, i => at(i, h - 1)], left: [h, i => at(0, i)], right: [h, i => at(w - 1, i)] }, n = {}; for (const s in S) { let q = 0; for (let i = 0; i < S[s][0]; i++) if (S[s][1](i)) q++; n[s] = q; }
      const full = s => n[s] > S[s][0] * 0.93; if (['top', 'bottom', 'left', 'right'].filter(full).length > 2) continue;
      for (const s in S) { if (kind !== 'sprite' && kind !== 'pic' && s !== 'top' || full(s)) continue; const px = n[s] / k; if (px >= least) R.push({ key, kind, side: s, px: Math.round(px), of: Math.round(S[s][0] / k) }); }
    } return R.sort((a, b) => b.px - a.px);
  }, +opt('least', 3));
  console.log(code + ': ' + (await page.evaluate(() => __seen.size)) + ' pictures, ' + bad.length + ' sides cut'); let n = 0; const done = {};
  for (const b of bad) { console.log(`${String(b.px).padStart(5)} of ${String(b.of).padEnd(5)} ${b.side.padEnd(7)} ${b.kind.padEnd(7)} ${b.key}`); if (done[b.key] || n >= 40) continue; done[b.key] = 1; n++;
    const url = await page.evaluate(([key, sides]) => { const { cv } = __seen.get(key), m = Math.min(1, 700 / cv.width, 500 / cv.height), o = document.createElement('canvas'); o.width = cv.width * m + 12; o.height = cv.height * m + 30; const c = o.getContext('2d'); c.fillStyle = '#8fa3b0'; c.fillRect(0, 0, o.width, o.height); c.drawImage(cv, 6, 24, cv.width * m, cv.height * m); c.fillStyle = '#e02020'; const w = cv.width * m, h = cv.height * m; for (const s of sides) s === 'top' ? c.fillRect(6, 20, w, 4) : s === 'bottom' ? c.fillRect(6, 24 + h, w, 4) : s === 'left' ? c.fillRect(2, 24, 4, h) : c.fillRect(6 + w, 24, 4, h); c.fillStyle = '#111'; c.font = '13px sans-serif'; c.fillText(key.slice(0, 90), 4, 14); return o.toDataURL('image/jpeg', 0.85); }, [b.key, bad.filter(q => q.key === b.key).map(q => q.side)]);
    fs.writeFileSync(path.join(out, code + '-' + String(n).padStart(2, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64')); }
  await browser.close();
})();
