#!/usr/bin/env node
// What World 39 is built from, as the pen draws it, on one sheet: node tools/w39/sheet.js <sheet> [out.png] [zoom]
//   sheets: old (World 14's pen, to compare), rock, gems, wood, giants, or `all`. js/levels/world39/cave-art.js has the painters.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const which = process.argv[2] || 'rock', out = process.argv[3] || `build/w39-${which}.png`, zoom = +(process.argv[4] || 1);
const SHEETS = {
  old() {
    const R = (x, y, w, h, s, o) => DPEN.rock(c, DPEN.shape([[x, y], [x + w * 0.4, y - h * 0.08], [x + w, y], [x + w * 1.04, y + h * 0.5], [x + w, y + h], [x, y + h], [x - w * 0.04, y + h * 0.4]]), o.col, Object.assign({ seed: s }, o));
    c.fillStyle = '#2c2620'; c.fillRect(0, 0, 1500, 1000);
    R(40, 40, 300, 200, 3, { col: '#7a6450', B: 60, W: 40, big: 160 }); R(400, 40, 300, 200, 4, { col: '#5d7f86', B: 50, W: 36, big: 150, moss: '#4f8a5a', much: 0.5 }); R(760, 40, 300, 200, 5, { col: '#6b5a72', B: 60, W: 40, big: 160 }); R(1120, 40, 300, 200, 6, { col: '#8a5448', B: 60, W: 40, big: 160 });
    for (let i = 0; i < 6; i++) DPEN.drip(c, 90 + i * 90, 300, 480 + i * 20, 60 + i * 8, ['#6e5a48', '#4f7f88', '#4d7a66', '#6b6a88', '#7d5048', '#5d7f86'][i], i + 1);
    for (let i = 0; i < 5; i++) DPEN.crystal(c, 700 + i * 160, 520, 90, ['#4fa9a0', '#d6a13e', '#c4687a', '#a9c9d2', '#7fa65a'][i], i + 1, { stone: '#6e5a48' });
    for (let i = 0; i < 4; i++) DPEN.spire(c, 100 + i * 150, 960, 330, 110, ['#7a6450', '#5d7f86', '#6b5a72', '#8a5448'][i], i + 2);
    QB.rock(c, 760, 960, 160, { mid: '#7a6450' }, 3); QB.rock(c, 940, 960, 120, { mid: '#5d7f86', moss: '#4f8a5a' }, 4); QB.mushroom(c, 1080, 960, 150, { cap: '#c4687a' }, 3); QB.beam(c, 1200, 960, 1200, 760, 26, '#7d583c', 3); QB.boards(c, 1250, 800, 200, 90, '#8a6644', 2, {}); QB.crate(c, 1300, 960, 70, {}); QB.barrel(c, 1390, 960, 70, {});
  },
  rock() {
    c.fillStyle = '#1d1a1c'; c.fillRect(0, 0, 1500, 1000); const P = ['mine', 'crystal', 'grove', 'deep', 'hall'];
    P.forEach((n, i) => { const p = A.ROCK[n], x = i * 300; c.save(); c.translate(x, 0); c.beginPath(); c.rect(4, 0, 292, 330); c.clip(); A.wall(c, 300, 330, p, i + 3); c.restore(); for (let k = 0; k < 3; k++) A.stalactite(c, x + 60 + k * 90, 340, 90 + k * 50, 44 + k * 12, p, i * 5 + k); A.stalactite(c, x + 70, 700, -130, 60, p, i + 9); A.stalactite(c, x + 160, 700, -70, 50, p, i + 19); A.column(c, x + 245, 540, 700, 56, p, i + 2);
      c.save(); c.translate(x, 700); c.beginPath(); c.rect(2, -40, 296, 340); c.clip(); A.floor(c, 300, 300, X => 24 + Math.sin(X * 0.02) * 10, p, i + 4); c.restore(); });
  },
  gems() {
    c.fillStyle = '#26211f'; c.fillRect(0, 0, 1500, 1000); const G2 = Object.values(A.GEM); G2.forEach((g, i) => { A.crystal(c, 60 + i * 95, 250, 190, (i - 3) * 0.04, g, i + 1); A.bunch(c, 110 + i * 200, 480, 150, g, i + 3, { n: 7, alt: G2[(i + 3) % 7] }); A.bunch(c, 60 + i * 95, 570, 48, g, i + 13, { n: 5 }); });
    ['#3f8f86', '#b8586a', '#c98a3c', '#5f8a58', '#7f8fb0', '#b0603c'].forEach((cap, i) => A.shroom(c, 120 + i * 235, 950, 330 - i * 34, { cap, kind: i % 3 }, i + 2)); for (let i = 0; i < 8; i++) A.shroom(c, 780 + i * 80, 240, 60 + i * 12, { cap: ['#3f8f86', '#b8586a', '#c98a3c', '#5f8a58'][i % 4], kind: i % 3 }, i + 22);
  },
  giants() { // (live things: they are drawn on the game's own canvas, then copied)
    c.fillStyle = '#5d5148'; c.fillRect(0, 0, 1500, 1000); const keep = ctx, z = c.getTransform().a; ctx = c; try { const r = 110;
      const p = A.wormAlong(d => [d, 200 + Math.sin(d * 0.006) * 40], 600, 11, r); A.wormBody(p, r, 1, {}); A.wormHead(650, 210, r, 1, { open: 0.9 }); A.wormHead(1000, 210, 90, 1, { open: 0.3, mood: 'dazed' }); A.wormHead(1300, 210, 90, 1, { open: 0.6, mood: 'glad' });
      A.golemHead(200, 700, 1.3, 1, { calm: 1, look: [0.5, 0] }); A.golemHead(480, 700, 0.8, 1, { calm: 0, open: 0.8 }); A.golemHead(680, 700, 0.8, 1, { calm: 1, mood: 'happy' }); A.golemHead(880, 700, 0.8, 1, { calm: 1, sleep: 1 }); A.golemHand(1100, 700, 0.9, 1, { calm: 0.5 }); A.golemHand(1360, 700, 0.9, 1, { calm: 0, open: 0.1, flip: true }); void z;
    } finally { ctx = keep; }
  },
  wood() {
    c.fillStyle = '#4a4038'; c.fillRect(0, 0, 1500, 1000); A.trestle(c, 160, 470, 230, 400, 3); A.wheel(c, 480, 230, 150, 4); A.lantern(c, 700, 60, 60, true); A.lantern(c, 800, 60, 34, true); A.lantern(c, 870, 60, 22, true); A.cart(c, 760, 470, 200, { load: [A.GEM.gold, A.GEM.teal] }); A.cart(c, 1010, 470, 160, {}); A.rails(c, 40, 1460, x => 560 + Math.sin(x * 0.006) * 24, 1.6); A.cartWheel(c, 1200, 160, 60, 0.3); A.cartWheel(c, 1330, 160, 26, 0.3);
    A.shroom(c, 1330, 480, 120, { cap: '#3f8f86' }, 3); if (A.sign) { A.sign(c, 200, 800, 'chevron', 60); A.sign(c, 330, 800, 'cross', 60); A.sign(c, 460, 800, 'drip', 60); } if (A.pick) { A.pick(c, 640, 860, 160, 0.3); } if (A.chainOn) A.chainOn(c, 800, 620, 830, 960, 14); if (A.ropeOn) A.ropeOn(c, 900, 620, 940, 960, 10);
  },
};
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.text().slice(0, 300)); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  for (const n of which === 'all' ? Object.keys(SHEETS) : [which]) {
    const ms = await page.evaluate(([src, z]) => { window.requestAnimationFrame = () => 0; Quill._force = 1; Quill.pure = true; const cv = document.createElement('canvas'); cv.width = 1500 * z; cv.height = 1000 * z; const c = cv.getContext('2d'), A = CAVE.art; c.scale(z, z); c.lineJoin = 'round'; const t = performance.now(); new Function('c', 'A', src.slice(src.indexOf('{') + 1, src.lastIndexOf('}')))(c, A); window.sheetPng = cv.toDataURL('image/png'); return Math.round(performance.now() - t); }, [SHEETS[n].toString(), zoom]);
    const f = which === 'all' ? `build/w39-${n}.png` : out; require('fs').writeFileSync(f, Buffer.from((await page.evaluate(() => window.sheetPng)).split(',')[1], 'base64')); console.log(n, 'painted in', ms, 'ms:', f);
  }
  await browser.close();
})();
