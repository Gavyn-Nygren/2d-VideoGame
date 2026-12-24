#!/usr/bin/env node
// World 37 beside somebody who does nothing but what the hints on the screen say, and does it a moment after they show: that finds hints
// that come too late, too early or not at all. The other hero is the computer, or a second person of the same kind.
//   node tools/w37/hints.js <37-1..37-4> [--as=0,1,both] [--r=0.15,0.25,0.35,0.45,0.55 (seconds)] [--seeds=1] [--stats] [--log]
// Prints how the run ended, its medal, and where the pair was hurt ("n" of them). --log lists every hint and press as well.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = args.find(a => !a.startsWith('--')), root = path.resolve(opt('game', path.join(__dirname, '../..')));

function play({ code, who, r, seed, log }) {
  const P = __pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), people = who === 'both' ? [0, 1] : [+who], ev = [];
  requestAnimationFrame = () => 0; __seed(seed); __step = true; document.getElementById('overlay').style.display = 'none'; G.manual = false; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null];
  CPU.cfg.players = people.length; CPU.cfg.human = people[0]; G.cpuOn = [0, 1].map(k => !people.includes(k)); P.loadLevel(i);
  const st = G.mst, M = G.lmode, was = HUD.prompt, seen = [new Map(), new Map()]; let hints = [], t = 0, n = 0, hurt = 0, knocks = 0;
  HUD.prompt = function (k, key, text) { if (people.includes(k)) for (const x of [].concat(key)) hints.push([k, x === 'hop' ? 'jump' : x, text || '']); return was.apply(this, arguments); };
  const at = () => Math.round(st.x || st.tx || 0), look = () => { hints = []; const cam = [st.camX, st.camY]; M.hud(); [st.camX, st.camY] = cam; return hints; };
  while (t < 700 && G.mode === 'play') {
    t += DT / Math.max(0.1, G.slow || 1); n++;
    if (n % 2 === 0) for (const [who, k, s] of look()) { const id = k + '|' + s; let q = seen[who].get(id); if (!q || t - q.last > 0.12) { seen[who].set(id, q = { t0: t, k, s, done: -9 }); if (log) ev.push(`see${who} ${id}@${at()}`); } q.last = t; }
    for (const who of people) {
      const o = {}; for (const q of seen[who].values()) {
        if (t - q.t0 < r) continue; const live = t - q.last < r; // (what the eyes saw r seconds ago)
        if (q.k === 'left' || q.k === 'right' || q.k === 'up') { if (live) o[q.k] = true; continue; } if (q.k === 'down') { if (t - q.last < r + 0.45) o.down = true; continue; }
        if (/hold/i.test(q.s) || q.k !== 'act' && /far|up!|now|jump!/i.test(q.s)) { if (live || t - q.at < 0.35) { o[q.k] = true; q.at = q.at || t; } continue; }
        if (live && t - q.done > 0.4) { q.done = t; if (log) ev.push(`press${who} ${q.k}@${at()}`); } if (t - q.done < 0.12) o[q.k] = true;
      }
      if (code === '37-2' && who === 0 && !o.left || code === '37-3' && !Object.keys(o).length) o.right = true; // (nobody needs a hint to ride on)
      if (st.waiting && n % 100 < 20) o.act = true; cpuApply(G.players[who], o);
    }
    P.step(DT); G.clock += DT; const s = st.stats || st.stat || {}, k = (s.tumbles || 0) + (s.knocks || 0); if (s.hurt > hurt) { hurt = s.hurt; ev.push('hurt@' + at()); } if (k > knocks) { knocks = k; ev.push('knock@' + at()); }
  }
  HUD.prompt = was; __step = false; const res = G.results[i], s = st.stats || st.stat;
  return { ok: !!res, t: Math.round(t), ev, stats: s && JSON.stringify(s), medal: res && res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier], winner: res && res.winner, errs: [...CPU.errs] };
}

(async () => {
  if (!code) { console.log('node tools/w37/hints.js <37-1..37-4> [--as=0,1,both] [--r=..] [--seeds=..] [--stats] [--log]'); return; }
  const b = await chromium.launch(), jobs = [], NAME = { 0: 'Pip ', 1: 'Bo  ', both: 'both' };
  for (const who of opt('as', '0,1,both').split(',')) for (const r of opt('r', '0.15,0.25,0.35,0.45,0.55').split(',')) for (const seed of opt('seeds', '1').split(',')) jobs.push([who, +r, +seed]);
  const one = async ([who, r, seed]) => {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)));
    await p.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let a = gen(1); const b = gen(12345); window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); for (let i = 0; i < 9; i++) a(); }; Math.random = () => (window.__step ? a() : b()); }); // (play and picture each have their own chance)
    await p.goto('file://' + root + '/index.html?lumen=0'); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
    const q = await p.evaluate(play, { code, who, r, seed, log: args.includes('--log') });
    console.log(`${code} ${NAME[who]} r=${r} s${seed}: ${q.ok ? 'done' : 'OPEN'} ${q.t}s ${q.medal || (q.winner !== undefined ? 'winner ' + q.winner : '')} ${q.errs.join('|')} n=${q.ev.filter(e => /^(hurt|knock)/.test(e)).length} ${q.ev.join(' ')}${args.includes('--stats') ? '\n   ' + q.stats : ''}`); await p.close();
  };
  await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) await one(jobs.shift()); })); await b.close();
})();
