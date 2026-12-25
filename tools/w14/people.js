#!/usr/bin/env node
// World 14, the computer next to (or against) a simulated person, whole levels from the start to the result card.
// The person presses real keys through the game's own key reading, 60 times a second, and sees things late like people do.
// Styles:
//   good     quick and careful                    slow     thinks long, looks away for 1.5-4 s now and then
//   wander   strolls the wrong way, hops about    rush     always runs on, never waits, helps only when asked
//   late     does nothing for 9 s, then reacts late and misses every third press
//   alone    runs on alone in 14-3 and never comes back to help the computer over
//   masher   presses everything                   away     plays, puts the keys down for 40 s, comes back
//   lost     runs about, stops, runs about        tail     goes and stands where the computer is, now and then
//   chaos    any keys at all for 6 to 14 s, plays on for a while, any keys again
// Usage: node tools/w14/people.js [14-1,14-2] [--who=pip,bo] [--styles=good,slow] [--seeds=1,2] [--skill=normal]
//        [--max=420] [--trace=1] [--shots=folder --every=5] [--course=2 (14-4)] [--blind=1 (hardly draws: twice as fast, to hunt for traps)]
// A run counts as clean when the level ends, nothing threw, nobody was stuck for 45 s, lost, or off the screen for 6 s.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const opt = (k, d) => {
  const a = process.argv.find(x => x.startsWith('--' + k + '='));
  return a ? a.slice(k.length + 3) : d;
};
const list = (k, d) => opt(k, d).split(',');
const codes = (process.argv.slice(2).find(a => !a.startsWith('--')) || '14-1,14-2,14-3,14-4').split(',');
const shots = opt('shots', '');

/* runs in the page */
async function run({ code, human, style, seed, skill, max, trace, every, course, blind }) {
  const P = window.__pipbo;
  const S = {
    good: { react: 0.12, jit: 0.03 },
    slow: { react: 0.3, jit: 0.07, pause: [1.5, 4], pevery: [4, 9] },
    wander: { react: 0.2, jit: 0.05, stroll: [0.4, 1.8], severy: [4, 9], hop: 0.25 },
    rush: { react: 0.07, jit: 0.03, run: true },
    late: { react: 0.45, jit: 0.12, miss: 0.33, start: 9 },
    masher: { react: 0.15, jit: 0.06, mash: 1.3, hop: 0.8, stroll: [0.2, 0.7], severy: [2, 5] },
    away: { react: 0.2, jit: 0.05, gone: [25, 40] },
    alone: { react: 0.2, jit: 0.05, alone: true },
    lost: { react: 0.25, jit: 0.06, stroll: [1, 4], severy: [2, 6], hop: 0.4, pause: [0.5, 2], pevery: [5, 12] },
    tail: { react: 0.2, jit: 0.05, tail: [6, 14], tevery: [4, 12] },
    chaos: { react: 0.15, jit: 0.05, chaos: [6, 14], tevery: [5, 12] },
  }[style];
  window.__seed(seed * 7919 + human * 101 + style.length * 13);
  const R = Math.random, pick = ([a, b]) => a + R() * (b - a);
  CPU.errs.clear();
  CPU.filter = null;
  CPU.skillOf = [null, null];
  Object.assign(CPU.cfg, { players: 1, human, skill });
  cpuApplyCfg();
  G.manual = false;
  const i = LEVELS.findIndex((l, k) => levelCode(k) === code);
  delete G.results[i];
  if (course !== '') {
    loadLevel(i);
    G.lmode.testCourse = +course;
  }
  loadLevel(i);
  const H = G.players[human], A = G.players[1 - human], def = G.level.def, brain = cpuBrainFor(def), mem = {};
  if (brain.reset) brain.reset(mem, H, cpuInfo(H));
  const KEYS = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', down: 'KeyS', act: 'KeyF' };
  // where a player is drawn, and what counts as getting on
  const where = p => {
    const m = G.mst;
    if (!m) return null;
    if (code === '14-1') return m.H[p.id];
    if (code === '14-2') return p.id ? m.B : m.P;
    if (code === '14-4') return m.R[p.id];
    return p.alive ? { x: p.x + p.w / 2, y: p.y + p.h } : null;
  };
  const mark = () => {
    const m = G.mst;
    if (code === '14-1') return m.phase;
    if (code === '14-2') return m.phase + m.saved + m.fed + m.king.m + m.king.hp + m.walls.map(w => w.R.length) + m.chicks.map(c => c.m) + Math.round(m.ring.pull * 4);
    if (code === '14-3') return m.phase + (m.heave ? m.heave.k : '') + (m.ride ? Math.round(m.ride.x / 200) : '');
    return G.match.round + G.match.phase;
  };
  const key = {}, st = { pause: 0, pn: S.pevery ? pick(S.pevery) : 1e9, stroll: 0, sn: S.severy ? pick(S.severy) : 1e9, dir: 1, asked: 0, spell: 0, tn: S.tevery ? pick(S.tevery) : 1e9, wild: {}, wn: 0 };
  for (const k in KEYS) key[k] = { on: false, t: 9, want: false, wt: 0, delay: 0 };
  const bugs = [], said = [], log = [], pics = [], off = [0, 0], best = [-1e9, -1e9];
  let now = performance.now() + 1e6, t = 0, still = 0, longest = 0, at = '', m0 = '', flips = [], lastDir = 0, twitch = 0, last = 0, play = 0;
  const falls = {};
  let fell = 0;
  const bug = s => { if (!bugs.includes(s)) bugs.push(s); };
  const think = () => {
    const info = cpuInfo(H);
    info.partnerCpu = style !== 'late'; // (the late person also lets the computer go first)
    info.skill = 0.7;
    const gone = S.alone && code === '14-3' && G.mst.phase === 'calf' && H.x > 55 * 30, friend = gone ? Object.assign(Object.create(A), { x: H.x + 20, y: H.y, alive: true, grounded: true, onMover: null }) : A; // (as if the computer were always beside them)
    const raw = brain.think(mem, H, friend, 1 / 60, info) || {}, lastRaw = CPU.last[human] || {}, want = {};
    for (const k in KEYS) want[k] = raw[k] === 'tap' ? !lastRaw[k] : !!raw[k];
    CPU.last[human] = want;
    return Object.assign({}, want);
  };
  while (t < max && G.mode === 'play') {
    const want = think(), bub = CPU.bubbles[A.id], word = bub && bub.t > 0 ? bub.text : '';
    if (word && said[said.length - 1] !== word) said.push(word);
    st.asked = word ? st.asked + 1 / 60 : 0;
    // (whoever runs into a dead end stops and looks round)
    st.look = still > 3 ? 5 : (st.look || 0) - 1 / 60;
    if (S.run && st.look < 0 && !(G.introT > 0) && !(code === '14-3' && G.mst.s[human].m === 'vine' && G.mst.s[human].t > 5) && !(code === '14-1' && G.mst.egg.m !== 'leaf')) {
      want.right = true;
      want.left = false;
      if (st.asked < 0.8 && code === '14-3' && !(G.mst.heave && G.mst.phase !== 'walk')) want.act = false;
    }
    // a wall in front of the nose: everybody hops
    st.wall = code === '14-3' && H.grounded && Math.abs(H.vx) < 5 && (key.left.on || key.right.on) ? (st.wall || 0) + 1 / 60 : 0;
    if (st.wall > 0.35) want.jump = st.wall % 0.7 > 0.35 && st.wall % 0.7 < 0.6; // (and once more, if that press went wrong)
    if (S.mash && R() < S.mash / 60) want.act = true;
    if (S.hop && R() < S.hop / 60) want.jump = true;
    if ((st.sn -= 1 / 60) <= 0) {
      st.sn = pick(S.severy);
      st.stroll = pick(S.stroll);
      st.dir = R() < 0.65 ? -1 : 1;
    }
    if (st.stroll > 0) {
      st.stroll -= 1 / 60;
      want.left = st.dir < 0;
      want.right = st.dir > 0;
    }
    // a spell of running after the computer, or of any keys at all
    if ((st.spell -= 1 / 60) <= 0 && (st.tn -= 1 / 60) <= 0) {
      st.tn = pick(S.tevery);
      st.spell = pick(S.tail || S.chaos);
    }
    if (st.spell > 0 && S.tail) {
      const a = where(A), h = where(H), d = a && h ? a.x - h.x : 0;
      const near = code === '14-2' && human === 0 ? 130 : 14; // (he hangs under her own bird there: then she hovers)
      want.left = d < -near;
      want.right = d > near;
      if (!(st.wall > 0.35) && code !== '14-2') want.jump = !!a && !!h && Math.abs(d) < 60 && a.y < h.y - 40;
    }
    if (st.spell > 0 && S.chaos) {
      if ((st.wn -= 1 / 60) <= 0) {
        st.wn = 0.15 + R();
        const side = R();
        st.wild = { left: side < 0.35, right: side > 0.5, jump: R() < 0.35, down: R() < 0.2, act: R() < 0.35 };
      }
      Object.assign(want, st.wild);
    }
    if ((st.pn -= 1 / 60) <= 0) {
      st.pn = pick(S.pevery);
      st.pause = pick(S.pause);
    }
    st.pause -= 1 / 60;
    const idle = st.pause > 0 || play < (S.start || 0) || (S.gone && play > S.gone[0] && play < S.gone[0] + S.gone[1]);
    if (idle) for (const k in want) want[k] = false;
    // fingers: a key follows the wish late, stays down for a moment, and rests before the next press
    st.quiet = key.left.on || key.right.on ? 0 : (st.quiet || 0) + 1 / 60;
    const busy = st.quiet < 0.35;
    for (const k in KEYS) {
      const q = key[k], fast = k === 'jump' || k === 'act' || k === 'down';
      q.t += 1 / 60;
      if (want[k] !== q.want) {
        q.want = want[k];
        if (fast ? want[k] && !q.queued : true) {
          q.wt = 0;
          q.delay = fast ? R() * S.jit * 2 : busy ? R() * S.jit : S.react * (0.7 + R() * 0.6); // (a new idea takes longer than steering)
          q.skip = fast && !!S.miss && R() < S.miss;
        }
      }
      q.wt += 1 / 60;
      const go = fast ? (want[k] || q.queued) && !q.skip : want[k];
      if (fast && want[k] && !q.on && !q.skip) q.queued = true;
      if (!q.on && go && q.wt >= q.delay && q.t > 0.08) {
        q.on = true;
        q.t = 0;
        q.queued = false;
        keys.add(KEYS[k]);
      } else if (q.on && !want[k] && q.t > 0.07 && (fast || q.wt >= q.delay * 0.6)) {
        q.on = false;
        q.t = 0;
        keys.delete(KEYS[k]);
      }
    }
    const n = Math.round(t * 60);
    window.__draw = n % (blind ? 600 : code === '14-4' ? 60 : 24) === 0;
    now += 1000 / 60;
    window.__tick(now);
    t += 1 / 60;
    if (!(G.introT > 0)) play += 1 / 60;
    if (G.mode !== 'play') break;
    if (n % 1200 === 0) await new Promise(r => setTimeout(r, 0));
    // where they fell again and again (14-1 starts them at the last flag each time)
    if (code === '14-1' && G.mst.falls > fell) {
      fell = G.mst.falls;
      const x = Math.round(Math.min(G.mst.H[0].x, G.mst.H[1].x) / 200) * 200;
      falls[x] = (falls[x] || 0) + 1;
    }
    // ---- is anything wrong?
    let on = false;
    const m1 = mark(), V = Cam.view();
    if (m1 !== m0) {
      m0 = m1;
      on = true;
    }
    for (const p of G.players) {
      const q = where(p);
      if (!q) continue;
      if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) bug(`${p.name || p.id} is nowhere (not a number) at ${t.toFixed(1)} s`);
      if (code === '14-4' && q.x < best[p.id] - 1500) best[p.id] = q.x; // (the next race starts at the beginning again: a long match is no trap)
      if (q.x > best[p.id] + 12) {
        best[p.id] = q.x;
        on = true;
      }
      if (code === '14-2' && Math.abs(q.y - (q._y === undefined ? 1e9 : q._y)) > 60) {
        q._y = q.y;
        if (G.mst.phase === 'rise') on = true;
      }
      const out = q.x < V.x - 20 || q.x > V.x + V.w + 20 || q.y < V.y - 60 || q.y > V.y + V.h + 90;
      off[p.id] = out && !(code === '14-4') ? off[p.id] + 1 / 60 : 0;
      if (off[p.id] > 6 && off[p.id] < 6.02) bug(`${p.id === human ? 'the person' : 'the computer'} is off the screen at ${t.toFixed(0)} s`);
    }
    if (on || G.introT > 0) {
      if (still > longest) {
        longest = still;
        at = `${t.toFixed(0)} s, ${Math.round(best[human])}`;
      }
      still = 0;
    } else if (!idle && !(st.stroll > 0) && !(st.spell > 0) && (still += 1 / 60) > 45) { // (a pause or a stroll doesn't count, but it doesn't start the count again either: that hid a trap)
      bug(`stuck at ${t.toFixed(0)} s, x ${Math.round(best[human])}, "${word}"`);
      break;
    }
    const d = (A.input.right ? 1 : 0) - (A.input.left ? 1 : 0);
    if (d && d !== lastDir) {
      if (lastDir) flips.push(t);
      lastDir = d;
    }
    flips = flips.filter(f => t - f < 2);
    twitch = Math.max(twitch, flips.length);
    if (every && t - last >= every) {
      last = t;
      window.__draw = true;
      render(1 / 60);
      pics.push(canvas.toDataURL('image/jpeg', 0.8));
    }
    if (n % Math.round((trace || 1) * 60) === 0) { // (without --trace: the last 60 s, printed after a bug)
      const a = where(H) || {}, b = where(A) || {}, ks = p => ['left', 'right', 'jump', 'down', 'act'].map(k => (p.input[k] ? k[0] : '.')).join('');
      const M = G.mst, more = M.raft ? `raft ${Math.round(M.raft.x)} vines ${M.vines.map(v => (v.torn ? 'torn' : Math.round(v.hx))).join(',')} ` : '';
      log.push(`${t.toFixed(1)} ${G.mst.phase || ''} person ${Math.round(a.x)},${Math.round(a.y)} ${ks(H)}  computer ${Math.round(b.x)},${Math.round(b.y)} ${ks(A)} ${more}${word}`);
      if (!trace && log.length > 60) log.shift();
    }
  }
  for (const k in KEYS) keys.delete(KEYS[k]);
  const ended = G.mode !== 'play';
  // the party and the result card
  window.__draw = true;
  for (let n = 0; n < 150; n++) {
    now += 1000 / 60;
    window.__draw = n % 30 === 0;
    window.__tick(now);
  }
  if (ended && overlay.hidden) bug('no result card');
  if (!ended && !bugs.length) bug('not finished after ' + max + ' s');
  for (const e of CPU.errs) bug('brain error ' + e);
  const r = G.results[i] || {};
  return {
    falls: Object.entries(falls).filter(([, n]) => n > 2).map(([x, n]) => `${n} falls near ${x}`).join(', '), bugs, said: [...new Set(said)], log, pics, twitch, time: t, longest: longest.toFixed(0) + ' s (' + at + ')',
    end: r.kind === 'versus' ? `${['Pip', 'Bo'][r.winner] || 'nobody'} wins ${r.rounds.join('-')}` : r.time ? `cleared in ${r.time.toFixed(0)} s, ${r.medal ? ['no medal', 'Bronze', 'Silver', 'Gold'][r.medal.tier] : ''} ${JSON.stringify(r.stats)}` : 'did not end',
  };
}

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 960, height: 540 } });
  let errs = [];
  page.on('pageerror', e => errs.push(String(e.stack || e).split('\n').slice(0, 3).join(' ').replace(/file:\S*\/js\//g, '')));
  page.on('console', m => {
    if (m.type() === 'error' || /Lighting is off|painter:/.test(m.text())) errs.push(m.text().slice(0, 300));
  });
  await page.addInitScript(() => {
    let s = 1, q = [];
    window.__seed = n => { s = n >>> 0 || 1; };
    Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    window.requestAnimationFrame = cb => q.push(cb);
    window.__tick = t => { const l = q; q = []; for (const cb of l) cb(t); };
    window.__draw = true;
  });
  await page.goto('file://' + path.resolve(__dirname, '../..') + '/index.html');
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G, null, { polling: 100 });
  await page.evaluate(() => { const r = render; let owed = 0; render = dt => { owed += dt; if (window.__draw) { r(owed); owed = 0; } }; Music.tick = () => {}; }); // (the music's clock would make every run different)
  let bad = 0, n = 0;
  for (const code of codes) for (const seed of list('seeds', '1').map(Number)) for (const style of list('styles', 'good,slow,wander,rush,late,masher')) for (const who of list('who', 'pip,bo')) {
    errs = [];
    const w = Date.now();
    const r = await page.evaluate(run, { code, human: who === 'pip' ? 0 : 1, style, seed, skill: opt('skill', 'normal'), max: +opt('max', 420), trace: +opt('trace', 0), every: shots ? +opt('every', 5) : 0, course: opt('course', ''), blind: !!+opt('blind', 0) });
    const bugs = r.bugs.concat([...new Set(errs)].slice(0, 4));
    n++;
    if (bugs.length) bad++;
    if (+opt('trace', 0) || bugs.length) console.log(r.log.join('\n'));
    console.log(`${bugs.length ? 'BUG  ' : 'clean'} ${code} person is ${who.padEnd(3)} ${style.padEnd(6)} s${seed}  ${r.end}  longest wait ${r.longest}, turns ${r.twitch}, says ${r.said.join(' | ')}${r.falls ? ', ' + r.falls : ''}  [${((Date.now() - w) / 1000).toFixed(0)} s]${bugs.map(x => '\n      ! ' + x).join('')}`);
    if (shots) {
      fs.mkdirSync(shots, { recursive: true });
      r.pics.forEach((d, k) => fs.writeFileSync(path.join(shots, `${code}-${who}-${style}-${seed}-${String(k).padStart(2, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')));
    }
  }
  console.log(`${n - bad} of ${n} runs clean`);
  await b.close();
  process.exitCode = bad ? 1 : 0;
})();
