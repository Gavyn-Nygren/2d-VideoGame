// 25-1 Defend the Heart: a wall blown away together with the ground under it, on the computer's own side or on the side of a
// person who does nothing about it. The computer has a break of 30 s and a full store: does a wall three high (ordinary zombies jump two) stand there again,
// and how many blocks has it at the end?
//   node tools/w25/mend.js [--who=pip,bo (the computer)] [--side=own,other] [--secs=30] [--only=3 (one hole, with a log and a map)] [--jobs=4]
'use strict';
const path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(v => v.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
// [first column, last column, deepest row] of the hole, in the left half's columns (the wall's are 16 and 17, the ground begins at row 14)
const HOLES = []; for (const [a, b] of [[17, 17], [16, 17], [17, 18], [16, 18], [15, 18], [14, 18], [12, 18], [10, 17], [15, 19], [16, 16]]) for (const r of [13, 14, 15, 16, 17, 18]) HOLES.push([a, b, r]);
async function run({ who, side, secs, holes, one }) {
  const K = ZFK, M = MODES.zombiefort, i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'), out = [];
  Object.assign(CPU.cfg, { players: 1, human: 1 - who }); cpuApplyCfg(); G.manual = true; const left = (who === 0) === (side === 'own'), X = x => (left ? x : 47 - x);
  for (const [a, b, r] of holes) {
    loadLevel(i); G.introT = 0; if (typeof readyGo === 'function') readyGo(); const st = G.mst, C = G.players[who], P = G.players[1 - who]; st.chests.length = 0; CPU.st[C.id] = {};
    st.wave = 6; st.phase = 'build'; st.res = { dirt: 30, wood: 97, stone: 31, iron: 0 }; st.coins = 60; for (const t of st.trees) if (t.col === X(18) || t.col === X(15)) { t.wood = 0; t.regrowT = 999; }
    for (const s of side === 'own' ? [] : [47]) for (const [x, y] of [[17, 13], [17, 12], [17, 11], [17, 10], [16, 13], [16, 12], [16, 11], [16, 10], [17, 9]]) K.setCell(left ? s - x : x, y, K.mk('stone', 0)); // (its own wall stands)
    for (let x = a; x <= b; x++) for (let y = 14; y <= r; y++) { const c = K.cellAt(X(x), y); if (c && c.k !== 'bed') K.setCell(X(x), y, null); }
    C.x = 22 * 30; C.y = 14 * 30 - C.h; let t = 0, done = 0; const log = [], S = () => CPU.st[C.id];
    const wall = () => { for (let x = 12; x <= 19; x++) { let ok = true; for (let y = 14; y >= 11; y--) if (!K.zSolid(X(x), y)) ok = false; if (ok) return true; } return false; };
    for (; t < secs; t += 1 / 60) {
      st.buildT = Math.max(1, secs - t); CPU.idle[0] = CPU.idle[1] = 0; P.x = left ? 40 * 30 : 7 * 30; P.vx = 0; step(DT); step(DT);
      if (one && Math.round(t * 60) % 20 === 0) log.push(`${t.toFixed(2)} ${((C.x + 11) / 30).toFixed(1)},${((C.y + 25) / 30).toFixed(1)} ${S().job ? S().job.key : '-'} ${['left', 'right', 'jump', 'down', 'act'].map(k => (C.input[k] ? k[0] : '.')).join('')}`);
      if (Math.round(t * 60) % 10 === 0 && !done && wall()) done = t;
    }
    const pic = []; for (let y = 6; y <= 19; y++) { let l = ''; for (let x = 0; x < 48; x++) { const c = K.cellAt(x, y), q = Math.floor((C.x + 11) / 30) === x && Math.floor((C.y + 25) / 30) === y; l += q ? 'C' : c ? (c.k === 'bed' ? '=' : c.by < 0 ? ':' : c.k[0]) : ' '; } pic.push(l); }
    let blocks = 0; for (let x = 0; x < 20; x++) for (let y = 4; y < 20; y++) { const c = K.cellAt(X(x), y); if (c && c.by >= 0) blocks++; }
    out.push({ blocks, hole: `${a}-${b} down to ${r}`, done, pic, log });
  }
  return out;
}
(async () => {
  const jobs = [], one = opt('only', ''), holes = one ? [HOLES[+one]] : HOLES; for (const who of opt('who', 'pip,bo').split(',')) for (const side of opt('side', 'own,other').split(',')) jobs.push({ who, side });
  const b = await chromium.launch(); let bad = 0, n = 0; const work = async () => {
    const p = await b.newPage(); p.on('pageerror', e => console.log('error', String(e.stack || e).slice(0, 300)));
    for (let j; (j = jobs.shift());) {
      await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(() => window.__pipbo); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
      const r = await p.evaluate(run, { who: j.who === 'pip' ? 0 : 1, side: j.side, secs: +opt('secs', 30), holes, one: !!one }), f = r.filter(q => !q.done); n += r.length; bad += f.length;
      console.log(`${f.length ? 'BUG' : 'ok '} the computer is ${j.who}, the hole on ${j.side === 'own' ? 'its own' : "the person's"} side: ${r.length - f.length} of ${r.length} walls stand again, after ${(r.filter(q => q.done).reduce((s, q) => s + q.done, 0) / Math.max(1, r.length - f.length)).toFixed(1)} s on average, ${Math.max(0, ...r.map(q => q.done)).toFixed(1)} s at most; ${Math.min(...r.map(q => q.blocks))} to ${Math.max(...r.map(q => q.blocks))} blocks at the end${f.length ? '; not: ' + f.map(q => q.hole + ` (${HOLES.findIndex(h => `${h[0]}-${h[1]} down to ${h[2]}` === q.hole)})`).join(', ') : ''}`);
      if (one) console.log(r[0].log.join('\n')); if (one || opt('maps', '')) for (const q of (one ? r : f).slice(0, 4)) console.log(q.hole + '\n' + q.pic.join('\n'));
    }
  };
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, work)); await b.close(); console.log(`${n - bad} of ${n} holes mended`); process.exit(bad ? 1 : 0);
})();
