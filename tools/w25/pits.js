// 25-1 Defend the Heart: no hole is a trap. A person stands in a small hole in every column of the farm, at every depth, and holds
// jump and the action (real keys), nothing else, as the hint says; then in open pits of every width and depth, and holds jump and
// a direction. Says where that doesn't lead to the surface.
//   node tools/w25/pits.js [--who=pip,bo] [--secs=25]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(v => v.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
async function run({ who, secs }) {
  const K = ZFK, i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'), bad = [], took = []; let n = 0; Object.assign(CPU.cfg, { players: 2 }); cpuApplyCfg();
  const KEYS = who ? { jump: 'ArrowUp', act: 'Slash' } : { jump: 'KeyW', act: 'KeyF' };
  for (let y = 16; y <= 23; y++) for (let x = 2; x < 46; x++) {
    if (x > 18 && x < 29) continue;   // (the spur; nobody digs in the outermost columns)
    G.manual = true; loadLevel(i); G.introT = 0; if (typeof readyGo === 'function') readyGo(); keys.clear(); step(DT); step(DT);
    const c = K.cellAt(x, y), below = K.cellAt(x, y + 1); if (!c || c.k === 'bed' || !below) continue; K.setCell(x, y, null); const p = G.players[who], o = G.players[1 - who]; o.x = who ? 640 : 760; o.y = 380;
    p.x = x * 30 + 4; p.y = (y + 1) * 30 - p.h; p.vx = p.vy = 0; for (let k = 0; k < 20; k++) { step(DT); step(DT); }
    let t = 0, top = 99; keys.add(KEYS.jump); keys.add(KEYS.act); for (; t < secs; t += 1 / 60) { G.mst.buildT = 200; CPU.idle[0] = CPU.idle[1] = 0; pollInput(1 / 60); step(DT); step(DT); top = Math.min(top, Math.floor((p.y + p.h - 1) / 30)); if (top < ZF.ground) break; } n++; keys.clear();
    if (top >= ZF.ground) bad.push(`${x},${y} got to row ${top}`); else took.push([t, y]);
  }
  let open = 0, roofs = 0;
  for (let deep = 4; deep <= 10; deep += 2) for (const wide of [1, 2, 4, 7]) for (let x = 3; x + wide < 45; x += 3) for (const dir of [-1, 1]) {
    if (x + wide > 19 && x < 28) continue;
    G.manual = true; loadLevel(i); G.introT = 0; if (typeof readyGo === 'function') readyGo(); keys.clear(); step(DT); step(DT);
    for (let a = 0; a < wide; a++) for (let y = 12; y < 14 + deep; y++) { const c = K.cellAt(x + a, y); if (c && c.k !== 'bed') K.setCell(x + a, y, null); }
    const p = G.players[who], o = G.players[1 - who]; o.x = who ? 640 : 760; o.y = 380; p.x = (x + (wide >> 1)) * 30 + 4; p.y = 13 * 30; for (let k = 0; k < 90; k++) { G.mst.buildT = 200; step(DT); step(DT); }
    let t = 0, top = 99; keys.add(who ? (dir > 0 ? 'ArrowRight' : 'ArrowLeft') : dir > 0 ? 'KeyD' : 'KeyA'); for (; t < 12; t += 1 / 60) { if (Math.floor(t * 60) % 150 === 60) keys.add(KEYS.jump); if (Math.floor(t * 60) % 150 === 140 && p.grounded) keys.delete(KEYS.jump); G.mst.buildT = 200; CPU.idle[0] = CPU.idle[1] = 0; pollInput(1 / 60); step(DT); step(DT); top = Math.floor((p.y + p.h - 1) / 30); if (top < ZF.ground && p.grounded) break; }
    // (it went under the roof of a cave: there the hint shows)
    if (top >= ZF.ground) { keys.clear(); for (let k = 0; k < 20; k++) { pollInput(1 / 60); step(DT); step(DT); } keys.add(KEYS.jump); keys.add(KEYS.act); for (t = 0; t < 12 && top >= ZF.ground; t += 1 / 60) { G.mst.buildT = 200; CPU.idle[0] = CPU.idle[1] = 0; pollInput(1 / 60); step(DT); step(DT); top = Math.floor((p.y + p.h - 1) / 30); } roofs++; }
    n++; open++; keys.clear(); if (top >= ZF.ground) bad.push(`pit ${wide} wide, ${deep} deep at column ${x}, ${dir > 0 ? 'right' : 'left'}: row ${top}`);
  }
  return { n, open, roofs, bad, most: Math.max(...took.map(q => q[0])).toFixed(1), mean: (took.reduce((s, q) => s + q[0], 0) / Math.max(1, took.length)).toFixed(1) };
}
(async () => {
  const b = await chromium.launch(); let fail = 0;
  await Promise.all(opt('who', 'pip,bo').split(',').map(async w => {
    const p = await b.newPage(); p.on('pageerror', e => { fail++; console.log('page error:', e.message); }); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
    const r = await p.evaluate(run, { who: w === 'pip' ? 0 : 1, secs: +opt('secs', 25) }); fail += r.bad.length; console.log(`${w}: ${r.n - r.bad.length} of ${r.n} lead out, ${r.open} of them open pits, ${r.roofs} by way of a cave (${r.mean} s on average, ${r.most} s at most)${r.bad.length ? '\n  ' + r.bad.slice(0, 40).join('\n  ') : ''}`);
  })); await b.close(); process.exit(fail ? 1 : 0);
})();
