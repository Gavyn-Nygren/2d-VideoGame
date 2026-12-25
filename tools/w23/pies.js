#!/usr/bin/env node
// 23-4 Pie-Eating Contest with one person against the computer (made from tools/w4/people.js), the way a person meets it: the page over http, the level opened from the
// menus (loading screen, ready card), real key presses, a whole match to the result card. The game's clock is stepped here,
// so a match takes seconds. Kinds of people:
//   steady   plays well, sees everything 0.1 s late, rests now and then
//   fair     plays as well as most people do (not among the kinds of "all")
//   slow     0.3 s late, stops to look for 1 to 3 s
//   wander   strolls off to anywhere for seconds at a time, hops for nothing
//   rush     always straight at the opponent, hammering the action key
//   camper   sits in one spot with its face in whatever is there, up to the last breath
//   newbie   tries every key for the first 15 s, then plays slowly, with odd presses in between
//   masher   presses keys at random from start to end
//   away     steady, but leaves the keyboard for 15 to 40 s once, and pauses once
//   holder   holds one or two keys down for 6 to 20 s at a time, then others
//   chaos    long presses of everything at once, up to 4 s each
//   leech    walks at the computer all the time and leans on it, never hits
//   stander  goes to stand right in the computer's way and stays there, again and again
//   late     sees everything 0.6 s late
//   idle     touches nothing from start to end
// It fails a run on: any error or warning in the console, a player outside the map, inside a wall or gone for too long, a
// computer that pushes against something, trembles or stands about for seconds, a phase that never ends, a match without a
// result, a rematch that does not start afresh, and the level's own rules in RULES below.
// Usage: node tools/w23/pies.js 23-4 [kinds|all] [--seeds=1,2] [--skill=easy|normal|hard|mix] [--who=0|1|mix]
//        [--draw=30]     draw every 30th frame (0: never)   [--light] with the light on
//        [--shots=dir --every=6]   a picture every 6 seconds of play, and of the result card
//        [--film]   with "trembles": the computer's last second, frame by frame (time:x/speed, keys, ^ in the air)
//        [--jobs=3] [--quiet] [--again=1] (how many of the runs go on into a rematch: 1 all, 0 none)
//        [--quick --reps=6]   no pictures, no loading screen, no painters, and 6 matches one after another on each page: about
//                    100 matches a minute and a half on 4 cores. For finding what goes wrong once in 50 matches. (The runs that
//                    count before a release are the whole ones, without --quick.)
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, flag = k => args.includes('--' + k);
const words = args.filter(a => !a.startsWith('--')), KINDS = ['steady', 'slow', 'wander', 'rush', 'camper', 'newbie', 'masher', 'away', 'holder', 'chaos', 'leech', 'stander', 'late', 'idle'];
const codes = (words[0] || '23-4').split(','), kinds = !words[1] || words[1] === 'all' ? KINDS : words[1].split(',');
const seeds = opt('seeds', '1').split(',').map(Number), skill = opt('skill', 'mix'), who = opt('who', 'mix'), draw = +opt('draw', 30), shots = opt('shots', ''), every = +opt('every', 6), again = +opt('again', 0.5), pre = opt('pre', ''), quick = flag('quick'), reps = quick ? +opt('reps', 6) : 1; let played = 0; const score = {}, rate = {}, acts = {}, ACTS = ['dunk', 'storm', 'giant', 'ride', 'tower', 'last'];
const root = path.resolve(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

// ---------- in the page: the clock, the person, the watchers ----------
function inPage({ code, kind, seed, skill, who, draw, every, quick }) {
  const P = window.__pipbo, G = P.G, CPU = P.CPU, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), def = P.LEVELS[i], T = P.T;
  let s0 = (seed * 7919 + code.charCodeAt(2) * 131) >>> 0 || 1; const rnd = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
  Math.random = rnd; const between = (a, b) => a + rnd() * (b - a), one = l => l[Math.floor(rnd() * l.length)];
  const bugs = [], log = [], bug = (what, more = '') => { const k = what.replace(/[\d.]+/g, '#'); if (bugs.filter(b => b.k === k).length < 2) bugs.push({ k, t: +G.time.toFixed(1), round: G.match ? G.match.round : 0, what, more }); };
  P.cpuSetCfg('players', 1); P.cpuSetCfg('human', who); P.cpuSetCfg('skill', skill); P.Sfx.muted = true;
  const me = () => G.players[who], cpu = () => G.players[1 - who], B = P.BIND[who], CODE = { left: B.left[0], right: B.right[0], jump: B.jump[0], down: B.down[0], act: B.act[0] };
  const down = new Set(), key = (c, on) => { if (on === down.has(c)) return; if (on) down.add(c); else down.delete(c); window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, key: c, bubbles: true, cancelable: true })); };
  const tap = c => { key(c, true); key(c, false); }, letGo = () => { for (const c of [...down]) key(c, false); };
  // ----- the clock: the game's own frame(), called by us (the picture is only painted now and then)
  let now = performance.now(), n = 0; const fps = [60, 60, 60, 30, 120, 45][seed % 6], paint = quick ? () => {} : render; const real = performance.now.bind(performance); performance.now = () => now; window.requestAnimationFrame = () => 1;
  render = dt => { if (Loading.on ? n % 4 === 0 : G.mode === 'ready' ? n % 40 === 0 : G.mode !== 'play' || (draw && n % draw === 0)) paint(dt); };
  // (without a graphics chip the painters wait for the page all the time: give them longer than a real page would)
  const fail = Painters.fail; Painters.fail = function (why) { if (why !== 'no answer') { fail.call(this, why); return; } this._from = now; for (const h of this.hands) h.at = now; };
  let r0 = real(); // (the real clock runs the loading screen: the painters work in real time)
  const tick = () => { n++; const r = real(); now += Loading.on ? r - r0 : 1000 / fps * (rnd() < 0.004 ? 5 : 1); r0 = r; frame(now); };

  // ----- the person
  // (the people have numbers of their own, so that a change to Easy, Normal or Hard doesn't change them too)
  const WELL = { stop: 0.12, sd: 0.03, go: 0.8, forget: 0.006, aim: 8, late: 0.03, miss: 0.03, spit: 2.6, duck: 0.8, lean: 0.09, calm: 0.16, think: 0.18, rest: 0 };
  const FAIR = { stop: 0.32, sd: 0.08, go: 0.95, forget: 0.05, aim: 24, late: 0.12, miss: 0.22, spit: 0.6, duck: 0.35, lean: 0.14, calm: 0.13, think: 0.4, rest: 0.7 },
    NEW = { stop: 0.62, sd: 0.12, go: 0.99, forget: 0.16, aim: 44, late: 0.26, miss: 0.52, spit: 0.18, duck: 0, lean: 0.21, calm: 0.08, think: 1, rest: 3.4 };
  const K = { steady: { sk: WELL, lag: 0.12, rest: 0.12, r: [0.3, 1.2] }, fair: { sk: FAIR, lag: 0.12, rest: 0.1, r: [0.3, 1.2] }, slow: { sk: FAIR, lag: 0.3, rest: 0.35, r: [1, 3] }, wander: { sk: FAIR, lag: 0.2, rest: 0.05, r: [0.5, 2], roam: 0.3 }, rush: { sk: WELL, lag: 0.12, rest: 0, r: [0, 0] },
    camper: { sk: FAIR, lag: 0.15, rest: 0, r: [0, 0] }, newbie: { sk: NEW, lag: 0.3, rest: 0.1, r: [0.5, 2], odd: 0.2 }, masher: { sk: 0, lag: 0, rest: 0, r: [0, 0] }, away: { sk: FAIR, lag: 0.15, rest: 0.04, r: [0.3, 1] }, late: { sk: FAIR, lag: 0.6, rest: 0.05, r: [0.3, 1.2] } }[kind] || { sk: 0, lag: 0, rest: 0, r: [0, 0] }, NOBRAIN = ['masher', 'holder', 'chaos', 'leech', 'stander', 'idle'].includes(kind);
  const own = {}, Q = [], M = { rest: 0, roam: 0, rd: 0, hold: {}, gone: 0, goneAt: between(12, 45), pauseAt: between(8, 30), spot: null, hit: 0, last: {} };
  const brain = CPU.brains[P.cpuBrainKey(def)];
  // keys held for a while each, in any mixture
  const mash = (dt, some) => { const o = {}; for (const k of ['left', 'right', 'jump', 'down', 'act']) { M.hold[k] = (M.hold[k] || -between(0, 1.5)) - Math.sign(M.hold[k] || -1) * dt; if (Math.abs(M.hold[k]) < dt * 1.01) M.hold[k] = M.hold[k] > 0 ? -between(0.05, some) : between(0.05, rnd() < 0.2 ? 2.5 : 0.7); o[k] = M.hold[k] > 0; } return o; };
  const think = dt => {
    const p = me(), o = cpu(), info = Object.assign(cpuInfo(p), { skill: K.sk }); let w = {}; if (!NOBRAIN) { w = brain.think(own, p, o, dt, info) || {}; CPU.bubbles[who] = null; }
    const v = {}; for (const k in CODE) v[k] = w[k] === 'tap' ? !(M.tapped && M.tapped[k]) : !!w[k]; M.tapped = v; if (!NOBRAIN) CPU.last[who] = v; // (its brain asks which keys were down)
    // only the hits come late: with every key late it missed each take-off by a step, walked to and fro in front of it and
    // hardly ever got up a hill
    // (somebody who sees things late has learnt to open the mouth earlier)
    if (!NOBRAIN && G.mst.R.k === 'storm' && G.match.phase === 'live') { const E = G.mst.e[p.id]; if (G.mst.fl.some(f => !f.bad && f.T - f.t < 0.3 + K.lag && Math.abs(f.x - E.x) < 80)) v.act = true; }
    Q.push([G.time, v.act]); while (Q.length > 1 && Q[1][0] <= G.time - K.lag) Q.shift(); return Object.assign({}, v, { act: Q[0][1] });
  };
  const person = dt => {
    const p = me(), o = cpu(), live = G.match && G.match.phase === 'live', st = G.mst;
    if (kind === 'masher') return mash(dt, 1.2);
    if (kind === 'chaos') return mash(dt, 4);
    if (kind === 'idle') { M.gone = 1; return {}; }
    if (kind === 'holder') { if ((M.keysT = (M.keysT || 0) - dt) <= 0) { M.keysT = between(6, 20); M.keys = one([['left'], ['right'], ['jump'], ['down'], ['act'], ['left', 'act'], ['right', 'act'], ['left', 'jump'], ['right', 'jump'], ['jump', 'act'], ['down', 'act']]); } const v = {}; for (const k of M.keys) v[k] = true; return v; }
    if (kind === 'leech') { const d = o.x - p.x; return { left: d < -1, right: d > 1, jump: o.y < p.y - 24 && G.time % 0.7 < 0.4 || Math.abs(p.vx) < 5 && Math.abs(d) > 40 && G.time % 0.9 < 0.4 }; }
    if (kind === 'stander') { if ((M.standT = (M.standT || 0) - dt) <= 0) { M.standT = between(3, 9); M.standX = o.x + (cpu().input.left ? -1 : 1) * between(26, 70); } const d = M.standX - p.x, go = Math.abs(d) > 8 && M.standT > 1.5; return { left: go && d < 0, right: go && d > 0, jump: go && Math.abs(p.vx) < 5 && G.time % 0.7 < 0.35 }; }
    let v = think(dt); if (!live) { M.spot = null; M.roam = 0; return rnd() < 0.5 ? {} : v; }
    if (kind === 'away') { if (M.gone > 0) { M.gone -= dt; return {}; } if (G.time > M.goneAt && !M.left) { M.left = true; M.gone = between(15, 40); log.push('left at ' + G.time.toFixed(0)); } if (G.time > M.pauseAt && !M.paused) { M.paused = true; letGo(); tap('Escape'); if (G.mode !== 'paused') bug('Escape did not pause'); const t0 = G.time; for (let k = 0; k < 150; k++) tick(); if (G.time !== t0) bug('time went on in the pause'); tap('Escape'); if (G.mode !== 'play') bug('Escape did not go on after the pause', G.mode); } }
    if (kind === 'newbie' && G.time < 15) return mash(dt, 1.8);
    if (M.rest > 0) { M.rest -= dt; return {}; } if (rnd() < K.rest * dt) M.rest = between(...K.r);
    if (K.odd && rnd() < K.odd * dt) { M.odd = between(0.2, 0.9); M.oddK = one(['left', 'right', 'jump', 'down', 'act']); } if (M.odd > 0) { M.odd -= dt; return { [M.oddK]: true }; }
    if (K.roam) { if (M.roam <= 0 && rnd() < K.roam * dt) { M.roam = between(1, 4); M.rd = rnd() < 0.5 ? -1 : 1; } if (M.roam > 0) { M.roam -= dt; if (rnd() < 0.5 * dt) M.rd = -M.rd; return { left: M.rd < 0, right: M.rd > 0, jump: rnd() < 0.7 ? M.last.jump && rnd() < 0.96 : rnd() < 0.05, act: rnd() < 0.02 }; } }
    if (kind === 'rush') { const d = o.x - p.x; M.hit -= dt; if (M.hit < -0.12) M.hit = between(0.08, 0.3); return { left: d < -6, right: d > 6, jump: G.time % 0.6 < 0.3, act: M.hit > 0 }; }
    if (kind === 'camper') { const E = st.e[p.id]; if (E.air < 0.06) M.up = true; if (E.air > 0.9) M.up = false; return { act: !M.up, left: v.left && st.R.k === 'tower', right: v.right && st.R.k === 'tower' }; }
    return v;
  };

  // ----- the watchers
  const W0 = { still: 0, from: null, push: 0, px: 0, pushD: 0, flips: [], dir: 0, dead: [0, 0], wall: [0, 0], phase: '', pt: 0, out: [0, 0] }, count = { live: 0, moved: 0, mine: 0, acts: 0, was: false };
  const solidAt = (x, y) => { const g = G.level.grid, c = g[Math.floor(y / T)]; return !!c && (c[Math.floor(x / T)] === '%' || c[Math.floor(x / T)] === '#'); };
  const RULES = {
    pieeat(st, m, dt) {
      const w = RULES, P0 = PIE; for (const E of st.e) { const k = E.k, name = k === who ? 'the person' : 'the computer'; for (const f of ['x', 'y', 'v', 'pts', 'air', 'dk', 'am', 'look']) if (!isFinite(E[f])) bug(`${name}: ${f} is not a number`); if (E.x < E.lo - 1 || E.x > E.hi + 1) bug(`${name} is off its place`, `${E.x | 0}`); if (E.pts > 1200 || E.pts < 0) bug('points out of range', E.pts); if (E.cream.length > 15) bug('too much on a face', E.cream.length); w['st' + k] = E.stun > 0 ? (w['st' + k] || 0) + dt : 0; if (w['st' + k] > 4) { w['st' + k] = -99; bug(`${name} is dizzy for 4 s`, st.R.k); } }
      for (const q of st.pies) { if (!isFinite(q.x + q.left) || q.left > 1.001) bug('a pie went wrong', `${q.kind} ${q.x} ${q.left}`); for (const h of q.h) if (!isFinite(h) || h < 0) { bug('a hole in the numbers of a pie', q.kind); break; } } if (st.pies.length > 12 || st.toys.length > 40 || st.fl.length > 8) bug('too many things', `${st.pies.length} ${st.toys.length} ${st.fl.length}`);
      // the computer must get somewhere: points, or a tower that stands
      // (--film: its last 17 s, four looks a second: time:x, keys, how deep, dizzy or not, the pie it is after, where the person is)
      const C0 = st.e[1 - who], S0 = CPU.st[1 - who] || {}, I0 = cpu().input; if (window.__film && (w.fT = (w.fT || 0) - dt) <= 0) { w.fT = 0.1; (w.fl = w.fl || []).push(`${G.time.toFixed(1)}:${C0.x | 0}${I0.left ? 'L' : ''}${I0.right ? 'R' : ''}${I0.act ? 'a' : ''}${C0.dk > 0.5 ? '_' : ''}${C0.stun > 0 ? '*' + C0.how : ''}${S0.q ? '>' + S0.q.kind + '@' + (S0.q.x | 0) : ''}${S0.f ? '>>' + S0.f.kind + '@' + (S0.f.x | 0) : ''}/${st.e[who].x | 0}`); w.fl = w.fl.slice(-170); }
      const seen = n => window.__film ? ' FILM ' + w.fl.slice(-n).join(' ') : '';
      const C = st.e[1 - who]; if (w.R !== st.R) { w.R = st.R; w.gT = 0; w.g = C.pts; w.turns = []; w.dir = 0; } const got = C.pts + (C.tw ? C.tw.bite : 0) + (st.R.k === 'last' ? (1 - st.pies[0].left) * 100 : 0); if (Math.abs(got - w.g) > 0.5) { w.g = got; w.gT = 0; } else w.gT += dt; if (w.gT > (st.R.k === 'storm' ? (skill === 'easy' ? 26 : 16) : skill === 'easy' ? 14 : 9)) { w.gT = -60; bug(`the computer eats nothing for a long time in ${st.R.k}`, `at ${C.x | 0} air ${C.air.toFixed(2)} dk ${C.dk.toFixed(1)}, pies ${st.pies.filter(q => q.k < 0 || q.k === C.k).map(q => q.kind + '@' + (q.x | 0) + ' left ' + q.left.toFixed(3) + ' [' + [...q.h].map(v => Math.round(v)).join(' ') + ']').join('; ').slice(0, 420)} keys ${Object.keys(cpu().input).filter(k => cpu().input[k])} plan ${JSON.stringify(Object.fromEntries(Object.entries(CPU.st[1 - who] || {}).filter(([k]) => ['x', 't', 'rest', 'held', 'idle', 'stop'].includes(k))))}` + seen(170)); }
      const I = cpu().input, d = I.left ? -1 : I.right ? 1 : 0; if (d && d !== w.dir && st.R.k !== 'tower') { w.turns.push([G.time, C.x]); w.dir = d; } while (w.turns.length && w.turns[0][0] < G.time - 1.5) w.turns.shift(); if (w.turns.length >= 8) { const xs = w.turns.map(q => q[1]); w.turns = []; bug(`the computer trembles in ${st.R.k}: 8 turns in 1.5 s`, `at ${C.x | 0} within ${Math.max(...xs) - Math.min(...xs) | 0} px` + seen(24)); }
      if (d && st.R.k !== 'tower' && C.stun <= 0 && Math.abs(C.x - w.px) < 0.05) { w.wall = (w.wall || 0) + dt; if (w.wall > 1.4) { w.wall = -60; bug(`the computer pushes and gets nowhere in ${st.R.k}`, `at ${C.x | 0} of ${C.lo}..${C.hi}, the person at ${st.e[who].x | 0}`); } } else w.wall = Math.min(0, w.wall || 0); w.px = C.x;
      { const N = G.mst.R.k, U = window.__rate || (window.__rate = {}), u = U[N] || (U[N] = { t: 0, a: [0, 0], c: [0, 0], w: [0, 0] }); u.t += dt; for (const E of st.e) { const z = E.k === who ? 0 : 1, l = 'L' + E.k; if (w[l] !== undefined && E.pts > w[l]) u.a[z] += E.pts - w[l]; w[l] = E.pts; const f = 'F' + E.k; if (E.stun > 0 && !w[f]) u.c[z]++; w[f] = E.stun > 0; } }
      const K = window.__tally || (window.__tally = {}), q = K[st.R.k] || (K[st.R.k] = { t: 0, choke: [0, 0] }); q.t += dt; void P0;
    },
  };
  // (only the frames in which something changes: the keys, the way it looks, ground or air, the plan)
  const film = () => { if (!window.__film) return ''; let was = ''; return ' ' + W0.film.filter((f, k, l) => { const c = f.replace(/^[\d.]+:-?\d+\/-?\d+/, ''), keep = c !== was || k === l.length - 1; was = c; return keep; }).join(' ') + ' ' + W0.plan; };
  const watch = dt => {
    const m = G.match, p = cpu(), st = G.mst; if (!m || G.mode !== 'play') return; if (W0.phase !== m.phase + m.round) { if (m.phase === 'live' && Painters.on && Painters.wait > 2) bug(`play begins with ${Painters.wait} pictures missing`); W0.phase = m.phase + m.round; W0.pt = 0; W0.flips = []; W0.push = W0.still = 0; W0.from = null; } W0.pt += dt;
    if (W0.pt > (m.phase === 'live' ? (m.roundTime || 90) + 60 : m.phase === 'ready' ? 16 : 8)) { bug(`phase ${m.phase} never ends`); return 'stuck'; }
    for (const q of G.players) { const k = q.id, L = G.level; if (!isFinite(q.x + q.y + q.vx + q.vy)) { bug('a player is nowhere (NaN)'); return 'stuck'; }
      W0.out[k] = q.alive && (q.x < -40 || q.x > L.w * T + 20 || q.y > L.h * T + 60 || q.y < -500) ? W0.out[k] + dt : 0; if (W0.out[k] > 0.6) { W0.out[k] = -99; bug(`${k === who ? 'the person' : 'the computer'} is outside the map`, `${q.x | 0},${q.y | 0}`); }
      W0.wall[k] = q.alive && 0 ? W0.wall[k] + dt : 0; if (W0.wall[k] > 0.4) { W0.wall[k] = -99; bug(`${k === who ? 'the person' : 'the computer'} is inside a wall`, `${q.x | 0},${q.y | 0}`); }
      W0.dead[k] = m.phase === 'live' && !q.alive ? W0.dead[k] + dt : 0; if (W0.dead[k] > 5) { W0.dead[k] = -99; bug(`${k === who ? 'the person' : 'the computer'} is gone for 5 s of play`); } }
    if (m.phase !== 'live') return; const I = p.input, d = I.left ? -1 : I.right ? 1 : 0, busy = p.stun > 0 || !p.alive || st.pl && st.pl[p.id] && st.pl[p.id].frozen, gone = M.gone > 0; count.live += dt; count.moved += Math.abs(p.vx) * dt; const h = me(); count.mine += Math.abs(h.vx) * dt; if (I.act && !count.was) count.acts++; count.was = I.act;
    if (0 && d === W0.pushD && !busy) { W0.push += dt; if (W0.push > 1.6) { W0.push = -20; const o = me(); bug('the computer pushes against something for 1.6 s', `at ${p.x | 0},${p.y | 0} ${d > 0 ? 'right' : 'left'}, the person at ${o.x | 0},${o.y | 0}` + film()); } } else { W0.push = Math.min(0, W0.push); if (!d || d !== W0.pushD || Math.abs(p.x - W0.px) >= 3) { W0.px = p.x; W0.pushD = d; } }
    // (what one sees of trembling: its face turns left and right)
    W0.film = (W0.film || []).slice(-90); if (window.__film) { const B = CPU.st[p.id], q = B.run || B.spot, w = B.nav && B.nav.cur, on = ['bucketGo', 'rollGo', 'toy', 'fin', 'airNav', 'shun', 'dawT'].filter(k => B[k] && !(B[k].until < G.time)).join(' '), t = (w ? `{${w.kind} ${w.from} to ${w.to} ${B.nav.status}} ` : B.nav ? `{${B.nav.status}} ` : '') + (on && on + ' ') + (q ? `[${q.kind || 'spot'} ${q.phase || ''} x ${Math.round(q.x0 || q.cx)}${q.x1 ? ' to ' + Math.round(q.x1) : ''} feet ${q.feet} worth ${(q.rate || q.sc || 0).toFixed(1)}]` : '[no plan]'); if (t !== W0.plan) W0.film.push(W0.plan = t); } W0.film.push(`${G.time.toFixed(2)}:${(p.x).toFixed(0)}/${Math.round(p.vx)}${I.left ? 'L' : ''}${I.right ? 'R' : ''}${I.act ? 'a' : ''}${I.jump ? 'j' : ''}${I.down ? 'd' : ''}${p.grounded ? '' : '^'}${p.face < 0 ? '<' : '>'}`);
    if (0) { W0.flips.push([G.time, p.x]); W0.dir = p.face; } while (W0.flips.length && W0.flips[0][0] < G.time - 1.5) W0.flips.shift();
    // (7 turns within two tiles tremble; hopping over a fort and back again takes a turn or two for each jump: there it is 9)
    const N = window.__flips || 7, xs = W0.flips.map(f => f[1]), wide = Math.max(...xs) - Math.min(...xs); if (xs.length >= (wide > 60 ? N + 2 : N)) { W0.flips = []; const o = me(); bug(`the computer trembles: turns ${xs.length} times in 1.5 s`, `at ${p.x | 0},${p.y | 0}, within ${wide | 0} px, the person at ${o.x | 0},${o.y | 0}` + film()); }
    // (a tap lasts one step, so a throw in 4-2 is seen by its count)
    const threw = st.throws && st.throws[p.id] !== W0.threw; if (threw) W0.threw = st.throws[p.id];
    if (st.e || !W0.from || Math.hypot(p.x - W0.from[0], p.y - W0.from[1]) > 8 || I.act || threw || I.down || busy || gone) { W0.from = [p.x, p.y]; W0.still = 0; } else W0.still += dt; if (W0.still > 7) { W0.still = -60; const o = me(); bug('the computer stands about for 7 s', `at ${p.x | 0},${p.y | 0}, the person at ${o.x | 0},${o.y | 0}` + (st.pots ? ', potatoes ' + st.pots.map(q => [q.x, q.y, q.vx, q.vy].map(Math.round).join(',') + (q.rest ? ' at rest' : '') + ' ' + q.fuse.toFixed(1) + ' s').join(' / ') : '') + film()); }
    if (RULES[def.mode]) RULES[def.mode](st, m, dt); for (const e of CPU.errs) bug('the computer brain threw: ' + e); if (hookErrs.size) bug('a level hook threw: ' + [...hookErrs].join(' '));
  };
  const rounds = [];
  Object.assign(window, { __people: {
    open() { r0 = real(); if (!quick) { Loading.open(i); return; } Painters.broken = true; Painters.on = false; P.loadLevel(i); G.introT = 0; }, loading() { tick(); return Loading.on; }, painting() { tick(); return Painters.on && !Painters.listed || Painters.on && [...Painters.tasks.values()].some(t => t.state === 'new' || t.state === 'sent'); }, mode: () => G.mode,
    // (the card doesn't take a key in its first moment: press again, as a person does)
    ready() { for (let t = 0, wait = 0.3; t < 3 && G.mode !== 'play'; t += 1 / fps) { tick(); if ((wait -= 1 / fps) < 0) { tap(CODE.jump); wait = 0.8; } } return G.mode; },
    // play until this many seconds of the match have gone by (or it is over)
    go(until) {
      for (let k = 0, still = 0; G.mode === 'play' && G.time < until && k < 60000; k++) { const t = G.time, v = person(1 / fps); for (const q in CODE) key(CODE[q], !!v[q] && !(q === 'left' && v.right)); M.last = v; tick(); if (watch(G.time - t) === 'stuck') return { mode: 'stuck' }; const m = G.match; if (m && m.history.length > rounds.length) rounds.push(m.history[m.history.length - 1]); still = G.time === t ? still + 1 : 0; if (still > 240) { bug('the clock stands still'); return { mode: 'stuck' }; } }
      return { mode: G.mode, t: G.time, bugs, rounds, count, wins: G.match && G.match.wins };
    },
    result() { letGo(); for (let k = 0; k < 90; k++) tick(); const o = document.getElementById('overlay'), txt = o.innerText.replace(/\s+/g, ' ').trim(), res = G.results[i]; if (G.mode !== 'result') bug('no result card', G.mode); if (!/Pip|Bo|draw/i.test(txt) || /undefined|NaN|null/.test(txt)) bug('the result card is wrong', txt.slice(0, 200)); return { txt, res: res && { winner: res.winner, rounds: res.rounds } }; },
    // R: the same level again, everything afresh
    again() { tap('KeyR'); Q.length = 0; for (const k in own) delete own[k]; Object.assign(M, { rest: 0, roam: 0, odd: 0, gone: 0, spot: null, last: {}, left: false, paused: false, goneAt: between(12, 45), pauseAt: between(8, 30) }); for (let k = 0; k < 30; k++) tick(); const m = G.match; if (G.mode !== 'play' && G.mode !== 'ready') bug('R did not start again', G.mode); if (G.mode === 'ready') this.ready(); if (!m || m.wins[0] || m.wins[1] || m.round !== 1 || m.history.length) bug('the rematch did not start afresh', m && JSON.stringify([m.wins, m.round])); rounds.length = 0; return { mode: G.mode }; },
    draw() { n = 0; paint(1 / 60); }, bugs,
  } });
  return def.name;
}

(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(f => srv.listen(0, f)); const base = 'http://127.0.0.1:' + srv.address().port + '/index.html?lumen=' + (flag('light') ? 1 : 0);
  const browser = await chromium.launch(flag('light') ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), all = []; if (shots) fs.mkdirSync(shots, { recursive: true });
  const run = async (code, kind, seed) => {
    const t0 = Date.now(), ctx = await browser.newContext({ viewport: { width: shots ? 960 : 640, height: shots ? 540 : 360 } }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push('page error: ' + String(e.stack || e).slice(0, 300))); page.on('console', m => { if (/error|warning/.test(m.type()) && !(quick && /Failed to load resource/.test(m.text())) && !/favicon|AudioContext|GPU stall|WebGL/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
    const sk = skill === 'mix' ? ['normal', 'hard', 'easy'][(seed + KINDS.indexOf(kind)) % 3] : skill, w = who === 'mix' ? (seed + KINDS.indexOf(kind)) % 2 : +who, snap = async n => shots && fs.writeFileSync(path.join(shots, `${code}-${kind}-s${seed}-${n}.jpg`), await page.screenshot({ type: 'jpeg', quality: 80 }));
    let r = { mode: 'never opened' }, end = {}, load = 0;
    try {
      if (quick) await page.route(/fonts\.g/, r => r.abort()); await page.goto(base); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); if (flag('film')) await page.evaluate(n => { window.__film = true; window.__flips = n; }, +opt('flips', 7)); await page.evaluate(inPage, { code, kind, seed, skill: sk, who: w, draw, every, quick }); if (pre) await page.evaluate(pre);
      await page.evaluate(() => __people.open()); while (await page.evaluate(() => __people.loading())) { await new Promise(f => setTimeout(f, 12)); if (Date.now() - t0 > 90000) throw Error('the loading screen never ends'); } load = Date.now() - t0; while (Date.now() - t0 < 60000 && await page.evaluate(() => __people.painting())) await new Promise(f => setTimeout(f, 25));
      const m = await page.evaluate(() => __people.ready()); if (m !== 'play') throw Error('the ready card did not start the level: ' + m); await snap('00');
      const play = async (from, to) => { for (let t = from; t <= to; t += every) { r = await page.evaluate(t => __people.go(t), t); if (r.mode !== 'play') break; if (shots) { await page.evaluate(() => __people.draw()); await snap(String(Math.round(t)).padStart(3, '0')); } } };
      for (let q = 0; q < reps; q++) { if (q) await page.evaluate(() => { __people.result(); __people.again(); }); await play(every, 900); if (r.mode === 'play' || r.mode === 'stuck') break; played++; const U = await page.evaluate(() => { const u = window.__rate; window.__rate = {}; return u; }); for (const k in U || {}) { const T = rate[k] || (rate[k] = { t: 0, a: [0, 0], c: [0, 0] }); T.t += U[k].t; for (const z of [0, 1]) { T.a[z] += U[k].a[z]; T.c[z] += U[k].c[z]; } } const K = sk + ' ' + kind, L = score[K] || (score[K] = [0, 0]); if (r.wins) L[r.wins[w] > r.wins[1 - w] ? 0 : 1]++; const A = acts[K] || (acts[K] = {}); (r.rounds || []).forEach((h, i) => { const T = A[ACTS[i]] || (A[ACTS[i]] = [0, 0, 0]); T[h.winner < 0 ? 2 : h.winner === w ? 0 : 1]++; }); }
      if (r.mode === 'play') throw Error('the match is not over after 900 s'); if (r.mode !== 'stuck') { end = await page.evaluate(() => __people.result()); await snap('end'); const a = (seed * 7 + KINDS.indexOf(kind) * 3) % 10 / 10 < again; if (a) { const keep = r; await page.evaluate(() => __people.again()); await page.evaluate(() => __people.go(9)); r = keep; } }
    } catch (e) { errs.push('run: ' + String(e.message || e).slice(0, 300)); }
    const bugs = await page.evaluate(() => window.__people ? __people.bugs : []).catch(() => []); await ctx.close().catch(() => {});
    const ok = !errs.length && !bugs.length, c = r.count || {}; all.push({ code, kind, seed, ok }); const reasons = (r.rounds || []).map(h => `${h.winner < 0 ? '=' : 'PB'[h.winner]}${h.secs | 0}`).join(' ');
    console.log(`${ok ? 'ok ' : 'BUG'} ${code} ${kind.padEnd(6)} s${seed} ${w ? 'Bo ' : 'Pip'} against ${sk.padEnd(6)} | ${(r.mode === 'result' || r.mode === 'clear') ? (r.wins || []).join('-') : r.mode} in ${Math.round(r.t || 0)} s | rounds ${reasons} | person ${Math.round((c.mine || 0) / (c.live || 1))} px/s, computer ${Math.round((c.moved || 0) / (c.live || 1))} px/s, ${((c.acts || 0) / (c.live || 1) * 60).toFixed(0)} presses/min | load ${(load / 1000).toFixed(1)} s, all ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    if (!flag('quiet')) { for (const b of bugs) console.log(`      ${b.t} s, round ${b.round}: ${b.what}${b.more ? ' (' + b.more + ')' : ''}`); } for (const e of [...new Set(errs)].slice(0, 6)) console.log('      ' + e.replace(/\n/g, ' '));
  };
  const jobs = codes.flatMap(c => kinds.flatMap(k => seeds.map(s => [c, k, s]))), work = async () => { while (jobs.length) await run(...jobs.shift()); }; await Promise.all(Array.from({ length: +opt('jobs', 3) }, work)); await browser.close(); srv.close();
  for (const c of codes) { const q = all.filter(a => a.code === c); console.log(`--- ${c}: ${q.filter(a => a.ok).length} of ${q.length} runs without a bug`); } for (const k of Object.keys(score).sort()) console.log(`won against ${k}: ${score[k][0]} of ${score[k][0] + score[k][1]}   rounds won, lost, drawn: ${Object.entries(acts[k]).map(([a, T]) => a + ' ' + T.join('-')).join(', ')}`); for (const k in rate) { const T = rate[k]; console.log(`${k}: points a minute person ${(T.a[0] / T.t * 60).toFixed(0)}, computer ${(T.a[1] / T.t * 60).toFixed(0)}; dizzy a minute person ${(T.c[0] / T.t * 60).toFixed(1)}, computer ${(T.c[1] / T.t * 60).toFixed(1)}`); } if (quick) console.log(played + ' matches played');
})();
