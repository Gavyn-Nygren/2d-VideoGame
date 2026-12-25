#!/usr/bin/env node
// 25-1 Defend the Heart, the computer beside a simulated person, whole games from the first evening to the result card.
// The person presses real keys through the game's own key reading, 60 times a second, and sees things late like people do.
// Styles that play to a plan (the level's own idea of a good plan, with a person's fingers and eyes):
//   good     quick and careful                    slow     thinks long, looks away for 1.5-4 s now and then
//   late     does nothing for 40 s, reacts late, misses every third press
//   mash     presses everything                   away     puts the keys down for 45 s now and then
// Styles that play their own way:
//   gunner   never builds: stays by the heart, shoots at what comes, buys guns with every coin
//   outside  fights out in the fields, on the wrong side of the wall
//   builder  puts blocks up wherever they happen to be, high and wide
//   digger   digs holes, tunnels and shafts, under the fort too
//   taker    pulls blocks out of the walls the computer has built
//   shadow   goes and stands where the computer is            rush   calls the next wave whenever it can
//   chaos    any keys at all                              held   holds the same key (or two) down for the whole game
//   medic    stays by the heart, heals it whenever it is hurt and saves every coin for that (may not hold out for ever)
//   hints    presses only what the tags over the hero's head say, a moment late, and strolls about in between
//   shelter  shuts itself in with the heart, walls and a roof, and patches the hole after every wave (its blocks cost nothing)
// Usage: node tools/w25/people.js [--styles=good,slow] [--who=pip,bo] [--seeds=1,2] [--max=2700] [--jobs=1]
//        [--pair=slow (two people: the other one plays like this, and no computer)] [--toss=20 (every 20 s somebody finds himself anywhere on the farm)]
//        [--trace=5] [--shots=folder --every=20 --light (the light on: slow without a graphics chip)] [--from=6 (start with this wave due and coins for it)] [--window=700,720,6 (log every 6th step)]
// Without --shots nothing is drawn; with it one step in 30 is (--pace=60: one a second). A run is clean when the game ends by itself, nothing threw, nothing hung in the air, nobody
// stood inside a block, no wave went on for ever, and the computer was never lost, stuck or trembling. Every run has a page of its own, so that a seed always plays the same game.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ALL = 'good,slow,late,mash,away,gunner,outside,builder,digger,taker,shadow,rush,chaos,shelter,hints,held,medic', shots = opt('shots', ''), trace = +opt('trace', 0);

/* runs in the page */
async function run({ human, style, seed, max, trace, every, pace, from, win, pair, toss }) {
  const FEEL = {
    good: { react: 0.14, jit: 0.03 }, slow: { react: 0.34, jit: 0.07, pause: [1.5, 4], pevery: [4, 9] }, late: { react: 0.5, jit: 0.12, miss: 0.33, start: 40 },
    mash: { react: 0.16, jit: 0.06, mash: 1.2, hop: 0.7 }, away: { react: 0.2, jit: 0.05, pause: [40, 50], pevery: [60, 160] },
    gunner: { react: 0.2, jit: 0.05, own: true }, outside: { react: 0.2, jit: 0.05, own: true }, builder: { react: 0.2, jit: 0.05, own: true }, digger: { react: 0.2, jit: 0.05, own: true }, taker: { react: 0.2, jit: 0.05, own: true },
    shadow: { react: 0.2, jit: 0.05, own: true }, rush: { react: 0.12, jit: 0.03, own: true }, chaos: { react: 0.1, jit: 0.05, own: true }, shelter: { react: 0.2, jit: 0.05, own: true },
    held: { react: 0.2, jit: 0.05, own: true }, medic: { react: 0.2, jit: 0.05, own: true }, hints: { react: 0.3, jit: 0.1, own: true },
  };
  window.__seed(seed * 7919 + human * 101 + style.length * 13 + style.charCodeAt(0) * 977);
  const R = Math.random, pick = ([a, b]) => a + R() * (b - a);
  CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; Object.assign(CPU.cfg, { players: pair ? 2 : 1, human, skill: 'normal' }); cpuApplyCfg(); G.manual = false;
  const i = LEVELS.findIndex((l, k) => levelCode(k) === '25-1'); delete G.results[i]; loadLevel(i); G.introT = 0;
  const H = G.players[human], A = G.players[1 - human], brain = cpuBrainFor(G.level.def), M = MODES.zombiefort, KEYS1 = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', down: 'KeyS', act: 'KeyF' }, KEYS2 = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', down: 'ArrowDown', act: 'Slash' };
  if (win && win[3]) { const th = brain.think; brain.think = function (S, p, ...r) { const o = th.call(this, S, p, ...r) || {}; if (p === A) (S.dbg = S.dbg || []).push(`[${Object.keys(o).filter(k => o[k]).map(k => k + (o[k] === 'tap' ? '!' : ''))} g${+p.grounded} x${(p.x + 11).toFixed(1)} v${Math.round(p.vx)} f${p.face} ${+!!p.onPartner} ${S.job ? S.job.key : "-"} ${S.climb ? "C" + S.climb.t.toFixed(2) + "," + S.climb.t1.toFixed(2) : ""} ${th.g || ""}]`); return o; }; } // (what the computer wants, step by step)
  const bugs = [], said = [], log = [], pics = [], waves = [], ring = []; const bug = (s, more) => { if (bugs.length < 6 && !bugs.includes(s)) bugs.push(s + (more ? '\n         ' + ring.join('\n         ') + '\n' + around() : '')); };
  // what stands round the computer, and the way it wants to go
  const around = () => { const cx = Math.floor((A.x + 11) / 30), cy = Math.floor((A.y + 25) / 30), out = []; for (let y = cy - 6; y <= cy + 4; y++) { let r = ''; for (let x = cx - 9; x <= cx + 9; x++) { const c = M.cellAt(x, y), hh = Math.floor((H.x + 11) / 30) === x && Math.floor((H.y + 25) / 30) === y; r += x === cx && y === cy ? 'A' : hh ? 'H' : c ? (c.k === 'bed' ? '=' : c.by < 0 ? ':' : c.k[0]) : ' '; } out.push('         ' + String(y).padStart(2) + ' ' + r); } return out.join('\n') + `\n         (first column ${cx - 9})`; };
  let lay = [0, ''], now = 1e7, t = 0, tossT = toss, last = 0, flips = [], dir0 = 0, twitch = 0, twitchAt = 0, trembles = 0, lostT = 0, home = true, lostMax = 0, lostSum = 0, stillT = 0, ax = 0, ay = 0, idle = { h: 0, t: 0, at: -9, x: 0, y: 0 }, wv = 0, wt0 = 0, wall0 = performance.now(), slowest = 0, inside = [0, 0], sig = '', sigT = 0;
  if (from) { const st = G.mst; st.wave = from; st.buildT = 60; st.coins = from * 22; st.res = { dirt: 30, wood: 40, stone: 30, iron: 8 }; }
  let heart0 = G.mst.heart; const hurt = [], broke = [], lasts = [], purse = [], stuff = [], begin = []; let ver0 = -1, nb0 = 0;
  // a person: a head (mind or plan) and fingers. keep() presses and lets go of the real keys for one step
  const eyes = [[], []], told = {}; if ([style, pair].includes('hints')) { const was = HUD.prompt; HUD.prompt = function (id, what, s = '', o) { if (window.__ask) eyes[id].push([[].concat(what), s]); return window.__ask ? undefined : was.call(this, id, what, s, o); }; }
  const person = (H, A, style, KEYS) => {
    const me = H.id, F = FEEL[style], mem = {}, key = {}; if (brain.reset) brain.reset(mem, H, cpuInfo(H)); for (const k in KEYS) key[k] = { on: false, t: 9, want: false, wt: 0, delay: 0 };
    const own = { n: 0, w: {}, x: 720, goal: null };
    // the ones with a mind of their own: a thought every 0.2 to 0.8 s
    const mind = () => {
      const st = G.mst, w = {}, cx = H.x + 11, HXc = M.HX, near = st.zs.filter(z => z.hp > 0 && !z.hid).sort((a, b) => Math.abs(a.px - cx) - Math.abs(b.px - cx))[0];
      const go = (x, tol = 14) => { if (cx < x - tol) w.right = true; else if (cx > x + tol) w.left = true; else return true; const wallAhead = H.grounded && Math.abs(H.vx) < 8 && own.push > 0.15; if (wallAhead || (!H.grounded && (own.up = own.up && H.vy < 40))) { w.jump = true; own.up = true; } return false; };
      own.push = (H.input.left || H.input.right) && Math.abs(H.vx) < 8 ? (own.push || 0) + 1 / 60 : 0; if (st.climb[me]) { w.jump = true; }
      const shoot = z => { const dx = z.px - cx; if (Math.sign(dx) !== H.face && Math.abs(dx) > 8) { w[dx < 0 ? 'left' : 'right'] = true; return; } w.act = Math.floor(t * 5) % 2 === 0; w.down = z.py > H.y + 60 && Math.abs(dx) < 160; };
      const wander = (a, b, every) => { if ((own.gt = (own.gt || 0) - 1 / 60) <= 0) { own.gt = pick(every); own.goal = pick([a, b]); own.op = Math.floor(R() * 6); } return go(own.goal === null ? HXc : own.goal, 12); };
      const pad = x => { if (go(x, 9)) { w.down = true; w.act = true; } };
      if (style === 'chaos') { if ((own.wn = (own.wn || 0) - 1 / 60) <= 0) { own.wn = 0.12 + R() * 1.1; const s = R(); own.w = { left: s < 0.38, right: s > 0.55, jump: R() < 0.35, down: R() < 0.3, act: R() < 0.5 }; } return own.w; }
      if (style === 'held') return Object.fromEntries([['left'], ['right'], ['jump'], ['down'], ['act'], ['right', 'act'], ['left', 'jump'], ['down', 'act'], ['jump', 'act'], ['right', 'jump', 'act']][seed % 10].map(k => [k, true]));
      if (style === 'hints') { // what stands over the head, read once and done a moment later, for as long as people hold a button; between the hints a stroll
        const sum = [st.ver, st.coins, st.heart, st.charge, st.stats.shots[me], st.trees.map(q => q.wood).join(''), !!st.carry[me], ...Object.values(st.res)].join(), tips = eyes[me];
        if (own.tip) { const q = own.tip; if ((q.left -= 1 / 60) > 0) { for (const k of q.what) w[k] = !(q.tap && k === 'act') || Math.floor(q.left * 5) % 2 === 0; return w; } const r = told[q.s] = told[q.s] || [0, 0]; r[0]++; if (q.sum === sum) { r[1]++; own.dull = (own.dull || 0) + 1; own.rest = own.dull > 2 ? 4 : 1; } else own.dull = 0; own.tip = null; own.rest = Math.max(own.rest || 0, 0.4); return w; }
        if ((own.rest = (own.rest || 0) - 1 / 60) <= 0 && tips.length) { own.see = (own.see || 0) + 1 / 60; if (own.see > F.react) { const [what, s] = tips[0]; own.see = 0; own.tip = { what, s, sum, tap: /tap/.test(s), left: /hold/.test(s) ? pick([0.7, 3]) : pick([0.6, 1.1]) }; } return w; } own.see = 0;
        if (near && Math.abs(near.px - cx) < 260 && st.did[me].tap) { shoot(near); return w; }
        if (eyes.go != null && own.op < 3) { go(eyes.go, 10); return w; } wander(120, 1320, [3, 9]); if (own.op === 4 && st.did[me].chop && Math.floor(t / 2) % 3 === 0) { w.act = true; w.left = w.right = false; } return w;
      }
      if (style === 'gunner') {
        if (near && Math.abs(near.px - cx) < 330) { shoot(near); return w; }
        const lv = st.gun[me]; if (lv < 6 && st.coins >= ZF.gunCost[lv + 1]) { pad(ZF.pads.guns * 30 + 15); return w; }
        go(HXc + (me ? 60 : -60)); return w;
      }
      if (style === 'medic') { if (st.heart < 81 && st.coins >= ZF.repairCost) { if (go(HXc, 20)) { w.down = true; w.act = true; } return w; } if (near && Math.abs(near.px - cx) < 330) { shoot(near); return w; } go(HXc, 20); return w; }
      if (style === 'outside') { if (near && Math.abs(near.px - cx) < 300 && st.phase === 'wave') { shoot(near); return w; } wander(me ? 1080 : 90, me ? 1350 : 360, [4, 12]); return w; }
      if (style === 'builder') { if (near && Math.abs(near.px - cx) < 90) { shoot(near); return w; } wander(150, 1290, [1, 6]); if (own.op < 3) { w.act = true; w.left = w.right = false; if (own.op === 0) { w.jump = true; w.down = true; } if (own.op === 1 && Math.floor(t) % 3 === 0) w[H.face > 0 ? 'right' : 'left'] = true; } return w; }
      if (style === 'digger') { if (near && Math.abs(near.px - cx) < 90) { shoot(near); return w; } wander(150, 1290, [2, 9]); if (own.op < 4) { w.act = true; w.down = own.op < 3; if (Math.floor(t * 2) % 5) w.left = w.right = false; } return w; }
      if (style === 'taker') { if (near && Math.abs(near.px - cx) < 90) { shoot(near); return w; } const side = own.op % 2 ? 1 : -1; wander(HXc + (side > 0 ? 130 : -280), HXc + (side > 0 ? 280 : -130), [2, 7]); if (own.op < 4 && own.goal !== null) { w.down = true; w.act = Math.floor(t * 1.4) % 3 > 0; w.jump = false; } return w; }
      if (style === 'shadow') { const d = A.x + 11 - cx; if (near && Math.abs(near.px - cx) < 160 && Math.floor(t / 5) % 2) { shoot(near); return w; } go(A.x + 11, 6); if (Math.abs(d) < 40 && A.y < H.y - 50) w.jump = Math.floor(t * 3) % 2 === 0; return w; }
      if (style === 'shelter') {
        const [x0, x1, top] = [[20, 27, 9], [19, 28, 8], [16, 31, 7]][seed % 3]; own.pt = (own.pt || 0) - 1 / 60;
        if (t > 25 && st.phase === 'build' && own.pt <= 0) { const l = []; for (let y = 13; y >= top; y--) l.push([x0, y], [x1, y]); for (let k = 1; x0 + k < x1 - k + 1; k++) l.push([x0 + k, top], [x1 - k, top]); const c = l.find(q => !M.cellAt(...q) && !M.canPlace(...q, 'wood') && !G.players.some(p => Math.abs(p.x + 11 - q[0] * 30 - 15) < 27 && Math.abs(p.y + 13 - q[1] * 30 - 15) < 29)); own.pt = 0.35; if (c) { ZFK.setCell(c[0], c[1], ZFK.mk('wood', me)); own.pw = t; } }
        if (near && Math.abs(near.px - cx) < 240) { shoot(near); return w; } if (go(HXc + (me ? 20 : -20), 12) && st.phase === 'build' && t - (own.pw || 0) > 9 && t > 60) w.down = true; return w;
      }
      if (style === 'rush') { if (st.phase === 'wave') { if (near && Math.abs(near.px - cx) < 420) { shoot(near); return w; } go(HXc + (me ? 60 : -60)); return w; } if (go(HXc + (me ? 20 : -20), 12)) w.down = true; return w; }
      return w;
    };
    const plan = () => { const info = cpuInfo(H); info.partnerCpu = true; const raw = brain.think(mem, H, A, 1 / 60, info) || {}, lastRaw = CPU.last[me] || {}, want = {}; for (const k in KEYS) want[k] = raw[k] === 'tap' ? !lastRaw[k] : !!raw[k]; CPU.last[me] = want; return Object.assign({}, want); };
    const st = { pause: 0, pn: F.pevery ? pick(F.pevery) : 1e9 };
    return { KEYS, keep() {
      const want = F.own ? mind() : plan();
      for (const k in KEYS) want[k] = !!want[k];
      if (F.mash && R() < F.mash / 60) want.act = true; if (F.hop && R() < F.hop / 60) want.jump = true;
      if ((st.pn -= 1 / 60) <= 0) { st.pn = pick(F.pevery); st.pause = pick(F.pause); } st.pause -= 1 / 60;
      if (st.pause > 0 || t < (F.start || 0)) { for (const k in want) want[k] = false; if (st.pause > 14.5 || (F.start && t % 12 < 0.1)) want.jump = false; }
      st.quiet = Object.values(key).some(q => q.on) ? 0 : (st.quiet || 0) + 1 / 60; if (st.quiet > 7 && !(st.fidget > 0) && !(st.pause > 0) && t > (F.start || 0)) { st.fidget = 0.9; st.fd = R() < 0.5 ? 'left' : 'right'; } if ((st.fidget -= 1 / 60) > 0) want[st.fd] = true; // (nobody sits quite still)
      // fingers: a key follows the wish late, stays down for a moment, and rests before the next press
      const busy = key.left.on || key.right.on;
      for (const k in KEYS) {
        const q = key[k], fast = k === 'jump' || k === 'act' || k === 'down'; q.t += 1 / 60; q.wt += 1 / 60;
        if (want[k] !== q.want) { q.want = want[k]; if (fast ? want[k] && !q.queued : true) { q.wt = 0; q.delay = fast ? R() * F.jit * 2 : busy ? R() * F.jit : F.react * (0.7 + R() * 0.6); q.skip = fast && !!F.miss && R() < F.miss; } }
        if (fast && want[k] && !q.on && !q.skip) q.queued = true; const g = fast ? (want[k] || q.queued) && !q.skip : want[k];
        if (!q.on && g && q.wt >= q.delay && q.t > 0.07) { q.on = true; q.t = 0; q.queued = false; keys.add(KEYS[k]); } else if (q.on && !want[k] && q.t > 0.06 && (fast || q.wt >= q.delay * 0.6)) { q.on = false; q.t = 0; keys.delete(KEYS[k]); }
      }
    } };
  };
  const farm = (a, b) => { const map = []; for (let y = a; y < b; y++) { let r = ''; for (let x = 0; x < 48; x++) { const c = M.cellAt(x, y), q = G.players.find(p => Math.floor((p.x + 11) / 30) === x && Math.floor((p.y + 25) / 30) === y); r += q ? (q === H ? 'H' : 'A') : c ? (c.k === 'bed' ? '=' : c.by < 0 ? ':' : c.k[0]) : ' '; } map.push(String(y).padStart(2) + ' ' + r); } return map; };
  const people = [person(H, A, style, pair && human ? KEYS2 : KEYS1)]; if (pair) people.push(person(A, H, pair, human ? KEYS1 : KEYS2));
  while (t < max && G.mode === 'play') {
    const bub = CPU.bubbles[A.id], word = bub && bub.t > 0 ? bub.text : ''; if (word && said[said.length - 1] !== word) said.push(word);
    if (told && [style, pair].includes('hints') && Math.round(t * 60) % 6 === 0) { const m = G.mst; m.v = m.v || ZFD.seen(); const d = m.v.dt; m.v.dt = 0.1; eyes[0].length = eyes[1].length = 0; window.__ask = true; ZFD.prompts(m); window.__ask = false; m.v.dt = d; eyes.go = HUD.pts.length ? HUD.pts[0][0] : null; HUD.pts.length = 0; }
    if (toss && (tossT -= 1 / 60) <= 0) { tossT = toss * (0.6 + 0.8 * R()); const p = G.players[R() < 0.5 ? 0 : 1]; for (let k = 0; k < 40; k++) { const x = 2 + Math.floor(R() * 44), y = 4 + Math.floor(R() * 19); if (M.cellAt(x, y) || M.inHeart(x, y)) continue; if (p.alive) { p.x = x * 30 + 4; p.y = (y + 1) * 30 - p.h; p.vx = p.vy = 0; } break; } }
    for (const q of people) q.keep();
    const n = Math.round(t * 60); window.__draw = !!every && n % pace === 0; now += 1000 / 60; const c0 = performance.now(); window.__tick(now); if (!window.__draw) slowest = Math.max(slowest, performance.now() - c0); t += 1 / 60;
    if (G.mode !== 'play') break; if (n % 1200 === 0) await new Promise(r => setTimeout(r, 0));
    /* ---------- is anything wrong? ---------- */
    const m = G.mst, cell = (x, y) => M.cellAt(x, y);
    if (n % 60 === 0) {
      ZFL.settle(m); // (whatever is loose now must be in the air, not in the grid)
      for (let y = 0; y < ZF.rows; y++) for (let x = 0; x < ZF.cols; x++) { const c = cell(x, y); if (c && c.k !== 'bed' && !cell(x + 1, y) && !cell(x - 1, y) && !cell(x, y + 1) && !cell(x, y - 1)) bug(`a block hangs in the air at ${x},${y}, ${t.toFixed(0)} s`); if (!!(c && c.k !== 'turret') !== (G.level.grid[y][x] === '#')) bug(`the grid and the blocks differ at ${x},${y}`); }
      if (m.falls.some(f => f.dy > 900)) bug('a block falls for ever'); for (const z of m.zs) if (!Number.isFinite(z.px) || !Number.isFinite(z.py)) bug('a zombie is nowhere');
    }
    for (const p of G.players) {
      if (!p.alive) { inside[p.id] = 0; continue; } if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) { bug('a hero is nowhere'); break; }
      const q = M.wallAt(Math.floor((p.x + 11) / 30), Math.floor((p.y + 13) / 30)); inside[p.id] = q ? inside[p.id] + 1 / 60 : 0; if (inside[p.id] > 0.5 && inside[p.id] < 0.52) bug(`${p === H ? 'the person' : 'the computer'} is inside a block at ${t.toFixed(0)} s`);
    }
    if (m.phase === 'wave' && m.wave !== wv) { wv = m.wave; wt0 = t; purse.push(m.coins); begin.push(Math.round(m.heart)); stuff.push(m.res.wood + '/' + m.res.stone + '/' + m.res.iron); if (trace) log.push(...farm(5, 18)); } if (m.phase === 'wave' && !m.idle && t - wt0 > 240) { bug(`wave ${wv} goes on for ever: ${m.zs.map(z => `${z.kind}@${z.cx},${z.cy} ${z.act ? z.act.type : z.st}`).slice(0, 4).join(' ')}`); const z = m.zs.find(q => !ZF.zombies[q.kind].boss && q.act); if (z) { const K = ZFK, out = []; K.movesFrom(z.cx, z.cy, 2, 3, out, false, 0); log.push(`stuck ${z.kind} ${z.cx},${z.cy} px ${z.px.toFixed(0)},${z.py.toFixed(0)} solid ${!!K.zSolid(z.cx, z.cy)} tun ${!!K.tunOK(z.cx, z.cy)} sup ${!!K.supported(z.cx, z.cy)} way ${m.fields.w[K.idx(z.cx, z.cy)]} moves ${out.map((v, k) => k % 2 ? v.toFixed(1) : `${v % 48},${v / 48 | 0}=${m.fields.w[v].toFixed(1)}`).join(' ')} act ${JSON.stringify(z.act)}`); for (let y = z.cy - 4; y <= z.cy + 4; y++) log.push(`  row ${y} ` + Array.from({ length: 11 }, (_, k) => { const c = K.cellAt(z.cx - 5 + k, y); return (c ? c.k.slice(0, 3) + (c.by < 0 ? 'n' : 'b') : '.').padEnd(5) + (m.fields.w[K.idx(z.cx - 5 + k, y)] || 0).toFixed(0).padEnd(5); }).join('')); } break; } if (m.idle) wt0 += 1 / 60;
    if (m.phase === 'build') for (const c of m.crates) if (!c.air) { c.lay = (c.lay || 0) + 1 / 60; if (c.lay > lay[0]) lay = [c.lay, `${Math.floor(c.x / 30)},${Math.floor((c.y - 1) / 30)}`]; }
    if (m.heart < heart0) hurt[m.wave - 1] = (hurt[m.wave - 1] || 0) + heart0 - m.heart; heart0 = m.heart;
    if (m.ver !== ver0) { ver0 = m.ver; const nb = m.cell.reduce((q, c) => q + (c && c.by >= 0 ? 1 : 0), 0); if (nb < nb0 && m.phase === 'wave') broke[m.wave - 1] = (broke[m.wave - 1] || 0) + nb0 - nb; nb0 = nb; }
    if (m.phase === 'wave') lasts[m.wave - 1] = t - wt0;
    if (m.phase === 'build' && waves.length < m.wave - 1) waves.push(Math.round(m.heart));
    { const S = CPU.st[A.id], e = S.nav && S.nav.cur; if (n % 5 === 0) { ring.push(`${t.toFixed(2)} ${(A.x + 11).toFixed(0)},${(A.y + 26).toFixed(0)} v ${Math.round(A.vx)},${Math.round(A.vy)}${A.grounded ? '' : ' air'} ${['left', 'right', 'jump', 'down', 'act'].map(k => (A.input[k] ? k[0] : '.')).join('')} ${S.job ? S.job.key + '@' + S.job.tx + ',' + S.job.ty : '-'}${S.climb ? ' climb' + S.climb.tx + ',' + S.climb.ty : ''}${S.air ? ' air' : ''} ${S.nav ? S.nav.status : ''} ${e && S.g && S.g.cells[e.to] ? e.kind + '>' + S.g.cells[e.to].tx + ',' + S.g.cells[e.to].ty : ''}`); if (ring.length > 26) ring.shift(); } }
    // the computer: trembling (many turns in one spot), cut off from its fort, or standing about with something to do
    const S = CPU.st[A.id], d = (A.input.right ? 1 : 0) - (A.input.left ? 1 : 0); if (d && d !== dir0) { if (dir0) flips.push([t, A.x]); dir0 = d; } flips = flips.filter(f => t - f[0] < 2); const spread = flips.length ? Math.max(...flips.map(f => f[1])) - Math.min(...flips.map(f => f[1])) : 0;
    if (spread < 26 && A.alive && m.phase === 'wave') if (flips.length > twitch) { twitch = flips.length; twitchAt = t; }
    if (!pair && flips.length > 7 && spread < 26 && A.alive && !m.zs.some(z => Math.abs(z.px - A.x) < 80)) { trembles++; if (trembles === 60) bug(`the computer trembles at ${t.toFixed(0)} s (${A.x.toFixed(0)},${A.y.toFixed(0)}) job ${S.job && S.job.key}`, 1); } else if (!flips.length) trembles = 0;
    if (!pair && A.alive && !m.idle && m.phase !== 'over' && S.g && S.heart) { /* (S.back is all ones when it has given up on a way: ask the map itself) */ const c = A.grounded && navFrom(S.g, A); if (A.grounded) home = !!c && !!(S.heart.back[c.i] || (S.open && S.open.back[c.i])); const ok = home; lostT = ok ? 0 : lostT + 1 / 60; if (!ok && m.phase === 'wave') { lostSum += 1 / 60; lostMax = Math.max(lostMax, lostT); } if (lostT > 25 && lostT < 25.02) bug(`the computer is cut off at ${t.toFixed(0)} s (${Math.floor((A.x + 11) / 30)},${Math.floor((A.y + 25) / 30)}) job ${S.job && S.job.key}`, 1); } else if (!A.alive) lostT = 0;
    const far = S.job && S.job.tx != null && Math.abs(A.x + 11 - S.job.tx * 30 - 15) > 60, doing = S.job && (far || !['ready', 'guard'].includes(S.job.kind)) ? S.job.key : ''; if (A.alive && doing && !m.idle && Math.abs(A.x - ax) < 3 && Math.abs(A.y - ay) < 3) stillT += 1 / 60; else { stillT = 0; ax = A.x; ay = A.y; }
    const sg = doing + m.ver + m.coins + m.stats.shots[A.id] + m.trees.map(q => q.wood).join(''); if (sg !== sig) { sig = sg; stillT = 0; } if (!pair && stillT > 8 && stillT < 8.02) bug(`the computer stands about at ${t.toFixed(0)} s (${Math.floor((A.x + 11) / 30)},${Math.floor((A.y + 25) / 30)}) with ${doing} to do`, 1);
    // ... or doing nothing at all while the heart is being eaten
    if (m.heart < idle.h) idle.at = t; idle.h = m.heart; if (m.phase === 'wave' && !m.idle && A.alive && t - idle.at < 2.5 && m.zs.some(z => !z.hid && Math.abs(z.px - M.HX) < 130) && !A.input.act && m.stats.shots[A.id] === idle.n && Math.hypot(A.x - idle.x, A.y - idle.y) < 4) idle.t += 1 / 60; else { idle.t = 0; idle.n = m.stats.shots[A.id]; idle.x = A.x; idle.y = A.y; }
    if (!pair && idle.t > 6 && idle.t < 6.02) bug(`the computer does nothing while the heart is eaten, at ${t.toFixed(0)} s (${Math.floor((A.x + 11) / 30)},${Math.floor((A.y + 25) / 30)}), job ${S.job && S.job.key}, by ${m.zs.filter(z => Math.abs(z.px - M.HX) < 130).map(z => `${z.kind}@${z.cx},${z.cy}`).slice(0, 4).join(' ')}`, 1);
    if (every && t - last >= every) { last = t; window.__draw = true; render(1 / 60); pics.push(canvas.toDataURL('image/jpeg', 0.85)); }
    if (win ? t > win[0] && t < win[1] && n % (win[2] || 6) === 0 : n % Math.round((trace || 1) * 60) === 0) { const ks = p => ['left', 'right', 'jump', 'down', 'act'].map(k => (p.input[k] ? k[0] : '.')).join(''), at = p => (p.alive ? `${((p.x + 11) / 30).toFixed(1)},${((p.y + 25) / 30).toFixed(1)}` : 'down'); log.push(`${t.toFixed(1)} ${m.phase} w${m.wave} heart ${Math.round(m.heart)} coins ${m.coins} ${Object.values(m.res).join('/')} zs ${m.zs.length}  person ${at(H)} ${ks(H)}  computer ${at(A)} ${ks(A)} ${S.job ? S.job.key + '@' + S.job.tx + ',' + S.job.ty : '-'}${S.climb ? ' climb' : ''}${S.air ? ' air' : ''} vx ${Math.round(A.vx)} face ${A.face} tg ${JSON.stringify(M.target(A)).slice(0, 60)}${win && win[3] ? ' ' + (S.dbg || []).splice(0).join(' ') : ''} ${word}`); if (!trace && !win && log.length > 45) log.shift(); }
    if (bugs.length > 3) break;
  }
  for (const q of people) for (const k in q.KEYS) keys.delete(q.KEYS[k]);
  const ended = G.mode !== 'play', m = G.mst; window.__draw = true; for (let n = 0; n < 150; n++) { now += 1000 / 60; window.__draw = n % 50 === 0; window.__tick(now); }
  const m1 = () => { const st = G.mst, n = {}; for (const c of st.cell) if (c && c.by >= 0) { const k = c.k + (c.k === 'turret' ? (c.lv || 0) + 1 : ''); n[k] = (n[k] || 0) + 1; } return `guns ${st.gun.join('+')} ${Object.entries(n).map(([k, v]) => v + ' ' + k).join(' ')}`; };
  if (ended && overlay.hidden) bug('no result card'); if (!ended && !bugs.length) bug(`not finished after ${max} s, wave ${m.wave}`); for (const e of CPU.errs) bug('brain error ' + e);
  if (every) pics.push(canvas.toDataURL('image/jpeg', 0.85));
  const map = farm(3, 24);
  if (trace) { const S = CPU.st[A.id], g = S.g; map.push('where the computer can stand: o with a way home, x without'); if (g && S.back) for (let y = 7; y < 23; y++) { let r = ''; for (let x = 0; x < 48; x++) { const c = g.at.get(y * 48 + x); r += c ? (S.back[c.i] ? 'o' : 'x') : M.cellAt(x, y) ? ':' : ' '; } map.push(String(y).padStart(2) + ' ' + r); } }
  return { bugs, purse, stuff, begin, arms: m1(), said: [...new Set(said)], log, pics, map, time: t, waves: m.stats.waves, heart: waves, hurt: Array.from(hurt, v => Math.round(v || 0)), broke: Array.from(broke, v => v || 0), lasts: Array.from(lasts, v => Math.round(v || 0)), downs: m.stats.downs.slice(), built: m.stats.built.slice(), shots: m.stats.shots.slice(), downed: m.stats.downed.slice(), twitch, twitchAt, lostMax, lostSum, lay, told, slowest: Math.round(slowest), wall: Math.round((performance.now() - wall0) / 1000), human };
}

(async () => {
  const jobs = []; for (const seed of opt('seeds', '1').split(',').map(Number)) for (const style of opt('styles', ALL).split(',')) for (const who of opt('who', 'pip,bo').split(',')) jobs.push({ seed, style, who });
  const light = process.argv.includes('--light'), b = await chromium.launch(light ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}); let bad = 0, done = 0; const W = {};
  const worker = async () => { for (let j; (j = jobs.shift());) {
    const page = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: shots ? 1.5 : 1 }); let errs = [];
    page.on('pageerror', e => errs.push(String(e.stack || e).split('\n').slice(0, 9).join(' ').replace(/file:\S*\/js\//g, ''))); page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter:/.test(m.text())) errs.push(m.text().replace(/file:\S*\/js\//g, '').slice(0, 500)); });
    await page.addInitScript(() => {
      let s = 1, q = []; window.__seed = n => { s = n >>> 0 || 1; }; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; window.__rng = v => { const o = s; if (v) s = v; return o; };
      window.requestAnimationFrame = cb => q.push(cb); window.__tick = t => { const l = q; q = []; for (const cb of l) cb(t); }; window.__draw = true;
    });
    await page.goto('file://' + path.resolve(__dirname, '../..') + '/index.html' + (light ? '?lumen=1' : shots ? '' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G, null, { polling: 100 });
    if (opt('set', '')) await page.evaluate(js => (0, eval)(js), opt('set', '')); // (try other numbers: --set="ZF.breakT = 20")
    await page.evaluate(() => { const r = render; let owed = 0; render = dt => { owed += dt; if (window.__draw) { const s = __rng(); r(owed); __rng(s); owed = 0; } }; /* (pictures take none of the game's chance numbers) */ Music.tick = () => {}; });
    {
      const r = await page.evaluate(run, { human: j.who === 'pip' ? 0 : 1, style: j.style, seed: j.seed, max: +opt('max', 2700), trace, every: shots ? +opt('every', 20) : 0, pace: +opt('pace', 30), from: +opt('from', 0), win: opt('window', '') ? opt('window', '').split(',').map(Number) : null, pair: opt('pair', ''), toss: +opt('toss', 0) });
      const bugs = r.bugs.concat([...new Set(errs)].slice(0, 4)); done++; if (bugs.length) bad++; (W[j.style] = W[j.style] || []).push(r.waves);
      if (trace || (bugs.length && opt('log', '1') === '1')) console.log(r.log.join('\n') + '\n' + r.map.join('\n'));
      console.log(`${bugs.length ? 'BUG  ' : 'clean'} person is ${j.who.padEnd(3)} ${j.style.padEnd(7)} s${j.seed}  ${r.waves} waves in ${Math.floor(r.time / 60)}:${String(Math.floor(r.time % 60)).padStart(2, '0')}, heart ${r.heart.join(' ')}, lost ${r.hurt.join(' ')}, blocks lost ${r.broke.join(' ')}, seconds ${r.lasts.join(' ')}, heart at the start ${r.begin.join(' ')}, at the end ${r.arms}, coins unspent ${r.purse.join(' ')}, wood/stone/iron unused ${r.stuff.filter((q, k) => k % 3 === 2).join(' ')}, person/computer: built ${r.built[r.human]}/${r.built[1 - r.human]} beat ${r.downed[r.human]}/${r.downed[1 - r.human]} down ${r.downs[r.human]}/${r.downs[1 - r.human]}, turns ${r.twitch} (at ${Math.round(r.twitchAt)} s), shut out in waves ${Math.round(r.lostSum)} s (${Math.round(r.lostMax)} at most), a crate left lying ${r.lay[0].toFixed(0)} s of building${r.lay[0] > 40 ? ' at ' + r.lay[1] : ''}, slowest step ${r.slowest} ms, took ${r.wall} s, says ${r.said.join(' | ')}${Object.keys(r.told).length ? ', hints followed (in vain): ' + Object.entries(r.told).map(([k, [n, v]]) => `${k} ${n}${v ? ` (${v})` : ''}`).join(', ') : ''}${bugs.length ? '\n      ' + bugs.join('\n      ') : ''}`);
      if (shots) { fs.mkdirSync(shots, { recursive: true }); r.pics.forEach((d, k) => fs.writeFileSync(path.join(shots, `25-1-${j.style}-${j.who}-${j.seed}-${String(k).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'))); }
    }
    await page.close();
  } };
  await Promise.all(Array.from({ length: +opt('jobs', 1) }, worker));
  console.log(`${done - bad} of ${done} runs clean. Waves: ${Object.entries(W).map(([k, l]) => `${k} ${l.join(' ')}`).join(', ')}`); await b.close(); process.exitCode = bad ? 1 : 0;
})();
