#!/usr/bin/env node
// 5-3 Ice Slide: solves the four caves with the computer partner's own copy of the ice rules (js/cpu/levels/world5/ice-slide.js).
// Prints per cave: the fewest moves, how many resting spots the two of you can reach, dead ends (must be 0), who moves how
// often, seconds of sliding, and one shortest way (P = Pip, B = Bo; L R U D, B = go back).
// Usage: node tools/w5/ice-solve.js [maps.js]   (a file with [[row, row, ...], ...] to try other maps: see ICE_ROOMS)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const lib = () => {
window.solveIce = (map, opt = {}) => {
  const m = CPU.brains.ice.model, w = map[0].length, h = map.length, D = { x: 0, y: 0, w, h }, grid = map.map(r => [...r]), snow = new Set(), thin = new Set(), plates = [], sw = {}, spawns = []; let cube = null;
  const inn = map.findIndex(r => r[0] === '['), rout0 = map.findIndex(r => r[w - 1] === ']'), rout = rout0 + map.filter(r => r[w - 1] === ']').length;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = grid[y][x]; if (c === 'n') { snow.add(y * w + x); grid[y][x] = '%'; } else if (c === '~') thin.add(x + ',' + y); else if (c === 'q') { cube = [x, y]; grid[y][x] = '.'; } else if (c === 'f') grid[y][x] = '.'; else if (c === '[' || c === ']') grid[y][x] = '%'; else if (c === '1' || c === '2') { spawns[+c - 1] = { x: x * T + 4, y: (y + 1) * T - PH }; grid[y][x] = '.'; }
    else if ('abcd'.includes(c)) { plates.push({ x, y, letter: c }); grid[y][x] = '.'; } else if ('ABCD'.includes(c)) (sw[c] = sw[c] || { plate: c.toLowerCase(), type: 'gate', tiles: [] }).tiles.push({ x, y }); }
  const W = { grid, D, cols: w, snow, thin, cube: !!cube, home: cube, plates, sw, spawns, exit: opt.exit || [w - 4, w - 2, rout] };
  const M = { W, nodes: new Map(), queue: [], dist: null, sims: 0, hit: 0, miss: [] };
  const cols = spawns.map(s => [Math.floor((s.x + 11) / T), Math.round(s.y + PH)]).flat().concat(cube || []);
  const start = m.iceNode(M, cols); while (!m.iceGrow(M, 200)) if (M.nodes.size > (opt.max || 3000)) return { moves: null, big: true, spots: M.nodes.size };
  const dist = new Map([[start.key, 0]]), prev = new Map(), q = [start]; let goal = null;
  while (q.length) { const n = q.shift(); if (n.goal) { goal = n; break; } for (const e of n.edges) { if (dist.has(e.to.key)) continue; dist.set(e.to.key, dist.get(n.key) + 1); prev.set(e.to.key, [n, e]); q.push(e.to); } }
  const path = []; for (let k = goal && goal.key; k && prev.has(k); k = prev.get(k)[0].key) { const [n, e] = prev.get(k); path.unshift(['P', 'B'][e.k] + e.m + '→' + e.to.pos.map((v, i) => (i % 2 && i < 4 ? v / 30 : v)).join(',')); }
  let secs = 0; for (let k = goal && goal.key; k && prev.has(k); k = prev.get(k)[0].key) secs += prev.get(k)[1].t;
  const nodes = [...M.nodes.values()], dead = nodes.filter(n => n.d === Infinity).length, sw2 = path.filter((s, i) => i && s[0] !== path[i - 1][0]).length;
  const tr = W.exit[2]; let prog = 0; for (const n of nodes) { const a = n.pos[1] / 30, b = n.pos[3] / 30, l = q => Math.max(0, 14 - Math.abs(q - tr)); prog = Math.max(prog, l(a) + l(b) + (n.pos[0] >= W.exit[0] && a === tr ? 3 : 0) + (n.pos[2] >= W.exit[0] && b === tr ? 3 : 0)); }
  return { prog, nodes, moves: goal ? path.length : null, secs: +secs.toFixed(1), spots: nodes.length, dead, path, sw: sw2, back: path.filter(s => s[1] === 'B').length, bothUse: new Set(path.map(s => s[0])).size };
};
};
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(), src = process.argv[2]; page.on('pageerror', e => console.log('PAGE ERROR', String(e).slice(0, 300)));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(lib);
  const out = await page.evaluate(s => (s ? (0, eval)(s) : ICE_ROOMS.map(r => r.map)).map(m => { const r = window.solveIce(m); delete r.nodes; return r; }), src ? fs.readFileSync(src, 'utf8') : null); let bad = 0;
  out.forEach((q, i) => { if (q.moves === null || q.dead) bad++; console.log(`Cave ${i + 1}: ${q.moves === null ? 'NOT SOLVABLE' : q.moves + ' moves'}, ${q.spots} spots, ${q.dead} dead ends, ${q.secs} s of sliding\n   ${(q.path || []).join('  ')}`); });
  await browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
