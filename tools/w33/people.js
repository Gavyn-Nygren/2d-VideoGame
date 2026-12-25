#!/usr/bin/env node
// World 33 with one person beside (33-1 to 33-3) or against (33-4) the computer, the way a person meets it: the page over
// http, the level opened from the menus (loading screen, ready card), real key presses, one whole run to the result card.
// The game's clock is stepped here, so a run takes less time than a real one. Kinds of people:
//   good     plays sensibly, a little late, rests now and then      slow     late, stops to look for 1 to 3 s
//   kid      tries every key for 15 s, then slow with odd presses   late     the action key comes 0.6 s late
//   rush     runs on to the right, jumping and hammering            pushy    leans on the computer
//   wander   strolls off for seconds, hops for nothing              lost     goes the wrong way for a long time, again and again
//   tail     stays far behind the computer                          alone    runs ahead and never looks back
//   front    stands where the computer wants to go                  away     leaves the keyboard for 15 to 40 s, pauses once
//   holder   keeps one or two keys down for 3 to 9 s                chaos    presses anything half of the time
//   reader   has never seen the level: does what the hints on the screen say, else walks on to the right
//   novice   the same with human eyes: sees a hint 0.3 s after it shows, and taps once where it names a key, then waits to see what comes of it
//   hammer   plays sensibly but hammers the action key all the time
// and some that needn't finish, but nothing may break: masher (keys at random), idle (touches nothing), kright, kleft, kjump,
// kact, kdown (hold that key from start to end), krj (right and jump), kra (right and action).
// A run fails on: any error or warning in the console, somebody outside the map, inside rock or gone for too long, a computer
// that pushes against something or trembles, no headway for 40 s of real playing, a run without a result.
// Usage: node tools/w33/people.js 33-1[,33-2...] [kinds|all|free] [--seeds=1,2] [--who=0|1|mix] [--skill=easy|normal|hard|mix]
//        [--quick] [--reps=1]  no pictures, no painters, no loading screen: for finding what goes wrong once in 100 runs.
//                              The runs that count before a release are the whole ones, without --quick
//        [--draw=30] draw every 30th frame   [--light] with the light on   [--shots=dir --every=6] a sheet of pictures for each run
//        [--talk] with --quick: only the words and buttons are painted, every 6th frame; a speech bubble of the computer that lies
//                  across the person's button is a bug
//        [--two=<kind>|same] no computer: a second person of that kind plays the other hero (33-1 to 33-4)
//        [--toss=12] every 12 s or so both heroes are put back on a spot where the two of them stood before (33-2, 33-3)
//        [--jobs=3] [--max=420] [--trace=2]  a line every 2 s   [--film=20,22] every frame from 20 to 22 s, with the person's keys and the hints on screen   [--runs=good0s1,slow1s2] these runs (kind, who, seed)   [--react=0.3] how long a novice takes to answer a hint
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, flag = k => args.includes('--' + k);
const words = args.filter(a => !a.startsWith('--')), KINDS = ['good', 'slow', 'kid', 'late', 'rush', 'pushy', 'wander', 'lost', 'tail', 'alone', 'front', 'away', 'holder', 'chaos', 'reader', 'novice', 'hammer'], FREE = ['masher', 'idle', 'kright', 'kleft', 'kjump', 'kact', 'kdown', 'krj', 'kra'];
const codes = (words[0] || '33-1,33-2,33-3,33-4').split(','), kinds = !words[1] || words[1] === 'all' ? KINDS : words[1] === 'free' ? FREE : words[1].split(',');
const seeds = opt('seeds', '1').split(',').map(Number), who = opt('who', 'mix'), skill = opt('skill', 'mix'), quick = flag('quick'), talk = flag('talk'), shots = opt('shots', ''), every = +opt('every', 6), maxT = +opt('max', 420), two = opt('two', ''), toss = +opt('toss', 0), reps = +opt('reps', 1), draw = talk ? 6 : quick ? 0 : +opt('draw', 30);
const root = path.resolve(__dirname, '..', '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

// ---------- in the page: the clock, the person, the watchers ----------
function inPage({ code, kind, seed, who, skill, draw, quick, free, trace, film, talk, two, toss, react }) {
  const P = window.__pipbo, G = P.G, CPU = P.CPU, T = P.T, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), def = P.LEVELS[i], mode = def.mode, versus = def.kind === 'versus';
  let s0 = (seed * 7919 + code.charCodeAt(3) * 131 + who * 977 + kind.length * 17) >>> 0 || 1; const rnd = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
  // (the game's steps draw from one run of chance, whatever is painted from another: a run repeats exactly, painted or not)
  let own = true; const other = Math.random.bind(Math); Math.random = () => (own ? rnd() : other());
  const between = (a, b) => a + rnd() * (b - a), one = l => l[Math.floor(rnd() * l.length)];
  const bugs = [], notes = [], lines = [], bug = (what, more = '') => { const k = what.replace(/[\d.]+/g, '#'); if (bugs.filter(b => b.k === k).length < 2) bugs.push({ k, t: +G.time.toFixed(1), what, more }); };
  P.cpuSetCfg('players', two ? 2 : 1); P.cpuSetCfg('human', who); P.cpuSetCfg('skill', skill); P.Sfx.muted = true;
  const me = () => G.players[who], cpu = () => G.players[1 - who], keysOf = k => { const B = P.BIND[k]; return { left: B.left[0], right: B.right[0], jump: B.jump[0], down: B.down[0], act: B.act[0] }; }, CODE = keysOf(who);
  const down = new Set(), key = (c, on) => { if (on === down.has(c)) return; if (on) down.add(c); else down.delete(c); window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, key: c, bubbles: true, cancelable: true })); };
  const tap = c => { key(c, true); key(c, false); }, letGo = () => { for (const c of [...down]) key(c, false); };
  // ----- the clock: the game's own frame(), called by us
  const said = { n: 0, across: 0 }; let was2 = false;
  let now = quick ? 1e6 : performance.now(), n = 0; const fps = [60, 60, 60, 30, 120, 45][seed % 6], render0 = render, paint = talk ? dt => { if (Loading.on || G.mode !== 'play') { render0(dt); return; } for (const d of [dt * draw, 0]) { cpuDraw(); ctx.save(); G.lmode.hud(); ctx.restore(); HUD.draw(d); } const q = STORMCHASE.said, b = q && CPU.bubbles[q.id]; if (!b || b.t <= 0 || q.at !== G.clock) return; said.n++; for (const t of HUD.tags) if (t.id !== q.id && t.x1 > q.x0 + 1 && t.x0 < q.x1 - 1 && t.y1 > q.y0 + 1 && t.y0 < q.y1 - 1) { said.across++; if (b.up > 0.1 && was2) bug('a speech bubble across a button', b.text + ' ' + [q.x0, q.x1, q.y0, q.y1, t.x0, t.x1, t.y0, t.y1].map(Math.round)); was2 = true; return; } was2 = false; } : quick ? () => {} : render, real = performance.now.bind(performance); performance.now = () => now; window.requestAnimationFrame = () => 1;
  render = dt => { own = false; if (Loading.on ? n % 4 === 0 : G.mode === 'ready' ? n % 40 === 0 : G.mode !== 'play' || (draw && n % draw === 0)) paint(dt); own = true; };
  const fail = Painters.fail; Painters.fail = function (why) { if (why !== 'no answer') { fail.call(this, why); return; } this._from = now; for (const h of this.hands) h.at = now; };
  const late = { t: 0, from: 0, max: 0, at: 0 }, waiting = () => { if (quick || G.mode !== 'play') { late.from = 0; return; } const r = real(); if (!(Painters.on && Painters.wait > 0)) { late.from = 0; return; } if (!late.from) late.from = r; if (r - late.from > late.max) { late.max = r - late.from; late.at = G.time; } };   // how long something in the picture was still being painted
  let r0 = real(); const tick = () => { waiting(); n++; const r = real(); now += Loading.on ? r - r0 : 1000 / fps * (rnd() < 0.004 ? 5 : 1); r0 = r; frame(now); };

  // ----- where everybody is, in one line that changes when they get on
  const X = p => (mode === 'tornadorun' ? G.mst.b.x : mode === 'twistertag' ? G.mst.tw[p.id].x : mode === 'whiteout' && G.mst.sled.on ? G.mst.sled.d : p.x + p.w / 2), F = q => Math.floor(q);
  const FAR = {
    tornadorun: st => [st.flow, F(st.b.x / 400), st.eye ? st.eye.n + (st.eye.lit || []).filter(l => l.t > 0).length * 100 : 0].join(),
    floodclimb: st => { const L = G.players.filter(p => p.alive), h = L.map(p => MODES.floodclimb.hOf(p)); return [st.part, st.cp, F(Math.max(0, ...L.map(p => p.x)) / 90), F(Math.max(0, ...h) / 2.5), F(Math.min(999, ...L.map(p => p.x)) / 90), F(Math.min(999, ...h) / 2.5), st.blocks.map(b => b.hp).join(''), JSON.stringify(st.on), F(st.lift.y / 90), F(st.roof.y / 90), F(st.tub.y / 90), st.win ? 1 : 0].join(); },
    whiteout: st => { const L = G.players.filter(p => p.alive); return [st.part, F(Math.max(0, ...L.map(p => p.x)) / 90), F(Math.min(...G.players.map(p => p.x)) / 90), F(Math.min(1e5, ...L.map(p => p.y)) / 120), F(Math.max(0, ...L.map(p => p.y)) / 120), st.sled.on ? F(st.sled.d / 300) : 0, st.ice.map(q => q.hp).join(''), st.pill.map(q => q.hp).join(''), st.gear ? 1 : 0, st.lamps.filter(l => l.on).length, st.bIce, st.lit > 0 ? 1 : 0, F(st.plat.y / 90)].join(); },
    twistertag: st => [G.match.round, G.match.wins, G.match.phase, F(G.match.timeLeft / 5)].join(),
  };

  // ----- a person, and the second one where two play
  const brain = CPU.brains[P.cpuBrainKey(def)], Man = (who, kind) => {
  const me = () => G.players[who], cpu = () => G.players[1 - who], CODE = keysOf(who);
  const K = { good: { sk: 0.7, lag: 0.1, rest: 0.05, r: [0.3, 1.2] }, slow: { sk: 0.35, lag: 0.3, rest: 0.16, r: [1, 3] }, kid: { sk: 0.35, lag: 0.3, rest: 0.1, r: [0.5, 2], odd: 0.2 }, late: { sk: 0.6, lag: 0.6, rest: 0.05, r: [0.3, 1] }, away: { sk: 0.7, lag: 0.15, rest: 0.04, r: [0.3, 1] } }[kind] || { sk: 0.6, lag: 0.15, rest: 0.05, r: [0.4, 1.4] };
  const mine = {}, Q = [], M = { rest: 0, hold: {}, gone: 0, goneAt: between(12, 60), pauseAt: between(8, 40), stray: 0, next: between(4, 10), dir: 1, last: {}, busy: true };
  const HELD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' };
  const mash = (dt, some) => { const o = {}; for (const k of ['left', 'right', 'jump', 'down', 'act']) { M.hold[k] = (M.hold[k] || -between(0, 1.5)) - Math.sign(M.hold[k] || -1) * dt; if (Math.abs(M.hold[k]) < dt * 1.01) M.hold[k] = M.hold[k] > 0 ? -between(0.05, some) : between(0.05, rnd() < 0.2 ? 2.5 : 0.7); o[k] = M.hold[k] > 0; } return o; };
  const think = dt => {
    const rd = G.match ? G.match.round : 0; if (M.rd !== rd) { M.rd = rd; for (const k in mine) delete mine[k]; if (brain.reset) brain.reset(mine); }
    const w = brain.think(mine, me(), cpu(), dt, Object.assign(cpuInfo(me()), { skill: K.sk })) || {}; CPU.bubbles[who] = null;
    const v = {}; for (const k in CODE) v[k] = w[k] === 'tap' ? !(M.tapped && M.tapped[k]) : !!w[k]; if (w.up) v.jump = true; M.tapped = v; CPU.last[who] = v;
    Q.push([G.time, v.act]); while (Q.length > 1 && Q[1][0] <= G.time - K.lag) Q.shift(); return Object.assign({}, v, { act: Q[0][1] }); // (only the action comes late: see tools/w4/people.js)
  };
  // what the hints say: asks the level's own hud() now and then
  let hints = []; const wasP = HUD.prompt, wasA = HUD.point; HUD.prompt = function (k, key, text) { if (k === who) hints.push([key, text]); return wasP.apply(this, arguments); }; HUD.point = function (x, y, o = {}) { if (o.col !== PCOL[1 - who] && o.id !== 1 - who) hints.push(['>', x, y]); return wasA.apply(this, arguments); };
  const reader = dt => {
    if ((M.lookT = (M.lookT || 0) - dt) <= 0) { M.lookT = 0.16; M.beat = !M.beat; hints = []; const n0 = HUD.pts.length; own = false; try { G.lmode.hud(); } catch (e) { bug('hud() threw: ' + e.message); } own = true; HUD.pts.length = n0; M.seen = hints; const x = X(me()); M.still = Math.abs(x - M.x0) < 4 && !me().input.down ? (M.still || 0) + 0.16 : 0; M.x0 = x; }
    const o = {}, keys = (M.seen || []).filter(h => h[0] !== '>'), goal = (M.seen || []).filter(h => h[0] === '>').sort((a, b) => Math.abs(a[1] - M.x0) - Math.abs(b[1] - M.x0))[0], p = me();
    for (const [key, text] of keys) { if (Array.isArray(key) && key.length === 2 && key[1] === 'jump') { o[key[0]] = o.jump = true; continue; } const x = [].concat(key).pop(), q = x === 'hop' || x === 'up' ? 'jump' : x; o[q] = q === 'act' || q === 'jump' ? /hold/i.test(text) || M.beat : true; }
    if (!o.left && !o.right) { if (goal) { const d = goal[1] - M.x0; if (Math.abs(d) > 22) o[d > 0 ? 'right' : 'left'] = true; } else if (!keys.length || M.still > 1.5) o.right = Math.sin(G.time * 0.9) > -0.6; }
    if (goal && goal[2] < p.y - 12 && Math.abs(goal[1] - M.x0) < 60) o.jump = M.beat || p.vy < 0; // (what the arrow points at is up there)
    if ((o.left || o.right) && M.still > 0.4) { o.jump = M.beat || p.vy < 0; if (M.still > 2 && Math.sin(G.time * 2) > 0.5) o.act = M.beat; }
    // (anybody sees a hole in the ground in front of their feet)
    if (!(mode === 'whiteout' && G.mst.sled.on) && mode !== 'tornadorun' && mode !== 'twistertag') { const d = o.right ? 1 : o.left ? -1 : 0, ex = p.x + p.w / 2 + d * 38, floor = x => [0.3, 1.3, 2.3].some(r => solidAt(x, p.y + p.h + r * T)); if (d && p.grounded && !floor(ex) && floor(p.x + p.w / 2)) M.leap = 0.45; if (M.leap > 0) { M.leap -= dt; o.jump = true; } } return o;
  };
  // somebody new who looks, takes a moment, and taps once: again only when the hint is still there a good second later (keys to walk with are held)
  const novice = dt => {
    const o = reader(dt), now = M.look = M.look || []; now.push([G.time, M.seen || []]); while (now.length > 1 && now[1][0] <= G.time - react) now.shift(); const keys = now[0][1].filter(h => h[0] !== '>'); delete o.act; if (M.still <= 0.4 && !(M.leap > 0)) o.jump = false; M.tapT = M.tapT || {};
    for (const [key, text] of keys) for (const x of [].concat(key)) { const q = x === 'hop' || x === 'up' ? 'jump' : x; if (q === 'left' || q === 'right') { if ([].concat(key).length === 1) o[q] = true; continue; } const id = q + text, hold = /hold/i.test(text) || q === 'down'; if (hold) { o[q] = true; continue; } if (!(G.time - (M.tapT[id] || -9) < 1.3)) M.tapT[id] = G.time; if (G.time - M.tapT[id] < 0.12) o[q] = true; } return o;
  };
  const strayed = (dt, a, b, c, d) => { if ((M.next -= dt) <= 0) { M.stray = between(a, b); M.next = M.stray + between(c, d); M.dir = rnd() < 0.6 ? -1 : 1; M.fresh = true; } if (M.stray > 0) { M.stray -= dt; return true; } return false; };
  const person = dt => {
    const p = me(), o = cpu(), d = X(o) - X(p); M.busy = true;
    if (HELD[kind] !== undefined) { const v = {}; if (kind === 'idle') M.busy = false; // (after 30 s without a key the computer waits, as in every level)
      for (const k of HELD[kind].split(' ')) if (k) v[k] = true; return v; }
    if (kind === 'masher') return mash(dt, 1.2);
    if (kind === 'reader') return reader(dt); if (kind === 'novice') return novice(dt);
    if (kind === 'away') { if (M.gone > 0) { M.gone -= dt; M.busy = false; return {}; } if (G.time > M.goneAt) { M.goneAt = G.time + between(60, 120); M.gone = between(15, 40); } if (G.time > M.pauseAt && !M.paused) { M.paused = true; letGo(); tap('Escape'); if (G.mode !== 'paused') bug('Escape did not pause', G.mode); const t0 = G.time; for (let k = 0; k < 150; k++) tick(); if (G.time !== t0) bug('time went on in the pause'); tap('Escape'); if (G.mode !== 'play') bug('Escape did not go on after the pause', G.mode); } }
    if (kind === 'kid' && G.time < 15) return mash(dt, 1.8);
    const v = think(dt), hop = f => G.time % f < f * 0.55;
    if (kind === 'hammer') v.act = G.time % 0.17 < 0.08;
    if (kind === 'wander' && strayed(dt, 1, 4, 5, 12)) return { left: M.dir < 0, right: M.dir > 0, jump: Math.sin(M.stray * 5) > 0.7, act: rnd() < 0.02 };
    if (kind === 'lost' && (G.time < 150 ? strayed(dt, 5, 16, 6, 14) : strayed(dt, 3, 7, 9, 18))) { M.busy = false; return { left: true, jump: Math.abs(p.vx) < 5 && hop(0.7) }; }
    if (kind === 'rush' && strayed(dt, 2, 6, 3, 8)) return { right: true, jump: Math.sin(M.stray * 9) > 0.2, act: Math.sin(M.stray * 13) > 0.5 };
    if (kind === 'alone' && strayed(dt, 6, 14, 1, 4)) return { right: true, jump: Math.abs(p.vx) < 5 ? hop(0.8) : v.jump, act: v.act };
    if (kind === 'pushy' && strayed(dt, 3, 8, 4, 9)) return { left: d < -2, right: d > 2, jump: o.y < p.y - 30 && hop(0.6) };
    if (kind === 'tail' && strayed(dt, 8, 22, 6, 14) && d < 520) { M.busy = false; return {}; }
    if (kind === 'front' && strayed(dt, 5, 14, 5, 12)) { if (M.fresh) { M.fresh = false; M.spot = X(o) + (o.input.left ? -1 : 1) * between(24, 80); } const e = M.spot - X(p); M.busy = Math.abs(e) > 8; return { left: e < -8, right: e > 8, jump: Math.abs(e) > 60 && hop(0.9) }; }
    if (kind === 'holder' && strayed(dt, 3, 9, 4, 9)) { if (M.fresh) { M.fresh = false; M.keys = one([['left'], ['right'], ['jump'], ['down'], ['act'], ['left', 'act'], ['right', 'act'], ['left', 'jump'], ['right', 'jump'], ['jump', 'act'], ['down', 'act']]); } const w = {}; for (const k of M.keys) w[k] = true; return w; }
    if (kind === 'chaos' && strayed(dt, 2, 6, 3, 7)) return mash(dt, 0.9);
    if (M.rest > 0) { M.rest -= dt; return {}; } if (rnd() < K.rest * dt) M.rest = between(...K.r);
    if (K.odd && rnd() < K.odd * dt) { M.odd = between(0.2, 0.9); M.oddK = one(['left', 'right', 'jump', 'down', 'act']); } if (M.odd > 0) { M.odd -= dt; return { [M.oddK]: true }; }
    return v;
  };
  return { who, kind, person, M, mine, Q, CODE }; };
  const men = [Man(who, kind)]; if (two) men.push(Man(1 - who, two === 'same' ? kind : two)); const M = men[0].M;
  // both put back on a spot where the two of them stood before, the level as it is now
  const spots = [], Z = { at: 0, next: toss * 1.5, n: 0 }, tossing = () => {
    const st = G.mst, ps = G.players; if (st.sled && (st.sled.on || st.sled.done && st.part < 6) || st.gey && (st.gey.on || st.roofGo && st.cp < 4) || st.win || st.lit > 0 || !ps.every(p => p.alive)) return; if (ps.every(p => p.tileGround && !p.onMover && !(p.stun > 0)) && G.time > Z.at) { Z.at = G.time + 0.7; spots.push([mode === 'floodclimb' ? st.cp : st.part === 6 ? 6 : 0, ...ps.map(p => [p.x, p.y])]); }
    if (G.time < Z.next || !spots.length) return; Z.next = G.time + toss * between(0.6, 1.4); const L = spots.filter(s => mode === 'whiteout' ? s[0] === (st.part === 6 ? 6 : 0) : s[0] === st.cp && s.slice(1).every(q => q[1] + 60 < MODES.floodclimb.surf(st, q[0] + 11))), s = one(L); if (!s) return; ps.forEach((p, k) => { const [x, y] = s[1 + k]; if (solidAt(x + 4, y + 6) || solidAt(x + p.w - 4, y + p.h - 6)) return; Object.assign(p, { x, y: y - 2, vx: 0, vy: 0, onMover: null, onPartner: null, grounded: false }); }); W0.best.clear(); W0.live = 0; Z.n++; if (trace) lines.push(`${G.time.toFixed(1)} TOSS to ${s[1].map(Math.round)} / ${s[2].map(Math.round)}`);
  };

  // ----- the watchers
  const W0 = { away: 0, awayAt: '', lost: [0, 0], out: [0, 0], wall: [0, 0], dead: [0, 0], flips: [], dir: 0, push: 0, px: 0, best: new Set(), since: 0, stall: 0, idle: 0, idleMax: 0, falls: 0, at: [], pt: 0, phase: '', live: 0, act: false }, count = { live: 0, moved: 0, acts: 0 };
  const solidAt = (x, y) => { const g = G.level.grid, c = g[Math.floor(y / T)]; return !!c && (c[Math.floor(x / T)] === '%' || c[Math.floor(x / T)] === '#'); }, WHO = k => (k === who ? 'the person' : 'the computer'), at = p => `${p.x | 0},${p.y | 0} (tile ${(p.x + p.w / 2) / T | 0},${(p.y + p.h) / T | 0})`;
  const watch = dt => {
    const st = G.mst, p = cpu(), I = p.input, L = G.level; if (G.mode !== 'play') return ''; const ride = mode === 'tornadorun' || mode === 'twistertag' || (mode === 'whiteout' && st.sled.on);
    for (const q of G.players) { const k = q.id; if (!isFinite(q.x + q.y + q.vx + q.vy) || !isFinite(X(q))) { bug('a player is nowhere (NaN)'); return 'stuck'; } if (ride) continue;
      W0.out[k] = q.alive && (q.x < -40 || q.x > L.cols * T + 20 || q.y > L.rows * T + 60 || q.y < -700) ? W0.out[k] + dt : 0; if (W0.out[k] > 0.6) { W0.out[k] = -99; bug(WHO(k) + ' is outside the map', at(q)); }
      W0.wall[k] = q.alive && solidAt(q.x + q.w / 2, q.y + q.h / 2) ? W0.wall[k] + dt : 0; if (W0.wall[k] > 0.4) { W0.wall[k] = -99; bug(WHO(k) + ' is inside rock', at(q)); }
      W0.dead[k] = !q.alive && !st.win ? W0.dead[k] + dt : 0; if (W0.dead[k] > 7) { W0.dead[k] = -99; bug(WHO(k) + ' is gone for 7 s', at(q)); } }
    // how long a hero is out of the picture
    if (!ride && !st.win) { const V = Cam.view(); for (const q of G.players) { W0.lost[q.id] = q.alive && (q.x + q.w < V.x || q.x > V.x + V.w || q.y + q.h < V.y || q.y > V.y + V.h) ? W0.lost[q.id] + dt : 0; if (W0.lost[q.id] > W0.away) { W0.away = W0.lost[q.id]; W0.awayAt = `${WHO(q.id)} ${at(q)} at ${G.time.toFixed(0)} s`; } } }
    if (toss) tossing(); if (I.act && !W0.act) count.acts++; W0.act = I.act; count.live += dt;
    if (versus) {
      const m = G.match, A = st.tw[p.id]; count.moved += Math.hypot(A.vx || 0, A.vy || 0) * dt; const ph = m.phase + m.round; if (W0.phase !== ph) { W0.phase = ph; W0.pt = 0; W0.flips = []; } W0.pt += dt; if (W0.pt > (m.phase === 'live' ? 60 : m.phase === 'ready' ? 16 : 8)) { bug('phase ' + m.phase + ' never ends'); return 'stuck'; }
      for (const Q of st.tw) if (!isFinite(Q.x + Q.y + Q.g) || Q.x < -60 || Q.x > 1980 || Q.y < 200 || Q.y > 1160) bug((Q.id === who ? 'the person' : 'the computer') + '’s twister is outside the land', `${Q.x | 0},${Q.y | 0}`);
      if (m.phase === 'live' && !st.end) { const d = I.left ? -1 : I.right ? 1 : 0; if (d && d !== W0.dir && !two) { W0.flips.push(G.time); W0.dir = d; } while (W0.flips.length && W0.flips[0] < G.time - 1.5) W0.flips.shift(); if (W0.flips.length > 9) { bug(`the computer trembles: ${W0.flips.length} turns in 1.5 s`, `${A.x | 0},${A.y | 0}`); W0.flips = []; }
        const v = Math.hypot(A.vx || 0, A.vy || 0); W0.push = v < 12 && !(A.stun > 0) && M.busy ? W0.push + dt : 0; if (W0.push > 4 && !two) { W0.push = -30; bug('the computer’s twister stands still for 4 s', `${A.x | 0},${A.y | 0}`); } }
    } else {
      count.moved += Math.abs(p.vx) * dt; const key = FAR[mode](st); if (!W0.best.has(key)) { W0.best.add(key); W0.live = 0; } else if (M.busy) { W0.live += dt; if (W0.live > W0.stall) { W0.stall = W0.live; W0.where = key; } if (W0.live > 40 && !free) { W0.live = -200; bug('no headway for 40 s of playing', key + ' | Pip ' + at(G.players[0]) + ', Bo ' + at(G.players[1])); } }
      if (I.left || I.right || I.jump || I.act || I.down) W0.idle = 0; else { W0.idle += dt; if (W0.idle > W0.idleMax) { W0.idleMax = W0.idle; W0.idleAt = G.time; } }
      if (!ride && !two) {
        const d = I.left ? -1 : I.right ? 1 : 0; if (p.face !== W0.dir) { W0.flips.push(G.time); W0.dir = p.face; } while (W0.flips.length && W0.flips[0] < G.time - 1.5) W0.flips.shift(); if (W0.flips.length > 6) { bug(`the computer trembles: turns ${W0.flips.length} times in 1.5 s`, at(p)); W0.flips = []; }
        if (d && p.alive && !(p.stun > 0) && Math.abs(p.x - W0.px) < 3 && d === W0.pushD && !I.act && Math.abs(p.vy) < 5) { W0.push += dt; if (W0.push > 2.2) { W0.push = -30; const o = me(); bug('the computer pushes against something for 2.2 s', at(p) + (d > 0 ? ' right' : ' left') + ', the person at ' + at(o)); } } else { W0.push = Math.min(0, W0.push); W0.px = p.x; W0.pushD = d; }
      }
      if (G.falls > W0.falls) { W0.falls = G.falls; W0.at.push(`${G.time.toFixed(0)}s ${F(X(me()) / T)},${F(me().y / T)}/${F(X(p) / T)},${F(p.y / T)}`); }
      if (trace && G.time > (W0.tr || 0)) { W0.tr = G.time + trace; lines.push(`${G.time.toFixed(1)} ${key} | Pip ${at(G.players[0])} Bo ${at(G.players[1])} ${Object.keys(I).filter(k => I[k] === true).join('+')}`); }
    }
    if (film && G.time > film[0] && G.time < film[1]) lines.push(G.time.toFixed(3) + ' ' + (versus ? st.tw.map(q => [q.x, q.y, q.vx, q.vy, q.g, q.stun, q.st || ''].map(v => (typeof v === 'number' ? +v.toFixed(1) : v)).join(' ')).join(' | ') : G.players.map(q => `${'PB'[q.id]} ${q.x.toFixed(1)},${(q.y + q.h).toFixed(1)} v ${q.vx | 0},${q.vy | 0} ${q.face > 0 ? '>' : '<'}${q.grounded ? '' : '^'}`).join(' | ')) + (versus ? ' ' + G.match.phase + G.match.round + ' ' + G.match.t.toFixed(2) + ' ' + JSON.stringify(st.end || 0) + ' ' : ' ') + Object.keys(I).filter(k => I[k] === true).join('+') + ' | the person: ' + Object.keys(me().input).filter(k => me().input[k] === true).join('+') + (M.seen ? ' sees ' + M.seen.map(h => h.slice(0, 3).map(v => (typeof v === 'number' ? Math.round(v) : v)).join(' ')).join(', ') : '') + (st.sled && st.sled.on ? ' sled ' + (st.sled.d | 0) : ''));
    for (const e of CPU.errs) bug('the computer brain threw: ' + e); if (hookErrs.size) bug('a level hook threw: ' + [...hookErrs].join(' ')); return '';
  };
  // the bus: what it was hit by, and how often
  const dents = {}; if (mode === 'tornadorun') { const M = MODES.tornadorun, was = M.hurt; M.hurt = function (st, cost, ...a) { const k = { 62: 'on the roof', 92: 'in the way', 96: 'a gate', 40: 'overhead', 120: 'the logs' }[cost] || cost; dents[k] = (dents[k] || 0) + 1; return was.call(this, st, cost, ...a); }; }
  const clear = () => { for (const k in dents) delete dents[k]; spots.length = 0; Z.next = toss * 1.5; Z.at = 0; for (const { M, mine, Q } of men) { Q.length = 0; for (const k in mine) delete mine[k]; Object.assign(M, { tapT: null, look: null, rd: -1, rest: 0, gone: 0, stray: 0, odd: 0, last: {}, paused: false, tapped: null, goneAt: between(12, 60), pauseAt: between(8, 40), next: between(4, 10) }); } W0.best.clear(); Object.assign(W0, { away: 0, awayAt: '', live: 0, falls: 0, at: [], flips: [], push: 0, stall: 0, idleMax: 0, idle: 0, tr: 0 }); Object.assign(count, { live: 0, moved: 0, acts: 0 }); };
  Object.assign(window, { __people: {
    open() { r0 = real(); delete G.results[i]; if (!quick) { Loading.open(i); return; } Painters.broken = true; Painters.on = false; P.loadLevel(i); G.introT = 0; }, loading() { tick(); return Loading.on; }, painting() { tick(); return Painters.on && !Painters.listed || Painters.on && [...Painters.tasks.values()].some(t => t.state === 'new' || t.state === 'sent'); },
    ready() { for (let t = 0, wait = 0.3; t < 3 && G.mode !== 'play'; t += 1 / fps) { tick(); if ((wait -= 1 / fps) < 0) { tap(CODE.jump); wait = 0.8; } } return G.mode; },
    go(until) { for (let k = 0, still = 0; G.mode === 'play' && G.time < until && k < 60000; k++) { const t = G.time; for (const { person, CODE, M } of men) { const v = person(1 / fps); for (const q in CODE) key(CODE[q], !!v[q] && !(q === 'left' && v.right)); M.last = v; } tick(); if (watch(G.time - t) === 'stuck') return { mode: 'stuck' }; still = G.time === t ? still + 1 : 0; if (still > 240) { bug('the clock stands still'); return { mode: 'stuck' }; } } return { mode: G.mode, t: G.time }; },
    result() { letGo(); for (let k = 0; k < 1.8 * fps; k++) tick(); const o = document.getElementById('overlay'), txt = o.innerText.replace(/\s+/g, ' ').trim(), res = G.results[i]; if (G.mode !== 'result' && G.mode !== 'clear') bug('no result card', G.mode); if (!res) bug('no result noted'); if (/undefined|NaN|null/.test(txt) || txt.length < 20) bug('the result card is wrong', txt.slice(0, 200)); return { txt, medal: res && res.medal && ['none', 'bronze', 'silver', 'gold'][res.medal.tier], stats: res && res.medal && res.medal.values, win: res && res.winner, wins: G.match && G.match.wins, falls: G.falls }; },
    again() { tap('KeyR'); clear(); for (let k = 0; k < 30; k++) tick(); if (G.mode === 'ready') this.ready(); if (G.mode !== 'play') bug('R did not start again', G.mode); if (G.time > 3 || G.falls || versus && (G.match.wins[0] || G.match.wins[1] || G.match.round !== 1)) bug('the second game did not start afresh', JSON.stringify([G.time, G.falls])); return G.mode; },
    end: () => ({ bugs, lines, dents: mode === 'tornadorun' ? `${G.mst.got} balloons, ${G.mst.saved.length} rescued, ${G.mst.dents} dents: ` + Object.entries(dents).map(q => q[1] + ' ' + q[0]).join(', ') : '', count, stall: Math.round(W0.stall), where: W0.where, idle: Math.round(W0.idleMax), idleAt: Math.round(W0.idleAt || 0), at: W0.at, falls: W0.falls, said, late, away: W0.away, awayAt: W0.awayAt }), draw() { n = 0; own = false; paint(1 / 60); own = true; }, bugs,
  } });
}

(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(f => srv.listen(0, f)); const base = 'http://127.0.0.1:' + srv.address().port + '/index.html?lumen=' + (flag('light') ? 1 : 0);
  const browser = await chromium.launch(flag('light') ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), all = []; if (shots) fs.mkdirSync(shots, { recursive: true });
  const run = async (code, kind, seed, as) => {
    const t0 = Date.now(), ctx = await browser.newContext({ viewport: { width: shots ? 960 : 640, height: shots ? 540 : 360 } }), page = await ctx.newPage(), errs = [], N = KINDS.concat(FREE).indexOf(kind), free = FREE.includes(kind), pics = []; page.on('pageerror', e => errs.push('page error: ' + String(e.stack || e).slice(0, 300))); page.on('console', m => { if ((/error|warning/.test(m.type()) || /Lighting is off|painter: /.test(m.text())) && !(quick && /Failed to load resource/.test(m.text())) && !/favicon|AudioContext|GPU stall|WebGL/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
    const sk = skill === 'mix' ? ['normal', 'hard', 'easy'][(seed + N) % 3] : skill, w = as !== undefined ? as : who === 'mix' ? (seed + N) % 2 : +who, snap = async () => { if (shots) { await page.evaluate(() => __people.draw()); pics.push(await page.screenshot({ type: 'jpeg', quality: 78 })); } }; let load = 0, done = 0;
    try {
      if (quick) await page.route(/fonts\.g/, r => r.abort()); await page.goto(base); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); await page.evaluate(inPage, { code, kind, seed, who: w, skill: sk, draw, quick, free, talk, two, toss, react: +opt('react', 0.3), trace: +opt('trace', 0), film: opt('film', '') ? opt('film').split(',').map(Number) : null });
      await page.evaluate(() => __people.open()); while (await page.evaluate(() => __people.loading())) { await new Promise(f => setTimeout(f, 12)); if (Date.now() - t0 > 120000) throw Error('the loading screen never ends'); } load = Date.now() - t0; while (Date.now() - t0 < 90000 && await page.evaluate(() => __people.painting())) await new Promise(f => setTimeout(f, 25));
      for (let q = 0; q < reps; q++) {
        const m = q ? await page.evaluate(() => __people.again()) : await page.evaluate(() => __people.ready()); if (m !== 'play') throw Error('the ready card did not start the level: ' + m); await snap(); let r = {};
        for (let t = every; ; t += every) { const to = Math.min(t, maxT); if (quick) r = await page.evaluate(t => __people.go(t), to); else do { const a = Date.now(); r = await page.evaluate(() => Object.assign(__people.go(__pipbo.G.time + 0.2), { busy: Painters.on && Painters.wait + Painters.nearby > 0 })); if (r.busy) await new Promise(f => setTimeout(f, Math.max(0, 200 - Date.now() + a))); } while (r.mode === 'play' && r.t < to); if (r.mode !== 'play' || t >= maxT) break; await snap(); }   // (with pictures in short pieces: between two of them the page hears from its painters, as it does in a real game, and while they are busy the clock runs no faster than a real one)
        const e = await page.evaluate(() => __people.end()), z = r.mode === 'play' || r.mode === 'stuck' ? {} : await page.evaluate(() => __people.result()); await snap(); if (e.lines.length) console.log(e.lines.join('\n'));
        const b = await page.evaluate(() => __people.bugs.splice(0)); if (r.mode === 'play' && !free) b.push({ t: maxT, what: 'not finished after ' + maxT + ' s', more: e.where || '' }); const bad = errs.splice(0), ok = !b.length && !bad.length; all.push({ code, ok }); done++;
        console.log(`${ok ? 'ok ' : 'BUG'} ${code} ${kind.padEnd(6)} s${seed}${reps > 1 ? '.' + q : ''} ${w ? 'Bo ' : 'Pip'}${two ? ' with a ' + (two === 'same' ? kind : two) + ' person' : ''}${code === '33-4' && !two ? ' against ' + sk : ''} | ${r.mode === 'play' ? 'open' : r.mode === 'stuck' ? 'stuck' : z.wins ? 'Pip ' + z.wins.join('-') + ' Bo' : 'cleared ' + (z.medal || '') + ' ' + JSON.stringify(z.stats || '').replace(/(\.\d)\d+/g, '$1')} in ${Math.round(r.t || 0)} s, falls ${e.falls}${e.at.length > 3 ? ' (' + e.at.join('; ') + ')' : ''} | longest without headway ${e.stall} s${e.stall > 25 ? ' (' + e.where + ')' : ''}, computer still ${e.idle} s at ${e.idleAt} s, ${(e.count.acts / (e.count.live || 1) * 60).toFixed(0)} presses/min${e.dents ? ' | ' + e.dents : ''}${talk ? ` | the computer spoke in ${e.said.n} pictures` : ''}${e.away > 2 ? ` | out of the picture for ${e.away.toFixed(0)} s: ${e.awayAt}` : ''}${quick ? '' : ` | something in the picture still unpainted for ${(e.late.max / 1000).toFixed(1)} s at ${Math.round(e.late.at)} s`} | load ${(load / 1000).toFixed(1)} s, all ${((Date.now() - t0) / 1000).toFixed(0)} s`);
        for (const x of b) console.log(`      ${x.t} s: ${x.what}${x.more ? ' (' + x.more + ')' : ''}`); for (const x of [...new Set(bad)].slice(0, 6)) console.log('      ' + x.replace(/\n/g, ' '));
      }
    } catch (e) { if (!done) all.push({ code, ok: false }); console.log(`BUG ${code} ${kind} s${seed} ${w ? 'Bo' : 'Pip'}: ${String(e.message || e).slice(0, 300)} ${errs.join(' | ').slice(0, 400)}`); }
    if (shots && pics.length) { const H = await ctx.newPage(); await H.setViewportSize({ width: 1600, height: Math.ceil(pics.length / 5) * 180 }); await H.setContent(`<body style="margin:0;background:#111;font-size:0">${pics.map(b => `<img width=320 height=180 src="data:image/jpeg;base64,${b.toString('base64')}">`).join('')}`); await H.screenshot({ path: path.join(shots, `${code}-${kind}${w}s${seed}.jpg`), type: 'jpeg', quality: 82 }); }
    await ctx.close().catch(() => {});
  };
  const list = opt('runs', ''), jobs = list ? codes.flatMap(c => list.split(',').map(r => { const m = /^([a-z]+)([01])s(\d+)$/.exec(r); return [c, m[1], +m[3], +m[2]]; })) : codes.flatMap(c => seeds.flatMap(s => kinds.map(k => [c, k, s]))), work = async () => { while (jobs.length) await run(...jobs.shift()); };
  await Promise.all(Array.from({ length: +opt('jobs', 3) }, work)); await browser.close(); srv.close();
  for (const c of codes) { const q = all.filter(a => a.code === c); console.log(`--- ${c}: ${q.filter(a => a.ok).length} of ${q.length} runs without a bug`); }
})();
