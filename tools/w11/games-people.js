#!/usr/bin/env node
// World 11 next to a simulated person: every level from start to end, the computer as partner (11-1, 11-2) or opponent
// (11-3, 11-4). The person sees things late, misses some, stops to look away, wanders off or presses everything at once.
//   good   quick and careful          okay    like most people              slow    late, clumsy, takes long to begin
//   dreamy stops for some seconds     wander  goes the wrong way now and then
//   rush   holds down or forward and presses everything all the time        away    leaves for 40 s, then comes back
//   mash   random keys, several at once        hold   one key held down all the time, another one in each run (--key=up)
//   tap    holds right and taps jump three times a second
//   idle   never touches a key: a match has to end all the same, a team level waits (that run is fine when nothing breaks)
// Usage: node tools/w11/games-people.js [levels] [--styles=okay,slow] [--as=pip,bo] [--skill=easy|normal|hard|mix]
//                                       [--runs=1] [--seed=1] [--draw=2] [--max=500] [--trace=S]
//   --runs   runs for each style and side, each with other random numbers    --draw  paint the picture every that many seconds
//   --one=N  the run with this number (#N in the list) again
//   --shots=12,30 --out=folder   pictures at these seconds (--width=1920 for big ones)
//   --every=2 --out=folder   a picture every 2 seconds (--from=20 --to=40: only between these)    --light  with the light on
//   --do="MODES.hurdles.test = 'roofs'"   a line of code to run once the level is up (here: every race on the rooftops)
//   --again=3   first starts the level over three times, somewhere in the middle, as with R
//   --where  when somebody was out of the picture
//   --ten    ten runs a level: every style once and good, okay, slow again, sides and skills by turns
// A run is BAD when it does not end, stands still, logs an error, loses a runner to NaN or shows the person off the picture
// for long. Exit code 1 if any was.
'use strict';
const fs = require('fs'),
  path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => {
  const a = args.find(x => x.startsWith('--' + k + '='));
  return a ? a.slice(k.length + 3) : d;
};
const codes = (args.find(a => !a.startsWith('--')) || '11-1,11-2,11-3,11-4').split(',');
const ten = args.includes('--ten'),
  draw = +opt('draw', 2),
  max = +opt('max', 500),
  trace = +opt('trace', 0),
  seed0 = +opt('seed', 1),
  width = +opt('width', 960),
  shots = opt('shots', '').split(',').filter(Boolean).map(Number);
for (let t = +opt('from', 0); +opt('every', 0) && t <= +opt('to', max); t += +opt('every', 0)) shots.push(Math.round(t * 100) / 100);

const plan = [];
for (const code of codes) {
  const add = (style, as, skill) => plan.push({ code, style, as, skill, seed: +opt('one', 0) || seed0 * 1000 + plan.length * 37 + 11 });
  const S = ['easy', 'normal', 'hard'];
  if (ten) {
    const all = ['good', 'okay', 'slow', 'dreamy', 'wander', 'rush', 'away', 'good', 'okay', 'slow'];
    all.forEach((s, i) => add(s, (i + seed0) % 2, S[(i + seed0) % 3]));
    continue;
  }
  const sk = opt('skill', 'normal');
  for (const s of opt('styles', 'good,okay,slow,dreamy,wander,rush,away').split(','))
    for (const as of opt('as', 'pip,bo').split(','))
      for (let r = 0; r < +opt('runs', 1); r++) add(s, as === 'bo' ? 1 : 0, sk === 'mix' ? S[plan.length % 3] : sk);
}

// ----- in the page: one run
async function run({ code, style, as, skill, seed, draw, max, trace, shots, first, key, again }) {
  const P = window.__pipbo,
    G = P.G,
    i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code),
    me = as,
    it = 1 - as;
  window.__seed(seed);
  window.__inStep = true;
  document.getElementById('overlay').style.display = 'none';
  G.manual = true;
  P.CPU.errs.clear();
  P.CPU.filter = null;
  P.CPU.skillOf = [skill, skill];
  G.cpuOn = me ? [true, false] : [false, true];
  delete G.results[i];
  P.loadLevel(i);
  if (first) new Function(first)();
  const R = Math.random,
    gauss = () => (R() + R() + R() + R() - 2) / 0.58,
    dt = P.DT;
  // [how late they react, how far off their timing is, how much they miss, before they begin]
  const Q = {
    good: [0.18, 0.035, 0.04, 1.2],
    okay: [0.27, 0.07, 0.14, 2.5],
    slow: [0.45, 0.13, 0.34, 9],
    dreamy: [0.3, 0.08, 0.16, 4],
    wander: [0.3, 0.09, 0.2, 3],
    rush: [0.16, 0.12, 0.2, 0.2],
    away: [0.3, 0.08, 0.16, 40],
    mash: [0.1, 0.1, 0.2, 0.5],
    hold: [0.1, 0.1, 0.2, 0.5],
    tap: [0.1, 0.1, 0.2, 0.5],
    idle: [0.1, 0.1, 0.2, 1e9],
  }[style];
  const [lag, sig, miss, begin] = Q,
    H = G.players[me],
    due = [],
    seen = new Map(),
    queue = [];
  let t = 0,
    pause = 0,
    nextPause = 5 + R() * 6,
    lost = 0,
    nextLost = 4 + R() * 4,
    lostDir = 1;
  const once = (k, fn) => {
    if (seen.has(k)) return seen.get(k);
    const v = fn();
    seen.set(k, v);
    return v;
  };
  const press = (key, at, hold = 0.1) => due.push([key, at, at + hold]);
  const KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'],
    held = key || KEYS[Math.floor(seed / 37) % 6],
    down = {}; // (mash: which keys are down now)
  // ----- what the person wants to do in each level: keys to hold; single presses go through press()
  const want = {
    '11-1'(w) {
      const st = G.mst,
        h = st.h[me];
      if (st.wipe > 0) return;
      if (st.ph === 'board') {
        if (!h.ready) {
          if (st.t > (st.k ? Math.min(begin, 6) * 0.6 : begin)) once('go' + st.k, () => press('jump', t + 0.05));
          else seen.delete('go' + st.k);
          if (h.ready === false && t % 2 < dt) seen.delete('go' + st.k);
        } else if (st.beat)
          for (const n of [1, 2, 3]) if (st.bt > n * 0.74 - 0.4) once('b' + st.k + n, () => (R() < miss ? 0 : press('jump', t + 0.4 + gauss() * sig)));
        return;
      }
      if (st.ph === 'ride') {
        const g = st.items.find(q => q.x > h.x + 20 && (q.k === 'hoop' || q.k === 'star'));
        if (!g) return;
        const S = 900,
          y = g.k === 'hoop' ? g.ys[me] : g.y,
          d = g.x - h.x;
        if (y < S - 40) {
          if (d > 300) w.down = h.y < S + 170;
          else w.up = true;
        } else {
          w.up = h.y - 10 > y + 26;
          w.down = h.y - 10 < y - 26;
        }
        return;
      }
      if (st.ph !== 'fall') return;
      if (h.wet) {
        const c = st.clam;
        if (h.wet < 0.5) w.down = true;
        else if (h.wet < 5 && c && !c.open && once('shell' + st.k + st.encore, () => R() > miss)) {
          w.left = h.x > c.x + 20;
          w.right = h.x < c.x - 20;
          w.down = h.y < c.y - 30;
          w.up = h.y > c.y + 10;
        } else if (style !== 'slow') w.up = true;
        else w[once('swim' + Math.floor(t), () => ['left', 'right', 'up', 'down'][Math.floor(R() * 4)])] = true;
        return;
      }
      let x = null;
      for (const q of st.items) {
        const d = q.y - h.y;
        if (d < 0 || d > 700) continue;
        if (x === null && q.k === 'pair') x = q.xs[me];
        else if (x === null && q.k === 'heart') x = q.x;
        else if (q.k === 'flip' && d < h.vy * 0.5) once(q, () => (R() < miss ? 0 : press('jump', t + d / Math.max(200, h.vy) - 0.03 + gauss() * sig)));
        else if (q.k === 'ledge' && d < 380) {
          if (q.s < 0) x = Math.max(x === null ? h.x : x, 250 + q.w);
          else x = Math.min(x === null ? h.x : x, 950 - q.w);
        } else if ((q.k === 'gull' || q.k === 'bats' || q.k === 'rocket') && d < 260 && Math.abs(q.x - h.x) < 70 && once(q, () => R() > miss * 1.6)) {
          x = h.x + (h.x > q.x ? 120 : -120);
          break;
        }
      }
      if (x !== null) {
        w.left = h.x > x + 16;
        w.right = h.x < x - 16;
      }
      if (st.water - h.y < 330) w.down = once('dive' + st.k + st.encore, () => R() > miss * 1.5);
      if (style === 'rush') {
        w.down = Math.floor(t / 3) % 3 > 0;
        if (t % 0.17 < dt) press('jump', t, 0.06);
      }
    },
    '11-2'(w) {
      const st = G.mst,
        b = st.b;
      if (st.end || t < begin) return;
      if (!me) {
        const d = once('lane' + Math.floor(t / (lag * 1.5)), () => {
          let best = 1e9,
            to = b.d;
          for (let k = 0; k < 6; k++) {
            const e = 0.1 + k * 0.16,
              c = tdmRisk(st, b.x, b.d, e, Math.max(150, b.v), 1.4) * (R() < miss * 0.5 ? 0 : 5) + Math.abs(e - b.d) + R() * (0.2 + miss);
            if (c < best) {
              best = c;
              to = e;
            }
          }
          return to;
        });
        w.up = b.d > d + 0.05;
        w.down = b.d < d - 0.05;
        const q = st.items.find(q => q.x > b.x && q.w && !q.ramp && !q.slip && q.h < 32 && Math.abs(q.d - b.d) < q.dw + 0.06);
        if (q && q.x - b.x < b.v * 0.5) once(q, () => (R() < miss * 1.5 ? 0 : press('act', t + (q.x - b.x - q.w - 40) / Math.max(120, b.v) - 0.08 + gauss() * sig)));
        if (style === 'rush' && t % 0.4 < dt) press('act', t, 0.08);
        return;
      }
      const p = st.p;
      if (style === 'rush') {
        const n = Math.floor(t / 0.13);
        once('r' + n, () => press(n & 1 ? 'left' : 'right', t, 0.07));
        if (n % 9 === 0) once('a' + n, () => press('act', t));
        return;
      }
      if (style === 'slow') {
        const n = Math.floor(t / 0.72); // their own beat, not the one they hear
        once('s' + n, () => (R() < 0.15 ? 0 : press((n + (R() < 0.12 ? 1 : 0)) & 1 ? 'left' : 'right', t + gauss() * 0.08, 0.12)));
      } else {
        const n = Math.floor(p.ph + 0.5);
        once('n' + n, () => (R() < miss ? 0 : press((n + (R() < miss * 0.3 ? 1 : 0)) & 1 ? 'left' : 'right', t + (0.5 * p.P) + gauss() * sig, 0.12)));
      }
      const gap = TDM.gap[0] - b.x;
      if (b.fuel > 0.34 && ((gap > 0 && gap < 420 && once('gap', () => R() > miss * 1.5)) || once('t' + Math.floor(t / 4), () => R() < 0.25))) once('fz' + Math.floor(t), () => press('act', t));
    },
    '11-3'(w) {
      const st = G.mst,
        r = st.r[me],
        C = st.C;
      if (r.done || r.fall > 0 || t < begin) return;
      w.right = true;
      const v = Math.max(120, r.vx);
      for (const q of C.items) {
        if (q.k === 'star' || q.k === 'pad' || q.hit[me]) continue;
        const x = dshX(q, st.t),
          d = x - r.x;
        if (d < -20 || d > 420) continue;
        const rel = q.k === 'ball' ? v + q.v : q.mv ? v + q.mv : v,
          T = d / rel;
        if (q.k === 'hur' || q.k === 'ball') {
          if (T < 0.5) once(q, () => (R() < miss ? 0 : press('jump', t + T - 74 / v + gauss() * sig * 0.7, 0.12 + R() * 0.15)));
        } else if (q.k === 'bar' && T < 0.3 && once(q, () => R() > miss)) w.down = true;
        else if (q.k === 'ham' && T < 0.5 && once(q, () => R() < 0.5)) w.right = Math.abs(dshHam(q, st.t + T)) > 0.5;
      }
      const seg = C.segs.find(s => r.x >= s[0] && r.x <= s[1]);
      if (seg && seg[1] - r.x < v * 0.4) once(seg, () => (R() < miss * 0.6 ? 0 : press('jump', t + (seg[1] - r.x) / v - 0.07 + gauss() * sig * 0.7, 0.3)));
      if (r.ch >= 1 && once('d' + Math.floor(t), () => R() < 0.4)) once('dd' + Math.floor(t), () => press('act', t + R()));
      if (style === 'rush' && t % 0.21 < dt) {
        press('jump', t, 0.05);
        press('act', t, 0.05);
      }
    },
    '11-4'(w) {
      const st = G.mst,
        f = st.f[me];
      if (t < begin) return;
      if (f.ph === 'run') {
        w.right = true;
        const left = JV.X0 - f.x;
        if (left < 260) once('throw' + G.match.round, () => (R() < miss * 0.6 ? 0 : press('jump', t + (left - 34) / f.v + gauss() * sig)));
        return;
      }
      if (f.ph !== 'fly') return;
      const h = JV.G - f.y,
        q = st.items.find(q => q.k === 'ring' && !q.got[me] && q.x > f.x + 40 && q.x < f.x + 900);
      let a = 0;
      if (h < 170) a = 0.5;
      else if (f.v < 310) a = -0.5;
      else if (q) a = Math.atan2(f.y - q.y, q.x - f.x);
      if (st.solids.some(s => s.k !== 'line' && s.x > f.x - s.w && s.x < f.x + 360 && f.y > (s.k === 'gate' ? s.b : s.y) - 40) && once('wall' + Math.floor(t), () => R() > miss)) a = 0.6;
      w.up = f.a < a - 0.12;
      w.down = f.a > a + 0.12;
      if (style === 'rush') {
        w.up = Math.floor(t / 2) % 4 > 0;
        w.down = !w.up;
        if (t % 0.3 < dt) press('act', t, 0.08);
      }
      if (f.gems > 0 && once('g' + Math.floor(t), () => R() < 0.2)) once('gg' + Math.floor(t), () => press('act', t + R()));
    },
  }[code];
  // ----- what goes wrong
  const bad = new Set(),
    pics = [],
    lines = [],
    S = { off: 0, offMe: 0, n: 0, still: 0, say: new Set(), at: {}, was: [0, 0], hit: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] };
  const waits = /mash|hold|tap|idle/.test(style) && !G.match; // (nobody plays properly: a team level may wait for its second half)
  let where = -1e9,
    since = 0,
    n = 0;
  const at = k => {
    const st = G.mst;
    if (code === '11-2') return [st.b.x + (k ? -26 : 20), st.b.y - st.b.z - 30];
    const q = (st.h || st.r || st.f)[k];
    return code === '11-3' ? [q.x + DSH.shear[k], q.y + DSH.lane[k] - 20] : [q.x, q.y - 13];
  };
  const far = () => {
    const st = G.mst;
    return code === '11-1' ? st.k * 1e5 + (st.ph === 'board' ? 0 : st.ph === 'ride' ? st.h[0].x : (st.encore ? 3e4 : 0) + st.t * 100) : code === '11-2' ? st.b.x + st.end * 100 : G.match.round * 1e5 + (code === '11-3' ? st.r[me].x + st.r[it].x + st.t : st.f[me].x + st.f[it].x + st.T * 3);
  };
  let over = again ? 3 + R() * 60 : 0;
  max += again * 60;
  for (; t < max && G.mode === 'play'; n++, t += dt) {
    const p = H.input;
    if (again && t > over) {
      again--;
      over = t + 3 + R() * 60;
      P.loadLevel(i);
      if (first) new Function(first)();
      seen.clear();
      due.length = 0;
      since = t;
    }
    // looks away now and then; goes the wrong way now and then
    if (style === 'dreamy' || style === 'slow') {
      nextPause -= dt;
      if (nextPause < 0) {
        pause = 1.5 + R() * (style === 'dreamy' ? 6 : 2);
        nextPause = 7 + R() * 9;
      }
    }
    if (style === 'wander') {
      nextLost -= dt;
      if (nextLost < 0) {
        lost = 0.8 + R() * 1.6;
        nextLost = 4 + R() * 6;
        lostDir = R() < 0.5 ? -1 : 1;
      }
    }
    pause -= dt;
    lost -= dt;
    const w = {};
    if (style === 'mash') {
      for (const k of KEYS) if (R() < dt * 5) down[k] = R() < 0.4;
      Object.assign(w, down);
    } else if (style === 'hold') w[held] = true;
    else if (style === 'tap') {
      w.right = true;
      w.jump = t % 0.33 < 0.14;
    }
    else if (style !== 'idle' && pause <= 0) want(w);
    if (lost > 0) {
      w.left = lostDir < 0;
      w.right = lostDir > 0;
      w.up = lostDir > 0 && R() < 0.5;
    }
    queue.push(w);
    const now = queue.length > lag / dt ? queue.shift() : {};
    for (const k in p) p[k] = false;
    for (const k of ['left', 'right', 'up', 'down', 'jump', 'act']) if (now[k]) p[k] = true;
    for (let k = due.length; k-- > 0; ) {
      const [key, a, b] = due[k];
      if (t > b) due.splice(k, 1);
      else if (t >= a && pause <= 0) p[key] = true;
    }
    if (code !== '11-1' || !G.mst.h[me].wet) p.jump = p.jump || (code === '11-1' && p.up);
    if ((code === '11-3' && p.up) || (code === '11-4' && p.up)) p.jump = true;
    if (p.jump && !H.prevJump) H.pendingJump = true;
    H.prevJump = p.jump;
    if (p.act && !H.prevAct) {
      H.pendingAct = true;
      H.actAge = 0;
    }
    H.prevAct = p.act;
    P.CPU.idle[me] = 0;
    P.step(dt);
    G.clock += dt; // (words, prompts and all that moves in the pictures go by it)
    if (n % 30 === 0 && G.mode === 'play' && G.mst) {
      const live = !G.match || G.match.phase === 'live',
        V = Cam.view();
      for (const k of [0, 1]) {
        const [x, y] = at(k);
        if (!isFinite(x) || !isFinite(y)) bad.add('NaN');
        if (live) {
          const out = x < V.x - 10 || x > V.x + V.w + 10 || y < V.y - 10 || y > V.y + V.h + 20;
          S.off += out;
          if (out) {
            const w = [G.mst.k, G.mst.ph, G.mst.id, G.mst.h && G.mst.h[k].wet ? 'wet' : '', G.mst.whale ? 'whale' : ''].filter(q => q !== undefined && q !== '').join(' ') + (k === me ? ' person' : ' computer');
            S.at[w] = (S.at[w] || 0) + 1;
          }
          if (k === me && !(code === '11-4' && (G.mst.f[me].ph === 'stuck' || G.mst.f[it].goal))) S.offMe += out;
        }
      }
      S.n += live;
      if (code === '11-1') for (const h of G.mst.h) {
        if (h.bonk > 0 && !S.was[h.id]) S.hit[h.id][G.mst.k]++;
        S.was[h.id] = h.bonk > 0;
      }
      const f = far();
      if (Math.abs(f - where) > 20) {
        where = f;
        since = t;
      } else if (!waits && t - since > (style === 'away' ? 55 : style === 'slow' || style === 'dreamy' ? 25 : 16)) {
        bad.add('stands still since ' + since.toFixed(0) + ' s');
        break;
      }
      const c = P.CPU.bubbles[it];
      if (c && c.t > 0) S.say.add(c.text);
    }
    if (trace && n % Math.round(trace / dt) === 0) lines.push(t.toFixed(1) + ' ' + [0, 1].map(k => at(k).map(Math.round).join(',')).join('  ') + ' ' + (G.mst.ph || G.mst.id || Math.round(G.mst.b.v)));
    if (draw && n % Math.round(draw / dt) === 0) {
      window.__inStep = false;
      for (const p of G.players) P.heroAnim(p);
      P.updateParticles(Math.min(draw, 0.25));
      P.render(Math.min(draw, 0.25));
      window.__inStep = true;
    }
    if (shots.length && !draw && n % 8 === 0) {
      // (words and sparks age by themselves, also when nothing is drawn between two pictures)
      window.__inStep = false;
      for (const p of G.players) P.heroAnim(p);
      for (const q of [HUD.title, HUD.line]) if (q) q.t += dt * 8;
      P.updateParticles(dt * 8);
      window.__inStep = true;
    }
    if (shots.includes(Math.round(t * 100) / 100) && !pics.some(q => q[0] === Math.round(t * 100) / 100)) {
      window.__inStep = false;
      for (let k = 0; k < 3; k++) {
        for (const p of G.players) P.heroAnim(p);
        P.render(1 / 60);
      }
      pics.push([Math.round(t * 100) / 100, canvas.toDataURL('image/jpeg', 0.88)]);
      window.__inStep = true;
    }
    if (n % 2400 === 0) {
      window.__inStep = false;
      await new Promise(r => setTimeout(r, 0));
      window.__inStep = true;
    }
  }
  window.__inStep = false;
  const res = G.results[i],
    st = G.mst || {};
  if (!res && !bad.size && !waits) bad.add('not over after ' + max + ' s');
  for (const e of P.CPU.errs) bad.add('brain: ' + e);
  const pc = v => Math.round((100 * v) / Math.max(1, S.n)) + '%';
  if (S.offMe / Math.max(1, S.n) > 0.04) bad.add('the person is off the picture ' + pc(S.offMe) + ' of the time');
  const more = {
    '11-1': () => `points ${Math.round(st.pts)}, together ${st.tog}, bonks person ${S.hit[me].join('+')}, computer ${S.hit[it].join('+')}`,
    '11-2': () => `place ${st.place}, on the beat ${Math.round((100 * st.good) / Math.max(1, st.beats))}%, crashes ${st.hits || 0}, stars ${st.stars}, bottles ${st.turbos}`,
    '11-3': () => (res ? `${res.winner < 0 ? 'draw' : res.winner === me ? 'person wins' : 'computer wins'} ${res.rounds.join('-')}, bumps ${st.stat.hits.join(':')}` : ''),
    '11-4': () => (res ? `${res.winner < 0 ? 'draw' : res.winner === me ? 'person wins' : 'computer wins'} ${res.rounds.join('-')}, best ${st.stat.best.map(v => v.toFixed(0)).join(':')} m` : ''),
  }[code];
  return { ok: !bad.size, bad: [...bad], t, text: more(), off: pc(S.off), offMe: pc(S.offMe), say: [...S.say], at: S.at, lines, pics, win: res && res.winner === me };
}

(async () => {
  const light = args.includes('--light'),
    b = await chromium.launch(light ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}),
    p = await b.newPage({ viewport: { width, height: Math.round((width * 9) / 16) } }),
    errs = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 260)));
  await p.addInitScript(() => {
    const gen = s => () => {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    };
    let seeded = gen(1);
    const other = gen(777);
    window.__inStep = false;
    window.__seed = n => (seeded = gen(n >>> 0 || 1));
    Math.random = () => (window.__inStep ? seeded() : other());
  });
  await p.goto('file://' + path.resolve(__dirname, '../..') + '/index.html' + (light ? '?lumen=1' : ''));
  await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  let fails = 0;
  const wins = {};
  for (const q of plan) {
    errs.length = 0;
    const w0 = Date.now(),
      r = await p.evaluate(run, { ...q, draw, max, trace, shots, first: opt('do', ''), key: opt('key', ''), again: +opt('again', 0) });
    for (const [t, d] of r.pics) fs.writeFileSync(path.join(opt('out', '.'), [q.code, q.style, q.as ? 'bo' : 'pip', String(t).padStart(6, '0')].join('-') + '.jpg'), Buffer.from(d.split(',')[1], 'base64'));
    if (errs.length) {
      r.ok = false;
      r.bad.push('errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
    }
    fails += !r.ok;
    const k = q.code + ' ' + q.style + ' ' + q.skill;
    (wins[k] = wins[k] || []).push(r.win ? 1 : 0);
    if (args.includes('--where')) console.log('   out of the picture (quarter seconds):', JSON.stringify(r.at));
    if (r.lines.length) console.log('  ' + r.lines.join('\n  '));
    console.log(`${q.code} ${q.style.padEnd(6)} person is ${q.as ? 'Bo ' : 'Pip'} ${q.skill.padEnd(6)} #${q.seed} ${r.ok ? 'fine' : 'BAD '} ${r.t.toFixed(0)} s, ${r.text}, off the picture ${r.offMe} (either ${r.off})${r.say.length ? ', says: ' + r.say.join(' | ') : ''}${r.ok ? '' : '\n    ' + r.bad.join('\n    ')}  [${((Date.now() - w0) / 1000).toFixed(0)} s]`);
  }
  if (+opt('runs', 1) > 1) for (const k in wins) if (/11-[34]/.test(k)) console.log(k.padEnd(20), 'person won', wins[k].reduce((a, c) => a + c, 0), 'of', wins[k].length);
  console.log(fails ? fails + ' of ' + plan.length + ' runs BAD' : 'all ' + plan.length + ' runs fine');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
