/* 13-3 with the pair torn apart: one of the two is put 3, 8 or 16 steps behind the other, at many moments of the walk, and the level has to
   go on. One of the two is a person who plays like the computer but looks up only after 6 s and presses a key now and then (without that
   the level takes its break: st.waiting). Prints every try that isn't over after 330 s of play.
     node tools/w13/apart-mansion.js [part parts]     (for example 0 4, 1 4, 2 4 and 3 4 at the same time) */
const { chromium } = require('playwright'), path = require('path');
const part = +(process.argv[2] || 0), parts = +(process.argv[3] || 1);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto('file://' + path.join(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  let n = 0, tries = 0, bad = 0;
  for (let from = 6; from < 100; from += 6) for (const back of [3, 8, 16]) for (const who of [0, 1]) for (const person of [0, 1]) {
    if (n++ % parts !== part) continue;
    const r = await p.evaluate(({ from, back, who, person }) => {
      window.requestAnimationFrame = () => 0; const P = window.__pipbo, tick = () => { G.clock += P.DT; P.step(P.DT); };
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === '13-3')); G.introT = 0; for (let k = 0; k < from / P.DT; k++) tick();
      const st = G.mst; if (G.mode !== 'play' || st.state !== 'go' || st.boss) return null; const h = st.h[who], o = st.h[1 - who]; if (!o.on || o.boo > 0) return null;
      let i = Math.max(0, (o.i || 0) - back); while (i > 0 && !['floor', 'ledge'].includes(st.way[i].k)) i--; const q = st.way[i];
      Object.assign(h, { x: (q.x0 + q.x1) / 2, y: q.y, on: q, i, vx: 0, vy: 0, boo: 0 }); h.safe = { x: h.x, y: h.y, i };
      G.cpuOn = [person === 1, person === 0]; const H = G.players[person], brain = CPU.brains[cpuBrainKey(G.level.def)], mem = {}; if (brain.reset) brain.reset(mem);
      let t = 0; while (t < 330 && G.mode === 'play') {
        t += P.DT; for (const k of ['left', 'right', 'up', 'down', 'jump', 'act']) H.input[k] = false;
        if (t % 5 < 0.1) H.input[t % 10 < 5 ? 'left' : 'right'] = true; else if (t > 6) cpuApply(H, brain.think(mem, H, G.players[1 - person], P.DT, Object.assign(cpuInfo(H), { partnerCpu: true, person: true, first: false })) || {}); tick();
      }
      return { ok: G.mode !== 'play', t: Math.round(t), s: ['Pip', 'Bo'][who] + ' from step ' + (o.i || 0) + ' back to ' + i + ' at ' + from + ' s, person is ' + ['Pip', 'Bo'][person] + ', now ' + st.h.map(k => [k.x | 0, k.y | 0, k.i]).join(' / ') };
    }, { from, back, who, person });
    if (!r) continue; tries++; if (!r.ok) { bad++; console.log('BAD ' + r.s); }
  }
  console.log(tries + ' tries, ' + bad + ' bad'); await b.close(); process.exit(bad ? 1 : 0);
})();
