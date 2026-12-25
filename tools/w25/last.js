// 25-1 Defend the Heart: the last zombie of a wave. In every farm of farms.txt, from the left and from the right, one zombie comes
// alone, the person stands by the heart and does nothing, and the computer has to get it: from its wall, or out where a shot
// reaches it (the worm eats its way through a pit full of blocks for minutes). Says where that takes longer than --secs.
//   node tools/w25/last.js [--kinds=worm,walker,spitter,brute] [--farm=3,5] [--who=pip,bo (the computer)] [--secs=120]
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(v => v.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const FARMS = fs.readFileSync(path.join(__dirname, 'farms.txt'), 'utf8').split('# ').slice(1).map(q => { const l = q.split('\n'); return { name: l[0], rows: l.slice(1, 22).map(r => r.padEnd(48)) }; });
function run({ who, rows, kind, side, secs }) {
  const K = ZFK, M = MODES.zombiefort, i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'), KIND = { d: 'dirt', w: 'wood', s: 'stone', m: 'metal', c: 'crystal', t: 'turret' };
  Object.assign(CPU.cfg, { players: 1, human: 1 - who }); cpuApplyCfg(); G.manual = true; loadLevel(i); G.introT = 0; readyGo(); const st = G.mst; st.chests.length = 0;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 48; x++) { const ch = y < 3 ? ' ' : rows[y - 3][x], c = K.cellAt(x, y); if (c && c.k === 'bed') continue; if (ch === ' ') { if (c) K.setCell(x, y, null); } else if (KIND[ch]) K.setCell(x, y, K.mk(KIND[ch], 0)); }
  st.wave = 8; st.res = { dirt: 14, wood: 6, stone: 0, iron: 0 }; st.coins = 0; st.gun[who] = 2; const P = G.players[1 - who];
  for (let k = 0; k < 180; k++) { st.buildT = 60; step(DT); } // (what is loose comes down first)
  if (M.heartRoom()) return null;
  P.x = who ? 700 : 660; P.y = 14 * 30 - P.h; st.phase = 'wave'; st.zs.length = 0; st.queue.length = 0; st.restT = 0; ZFZ.spawn(st, kind, side); const z = st.zs[st.zs.length - 1]; let t = 0;
  for (; t < secs && z.hp > 0 && st.phase === 'wave'; t += 1 / 60) { CPU.idle[0] = CPU.idle[1] = 0; st.heart = 100; st.inv[1 - who] = 1; for (const k of ['left', 'right', 'jump', 'act', 'down']) P.input[k] = false; step(DT); step(DT); }
  return z.hp > 0 ? Infinity : t;
}
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const kind of opt('kinds', 'worm,walker,spitter,brute').split(',')) {
    const jobs = [], got = []; FARMS.forEach((f, k) => { if (!opt('farm', '') || opt('farm', '').split(',').includes(String(k))) for (const w of opt('who', 'pip,bo').split(',')) for (const side of [-1, 1]) jobs.push({ f, k, w, side }); });
    await Promise.all(Array.from({ length: 4 }, async () => {
      const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('page error:', e.message); }); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
      for (let j; (j = jobs.shift());) { const t = await p.evaluate(run, { who: j.w === 'pip' ? 0 : 1, rows: j.f.rows, kind, side: j.side, secs: +opt('secs', 120) }); if (t === null) continue; got.push(t); if (t === Infinity) { bad++; console.log(`BUG   farm ${j.k} (${j.f.name}), ${kind} from the ${j.side < 0 ? 'left' : 'right'}, the computer is ${j.w}: still there after ${opt('secs', 120)} s`); } }
      await p.close();
    }));
    const ok = got.filter(t => t < Infinity); console.log(`${kind}: ${ok.length} of ${got.length} shot, after ${(ok.reduce((a, t) => a + t, 0) / ok.length).toFixed(0)} s on average, ${Math.max(...ok).toFixed(0)} s at most`);
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
