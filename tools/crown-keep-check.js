#!/usr/bin/env node
// 2-4 Crown Keep checks (needs Playwright and Chromium).
//   1. Every place to stand in the five rooms can be reached from the start, and left again, with and without the room's
//      crown on (the computer's path finder, which copies the game's physics; movers do not count).
//   2. Matches between two computers: who wins the rounds, how long they take, how often the crown changes heads.
// Usage: node tools/crown-keep-check.js [--seeds=1,2,3,4] [--skills=normal,normal]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const arg = (k, d) => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1] || d;
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage(); let bad = 0; page.on('pageerror', e => { bad++; console.log('page error', e.message); });
  await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let r = gen(1); window.__seed = n => { r = gen((n >>> 0) || 1); }; Math.random = () => r(); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  const reach = await page.evaluate(() => {
    const P = window.__pipbo, G = P.G, out = []; G.manual = true; G.cpuOn = [false, false]; P.loadLevel(P.LEVELS.findIndex(l => l.name === 'Crown Keep')); const M = P.MODES.crownkeep, p = G.players[0];
    for (let r = 0; r < 5; r++) {
      M.resetRound(r + 1, {}); const R = G.mst.room, g = G.level.grid, cells = [], [sx, sy] = R.spawn[0]; for (let y = 2; y < 21; y++) for (let x = 0; x < 40; x++) if (g[y][x] === '.' && '#='.includes(g[y + 1][x])) cells.push([x, y]);
      const put = (x, y) => { p.x = x * 30 + 4; p.y = (y + 1) * 30 - 26; p.grounded = true; p.vx = p.vy = 0; };
      for (const crown of [false, true]) {
        const o = Object.assign({ c0: 0, c1: 39, r0: 0, r1: 21 }, crown ? { run: R.crown.run, jump: R.crown.jump } : {}); if (r === 0) o.pads = new Map(R.pads.map(([x, y, v]) => [y * 40 + x, v])); const pad = (x, y) => (R.pads || []).some(q => q[0] === x && q[1] === y), miss = [], stuck = [];
        for (const [x, y] of cells) { if (pad(x, y)) continue; put(sx, sy); if (P.cpuNavReach(p, x * 30 + 15, (y + 1) * 30, o) === Infinity) miss.push(x + ',' + y); put(x, y); if (P.cpuNavReach(p, sx * 30 + 15, (sy + 1) * 30, o) === Infinity) stuck.push(x + ',' + y); }
        out.push(`${R.name.padEnd(17)} ${crown ? 'with the crown   ' : 'without the crown'}  ${cells.length} places, ${miss.length} out of reach${miss.length ? ' (' + miss.slice(0, 8).join(' ') + ')' : ''}, ${stuck.length} dead ends${stuck.length ? ' (' + stuck.slice(0, 8).join(' ') + ')' : ''}`);
      }
    } return out;
  });
  console.log(reach.join('\n')); if (reach.some(l => !/ 0 out of reach, 0 dead/.test(l) && /without/.test(l))) bad++;
  const seeds = arg('seeds', '1,2,3,4').split(',').map(Number), skills = arg('skills', 'normal,normal').split(',');
  const games = await page.evaluate(({ seeds, skills }) => {
    const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.name === 'Crown Keep'), M = P.MODES.crownkeep, rooms = P.LEVELS[i].scenes.map(() => ({ n: 0, t: 0, take: 0, steal: 0, hurt: 0, bell: 0 })), out = [], h0 = M.hurt, t0 = M.take;
    M.hurt = function (st, ...a) { const r = h0.call(this, st, ...a); if (r) rooms[st.r].hurt++; return r; }; M.take = function (st, p, s) { rooms[st.r][s ? 'steal' : 'take']++; return t0.call(this, st, p, s); };
    for (const s of seeds) { window.__seed(s * 7919); G.cpuOn = [true, true]; P.CPU.skillOf = skills; P.loadLevel(i); let n = 0; while (G.mode === 'play' && n < 120 * 500) { P.step(P.DT); n++; } G.match.history.forEach(h => { const q = rooms[(h.round - 1) % 5]; q.n++; q.t += h.secs; if (h.secs >= 59.9) q.bell++; }); out.push(`seed ${s}: ${G.match.wins.join('-')} in ${Math.round(n / 120)} s  ` + G.match.history.map(h => (h.winner < 0 ? 'tie' : 'PB'[h.winner]) + ' ' + h.secs).join(', ')); }
    M.hurt = h0; M.take = t0; return out.concat(rooms.map((q, k) => q.n ? `room ${k + 1}: ${q.n} rounds, ${(q.t / q.n).toFixed(1)} s each, crown picked up ${(q.take / q.n).toFixed(1)} and stolen ${(q.steal / q.n).toFixed(1)} times a round, ${(q.hurt / q.n).toFixed(1)} hits, ${q.bell} to the bell` : `room ${k + 1}: not played`));
  }, { seeds, skills });
  console.log(games.join('\n')); await browser.close(); process.exit(bad ? 1 : 0);
})();
