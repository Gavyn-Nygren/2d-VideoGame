// 25-1 Defend the Heart: rooms closed all round, roof and all, as people build them when they want to be safe.
//   out    a person shut in walks to the wall and holds down and the action (real keys), and is out again
//   ready  the person sits in there with the heart and holds down: the computer outside is ready too, and the wave starts
//   build  the person sits in there, the computer outside goes on building
//   fight  the same in a wave: the computer goes on shooting
//   free   the computer is shut in with the heart alone, before a wave: it gets out
//   guard  both are in there in a wave: the computer doesn't open the wall
//   node tools/w25/rooms.js [--who=pip,bo] [--tests=out,free]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(v => v.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
// the first and last free column, the row of the roof
const ROOMS = [[23, 24, 11], [22, 25, 10], [21, 26, 10], [20, 27, 9], [19, 28, 8], [17, 30, 7]], TESTS = 'out,ready,build,fight,free,guard';
async function run({ who, test, room: [x0, x1, top], side }) {
  const K = ZFK, i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'), M = MODES.zombiefort, solo = test !== 'out'; Object.assign(CPU.cfg, { players: solo ? 1 : 2, human: who }); cpuApplyCfg();
  const KEYS = who ? { left: 'ArrowLeft', right: 'ArrowRight', down: 'ArrowDown', act: 'Slash' } : { left: 'KeyA', right: 'KeyD', down: 'KeyS', act: 'KeyF' };
  G.manual = true; loadLevel(i); G.introT = 0; if (typeof readyGo === 'function') readyGo(); keys.clear(); step(DT); step(DT);
  const st = G.mst, P = G.players[who], C = G.players[1 - who], put = (x, y) => { if (!K.cellAt(x, y)) K.setCell(x, y, K.mk('wood', 0)); }, tick = () => { CPU.idle[0] = CPU.idle[1] = 0; pollInput(1 / 60); step(DT); step(DT); };
  for (let y = top; y <= 13; y++) { put(x0 - 1, y); put(x1 + 1, y); } for (let x = x0; x <= x1; x++) put(x, top);
  const at = (p, inside) => { p.x = (inside ? 23 : side < 0 ? 10 : 37) * 30 + 4; p.y = 14 * 30 - p.h; p.vx = p.vy = 0; };
  at(P, true); at(C, test === 'free' || test === 'guard' || test === 'out'); if (test === 'free') at(P, false); if (test === 'out') { C.x = (side < 0 ? 10 : 37) * 30; }
  st.res = { dirt: 20, wood: 20, stone: 10, iron: 0 }; st.coins = 60; const wave = test === 'fight' || test === 'guard'; if (wave) { st.wave = 5; st.buildT = 0.05; } else st.buildT = 200;
  for (let k = 0; k < 2; k++) tick(); if (!M.room(test === 'free' ? C : P)) return 'the room is not closed'; const pl = st.stats, b0 = pl.built[C.id], s0 = pl.shots[C.id], T = { out: 9, ready: 14, build: 45, fight: 40, free: 14, guard: 12 }[test];
  let t = 0, idle = 0; const jobs = {};
  for (; t < T; t += 1 / 60) {
    if (test === 'out') { if (P.grounded && M.wayOut(P) && (keys.has(KEYS.down) || Math.abs(P.vx) < 5)) { keys.clear(); keys.add(KEYS.down); if (P.input.down) keys.add(KEYS.act); } else { keys.clear(); keys.add(side < 0 ? KEYS.left : KEYS.right); } }
    if (test === 'ready' && t > 1) keys.add(KEYS.down); if (wave) st.heart = 100; tick();
    { const j = CPU.st[C.id] && CPU.st[C.id].job, k = j ? j.key.split(':')[0] : '-'; jobs[k] = (jobs[k] || 0) + 1 / 60; if (k === 'ready' || k === '-') idle += 1 / 60; }
    if (test === 'out' && !M.room(P)) break; if (test === 'free' && !M.room(C)) break; if (test === 'ready' && st.phase === 'wave') break;
    if (test === 'guard' && !M.room(C)) return C.input.down && C.input.act ? `the computer opened the wall at ${t.toFixed(1)} s` : ''; // (else the zombies did)
  }
  keys.clear(); if (['out', 'free', 'ready'].includes(test)) return t < T ? '' : `not after ${T} s (${CPU.st[C.id] && CPU.st[C.id].job ? CPU.st[C.id].job.key : '-'}, at ${Math.floor((C.x + 11) / 30)},${Math.floor((C.y + 25) / 30)})`;
  if (test === 'build') return idle < T * 0.6 ? '' : `idle for ${idle.toFixed(0)} of ${T} s: ${Object.entries(jobs).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ')}`; if (test === 'fight') return pl.shots[C.id] - s0 >= 8 ? '' : `only ${pl.shots[C.id] - s0} shots in ${T} s (${CPU.st[C.id].job ? CPU.st[C.id].job.key : '-'})`;
  return '';
}
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  await Promise.all(opt('who', 'pip,bo').split(',').map(async w => {
    const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('page error:', e.message); }); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
    for (const test of opt('tests', TESTS).split(',')) for (const room of ROOMS) for (const side of [-1, 1]) { const r = await p.evaluate(run, { who: w === 'pip' ? 0 : 1, test, room, side }); n++; if (r) { bad++; console.log(`BUG   person is ${w}, ${test}, columns ${room[0]} to ${room[1]}, ${side < 0 ? 'left' : 'right'}: ${r}`); } }
  })); await b.close(); console.log(`${n - bad} of ${n} closed rooms are fine`); process.exit(bad ? 1 : 0);
})();
