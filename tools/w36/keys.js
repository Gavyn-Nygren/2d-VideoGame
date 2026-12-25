#!/usr/bin/env node
// World 36 at a real keyboard: presses each key the way a person does (through the browser and pollInput, not by setting
// p.input) and says whether it does in the game what the hints promise. The up key is the jump key on a keyboard and
// input.up is only a controller's stick, so a level that reads input.up alone passes every test that sets it by hand.
//   node tools/w36/keys.js [36-1,36-2,...]
// Every key is tried by both heroes: with two people (Pip W A S D F, Bo the arrows and /) and alone beside the computer.
'use strict';
const path = require('path'), { chromium } = require('playwright'), codes = (process.argv[2] || '36-1,36-2,36-3,36-4').split(',');
const KEY = [{ up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', act: 'KeyF' }, { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', act: 'Slash' }];
// [what it should do, key, who (0, 1 or both), seconds held, where: brings the game there, what is measured, how much it must differ from the same moment without the key]
const LIST = {
  '36-1': [['steers up', 'up', 2, 0.5, 4, 'st.P[id].z', -0.1], ['steers down', 'down', 2, 0.5, 4, 'st.P[id].z', 0.1], ['faster', 'right', 2, 0.6, 4, 'st.P[id].x', 20], ['slower', 'left', 2, 0.6, 4, 'st.P[id].x', -20], ['hops', 'act', 2, 0.15, 4, 'st.P[id].on ? 0 : 1', 1]],
  '36-2': [['bends the track up', 'up', 0, 0.7, 6, 'st.S && M.at(st, st.S)[1]', -20], ['bends the track down', 'down', 0, 0.7, 12, 'st.S && M.at(st, st.S)[1]', 8], ['faster', 'right', 0, 0.8, 6, 'st.v', 20], ['slower', 'left', 0, 0.8, 6, 'st.v', -20], ['jumps', 'up', 1, 0.2, 6, 'st.b.h', 15], ['runs forward', 'right', 1, 0.4, 6, 'st.b.d', -30, 'st.b.d = 250'], ['runs back', 'left', 1, 0.4, 6, 'st.b.d', 30, 'st.b.d = 250']],
  '36-3': [['spreads out', 'up', 2, 0.5, 5, 'st.P[id].wide', 0.5], ['dives', 'down', 2, 0.5, 5, 'st.P[id].dive', 0.5], ['steers left', 'left', 2, 0.5, 5, 'st.P[id].x', -25], ['steers right', 'right', 2, 0.5, 5, 'st.P[id].x', 25], ['reaches out', 'act', 2, 0.3, 5, 'st.P[id].reach ? 1 : 0', 1], ['hops on the slope', 'up', 2, 0.15, 1, 'st.P[id].z', 10, 'M.toSlope(st)'], ['ducks on the slope', 'down', 2, 0.4, 1.2, 'st.P[id].duck', 0.4, 'M.toSlope(st)']],
  '36-4': [['bike: turbo', 'act', 2, 0.6, 1, 'st.P[id].v', 25, 1], ['bike: jump', 'up', 2, 0.1, 1, 'st.P[id].air ? 1 : 0', 1, 1], ['dive: bends the board', 'act', 2, 0.4, 1, 'st.P[id].load || (st.P[id].s !== "board" ? 1 : 0)', 0.1, 2],
    ['plane: up', 'up', 2, 0.35, 0.5, 'Math.sin(st.P[id].a)', -0.2, 3], ['plane: down', 'down', 2, 0.35, 0.5, 'Math.sin(st.P[id].a)', 0.2, 3], ['plane: turbo', 'act', 2, 0.5, 2, 'st.P[id].turbo ? 1 : 0', 1, 3],
    ['trampoline: press', 'up', 2, 0.1, 0.1, 'st.P[id].tap', 0.02, 4], ['trampoline: press', 'act', 2, 0.1, 0.1, 'st.P[id].tap', 0.02, 4], ['trampoline: right', 'right', 2, 0.5, 1, 'st.P[id].x', 20, 4], ['trampoline: left', 'left', 2, 0.5, 1, 'st.P[id].x', -20, 4], ['trampoline: slam', 'down', 2, 0.3, 0.4, 'st.P[id].slam ? 1 : 0', 1, 4]],
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('page error:', String(e).slice(0, 200))); let bad = 0, n = 0;
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo);
  await p.evaluate(() => {
    const P = window.__pipbo, G = P.G; window.requestAnimationFrame = () => 0; G.manual = true; let a = 1; Math.random = () => { a ^= a << 13; a >>>= 0; a ^= a >> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
    window.__go = s => { for (let k = Math.round(s / P.DT); k-- > 0 && G.mode === 'play';) { P.pollInput(P.DT); P.step(P.DT); G.clock += P.DT; } G.particles.length = 0; };
    window.__set = ({ code, cpu, wait, pre }) => { a = 77; const i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); CPU.skillOf = [null, null]; CPU.idle = [0, 0]; G.cpuOn = [true, true]; P.loadLevel(i); document.getElementById('overlay').hidden = true; G.introT = 0; const M = G.lmode;
      if (typeof pre === 'number') { G.match.round = pre; M.resetRound(pre, { wins: [0, 0] }); G.match.phase = 'live'; M.go(); G.match.t = 0; } // (which act of 36-4)
      __go(wait); G.cpuOn = cpu; for (const q of G.players) { for (const k in q.input) q.input[k] = false; q.prevJump = q.prevAct = false; } if (typeof pre === 'string') new Function('st', 'M', pre)(G.mst, M); __go(/toSlope/.test(pre) ? 0.6 : 0.05); }; // (two computers play up to the moment, then the hands of people take over)
    window.__get = ({ what, id }) => +new Function('st', 'M', 'id', 'return ' + what)(G.mst, G.lmode, id);
  });
  for (const code of codes) for (const [name, key, who, held, wait, what, min, pre] of LIST[code]) for (const id of who === 2 ? [0, 1] : [who]) {
    const res = []; for (const cpu of [[false, false], id ? [true, false] : [false, true]]) {
      const v = []; for (const press of [false, true]) { await p.evaluate(o => __set(o), { code, cpu, wait, pre }); if (press) await p.keyboard.down(KEY[id][key]); await p.evaluate(s => __go(s), held); v.push(await p.evaluate(o => __get(o), { what, id })); if (press) await p.keyboard.up(KEY[id][key]); await p.evaluate(() => __go(0.02)); }
      const d = v[1] - v[0], ok = min < 0 ? d <= min : d >= min; n++; if (!ok) bad++; res.push(`${ok ? 'ok' : 'NOTHING'} (${d.toFixed(2)})`);
    }
    console.log(`${code} ${['Pip', 'Bo'][id]} ${KEY[id][key].padEnd(10)} ${name.padEnd(24)} two people: ${res[0].padEnd(18)} beside the computer: ${res[1]}`);
  }
  console.log(`${n - bad} of ${n} key presses do what they should`); await b.close(); process.exit(bad ? 1 : 0);
})();
