#!/usr/bin/env node
// Quick runs (no picture) of World 23's team levels with people who play badly in ways tools/w17/people.js doesn't know: one person beside the
// computer, or two people without it. Kinds of people:
//   good     plays as the computer would            hints   does what the button hints say, --r seconds after they show, and little else
//   late     every key 0.2 to 0.45 s late           sloppy  0.1 to 0.5 s late, one press in four never comes, wrong way for a moment now and then
//   stroll   good, but walks off somewhere for 2 to 6 s every so often             doze    good, but does nothing for 3 to 15 s every so often
//   mash     hammers random keys                    hammer  good at walking, hammers the action all the time
//   beginner late and sloppy, looks about for 1 to 3 s now and then, never holds a key for long
//   brake    (23-1) stops the tractor every few seconds, sometimes backs up        gas  (23-1) full speed, touches nothing else
//   none     never touches a key
// Usage: node tools/w23/crowd.js <haytractor|pigherd|hotdog> [--as=0,1,both] [--kinds=hints,late] [--with=<kind of the second person, for both>]
//        [--seeds=1,2,3] [--r=0.25] [--max=600] [--jobs=4] [--stats] [--log] [--toss=<secs>: both heroes are put down somewhere else now and then (23-2)]
// Prints the time, the medal and its numbers, falls, spots where nothing got on for 20 s ("no headway") and heroes who were out of the picture.
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, flag = k => args.includes('--' + k);
const root = path.resolve(opt('game', path.join(__dirname, '../..')));

function play({ mode, who, kind, mate, seed, r, max, toss, log }) {
  const P = __pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex(l => l.mode === mode), people = who === 'both' ? [0, 1] : [+who], ev = [], cx = p => p.x + p.w / 2;
  __seed(seed * 7919 + (who === 'both' ? 3 : +who) * 101 + kind.length * 17); const R = Math.random, between = (a, b) => a + R() * (b - a); G.manual = true; CPU.errs.clear(); CPU.skillOf = [null, null]; CPU.cfg.players = people.length; CPU.cfg.human = people[0]; CPU.filter = null; CPU.idle = [0, 0]; G.cpuOn = [true, true];
  // the people have the same good player inside, and spoil what it would press (their brain is asked as if the other one were a person)
  const B = CPU.brains[mode]; if (!B.think0) { B.think0 = B.think; B.think = function (s, p, o, dt, info) { return B.think0.call(this, s, p, o, dt, Object.assign({}, info, { partnerCpu: false })); }; }
  delete G.results[i]; P.loadLevel(i); G.introT = 0; const st = G.mst, was = HUD.prompt, seen = [new Map(), new Map()], M = G.lmode; let hints = [], t = 0, n = 0;
  HUD.prompt = function (k, key, text) { for (const x of [].concat(key)) hints.push([k, x === 'hop' ? 'jump' : x, text || '']); };
  const me = [0, 1].map(k => ({ kind: k === people[1] ? mate || kind : kind, Q: [], away: 0, next: between(2, 8), lag: between(0.2, 0.45), look: between(0, 2.5), miss: {}, was: {}, gone: 0, wild: {}, wildT: 0 }));
  const delay = (q, o, lag, miss) => { // the keys as they were lag seconds ago; a press can be missed altogether
    const v = {}; for (const k of ['left', 'right', 'up', 'down', 'jump', 'act']) { const on = o[k] === 'tap' ? !q.tp : !!o[k]; if (on && !q.was[k]) q.miss[k] = R() < miss ? t + 0.5 : 0; if (q.miss[k] < t) q.miss[k] = 0; /* (a key that didn't go down: whoever wants to hold it notices after half a second) */ q.was[k] = on; v[k] = on && !q.miss[k]; } q.tp = o.act === 'tap' && !q.tp; q.Q.push([t, v]); while (q.Q.length > 1 && q.Q[1][0] <= t - lag) q.Q.shift(); return Object.assign({}, q.Q[0][1]);
  };
  const byHints = (k, q, o) => {
    const v = {}, e = mode === 'haytractor' ? null : st.e[k];
    for (const [id, h] of seen[k]) { if (t - h.t0 < r) continue; const live = t - h.last < r; if (h.k === 'left' || h.k === 'right') { if (live) v[h.k] = true; continue; } if (/hold/i.test(h.s)) { if (live || t - h.last < r + 0.4) v[h.k] = true; continue; } if (live && t - h.done > 0.45) { h.done = t; if (log) ev.push(`${t.toFixed(1)} ${k ? 'Bo' : 'Pip'} ${h.k} (${h.s})`); } if (t - h.done < 0.13) v[h.k] = true; void id; }
    if (mode === 'haytractor') { if (k === 0) { if (st.ph === 'drive' && !v.left) v.right = true; } else if (!v.down) { v.left = o.left; v.right = o.right; } return v; }
    v.left = v.left || !!o.left; v.right = v.right || !!o.right; if (v.left && v.right) v.left = false; // (they see where to go, and jump when something is in the way)
    if (e && Math.abs(e.vx) < 30 && (v.left || v.right) && t % 0.8 < 0.3) v.jump = true; if (mode === 'pigherd' && o.jump && R() < 0.5) v.jump = true; if (mode === 'hotdog') { if (o.jump) v.jump = true; if (o.down) v.down = true; if (o.act === true) v.act = true; if (o.act === 'tap' && (e.n || 0) >= 2 && t % 0.6 < 0.12) v.act = true; } return v;
  };
  CPU.filter = (p, o, dt) => {
    const k = p.id, q = me[k]; if (!people.includes(k)) return o; if (t < q.look || q.kind === 'none') return {}; const s = q.kind;
    if (s === 'good') return o; if (s === 'hints') return byHints(k, q, o); if (s === 'late') return delay(q, o, q.lag, 0);
    if (s === 'gas') return { right: true }; if (s === 'mash') { q.wildT -= dt; if (q.wildT <= 0) { q.wildT = between(0.1, 0.7); q.wild = {}; for (const z of ['left', 'right', 'up', 'down', 'jump', 'act']) q.wild[z] = R() < 0.32; } return q.wild; }
    if (s === 'hammer') return Object.assign({}, o, { act: t % 0.24 < 0.12 });
    q.next -= dt; if (s === 'brake') { if (q.next <= 0) { q.away = q.away ? 0 : R() < 0.35 ? 2 : 1; q.next = q.away ? between(0.5, 4) : between(1, 7); } if (q.away) { const back = q.away === 2; return st.v > 8 || back ? { left: true } : {}; } return o; }
    if (s === 'stroll') { if (q.next <= 0) { q.away = q.away ? 0 : R() < 0.5 ? -1 : 1; q.next = q.away ? between(2, 6) : between(3, 10); } if (q.away) return { [q.away < 0 ? 'left' : 'right']: true, jump: t % 1.1 < 0.25 }; return o; }
    if (s === 'doze') { if (q.next <= 0) { q.away = q.away ? 0 : 1; q.next = q.away ? between(3, 15) : between(3, 14); } return q.away ? {} : o; }
    if (s === 'sloppy' || s === 'beginner') { if (q.next <= 0) { q.away = q.away ? 0 : 1; q.next = q.away ? (s === 'beginner' ? between(1, 3) : 0.3) : between(2, 7); q.lag = between(0.1, 0.5); } if (q.away) { delay(q, o, q.lag, 0.25); return s === 'beginner' ? {} : { left: !!o.right, right: !!o.left }; } const v = delay(q, o, q.lag, 0.25); if (s === 'beginner' && (t * 1.7 + k) % 1 < 0.16) { v.left = v.right = false; } return v; }
    return o;
  };
  const prog = () => (mode === 'haytractor' ? (st.ph === 'win' ? 1e6 : st.air ? 2e5 + Math.min(18, st.air.t) * 40 + (st.ph === 'top' ? 1e4 : 0) : st.T.x + (st.T.x > st.C.cliff + 900 ? 3e5 : 0)) : mode === 'pigherd' ? st.caught * 1e5 + (st.bal.filter(b => !b.on).length + st.C.folk.filter(f => f.seen).length) * 1e4 + Math.min(st.e[0].x, st.e[1].x) : st.leg * 1e5 + st.served * 1e3 + st.pump.k * 500 + (st.k || 0) * 1e6 + (st.king ? 2e6 + (st.king.f.r + st.king.f.y) * 1e5 : 0) + st.W.x);
  let best = -1e9, bestT = 0, tossT = toss || 0, falls = 0; const slow = [], out = [{ t: 0 }, { t: 0 }], gone = [], why = {}, NAME = ['Pip', 'Bo'];
  while (t < max && G.mode === 'play') {
    if (n % 2 === 0) { hints = []; M.hud(); for (const [k, key, s] of hints) { const id = key + '|' + s; let h = seen[k].get(id); if (!h || t - h.last > 0.12) seen[k].set(id, h = { t0: t, k: key, s, done: -9 }); h.last = t; } }
    P.step(DT); G.clock += DT; t += DT; n++; const g = prog(); if (g > best + 30) { best = g; bestT = t; } else if (t - bestT > 20) { slow.push(`${t.toFixed(0)} s: ${mode === 'haytractor' ? 'x ' + (st.T.x | 0) + ' ' + st.ph + (st.air ? ' king ' + st.air.o.filter(o => o.kind === 'king').map(o => [o.r | 0, o.x - st.C.eye | 0, o.y | 0, o.z.toFixed(1)]) + ' wagon ' + (st.W.x - st.C.eye | 0) + '/' + (st.W.y | 0) + ' on it ' + st.load.b.filter(b => b.kind === 'king').length + ' flying ' + st.fly.filter(b => b.kind === 'king').map(b => [b.x - st.C.eye | 0, b.y | 0, b.vx | 0, b.vy | 0, b.got | 0]) : '') : mode === 'pigherd' ? st.goal + ' ' + st.e.map(e => e.x | 0).join('/') + (PIG.now(st) ? ' pig ' + PIG.now(st).st + ' ' + (PIG.now(st).x | 0) : '') : st.phase + ' ' + st.leg + ' ' + st.e.map(e => e.x | 0).join('/')}`); bestT = t; }
    if ((st.falls || 0) > falls) { falls = st.falls; const w = st.fail ? st.fail.why + '@' + Math.round((st.T.x + 200) / 500) * 500 : '?'; why[w] = (why[w] || 0) + 1; }
    { const V = Cam.view(); G.players.forEach((p, k) => { const o = out[k], off = p.alive && !p.hide && (cx(p) < V.x || cx(p) > V.x + V.w || p.y + p.h < V.y || p.y > V.y + V.h); if (off) { if (!o.t) o.at = t; o.t += DT; } else { if (o.t > 0.8) gone.push(`${NAME[k]} ${o.t.toFixed(1)} s from ${o.at.toFixed(0)} s at ${cx(p) | 0}`); if (o.x !== undefined && o.up && p.alive && !(mode === 'haytractor' && (st.air || st.para || st.wipe > 0.5 || st.fail)) && Math.hypot(p.x - o.x, p.y - o.y) > 60) gone.push(`${NAME[k]} leapt ${Math.hypot(p.x - o.x, p.y - o.y) | 0} px at ${t.toFixed(1)} s, to ${cx(p) | 0}`); o.t = 0; } o.x = p.x; o.y = p.y; o.up = p.alive; }); }
    if (toss && mode === 'pigherd' && (tossT -= DT) <= 0 && st.phase === 'go' && !st.sl && !(st.tank && st.tank.on)) { tossT = toss * between(0.6, 1.4); const lo = PIG.back(st), hi = PIG.wall(st), g2 = PIG.now(st), a = Math.max(lo, g2 ? g2.a - 300 : st.e[0].x - 600), b = Math.min(hi, g2 ? g2.b + 60 : st.e[0].x + 600); if (b > a) { const x0 = between(a, b), x1 = clamp(x0 + between(-1, 1) * PIG.far(st), a, b); [x0, x1].forEach((x, k) => { const e = st.e[k], pl = st.plats.filter(q => !q.gone && x > q.x0 && x < q.x1 && q.kind !== 'stage' && q.kind !== 'step'); e.x = x; e.p = null; e.bx = null; e.on = 0; e.vy = 0; e.y = pl.length && R() < 0.5 ? pl[0].y - 4 : st.f(x) - 4; out[k].x = undefined; }); } }
  }
  HUD.prompt = was; CPU.filter = null; const res = G.results[i], v = M.medalValues(); return { ok: !!res, t: Math.round(t), medal: res && res.medal ? ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier] : '-', v: Object.entries(v).map(([k, x]) => k + ' ' + (x % 1 ? x.toFixed(2) : x)).join(' '), stats: M.stats(), falls, why, slow, gone, ev, errs: [...CPU.errs], more: mode === 'hotdog' ? 'fed ' + st.fed.join('/') : mode === 'haytractor' ? `lost ${st.lost} got ${st.got} bonks ${st.bonks || 0}` : '' };
}

(async () => {
  const modes = (args.find(a => !a.startsWith('--')) || 'haytractor,pigherd,hotdog').split(','), jobs = []; for (const mode of modes) for (const kind of opt('kinds', 'hints,late,sloppy,stroll,doze,beginner').split(',')) for (const who of opt('as', '0,1,both').split(',')) for (const seed of opt('seeds', '1').split(',')) jobs.push({ mode, who, kind, mate: opt('with', ''), seed: +seed, r: +opt('r', 0.25), max: +opt('max', 600), toss: +opt('toss', 0), log: flag('log') });
  const b = await chromium.launch(), all = jobs.length; let ok = 0, done = 0; const sum = {};
  const worker = async () => {
    const page = await b.newPage({ viewport: { width: 960, height: 540 } }), errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 300)));
    await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let r = gen(1); window.__seed = n => { r = gen(n >>> 0 || 1); }; Math.random = () => r(); window.requestAnimationFrame = () => 0; });
    await page.goto('file://' + path.join(root, 'index.html')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    for (let j; (j = jobs.shift());) {
      errs.length = 0; const q = await page.evaluate(play, j), bad = !q.ok || errs.length || q.errs.length; done++; if (!bad) ok++; const id = j.mode + ' ' + j.kind + ' ' + (j.who === 'both' ? 'both' : j.who === '0' ? 'Pip' : 'Bo'); (sum[id] = sum[id] || []).push(q);
      if (!flag('quiet') || bad || q.slow.length || q.gone.length) { console.log(`${id.padEnd(26)} s${String(j.seed).padEnd(3)} ${q.ok ? 'done ' : 'NOT DONE '}${q.t} s  ${q.medal.padEnd(6)} ${q.v} | ${q.more} | falls ${q.falls} ${JSON.stringify(q.why).replace(/"/g, '')}${errs.length ? ' ERR ' + errs[0] : ''}`); if (q.slow.length) console.log('     no headway: ' + q.slow.slice(0, 6).join('; ') + (q.slow.length > 6 ? ` (${q.slow.length} times)` : '')); if (q.gone.length) console.log('     ' + q.gone.slice(0, 5).join('; ')); if (flag('log')) console.log('     ' + q.ev.join(', ')); }
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, worker)); await b.close(); console.log(`${ok} of ${done} runs done without an error (${all} asked for)`); if (flag('sum')) for (const [k, L] of Object.entries(sum)) { const c = {}; L.forEach(q => { c[q.medal] = (c[q.medal] || 0) + 1; }); console.log(k.padEnd(26) + ` ${L.map(q => q.t).join(' ')} s, medals ${JSON.stringify(c).replace(/"/g, '')}, falls ${L.map(q => q.falls).join(' ')}`); }
})().catch(e => { console.error(e); process.exit(1); });
