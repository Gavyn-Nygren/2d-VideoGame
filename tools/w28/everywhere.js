#!/usr/bin/env node
// 28-1 and 28-2 with either hero on every spot: two computers play the level once; every `every` s the game is copied, one of the two is put down on each
// firm spot nearby in turn (`grid` px apart), and the computers go on from there. A bad spot = after `for` s they have got no further.
//
// Usage: node tools/w28/everywhere.js <28-1|28-2> [--every=2] [--grid=60] [--for=30] [--parts=2,3,4,5]   (parts: 28-1 only)
'use strict';
const path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const cfg = { code: process.argv[2], every: +opt('every', 2), grid: +opt('grid', 60), secs: +opt('for', 30), parts: opt('parts', '2,3,4,5').split(',').map(Number) };

async function play({ code, every, grid, secs, parts }) {
  const P = window.__pipbo, G = P.G, DT = P.DT, X = MODES.boulderrun, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), bad = [], n = {};
  document.getElementById('overlay').style.display = 'none'; CPU.cfg.players = 0; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; if (G.mode === 'ready') readyGo(); G.manual = true;
  const run = s => { for (let k = 0; k < s / DT && G.mode === 'play'; k++) { if (G.freeze > 0) G.freeze -= DT; P.step(DT); G.clock += DT; } };
  const beyond = (shut, x, X0) => shut.some(q => (q - x) * (q - X0) < 0 || Math.abs(q - x) < 60);
  const LEVEL = {
    '28-1': {
      over: st => st.part > Math.max(...parts), skip: st => !parts.includes(st.part) || st.sl, heroes: st => st.H, free: h => h.m === 'run',
      own: st => [st.c, st.c.out, st.c.sc, st.c.tomb, st.c.foot, st.c.stair].filter(Boolean), tidy(st) { st.wait = (st.wait || []).filter(w => !w.did); },
      ground: st => st.c.S.map((s, k) => [k, s.x0, s.x1, s.part === st.part && !s.off && !s.gone]), shut: st => st.c.T.filter(q => ['door', 'gate', 'rubble'].includes(q.kind) && q.part === st.part && !q.gone && !(q.up >= 1)).map(q => q.x),
      set(st, h, k, x) { const s = st.c.S[k], y = X.segY(s, x); Object.assign(h, { x, y, on: s, u: 0, vx: 0, vy: 0, low: false }); return !X.boxes(st, h).some(b => x + 12 > b.x0 && x - 12 < b.x1 && y > b.y0 + 10 && y - 34 < b.y1); },
      far: st => ({ part: st.part, done: '' + (st.tip || 0), x: Math.min(...st.H.map(h => h.x * st.dir)) }), name: (st, k) => st.c.S[k].kind,
    },
    '28-2': {
      over: st => st.ride || st.end, skip: st => st.lift.st === 'down', heroes: st => st.h, free: h => h.ou <= 0, own: () => [], tidy() {},
      ground: (st, h) => st.way.map((p, k) => [k, p.x0, p.x1, p.k !== 'boat' && Math.abs(p.y - h.y) < 500 && (p.k !== 'lift' || st.lift.st === 'wait')]),
      shut: st => [...[1096, 4022].filter((x, k) => st.gates[k] < 0.75), ...st.webs.filter(w => w.b < 0.5).map(w => w.x), ...(st.boss && st.boss.st !== 'gone' ? [4620, 6090] : []), 2507],
      set(st, h, k, x) { const p = st.way[k]; Object.assign(h, { x, y: p.y, on: p, i: p.i, vx: 0, vy: 0, goal: undefined }); return true; },
      far: st => ({ part: st.mark, done: JSON.stringify([st.bowls.map(b => b.lit), st.seals.map(q => q.hit > 0), st.webs.map(w => w.b > 0.5), st.lift.st, st.boss && [st.boss.st, st.boss.hp], st.traps.map(q => q.st), st.flood && 1, st.ride && 1]), x: Math.min(...st.h.map(h => h.x)) }), name: (st, k) => st.way[k].k,
    },
  }[code];
  // the whole state of the level and of both computers; the functions in the course stay the same ones
  const copy = o => {
    const was = LEVEL.own(o.st).map(q => Object.entries(q).filter(([, v]) => typeof v === 'function')), back = q => LEVEL.own(q).forEach((c, k) => Object.assign(c, Object.fromEntries(was[k]))); LEVEL.own(o.st).forEach((c, k) => was[k].forEach(([f]) => { c[f] = null; }));
    let r; try { r = structuredClone(o); } finally { back(o.st); } back(r.st); return r;
  };
  const take = () => { LEVEL.tidy(G.mst); return copy({ st: G.mst, cpu: CPU.st }); }, put = o => { const q = copy(o); G.mst = q.st; CPU.st = q.cpu; G.mode = 'play'; G.freeze = 0; G.particles.length = 0; };
  for (let t = 0; t < 240 && G.mode === 'play' && !LEVEL.over(G.mst); t += every) {
    run(every); if (G.mode !== 'play' || LEVEL.over(G.mst) || LEVEL.skip(G.mst)) continue; let here = null; for (let k = 0; !here && k < 20; k++) try { here = take(); } catch (e) { if (k > 18) bad.push('no copy: ' + String(e).slice(0, 160)); run(0.1); } if (!here) continue; // (not while something is still to be called)
    for (const who of [0, 1]) {
      const me = LEVEL.heroes(here.st)[who], other = LEVEL.heroes(here.st)[1 - who], shut = LEVEL.shut(here.st); if (!LEVEL.free(me)) continue;
      for (const [k, x0, x1, ok] of LEVEL.ground(here.st, me)) if (ok) for (let x = x0 + 4; x < x1 - 3; x += Math.min(grid, (x1 - x0) / 2)) {
        if (Math.abs(x - me.x) > 700 || beyond(shut, x, me.x)) continue; put(here); if (!LEVEL.set(G.mst, LEVEL.heroes(G.mst)[who], k, x)) continue;
        const a = LEVEL.far(G.mst); run(secs); const b = LEVEL.far(G.mst); n[a.part] = (n[a.part] || 0) + 1;
        if (G.mode === 'play' && b.part === a.part && b.done === a.done && b.x < a.x + 200) bad.push(`part ${a.part} ${a.done}: ${who ? 'Bo' : 'Pip'} on ${LEVEL.name(here.st, k)} at ${Math.round(x)}, the other at ${Math.round(other.x)}`);
      }
    }
    put(here); await new Promise(r => setTimeout(r, 0));
  }
  return { n, bad };
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errors = []; page.setDefaultTimeout(0);
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__pipbo.K3D.noRender = true; });
  const r = await page.evaluate(play, cfg); console.log('spots tried in each part: ' + JSON.stringify(r.n)); r.bad.slice(0, 60).forEach(b => console.log('BAD ' + b)); console.log(`${r.bad.length} bad, ${errors.length} errors ${errors.slice(0, 3).join(' | ')}`);
  await browser.close(); process.exit(r.bad.length || errors.length ? 1 : 0);
})();
