// 25-1 Defend the Heart: the computer on every spot of farms as people leave them (farms.txt: what simulated builders, diggers,
// takers and wild players had made of the place, walls anywhere, shafts and holes). From each one it has to find its way back to
// the heart, or, where somebody has closed the heart in, to the open ground outside.
//   node tools/w25/everywhere.js [--farm=3,5] [--who=pip,bo (the computer)] [--jobs=4] [--secs=30] [--spot=21,13 (one spot, with a log)] [--trees=0]
//        [--walk (the person waits at the heart: from every spot, cut off or not, it has to come and stand there too)] [--fine (eleven places on every spot, not one)]
//        [--carry (with a turret in its hands: it can dig, but not build a step)] [--empty (with no blocks at all)]
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(v => v.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const FARMS = fs.readFileSync(path.join(__dirname, 'farms.txt'), 'utf8').split('# ').slice(1).map(q => { const l = q.split('\n'); return { name: l[0], rows: l.slice(1, 22).map(r => r.padEnd(48)) }; });
async function run({ who, rows, secs, spot, bare, walk, fine, carry, empty }) {
  const K = ZFK, M = MODES.zombiefort, i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'), KIND = { d: 'dirt', w: 'wood', s: 'stone', m: 'metal', c: 'crystal', t: 'turret' }, bad = [], log = []; let n = 0, home = 0, most = 0;
  Object.assign(CPU.cfg, { players: 1, human: 1 - who }); cpuApplyCfg(); G.manual = true;
  const lay = () => {
    loadLevel(i); G.introT = 0; if (typeof readyGo === 'function') readyGo(); const st = G.mst; st.chests.length = 0; if (bare) st.trees.forEach(t => { t.wood = 0; t.regrowT = 999; });
    for (let y = 0; y < 24; y++) for (let x = 0; x < 48; x++) { const ch = y < 3 ? ' ' : rows[y - 3][x], c = K.cellAt(x, y); if (c && c.k === 'bed') continue; if (ch === ' ') { if (c) K.setCell(x, y, null); } else if (KIND[ch]) K.setCell(x, y, K.mk(KIND[ch], 0)); }
    st.wave = 3; st.res = empty ? { dirt: 0, wood: 0, stone: 0, iron: 0 } : { dirt: 14, wood: 6, stone: 0, iron: 0 }; st.coins = 0; return st;
  };
  let st = lay(); for (let k = 0; k < 90; k++) { st.buildT = 60; step(DT); step(DT); } // (what is loose comes down first)
  const free = (x, y) => !M.wallAt(x, y), spots = []; for (let y = 3; y <= 23; y++) for (let x = 2; x < 46; x++) if (free(x, y) && !K.inHeart(x, y) && (M.wallAt(x, y + 1) || y === 23)) for (const d of fine ? [-14, -11, -8, -5, -2, 0, 2, 5, 8, 11, 14] : [0]) if (!d || free(x + Math.sign(d), y)) spots.push([x + d / 30, y]);
  for (const [x, y] of spot ? [spot] : spots) {
    st = lay(); const C = G.players[who], P = G.players[1 - who], S = () => CPU.st[C.id]; for (let k = 0; k < 90; k++) { st.buildT = 60; P.x = who ? 60 : 1350; P.y = 20; P.vy = 0; C.x = who ? 1300 : 100; C.y = 20; C.vy = 0; step(DT); step(DT); }
    C.x = x * 30 + 4; C.y = (y + 1) * 30 - C.h; C.vx = C.vy = 0; CPU.st[C.id] = {}; if (carry) st.carry[who] = { lv: 0 }; n++; let t = 0, ok = false, cut = false; if (walk && M.heartRoom()) return { n: 0, home: 0, most: 0, bad, log };
    for (; t < secs && !ok; t += 1 / 60) {
      st.buildT = 60; CPU.idle[0] = CPU.idle[1] = 0; P.x = who ? 60 : 1350; P.y = 20; P.vy = 0;
      if (walk) { P.x = M.HX - 11; P.y = 14 * 30 - P.h; P.input.down = true; P.input.left = P.input.right = P.input.jump = P.input.act = false; st.readyT = 0; } step(DT); step(DT); const s = S(); if (!C.alive) break;
      if (spot && Math.round(t * 60) % (spot[2] || 15) === 0) log.push(`${t.toFixed(2)} ${((C.x + 11) / 30).toFixed(1)},${((C.y + 25) / 30).toFixed(1)} v ${Math.round(C.vx)},${Math.round(C.vy)}${C.grounded ? '' : ' air'} ${['left', 'right', 'jump', 'down', 'act'].map(k => (C.input[k] ? k[0] : '.')).join('')} ${s.job ? s.job.key + '@' + s.job.tx + ',' + s.job.ty : '-'}${s.climb ? ' climb' : ''}${s.air ? ' air' : ''} ${JSON.stringify(M.target(C)).slice(0, 50)} ${st.res.dirt}/${st.res.wood}`);
      if (walk) { ok = C.grounded && Math.abs(C.x + 11 - M.HX) < 100 && Math.abs(C.y + C.h - 420) < 3; continue; }
      if (C.grounded && s.g) { const c = navFrom(s.g, C); ok = !!c && !!((s.heart && s.heart.back[c.i]) || (s.open && s.open.back[c.i])); }
    }
    if (spot) { // (the room it stands in, and what it makes of it)
const s = S(), room = M.room(C), from = s.g && navFrom(s.g, C), was = s.back, block = s.block; s.back = (s.open && !s.stay ? s.open : s.heart).back; s.block = {};
      log.push(`closed room: ${room ? room.length + ' cells' : 'no'}; first step home: ${from ? JSON.stringify(CPU.brains.zombiefort.dbg.wayHome(s, st, C, s.g, from)) : '-'}; given up for now: ${Object.keys(block).filter(k => block[k] > G.time).join(' ')}`); s.back = was; s.block = block;
      for (let b = 3; b < 24; b++) log.push(String(b).padStart(2) + ' ' + Array.from({ length: 48 }, (_, a) => { const c = K.cellAt(a, b), q = s.g && s.g.at.get(b * 48 + a), C0 = Math.floor((C.x + 11) / 30) === a && Math.floor((C.y + 25) / 30) === b; return C0 ? 'C' : c ? (c.k === 'bed' ? '=' : c.by < 0 ? ':' : c.k[0]) : q ? (s.heart.back[q.i] ? '#' : s.open && s.open.back[q.i] ? 'o' : '?') : ' '; }).join(''));
    }
    if (ok) { if (t < 0.1) home++; else most = Math.max(most, t); continue; }
    const cx = Math.floor((C.x + 11) / 30), cy = Math.floor((C.y + 25) / 30), pic = []; for (let b = cy - 6; b <= cy + 4; b++) { let r = ''; for (let a = cx - 9; a <= cx + 9; a++) { const c = K.cellAt(a, b); r += a === cx && b === cy ? 'C' : a === x && b === y ? '*' : c ? (c.k === 'bed' ? '=' : c.by < 0 ? ':' : c.k[0]) : ' '; } pic.push('          ' + String(b).padStart(2) + ' ' + r); }
    bad.push({ at: `${x},${y}`, end: `${cx},${cy} ${S().job ? S().job.key : '-'}`, pic });
  }
  return { n, home, most, bad, log };
}
(async () => {
  const jobs = []; FARMS.forEach((f, k) => { if (!opt('farm', '') || opt('farm', '').split(',').includes(String(k))) for (const w of opt('who', 'pip,bo').split(',')) jobs.push({ f, k, w }); });
  const b = await chromium.launch(); let bad = 0, n = 0, away = 0;
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, async () => {
    const p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('page error:', e.message); }); await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
    for (let j; (j = jobs.shift());) {
      const r = await p.evaluate(run, { who: j.w === 'pip' ? 0 : 1, rows: j.f.rows, secs: +opt('secs', 30), bare: opt('trees', '1') === '0', walk: process.argv.includes('--walk'), fine: process.argv.includes('--fine'), carry: process.argv.includes('--carry'), empty: process.argv.includes('--empty'), spot: opt('spot', '') ? opt('spot', '').split(',').map(Number) : null }); n += r.n; bad += r.bad.length; away += r.n - r.home;
      if (r.log.length) console.log(r.log.join('\n')); console.log(`${r.bad.length ? 'BUG  ' : 'ok   '} farm ${j.k} (${j.f.name}), the computer is ${j.w}: ${r.n} spots, ${r.n - r.home} of them cut off, back in ${r.most.toFixed(1)} s at most${r.bad.length ? `, never from ${r.bad.length}:` : ''}`);
      const seen = {}; for (const q of r.bad) (seen[q.end] = seen[q.end] || { q, l: [] }).l.push(q.at); for (const [e, s] of Object.entries(seen).slice(0, +opt('show', 3))) console.log(`      ends at ${e}, from ${s.l.slice(0, 12).join(' ')}\n${s.q.pic.join('\n')}`);
    }
  })); await b.close(); console.log(`${n} spots, ${away} cut off from the heart; from ${bad} the computer never comes back`); process.exit(bad ? 1 : 0);
})();
