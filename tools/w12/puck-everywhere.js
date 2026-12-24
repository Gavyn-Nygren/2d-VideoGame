#!/usr/bin/env node
// 12-4 Ice Hockey: is there a place where the computer cannot fetch a puck? Lays a still puck on 2,100 places of a rink, the other
// skater out of the way, and lists every place from which the computer has not picked it up after --slow seconds. ("phase goal": that
// place lies inside a net, so it counts as a goal.) A place with 14 s is a hole in the brain: it stood or skated about beside the puck.
//   node tools/w12/puck-everywhere.js [rink 0-4, or "all"] [--skill=easy|normal|hard] [--slow=7]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const which = process.argv.slice(2).find(a => !a.startsWith('--')) || 'all', skill = opt('skill', 'normal'), slow = +opt('slow', 7);

// in the page: both seats of one rink
const tryRink = ({ rink, skill, slow }) => {
  const P = window.__pipbo, G = P.G, R = HOCKEY_RINK, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === '12-4'), late = []; let n = 0, sum = 0;
  window.requestAnimationFrame = () => 0; G.manual = true; MODES.hockey.testArena = rink; MODES.hockey.testOver = { chicks: 0, holes: 0, tilt: 0, party: 0 };
  for (const comp of [0, 1]) {
    G.cpuOn = [!comp, !!comp]; CPU.skillOf = [null, null]; CPU.skillOf[comp] = skill; P.loadLevel(i); G.introT = 0; if (G.mode === 'ready') readyGo();
    for (let k = 0; k < 2400 && G.match.phase !== 'live'; k++) P.step(P.DT);
    const st = G.mst, pk = st.pucks[0], me = st.sk[comp], other = st.sk[1 - comp]; st.pucks.length = 1;
    for (let y = R.y0 + 9; y <= R.y1 - 9; y += 13) for (let x = R.x0 + 9; x <= R.x1 - 9; x += x < 200 || x > 740 ? 13 : 60) {
      const away = () => { G.match.timeLeft = 40; other.x = R.cx; other.y = y > R.cy ? R.y0 + 20 : R.y1 - 20; other.vx = other.vy = 0; };
      away(); for (const s of st.sk) s.puck = -1; Object.assign(me, { x: R.cx + (x > R.cx ? -60 : 60), y: R.cy, vx: 0, vy: 0 }); CPU.st[comp] = {}; st.goals = [0, 0];
      Object.assign(pk, { x, y, vx: 0, vy: 0, carrier: -1, inNet: -1, drop: 0, sunk: 0, creaseT: 0, shotBy: -1, fire: false }); if (st.phase !== 'play') { late.push('phase ' + st.phase); st.phase = 'play'; }
      let t = 0; for (; t < 14 && pk.carrier !== comp && pk.inNet < 0; t += P.DT) { P.step(P.DT); G.clock += P.DT; away(); }
      n++; sum += t; if (t > slow) late.push(`${comp ? 'Bo' : 'Pip'} ${x},${y}: ${t.toFixed(1)} s, puck then ${Math.round(pk.x)},${Math.round(pk.y)}, skater ${Math.round(me.x)},${Math.round(me.y)}`);
    }
  }
  return { n, mean: sum / n, late };
};

(async () => {
  const b = await chromium.launch();
  for (const rink of which === 'all' ? [0, 1, 2, 3, 4] : [+which]) {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => console.log('page error: ' + e.message));
    await p.goto('file://' + path.resolve(__dirname, '../..') + '/index.html'); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    const r = await p.evaluate(tryRink, { rink, skill, slow }), never = r.late.filter(q => / 14\.\d s/.test(q));
    console.log(`rink ${rink}, ${skill}: ${r.n} places, ${r.mean.toFixed(1)} s on average, ${never.length} never fetched`); for (const q of r.late) console.log('   ' + q); await p.close();
  }
  await b.close();
})();
