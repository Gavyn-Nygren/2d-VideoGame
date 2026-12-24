#!/usr/bin/env node
// Does a level paint itself again after the graphics chip restarts? (sleep, a new driver, a crash: the browser hands back
// every canvas empty; see repaintPictures() in js/core.js)
//   node tools/lumen/lost.js [codes, or "all"] [--every=25] [--max=130] [--jobs=4] [--size=960x540] [--out=build/lost] [--menus]
// The computer plays the level. Every few seconds its picture is taken, all canvases are wiped as a restart does, the game
// repaints, and the picture is taken again. "blank:" names the lines that made the pictures that were used again without
// being painted again: they are kept in a store that is neither in KEPT nor in LOST. "12 of 576 boxes" says how much of the
// picture changed. Often only a fade was cut short or the scene moved on, so look at the before and after pictures.
// --menus checks the title and every world's page instead. 3D levels are skipped: --crash=<code> really stops the
// browser's graphics process on any level (or "title") and leaves a before and an after picture to look at.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), pos = args.filter(a => !a.startsWith('--'));
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const root = path.join(__dirname, '..', '..'), out = opt('out', path.join(root, 'build', 'lost')), every = +opt('every', 25), max = +opt('max', 130), size = opt('size', '960x540').split('x').map(Number);
const GPU = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

// in the page: know every canvas, wipe them like a restart, and tell how two pictures differ
const watch = () => {
  // every canvas remembers which line of the game made it and when it was last painted, every pattern when it was cut
  const made = new Set(), P2 = CanvasRenderingContext2D.prototype, get = HTMLCanvasElement.prototype.getContext, site = () => (new Error().stack.split('\n').slice(3).map(l => (/js\/[^?)]*?:\d+/.exec(l) || [''])[0]).filter(l => l && !/brush\.js/.test(l)).slice(0, 3).join(' < '));
  let age = 0, stale = null; const seen = o => { if (stale && o && o.__at != null && o.__at < age && o.__by) stale.set(o.__by, (stale.get(o.__by) || 0) + 1); };
  HTMLCanvasElement.prototype.getContext = function (kind, ...a) { if (kind === '2d' && this.__by == null) { made.add(new WeakRef(this)); this.__by = site(); this.__at = age; } return get.call(this, kind, ...a); };
  for (const f of ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'putImageData', 'clearRect', 'drawImage']) { const was = P2[f]; P2[f] = function (...a) { if (f === 'drawImage') seen(a[0]); this.canvas.__at = age; return was.apply(this, a); }; }
  const cut = P2.createPattern; P2.createPattern = function (...a) { seen(a[0]); const p = cut.apply(this, a); p.__at = age; p.__by = 'pattern ' + site(); return p; };
  for (const f of ['fillStyle', 'strokeStyle']) { const d = Object.getOwnPropertyDescriptor(P2, f); Object.defineProperty(P2, f, { get: d.get, set(v) { if (v && typeof v === 'object') seen(v); d.set.call(this, v); } }); }
  let seed = 1; const rnd = Math.random; window.__still = on => { seed = 1; Math.random = on ? () => (seed = (seed * 16807) % 2147483647) / 2147483647 : rnd; };
  window.__blank = () => { const l = [...(stale || [])].map(([k]) => k); stale = null; return l; };
  window.__wipe = () => { age++; stale = new Map(); const done = new Set(); for (const r of made) { const c = r.deref(); if (!c) { made.delete(r); continue; } if (!done.has(c)) { done.add(c); c.width = c.width; } } return done.size; };
  const small = new OffscreenCanvas(320, 180), sc = small.getContext('2d', { willReadFrequently: true });
  window.__look = cv => { sc.clearRect(0, 0, 320, 180); sc.drawImage(cv, 0, 0, 320, 180); return sc.getImageData(0, 0, 320, 180).data; };
  // how many of the 32 x 18 boxes of the picture are clearly another colour
  window.__differ = (a, b) => { let n = 0; for (let by = 0; by < 18; by++) for (let bx = 0; bx < 32; bx++) { let s = 0; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const i = ((by * 10 + y) * 320 + bx * 10 + x) * 4; s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); } if (s / 300 > 9) n++; } return n; };
  window.__jpg = cv => { const o = document.createElement('canvas'); o.width = 960; o.height = Math.round(960 * cv.height / cv.width); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', 0.8); };
};
const save = (name, url) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(url.split(',')[1], 'base64')); };
async function open(browser, how = '?lumen=0') {
  const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] } })).newPage(); page.errs = [];
  page.on('pageerror', e => page.errs.push(String(e.stack || e).split('\n').slice(0, 2).join(' ')));
  await page.addInitScript(watch); await page.goto('file://' + path.join(root, 'index.html') + how);
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); return page;
}

async function level(page, code) {
  await page.evaluate(code => {
    const P = window.__pipbo, G = P.G; document.getElementById('overlay').style.display = 'none'; window.requestAnimationFrame = () => 0;
    G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0;
  }, code);
  const bad = [], sites = new Set(); let t = 0, shots = 0;
  for (let next = 3; next <= max; next += every) {
    const r = await page.evaluate(n => {
      const P = window.__pipbo, G = P.G, cv = document.getElementById('game'); let k = 0;
      for (; k < n && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; if (k > n - 40 && k % 2) for (const p of G.players) p.alive && P.heroAnim(p); }
      if (G.mode !== 'play') return { over: true };
      const draw = n => { for (let i = 0; i < n; i++) { __still(true); P.render(0); } __still(false); };
      draw(12); const a0 = __look(cv); draw(8); const a = __look(cv), ja = __jpg(cv), noise = __differ(a0, a); // (what changes by itself)
      __wipe(); P.repaintPictures(); draw(8); const blank = __blank(), boxes = __differ(a, __look(cv)) - noise;
      return { boxes, blank, ja: boxes > 2 ? ja : '', jb: boxes > 2 ? __jpg(cv) : '' };
    }, Math.round((next - t) * 120));
    t = next; if (r.over) break; shots++; r.blank.forEach(b => sites.add(b));
    if (r.boxes > 2) { bad.push(`${next}s: ${r.boxes} of 576 boxes`); save(`${code}-${next}s-before`, r.ja); save(`${code}-${next}s-after`, r.jb); }
  }
  return { shots, bad, sites: [...sites] };
}

(async () => {
  if (opt('crash', '')) {
    const browser = await chromium.launch({ channel: 'chromium', args: [...GPU, '--enable-gpu-rasterization'] }), page = await open(browser, '?lumen=1'), code = opt('crash', ''), at = +opt('at', 8); let heard = false;
    page.on('console', m => { if (/graphics chip restarted/.test(m.text())) heard = true; });
    if (code !== 'title') await page.evaluate(({ code, at }) => { const P = window.__pipbo, G = P.G; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0; if (!G.level.def.view3d) for (let k = 0; k < at * 120 && G.mode === 'play'; k++) P.step(P.DT); }, { code, at });
    const pic = async n => { const f = path.join(out, `${code}-crash-${n}.png`); fs.mkdirSync(out, { recursive: true }); await page.screenshot({ path: f }); console.log(f); };
    await page.waitForTimeout(code === 'title' ? 2500 : 7000); await pic('before');
    await (await browser.newBrowserCDPSession()).send('Browser.crashGpuProcess').catch(() => {});
    await page.waitForTimeout(12000); await pic('after'); console.log(heard ? 'the game noticed the restart' : 'THE GAME DID NOT NOTICE A RESTART'); if (page.errs.length) console.log('ERR', page.errs.slice(0, 5).join('\n')); await browser.close(); return;
  }
  const browser = await chromium.launch({ args: GPU }), first = await open(browser);
  const all = await first.evaluate(() => { const P = window.__pipbo; return P.LEVELS.map((l, i) => ({ code: P.levelCode(i), d3: !!l.view3d })); });
  if (args.includes('--menus')) {
    const r = await first.evaluate(async () => {
      const P = window.__pipbo, bad = []; window.requestAnimationFrame = () => 0; const ws = P.liveWorlds();
      const pages = [['title', () => P.showTitle()], ...ws.map(w => ['world ' + (w + 1), () => P.showWorld(w)])];
      const draw = () => { for (let i = 0; i < 14; i++) { __still(true); P.render(0); P.PV.list.forEach(p => { p.t0 = performance.now() / 1000 - 2; }); P.pvFrame(performance.now(), true); } __still(false); };
      const see = () => [document.getElementById('game'), ...P.PV.list.map(p => p.cv)].filter(c => c.width > 0 && c.clientWidth > 0);
      for (const [name, go] of pages) { go(); draw(); const a = see().map(__look); draw(); const n = see().map(__look); __wipe(); P.repaintPictures(); draw(); for (const q of __blank()) bad.push(`${name}, blank: ${q}`); see().map(__look).forEach((b, i) => { const d = __differ(a[i], b) - __differ(a[i], n[i]); if (d > 6) bad.push(`${name}, picture ${i}: ${d} of 576 boxes`); }); }
      return { n: pages.length, bad };
    });
    console.log(`${r.n} menu pages, ${r.bad.length} pictures not painted again`); r.bad.forEach(b => console.log('  ' + b)); if (first.errs.length) console.log('ERR', first.errs.slice(0, 5).join('\n')); await browser.close(); process.exitCode = r.bad.length ? 1 : 0; return;
  }
  const want = !pos[0] || pos[0] === 'all' ? all : all.filter(l => pos[0].split(',').includes(l.code)), list = want.filter(l => !l.d3), n = list.length; let lost = 0, look = 0;
  await browser.close();
  await Promise.all(Array.from({ length: Math.min(+opt('jobs', 4), n) }, async () => {
    const b = await chromium.launch({ args: GPU }); let page = await open(b), done = 0;
    while (list.length) {
      const { code } = list.shift(); if (done++ % 8 === 7) { await page.context().close(); page = await open(b); }
      let r; try { r = await level(page, code); } catch (e) { r = { shots: 0, sites: [], bad: ['stopped: ' + String(e).slice(0, 200)] }; }
      if (r.bad.length || r.sites.length || page.errs.length) { if (r.sites.length || page.errs.length || !r.shots) lost++; else look++; console.log(`${code}  ${r.bad.join(' | ')}${r.sites.map(q => '\n        blank: ' + q).join('')}${page.errs.length ? '  ERR ' + page.errs.slice(0, 2).join(' | ') : ''}`); page.errs.length = 0; }
    }
    await b.close();
  }));
  console.log(`${n} levels, ${lost} with something that is not painted again, ${look} more to look at${want.length > n ? ` (${want.length - n} 3D levels skipped)` : ''}. Pictures in ${out}`);
  process.exitCode = lost ? 1 : 0;
})();
