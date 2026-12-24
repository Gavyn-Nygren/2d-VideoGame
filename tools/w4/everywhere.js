#!/usr/bin/env node
// World 4: puts the computer on every spot of every place of a level, without a plan, and sees whether it gets away: a pad
// that throws it up for ever, a pit it cannot climb out of. The person stands still far away.
//   node tools/w4/everywhere.js 4-1|4-2|4-3|4-4 [--rounds=1,2,3,4,5] [--skill=hard] [--air]  (--air: dropped from 90 px above each spot)
// 4-1: it must be on the hill within 14 s. 4-4: it must be two tiles away within 5 s. 4-2: it must throw within 9 s.
// 4-3: the potato is put on every spot of its side instead (on the ground, at head height, up high; the computer far from it): it must hit it within 4 s.
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, code = args.find(a => !a.startsWith('--')) || '4-4';
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', e => console.log('ERROR', String(e).slice(0, 300))); await page.route(/fonts\.g/, r => r.abort());
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  let bad = 0, all = 0;
  for (const round of opt('rounds', '1,2,3,4,5').split(',').map(Number)) {
    const r = await page.evaluate(({ code, round, skill, air }) => {
      const P = window.__pipbo, G = P.G, T = P.T, CPU = P.CPU, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), out = []; window.requestAnimationFrame = () => 0; Painters.on = false; Painters.broken = true; render = () => {};
      P.cpuSetCfg('players', 1); P.cpuSetCfg('human', 0); P.cpuSetCfg('skill', skill); P.Sfx.muted = true; P.loadLevel(i); G.introT = 0; G.mode = 'play';
      const mode = MODES[G.level.def.mode], M = G.match, fresh = () => { M.round = round; M.wins = [0, 0]; mode.resetRound(round, { first: false, wins: [0, 0] }); M.phase = 'live'; M.t = 0; M.roundT = 0; if (M.roundTime) M.timeLeft = M.roundTime; CPU.st = [{}, {}]; };
      fresh(); const g = navGraph(G.players[1], G.mst.navOpts || {}), play = code === '4-2' ? [8, 37] : [0, 999], cells = g.cells.map(c => [c.tx, c.ty]).filter(c => c[0] >= play[0] && c[0] <= play[1]); // (4-2: between its two invisible walls)
      if (code === '4-3') {
        for (let x = POT.netX + 26; x < POT.right - 14; x += 18) for (const up of [14, 70, 260]) for (const side of [0, 1]) {
          fresh(); const c = G.players[1], h = G.players[0], q = G.mst.pots[0]; G.mst.pots.length = 1; h.x = POT.left + 60; c.x = side ? POT.right - 40 : POT.netX + 24; const y0 = POT.floorY - up; Object.assign(q, { x, y: y0, vx: 0, vy: 0, hover: false, rest: false }); if (q.fuse) q.fuse = 25;
          const n0 = G.mst.stats.hits[1]; let t = 0, ok = false; for (; t < 4 && !ok && M.phase === 'live'; t += P.DT) { P.step(P.DT); ok = G.mst.stats.hits[1] > n0; } out.push([ok, Math.round(x), up, +t.toFixed(1), Math.round(c.x), Math.round(c.y)]);
        }
        return { name: G.mst.twist || '', out };
      }
      for (const [tx, ty] of cells) {
        fresh(); const c = G.players[1], h = G.players[0], st = G.mst, x = tx * T + T / 2; h.x = code === '4-2' ? (x < G.level.w * T / 2 ? 1080 : 280) : x < G.level.w * T / 2 ? G.level.w * T - 120 : 100;
        c.x = x - c.w / 2; c.y = (ty + 1) * T - c.h - (air ? 90 : 0); c.vx = c.vy = 0; c.grounded = !air; const t0 = st.throws && st.throws[1]; let t = 0, ok = false; const max = code === '4-1' ? 14 : code === '4-2' ? 9 : 5;
        for (; t < max && !ok && M.phase === 'live'; t += P.DT) { P.step(P.DT); ok = code === '4-1' ? mode.inZone(c) : code === '4-2' ? st.throws[1] > t0 || st.balls.some(b => b.k === 1) : Math.hypot(c.x + c.w / 2 - x, c.y + c.h - (ty + 1) * T) > 60 && c.grounded; }
        out.push([ok || M.phase !== 'live', tx, ty, +t.toFixed(1), Math.round(c.x), Math.round(c.y)]);
      }
      return { name: (G.mst.floor && G.mst.floor.name) || G.mst.twist || G.mst.field || '', out };
    }, { code, round, skill: opt('skill', 'hard'), air: args.includes('--air') });
    const f = r.out.filter(o => !o[0]); all += r.out.length; bad += f.length;
    console.log(`${code} round ${round} (${r.name}): ${r.out.length} spots, slowest ${Math.max(...r.out.filter(o => o[0]).map(o => o[3]))} s` + (f.length ? ', STAYS: ' + f.map(o => `column ${o[1]} row ${o[2]} (ends at ${o[4]},${o[5]})`).join('; ') : ''));
  }
  console.log(`--- ${code}: ${all - bad} of ${all} spots good`); await browser.close(); process.exitCode = bad ? 1 : 0;
})();
