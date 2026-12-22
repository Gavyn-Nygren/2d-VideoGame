#!/usr/bin/env node
// 5-4 Rising Lava: checks the parts of the climb with the computer's own way-finder (cpuNav's copy of the game physics).
//   node tools/w5/lava-check.js [part numbers, e.g. 1,3]
// For every part:
//   1. play it "on paper": each player reaches what they can, presses every button of theirs they can reach (its
//      steps appear), until nothing changes. Both must reach the way on (the round stone, with the chains broken by both
//      stars where there are any, or the next part's first checkpoint).
//   2. no skipping: every group of steps must be needed by the player it holds. With all the steps built except that
//      group, its player must reach less (a button, a checkpoint row or the way on). Otherwise someone could climb past a
//      partner's job without them.
//   3. checkpoints: both spots are reachable, not inside a block, and no group cell sits on a spot. Gems: every gem can be
//      taken by somebody (standing in its cell, or jumping from up to three rows under it).
// Prints a line per problem and "ok" per part. Needs Playwright + Chromium (like tools/cpu-test.js).
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const want = (process.argv[2] || '').split(',').filter(Boolean).map(Number);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html'));
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  const res = await page.evaluate(want => {
    const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.name === 'Rising Lava'), out = [], who = ['Pip', 'Bo'];
    P.loadLevel(i); const st = G.mst, W0 = G.level.cols, ps = G.players;
    for (const S of st.secs) {
      if (want.length && !want.includes(S.i + 1)) continue;
      const lines = [], say = s => lines.push(s), h = r => S.floorR - r, prev = S.i && st.secs[S.i - 1].part.join;
      if (prev === 'lift') for (let c = 0; c < 4; c++) st.tall[S.floorR][LAVA.off + 14 + c] = '#';
      const opts = { rows: st.N, c0: LAVA.off, c1: LAVA.off + 31, r0: S.topR - 5, r1: Math.min(st.N - 1, S.floorR + 1) };
      const groups = Object.values(st.groups).filter(g => g.sec === S.i), buttons = st.buttons.filter(b => b.sec === S.i), cps = st.cps.filter(c => c.sec === S.i && !c.start);
      const twins = S.seal && S.seal.ride ? st.twins : [], hatch = twins.length ? st.hatch : [], next = st.cps.find(c => c.sec === S.i + 1 && c.enter);
      const goal = S.seal ? [0, 1].map(k => ({ c: S.seal.c + S.seal.w / 2 - 1 + k, r: S.seal.r - 1 })) : next.at.map(([c, r]) => ({ c, r }));
      const setGroups = on => { for (const gr of groups) for (const cl of gr.cells) st.tall[cl.r][cl.c] = on.has(gr.g) ? gr.tile : '.'; };
      const open = o => { for (const q of hatch) st.tall[q.r][q.c] = o ? '.' : 'P'; };
      // the cells a player reaches from a start cell (cpuNav's map, fresh each time)
      const reach = (p, from) => {
        NAV.cache[p.id] = null; NAV.spare[p.id] = null;
        const g = navGraph(p, opts), seen = new Set(), todo = [], s = g.at.get(from.r * W0 + from.c);
        const has = (c, r) => { const n = g.at.get(r * W0 + c); return !!n && seen.has(n.i); };
        if (!s) return { g, seen, has };
        seen.add(s.i); todo.push(s.i);
        while (todo.length) { const u = todo.pop(); for (const e of g.cells[u].edges) if (!seen.has(e.to)) { seen.add(e.to); todo.push(e.to); } }
        return { g, seen, has };
      };
      const c0 = cps.find(c => c.enter), from = S.i === 0 ? st.cps[0].at.map(([c, r]) => ({ c, r })) : c0 ? c0.at.map(([c, r]) => ({ c, r })) : [0, 1].map(k => ({ c: LAVA.off + 15 + k, r: S.floorR - 1 }));
      // 1. on paper
      const built = new Set(), pressed = new Set(); let free = !twins.length, R;
      for (let loop = 0; loop < 60; loop++) {
        setGroups(built); open(free);
        R = [0, 1].map(id => reach(ps[id], from[id]));
        let changed = false;
        for (const b of buttons) if (!pressed.has(b.ch) && R[b.owner].has(b.c, b.r)) { pressed.add(b.ch); if (st.groups[b.group]) built.add(b.group); changed = true; }
        if (!free && twins.every(tw => R[tw.owner].has(tw.c, tw.r))) { free = true; changed = true; }
        if (!changed) break;
      }
      for (const b of buttons) if (!pressed.has(b.ch)) say(`button ${b.ch} (${who[b.owner]}) at ${b.c - LAVA.off},${h(b.r)} never reached`);
      for (const id of [0, 1]) if (!goal.some(q => R[id].has(q.c, q.r))) say(`${who[id]} can't reach the way on`);
      for (const [z, cp] of cps.entries()) for (const id of [0, 1]) { const [c, r] = cp.at[id]; if (!R[id].has(c, r)) say(`${who[id]} can't reach their checkpoint spot at h${h(r)} (col ${c - LAVA.off}, ${z})`); }
      // gems
      for (const q of Pickups.list) {
        const r = Math.floor(q.y / T); if (r > S.floorR || r < S.topR - 2) continue;
        const cs = [Math.floor((q.x - 14) / T), Math.floor((q.x + 13) / T)], ok = [0, 1].some(id => cs.some(c => [0, 1, 2, 3].some(d => R[id].has(c, r + d))));
        if (!ok) say(`the gem at ${(q.x / T - LAVA.off - 0.5).toFixed(1)},${h(r)} is out of reach`);
      }
      // 2. no skipping
      const all = new Set(groups.map(gr => gr.g));
      const score = (id, s) => {   // what the player reaches: their buttons, checkpoint rows and the way on
        setGroups(s); open(true);
        const Q = reach(ps[id], from[id]), got = [];
        for (const b of buttons) if (b.owner === id && Q.has(b.c, b.r)) got.push('b' + b.ch);
        for (const tw of twins) if (tw.owner === id && Q.has(tw.c, tw.r)) got.push('star');
        for (const [z, cp] of cps.entries()) if (Q.has(cp.at[id][0], cp.at[id][1])) got.push('cp' + z);
        if (goal.some(q => Q.has(q.c, q.r))) got.push('on');
        return got.join(' ');
      };
      const full = [score(0, all), score(1, all)];
      for (const gr of groups) { const less = new Set(all); less.delete(gr.g); if (score(gr.holder, less) === full[gr.holder]) say(`group ${gr.g} isn't needed: ${who[gr.holder]} reaches the same without it`); }
      // 3. checkpoint spots
      setGroups(all);
      for (const cp of cps) cp.at.forEach(([c, r], id) => {
        if (groups.some(gr => gr.cells.some(cl => cl.c === c && (cl.r === r || cl.r === r - 1)))) say(`checkpoint h${h(r)}: steps on or over the spot of ${who[id]}`);
        if (st.tall[r][c] !== '.' || !'#=ou'.includes(st.tall[r + 1][c])) say(`checkpoint h${h(r)}: the spot of ${who[id]} isn't standing room`);
      });
      out.push({ k: S.i + 1, title: S.part.name, N: S.part.top, lines, cells: groups.reduce((a, gr) => a + gr.cells.length, 0) });
    }
    return out;
  }, want);
  for (const r of res) {
    console.log(`${r.k} ${r.title} (${r.N} rows, ${r.cells} step cells): ${r.lines.length ? r.lines.length + ' problem(s)' : 'ok'}`);
    for (const l of r.lines) console.log('   ' + l);
  }
  if (errs.length) console.log('page errors: ' + errs.join(' | '));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
