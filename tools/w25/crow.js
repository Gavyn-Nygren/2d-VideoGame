// 25-1 Defend the Heart: a crow sits on top of the heart and pecks at it. How long until the computer gets it, in every farm of
// farms.txt, as it is, with a narrow fort built into it, and with one whose walls lean inward at the top (no way up on them from
// inside, and no shot from the floor reaches the crow: the computer has to jump and shoot)?
//   node tools/w25/crow.js [--farm=3,5] [--who=pip,bo (the computer)] [--fort=as,narrow,leaning] [--secs=25]
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(v => v.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const FARMS = fs.readFileSync(path.join(__dirname, 'farms.txt'), 'utf8').split('# ').slice(1).map(q => { const l = q.split('\n'); return { name: l[0], rows: l.slice(1, 22).map(r => r.padEnd(48)) }; });
function run({ who, rows, fort, secs }) {
  const K = ZFK, M = MODES.zombiefort, i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'), KIND = { d: 'dirt', w: 'wood', s: 'stone', m: 'metal', c: 'crystal', t: 'turret' };
  Object.assign(CPU.cfg, { players: 1, human: 1 - who }); cpuApplyCfg(); G.manual = true; loadLevel(i); G.introT = 0; readyGo(); const st = G.mst, wood = (x, y) => K.setCell(x, y, K.mk('wood', 0)); st.chests.length = 0;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 48; x++) { const ch = y < 3 ? ' ' : rows[y - 3][x], c = K.cellAt(x, y); if (c && c.k === 'bed') continue; if (ch === ' ') { if (c) K.setCell(x, y, null); } else if (KIND[ch]) K.setCell(x, y, K.mk(KIND[ch], 0)); }
  if (fort !== 'as') {
    for (let y = 5; y < 14; y++) for (let x = 16; x < 32; x++) { const c = K.cellAt(x, y); if (c && c.k !== 'bed' && c.by >= 0) K.setCell(x, y, null); }
    for (let y = 9; y < 14; y++) for (const x of [20, 27]) wood(x, y);
    if (fort === 'leaning') for (const x of [21, 26]) wood(x, 9);
  }
  st.wave = 6; st.res = { dirt: 14, wood: 6, stone: 0, iron: 0 }; st.coins = 0; const C = G.players[who], P = G.players[1 - who];
  for (let k = 0; k < 180; k++) { st.buildT = 60; step(DT); } // (what is loose comes down first)
  if (M.heartRoom() || [23, 24].some(x => M.wallAt(x, 10) || M.wallAt(x, 11))) return null; // (a roof over the heart: no crow gets in)
  C.x = (who ? 26 : 21) * 30 + 4; C.y = 14 * 30 - C.h; C.vx = C.vy = 0; CPU.st[C.id] = {}; P.x = who ? 700 : 660; P.y = 14 * 30 - P.h;
  st.phase = 'wave'; st.zs.length = 0; ZFZ.spawn(st, 'crow', 1); const z = st.zs[st.zs.length - 1]; z.px = M.HX; z.py = M.HY - 62; let t = 0;
  for (; t < secs && z.hp > 0; t += 1 / 60) {
    CPU.idle[0] = CPU.idle[1] = 0; st.heart = 100; st.inv[1 - who] = 1; for (const k of ['left', 'right', 'jump', 'act', 'down']) P.input[k] = false;
    step(DT); step(DT); st.zs.splice(0, st.zs.length, ...st.zs.filter(q => q === z)); // (only this one comes)
  }
  return z.hp > 0 ? Infinity : t;
}
(async () => {
  const jobs = [], got = []; FARMS.forEach((f, k) => { if (!opt('farm', '') || opt('farm', '').split(',').includes(String(k))) for (const w of opt('who', 'pip,bo').split(',')) for (const fort of opt('fort', 'as,narrow,leaning').split(',')) jobs.push({ f, k, w, fort }); });
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('page error:', e.message); }); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
    for (let j; (j = jobs.shift());) { const t = await p.evaluate(run, { who: j.w === 'pip' ? 0 : 1, rows: j.f.rows, fort: j.fort, secs: +opt('secs', 25) }); if (t === null) continue; got.push(t); if (t === Infinity) { bad++; console.log(`BUG   farm ${j.k} (${j.f.name}), fort ${j.fort}, the computer is ${j.w}: the crow sits there for ever`); } }
  }));
  await b.close(); const ok = got.filter(t => t < Infinity); console.log(`${ok.length} of ${got.length} crows shot, after ${(ok.reduce((a, t) => a + t, 0) / ok.length).toFixed(1)} s on average, ${Math.max(...ok).toFixed(1)} s at most`); process.exit(bad ? 1 : 0);
})();
