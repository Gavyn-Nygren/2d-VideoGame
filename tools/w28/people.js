#!/usr/bin/env node
// World 28 beside a simulated person: whole levels, the computer as partner (28-1 to 28-3) or as opponent (28-4).
//
// Usage: node tools/w28/people.js <28-1|28-2|28-3|28-4> [--styles=good,slow,...] [--as=0,1] [--seeds=1,2] [--max=600]
//        [--skill=easy|normal|hard]   how good the opponent of 28-4 is
//        [--draw=N]    draw every Nth step (60 a second), so that a fault in the drawing counts too (without it: quick runs)
//        [--shots=dir --every=5]      a sheet of small pictures per run (draws as well)
//        [--trace=2]   a line every so many secs, --show="st.t" adds a value to it, --since=40 leaves out what came before
//        [--from="js"]  runs first (G, P, st), to start further on
//        [--thrown=N]  28-1 to 28-3: every N s one of the two is put down somewhere else close by (nobody may get lost there)
//        [--two=slow]  no computer at all: the other hero is a simulated person too, of this kind
//        [--spots]     where people and computers fall or get hurt, counted over all runs
//        [--words]     what the computer said and what stood on the screen
//
// Who plays (all of them press keys late, and nobody knows what the computer will do):
//   good    quick enough, seldom looks away                  slow    presses a quarter of a second late, thinks for a while
//   waiter  now and then puts the hands in the lap           wander  strolls off the wrong way and hops about
//   rusher  runs, jumps and hits without looking             mixed   is somebody else every 10 to 25 s
//   alone   runs on and never waits for anybody              tail    stays far behind for 8 to 22 s at a time
//   front   keeps standing where the computer wants to go    away    puts the keys down for 25 to 50 s, then comes back
//   holder  keeps one or two keys down for 3 to 9 s          chaos   presses anything about half of the time
//   reader  has never seen the level: does what the prompts and arrows on the screen say, and else walks on
//   simple  28-4: dives when it goes down, lets go when it goes up, hops when something is in the way
//   hammer  28-4: hits jump and the button six times a second and looks at nothing (hdown: down as well)
//   idle, kright, kleft, kjump, kact, kdown, krj, kra   nothing, or the same keys from beginning to end (needn't finish)
// A run is bad when it doesn't finish, throws, leaves somebody at an impossible place, or nothing new happens for 45 s
// (100 s beside somebody who is away or far behind). "turns": how often the computer turned round within 4 s, at worst.
'use strict';
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');

const args = process.argv.slice(2), code = args.find(a => !a.startsWith('--'));
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
if (!code) { console.log('usage: people.js <28-1|28-2|28-3|28-4> [--styles=] [--as=] [--seeds=] [--max=] [--skill=] [--draw=] [--shots=] [--trace=]'); process.exit(1); }
const TEAM = 'good,slow,waiter,wander,rusher,mixed,alone,tail,front,away,holder,chaos,reader', RACE = 'good,slow,waiter,wander,rusher,mixed,away,holder,chaos,simple';
const styles = opt('styles', code === '28-4' ? RACE : TEAM).split(','), who = opt('as', '0,1').split(',').map(Number);
const seeds = opt('seeds', '1').split(',').flatMap(s => { const [a, b] = s.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
const free = s => /^(idle|hammer|hdown|k[a-z]+)$/.test(s), shots = opt('shots', '');
const setup = { code, max: +opt('max', 600), skill: opt('skill', 'normal'), trace: +opt('trace', 0), show: opt('show', ''), begin: +opt('since', 0), from: opt('from', ''), draw: +opt('draw', shots ? 6 : 0), shots: shots ? +opt('every', 5) : 0, thrown: +opt('thrown', 0), two: opt('two', '') };

/* ---------- in the page: the person ---------- */
function people() {
  const R = Math.random, HOLD = { idle: '', kright: 'right', kleft: 'left', kjump: 'jump', kact: 'act', kdown: 'down', krj: 'right jump', kra: 'right act' };
  const RIDER = { see: 1.2, react: 0.16, miss: 0.08, spit: 1, dive: 0.95, nap: 0.1 }; // (28-4: how well the person rides, whatever the opponent's strengths are set to)
  const LAG = { slow: 0.24, waiter: 0.18, wander: 0.2, rusher: 0.12, alone: 0.14, good: 0.12 };
  const PAUSE = { good: [16, 0.8], slow: [5, 1.8], waiter: [14, 9], wander: [14, 1], rusher: [18, 0.6], alone: [30, 0.6], away: [28, 37] };   // [every so many secs, for so long]
  const place = { boulderrun: (st, p) => st.H[p.id].x, tombtorch: (st, p) => st.h[p.id].x, camelrace: (st, p) => (st.R ? st.R[p.id].x : 0), stonepuzzle: (st, p) => p.x + p.w / 2 };
  const onward = { boulderrun: st => st.dir, tombtorch: () => 1, stonepuzzle: (st, p) => (p.y > 1500 && st.sand ? 0 : 1), camelrace: () => 0 };

  window.W28Person = class {
    constructor(style, me, pal, seed) {
      Object.assign(this, { style, kind: style, me, pal, brain: cpuBrainFor(G.level.def), mind: {}, hands: {}, late: [], pause: 0, next: 3 + R() * 5, stray: 0, dir: 1, strayNext: 4 + R() * 6, tap: 0, change: 0, hints: [], seen: [], still: 0, wait: R() * 2, mate: seed % 2 === 0 });
      this.mode = G.level.def.mode; if (this.brain.reset) cpuCall(this.brain, 'reset', [this.mind, me, cpuInfo(me)]); this.lag = (LAG[style] || 0.15) * (0.7 + R() * 0.7) * (this.mode === 'stonepuzzle' ? 0.35 : 1); // (28-3: the jumps are worked out to the tile, a late one would be nothing but a miss)
    }
    x(p) { return place[this.mode](G.mst, p); }
    any(some) { const d = R(); return { left: d < 0.35, right: d > 0.55, up: R() < 0.2, down: R() < 0.2, jump: R() < 0.35, act: R() < some }; }
    // what somebody who knows the level wants to do now, some time after having seen it
    knows(dt) {
      const o = cpuCall(this.brain, 'think', [this.mind, this.me, this.pal, dt, Object.assign(cpuInfo(this.me), { skill: 0.6, rider: RIDER, partnerCpu: this.mate })]) || {}, want = {}, last = CPU.last[this.me.id];
      for (const k of ['left', 'right', 'jump', 'act', 'down', 'up']) want[k] = o[k] === 'tap' ? !last[k] : !!o[k];
      if (this.mode === 'tombtorch') { // (28-2 keeps in the hero where a jump should end; the late jump still goes there)
        const h = G.mst.h[this.me.id]; if (h.goal !== undefined) this.goal = { to: h.goal, over: h.over, t: 0.6 }; else if (!h.on && this.goal && (this.goal.t -= dt) > 0) { h.goal = this.goal.to; h.over = this.goal.over; }
      }
      // (the feet go where they should at once; jump, duck and the button come late, never by the same time)
      const q = { left: want.left, right: want.right }; for (const k of ['jump', 'act', 'down', 'up']) q[k] = this.hand(k, want[k], dt); return q;
    }
    // one key: goes down some time after it should, and up again some time after it should
    hand(k, want, dt) {
      const h = this.hands[k] || (this.hands[k] = { down: false, want: false, t: 0 }); if (want !== h.want) { h.want = want; h.t = this.lag * (R() + R()); if (want && !h.down) h.due = true; }
      if ((h.t -= dt) <= 0) { h.down = h.want || !!h.due; h.due = false; } return h.down;
    }
    // now and then something else for a while: { every, for } in secs
    turn(dt, every, len, start) { this.strayNext -= dt; if (this.strayNext <= 0) { this.stray = len[0] + R() * len[1]; this.strayNext = this.stray + every[0] + R() * every[1]; this.tap = 0; if (start) start(); } if (this.stray > 0) { this.stray -= dt; return true; } return false; }
    keys(dt) {
      if ((this.wait -= dt) > 0) return {}; // (nobody starts at the same moment)
      if (this.style === 'mixed') { this.change -= dt; if (this.change <= 0) { this.change = 10 + R() * 15; this.kind = ['good', 'slow', 'waiter', 'wander', 'rusher', 'alone'][Math.floor(R() * 6)]; } }
      const k = this.kind; if (HOLD[k] !== undefined) return Object.fromEntries(HOLD[k].split(' ').filter(Boolean).map(n => [n, true]));
      if (k === 'hammer' || k === 'hdown') { this.tap = (this.tap + dt) % (1 / 6); const on = this.tap < 1 / 12; return { jump: on, act: on, down: k === 'hdown' && !on }; }
      if (k === 'reader') return this.reads(dt); if (k === 'simple') return this.simple(dt);
      const o = this.knows(dt), [every, len] = PAUSE[k] || [15, 0.8]; this.next -= dt; if (this.next <= 0) { this.pause = len * (0.5 + R()); this.next = this.pause + every * (0.6 + R() * 0.8); }
      if (this.pause > 0) { this.pause -= dt; return {}; } if (G.mst.waiting) return { right: true }; // ("press anything to go on")
      if (k === 'wander' && this.turn(dt, [5, 7], [1.2, 2.6], () => { this.dir = R() < 0.65 ? -1 : 1; })) return { left: this.dir < 0, right: this.dir > 0, jump: Math.sin(this.stray * 5) > 0.8 };
      if (k === 'rusher' && this.turn(dt, [3, 5], [1.5, 3])) { const d = onward[this.mode](G.mst, this.me) || 1; return { left: d < 0, right: d > 0, jump: Math.sin(this.stray * 9) > 0.2, act: Math.sin(this.stray * 13) > 0.5 }; }
      if ((k === 'holder' || k === 'chaos') && this.turn(dt, [3, 5], k === 'holder' ? [3, 6] : [1.5, 4])) { this.tap -= dt; if (this.tap <= 0) { this.tap = k === 'holder' ? 99 : 0.1 + R() * 0.5; this.out = this.any(0.45); } return this.out; }
      if (k === 'tail' && this.turn(dt, [6, 8], [8, 14]) && (this.x(this.me) - this.x(this.pal)) * (onward[this.mode](G.mst, this.me) || 1) > -420) return {};
      if (k === 'front' && this.turn(dt, [5, 8], [5, 9], () => { this.dir = R() < 0.7 ? 1 : -1; })) { const d = this.x(this.pal) + this.dir * 24 - this.x(this.me); return Math.abs(d) < 6 ? {} : { right: d > 0, left: d < 0, jump: Math.abs(d) > 60 && Math.sin(this.stray * 6) > 0.6 }; }
      this.none = o.left || o.right || o.act || o.down || o.jump ? 0 : (this.none || 0) + dt; if (k === 'alone' && this.none > 0.5) { const d = onward[this.mode](G.mst, this.me); return { left: d < 0, right: d > 0 }; }
      return o;
    }
    // only the prompts and the arrows; without any it walks on, hops at walls, and tries the button when nothing helps
    reads(dt) {
      this.tap += dt; if (this.tap > 0.16) {
        this.tap = 0; this.beat = !this.beat; this.hints.length = 0; const n = HUD.pts.length, m = G.lmode; try { if (m.hud) m.hud(); } catch (e) { console.error('prompts: ' + (e.stack || e)); } HUD.pts.length = n; this.seen = this.hints.slice();
        const x = this.x(this.me); this.still = Math.abs(x - this.x0) < 4 ? this.still + 0.16 : 0; this.x0 = x;
      }
      const o = {}, keys = this.seen.filter(h => h[0] !== '>'), goal = this.seen.filter(h => h[0] === '>').sort((a, b) => Math.abs(a[1] - this.x0) - Math.abs(b[1] - this.x0))[0], d = goal && goal[1] - this.x0;
      for (const [key, text] of keys) { const n = [].concat(key).pop(); o[n] = n === 'act' || n === 'jump' ? /hold|pull|wind/i.test(text) || this.beat : true; }
      if (keys.some(h => /^go to/i.test(h[1]))) { const D = this.x(this.pal) - this.x0; if (Math.abs(D) > 40) { o.left = D < 0; o.right = D > 0; } } else if (keys.some(h => /wait/i.test(h[1]))) return o;
      else if (!o.left && !o.right) { if (d !== undefined && Math.abs(d) > 22) o[d > 0 ? 'right' : 'left'] = true; else if (!keys.length || this.still > 1.5) { const way = onward[this.mode](G.mst, this.me) || Math.sign(Math.sin(G.time * 0.4)); if (Math.sin(G.time * 0.9) > -0.6) o[way > 0 ? 'right' : 'left'] = true; } }
      if ((o.left || o.right) && this.still > 0.5) { o.jump = this.beat || this.me.vy < 0; if (this.still > 2 && Math.sin(G.time * 2) > 0.5) o.act = this.beat; } return o;
    }
    // the camel race as somebody plays it who has read the card: down on the way down, let go on the way up, hop over things
    simple(dt) {
      const st = G.mst, q = MODES.camelrace.test, D = st.R && st.R[this.me.id]; if (!D) return {}; const c = st.c, sl = (q.H(c, D.x + 60) - q.H(c, D.x)) / 60, thing = c.T.find(t => t.h && t.x > D.x + 20 && t.x < D.x + 60 + D.vx * 0.22), o = { down: D.on ? sl > 0.08 : D.vy > 0 && sl > 0.05, jump: !!(thing && D.on) && !CPU.last[this.me.id].jump, act: !!D.bag && R() < dt * 0.8 };
      this.late.push(o); let r = {}; while (this.late.length > this.lag / dt) r = this.late.shift(); return r;
    }
  };
}

// --thrown in 28-1 and 28-2: hero k stands somewhere else, up to 900 px away and on this side of whatever is shut
function elsewhere(st, mode, k) {
  const X = mode === 'boulderrun' ? MODES.boulderrun : null, h = X ? st.H[k] : st.h[k]; if (X ? h.m !== 'run' || st.part === 1 || st.part === 7 : h.ou > 0 || st.ride || st.end || st.lift.st === 'down') return;
  const spots = X ? st.c.S.filter(s => s.part === st.part && !s.off && !s.gone) : st.way.filter(p => p.k !== 'boat' && Math.abs(p.y - h.y) < 500);
  const shut = X ? st.c.T.filter(t => (t.kind === 'door' || t.kind === 'gate' || t.kind === 'rubble') && t.part === st.part && !t.gone && !(t.up >= 1)).map(t => t.x) : [...[1096, 4022].filter((x, i) => st.gates[i] < 0.75), ...st.webs.filter(w => w.b < 0.5).map(w => w.x), ...(st.boss && st.boss.st !== 'gone' ? [4620, 6090] : [])];
  for (let i = 0; i < 40; i++) {
    const s = spots[Math.floor(Math.random() * spots.length)], x = s && s.x0 + 6 + Math.random() * (s.x1 - s.x0 - 12); if (!s || Math.abs(x - h.x) > 900 || shut.some(q => (q - x) * (q - h.x) < 0 || Math.abs(q - x) < 60)) continue;
    if (X) { const y = X.segY(s, x), was = [h.x, h.y]; h.x = x; h.y = y; if (X.boxes(st, h).some(b => x + 12 > b.x0 && x - 12 < b.x1 && y > b.y0 + 10 && y - 34 < b.y1)) { [h.x, h.y] = was; continue; } Object.assign(h, { on: s, u: 0, vx: 0, vy: 0, low: false }); }
    else { if (x > 2480 && x < 2530) continue; Object.assign(h, { x, y: s.y, on: s, i: s.i, vx: 0, vy: 0, goal: undefined }); }
    return;
  }
}

/* ---------- in the page: one run ---------- */
async function run({ code, style, as, seed, max, skill, trace, show, begin, from, draw, shots, thrown, two }) {
  const P = window.__pipbo, G = P.G, DT = P.DT, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code);
  window.__seed(seed * 7919 + as * 131 + style.length * 17 + style.charCodeAt(0) * 1009); window.__step = true; document.getElementById('overlay').style.display = 'none';
  G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; if (P.LEVELS[i].kind === 'versus') CPU.skillOf[1 - as] = skill; CPU.cfg.players = two ? 2 : 1; CPU.cfg.human = as; G.cpuOn = two ? [false, false] : as ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i);
  const me = G.players[as], pal = G.players[1 - as], st = G.mst, person = new W28Person(style, me, pal, seed), other = two && new W28Person(two, pal, me, seed), mode = G.level.def.mode, said = new Set(), shown = new Set(), spots = {};
  if (from) new Function('G', 'P', 'st', from)(G, P, st);
  const extra = show && new Function('G', 'P', 'st', 'me', 'pal', 'person', 'return JSON.stringify(' + show + ')');
  // what stands on the screen, for the reader and for --words
  const prompt = HUD.prompt, point = HUD.point; HUD.prompt = function (id, key, text) { shown.add((id ? 'Bo: ' : 'Pip: ') + [].concat(key).join('+') + ' ' + text); if (id === as) person.hints.push([key, text]); else if (two) other.hints.push([key, text]); return prompt.apply(this, arguments); }; HUD.point = function (x, y, o = {}) { if (o.id === undefined || o.id === as) person.hints.push(['>', x, y]); if (two && (o.id === undefined || o.id !== as)) other.hints.push(['>', x, y]); return point.apply(this, arguments); };
  // how far they are: when this doesn't change to anything new for long, nobody gets anywhere
  const f = v => Math.floor((v || 0) / 60), far = {
    boulderrun: () => [st.part, f(st.H[0].x), f(st.H[1].x), st.tip, st.sl && f(st.sl.x), st.c.T.filter(t => t.gone || t.st).length, st.E.open ? 1 : 0].join(),
    tombtorch: () => [f(st.h[0].x), f(st.h[1].x), st.bowls.filter(b => b.lit).length, st.seals.filter(b => b.hit).length, f(st.lift.y), st.boss && st.boss.hp, st.traps.map(t => t.st).join('')].join(),
    stonepuzzle: () => [Math.floor(me.x / 180), Math.floor(me.y / 180), Math.floor(pal.x / 180), Math.floor(pal.y / 180), st.S.map(s => s.tx + '.' + s.ty).join('|'), G.level.sw.W.on, G.level.sw.Y.on, st.sand, Math.floor(st.up * 9), f(st.boat.x)].join(),
    camelrace: () => [G.match.round, st.R ? Math.floor(Math.max(st.R[0].x, st.R[1].x) / 300) : ''].join(),
  }[mode];
  const spot = { boulderrun: p => [st.H[p.id].m === 'lost' || st.H[p.id].m === 'flat' || st.H[p.id].stun > 0, st.H[p.id].x, st.H[p.id].y, st.H[p.id].m], tombtorch: p => [st.h[p.id].ou > 0, st.h[p.id].x, st.h[p.id].y, ''], stonepuzzle: p => [!p.alive, p.x, p.y, ''], camelrace: p => [false, 0, 0, ''] }[mode], down = [false, false];
  const best = new Set(), lines = [], turns = [], lastX = [0, 0], place = p => person.x(p); let n = 0, since = 0, stall = 0, where = '', still = 0, stillMax = 0, stillAt = 0, odd = '', dir = 0, turnX = 0, shake = 0, shakeAt = 0, sheet = null, pic = 0;
  if (shots) { sheet = document.createElement('canvas'); sheet.width = 1920; sheet.height = 180 * 10; }
  while (n < max / DT && G.mode === 'play' && (n - since) * DT < 160) {
    for (let k = 0; k < 120 && G.mode === 'play'; k++, n++) {
      if (G.freeze > 0) G.freeze -= DT;
      cpuApply(me, person.keys(DT) || {}); if (two) cpuApply(pal, other.keys(DT) || {}); P.step(DT); G.clock += DT;
      if (thrown && mode !== 'stonepuzzle' && n % Math.round(thrown / DT) === 0 && n) elsewhere(st, mode, Math.random() < 0.5 ? 0 : 1);
      else if (thrown && n % Math.round(thrown / DT) === 0 && n) { // (any firm spot of the same room, up to 45 columns away)
        const p = G.players[Math.random() < 0.5 ? 0 : 1], c = Math.floor((p.x + p.w / 2) / T), r = Math.floor((p.y + p.h - 4) / T), seen = new Set([c + ',' + r]), todo = [[c, r]], firm = [], open = (x, y) => { if (x < 32) return false; for (let j = y; j > 0; j--) if (solidFor(tile(x, j), p) && tile(x, j) !== '%') return false; return true; }, hard = (x, y) => y < 1 || solidFor(tile(x, y), p) || (open(x, y) && !open(c, r)); // (not out onto the pyramid, where nobody gets on foot)
        while (todo.length && p.alive && !hard(c, r)) { const [x, y] = todo.pop(); if ((hard(x, y + 1) || tile(x, y + 1) === '=') && !hard(x, y - 1)) firm.push([x, y]); for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (Math.abs(i - c) < 45 && !seen.has(i + ',' + j) && !hard(i, j) && tile(i, j) !== '^' && j < 70) { seen.add(i + ',' + j); todo.push([i, j]); } }
        const to = firm[Math.floor(Math.random() * firm.length)]; if (to) { p.x = to[0] * T + 4; p.y = (to[1] + 1) * T - p.h; p.vx = p.vy = 0; }
      }
      const key = far(), t = n * DT; if (!best.has(key)) { best.add(key); since = n; } else if ((n - since) * DT > stall) { stall = (n - since) * DT; where = `${t.toFixed(0)}s ${key}`; }
      const b = CPU.bubbles[1 - as]; if (b && b.t > 0) said.add(b.text);
      const l = CPU.last[1 - as]; if (l.left || l.right || l.jump || l.act || l.down || l.up) still = 0; else if ((still += DT) > stillMax) { stillMax = still; stillAt = t; }
      const X = place(pal), d = Math.abs(X - turnX) < 5 ? 0 : Math.sign(X - turnX); if (d) turnX = X; if (d && d !== dir) { if (dir) { turns.push(t); while (turns[0] < t - 4) turns.shift(); if (turns.length > shake) { shake = turns.length; shakeAt = t; } } dir = d; }
      for (const p of G.players) { const q = place(p); if (!isFinite(q + p.x + p.y) || Math.abs(q) > 2e5) odd = odd || `${p.id ? 'Bo' : 'Pip'} at ${q} after ${t.toFixed(1)}s`; const s = spot(p); if (s[0] && !down[p.id]) { const at = `${p === me ? 'person  ' : 'computer'} ${s[3].padEnd(4)} ${Math.round(s[1] / 120) * 120},${Math.round(s[2] / 120) * 120}`; spots[at] = (spots[at] || 0) + 1; } down[p.id] = s[0]; }
      // 28-3: nobody stands inside a stone
      if (st.S) for (const p of G.players) { const q = p.alive && st.S.find(q => q.mode !== 'gone' && q.mode !== 'sink' && p.x + p.w > q.X + 7 && p.x < q.X + q.w * T - 7 && p.y + p.h > q.Y + 7 && p.y < q.Y + q.w * T - 7); p.inT = q ? (p.inT || 0) + DT : 0; if (p.inT > 0.25) odd = odd || `${p.id ? 'Bo' : 'Pip'} inside the stone ${q.id} (${q.mode}) after ${t.toFixed(1)}s`; }
      if (trace && t >= begin && n % Math.round(trace / DT) === 0) lines.push(`${t.toFixed(1)} ${key} | ${G.players.map(p => Math.round(place(p)) + ',' + Math.round(p.y)).join('  ')} | ${Object.keys(l).filter(z => l[z])}${extra ? ' | ' + extra(G, P, st, me, pal, person) : ''}`);
      if (draw && n % draw === 0) { window.__step = false; P.render(draw * DT); window.__step = true; }
      if (shots && n % Math.round(shots / DT) === 0 && pic < 60) { sheet.getContext('2d').drawImage(canvas, (pic % 6) * 320, Math.floor(pic / 6) * 180, 320, 180); pic++; }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  HUD.prompt = prompt; HUD.point = point; window.__step = false; const r = G.results[i];
  return { ok: !!r, t: Math.round(n * DT), falls: r && r.falls, medal: r && r.medal && ['none', 'Bronze', 'Silver', 'Gold'][r.medal.tier], values: r && r.kind !== 'versus' && r.medal && r.medal.values, winner: r && r.kind === 'versus' ? r.winner : null, rounds: r && r.rounds, stall: Math.round(stall), where, stillMax: Math.round(stillMax), stillAt: Math.round(stillAt), shake, shakeAt: Math.round(shakeAt), odd, errs: [...CPU.errs], lines, spots, said: [...said], shown: [...shown], end: far(), sheet: sheet ? sheet.toDataURL('image/jpeg', 0.86) : '' };
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [], spots = {}, wins = {}; let bad = 0, count = 0;
  page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter: |Light of/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ')));
  await page.addInitScript(() => { // a Math.random that repeats itself for the game's steps, another one for whatever is drawn
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let a = gen(1); const b = gen(12345); window.__step = false; window.__seed = n => { a = gen((n >>> 0) || 1); }; Math.random = () => (window.__step ? a() : b());
  });
  await page.goto('file://' + path.resolve(__dirname, '../..', 'index.html') + (setup.draw ? '' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
  await page.evaluate(draw => { window.requestAnimationFrame = () => 0; if (!draw) window.__pipbo.K3D.noRender = true; }, setup.draw); await page.evaluate(people); await page.evaluate("window.elsewhere = " + elsewhere);
  for (const seed of seeds) for (const style of styles) for (const as of who) {
    errors.length = 0; const t0 = Date.now(), r = await page.evaluate(run, { ...setup, style, as, seed }), patient = ['away', 'tail', 'waiter'].includes(style); count++;
    if (r.lines.length) console.log(r.lines.join('\n')); if (shots) { fs.mkdirSync(shots, { recursive: true }); fs.writeFileSync(path.join(shots, `${code}-${style}${as}s${seed}.jpg`), Buffer.from(r.sheet.split(',')[1], 'base64')); }
    const fault = [!r.ok && !free(style) && 'NOT FINISHED at ' + r.end, r.stall > (patient ? 100 : 45) && !free(style) && 'STALL ' + r.where, r.odd, ...r.errs, ...errors.slice(0, 3)].filter(Boolean); if (fault.length) bad++;
    for (const k in r.spots) spots[k] = (spots[k] || 0) + r.spots[k]; if (r.winner !== null) { const w = wins[style] = wins[style] || [0, 0]; w[r.winner === as ? 0 : 1]++; }
    console.log(`${code} ${style.padEnd(6)} person is ${as ? 'Bo ' : 'Pip'} s${seed} ${r.ok ? (r.winner !== null ? (r.winner === as ? 'person wins ' : 'computer wins ') + (r.rounds || []).join('-') : 'cleared') : 'open'} ${r.t}s ${r.medal || ''} ${r.values ? JSON.stringify(r.values).replace(/(\.\d)\d+/g, '$1') : ''} falls ${r.falls} | nothing new ${r.stall}s, computer still ${r.stillMax}s (${r.stillAt}s), turns ${r.shake} (${r.shakeAt}s) | ${fault.length ? 'BAD ' + fault.join(' | ').slice(0, 600) : 'ok'} [${((Date.now() - t0) / 1000).toFixed(1)}s]`);
    if (args.includes('--words')) console.log('   said: ' + r.said.join(' / ') + '\n   shown: ' + r.shown.join(' / '));
  }
  if (args.includes('--spots')) for (const [k, v] of Object.entries(spots).sort((a, b) => b[1] - a[1]).slice(0, 24)) console.log(String(v).padStart(5) + '  ' + k);
  if (Object.keys(wins).length) console.log('won by the person (of all): ' + Object.entries(wins).map(([k, [a, b]]) => `${k} ${a}/${a + b}`).join('  '));
  console.log(`${code}: ${count - bad} of ${count} runs without a fault`); await browser.close(); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
