#!/usr/bin/env node
// 28-3 with either hero on every spot (28-1 and 28-2: everywhere.js): two computers play the level once; every `every` s the whole game is copied, one of
// the two is put down on each firm spot of the rooms they can be in, `grid` columns apart, and the computers go on from there.
// A bad spot = after `for` s nothing new has happened in the level (no stone home, no door open, nobody further up).
//
// Usage: node tools/w28/stones-everywhere.js [--every=5] [--grid=3] [--for=45] [--only=0,1] [--from=0] [--to=400] [--shift=4]
//   from, to: secs of the level; shift: how many px from the left edge of the column (0 to 29: some traps are one px wide; -1 = by chance)
'use strict';
const path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const cfg = { every: +opt('every', 5), grid: +opt('grid', 3), secs: +opt('for', 45), only: opt('only', '0,1').split(',').map(Number), t0: +opt('from', 0), t1: +opt('to', 400), shift: +opt('shift', 4) };

async function play({ every, grid, secs, only, t0, t1, shift }) {
  const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === '28-3'), M = MODES.stonepuzzle, { F2, F4 } = M.test.SSP, bad = [], idle = [], n = {};
  document.getElementById('overlay').style.display = 'none'; CPU.cfg.players = 0; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; if (G.mode === 'ready') readyGo(); G.manual = true;
  const tick = () => { if (G.freeze > 0) G.freeze -= DT; P.step(DT); G.clock += DT; }, run = s => { for (let k = 0; k < s / DT && G.mode === 'play'; k++) tick(); };
  // how far the level is
  const far = () => { const st = G.mst; return [st.S.filter(s => s.home).map(s => s.id), st.crash > 0.7, !!G.level.sw.W.on, !!G.level.sw.Y.on, !!st.sand, st.tip >= 1, !!st.geyser, !!st.capped, st.hands > 1.6, Math.floor(st.up * 2), !!st.broke, !!st.boat.in].join(); };
  // a copy of everything that changes; functions, pictures, heroes and the maps for finding the way stay the same ones
  const copy = (o, seen) => {
    if (o === null || typeof o !== 'object') return o; if (seen.has(o)) return seen.get(o); if (ArrayBuffer.isView(o)) { const r = o.slice(); seen.set(o, r); return r; }
    const kind = Object.getPrototypeOf(o); if ((o.cells && o.key) || ![Object.prototype, Array.prototype, Map.prototype, Set.prototype, null].includes(kind)) return o;
    const r = Array.isArray(o) ? [] : kind === Map.prototype ? new Map() : kind === Set.prototype ? new Set() : {}; seen.set(o, r);
    if (r instanceof Map) o.forEach((v, k) => r.set(k, copy(v, seen))); else if (r instanceof Set) o.forEach(v => r.add(copy(v, seen))); else for (const k of Object.keys(o)) r[k] = copy(o[k], seen); return r;
  };
  const same = () => new Map([...G.players, G.level, G.level.def].map(p => [p, p])), L = G.level, camOf = () => Object.fromEntries(Object.entries(Cam).filter(([k, v]) => typeof v !== 'function' && k !== 'cfg'));
  const take = () => copy({ st: G.mst, ps: G.players.map(p => ({ ...p })), cpu: CPU.st, last: CPU.last, grid: L.grid, sw: L.sw, flags: L.flags, movers: Movers.list, picks: Pickups.list, got: Pickups.got, pools: Pools.list, safe: G.safe, spawn: G.spawnPts, cam: camOf() }, same());
  const put = o => { const q = copy(o, same()); G.mst = q.st; G.players.forEach((p, k) => { for (const f of Object.keys(p)) if (!(f in q.ps[k])) delete p[f]; Object.assign(p, q.ps[k]); }); CPU.st = q.cpu; CPU.last = q.last; L.grid = q.grid; L.sw = q.sw; L.flags = q.flags; Movers.list = q.movers; Pickups.list = q.picks; Pickups.got = q.got; Pools.list = q.pools; G.safe = q.safe; G.spawnPts = q.spawn; Object.assign(Cam, q.cam); G.mode = 'play'; G.freeze = 0; G.particles.length = 0; };
  // every firm spot that can be reached through the air from where one of the two is now. Not outside on the pyramid, and not back up at the camp
  // once the bird is home (it takes both, so both are down by then)
  const firm = () => {
    const st = G.mst, p = G.players[0], hard = (x, y) => y < 1 || x < 0 || x > 191 || solidFor(tile(x, y), p), open = (x, y) => { if (x < 32) return false; for (let j = y; j > 0; j--) if (hard(x, j) && tile(x, j) !== '%') return false; return true; }, seen = new Set(), out = [], roof = G.players.some(q => open(Math.floor((q.x + 11) / T), Math.floor((q.y + q.h - 4) / T)));
    const down = st.S.find(s => s.id === 'bird').home, todo = G.players.filter(q => q.alive).map(q => [Math.floor((q.x + q.w / 2) / T), Math.floor((q.y + q.h - 4) / T)]), no = (x, y) => hard(x, y) || y > 69 || tile(x, y) === '^' || (!roof && open(x, y)) || (roof && !open(x, y)) || (down && y < 47 && x < 60);
    while (todo.length) { const [x, y] = todo.pop(), k = x + ',' + y; if (seen.has(k) || no(x, y)) continue; seen.add(k); if ((hard(x, y + 1) || tile(x, y + 1) === '=') && !hard(x, y - 1)) out.push([x, y]); todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  };
  let was = '';
  for (let t = 0; t < t1 && G.mode === 'play'; t += every) {
    run(every); const now = far(); if (G.mode !== 'play' || t < t0 || (G.mst.geyser && !G.mst.capped) || G.players.some(p => !p.alive)) continue; const here = take(), spots = firm(), fresh = now !== was; was = now;
    // (where nothing has changed since the last time, only a third of the spots)
    let last = [-9, -9]; const some = spots.filter(([x, y]) => { if (y === last[1] && x - last[0] < grid && x - last[0] > 0) return false; last = [x, y]; return true; }).filter((c, k) => fresh || k % 3 === Math.round(t / every) % 3);
    for (const who of only) for (const [x, y] of some) {
      put(here); const p = G.players[who], o = G.players[1 - who]; Object.assign(p, { x: x * T + (shift < 0 ? Math.random() * 29 : shift), y: (y + 1) * T - p.h, vx: 0, vy: 0, onMover: null, onPartner: false }); const a = far(), x0 = p.x, y0 = p.y, at = [Math.round(o.x / T), Math.round((o.y + o.h) / T)];
      let k = 0, went = 0; for (; k < secs / DT && G.mode === 'play' && (k % 30 || far() === a); k++) { tick(); went = Math.max(went, Math.abs(p.x - x0) + Math.abs(p.y - y0)); }
      n[Math.round(t + every)] = (n[Math.round(t + every)] || 0) + 1; const line = () => `after ${t + every}s (${a}): ${who ? 'Bo' : 'Pip'} on column ${x} row ${y}, the other at ${at}, in the end ${G.players.map(q => Math.round(q.x / T) + ',' + Math.round((q.y + q.h) / T))}`;
      if (G.mode === 'play' && far() === a) bad.push(line()); else if (went < 40 && k * DT > 12) idle.push(line());
    }
    put(here); await new Promise(r => setTimeout(r, 0));
  }
  return { n, bad, idle, end: G.mode, last: far() };
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errors = []; page.setDefaultTimeout(0);
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__pipbo.K3D.noRender = true; });
  const r = await page.evaluate(play, cfg); console.log('spots tried after so many secs: ' + JSON.stringify(r.n) + ', in the end ' + r.end + ' ' + r.last); r.bad.slice(0, 80).forEach(b => console.log('BAD ' + b)); r.idle.slice(0, 40).forEach(b => console.log('never moved: ' + b));
  console.log(`${Object.values(r.n).reduce((a, b) => a + b, 0)} spots, ${r.bad.length} bad, ${r.idle.length} never moved, ${errors.length} errors ${errors.slice(0, 3).join(' | ')}`);
  await browser.close(); process.exit(r.bad.length || errors.length ? 1 : 0);
})();
