#!/usr/bin/env node
// Does the list for the background painters name every picture a World 32 level shows? Two computers play it (a look every tenth of a
// second) and every kept picture is noted; then the level is listed as js/painter-worker.js does it, and what is missing is printed,
// the dearest first:   node tools/w32/pics.js 32-1,32-2 [--runs=1] [--seed=1] [--cut (paint cut off by a picture's box)] [--all] [--min=3 (ms)]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), codes = (args.find(a => !a.startsWith('--')) || '32-1,32-2,32-3,32-4').split(','), get = (n, d) => (args.find(a => a.startsWith('--' + n + '=')) || '--' + n + '=' + d).split('=').slice(1).join('=');
const open = async browser => {
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage(); page.on('pageerror', e => console.log('ERR', e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('  ' + m.text().slice(0, 300)); });
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(async () => { window.requestAnimationFrame = () => 0; __pipbo.G.manual = true; await Promise.all(['Bangers', 'Comic Neue'].map(f => document.fonts.load('700 20px "' + f + '"'))); }); return page;
};
const played = ({ code, seed, cut }) => {
  // --cut: paint that touches the edge of a picture's box ends there in a straight line (tiles and whole skies are meant to)
  const cuts = {}, sc = document.createElement('canvas'), g = sc.getContext('2d', { willReadFrequently: true });
  const side = (key, cv, name, x, y, a, b) => { sc.width = Math.max(1, Math.min(400, a)); sc.height = Math.max(1, Math.min(400, b)); g.drawImage(cv, x, y, a, b, 0, 0, sc.width, sc.height); const d = g.getImageData(0, 0, sc.width, sc.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) c++; if (c > 5) (cuts[key] = cuts[key] || []).push(name + ' ' + Math.round(400 * c / d.length) + '%'); };
  const edges = (key, cv) => { const w = cv.width, h = cv.height; side(key, cv, 'left', 0, 0, 1, h); side(key, cv, 'right', w - 1, 0, 1, h); side(key, cv, 'top', 0, 0, w, 1); side(key, cv, 'bottom', 0, h - 1, w, 1); };
  const P = __pipbo, G = P.G, seen = {}, get = Lens._get; let a = seed * 7919 >>> 0 || 1; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Lens._get = function (key, box, paint, k) { if (seen[key]) return get.call(this, key, box, paint, k); const t = performance.now(), q = get.call(this, key, box, paint, k); if (cut) edges(key, q.cv); seen[key] = { ms: performance.now() - t, room: G.room || 0, at: Math.round(G.time * 10) / 10, px: Math.round(q.n / 1000), mode: G.mode }; return q; };
  document.getElementById('overlay').style.display = 'none'; P.loadLevel(P.LEVELS.findIndex((l, i) => P.levelCode(i) === code)); G.cpuOn = [true, true]; let k = 0; const end = 120 * 400, dt = 1 / 120;
  for (; k < end && G.mode !== 'results' && !(G.mode === 'clear' && G.clearT < -3); k++) { G.freeze = Math.max(0, G.freeze - dt); P.step(dt); G.clock += dt; if (k % 12 === 0) { updateParticles(0.1); P.render(0.1); } if (G.mode === 'clear' && (window.__c = (window.__c || 0) + 1) > 600) break; }
  return { cuts, seen, mode: G.mode, time: Math.round(G.time) };
};
const listed = code => {
  const P = __pipbo, G = P.G, L = LEVELS.findIndex((l, i) => levelCode(i) === code), names = {}, t = performance.now(); loadLevel(L, 'ready'); G.mode = 'ready'; const was = Painters.ask; let last = t; const slow = [];
  Painters.on = true; Painters.ask = (key, make, a) => { if (!a && !(key in names)) names[key] = Painters.room(); return true; }; Quill._for = G.level; Quill.scouting = true; const keep = ctx; ctx = Quill.none.getContext('2d');
  const look = h => { try { ctx.save(); drawHook(h); ctx.restore(); } catch (e) { console.warn('painter: ' + h + ': ' + e.stack); } }; for (const h of ['back', 'draw', 'drawTop']) look(h);
  try { drawHook('pictures'); } catch (e) { console.warn('painter: pictures: ' + e.stack); } ctx = keep; return { names, ms: Math.round(performance.now() - t) };
};
(async () => {
  const browser = await chromium.launch();
  for (const code of codes) {
    const all = {}, cutAll = {}; for (let r = 0; r < +get('runs', 1); r++) { const page = await open(browser), q = await page.evaluate(played, { code, seed: +get('seed', 1) + r, cut: args.includes('--cut') }); console.log(code, 'played', q.mode, q.time + ' s,', Object.keys(q.seen).length, 'pictures,', Math.round(Object.values(q.seen).reduce((n, v) => n + v.ms, 0)) + ' ms'); for (const k in q.seen) all[k] = all[k] || q.seen[k]; Object.assign(cutAll, q.cuts); await page.context().close(); }
    const page = await open(browser), l = await page.evaluate(listed, code), miss = Object.keys(all).filter(k => !(('N|' + k) in l.names)); console.log(code, 'listed', Object.keys(l.names).length, 'in', l.ms, 'ms; missing', miss.length + ',', Math.round(miss.reduce((n, k) => n + all[k].ms, 0)) + ' ms to paint');
    if (args.includes('--cut')) { const g = {}; for (const k in cutAll) { const n = k.replace(/-?\d+(\.\d+)?/g, '#'); (g[n] = g[n] || { n: 0, ex: k + ': ' + cutAll[k].join(', ') }).n++; } for (const n in g) console.log('    cut', g[n].n + 'x', g[n].ex); }
    const by = {}; for (const k of miss) { const q = k.replace(/-?\d+(\.\d+)?/g, '#'), b = by[q] || (by[q] = { n: 0, ms: 0, max: 0, rooms: new Set(), ex: k, at: all[k].at }); b.n++; b.ms += all[k].ms; b.max = Math.max(b.max, all[k].ms); b.rooms.add(all[k].room); }
    for (const b of Object.values(by).sort((a, c) => c.max - a.max)) if (args.includes('--all') || b.max >= +get('min', 3)) console.log('   ', (b.n + 'x').padEnd(5), Math.round(b.max) + ' ms, rooms ' + [...b.rooms], 'first at ' + b.at + ':', b.ex);
    await page.context().close();
  }
  await browser.close();
})();
