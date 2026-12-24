#!/usr/bin/env node
// Pictures along the way of one class of 35-1, played by the computer pair, with the light on.
//   node tools/w35/film.js <class[,class]|all> <seconds,seconds,... | every:3> <out folder> [--x2] [--game=<another copy>] [--at=g3 (exam) | r2, r3, end (duel)] [--max=130] [--no-light]
// Files are <class>-t0012.png; with --sheet=N also <class>-sheet-1.jpg ... : N pictures a row, 6 rows a sheet.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), [what, list, out] = args.filter(a => !a.startsWith('--'));
const opt = (k, d) => { const f = flags.find(x => x.startsWith('--' + k + '=')); return f ? f.slice(k.length + 3) : d; };
const ORDER = ['broom', 'lift', 'cauldron', 'glow', 'morph', 'size', 'frostflame', 'shield', 'portal', 'beast', 'exam', 'duel'];
const game = path.resolve(opt('game', path.join(__dirname, '..', '..')));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const x2 = flags.includes('--x2');
  for (const ph of what === 'all' ? ORDER : what.split(',')) {
    const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: x2 ? 2 : 1 })).newPage();
    page.on('pageerror', e => console.log('page error:', e.message));
    page.on('console', m => { if (m.type() === 'error' || /^Light of|Lighting is off/.test(m.text())) console.log('page error:', m.text().slice(0, 300)); });
    await page.goto('file://' + path.join(game, 'index.html') + (flags.includes('--no-light') ? '?lumen=0' : '?lumen=1'));
    await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
    await page.evaluate(({ ph, ORDER, at, seed }) => {
      window.requestAnimationFrame = () => 0;
      let s = seed * 7919 + 1; window.__rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
      const P = __pipbo, G = P.G, T = P.MODES.wizschool.test;
      document.getElementById('overlay').style.display = 'none'; document.getElementById('toast').style.display = 'none';
      G.manual = true; G.cpuOn = [true, true];
      T.jump(ORDER.indexOf(ph), {}); if (at && ph === 'exam') T.examAt(at);
      if (at && ph === 'duel') { const st = G.mst; if (at === 'end') { wizStats(st).champ = 0; wizEnding(st, {}); } else { st.ph.round = +at[1] - 1; wizDuRound(st); st.say = null; } }
      G.cpuOn = [true, true]; G.introT = 0;
    }, { ph, ORDER, at: opt('at', ''), seed: +opt('seed', 1) });
    const every = /^every:/.test(list) ? +list.slice(6) : 0, max = +opt('max', 200), times = every ? Array.from({ length: Math.ceil(max / every) }, (_, i) => +(1 + i * every).toFixed(2)) : list.split(',').map(Number);
    let was = 0; const files = [];
    for (const s of times) {
      const over = await page.evaluate(({ n, ph }) => {
        const P = __pipbo, G = P.G, real = Math.random; let gone = false;
        for (let k = 0; k < n && G.mode === 'play'; k++) {
          Math.random = __rnd; P.step(P.DT); Math.random = real; G.clock += P.DT;
          if (typeof HUD !== 'undefined') for (const q of [HUD.title, HUD.line]) if (q) q.t += P.DT;
          if (k > n - 200 && k % 2) { if (P.heroAnim) for (const p of G.players) if (p.alive) P.heroAnim(p); if (P.updateParticles) P.updateParticles(P.DT * 2); }
          if (G.mst.phase !== ph) { gone = true; break; }
        }
        for (let r = 0; r < 4; r++) P.render(r === 3 ? 1 / 60 : 1 / 15);
        return gone || G.mode !== 'play';
      }, { n: Math.round((s - was) * 120), ph });
      was = s;
      if (over) break;
      const f = path.join(out, ph + (opt('at', '') ? '-' + opt('at', '') : '') + '-t' + String(s).padStart(4, '0') + '.png');
      await page.screenshot({ path: f }); files.push(f);
    }
    console.log(ph, files.length, 'pictures');
    const cols = +opt('sheet', 0);
    if (cols) {
      const per = cols * +opt('rows', 5), w = +opt('w', 640);
      for (let i = 0; i < files.length; i += per) {
        const part = files.slice(i, i + per), h = Math.round(w * 9 / 16), rows = Math.ceil(part.length / cols);
        const sheet = await browser.newPage({ viewport: { width: cols * w, height: rows * (h + 14) } });
        await sheet.setContent('<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(' + cols + ',' + w + 'px);font:12px sans-serif;color:#fff">' + part.map(f => '<div><img width=' + w + ' height=' + h + ' style="display:block" src="data:image/png;base64,' + fs.readFileSync(f).toString('base64') + '">' + path.basename(f, '.png') + '</div>').join('') + '</body>');
        await sheet.screenshot({ path: path.join(out, ph + (opt('at', '') ? '-' + opt('at', '') : '') + '-sheet-' + (i / per + 1) + '.jpg'), type: 'jpeg', quality: 88 }); await sheet.close();
      }
    }
    await page.close();
  }
  await browser.close();
})();
