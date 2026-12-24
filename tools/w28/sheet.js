#!/usr/bin/env node
// Every painter of World 28's drawing kit (js/levels/world28/nile-kit.js) on one sheet, as the hand-drawn levels draw it:
//   node tools/w28/sheet.js <out.jpg> [--part=1..4] [--x2]
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1], out = process.argv.slice(2).find(a => !a.startsWith('--')) || 'build/nile.jpg', part = +arg('part', 1), k = process.argv.includes('--x2') ? 2 : 1;
(async () => {
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1500, height: 1000 } })).newPage();
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log('CON', m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const [ms, url] = await page.evaluate(([part, k]) => {
    window.requestAnimationFrame = () => 0; Quill._force = 1; const cv = document.createElement('canvas'); cv.width = 1500 * k; cv.height = 1000 * k; const c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = part === 3 ? '#d9c49a' : '#c2a679'; c.fillRect(0, 0, 1500, 1000);
    const N = NILE, C = N.C, L = [], at = (n, x, y, f) => { const t = performance.now(); c.save(); c.translate(x, y); try { f(); } catch (e) { L.push(n + ' FAILED ' + e.message + (e.stack || '').split('\n')[1]); } c.restore(); L.push(n + ' ' + Math.round(performance.now() - t)); };
    if (part === 1) {
      at('wall', 0, 0, () => { c.save(); c.beginPath(); c.rect(0, 0, 1500, 330); c.clip(); N.wall(c, 750, 330, {}); c.translate(750, 0); N.wall(c, 750, 330, {}); c.restore(); });
      N.ALL.forEach((g, i) => at(g, 40 + i % 13 * 56, 40 + (i / 13 | 0) * 60, () => N.glyph(c, g, 0, 0, 22))); at('script', 780, 20, () => N.script(c, 0, 0, 300, 280, { cell: 30 })); at('script2', 1100, 20, () => N.script(c, 0, 0, 160, 280, { cell: 52, paint: 1 }));
      ['block', 'lotus', 'wave', 'star', 'cobra', 'kheker', 'disc'].forEach((f, i) => at(f, 1290, 14 + i * 44, () => N.frieze(c, 0, 0, 200, 32, f)));
      ['man', 'woman', 'king', 'queen', 'jackal', 'falcon', 'ibis', 'cat', 'cow', 'croc'].forEach((w, i) => at(w, 60 + i * 100, 560, () => N.figure(c, 0, 0, 170, { who: w, arm: ['staff', 'offer', 'staff', 'adore', 'ankh', 'staff', 'hang', 'ankh', 'carry', 'bow'][i], seed: i, crown: i === 2 })));
      at('seat', 1090, 560, () => N.figure(c, 0, 0, 190, { who: 'king', seat: true, arm: 'staff', d: -1, crown: true })); at('barge', 1320, 540, () => N.barge(c, 0, 0, 260));
      at('mural', 20, 600, () => N.mural(c, 0, 0, 700, 330, { seed: 2 })); at('mural2', 740, 600, () => N.mural(c, 0, 0, 360, 180, { seed: 3, scene: 'boat' })); at('mural3', 1120, 600, () => N.mural(c, 0, 0, 360, 180, { seed: 5, scene: 'gods' })); at('mural4', 740, 800, () => N.mural(c, 0, 0, 740, 180, { seed: 7, scene: 'cats' }));
    }
    if (part === 2) {
      at('col0', 80, 480, () => N.column(c, 0, 0, 440, 74, { kind: 0 })); at('col1', 210, 480, () => N.column(c, 0, 0, 440, 74, { kind: 1, seed: 3 })); at('col2', 340, 480, () => N.column(c, 0, 0, 440, 74, { kind: 2, seed: 4 })); at('col3', 450, 480, () => N.column(c, 0, 0, 180, 40, { kind: 0, broken: true, seed: 5 })); at('pillar', 550, 480, () => N.pillar(c, 0, 0, 440, 84, { seed: 3 }));
      at('colossus', 780, 480, () => N.colossus(c, 0, 0, 440, { seed: 2 })); at('jackal', 1080, 300, () => N.jackal(c, 0, 0, 230)); at('cat', 1330, 300, () => N.cat(c, 0, 0, 250)); at('falcon', 1080, 480, () => N.falcon(c, 0, 0, 170)); at('sphinx', 1320, 480, () => N.sphinx(c, 0, 0, 260));
      at('coffin', 90, 980, () => N.coffin(c, 0, 0, 440, { seed: 1 })); at('coffin2', 260, 980, () => N.coffin(c, 0, 0, 300, { seed: 2, plain: true }));
      for (let i = 0; i < 8; i++) at('jar' + i, 400 + i * 76, 980, () => N.jar(c, 0, 0, 100, i)); at('chest', 440, 820, () => N.chest(c, 0, 0, 120)); at('hoard', 720, 820, () => N.hoard(c, 0, 0, 260, 3)); at('brazier', 960, 820, () => N.brazier(c, 0, 0, 120)); at('sconce', 1040, 800, () => N.sconce(c, 0, 0, 60)); at('lamp', 1060, 980, () => N.lamp(c, 0, 0, 50));
      for (let i = 0; i < 6; i++) at('jewel' + i, 1130 + i * 50, 560, () => N.jewel(c, 0, 0, 20, i)); at('bones', 1200, 980, () => N.bones(c, 0, 0, 120, 2)); at('rubble', 1380, 980, () => N.rubble(c, 0, 0, 190, 3)); at('drift', 1250, 850, () => N.drift(c, 0, 0, 260, 70, 3)); at('web', 1120, 620, () => N.web(c, 0, 0, 90)); at('roots', 1260, 600, () => N.roots(c, 0, 0, 90, 160, 2)); at('rope', 1400, 600, () => N.rope(c, [0, 0, 20, 60, 60, 80, 90, 160], 7));
    }
    if (part === 3) {
      at('pyr', 260, 430, () => N.pyramid(c, 0, 0, 480, 300, { seed: 1 })); at('pyr2', 620, 430, () => N.pyramid(c, 0, 0, 220, 170, { seed: 2, casing: 0.3 })); at('pyrfar', 850, 430, () => N.at('#e9cfa0', 0.55, () => N.pyramid(c, 0, 0, 240, 150, { seed: 3 }))); at('obelisk', 1010, 430, () => N.obelisk(c, 0, 0, 380, { seed: 1 })); at('pylon', 1260, 430, () => N.pylon(c, 0, 0, 400, 300, { seed: 1 }));
      at('dune', 0, 440, () => N.dune(c, 1500, 260, x => 60 + 40 * Math.sin(x * 6.283 / 1500 * 2) + 20 * Math.sin(x * 6.283 / 1500 * 5), { seed: 1 })); for (let i = 0; i < 3; i++) at('palm' + i, 100 + i * 190, 960, () => N.palm(c, 0, 0, [300, 220, 160][i], i + 1)); at('hut', 760, 960, () => N.hut(c, 0, 0, 200, 1)); at('hut2', 1000, 960, () => N.hut(c, 0, 0, 160, 2)); at('tent', 1280, 960, () => N.tent(c, 0, 0, 280, 1));
    }
    if (part === 4) {
      at('starry', 0, 0, () => N.starry(c, 0, 0, 400, 80)); at('door', 120, 420, () => N.door(c, 0, 0, 120, 220)); at('catFront', 330, 420, () => N.catFront(c, 0, 0, 260)); at('catF2', 500, 420, () => N.catFront(c, 0, 0, 120, { col: C.gold, gold: C.blue })); at('spire', 640, 0, () => { N.spire(c, 0, 0, 300, 90, '#a5694a', 1); N.spire(c, 90, 0, 160, 50, '#a5694a', 2); N.spire(c, 60, 430, 200, 80, '#a5694a', 3, -1); });
      at('crystal', 840, 420, () => N.crystal(c, 0, 0, 200)); at('crystal2', 980, 420, () => N.crystal(c, 0, 0, 100, '#a9b9b0', 3, 5)); at('whale', 1240, 420, () => N.whale(c, 0, 0, 420)); at('felucca', 1150, 180, () => N.felucca(c, 0, 0, 150)); at('felucca2', 1300, 180, () => N.felucca(c, 0, 0, 50, { d: -1 }));
    }
    return [L.join('  '), cv.toDataURL('image/jpeg', 0.92)];
  }, [part, k]);
  console.log(ms); fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await browser.close();
})();
