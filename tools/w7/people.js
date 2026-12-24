#!/usr/bin/env node
// World 7 with a person-like player beside the computer (1-player mode), start to end. The person knows the level (it asks the
// level's own brain what to do) but plays like people do:
//   good    sees things a little late, rests now and then
//   slow    late, stops to look for 1 to 4 s every few seconds
//   wait    puts the keys down for 8 to 40 s again and again
//   wander  walks off the wrong way, jumps and presses the action for nothing
//   rush    never waits: runs on and jumps whenever it should stand still
//   crowd   likes to stand where the computer stands, or on its head
//   lost    goes off the wrong way for 4 to 14 s and hops about there
//   chaos   a small child at the keys: a third of the time any keys at all (not in 'all')
// What it prints: how the level ended, seconds, falls, and everything that would be a bug to a person:
//   STUCK   nothing got further for a long time although the person was playing (--stuck=45 seconds)
//   push    the computer ran against something for more than 3 s
//   dither  the computer turned round and round on one spot for more than 3 s
//   gone    somebody was away (fallen) for more than 6 s
//   ERR     an error of the page or of a brain
// Usage: node tools/w7/people.js 7-1[,7-2,7-3,7-4] [good,slow,...|all] [--seeds=1,2] [--me=0|1|both] [--max=900] [--jobs=3]
//        [--skill=easy|normal|hard] (7-4: the opponent) [--trace=S] [--from=s --to=s] (where both are, every S seconds)
//        [--shots=dir --at=20,31.5] (pictures at those seconds, one run) [--stuck=45] [--quiet]
//        [--draw=0.25] (the picture is really drawn, small, every so many seconds of the game: finds errors of the drawing, and rules
//        that wrongly depend on what was drawn)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const plain = args.filter(a => !a.startsWith('--')), ALL = ['good', 'slow', 'wait', 'wander', 'rush', 'crowd'];
const codes = (plain[0] || '7-1').split(','), kinds = !plain[1] || plain[1] === 'all' ? ALL : plain[1].split(','), seeds = opt('seeds', '1').split(',').map(Number), who = opt('me', 'both'), max = +opt('max', 900);
const skill = opt('skill', 'normal'), trace = +opt('trace', 0), from = +opt('from', 0), to = +opt('to', 1e9), shots = opt('shots', ''), at = opt('at', '').split(',').filter(Boolean).map(Number), stuck = +opt('stuck', 45), quiet = args.includes('--quiet'), draw = +opt('draw', 0);

// runs in the page
function start({ code, kind, seed, me, skill, stuck, draw }) {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
  let s0 = (seed * 7919 + me * 31) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
  let r1 = (seed * 104729 + me * 977 + kind.length * 13) >>> 0 || 1; const R = () => { r1 ^= r1 << 13; r1 >>>= 0; r1 ^= r1 >> 17; r1 ^= r1 << 5; r1 >>>= 0; return r1 / 4294967296; };
  const P = window.__pipbo, G = P.G, K = Object.assign({ lag: 0.18, rest: 0.05, long: 0, odd: 0, silly: 0, rush: 0, crowd: 0 }, {
    good: { rest: 0.08 }, slow: { lag: 0.4, rest: 0.22, len: 3 }, wait: { rest: 0.1, long: 0.035 }, wander: { rest: 0.08, odd: 0.13, silly: 0.35 }, rush: { rest: 0, rush: 0.7, silly: 0.15 }, crowd: { rest: 0.06, crowd: 0.07 }, lost: { rest: 0.06, odd: 0.05, far: 9 }, chaos: { rest: 0.05, chaos: 0.3 },
  }[kind]);
  const M = { rest: 0, odd: 0, dir: 0, hop: false, still: 0, rush: 0, crowd: 0, calm: 0, own: {} }, log = window.__log = { notes: [], best: '', bestT: 0, gap: 0, gapAt: 0, gapWhat: '', idle: 0, push: 0, turns: [], gone: [0, 0], falls: [0, 0], says: {}, rests: 0 };
  // nobody makes the same mistake for ever: the longer they are at one spot, the more they pay attention
  const again = () => 0.6 ** (M.tries && M.tries.f === log.best ? M.tries.n : 0), fool = (n = 1) => { M.tries = { f: log.best, n: n + (M.tries && M.tries.f === log.best ? M.tries.n : 0) }; };
  const cx = q => q.x + q.w / 2, note = (k, extra) => { const [a, b] = G.players; log.notes.push(`${k} at ${G.time.toFixed(0)} s (Pip ${cx(a).toFixed(0)},${(a.y + a.h).toFixed(0)} Bo ${cx(b).toFixed(0)},${(b.y + b.h).toFixed(0)})${extra ? ' ' + extra : ''}`); };
  // the person: what the level's brain would press, spoilt the human way
  const person = (p, o, dt) => {
    const brain = P.CPU.brains[G.level.def.mode], bub = P.CPU.bubbles[p.id], info = Object.assign(cpuInfo(p), { partnerCpu: window.__plan, partnerIdle: 0, skill: 1 }); let out = {};
    try { out = brain.think(M.own, p, o, dt, info) || {}; } catch (e) { if (!log.brainErr) { log.brainErr = 1; note('person brain ' + e.message); } } P.CPU.bubbles[p.id] = bub;
    out = Object.assign({}, out); const any = out.left || out.right || out.jump || out.act || out.down || out.up; M.quiet = any ? 0 : (M.quiet || 0) + dt; if (M.quiet > 0.5 && !(M.calm > 0)) M.calm = K.lag * (0.6 + R()); if (M.calm > 0) { if (any) M.go = 1; if (out.act) M.late = 'act'; if (out.jump) M.late = 'jump'; if (M.go) M.calm -= dt; out = {}; if (M.calm <= 0) { M.go = 0; if (M.late) out[M.late] = true; M.late = ''; } } // (after standing still: a moment until the fingers move)
    const ground = p.grounded || !p.alive || G.level.def.mode === 'bumper';
    if (M.rest > 0) { M.rest -= dt; log.rests += dt; return {}; }
    if (ground && R() < K.rest * dt) { M.rest = 0.6 + R() * (K.len || 1.6); return {}; } if (ground && R() < K.long * dt) { M.rest = 8 + R() ** 2 * 32; return {}; } // (more than 30 s: the computer waits too)
    if (K.chaos) { if (!(M.mad > 0)) { M.mad = 0.2 + R() * 1.4; M.keys = R() < K.chaos * again() && (fool(0.12), 1) ? { left: R() < 0.4, right: R() < 0.45, jump: R() < 0.4, act: R() < 0.25, down: R() < 0.15, up: R() < 0.15 } : null; } M.mad -= dt; if (M.keys) return Object.assign({}, M.keys); }
    if (M.odd > 0) { M.odd -= dt; return { left: M.dir < 0, right: M.dir > 0, jump: M.hop }; } if (ground && R() < K.odd * again() * dt) { fool(); M.odd = 0.5 + R() * 1.8 + (K.far ? 3 + R() * K.far : 0); M.dir = R() < 0.5 ? -1 : 1; M.hop = R() < 0.4; }
    if (R() < K.silly * dt) out.jump = true; if (R() < K.silly * 0.6 * dt) out.act = true;
    // stands about: the impatient one goes on anyway
    const doing = out.left || out.right || out.jump || out.act || out.down || out.up; M.still = doing ? 0 : M.still + dt; if (M.rush > 0) { M.rush -= dt; return { right: M.dir > 0, left: M.dir < 0, jump: M.hop && G.time % 0.5 < 0.25, act: M.press }; }
    if (M.still > 0.5 && R() < K.rush * again() * dt) { fool();
      M.rush = 0.6 + R() * 1.6; M.dir = R() < 0.75 ? 1 : -1; M.hop = R() < 0.6; M.press = R() < 0.3; }
    if (M.crowd > 0) { M.crowd -= dt; const d = cx(o) - cx(p); return { left: d < -5, right: d > 5, jump: Math.abs(d) < 60 && G.time % 0.7 < 0.3 }; } if (ground && o.alive && Math.abs(cx(o) - cx(p)) < 400 && R() < K.crowd * dt) M.crowd = 2 + R() * 5;
    return out;
  };
  // how far the level is: it only has to change
  const far = { cannon: st => [st.stop, st.phase, st.phase === 'fight' ? st.keep && st.stop === 4 ? st.keep.left : st.flags.filter(f => f.stop === st.stop && !f.down).length + ',' + st.bridge.cut + ',' + (st.door ? st.door.hp : '') : '', st.phase === 'walk' ? Math.round(st.tor.x / 300) : ''].join('|'),
    seesaw: st => { const f = G.players.map(q => q.alive ? cx(q) > 1914 || q.y < 420 ? 'r' + Math.round(cx(q) / 600) : 'h' + Math.round((q.y + q.h) / 330) : 'x'); (M.hi = M.hi || [0, 0]).forEach((v, k) => { const q = G.players[k], s = !q.alive ? v : cx(q) > 1914 ? 100 + Math.floor(cx(q) / 500) : Math.floor((93 * 30 - q.y - q.h) / 200); M.hi[k] = Math.max(v, s); }); return [M.hi, st.wts.map(w => w.lever.on ? 1 : 0), st.bells.map(b => b.rung ? 1 : 0), st.gb && st.gb.state, st.done > 0].join('|'); },
    moonvault: st => { (M.hi = M.hi || [0, 0]).forEach((v, k) => { const q = G.players[k]; M.hi[k] = Math.max(v, st.part === 'vault' ? Math.floor(cx(q) / 240) : 0); }); return [st.part, Object.keys(st.doors), M.hi, st.locks && st.locks.map(l => l.done ? 1 : 0), st.ball ? Math.floor(st.ball.x / 1000) : ''].join('|'); },
    bumper: st => (G.match ? [G.match.round, G.match.wins, G.match.phase].join('|') : '') + Math.floor(G.time / 30) }[P.LEVELS.find((l, i) => P.levelCode(i) === code).mode];
  G.manual = true; P.K3D.noRender = true; G.cpuOn = [me !== 0, me !== 1]; P.CPU.skillOf = [skill, skill]; window.__plan = R() < 0.5; P.CPU.errs.clear(); const idx = P.LEVELS.findIndex((l, i) => P.levelCode(i) === code); delete G.results[idx]; P.loadLevel(idx);
  const say = P.CPU.bubbles;
  window.__go = (until, trace, a, b) => {
    const dt = P.DT, lines = [];
    for (; window.__t < until && G.mode === 'play';) {
      const p = G.players[me], o = G.players[1 - me], was = p.alive, wasO = o.alive; cpuApply(p, person(p, o, dt)); P.step(dt); G.clock += dt; window.__t += dt; const t = window.__t; if (draw && Math.floor(t / draw) !== Math.floor((t - dt) / draw)) render(1 / 60); const i = o.input, away = P.CPU.idle[me] > 30;
      if (was && !p.alive) log.falls[me]++; if (wasO && !o.alive) log.falls[1 - me]++; G.players.forEach((q, k) => { log.gone[k] = q.alive || G.level.def.mode === 'bumper' ? 0 : log.gone[k] + dt; if (log.gone[k] > 6 && log.gone[k] - dt <= 6) note('gone', k ? 'Bo' : 'Pip'); });
      const f = far(G.mst); if (f !== log.best) { const g = t - log.bestT - log.idle; if (g > log.gap) { log.gap = g; log.gapAt = log.bestT; log.gapWhat = log.best; } log.best = f; log.bestT = t; log.idle = 0; log.told = 0; } else if (M.rest > 0) log.idle += dt; else if (t - log.bestT - log.idle > stuck && !log.told) { log.told = 1; note('STUCK', f + (say[1 - me] && say[1 - me].t > 0 ? ' says "' + say[1 - me].text + '"' : '')); }
      const b0 = say[1 - me]; if (b0 && b0.t > 0 && b0 !== log.b0) { log.b0 = b0; log.says[b0.text] = (log.says[b0.text] || 0) + 1; }
      const d = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (G.level.def.mode !== 'bumper' && o.alive && !away) { if (d && o.grounded && Math.abs(o.x - (log.px || 0) - (o.onMover ? o.onMover.dx || 0 : 0)) < 0.05 && !(o.stun > 0)) { log.push += dt; if (log.push > 3 && log.push - dt <= 3) note('push', (d > 0 ? 'right ' : 'left ') + f); } else log.push = 0; log.px = o.x; if (d && log.ld && d !== log.ld) { log.turns.push([t, o.x, o.y]); } if (d) log.ld = d; while (log.turns.length && log.turns[0][0] < t - 3) log.turns.shift(); if (log.turns.length > 14 && Math.abs(log.turns[0][1] - o.x) < 40 && Math.abs(log.turns[0][2] - o.y) < 50) { if (!(log.dith > t - 15)) { log.dith = t; note('dither', f); } } }
      if (trace && t >= a && t <= b && Math.floor(t / trace) !== Math.floor((t - dt) / trace)) { const w = q => `${Math.round(cx(q))},${Math.round(q.y + q.h)}${q.grounded ? 'g' : 'a'}${q.alive ? '' : 'X'} ${['left', 'right', 'up', 'down', 'jump', 'act'].filter(k => q.input[k]).map(k => k[0]).join('')}`; lines.push(`${t.toFixed(1)}s  Pip ${w(G.players[0])}  Bo ${w(G.players[1])}  ${f}${b0 && b0.t > 0 ? ' "' + b0.text + '"' : ''}`); }
    }
    return { mode: G.mode, t: window.__t, lines };
  };
  window.__t = 0; window.__end = () => { const r = G.results[idx], [a, b] = G.players; return { log: { notes: log.notes, gap: log.gap, gapAt: log.gapAt, gapWhat: log.gapWhat, falls: log.falls, says: log.says, rests: log.rests }, errs: [...P.CPU.errs], res: r ? { kind: r.kind, time: r.time, falls: r.falls, winner: r.winner, rounds: r.rounds, medal: r.medal && ['none', 'Bronze', 'Silver', 'Gold'][r.medal.tier] } : null, at: `Pip ${cx(a).toFixed(0)},${(a.y + a.h).toFixed(0)} Bo ${cx(b).toFixed(0)},${(b.y + b.h).toFixed(0)} ${log.best}` }; };
  window.__draw = () => { for (let i = 0; i < 2; i++) render(P.DT); return canvas.toDataURL('image/jpeg', 0.9); };
}

(async () => {
  const browser = await chromium.launch(), all = [];
  const run = async (code, kind, seed, me) => {
    const page = await browser.newPage({ viewport: draw ? { width: 640, height: 360 } : { width: 1280, height: 720 } }), errs = [], t0 = Date.now(); page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error' || /Lighting is off|not defined/.test(m.text())) errs.push(m.text().slice(0, 300)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(start, { code, kind, seed, me, skill, stuck, draw });
    const name = `${code} ${kind.padEnd(6)} ${me ? 'Bo ' : 'Pip'} s${String(seed).padEnd(3)}`;
    if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const s of at) { const d = await page.evaluate(s => { window.__go(s, 0); return window.__draw(); }, s); fs.writeFileSync(path.join(shots, `${code}-${kind}-${me}-s${seed}-${s}.jpg`), Buffer.from(d.split(',')[1], 'base64')); } }
    let r; for (let s = 15; s <= max; s += 15) { r = await page.evaluate(([s, tr, a, b]) => window.__go(s, tr, a, b), [s, trace, from, to]); if (r.lines.length) console.log(r.lines.join('\n')); if (r.mode !== 'play' || trace && s > to) break; }
    const e = await page.evaluate(() => window.__end()), bad = e.log.notes.filter(n => /^(STUCK|gone|person)/.test(n)).length + errs.length + e.errs.length + (e.res ? 0 : 1); all.push({ code, kind, seed, me, r, e, errs, bad });
    console.log(`${name} ${e.res ? e.res.kind === 'versus' ? `over, ${e.res.winner === me ? 'person' : e.res.winner < 0 ? 'nobody' : 'computer'} wins ${e.res.rounds.join('-')}` : `done, falls ${e.log.falls.join('+')}, ${e.res.medal}` : 'NOT DONE ' + e.at} ${r.t.toFixed(0)} s (rests ${e.log.rests.toFixed(0)}) | longest wait ${e.log.gap.toFixed(0)} s from ${e.log.gapAt.toFixed(0)} s (${e.log.gapWhat})${errs.length || e.errs.length ? ' ERR ' + e.errs.join(',') + ' ' + errs.slice(0, 2).join(' | ') : ''} [${((Date.now() - t0) / 1000).toFixed(0)} s]${quiet ? '' : e.log.notes.map(n => '\n      ' + n).join('') + (Object.keys(e.log.says).length ? '\n      says: ' + Object.entries(e.log.says).map(([k, v]) => `"${k}" ${v}x`).join(', ') : '')}`);
    await page.close();
  };
  const jobs = codes.flatMap(c => seeds.flatMap(s => kinds.flatMap(k => (who === 'both' ? [0, 1] : [+who]).map(m => [c, k, s, m])))), work = async () => { while (jobs.length) await run(...jobs.shift()); };
  await Promise.all(Array.from({ length: +opt('jobs', 3) }, work)); await browser.close(); for (const c of codes) { const q = all.filter(a => a.code === c); console.log(`--- ${c}: ${q.filter(a => a.e.res).length}/${q.length} finished, ${q.filter(a => !a.bad).length} without a fault`); }
})().catch(e => { console.error(e); process.exit(1); });
