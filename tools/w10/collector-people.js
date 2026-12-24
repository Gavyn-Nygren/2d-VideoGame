#!/usr/bin/env node
// 10-1 The Grand Collector, one player and the computer: the computer beside a simulated person who is not as quick, as
// clever or as patient as it is. The person knows the way (they use the level's own brain), but plays it in a style:
//   good     decides five to twelve times a second, not a hundred times, and stops for a moment now and then
//   slow     decides three to seven times a second, stops for one to three seconds all the time, walks in little taps
//   waits    looks around for eight seconds in every place, and later stops for four to seven seconds
//   wanders  walks off the wrong way for a second or two, jumps for no reason
//   rushes   never stands still: lets go of rings and levers after two seconds, runs on, comes back
//   swaps    always plays on the side of the computer: its rings, its end of the see-saw, its lever
//   mashes   presses jump and down all the time and turns round for no reason
//   lost     does nothing useful in a place until the computer or 20 seconds have told them what to do
//   chaos    presses anything at all for the first 25 seconds of every place, and has to get home from wherever that ends
//   mix      another style every 15 seconds
// Usage: node tools/w10/collector-people.js [--styles=good,slow] [--people=0,1] [--seeds=1,2] [--max=900] [--trace=1]
//                                           [--from=<room 0-5>] [--shots=<folder> --every=<seconds>] [--runs=10]
//   --runs=N   N whole runs one after the other, each with another style, seed and character; stops counting at a fault
// A line per run: how it ended, how long each place took, and every fault: nobody gets on for 45 s, somebody out of the
// picture for more than 3 s, the computer dithering on the spot or standing on the person, words like "undefined", errors.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const root = path.resolve(__dirname, '../..'), ALL = ['good', 'slow', 'waits', 'wanders', 'rushes', 'swaps', 'mashes', 'lost', 'chaos', 'mix'];
const styles = opt('styles', ALL.join(',')).split(','), people = opt('people', '0,1').split(',').map(Number), seeds = opt('seeds', '1').split(',').map(Number);
const max = +opt('max', 900), trace = +opt('trace', 0), from = +opt('from', 0), shots = opt('shots', ''), every = +opt('every', 10), runs = +opt('runs', 0);

const play = async ({ style, human, seed, max, trace, from, shots, every, n0 }) => {
  const P = window.__pipbo, code = '10-1', i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), DT = P.DT;
  if (!n0) {
    window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; window.__seed(seed * 7919 + human * 31 + style.length); G.manual = true; P.CPU.errs.clear(); P.CPU.filter = null; G.cpuOn = human ? [true, false] : [false, true]; document.documentElement.classList.add('solo');
    window.__inStep = true; delete G.results[i]; P.loadLevel(i); G.introT = 0; for (let r = 0; r < from; r++) nextRoom();
    const S = (window.__run = { n: 0, said: [], faults: [], rooms: [], t0: 0, room: G.room || 0, mark: '', markT: 0, off: [0, 0], flips: [], ride: 0, hs: {}, q: [0, {}], stop: 0, next: 4, way: 0, wdir: 0, wnext: 5, hold: 0, stT: 0, sub: 'good', subT: 0, words: new Set(), told: false, lines: [] });
    if (!window.__wrapped) { window.__wrapped = true; const w = FX.word; FX.word = function (s, ...a) { if (/undefined|NaN|null/.test(String(s))) window.__run.words.add(String(s)); return w.call(this, s, ...a); }; }
    window.__inStep = false;
    const C = MODES.collector; if (!C.__count) { C.__count = [0, 0]; for (const k of ['bonk', 'bird']) { const f = C[k]; C[k] = function (st, p, ...a) { const n = st.bonks, r = f.call(this, st, p, ...a); if (st.bonks > n) { const S = window.__run; S.by = S.by || {}; const w = st.r + (k === 'bird' ? ' fell' : ' ' + (a[2] || '')); (S.by[w] = S.by[w] || [0, 0])[p.id === S.human ? 0 : 1]++; } return r; }; } } S.human = human;
  }
  const S = window.__run, H = G.players[human], A = G.players[1 - human], brain = P.CPU.brains.collector, R = Math.random, fault = s => { if (S.faults.length < 12 && !S.faults.includes(s)) S.faults.push(s); };
  const lag = { good: 0.14, slow: 0.24, waits: 0.16, wanders: 0.16, rushes: 0.12, swaps: 0.14, mashes: 0.14, lost: 0.2, chaos: 0.14 }, until = shots ? S.n + Math.round(every / DT) : S.n + 3000;
  while (S.n < max / DT && S.n < until && G.mode === 'play') {
    window.__inStep = true; const t = S.n * DT, st = G.mst; S.n++; if ((G.room || 0) !== S.room) { S.rooms.push(Math.round(t - S.t0)); S.t0 = t; S.room = G.room || 0; S.hs = {}; S.q = [0, {}]; S.told = false; }
    if (style === 'mix' && t > S.subT) { S.subT = t + 15; S.sub = ['good', 'slow', 'waits', 'wanders', 'rushes', 'swaps', 'mashes', 'lost'][Math.floor(R() * 8)]; } const m = style === 'mix' ? S.sub : style, inRoom = t - S.t0;
    // a new decision only now and then: in between the keys stay as they are
    const hs = S.hs; if (m === 'swaps') { hs.side = 1 - human; hs.end = human ? -1 : 1; } else if (style !== 'swaps' && hs.side === undefined) hs.side = human;
    const free = st.holds && st.holds[1 - human] && st.b ? 1 - st.holds[1 - human].i : -1; if (free >= 0 && (m !== 'swaps' || inRoom > 40)) hs.side = free;
    let out = {}; try { out = brain.think(hs, H, A, DT, {}) || {}; } catch (e) { fault('the brain threw for the person: ' + e.message); } if (t >= S.q[0]) { if (st.v && st.v.ph === 'sneak') { const cx = H.x + H.w / 2, d = 540 - cx; out = { right: d > 5, left: d < -5, jump: Math.abs(d) < 70 && H.grounded || H.vy < 0 }; } S.q = [t + lag[m] * (0.6 + 0.8 * R()), out]; } out = Object.assign({}, S.q[1]);
    const bub = P.CPU.bubbles[A.id], said = bub && bub.t > 0 ? bub.text : ''; if (said && S.said[S.said.length - 1] !== said) S.said.push(said); if (said) S.told = true;
    if (m === 'chaos' && inRoom < 25) { if (!(S.cT > t)) { S.cT = t + 0.1 + R() * R() * 1.6; S.ck = { left: R() < 0.4, right: R() < 0.5, jump: R() < 0.4, down: R() < 0.12 }; } out = Object.assign({}, S.ck); }
    else if (S.stop > 0) { S.stop -= DT; out = {}; }
    else if (S.way > 0) { S.way -= DT; out = { left: S.wdir < 0, right: S.wdir > 0, jump: R() < 0.03 }; }
    else {
      S.next -= DT; if (S.next <= 0) { S.next = { good: 9, slow: 3, waits: 14, wanders: 4, rushes: 99, swaps: 9, mashes: 8, lost: 12, chaos: 9 }[m] * (0.6 + R() * 0.8); S.stop = { good: 0.4, slow: 1 + 2 * R(), waits: 4 + 3 * R(), wanders: 0.3, rushes: 0, swaps: 0.4, mashes: 0.3, lost: 2, chaos: 0.4 }[m]; }
      S.wnext -= DT; if (S.wnext <= 0) { S.wnext = { good: 20, slow: 14, waits: 20, wanders: 4, rushes: 7, swaps: 20, mashes: 5, lost: 9, chaos: 20 }[m] * (0.6 + R() * 0.8); S.way = { good: 0.3, slow: 0.5, waits: 0.5, wanders: 0.8 + R() * 1.4, rushes: 0.5, swaps: 0.3, mashes: 0.4, lost: 1.2, chaos: 0.3 }[m]; S.wdir = R() < 0.5 ? -1 : 1; }
      if (m === 'waits' && inRoom < 8 && !(S.room === 0 && st.v && st.v.ph === 'run')) out = {};
      if (m === 'lost' && !S.told && inRoom < 20) { S.lw = S.lw > t ? S.lw : (S.ld = [-1, 0, 1][Math.floor(R() * 3)], t + 0.5 + R()); out = { left: S.ld < 0, right: S.ld > 0, jump: R() < 0.02 }; }
      if (m === 'slow' && !out.jump && H.grounded && (S.n % 60) > 40) { out.left = out.right = false; }
      if (m === 'rushes' && st.holds && st.holds[human] && !st.holds[1 - human]) { S.hold += DT; if (S.hold > 2) { out.down = true; S.hold = 0; } }
      if (m === 'mashes') { if (S.mj > t) out.jump = true; else if (R() < 0.02) S.mj = t + 0.1 + R() * 0.2; if (R() < 0.0015) out.down = true; }
    }
    cpuApplyTo(H, out); P.step(DT); window.__inStep = false; if (shots) { G.clock += DT; for (const q of [HUD.title, HUD.line]) if (q) q.t += DT; if (S.n & 1) { for (const p of G.players) if (p.alive) P.heroAnim(p); P.updateParticles(DT * 2); } }
    // ---------- faults
    if (G.mode !== 'play') break; const s2 = G.mst, V = Cam.view(), best = s2.r === 2 ? (S.up = [Math.min(S.up ? S.up[0] : 1e9, H.y, A.y), Math.min(S.up ? S.up[1] : 1e9, Math.max(H.y, A.y))]).map(y => Math.round(y / 60)).join() : (S.up = null, ''), mark = [s2.r, s2.got.length, s2.v ? s2.v.ph + Math.round(Math.max(H.x, A.x) / 200) + (s2.v.ph === 'sneak' ? '' : Math.round(s2.v.fx / 200)) : '', s2.h ? s2.h.n + s2.h.ph[0] : '', best, s2.b ? s2.b.open : '', s2.c ? s2.c.n + s2.c.ph : '', s2.s ? s2.s.n + '/' + Math.round(s2.s.d / 900) : '', s2.e ? s2.e.ph + Math.round(s2.e.crank[0] * 9) + Math.round(s2.e.crank[1] * 9) : ''].join(' ');
    if (mark !== S.mark) { S.mark = mark; S.markT = t; } const h1 = s2.h ? s2.h.n : -1; if (h1 !== S.h1) { S.h1 = h1; S.h1T = t; } if (t - S.markT > 45) { fault(`${Math.round(t)} s: nobody gets on (${mark})`); S.markT = t; } if (s2.h && t - S.h1T > 60) { fault(`${Math.round(t)} s: his fists have not met for a minute`); S.h1T = t; }
    const taken = p => s2.birds.some(b => b.id === p.id) || (s2.v && s2.v.held && s2.v.held.id === p.id) || (s2.e && s2.e.out.some(o => o.id === p.id)) || s2.wipe || (s2.e && s2.e.ph !== 'suck') || (s2.c && s2.c.ph !== 'play') || (s2.s && s2.s.fall);
    for (const [k, p] of [[0, H], [1, A]]) { const cx = p.x + p.w / 2, out = cx < V.x - 6 || cx > V.x + V.w + 6 || p.y + p.h < V.y - 4 || p.y > V.y + V.h + 4; S.off[k] = out && !taken(p) ? S.off[k] + DT : 0; if (S.off[k] > 3) { fault(`${Math.round(t)} s, place ${s2.r}: ${k ? 'the computer' : 'the person'} is out of the picture for 3 s`); S.off[k] = -9; } if (!isFinite(p.x) || !isFinite(p.y)) fault('a hero is nowhere'); }
    const d = A.input.left ? -1 : A.input.right ? 1 : 0; if (d && d !== S.ad) { S.flips.push([t, A.x]); S.ad = d; } S.flips = S.flips.filter(f => t - f[0] < 2); if (S.flips.length > 14 && Math.max(...S.flips.map(f => f[1])) - Math.min(...S.flips.map(f => f[1])) < 24) { fault(`${Math.round(t)} s, place ${s2.r}: the computer dithers on the spot`); S.flips = []; }
    S.ride = A.onPartner && A.grounded && !A.tileGround && !A.onMover ? S.ride + DT : 0; if (S.ride > 1.5) { fault(`${Math.round(t)} s, place ${s2.r}: the computer stands on the person`); S.ride = -9; }
    if (trace && S.n % Math.round(trace / DT) === 0) { const w = q => `${Math.round(q.x + q.w / 2)},${Math.round(q.y + q.h)}${q.grounded ? 'g' : 'a'}`; const process_v = () => { const v = Cam.view(); return `[${Math.round(v.x)} ${Math.round(v.y)} ${Math.round(v.w)}] `; }, keys = q => ['left', 'right', 'jump', 'down'].map((k, i) => (q.input[k] ? 'LRJD'[i] : '')).join('').padEnd(2, '.'); S.lines.push(`${t.toFixed(2)} r${s2.r} ${process_v()}person ${w(H)} ${keys(H)} computer ${w(A)} ${keys(A)} ${s2.holds.map(h => (h ? h.i : '-')).join('')} ${mark} ${m !== style ? m : ''} ${said && '"' + said + '"'}`); }
  }
  const S2 = window.__run, over = G.mode !== 'play', res = G.results[i]; if (over) S2.rooms.push(Math.round(S2.n * DT - S2.t0)); for (const w of S2.words) fault('the words "' + w + '"'); for (const e of P.CPU.errs) fault('computer: ' + e);
  if (shots && G.mode === 'play') for (const d of [1 / 15, 1 / 15, 1 / 15, 1 / 60]) P.render(d); const lines = S2.lines; S2.lines = []; return { over: over || S2.n >= max / DT, clear: over && !!res, t: Math.round(S2.n * DT), room: G.room || 0, rooms: S2.rooms, faults: S2.faults, said: S2.said, bonks: G.mst && G.mst.bonks, by: S2.by || {}, medal: res && res.medal ? ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier] : '', lines };
};

(async () => {
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 200))); page.on('console', m => { if (m.type() === 'error' || /Lighting is off/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let seeded = gen(1); const other = gen(12345); window.__inStep = false; window.__seed = n => { seeded = gen((n >>> 0) || 1); }; Math.random = () => (window.__inStep ? seeded() : other()); });
  await page.goto('file://' + root + '/index.html?lumen=' + (shots ? 1 : 0)); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(() => { window.cpuApplyTo = (p, out) => cpuApply(p, out); });
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const list = runs ? Array.from({ length: runs }, (_, k) => ({ style: ALL[(k + seeds[0]) % ALL.length], human: k & 1, seed: seeds[0] * 100 + k })) : styles.flatMap(style => people.flatMap(human => seeds.map(seed => ({ style, human, seed })))); let good = 0, bad = 0;
  for (const q of list) {
    errors.length = 0; let r, n0 = 0, k = 0; do { r = await page.evaluate(`(${play})(${JSON.stringify(Object.assign({}, q, { max, trace, from, shots, every, n0 }))})`); n0 = 1; for (const l of r.lines) console.log('   ' + l); if (shots && !r.over) await page.screenshot({ path: path.join(shots, `${q.style}-${q.human}-${q.seed}-${String(++k).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); } while (!r.over);
    const faults = r.faults.concat(errors.map(e => 'error: ' + e)); if (!r.clear) faults.unshift('NOT finished, stuck in place ' + r.room); if (faults.length) bad++; else good++;
    console.log(`${q.style.padEnd(8)} seed ${String(q.seed).padEnd(4)} person is ${['Pip', 'Bo '][q.human]}  ${r.clear ? 'home in ' + r.t + ' s' : 'gave up at ' + r.t + ' s'} (${r.rooms.join(' + ')}), ${r.bonks} bonks ${r.medal}  ${faults.length ? 'FAULTS: ' + faults.join('; ') : 'no faults'}${process.argv.includes('--said') ? '\n     said: ' + r.said.join(' / ') : ''}${process.argv.includes('--bonks') ? '\n     bonks (person, computer): ' + Object.entries(r.by).map(([k, v]) => k + ' ' + v.join(',')).join('; ') : ''}`);
  }
  console.log(`${good} of ${list.length} runs without a fault`); await browser.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
